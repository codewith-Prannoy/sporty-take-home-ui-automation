const assert = require('node:assert/strict');
const fs = require('node:fs');
const logger = require('./logger.util');
const { recordAssertion } = require('./report-context.util');

/**
 * Runs an assertion with consistent framework logging.
 * @param {string} description - Human-readable assertion description shown in logs.
 * @param {Function} assertionCallback - Assertion logic to execute.
 * @returns {Promise<*>} The assertion callback result.
 */
async function runAssertion(description, assertionCallback) {
  logger.info(`[Assertion] ${description}`);

  try {
    const result = await assertionCallback();
    recordAssertion(description, 'passed');
    return result;
  } catch (error) {
    recordAssertion(description, 'failed', error);
    throw error;
  }
}

/**
 * Asserts that a WebdriverIO element is displayed.
 * @param {string} description - Human-readable assertion description shown in logs.
 * @param {WebdriverIO.Element} element - Element expected to be visible.
 * @returns {Promise<void>}
 */
async function assertElementDisplayed(description, element) {
  await runAssertion(description, async () => {
    await expect(element).toBeDisplayed();
  });
}

/**
 * Asserts that the current browser URL contains expected text.
 * @param {string} description - Human-readable assertion description shown in logs.
 * @param {string} expectedText - Text expected in the current URL.
 * @returns {Promise<void>}
 */
async function assertCurrentUrlContains(description, expectedText) {
  await runAssertion(description, async () => {
    const currentUrl = await browser.getUrl();

    assert.ok(
      currentUrl.includes(expectedText),
      `Expected current URL to include "${expectedText}", but got "${currentUrl}".`
    );
  });
}

/**
 * Asserts that the current browser URL does not contain excluded text.
 * @param {string} description - Human-readable assertion description shown in logs.
 * @param {string} excludedText - Text that must not be present in the current URL.
 * @returns {Promise<void>}
 */
async function assertCurrentUrlExcludes(description, excludedText) {
  await runAssertion(description, async () => {
    const currentUrl = await browser.getUrl();

    assert.ok(
      !currentUrl.includes(excludedText),
      `Expected current URL not to include "${excludedText}", but got "${currentUrl}".`
    );
  });
}

/**
 * Asserts that a numeric value is greater than the expected minimum value.
 * @param {string} description - Human-readable assertion description shown in logs.
 * @param {number} actual - Actual numeric value.
 * @param {number} expectedMinimum - Lower bound the actual value must exceed.
 * @returns {Promise<void>}
 */
async function assertGreaterThan(description, actual, expectedMinimum) {
  await runAssertion(description, async () => {
    assert.ok(
      actual > expectedMinimum,
      `Expected "${actual}" to be greater than "${expectedMinimum}".`
    );
  });
}

/**
 * Asserts that a numeric value is greater than or equal to the expected minimum value.
 * @param {string} description - Human-readable assertion description shown in logs.
 * @param {number} actual - Actual numeric value.
 * @param {number} expectedMinimum - Inclusive lower bound.
 * @returns {Promise<void>}
 */
async function assertGreaterThanOrEqual(description, actual, expectedMinimum) {
  await runAssertion(description, async () => {
    assert.ok(
      actual >= expectedMinimum,
      `Expected "${actual}" to be greater than or equal to "${expectedMinimum}".`
    );
  });
}

/**
 * Asserts that a numeric value is less than or equal to the expected maximum value.
 * @param {string} description - Human-readable assertion description shown in logs.
 * @param {number} actual - Actual numeric value.
 * @param {number} expectedMaximum - Inclusive upper bound.
 * @returns {Promise<void>}
 */
async function assertLessThanOrEqual(description, actual, expectedMaximum) {
  await runAssertion(description, async () => {
    assert.ok(
      actual <= expectedMaximum,
      `Expected "${actual}" to be less than or equal to "${expectedMaximum}".`
    );
  });
}

/**
 * Asserts that a string value matches the provided regular expression.
 * @param {string} description - Human-readable assertion description shown in logs.
 * @param {string} actual - Actual string value.
 * @param {RegExp} expectedPattern - Regular expression the actual value must match.
 * @returns {Promise<void>}
 */
async function assertMatches(description, actual, expectedPattern) {
  await runAssertion(description, async () => {
    assert.match(
      actual,
      expectedPattern,
      `Expected "${actual}" to match ${expectedPattern}.`
    );
  });
}

/**
 * Asserts that the current browser title contains expected text.
 * @param {string} description - Human-readable assertion description shown in logs.
 * @param {string} expectedText - Text expected in the current browser title.
 * @returns {Promise<void>}
 */
async function assertTitleContains(description, expectedText) {
  await runAssertion(description, async () => {
    const title = await browser.getTitle();

    assert.ok(
      title.includes(expectedText),
      `Expected current title to include "${expectedText}", but got "${title}".`
    );
  });
}

/**
 * Asserts that a file exists on disk.
 * @param {string} description - Human-readable assertion description shown in logs.
 * @param {string} filePath - Absolute or relative path to the expected file.
 * @returns {Promise<void>}
 */
async function assertFileExists(description, filePath) {
  await runAssertion(description, async () => {
    assert.ok(
      fs.existsSync(filePath),
      `Expected file to exist at "${filePath}".`
    );
  });
}

module.exports = {
  assertElementDisplayed,
  assertCurrentUrlContains,
  assertCurrentUrlExcludes,
  assertGreaterThan,
  assertGreaterThanOrEqual,
  assertLessThanOrEqual,
  assertMatches,
  assertTitleContains,
  assertFileExists
};
