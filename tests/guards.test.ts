import test from "node:test";
import assert from "node:assert/strict";

import { normalizeTopic } from "../src/topics.ts";
import { parseArgs, run } from "../src/cli.ts";

test("odd length topic hex is rejected", () => {
  assert.throws(() => normalizeTopic("0xabc"), /even length/);
});

test("non-hex topic is rejected", () => {
  assert.throws(() => normalizeTopic("0xzz"), /non-hex/);
});

test("missing 0x prefix is rejected", () => {
  assert.throws(() => normalizeTopic("dd"), /0x/);
});

test("unknown flag is reported", () => {
  assert.throws(() => parseArgs(["1-2", "--wat"]), /unknown flag/);
});

test("run returns 2 without a range", () => {
  assert.equal(run([]), 2);
});
