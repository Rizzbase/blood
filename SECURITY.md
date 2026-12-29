# Security

Rizzbase for Blood is experimental. Blood itself is early pre-alpha and
its cryptography is unaudited. Do not use this SDK in production, and do
not store real secrets in files it creates.

## What the format does

- One encrypted `.rizz` file per project, exact Rizzbase V1 format.
- AES 256 GCM with a 36 byte header as additional authenticated data, so
  header tampering fails authentication.
- PBKDF2 HMAC SHA256 with 600000 iterations, 16 byte salt, 12 byte nonce.
- Brainrot text encoding of the sealed envelope.
- 64 MiB file limit. Sync extension projects are rejected, never
  silently discarded.
- Wrong passphrases and tampered bytes fail authentication. There is no
  recovery path and no back door.

## What it does not do

- No independent audit of this SDK or of Blood `std.crypto`.
- Weak passphrases can still be guessed offline by anyone holding the
  file. The iteration count slows guessing, it does not stop it.
- Encryption hides contents, not existence, approximate size or timing.
- The passphrase lives in memory while a database is open. This SDK does
  not claim memory zeroing.
- No cloud, sync, sharing or key rotation in this first Blood pass.

## Reporting

Report suspected issues privately to hello@rizzbase.tech with the word
Blood in the subject. Do not open a public issue with exploit detail
before a fix or a plain statement exists. There is no bounty programme
and no payment promise. Credit is given with permission.

## Verification

`conformance/vectors.json` pins the envelope byte for byte, and
`node tools/conformance.mjs --check` proves an independent reference
implementation agrees. The Blood test suite covers tamper refusal,
wrong passphrase refusal and mirror manifest mismatch.
