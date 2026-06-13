# evfilter-cli

eth_getLogs takes a block window, not a whole chain. This turns one window and a
short topic list into a set of chunked filter objects.

    node --experimental-strip-types src/cli.ts 18000000-18001000 --topic 0xdd --window 250

One JSON filter per line, each spanning at most `--window` blocks. Add `--json`
for a single array, `--address 0x...` to pin a contract.

Topic notes: short hex is right-padded to 32 bytes, `*` holds a wildcard
position, at most four positions are accepted.

    node --test --experimental-strip-types tests/

MIT, see LICENSE.
