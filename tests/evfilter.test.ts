import test from 'node:test';
import assert from 'node:assert/strict';
import { buildLogFilters, normalizeTopic, parseBlockWindow, parseTopicGroup } from '../src/filter.ts';
import { parseArgs, run } from '../src/evfilter.ts';

test('parses inclusive block windows', () => {
  assert.deepEqual(parseBlockWindow('18000000-18001000'), { from: 18000000n, to: 18001000n });
});

test('rejects reversed windows', () => {
  assert.throws(() => parseBlockWindow('10-9'), /end must be/);
});

test('normalizes short topics by right padding', () => {
  assert.equal(normalizeTopic('0xdd'), '0xdd' + '0'.repeat(62));
});

test('parses topic OR groups', () => {
  const group = parseTopicGroup('0xaa, 0xbb');
  assert.equal(Array.isArray(group), true);
  assert.equal(group.length, 2);
});

test('chunks windows with inclusive boundaries', () => {
  const filters = buildLogFilters({ from: 0n, to: 9n }, { maxSpan: 4n });
  assert.equal(filters.length, 3);
  assert.deepEqual(filters.map((item) => [item.fromBlock, item.toBlock]), [['0x0', '0x3'], ['0x4', '0x7'], ['0x8', '0x9']]);
});

test('adds address and topics to filters', () => {
  const filters = buildLogFilters({ from: 15n, to: 15n }, {
    address: '0x' + 'ab'.repeat(20),
    topics: [normalizeTopic('0xdd')],
  });
  assert.equal(filters[0].address, '0x' + 'ab'.repeat(20));
  assert.equal(filters[0].topics?.[0], normalizeTopic('0xdd'));
});

test('parses CLI arguments', () => {
  const cli = parseArgs(['18000000-18001000', '--topic', '0xdd', '--chunk', '500']);
  assert.equal(cli.window, '18000000-18001000');
  assert.deepEqual(cli.topics, ['0xdd']);
  assert.equal(cli.chunk, '500');
});

test('returns exit code two for invalid input', () => {
  assert.equal(run(['9-1']), 2);
});
