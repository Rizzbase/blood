# Blood Platform Roadmap

Status: design proposal. Phases advance on proof, not on dates. A phase
that misses its exit proof stays a branch and the README keeps saying
experimental.

## Phase zero, design

Entry: this document set.
Work: Paul review, naming decisions, conflict rule default, budget numbers
from real hardware including a weak laptop.
Exit: open questions answered in writing, document set merged.

## Phase one, kernel in memory

Entry: phase zero exit.
Work: ripple.kernel, ripple.scheduler, ripple.receipts, cap.grants,
cap.attenuate, cap.limits in Blood, in memory storage, unit and property
tests.
Exit: glitch freedom and determinism property tests green, adversarial
kernel vectors green.

## Phase two, Vein incremental proof

Entry: phase one exit.
Work: vein.dom, vein.style, vein.layout cells behind a flag in the proof
pipeline, full pipeline kept as reference render, receipts in developer
view.
Exit: restyle and layout proofs pass with empty paint diffs and published
receipt counts.

## Phase three, data standing queries

Entry: phase one exit, format section design reviewed.
Work: data.records, data.indexes, data.aggregates, data.queries, kernel
section inside the encrypted file, old file readability vectors.
Exit: standing aggregate proof, crash replay identity, warm reopen proof.

## Phase four, passport everywhere

Entry: Cloud passport gate decision by Paul, phase three exit for data
passport.
Work: data passport, Vein passport, unified owner audit view, proposal
waves across surfaces.
Exit: proposal to receipt chain proof on each surface, revocation proof
under queued work, independent capability review scheduled.

## Phase five, sync merge

Entry: phase three exit.
Work: data.sync change packs, hybrid clocks, conflict cells, receipt
chaining across devices.
Exit: two device offline edit proof, conflict surfacing proof, ciphertext
only pack inspection.

## Phase six, SDK parity and public proof

Entry: phases two to five proofs green.
Work: Node and Python first, then Go, then remaining SDKs by vectors,
benchmark page update, docs sweep, registry decisions for Rust and Flutter
kept ahead of platform claims.
Exit: vectors green everywhere the feature is claimed, limits named,
independent review published or honestly pending.

## Standing rules across all phases

1. Quality over speed, safe gains only, no security or format break.
2. Copy nothing already built. Every feature deepens one encrypted file,
   user keys, offline use, portability or developer income without backend
   rent, or it is rejected.
3. Announce nothing before its proof. Gates stay off until Paul flips them.
4. Money spend needs Paul word. This roadmap spends nothing by itself.
