#!/usr/bin/env node
// Reference implementation benchmark for the Rizzbase V1 envelope.
// This measures the Node reference in tools/conformance.mjs, not the
// Blood SDK. It exists to show where time goes: PBKDF2 at 600000
// iterations dominates every seal and open by design. Publish Blood
// numbers only from a Blood run on named hardware, with sample count.
import { performance } from "node:perf_hooks";
import { decodeBrainrot, encodeBrainrot, open, seal } from "../tools/conformance.mjs";

const salt = Buffer.from([...Array(16).keys()]);
const nonce = Buffer.from([...Array(12).keys()]);

function bench(name, samples, fn) {
  const times = [];
  for (let i = 0; i < samples; i++) {
    const start = performance.now();
    fn();
    times.push(performance.now() - start);
  }
  times.sort((a, b) => a - b);
  const p50 = times[Math.floor(times.length / 2)];
  const p95 = times[Math.min(times.length - 1, Math.floor(times.length * 0.95))];
  console.log(`${name}: samples=${samples} p50=${p50.toFixed(2)}ms p95=${p95.toFixed(2)}ms`);
  return { name, samples, p50, p95 };
}

const small = Buffer.from("{\"version\":1,\"name\":\"Notes\",\"lobbies\":{}}");
const sealedSmall = seal(small, "correct horse", salt, nonce);
const large = Buffer.alloc(1024 * 1024, 65);
const sealedLarge = seal(large, "correct horse", salt, nonce);

bench("seal small document (includes PBKDF2 600000)", 20, () => seal(small, "correct horse", salt, nonce));
bench("open small document (includes PBKDF2 600000)", 20, () => open(sealedSmall, "correct horse"));
bench("seal 1 MiB (includes PBKDF2 600000)", 10, () => seal(large, "correct horse", salt, nonce));
bench("open 1 MiB (includes PBKDF2 600000)", 10, () => open(sealedLarge, "correct horse"));
bench("brainrot encode 1 MiB envelope", 10, () => encodeBrainrot(sealedLarge));
const encoded = encodeBrainrot(sealedLarge);
bench("brainrot decode 1 MiB envelope", 10, () => decodeBrainrot(encoded));
console.log(`node ${process.version} on ${process.platform} ${process.arch}`);
