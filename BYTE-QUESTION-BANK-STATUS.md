# BYTE question-bank status

This report describes the current question source. Run `node question-bank-audit.cjs` to reproduce the deterministic audit.

## Current practice bank

BYTE currently has **8 practice subjects**:
- Binary basics and addition
- Binary shifts
- Hexadecimal
- Python
- Data representation
- Logic gates
- Algorithms
- Networks and security

The existing runtime generator remains in use. It produces 300 question draws per subject, with questions now assigned to separate Year 7, 8, 9, 10 and 11 groups. Years 7 and 8 use the introductory band, Years 9 and 10 use the developing band, and Year 11 uses the GCSE practice band. Exact duplicate prompt-and-answer pairs are removed from practice sessions.

The bank is procedural rather than a statically authored question set. Numeric examples vary at runtime. The audit reports draws and unique prompt-and-answer pairs separately and does not describe generated variations as individually authored questions.

## Scope

BYTE is a **practice website**, not a lesson platform. The Learn navigation and lesson pages have been removed. The main routes are Practice, Timed quiz, Review, Games, progress, saves and number/Python tools.

Timed quizzes now ask for an exact year group and draw only from that year's question pool. This is a year-level grouping of the current BYTE question source, not a claim that every question has been checked against a named exam-board specification.

The arcade now contains four themed games: BYTE City Tycoon, Dungeon of Logic, Galactic Rescue and Neon Racing Manager. Every game draws questions from the existing Python, binary or hexadecimal bank, and each game has its own subject and Year 7–11 selectors. Game progress is stored in the existing encrypted BYTE save data.

## Audit limitations

The audit checks question availability, duplicates, missing answers and missing explanations. It does not prove that every generated prompt is a unique authored question or that all source material has been externally mapped to a particular exam board. Continue improving question clarity and year-level suitability based on student feedback.
