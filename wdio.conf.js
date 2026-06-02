const fs = require('node:fs');
const path = require('node:path');
const appConfig = require('./src/config/app.config');
const { takeScreenshot } = require('./src/utils/screenshot.util');
const logger = require('./src/utils/logger.util');
const reportContext = require('./src/utils/report-context.util');
const { generateHtmlReport } = require('./scripts/generate-html-report');

const jsonResultsDir = path.join(__dirname, 'reports/json-results');
const customResultsDir = path.join(__dirname, 'reports/custom-results');
const htmlReportFile = path.join(__dirname, 'reports/test-report.html');

const chromeArgs = [
  '--disable-gpu',
  '--disable-dev-shm-usage',
  '--no-sandbox'
];

if (appConfig.headless) {
  chromeArgs.push('--headless=new');
}

chromeArgs.push(
  `--window-size=${appConfig.mobileEmulation
    ? appConfig.mobileWindowSize
    : appConfig.desktopWindowSize}`
);

exports.config = {
  runner: 'local',

  specs: ['./test/**/*.test.js'],
  suites: {
    mobileCheck: ['./test/browser/mobile.check.test.js'],
    twitchAssignment: ['./test/playback/twitch.assignment.test.js'],
    twitchSmoke: ['./test/smoke/twitch.smoke.test.js'],
    twitchSearch: ['./test/search/twitch.search.test.js']
  },

  exclude: appConfig.mobileEmulation
    ? []
    : [
      './test/browser/mobile.check.test.js',
      './test/playback/twitch.assignment.test.js',
      './test/smoke/twitch.smoke.test.js',
      './test/search/twitch.search.test.js'
    ],
  maxInstances: 1,

  capabilities: [
    {
      browserName: appConfig.browserName,
      'goog:chromeOptions': {
        args: chromeArgs,
        ...(appConfig.mobileEmulation && {
          mobileEmulation: {
            deviceName: appConfig.mobileDeviceName
          }
        })
      }
    }
  ],

  logLevel: appConfig.logLevel,
  bail: 0,
  baseUrl: appConfig.baseUrl,
  waitforTimeout: appConfig.defaultTimeout,
  connectionRetryTimeout: appConfig.connectionRetryTimeout,
  connectionRetryCount: appConfig.connectionRetryCount,

  framework: 'mocha',
  reporters: [
    'spec',
    ['json', {
      outputDir: jsonResultsDir,
      outputFileFormat: ({ cid }) => `wdio-${cid}.json`
    }]
  ],

  mochaOpts: {
    ui: 'bdd',
    timeout: appConfig.mochaTimeout
  },

  outputDir: path.join(__dirname, appConfig.reportsDir),

  onPrepare() {
    fs.rmSync(jsonResultsDir, { recursive: true, force: true });
    fs.mkdirSync(jsonResultsDir, { recursive: true });
    fs.rmSync(customResultsDir, { recursive: true, force: true });
    fs.mkdirSync(customResultsDir, { recursive: true });
    fs.rmSync(htmlReportFile, { force: true });
  },

  beforeSession() {
    logger.info(`[WDIO Config] HEADLESS=${appConfig.headless}`);
    logger.info(`[WDIO Config] MOBILE_EMULATION=${appConfig.mobileEmulation}`);
    logger.info(`[WDIO Config] BROWSER_NAME=${appConfig.browserName}`);
    logger.info(`[WDIO Config] BASE_URL=${appConfig.baseUrl}`);
  },

  beforeTest(test) {
    reportContext.startTest(test);
  },

  async afterTest(test, context, { error }) {
    try {
      if (error) {
        logger.info(`[WDIO] Test failed. Capturing screenshot for: ${test.title}`);
        await takeScreenshot(test.title);
      }
    } catch (screenshotError) {
      logger.warn(`[WDIO] Failure screenshot skipped: ${screenshotError.message}`);
    } finally {
      reportContext.completeTest(test, error, customResultsDir);
    }
  },

  onComplete() {
    const reportPath = generateHtmlReport({
      jsonResultsDir,
      customResultsDir,
      outputFile: htmlReportFile
    });

    logger.info(`[WDIO] HTML report generated: ${reportPath}`);
  }
};
