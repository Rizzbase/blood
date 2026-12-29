# Capability Security

Status: design proposal. No security claim ships before adversarial
conformance vectors and independent review.

## Model

Authority is a set of named capabilities, held explicitly, checked at edge
creation and wave start, attenuated when delegated, revoked totally and
immediately. There is no ambient authority. Web content starts with
nothing. Agents start with nothing. SDK code starts with what the owner
granted its key and no more.

## Capability catalogue, first cut

1. dom.read, dom.write, network.same_origin, storage.local, clipboard,
   credentials. The Vein set, already sketched in Blood core today.
2. data.read, data.write, data.delete, data.export. Scoped per project and
   per collection where the owner asks.
3. history.read, receipts.read, context.read. The agent visibility set.
4. action.propose, action.approve. Proposal and approval are separate
   capabilities held by different parties by default.
5. keys.rotate, members.invite, billing.read, billing.write. Owner grade
   capabilities, never delegable to agents in the first design.
6. domains.read, domains.buy. Domain purchase stays gated and owner held.

## Rules

1. Denied by default. Absence of a grant is refusal.
2. Attenuation only narrows. A derived set is always a subset, carries its
   parent identity, and can never widen.
3. Expiry on every grant. Standing authority without expiry is a bug.
4. Revocation kills sessions and queued waves for the identity at once.
5. Waves carry the origin capability set. The scheduler refuses edges that
   would let a wave wake cells outside its set, at creation time.
6. Resource caps ride every grant: cells, edges, wave length, receipt size,
   queue depth. Refusals are loud and plain.
7. Receipts record capability checks that refused, so attack attempts leave
   evidence the owner can read.
8. Secrets never enter cells, receipts or logs. Keys live in host shells
   and secure storage, referenced by identity only.

## Threats the design must answer

1. Hostile page building a graph bomb. Caps park the graph, host stays
   alive, notice is plain.
2. Agent exceeding scope through chained proposals. Proposal and approval
   separation plus stamped waves make the chain auditable and refusable.
3. Stolen passport token. Plain token refused everywhere, handshake needs
   the secret part, sessions are short, revocation is total.
4. Stolen project file. Authenticated encryption envelope unchanged,
   kernel section inside it, no plaintext metadata added.
5. Malicious sync pack. Packs carry ciphertext and version metadata,
   merge happens on devices holding keys, conflict cells surface disputes.
6. Receipt tampering. Hash chain makes gaps and edits detectable.
7. Capability confusion between origins, workspaces and projects. Graph
   separation plus tags on every cell, checked by vectors.

## Review gates

1. Adversarial vectors pass in public.
2. Independent review of this model before any production claim.
3. Paolo Ronco January review slot, already offered for Rizzbase, is the
   natural first external read if he agrees to the wider scope.
