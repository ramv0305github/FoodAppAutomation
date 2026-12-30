const http = require('http');
const fs = require('fs');
const path = require('path');

function startServer(port = 4173) {
  const appDirectory = __dirname;
  return http.createServer((request, response) => {
    const pathname = request.url === '/' ? '/index.html' : request.url;
    const filePath = path.join(appDirectory, pathname.replace(/^\/+/, ''));

    if (!filePath.startsWith(appDirectory) || !fs.existsSync(filePath)) {
      response.writeHead(404);
      response.end('Not found');
      return;
    }

    const contentType = filePath.endsWith('.html') ? 'text/html'
      : filePath.endsWith('.js') ? 'application/javascript'
      : 'application/octet-stream';
    response.writeHead(200, { 'Content-Type': contentType });
    fs.createReadStream(filePath).pipe(response);
  }).listen(port, '127.0.0.1');
}

module.exports = { startServer };
