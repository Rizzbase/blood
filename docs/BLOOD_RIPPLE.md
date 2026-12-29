# Blood Ripple

Status: engineering design proposal. Nothing in this document is shipped,
audited or promised to users. Blood stays experimental and pre alpha until
the conformance work in section 15 passes in public.

## 1. What Ripple is

Ripple is a reactive change propagation engine written in Blood. One value
changes. Ripple works out exactly which derived values depend on it, in what
order they must recompute, and which of them can stay untouched because their
inputs settled back to the same value. The change travels through the
dependency graph like a ripple through water, and it stops the moment it
stops mattering.

Ripple exists for two systems that already share Blood.

1. Vein, the browser under Rizzbase. Blood already owns typed decisions for
   DOM shape, CSS specificity, layout maths and permission policy, while a
   Rust mirror still runs layout today. A browser is a giant dependency
   graph. One attribute changes and style, layout, paint and hit testing all
   owe work. Ripple is the engine that scopes that work to the smallest
   honest subtree instead of restyling and relaying out the whole page.
2. Rizzbase, the local first encrypted database. One record changes and
   queries, indexes, relations, time series rollups, sync packs and agent
   receipts all owe work. Ripple is the engine that propagates that change
   inside one encrypted file, under user keys, with no server in the loop.

The same core serves both. Vein gets incremental rendering. Rizzbase gets
incremental data. Blood gets a reason to exist that no general purpose
language is optimised for: owning the graph where change moves.

## 2. The problem in concrete terms

### 2.1 Vein today

The current pipeline runs end to end on every load. HTML becomes DOM. Rules
cascade into computed style. Block and inline layout produce a box tree. The
box tree paints. That is correct for a proof and wrong for a browser people
live in, because real pages mutate constantly. A class toggle on one card
must not restyle ten thousand nodes. A text edit in one paragraph must not
relay out the document. Without a propagation engine, every optimisation is
a hand written special case, and hand written special cases are where
browser bugs breed.

### 2.2 Rizzbase today

Queries decrypt and scan. Writes rewrite the file. That is honest and simple
at current scale, and it is the known ceiling. Relations, joins, aggregates
and time series already shipped on top of scanning. Each new feature that
derives data from other data either rescans everything or invents its own
cache invalidation rule. Cache invalidation invented per feature is how
databases quietly return stale answers.

### 2.3 The shared shape

Both systems need the same five guarantees.

1. A change names its dependents exactly. No guessing, no broad flush.
2. Dependents recompute in dependency order. Nobody reads a half updated
   world. This property is called glitch freedom.
3. A dependent whose inputs return to their previous values does no work
   and wakes nobody downstream. This property is called cutoff.
4. Work is budgeted. A huge ripple can pause, yield to input and paint, and
   resume without losing correctness.
5. Every propagation leaves a receipt. What changed, what recomputed, what
   was skipped and why. Receipts make the engine debuggable and make agent
   actions auditable, which matters for the Agent Passport direction in
   Rizzbase Cloud.

## 3. Design principles

1. The graph is data, not magic. Dependencies are explicit records that can
   be inspected, serialised, diffed and tested. No hidden global registry
   that only the runtime understands.
2. Blood owns decisions, hosts own effects. Ripple core is pure Blood:
   graph maths, scheduling, cutoff checks, policy. File access, network,
   paint and process control stay in the host shell, Rust for Vein and Go
   for the Rizzbase engine, behind narrow capability grants.
3. Denied by default. A ripple carries the capability set of its origin. A
   web page mutation cannot wake a cell that holds credential access. An
   agent proposal cannot wake a cell outside its project allowlist.
4. Determinism before speed. The same inputs in the same order produce the
   same wave, the same receipts and the same final state on every machine.
   Speed work that breaks determinism is rejected.
5. One file stays one file. Ripple state for Rizzbase persists inside the
   encrypted project file. No sidecar database, no server truth, no format
   fork between SDKs.
6. Honest limits in the open. Every phase ships with named limits, the same
   way Vein proofs and the Blood SDK already report what they cannot do.

## 4. Core model

### 4.1 Cells

A cell is the unit of state. Every cell has a stable identity, a kind, a
value or a recipe for deriving one, a version counter and a capability tag.

1. Source cells hold values written from outside the graph. A DOM attribute,
   a record field, a viewport width, a user key state.
2. Derived cells hold a pure function of other cells. Computed style for one
   node, the box for one element, one aggregate over a collection, one
   joined view row set.
3. Effect cells sit at the edge. Paint this region. Write this sync pack.
   Append this receipt. Effects run last, once per wave, and only when
   their inputs actually changed.

Cells never read the clock, the network or the filesystem. Anything from the
outside world enters as a source cell write, so a wave can be replayed from
its input log and produce the same result.

### 4.2 Edges

An edge records that one cell read another during its last computation.
Edges are discovered by execution, not declared by hand. When a derived cell
runs, every cell it reads is recorded. The next run may read a different
set, and the edge set updates to match. Conditional dependencies therefore
work naturally. A style rule that only applies above a width breakpoint
only depends on the viewport cell while the breakpoint is live.

Each edge stores the version of the input that the reader last consumed.
That single number drives cutoff. If the input version has not moved, the
reader is clean. If it moved and returned, the reader is still clean.

### 4.3 Waves and epochs

A wave is one propagation pass. One or more source writes open a wave. The
scheduler walks dependents in dependency order, recomputes what is dirty,
applies cutoff where values settle, and closes the wave when no dirty cell
remains or the work budget runs out. Each wave carries an epoch number that
increases by one per wave, and every cell records the epoch that last
changed it. Epochs make stale reads detectable in tests and make receipts
sortable without trusting wall clocks.

Writes that arrive during a wave do not join it. They queue for the next
wave. This rule is what keeps glitch freedom provable instead of hopeful.

### 4.4 Heights

Every cell carries a height, defined as one plus the tallest height among
its inputs, with source cells at height zero. Heights give the scheduler a
total order that respects dependencies. Processing dirty cells from lowest
height to highest guarantees a cell only runs after every input has settled
for this wave. When dynamic edges change the shape of the graph, heights
repair locally. Only the affected cone is remeasured, never the whole
graph, unless the cone is the whole graph, in which case the receipt says
so plainly.

## 5. The scheduler

The scheduler is the heart of Ripple and the part that must be boring,
provable and fast in that order.

1. Mark. Source writes bump versions and mark direct dependents dirty. Dirty
   marks carry the wave epoch, so marks from an older wave can never be
   mistaken for current work.
2. Order. Dirty cells enter a priority queue keyed by height, then by cell
   identity as a tie breaker. Identity ordering is what makes two runs of
   the same wave byte identical in their receipts.
3. Check. Before recomputing, a cell compares the current version of every
   input against the version it last consumed. If none moved, the cell is
   clean and leaves the queue without running. This check is where cutoff
   pays for itself.
4. Run. A cell that must recompute runs its pure function. Reads during the
   run rebuild its edge set. If the new value equals the old value under the
   cell equality rule, its version does not move and its dependents stay
   asleep.
5. Effects. Effect cells run after all derived cells settle, in identity
   order, exactly once per wave. An effect that writes a source cell queues
   that write for the next wave. Effects never write inside their own wave.
6. Budget. The scheduler counts recomputations against a budget supplied by
   the host. When the budget runs out mid wave, the wave parks with its
   queue intact. The host can paint, handle input, then resume the same
   wave. Parked waves are visible in receipts, so jank has a name and a
   cause instead of a mystery.

Cycle handling is explicit. A derived cell that reads itself, directly or
through a chain, is a programming error, not a runtime surprise. The
scheduler detects the cycle when heights cannot settle, refuses the wave,
keeps the previous settled state, and writes a receipt naming the cycle
path. The graph stays usable. One bad cell cannot wedge the browser or the
database.

## 6. Equality and cutoff rules

Cutoff is only as honest as equality. Ripple defines equality per cell kind,
never by accident.

1. Numbers, booleans and enums compare by value.
2. Text compares by content hash first, then by content when hashes match
   and the cell asks for certainty. Hash only mode is allowed for paint
   hints and forbidden for anything that guards money, keys or permissions.
3. Records and style objects compare field by field over the fields the
   reader actually consumed. A record edit to an unread field does not wake
   the reader. This is field level cutoff, and it is where most of the
   saved work lives.
4. Collections compare by membership version plus per item versions. Adding
   one record to a collection wakes aggregates that count it and leaves
   aggregates filtered away from it asleep.
5. Boxes and rects compare by exact geometry. A layout pass that lands on
   the same rect does not repaint.

Every equality rule is named in the cell definition, so a reviewer can see
exactly what sameness means for that cell before trusting the optimisation.

## 7. Ripple inside Vein

Vein maps its pipeline onto cells in stages, matching the existing
architecture where Blood owns decisions and the Rust shell owns effects.

1. DOM cells. One source cell per node for attributes and text, one derived
   cell per node for child list shape. A mutation writes one source cell.
2. Style cells. One derived cell per node computing cascade results from
   matching rules, inherited values from the parent style cell and viewport
   cells for breakpoints. Specificity maths already lives in Blood. Ripple
   decides which nodes owe a restyle, which today is every node and under
   Ripple is only the dirty cone.
3. Layout cells. One derived cell per box. Block layout reads child boxes
   and containing width. Inline layout reads text metrics cells. A text edit
   ripples up through ancestors whose height changes and stops at the first
   ancestor whose box settles unchanged. Fixed height containers become
   natural firebreaks, exactly as browser engineers already reason about
   them, except the engine proves it per wave instead of hoping.
4. Paint cells. Effect cells per layer. A paint effect runs only when its
   layer geometry or style version moved. Scrolling becomes a source cell
   write that moves a transform effect and wakes no layout at all.
5. Hit test cells. Derived from box cells, invalidated only where geometry
   moved, so pointer handling never walks a stale tree.

Workspaces in Vein, the Focus Build Read Rest pills, become separate graphs
sharing one scheduler. A background workspace graph can park its waves under
a tiny budget while the foreground graph runs at full budget. Tab switching
then costs a budget change, not a rebuild.

The shield, which is visual state only in proof 0.0.6, gains a real job
under Ripple. Capability tags ride every cell, so the shield can show which
origins hold live grants and which waves crossed a capability boundary. The
claim stays honest: the shield shows graph facts, and enforcement still
lives in the host process boundary.

## 8. Ripple inside Rizzbase

Rizzbase maps its data model onto the same engine with different cells.

1. Record cells. One source cell per record, with field level versions. An
   update to one field bumps one field version.
2. Index cells. Derived cells maintaining secondary indexes as sorted runs.
   A record write ripples into exactly the indexes whose key fields moved.
3. Relation cells. Foreign key checks and join views become derived cells
   over record and index cells. Restrict delete becomes a derived boolean
   cell that an effect cell consults before allowing the write to commit.
4. Aggregate cells. Counts, sums and grouped rollups maintain running
   values from deltas. A wave carries the delta, so an aggregate updates in
   time proportional to the change, not the collection.
5. Time series cells. Rollup buckets are derived cells over raw point cells.
   A late point landing in an old bucket ripples only through that bucket
   chain.
6. Query cells. A standing query is a derived cell with subscribers. SDKs
   expose it as a live result that emits only when the result version moves.
   This is the feature developers actually feel: data that stays correct
   without polling and without a server.
7. Sync cells. Effect cells that seal changed records into encrypted change
   packs for the mini cloud. The pack contains ciphertext and version
   metadata only, matching the existing rule that cloud storage holds
   ciphertext and nothing readable.

Writes stay transactional. A wave either commits fully inside the file or
not at all. A crash mid wave replays from the input log on next open and
lands on the same settled state, because waves are deterministic.

## 9. Persistence format

Ripple state must survive inside one encrypted file without breaking the
format promises SDKs already make.

1. The graph header records epoch, cell count, edge count and the format
   version of the ripple section.
2. Cell records store identity, kind, height, version, equality rule and
   capability tag. Values for source cells live where they already live,
   records in collections and nodes in the DOM store. Derived values are
   cached with the input versions they consumed, so reopening a file does
   not recompute the world.
3. Edge records store reader, input and consumed version. Edges are the
   largest section in big graphs, so they store as sorted runs of compact
   integers and compress well before encryption.
4. The input log stores source writes per wave until the wave commits, then
   folds into a checkpoint. The log is what makes crash replay and receipt
   audit possible.
5. Everything sits inside the existing authenticated encryption envelope.
   Ripple adds no new key, no plaintext metadata section and no server side
   copy. A stolen file reveals the same nothing it reveals today.

Format evolution follows the standing rule. Old files stay readable forever.
A file without a ripple section opens with an empty graph and builds cells
lazily as features ask for them. A file with a newer ripple section than the
reader understands opens in read only degraded mode with a plain message,
never a silent wrong answer.

## 10. Sync and merge

Two devices edit the same project offline. Each runs its own waves. On
reconnect, change packs exchange source writes with their epoch and device
identity. Merge rules stay small enough to explain on one page.

1. Source writes merge by record and field. Different fields merge cleanly.
   The same field written on both devices resolves by a rule the project
   chooses at creation: last writer wins by hybrid clock, or keep both and
   surface a conflict cell for the owner to settle.
2. Derived cells never sync. They recompute locally from merged sources.
   Syncing derived state is how replicas drift into disagreement that no
   merge rule can repair.
3. After merge, one wave runs over the merged writes. Receipts from both
   devices chain into the local receipt log, so history stays complete on
   every device that holds the keys.
4. The cloud sees ciphertext packs and sizes. It cannot order, merge or
   inspect. Ordering intelligence lives on devices that hold keys, which is
   the whole point of the product.

## 11. Security model

Ripple inherits the capability discipline already in Blood. Web content
starts with nothing granted. Cells carry capability tags. Waves carry the
capability set of their origin, and a wave may only wake cells whose tags
fit inside that set. A page script that mutates its own DOM cannot ripple
into credential cells, history cells or another origin graph, because those
cells sit outside its capability set and the scheduler refuses the edge at
creation time, not at read time.

Agent access follows the Agent Passport shape. A passport grants scoped
read of context, history and receipts, plus proposal writes that execute
nothing alone. Under Ripple, an approved proposal becomes a source write
with the passport identity stamped on the wave. The receipt chain then
shows exactly which agent proposed, which owner approved and which cells
moved. Revoking a passport kills its sessions and its queued waves at once,
matching the revocation behaviour already built for passports.

Resource limits are security controls, not performance garnish. Every graph
has caps on cell count, edge count, wave length and receipt size. A hostile
page that tries to build a million cell graph hits the cap, parks, and
shows a plain notice. The host stays alive. Limits are named per surface:
browser tab, database project, agent session.

## 12. API sketch

The surface stays small. Developers declare cells and read values. The
engine owns ordering. Names below are proposals for review, written in the
Blood style the Vein core already uses.

```blood
namespace ripple

pub struct CellId {
    pub raw: u64
}

pub enum CellKind {
    Source
    Derived
    Effect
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

Reading a cell inside a derived function records the edge. Reading outside
a wave returns the settled value and records nothing. Writing outside a
wave queues the write and returns the epoch that will carry it. Settling
runs the scheduler under a budget and returns the receipt. Hosts call
settle from their frame loop or commit path, so Ripple never owns a thread
the host did not give it.

SDK exposure follows the existing parity rule. Node and Python first, since
they carry current releases, then Go, then the rest as each SDK proves the
conformance vectors. Flutter and Rust registry work stays ahead of Ripple
in the queue. Ripple must not become the excuse that delays shipping what
already exists.

## 13. Runtime architecture

1. Blood core. Graph storage maths, height repair, scheduler, cutoff checks,
   equality rules, capability checks, receipt construction. Pure functions
   over explicit state, testable with blood test the same way Vein core
   decisions are tested today.
2. Host shell. Vein Rust shell owns processes, network, paint and input.
   Rizzbase Go engine owns file access, encryption envelope and commit.
   Shells translate outside events into source writes and effect results
   into action.
3. Storage adapter. One interface with three implementations: in memory for
   tests, file backed inside the encrypted project for Rizzbase, profile
   backed inside the encrypted Vein profile. Same graph maths everywhere.
4. Receipt log. Append only, hash chained, capped with checkpoint folding.
   Receipts are the debugging surface, the audit surface and the support
   surface. When a user reports wrong data, the receipt chain is the first
   place anyone looks.

Concurrency stays deliberately plain. One scheduler thread per graph.
Parallelism comes from many graphs, workspaces in Vein and projects in
Rizzbase, not from racing inside one wave. Determinism is worth more than
the last core of throughput at this stage, and the receipt format stays
identical when parallel wave execution arrives later behind the same
ordering rules.

Backpressure is explicit. Source write queues have caps. A producer that
outruns the scheduler gets a plain refusal with the queue depth, never
silent dropping. In Vein that refusal surfaces as dropped mutation batches
the page can retry. In Rizzbase it surfaces as a write error the SDK
returns honestly.

## 14. Observability

Every wave receipt records epoch, origin identity, source writes, cells
recomputed, cells skipped by cutoff, cells parked by budget, effect cells
run and wall time measured by the host. Receipts chain by hash, so a
missing receipt is detectable. Tooling built on receipts:

1. A graph inspector for Studio and Vein developer view, showing the dirty
   cone of the last wave over the real graph.
2. A wave replay command that reruns an input log against a checkpoint and
   diffs receipts. This is the regression test harness and the bug report
   format in one.
3. Budget warnings when parked waves repeat, naming the cells that keep
   eating the frame.

No telemetry leaves the device by default. Receipts belong to the owner,
inside the encrypted file or profile, exportable by the owner alone.

## 15. Testing and conformance

Ripple is not real until these pass in public, in this order.

1. Unit tests in Blood for height repair, cutoff, cycle refusal, budget
   parking and capability refusal, in the style of the current Vein core
   tests.
2. Property tests. Random graphs, random writes, assert glitch freedom by
   checking no derived cell ever observes mixed epoch inputs, and assert
   final state equals a naive full recompute.
3. Conformance vectors. Fixed graphs with fixed write sequences and expected
   receipts, shared across every SDK and the Go engine, the same discipline
   the file format already demands.
4. Vein proof. A page where one class toggle restyles one card, with the
   receipt showing recomputed cells in the tens, not the thousands, and a
   screenshot proving the paint matches a full pipeline render.
5. Rizzbase proof. A collection where one record edit updates a standing
   aggregate query, with the receipt showing delta work only, plus crash
   replay landing on identical state.
6. Adversarial tests. Cycle bombs, graph size bombs, capability escape
   attempts and receipt tampering, each refused with a plain receipt.

## 16. Performance budgets

Budgets are targets to prove or revise with measurements, stated now so the
work has a bar.

1. Scheduler overhead per recomputed cell stays under one microsecond on a
   modest laptop, measured with the benchmark method the project already
   publishes, sample count and limits beside every number.
2. A Vein wave touching one card in a ten thousand node page recomputes
   under one percent of cells.
3. A Rizzbase aggregate wave over a hundred thousand record collection runs
   in time proportional to changed records, proven by receipt counts rather
   than wall clock alone.
4. Opening a project file with a warm ripple cache performs zero derived
   recomputation before first query.
5. Receipt writing adds under five percent to wave time at default caps.

## 17. Failure modes

1. Cycle in the graph. Wave refused, previous state kept, receipt names the
   cycle. Covered in section 5.
2. Budget exhaustion forever. A graph that never settles under its budget
   surfaces a standing warning and sheds effect cells first, paint hints
   before data correctness, always.
3. Corrupt ripple section. Checksum failure inside the envelope falls back
   to rebuilding the graph from source values, with a receipt recording the
   rebuild. Data survives. Caches are expendable by design.
4. Clock disagreement between devices. Hybrid clocks bound the damage, and
   conflict cells surface what rules cannot settle. No silent overwrite of
   owner data.
5. Host shell bug feeding wrong source writes. Receipts and replay make the
   bug findable after the fact, which is the most any engine can promise.

## 18. Rollout phases

1. Phase zero. This document reviewed and corrected by Paul. No code.
2. Phase one. Blood core scheduler with unit and property tests, in memory
   storage only, inside this repository as an experimental module.
3. Phase two. Vein integration behind a flag. Style and layout cells for
   the proof pipeline, receipts visible in developer view, full pipeline
   kept as the reference render for diffing.
4. Phase three. Rizzbase standing queries and aggregate cells behind early
   access, file format section added with old file readability proven.
5. Phase four. Sync merge over change packs, conflict cells, receipt
   chaining across devices.
6. Phase five. SDK parity by conformance vectors, docs, benchmark page
   update with method and limits.

Each phase ships only when its proof from section 15 passes. A phase that
misses its proof stays a branch, and the README keeps saying experimental.

## 19. Open questions for Paul

1. Name. Ripple fits the propagation idea and sits naturally beside Vein
   and Blood. Keep it, or does the engine want a harder name?
2. Conflict rule default. Last writer wins is simpler. Keep both is safer
   for owner data. Which default ships?
3. Standing queries in SDKs. Live results are the developer facing prize.
   Do they land before or after sync merge?
4. Budget defaults. Frame budget for Vein and commit budget for Rizzbase
   need numbers from real hardware, including a weak laptop, before phase
   two.
5. Receipt retention. How much history does the file keep before folding
   into checkpoints, given file size pressure on the free tier?

## 20. Non goals

1. No general purpose reactive framework for arbitrary apps. Ripple serves
   Vein and Rizzbase first. Generality can earn its way in later.
2. No server side propagation. The cloud stores ciphertext. Devices think.
3. No JavaScript execution work. That stays its own Vein decision with its
   own process boundary.
4. No format break. Old files open. Old SDKs keep working against files
   they understand.
5. No production claim before conformance, adversarial tests and an
   independent review of the capability model.
