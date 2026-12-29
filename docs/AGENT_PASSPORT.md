# Agent Passport Platform Design

Status: design proposal expanding the gated Cloud implementation. The Cloud
build already proved the shape: self describing token, handshake, short
session, scoped context and history, proposal only writes, hash chained
receipts, revocation killing live sessions, gate off until the owner flips
it. This document designs the platform version across data, browser and
account.

## The wow, stated plainly

An owner creates one passport and pastes it to any capable agent. The agent
reads the token manifest and knows the protocol, the scopes, the project
allowlist, the expiry, the handshake routes and the operating rules without
hunting docs. It proves possession of the secret part, receives a short
session plus a context pack, and can immediately answer what state the
account is in, what changed recently, what looks risky and what it proposes
to do next. Humans cannot use the token directly. A browser paste is
useless. Only a client that speaks the handshake gets a session.

## Token manifest

1. Protocol name and version.
2. Issuer and audience.
3. Passport identity and display name.
4. Capability scopes in plain language.
5. Project and workspace allowlist.
6. Expiry, one to ninety days, owner chosen.
7. Handshake and MCP endpoint routes.
8. Operating rules: proposal only writes, receipt expectations, refusal
   behaviour, rate limits.

## Handshake

1. Client declares MCP and tools capability. Browser origins refused.
2. Server issues a challenge. Client answers with the secret part.
3. Success mints a fifteen minute session and returns the context pack:
   account state, plan usage, allowed projects, recent audit history inside
   scope, open proposals, named risks.
4. Failure leaves a receipt and no session. Repeated failure throttles and
   notifies the owner.

## Sessions and scopes

Scopes cover context, history, usage, projects, collections, keys metadata,
billing read, limits, docs, receipts and action proposals. Record content
stays sealed unless a scope and an owner approval open it. Sessions renew
by rehandshake, never by silent extension. Revocation kills sessions and
queued waves immediately.

## Proposals as waves

An agent proposal names one exact action. Approval converts it into a
stamped source write. Ripple propagates it through data or Vein graphs
under the approved capability set. The receipt chain shows proposer,
approver, epoch and cells moved. Refusal also leaves a receipt, so an agent
cannot quietly shop the same proposal around.

## Platform reach, in order

1. Cloud account passport. Built, gated. Flip only on owner word after
   launch checks.
2. Data passport. Scoped standing queries and record proposals inside one
   project file, receipts in the file.
3. Vein passport. An agent reads workspace graph facts and proposes tab,
   bookmark and permission actions. Web content capabilities never transfer
   to the agent.
4. Cross surface passport. One identity, separate attenuated scopes per
   surface, one audit view for the owner.

## Guardrails

1. Owner grade capabilities are never agent delegable in this design:
   billing write, member invite, key rotation, domain purchase.
2. Every passport action is rate limited and receipted.
3. Context packs contain no secrets, no password material, no session
   tokens, no payment data.
4. The dashboard shows gate state, scopes, expiry, sessions, receipts and
   revoke in one place, liquid glass, compact, mobile reachable.
