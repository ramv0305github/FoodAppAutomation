const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '..');
const outputDirectory = path.join(root, 'features', 'reports');
const htmlPath = path.join(outputDirectory, 'cucumber-js-explanation.html');
const pdfPath = path.join(outputDirectory, 'cucumber-js-explanation.pdf');

const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Understanding cucumber.js | Food Delivery BDD</title>
  <style>
    :root { color: #233044; background: #f3f6fa; font: 15px/1.55 "Segoe UI", Arial, sans-serif; }
    * { box-sizing: border-box; }
    body { margin: 0; }
    .toolbar { display: flex; justify-content: flex-end; gap: 12px; max-width: 900px; margin: 24px auto 0; padding: 0 24px; }
    .toolbar a { border-radius: 6px; background: #1769aa; color: white; padding: 9px 14px; text-decoration: none; font-weight: 650; }
    .toolbar a.secondary { background: #e4ebf3; color: #233044; }
    main { max-width: 900px; margin: 20px auto 48px; padding: 42px 52px; background: white; border: 1px solid #e1e7ef; border-radius: 10px; box-shadow: 0 4px 18px #20334b10; }
    .eyebrow { color: #1769aa; font-size: 11px; font-weight: 700; letter-spacing: .13em; }
    h1 { margin: 7px 0 4px; font-size: 31px; line-height: 1.2; }
    .subtitle { color: #718198; margin-bottom: 24px; }
    h2 { margin: 25px 0 8px; color: #1c3857; font-size: 18px; }
    p { margin: 7px 0; }
    ul, ol { margin: 7px 0 0; padding-left: 22px; }
    li { margin: 5px 0; }
    code { border-radius: 4px; background: #eef3f8; padding: 2px 5px; font: .92em Consolas, monospace; }
    .callout { margin: 18px 0; padding: 13px 16px; border-left: 4px solid #1769aa; background: #eef6fc; }
    .card { margin: 11px 0; padding: 14px 16px; border: 1px solid #e3e9f0; border-radius: 7px; }
    .card h3 { margin: 0 0 5px; font-size: 14px; color: #1c3857; }
    .footer { margin-top: 27px; padding-top: 13px; border-top: 1px solid #e5eaf0; color: #718198; font-size: 12px; }
    @media print {
      :root { background: white; font-size: 11px; }
      .toolbar { display: none; }
      main { max-width: none; margin: 0; padding: 0; border: 0; box-shadow: none; }
      h1 { font-size: 25px; }
      h2 { margin-top: 17px; }
      .card, .callout { break-inside: avoid; }
    }
    @media (max-width: 650px) { main { margin: 12px; padding: 26px 22px; } }
  </style>
</head>
<body>
  <nav class="toolbar" aria-label="Document actions">
    <a href="./cucumber-js-explanation.pdf" download>Download PDF</a>
    <a class="secondary" href="./run-tests-js-explanation.html">Read run-tests.js explanation</a>
  </nav>
  <main>
    <div class="eyebrow">FOOD DELIVERY BDD PROJECT</div>
    <h1>Understanding <code>cucumber.js</code></h1>
    <div class="subtitle">The Cucumber configuration that discovers features, loads test code, and writes reports</div>

    <div class="callout">
      <strong>In short:</strong> <code>cucumber.js</code> tells Cucumber where to find Gherkin feature files, which
      JavaScript support and step-definition files to load, and which report formats to produce.
    </div>

    <h2>Default profile</h2>
    <p>The exported object has a <code>default</code> profile. Cucumber uses these options for the normal run started
      by <code>test/run-tests.js</code>, unless command-line options override them.</p>

    <h2>Configuration options</h2>
    <section class="card">
      <h3>Feature discovery: paths</h3>
      <p><code>features/**/*.feature</code> tells Cucumber to find Gherkin feature files under the project's
        <code>features</code> directory, including nested folders. These files describe scenarios in readable
        Given/When/Then language.</p>
    </section>
    <section class="card">
      <h3>JavaScript loading: require</h3>
      <p><code>support/**/*.js</code> loads setup such as the custom World and browser hooks.
        <code>step-definitions/**/*.js</code> loads the functions that connect Gherkin steps to Playwright actions
        and assertions. This allows Cucumber to register the test context and step patterns before execution.</p>
    </section>
    <section class="card">
      <h3>Report formatters: format</h3>
      <ul>
        <li><code>progress</code> prints live scenario progress to the terminal.</li>
        <li><code>html:reports/cucumber-report.html</code> writes Cucumber's standalone HTML report.</li>
        <li><code>json:reports/cucumber-report.json</code> writes structured scenario and step results. The project's
          report generator reads this JSON to build the Extent-style dashboard.</li>
      </ul>
    </section>
    <section class="card">
      <h3>Quiet publishing message: publishQuiet</h3>
      <p><code>true</code> suppresses Cucumber's message about publishing results to its online report service. It
        does not turn off the local terminal, HTML, or JSON reports.</p>
    </section>

    <h2>How it fits into a test run</h2>
    <ol>
      <li><code>npm test</code> starts <code>test/run-tests.js</code>.</li>
      <li>The runner starts the local app and launches Cucumber from the project root.</li>
      <li>Cucumber reads this configuration, loads support code and step definitions, and runs matching features.</li>
      <li>The configured formatters write terminal output and local reports.</li>
      <li>After Cucumber exits, the runner uses the JSON output to create the Extent-style report.</li>
    </ol>

    <h2>What this file does not configure</h2>
    <p>It does not launch Chromium, define browser selectors, or implement test steps. Browser lifecycle and shared
      Playwright helpers are in <code>support/world.js</code>; Gherkin bindings are in
      <code>step-definitions/steps.js</code>; the orchestration is in <code>test/run-tests.js</code>.</p>

    <div class="footer">Source: <code>cucumber.js</code> and the project's Cucumber test setup.</div>
  </main>
</body>
</html>`;

async function createExplanation() {
  fs.mkdirSync(outputDirectory, { recursive: true });
  fs.writeFileSync(htmlPath, html, 'utf8');

  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'load' });
    await page.pdf({
      path: pdfPath,
      format: 'A4',
      printBackground: true,
      margin: { top: '16mm', right: '16mm', bottom: '16mm', left: '16mm' }
    });
  } finally {
    await browser.close();
  }

  console.log(`Explanation page created: ${htmlPath}`);
  console.log(`Explanation PDF created: ${pdfPath}`);
}

createExplanation().catch(error => {
  console.error('Failed to create cucumber.js explanation:', error);
  process.exitCode = 1;
});
