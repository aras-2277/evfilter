import { buildLogFilters, filterToJson, parseBlockWindow, parseTopicGroup } from './filter.ts';
import type { BuildOptions, TopicValue } from './filter.ts';

export type CliOptions = {
  window: string;
  topics: string[];
  address?: string;
  chunk?: string;
};

export function parseArgs(argv: string[]): CliOptions {
  const args = [...argv];
  const positional: string[] = [];
  const topics: string[] = [];
  let address: string | undefined;
  let chunk: string | undefined;

  while (args.length > 0) {
    const token = args.shift();
    if (token === undefined) {
      break;
    }
    if (token === '--topic') {
      const value = args.shift();
      if (value === undefined) {
        throw new Error('--topic requires a value');
      }
      topics.push(value);
    } else if (token === '--address') {
      const value = args.shift();
      if (value === undefined) {
        throw new Error('--address requires a value');
      }
      address = value;
    } else if (token === '--chunk') {
      const value = args.shift();
      if (value === undefined) {
        throw new Error('--chunk requires a value');
      }
      chunk = value;
    } else if (token.startsWith('--')) {
      throw new Error('unknown option: ' + token);
    } else {
      positional.push(token);
    }
  }

  if (positional.length !== 1) {
    throw new Error('expected exactly one block window');
  }
  return { window: positional[0], topics, address, chunk };
}

export function run(argv: string[]): number {
  try {
    const cli = parseArgs(argv);
    const window = parseBlockWindow(cli.window);
    const topics: TopicValue[] = cli.topics.map((item) => parseTopicGroup(item));
    const options: BuildOptions = { topics };
    if (cli.address !== undefined) {
      options.address = cli.address;
    }
    if (cli.chunk !== undefined) {
      if (!/^[0-9]+$/.test(cli.chunk)) {
        throw new Error('chunk must be a positive integer');
      }
      options.maxSpan = BigInt(cli.chunk);
    }
    const filters = buildLogFilters(window, options);
    console.log(filterToJson(filters));
    return 0;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'unknown error';
    console.error('evfilter: ' + message);
    return 2;
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  process.exitCode = run(process.argv.slice(2));
}
