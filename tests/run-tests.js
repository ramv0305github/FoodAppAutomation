const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');
const { startServer } = require('../app/server');

const root = path.resolve(__dirname, '..');
const reportsDirectory = path.join(root, 'reports');
fs.mkdirSync(reportsDirectory, { recursive: true });

const server = startServer(4173);

const cucumberBin = path.join(root, 'node_modules', '@cucumber', 'cucumber', 'bin', 'cucumber.js');
const cucumber = spawn(process.execPath, [cucumberBin, ...process.argv.slice(2)], {
  cwd: root,
  env: process.env,
  stdio: 'inherit'
});

cucumber.on('exit', code => {
  const generator = spawn(process.execPath, [
    path.join(root, 'reporting', 'create-extent-report.js')
  ], {
    cwd: root,
    env: process.env,
    stdio: 'inherit'
  });

  generator.on('exit', reportCode => {
    server.close(() => {
      process.exitCode = code === 0 ? reportCode ?? 1 : code ?? 1;
    });
  });
});
