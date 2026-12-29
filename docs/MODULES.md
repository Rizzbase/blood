# Blood Platform Modules

Status: design proposal. Module names are proposals for review. A module
exists when its conformance vectors pass, not when its name appears here.

## Reading guide

Each module lists purpose, inputs, outputs, invariants and the surface that
feels it first. Invariants are the contract. A change that breaks an
invariant is a breaking change and needs a version bump plus new vectors.

## Ripple kernel modules

### ripple.kernel

Purpose: own cells, edges, versions, heights and epochs.
Inputs: cell declarations, source writes.
Outputs: settled values, dirty cones, wave receipts.
Invariants: glitch freedom, deterministic ordering by height then identity,
cycle refusal keeps previous settled state.
First surface: Vein style and layout, Rizzbase standing queries.

### ripple.scheduler

Purpose: order dirty cells, apply cutoff checks, run effects last, park
waves when the host budget runs out.
Inputs: dirty marks, budget, capability set of the wave origin.
Outputs: recomputation order, parked queue, receipt counters.
Invariants: effects run once per wave, writes during a wave queue for the
next wave, parked waves resume exactly where they stopped.
First surface: Vein frame loop, Rizzbase commit path.

### ripple.receipts

Purpose: hash chained record of every wave.
Inputs: wave facts from the scheduler.
Outputs: receipt log, replay inputs, audit views.
Invariants: append only, missing receipt detectable, receipts contain no
record content and no secrets.
First surface: Studio graph inspector, Cloud passport audit.

## Capability modules

### cap.grants

Purpose: define capability sets and check membership.
Inputs: grant requests, owner approvals.
Outputs: granted sets with expiry and scope.
Invariants: denied by default, grants name their scope in plain language an
owner can read before approving.
First surface: Vein origin permissions, Cloud machine keys.

### cap.attenuate

Purpose: derive narrower capability sets from wider ones.
Inputs: a capability set, a narrowing rule.
Outputs: a subset set that can never widen again.
Invariants: attenuation is monotonic, derived sets carry their parent
identity for audit.
First surface: Agent Passport scopes, workspace graphs in Vein.

### cap.revoke

Purpose: kill grants, sessions and queued waves at once.
Inputs: revocation order from the owner.
Outputs: revoked identities, cancelled wave list, receipt.
Invariants: revocation is immediate and total for the named identity,
including work already queued.
First surface: Agent Passport revocation, already proven in Cloud.

### cap.limits

Purpose: resource caps per graph, origin, project and agent session.
Inputs: cap configuration, live counters.
Outputs: refusals with plain reasons and current depth.
Invariants: caps refuse loudly, never drop silently, never corrupt settled
state.
First surface: hostile page defence in Vein, free tier guardrails in Cloud.

## Data kernel modules

### data.records

Purpose: record cells with field level versions inside one encrypted file.
Invariants: field edits bump only field versions, unread fields wake
nobody.

### data.indexes

Purpose: secondary indexes as derived sorted runs.
Invariants: a write ripples only into indexes whose key fields moved.

### data.relations

Purpose: foreign key checks, restrict delete, join views as derived cells.
Invariants: a delete that would orphan records is refused by a derived
boolean the commit effect consults.

### data.aggregates

Purpose: counts, sums and grouped rollups maintained from deltas.
Invariants: wave cost follows change size, not collection size, proven by
receipt counts.

### data.timeseries

Purpose: rollup buckets as derived cells over raw point cells.
Invariants: a late point ripples only through its bucket chain.

### data.queries

Purpose: standing queries with subscribers, live results for SDKs.
Invariants: subscribers emit only when the result version moves.

### data.sync

Purpose: seal changed records into encrypted change packs, merge source
writes on devices, recompute derived state locally.
Invariants: derived cells never sync, cloud sees ciphertext only, conflict
cells surface what rules cannot settle.

## Vein kernel modules

### vein.dom

Purpose: node cells for attributes, text and child shape.
Invariants: one mutation writes one source cell.

### vein.style

Purpose: cascade results per node from rules, inheritance and viewport
cells. Specificity maths already lives in Blood.
Invariants: restyle scope equals the dirty cone, proven by receipt.

### vein.layout

Purpose: box cells for block and inline layout, text metrics cells.
Invariants: a text edit stops rippling at the first ancestor whose box
settles unchanged.

### vein.paint

Purpose: paint effects per layer, scroll as a transform source write.
Invariants: paint runs only where geometry or style version moved.

### vein.hit

Purpose: hit testing derived from box cells.
Invariants: pointer handling never walks a stale tree.

### vein.shield

Purpose: show capability facts per origin and per wave.
Invariants: the shield displays graph facts only, enforcement stays in the
host process boundary, no claim beyond the receipt.

## Agent Passport modules

### passport.token

Purpose: self describing token carrying protocol, issuer, audience, scopes,
project allowlist, expiry, handshake routes and operating rules.
Invariants: the plain token is refused on every API route, browser origins
are refused.

### passport.handshake

Purpose: capability declaration plus challenge response before any session.
Invariants: no session without proof of the secret part, sessions are short
lived.

### passport.session

Purpose: scoped agent session with context pack and history inside scope.
Invariants: record content stays sealed unless scope and owner approval say
otherwise.

### passport.proposals

Purpose: exact action proposals for owner approval, executed false until
approved.
Invariants: approval becomes a stamped source write, the receipt chain
shows proposer, approver and cells moved.

## Proof modules

### proof.vectors

Purpose: shared conformance vectors for graph, capability, passport and
format behaviour across Blood, Go, Rust and every SDK.
Invariants: a vector failure blocks release, vectors version with the
format.

### proof.replay

Purpose: rerun an input log against a checkpoint and diff receipts.
Invariants: replay is deterministic on every machine, divergence is a bug
with a named epoch.

### proof.bench

Purpose: benchmark harness with method, sample count, host and limits beside
every number, matching the published benchmark discipline.
Invariants: no number without method, no comparison without the previous
number beside it.
