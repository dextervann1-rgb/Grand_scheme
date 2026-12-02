# Commercial readiness

## Implemented in this pass

- Removed tracked release keystores, signing keys, certificates, and credential documents from Android and public asset paths.
- Added a release-security note and a denylist covering signing materials, credentials, provider configuration, and generated release bundles.
- Kept `public/manifest.json` and `public/manus-routes.json` source-controlled.
- Added a conservative offline service worker that caches the app shell only, excludes `/api/*`, and falls back to the cached shell when offline.
- Hardened local save loading/import with schema/version checks, bounded numeric fields, and visible local persistence status.
- Updated billing, rewarded-ad, and cloud-save language to distinguish local/offline demo behavior from unverified native integrations.
- Added an 8 KB JSON body limit, bounded input normalization, AI request timeouts, JSON response validation, and explicit degraded fallback responses to server endpoints.

## External blockers before commercial distribution

- Native Google Play Billing and AdMob bridges still require a real Android integration, product identifiers, licensing configuration, consent flow, and end-to-end store testing. The browser preview must not be treated as proof of purchase or ad delivery.
- Cloud save/authentication is not implemented; progress remains local to the browser/device with JSON export/import backup.
- A production release needs a newly generated, privately stored signing key and CI secret management. Do not reuse any previously exposed signing material.
- Legal/privacy review, age/content rating, terms/refunds, store listing assets, accessibility review, crash/analytics policy, and platform QA remain external release work.
- The optional Gemini API requires a separately managed server secret and provider quota/billing; the app has a deterministic degraded fallback when unavailable.
