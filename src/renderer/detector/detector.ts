import { AudioClassifier } from "@mediapipe/tasks-audio";
import { AudioWindower } from "../../domain/audio-windower";

// YAMNet input: 0.975 s of 16 kHz mono. Half-window hop so a sneeze is never only seen split in two.
const SAMPLE_RATE = 16_000;
const WINDOW_SAMPLES = 15_600;
const HOP_SAMPLES = WINDOW_SAMPLES / 2;

/** Loads the local model, opens the microphone and reports one "Sneeze" score per window. */
async function listen(): Promise<void> {
  const classifier = await AudioClassifier.createFromOptions(
    { wasmLoaderPath: "wasm/audio_wasm_internal.js", wasmBinaryPath: "wasm/audio_wasm_internal.wasm" },
    { baseOptions: { modelAssetPath: "models/yamnet.tflite" }, categoryAllowlist: ["Sneeze"] },
  );
  // Noise suppression would treat a sneeze as noise to be removed.
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: { channelCount: 1, echoCancellation: false, noiseSuppression: false },
  });
  stream.getAudioTracks()[0]?.addEventListener("ended", () => fail("microphone disconnected"));

  const context = new AudioContext({ sampleRate: SAMPLE_RATE });
  await context.audioWorklet.addModule("capture-worklet.js");
  const capture = new AudioWorkletNode(context, "capture", { numberOfOutputs: 0 });
  const windower = new AudioWindower(WINDOW_SAMPLES, HOP_SAMPLES);

  capture.port.onmessage = (event: MessageEvent<Float32Array>) => {
    for (const samples of windower.push(event.data)) {
      const categories = classifier
        .classify(samples, SAMPLE_RATE)
        .flatMap((result) => result.classifications[0]?.categories ?? []);
      const score = Math.max(0, ...categories.map((category) => category.score));
      window.patinhoDetector.report({ type: "score", score });
    }
  };
  context.createMediaStreamSource(stream).connect(capture);
  window.patinhoDetector.report({ type: "ready" });
}

function fail(reason: string): void {
  window.patinhoDetector.report({ type: "failed", reason });
}

listen().catch((error: unknown) => fail(String(error)));
