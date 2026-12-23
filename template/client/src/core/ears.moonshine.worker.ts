// The ears for characters that do not speak Japanese: Moonshine in a worker.
// It takes and sends the same messages as ears.worker.ts, and client/build.mjs
// ships one of the two under the same name, by the character's language.
import * as ort from "onnxruntime-web/wasm";
import { language } from "../../../server/src/talk";
import { BLOCK, Cutter } from "./cutter";
import { createRecognizer, type Heard, type Recognizer } from "./moonshine";
import { fetchFiles } from "./moonshine-files";

const PAUSE = 0.7; // seconds of quiet that end an utterance

let recognizer: Recognizer | null = null;
let cutter = new Cutter(PAUSE);
let pending: Float32Array[] = []; // blocks not read yet
let reading = false;
let muted = false;
let era = 0; // grows when the utterance is forgotten, so that a result still being computed is dropped

const post = (message: object) => (self as unknown as Worker).postMessage(message);
const fail = (error: unknown) =>
  post({ type: "error", message: error instanceof Error ? error.message : String(error) });

async function load(assets: string) {
  if (!recognizer) {
    const res = await fetch(new URL("ears.wasm.data", assets));
    if (!res.ok || !res.body) throw new Error(`ears.wasm.data: ${res.status}`);
    ort.env.wasm.wasmBinary = await new Response(res.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
    ort.env.wasm.numThreads = 1; // more need SharedArrayBuffer, which the page does not have
    const files = await fetchFiles(language as Heard, (fraction) => post({ type: "progress", fraction }));
    recognizer = await createRecognizer(ort, language as Heard, files);
    // The first run compiles the busy code; do it now rather than on the first word.
    const quiet = new Float32Array(16 * BLOCK);
    await recognizer.push(quiet);
    await recognizer.finish(quiet);
  }
  post({ type: "ready" });
}

/** Reads what has arrived, all of it at once, so that a slow phone shows fewer captions instead of falling behind. */
async function read() {
  if (reading || !recognizer) return;
  reading = true;
  try {
    while (pending.length > 0) {
      const now = era;
      const fresh: Float32Array[] = [];
      let ended = false;
      while (pending.length > 0 && !ended) {
        const cut = cutter.block(pending.shift()!);
        fresh.push(...cut.added);
        ended = cut.ended;
      }
      if (fresh.length === 0) continue;
      const samples = new Float32Array(fresh.length * BLOCK);
      fresh.forEach((block, i) => samples.set(block, i * BLOCK));
      const caption = await recognizer.push(samples, !ended);
      if (now !== era) {
        recognizer.reset();
        continue;
      }
      if (!ended) {
        if (caption !== null) post({ type: "partial", text: caption });
        continue;
      }
      const whole = cutter.take();
      const text = whole ? await recognizer.finish(whole) : "";
      recognizer.reset();
      if (now !== era) continue;
      post(text ? { type: "final", text } : { type: "partial", text: "" });
    }
  } finally {
    reading = false;
  }
}

function forget() {
  era += 1;
  pending = [];
  cutter = new Cutter(PAUSE);
  if (!reading) recognizer?.reset(); // else read() does it
  post({ type: "partial", text: "" });
}

self.onmessage = (event: MessageEvent) => {
  const msg = event.data as { type: string; assets?: string; port?: MessagePort; value?: boolean };
  if (msg.type === "load") {
    load(msg.assets!).catch(fail);
  } else if (msg.type === "port" && msg.port) {
    msg.port.onmessage = (e: MessageEvent) => {
      if (muted) return;
      pending.push(e.data as Float32Array); // BLOCK samples, by the worklet in ears.ts
      read().catch(fail);
    };
  } else if (msg.type === "mute") {
    muted = Boolean(msg.value);
    forget();
  }
};
