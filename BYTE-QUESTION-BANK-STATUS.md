# BYTE question-bank status

The practice site now has thirteen subject areas and generates questions separately for Years 7–11. Year 7 binary is restricted to four-bit values (0–15). Eight-bit binary is introduced in Year 8.

## Subject coverage

- Binary, binary shifts, hexadecimal, Python, data representation, logic gates, algorithms and networks.
- Computer systems, data storage, cyber security, databases/SQL and impacts of technology.

Years 10–11 are being aligned to AQA GCSE Computer Science (8525), with Python as the programming language. Years 7–9 use a suggested Key Stage 3 progression.

## Important quality limitation

The question bank is still procedurally generated. A 50- or 100-question draw count is not the same as 50 or 100 distinct questions. Some current topics still have a small number of unique prompt-and-answer combinations, particularly fixed-definition topics such as networks, logic and the newly added theory categories. These pools need more individually varied, teacher-reviewed questions before BYTE should be described as a complete or fully adequate revision resource.

The generator has been executed across all thirteen subjects and all five year groups during this update. That exposed and fixed two runtime errors: helper functions used by the exported builder were out of scope, and two Year 8 question templates referenced an undefined variable. The updated automated smoke tests cover all thirteen subject IDs, each year group, and the Year 7 four-bit restriction. The full Node test suite still needs to be run in a local checkout or CI environment.

## Curriculum references

- [AQA GCSE Computer Science (8525)](https://www.aqa.org.uk/subjects/computer-science/gcse/computer-science-8525/specification)
- [AQA subject content](https://www.aqa.org.uk/subjects/computer-science/gcse/computer-science-8525/specification/subject-content)
- [DfE Key Stage 3 computing programme of study](https://www.gov.uk/government/publications/national-curriculum-in-england-computing-programmes-of-study/national-curriculum-in-england-computing-programmes-of-study)
