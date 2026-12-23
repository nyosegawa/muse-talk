// The files of the Moonshine models, on Hugging Face at a fixed revision. All
// are MIT but the Korean one, which is under the Moonshine Community License.
// Fetched files are checked and kept in the browser's cache by their hash.
import type { Files, Heard } from "./moonshine";

const ROOT =
  "https://huggingface.co/moonshine-ai/moonshine-voice-assets/resolve/e318117203f245fda2ca0142db6b8c057d86671c/model/";

type File = [name: string, size: number, sha256: string];

const MODELS: Record<Heard, { folder: string; files: File[] }> = {
  en: {
    folder: "tiny-streaming-en/quantized_26_11_07",
    files: [
      ["adapter.ort", 1319616, "c5f9f7cc98c27a965d8e200816f7e5c07b892712bb30cf07444bbde4ffd38199"],
      ["cross_kv.ort", 1287504, "5f68900da4ea20f40fbe67bbec36399f0d47faedbd7198b29abd9dc5f472ef9f"],
      ["decoder_kv.ort", 32748720, "6564f2c9a19de44195a53e336e07d05108f14babab57105d623bb68b79572d75"],
      ["encoder.ort", 7674856, "1d54417bdab3942b3faf953efaa9119443b95d9805129501541bc4c0580f3bca"],
      ["frontend.model.ort", 23392, "5662679f0e5758646d8eade3bc4b5d9ebda875feb6e696c0cc5f1a08fea2219e"],
      ["frontend.weights.ort", 2093416, "55c91d7efab9f7506d7d753131cba72145ff016be3447319fe414a31e13f25b4"],
      ["tokenizer.bin", 249974, "6884b35fd6377d4c4d32336a0bc152f36b64d1e45b6503683cdc238250a8472d"],
    ],
  },
  es: {
    folder: "tiny-streaming-es/quantized_26_11_07",
    files: [
      ["adapter.ort", 1318472, "2efd97cd2ee7d89578dd1d429a849be9fe37ac81dd9c4e1d31c8a2e7f85d43e6"],
      ["cross_kv.ort", 1288120, "9e268b1b3bb0f9ff79bca6e76055d41298de0a5ba52505ee04907a2642efa3ae"],
      ["decoder_kv.ort", 19717336, "7adf56b982df98e385d71823b9a40cf9296ae3a746efcf03f3d7bb4604032db0"],
      ["encoder.ort", 7674856, "58abb4ffff5161f2cc17535edd3d6e46679d37f1d0907068df9a5fca0e93ff97"],
      ["frontend.model.ort", 23176, "9d19434b861de0c1d2aff52556911ae565cf3212ebe6d7f797c76c5c5066c2fc"],
      ["frontend.weights.ort", 2093280, "5e4d5471cd5d984d4b94a603d861539ebf1dc72de11b0cf13f38316725d5ce48"],
      ["tokenizer.bin", 102888, "5fbb7d4314dcb18e03c5f975609e4a4cd572b22b01d2b2accb1b3e6830696f36"],
    ],
  },
  "zh-Hans": {
    folder: "tiny-streaming-zh/quantized_26_11_07",
    files: [
      ["adapter.ort", 1318472, "84d1bed88310f5b6dd452203bcaffb765f017a7d06da8d84a898235ef5c90e12"],
      ["cross_kv.ort", 1288120, "22c2261f3120b766a91deceb4f32ca0bef0a8f2b181509ad0dc9fe6adbd0c23a"],
      ["decoder_kv.ort", 19717336, "5caf9e4e9eaa39b93122338bfbad2917630afc51293f6229b935ae7df28bed33"],
      ["encoder.ort", 7674856, "0dbb59314c6009aaa65a183933cb2178b88b814c77973b7275d9070ded3a1dbd"],
      ["frontend.model.ort", 27608, "d27a9c994b43fa6568121f502e8b99d511ffd0425d4090ffddcc82c9a5667971"],
      ["frontend.weights.ort", 2090728, "ac56e8ee7780e1f254ee26f2d9c9a3b3c6cfd2f6822cb3944924ae321f86dc50"],
      ["tokenizer.bin", 74587, "f172da002a818b9968d5c7a995cc7c51acf2168331ab5f914b5b0860ceab8236"],
    ],
  },
  ko: {
    folder: "tiny-ko/quantized/tiny-ko",
    files: [
      ["decoder_model_merged.ort", 58327336, "95aa9f2e764b80625d2889d6ec9f05c965808e540ac50c16abd10c7ea33fe44b"],
      ["encoder_model.ort", 13238176, "947260d46252f48eada86a34986b3f70c01d68a343959949a77375b94debd055"],
      ["tokenizer.bin", 249974, "6884b35fd6377d4c4d32336a0bc152f36b64d1e45b6503683cdc238250a8472d"],
    ],
  },
};

const CACHE = "muse-talk-ears";

export async function fetchFiles(language: Heard, progress: (fraction: number) => void): Promise<Files> {
  const { folder, files } = MODELS[language];
  const total = files.reduce((sum, [, size]) => sum + size, 0);
  const cache = await caches.open(CACHE).catch(() => null); // some private windows have none
  let received = 0;
  const count = (bytes: number) => progress((received += bytes) / total);
  const out: Files = {};
  for (const [name, size, sha256] of files) {
    const key = `https://muse-talk.invalid/${sha256}`; // never fetched; names the content
    const kept = await cache?.match(key);
    if (kept) {
      out[name] = new Uint8Array(await kept.arrayBuffer());
      count(size);
      continue;
    }
    const bytes = await download(`${ROOT}${folder}/${name}`, size, count);
    if ((await digest(bytes)) !== sha256) throw new Error(`${name}: wrong hash`);
    out[name] = bytes;
    await cache?.put(key, new Response(bytes)).catch(() => {}); // a full disk only means another download
  }
  return out;
}

async function download(url: string, size: number, count: (bytes: number) => void) {
  const res = await fetch(url);
  if (!res.ok || !res.body) throw new Error(`${url}: ${res.status}`);
  const bytes = new Uint8Array(size);
  const reader = res.body.getReader();
  let at = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    if (at + value.length > size) throw new Error(`${url}: longer than ${size} bytes`);
    bytes.set(value, at);
    at += value.length;
    count(value.length);
  }
  if (at !== size) throw new Error(`${url}: ${at} bytes, not ${size}`);
  return bytes;
}

async function digest(bytes: Uint8Array<ArrayBuffer>): Promise<string> {
  const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
  return Array.from(hash, (b) => b.toString(16).padStart(2, "0")).join("");
}
