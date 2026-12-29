#!/usr/bin/env node
// Rizzbase V1 conformance vector generator and verifier.
//
// Independent reference implementation of the envelope the Blood SDK
// speaks: PBKDF2 HMAC SHA256 with 600000 iterations, AES 256 GCM,
// 36 byte header as additional authenticated data, Brainrot text
// encoding. It exists so any SDK can prove byte exact agreement with
// the format without trusting another SDK.
//
// Usage:
//   node tools/conformance.mjs --write   regenerate conformance/vectors.json
//   node tools/conformance.mjs --check   verify vectors.json, exit 1 on drift
import { createCipheriv, createDecipheriv, pbkdf2Sync } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const WORDS = ["rizz", "skibidi", "gyatt", "sigma", "ohio", "aura", "delulu", "bussin",
  "yeet", "sus", "based", "slay", "drip", "mewing", "goated", "bet"];
const ITERATIONS = 600000;

export function encodeBrainrot(data) {
  const parts = [];
  for (const byte of data) parts.push(WORDS[byte >> 4], WORDS[byte & 15]);
  return parts.join(" ") + "\n";
}

export function decodeBrainrot(text) {
  const tokens = text.split(" ").map((t) => t.trim()).filter(Boolean);
  if (tokens.length % 2 !== 0) throw new Error("expected pairs of words");
  const out = [];
  for (let i = 0; i < tokens.length; i += 2) {
    const hi = WORDS.indexOf(tokens[i]);
    const lo = WORDS.indexOf(tokens[i + 1]);
    if (hi < 0 || lo < 0) throw new Error("invalid word");
    out.push((hi << 4) | lo);
  }
  return Buffer.from(out);
}

export function seal(plaintext, passphrase, salt, nonce) {
  const header = Buffer.concat([Buffer.from([82, 73, 90, 90, 1, 1, 0, 0]), salt, nonce]);
  const key = pbkdf2Sync(passphrase, salt, ITERATIONS, 32, "sha256");
  const cipher = createCipheriv("aes-256-gcm", key, nonce);
  cipher.setAAD(header);
  const body = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  return Buffer.concat([header, body, cipher.getAuthTag()]);
}

export function open(envelope, passphrase) {
  if (envelope.length < 52) throw new Error("file is truncated");
  if (envelope.subarray(0, 4).toString("latin1") !== "RIZZ") throw new Error("missing RIZZ header");
  const salt = envelope.subarray(8, 24);
  const nonce = envelope.subarray(24, 36);
  const key = pbkdf2Sync(passphrase, salt, ITERATIONS, 32, "sha256");
  const decipher = createDecipheriv("aes-256-gcm", key, nonce);
  decipher.setAAD(envelope.subarray(0, 36));
  decipher.setAuthTag(envelope.subarray(envelope.length - 16));
  return Buffer.concat([
    decipher.update(envelope.subarray(36, envelope.length - 16)),
    decipher.final(),
  ]);
}

const CASES = [
  { name: "hello", plaintext: "hello", passphrase: "correct horse" },
  { name: "empty", plaintext: "", passphrase: "correct horse" },
  {
    name: "project document",
    plaintext: "{\"version\":1,\"name\":\"Notes\",\"createdAt\":\"2026-12-29T00:00:00Z\",\"lobbies\":{}}",
    passphrase: "correct horse battery staple",
  },
  { name: "unicode", plaintext: "Yola ₦200,000 — café", passphrase: "päss phrase" },
];

function buildVectors() {
  const salt = Buffer.from([...Array(16).keys()]);
  const nonce = Buffer.from([...Array(12).keys()]);
  return {
    format: "rizzbase-v1",
    kdf: "PBKDF2-HMAC-SHA256",
    iterations: ITERATIONS,
    cipher: "AES-256-GCM",
    headerBytes: 36,
    saltHex: salt.toString("hex"),
    nonceHex: nonce.toString("hex"),
    brainrot: [
      { bytesHex: "00ff", text: encodeBrainrot(Buffer.from([0, 255])) },
      { bytesHex: "52495a5a", text: encodeBrainrot(Buffer.from("RIZZ")) },
    ],
    envelopes: CASES.map((c) => {
      const envelope = seal(Buffer.from(c.plaintext, "utf8"), c.passphrase, salt, nonce);
      return {
        name: c.name,
        plaintextUtf8: c.plaintext,
        passphrase: c.passphrase,
        envelopeHex: envelope.toString("hex"),
        brainrot: encodeBrainrot(envelope),
      };
    }),
  };
}

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const path = join(root, "conformance", "vectors.json");
const mode = process.argv[1] === fileURLToPath(import.meta.url) ? process.argv[2] : "import";

if (mode === "--write") {
  writeFileSync(path, JSON.stringify(buildVectors(), null, 2) + "\n");
  console.log("wrote", path);
} else if (mode === "--check") {
  const expected = buildVectors();
  const actual = JSON.parse(readFileSync(path, "utf8"));
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    console.error("conformance vectors drifted; regenerate with --write and review the diff");
    process.exit(1);
  }
  for (const v of actual.envelopes) {
    const opened = open(Buffer.from(v.envelopeHex, "hex"), v.passphrase).toString("utf8");
    if (opened !== v.plaintextUtf8) throw new Error(`round trip failed: ${v.name}`);
    if (!decodeBrainrot(v.brainrot).equals(Buffer.from(v.envelopeHex, "hex"))) {
      throw new Error(`brainrot mismatch: ${v.name}`);
    }
  }
  console.log(`conformance ok: ${actual.envelopes.length} envelopes, ${actual.brainrot.length} brainrot vectors`);
} else if (mode !== "import") {
  console.error("usage: node tools/conformance.mjs --write | --check");
  process.exit(2);
}
