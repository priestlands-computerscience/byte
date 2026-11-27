# BYTE question source report

## Source

BYTE uses the original procedural question generator imported from the user's previous BYTE project. The source contains 8 subject categories and generates 100 question draws at each of three broad difficulty levels, for 300 generated draws per subject and 2,400 across all subjects.

The question bank is still procedural. It is not a static collection of individually authored question records.

## Current year-group mapping

The application now splits the original three levels into five selectable year groups without increasing the total number of generated question draws:

| Original difficulty | Application year groups | Draws per year group |
|---|---|---:|
| Beginner | Year 7 and Year 8 | 50 each |
| Intermediate | Year 9 and Year 10 | 50 each |
| Advanced | Year 11 | 100 |

The question generator has been adjusted to use smaller, more approachable examples for the lower levels. The timed quiz now filters the bank by the exact selected year group, so it cannot accidentally mix Year 7 questions with Year 11 questions.

This is a broad progression based on the existing BYTE levels. It has not been checked against a named exam-board specification or a school-specific scheme of work.

## Duplicate handling

The app removes exact repeated prompt-and-answer pairs from practice sessions. Some subjects have smaller unique pools because their original generator uses a limited set of templates. The audit reports draws and unique prompt-answer pairs separately.

Run `node question-bank-audit.cjs` for the current per-subject and per-year breakdown. Generated numeric variations are not described as individually authored questions.

## Assets

The original question generator does not reference external question images or diagrams.
