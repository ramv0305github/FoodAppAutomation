const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '..');
const outputDirectory = path.join(root, 'features', 'reports');
const htmlPath = path.join(outputDirectory, 'run-tests-js-explanation.html');
const pdfPath = path.join(outputDirectory, 'run-tests-js-explanation.pdf');

const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Understanding run-tests.js | Food Delivery BDD</title>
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
    .flow { padding: 13px 16px; border-radius: 7px; background: #f2f6fa; font-family: Consolas, monospace; font-size: 13px; }
    .footer { margin-top: 27px; padding-top: 13px; border-top: 1px solid #e5eaf0; color: #718198; font-size: 12px; }
    @media print {
      :root { background: white; font-size: 11px; }
      .toolbar { display: none; }
      main { max-width: none; margin: 0; padding: 0; border: 0; box-shadow: none; }
      h1 { font-size: 25px; }
      h2 { margin-top: 17px; }
      .card, .callout, .flow { break-inside: avoid; }
    }
    @media (max-width: 650px) { main { margin: 12px; padding: 26px 22px; } }
  </style>
</head>
<body>
  <nav class="toolbar" aria-label="Document actions">
    <a href="./run-tests-js-explanation.pdf" download>Download PDF</a>
    <a class="secondary" href="./world-js-explanation.html">Read world.js explanation</a>
  </nav>
  <main>
    <div class="eyebrow">FOOD DELIVERY BDD PROJECT</div>
    <h1>Understanding <code>run-tests.js</code></h1>
    <div class="subtitle">The script that starts the local app, runs Cucumber, and writes the test report</div>

    <div class="callout">
      <strong>In short:</strong> <code>test/run-tests.js</code> is the orchestration script behind
      <code>npm test</code>. It starts the demo server, launches Cucumber as a child process, generates the
      Extent-style HTML report, and then shuts down the server.
    </div>

    <h2>Execution flow</h2>
    <div class="flow">
      npm test<br>
      &nbsp;&nbsp;-> start demo server on 127.0.0.1:4173<br>
      &nbsp;&nbsp;-> spawn Cucumber with the project config and forwarded CLI arguments<br>
      &nbsp;&nbsp;-> after Cucumber exits, generate the Extent-style HTML report<br>
      &nbsp;&nbsp;-> close the server and return the final exit code
    </div>

    <h2>What each part is responsible for</h2>
    <section class="card">
      <h3>Project paths and report directory</h3>
      <p>The script uses its own location to find the project root. It creates the root <code>reports</code> directory
        if missing, so Cucumber can write its configured HTML and JSON outputs there.</p>
    </section>
    <section class="card">
      <h3>Local app server</h3>
      <p><code>startServer(4173)</code> starts the static demo app before browser tests begin. Playwright navigates to
        that local server, so the app is available throughout the Cucumber run.</p>
    </section>
    <section class="card">
      <h3>Cucumber child process</h3>
      <p>The runner locates Cucumber's installed JavaScript executable and starts it using the current Node.js
        executable. It runs from the project root, inherits the environment and terminal streams, and forwards
        command-line arguments. For example, Cucumber filters can be passed after <code>npm test --</code>.</p>
    </section>
    <section class="card">
      <h3>Extent-style report generation</h3>
      <p>When Cucumber exits, the script runs <code>reporting/create-extent-report.js</code>. That generator reads the
        Cucumber JSON output and writes <code>features/reports/extent-report.html</code>.</p>
    </section>
    <section class="card">
      <h3>Shutdown and exit status</h3>
      <p>After report generation finishes, the server is closed. A nonzero Cucumber exit code is preserved so failed
        scenarios still make <code>npm test</code> fail. If Cucumber passes, the report generator's result becomes the
        command result.</p>
    </section>

    <h2>How it relates to the other files</h2>
    <ul>
      <li><code>package.json</code> maps <code>npm test</code> to this runner.</li>
      <li><code>cucumber.js</code> configures feature discovery, support code, step definitions, and HTML/JSON reports.</li>
      <li><code>app/server.js</code> serves the browser demo; <code>support/world.js</code> launches Chromium for scenarios.</li>
      <li><code>reporting/create-extent-report.js</code> builds the additional dashboard after Cucumber completes.</li>
    </ul>

    <h2>Useful commands</h2>
    <ul>
      <li><code>npm test</code> runs the scenarios headlessly.</li>
      <li><code>npm run test:headed</code> runs with a visible Chromium browser.</li>
      <li><code>npm test -- --name "Successful payment"</code> forwards a scenario-name filter to Cucumber.</li>
    </ul>
    <p>The script coordinates test processes; the actual scenario steps and assertions are in
      <code>step-definitions/steps.js</code>.</p>

    <div class="footer">Source: <code>test/run-tests.js</code>, <code>cucumber.js</code>, and project scripts.</div>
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
  console.error('Failed to create run-tests.js explanation:', error);
  process.exitCode = 1;
});
