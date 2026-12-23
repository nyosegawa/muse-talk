// Moonshine speech recognition on ONNX Runtime, for the languages chibi-asr
// does not hear. The steps follow Moonshine's C++ library (MIT, Moonshine AI):
// core/moonshine-streaming-model.cpp (0.1.7) and core/moonshine-model.cpp.
import type { InferenceSession, Tensor } from "onnxruntime-web/wasm";
import { RATE } from "./cutter";

type Ort = typeof import("onnxruntime-web/wasm");
export type Files = Record<string, Uint8Array>;
type Tensors = Record<string, Tensor>;

export interface Recognizer {
  /** More of the utterance. With `caption`, returns the text so far now and then, or null where there is no new one. */
  push(samples: Float32Array, caption?: boolean): Promise<string | null>;
  /** The text of the whole utterance, which ends here. */
  finish(whole: Float32Array): Promise<string>;
  /** Forgets the utterance. */
  reset(): void;
}

const BOS = 1;
const EOS = 2;
// More tokens a second than this is a repetition loop. Moonshine's own limits: 6.5 for Latin letters, 13 for others.
const TOKENS_A_SECOND = { en: 6.5, es: 6.5, "zh-Hans": 13, ko: 13 };
export type Heard = keyof typeof TOKENS_A_SECOND;

export async function createRecognizer(ort: Ort, language: Heard, files: Files): Promise<Recognizer> {
  const open = (name: string) => {
    const bytes = files[name];
    if (!bytes) throw new Error(`${name} is missing`);
    return ort.InferenceSession.create(bytes, { executionProviders: ["wasm"] });
  };
  const words = vocabulary(files["tokenizer.bin"]);
  const limit = (samples: number) => Math.ceil((samples / RATE) * TOKENS_A_SECOND[language]);
  if (language === "ko") {
    return new Whole(ort, await open("encoder_model.ort"), await open("decoder_model_merged.ort"), words, limit);
  }
  const weights = await open("frontend.weights.ort");
  const parts = {
    frontend: await open("frontend.model.ort"),
    weights: (await weights.run({})) as Tensors,
    encoder: await open("encoder.ort"),
    adapter: await open("adapter.ort"),
    cross: await open("cross_kv.ort"),
    decoder: await open("decoder_kv.ort"),
  };
  return new Streaming(ort, parts, words, limit);
}

/** The bytes of each token: a length of one or two bytes, then the token. An optional header comes first. */
function vocabulary(data: Uint8Array | undefined): Uint8Array[] {
  if (!data) throw new Error("tokenizer.bin is missing");
  const header = data[0] === 0xff && data[1] === 0xff && data[2] === 0x42; // FF FF "BTOK", version, encoding, count, unk
  const count = header ? new DataView(data.buffer, data.byteOffset).getUint32(8, true) : Infinity;
  const words: Uint8Array[] = [];
  let at = header ? 16 : 0;
  while (at < data.length && words.length < count) {
    let size = data[at++]!;
    if (size >= 128) size += data[at++]! * 128 - 128;
    words.push(data.subarray(at, at + size));
    at += size;
  }
  return words;
}

function textOf(tokens: number[], words: Uint8Array[]): string {
  const bytes: number[] = [];
  for (const token of tokens) {
    const word = words[token] ?? new Uint8Array();
    if (word.length > 2 && word[0] === 0x3c && word[word.length - 1] === 0x3e) continue; // <special>
    bytes.push(...word);
  }
  return new TextDecoder().decode(new Uint8Array(bytes)).replaceAll("▁", " ").trim();
}

/** The likeliest token at the last position of [1, length, vocabulary] logits. */
function likeliest(logits: Tensor): number {
  const size = logits.dims[2]!;
  const last = (logits.data as Float32Array).subarray(-size);
  let best = 0;
  for (let i = 1; i < size; i++) if (last[i]! > last[best]!) best = i;
  return best;
}

/** Rows of `width` numbers that grow at the end. */
class Rows {
  length = 0;
  private data: Float32Array;
  constructor(readonly width: number) {
    this.data = new Float32Array(512 * width);
  }
  append(rows: Float32Array) {
    const used = this.length * this.width;
    if (used + rows.length > this.data.length) {
      const larger = new Float32Array(2 * (used + rows.length));
      larger.set(this.data.subarray(0, used));
      this.data = larger;
    }
    this.data.set(rows, used);
    this.length += rows.length / this.width;
  }
  from(start: number): Float32Array {
    return this.data.slice(start * this.width, this.length * this.width);
  }
}

type Parts = {
  frontend: InferenceSession;
  weights: Tensors;
  encoder: InferenceSession;
  adapter: InferenceSession;
  cross: InferenceSession;
  decoder: InferenceSession;
};

const WIDTH = 320;
const LAYERS = 6;
const HEADS = 8;
const LOOKAHEAD = 16; // frames of 20 ms the encoder still changes
const CONTEXT = 16; // frames each encoder layer looks back, kept in `cache`
const CAPTION = 0.5; // seconds of audio between two captions

/** The streaming models: most of the work is done while the user is still talking. */
class Streaming implements Recognizer {
  private state!: Tensors;
  private cache!: Tensor;
  private features!: Rows;
  private memory!: Rows;
  private samples = 0;
  private captioned = 0;

  constructor(
    private ort: Ort,
    private parts: Parts,
    private words: Uint8Array[],
    private limit: (samples: number) => number,
  ) {
    this.reset();
  }

  reset() {
    const zeros = (...dims: number[]) => this.floats(new Float32Array(dims.reduce((a, b) => a * b)), dims);
    this.state = {
      sample_buffer: zeros(1, 79),
      sample_len: this.integers([0]),
      conv1_buffer: zeros(1, WIDTH, 4),
      conv2_buffer: zeros(1, 2 * WIDTH, 4),
      frame_count: this.integers([0]),
    };
    this.cache = zeros(LAYERS, 1, CONTEXT, WIDTH);
    this.features = new Rows(WIDTH);
    this.memory = new Rows(WIDTH);
    this.samples = 0;
    this.captioned = 0;
  }

  async push(samples: Float32Array, caption = true): Promise<string | null> {
    const out = (await this.parts.frontend.run({
      audio_chunk: this.floats(samples, [1, samples.length]),
      ...this.state,
      ...this.parts.weights,
    })) as Tensors;
    this.state = Object.fromEntries(Object.keys(this.state).map((name) => [name, out[`${name}_out`]!]));
    this.features.append(out.features!.data as Float32Array);
    this.samples += samples.length;
    if (!caption || this.samples - this.captioned < CAPTION * RATE) return null;
    this.captioned = this.samples;
    await this.encode(false);
    return this.decode();
  }

  async finish(): Promise<string> {
    await this.encode(true);
    const text = await this.decode();
    this.reset();
    return text;
  }

  /** Turns the features that no longer change into the decoder's memory. */
  private async encode(final: boolean) {
    const done = this.memory.length;
    const stable = this.features.length - (final ? 0 : LOOKAHEAD);
    if (stable <= done) return;
    const window = this.features.from(done);
    const valid = Float32Array.from({ length: CONTEXT }, (_, i) => (i >= CONTEXT - done ? 1 : 0));
    const { encoded, cache_out } = (await this.parts.encoder.run({
      features: this.floats(window, [1, window.length / WIDTH, WIDTH]),
      cache: this.cache,
      cache_valid: this.floats(valid, [CONTEXT]),
    })) as Tensors;
    this.cache = cache_out!; // ends before the lookahead, where the next window starts
    const fresh = (encoded!.data as Float32Array).slice(0, (stable - done) * WIDTH);
    const { memory } = (await this.parts.adapter.run({
      encoded: this.floats(fresh, [1, stable - done, WIDTH]),
      pos_offset: this.integers([done]),
    })) as Tensors;
    this.memory.append(memory!.data as Float32Array);
  }

  private async decode(): Promise<string> {
    if (this.memory.length === 0) return "";
    const cross = (await this.parts.cross.run({
      memory: this.floats(this.memory.from(0), [1, this.memory.length, WIDTH]),
    })) as Tensors;
    const empty = () => this.floats(new Float32Array(), [LAYERS, 1, HEADS, 0, WIDTH / HEADS]);
    let [k_self, v_self] = [empty(), empty()];
    const tokens: number[] = [];
    let token = BOS;
    for (let left = this.limit(this.samples); left >= 0; left--) {
      const out = (await this.parts.decoder.run({
        token: this.integers([token], [1, 1]),
        k_self,
        v_self,
        out_k_cross: cross.k_cross!,
        out_v_cross: cross.v_cross!,
      })) as Tensors;
      token = likeliest(out.logits!);
      if (token === EOS) break;
      tokens.push(token);
      [k_self, v_self] = [out.out_k_self!, out.out_v_self!];
    }
    return textOf(tokens, this.words);
  }

  private floats(data: Float32Array, dims: number[]): Tensor {
    return new this.ort.Tensor("float32", data, dims);
  }

  private integers(values: number[], dims = [values.length]): Tensor {
    return new this.ort.Tensor("int64", BigInt64Array.from(values, BigInt), dims);
  }
}

/** The older models, which read the utterance once it has ended. Korean has no streaming one yet. */
class Whole implements Recognizer {
  constructor(
    private ort: Ort,
    private encoder: InferenceSession,
    private decoder: InferenceSession,
    private words: Uint8Array[],
    private limit: (samples: number) => number,
  ) {}

  reset() {}

  async push(): Promise<null> {
    return null;
  }

  async finish(audio: Float32Array): Promise<string> {
    const { Tensor } = this.ort;
    const ones = () => new Tensor("int64", new BigInt64Array(audio.length).fill(1n), [1, audio.length]);
    const inputs: Tensors = { [this.encoder.inputNames[0]!]: new Tensor("float32", audio, [1, audio.length]) };
    if (this.encoder.inputNames[1]) inputs[this.encoder.inputNames[1]] = ones();
    const encoded = ((await this.encoder.run(inputs)) as Tensors)[this.encoder.outputNames[0]!]!;
    const past: Tensors = {};
    for (const name of this.decoder.inputNames) {
      if (name.startsWith("past_key_values.")) {
        past[name] = new Tensor("float32", new Float32Array(288), [1, HEADS, 1, 288 / HEADS]);
      }
    }
    const tokens: number[] = [];
    let token = BOS;
    for (let step = 0; step < this.limit(audio.length); step++) {
      const feeds: Tensors = {
        input_ids: new Tensor("int64", [BigInt(token)], [1, 1]),
        encoder_hidden_states: encoded,
        use_cache_branch: new Tensor("bool", [step > 0], [1]),
        ...past,
      };
      if (this.decoder.inputNames.includes("encoder_attention_mask")) feeds.encoder_attention_mask = ones();
      const out = (await this.decoder.run(feeds)) as Tensors;
      token = likeliest(out[this.decoder.outputNames[0]!]!);
      if (token === EOS) break;
      tokens.push(token);
      for (const name of Object.keys(past)) {
        // The encoder's keys and values are computed in the first step only.
        if (step === 0 || name.includes(".decoder.")) past[name] = out[name.replace("past_key_values", "present")]!;
      }
    }
    return textOf(tokens, this.words);
  }
}
