const fs = require('node:fs');
const path = require('node:path');

let currentTest = null;

function getTestName(test = {}) {
  return test.title || test.name || 'Unknown test';
}

function getSuiteName(test = {}) {
  return test.parent || test.suite || test.fullName || 'Unknown suite';
}

function sanitizeSegment(value) {
  return String(value || 'unknown')
    .trim()
    .replace(/[^a-z0-9]+/gi, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase() || 'unknown';
}

function formatError(error) {
  if (!error) {
    return null;
  }

  return {
    message: error.message || String(error),
    stack: error.stack
  };
}

function startTest(test) {
  currentTest = {
    name: getTestName(test),
    suiteName: getSuiteName(test),
    fullName: test?.fullName,
    file: test?.file ? path.relative(process.cwd(), test.file) : undefined,
    start: Date.now(),
    assertions: [],
    screenshots: []
  };
}

function ensureCurrentTest() {
  if (!currentTest) {
    currentTest = {
      name: 'Unknown test',
      suiteName: 'Unknown suite',
      start: Date.now(),
      assertions: [],
      screenshots: []
    };
  }

  return currentTest;
}

function recordAssertion(description, status, error) {
  const testResult = ensureCurrentTest();

  testResult.assertions.push({
    description,
    status,
    message: error?.message,
    timestamp: Date.now()
  });
}

function recordScreenshot(label, filePath) {
  const testResult = ensureCurrentTest();

  testResult.screenshots.push({
    label,
    filePath,
    relativePath: path.relative(process.cwd(), filePath),
    timestamp: Date.now()
  });
}

function completeTest(test, error, resultsDir) {
  const testResult = ensureCurrentTest();
  const end = Date.now();

  testResult.name = testResult.name || getTestName(test);
  testResult.suiteName = testResult.suiteName || getSuiteName(test);
  testResult.end = end;
  testResult.duration = end - testResult.start;
  testResult.state = error ? 'failed' : 'passed';
  testResult.error = formatError(error);

  fs.mkdirSync(resultsDir, { recursive: true });
  const fileName = [
    sanitizeSegment(testResult.suiteName),
    sanitizeSegment(testResult.name),
    end
  ].join('-');
  const filePath = path.join(resultsDir, `${fileName}.json`);

  fs.writeFileSync(filePath, JSON.stringify(testResult, null, 2));
  currentTest = null;

  return filePath;
}

module.exports = {
  startTest,
  completeTest,
  recordAssertion,
  recordScreenshot
};
