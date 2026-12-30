const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '..');
const outputDirectory = path.join(root, 'features', 'reports');
const htmlPath = path.join(outputDirectory, 'index-html-explanation.html');
const pdfPath = path.join(outputDirectory, 'index-html-explanation.pdf');

const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Understanding the index.html file | Food Delivery BDD</title>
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
    <a href="./index-html-explanation.pdf" download>Download PDF</a>
    <a class="secondary" href="./app-js-explanation.html">Read app.js explanation</a>
  </nav>
  <main>
    <div class="eyebrow">FOOD DELIVERY BDD PROJECT</div>
    <h1>Understanding <code>index.html</code></h1>
    <div class="subtitle">The entry page and structural shell for the demo application</div>

    <div class="callout">
      <strong>In short:</strong> <code>app/index.html</code> is the starting HTML document served by the local demo app.
      It sets page metadata, basic styles, and an empty element where <code>app.js</code> renders the screens.
    </div>

    <h2>What happens when the page loads</h2>
    <ol>
      <li>The local server returns <code>index.html</code> when the browser visits the app root.</li>
      <li>The browser reads the page title, language, character encoding, and viewport settings.</li>
      <li>The browser creates the empty <code>&lt;main id="app"&gt;</code> mount point.</li>
      <li>The script reference loads <code>/app.js</code>, whose JavaScript inserts the sign-in screen into that mount point.</li>
      <li>Playwright opens this page through the Cucumber World and tests the UI that <code>app.js</code> renders.</li>
    </ol>

    <h2>Key parts</h2>
    <section class="card">
      <h3>Document metadata</h3>
      <p><code>&lt;!doctype html&gt;</code> selects modern HTML parsing. <code>lang="en"</code> identifies the document language.
        The UTF-8 charset supports text symbols such as the rupee sign, and the viewport tag makes the page adapt to
        mobile screen widths.</p>
    </section>
    <section class="card">
      <h3>Page title and inline CSS</h3>
      <p>The title is “Food Delivery”. Small inline styles set the page width and spacing, give buttons and inputs
        consistent sizing, visually distinguish alert messages, and define a hidden utility class.</p>
    </section>
    <section class="card">
      <h3>Application mount point</h3>
      <p><code>&lt;main id="app"&gt;&lt;/main&gt;</code> is intentionally empty in the source HTML. The JavaScript finds
        this element and renders the current screen inside it.</p>
    </section>
    <section class="card">
      <h3>JavaScript entry point</h3>
      <p><code>&lt;script src="/app.js"&gt;&lt;/script&gt;</code> loads the app behavior from the server root. The script
        renders sign-in, restaurant, cart, checkout, and order screens and manages the demo state.</p>
    </section>

    <h2>What this file does not do</h2>
    <p><code>index.html</code> does not validate OTPs, calculate totals, process payments, or manage orders. Those
      interactions are implemented by <code>app.js</code>. This project is a local BDD demo: it does not connect to a
      real backend, account system, or payment provider.</p>

    <div class="footer">Source: <code>app/index.html</code> in the Food Delivery BDD workspace.</div>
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
  console.error('Failed to create index.html explanation:', error);
  process.exitCode = 1;
});
