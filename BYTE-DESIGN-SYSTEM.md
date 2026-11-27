# BYTE interface notes

## Direction

A quiet monochrome study workspace with clear text, compact controls and translucent surfaces used only for grouped content. Dark mode is the default; light mode keeps the original neutral paper palette.

## Tokens and components

- **Backgrounds:** light paper `#e8e9e7`; dark canvas `#141715`.
- **Surfaces:** light translucent white; dark translucent charcoal `rgba(42,50,45,.72)`. Reduce-transparency mode removes blur and uses opaque fills.
- **Blur:** 14 px on light panels; 16 px on dark panels and the sticky header.
- **Edges and depth:** 1 px low-contrast border, restrained outer shadow and a subtle inset highlight; no large decorative glow.
- **Typography:** DM Sans for reading and controls, DM Mono for labels and code. Atkinson Hyperlegible is the optional dyslexia-friendly face; system sans and Georgia serif are fallbacks/options.
- **Spacing:** existing 7, 9, 13, 16, 22 and 34 px steps; question controls stay grouped with the prompt and feedback.
- **Buttons:** 43 px minimum height, neutral outline for secondary actions, high-contrast filled primary action.
- **Cards:** glass panels for question, game and progress groups; plain text hierarchy and tables remain unboxed where a panel adds no value.
- **Navigation:** labelled links in two small groups; active location uses `aria-current` and a surface tint.
- **Interactive states:** visible keyboard focus, explicit correct/incorrect text, and reduced-motion support that follows the OS or the saved setting.

## Reference inspection

- [Glassmorphism.com](https://glassmorphism.com/) redirects to Hype4's generator. Its controls and generated CSS demonstrate adjustable blur, translucent fill, a fine border, layered shadow and inset edge highlights. BYTE uses a more opaque fill to protect text contrast.
- [UIverse](https://uiverse.io/) presents reusable component examples and categories for cards, forms, glass styles and dark mode. BYTE uses the idea of consistent component states and surface levels, without copying a component layout.


## Arcade games

The Games route presents four themed arcade experiences: BYTE City Tycoon, Dungeon of Logic, Galactic Rescue and Neon Racing Manager. Every game includes independent question-subject and year-group selectors for Python, binary and hexadecimal practice. Game state reuses the existing saved game-progress fields so the encrypted save format remains compatible.
