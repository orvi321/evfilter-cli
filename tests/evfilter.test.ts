import test from "node:test";
import assert from "node:assert/strict";

import { normalizeTopic, normalizeTopics } from "../src/topics.ts";
import { chunkRange, parseRange, spanSize } from "../src/range.ts";
import { buildFilters, normalizeAddress } from "../src/filter.ts";
import { parseArgs } from "../src/cli.ts";

test("short topic hex is padded to 32 bytes", () => {
  assert.equal(normalizeTopic("0xdd"), "0x" + "dd" + "0".repeat(62));
});

test("wildcard topic becomes null", () => {
  assert.equal(normalizeTopic("*"), null);
  assert.deepEqual(normalizeTopics([]), []);
});

test("topic count is capped at four", () => {
  assert.throws(
    () => normalizeTopics(["0x01", "0x02", "0x03", "0x04", "0x05"]),
    /at most 4/,
  );
});

test("range parsing keeps inclusive bounds", () => {
  const range = parseRange("18000000-18001000");
  assert.equal(range.fromBlock, 18000000);
  assert.equal(range.toBlock, 18001000);
  assert.equal(spanSize(range), 1001);
});

test("single block spec collapses to one block", () => {
  assert.deepEqual(parseRange("42"), { fromBlock: 42, toBlock: 42 });
});

test("chunking never exceeds the window", () => {
  const chunks = chunkRange({ fromBlock: 10, toBlock: 25 }, 5);
  assert.deepEqual(
    chunks.map((chunk) => spanSize(chunk)),
    [5, 5, 5, 1],
  );
  assert.equal(chunks[chunks.length - 1].toBlock, 25);
});

test("inverted range is rejected", () => {
  assert.throws(() => parseRange("20-10"), /end before start/);
});

test("filters carry hex block numbers and addresses", () => {
  const range = parseRange("16-20");
  const filters = buildFilters(range, {
    window: 3,
    address: [normalizeAddress("0x" + "ab".repeat(20))],
    topics: normalizeTopics(["0xdd", "*"]),
  });
  assert.equal(filters.length, 2);
  assert.equal(filters[0].fromBlock, "0x10");
  assert.equal(filters[0].toBlock, "0x12");
  assert.equal(filters[1].toBlock, "0x14");
  assert.equal(filters[0].address?.length, 1);
  assert.equal(filters[0].topics[1], null);
});

test("filters omit the address key when unused", () => {
  const filters = buildFilters(parseRange("1-2"), { window: 10, address: [], topics: [] });
  assert.equal("address" in filters[0], false);
  assert.deepEqual(filters[0].topics, []);
});

test("bad address and window are rejected", () => {
  assert.throws(() => normalizeAddress("0x1234"), /20-byte address/);
  assert.throws(() => chunkRange({ fromBlock: 1, toBlock: 2 }, 0), /window/);
});

test("cli parses repeated flags", () => {
  const options = parseArgs([
    "100-200",
    "--topic",
    "0xaa",
    "--topic",
    "*",
    "--window",
    "50",
    "--json",
  ]);
  assert.equal(options.range, "100-200");
  assert.deepEqual(options.topics, ["0xaa", "*"]);
  assert.equal(options.window, 50);
  assert.equal(options.json, true);
});
