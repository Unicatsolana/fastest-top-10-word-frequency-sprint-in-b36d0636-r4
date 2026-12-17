# Candidates (entry 4)

Bounty: Fastest Top-10 Word Frequency Sprint in Node
(`u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636`), paid 3.
Scoring is least CPU net of a null entry, fresh process per test, 1 CPU.
Board at build time (dev phase, metrics withheld for the paid places):
rank 1-3 `cpu_us: 0` ("< 10 ms"), rank 10 `cpu_us: 18300`, our entry 3
rank 54 `cpu_us: 51700`, score 100, passed 4/4. The paid cutoff number is
not published, so no local number is claimed as a rank prediction; entry 4
exists to get a new board number and iterate from it.

## What changed vs entry 3

Entry 3 scanned bytes, then packed the first 8 bytes of each word with
eight loads and shifts, probed a stride-4 interleaved table, and kept
short-word counters. Local cold profiling (fresh process, pinned to one
core, net of a null entry, min over interleaved reps) showed the packing
loads, the interleaved probe stride, and hot-loop native calls costing
more than the scan itself. Variants measured on the same 9 synthetic
datasets mimicking the hidden tests in RULES.txt:

- Structure-of-arrays table (key / second chunk / length+count in separate
  `Int32Array`s) with entry 3's byte packing: faster than entry 3 on every
  set.
- `Buffer.compare` in the probe loop for long words: much slower cold
  (deoptimization); byte-loop verification kept.
- Map + regex match, tiny code: far slower.
- Smaller tables (`n/16`, `n/24`): restart on many-distinct inputs ate the
  cache gains; `n/8` cap kept.
- 5-bit packed key built during the scan (entry 4): fastest overall,
  roughly a quarter under entry 3 in total cold net CPU across the 9 sets
  on this machine, with the largest gains on many-distinct, tie-heavy, and
  prose sets. Short-word direct counters and a preallocated distinct list
  are kept from entry 3.

Local numbers are an iteration tool only; the board is the evidence.
