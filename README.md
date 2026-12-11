# EFPlayground

**Understand email failover by simulation—not by sending real email.**

EFPlayground is a local-first, browser-based playground for exploring how an email system chooses
between providers, when failover is safe, and why an uncertain timeout should not trigger a blind
retry. It is intended to become an independent learning and experimentation tool with a public
roadmap, clear safety rules, and reproducible tests.

> **Simulation only:** EFPlayground does not send email, connect to email providers, or report real
> delivery status. Every result shown in the app is explicitly labeled as simulated.

## Why this exists

Email delivery can fail in several materially different ways. A provider may reject a message
before accepting it, reject it after accepting it, time out, become unavailable, or return an
ambiguous response. Treating all failures as interchangeable can lead to duplicate email, hidden
delivery gaps, and misleading operational dashboards.

EFPlayground makes those decisions visible with small deterministic scenarios. Users can change
provider order, disable providers, run a scenario repeatedly, and inspect exactly why the engine
continued or stopped.

## Goals

- Work in a browser without registration or an API key.
- Run entirely on free and open-source tooling.
- Keep the core simulation deterministic and independently testable.
- Explain provider selection, attempt history, and failover decisions in plain language.
- Store only optional, non-sensitive preferences in the browser.
- Establish a safe foundation for possible real-provider and AI-assisted features later.

The longer-term product direction is an **Email Reliability Lab**: a freeform sandbox, handcrafted
incident challenges, and a contextual learning layer. `TODO.md` holds the full vision, audiences,
MVP scope, and phased roadmap.

## Current capabilities

This repository is a **functional simulation prototype and engineering foundation**, not yet the
complete Email Reliability Lab.

Implemented today:

- A small set of clearly simulated email providers.
- Provider enable/disable controls and adjustable priority.
- Deterministic scenarios for primary success, fallback success, total failure, provider
  unavailability, timeout, and ambiguous acceptance.
- Attempt history with simulated outcome, failure category, and failover decision.
- Safe stopping on timeout or ambiguous outcomes to avoid implying a duplicate-safe retry.
- Optional local persistence for provider priority, enablement, and scenario selection.
- A control to clear EFPlayground's local preferences.
- Responsive, keyboard-accessible controls and non-color status labels.
- Unit and component/integration tests.

Not implemented today:

- Real email sending or provider API requests.
- Provider credentials, API keys, webhooks, or message-content storage.
- User accounts, a database, billing, or organizations.
- AI-assisted composition or a server-side AI integration.
- Automatic deployment, hosting, or a public hosted service.
- Freeform failure injection, latency, rate-limit, or retry controls.
- Guided incident challenges with objectives, hints, and scoring.
- Scenario import/export and named run comparison.

## Technology stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 App Router |
| Cloudflare runtime | vinext 1.0.0-beta.9 |
| Language | TypeScript 5.8+ (strict) |
| Package manager | pnpm 11.1.3 |
| Styling | Tailwind CSS 4 and project CSS |
| Tests | Vitest 4, Testing Library, jsdom |
| Quality | ESLint 9, Prettier 3 |
| CI | GitHub Actions |

The stack intentionally matches the compatible baseline used by ESIray while excluding ESIray's
authentication, database, billing, production delivery, and integration features.

## Prerequisites

- Node.js 22.22.2+, 24.15.0+, or 26+. Node.js 24.15.0+ is recommended.
- pnpm 11.1.3, preferably selected through Corepack.
- A modern browser for the playground UI.

Enable Corepack and select the repository's pinned pnpm version if needed:

```bash
corepack enable
corepack prepare pnpm@11.1.3 --activate
```

## Installation

From the EFPlayground root:

```bash
pnpm install --frozen-lockfile
```

For a normal dependency update after the lockfile already exists, use `pnpm install`. Do not use
`--force`, recreate the shared pnpm store, or copy dependencies from another project as a substitute
for a normal install.

## Local development

```bash
pnpm dev
```

Open the URL printed by the development server (normally `http://localhost:3000`). The app requires
no account, database, secret, environment file, or external service.

## Commands

| Command | Purpose |
|---|---|
| `pnpm dev` | Start the vinext development server |
| `pnpm build` | Create the production Cloudflare-compatible build |
| `pnpm start` | Start the built application locally |
| `pnpm check` | Run strict TypeScript type-checking |
| `pnpm lint` | Run ESLint |
| `pnpm format` | Format supported files with Prettier |
| `pnpm format:check` | Verify formatting without rewriting files |
| `pnpm test` | Run the unit and component/integration Vitest suite |
| `pnpm test:unit` | Run only unit tests |
| `pnpm test:integration` | Run only component/integration tests |
| `pnpm test:coverage` | Run tests with the coverage gate |

## Architecture overview

```text
src/
├── app/                    # Next.js route and global presentation
├── features/playground/    # Client-side playground orchestration
└── lib/
    ├── providers/          # Simulated provider capability catalog
    ├── simulation/         # Pure domain types, scenarios, validation, and engine
    └── storage/            # Validated local, non-sensitive preference persistence

tests/
├── unit/                   # Pure domain tests
└── integration/            # UI and simulation interaction tests
```

The simulation engine is a pure module. It does not import React, use browser APIs, perform I/O, or
send network requests. The UI calls the engine and renders its typed result. Local storage is
isolated behind a small abstraction that validates restored values.

## Security and privacy

EFPlayground is designed to collect as little as possible:

- No account, email address, recipient list, or message content is collected.
- No provider API calls occur, so provider credentials are not needed.
- Browser storage is same-origin and may be accessible to other scripts on that origin. EFPlayground
  stores only validated provider order, enablement, and selected scenario.
- Credentials and secrets must never be added to localStorage, IndexedDB, source code, logs, or
  committed fixtures.
- External data must be validated and bounded before use.
- A future real-provider integration requires explicit review of authentication, CORS, abuse
  prevention, secret handling, idempotency, and reconciliation before implementation.

Use **Clear local data** to remove EFPlayground's preference key. This does not clear unrelated
storage belonging to other applications on the same origin.

## Project status and roadmap

`TODO.md` is the authoritative roadmap and development journal. It records phase status,
acceptance criteria, dependencies, verification evidence, limitations, and deferred product
decisions.

The current release is a foundation and simulator, not a production email failover service. No
public deployment is implied.

## Contributing

A dedicated `CONTRIBUTING.md` and license are deferred until the public-release policy and license
choice are approved. For now, contributors should:

1. Read `AGENTS.md` and the relevant tasks in `TODO.md`.
2. Keep changes focused and preserve the simulation-only boundary.
3. Add meaningful tests for changed behavior.
4. Run the formatting, lint, type-check, test, coverage, and build gates.
5. Update `TODO.md` and user-facing documentation when behavior changes.

Do not include credentials, private message content, or provider response payloads in issues,
fixtures, logs, or pull requests.

## License status

No project license has been selected yet, and this repository does **not** currently claim one. The
licensing strategy and the trade-offs between AGPL-3.0, PolyForm Noncommercial 1.0.0, BSL 1.1, and
PolyForm Perimeter 1.0.1 are documented in `TODO.md`; the decision is **pending owner approval**. A
`LICENSE` file and contribution policy will be added during the public-release decision phase. Until
then, do not assume permission to copy, modify, or redistribute the project.

## Independence from ESIray

EFPlayground is an independent project. It currently has no runtime or build dependency on
ESIray's source tree, deployment state, database, credentials, or services. ESIray was used only as
a read-only technical reference for compatible tooling and conventions. A future ESIray integration
may be designed, but it is not part of the current simulator and will require a separate product and
security review.
