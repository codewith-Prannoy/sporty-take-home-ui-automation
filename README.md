# WebdriverIO Twitch Mobile Automation Framework

## Tech Stack

- WebdriverIO v9
- Mocha
- JavaScript
- Chrome
- Chrome mobile emulation using iPhone X
- Page Object Model
- WDIO spec reporter
- WDIO JSON reporter

## Architecture

Architecture diagram: `artifacts/architecture-diagram.svg`

```text
src/
  config/
    app.config.js
  pages/
    base.page.js
    home.page.js
    search.page.js
    streamer.page.js
  utils/
    assertion.util.js
    logger.util.js
    popup.handler.js
    report-context.util.js
    screenshot.util.js
test/
  playback/
    twitch.assignment.test.js
  search/
    twitch.search.test.js
  smoke/
    twitch.smoke.test.js
  browser/
    mobile.check.test.js
screenshots/
reports/
  custom-results/
  json-results/
  test-report.html
scripts/
  generate-html-report.js
wdio.conf.js
```

- `BasePage` contains reusable browser and element actions.
- `src/` contains reusable framework code: config, page objects, and utilities.
- `test/` contains only executable test scenarios, grouped by functionality.
- Page objects keep selectors out of test scenarios.
- `app.config.js` acts as a centralized config adapter that converts raw `.env` string values into typed, defaulted framework settings used consistently across tests, pages, and utilities.
- `PopupHandler` handles optional Twitch modals without failing when absent.
- `ScreenshotUtil` creates timestamped screenshots and ensures the folder exists.
- `AssertionUtil` centralizes assertions and logs assertion checkpoints.
- `report-context.util.js` records assertion and screenshot metadata for the static HTML report.
- `LoggerUtil` centralizes log formatting and log-level filtering.
- `wdio.conf.js` owns browser capabilities, mobile emulation, suites, and failure screenshots.
- `scripts/generate-html-report.js` creates a static single-file HTML report from WDIO JSON results and custom assertion/screenshot metadata.

## How To Run Tests

### Prerequisites

- Node.js 18 or newer
- npm
- Google Chrome

### macOS

```bash
npm install
cp .env.example .env
npm test
```

### Windows PowerShell

```powershell
npm install
Copy-Item .env.example .env
npm test
```

### Windows Command Prompt

```bat
npm install
copy .env.example .env
npm test
```

Environment values are loaded from `.env`. The committed `.env.example` is provided as a template:

```text
BASE_URL=https://www.twitch.tv
GOOGLE_URL=https://www.google.com
SEARCH_TERM=StarCraft II
DEFAULT_TIMEOUT=15000
SCREENSHOT_DIR=screenshots
REPORTS_DIR=reports/wdio-logs

BROWSER_NAME=chrome
HEADLESS=true
MOBILE_EMULATION=false
MOBILE_DEVICE_NAME=iPhone X
DESKTOP_WINDOW_SIZE=1440,1000
MOBILE_WINDOW_SIZE=375,812
MOBILE_MIN_WINDOW_WIDTH=300
MOBILE_MAX_WINDOW_WIDTH=650
MOBILE_MIN_VIEWPORT_WIDTH=300
MOBILE_MAX_VIEWPORT_WIDTH=430
MOBILE_MIN_VIEWPORT_HEIGHT=500

LOG_LEVEL=info
CONNECTION_RETRY_TIMEOUT=120000
CONNECTION_RETRY_COUNT=2
MOCHA_TIMEOUT=60000
WAIT_INTERVAL=250
STREAMER_URL_WAIT_INTERVAL=500
POPUP_TIMEOUT=3000
POPUP_CLICK_TIMEOUT=2000
DEBUG_PAUSE_MS=5000

SEARCH_SCROLL_TIMES=2
SEARCH_SCROLL_PIXELS=700
UI_RETRIES=1
```

All framework and test data values are read through `app.config.js`, which is backed by `.env`. Set `HEADLESS=false` to see Chrome, or `HEADLESS=true` to run headless. Mobile-focused scripts intentionally override only `MOBILE_EMULATION=true` through `cross-env`, so the same npm commands work on macOS, Windows PowerShell, and Windows Command Prompt.

If you already have a `.env` file, keep it and update only the values you need instead of replacing it.

Run all UI tests with Chrome mobile emulation:

```bash
npm test
```

Run the full assignment UI flow with iPhone X mobile emulation:

```bash
npm run test:ui
```

Run the mobile-emulation verification:

```bash
npm run test:mobile-check
```

Run Twitch smoke:

```bash
npm run test:twitch-smoke
```

Run Twitch search:

```bash
npm run test:twitch-search
```

After every WDIO test run, a static HTML report is generated automatically:

```text
reports/test-report.html
```

You can open this file directly in a browser without starting a report server. No need to generate it explicitly.

The static report is generated after any WDIO test command, including:

```bash
npm test
npm run test:ui
```

Regenerate the static HTML report from the latest WDIO JSON results and custom report metadata:

```bash
npm run report:html
```

## Submission Artifacts

- Static HTML report: `artifacts/test-report.html`
- Architecture diagram: `artifacts/architecture-diagram.svg`
- Demo GIF: `artifacts/demo.gif`

`reports/`, `screenshots/`, and other generated runtime artifacts are ignored by Git and are recreated during test execution.

## Reporting

- Console output uses the WDIO spec reporter for quick local feedback.
- WDIO JSON results are generated during every run and used to build `reports/test-report.html`.
- Custom result metadata is generated during every run and used to show assertion checkpoints and screenshots in `reports/test-report.html`.
- The custom HTML report is generated automatically after each WDIO run and can be opened directly as a file.
- Screenshots saved by the framework are written to `screenshots/` and embedded in the static report when captured.
- The static report includes execution summary, test metadata, assertion checkpoints, screenshots, and failure details.

## Logging

Framework logs go through `src/utils/logger.util.js` instead of direct `console` calls. The logger adds timestamps and log levels to messages, and `LOG_LEVEL` controls verbosity.

Supported levels:

```text
error
warn
info
debug
```

Example:

```text
LOG_LEVEL=debug
```

## Assertions

Test scenarios use explicit assertions after critical actions. Browser and element state checks use WDIO `expect`, while plain value checks use Node.js `assert/strict`. Assertion helpers in `src/utils/assertion.util.js` centralize assertion logging, failure messages, and static report checkpoints.

## Stability Strategy

- Uses explicit waits for app behavior; the mobile-check test has a configurable `DEBUG_PAUSE_MS` for local debugging.
- Uses explicit assertions after critical assignment actions to verify page state, visible elements, URL transitions, scroll behavior, and screenshot creation.
- Uses page objects so selectors are isolated and easier to maintain.
- Prefers aria labels, visible text, and stable attributes over absolute XPath.
- Uses mobile emulation consistently for Twitch mobile flows.
- Handles optional popups defensively.
- Captures screenshots on failure from the WDIO `afterTest` hook.
- Adds one Mocha retry only to the assignment UI flow, where live-site instability is most likely.
- Logs major test steps through the shared logger for easier reviewer/debug visibility.

## Known Limitations

- Twitch is a live third-party site, so markup, content ordering, modals, and search results can change.
- The selected streamer/channel is the first available result matching current selectors, not a fixed channel.
- Network speed, geolocation, consent behavior, and experiments can affect load times.
- This framework intentionally avoids external report servers and visual validation to keep the assignment focused.

## Assignment Flow Covered

1. Open `https://www.twitch.tv` in mobile emulation.
2. Open the mobile search entry point.
3. Search for `StarCraft II`.
4. Wait for search results.
5. Scroll down twice.
6. Select one streamer/channel result.
7. Handle modal or popup if present.
8. Wait for the streamer/channel page and player area.
9. Capture screenshots.

## Additional Test Flows Covered

### Mobile Emulation Check

1. Open the configured Google URL in Chrome mobile emulation.
2. Capture browser window size, viewport size, and user agent.
3. Validate the browser window width is within the configured mobile range.
4. Validate the viewport width and height are within the configured mobile boundaries.
5. Validate the user agent identifies a mobile browser.

### Twitch Smoke Flow

1. Open `https://www.twitch.tv` in mobile emulation.
2. Validate the current URL contains `twitch.tv`.
3. Validate the browser title contains `Twitch`.
4. Validate the Twitch page body is displayed.

### Twitch Search Flow

1. Open `https://www.twitch.tv` in mobile emulation.
2. Open the mobile search entry point.
3. Search for the configured search term, defaulting to `StarCraft II`.
4. Wait for search results to be displayed.
5. Scroll through the search results using the configured scroll count.
6. Validate the page scroll position increased.
7. Validate a search result remains visible after scrolling.
