# Conformance and Benchmarks

Status: design proposal. Proof discipline is the product. A feature without
vectors is a rumour.

## Conformance layers

1. Unit tests in Blood for kernel maths: heights, cutoff, cycle refusal,
   budget parking, capability refusal, attenuation monotonicity.
2. Property tests. Random graphs and writes assert glitch freedom, final
   state equal to naive full recompute, receipts deterministic across runs.
3. Shared vectors. Fixed graphs, write sequences, capability scenarios,
   passport handshakes and file sections with expected receipts, run by
   Blood, Go engine, Rust shell and every SDK.
4. Adversarial vectors. Cycle bombs, graph bombs, capability escape,
   token replay, receipt tampering, malformed sync packs. Each refused
   with a plain receipt.
5. Surface proofs. Vein incremental render diffs, Rizzbase standing query
   deltas, crash replay identity, passport proposal to receipt chain.
6. Format vectors. Old files open, newer sections degrade read only, no
   silent wrong answers ever.

## Vector format

Each vector carries identity, version, input log, capability setup,
expected settled values, expected receipt counters and expected refusals.
Vectors are data files in this repository, reviewed like code, versioned
with the format. A vector change without a design note is rejected in
review.

## Benchmark discipline

Numbers publish with method, sample count, host, previous number and
limits beside them, the standard the Rizzbase benchmark page already sets.
Production key derivation stays on in data benchmarks. Kernel benchmarks
state graph shape, because a chain and a wide fan are different sports.

## Budget targets to prove or revise

1. Scheduler overhead under one microsecond per recomputed cell on a modest
   laptop, graph shape stated.
2. Vein single card toggle in a ten thousand node page recomputes under one
   percent of cells, receipt counts published.
3. Rizzbase aggregate wave over a hundred thousand records costs in
   proportion to changed records, receipt counts published.
4. Warm reopen performs zero derived recomputation before first query.
5. Receipt writing adds under five percent to wave time at default caps.
6. Passport handshake to context pack under one second on a weak network,
   measured, not asserted.

## Release gates

1. Vectors green in every implementation that claims the feature.
2. Adversarial vectors green.
3. Benchmarks rerun on the release candidate, method unchanged or change
   explained.
4. Docs updated in the same change. Stale docs block release.
5. Limits named in README in plain language.
