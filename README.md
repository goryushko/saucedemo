# SauceDemo and Restful Booker Test Automation

## Project Overview

This repository contains a Playwright Test and TypeScript automation suite for the public SauceDemo web application and Restful Booker API. It provides independent UI and API scenarios, cross-browser UI coverage, and local/CI quality checks.

## Prerequisites and Installation

- Node.js 20 or newer is required by the installed Playwright packages. Node.js 24 is used in CI and is recommended.
- npm, included with Node.js.

From the repository root, install project dependencies and all configured Playwright browsers:

```bash
npm ci
npx playwright install
```

On Linux, install the browser system dependencies as well:

```bash
npx playwright install --with-deps
```

## Running Tests

Run commands from the repository root:

| Purpose                                   | Command                                                                     |
| ----------------------------------------- | --------------------------------------------------------------------------- |
| Full suite                                | `npm test`                                                                  |
| UI suite in Chromium, Firefox, and WebKit | `npx playwright test --project=chromium --project=firefox --project=webkit` |
| Chromium-only UI suite                    | `npm run test:chromium`                                                     |
| Restful Booker API suite                  | `npx playwright test --project=restful-booker`                              |
| Headed Chromium execution                 | `npm run test:headed`                                                       |
| Playwright UI mode                        | `npm run test:ui`                                                           |
| Open the generated HTML report            | `npm run test:report`                                                       |

Generate the HTML report by running the suite first. The report opens locally; the CI workflow separately uploads it as an artifact.

## Test Coverage

The suite contains 14 logical scenarios: 10 SauceDemo UI scenarios and 4 Restful Booker API scenarios. Playwright runs each UI scenario in Chromium, Firefox, and WebKit; API scenarios run once in the `restful-booker` project. This produces 34 test instances (30 UI and 4 API).

### SauceDemo UI — 10 scenarios

| ID   | Scenario                                            | Category                  |
| ---- | --------------------------------------------------- | ------------------------- |
| TC01 | Successful login                                    | Positive                  |
| TC02 | Product names, prices, and loaded images            | Positive                  |
| TC03 | Sort products by price ascending                    | Positive                  |
| TC04 | Add a product to the cart                           | Positive                  |
| TC05 | Remove a product from the cart                      | Positive                  |
| TC06 | Verify checkout order summary and totals            | Positive                  |
| TC07 | Complete purchase                                   | Positive                  |
| TC08 | Login with an invalid password                      | Negative                  |
| TC09 | Login with empty credentials                        | Boundary / negative input |
| TC10 | Continue checkout with missing customer information | Negative                  |

The seven positive and three negative/boundary scenarios execute in each of the three browser projects.

### Restful Booker API — 4 scenarios

| ID    | Scenario                                                               | Category |
| ----- | ---------------------------------------------------------------------- | -------- |
| API01 | Authenticate, create, retrieve, update, and delete an owned booking    | Positive |
| API02 | Reject invalid authentication credentials without issuing a token      | Negative |
| API03 | Reject booking update without authorization and preserve the booking   | Negative |
| API04 | Reject booking deletion without authorization and preserve the booking | Negative |

The API tests use JSON and token-cookie authorization for authorized mutations. Booking records created by tests are owned and cleaned up by those tests.

## Out of Scope

This suite covers the scenarios listed above; it is not exhaustive application or API validation.

- SauceDemo scenarios use the `standard_user` account and cover the specified login, catalog, ascending-price sort, cart, and checkout flows. Other account types, other sorting options, additional catalog/cart/checkout conditions, and unrelated application features are not covered by these tests.
- Restful Booker tests cover only the four API scenarios and JSON interactions described above. XML and URL-encoded representations, Basic authentication, omitted or malformed payload fields, and other endpoints or behaviors are not covered.
- The project does not include dedicated accessibility, visual-regression, performance/load, security, or mobile-device test suites.
- Live tests depend on the availability and current behavior of the public SauceDemo and Restful Booker environments. Their state or behavior may change independently of this repository.

## Project Structure

```text
.
├── .github/
│   ├── agents/                 # Specialized Playwright agent definitions
│   ├── workflows/              # GitHub Actions workflows
│   └── copilot-instructions.md # Project-specific Copilot guidance
├── api/                        # Restful Booker API clients and types
├── components/                 # Reusable UI components
├── fixtures/                   # Shared Playwright fixtures
├── pages/                      # UI Page Objects
├── specs/                      # Reviewed UI and API test plans
├── test-data/                  # UI and API test data
├── tests/
│   ├── api/                    # API scenarios and API test helpers
│   └── ui/                     # SauceDemo UI scenarios
├── utils/                      # Shared utilities
├── playwright.config.ts
├── package.json
└── tsconfig.json
```

The Playwright configuration maps the UI specs to Chromium, Firefox, and WebKit and maps API specs to the Restful Booker project. `tests/seed.spec.ts` is excluded from normal test discovery.

## Code Quality

Run the repository's existing checks:

```bash
npm run lint
npm run typecheck
npm run format:check
```

Use `npm run format` to format project files with the configured Prettier rules.

## Continuous Integration

The `Playwright Tests` workflow runs on pushes to any branch and on pull requests targeting `main` or `master`. On Ubuntu with Node.js 24, it installs dependencies with `npm ci`, runs Oxlint, TypeScript typechecking, and the Prettier check, installs Playwright browsers and system dependencies, and executes the full test suite. The workflow uploads the HTML report as the `playwright-report` artifact with a 14-day retention period when available, including after test failures. This describes the workflow configuration; it does not claim that a remote GitHub Actions run has succeeded.

## AI-Assisted Development

See the [AI worklog](AI_WORKLOG.md) for the documented development history and evidence, and [Copilot instructions](.github/copilot-instructions.md) for current project-specific agent guidance.

## Known Limitations and Bug Reports

The test plans record point-in-time observations against public environments. Restful Booker is a shared service that can reset data or change behavior; the tests use dynamic booking IDs and restrict cleanup to records they create. These environmental limitations are not classified as application defects.

No verified application defect report was recoverable from the repository documentation and available development history reviewed for this phase. See [BUG_REPORTS.md](BUG_REPORTS.md) for the evidence limitation and the information needed to document any previously reported defect. Observed API responses and AI implementation review findings are not presented as application bugs.
