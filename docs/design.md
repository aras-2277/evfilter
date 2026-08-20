# Design notes

## Scope

evfilter is a filter constructor, not a client. The CLI accepts a block window and topic constraints, then emits `eth_getLogs` filter objects. Network access is intentionally absent so the tool can be tested as a pure function.

## Range algebra

A window is represented by two `bigint` values. The end is inclusive because JSON-RPC block ranges are inclusive. Chunking walks the window with a cursor and closes each chunk at `cursor + maxSpan - 1`, capped by the window end. The next cursor is always the previous end plus one.

## Topic normalization

Ethereum log topics are 32-byte values. The parser accepts lower-case or upper-case hex, normalizes to lower case, and right-pads short values with zeroes. Right padding preserves the supplied prefix in the most significant bytes, which matches the compact `0xdd` form used in the CLI example.

A topic argument may contain commas. The comma-separated values form an OR group, while repeated `--topic` flags occupy successive topic positions. This mirrors the shape of the `topics` array in `eth_getLogs`.

## Validation

Validation errors are reported as ordinary `Error` instances and converted to exit code `2` at the CLI boundary. The parser rejects reversed windows, non-positive chunk sizes, malformed addresses, malformed topics, and unknown flags.

## Testing

The tests cover inclusive windows, reversed-window rejection, topic padding, OR groups, chunk boundaries, address attachment, CLI argument parsing, and the error exit path. The suite runs with the Node test runner and requires no third-party packages.
