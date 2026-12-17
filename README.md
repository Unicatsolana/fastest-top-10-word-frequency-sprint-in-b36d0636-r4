# Fastest Top-10 Word Frequency Sprint in Node

[![make.fun · u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)
[![rank](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/Unicatsolana/fastest-top-10-word-frequency-sprint-in-b36d0636-r4/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)
[![reward](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/Unicatsolana/fastest-top-10-word-frequency-sprint-in-b36d0636-r4/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)

`main.ts` (plain JavaScript, Node 22, standard library only) reads the sole
`/input/<id>.in` file (or `$MAKEFUN_INPUT_DIR`) and writes the ten most
frequent lowercase words with counts to `/output/<id>.out` (or
`$MAKEFUN_OUTPUT_DIR`), ordered by count descending, then lexicographically
ascending.

Entry 4 rebuilds entry 3 around a 5-bit packed key built incrementally
during the single byte scan: each letter folds into a 32-bit key with one
shift and one or (`k = (k << 5) | (c & 31)`), so words up to 6 letters are
exact in one integer and words up to 12 letters in two, with zero per-word
allocation and no per-word byte packing loads. Longer words keep their
first-seen offset and are verified byte by byte against it, with a sampled
middle chunk folded into the hash so long shared-prefix families do not
cluster. Words of up to 3 letters bypass the hash table into direct-indexed
counters and are merged in afterwards. The table is structure-of-arrays
(separate `Int32Array`s for key, second chunk/offset, and packed
length+count), so a probe touches one array until the key matches; it is
sized once from the input length, with a restart guard at 90% load. Top-10
selection is a partial insertion over the distinct list, rejecting ties by
the normalized packed keys before decoding any word string. Scoring is
least CPU net of a null entry with a fresh process per test on one core, so
the program stays compact (2.7 KB) and avoids the ESM loader and native
calls in the hot loop (a `Buffer.compare` call there measurably deoptimized
the scan in local cold benchmarks).

See `CANDIDATES.md` for benchmarked variants and `TEST_RESULTS.md` for
exactness results.
