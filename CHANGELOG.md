# Changelog

## Unreleased

- Proof pack: expanded test suite covering Brainrot edge cases, tamper
  refusal, document lifecycle, sealed export and import, and mirror
  manifest verification.
- Conformance vectors for the V1 envelope with an independent Node
  reference verifier in `tools/conformance.mjs`.
- Reference benchmark in `benchmarks/run.mjs` with method and honest
  limits in `docs/BENCHMARKS.md`.
- CI workflow running Blood check, test and lint on the pinned verified
  version, plus the conformance check.
- Fuller example flow, agent memory and mirror backup examples.
- SECURITY.md, CONTRIBUTING.md, proof and conformance documents, banner
  and architecture visuals, rebuilt README.

## 2026-12-29

- Listed on Built with Blood, badge added to the README.
- Blood platform architecture design documents added under `docs/`.
  Design proposal only, nothing in them is shipped code.

## 2026-12-23

- First public Blood SDK. Exact V1 format, Flutter shaped API, verified
  with Blood 0.0.20: check passed, test passed 3 of 3, lint clean.
  GitHub only, no registry release, no production claim.
