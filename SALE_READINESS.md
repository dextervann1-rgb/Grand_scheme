# Grand_scheme — sale and launch readiness

## Product

Grand_scheme is a React/Vite browser game with a TypeScript codebase, local persistence, offline shell support, and an Android WebView wrapper. The browser build is the immediately deployable product surface; the Android project is a packaging path for a separately signed release.

- Repository: https://github.com/dextervann1-rgb/Grand_scheme
- Existing web deployment: `https://grand-scheme.vercel.app` (confirm the current project URL in the buyer's Vercel account)

## Verified commands

```bash
npm ci
npm run lint
npm run build
npm run dev
```

Android commands are run from `android/`:

```bash
./gradlew tasks
./gradlew assembleDebug
# signed release, only after injecting all four signing variables:
./gradlew bundleRelease
```

The Android release build intentionally remains unsigned when signing variables are absent. For a signed build, provide `KEYSTORE_PATH`, `STORE_PASSWORD`, `KEY_ALIAS`, and `KEY_PASSWORD` through CI or a local untracked environment; never commit them.

## Environment

Copy `.env.example` to `.env` only for local development. `GEMINI_API_KEY` is optional and must be supplied through the hosting provider's secret store. `APP_URL` should match the deployed origin when server callbacks or self-links are used. Vercel environment variables belong in Vercel Project Settings, not in Git.

## Implemented versus external work

Implemented: browser build, local save/export/import, offline shell, defensive API handling, Android WebView project, reproducible Gradle wrapper, and release-secret guardrails.

External before paid distribution: generate a new private signing key, configure Google Play listing and billing/ad bridges, complete privacy/terms/refund and age-rating review, perform device QA, configure crash/analytics policy, and validate any Gemini quota and server-side secret handling.

## Vercel deployment

The repository root is the Vercel project root. The expected build command is `npm run build`; output directory is `dist`; install command is `npm ci`. Do not upload `node_modules`, `.env`, keystores, APKs, or release bundles. Redeploy after pushing source changes and verify the production URL plus the browser's offline and save flows.

## Handoff checklist

1. Repository access and Vercel project transfer.
2. `.env.example`, this guide, `COMMERCIAL_READINESS.md`, and `RELEASE_SECURITY.md`.
3. A newly generated signing key transferred out-of-band, if Android distribution is included.
4. Store assets, privacy/terms copy, and a written list of any provider accounts still owned by the seller.
5. A clean-room checkout test using `npm ci`, `npm run lint`, and `npm run build`.
