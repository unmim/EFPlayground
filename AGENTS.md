# EFPlayground — AGENTS.md

> Agent and contributor instructions for EFPlayground.
> Read this file, `README.md`, and `TODO.md` before making a meaningful change.

## Project overview

EFPlayground is an independent, local-first email failover playground. It helps users understand
provider priority, failover decisions, definitive failures, and ambiguous delivery outcomes through
reproducible simulations.

The initial product is simulation-only. It has no accounts, database, billing, real email sending,
provider API calls, AI backend, or credential storage.

The project license is **pending owner approval**. Do not describe EFPlayground as "Open Source"
or otherwise imply a granted license until the decision is recorded and the approved `LICENSE` file
exists. See the licensing section of `TODO.md`.

### Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 App Router |
| Runtime target | Cloudflare Workers via vinext |
| Language | TypeScript 5.8+ in strict mode |
| Package manager | pnpm 11.1.3 |
| Styling | Tailwind CSS 4 plus project CSS |
| Unit/component tests | Vitest + Testing Library + jsdom |
| Linting | ESLint 9 + eslint-config-next |
| Formatting | Prettier 3 |
| CI | GitHub Actions |

## Hard constraints

- **Never present simulation results as real provider delivery results.** Every result must visibly
  identify itself as simulated, including success labels and explanations.
- **Never implement real email delivery as an incidental part of a simulator task.** Provider
  adapters require an explicit product and security design.
- **Never store sensitive credentials in localStorage, IndexedDB, source code, logs, committed
  fixtures, cookies, URLs, or public environment variables.** The current persistence layer may
  store only validated, non-sensitive playground preferences.
- **Never expose server-side secrets in client code.** This project currently has no server secret.
- **Never collect personal data unnecessarily.** Do not add analytics, telemetry, accounts, or
  message-content persistence without an explicit requirement.
- **Never deploy, publish, commit, push, or modify remote resources** without explicit owner
  authorization. Local development and local verification are the default scope.
- **Do not add paid dependencies or services.** Keep local development and CI free.
- **Do not add a database, authentication, billing, or persistent user accounts** speculatively.
- **Do not modify ESIray.** It is a read-only technical reference and a separate future integration
  target, not a source dependency.
- **Do not use `Math.random()` for simulation behavior.** Scenarios must be deterministic or use an
  injected random source.
- **Do not automatically retry an ambiguous real send.** Without idempotency and reconciliation,
  another attempt can duplicate delivery.

## Engineering stance

Act as a senior engineer and architect. Deliver the smallest complete, conventional, secure
solution to the stated problem.

1. Inspect the relevant implementation and tests before deciding where a change belongs.
2. Use evidence from the repository, installed package versions, and official documentation rather
   than memory or assumption.
3. Keep changes focused. Avoid drive-by refactors, unrelated upgrades, speculative abstractions,
   and broad formatting churn.
4. Prefer correctness, then clarity, then performance. Do not trade away safety for convenience.
5. Surface invalid states explicitly. Never silently substitute a successful or safe-looking result.
6. Finish with a green local project and factual verification evidence.

## TypeScript and code style

The project uses maximum practical strictness:

- `strict`, `noUncheckedIndexedAccess`, `useUnknownInCatchVariables`,
  `noImplicitOverride`, `noFallthroughCasesInSwitch`, and `forceConsistentCasingInFileNames` are
  enabled.
- Never use `any`. Narrow `unknown` values explicitly.
- Type every function parameter and return value.
- Use `interface` for object shapes and `type` for unions or intersections.
- Prefer named exports, except for Next.js page/layout files and framework-required defaults.
- Use `const` unless reassignment is necessary; never use `var`.
- Keep functions under 50 lines and files under 300 lines where practical. Split by responsibility.
- Use `kebab-case.ts` for non-component modules and `PascalCase.tsx` for React components.
- Prefer small pure functions and explicit data flow over hidden mutable state.
- Avoid comments that merely restate code. Add a comment only when it explains a non-obvious safety
  decision.
- Do not use non-null assertions without a documented proof that the value cannot be absent.

## Architecture boundaries

```text
src/
├── app/                    # Next.js routes, metadata, and global presentation
├── features/playground/    # Playground orchestration and interactive controls
└── lib/
    ├── providers/          # Provider capability catalog and future adapter contracts
    ├── simulation/         # Pure domain rules, scenarios, validation, and engine
    └── storage/            # Validated browser-local non-sensitive preferences
```

- `src/lib/simulation/` must not import React, access browser globals, make network requests, or
  persist data.
- UI orchestration belongs in `src/features/playground/`. Add `src/components/` only when a real
  reusable visual primitive exists; do not create speculative empty abstractions.
- Provider adapters must not be placed inside the simulation engine. Simulation consumes an
  outcome model; a future real adapter produces that model from an external system.
- Browser storage must be accessed only through the storage abstraction and must treat restored
  values as untrusted input.
- Avoid barrel files unless they are the module's deliberate public API.

## Simulation correctness

The engine's central safety invariant is:

> Failover is allowed only after a definitive, non-delivering outcome. An ambiguous or timed-out
> acceptance stops the sequence.

Required behavior:

- Disabled providers are not attempted.
- Enabled providers are attempted in ascending priority order.
- Configuration with duplicate identities, invalid priorities, duplicate priorities, or no enabled
  providers is handled explicitly.
- A primary success stops immediately.
- A definitive primary failure allows the next eligible provider to be attempted.
- Total failure is reported clearly when every enabled provider fails definitively.
- An unavailable provider is distinguishable from a provider that rejected a message.
- A timeout or ambiguous outcome stops immediately and explains the duplicate-delivery risk.
- Identical configuration and scenario always produce identical output.

When extending scenarios, add focused tests for the success and safety paths. Do not weaken an
assertion merely to make a new scenario pass.

## Testing and quality gates

Tests are behavioral and deterministic. No test may contact a real provider, require credentials,
or depend on wall-clock timing.

- Unit tests live in `tests/unit/` and mirror the relevant `src/` boundary.
- Integration/component tests live in `tests/integration/` and cover interactions between UI and
  pure modules.
- End-to-end tests belong in `tests/e2e/` only when Playwright setup is justified by a critical
  user journey.
- Use `describe`/`it` or `describe`/`test`, arrange-act-assert, and one behavior per test.
- Mock only system boundaries. Assert public behavior and result shape, not private implementation.
- Every changed business rule needs success and important failure-path coverage.
- Maintain meaningful coverage; never add trivial assertions or ignore directives to inflate it.

Run targeted tests first, then the applicable full gates:

```bash
pnpm run format:check
pnpm run lint
pnpm run check
pnpm run test:unit
pnpm run test:integration
pnpm run test:coverage
pnpm run build
```

Also run `pnpm run test:e2e` when an end-to-end-covered journey changes. Run a fresh install with
`pnpm install --frozen-lockfile` when dependency or lockfile behavior changes.

Every claim in a final report must name the exact command and its actual result. A skipped,
unrun, or failed check is not green. If a gate cannot pass, fix the introduced issue or report the
project as blocked with the exact evidence.

## Security, privacy, accessibility, and performance

### Security and privacy

- Treat browser storage, URL parameters, imported data, and localStorage values as untrusted.
- Validate and bound external input before use.
- Never log credentials or sensitive message content. This project currently needs no logging of
  simulation inputs.
- Never execute user-provided code or evaluate dynamic source.
- Use `crypto.randomUUID()` only when an unpredictable identifier is actually required; simulation
  identifiers do not require randomness.
- Future real integrations must define authentication, abuse prevention, quota, secret handling,
  CORS constraints, idempotency, and reconciliation before implementation.

### Accessibility

- Use semantic elements and native controls before ARIA.
- Every control needs an accessible name, keyboard operation, and visible focus.
- Do not communicate status by color alone.
- Preserve logical heading order and announce dynamic result changes in a useful way.
- Respect `prefers-reduced-motion` and support narrow viewports.

### Performance

- Keep the initial route small and avoid unnecessary client boundaries.
- Do not memoize without a demonstrated benefit.
- Do not load large libraries or external assets for a small interface.
- Keep simulation work proportional to the small, bounded provider list.

## TODO-driven workflow

`TODO.md` is the authoritative project progress record. It uses the status legend `[x]` (completed
and verified), `[~]` (partially implemented or in progress), `[ ]` (planned), `[!]` (blocked or
awaiting a decision), and `[?]` (unresolved question).

1. Read the relevant phase, dependencies, and acceptance criteria.
2. Move the task to `[~]` before significant implementation work.
3. Implement only the current phase's required scope.
4. Run targeted and full applicable verification.
5. Record exact decisions, changed modules, commands, results, and unresolved issues in the dated
   development log.
6. Mark a task `[x]` only after its acceptance criteria and checks pass.
7. Use `[!]` for a real blocker and state the exact dependency.

Update existing roadmap entries rather than creating duplicates. Keep `README.md` factual when
user-visible behavior changes. Do not mark planned capabilities as implemented.

The project license is pending owner approval. Do not add a `LICENSE` file, a package license
identifier, or any "Open Source" claim until the owner approves the choice recorded in `TODO.md`.

## Git and remote operations

- Do not commit, push, create tags, publish packages, or deploy unless explicitly authorized.
- Do not rewrite or destructively manipulate Git history.
- Keep the working tree focused and review `.gitignore` after introducing generated files.
- Never commit `.env*`, `.dev.vars`, keys, credentials, local databases, Worker state, build output,
  coverage output, or test traces.
- Use conventional commit messages if a future owner authorizes commits:
  `feat:`, `fix:`, `refactor:`, `test:`, `docs:`, `chore:`.

## Definition of done

A task is done only when the implementation is focused and complete, meaningful tests pass,
applicable formatting/lint/type/build gates pass, documentation and `TODO.md` match reality, and
the final report distinguishes implemented behavior from future plans.
