# EFPlayground — Product Vision, Roadmap, and Work Journal

> Authoritative product plan and implementation record for EFPlayground.
> Last reconciled against the repository on **2026-12-11**.

EFPlayground is an independent Email Reliability Lab: a friendly, local-first environment for
learning how email delivery reliability behaves under failure. The current repository contains a
working simulation prototype. This document separates confirmed repository facts from proposed
product direction so that documentation is never mistaken for delivered capability.

## Status legend

- `[x]` Completed and verified with repository evidence
- `[~]` Partially implemented or actively being refined
- `[ ]` Planned or not yet completed
- `[!]` Blocked or requires an owner decision
- `[?]` Unresolved question

A feature is not complete merely because it is described here. Completion requires the stated
acceptance criteria and the required evidence.

---

## 1. Project status and purpose

### Purpose

EFPlayground helps developers, students, indie makers, engineers, and educators understand email
reliability through safe, reproducible, interactive simulations. The intended experience combines a
laboratory sandbox, guided incident challenges, and contextual learning material.

The product must never imply that a simulation proves real-world deliverability or inbox placement.

### Confirmed repository facts

| Area | Confirmed state | Evidence |
|---|---|---|
| Product foundation | Independent Next.js/Vinext application exists | `src/app/`, `src/features/`, `src/lib/` |
| Simulation | Framework-independent deterministic failover core exists | `src/lib/simulation/` |
| Current interface | Provider enable/priority controls, scenario selection, attempt list, result explanation | `src/features/playground/` |
| Safety | No real provider requests, credentials, accounts, database, billing, or AI service | repository-wide search and application architecture |
| Persistence | Only provider enablement, priority, and scenario selection are stored locally | `src/lib/storage/preferences.ts` |
| Tests | Unit and component/integration suites pass with a coverage gate | `tests/`, `vitest.config.ts` |
| Tooling | Next.js 16.2.6, React 19.2.8, TypeScript 5.8.3, Vite 8.2.2, Vitest 4.1.11, pnpm 11.1.3 | `package.json`, `pnpm-lock.yaml` |
| Cloudflare target | vinext 1.0.0-beta.9 with `@cloudflare/vite-plugin` 1.54.6 | `vite.config.js`, `wrangler.jsonc` |
| Quality gates | Format, lint, type-check, unit, integration, coverage, and production build pass locally | Appendix A |
| Repository state | Baseline recorded by the owner in commit `87dff6b` on `main` | Git history |
| Licensing | No project `LICENSE` exists and no project license identifier is present | `package.json`, repository root |
| Public release | Not ready; contribution, security-reporting, attribution, and licensing policies remain open | This document |

### Current product maturity

The repository is a **functional simulation prototype and engineering foundation**, not yet the
complete Email Reliability Lab described by the product vision.

Implemented foundation work includes the deterministic engine, a basic local sandbox, six preset
scenarios, safe ambiguity handling, local preference persistence, an accessible baseline UI, CI, and
reproducible quality gates.

Not yet implemented as a cohesive product:

- A freeform Free Lab with configurable latency, failures, quotas, retries, and seeded randomness.
- Handcrafted Incident Room challenges with learning objectives, decisions, scoring, and hints.
- A dedicated Understand learning layer with progressive explanations and references.
- Run comparison, a richer visual timeline, scenario serialization/import/export, and a progression
  system.
- Public-release governance and an approved project license.

### Roadmap dashboard

| Phase | Status | Outcome |
|---|---|---|
| Phase 0 — Repository audit and product definition | `[x]` | Facts, vision, scope, risks, and licensing analysis recorded |
| Phase 1 — Project foundation and development quality gates | `[x]` | Independent app, CI, lockfile, and reproducible checks |
| Phase 2 — Deterministic simulation engine | `[~]` | Safe core implemented; richer state and policy model remains |
| Phase 3 — Core Free Lab interface | `[~]` | Basic sandbox implemented; laboratory-grade controls remain |
| Phase 4 — Initial handcrafted Incident Room scenarios | `[~]` | Presets exist; guided challenge format remains |
| Phase 5 — Learning explanations, accessibility, and UX polish | `[~]` | Accessible baseline exists; learning layer and polish remain |
| Phase 6 — Scenario serialization and local-first hardening | `[~]` | Safe local preferences exist; scenario files remain |
| Phase 7 — Public beta preparation and feedback collection | `[!]` | Blocked on licensing and public-release policies |
| Phase 8 — Post-beta evaluation and prioritization | `[ ]` | Begins after a public beta produces evidence |

### Next concrete implementation task

`P2-SIM-05` — separate the simulation lifecycle into explicit rejection-before-acceptance, provider
acceptance, confirmed delivery, delivery failure, and unknown states.

It is the correct next increment because the current model collapses "provider accepted the request"
and "delivery confirmed" into a single `accepted` state, which is the precise distinction the
product vision and the educational content depend on. It is also the prerequisite for the
higher-value Phase 3 and Phase 4 work: configurable failure controls, the visual timeline, and
authored incident challenges all need a trustworthy lifecycle model before they can be built on top
of it. It is bounded — a type-and-engine refactor plus focused unit tests — and it does not require
any new dependency, backend, or provider integration.

---

## 2. Product vision

### Vision statement

EFPlayground is a friendly, interactive Email Reliability Lab where people can safely experiment
with provider failures, compare routing decisions, and learn why reliability systems succeed or
fail—without real email, paid infrastructure, or provider credentials.

### Experience goals

1. **Experiment freely:** configure fictional providers, trigger believable failures, and observe
   routing decisions.
2. **Learn through incidents:** encounter focused challenges that reveal one reliability concept at
   a time.
3. **Understand the reasoning:** every attempt and decision should have a concise, contextual
   explanation.
4. **Beginner to expert:** expose simple controls by default and reveal deeper reliability concepts
   progressively.
5. **Remain trustworthy:** distinguish simulation from real delivery, model uncertainty explicitly,
   and never reward unsafe retry behavior.
6. **Stay local-first:** the core experience should work without an account, backend, database, paid
   service, or real provider.

### Long-term success criteria

- A beginner can complete an outage challenge and explain why fallback was safe.
- A developer can compare two routes and identify the duplicate-risk trade-off.
- An experienced engineer can inspect deterministic attempt details and reproduce a run by seed and
  configuration.
- An educator can use a challenge to teach a specific reliability concept without creating provider
  accounts.
- Every simulated outcome remains visibly and semantically distinct from real delivery status.

---

## 3. Target audiences

| Audience | Primary need | Experience requirement |
|---|---|---|
| Beginners learning email delivery | Build an intuitive mental model of primary/fallback routing | Plain language, visual flow, contextual definitions, no required jargon |
| Developers comparing failover strategies | Test route ordering and safety trade-offs quickly | Deterministic replay, comparable runs, inspectable decisions, exportable data later |
| Indie makers evaluating email infrastructure | Explore failure behavior without creating provider accounts | Freeform fictional sandbox, safe defaults, no credentials |
| Experienced reliability engineers | Examine retries, rate limits, ambiguous outcomes, and state transitions | Exact state model, seeds, event timeline, advanced policy controls |
| Educators | Demonstrate distributed-systems and email reliability lessons | Replayable scenarios, clear objectives, discussion prompts, stable references |

Terminology such as SMTP, idempotency, circuit breaker, rate limit, and ambiguous delivery must be
explained when first introduced. Advanced detail should remain available without dominating the
default experience.

---

## 4. Core product principles

| Principle | Product rule | Practical acceptance signal |
|---|---|---|
| Educational first | Every meaningful simulation explains a reliability concept | Each challenge and decision has a learning objective and explanation |
| Fun without sacrificing accuracy | Engagement reinforces safe engineering, not raw retry volume | Scoring rewards uncertainty handling, resilience, and duplicate prevention |
| Friendly UX | Use progressive disclosure, clear language, and useful feedback | A beginner can complete a guided challenge without prior email expertise |
| Technically credible | Rules are explicit, deterministic when seeded, testable, and documented | Reproducibility tests, state-transition tests, and documented scenario versions |
| Local-first | Core learning requires no account, backend, database, or paid service | The MVP runs from a static/local application with fictional data |
| Safe by default | Never send real email or request real provider credentials in the MVP | No provider adapter or secret input exists in the simulation product |
| Honest marketing | Simulation is never represented as proof of deliverability | Visible simulation labels and precise provider-acceptance/delivery language |
| Independent architecture | EFPlayground does not depend on ESIray at runtime or build time | No ESIray package, service, binding, or source path is referenced |
| Open development | Direction, decisions, limitations, and verification evidence are public | Roadmap and work journal are maintained with no unsupported promises |

---

## 5. Product pillars

### A. Free Lab — the sandbox

**Purpose:** provide a freeform, safe place to configure fictional providers and inspect routing
behavior.

**Current repository state:** `[~]` The prototype supports three fictional providers, enable/disable,
priority changes, six deterministic presets, replay, and an attempt list. It does not yet support
freeform failure injection, latency, rate limits, quotas, retry/backoff configuration, seeded
randomness, circuit breakers, visual health states, or side-by-side comparisons.

**Target capabilities:**

- Configurable provider priority, enablement, capabilities, and simulated state.
- Configurable latency, availability, rate limits, quotas, and provider errors.
- Routing and failover strategies with explicit retry limits and backoff.
- Seeded random behavior and reproducible experiments.
- Beginner presets plus an advanced-controls mode.
- Visual provider health and message-flow indicators.
- Attempt/event timeline with clear final outcome and explanation.
- Reset, replay, and comparison of runs.
- Versioned, deterministic simulation inputs and outputs.

### B. Incident Room — guided challenges

**Purpose:** teach one reliability concept through a focused incident with a safe objective.

**Current repository state:** `[~]` Six deterministic presets demonstrate success, fallback,
failure, unavailability, timeout, and ambiguity. They are not yet authored as guided challenges with
learning objectives, decision points, hints, scoring, or progressive difficulty.

**Challenge contract:**

1. Learning objective.
2. Beginner-friendly premise.
3. Initial provider and route conditions.
4. User decisions and available controls.
5. Explicit simulation rules.
6. Expected and acceptable outcomes.
7. Trade-off explanation.
8. Optional score based on safe, reliable decisions.
9. Optional contextual hints.
10. Deterministic replay identifier.

A challenge must never reward blind retries, duplicate sends, or treating an unknown outcome as a
definitive failure.

### C. Understand — the learning layer

**Purpose:** connect every interaction to a durable mental model of email reliability.

**Target concepts:**

- Primary versus fallback providers.
- Provider availability versus acceptance versus delivery versus bounce versus inbox placement.
- Retry policies, exponential backoff, jitter, and retry storms.
- Rate limits and quotas.
- Circuit breakers, degradation, and recovery.
- Idempotency and duplicate-send risk.
- Ambiguous outcomes after network timeouts.
- At-least-once versus exactly-once delivery guarantees.

Content should use concise explanations, optional diagrams, concrete examples, and trustworthy
technical references. Detailed reference material should be progressively disclosed rather than
presented as mandatory reading.

---

## 6. MVP scope

The MVP remains small enough for one solo maintainer with effectively zero budget. The following
statuses reflect the actual repository, not the desired end state.

| Priority | MVP capability | Status | Evidence or gap |
|---|---|---|---|
| 1 | Clear landing page explaining the laboratory | `[x]` | `src/app/page.tsx`; visual polish remains Phase 5 |
| 2 | Functional local sandbox | `[~]` | Provider order, enablement, and preset execution exist; freeform controls remain |
| 3 | Deterministic simulation engine with unit tests | `[x]` | Pure engine and 16 focused engine tests exist; richer seeded/policy model remains |
| 4 | Fictional providers and configurable failure scenarios | `[~]` | Three fictional providers and six presets exist; configurable failure modes remain |
| 5 | Useful visual timeline of attempts and decisions | `[~]` | Accessible ordered attempt list exists; visual flow/timeline remains |
| 6 | Clear final outcome and explanation | `[x]` | Result status, attempt history, and decision reasons are implemented |
| 7 | Polished outage, rate-limit, and ambiguous-timeout scenarios | `[~]` | Relevant presets exist but lack the full Incident Room challenge contract |
| 8 | Basic reset and replay | `[~]` | Reset and identical replay exist; named run history and compare do not |
| 9 | Accessible, responsive, beginner-friendly UI | `[~]` | Semantic controls, focus, reduced motion, and responsive CSS exist; polish remains |
| 10 | Safe local scenario import/export | `[ ]` | Optional; only after the versioned data model and safeguards in Section 10 |

### MVP release gate

The MVP is releasable only when all of the following are true:

- [ ] A beginner can complete the outage, rate-limit, and ambiguous-timeout challenges.
- [ ] The Free Lab supports the required configurable provider and failure controls without leaking
      complexity into the beginner path.
- [ ] The engine distinguishes rejection-before-acceptance, provider acceptance, confirmed
      delivery, delivery failure, and unknown outcomes.
- [ ] The UI includes a useful visual timeline and a clear final explanation.
- [ ] Ambiguous outcomes stop unsafe fallback and explain duplicate risk.
- [ ] Reset and replay are deterministic and obvious to the user.
- [ ] Import/export is either safely implemented and tested or explicitly removed from MVP scope.
- [ ] Accessibility review covers keyboard, screen reader, focus, contrast, zoom, mobile, and
      reduced-motion behavior.
- [ ] Security and privacy review confirms that no credentials or real recipient data can enter the
      simulation.
- [ ] The project license, contribution process, security reporting, and attribution policy are
      approved and documented.
- [ ] All required quality gates pass on a fresh install.

---

## 7. Explicit MVP non-goals

The following are not MVP commitments:

- [ ] Real email delivery or provider API calls.
- [ ] Real provider credentials, API keys, webhooks, or message-content storage.
- [ ] User accounts, organizations, cloud persistence, or leaderboards.
- [ ] A database, billing, advertising SDKs, or paid dependencies.
- [ ] AI-assisted explanations or scenario generation.
- [ ] Community scenario hosting or user-created executable plugins.
- [ ] Guarantees about real-world deliverability, inbox placement, or provider behavior.
- [ ] Provider-specific CORS and authentication work before the simulation product is coherent.
- [ ] A monorepo, ESIray runtime dependency, or shared deployment state with ESIray.
- [ ] A broad analytics or telemetry platform.

These may be reconsidered only through a new product decision with security, cost, privacy, and
maintenance analysis. Their absence must not prevent the MVP from being useful.

---

## 8. Simulation engine architecture and correctness requirements

### Confirmed current architecture

| Boundary | Current responsibility |
|---|---|
| `src/lib/simulation/types.ts` | Provider configuration, outcomes, failure categories, policy, attempts, and result types |
| `src/lib/simulation/validation.ts` | Bounded configuration checks and typed configuration errors |
| `src/lib/simulation/scenarios.ts` | Deterministic scenario presets |
| `src/lib/simulation/engine.ts` | Provider ordering, attempt execution, and safe failover decisions |
| `src/lib/providers/` | Fictional provider catalog and capability definitions |
| `src/features/playground/` | React orchestration and presentation |
| `src/lib/storage/` | Validated non-sensitive browser preference persistence |

The simulation core does not import React, access browser globals, make network requests, or persist
data. This boundary must remain intact.

### Current model and known discrepancy

The current engine distinguishes three delivery states: `accepted`, `not-accepted`, and `unknown`.
Its `accepted` state means the fictional provider accepted the simulated request; it does **not**
mean delivery to an inbox was confirmed.

The target product needs the following request-lifecycle states to remain conceptually distinct:

| State | Meaning | Safe to retry blindly? |
|---|---|---|
| Rejected before acceptance | Provider explicitly rejected the request | Usually yes, depending on policy and error class |
| Provider accepted | Provider accepted responsibility for the message | No |
| Delivery confirmed | Simulated downstream delivery completed | No |
| Delivery failed | Downstream delivery failed after acceptance | No; a retry can duplicate |
| Outcome unknown | Acceptance cannot be established | No |

Phase 2 must refine the current model without claiming that simulated provider acceptance equals
confirmed delivery.

### Correctness invariants

1. Disabled providers are never attempted.
2. Eligible providers are attempted in deterministic priority order.
3. Identical configuration, scenario version, and seed produce identical results.
4. Failover occurs only after a definitive non-acceptance outcome.
5. Timeout and ambiguous outcomes stop the route unless an explicit, documented reconciliation
   strategy exists.
6. The engine never assumes provider idempotency unless the fictional provider declares it.
7. Attempt records retain the outcome, state transition, reason, and decision.
8. Invalid or inconsistent configuration cannot yield a misleading successful result.
9. Simulation acceptance is never labeled as confirmed delivery or inbox placement.
10. Event/scenario versions are explicit so saved runs remain interpretable.

### Target engine capabilities

The engine should eventually support:

- Explicit provider states and failure modes.
- Seeded randomness and reproducible simulation runs.
- Simulated latency and configurable availability.
- Retry limits, backoff, and jitter policies.
- Rate limits and quotas.
- Circuit-breaker state transitions and recovery.
- Structured event timelines in addition to attempt summaries.
- Versioned scenario definitions and deterministic serialization.
- Strategy comparison using a shared, framework-independent result format.

---

## 9. UX, accessibility, and gamification

### UX direction

The interface should feel like a laboratory, not a generic enterprise dashboard. Progressive
disclosure should provide a friendly default path while preserving expert depth.

Potential elements include:

- Visual provider routing map and health state.
- Message-flow animation with reduced-motion fallback.
- Attempt-by-attempt timeline.
- Clear success, rejection, failure, and uncertainty states.
- Explanations attached to important decisions.
- Beginner presets and an optional advanced mode.
- Reset, replay, and side-by-side comparison.
- Inline glossary definitions and optional deeper reference links.

Animations must clarify causality rather than decorate the page. Reliability information must remain
readable at every viewport and under reduced-motion preferences.

### Accessibility requirements

- [x] Semantic headings, fieldsets/controls, lists, and status regions exist in the baseline UI.
- [x] Interactive controls have accessible names and visible keyboard focus.
- [x] Status is communicated by text as well as color.
- [x] The baseline layout responds to narrow screens and honors reduced motion.
- [ ] Complete a screen-reader review of dynamic results and future visual states.
- [ ] Verify zoom/reflow at 200% and 400%.
- [ ] Verify contrast with automated and manual checks after visual polish.
- [ ] Ensure future animation conveys no information available only through motion.
- [ ] Ensure explanations are available in text, not only diagram or animation.

### Gamification principles

Optional engagement may include missions, progression, badges, hints, local learning history,
replayable incidents, strategy comparisons, and community scenario packs.

Scoring must reward:

- Correct handling of uncertainty.
- Duplicate prevention.
- Resilience under realistic failure.
- Explainable and defensible decisions.

Scoring must not reward maximum retries, maximum throughput at any cost, or unsafe behavior.
Progression and badges must remain optional and must not obstruct the Free Lab.

---

## 10. Security and scenario import/export

### Current security boundaries

- The MVP makes no network request to a real provider.
- The MVP has no credential input and no account or backend.
- Browser storage contains only non-sensitive preferences.
- Restored storage is parsed as untrusted, bounded input.
- No real recipient data or message content is collected or persisted.
- Imported or user-provided code is never evaluated.

### Scenario import/export decision

`[ ]` Import/export is optional. It must not distract from the core MVP and should be implemented
only after the versioned scenario model is stable.

Required safeguards:

- [ ] Validate imported data against a strict schema.
- [ ] Enforce file-size, collection-size, array-length, and string-length limits.
- [ ] Reject malformed, unsupported, or future scenario versions clearly.
- [ ] Never evaluate imported JavaScript or execute arbitrary scenario content.
- [ ] Treat labels, descriptions, and other text as untrusted plain text.
- [ ] Prevent imported data from changing executable simulation rules.
- [ ] Do not import or persist API keys, secrets, personal data, or recipient data.
- [ ] Keep serialization deterministic, canonical, and versioned.
- [ ] Use a safe serializer that cannot emit executable functions or prototype-polluting objects.
- [ ] Add malicious, malformed, oversized, duplicate, and version-mismatch fixtures.
- [ ] Make export and import accessible and explain their privacy boundary.

Scenario files are data, never executable plugins.

---

## 11. Phased implementation roadmap

### Phase 0 — Repository audit and product definition

- **Objective:** establish repository facts, product direction, MVP boundaries, risks, and a licensing
  strategy without finalizing a legal decision.
- **Status:** `[x]`
- **Dependencies:** None
- **Tasks:**
  - [x] `P0-DOC-01` Audit the repository, implementation, tests, tooling, and documentation.
  - [x] `P0-DOC-02` Define the vision, audiences, principles, pillars, MVP, and non-goals.
  - [x] `P0-DOC-03` Define the phase roadmap, dependencies, acceptance criteria, and evidence gates.
  - [x] `P0-DOC-04` Compare AGPL-3.0, PolyForm Noncommercial 1.0.0, and BSL 1.1 against the owner's
        stated goals, using the official license texts; add PolyForm Perimeter 1.0.1 as a
        narrowly-targeted fourth candidate.
  - [ ] `P0-DOC-05` Owner selects and approves the project license — **PENDING OWNER APPROVAL**.
  - [ ] `P0-DOC-06` Add the approved license text and package metadata only after approval.
  - [ ] `P0-DOC-07` Choose inbound contribution terms (DCO, inbound = outbound, "new BSD", public
        domain, or CLA) — **PENDING OWNER APPROVAL**.
  - [ ] `P0-DOC-08` Produce a third-party attribution report and a visual-asset inventory before
        public release.
- **Acceptance criteria:**
  - Confirmed facts and proposals are clearly separated.
  - Every phase has objective, tasks, dependencies, acceptance criteria, evidence, and deferrals.
  - Licensing remains pending and no `LICENSE` or package license identifier is added.
- **Evidence required:** This reconciled `TODO.md`, official license references, and a final
  contradiction/claim review.
- **Deferred:** Legal advice, license finalization, contribution agreement, and public release.

### Phase 1 — Project foundation and development quality gates

- **Objective:** provide a reproducible, independent project foundation with no paid or remote
  dependencies.
- **Status:** `[x]`
- **Dependencies:** Phase 0 audit
- **Tasks:**
  - [x] `P1-FND-01` Establish pnpm 11.1.3, Next.js 16.2.6, React 19.2.8, and TypeScript 5.8.3.
  - [x] `P1-FND-02` Configure vinext and Cloudflare Workers without database, AI, queue, or secret
        bindings.
  - [x] `P1-FND-03` Establish strict TypeScript, ESLint, Prettier, Vitest, coverage, and CI.
  - [x] `P1-FND-04` Establish repository hygiene, local-storage boundaries, and reproducible install.
  - [x] `P1-DOC-01` Maintain project overview, setup, architecture, security, and roadmap docs.
- **Acceptance criteria:**
  - The app installs from its own lockfile and builds without credentials or remote services.
  - Formatting, lint, type-check, unit/integration tests, coverage, and build gates pass.
  - No runtime or build dependency on ESIray exists.
- **Evidence required:** Commands and results in Appendix A; CI workflow.
- **Deferred:** Public deployment, domain setup, telemetry, and production infrastructure.

### Phase 2 — Deterministic simulation engine

- **Objective:** evolve the safe prototype core into the explicit, versioned, reproducible engine
  required by all three product pillars.
- **Status:** `[~]`
- **Dependencies:** Phase 1
- **Tasks:**
  - [x] `P2-SIM-01` Define strict provider, outcome, attempt, policy, and result types.
  - [x] `P2-SIM-02` Implement deterministic priority ordering and disabled-provider skipping.
  - [x] `P2-SIM-03` Stop safely on timeout or ambiguous acceptance.
  - [x] `P2-SIM-04` Validate invalid and inconsistent configurations.
  - [ ] `P2-SIM-05` Separate rejection-before-acceptance, provider acceptance, confirmed delivery,
        delivery failure, and unknown state.
  - [ ] `P2-SIM-06` Add an injected seeded random source and reproducible event records.
  - [ ] `P2-SIM-07` Add explicit latency, availability, error, rate-limit, and quota models.
  - [ ] `P2-SIM-08` Add retry-limit, backoff, jitter, and idempotency-capability policies.
  - [ ] `P2-SIM-09` Add circuit-breaker transitions and recovery behavior.
  - [ ] `P2-SIM-10` Define versioned scenario and result serialization formats.
- **Acceptance criteria:**
  - Identical input, version, and seed reproduce identical attempts and explanations.
  - Unknown acceptance never leads to blind fallback.
  - State transitions, backoff, quotas, and circuit behavior have success and failure-path tests.
  - The engine remains framework-independent and performs no I/O.
- **Evidence required:** Focused unit tests, property/edge-case tests where valuable, coverage, and
  documented state diagrams.
- **Deferred:** Real provider adapters, provider-specific reconciliation, and runtime AI.

### Phase 3 — Core Free Lab interface

- **Objective:** turn the current basic sandbox into a friendly, configurable laboratory for
  beginners and experts.
- **Status:** `[~]`
- **Dependencies:** Phase 2 core capabilities required by the first Free Lab release
- **Tasks:**
  - [x] `P3-UI-01` Support provider enable/disable and priority changes.
  - [x] `P3-UI-02` Run deterministic preset scenarios and render attempt history.
  - [x] `P3-UI-03` Explain why the engine continued or stopped.
  - [ ] `P3-UI-04` Add beginner presets and an optional advanced configuration mode.
  - [ ] `P3-UI-05` Add provider state, latency, error, quota, retry, and seed controls.
  - [ ] `P3-UI-06` Add a visual provider map, health indicators, and message-flow timeline.
  - [ ] `P3-UI-07` Add named replay history and side-by-side run comparison.
  - [ ] `P3-UI-08` Add contextual inline glossary links.
- **Acceptance criteria:**
  - A first-time user can run and understand a scenario without reading documentation.
  - An expert can configure and reproduce a route without hidden UI logic.
  - The timeline explains every state transition and decision.
  - The UI remains responsive, accessible, and useful without animation.
- **Evidence required:** Component/integration tests, keyboard and screen-reader review, visual
  regression evidence where justified, and manual beginner walkthrough.
- **Deferred:** Multiplayer comparison, cloud history, and automated scenario generation.

### Phase 4 — Initial handcrafted Incident Room scenarios

- **Objective:** author focused, replayable challenges that teach reliable decision-making.
- **Status:** `[~]`
- **Dependencies:** Phase 2 state model and Phase 3 baseline controls
- **Tasks:**
  - [x] `P4-SCN-01` Provide deterministic presets for success, fallback, total failure,
        unavailability, timeout, and ambiguity.
  - [ ] `P4-SCN-02` Define the versioned challenge schema and authoring rules.
  - [ ] `P4-SCN-03` Polish the primary-outage challenge.
  - [ ] `P4-SCN-04` Polish the rate-limiting/throttling challenge.
  - [ ] `P4-SCN-05` Polish the ambiguous-timeout and duplicate-risk challenge.
  - [ ] `P4-SCN-06` Add learning objectives, acceptable outcomes, and trade-off explanations.
  - [ ] `P4-SCN-07` Add optional hints and safety-focused scoring.
  - [ ] `P4-SCN-08` Add optional progression and replayable challenge completion state.
- **Acceptance criteria:**
  - Each MVP challenge has all fields in the challenge contract.
  - Scoring rewards uncertainty handling and duplicate prevention.
  - Every challenge is deterministic and replayable.
  - A beginner can complete each challenge without external provider accounts.
- **Evidence required:** Scenario fixtures, engine tests, challenge integration tests, and a manual
  content review for technical accuracy.
- **Deferred:** Community challenges, leaderboards, and competitive scoring.

### Phase 5 — Learning explanations, accessibility, and UX polish

- **Objective:** make the reliability concepts memorable, readable, and polished without adding
  cognitive load.
- **Status:** `[~]`
- **Dependencies:** Phases 3 and 4 content flows
- **Tasks:**
  - [x] `P5-UX-01` Establish semantic controls, visible focus, non-color status cues, responsive
        layout, and reduced-motion behavior.
  - [ ] `P5-UX-02` Create the Understand layer and contextual glossary.
  - [ ] `P5-UX-03` Add concise diagrams for routing, state transitions, and retry/circuit behavior.
  - [ ] `P5-UX-04` Curate authoritative technical references and verify link/content accuracy.
  - [ ] `P5-UX-05` Complete screen-reader, zoom/reflow, contrast, and cognitive-load reviews.
  - [ ] `P5-UX-06` Polish visual hierarchy, laboratory identity, feedback, and optional animation.
  - [ ] `P5-UX-07` Add educator-facing discussion prompts and reproducible scenario references.
- **Acceptance criteria:**
  - Every required reliability concept has concise beginner context and optional deeper detail.
  - Content does not overstate simulation or provider guarantees.
  - Accessibility review has no unresolved critical or serious issue.
- **Evidence required:** Accessibility checklist, content references, screenshots/manual review, and
  integration tests for dynamic explanations.
- **Deferred:** Translated content, video, and community-maintained educational material.

### Phase 6 — Scenario serialization and local-first hardening

- **Objective:** support safe local scenario files and durable local learning workflows without a
  backend or sensitive-data handling.
- **Status:** `[~]`
- **Dependencies:** Phase 2 versioned scenario model; Phase 3 replay UX
- **Tasks:**
  - [x] `P6-LOC-01` Persist only validated non-sensitive provider preferences locally.
  - [x] `P6-LOC-02` Clear only EFPlayground's local preferences.
  - [ ] `P6-LOC-03` Define canonical versioned scenario and run-summary schemas.
  - [ ] `P6-LOC-04` Implement optional export/import only if Section 10 safeguards are satisfied.
  - [ ] `P6-LOC-05` Add local replay history with clear deletion and privacy controls.
  - [ ] `P6-LOC-06` Complete a browser-storage threat model and malicious-import test plan.
  - [ ] `P6-LOC-07` Decide whether community scenario files are compatible with the chosen license
        and contribution policy.
- **Acceptance criteria:**
  - Serialization is deterministic, versioned, canonical, and bounded.
  - Imported data cannot execute code, change engine rules, or persist secrets.
  - Local history can be cleared completely and is disclosed as same-origin browser data.
- **Evidence required:** Schema fixtures, round-trip tests, malicious-input tests, storage review, and
  accessibility verification.
- **Deferred:** Cloud sync, accounts, community moderation, and telemetry.

### Phase 7 — Public beta preparation and feedback collection

- **Objective:** release a credible, safe, documented beta and collect useful feedback without
  premature product expansion.
- **Status:** `[!]`
- **Dependencies:** Phases 3–6 minimum release scope; owner licensing and policy decisions
- **Tasks:**
  - [!] `P7-REL-01` Obtain owner approval for the project license and add only the approved text.
  - [ ] `P7-REL-02` Publish `CONTRIBUTING.md`, `SECURITY.md`, attribution, and scenario-authoring
        guidance.
  - [ ] `P7-REL-03` Decide whether a contributor agreement, DCO, or inbound licensing policy is
        required.
  - [ ] `P7-REL-04` Add issue/PR templates, scope labels, and a lightweight feedback form that
        collects no sensitive data.
  - [ ] `P7-REL-05` Complete accessibility, security, privacy, and honest-marketing review.
  - [ ] `P7-REL-06` Prepare a free-tier deployment and rollback plan.
  - [ ] `P7-REL-07` Run a limited beta, document known issues, and triage feedback.
- **Acceptance criteria:**
  - Licensing and contribution terms are unambiguous before public distribution.
  - The beta meets the MVP gate and has no known critical safety/privacy issue.
  - Feedback can improve prioritization without creating an account or paid-service dependency.
- **Evidence required:** Owner approval record, policy documents, release checklist, deployment
  verification, and beta issue summary.
- **Deferred:** Broad marketing, paid infrastructure, monetization, and major feature expansion.

### Phase 8 — Post-beta evaluation and prioritization

- **Objective:** use beta evidence to decide what deserves continued investment.
- **Status:** `[ ]`
- **Dependencies:** Phase 7 beta and feedback corpus
- **Tasks:**
  - [ ] `P8-EVAL-01` Summarize usage, learning outcomes, accessibility issues, and scenario
        completion evidence without collecting unnecessary personal data.
  - [ ] `P8-EVAL-02` Identify the highest-value reliability gaps and user misconceptions.
  - [ ] `P8-EVAL-03` Compare maintenance cost, learner value, and implementation risk.
  - [ ] `P8-EVAL-04` Publish a revised, prioritized backlog and explicitly defer rejected ideas.
  - [ ] `P8-EVAL-05` Decide whether real-provider, AI, community, or account work has demonstrated
        demand.
- **Acceptance criteria:**
  - Priorities cite beta evidence rather than enthusiasm alone.
  - The next increment remains feasible for one maintainer and does not compromise safety.
  - Decisions distinguish “defer,” “prototype,” and “commit.”
- **Evidence required:** Beta summary, decision records, and updated roadmap.
- **Deferred:** Any new feature implementation until this evaluation is complete.

---

## 12. Testing and quality gates

### Current quality gates

| Command | Purpose | Latest verified result |
|---|---|---|
| `corepack pnpm@11.1.3 install --frozen-lockfile --offline` | Reproducible fresh install | Passed; 560 reused, 0 downloaded |
| `corepack pnpm@11.1.3 run format:check` | Prettier verification | Passed |
| `corepack pnpm@11.1.3 run lint` | ESLint | Passed, zero errors |
| `corepack pnpm@11.1.3 run check` | Strict TypeScript | Passed, zero errors |
| `corepack pnpm@11.1.3 run test:unit` | Pure domain tests | Passed: 3 files, 25 tests |
| `corepack pnpm@11.1.3 run test:integration` | UI/engine integration | Passed: 1 file, 7 tests |
| `corepack pnpm@11.1.3 run test:coverage` | Coverage gate | Passed: 4 files, 32 tests; 85.65/80.48/93.10/85.18% |
| `corepack pnpm@11.1.3 run build` | Production Cloudflare-compatible build | Passed |

The current Vitest thresholds are 80% statements, 70% branches, 80% functions, and 80% lines. Tests
must assert behavior and failure paths, avoid network calls and credentials, and remain
deterministic.

The table above records the full gate run from the 2026-12-11 documentation reconciliation, after
all `TODO.md`, `README.md`, and `AGENTS.md` edits. The same commands were also re-run after the
licensing-verification pass and passed identically: format check, lint, type-check, 25 unit tests,
7 integration tests, 32 coverage tests at 85.65% statements / 80.48% branches / 93.10% functions /
85.18% lines, and the production build.

### Required future evidence by change type

| Change type | Required evidence |
|---|---|
| Simulation rule or type | Focused unit tests plus full unit/coverage gates |
| Scenario definition | Fixture, determinism, state-transition, and explanation tests |
| UI behavior | Component/integration test plus accessibility review of changed interaction |
| Persistence or import/export | Unit, malformed-input, size-limit, and privacy tests |
| Dependency or lockfile | License/cost review, frozen install, lint, type-check, tests, build |
| Documentation or roadmap | Fact/claim review and formatting check |
| Public release | Full quality gates, license/policy approval, accessibility/security review |

No remote CI result should be claimed until the workflow has actually run. No feature is complete
without its phase-specific evidence.

---

## 13. Open development and contribution strategy

### Documentation inventory

| Document | State | Next action |
|---|---|---|
| `README.md` | `[x]` Overview, current capabilities, setup, architecture, security, status | Keep aligned with factual MVP state |
| `TODO.md` | `[x]` Vision, roadmap, status, decisions, evidence | Maintain as authoritative plan |
| `AGENTS.md` | `[x]` Engineering, safety, testing, and workflow constraints | Update when durable rules change; now also forbids Open Source claims before license approval |
| `CONTRIBUTING.md` | `[ ]` | Draft after license decision and contribution-policy decision |
| `SECURITY.md` | `[ ]` | Define private reporting route before public beta |
| Scenario authoring guide | `[ ]` | Define with the versioned challenge schema |
| Third-party attribution | `[~]` Declared-license inventory captured in Section 13 | Generate a full attribution report before public release |
| Architecture/decision records | `[~]` This TODO is the initial record | Add focused ADRs only for consequential decisions |

### Proposed contribution process

1. Read `README.md`, `AGENTS.md`, and the relevant roadmap task.
2. Open an issue or discussion before large product or architecture changes.
3. Keep changes focused and preserve the simulation-only, local-first, and safe-by-default boundary.
4. Add behavior-focused tests and update documentation and `TODO.md`.
5. Run the applicable quality gates and disclose anything not run.
6. Submit a focused pull request with a plain-language explanation and screenshots for visual work.

External contributions require an explicit inbound-rights decision under the chosen license. A
contributor agreement, Developer Certificate of Origin, or ordinary inbound=outbound contribution
term may be appropriate; this remains an owner decision.

### Security reporting

Before public release, define a private reporting channel, response expectations, supported versions,
and a disclosure policy. Public issues should never contain credentials, private recipient data,
provider payloads, or exploitable details before a fix is available.

### Third-party dependencies and assets

Direct and transitive dependencies retain their own licenses. Project licensing does not relicense
dependencies or third-party visual assets. A generated attribution report and manual asset inventory
are required before public release.

Read-only inventory of the installed graph as of 2026-12-11:

- All 24 direct dependencies are permissively licensed — 22 MIT, `typescript` Apache-2.0, and
  `wrangler` MIT OR Apache-2.0.
- The installed transitive graph also contains ISC, Apache-2.0, BSD-2-Clause, BSD-3-Clause,
  BlueOak-1.0.0, 0BSD, CC0-1.0, CC-BY-4.0, Python-2.0, and MPL-2.0 packages, plus optional Sharp
  binaries declared `Apache-2.0 AND LGPL-3.0-or-later`.
- This is a metadata inventory of declared licenses, not a full compliance or compatibility audit.
  Before public release the owner must retain third-party notices, confirm each dependency's
  obligations, check compatibility with the chosen project license and any eventual BSL Change
  License, and avoid claiming that the project license grants rights the dependency licenses do not.
- The repository currently contains no bundled image, icon, or font files and no `public/` directory.
  The UI is implemented in project CSS; the stylesheet references the `Inter` family name but does not
  bundle a font file. If a font or other visual asset is added later, its own license must be
  reviewed and a separate asset notice may be needed.

### Contribution governance is a separate decision

None of the four licenses requires a contributor agreement, and each benefits from an explicit
inbound-terms policy:

- A **DCO** establishes provenance but does not by itself grant broad copyright or relicensing
  rights.
- A **CLA** or an equivalent broad copyright license is the safer mechanism if the owner may later
  change the outbound license, dual-license the project, or grant commercial rights across the whole
  codebase. This matters most under PolyForm, whose terms forbid sublicense and transfer.
- An **inbound = outbound** declaration may be sufficient under AGPL or PolyForm if the owner does
  not need future relicensing rights.
- For **BSL**, MariaDB's adopting FAQ recommends that contributors license patches under "new BSD"
  or dedicate them to the public domain, which is compatible with BSL and preserves the owner's
  ability to apply the BSL and the later Change License.

### Trademark and visual-asset boundaries

Copyright does not protect ideas, methods, or functionality, so an independently written
implementation may differ from a prohibited copying of protected expression. None of the four
licenses grants a general right to use the owner's trademark or logo: BSL explicitly disclaims
trademark and logo rights, PolyForm's "No Other Rights" clause implies no trademark grant, and AGPL
is a copyright license with no general trademark grant. Trademark can help address a misleading clone
that presents itself as official, but it does not by itself stop a functionally similar clone using
different branding.

---

## 14. Licensing strategy and unresolved decision

> **PENDING OWNER APPROVAL — no project license has been selected.** This section is a planning
> analysis, not legal advice. Do not add a `LICENSE`, a package license identifier, or a claim that
> EFPlayground is Open Source until the owner approves the final choice.

### Owner's stated goals and derived constraints

Stated directly in `PROMPT.md` §12:

- Make the source code publicly inspectable and useful for learning.
- Discourage or prevent third parties from copying the project and monetizing a direct clone
  without permission.

Derived from the rest of the brief and recorded here as planning constraints, not owner quotes:

- Keep the product feasible for one solo developer with effectively zero budget (`PROMPT.md` §7).
- Allow for the possibility of donations or advertising later (`PROMPT.md` §8, §12).
- Keep the roadmap and decisions inspectable rather than promising every idea (`PROMPT.md` §11).

The tension to resolve is that "prevent a monetized clone" and "be Open Source" are different goals.
AGPL-3.0 is the only option that satisfies the second while permitting a compliant monetized clone.
The source-available options protect against monetization but are not OSI-approved, so the project
cannot honestly call itself Open Source while using them.

The dependency-license inventory, contribution-governance options, and trademark/asset boundaries
are covered in Section 13. Selecting a project license does not relicense any dependency or asset.

### Concepts that must not be conflated

- **Copyright:** the owner controls copying and distribution of original project code unless a
  license grants rights. Copyright does not itself stop a technically capable party from copying.
- **Software license:** grants defined permissions and conditions for use, copying, modification, and
  distribution. The selected license, not public visibility alone, determines legal permissions.
- **Trademark:** a separate right can protect the project name, logo, and branding against confusing
  uses; it does not grant or replace software copyright permission.
- **Visual assets:** illustrations, icons, fonts, screenshots, and other assets may have separate
  license and attribution requirements even when source code is licensed.
- **Third-party dependencies:** each dependency retains its own license and notices. The project
  license does not override them.

No license guarantees that clones disappear, and enforcement is never automatic. The owner must
actively monitor, clarify notices, and enforce rights when appropriate.

### Option comparison

Options A–C are the three required by `PROMPT.md`. Option D (PolyForm Perimeter) is added because
its restriction is aimed specifically at the owner's stated concern — preventing third parties from
shipping a competing product — while leaving other commercial and educational uses permitted.
Every row below is derived from the official license texts linked in the next section; it is a
planning summary, not legal advice.

| Question | A. AGPL-3.0 | B. PolyForm Noncommercial 1.0.0 | C. BSL 1.1 | D. PolyForm Perimeter 1.0.1 |
|---|---|---|---|---|
| Open Source status | Recognized Open Source license (OSI-approved) | Source-available; not OSI-approved | Source-available while restrictions apply; the license text itself states it "is not an Open Source license" | Source-available; not OSI-approved |
| Commercial use | Permitted for any purpose, including commercial, provided all AGPL obligations are met | Only noncommercial purposes are permitted purposes; any commercial use requires separate permission from the licensor | Non-production use always permitted; production use only as allowed by the configured Additional Use Grant; otherwise a commercial license must be purchased from the licensor | Permitted for any purpose except providing a product that competes with the software |
| Redistribution | Permitted with license/copyright notices and source obligations for covered modified versions (§4–§6) | Permitted by the Distribution License, provided recipients also receive the license terms or URL and any `Required Notice:` lines | Permitted — copying, modifying, creating derivative works and redistribution are granted; the license must be conspicuously displayed on each original or modified copy | Permitted by the Distribution License on the same notice conditions |
| Publish modifications | Yes; a modified version operated over a network must offer its Corresponding Source to remote users (§13) | Yes within the permitted (noncommercial) scope, with notices carried along | Yes, but every copy of the modified work stays under the BSL until the Change Date; a derivative cannot be republished under a permissive license | Yes within scope, subject to the non-compete restriction; no OSI-style source-offer duty |
| Host a competing service | Yes, including commercially, provided a modified hosted version meets the §13 source-offer duty | A noncommercial competing service may be permitted; a commercial or monetized one is not | Depends entirely on the Additional Use Grant; a grant written to exclude competitive offerings would bar a paid hosted clone before the Change Date | No — providing a product that competes with the software is not a permitted purpose, even if the substitute is free |
| Monetize a clone with ads | Not categorically prohibited; compliance with AGPL source-sharing obligations is required | Generally outside the permitted noncommercial scope without separate permission | Depends on the grant; a competitive-offering restriction would generally bar it before the Change Date | Generally not permitted when the ad-funded clone competes with the software |
| Internal company use | Yes for ordinary internal use — making and running a covered work without conveying it carries no conditions (§2); §13 attaches to modified versions offered over a network | Generally not permitted — a for-profit company's internal business use is a commercial purpose; the license's personal-use and noncommercial-organization clauses do not cover it | Only if the Additional Use Grant covers production use; otherwise evaluation and non-production use only | Yes, provided the company does not offer a competing product to third parties |
| Educators and students | Permitted with attribution and source obligations | Yes — educational institutions are expressly permitted regardless of source of funding, and student research, study, and hobby use are permitted purposes | Classroom and other non-production use permitted; an institution running it as a production service needs a grant that covers it | Yes, unless the teaching product itself competes with the software |
| External contributions | Compatible AGPL terms; a DCO or similar improves provenance | Inbound rights must be compatible with the source-available terms; because the licenses forbid sublicensing and transfer, contribution wording needs care | Contributors can license contributions under "new BSD" or the public domain, which MariaDB identifies as compatible with BSL | Same inbound-rights constraint as Noncommercial, with the added non-compete framing |
| Solo-maintainer complexity | Low — one unmodified standard license file, no parameters to configure | Low–moderate — one unmodified official file, but the noncommercial boundary and unfamiliar terms need plain-language explanation | Highest — the licensor must set Licensor, Licensed Work, Additional Use Grant, Change Date, and Change License; manage a Change Date per version; display the license conspicuously; comply with the "Business Source License" trademark conditions; and operate a commercial-license request path | Low–moderate — one unmodified official file, but the competing-product boundary needs a plain-language explanation |
| Fit for later donations/advertising | The owner retains copyright and may run a funded or ad-supported service; third parties may also do so if they meet §13 | Same licensor-side freedom, but third-party forks cannot commercialize, so the contribution ecosystem stays narrow | Same licensor-side freedom, and the Additional Use Grant plus Change Date let the owner deliberately open or close a commercial path over time | Same licensor-side freedom; third-party commercial use is allowed except for competing products |
| Ability to prevent a direct monetized clone | Weakest — a compliant monetized clone may be permitted | Strong by default, but broader than the stated goal: it blocks all commercial use, including internal corporate use | Strong and precisely targetable if the grant is written to exclude competitive offerings | Strong and precisely targetable; it targets competing products only |
| Ability to become Open Source later | Already Open Source | Requires a separate license change or dual licensing for covered material | Designed for this: each version converts automatically to the configured Open Source Change License on the Change Date or the fourth anniversary of first public distribution, whichever comes first | Requires a separate license change or dual licensing for covered material |
| Main downside | Does not prohibit monetized clones | Not Open Source; blocks corporate internal use and any commercial fork, which may reduce adoption and contribution | Not Open Source during the restricted period; parameter and per-version transition overhead | Not Open Source; the competing-product boundary is fact-sensitive and needs explanation |

### Authoritative references

- GNU AGPL-3.0 official text: https://www.gnu.org/licenses/agpl-3.0.html
- FSF GNU license FAQ (internal use, network interaction): https://www.gnu.org/licenses/gpl-faq.html
- FSF license list (AGPL classification): https://www.gnu.org/licenses/license-list.html
- PolyForm Noncommercial 1.0.0 official plain text: https://polyformproject.org/licenses/noncommercial/1.0.0
- PolyForm Perimeter 1.0.1 official plain text: https://polyformproject.org/licenses/perimeter/1.0.1
- PolyForm project statement on Open Source status: https://polyformproject.org/about
- Business Source License 1.1 official terms: https://mariadb.com/bsl11/
- MariaDB official BSL adoption FAQ: https://mariadb.com/bsl-faq-adopting/
- OSI Open Source Definition: https://opensource.org/osd

All four texts were read directly on 2026-12-11. The comparison above reflects those texts, not
memory or secondary summaries.

### Provisional recommendation

`[?]` **Provisional recommendation: PolyForm Noncommercial 1.0.0 (Option B), subject to owner
approval and professional legal review.**

On the priority the owner stated first — publicly inspectable educational source that discourages
third parties from monetizing a direct clone without permission — PolyForm Noncommercial is the
closest fit:

1. It limits use, redistribution, and derivative works to noncommercial purposes by default, so a
   monetized clone is outside the standard grant without a separate permission.
2. It expressly permits educational institutions regardless of funding source, plus personal
   research, study, and hobby use, so the core learning audience is unaffected.
3. It is one unmodified official license file with no per-version conversion clock, no
   per-release Change Date to track, and no commercial-license price list to maintain — the lowest
   ongoing burden for a solo maintainer with zero budget.
4. It offers a direct path to grant separate commercial permission later without drafting a custom
   license; the licensor is expressly free to grant additional licenses to others.
5. It does not pretend that Open Source status and prohibition of monetized clones are the same
   goal.

Its costs are real and should be weighed explicitly. It is not OSI-approved, so the project must
describe itself as source-available, not Open Source. It grants no general right for ordinary
for-profit internal business use, which may discourage corporate adoption and corporate
contributions. It forbids sublicense and transfer, so the owner would need explicit inbound
contribution terms rather than relying on incidental rights. And "commercial" is not defined in the
license text, so edge cases — a vendor charging for an educational deployment, an employer training
staff on the tool — require either careful reading or a separate permission.

**Alternatives, and the conditions that would make each the better choice:**

- **BSL 1.1 (Option C)** is the better choice if the owner wants a structured, time-limited
  commercial restriction with an automatic path to Open Source. Its Additional Use Grant can be
  written in the shape of HashiCorp's — production use permitted except for a paid hosted or
  embedded product that competes with the project's paid offering — which blocks a monetized clone
  while leaving ordinary internal business use and classroom use permitted. Each version then
  converts automatically to a named Open Source Change License (which must be GPLv2-or-later or
  GPL-compatible; AGPL-3.0 and MPL-2.0 both qualify) on the Change Date or the fourth anniversary of
  first public distribution, whichever comes first. The cost is the highest operational burden: the
  licensor must set five parameters, manage a Change Date per version, display the license
  conspicuously, comply with MariaDB's "Business Source License" trademark conditions, and run a
  commercial-license request path. Note also that the BSL template does not define "production use",
  so the grant and supporting documentation must be unambiguous.
- **PolyForm Perimeter 1.0.1 (Option D)** is the better choice if the owner wants the narrowest
  possible restriction. Its non-compete clause prohibits only "providing to others any product that
  competes with the software," so a monetized clone is barred while other commercial and educational
  use — including internal corporate use — stays permitted. It has the same "not Open Source" cost
  and no Open Source path, and the competing-product boundary is fact-sensitive and will need a
  plain-language explanation.
- **AGPL-3.0 (Option A)** is the right choice only if OSI Open Source status and unrestricted
  corporate adoption are non-negotiable. It is the lowest-maintenance and most contribution-friendly
  option, and it requires a modified version operated over a network to offer its corresponding
  source to remote users — but it does not prohibit a compliant monetized clone, only requires that
  clone to publish its source.

Before approval, the owner should decide:

- [ ] `P0-LIC-01` Is OSI Open Source status mandatory, or is source-available protection preferred?
- [ ] `P0-LIC-02` Must noncommercial educational use by companies, platforms, and educators be
      permitted, and must internal corporate use remain allowed?
- [ ] `P0-LIC-03` Is a future advertising-supported hosted service acceptable, and under what license
      path? (The owner may always monetize their own code; the question is what third parties may
      do.)
- [ ] `P0-LIC-04` Should the project transition to an Open Source license after a defined period,
      and if so, on what Change Date and Change License?
- [ ] `P0-LIC-05` What inbound contribution terms and provenance policy are acceptable? (DCO, inbound
      = outbound, "new BSD", public-domain dedication, or a CLA.)
- [ ] `P0-LIC-06` Should visual assets and the project name receive separate trademark/asset policy?
- [ ] `P0-LIC-07` Obtain professional legal review before distributing the selected license.

Until these are resolved, the status is **PENDING OWNER APPROVAL**.

---

## 15. Risks, assumptions, and open questions

### Conflicts between repository facts and the proposed vision

| Conflict | Current fact | Required convergence |
|---|---|---|
| Technical sandbox vs friendly laboratory | UI is a functional but conventional simulator panel | Phase 3 visual/system redesign and Phase 5 polish |
| Presets vs guided incidents | Six scenario presets exist without objectives, decisions, scoring, or hints | Phase 4 challenge schema and authored content |
| Attempt list vs useful visual timeline | Ordered list is present; no provider map, flow, or event timeline | Phase 2 event model and Phase 3 visual timeline |
| Coarse delivery states vs full lifecycle | Current state is accepted/not-accepted/unknown | Phase 2 explicit rejection/acceptance/delivery/unknown model |
| Deterministic presets vs freeform simulation | No seeded random source or configurable latency/failure controls | Phase 2 engine extensions and Phase 3 controls |
| Basic replay vs run comparison | Reset and identical rerun exist; no named history or compare | Phase 3 history/comparison and Phase 6 local history |
| Source visibility vs licensing | No project license exists | Owner decision before public release |
| Accessibility baseline vs complete accessibility | Semantic controls and basic review exist; no full audit/zoom/screen-reader matrix | Phase 5 accessibility evidence |
| Free-tier target vs public operation | Local Cloudflare-compatible build exists; no public deployment | Phase 7 release plan after policy approval |

### Risks

| Risk | Impact | Mitigation |
|---|---|---|
| Gamification rewards unsafe behavior | Users learn the wrong reliability instinct | Score safe uncertainty handling; test challenge outcomes |
| Simulation is mistaken for real deliverability | False confidence or misleading marketing | Explicit labels and precise lifecycle terminology |
| Free Lab complexity overwhelms beginners | Low engagement and poor learning | Presets, progressive disclosure, optional advanced mode |
| Engine state model becomes ambiguous | Unsafe retries or incorrect explanations | Explicit transitions, invariants, tests, and diagrams |
| Scenario import creates an XSS/data boundary | User harm or privacy loss | Defer until strict schema, safe serializer, and limits exist |
| Browser storage is same-origin and script-accessible | Preferences are not confidential | Store only non-sensitive data and disclose/clear it |
| Source-available licensing reduces contribution | Fewer contributors and enterprise use | Explain model clearly; consider DCO/inbound terms and future license path |
| Solo-maintainer scope expands | Stalled roadmap and neglected security | Use phase gates, defer non-MVP work, publish decisions |
| Cloudflare/free-tier constraints change | Hosting breaks | Keep core local and provider-neutral; avoid backend dependence |
| Third-party asset/dependency license mismatch | Distribution or attribution issue | Automated attribution plus manual asset inventory |

### Assumptions to validate

- The target audience can learn effectively from fictional providers without real accounts.
- Three focused challenges provide enough educational value before community content exists.
- Deterministic comparison is more valuable than unrestricted randomness for the MVP.
- A local-only product can attract users without accounts or cloud persistence.
- The owner can maintain documentation, scenario accuracy, and accessibility over feature expansion.

### Open questions

- [ ] `Q-01` Which audience should the first public beta prioritize?
- [ ] `Q-02` Is a visual provider map important enough for MVP, or can an improved timeline suffice?
- [ ] `Q-03` Should challenge scoring be visible from the start or introduced after replay?
- [ ] `Q-04` Should local learning history be part of MVP, or only a later engagement feature?
- [ ] `Q-05` Is import/export worth the maintenance and security cost for a solo maintainer?
- [ ] `Q-06` Which public hosting and feedback channels are acceptable under the final license?
- [ ] `Q-07` Should the project eventually dual-license or transition to AGPL/Apache/MIT after a period?
- [ ] `Q-08` Are educator resources and translations needed for the target beta?
- [ ] `Q-09` Should ESIray integration be documented only after EFPlayground's independent MVP is stable?
- [ ] `Q-10` What exact evidence would justify a future real-provider opt-in environment?
- [ ] `Q-11` Does the owner want to reject all commercial use (PolyForm Noncommercial), reject only
      competing products (PolyForm Perimeter), or reject only production/commercial hosting for a
      fixed period before automatic Open Source conversion (BSL 1.1)?
- [ ] `Q-12` Is a structurally guaranteed future Open Source release worth BSL's per-version
      administrative cost, or is permanent protection with a manual future relicensing acceptable?

---

## 16. Future ideas backlog

These are possible ideas, not commitments. Each must pass dependency, safety, cost, and maintenance
review before entering a phase.

### Learning and engagement

- [ ] Mission and scenario progression.
- [ ] Badges for demonstrating understanding rather than volume.
- [ ] Local learning history and concept mastery indicators.
- [ ] Side-by-side strategy comparison and reusable comparison snapshots.
- [ ] Optional hints, progressive difficulty, and educator discussion prompts.
- [ ] Daily challenges only if they remain useful without becoming a retention obligation.

### Simulation and scenarios

- [ ] More expressive fictional provider behavior and traffic profiles.
- [ ] Circuit-breaker recovery and retry-storm labs.
- [ ] User-created challenge packs as validated, non-executable data.
- [ ] Import/export of scenario and comparison files.
- [ ] Shareable scenario links/files with privacy-safe defaults.
- [ ] Versioned scenario packs maintained independently from engine code.

### Optional future integrations

- [ ] Real-provider adapters in an explicitly separate, opt-in environment with secret isolation,
      reconciliation, abuse prevention, and no silent sending.
- [ ] Optional AI-assisted explanations or scenario generation with clear non-authoritative labeling,
      cost controls, and privacy review.
- [ ] Documented ESIray integration or conversion paths after EFPlayground is independently useful.
- [ ] Online accounts, cloud synchronization, or leaderboards only after demonstrated need.
- [ ] Sponsorships, donations, advertising, or paid hosting as transparent funding options.

### Explicitly discouraged shortcuts

- [ ] Reward maximum retry counts or simulated throughput at any cost.
- [ ] Treat all providers as idempotent or all errors as retry-safe.
- [ ] Treat simulated acceptance as inbox delivery.
- [ ] Add paid or invasive dependencies merely to accelerate a roadmap item.
- [ ] Add backend services before the local-first core demonstrably needs them.

---

## Appendix A — Confirmed implementation and verification record

### Implemented module inventory

| Module | Responsibility | State |
|---|---|---|
| `src/lib/simulation/engine.ts` | Provider ordering, attempts, safe failover decisions | `[x]` Initial core |
| `src/lib/simulation/validation.ts` | Configuration validation and typed errors | `[x]` Initial core |
| `src/lib/simulation/scenarios.ts` | Deterministic preset scenarios | `[x]` Initial presets |
| `src/lib/providers/catalog.ts` | Three fictional providers | `[x]` Initial catalog |
| `src/features/playground/Playground.tsx` | Local orchestration, run/reset/clear controls | `[x]` Baseline |
| `src/features/playground/ProviderPanel.tsx` | Enable/disable and priority controls | `[x]` Baseline |
| `src/features/playground/SimulationResultPanel.tsx` | Attempt history and outcome explanation | `[x]` Baseline |
| `src/lib/storage/preferences.ts` | Validated non-sensitive local preferences | `[x]` Baseline |
| `tests/unit/simulation/engine.test.ts` | Core behavior and validation tests | `[x]` |
| `tests/unit/storage/preferences.test.ts` | Preference validation/storage tests | `[x]` |
| `tests/unit/app/page.test.tsx` | Route metadata and introduction tests | `[x]` |
| `tests/integration/playground.test.tsx` | UI simulation, reset, disable, priority, and clear-data tests | `[x]` |

### Preserved completed task ledger from the prior roadmap

| Prior task | Disposition |
|---|---|
| `P0-AUDIT-01` — ESIray technical baseline | `[x]` Preserved in Sections 1 and Appendix A |
| `P0-AUDIT-02` — EFPlayground preservation audit | `[x]` Preserved in the work journal |
| `P0-AUDIT-03` — Package-manager/cache strategy | `[x]` Preserved in the work journal |
| `P1-FND-01` — Independent package/dependency graph | `[x]` Preserved as `P1-FND-01` |
| `P1-FND-02` — Next.js/TypeScript/Cloudflare configuration | `[x]` Preserved as `P1-FND-02` |
| `P1-FND-03` — Required project documentation | `[x]` Preserved as `P1-DOC-01` |
| `P1-FND-04` — Baseline tooling/repository hygiene | `[x]` Preserved as `P1-FND-04` |
| `P2-SIM-01` — Typed simulation domain | `[x]` Preserved as `P2-SIM-01` |
| `P2-SIM-02` — Deterministic selection/outcomes | `[x]` Preserved as `P2-SIM-02` |
| `P2-SIM-03` — Safe ambiguous behavior | `[x]` Preserved as `P2-SIM-03` |
| `P2-SIM-04` — Invalid configuration | `[x]` Preserved as `P2-SIM-04` |
| `P3-UI-01` — Interactive provider configuration | `[x]` Preserved as `P3-UI-01` |
| `P3-UI-02` — Scenario execution/explanations | `[x]` Preserved as `P3-UI-02` |
| `P3-UI-03` — Reset/replay | `[x]` Preserved as `P3-UI-03`; named history remains planned |
| `P4-LOC-01` — Non-sensitive persistence | `[x]` Preserved as `P6-LOC-01` |
| `P4-LOC-02` — Clear-data control | `[x]` Preserved as `P6-LOC-02` |
| `P4-LOC-03` — Accessibility/responsive review | `[x]` Baseline preserved; full audit remains Phase 5 |
| `P5-CI-01` — Continuous integration | `[x]` Preserved in Phase 1 and Section 12 |
| `P5-DX-01` — Reproducible quality gates | `[x]` Preserved in Section 12 |
| `P5-DX-02` — Setup/architecture documentation | `[x]` Preserved in Phase 1 and `README.md` |
| `P6-FUT-01` through `P6-FUT-05` | `[ ]` Preserved as future backlog/Phase 7–8 decision work |

### Development journal

#### 2026-12-11 — Initial repository audit and foundation

- Inspected ESIray read-only and established the compatible Next.js 16.2.6, React 19.2.8,
  vinext 1.0.0-beta.9, TypeScript 5.8.3, Vite 8.2.2, Vitest 4.1.11, ESLint 9.39.5, and
  pnpm 11.1.3 baseline.
- Reused the shared pnpm content-addressable store without copying `node_modules` or store internals.
- Excluded ESIray-specific authentication, D1, R2, queues, Workers AI, billing, provider adapters,
  and deployment bindings.
- Initialized the independent EFPlayground project and created its own lockfile.
- Implemented the typed deterministic engine, validation, fictional provider catalog, presets, local
  UI, local preference storage, CI, and tests.
- Corrected the Worker compatibility date to `2026-09-15`, the newest date supported by the
  installed `workerd` binary.
- Matched the root Node engine range to the strictest installed dependency (`jsdom@30.0.1`):
  `^22.22.2 || ^24.15.0 || >=26.0.0`.
- Verified a clean frozen offline install: 560 packages reused, 0 downloaded.

#### 2026-12-11 — Verification and first quality corrections

- Resolved one incorrect priority-order assertion and three ambiguous text queries without changing
  engine behavior.
- Raised meaningful coverage above the existing 80/70/80/80 gate by exercising the route and
  priority interaction; thresholds were not lowered.
- Verified formatting, lint, strict type-check, 25 unit tests, 7 integration tests, 32 coverage
  tests, and the production build.
- Verified development and production servers returned HTTP 200 with the expected playground page.
- The owner recorded the completed baseline in commit `87dff6b`. No push, deployment, remote
  mutation, or real provider call occurred.

#### 2026-12-11 — Product vision, roadmap, and licensing reconciliation

- Reorganized this document around the requested product vision, audiences, principles, pillars,
  MVP/non-goals, engine correctness, UX, security, phases 0–8, quality gates, contribution strategy,
  licensing, risks, and future backlog.
- Preserved completed implementation tasks and verification evidence in Appendix A rather than
  silently deleting them.
- Distinguished implemented functionality from proposed features and marked incomplete phases
  honestly.
- Documented the licensing analysis as **PENDING OWNER APPROVAL** without adding a `LICENSE` or
  package license identifier.

#### 2026-12-11 — Licensing verification and open-source-claim correction

- Read the four candidate license texts directly from their official publishers — GNU AGPL-3.0,
  PolyForm Noncommercial 1.0.0, PolyForm Perimeter 1.0.1, and Business Source License 1.1 — plus
  the FSF FAQ, MariaDB's BSL adoption FAQ, and the OSI Open Source Definition. The comparison table
  is now grounded in those texts rather than recollection.
- Added PolyForm Perimeter 1.0.1 as a fourth candidate. Its non-compete clause targets the owner's
  stated concern — preventing third parties from shipping a competing product — while leaving other
  commercial and educational use permitted.
- Kept the provisional recommendation on PolyForm Noncommercial 1.0.0, because the owner's first
  stated priority is discouraging monetized clones and Noncommercial does that with the least
  solo-maintainer overhead. Recorded the conditions under which BSL 1.1 (structural Open Source
  conversion path) or PolyForm Perimeter (narrowest restriction) would be the better choice.
- Corrected three inaccurate "Open Source" claims in existing documentation. `AGENTS.md` and
  `README.md` described EFPlayground as "open-source" while no license had been selected;
  `PROMPT.md` §12 forbids that label until the decision is made. `AGENTS.md` now carries an explicit
  prohibition, and `README.md` states that no project license has been selected.
- Inventoried third-party licenses from the installed graph: 22 MIT direct packages plus
  `typescript` (Apache-2.0) and `wrangler` (MIT OR Apache-2.0); the transitive graph also contains
  ISC, BSD-2/3-Clause, BlueOak-1.0.0, 0BSD, CC0-1.0, CC-BY-4.0, Python-2.0, MPL-2.0, and optional
  Sharp binaries under `Apache-2.0 AND LGPL-3.0-or-later`. Recorded this as declared-license
  metadata, not a compliance audit.
- Confirmed the repository contains no bundled image, icon, or font files and no `public/` directory,
  so there is no visual-asset license to resolve yet.
- Documented contribution-governance options (DCO, inbound = outbound, "new BSD", public domain,
  CLA) and the trademark/asset boundary, neither of which the licenses themselves settle.
- No `LICENSE` file, package license identifier, or license claim was added. No application code was
  changed; only documentation.
