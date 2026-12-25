import test from 'node:test';
import assert from 'node:assert/strict';
import { parseEndpoint, parseTimeout } from '../src/parse.ts';

test('parseEndpoint rejects empty IPv6 brackets', () => {
  assert.throws(() => parseEndpoint('[]:80'), /host is empty/);
});

test('parseEndpoint accepts unbracketed IPv6', () => {
  assert.deepEqual(parseEndpoint('::1:5432'), { host: '::1', port: 5432 });
});

test('parseTimeout accepts fractional seconds', () => {
  assert.equal(parseTimeout('0.001'), 1);
  assert.equal(parseTimeout('59.999'), 59999);
});
