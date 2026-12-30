const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '..');
const outputDirectory = path.join(root, 'features', 'reports');
const htmlPath = path.join(outputDirectory, 'steps-js-explanation.html');
const pdfPath = path.join(outputDirectory, 'steps-js-explanation.pdf');

const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Understanding steps.js | Food Delivery BDD</title>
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
    <a href="./steps-js-explanation.pdf" download>Download PDF</a>
    <a class="secondary" href="./node-modules-explanation.html">Read node_modules explanation</a>
  </nav>
  <main>
    <div class="eyebrow">FOOD DELIVERY BDD PROJECT</div>
    <h1>Understanding <code>steps.js</code></h1>
    <div class="subtitle">How Gherkin scenario steps become Playwright browser actions and checks</div>

    <div class="callout">
      <strong>In short:</strong> <code>step-definitions/steps.js</code> connects the plain-language
      <code>Given</code>, <code>When</code>, and <code>Then</code> steps in the feature files to executable JavaScript.
      It drives the demo app through Playwright and verifies what the user sees.
    </div>

    <h2>How a feature step is matched</h2>
    <p>Cucumber reads a feature step such as <code>When I sign in with OTP "1234"</code> and finds the matching
      registration in <code>steps.js</code>. Expressions like <code>{string}</code> and <code>{int}</code> capture
      values from the scenario and pass them to the function. For example, the OTP text becomes the function's
      <code>otp</code> argument.</p>
    <p>Each step function is asynchronous. <code>await</code> waits for Playwright actions and assertions to finish
      before Cucumber proceeds to the next step.</p>

    <h2>What Given, When, and Then mean here</h2>
    <section class="card">
      <h3>Given: set up the scenario</h3>
      <p>Opens the demo app, signs in with the valid demo OTP, or prepares a cart for checkout. The payment feature
        uses a Background, so its sign-in and cart setup runs before each scenario in that feature.</p>
    </section>
    <section class="card">
      <h3>When: perform an action</h3>
      <p>Enters an OTP, opens a restaurant or cart, adds dishes, applies a coupon, pays, cancels, or advances order
        status. Most browser actions are delegated to methods on <code>this.app</code>; direct controls use
        Playwright locators such as <code>getByRole</code>.</p>
    </section>
    <section class="card">
      <h3>Then: assert the result</h3>
      <p>Uses Playwright <code>expect</code> to check that headings, alerts, totals, buttons, dishes, and order status
        match the expected result. A failed assertion fails the Cucumber scenario.</p>
    </section>

    <h2>Scenario coverage</h2>
    <ul>
      <li><code>sign_in_and_search.feature</code>: valid and invalid OTPs, restaurant availability.</li>
      <li><code>cart_and_pricing.feature</code>: restaurant/cart actions, delivery fee and coupon totals, minimum-order
        payment rules, invalid coupon, and sold-out dish.</li>
      <li><code>payment_and_tracking.feature</code>: payment success/failure, duplicate pay, status progression, and
        cancellation behavior.</li>
    </ul>

    <h2>Shared test context and helpers</h2>
    <p>Cucumber gives each step function a World object as <code>this</code>. The project's
      <code>support/world.js</code> creates the Playwright browser and page, sets <code>baseUrl</code>, and provides
      app helpers. It assigns <code>this.app</code> to that same World, so calls such as
      <code>this.app.openRestaurant(...)</code> and <code>this.app.status()</code> are implemented there.</p>
    <p><code>expect</code> is imported from <code>@playwright/test</code>. It retries UI checks up to its timeout,
      which helps synchronize assertions with browser rendering.</p>

    <h2>Order status helper</h2>
    <p><code>the order reaches {string}</code> first verifies that an order is Placed, then clicks Next status until
      the requested status is reached. If the requested status is not in the known progression, it throws an error
      instead of silently passing.</p>

    <h2>What the step definitions do not contain</h2>
    <p>The step file does not implement the app's business rules or render its screens. Those are in
      <code>app/app.js</code>. Step definitions translate the feature language into browser interactions and
      assertions; the World helpers in <code>support/world.js</code> centralize selectors and browser setup.</p>

    <div class="footer">Source: <code>step-definitions/steps.js</code> and the project's feature files.</div>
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
  console.error('Failed to create steps.js explanation:', error);
  process.exitCode = 1;
});
