# BYTE games redesign

## Reference and design goal

The supplied Binary Addition Tycoon HTML is used as the progression reference, not as a visual or mechanical template to duplicate. Its useful loop is: answer a computing question, earn an in-game reward, spend the reward on a persistent improvement, and use that improvement to make further progress.

All four BYTE games use the existing question bank and exact selected year group. The question prompt and explanation come from `window.BYTE_BUILD_BANK(subject)`. The games keep their own local save records under `byte.arcade.v4`, separate from the main BYTE practice save.

## Four different game loops

- **BYTE City Tycoon**: clear wilderness with questions, select a plot, purchase different building types, answer again to upgrade buildings, grow passive income, expand the available plots and reinvest in city upgrades. Three-answer city contracts and random town events add goals and surprise rewards. Correct answers award credits and can improve the selected building.
- **Packet Panic**: select one of three network lanes, launch a wave of incoming packets, then answer questions to intercept packets. Empty-lane answers cost network integrity; streaks and upgrades improve score and resilience.
- **Dungeon of Logic**: clear a sequence of bug, treasure and boss rooms. Correct answers resolve encounters; rooms award coins, while enemies reduce health. Spend coins on armour, a blade, a lucky charm or map fragments, and use medkits to recover.
- **Circuit Crafter**: earn energy from correct answers, choose input, AND, OR and output components, then place them on the motherboard grid. The final circuit must connect the four components in the correct order using adjacent slots.

Wrong answers do not reveal the answer. They reset the streak and show the question's explanation as a hint, allowing another attempt.

## Interface and routing

The Games route lists all four games with saved level and question progress. Each game has subject and Year 7–11 selectors. Individual routes use `#game/tycoon`, `#game/blaster`, `#game/defence` and `#game/dungeon`.

The arcade uses the existing BYTE surface, typography and button tokens, with responsive layouts for its boards and shop. Lucide icons are rendered after dynamic page updates. Navigation and game cards also have CSS glyph fallbacks when the icon CDN is unavailable.

## Verification

- `tests/smoke.test.cjs` checks that the four game definitions, question-bank integration, progression handlers and responsive board styles remain present.
- `tests/arcade.browser.cjs` exercises city building, packet interception, dungeon encounters, circuit assembly and returning to the game list in Chromium.
- GitHub Actions runs JavaScript syntax checks, the question-bank audit, Node smoke tests and the Playwright browser test on pull requests.

A browser run has not yet been reported as passing in this change. Review the pull-request checks before merging, and test the layout on a phone or tablet as well as desktop.
