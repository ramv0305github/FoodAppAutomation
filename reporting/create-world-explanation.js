const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '..');
const outputDirectory = path.join(root, 'features', 'reports');
const htmlPath = path.join(outputDirectory, 'world-js-explanation.html');
const pdfPath = path.join(outputDirectory, 'world-js-explanation.pdf');

const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Understanding world.js | Food Delivery BDD</title>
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
    <a href="./world-js-explanation.pdf" download>Download PDF</a>
    <a class="secondary" href="./steps-js-explanation.html">Read steps.js explanation</a>
  </nav>
  <main>
    <div class="eyebrow">FOOD DELIVERY BDD PROJECT</div>
    <h1>Understanding <code>world.js</code></h1>
    <div class="subtitle">The shared Cucumber context and Playwright browser setup</div>

    <div class="callout">
      <strong>In short:</strong> <code>support/world.js</code> creates the custom Cucumber World used by each scenario.
      It launches the browser, creates a page, and supplies reusable helpers so step definitions can interact with the app.
    </div>

    <h2>What is the Cucumber World?</h2>
    <p>Cucumber gives each scenario its own World object. The step definition's <code>this</code> points to that
      scenario's World, so data and resources attached to it can be shared across that scenario's Given, When, and
      Then steps without being shared with other scenarios.</p>
    <p><code>setWorldConstructor(CustomWorld)</code> tells Cucumber to create this project's <code>CustomWorld</code>
      for scenarios. Its constructor sets the local app URL and assigns <code>this.app = this</code>; this alias lets
      the steps call helpers as <code>this.app.open(...)</code>.</p>

    <h2>Browser lifecycle</h2>
    <section class="card">
      <h3>Before hook</h3>
      <p>Before each scenario, Cucumber launches Chromium and creates a fresh browser page with a 1280 by 800
        viewport. The browser runs headless by default. Setting <code>HEADLESS=false</code> opens it visibly, as used
        by the project's headed-test script.</p>
    </section>
    <section class="card">
      <h3>After hook</h3>
      <p>After the scenario, the hook closes its browser if one was created. This releases browser resources and
        prevents one scenario's page from leaking into the next scenario.</p>
    </section>
    <p><code>setDefaultTimeout(30_000)</code> gives asynchronous Cucumber steps and hooks up to 30 seconds to
      complete. This accommodates browser startup and UI operations.</p>

    <h2>Reusable app actions</h2>
    <ul>
      <li><code>open(url)</code> navigates the Playwright page.</li>
      <li><code>signIn(otp)</code> fills the OTP field and clicks Sign in.</li>
      <li><code>openRestaurant(name)</code> opens the named restaurant, returning to the restaurant list first when
        needed.</li>
      <li><code>addDish(dish, quantity)</code> clicks the dish's Add button the requested number of times.</li>
      <li><code>openCart()</code>, <code>applyCoupon(code)</code>, and <code>pay()</code> drive the corresponding UI.</li>
      <li><code>nextStatus()</code> advances order tracking to its next status.</li>
    </ul>

    <h2>Reusable locators</h2>
    <p>Methods such as <code>button(name)</code>, <code>alert()</code>, <code>total()</code>,
      <code>couponMessage()</code>, <code>dishButton(dish)</code>, <code>status()</code>, and
      <code>orderNumber()</code> return Playwright locators. Step definitions use them with Playwright assertions,
      keeping selectors in one place.</p>
    <p>Most controls are located by accessible role and name, such as a button named “Open cart”. Specific result
      values use stable <code>data-testid</code> attributes, while alerts use <code>role="alert"</code>.</p>

    <h2>How it connects to the test run</h2>
    <ol>
      <li>The test runner starts the local app server on <code>127.0.0.1:4173</code>.</li>
      <li>Cucumber loads this file as support code before loading step definitions.</li>
      <li>The Before hook creates the browser and page; each step uses the World and its helpers.</li>
      <li>The After hook closes Chromium when the scenario finishes.</li>
    </ol>
    <p>The World manages test setup and browser interaction. The screens and simulated food-delivery behavior live in
      <code>app/app.js</code>; the step wording and assertions live in <code>step-definitions/steps.js</code>.</p>

    <div class="footer">Source: <code>support/world.js</code> and the project's Cucumber test setup.</div>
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
  console.error('Failed to create world.js explanation:', error);
  process.exitCode = 1;
});
