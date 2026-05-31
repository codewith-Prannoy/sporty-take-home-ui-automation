const fs = require('node:fs');
const path = require('node:path');
const appConfig = require('./src/config/app.config');
const { takeScreenshot } = require('./src/utils/screenshot.util');
const logger = require('./src/utils/logger.util');
const { generateHtmlReport } = require('./scripts/generate-html-report');

const allureResultsDir = path.join(__dirname, 'reports/allure-results');
const jsonResultsDir = path.join(__dirname, 'reports/json-results');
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
    ['allure', {
      outputDir: 'reports/allure-results',
      disableWebdriverStepsReporting: true,
      disableWebdriverScreenshotsReporting: true
    }],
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
    fs.rmSync(allureResultsDir, { recursive: true, force: true });
    fs.mkdirSync(allureResultsDir, { recursive: true });
    fs.rmSync(jsonResultsDir, { recursive: true, force: true });
    fs.mkdirSync(jsonResultsDir, { recursive: true });
    fs.rmSync(htmlReportFile, { force: true });
  },

  beforeSession() {
    logger.info(`[WDIO Config] HEADLESS=${appConfig.headless}`);
    logger.info(`[WDIO Config] MOBILE_EMULATION=${appConfig.mobileEmulation}`);
    logger.info(`[WDIO Config] BROWSER_NAME=${appConfig.browserName}`);
    logger.info(`[WDIO Config] BASE_URL=${appConfig.baseUrl}`);
  },

  async afterTest(test, context, { error }) {
    if (!error) {
      return;
    }

    logger.info(`[WDIO] Test failed. Capturing screenshot for: ${test.title}`);
    await takeScreenshot(test.title);
  },

  onComplete() {
    const reportPath = generateHtmlReport({
      jsonResultsDir,
      allureResultsDir,
      outputFile: htmlReportFile
    });

    logger.info(`[WDIO] HTML report generated: ${reportPath}`);
  }
};
