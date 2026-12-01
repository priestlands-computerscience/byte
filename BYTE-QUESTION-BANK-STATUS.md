# BYTE question-bank status

This report describes the current question source. Run `node question-bank-audit.cjs` to reproduce the deterministic audit.

## Current practice bank

BYTE has eight practice subjects: binary basics and addition, binary shifts, hexadecimal, Python, data representation, logic gates, algorithms, and networks and security.

The question generator now creates separate question pools for each exact year from 7 to 11. Each subject contains 50 draws for Years 7–10 and 100 draws for Year 11. The year pools use different content and difficulty, rather than splitting one shared beginner/intermediate/advanced pool across multiple years. Exact duplicate prompt-and-answer pairs are removed from practice sessions.

Year 7 is deliberately introductory. Binary practice uses four-bit values from 0 to 15 and does not require eight-bit conversion or addition. Eight-bit binary is introduced in Year 8, with more involved conversion and operations in Year 9 and GCSE-style number representation in Years 10–11.

The curriculum sequence is documented in [BYTE-CURRICULUM-MAP.md](BYTE-CURRICULUM-MAP.md). The Department for Education specifies Key Stage 3 and Key Stage 4 expectations, not an exact statutory topic list for every individual year. BYTE's year-by-year breakdown is an intended progression and should be adapted to the school's own scheme of work.

## Fixes in this update

- Replaced the shared year-band question generation with year-specific question generation across all eight subjects.
- Added a five-year subject progression covering binary, shifts, hexadecimal, Python, data representation, logic, algorithms, and networks/security.
- Updated question metadata to describe the actual curriculum focus for each year.
- Fixed save validation so attempts are checked against the subject name rather than assuming the first curriculum-focus array contains subject names.
- Corrected the Year 10 negative two's-complement example so it never generates negative zero.

## Scope and limitations

BYTE is a practice website, not a lesson platform. Timed quizzes already select questions from the chosen exact year group. The arcade games continue to use the shared subject question source and their existing year selectors.

The bank is procedural rather than a statically authored set of 2,400 distinct questions. Its draw counts are not a claim that every draw is a unique authored question. The audit checks availability, duplicate prompt-and-answer pairs, missing answers and missing explanations. It does not replace teacher review or guarantee alignment to a particular exam board. BYTE currently uses broad GCSE foundations and exam-style practice; it is not presented as a complete OCR, AQA or other exam-board question bank.
