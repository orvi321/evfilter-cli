export type TopicValue = string | null;

const HEX_PATTERN = /^[0-9a-f]+$/;
const TOPIC_HEX_LENGTH = 64;
const MAX_POSITIONS = 4;

export function isWildcard(raw: string): boolean {
  const value = raw.trim().toLowerCase();
  return value === "*" || value === "any" || value === "null";
}

export function normalizeTopic(raw: string): TopicValue {
  if (isWildcard(raw)) {
    return null;
  }
  const value = raw.trim().toLowerCase();
  if (!value.startsWith("0x")) {
    throw new Error(`topic must start with 0x: ${raw}`);
  }
  const digits = value.slice(2);
  if (digits.length < 2 || digits.length > TOPIC_HEX_LENGTH) {
    throw new Error(`topic hex must be 2..64 characters: ${raw}`);
  }
  if (digits.length % 2 !== 0) {
    throw new Error(`topic hex must have an even length: ${raw}`);
  }
  if (!HEX_PATTERN.test(digits)) {
    throw new Error(`topic contains non-hex characters: ${raw}`);
  }
  return `0x${digits.padEnd(TOPIC_HEX_LENGTH, "0")}`;
}

export function normalizeTopics(raws: string[]): TopicValue[] {
  if (raws.length === 0) {
    return [];
  }
  if (raws.length > MAX_POSITIONS) {
    throw new Error(`eth_getLogs accepts at most 4 topic positions, got ${raws.length}`);
  }
  return raws.map(normalizeTopic);
}

export function describeTopic(topic: TopicValue): string {
  if (topic === null) {
    return "*";
  }
  return `${topic.slice(0, 10)}..`;
}
