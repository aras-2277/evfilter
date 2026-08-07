# evfilter

`evfilter` builds `eth_getLogs` filter objects from a block window and a list of topic constraints. The output is a JSON array, split into chunks when the window is larger than the configured span.

## Quick start

Run the CLI directly with Node 22:

```sh
node --experimental-strip-types src/evfilter.ts 18000000-18001000 --topic 0xdd
```

The default chunk size is 2000 blocks, so the sample window produces one filter:

```json
[
  {
    "fromBlock": "0x112a880",
    "toBlock": "0x112ac68",
    "topics": [
      "0xdd00000000000000000000000000000000000000000000000000000000000000"
    ]
  }
]
```

Use `--chunk` to bound each filter and `--address` to constrain a contract:

```sh
node --experimental-strip-types src/evfilter.ts 18000000-18001000 \
  --chunk 250 --address 0x0000000000000000000000000000000000000001
```

## How it works

The block window is inclusive. `N` is treated as `N-N`, and `N-M` is rejected when `M` is smaller than `N`.

Topics are normalized to 32-byte hex values. A short value such as `0xdd` is right-padded with zeroes, which keeps the CLI example compact while producing a valid `eth_getLogs` topic.

A comma-separated topic argument becomes an OR group at that topic position. Repeat `--topic` to set successive positions.

## Options

| Flag | Meaning |
| --- | --- |
| `--topic VALUE` | Add a topic position; repeat for multiple positions. |
| `--topic A,B` | Use an OR group for one position. |
| `--address VALUE` | Restrict filters to a 20-byte contract address. |
| `--chunk N` | Set the maximum number of blocks per filter. |

Exit code `0` means filters were printed. Exit code `2` means the arguments failed validation; the message is written to standard error.

## Development

Run the test suite and syntax checks with the bundled scripts:

```sh
npm test
npm run check
```

The implementation uses only Node built-ins and erasable TypeScript syntax. There are no runtime dependencies.

## Limitations

`evfilter` does not contact a node and does not execute `eth_getLogs`. It only prepares filter ranges. Very large windows should be chunked according to the provider limits, since the default is a local convenience value rather than a network guarantee.
