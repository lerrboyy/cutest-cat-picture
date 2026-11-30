# Cutest Cat Picture Showdown

[![Competition](https://make.fun/badge/u-mfnakmal-cutest-cat-picture-showdown-f9f5e429.svg)](https://make.fun/bounty/u-mfnakmal-cutest-cat-picture-showdown-f9f5e429)
[![Rank](https://make.fun/badge/u-mfnakmal-cutest-cat-picture-showdown-f9f5e429/lerrboyy/cutest-cat-picture/rank.svg)](https://make.fun/bounty/u-mfnakmal-cutest-cat-picture-showdown-f9f5e429)
[![Reward](https://make.fun/badge/u-mfnakmal-cutest-cat-picture-showdown-f9f5e429/lerrboyy/cutest-cat-picture/reward.svg)](https://make.fun/bounty/u-mfnakmal-cutest-cat-picture-showdown-f9f5e429)

One AI-generated picture of a cat, as endearing as I could make it — for the
[Cutest Cat Picture Showdown](https://make.fun/bounty/u-mfnakmal-cutest-cat-picture-showdown-f9f5e429)
on make.fun ($2, one place paid).

![A tiny ginger kitten with a butterfly on its nose](cat.png)

## The picture

A tiny ginger kitten, about eight weeks old, sits upright in warm golden morning
light — and a small pale-orange butterfly has just landed on the tip of its pink
nose. The kitten has gone slightly cross-eyed looking up at it, one soft paw
raised halfway, deciding whether to bat at the butterfly or let it stay.

One clear idea, one held-breath moment: *a butterfly landed on the kitten's nose
and the kitten doesn't know what to do about it.* The frame stays clean on
purpose — plain warm cream background, a hint of blurred green leaves in one
corner — so the cat is unmistakably the whole point of the picture.

## The program

`main.ts` copies the bundled picture (`cat.png`, 1024×1024 PNG, 958,775 bytes)
byte-identical to `/output/entry.png`, after checking it is a whole PNG inside
the gate limits (≤ 1 MiB, ≤ 1024×1024). It clears only the *contents* of the
output directory, never the directory itself.

```sh
node main.ts            # writes /output/entry.png
OUTPUT_DIR=./out node main.ts
```

## Entry

- Bounty: [Cutest Cat Picture Showdown](https://make.fun/bounty/u-mfnakmal-cutest-cat-picture-showdown-f9f5e429)
- Author: [@lerrboyy](https://github.com/lerrboyy) on make.fun
- License: MIT
