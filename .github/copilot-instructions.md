# Copilot Instructions

> **Provenance:** This central instruction file was added during Phase 3, after the UI, API, quality-tooling, and CI work. It describes current project guidance; it is not evidence that these exact instructions governed earlier development.

## Project structure and boundaries

- The project uses Playwright Test and strict TypeScript. `playwright.config.ts` defines Chromium, Firefox, WebKit, and Restful Booker projects; UI tests are in `tests/ui/`, API tests in `tests/api/`.
- Keep UI and API concerns separate. UI behavior belongs in `pages/`, reusable UI element locators in `components/`, UI setup in `fixtures/`, and reusable data in `test-data/`. API endpoint clients and types belong in `api/`; API assertions and cleanup helpers belong alongside API tests.
- Page Objects own page navigation, page-specific locators, and UI actions. Components compose reusable, lazy Playwright `Locator`s; do not cache DOM elements or move scenario-specific expected values and assertions into components.
- Use the existing fixture architecture in `fixtures/test.fixture.ts`. Authenticated UI tests should use the lazy authenticated fixture; login tests that verify unauthenticated behavior should not request it.
- Keep test data independent from assertions. API booking tests use unique names and the approved fixed booking dates. Do not introduce shared mutable test state.

## Test isolation and assertions

- Make each test independent and deterministic: create its own required state, do not depend on execution order, and do not share browser or API authentication state across tests.
- Prefer accessible role and label locators where appropriate; use the application's stable `data-test` hooks through `getByTestId()` when those are the established selector. Use Playwright's retrying web-first assertions rather than fixed sleeps.
- API tests should use native Playwright `APIRequestContext` and `APIResponse` types. For unauthorized mutations, use a fresh isolated request context with no inherited authentication cookies, no default authorization headers, and no explicitly supplied credentials. Keep authenticated cleanup separate.
- Register each created booking as owned before later assertions. Verify ownership before cleanup. After a successful deletion and confirmed 404, mark it as deleted. Before repeating an attempted deletion, check whether the owned booking still exists; do not blindly retry mutations or search for unrelated bookings.
- Handle response bodies as `unknown` until validated. Keep runtime guards where they provide necessary type narrowing; do not duplicate a guard immediately after an equivalent assertion.
- Surface failures. Preserve the primary test failure when cleanup or request-context disposal also fails, report secondary failures separately, and fail when cleanup or disposal is the only failure. Do not silently swallow errors or use broad catches as success fallbacks.

## Code quality and scope

- Preserve strict TypeScript checks; do not use `any` or disable unused-code checks to work around an implementation issue.
- Follow the repository's Oxlint and Prettier configuration. Before reporting a code change complete, run the applicable checks, ordinarily `npm run lint`, `npm run typecheck`, `npm run format:check`, and `git diff --check`; list the exact commands and results. Run the relevant test discovery and targeted tests when they are in scope. Do not claim tests or remote CI ran if they did not.
- Avoid unnecessary abstraction layers, dependencies, or configuration changes. Do not modify frozen UI/API behavior or unrelated files to satisfy a different task.
- Preserve the specialized Playwright agent definitions in `.github/agents/`; update them only when explicitly requested.

## Human review and delivery

Use the established workflow:

**Research → Test Plan → Human Review → Implementation → Code Review → Validation → Commit & Push**

Research live application or API behavior before relying on assumptions. Keep plans separate from implementation, and wait for human approval of plans, architecture decisions, and material scope changes. A passing test suite does not replace code review.

Never commit or push without explicit human approval. Before a requested commit, verify the intended files, review the staged diff, and run `git diff --cached --check`. Report deviations, warnings, skipped validation, and environmental limitations plainly.
