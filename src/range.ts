export type BlockRange = {
  fromBlock: number;
  toBlock: number;
};

export function parseBlockNumber(raw: string): number {
  const value = raw.trim();
  if (!/^\d+$/.test(value)) {
    throw new Error(`not a block number: ${raw}`);
  }
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed < 0) {
    throw new Error(`block out of range: ${raw}`);
  }
  return parsed;
}

export function parseRange(spec: string): BlockRange {
  const parts = spec.trim().split("-");
  if (parts.length === 1) {
    const block = parseBlockNumber(parts[0]);
    return { fromBlock: block, toBlock: block };
  }
  if (parts.length !== 2) {
    throw new Error(`expected <from>-<to>, got: ${spec}`);
  }
  const fromBlock = parseBlockNumber(parts[0]);
  const toBlock = parseBlockNumber(parts[1]);
  if (toBlock < fromBlock) {
    throw new Error(`range end before start: ${spec}`);
  }
  return { fromBlock, toBlock };
}

export function spanSize(range: BlockRange): number {
  return range.toBlock - range.fromBlock + 1;
}

export function chunkRange(range: BlockRange, size: number): BlockRange[] {
  if (!Number.isSafeInteger(size) || size < 1) {
    throw new Error(`window must be a positive integer, got ${size}`);
  }
  const chunks: BlockRange[] = [];
  let cursor = range.fromBlock;
  while (cursor <= range.toBlock) {
    const end = Math.min(cursor + size - 1, range.toBlock);
    chunks.push({ fromBlock: cursor, toBlock: end });
    cursor = end + 1;
  }
  return chunks;
}
