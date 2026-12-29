# Ripple Kernel

Status: design proposal. The full Ripple design lives in BLOOD_RIPPLE.md.
This document fixes the kernel contract the platform builds on.

## Contract

1. Cells are the unit of state: source, derived and effect kinds, each with
   stable identity, version, height, equality rule and capability tag.
2. Edges are discovered by execution and store the consumed input version.
3. Waves propagate change in height order, then identity order, so runs are
   deterministic and receipts are byte comparable.
4. Cutoff stops propagation where values settle, including field level
   cutoff for records and style objects.
5. Effects run last, once per wave. Writes during a wave queue for the next
   wave.
6. Budgets park waves without losing correctness. Parked state is visible
   in receipts.
7. Cycles refuse the wave, keep previous settled state, and name the cycle
   path in the receipt.
8. Capability sets ride waves. A wave wakes only cells inside its set.
9. Every wave leaves a hash chained receipt with recomputed, skipped,
   parked and effect counts.

## Kernel state machine

1. Idle. No dirty cells. Source writes open a wave.
2. Marking. Direct dependents of written sources take dirty marks stamped
   with the wave epoch.
3. Settling. The scheduler drains the priority queue under budget.
4. Effects. Effect cells run in identity order.
5. Commit. Receipt appends, input log folds toward checkpoint, epoch
   advances.
6. Parked. Budget exhausted mid wave. Queue and marks persist. Host resumes
   settling when ready.
7. Refused. Cycle or capability escape detected. Previous settled state
   stands. Receipt explains.

## Height repair

Dynamic edges change graph shape. Heights repair only inside the affected
cone. If the cone is the whole graph, the receipt says so. Height repair
cost is a receipt counter, so pathological graphs are visible before they
hurt users.

## Equality registry

Equality rules are named, reviewed and versioned: value equality for
numbers and enums, content equality for text, field subset equality for
records and style, membership plus item versions for collections, exact
geometry for boxes. Hash only equality is allowed for paint hints and
forbidden for money, keys and permissions.

## Persistence

Kernel state persists inside the encrypted project file or Vein profile:
graph header, cell records, edge runs, cached derived values with consumed
versions, input log until checkpoint, receipt chain. No new key. No
plaintext metadata. Old files without a kernel section open with an empty
graph and build cells lazily. Newer sections than the reader understands
open read only with a plain message.

## Concurrency stance

One scheduler thread per graph. Parallelism across graphs: Vein workspaces,
Rizzbase projects, agent sessions. Parallel wave execution may arrive later
behind identical ordering rules and identical receipts, or not at all if
measurements say the simple model wins.

## Kernel API sketch

```blood
namespace ripple

pub struct CellId {
    pub raw: u64
}

pub struct WaveReceipt {
    pub epoch: u64
    pub recomputed: u64
    pub skipped_by_cutoff: u64
    pub parked: bool
    pub cycle_refused: bool
}

pub fn source(initial_version: u64) -> CellId
pub fn derived(height_hint: u64) -> CellId
pub fn write(cell: CellId, new_version: u64) -> u64
pub fn read(cell: CellId) -> u64
pub fn settle(budget: u64) -> WaveReceipt
pub fn receipt(epoch: u64) -> WaveReceipt
```

Names are proposals. The contract above matters more than the spelling.
