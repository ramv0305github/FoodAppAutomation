const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '..');
const outputDirectory = path.join(root, 'features', 'reports');
const htmlPath = path.join(outputDirectory, 'node-modules-explanation.html');
const pdfPath = path.join(outputDirectory, 'node-modules-explanation.pdf');

const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Understanding node_modules | Food Delivery BDD</title>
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
    <a href="./node-modules-explanation.pdf" download>Download PDF</a>
    <a class="secondary" href="./index-html-explanation.html">Read index.html explanation</a>
  </nav>
  <main>
    <div class="eyebrow">FOOD DELIVERY BDD PROJECT</div>
    <h1>Understanding <code>node_modules</code></h1>
    <div class="subtitle">Where this JavaScript project keeps its installed packages</div>

    <div class="callout">
      <strong>In short:</strong> <code>node_modules</code> is the local folder where npm installs the libraries this
      project uses. It contains project dependencies and their dependencies; it is generated from the npm manifests.
    </div>

    <h2>How npm knows what to install</h2>
    <p><code>package.json</code> lists the direct dependencies and project commands. In this project, the direct
      dependencies are <code>@cucumber/cucumber</code> for running the Gherkin feature scenarios and
      <code>@playwright/test</code> for browser assertions and Playwright tooling.</p>
    <p><code>package-lock.json</code> records the exact resolved package versions and dependency tree. This makes
      installs reproducible across machines. <code>npm install</code> installs or updates dependencies; on a clean
      checkout, <code>npm ci</code> installs exactly from the lock file.</p>

    <h2>What is inside this project's folder</h2>
    <section class="card">
      <h3>Direct packages</h3>
      <p>These are the packages requested by the project manifest. Test support code imports Cucumber hooks, Playwright
        Chromium, and Playwright's <code>expect</code> assertion API from the installed packages.</p>
    </section>
    <section class="card">
      <h3>Transitive packages</h3>
      <p>Libraries also depend on other libraries. npm installs those required packages under
        <code>node_modules</code> too, even though the project does not list each one as a direct dependency.</p>
    </section>
    <section class="card">
      <h3>Executable links</h3>
      <p>The <code>node_modules/.bin</code> directory exposes command-line tools supplied by dependencies, so npm
        scripts can run local project tools.</p>
    </section>

    <h2>How it is used here</h2>
    <ol>
      <li><code>npm test</code> starts the local app and the Cucumber runner.</li>
      <li>Cucumber loads the feature files, step definitions, and support code.</li>
      <li>The support code launches Playwright Chromium, which drives the demo app in a browser.</li>
      <li>The libraries needed by those commands are loaded from <code>node_modules</code>.</li>
    </ol>
    <p>The Playwright browser executable is installed separately using <code>npx playwright install chromium</code>.
      It is not the same thing as the JavaScript packages in <code>node_modules</code>.</p>

    <h2>Good practices</h2>
    <ul>
      <li>Do not edit package files inside <code>node_modules</code>; npm can replace them during the next install.</li>
      <li>Do not rely on this generated folder as the dependency record. Keep <code>package.json</code> and
        <code>package-lock.json</code> so the dependencies can be installed again.</li>
      <li>Usually keep <code>node_modules</code> out of source control; it is large and can be recreated with
        <code>npm ci</code>.</li>
      <li>If it is missing, run <code>npm ci</code> from the project root. If Chromium is missing too, run
        <code>npx playwright install chromium</code>.</li>
    </ul>

    <div class="footer">Source: npm dependencies and test setup in the Food Delivery BDD workspace.</div>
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
  console.error('Failed to create node_modules explanation:', error);
  process.exitCode = 1;
});
