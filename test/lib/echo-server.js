/**
 * The server the suite fetches from: a local stand-in for the public httpbin.org, with
 * the few routes the cases use and httpbin's answer shapes, so no case needs the internet.
 */

const http = require('http');
const { text: readBody } = require('stream/consumers');

const ROBOTS = 'User-agent: *\nDisallow: /deny\n';

const STATUS_TEXT = 'The body of a status answer';

// One pixel.
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64');

const ECHO_PATHS = ['/get', '/post', '/put', '/patch', '/delete'];

/** `x-custom-header` as httpbin spells it, `X-Custom-Header`. */
const titleCase = (name) => name.replace(/(^|-)[a-z]/g, (start) => start.toUpperCase());

/** <text> parsed, or null where it is not JSON. */
const jsonOf = (text) => {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};

/** The request, said back: its query, headers and body. */
const echo = async (req, url) => {
  const data = await readBody(req);
  const headers = Object.entries(req.headers).map(([name, value]) => [titleCase(name), value]);
  return {
    args: Object.fromEntries(url.searchParams),
    data: data,
    headers: Object.fromEntries(headers),
    json: jsonOf(data),
    url: url.href,
  };
};

/**
 * Start the server on a free local port.
 * Routes: `/get`, `/post`, `/put`, `/patch` and `/delete` echo a request of that method (405 for another);
 * `/status/<code>` answers that code with STATUS_TEXT; `/fail-once` answers 503 to its first request, then 200;
 * `/hang` never answers; `/robots.txt` and `/image/png` answer a file; anything else is a 404.
 *
 * @returns {Promise<{ url: string, close: () => Promise<void> }>} Its address, and the call that stops it.
 */
async function startEchoServer() {
  let hasFailed = false;

  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, `http://${req.headers.host}`);
    const send = (status, type, body = '') => {
      res.writeHead(status, { 'content-type': type, 'content-length': Buffer.byteLength(body) });
      res.end(body);
    };

    if (ECHO_PATHS.includes(url.pathname)) {
      const isMethod = req.method === url.pathname.slice(1).toUpperCase();
      return isMethod
        ? send(200, 'application/json', JSON.stringify(await echo(req, url)))
        : send(405, 'text/html');
    }

    if (url.pathname.startsWith('/status/')) {
      return send(Number(url.pathname.split('/')[2]), 'text/plain', STATUS_TEXT);
    }

    if (url.pathname === '/fail-once') {
      const status = hasFailed ? 200 : 503;
      hasFailed = true;
      return send(status, 'application/json', '{}');
    }

    if (url.pathname === '/hang') {
      return;
    }

    if (url.pathname === '/robots.txt') {
      return send(200, 'text/plain', ROBOTS);
    }

    if (url.pathname === '/image/png') {
      return send(200, 'image/png', PNG);
    }

    return send(404, 'text/html');
  });

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));

  return {
    url: `http://127.0.0.1:${server.address().port}`,
    close: () => new Promise((resolve) => {
      server.close(resolve);
      server.closeAllConnections();
    }),
  };
}

module.exports = { startEchoServer, ROBOTS, STATUS_TEXT };
