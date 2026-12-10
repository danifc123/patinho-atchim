// Bundles main, preloads and renderer pages with esbuild and copies static assets into dist/.
// Type checking is done separately by `npm run typecheck`.
import { build } from "esbuild";
import { cp, mkdir, rm } from "node:fs/promises";

const DIST = "dist";

const FONT_FILES = ["press-start-2p-latin-400-normal.woff2", "press-start-2p-latin-ext-400-normal.woff2"];
const FONT_SOURCE = "node_modules/@fontsource/press-start-2p/files";

const nodeTarget = { bundle: true, platform: "node", format: "cjs", target: "node22", external: ["electron"] };

await rm(DIST, { recursive: true, force: true });

await Promise.all([
  build({ ...nodeTarget, entryPoints: ["src/main/main.ts"], outfile: `${DIST}/main/main.js`, sourcemap: true }),
  // Sandboxed preloads may only require("electron"): everything else must be bundled in.
  build({
    ...nodeTarget,
    entryPoints: ["src/preload/alert-preload.ts", "src/preload/control-preload.ts", "src/preload/detector-preload.ts"],
    outdir: `${DIST}/preload`,
  }),
  build({
    bundle: true,
    platform: "browser",
    format: "iife",
    target: "chrome130",
    entryPoints: {
      "alert/alert": "src/renderer/alert/alert.ts",
      "control/control": "src/renderer/control/control.ts",
      "detector/detector": "src/renderer/detector/detector.ts",
    },
    outdir: `${DIST}/renderer`,
  }),
]);

await cp("src/renderer", `${DIST}/renderer`, {
  recursive: true,
  filter: (source) => !source.endsWith(".ts"),
});
await mkdir(`${DIST}/renderer/fonts`, { recursive: true });
await Promise.all(FONT_FILES.map((file) => cp(`${FONT_SOURCE}/${file}`, `${DIST}/renderer/fonts/${file}`)));
await mkdir(`${DIST}/renderer/assets`, { recursive: true });
await cp("patinho_guarda_chuva.gif", `${DIST}/renderer/assets/patinho_guarda_chuva.gif`);

// Model and wasm are served from the detector page folder: everything is local.
const WASM_SOURCE = "node_modules/@mediapipe/tasks-audio/wasm";
await Promise.all(
  ["audio_wasm_internal.js", "audio_wasm_internal.wasm"].map((file) =>
    cp(`${WASM_SOURCE}/${file}`, `${DIST}/renderer/detector/wasm/${file}`),
  ),
);
await cp("resources/models/yamnet.tflite", `${DIST}/renderer/detector/models/yamnet.tflite`);

await cp("resources/icons/tray.ico", `${DIST}/icons/tray.ico`);

console.log("build ok");
