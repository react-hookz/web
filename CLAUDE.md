# @react-hookz/web

A library of general-purpose React hooks, published to npm as ESM-only and consumed by React 16.8+ applications in
browsers and during SSR. Every hook is public API: a signature change is a change to thousands of downstream builds, and
merging to `master` publishes automatically. Correctness under SSR and a small, honest public surface matter more than
feature count.

React hook conventions live in `.claude/rules/react.md` and load with any `src/**/*.ts` file. This file covers the
repository-wide rules.

## Stack

- Vite+ is the toolchain: `vp fmt`, `vp lint`, `vp test`. All three configured in `vite.config.ts`, nowhere else.
- Vitest 5, bundled with vite-plus; tests import from `vite-plus/test`, never from `vitest`. Three projects split by
  filename: `*.dom.test.ts` runs in jsdom, `*.ssr.test.ts` in node, `*.browser.test.ts` in headless Chromium. Tests in a
  file with any other name never run.
- `vite-plus`, `vite` (an alias to `@voidzero-dev/vite-plus-core`), `vitest`, `@vitest/browser-playwright` and
  `@vitest/coverage-v8` move together, and Dependabot ignores them. Declare all five at exact versions: `vite-plus`
  depends on one exact `vitest`, and a range can install a second copy.
- Keep `vite` and `vitest` declared, although no file imports them: `vitest` is a peer of both `@vitest/*` packages, and
  `vite` is a peer of `vitest`. The `vite` alias is the only entry in `resolutions`.
- Update Vite+ with the global `vp`: run `vp upgrade`, then `vp migrate`. Keep the `vite` resolution that it writes and
  undo its other package-manager settings. Replace each `catalog:` with the exact version from the catalog. Then remove
  the catalog and the added `npmPreapprovedPackages` entries from `.yarnrc.yml`, and any `vitest` resolution. Keep the
  `@ver0/*` entry. Run `vp install` last: it updates the lockfile.
- yarn 4, for dependency work only (`yarn up <pkg>`, `yarn install --immutable`).
- `release.yml` runs semantic-release on the commit that CI passed, after each successful `CI` run on `master`. To
  release by hand, dispatch `CI` on `master`. npm publishing uses trusted publishing (OIDC), and GitHub operations use
  the job token.
- GitHub Actions are SHA-pinned via `pinact`.
- CI goes through `vp` only: `voidzero-dev/setup-vp` provides Node, yarn, the dependency cache and the install, so no
  `corepack enable`, no `actions/setup-node` and no direct `yarn` call belongs in a workflow.

## Conventions

**Hooks:**

- One directory per hook, `src/<useHook>/index.ts`, named export with JSDoc, no default export.
- Export every custom parameter and return type alongside the hook. No `I`/`T` prefixes.
- Re-export from `src/index.ts` under its category comment, and add an entry to the README hook list. Two exceptions:
  - `useCookieValue` stays out of `src/index.ts`, because its `js-cookie` peer is optional and a re-export breaks builds
    without it.
  - `useStorageValue` stays out of both. It is the internal base of `useLocalStorageValue` and `useSessionStorageValue`.
- Import sibling hooks by path with extension: `import {useToggle} from '../useToggle/index.js'`, never from `'..'`.
- Guard browser APIs with `isBrowser` from `../util/const.js`. A hook must not throw when rendered on the server.
- No fallbacks for legacy browser APIs — vendor prefixes, `addListener`/`removeListener`, existence guards on standard
  methods were removed deliberately. Target current browsers.
- Dev-only warnings go behind `process.env.NODE_ENV === 'development'`.

**Types:**

- `isolatedDeclarations` is on for the build: every exported symbol needs an explicit type annotation, including
  `export const`.
- `@types/node` is out of scope (`types: []`); only `process.env.NODE_ENV` is declared, in `src/util/process-env.d.ts`.
- `noUncheckedIndexedAccess` is on. An indexed read that cannot be `undefined` needs a `!` plus a comment saying why.

**Tests:**

- Every hook needs a DOM and an SSR test file; SSR tests cover at least `'should be defined'` and `'should render'`.
- A hook that depends on an API faked in `src/util/testing/fakes/`, or on layout or viewport, also needs
  `index.browser.test.ts`. It adds to the DOM tests and never replaces them.
- Browser tests change the settings of the real browser: the viewport through `page.viewport`, and media features,
  network and permissions through `cdp().send`, both from `vite-plus/test/browser`. Change the page with plain DOM
  calls. Install no fake in them.
- Assertions on hook output go through the helpers in `src/util/testing/test-helpers.ts` — `expectResultValue` and
  `expectCallArgs` — which assert presence instead of asserting types away.
- Browser APIs that jsdom lacks or cannot change are faked in `src/util/testing/fakes/`. The setup file
  `src/util/testing/setup/browser-apis.test.ts` installs the fakes before any hook module loads. Drive a fake through
  its exported controller, such as `network.goOffline()`, and never stub the same API in a test file.
- For every other global or getter use `vi.stubGlobal` or `vi.spyOn`. The config restores both before each test, so
  write no cleanup for them.
- Aim for full coverage; where a branch is unreachable, leave a comment explaining why.

**Lint config:**

- Rule exceptions belong in the `repoOverrides` object in `vite.config.ts`, which must stay the **last** entry of
  `lint.extends`: consumer-level `rules`/`overrides` merge before extended configs, so anything placed in the `lint`
  block's own `rules` loses to the presets.
- A test-file override must redeclare `plugins: ['vitest']` or its vitest rules are silently ignored.

**Commits:**

- Conventional subjects drive releases: `feat` minor, `fix`/`perf` patch, `chore`/`ci`/`docs`/`test`/`style` no release.
- A public API break needs `!` in the subject and a `BREAKING CHANGE:` footer — the footer is what semantic-release
  reads.

## Verification

- `vp check` — format check, oxlint and type checks in one pass; this is what CI's Lint job runs. `vp fmt` writes the
  formatting.
- `vp lint` — oxlint plus full type-check diagnostics from tsrs (`lint.options.typeCheck`), so this also type-checks
  test files, which `tsconfig.build.json` excludes.
- `vp test` — full suite, one run; `vp test --coverage` for coverage. The Browser project needs
  `vp exec playwright install --only-shell chromium` once, and again after each `playwright` upgrade. A bare Linux host
  also needs `--with-deps`.
- `tsc --project ./tsconfig.build.json` — the build; `isolatedDeclarations` violations surface only here.

## Critical Constraints

- A `feat`, `fix` or breaking commit reaching `master` is published to npm within minutes. There is no staging step —
  land release-worthy work through a PR and merge deliberately.
- Never edit `dist/`. It is regenerated by every build.
- Changes to `exports`, `files` or a hook's signature alter the published contract. Verify by packing (`npm pack`) and
  resolving the specifiers from a scratch consumer, not by reading `dist`.
- A hook missing from `src/index.ts` or from the README list ships invisible — the README list is the documentation.
