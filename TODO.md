# EFPlayground — Implementation Roadmap and Development Journal

## Project objective and scope

EFPlayground is an independent, open-source, local-first browser playground for understanding and
simulating multi-provider email failover. The initial release is simulation-only: it must not send
real email, require accounts, use a database, call provider APIs, store credentials, or depend on
paid services.

The project uses the verified ESIray engineering baseline where it applies: Next.js 16 App Router,
TypeScript in strict mode, vinext on Cloudflare Workers, pnpm, Tailwind CSS 4, ESLint 9, Prettier,
Vitest with jsdom, and GitHub Actions. ESIray-specific authentication, D1, R2, queues, Workers AI,
email delivery, billing, organization, and production integration concerns are excluded.

## Status convention

- `[ ]` Not started
- `[~]` In progress
- `[x]` Completed and verified
- `[!]` Blocked

A task is completed only when its acceptance criteria are met and the applicable verification has
run successfully. File creation alone is not completion.

## Current project status

**Status:** Phases 0 through 5 are implemented and locally verified. The deterministic simulation
engine, interactive playground, validated local preferences, CI workflow, documentation, and
reproducible quality gates are complete.

EFPlayground contained only `PROMPT.md` at the start of work. No application, dependency graph, or
user-authored implementation was present to preserve. The current working tree has a zero-commit Git
repository on `main` with an `origin` remote configured; no commit, push, or remote operation was
performed. Phase 6 is planning-only; real provider adapters, credentials, AI, hosting,
monetization, contribution policy, and licensing remain deferred.

## Roadmap dashboard

| Phase | Status | Outcome |
|---|---|---|
| Phase 0 — Repository and Environment Audit | `[x]` | Verified stack, reuse strategy, exclusions, and risks |
| Phase 1 — Project Foundation | `[x]` | Independent app, lockfile, tooling, and documentation |
| Phase 2 — Domain Model and Simulation Engine | `[x]` | Deterministic, safely tested failover engine |
| Phase 3 — Playground UI | `[x]` | Accessible interactive simulation experience |
| Phase 4 — Local-First Experience and Hardening | `[x]` | Non-sensitive preference persistence and privacy controls |
| Phase 5 — Quality Gates and Developer Experience | `[x]` | CI, fresh-install verification, and complete evidence |
| Phase 6 — Future Product Decisions | `[ ]` | Planning and owner decisions only |

## Phase 0 — Repository and Environment Audit

### P0-AUDIT-01 — ESIray technical baseline

- **Status:** `[x]`
- **Dependencies:** None
- **Acceptance criteria:**
  - Framework, runtime target, package manager, dependency versions, adapter, test tools, and CI
    conventions are established from files rather than memory.
  - Reusable settings and ESIray-specific exclusions are recorded.
- **Verification:** Read-only inspection of manifests, lockfile, configs, tests, workflows, and docs.

### P0-AUDIT-02 — EFPlayground preservation audit

- **Status:** `[x]`
- **Dependencies:** None
- **Acceptance criteria:**
  - Current and hidden files are inventoried.
  - Pre-existing user work is identified and preserved.
  - Conflicts with initialization are recorded.
- **Verification:** `Get-ChildItem -Force` and recursive file inventory before writes.
- **Result:** The directory contained only `PROMPT.md`. No Git repository or existing application
  files were present, so there was nothing to migrate or preserve beyond the prompt.

### P0-AUDIT-03 — Package-manager and cache strategy

- **Status:** `[x]`
- **Dependencies:** P0-AUDIT-01
- **Acceptance criteria:**
  - The effective pnpm executable/version and shared store path are recorded.
  - Package-manager compatibility is investigated before installation.
  - The strategy reuses cached packages without copying `node_modules` or store internals.
- **Verification:** Version commands, `pnpm store path`, corepack cache inspection, and a lockfile
  generated in EFPlayground only.

## Phase 1 — Project Foundation

### P1-FND-01 — Independent package and dependency graph

- **Status:** `[x]`
- **Dependencies:** P0-AUDIT-01, P0-AUDIT-03
- **Acceptance criteria:**
  - `package.json` identifies pnpm 11.1.3 and the compatible ESIray stack.
  - Dependencies are pinned to versions already resolved by ESIray unless a new dependency is
    justified and licensed.
  - EFPlayground has its own `pnpm-lock.yaml`; no ESIray runtime dependency is introduced.
- **Verification:** `pnpm install --frozen-lockfile` from a clean local install.

### P1-FND-02 — Next.js, TypeScript, and Cloudflare configuration

- **Status:** `[x]`
- **Dependencies:** P1-FND-01
- **Acceptance criteria:**
  - Next.js App Router uses `src/app/` and strict TypeScript path aliases.
  - vinext and the Cloudflare Vite plugin use the ESIray-compatible configuration pattern.
  - The Worker configuration has no database, queue, AI, secret, or production binding.
- **Verification:** Type-check, development startup, and production build.

### P1-FND-03 — Required project documentation

- **Status:** `[x]`
- **Dependencies:** P0-AUDIT-01
- **Acceptance criteria:**
  - `AGENTS.md` states project-specific engineering, testing, security, privacy, accessibility,
    performance, and simulation-honesty rules.
  - `README.md` distinguishes implemented capabilities from planned features and states the current
    licensing and ESIray-independence status.
  - `TODO.md` remains the authoritative progress journal.
- **Verification:** Formatting check and manual factual review.

### P1-FND-04 — Baseline tooling and repository hygiene

- **Status:** `[x]`
- **Dependencies:** P1-FND-01
- **Acceptance criteria:**
  - EditorConfig, Prettier, ESLint, TypeScript, Vitest, Tailwind/PostCSS, Wrangler, and pnpm
    settings mirror compatible ESIray conventions.
  - `.gitignore` excludes dependencies, builds, Worker state, test output, logs, local environment
    files, credentials, and editor artifacts.
  - No unused or application-specific ESIray configuration is copied.
- **Verification:** Formatting, lint, and type-check gates.

## Phase 2 — Domain Model and Simulation Engine

### P2-SIM-01 — Typed simulation domain

- **Status:** `[x]`
- **Dependencies:** P1-FND-02
- **Acceptance criteria:**
  - Strict types represent provider configuration, priority, capability, outcome, failure category,
    failover policy, attempt history, and simulation result.
  - The model is independent of React, browser globals, network calls, and persistence.
- **Verification:** Type-check and focused engine tests.

### P2-SIM-02 — Deterministic provider selection and outcomes

- **Status:** `[x]`
- **Dependencies:** P2-SIM-01
- **Acceptance criteria:**
  - Enabled providers are attempted in priority order.
  - Disabled providers are skipped.
  - Identical configuration and scenario produce identical results.
  - Scenarios cover primary success, fallback success, total failure, unavailable provider, and
    ambiguous outcome.
- **Verification:** Unit tests for ordering, disabled providers, all scenarios, and reproducibility.

### P2-SIM-03 — Safe ambiguous-outcome behavior

- **Status:** `[x]`
- **Dependencies:** P2-SIM-02
- **Acceptance criteria:**
  - A timeout or explicitly ambiguous outcome stops the attempt sequence.
  - The result explains that acceptance is unknown and blind fallback could duplicate delivery.
  - Only definitive failures are eligible for failover.
- **Verification:** Unit tests assert no later provider is attempted after ambiguity.

### P2-SIM-04 — Invalid and inconsistent configuration

- **Status:** `[x]`
- **Dependencies:** P2-SIM-02
- **Acceptance criteria:**
  - Duplicate provider identifiers, invalid priorities, duplicate priorities, and an empty enabled set
    are handled explicitly and safely.
  - Invalid input cannot produce a misleading successful result.
- **Verification:** Unit tests for each validation path.

## Phase 3 — Playground UI

### P3-UI-01 — Interactive provider configuration

- **Status:** `[x]`
- **Dependencies:** P2-SIM-02
- **Acceptance criteria:**
  - The browser UI shows a small understandable provider set.
  - Users can enable or disable providers and change priority with accessible controls.
  - Configuration changes are reflected in the next simulation.
- **Verification:** Component integration tests and keyboard-accessible markup review.

### P3-UI-02 — Scenario execution and explanations

- **Status:** `[x]`
- **Dependencies:** P3-UI-01, P2-SIM-03
- **Acceptance criteria:**
  - Users can select a deterministic scenario and run the simulation.
  - The UI shows attempted provider order, each simulated outcome, the final status, and why the
    engine continued or stopped.
  - Every result is unmistakably labeled as simulated.
- **Verification:** Integration tests for success, fallback, total failure, and ambiguous behavior.

### P3-UI-03 — Reset and reproducible rerun

- **Status:** `[x]`
- **Dependencies:** P3-UI-02
- **Acceptance criteria:**
  - The user can clear the current result and restore the default scenario/configuration.
  - Running the same scenario twice produces the same visible attempt sequence.
- **Verification:** Integration test.

## Phase 4 — Local-First Experience and Hardening

### P4-LOC-01 — Non-sensitive preference persistence

- **Status:** `[x]`
- **Dependencies:** P3-UI-02
- **Acceptance criteria:**
  - Only provider enablement, priority, and scenario selection are persisted locally.
  - Storage input is validated and bounded before use.
  - No credentials, message content, simulation secrets, or server values are stored.
- **Verification:** Storage unit tests and a privacy review.

### P4-LOC-02 — Clear-data control

- **Status:** `[x]`
- **Dependencies:** P4-LOC-01
- **Acceptance criteria:**
  - The UI can remove EFPlayground's local preferences and restore defaults.
  - Clearing data does not affect unrelated origin storage.
- **Verification:** Integration test with a mocked localStorage.

### P4-LOC-03 — Accessibility, responsive, and failure review

- **Status:** `[x]`
- **Dependencies:** P3-UI-02, P4-LOC-01
- **Acceptance criteria:**
  - Controls have labels, visible focus, logical keyboard order, and non-color status cues.
  - The layout works on narrow screens and respects reduced-motion preferences.
  - Invalid state is explained without leaking sensitive information.
- **Verification:** Manual review and integration tests.

## Phase 5 — Quality Gates and Developer Experience

### P5-CI-01 — Continuous integration

- **Status:** `[x]`
- **Dependencies:** P1-FND-02, P2-SIM-04, P3-UI-03
- **Acceptance criteria:**
  - A free GitHub Actions workflow installs from the lockfile and runs format, lint, type-check,
    unit/integration tests, coverage, and production build.
  - The workflow has least-privilege permissions and no deployment job.
- **Verification:** Local execution of every workflow command and YAML review.

### P5-DX-01 — Reproducible quality gates

- **Status:** `[x]`
- **Dependencies:** P5-CI-01
- **Acceptance criteria:**
  - Format check, lint, type-check, unit tests, integration tests, coverage, and production build
    pass.
  - A fresh install uses only EFPlayground's lockfile and the shared pnpm store.
- **Verification:** Exact commands and exit results recorded below.

### P5-DX-02 — Setup and architecture documentation

- **Status:** `[x]`
- **Dependencies:** P5-DX-01
- **Acceptance criteria:**
  - README prerequisites, install, development, test, format, lint, type-check, and build commands
    match `package.json`.
  - The architecture overview matches the implemented directory boundaries.
- **Verification:** Command-by-command review.

## Phase 6 — Future Product Decisions (Planning Only)

### P6-FUT-01 — Real provider adapters

- **Status:** `[ ]`
- **Dependencies:** Phase 5; provider-by-provider design review
- **Acceptance criteria:** Document authentication, CORS, idempotency, reconciliation, rate limits,
  error mapping, secret handling, and abuse prevention before implementation. No adapter is part
  of the current deliverable.

### P6-FUT-02 — User-supplied API keys and AI composition

- **Status:** `[ ]`
- **Dependencies:** P6-FUT-01; explicit security design
- **Acceptance criteria:** Document a safe credential lifecycle and an affordable abuse-controlled
  server-side path. Browser persistence of secrets is explicitly rejected.

### P6-FUT-03 — ESIray integration and conversion path

- **Status:** `[ ]`
- **Dependencies:** P6-FUT-01; product agreement
- **Acceptance criteria:** Document optional integration and conversion paths while preserving
  EFPlayground's independence.

### P6-FUT-04 — Public release, contribution, and licensing

- **Status:** `[ ]`
- **Dependencies:** Owner/legal decision
- **Acceptance criteria:** Select and add a license, contribution policy, security policy, and
  release process. Until then, no license is claimed and no public release is implied.

### P6-FUT-05 — Hosting and monetization

- **Status:** `[ ]`
- **Dependencies:** P6-FUT-01, P6-FUT-02
- **Acceptance criteria:** Evaluate free-tier hosting and transparent optional monetization only
  after the simulation foundation is stable.

## Known limitations, blockers, and deferred work

- **Cloudflare and provider behavior:** Only provider-independent simulation is implemented. No real
  provider request, acceptance, rejection, timeout, or delivery status is observed.
- **Ambiguous outcomes:** The simulator stops safely but cannot reconcile a real uncertain send.
  A future real adapter requires idempotency and provider-side reconciliation.
- **Persistence:** Local storage is same-origin and script-accessible. It is used only for
  non-sensitive preferences.
- **License and contribution policy:** Deferred to Phase 6 because these require an owner/legal
  decision. No license file is currently present.
- **Deployment:** Cloudflare deployment and all remote operations are intentionally disabled in this
  task.
- **Database, authentication, billing, AI, and real email delivery:** Explicitly deferred and not
  part of the initial foundation.

## Development journal

### 2026-12-11 — Initial audit and roadmap creation

- **Decisions:**
  - Use ESIray's actual Next.js 16.2.6, React 19.2.8, vinext 1.0.0-beta.9, TypeScript 5.8.3,
    Vite 8.2.2, Vitest 4.1.11, ESLint 9.39.5, and pnpm 11.1.3 baseline where applicable.
  - Reuse the shared pnpm content-addressable store. The globally selected pnpm 10 reported
    `E:\Mikaiah\AppData\Local\pnpm\store\v10`; pnpm 11.1.3, the version actually used for the
    project, reported `E:\.pnpm-store\v11`. Do not copy `node_modules` or store internals.
  - Exclude ESIray's D1, R2, queues, Workers AI, auth, billing, organization, encryption, provider
    adapters, OpenAPI surface, and deployment bindings.
  - Use vinext rather than OpenNext because ESIray's verified project already targets vinext and
    Cloudflare's current guidance recommends vinext for new Next.js projects.
  - Model timeout and ambiguous acceptance as non-failover-safe outcomes to avoid implying that a
    blind retry cannot duplicate email.
- **Files/modules changed:** `TODO.md` created. No application or dependency files changed yet.
- **Commands/checks performed:**
  - `Get-Location` confirmed
    `E:\Mikaiah\Works\App_Dev\App\EFPlayground`.
  - `Get-ChildItem -Force` confirmed the initial directory contained only `PROMPT.md`.
  - `node --version` returned `v24.22.3`; the globally selected pnpm returned `10.33.2`; Corepack
    returned `0.36.0`; Git returned `2.45.1.windows.1`.
  - `pnpm store path` returned `E:\Mikaiah\AppData\Local\pnpm\store\v10`.
  - Read-only inspection confirmed ESIray declares `packageManager: pnpm@11.1.3`, uses lockfile
    version 9, and pins the compatible versions listed above.
- **Test results:** Not applicable before implementation.
- **Unresolved:** Complete the package-manager compatibility probe and final read-only ESIray audit;
  then initialize EFPlayground with its own lockfile.

### 2026-12-11 — Foundation, simulation, UI, local-first hardening, and verification

- **Decisions:**
  - Model scenarios by eligible attempt position rather than provider identity. This keeps
    "primary success" and "fallback success" meaningful when the user changes priority.
  - Derive delivery state and failover safety from the outcome. Only a definitive non-acceptance
    may continue to another provider; timeout and ambiguous outcomes stop.
  - Keep the engine pure and framework-independent. React orchestration lives under
    `src/features/playground/`, and local persistence lives under `src/lib/storage/`.
  - Persist only provider enablement, provider priority, and selected scenario. Restored values are
    parsed as untrusted input and rejected when malformed, unknown, oversized, duplicated, or
    out of range.
  - Keep ESIray's `browserslist` and `rolldown` overrides and add matching transitive pins for
    packages already resolved by ESIray. This avoids registry/lock drift while preserving a
    zero-download offline install; no new direct dependency was introduced.
  - Set the Worker compatibility date to `2026-09-15`, the newest date supported by the installed
    `workerd` binary. The initial `2026-12-11` date was rejected by the local Workers runtime.
  - Do not add Playwright, a database, authentication, a real provider adapter, or a license in this
    phase. The lack of a license is explicit rather than implied.
- **Files/modules changed:**
  - Project foundation: `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `.npmrc`,
    `.editorconfig`, `.gitattributes`, `.gitignore`, `.prettierrc.json`, `.prettierignore`,
    `eslint.config.mjs`, `tsconfig.json`, `next-env.d.ts`, `vite.config.js`, `postcss.config.mjs`,
    `vitest.config.ts`, `wrangler.jsonc`, and `.github/workflows/ci.yml`.
  - Documentation: `AGENTS.md`, `README.md`, and this roadmap/journal.
  - Application: `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/globals.css`, and the
    `src/features/playground/` controls and result presentation.
  - Domain: `src/lib/providers/`, `src/lib/simulation/`, and `src/lib/storage/`.
  - Tests: `tests/setup.ts`, `tests/types.d.ts`, engine tests, preference tests, page tests, and
    playground integration tests.
- **Dependency/install evidence:**
  - `corepack pnpm@11.1.3 install --offline` initially exposed newly resolved transitive releases
    whose registry metadata referenced unavailable packages and whose tarballs were not cached.
    Transitive versions were pinned to ESIray's verified lock resolutions rather than downloading
    duplicates or upgrading the baseline.
  - A clean `node_modules` removal followed by
    `corepack pnpm@11.1.3 install --frozen-lockfile --offline` completed successfully: 560 packages
    reused from `E:\.pnpm-store\v11`, 0 downloaded, 0 project dependency upgrades.
  - A one-time Corepack compatibility probe fetched pnpm 12.29.0 into Corepack's global tool cache;
    it was not used as a project package manager. Every project command used pnpm 11.1.3.
- **Commands/checks performed and results:**
  - `corepack pnpm@11.1.3 run format:check` — passed; all matched files use Prettier style.
  - `corepack pnpm@11.1.3 run lint` — passed with zero errors.
  - `corepack pnpm@11.1.3 run check` — passed with zero TypeScript errors.
  - `corepack pnpm@11.1.3 run test:unit` — passed: 3 files, 25 tests.
  - `corepack pnpm@11.1.3 run test:integration` — passed: 1 file, 7 tests.
  - `corepack pnpm@11.1.3 run test:coverage` — passed: 4 files, 32 tests; statements 85.65%,
    branches 80.48%, functions 93.10%, lines 85.18% against the 80/70/80/80 gate.
  - `corepack pnpm@11.1.3 run build` — passed; client, server-reference, RSC, client-environment, and
    SSR bundles built successfully. vinext emitted its informational unknown-route classification
    notice for `/`; it did not affect the build.
  - Development smoke — `vinext dev` returned HTTP 200 with the expected playground heading
    (35,767-byte response).
  - Production smoke — `pnpm start` against the built output returned HTTP 200 with the expected
    playground heading (14,395-byte response).
- **Verification history:** The first targeted test run exposed one incorrect ordering expectation
  and three ambiguous text queries; assertions were corrected without changing engine behavior.
  The first coverage gate was 77.77% lines because the route and priority controls were not yet
  exercised; meaningful page and interaction tests raised coverage above 80% without lowering the
  threshold or adding trivial assertions. The first local development launch exposed the unsupported
  compatibility date; the Worker date was corrected and both development and production smoke
  checks then passed.
- **Unresolved issues/blockers:** None for Phases 0 through 5. No deployment, remote mutation,
  commit, push, real provider call, credential storage, database, account, billing, or AI service
  was introduced. Phase 6 remains intentionally unimplemented.
- **Next recommended task:** `P6-FUT-01` — begin a planning-only provider adapter contract and
  security review before considering any real integration.
