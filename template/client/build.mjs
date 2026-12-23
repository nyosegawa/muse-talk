// Client bundle for the space, plus the ears worker.
//
// buildClient() is the SDK's own build of the page (one JS bundle). The ears
// worker is bundled separately afterwards into dist/assets/ears.worker.data:
// the staged client must contain exactly one JS bundle, so the worker ships as
// a data file that the page fetches and starts from a Blob URL. A Japanese
// character's worker has chibi-asr with its wasm inlined as base64. Another
// language's has Moonshine on ONNX Runtime, whose larger wasm goes beside it,
// compressed, as ears.wasm.data.
import { readFile, writeFile } from "node:fs/promises";
import { gzipSync } from "node:zlib";
import { buildClient } from "@hatch/space-sdk/build";
import character from "../server/src/character.json";

await buildClient();

const wasmBase64 = {
  name: "wasm-base64",
  setup(build) {
    build.onLoad({ filter: /\.wasm$/ }, async (args) => ({
      contents: `export default ${JSON.stringify((await readFile(args.path)).toString("base64"))};`,
      loader: "js",
    }));
  },
};

const japanese = (character.language ?? "ja") === "ja";

const workers = await Bun.build({
  entrypoints: [`${import.meta.dir}/src/core/${japanese ? "ears.worker" : "ears.moonshine.worker"}.ts`],
  outdir: `${import.meta.dir}/dist/assets`,
  target: "browser",
  minify: true,
  naming: { entry: "ears.worker.data", asset: "[name]-[hash].[ext]", chunk: "[name]-[hash].[ext]" },
  plugins: [wasmBase64],
});
if (!workers.success) {
  for (const log of workers.logs) console.error(log.message);
  throw new Error("ears worker bundle failed");
}
if (!japanese) {
  const wasm = `${import.meta.dir}/../node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.wasm`;
  await writeFile(`${import.meta.dir}/dist/assets/ears.wasm.data`, gzipSync(await readFile(wasm), { level: 9 }));
}
