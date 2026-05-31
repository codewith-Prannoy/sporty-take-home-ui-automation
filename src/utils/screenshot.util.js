const fs = require('node:fs');
const path = require('node:path');
const { addAttachment } = require('@wdio/allure-reporter');
const appConfig = require('../config/app.config');
const logger = require('./logger.util');

/**
 * Converts an arbitrary screenshot label into a filesystem-safe lowercase filename segment.
 * @param {string} label - Human-readable screenshot label.
 * @returns {string} Sanitized label safe for use in a filename.
 */
function sanitizeLabel(label) {
  return String(label || 'screenshot')
    .trim()
    .replace(/[^a-z0-9]+/gi, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase() || 'screenshot';
}

/**
 * Captures a browser screenshot, saves it to the configured screenshots directory, and attaches it to Allure.
 * @param {string} label - Human-readable screenshot label used in the filename and Allure attachment.
 * @returns {Promise<string>} Absolute path to the saved screenshot file.
 */
async function takeScreenshot(label) {
  const screenshotDir = path.resolve(process.cwd(), appConfig.screenshotDir);
  fs.mkdirSync(screenshotDir, { recursive: true });

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const fileName = `${sanitizeLabel(label)}-${timestamp}.png`;
  const filePath = path.join(screenshotDir, fileName);

  logger.info(`[ScreenshotUtil] Saving screenshot: ${filePath}`);
  await browser.saveScreenshot(filePath);

  try {
    await addAttachment(sanitizeLabel(label), fs.readFileSync(filePath), 'image/png');
  } catch (error) {
    logger.warn(`[ScreenshotUtil] Allure attachment skipped: ${error.message}`);
  }

  return filePath;
}

module.exports = {
  takeScreenshot
};
