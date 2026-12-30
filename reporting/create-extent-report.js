const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const jsonPath = path.join(root, 'reports', 'cucumber-report.json');
const htmlPath = path.join(root, 'features', 'reports', 'extent-report.html');

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[character]);
}

function formatDuration(nanoseconds) {
  const milliseconds = Number(nanoseconds || 0) / 1e6;
  return milliseconds < 1000
    ? `${milliseconds.toFixed(0)} ms`
    : `${(milliseconds / 1000).toFixed(2)} s`;
}

function reportStatus(elements) {
  const statuses = elements
    .filter(element => element.type !== 'background')
    .flatMap(element => (element.steps || []).map(step => step.result?.status));

  if (statuses.includes('failed') || statuses.includes('ambiguous')) return 'Fail';
  if (statuses.includes('undefined') || statuses.includes('pending')) return 'Warning';
  if (statuses.length && statuses.every(status => status === 'skipped')) return 'Skip';
  return 'Pass';
}

function renderStep(step) {
  const result = step.result || {};
  const status = result.status || 'unknown';
  const error = result.error_message
    ? `<pre class="error">${escapeHtml(result.error_message)}</pre>`
    : '';

  return `
    <div class="step">
      <span class="badge ${escapeHtml(status)}">${escapeHtml(status)}</span>
      <span class="step-text">${escapeHtml(step.keyword)}${escapeHtml(step.name)}</span>
      <span class="duration">${formatDuration(result.duration)}</span>
      ${error}
    </div>`;
}

function renderScenario(element) {
  const steps = (element.steps || []).map(renderStep).join('');
  const status = reportStatus([element]);

  return `
    <details class="scenario">
      <summary>
        <span class="badge ${status.toLowerCase()}">${status}</span>
        <span>${escapeHtml(element.name)}</span>
      </summary>
      <div class="steps">${steps}</div>
    </details>`;
}

function createReport() {
  if (!fs.existsSync(jsonPath)) {
    throw new Error(`Cucumber JSON report not found: ${jsonPath}`);
  }

  const features = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
  let scenarios = 0;
  let passed = 0;
  let failed = 0;
  let skipped = 0;

  const featureHtml = features.map(feature => {
    const elements = feature.elements || [];
    const featureScenarios = elements.filter(element => element.type !== 'background');
    const featureStatus = reportStatus(elements);
    scenarios += featureScenarios.length;

    for (const element of featureScenarios) {
      const status = reportStatus([element]);
      if (status === 'Pass') passed++;
      else if (status === 'Fail') failed++;
      else skipped++;
    }

    return `
      <section class="feature">
        <header class="feature-header">
          <div>
            <div class="eyebrow">FEATURE</div>
            <h2>${escapeHtml(feature.name)}</h2>
            <div class="source">${escapeHtml(feature.uri)}</div>
          </div>
          <span class="badge ${featureStatus.toLowerCase()}">${featureStatus}</span>
        </header>
        ${(elements.filter(element => element.type !== 'background'))
          .map(renderScenario).join('')}
      </section>`;
  }).join('');

  const overallStatus = failed ? 'Failed' : 'Passed';
  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Extent-style Test Report</title>
  <style>
    :root { color-scheme: light; font-family: Inter, "Segoe UI", Arial, sans-serif; color: #233044; background: #f3f6fa; }
    * { box-sizing: border-box; }
    body { margin: 0; }
    .topbar { background: #15283f; color: white; padding: 22px max(24px, calc((100% - 1120px) / 2)); }
    .topbar strong { font-size: 19px; letter-spacing: .2px; }
    .topbar span { color: #a9bdd2; margin-left: 10px; font-size: 13px; }
    main { max-width: 1120px; margin: 32px auto; padding: 0 24px 48px; }
    .heading { display: flex; justify-content: space-between; align-items: end; gap: 20px; margin-bottom: 22px; }
    h1 { margin: 0 0 6px; font-size: 28px; }
    .muted, .source { color: #728198; font-size: 13px; }
    .cards { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin-bottom: 28px; }
    .card, .feature { background: white; border: 1px solid #e1e7ef; border-radius: 9px; box-shadow: 0 2px 6px #20334b0a; }
    .card { padding: 18px 20px; }
    .card-label, .eyebrow { color: #73839a; font-size: 11px; font-weight: 700; letter-spacing: .1em; }
    .card-value { margin-top: 8px; font-size: 27px; font-weight: 700; }
    .feature { margin: 16px 0; overflow: hidden; }
    .feature-header { display: flex; justify-content: space-between; align-items: center; padding: 19px 21px; border-bottom: 1px solid #e9edf3; }
    h2 { margin: 5px 0; font-size: 17px; }
    .scenario { border-bottom: 1px solid #edf0f4; }
    .scenario:last-child { border-bottom: 0; }
    summary { display: flex; align-items: center; gap: 11px; padding: 15px 20px; cursor: pointer; list-style: none; font-weight: 600; }
    summary::-webkit-details-marker { display: none; }
    summary::after { content: "+"; color: #78889b; margin-left: auto; font-size: 18px; }
    details[open] > summary::after { content: "−"; }
    .steps { padding: 0 20px 14px 43px; }
    .step { display: grid; grid-template-columns: 76px 1fr auto; align-items: baseline; gap: 10px; padding: 8px 0; border-top: 1px solid #f0f2f5; font-size: 13px; }
    .duration { color: #8996a8; font-size: 12px; }
    .badge { display: inline-block; border-radius: 999px; padding: 4px 9px; font-size: 10px; font-weight: 700; text-transform: uppercase; }
    .pass { color: #16794a; background: #e4f6ed; }
    .fail { color: #b42332; background: #fde9eb; }
    .warning, .pending, .undefined { color: #956000; background: #fff3d4; }
    .skip, .skipped { color: #607087; background: #edf1f5; }
    .error { grid-column: 2 / 4; margin: 0; padding: 10px; overflow-x: auto; border-radius: 5px; background: #fff0f1; color: #9c202a; white-space: pre-wrap; font-size: 12px; }
    .empty { color: #73839a; text-align: center; padding: 40px; }
    @media (max-width: 650px) {
      .cards { grid-template-columns: repeat(2, 1fr); }
      .heading { align-items: start; flex-direction: column; }
      .step { grid-template-columns: 65px 1fr; }
      .duration { grid-column: 2; }
      .error { grid-column: 1 / 3; }
    }
  </style>
</head>
<body>
  <div class="topbar"><strong>Extent-style Test Report</strong><span>Food Delivery BDD</span></div>
  <main>
    <div class="heading">
      <div><h1>Test execution</h1><div class="muted">Generated ${new Date().toLocaleString()}</div></div>
      <span class="badge ${overallStatus.toLowerCase()}">${overallStatus}</span>
    </div>
    <div class="cards">
      <div class="card"><div class="card-label">SCENARIOS</div><div class="card-value">${scenarios}</div></div>
      <div class="card"><div class="card-label">PASSED</div><div class="card-value" style="color:#16794a">${passed}</div></div>
      <div class="card"><div class="card-label">FAILED</div><div class="card-value" style="color:#b42332">${failed}</div></div>
      <div class="card"><div class="card-label">SKIPPED / OTHER</div><div class="card-value">${skipped}</div></div>
    </div>
    ${featureHtml || '<div class="empty">No feature results were recorded.</div>'}
  </main>
</body>
</html>`;

  fs.mkdirSync(path.dirname(htmlPath), { recursive: true });
  fs.writeFileSync(htmlPath, html);
  console.log(`Extent-style report generated: ${htmlPath}`);
}

try {
  createReport();
} catch (error) {
  console.error('Failed to generate Extent-style report:', error);
  process.exitCode = 1;
}
