# Release security

Release signing keys, keystores, certificates, credential exports, and provider configuration are intentionally not part of this repository or the public asset tree. The tracked release materials that were previously present have been removed.

Create a fresh signing key in a protected secret manager or CI secret store, keep its password outside the repository, and inject it only at release time. If any old key or credential was used outside this sandbox, rotate or revoke it before distribution. Do not place signing files under `public/`, `dist/`, Android assets, or documentation.

The denylist in `.gitignore` is a guardrail, not a substitute for secret scanning and code-review checks in CI. Before publishing, verify that the release bundle contains no keystores, credential documents, `.env` files, or provider secrets.
