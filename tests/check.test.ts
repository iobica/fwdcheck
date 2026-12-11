import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:net';
import { checkForward, formatResult } from '../src/check.ts';
import { formatTarget, parseEndpoint, parseTimeout } from '../src/parse.ts';

test('parseEndpoint accepts host and port', () => {
  assert.deepEqual(parseEndpoint('localhost:5432'), { host: 'localhost', port: 5432 });
  assert.deepEqual(parseEndpoint('127.0.0.1:80'), { host: '127.0.0.1', port: 80 });
  assert.deepEqual(parseEndpoint('[::1]:443'), { host: '::1', port: 443 });
});

test('parseEndpoint rejects malformed targets', () => {
  assert.throws(() => parseEndpoint(''), /target is empty/);
  assert.throws(() => parseEndpoint('localhost'), /host:port/);
  assert.throws(() => parseEndpoint(':5432'), /host:port/);
  assert.throws(() => parseEndpoint('localhost:'), /host:port/);
  assert.throws(() => parseEndpoint('localhost:0'), /between 1 and 65535/);
  assert.throws(() => parseEndpoint('localhost:70000'), /between 1 and 65535/);
  assert.throws(() => parseEndpoint('localhost:abc'), /integer/);
});

test('formatTarget brackets IPv6 hosts', () => {
  assert.equal(formatTarget({ host: 'localhost', port: 5432 }), 'localhost:5432');
  assert.equal(formatTarget({ host: '::1', port: 443 }), '[::1]:443');
});

test('parseTimeout converts seconds to milliseconds', () => {
  assert.equal(parseTimeout(undefined), 2000);
  assert.equal(parseTimeout('0.25'), 250);
  assert.equal(parseTimeout('2'), 2000);
  assert.throws(() => parseTimeout('0'), /greater than zero/);
  assert.throws(() => parseTimeout('abc'), /positive number/);
  assert.throws(() => parseTimeout('61'), /between/);
});

test('formatResult renders text and json', () => {
  const ok = { target: 'localhost:5432', ok: true, rttMs: 1.234, error: null };
  assert.equal(formatResult(ok, false), 'localhost:5432 ok 1.2ms');
  assert.match(formatResult(ok, true), /ok/);
  const bad = { target: 'localhost:5432', ok: false, rttMs: null, error: 'ECONNREFUSED' };
  assert.equal(formatResult(bad, false), 'localhost:5432 failed ECONNREFUSED');
});

test('checkForward reports rtt for a listening port', async () => {
  const server = createServer();
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  assert.ok(address && typeof address === 'object');
  try {
    const result = await checkForward({ host: '127.0.0.1', port: address.port }, 1000);
    assert.equal(result.ok, true);
    assert.equal(result.target, `127.0.0.1:${address.port}`);
    assert.ok(result.rttMs !== null && result.rttMs >= 0);
  } finally {
    await new Promise<void>((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
});
