# BYTE question-bank status

This report is an honest inventory of the bank currently in the app. Run `node question-bank-audit.cjs` to reproduce the deterministic audit (seed 1234, then 1235 and 1236 for the three source bands).

## Source bank

The original BYTE project has **8 generator categories**, not the requested 12. It emits 100 draws in each of three combined year bands (Years 7–8, Years 9–10, Year 11). The application removes exact repeated prompt-and-answer draws from practice sessions.

| Original category | Years 7–8 unique | Years 9–10 unique | Year 11 unique | Unique sampled pairs |
|---|---:|---:|---:|---:|
| Binary basics & addition | 100 | 100 | 100 | 300 |
| Binary shifts | 16 | 98 | 100 | 214 |
| Hexadecimal | 100 | 100 | 100 | 300 |
| Python | 10 | 17 | 21 | 48 |
| Data representation | 99 | 100 | 98 | 297 |
| Logic gates | 14 | 14 | 14 | 42 |
| Algorithms | 12 | 12 | 12 | 36 |
| Networks & security | 6 | 6 | 6 | 18 |
| **Total** | **357** | **447** | **451** | **1,255** |

The generator produces 2,400 question draws in this audit, including **1,145 exact duplicate draws**. Prompt and answer fields were present for every draw; no explanation was missing. This is a sample of a procedural generator, not 1,255 individually authored questions.

## Requested 12-subject bank

**Individually authored questions currently present: 0.** The app still has 8 source categories and does not meet the requested minimum of 150 authored questions per subject. Binary addition is grouped with binary basics in the source. Binary subtraction, computational thinking and computer systems do not have separate source banks. Years 8 and 10 are not separately represented by the source.

No count is claimed as meeting the 1,800-question requirement. The original source generator remains intact. This limitation must be resolved by adding and reviewing real curriculum questions, not counting random number variants as authorship.
