export interface Endpoint {
  host: string;
  port: number;
}

export interface CliOptions {
  endpoint: Endpoint;
  timeoutMs: number;
  json: boolean;
}

export function parseEndpoint(raw: string): Endpoint {
  const value = raw.trim();
  if (!value) throw new Error('target is empty');
  let host = '';
  let portText = '';
  if (value.startsWith('[')) {
    const close = value.indexOf(']');
    if (close < 0 || value[close + 1] !== ':') {
      throw new Error('IPv6 target must look like [::1]:5432');
    }
    host = value.slice(1, close);
    portText = value.slice(close + 2);
  } else {
    const colon = value.lastIndexOf(':');
    if (colon <= 0 || colon === value.length - 1) {
      throw new Error('target must look like host:port');
    }
    host = value.slice(0, colon);
    portText = value.slice(colon + 1);
  }
  if (!host.trim()) throw new Error('host is empty');
  if (!/^\d+$/.test(portText)) throw new Error('port must be an integer');
  const port = Number(portText);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('port must be between 1 and 65535');
  }
  return { host: host.trim(), port };
}

export function formatTarget(endpoint: Endpoint): string {
  const host = endpoint.host.includes(':') ? `[${endpoint.host}]` : endpoint.host;
  return `${host}:${endpoint.port}`;
}

export function parseTimeout(raw: string | undefined): number {
  const value = raw === undefined ? '2' : raw.trim();
  if (!value) throw new Error('timeout is empty');
  if (!/^\d+(\.\d+)?$/.test(value)) {
    throw new Error('timeout must be a positive number of seconds');
  }
  const seconds = Number(value);
  if (!Number.isFinite(seconds) || seconds <= 0) {
    throw new Error('timeout must be greater than zero');
  }
  const ms = Math.round(seconds * 1000);
  if (ms < 1 || ms > 60000) {
    throw new Error('timeout must be between 0.001 and 60 seconds');
  }
  return ms;
}
