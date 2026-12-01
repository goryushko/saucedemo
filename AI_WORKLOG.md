# AI Worklog

**Scope and evidence.** This worklog records the AI-assisted Playwright/TypeScript project using repository history, test plans, source code, saved local conversation records, and the validation reports available for review. It separates documented facts from missing historical detail. The central instructions in [.github/copilot-instructions.md](.github/copilot-instructions.md) were created during Phase 3; they are current guidance, not instructions that were available during earlier implementation.

## 1. AI-assisted development approach

The project involved three participants:

- **Human QA Automation Engineer:** Owned the project and scope, made technical decisions, reviewed recommendations, approved changes, and controlled delivery. The human engineer retained final decision-making authority.
- **ChatGPT:** Prepared prompts, analyzed architecture, reviewed test plans, provided independent AI-assisted code review, and recommended validation strategies. Some API findings below originated in ChatGPT-assisted review and were subsequently reviewed and approved by the human engineer; they should not be attributed to independent human discovery.
- **GitHub Copilot Agent in VS Code:** Researched the repository, implemented approved work, ran commands, applied review-driven corrections, and reported validation results.

Playwright browser tooling had two distinct tracks. An external Playwright MCP server was configured and experimented with, and its server was successfully verified using MCP Inspector. However, the external MCP tools were not successfully invoked within the Copilot Agent workflow. Actual SauceDemo exploration used VS Code's built-in browser tools. The planner, generator, and healer definitions in [.github/agents/](.github/agents/) describe specialized roles and available tools; their presence does not prove that those agents or their configured external tools were executed. API research used direct HTTP/API requests rather than browser automation. Playwright's test runner was used for local validation.

AI-generated changes were checked against approved test plans, reviewed by ChatGPT and the human engineer, and validated with TypeScript, Playwright, lint, formatting, and diff checks as appropriate. The API review findings below were risks or maintainability issues identified from code; they were not reported as observed production or test-run failures.

## 2. Development workflow

### UI research and test planning

- **Objective:** Define ten independent SauceDemo scenarios spanning login, catalog, cart, checkout, and negative validation.
- **AI contribution:** ChatGPT assisted with test-plan review, and VS Code's built-in browser tools were used for actual live SauceDemo exploration. The external Playwright MCP server was separately configured and verified through MCP Inspector, but its tools were not successfully invoked in the Copilot Agent workflow. The resulting [SauceDemo plan](specs/saucedemo.md) records ten scenarios and says each was exercised against the live application.
- **Human involvement:** The implementation request states that the plan and architecture had already received human review and approval.
- **Outcome:** The plan was committed as `aa45832` before the UI implementation commit.

### UI implementation and review

- **Objective:** Implement the ten approved scenarios with Playwright Test and TypeScript.
- **AI contribution:** The GitHub Copilot Agent in VS Code researched the repository and added Page Objects, composed UI components, fixtures, test data, utilities, and UI specs. Later review-driven iterations moved authentication verification into the lazy fixture, improved Page Object encapsulation, and strengthened sorting and negative-case assertions.
- **Human involvement:** The human reviewer prescribed targeted changes and prohibited redesigning the approved architecture or expanding scope.
- **Outcome:** The UI suite was committed as `c186bdd`. The available reports show typechecking and 10/10 Chromium tests passing after review changes.

### API research and test planning

- **Objective:** Verify Restful Booker behavior before implementing clients or tests, then specify exactly four API scenarios.
- **AI contribution:** Direct requests were used to record observed status codes, media types, request/response shapes, persistence, authentication, and deletion behavior. Results are documented in the [Restful Booker plan](specs/restful-booker.md).
- **Human involvement:** The research prompt explicitly prohibited implementation at that stage and treated unusual statuses as hypotheses until observed. The plan review then corrected request-context isolation wording, cleanup after attempted deletion, parallel-execution caveats, and fixed-date requirements.
- **Outcome:** The plan was committed as `59a7b93`; it documents observed behaviors including HTTP 200 for invalid credentials, HTTP 201 for successful deletion, and HTTP 403 for unauthorized mutations.

### API implementation and code review

- **Objective:** Implement API01–API04 with thin native Playwright clients, typed payloads, unique booking data, isolated unauthorized requests, and safe cleanup.
- **AI contribution:** Implemented the API clients, tests, assertions, and cleanup handling under explicit constraints against generic clients, unnecessary inheritance, and added dependencies.
- **Human involvement:** ChatGPT-assisted code review surfaced corrections for duplicate runtime checks, cleanup after confirmed deletion, primary-failure preservation, missing-ID diagnostics, and type readability. The human engineer reviewed and approved the targeted corrections, preserving the four approved scenarios.
- **Outcome:** The reviewed implementation was committed as `2c43b6a`. The evidence-supported review cases are detailed in Section 4.

### Stability validation

- **Objective:** Check API behavior sequentially, concurrently, repeatedly, and as part of the full suite, without retries.
- **AI contribution:** Executed the requested Playwright stages separately and reported per-stage counts and results.
- **Human involvement:** The human specified the execution order, disabled retries, required stopping on failure, and reviewed the resulting report.
- **Outcome:** The saved validation report records 4/4 sequential API tests, 4/4 parallel API tests, 40/40 repeated API executions, 10/10 Chromium UI tests, and 34/34 full-suite instances: **92/92 executions**, zero failures and zero retries. No instability, cleanup failures, or request-context disposal failures were observed. Zero reported flaky tests with retries disabled was not treated as proof of stability.

### Code quality tooling

- **Objective:** Add Oxlint and Prettier, format the project, and clean obsolete Playwright template configuration without changing test behavior.
- **AI contribution:** Added the tools and configurations, formatted project files, and removed the unused Playwright template comments and obsolete example exclusion.
- **Human involvement:** The Phase 1 request explicitly froze test logic, assertions, architecture, and behavior; the human reviewed and approved the result before the next phase.
- **Outcome:** Committed as `33f2056`. Static checks passed and discovery remained at 34 instances. Oxlint reported three non-blocking `unicorn(no-array-sort)` warnings in `tests/ui/catalog.spec.ts`; they were left unchanged rather than altering frozen test source.

### GitHub Actions CI

- **Objective:** Run quality checks and the full suite on pushes and retain the Playwright HTML report as an artifact.
- **AI contribution:** Updated the existing workflow with the requested static-check order, test execution, and report artifact settings.
- **Human involvement:** The human approved the workflow, verified the diff, and explicitly authorized its commit.
- **Outcome:** Committed as `313dd1c`. Local static validation and 34-test discovery passed. The available record does **not** show a GitHub Actions run; no remote CI success is claimed.

## 3. Key prompts

The excerpts below are from saved prompts where available. Ellipses indicate omitted text; these are excerpts, not complete transcripts.

- **UI implementation — verbatim excerpts:** “The test plan and framework architecture have already been reviewed and approved by a human QA Automation Engineer.” The prompt required exactly ten scenarios and said, “Do not introduce additional architectural layers without a demonstrated need.” It also said, “Use the specialized `playwright-test` MCP tools to interact with the application and verify locators and behavior during test generation. Do not use alternative browser tools as a fallback.” That external tool request was not successfully fulfilled in the Copilot Agent workflow; actual SauceDemo exploration used VS Code's built-in browser tools.
- **UI code review — verbatim excerpt:** “Move the successful authentication assertion into the `authenticatedPage` fixture” and “Remove duplicated authentication URL assertions from Catalog, Cart, and Checkout tests.” Later review prompts required retaining lazy fixture initialization and avoiding artificial assertions or disabled TypeScript checks.
- **API research — verbatim excerpt:** “This is a research and planning task only. Do not implement automated tests or API clients yet.” It also stated that unusual status codes were hypotheses until confirmed by live responses.
- **API implementation — verbatim excerpt:** “Do not repeat API research.” The prompt required native `APIRequestContext`, explicit token passing, unique local booking identifiers, and no generic HTTP client, inheritance hierarchy, or unnecessary wrappers.
- **API review — verbatim excerpts:** “Remove duplicated runtime checks where the same condition is evaluated by both a Playwright assertion and a subsequent conditional guard”; “Ensure that disposal or cleanup failures cannot replace an existing primary test failure”; and “If a create request has an uncertain outcome or returns no usable booking ID, explicitly report that a potentially created booking cannot be safely identified for cleanup.”
- **Stability validation — verbatim excerpt:** The human required sequential API execution, parallel API execution, `--repeat-each=10`, Chromium regression, and full-suite validation “in the following exact order,” with retries disabled and a stop on failure.
- **Finalization prompts — verbatim constraints:** Phase 1 said, “Do not change test logic, assertions, architecture, or behavior.” Phase 2 required static checks and test discovery and said, “Do not execute live tests during this phase.”

**Unavailable prompt:** The original standalone prompt that initiated SauceDemo research and test-plan creation was not present in the accessible saved conversation history. The plan and subsequent approved implementation/review prompts are available, but this worklog does not reconstruct the missing original prompt as verbatim.

## 4. AI mistakes and human corrections

The API review process combined ChatGPT-assisted analysis with human review. The saved correction prompts show the human engineer directing and approving the changes, but do not reliably attribute the initial observation of every individual finding. No independent human discovery is claimed. These findings describe risks or unnecessary complexity, **not observed runtime failures**.

### 1. Duplicate runtime response validation

- **Context:** The initial API test code validated booking IDs and booking response structure.
- **AI mistake:** The initial `booking.spec.ts` checked conditions with Playwright assertions and then repeated the same conditions in `if` guards that threw errors—for example, asserting that `bookingid` was numeric, then checking that it was numeric again.
- **Human-directed review:** The API review prompt identified conditions evaluated both by an assertion and a subsequent guard as duplicated; the human engineer directed the correction in REVIEW-01.
- **Correction:** Validation was consolidated into meaningful runtime narrowing in `extractBookingId()` and response equality assertions in the test helper.
- **Impact:** Removed repeated checks while retaining runtime safety and response verification.
- **Verification:** The review follow-up reports typechecking and API/UI discovery passing; later sequential, parallel, repeated, and full-suite validation also passed. No invalid-response injection was reported.

### 2. Cleanup after confirmed deletion

- **Context:** API01 deleted its booking, then verified that retrieval returned 404.
- **AI mistake:** The initial cleanup wrapper still considered that booking owned and opened a separate cleanup context, causing an unnecessary follow-up ownership GET after deletion had already been confirmed.
- **Human-directed review:** The API review prompt identified that API01 invoked cleanup after successful authorized deletion and successful 404 verification; the human engineer approved the targeted change in REVIEW-03.
- **Correction:** API01 now marks the owned booking deleted after the 404 assertion; the cleanup wrapper skips it.
- **Impact:** Avoids needless API/context work and prevents cleanup from acting on a booking already confirmed absent.
- **Verification:** The reviewed API01 lifecycle passed in sequential, parallel, repeated, and full-suite runs. No cleanup failure was observed.

### 3. Request-context disposal could replace a test failure

- **Context:** API03 and API04 created isolated unauthorized request contexts and disposed of them in `finally` blocks.
- **AI mistake:** If the scenario failed and `dispose()` also threw, the disposal exception could replace the primary assertion or request failure.
- **Human-directed review:** The API review prompt required preserving primary failures and separately reporting disposal/cleanup failures in REVIEW-04.
- **Correction:** Disposal was centralized in `withIsolatedApiRequestContext()`. It records the scenario error, reports a disposal error as a secondary annotation, and rethrows the original error; disposal still fails the test if it is the only failure.
- **Impact:** Keeps the diagnostic for the actual test failure while making resource-cleanup failures visible.
- **Verification:** The complete live validation reported no request-context disposal failures. The dual-failure path was corrected by review but was not reported as fault-injected.

### 4. Missing diagnostic when booking creation returns no usable ID

- **Context:** Cleanup can only safely delete a booking after its returned ID has been validated and registered.
- **AI mistake:** The initial flow could fail while parsing a create response before registering an ID, without clearly reporting that the request might have created an unidentifiable booking.
- **Human-directed review:** The API review prompt required an explicit diagnostic and prohibited searching for unrelated bookings or blindly retrying creation in REVIEW-06.
- **Correction:** The create helper now annotates and logs the uncertain outcome if registration did not occur, preserves the original error, and explicitly avoids a search or creation retry.
- **Impact:** Makes a possible orphan visible without risking deletion of another test’s booking.
- **Verification:** The normal API suite and 40 repeated API executions passed. The malformed/uncertain-create branch was not reported as fault-injected.

### 5. Unnecessarily complex response type expression

- **Context:** `expectBookingResponse()` needed the Playwright response type.
- **AI mistake:** The implementation used `Awaited<ReturnType<BookingApi['getBooking']>>`, an indirect type expression for a value already represented by Playwright's public `APIResponse` type.
- **Human-directed review:** A follow-up review prompt requested the native type for readability and consistency with API assertion helpers.
- **Correction:** Imported and used `APIResponse` directly.
- **Impact:** Makes the function signature easier to understand without changing runtime behavior.
- **Verification:** The requested typecheck and diff check passed, followed by the API live validation.

## 5. Human oversight and validation

Human oversight was explicit at each consequential boundary:

- Test plans and architecture were reviewed before implementation; implementation prompts treated the approved UI plan and API specification as sources of truth.
- Human review constrained changes to targeted corrections and prohibited unnecessary redesign, dependencies, or changes to frozen UI/API behavior.
- Review prompts identified the API issues documented above. No claim is made that these issues caused observed live failures.
- Human-specified validation orders used separate runs, disabled retries for stability checks, and required stopping on a failure.
- Phase 1 and Phase 2 changes were reviewed and approved before their respective commits. The CI workflow has only local validation evidence; no remote run is recorded.

**Recorded validation:** UI review reports show 10/10 Chromium tests passing. API stability records show 4/4 sequential, 4/4 parallel, and 40/40 repeated API executions; UI regression 10/10; and full-suite discovery/execution 34/34. Together these are 92 successful executions with zero failures and retries. The quality-tooling phase reports successful lint, typecheck, format check, 34-test discovery, and diff check, with three accepted Oxlint warnings. The CI phase reports successful local lint, typecheck, format check, test listing, and diff check; it did not run live tests locally.

## 6. Lessons learned

- In this project, review caught response checks that repeated the same condition, cleanup work after an already verified deletion, and a type signature that obscured a simple Playwright response. Passing tests alone would not have identified these maintainability issues.
- Explicit constraints—especially “research before implementation,” preserving approved scenarios, and not adding generic API layers—kept the implementation aligned with the assessment rather than expanding it.
- Research mattered because Restful Booker returned observed statuses that differed from common assumptions; those values were recorded before they became assertions.
- Isolation and ownership checks reduced the risk of cross-test interference against a shared public API, but the live service remained an environmental dependency.
- Repeated independent execution provided stronger stability evidence than a single passing run. It still did not prove that every error path or future service state would be reliable.
- Instructions created after implementation should not be retroactively presented as controls that governed earlier work.

**Evidence sources:** Git history (including `aa45832`, `c186bdd`, `59a7b93`, `2c43b6a`, `33f2056`, and `313dd1c`); [the UI test plan](specs/saucedemo.md); [the API test plan](specs/restful-booker.md); the existing [planner](.github/agents/playwright-test-planner.agent.md), [generator](.github/agents/playwright-test-generator.agent.md), and [healer](.github/agents/playwright-test-healer.agent.md) definitions; implementation and configuration files, including the external MCP configuration; saved local conversation prompts and review reports from 2026-11-30 through 2026-12-01; the MCP Inspector server-verification result; and the approved phase reports in this conversation.

**Evidence limitations:** The initial standalone UI research prompt was unavailable, so it is not reproduced. Although the saved UI implementation prompt requested the external Playwright MCP tools, those tools were not successfully invoked in the Copilot Agent workflow; the actual SauceDemo exploration used VS Code's built-in browser tools. The five review findings are documented as code-review corrections, not runtime incidents. No evidence of a remote GitHub Actions run was available.
