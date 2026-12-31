const { test, before, after } = require('node:test');
const assert = require('node:assert');
const { spawn } = require('node:child_process');

const port = 4099;
const url = `http://127.0.0.1:${port}`;
let server;

before(async () => {
  server = spawn('node', ['build/index.js'], {
    env: { ...process.env, HTTP_PORT: String(port), POSTGRES_HOST: '127.0.0.1', POSTGRES_PORT: '1' },
    stdio: 'ignore',
  });

  for (let i = 0; i < 50; i++) {
    try {
      await fetch(`${url}/ping`);
      return;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
  }
  throw new Error('Server did not start');
});

after(() => server.kill());

test('GET /ping returns 204', async () => {
  const response = await fetch(`${url}/ping`);
  assert.strictEqual(response.status, 204);
});

test('GET /status reports an error when the database is unavailable', async () => {
  const response = await fetch(`${url}/status`);
  assert.strictEqual(response.status, 200);
  assert.deepStrictEqual(await response.json(), { http: 'ok', database: 'error' });
});
