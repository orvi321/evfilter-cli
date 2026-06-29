import { chunkRange, spanSize, type BlockRange } from "./range.ts";
import type { TopicValue } from "./topics.ts";

const ADDRESS_PATTERN = /^0x[0-9a-f]{40}$/;

export type LogFilter = {
  fromBlock: string;
  toBlock: string;
  address?: string[];
  topics: TopicValue[];
};

export type FilterOptions = {
  window: number;
  address: string[];
  topics: TopicValue[];
};

export function normalizeAddress(raw: string): string {
  const value = raw.trim().toLowerCase();
  if (!ADDRESS_PATTERN.test(value)) {
    throw new Error(`not a 20-byte address: ${raw}`);
  }
  return value;
}

function toFilter(chunk: BlockRange, options: FilterOptions): LogFilter {
  const filter: LogFilter = {
    fromBlock: `0x${chunk.fromBlock.toString(16)}`,
    toBlock: `0x${chunk.toBlock.toString(16)}`,
    topics: options.topics,
  };
  if (options.address.length > 0) {
    filter.address = options.address;
  }
  return filter;
}

export function buildFilters(range: BlockRange, options: FilterOptions): LogFilter[] {
  return chunkRange(range, options.window).map((chunk) => toFilter(chunk, options));
}

export function summarize(range: BlockRange, filters: LogFilter[], window: number): string {
  return `${filters.length} filter(s) over ${spanSize(range)} block(s), at most ${window} block(s) per request`;
}
