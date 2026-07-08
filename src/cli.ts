import { pathToFileURL } from "node:url";

import { buildFilters, normalizeAddress, summarize } from "./filter.ts";
import { parseRange } from "./range.ts";
import { normalizeTopics } from "./topics.ts";

const USAGE = [
  "usage: evfilter <from-to> [--topic 0x..] [--address 0x..] [--window N] [--json]",
  "",
  "  <from-to>   block window, e.g. 18000000-18001000 or a single block",
  "  --topic     topic0..topic3 position; short hex is padded, * is a wildcard",
  "  --address   restrict to a contract address, repeatable",
  "  --window    max blocks per filter (default 1000)",
  "  --json      print one JSON array instead of JSON lines",
].join("\n");

export type CliOptions = {
  range: string;
  topics: string[];
  addresses: string[];
  window: number;
  json: boolean;
  help: boolean;
};

function describeError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function requireValue(argv: string[], index: number, flag: string): string {
  const value = argv[index + 1];
  if (value === undefined || value.startsWith("--")) {
    throw new Error(`${flag} needs a value`);
  }
  return value;
}

function parseWindow(raw: string): number {
  const value = raw.trim();
  if (!/^\d+$/.test(value) || Number(value) < 1) {
    throw new Error(`window must be a positive integer: ${raw}`);
  }
  return Number(value);
}

export function parseArgs(argv: string[]): CliOptions {
  const options: CliOptions = {
    range: "",
    topics: [],
    addresses: [],
    window: 1000,
    json: false,
    help: false,
  };
  const positional: string[] = [];
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--help" || arg === "-h") {
      options.help = true;
      continue;
    }
    if (arg === "--json") {
      options.json = true;
      continue;
    }
    if (arg === "--topic") {
      options.topics.push(requireValue(argv, index, arg));
      index += 1;
      continue;
    }
    if (arg === "--address") {
      options.addresses.push(requireValue(argv, index, arg));
      index += 1;
      continue;
    }
    if (arg === "--window") {
      options.window = parseWindow(requireValue(argv, index, arg));
      index += 1;
      continue;
    }
    if (arg.startsWith("-")) {
      throw new Error(`unknown flag: ${arg}`);
    }
    positional.push(arg);
  }
  if (positional.length > 1) {
    throw new Error(`expected one block range, got ${positional.length}`);
  }
  options.range = positional[0] ?? "";
  return options;
}

export function run(argv: string[]): number {
  let options: CliOptions;
  try {
    options = parseArgs(argv);
  } catch (error) {
    process.stderr.write(`evfilter: ${describeError(error)}\n`);
    return 1;
  }
  if (options.help || options.range === "") {
    process.stdout.write(`${USAGE}\n`);
    return options.help ? 0 : 2;
  }
  try {
    const range = parseRange(options.range);
    const filters = buildFilters(range, {
      window: options.window,
      address: options.addresses.map(normalizeAddress),
      topics: normalizeTopics(options.topics),
    });
    if (options.json) {
      process.stdout.write(`${JSON.stringify(filters, null, 2)}\n`);
    } else {
      process.stdout.write(`${filters.map((filter) => JSON.stringify(filter)).join("\n")}\n`);
    }
    process.stderr.write(`${summarize(range, filters, options.window)}\n`);
    return 0;
  } catch (error) {
    process.stderr.write(`evfilter: ${describeError(error)}\n`);
    return 1;
  }
}

const entry = process.argv[1];
if (entry !== undefined && import.meta.url === pathToFileURL(entry).href) {
  process.exitCode = run(process.argv.slice(2));
}
