import { connect } from 'node:net';
import { formatTarget } from './parse.ts';
import type { Endpoint } from './parse.ts';

export interface CheckResult {
  target: string;
  ok: boolean;
  rttMs: number | null;
  error: string | null;
}

export function checkForward(endpoint: Endpoint, timeoutMs: number): Promise<CheckResult> {
  const target = formatTarget(endpoint);
  return new Promise((resolve) => {
    const started = process.hrtime.bigint();
    let settled = false;
    const socket = connect({ host: endpoint.host, port: endpoint.port });
    const finish = (result: CheckResult): void => {
      if (settled) return;
      settled = true;
      socket.removeAllListeners();
      socket.destroy();
      resolve(result);
    };
    const timer = setTimeout(() => {
      finish({ target, ok: false, rttMs: null, error: `timeout after ${timeoutMs}ms` });
    }, timeoutMs);
    socket.once('connect', () => {
      clearTimeout(timer);
      const rttMs = Number(process.hrtime.bigint() - started) / 1e6;
      finish({ target, ok: true, rttMs: Number(rttMs.toFixed(2)), error: null });
    });
    socket.once('error', (error: Error) => {
      clearTimeout(timer);
      finish({ target, ok: false, rttMs: null, error: error.message });
    });
  });
}

export function formatResult(result: CheckResult, json: boolean): string {
  if (json) {
    return JSON.stringify({
      target: result.target,
      ok: result.ok,
      rtt_ms: result.rttMs,
      error: result.error,
    });
  }
  if (result.ok) {
    return `${result.target} ok ${result.rttMs?.toFixed(1)}ms`;
  }
  return `${result.target} failed ${result.error}`;
}
