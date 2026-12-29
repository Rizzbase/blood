# Proof

What is proven, how, and what is not. Nothing in this file upgrades a
claim beyond its evidence.

## Proven

| Claim | Evidence |
| --- | --- |
| Exact V1 envelope bytes | Blood test seals `hello` with fixed salt and nonce and asserts the full 57 byte envelope. The Node reference in `tools/conformance.mjs` reproduces the same bytes independently. |
| Wrong passphrase refused | Blood tests assert `AuthenticationFailed` at envelope level and refusal at database level. |
| Tamper refused | Tests flip a ciphertext byte and a header byte. Both fail authentication. |
| Brainrot round trip | Tests cover known encoding, empty input, extra spaces, invalid words, odd word counts and every byte value 0 to 255. |
| Document lifecycle | Insert, duplicate refusal, put replace, sorted list, delete, missing document refusal, save and reopen, all on in memory services. |
| Sealed export and import | Exported bytes import to a second path and reopen with the same passphrase and records. |
| Mirror integrity | Manifest counts, SHA 256 read back, verify true for the real mirror and false for a wrong digest. |
| Conformance vectors | `conformance/vectors.json` holds 4 envelopes and 2 Brainrot vectors. CI runs `node tools/conformance.mjs --check`. |

## Verified runs

- 23 December 2026, Blood 0.0.20: `blood check` passed, `blood test`
  passed 3 of 3, `blood lint` reported 0 findings. That was the first
  public SDK, before the proof pack tests existed.
- 29 December 2026: conformance check passed locally, 4 envelopes and
  2 Brainrot vectors, and the reference benchmark ran with the sample
  counts in `docs/BENCHMARKS.md`.
- CI pins Blood 0.0.20 so every pull request re-proves check, test and
  lint on the verified version instead of a moving target.

## Not proven

- No independent security audit of this SDK or Blood `std.crypto`.
- No production use, no registry release, no backward compatibility
  promise before Blood 1.0.
- No Blood side benchmark numbers yet. Reference numbers measure the
  Node implementation only.
- The platform documents under `docs/` are design proposals. Ripple,
  Agent Passport in Blood, capability security and the Vein kernel are
  not shipped code in this repository.

## Reproduce

```sh
blood check
blood test
blood lint
node tools/conformance.mjs --check
node benchmarks/run.mjs
```
