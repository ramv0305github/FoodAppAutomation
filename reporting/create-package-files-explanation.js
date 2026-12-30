const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '..');
const outputDirectory = path.join(root, 'features', 'reports');
const htmlPath = path.join(outputDirectory, 'package-files-explanation.html');
const pdfPath = path.join(outputDirectory, 'package-files-explanation.pdf');

const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Understanding package.json and package-lock.json | Food Delivery BDD</title>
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
    <a href="./package-files-explanation.pdf" download>Download PDF</a>
    <a class="secondary" href="./node-modules-explanation.html">Read node_modules explanation</a>
  </nav>
  <main>
    <div class="eyebrow">FOOD DELIVERY BDD PROJECT</div>
    <h1><code>package.json</code> and <code>package-lock.json</code></h1>
    <div class="subtitle">What each npm manifest records and how they work together</div>

    <div class="callout">
      <strong>In short:</strong> <code>package.json</code> declares the project and its direct dependency ranges and
      scripts. <code>package-lock.json</code> records the exact resolved package tree so installs can be reproduced.
    </div>

    <h2><code>package.json</code>: the project manifest</h2>
    <p>This file is the human-edited description of the Node.js project. In this workspace it contains the project
      name, marks the package private, defines npm scripts, and lists the direct dependencies.</p>
    <section class="card">
      <h3>Project scripts</h3>
      <p><code>npm test</code> runs the Cucumber and Playwright suite; <code>npm run test:headed</code> runs it with a
        visible browser. The <code>docs:*</code> scripts generate the project explanation PDFs and their HTML download
        pages.</p>
    </section>
    <section class="card">
      <h3>Direct dependencies</h3>
      <p><code>@cucumber/cucumber</code> provides the BDD runner for the feature files.
        <code>@playwright/test</code> provides browser assertion and Playwright tooling used by the tests. The
        <code>^</code> prefix allows compatible newer releases within the same major version when npm resolves
        dependencies.</p>
    </section>
    <p><code>"private": true</code> marks this package as not intended to be published to the npm registry.</p>

    <h2><code>package-lock.json</code>: the resolved dependency record</h2>
    <p>This file is generated and maintained by npm. It records exact versions, package download locations, integrity
      hashes, and the dependencies required by each installed package, including transitive dependencies.</p>
    <p>For example, the manifest asks for Cucumber <code>^12.4.0</code> and Playwright Test
      <code>^1.57.0</code>. The current lock file resolves those ranges to specific versions (Cucumber
      <code>12.9.0</code> and Playwright Test <code>1.66.1</code>), and records them so a clean install uses the same
      versions rather than resolving the ranges again.</p>

    <h2>How they work together</h2>
    <div class="flow">
      package.json: requested dependencies + commands<br>
      &nbsp;&nbsp;+ package-lock.json: exact dependency tree<br>
      &nbsp;&nbsp;-> npm ci / npm install<br>
      &nbsp;&nbsp;-> node_modules: installed packages used by the project
    </div>
    <ul>
      <li><code>npm ci</code> installs exactly from the lock file and is suitable for a clean, reproducible setup.</li>
      <li><code>npm install</code> installs dependencies and can update the lock file when dependency declarations
        change.</li>
      <li>When adding or removing dependencies, use npm commands so both manifest files stay consistent.</li>
      <li>Keep both files in source control; <code>node_modules</code> can be recreated from them.</li>
    </ul>

    <h2>Quick example from this project</h2>
    <p>After cloning or extracting the project, run <code>npm ci</code> in its root to install the locked JavaScript
      dependencies. Then run <code>npx playwright install chromium</code> if the Playwright browser is not already
      installed, and use <code>npm test</code> to run the BDD scenarios.</p>

    <div class="footer">Sources: <code>package.json</code> and <code>package-lock.json</code> in the project root.</div>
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
  console.error('Failed to create package files explanation:', error);
  process.exitCode = 1;
});
