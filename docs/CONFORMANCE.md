# Conformance

The V1 envelope is a contract shared with the Go engine and every other
Rizzbase SDK. This repository pins it with vectors any implementation
can check without trusting this one.

## Envelope

| Field | Value |
| --- | --- |
| Magic | `RIZZ` |
| Version bytes | `1, 1, 0, 0` |
| Salt | 16 bytes |
| Nonce | 12 bytes |
| Header | 36 bytes, used as additional authenticated data |
| Key derivation | PBKDF2 HMAC SHA256, 600000 iterations, 32 byte key |
| Cipher | AES 256 GCM, 16 byte tag appended |
| Text encoding | Brainrot, two words per byte, 16 word alphabet |
| File limit | 64 MiB |

Brainrot alphabet, index 0 to 15: rizz, skibidi, gyatt, sigma, ohio,
aura, delulu, bussin, yeet, sus, based, slay, drip, mewing, goated,
bet. The high nibble is the first word, the low nibble the second.

## Vectors

`conformance/vectors.json` fixes salt `00..0f` and nonce `00..0b` and
records four envelopes: `hello`, empty plaintext, a project document
and a unicode string, each with hex and Brainrot forms, plus two raw
Brainrot vectors.

## Verify

```sh
node tools/conformance.mjs --check
```

The verifier rebuilds every vector from the reference implementation,
compares byte for byte, opens each envelope and decodes each Brainrot
form. Drift exits non zero. Regeneration is `--write`, and any diff it
produces is a format change that needs review, not a routine update.

The Blood test suite asserts the `hello` envelope bytes directly, so
the SDK and the reference implementation pin each other.
