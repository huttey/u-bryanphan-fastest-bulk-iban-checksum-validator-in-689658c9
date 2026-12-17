# Fastest bulk IBAN checksum validator

[![make.fun](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![rank](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/huttey/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![reward](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/huttey/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)

Bounty: https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9

Validates each input line as an IBAN: spaces stripped, letters upper-cased,
`^[A-Z]{2}\d{2}[A-Z0-9]+$`, length 15-34, and the rotated value
(first four characters moved to the end, letters as 10-35) congruent to
1 mod 97. Lines whose first two stripped characters are not both ASCII
letters answer `XX INVALID`; the rest answer `CC VALID` or `CC INVALID`.

Approach: one byte-level pass over the input buffer — no per-line string
decoding, splitting, or regex. The mod-97 remainder of the part after the
check digits is accumulated while scanning; the first four characters are
folded in at end of line. Lines whose outcome is already decided (pattern
broken or over-length) skip straight to the next newline. Answers are
written as bytes into a preallocated buffer and flushed with a single write.

Run: `node main.ts` (Node 22, standard library only). Reads the only `.in`
file in `MAKEFUN_INPUT_DIR` (default `/input`) and writes the matching
`.out` file to `MAKEFUN_OUTPUT_DIR` (default `/output`).

Referral: https://make.fun/r/rsq9xkyh
