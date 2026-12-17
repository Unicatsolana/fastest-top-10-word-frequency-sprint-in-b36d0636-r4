# Test results (entry 4)

Entry: `main.ts` (plain JavaScript, Node 22 stdlib only, `require('fs')`).
Reads `$MAKEFUN_INPUT_DIR/<id>.in` (fallback `/input`), writes
`$MAKEFUN_OUTPUT_DIR/<id>.out` (fallback `/output`).

## Exactness: 377 pass, 0 fail

End-to-end (fresh process per case) against a naive reference
(regex match + Map + full sort, count desc then lexicographic asc), using
`bench/test.mjs`:

- Public examples ex1-brief, ex2-edges, ex3-few, p1-practice: byte-equal to
  the kit's `examples/reference/*.out`.
- 9 synthetic datasets mimicking the hidden tests (prose, one-line,
  whitespace runs, 88k distinct, 38.4k-way tie, huge counts, 702 short
  words, long-word families, practice).
- Edges: empty input, whitespace-only, one word at EOF, fewer than 10
  distinct, `constructor`, prefix words, tie at 10th place both orders,
  word lengths 1-20 at EOF, CRLF / lone CR / tabs, counts past 65,535,
  long shared-prefix words (up to 3,000 letters), and seeded fuzz
  including long-word fuzz.
