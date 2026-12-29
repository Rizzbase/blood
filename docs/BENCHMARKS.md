# Benchmarks

Honest numbers with method and limits. These measure the Node
reference implementation in `tools/conformance.mjs`, not the Blood
SDK. Blood side numbers belong here only after a Blood run on named
hardware with sample counts.

## Reference run, 29 December 2026

Node v24.22.1, Linux x86_64, shared virtual machine, warm cache.
Reproduce with `node benchmarks/run.mjs`.

| Operation | Samples | p50 | p95 |
| --- | ---: | ---: | ---: |
| Seal small document | 20 | 148.12 ms | 179.34 ms |
| Open small document | 20 | 150.60 ms | 165.84 ms |
| Seal 1 MiB | 10 | 150.38 ms | 156.62 ms |
| Open 1 MiB | 10 | 150.17 ms | 167.15 ms |
| Brainrot encode 1 MiB envelope | 10 | 250.96 ms | 473.56 ms |
| Brainrot decode 1 MiB envelope | 10 | 784.87 ms | 892.87 ms |

## Reading the numbers

- Seal and open are dominated by PBKDF2 at 600000 iterations. That cost
  is the security design, paid once per save and once per open, and it
  barely moves between a small document and 1 MiB.
- Brainrot text is the real size and speed cost. Every byte becomes two
  words, so a 1 MiB envelope is roughly 8 MB of text, and the simple
  reference codec spends longer on text than on cryptography.
- p95 at 10 samples is indicative only. Shared hardware noise is real.

## Rules for future numbers

Name the Blood version, hardware, sample count and whether PBKDF2 is
included. Compare against the previous run of the same operation.
Never compare a Blood number against a reference number as if they
were the same measurement.
