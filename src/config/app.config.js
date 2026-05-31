const path = require('node:path');

require('dotenv').config({
  path: path.resolve(process.cwd(), '.env'),
  quiet: true
});

function toBoolean(value, fallback) {
  if (value === undefined) {
    return fallback;
  }

  return ['true', '1', 'yes', 'y'].includes(String(value).trim().toLowerCase());
}

function toNumber(value, fallback) {
  const parsedValue = Number(String(value).trim());
  return Number.isFinite(parsedValue) ? parsedValue : fallback;
}

module.exports = {
  baseUrl: process.env.BASE_URL || 'https://www.twitch.tv',
  googleUrl: process.env.GOOGLE_URL || 'https://www.google.com',
  searchTerm: process.env.SEARCH_TERM || 'StarCraft II',
  defaultTimeout: toNumber(process.env.DEFAULT_TIMEOUT, 15000),
  screenshotDir: process.env.SCREENSHOT_DIR || 'screenshots',
  reportsDir: process.env.REPORTS_DIR || 'reports/wdio-logs',

  browserName: process.env.BROWSER_NAME || 'chrome',
  headless: toBoolean(process.env.HEADLESS, true),
  mobileEmulation: toBoolean(process.env.MOBILE_EMULATION, false),
  mobileDeviceName: process.env.MOBILE_DEVICE_NAME || 'iPhone X',
  desktopWindowSize: process.env.DESKTOP_WINDOW_SIZE || '1440,1000',
  mobileWindowSize: process.env.MOBILE_WINDOW_SIZE || '375,812',
  mobileMinWindowWidth: toNumber(process.env.MOBILE_MIN_WINDOW_WIDTH, 300),
  mobileMaxWindowWidth: toNumber(process.env.MOBILE_MAX_WINDOW_WIDTH, 650),
  mobileMinViewportWidth: toNumber(process.env.MOBILE_MIN_VIEWPORT_WIDTH, 300),
  mobileMaxViewportWidth: toNumber(process.env.MOBILE_MAX_VIEWPORT_WIDTH, 430),
  mobileMinViewportHeight: toNumber(process.env.MOBILE_MIN_VIEWPORT_HEIGHT, 500),

  logLevel: process.env.LOG_LEVEL || 'info',
  connectionRetryTimeout: toNumber(process.env.CONNECTION_RETRY_TIMEOUT, 120000),
  connectionRetryCount: toNumber(process.env.CONNECTION_RETRY_COUNT, 2),
  mochaTimeout: toNumber(process.env.MOCHA_TIMEOUT, 60000),
  waitInterval: toNumber(process.env.WAIT_INTERVAL, 250),
  streamerUrlWaitInterval: toNumber(process.env.STREAMER_URL_WAIT_INTERVAL, 500),
  popupTimeout: toNumber(process.env.POPUP_TIMEOUT, 3000),
  popupClickTimeout: toNumber(process.env.POPUP_CLICK_TIMEOUT, 2000),
  debugPauseMs: toNumber(process.env.DEBUG_PAUSE_MS, 5000),

  searchScrollTimes: toNumber(process.env.SEARCH_SCROLL_TIMES, 2),
  searchScrollPixels: toNumber(process.env.SEARCH_SCROLL_PIXELS, 700),
  uiRetries: toNumber(process.env.UI_RETRIES, 1)
};
