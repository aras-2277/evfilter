export type BlockWindow = {
  from: bigint;
  to: bigint;
};

export type TopicValue = string | string[];

export type LogFilter = {
  fromBlock: string;
  toBlock: string;
  address?: string;
  topics?: (TopicValue | null)[];
};

export type BuildOptions = {
  maxSpan?: bigint;
  address?: string;
  topics?: TopicValue[];
};

const TOPIC_HEX_LENGTH = 64;

export function parseBlockWindow(input: string): BlockWindow {
  const match = /^([0-9]+)(?:-([0-9]+))?$/.exec(input.trim());
  if (match === null) {
    throw new Error('block window must be N or N-M');
  }
  const from = BigInt(match[1]);
  const to = match[2] === undefined ? from : BigInt(match[2]);
  if (to < from) {
    throw new Error('block window end must be greater than or equal to start');
  }
  return { from, to };
}

export function toQuantity(value: bigint): string {
  if (value < 0n) {
    throw new Error('quantity must be non-negative');
  }
  return '0x' + value.toString(16);
}

export function normalizeAddress(input: string): string {
  const value = input.trim().toLowerCase();
  if (!/^0x[0-9a-f]{40}$/.test(value)) {
    throw new Error('address must be 20 bytes of hex');
  }
  return value;
}

export function normalizeTopic(input: string): string {
  const value = input.trim().toLowerCase();
  if (!/^0x[0-9a-f]+$/.test(value)) {
    throw new Error('topic must be 0x-prefixed hex');
  }
  const hex = value.slice(2);
  if (hex.length > TOPIC_HEX_LENGTH) {
    throw new Error('topic cannot exceed 32 bytes');
  }
  return '0x' + hex.padEnd(TOPIC_HEX_LENGTH, '0');
}

export function parseTopicGroup(input: string): TopicValue {
  const parts = input.split(',').map((part) => part.trim()).filter((part) => part.length > 0);
  if (parts.length === 0) {
    throw new Error('topic group cannot be empty');
  }
  const normalized = parts.map((part) => normalizeTopic(part));
  return normalized.length === 1 ? normalized[0] : normalized;
}

export function buildLogFilters(window: BlockWindow, options: BuildOptions = {}): LogFilter[] {
  const maxSpan = options.maxSpan ?? 2_000n;
  if (maxSpan <= 0n) {
    throw new Error('chunk size must be positive');
  }
  if (window.to < window.from) {
    throw new Error('block window end must be greater than or equal to start');
  }
  const filters: LogFilter[] = [];
  let cursor = window.from;
  while (cursor <= window.to) {
    const candidate = cursor + maxSpan - 1n;
    const end = candidate > window.to ? window.to : candidate;
    const filter: LogFilter = {
      fromBlock: toQuantity(cursor),
      toBlock: toQuantity(end),
    };
    if (options.address !== undefined) {
      filter.address = normalizeAddress(options.address);
    }
    if (options.topics !== undefined && options.topics.length > 0) {
      filter.topics = options.topics;
    }
    filters.push(filter);
    cursor = end + 1n;
  }
  return filters;
}

export function filterToJson(filters: LogFilter[]): string {
  return JSON.stringify(filters, null, 2);
}
