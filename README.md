# fwdcheck

Check whether a local TCP forward reaches a remote service and print RTT.

```
node --experimental-strip-types src/cli.ts localhost:5432 --timeout 2
localhost:5432 ok 0.8ms
```

No response means unreachable within the timeout. `--json` emits one machine-readable line.

Clone and run directly with Node 22:

```
git clone https://github.com/iobica/fwdcheck
cd fwdcheck
node --experimental-strip-types src/cli.ts localhost:5432 -t 2
```

Tests: `npm test`.
