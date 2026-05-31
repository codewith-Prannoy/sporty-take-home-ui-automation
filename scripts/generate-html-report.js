const fs = require('node:fs');
const path = require('node:path');

const DEFAULT_OPTIONS = {
  jsonResultsDir: path.resolve(process.cwd(), 'reports/json-results'),
  allureResultsDir: path.resolve(process.cwd(), 'reports/allure-results'),
  outputFile: path.resolve(process.cwd(), 'reports/test-report.html')
};

function readJsonFiles(directory) {
  if (!fs.existsSync(directory)) {
    return [];
  }

  return fs.readdirSync(directory)
    .filter((fileName) => fileName.endsWith('.json'))
    .map((fileName) => {
      const filePath = path.join(directory, fileName);
      return JSON.parse(fs.readFileSync(filePath, 'utf8'));
    });
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatDuration(duration) {
  if (!Number.isFinite(duration)) {
    return '0.00s';
  }

  return `${(duration / 1000).toFixed(2)}s`;
}

function formatDate(timestamp) {
  if (!timestamp) {
    return 'N/A';
  }

  return new Date(timestamp).toLocaleString();
}

function getStateClass(state) {
  if (state === 'passed') {
    return 'passed';
  }

  if (state === 'failed') {
    return 'failed';
  }

  if (state === 'skipped') {
    return 'skipped';
  }

  return 'unknown';
}

function flattenWdioResults(results) {
  return results.flatMap((result) => (
    result.suites || []
  ).flatMap((suite) => (
    suite.tests || []
  ).map((test) => ({
    suiteName: suite.name,
    spec: (result.specs || []).join(', '),
    browserName: result.capabilities?.browserName || 'unknown',
    browserVersion: result.capabilities?.browserVersion || result.capabilities?.browser_version || 'unknown',
    sessionId: suite.sessionId,
    name: test.name,
    state: test.state || 'unknown',
    duration: test.duration || 0,
    start: test.start,
    end: test.end,
    error: test.error
  }))));
}

function flattenAllureResults(results, allureResultsDir) {
  return results
    .filter((result) => result.name)
    .map((result) => ({
      name: result.name,
      fullName: result.fullName,
      status: result.status,
      steps: result.steps || [],
      attachments: (result.steps || []).flatMap((step) => (
        step.attachments || []
      ).map((attachment) => ({
        stepName: step.name,
        name: attachment.name,
        type: attachment.type,
        source: attachment.source,
        absolutePath: path.join(allureResultsDir, attachment.source)
      })))
    }));
}

function findAllureMatch(test, allureResults) {
  return allureResults.find((result) => (
    result.name === test.name
      && (!result.fullName || result.fullName.includes(test.suiteName))
  )) || allureResults.find((result) => result.name === test.name);
}

function getAttachmentImageData(attachment) {
  if (!attachment.type?.startsWith('image/') || !fs.existsSync(attachment.absolutePath)) {
    return null;
  }

  const encodedImage = fs.readFileSync(attachment.absolutePath).toString('base64');
  return `data:${attachment.type};base64,${encodedImage}`;
}

function renderError(error) {
  if (!error) {
    return '';
  }

  const message = error.message || error.stack || JSON.stringify(error);
  return `<pre class="error">${escapeHtml(message)}</pre>`;
}

function renderSteps(steps) {
  if (!steps.length) {
    return '<p class="muted">No assertion/reporting steps were captured.</p>';
  }

  return `
    <ol class="steps">
      ${steps.map((step) => `
        <li>
          <span class="status-pill ${getStateClass(step.status || 'passed')}">${escapeHtml(step.status || 'passed')}</span>
          ${escapeHtml(step.name)}
        </li>
      `).join('')}
    </ol>
  `;
}

function renderAttachments(attachments) {
  const imageAttachments = attachments
    .map((attachment) => ({
      ...attachment,
      imageData: getAttachmentImageData(attachment)
    }))
    .filter((attachment) => attachment.imageData);

  if (!imageAttachments.length) {
    return '';
  }

  return `
    <div class="screenshots">
      ${imageAttachments.map((attachment) => `
        <figure>
          <img src="${attachment.imageData}" alt="${escapeHtml(attachment.name)}" />
          <figcaption>${escapeHtml(attachment.stepName || attachment.name)}</figcaption>
        </figure>
      `).join('')}
    </div>
  `;
}

function buildHtmlReport({ tests, allureResults, generatedAt }) {
  const totals = tests.reduce((summary, test) => {
    summary.total += 1;
    summary[test.state] = (summary[test.state] || 0) + 1;
    return summary;
  }, { total: 0, passed: 0, failed: 0, skipped: 0 });

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>WDIO Test Report</title>
  <style>
    :root {
      color-scheme: light;
      --bg: #f6f7f9;
      --panel: #ffffff;
      --text: #17202a;
      --muted: #677282;
      --border: #d8dde6;
      --passed: #0f7b3f;
      --failed: #b42318;
      --skipped: #8a5a00;
      --unknown: #526070;
    }

    body {
      margin: 0;
      background: var(--bg);
      color: var(--text);
      font-family: Arial, Helvetica, sans-serif;
      line-height: 1.45;
    }

    main {
      max-width: 1120px;
      margin: 0 auto;
      padding: 32px 20px;
    }

    h1, h2, h3 {
      margin: 0;
    }

    .header {
      margin-bottom: 24px;
    }

    .header p {
      color: var(--muted);
      margin: 6px 0 0;
    }

    .summary {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
      gap: 12px;
      margin-bottom: 24px;
    }

    .metric, .test-card {
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 8px;
      box-shadow: 0 1px 2px rgba(16, 24, 40, 0.04);
    }

    .metric {
      padding: 16px;
    }

    .metric span {
      color: var(--muted);
      display: block;
      font-size: 13px;
      margin-bottom: 6px;
    }

    .metric strong {
      font-size: 26px;
    }

    .test-card {
      margin-bottom: 16px;
      overflow: hidden;
    }

    .test-header {
      align-items: flex-start;
      display: flex;
      gap: 12px;
      justify-content: space-between;
      padding: 16px;
      border-bottom: 1px solid var(--border);
    }

    .test-meta {
      color: var(--muted);
      font-size: 13px;
      margin-top: 6px;
    }

    .test-body {
      padding: 16px;
    }

    .status-pill {
      border-radius: 999px;
      color: #fff;
      display: inline-block;
      font-size: 12px;
      font-weight: 700;
      min-width: 64px;
      padding: 4px 8px;
      text-align: center;
      text-transform: uppercase;
    }

    .passed { background: var(--passed); }
    .failed { background: var(--failed); }
    .skipped { background: var(--skipped); }
    .unknown { background: var(--unknown); }

    .steps {
      margin: 8px 0 16px;
      padding-left: 24px;
    }

    .steps li {
      margin-bottom: 8px;
    }

    .steps .status-pill {
      margin-right: 8px;
    }

    .screenshots {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 16px;
      margin-top: 12px;
    }

    figure {
      margin: 0;
    }

    img {
      border: 1px solid var(--border);
      border-radius: 6px;
      display: block;
      max-width: 100%;
    }

    figcaption {
      color: var(--muted);
      font-size: 13px;
      margin-top: 6px;
    }

    .error {
      background: #fff1f0;
      border: 1px solid #ffccc7;
      border-radius: 6px;
      color: #7a271a;
      overflow: auto;
      padding: 12px;
      white-space: pre-wrap;
    }

    .muted {
      color: var(--muted);
    }
  </style>
</head>
<body>
  <main>
    <section class="header">
      <h1>WDIO Test Report</h1>
      <p>Generated at ${escapeHtml(formatDate(generatedAt))}</p>
    </section>

    <section class="summary" aria-label="Execution summary">
      <div class="metric"><span>Total</span><strong>${totals.total}</strong></div>
      <div class="metric"><span>Passed</span><strong>${totals.passed}</strong></div>
      <div class="metric"><span>Failed</span><strong>${totals.failed}</strong></div>
      <div class="metric"><span>Skipped</span><strong>${totals.skipped}</strong></div>
    </section>

    <section>
      ${tests.map((test) => {
        const allureMatch = findAllureMatch(test, allureResults);
        const steps = allureMatch?.steps || [];
        const attachments = allureMatch?.attachments || [];

        return `
          <article class="test-card">
            <div class="test-header">
              <div>
                <h2>${escapeHtml(test.name)}</h2>
                <div class="test-meta">
                  Suite: ${escapeHtml(test.suiteName)} |
                  Spec: ${escapeHtml(test.spec)} |
                  Browser: ${escapeHtml(test.browserName)} ${escapeHtml(test.browserVersion)} |
                  Duration: ${escapeHtml(formatDuration(test.duration))}
                </div>
              </div>
              <span class="status-pill ${getStateClass(test.state)}">${escapeHtml(test.state)}</span>
            </div>
            <div class="test-body">
              ${renderError(test.error)}
              <h3>Assertions and Steps</h3>
              ${renderSteps(steps)}
              ${renderAttachments(attachments)}
            </div>
          </article>
        `;
      }).join('')}
    </section>
  </main>
</body>
</html>`;
}

function generateHtmlReport(options = {}) {
  const mergedOptions = {
    ...DEFAULT_OPTIONS,
    ...options
  };

  const wdioResults = readJsonFiles(mergedOptions.jsonResultsDir);
  const allureResults = flattenAllureResults(
    readJsonFiles(mergedOptions.allureResultsDir),
    mergedOptions.allureResultsDir
  );
  const tests = flattenWdioResults(wdioResults);
  const html = buildHtmlReport({
    tests,
    allureResults,
    generatedAt: Date.now()
  });

  fs.mkdirSync(path.dirname(mergedOptions.outputFile), { recursive: true });
  fs.writeFileSync(mergedOptions.outputFile, html);

  return mergedOptions.outputFile;
}

if (require.main === module) {
  const outputFile = generateHtmlReport();
  console.info(`HTML report generated: ${outputFile}`);
}

module.exports = {
  generateHtmlReport
};
