# Sauce Demo Playwright Automation Framework

A scalable test automation framework built with [Playwright](https://playwright.dev/) and TypeScript. It automates the [Sauce Demo (Swag Labs)](https://www.saucedemo.com/) web application and demonstrates end-to-end UI, REST API, network interception/mocking, native browser controls, and multi-browser testing.

This repository contains a 144-execution Playwright suite spanning four UI projects, a standalone API project, and a separate public browser-controls project. Authenticated SauceDemo tests require the demo password to be supplied locally or through CI secrets; API and public-demo projects run without it.

## Contents

- [Capabilities](#framework-architecture-highlights)
- [Getting Started](#getting-started)
- [Test Execution](#test-execution)
- [Configuration and Secrets](#configuration-and-secrets)
- [Reports and Diagnostics](#reports-and-diagnostics)
- [Continuous Integration](#continuous-integration)
- [Troubleshooting](#troubleshooting)
- [Framework Audit](#framework-audit)

---

## 🏛 Framework Architecture Highlights

- **Page Object Model (POM) + Component Object Model (COM):** Decoupled page elements and reusable components (`HeaderComponent`, `MenuComponent`).
- **Global Authentication Setup & Session Reuse (`storageState`):** Uses an isolated Playwright setup project (`tests/setup/auth.setup.ts`) to pre-authenticate user personas (`standard_user`, `problem_user`), persisting cookies and localStorage into `playwright/.auth/` for instant session reuse.
- **Dependency Injection via Custom Fixtures:** Built-in fixtures (`loginPage`, `inventoryPage`, `cartPage`, `checkoutStepOnePage`, `checkoutStepTwoPage`, `checkoutCompletePage`, `authenticatedPage`, `testLogger`, `dataFactory`) eliminate boilerplate `beforeEach` instantiations.
- **Resilient Web-First Locators:** Configured with `testIdAttribute: 'data-test'` to natively leverage SauceDemo's `data-test` attributes alongside accessible `getByRole()`, `getByPlaceholder()`, `getByText()`, and locator filters.
- **REST API Automation with `APIRequestContext`:** Complete CRUD REST API testing using Playwright's native API engine with query params, header verification, JSON schema assertions, and negative status codes.
- **Network Interception & Traffic Mocking (`page.route`):** Real-time asset blocking (images/fonts), API response modification, network failure simulation (`route.abort('connectionreset')`), and deterministic request/response waiting.
- **Advanced UI Controls Sandbox:** Deterministic, network-independent local testing sandbox (`tests/fixtures/advanced-controls.html`) for native alerts/confirm/prompt dialogs, iframes (`frameLocator`), checkboxes, radio buttons, file uploads (`setInputFiles`), file downloads (`waitForEvent('download')`), drag-and-drop (`dragTo`), hover, dynamic async elements, and multi-tab/popup handling.
- **Multi-Context Session Isolation:** Simultaneous independent browser contexts demonstrating zero cross-user state leakage.
- **Reliability Controls:** Avoids `waitForTimeout()`, uses auto-waiting and retrying assertions, and fails CI when a test only passes on retry. These controls reduce flakiness but cannot guarantee zero flaky tests.
- **CI/CD Ready:** Production GitHub Actions matrix pipeline with browser caching, sharding (`--shard=1/2`), strict TypeScript validation (`tsc --noEmit`), and failure artifact uploads.

---

## 📁 Project Directory Structure

```
saucedemo-playwright-framework/
├── .github/
│   └── workflows/
│       └── playwright.yml            # Lint/typecheck, cross-browser shards, public demo, artifacts
├── docs/
│   └── framework-audit.md            # Evidence-based A-H capability audit and maturity summary
├── playwright/
│   └── .auth/                        # Persisted authentication storageState files (git-ignored)
│       ├── standard-user.json
│       └── problem-user.json
├── src/
│   ├── config/
│   │   └── environment.ts            # Typed environment loader (.env)
│   ├── constants/
│   │   ├── app-routes.ts             # Centralized application routes
│   │   ├── error-messages.ts         # Validation error message constants
│   │   └── test-tags.ts              # Taxonomy of test tags (@smoke, @regression, @api, etc.)
│   ├── data/
│   │   ├── api-test-data.json        # JSONPlaceholder request/response data
│   │   ├── products-data.json        # SauceDemo product and sorting data
│   │   ├── test-users.json           # User personas (standard, lockedOut, problem, etc.)
│   │   └── checkout-data.json        # Customer checkout payloads
│   ├── fixtures/
│   │   └── test-fixtures.ts          # Custom Playwright fixtures (DI, logger, factory, auth)
│   ├── pages/
│   │   ├── base.page.ts              # Abstract base page
│   │   ├── login.page.ts             # Login page object
│   │   ├── inventory.page.ts         # Products catalog & sorting
│   │   ├── cart.page.ts              # Shopping Cart view
│   │   ├── checkout-step-one.page.ts # Customer shipping info
│   │   ├── checkout-step-two.page.ts # Order overview & price calculation
│   │   ├── checkout-complete.page.ts # Order confirmation page object
│   │   └── components/
│   │       ├── header.component.ts   # Navigation bar & badge counter
│   │       └── menu.component.ts     # Burger menu & session teardown
│   ├── types/
│   │   ├── user.types.ts             # User and Customer types
│   │   └── product.types.ts          # Product and sorting types
│   └── utils/
│       ├── currency-formatter.ts     # Financial calculation helpers
│       ├── logger.ts                 # Leveled console/test execution logger
│       └── test-data-factory.ts      # Dynamic test data generator
├── tests/
│   ├── advanced-ui/
│   │   ├── browser-interactions.spec.ts  # Popups, keyboard, locators, multi-context
│   │   └── dialogs-frames-files.spec.ts  # Dialogs, frames, file upload/download, mouse
│   ├── api/
│   │   └── api-testing.spec.ts       # REST API CRUD testing via APIRequestContext
│   ├── e2e/
│   │   └── checkout-flow.spec.ts     # End-to-end checkout journey
│   ├── fixtures/
│   │   └── advanced-controls.html    # Local UI sandbox for dialogs, frames, and file controls
│   ├── functional/
│   │   ├── auth.spec.ts              # Authentication scenarios
│   │   ├── auth-storage-state.spec.ts# Session reuse via storageState
│   │   ├── inventory.spec.ts         # Product sorting & details
│   │   ├── cart.spec.ts              # Cart operations
│   │   └── logout.spec.ts            # Logout functionality
│   ├── network/
│   │   └── network-mocking.spec.ts   # Asset blocking, route fulfillment, network aborts
│   ├── public-demo/
│   │   └── browser-controls.spec.ts  # Separate DemoQA dialogs, frames, files, and popups
│   └── setup/
│       ├── auth.setup.ts             # Pre-test authentication session generator
│       └── global-setup.ts           # Clears stale Allure results before a run
├── eslint.config.mjs                 # Flat ESLint config for TypeScript
├── .env.example                      # Environment variable template
├── .gitignore                        # Git ignore file (includes playwright/.auth/)
├── package.json                      # Dependencies, scripts, and runner targets
├── playwright.config.ts              # Playwright test runner configuration
├── package-lock.json                  # Locked dependency versions
└── tsconfig.json                     # Strict TypeScript compiler configuration
```

---

## 🚀 Quickstart & Execution Commands

### 1. Requirements and Installation

- Node.js 24.x, matching `.nvmrc`, `package.json`, and CI
- npm, included with Node.js
- SauceDemo demo-account password for authenticated UI tests

```powershell
# Navigate into the project folder
cd "C:\Users\hussa\.gemini\antigravity\scratch\saucedemo-playwright-framework"

# Select Node.js 24 LTS

# Install locked Node dependencies
npm ci

Copy-Item .env.example .env
# Edit .env and set SAUCE_PASSWORD for SauceDemo UI tests

# Install Playwright browser binaries (Chromium, Firefox, WebKit)
npx playwright install
```

### 2. Test Execution

| Command | Description |
| :--- | :--- |
| `npm test` | Run all configured projects; local worker count is 4 |
| `npm run test:chromium` | Run all tests on Chromium desktop |
| `npm run test:firefox` | Run all tests on Firefox desktop |
| `npm run test:webkit` | Run all tests on WebKit (Safari desktop) |
| `npm run test:mobile` | Run tests on Mobile Chrome (Pixel 5 emulation) |
| `npm run test:headed` | Run tests in headed mode (visible browser window) |
| `npm run test:smoke` | Run only `@smoke` test cases |
| `npm run test:regression` | Run all `@regression` test cases |
| `npm run test:e2e` | Run End-to-End checkout purchase journey |
| `npm run test:api` | Run REST API tests in the isolated `api` project without auth setup |
| `npm run test:network` | Run network mocking and traffic manipulation tests |
| `npm run test:advanced-ui` | Run advanced UI controls (dialogs, frames, file I/O, popups) |
| `npm run test:dialogs` | Run only native dialog scenarios (alert, confirm, prompt) |
| `npm run test:public-demo` | Run public-site alert, frame, file-transfer, and popup tests in isolated Chromium project |
| `npm run test:setup` | Run only the authentication setup project |
| `npm run test:shard1` | Run shard 1 of 2 (`--shard=1/2`) |
| `npm run test:shard2` | Run shard 2 of 2 (`--shard=2/2`) |
| `npm run test:workers` | Run with 4 dedicated parallel worker processes |
| `npm run test:sequential` | Run with a single worker |
| `npm run test:retry` | Run with two retries |
| `npm run test:debug` | Launch the Playwright Inspector in step-through debug mode |
| `npm run report` | Open the interactive HTML Test Report |
| `npm run typecheck` | Run strict TypeScript compiler verification (`tsc --noEmit`) |
| `npm run lint` | Run ESLint over the TypeScript framework and tests |
| `npm run allure:generate` | Generate an Allure 3 report from `allure-results/` |
| `npm run allure:open` | Open the generated Allure report |

Additional supported commands:

```powershell
npx playwright test --workers=3
npx playwright test --shard=1/4
npx playwright test --project=chromium --headed
npx playwright test tests/functional/auth.spec.ts --project=chromium --debug
npx playwright test --grep "@api"
npx playwright test --project=api
npx playwright test tests/functional/cart.spec.ts --project=chromium --grep "TC-CART-01"
npx playwright show-trace test-results/path-to-trace.zip
```

Set `SAUCE_PASSWORD` in `.env` locally and as a GitHub Actions repository secret in CI. `.env` and other local `.env.*` files are ignored; `.env.example` remains tracked. On Windows, create `.env` from the template and set the value locally; auth setup fails with a clear message when absent. `BASE_URL` selects the target URL; `TEST_ENV` currently labels the Allure report and does not select a URL profile. Do not point test runs at production without an explicit safety review.

API tests run separately through the `api` project and do not depend on SauceDemo auth setup. Allure results are written to `allure-results/` alongside HTML and JUnit reports; each invocation clears stale results first. Test-scoped logger output is attached to reports, and Playwright traces/screenshots/videos remain available as failure diagnostics. Use `testInfo.attach` for additional sanitized context; never attach secrets or personal data. CI uploads per-job results but does not yet merge shards into one Allure report.

## Test Projects

| Project | Scope | Authentication |
| :--- | :--- | :--- |
| `chromium`, `firefox`, `webkit` | SauceDemo functional, E2E, network, and local controls | Setup project generates auth state |
| `mobile-chrome` | SauceDemo flows with Pixel 5 emulation | Setup project generates auth state |
| `api` | JSONPlaceholder API scenarios | None |
| `public-demo` | DemoQA alerts, frames, file transfer, and popup scenarios | None |
| `setup` | Standard and problem-user storage-state generation | Requires `SAUCE_PASSWORD` |

The full config currently discovers 144 executions. Local runs use four workers; pass `--workers=1` to diagnose load-sensitive behavior. CI uses four workers, retries twice, and fails when a test passes only after retry. Public demo sites may throttle or stall under parallel load, so use traces and serial reruns to separate availability issues from assertion failures.

## Configuration and Secrets

`src/config/environment.ts` loads the root `.env` and provides `BASE_URL`, `SAUCE_PASSWORD`, headless mode, viewport dimensions, and action/navigation/test/assertion timeouts. Shell and CI variables take precedence over `.env`. `TEST_ENV` currently labels Allure output; it does not select a named QA or staging profile.

Demo usernames and negative test values are stored in `src/data/test-users.json`; the shared password is not. Authentication setup writes standard-user and problem-user `storageState` under `playwright/.auth/`. These files contain session credentials and are ignored by Git. Do not commit or upload them, and keep secrets out of test logs and report attachments. CI requires `SAUCE_PASSWORD` in GitHub repository secrets for SauceDemo browser tests.

## Reports and Diagnostics

The Playwright HTML report is useful for quick local filtering and trace inspection. JUnit and JSON output are written under `test-results/`. Allure adds test labels, environment details, logger attachments, and a navigable report:

```powershell
npm test
npm run allure:generate
npm run allure:open
```

Failure screenshots, videos, and traces use Playwright's `only-on-failure` / `retain-on-failure` policies. Open a trace with `npx playwright show-trace <trace.zip>`. CI uploads diagnostics per job; browser shard results are not yet merged into one Allure report.

## Continuous Integration

`.github/workflows/playwright.yml` runs on pull requests, pushes to `main`/`master`, weekdays on a schedule, and manual dispatch. It checks TypeScript, ESLint, and dependency advisories, then runs a Chromium/Firefox/WebKit shard matrix plus separate API and DemoQA jobs. CI requires `SAUCE_PASSWORD` for SauceDemo browser tests and uploads reports/diagnostics even on failure.

### Harness CI

An opt-in Harness CI pipeline is provided at `.harness/pipelines/playwright-ci.yaml`. It runs the Chromium project on Harness Cloud, performs type checking and linting, and publishes the existing JUnit report to the Harness Tests view. It is not automatically triggered.

Before importing or running it:

1. Replace `REPLACE_WITH_HARNESS_PROJECT_ID` with your Harness project identifier.
2. Configure a GitHub codebase connector and a container registry connector, then provide their identifiers when prompted by the pipeline inputs.
3. Add a Harness secret named `SAUCE_PASSWORD` containing the SauceDemo demo-account password.
4. Ensure Harness Cloud is enabled for your account. Update the stage infrastructure if your account uses a self-managed runner instead.

The pipeline currently reports results to Harness only. Octane/OCP publishing is not configured because the Octane deployment, version, and supported result-import method have not been provided. The pipeline emits JUnit at `test-results/junit.xml`, which can be used once that Octane connection is identified. Do not put Octane credentials in this repository.

## Troubleshooting

- **Auth setup reports missing `SAUCE_PASSWORD`:** set it in the ignored `.env` file locally or as a GitHub Actions secret.
- **Node engine warning:** use Node.js 24.x, matching `.nvmrc`, `package.json`, and CI.
- **Browser executable missing:** run `npx playwright install` after `npm ci`.
- **Firefox navigation timeout under parallel load:** rerun the affected case with `--project=firefox --workers=1` to help identify site or worker pressure.
- **Inspect a failure:** review `playwright-report/`, the trace/screenshot/video, or run `npx playwright show-trace <trace.zip>`.
- **Allure report has no results:** run a project first; global setup clears stale Allure results at the start of each invocation.

## Framework Audit

The evidence-based capability matrix, including partial and not-applicable items, is maintained in [docs/framework-audit.md](docs/framework-audit.md). The main caveats are that deterministic local controls remain as the baseline alongside the separate DemoQA public-site suite, JSONPlaceholder does not support durable API test-data cleanup, and visual regression is not configured because the repository has no visual baselines.

---

## 🏷️ Test Taxonomy & Tagging Strategy

Tests are tagged with metadata tags for granular test suite filtering:
- `@smoke`: Critical sanity paths (valid login, catalog display, 1-item purchase, API sanity, popup handling).
- `@regression`: Exhaustive functional validations (sorting, negative login, calculations, error banners).
- `@auth`: Scenarios testing authentication, logout, and session state.
- `@cart`: Cart addition, removal, badge counter verification.
- `@checkout`: Checkout customer details and financial arithmetic checks.
- `@e2e`: Complete multi-step user transactions from login to order confirmation.
- `@api`: Direct REST API tests using `APIRequestContext`.
- `@network`: Request blocking, response modification, and network failure tests.
- `@advanced-ui`: Dialogs, frames, file upload/download, popups, and mouse actions.
- `@dialogs`: Native JavaScript alerts, confirms, and prompts.
- `@frames`: Frame locator assertions.
- `@files`: File upload and download assertions.

---

## 🛡️ Reliability & Flakiness Mitigation

1. **Auto-Waiting Over Hard-Coded Sleeps:**
   - Strict ban on `page.waitForTimeout()`.
   - Playwright automatically waits for elements to be attached, visible, stable, enabled, and editable.
2. **Dynamic UI Assertions:**
   - Web-first locator assertions retry until the target state is reached or the configured expect timeout expires.
   - The advanced controls suite verifies asynchronous element loading without fixed sleeps.
3. **Multi-Context Session Isolation:**
   - Each test worker executes within a pristine `BrowserContext`, preventing cookie or cache leakage between tests.
4. **Failure Diagnostics:**
   - Screenshots: `only-on-failure`.
   - Videos: `retain-on-failure`.
   - Traces: `retain-on-failure` (viewable via `npx playwright show-trace <trace.zip>`).
