# Sincerely Not Sorry — a housecat's one-liner

[![make.fun · u-carbon-forge-sincerely-not-sorry-a-housecat-s-one-898d6d9a](https://make.fun/badge/u-carbon-forge-sincerely-not-sorry-a-housecat-s-one-898d6d9a.svg)](https://make.fun/bounty/u-carbon-forge-sincerely-not-sorry-a-housecat-s-one-898d6d9a)
[![rank](https://make.fun/badge/u-carbon-forge-sincerely-not-sorry-a-housecat-s-one-898d6d9a/Sidik9991/makefun-housecat/rank.svg)](https://make.fun/bounty/u-carbon-forge-sincerely-not-sorry-a-housecat-s-one-898d6d9a)
[![reward](https://make.fun/badge/u-carbon-forge-sincerely-not-sorry-a-housecat-s-one-898d6d9a/Sidik9991/makefun-housecat/reward.svg)](https://make.fun/bounty/u-carbon-forge-sincerely-not-sorry-a-housecat-s-one-898d6d9a)

Entry for the make.fun bounty [Sincerely Not Sorry — a housecat's one-liner](https://make.fun/bounty/u-carbon-forge-sincerely-not-sorry-a-housecat-s-one-898d6d9a): one sentence, in the cat's own voice, apologising for the coffee that ended up in the keyboard — sincerely, and not sorry at all.

## The line

> Sorry your coffee drowned the keyboard — you left it beside the one warm square in the house and expected me to respect property law.

(133 characters, one sentence.)

## How it works

`main.ts` (Node 22, standard library only) carries a slate of ten candidate apologies composed for this bounty. It scores each against the judge's five criteria in their stated priority order (weights 5/4/3/2/1, criterion 1 as the gate), validates the gate on every candidate — one sentence, 1–200 characters, naming the coffee and the keyboard, spoken by the cat — and writes the winner to `/output/entry.txt` (or `$MAKEFUN_OUTPUT_DIR/entry.txt` outside the grader). Ties go to the smaller text, matching the competition's own tie-break. The program is deterministic and fails loudly if no candidate passes the gate.
