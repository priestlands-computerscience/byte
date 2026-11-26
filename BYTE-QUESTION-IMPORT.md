# BYTE original question import report

## Source inspected

Recursively inspected `C:\Users\dane0\Downloads\BYTE`. It contains `index.html`, `script.js`, and `styles.css`; there are no question JSON/CSV files or image/diagram files. The question source is procedural JavaScript in `script.js`.

The imported topic metadata (source lines 1-11) and question generator/bank builder (source lines 79-164) are byte-for-text equivalent after UTF-8 decoding. Tests compare these source slices to `learning-data.js`.

## Imported bank

The source defines 8 subject categories and 3 difficulty bands: Beginner (Years 7-8), Intermediate (Years 9-10), and Advanced (Year 11). It generates 100 question instances per subject and band, for 300 per subject and 2,400 instances across one complete bank build. The browser still uses the source generator to create question values; this is not a fixed archive of 2,400 authored records.

| Subject | Instances per band | Generated per bank build |
|---|---:|---:|
| Binary basics & addition | 100 | 300 |
| Binary shifts | 100 | 300 |
| Hexadecimal | 100 | 300 |
| Python | 100 | 300 |
| Data representation | 100 | 300 |
| Logic gates | 100 | 300 |
| Algorithms | 100 | 300 |
| Networks & security | 100 | 300 |
| **Total** | **800 per band** | **2,400** |

## Fidelity, duplicates and assets

- Original prompt construction, answers, explanations, topic names, level names and generation/marking rules are retained from the source generator. The app adapts `q/a/e` to its existing `prompt/answer/explanation` fields.
- The source generator intentionally reuses small pools for some categories. With deterministic seed 1234 for each level, duplicate prompt-and-answer draws across the three 100-item sets were: Binary 0; Shifts 86; Hexadecimal 0; Python 252; Data representation 3; Logic gates 258; Algorithms 264; Networks & security 282. These are repeated draws, not extra imported source questions. The generator's original duplicate-avoidance attempt limit is preserved.
- No question image or diagram assets are referenced by the source question generator. No question assets were missing.
- No files were skipped. No standalone authored question records exist to import; the source provides a generator and its templates instead.
