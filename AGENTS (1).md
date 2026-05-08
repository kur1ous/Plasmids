# AGENTS.md — Plasmid Learning Suite

## Project overview

This is an interactive biology education web app teaching students about plasmids and genetic cloning. It consists of two standalone tools built in vanilla HTML, CSS, and JavaScript (no frameworks, no build step). The app targets high school biology students (SBI4U level) and uses game mechanics to reinforce lab concepts.

The two tools are:

1. **Save the Patient** — a narrative multiple-choice game where the student clones human growth hormone to treat a patient with growth hormone deficiency. Six steps walk through the full cloning pipeline with scored feedback.

2. **Plasmid Builder + Cloning Simulator** — a two-phase interactive tool. Phase 1 is a drag-and-drop circular plasmid builder. Phase 2 is a six-step cloning pipeline with a petri dish blue-white screening interaction.

---

## File structure

```
/
├── index.html              # Landing page — links to both tools
├── save-the-patient.html   # Narrative game
├── plasmid-builder.html    # Plasmid builder + cloning simulator
├── restriction-enzyme.html # NEW — animated restriction enzyme module (see below)
├── css/
│   └── shared.css          # Shared design tokens, resets, component styles
└── js/
    ├── save-the-patient.js
    ├── plasmid-builder.js
    └── restriction-enzyme.js  # NEW
```

---

## Design system

Use these consistently across all files. Do not introduce a CSS framework.

**Colors (semantic)**
- Background primary: `#ffffff` (light) / `#1a1a18` (dark)
- Background secondary: `#f5f4ef` (light) / `#242420` (dark)
- Text primary: `#1a1a18` (light) / `#e8e6de` (dark)
- Text secondary: `#5f5e5a` (light) / `#9c9a92` (dark)
- Border subtle: `rgba(0,0,0,0.12)` (light) / `rgba(255,255,255,0.1)` (dark)

**Category colors (used for plasmid components)**
- Origin of replication: `#378ADD`
- Antibiotic resistance: `#1D9E75`
- Promoter: `#BA7517`
- MCS / restriction site: `#D85A30`
- lacZ reporter: `#7F77DD`

**Typography**
- Font: system-ui, -apple-system, sans-serif
- Base: 15px / 1.6 line height
- Labels: 12px uppercase, 0.05em letter-spacing
- Code/sequences: monospace, 13px

**Spacing**: 8px base unit. Use multiples: 8, 12, 16, 24, 32, 48px.

**Border radius**: 8px default, 12px for cards, 999px for pills.

**No shadows, no gradients** (except the one permitted use in the restriction enzyme animation — see below).

---

## Existing tools — reference implementation

### Save the Patient (`save-the-patient.html`)

**State shape**
```js
{
  currentStep: 0,       // 0–5
  score: 0,             // increments by 100 per correct answer
  answered: false       // prevents double-clicking
}
```

**Steps array** — each step has: `label`, `title`, `text`, `choices[]` (each with `text` and `correct: bool`), `feedback_correct`, `feedback_wrong`, `term`.

**Steps in order:**
1. Identify the gene of interest (HGH)
2. Restriction enzyme digestion
3. DNA ligase ligation
4. Electroporation / transformation
5. Blue-white screening — pick white colonies
6. Transcription → Translation → protein

**UI behaviour**
- Shuffle choice order on render using `[...choices].sort(() => Math.random() - 0.5)`
- On answer: disable all buttons, mark correct green, mark wrong red, show feedback paragraph
- Progress dots at top: done = teal, active = blue, future = gray
- End screen: show emoji + outcome message based on score percentage, list all key terms covered as pills

---

### Plasmid Builder (`plasmid-builder.html`)

**Phase 1 — Circular plasmid SVG builder**

The plasmid is drawn as an SVG circle (cx=150, cy=150, r=95) with five arc segments. Each segment occupies 64° centred on these angles:

| Component | Angle |
|-----------|-------|
| Origin of replication | 270° |
| Antibiotic resistance | 18° |
| Promoter | 90° |
| MCS | 162° |
| lacZ | 234° |

**Slot interaction**: User clicks a component chip in the sidebar, then clicks the matching arc slot on the SVG. Wrong slot = error message (no penalty, retry allowed). Correct placement = arc fills with component colour, chip greys out. All 5 placed → Phase 2 unlocks.

**Phase 2 — Pipeline steps**

Six steps displayed as a horizontal tab strip. Steps unlock sequentially. Each step is a question + answer interaction. Step 5 (blue-white screening) is a petri dish: render 9 circular colonies (5 white = recombinant, 4 blue = empty plasmid), user clicks to select white ones then submits.

**Pipeline steps in order:**
1. Digestion — restriction enzyme question
2. Ligation — DNA ligase question
3. Transformation — heat shock / electroporation question
4. Selection — antibiotic resistance question
5. Blue-white screening — petri dish click interaction
6. Expression — transcription → translation question

---

## NEW feature to build: Animated restriction enzyme module

**File**: `restriction-enzyme.html` + `js/restriction-enzyme.js`

This is a self-contained interactive animation teaching how restriction enzymes recognise palindromic sequences and cut DNA to produce sticky ends. It should be linkable from both the plasmid builder (after the MCS component is placed) and from the main index.

### What to build

#### 1. DNA strand display

Render a double-stranded DNA sequence as two horizontal rows of nucleotide boxes. Each box is ~32×32px, monospace font, with a coloured background by base: A=#5DCAA5, T=#F0997B, G=#378ADD, C=#7F77DD (light fills, darker text from same ramp).

The sequence to use by default is the EcoRI recognition site embedded in a longer strand:

```
5'— C  A  T  G [G  A  A  T  T  C] G  T  A  C —3'
3'— G  T  A  C [C  T  T  A  A  G] C  A  T  G —5'
```

Brackets indicate the recognition site. The complementary strand reads 3'→5' and is displayed below, reversed (CTTAAG on the bottom). Both strands scroll together.

Users can also choose from a dropdown: EcoRI (GAATTC), BamHI (GGATCC), HindIII (AAGCTT). Switching enzyme updates the sequence and resets the animation.

#### 2. Animation sequence

Trigger with a "Cut DNA" button. The animation has four phases, each separated by a short pause (400ms):

**Phase 1 — Recognition (0–800ms)**
The recognition site boxes pulse with a highlight ring (use CSS `outline` animation, not box-shadow). An enzyme shape slides in from above and docks over the recognition site. The enzyme is a simple rounded rectangle (60×40px) in a warm amber colour with the enzyme name as a label. Animate using CSS `@keyframes` on `transform: translateY`.

**Phase 2 — Binding (800–1400ms)**
The enzyme settles. The recognition site boxes change background to a slightly warmer tint to indicate binding. Display a small tooltip/label: "Enzyme recognises palindrome."

**Phase 3 — Cutting (1400–2200ms)**
Animate a cut. On the top strand, a vertical gap opens between position 1 and 2 of the recognition site (between G and A in GAATTC). On the bottom strand, the gap opens between position 5 and 6 (between A and G in CTTAAG — the staggered cut). Implement this by animating `margin-right` or `gap` on the nucleotide boxes to open space, then drawing a dashed vertical line in the gap. The enzyme shape splits into two halves (left piece slides left, right piece slides right) using `transform: translateX`.

**Phase 4 — Sticky ends revealed (2200–3000ms)**
The two DNA fragments visually separate — left fragment slides left by 20px, right fragment slides right by 20px, both using `transform: translateX` with a smooth ease. The overhanging single-stranded bases (AATT on top, TTAA on bottom) are highlighted in coral/orange. A label appears below: "Sticky ends — complementary overhangs allow annealing." The enzyme halves fade out.

**Reset button** restores initial state instantly (no animation).

#### 3. Educational annotations

Below the animation canvas, show a two-column info panel:
- Left: "What just happened?" — a short plain-English paragraph explaining the cut, updated per phase
- Right: "Key terms" — pills for: Palindrome, Restriction site, Sticky ends, Staggered cut

#### 4. Try it yourself — interactive mode

After the animation completes, show an input field: "Enter your own 6-base sequence." On submit, check if it is a palindrome (reverse complement equals original). If yes, show "This is a palindromic sequence — a restriction enzyme could recognise it!" with a simple highlight. If no, show "Not palindromic — restriction enzymes need sequences that read the same on both strands."

Reverse complement logic:
```js
function reverseComplement(seq) {
  const comp = {A:'T', T:'A', G:'C', C:'G'};
  return seq.toUpperCase().split('').reverse().map(b => comp[b] || '?').join('');
}
function isPalindrome(seq) {
  return seq.toUpperCase() === reverseComplement(seq);
}
```

---

## Integration points

- `plasmid-builder.html`: After the user places the MCS component on the plasmid, show a small callout: "Want to see how restriction enzymes work?" with a link to `restriction-enzyme.html`.
- `index.html`: Add a third card for the restriction enzyme module alongside the existing two tools.
- `save-the-patient.html`: After Step 2 (digestion) feedback is shown, add a subtle "Learn more → Restriction enzyme animation" link.

---

## Biology accuracy requirements

All content must align with these facts from the source material:

- Plasmids are small circular extrachromosomal DNA molecules that replicate independently from the host
- The origin of replication controls copy number and signals where replication begins
- Restriction enzymes recognise **palindromic** sequences and cut at **staggered** locations producing **sticky ends**
- Common restriction enzymes: EcoRI, BamHI, XcmI, HindIII — all cut within the Multiple Cloning Site (MCS)
- DNA ligase forms phosphodiester bonds to join fragments
- Transformation = uptake of foreign DNA; electroporation uses electric pulses to create pores
- The promoter is upstream of the inserted gene; RNA polymerase binds here to begin transcription
- Blue-white screening: intact lacZ → blue colony (empty plasmid); disrupted lacZ → white colony (recombinant)
- Recombinant DNA is composed of fragments from two or more sources
- Real-world example: HGH cloned into plasmid → produced in bacteria → safe medicine for growth-deficient children

Do not introduce biological inaccuracies for the sake of simplification. If something needs simplifying, omit detail rather than state something incorrect.

---

## Code style

- Vanilla JS only — no React, Vue, jQuery, or other frameworks
- No build tools — files must work when opened directly in a browser or served from any static host
- All animation via CSS `@keyframes` and `transition` — no JS animation loops (no `requestAnimationFrame` for visual effects)
- Respect `prefers-reduced-motion`: wrap all `@keyframes` blocks in `@media (prefers-reduced-motion: no-preference)`
- Dark mode: use `@media (prefers-color-scheme: dark)` — do not require a toggle (though one is a nice-to-have)
- No inline event handlers in HTML (no `onclick="..."`) — attach all listeners in JS
- Keep each JS file under 300 lines; split into clearly named functions
- Comment each major function with a one-line description

---

## Acceptance criteria

### Restriction enzyme module
- [ ] EcoRI, BamHI, HindIII selectable from dropdown
- [ ] Animation plays through all 4 phases on "Cut DNA" click
- [ ] Staggered cut is visually distinct from a blunt cut (gap opens at different positions on each strand)
- [ ] Sticky ends are highlighted and labelled after cut
- [ ] Reset restores original state
- [ ] Palindrome checker works correctly for all 4 standard bases
- [ ] Annotations update per animation phase
- [ ] Works without JavaScript errors in Chrome, Firefox, Safari

### Integration
- [ ] Link from plasmid builder MCS component to restriction enzyme module
- [ ] Link from save-the-patient Step 2 feedback to restriction enzyme module
- [ ] Index page lists all three tools

### General
- [ ] No hardcoded colours outside `shared.css` design tokens
- [ ] All interactive elements keyboard-accessible (Tab + Enter/Space)
- [ ] Passes basic biology accuracy check against the facts listed above
