const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '..');
const outputDirectory = path.join(root, 'features', 'reports');
const htmlPath = path.join(outputDirectory, 'app-js-explanation.html');
const pdfPath = path.join(outputDirectory, 'app-js-explanation.pdf');

const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Understanding app.js | Food Delivery BDD</title>
  <style>
    :root {
      color: #233044;
      background: #f3f6fa;
      font: 15px/1.55 "Segoe UI", Arial, sans-serif;
    }
    * { box-sizing: border-box; }
    body { margin: 0; }
    .toolbar {
      display: flex;
      justify-content: flex-end;
      gap: 12px;
      max-width: 900px;
      margin: 24px auto 0;
      padding: 0 24px;
    }
    .toolbar a {
      border-radius: 6px;
      background: #1769aa;
      color: white;
      padding: 9px 14px;
      text-decoration: none;
      font-weight: 650;
    }
    .toolbar a.secondary { background: #e4ebf3; color: #233044; }
    main {
      max-width: 900px;
      margin: 20px auto 48px;
      padding: 42px 52px;
      background: white;
      border: 1px solid #e1e7ef;
      border-radius: 10px;
      box-shadow: 0 4px 18px #20334b10;
    }
    .eyebrow { color: #1769aa; font-size: 11px; font-weight: 700; letter-spacing: .13em; }
    h1 { margin: 7px 0 4px; font-size: 31px; line-height: 1.2; }
    .subtitle { color: #718198; margin-bottom: 24px; }
    h2 { margin: 25px 0 8px; color: #1c3857; font-size: 18px; }
    p { margin: 7px 0; }
    ul, ol { margin: 7px 0 0; padding-left: 22px; }
    li { margin: 4px 0; }
    code {
      border-radius: 4px;
      background: #eef3f8;
      padding: 2px 5px;
      font: 0.92em Consolas, monospace;
    }
    .callout {
      margin: 18px 0;
      padding: 13px 16px;
      border-left: 4px solid #1769aa;
      background: #eef6fc;
    }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-top: 12px; }
    .card { padding: 14px 16px; border: 1px solid #e3e9f0; border-radius: 7px; }
    .card h3 { margin: 0 0 5px; font-size: 14px; color: #1c3857; }
    .small { color: #718198; font-size: 13px; }
    .footer { margin-top: 27px; padding-top: 13px; border-top: 1px solid #e5eaf0; color: #718198; font-size: 12px; }
    @media print {
      :root { background: white; font-size: 11px; }
      .toolbar { display: none; }
      main { max-width: none; margin: 0; padding: 0; border: 0; box-shadow: none; }
      h1 { font-size: 25px; }
      h2 { margin-top: 17px; }
      .card, .callout { break-inside: avoid; }
      a { color: inherit; }
    }
    @media (max-width: 650px) {
      main { margin: 12px; padding: 26px 22px; }
      .grid { grid-template-columns: 1fr; }
    }
  </style>
</head>
<body>
  <nav class="toolbar" aria-label="Document actions">
    <a href="./app-js-explanation.pdf" download>Download PDF</a>
    <a class="secondary" href="./extent-report.html">Back to test report</a>
  </nav>
  <main>
    <div class="eyebrow">FOOD DELIVERY BDD PROJECT</div>
    <h1>Understanding <code>app.js</code></h1>
    <div class="subtitle">A guide to the demo application used by the Playwright feature tests</div>

    <div class="callout">
      <strong>In short:</strong> <code>app/app.js</code> is a small, browser-only simulation of a food-delivery app.
      It supplies screens and behavior for the BDD tests; it is not a production service or backend.
    </div>

    <h2>How it fits into the project</h2>
    <p><code>app/index.html</code> provides the page shell and loads <code>app.js</code>. The local server serves those
      files, and the Cucumber World opens the page with Playwright. The step definitions then interact with its
      buttons, fields, alerts, cart totals, and order status.</p>

    <h2>What the file does</h2>
    <div class="grid">
      <section class="card">
        <h3>Sign-in and restaurant list</h3>
        <p>Accepts the demo OTP <code>1234</code>, shows an error for other values, and renders the restaurant list.
          Lakeside Grill is disabled because it is outside the delivery area.</p>
      </section>
      <section class="card">
        <h3>Restaurants and dishes</h3>
        <p>Defines Spice Route and Green Bowl menus. Veg biryani is marked sold out, so its add button is disabled.</p>
      </section>
      <section class="card">
        <h3>Cart and pricing</h3>
        <p>Keeps selected dishes in memory, adds a ₹40 delivery fee for a non-empty cart, and applies SAVE20 as a
          20% discount capped at ₹100. Payment is blocked when the subtotal is below ₹150.</p>
      </section>
      <section class="card">
        <h3>Payment and order tracking</h3>
        <p>The checkout checkbox simulates a failed payment. A successful payment creates an in-memory order and
          advances it through Placed, Accepted, Preparing, Picked up, and Delivered.</p>
      </section>
    </div>

    <h2>Typical user flow</h2>
    <ol>
      <li>Enter an OTP on the sign-in screen.</li>
      <li>Choose a restaurant and add menu items.</li>
      <li>Open the cart, apply a coupon if desired, and review the total.</li>
      <li>Proceed to checkout and simulate either a failed or successful payment.</li>
      <li>For a successful order, advance its status or cancel it before preparation starts.</li>
    </ol>

    <h2>Important implementation details</h2>
    <ul>
      <li>Screen functions replace the contents of the main <code>#app</code> element and attach click handlers.</li>
      <li>Application data (cart, coupon, and order) lives in JavaScript variables, so reloading the page resets it.</li>
      <li><code>escapeHtml</code> encodes text inserted into HTML templates to avoid interpreting it as markup.</li>
      <li>Choosing a different restaurant displays “Replace it?” as a testable alert; this demo does not implement a
        full confirmation dialog or replace-cart workflow.</li>
      <li>Authentication, payments, persistence, delivery, and status updates are simulated locally. No real service
        or payment provider is contacted.</li>
    </ul>

    <div class="footer">Source: <code>app/app.js</code> in the Food Delivery BDD workspace.</div>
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
  console.error('Failed to create app.js explanation:', error);
  process.exitCode = 1;
});
