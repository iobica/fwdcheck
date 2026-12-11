#!/usr/bin/env node
import { parseArgs } from 'node:util';
import { checkForward, formatResult } from './check.ts';
import { parseEndpoint, parseTimeout } from './parse.ts';

const VERSION = '0.1.0';
const USAGE = `Usage: fwdcheck host:port [--timeout seconds] [--json]

Checks a TCP forward and reports round-trip time.
Options:
  -t, --timeout  Connect timeout in seconds (default: 2)
      --json     Print one JSON object
  -h, --help     Show this help
      --version  Show version`;

async function main(argv: string[]): Promise<number> {
  let parsed;
  try {
    parsed = parseArgs({
      args: argv,
      allowPositionals: true,
      options: {
        timeout: { type: 'string', short: 't' },
        json: { type: 'boolean' },
        help: { type: 'boolean', short: 'h' },
        version: { type: 'boolean' },
      },
    });
  } catch (error) {
    process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
    return 2;
  }
  const { values, positionals } = parsed;
  if (values.help) {
    process.stdout.write(`${USAGE}\n`);
    return 0;
  }
  if (values.version) {
    process.stdout.write(`${VERSION}\n`);
    return 0;
  }
  if (positionals.length !== 1) {
    process.stderr.write(`expected one target\n\n${USAGE}\n`);
    return 2;
  }
  try {
    const endpoint = parseEndpoint(positionals[0]);
    const timeoutMs = parseTimeout(values.timeout as string | undefined);
    const result = await checkForward(endpoint, timeoutMs);
    process.stdout.write(`${formatResult(result, values.json === true)}\n`);
    return result.ok ? 0 : 1;
  } catch (error) {
    process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
    return 2;
  }
}

const code = await main(process.argv.slice(2));
process.exitCode = code;
