# The World in One Day — Sunday, 29 November 2026

[![make.fun · news-image-20261129](https://make.fun/badge/news-image-20261129.svg)](https://make.fun/bounty/news-image-20261129?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261129)
[![make.fun · news-image-20261129 · rank](https://make.fun/badge/news-image-20261129/Barkie303/news-image-20261129-v1/rank.svg)](https://make.fun/bounty/news-image-20261129/leaderboard)
[![make.fun · news-image-20261129 · reward](https://make.fun/badge/news-image-20261129/Barkie303/news-image-20261129-v1/reward.svg)](https://make.fun/bounty/news-image-20261129)

A newspaper front page summing up the world news of **Sunday, 29 November 2026** — 52 sourced stories, three leads, a local-times timeline, and a 7×7 grid covering every region and beat.

## The day

- **Kunar, Afghanistan** — a blast beside a school kills 10 and wounds 110, most of them children.
- **Spain** — votes in a snap general election: 38.7 million voters, 350 seats, 176 for a majority.
- **Taiwan** — the KMT sweeps the local elections and the nuclear referendum passes 62% to 38%.

Plus the Hormuz tanker mines, the California 5.0 quake, the Davis Cup final, Black Friday's $9.7bn online, Brentford's 4-0 thrashing of Manchester United, and 44 more — every one checked against reporting published on 29 November 2026.

## How it is made

`main.ts` (Node 22, standard library only) draws the whole front page from scratch: a 1024×1024 RGB canvas, a 5×7 bitmap font, and a hand-rolled PNG encoder. No network, no clock, no randomness — two runs write byte-identical `entry.png` (44,047 bytes).

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Sources

Reuters, AP, BBC, The Hindu, The New York Times, The Guardian, India Today, NDTV, Mint, Times of India, FXLeaders, LodiScore, Sportradar, Disclosure News.
