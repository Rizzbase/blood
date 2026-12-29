# Contributing

Quality wins over speed. This SDK is experimental, and honest limits
matter more than feature count.

## Ground rules

- One encrypted file, user keys, offline use, portability. A change that
  weakens any of those needs a written reason in the pull request.
- Never change the V1 envelope bytes without new conformance vectors and
  a format version decision. Old files must stay readable.
- No production claim, no audit claim, no registry claim until each one
  is true and proven.
- Tests use in memory services. No test touches the real disk, network
  or clock.
- Fake records only in examples and tests. Never commit a real `.rizz`
  file, passphrase or key.

## Before opening a pull request

```sh
blood check
blood test
blood lint
node tools/conformance.mjs --check
```

State the Blood version you ran. If a command fails on your machine,
say so plainly in the pull request instead of hiding it.

## Branch names

`feat/*`, `fix/*`, `security/*`, `perf/*`, `docs/*`, `chore/*`. One
purpose per branch, checks green before merge, branch deleted once it
lands. Sensitive security work uses a neutral branch name until
disclosure is safe.
