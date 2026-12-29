# Rizzbase for Blood

[![Listed on Built with Blood](https://builtwithblood.com/badge/Rizzbase/blood)](https://builtwithblood.com/p/Rizzbase/blood)
[![CI](https://github.com/Rizzbase/blood/actions/workflows/ci.yml/badge.svg)](https://github.com/Rizzbase/blood/actions/workflows/ci.yml)

![Rizzbase for Blood. Build your backend. Own your database.](assets/banner.svg)

Build your backend. Own your database.

Experimental eighth Rizzbase SDK, for the Blood programming language.
One encrypted `.rizz` file on the device. No server, no account, no
backend rent. Your database. Your device. Your keys.

> Blood is early pre-alpha, will change without backward compatibility
> before 1.0, and its cryptography is unaudited. This SDK is
> experimental and must not be used in production. It is published on
> GitHub only. There is no Blood package registry release.

## Why

Every backend you rent can read your data, raise its price, or shut
down. Rizzbase keeps the whole database in one sealed file your app
owns, opened only with the owner passphrase, working fully offline.
Blood fits that shape: services are declared in every signature, so a
function that touches the file system says so, and tests swap the disk
for memory with one `provide` block.

![Architecture: Blood app, Rizzbase SDK, one sealed file, optional sealed mirror](assets/architecture.svg)

## Example

```blood
namespace app

pub fn main() -> u8 needs { std.sys.Host } {
    provide { std.sys.Host } {
        let db = rizzbase.Database.create("notes.rizz", "correct horse", "Notes")?
        let lobby = db.create_lobby("main")?
        db.insert(lobby, "one", std.json.Value.parse("{\"title\":\"first\"}")?)?
        db.save()?
        let reopened = rizzbase.Database.open("notes.rizz", "correct horse")?
        assert reopened.get(lobby, "one")?.data.encode() == "{\"title\":\"first\"}"
    }
    0
}
```

More in `example/main.blood`, `examples/agent_memory.blood` and
`examples/mirror_backup.blood`.

## API

The API mirrors the Flutter SDK. Documents are `std.json.Value`.

| Area | Calls |
| --- | --- |
| Database | `Database.create`, `Database.open`, `save`, `project_name`, `path` |
| Lobbies | `create_lobby`, `list_lobbies`, `delete_lobby` |
| Documents | `insert`, `put`, `get`, `list`, `delete` |
| Sealed bytes | `export_sealed_bytes`, `import_sealed_bytes` |
| Mirror | `write_mirror`, `verify_mirror`, `read_mirror_manifest` |
| Envelope | `seal_with`, `open_envelope`, `encode_brainrot`, `decode_brainrot` |

Errors are typed: `InvalidArgument`, `NotFound`, `AlreadyExists`,
`AuthenticationFailed`, `InvalidFormat`, `UnsupportedSync`, `Io`.
Wrong passphrases and tampered bytes fail authentication. Nothing
recovers silently.

## Format

Exact Rizzbase V1 format, shared with the Go engine and the other SDKs:

- Brainrot text encoding, two words per byte
- AES 256 GCM, 36 byte header as additional authenticated data
- PBKDF2 HMAC SHA256, 600000 iterations
- 16 byte salt, 12 byte nonce
- 64 MiB file limit
- Sync extension projects are rejected, never silently discarded

Byte exact vectors live in `conformance/vectors.json`, explained in
`docs/CONFORMANCE.md`. An independent Node reference implementation
reproduces every vector:

```sh
node tools/conformance.mjs --check
```

## Proof

- Test suite covers Brainrot edge cases and every byte value, tamper
  refusal, wrong passphrase refusal, document lifecycle, sealed export
  and import, and mirror manifest verification, all on in memory
  services.
- CI pins Blood 0.0.20, the verified version, and runs check, test,
  lint and the conformance verifier on every push and pull request.
- `docs/PROOF.md` states what is proven and what is not.
- `docs/BENCHMARKS.md` carries reference numbers with method, sample
  counts and limits. Seal and open cost is PBKDF2 by design.

## Platform design

The `docs/` folder also carries the Blood platform architecture
proposal: Ripple kernel, capability security, Agent Passport, Vein
kernel, conformance and roadmap. That is design work, clearly marked,
not shipped code. The SDK above is the real, tested surface today.

## Honest limits

- Verified with Blood 0.0.20 on 23 December 2026: `blood check`
  passed, `blood test` passed 3 of 3, `blood lint` reported 0
  findings. The proof pack tests landed after that run and are gated
  by CI on the same pinned version.
- No registry package, no production claim, no independent audit.
- Weak passphrases can still be guessed offline by anyone holding the
  file.
- Encryption hides contents, not existence, approximate size or timing.
- No cloud, sync, advanced query, relations, time series or Studio
  integration in this first Blood pass.

## Develop

Install Blood from https://github.com/anomalyco/blood, then run:

```sh
blood check
blood test
blood lint
node tools/conformance.mjs --check
node benchmarks/run.mjs
```

Security reporting is in `SECURITY.md`. Contribution rules are in
`CONTRIBUTING.md`. Changes are recorded in `CHANGELOG.md`.

MIT licence.
