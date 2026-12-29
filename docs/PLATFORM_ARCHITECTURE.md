# Blood Platform Architecture

Status: engineering design proposal. Nothing here is shipped, audited or
promised. Blood is experimental. Every claim in this set of documents stays
a proposal until its conformance proof passes in public.

## The idea in one paragraph

Blood stops being only a language an SDK is written in, and becomes the
platform kernel under the whole Rizzbase stack. One typed core owns change
propagation through Ripple, capability security, agent access through Agent
Passport, browser decisions for Vein, and data decisions for Rizzbase. Host
shells in Rust and Go own effects: processes, network, paint, files and
encryption envelopes. Every decision the platform makes leaves a hash
chained receipt. Every module proves itself against shared conformance
vectors before any SDK, page or pitch may mention it.

## Layer map

1. Layer zero, Blood core language. Types, pure functions, tests, lint. The
   floor everything stands on. No effects, no ambient authority.
2. Layer one, Ripple kernel. Cells, edges, waves, epochs, heights, cutoff,
   budgets, cycle refusal, receipts. The change engine. See
   RIPPLE_KERNEL.md.
3. Layer two, capability security. Grants, tags, attenuation, revocation,
   resource caps. Every cell, wave, agent and origin carries a capability
   set. See SECURITY_CAPABILITIES.md.
4. Layer three, data kernel. Record cells, index cells, relation cells,
   aggregate cells, time series cells, standing queries, sync packs. The
   Rizzbase side of the platform.
5. Layer four, Vein kernel. DOM cells, style cells, layout cells, paint
   effects, hit testing, workspace graphs, shield facts. The browser side.
   See VEIN_KERNEL.md.
6. Layer five, Agent Passport. Self describing tokens, handshake, scoped
   sessions, proposal writes, approval, receipts. The agent side. See
   AGENT_PASSPORT.md.
7. Layer six, host shells. Rust shell for Vein, Go engine for Rizzbase,
   Worker shell for Cloud. Shells translate outside events into source
   writes and effect results into action. Shells hold no policy.
8. Layer seven, surfaces. Studio, Cloud dashboard, Vein developer view,
   SDKs in every language, docs and benchmarks. Surfaces render receipts
   and graph facts. Surfaces invent nothing.

## The one rule that holds the platform together

Decisions in Blood, effects in hosts, proof in receipts. If a feature
cannot name its cells, its capability set and its receipt shape, the
feature is not designed yet. If a claim cannot name its conformance vector,
the claim does not ship.

## Why this is worth overengineering

1. Vein and Rizzbase already share Blood. Today that sharing is a typed
   sketch beside a Rust mirror and an SDK beside a Go engine. The platform
   turns sharing into architecture, so a fix in the kernel lifts browser
   and database together.
2. Agents are becoming operators of accounts. Agent Passport already proved
   the shape in Cloud, gated. The platform gives agents one governed way
   into data, browser state and history, with receipts an owner can audit.
3. Local first only wins if local is fast and correct under change.
   Ripple is the correctness story: glitch freedom, cutoff, deterministic
   replay, crash recovery from the input log.
4. Capability security is the differentiator nobody can copy by cloning a
   feature list. Denied by default, attenuated grants, revocation that
   kills queued work, all proven by adversarial vectors.

## Module index

The full module catalogue lives in MODULES.md. The headline modules:

1. ripple.kernel, ripple.scheduler, ripple.receipts
2. cap.grants, cap.attenuate, cap.revoke, cap.limits
3. data.records, data.indexes, data.relations, data.aggregates,
   data.timeseries, data.queries, data.sync
4. vein.dom, vein.style, vein.layout, vein.paint, vein.hit, vein.shield
5. passport.token, passport.handshake, passport.session,
   passport.proposals
6. proof.vectors, proof.replay, proof.bench

## Document set

1. PLATFORM_ARCHITECTURE.md, this map.
2. MODULES.md, every module with inputs, outputs, invariants and owner
   surface.
3. RIPPLE_KERNEL.md, the change engine in depth.
4. SECURITY_CAPABILITIES.md, the capability model in depth.
5. AGENT_PASSPORT.md, agent access in depth.
6. VEIN_KERNEL.md, browser kernel in depth.
7. CONFORMANCE_BENCHMARKS.md, proof discipline and performance budgets.
8. ROADMAP.md, phases with entry and exit proofs.
9. BLOOD_RIPPLE.md, the original Ripple design this set expands.

## Non goals

1. No general purpose framework for arbitrary apps before Vein and Rizzbase
   prove the kernel.
2. No server side intelligence. Cloud stores ciphertext. Devices think.
3. No JavaScript execution decision hidden inside this platform. That stays
   its own Vein decision behind its own process boundary.
4. No format break. Old files open. Old SDKs keep working.
5. No production claim before conformance, adversarial tests and
   independent review of the capability model.
