# Authoring rules

These rules apply to every chapter in `js/content/chNN.js`. `tools/audit.mjs` checks the
measurable ones; read the others before writing a slide.

## The stage
- Every slide is a fixed 1280 x 720 stage (16:9), scaled as a whole to fit the screen.
- **Two font sizes only:** 28 px for all content, 40 px bold for the slide title. In PowerPoint
  1 px = 20/28 pt (slide 12.70 x 7.14 in), so the content is 20 pt and the title is set to 28 pt.
  Line heights 36 px and 48 px. Never set a font size. Inline math is the same size as the text.
- Visible gaps (baseline of one line to the capitals of the next), CSS variables in css/stage.css:
  kicker to title 28 px, title to body 28 px, between blocks 24 px, between list items and
  example steps 20 px, between the lines of one paragraph 16 px. A table, note or answer box gets
  8 px margins above and below (`--cap-space`), so the gaps around it look the same as around text.
- Margins: 80 px left and right, 40 px top and bottom (about 6 % of the width, like a
  PowerPoint layout). Fixed regions: kicker row, title (one line), body 1120 x 536 px
  (`App.BW` = 1120 is the width for widgets). Nothing may scroll or
  leave the stage. A slide that is too full is split into two slides; text is never shrunk.
- Content limits for one slide: at most 5 bullets; or one table of at most 7 rows with
  2 short lines; or a widget with at most 2 lines of text.

## Chapter pattern (always this order)
1. Cover (automatic): chapter title and section list. No learning-objectives slide.
2. For each section: Concept → Illustration (figure or widget) → Example. The practices stand together in 2 to 4 sessions
   of two problems (`inClass(session, problem, 2, practice(...))`), each session at the end of a section.
   The part before the review has 50 to 100 slides; one class covers about 75. Each topic has at least one worked example
   here, with every step written out. It stands after the slides that teach all it needs.
3. End block, before Homework: Summary → Key formulas → Key terms → Review questions.
4. Homework: at most 6 problems, about 55 minutes in total.
5. "Examples to review at home" (`home(topic, harder, solved(...))`): worked problems that use only what the lecture part
   teaches.

Chapter 11–12 (`js/content/ch11-12.js`, id `11-12`) is the main version for week 12. `ch11.js` and `ch12.js` are reserve
chapters (`reserve: true`): visitors see them only after the switch in **Settings**. Many slides stand in two of the three files:
change them in both. `tools/audit.mjs 11-12` works like every other chapter number.

Chapters 6 to 8 have two versions (since 2026-12-31). `App.SHORT_6_8` in `js/core.js` chooses the one that the course uses:
- `true`: two short chapters in weeks 6 and 7, `js/content/ch06-08-1.js` (id `06-08-1`) and `js/content/ch06-08-2.js` (id `06-08-2`).
  Chapters 6, 7 and 8 are reserve chapters.
- `false`: Chapters 6, 7 and 8 in weeks 6, 7 and 9. The two short chapters are reserve chapters.

The home page, the schedule in Chapter 0, the covers and the settings follow this value; only the table of weeks in `README.md`
is changed by hand. Many slides of the short chapters are copies of slides in `ch06.js`, `ch07.js` and `ch08.js`: correct an error in both.

Slide kinds: `concept`, `visual`, `example`, `practice`, `summary`, `formulas`, `terms`,
`review`, `homework` (`info` in the Course Guide). `part` is the section name.

## Compact layout (every chapter, 2026-12-24)
`pt: 16` in `registerChapter` sets the content of a chapter to 16 pt (22.4 px), and `pt: 18` to 18 pt (25.2 px); the title stays 28 pt.
All chapters use it with the blocks below. Where this part and the rules above or below it differ, this part wins.
- Text 60 : figure 40 on every slide with a figure: `colw: [652, 434]`, 24 pt between them, figures 434 px wide.
- `PB(given, find)`: the problem band. An example has a Find box. A practice has full sentences only:
  no Find box and no coloured values, so that students learn to read a problem.
- `FL(rows, o)`: numbered steps on a line, 18 px apart (14 px at least), the name level with the first line of its step; `["ans", ...]` is the green answer. No "Check" step.
  A second list on the same slide continues the numbers with `num: 3`.
  With `guide: true` (practice) students see an empty space; the steps are instructor answer steps and
  start with "Variables", or with "Read" when there are no values to list.
- A calculation has the steps "Variables", "Equation" (symbols only), "Substitute" (numbers) and "Calculate", and then the answer.
  Do not skip the equation. A step before them may rewrite the signal, for example "Cosine". If one problem needs several
  small formulas, name the steps after the quantities and write equation = numbers = result on each line.
  Slides that only rewrite or draw a signal keep their own step names.
- `DRAW(blank, done)`: empty axes for the student, the finished graph in the answer.
- A `divider` slide (dark ground, `PARTS`) stands before each part, with "Part n of N" in the kicker.
- A step that uses a ready-made formula shows the formula in the step itself: `rule(tex)` in Ch02 and Ch03 writes "Rule: ..." as the first
  line of the step. Never only a code that sends the reader to another slide (instructor, 2026-12-13). When the slide becomes too
  full, split it into two slides. The formulas of mathematics are collected on a "Key formulas" slide in the chapter review.
  The same holds for a number in a figure: the slide itself shows where it comes from.
  A formula that students have not seen needs its own derivation slide.
- `KEY(tex)`: the equation of a lesson. `DEF(rows)`: one coloured tab per quantity.
- One colour per meaning in text, equation and graph: orange `\\cH` / `.c2` = height, blue `\\cT` / `.c1` = time and
  frequency, purple `\\cS` / `.c4` = shift and phase, green `\\cR` / `.c3` = result.

## Writing
- Write so that the instructor can read the slide aloud to teach: short, complete, plain
  sentences. State the definition, how it works, the formula with every symbol named, and
  the unit.
- Direct and simple English. No metaphors, idioms, catchy phrases, rhetorical questions,
  "think about it" prompts, filler, or "in this chapter you will learn".
- One term per idea, the same term everywhere. Define every symbol on the slide where it
  is used first.
- No em dash. Use a colon, a comma or a new sentence.
- Every figure or widget has one or two plain sentences that say what it shows.

## Worked examples
Use `PB()` and `FL()` with the steps `Variables`, `Equation`, `Substitute`, `Calculate` and the green answer
(see "Compact layout"). `EX()` and the multiple-choice block `Q()` are the old look and are no longer used.
Compute every number with a script before it goes on a slide.
Practice and homework answers go in `answer: [...]` (instructor mode only).

## Math
- Inline `$...$` only for simple math: letters, numbers, operators, sub- and superscripts.
  These export to PowerPoint as editable text. An inline formula never breaks across two lines
  (on the web and in PowerPoint), so keep each one short.
- Write a negative angle as `A\angle{-}90^\circ`, so the minus sign is not spaced as a subtraction.
- Fractions, roots, sums, integrals and matrices go in a display block `M()`; it exports
  as a picture.
- Units: `\Hz \kHz \MHz \GHz \ms \us \V \W \km \m \dB \dBm` (see js/math.js).

## Pictures
- Sources: Wikimedia Commons or other public-domain or CC images (record the source and
  license in `img/CREDITS.md`), images made with the Codex CLI (`tools/make-images.py`),
  or free drawing tools (matplotlib, schemdraw, hand-written SVG).
- Pictures contain no small text. Labels are HTML at the content size (numbered marks and a list).

## Widgets
- `App.widgets.name = function (host, cfg, ctx) { ... return { step, onShow, onHide } }`.
- Draw with `App.plot` / `App.canvas` (SVG shapes, HTML labels at the content size).
- No `Math.random()`: use `App.dsp.rng(seed)`. In export mode (`ctx.static`) the widget
  shows its default state with the controls disabled; animation loops never run.
- Size every widget in stage pixels and check it with the audit.

## Checks before a chapter is done
```
node tools/test-dsp.mjs
node tools/audit.mjs NN          # zero problems; look at out/sheets/chNN-*.png
node tools/export.mjs NN         # out/chNN-student.pptx, chNN-instructor.pptx, chNN.pdf
powershell -File tools/pptx_check.ps1 out/chNN-instructor.pptx out/pptshots/chNN
python tools/line_check.py NN    # rows of each slide end at the same words
python tools/box_check.py NN     # each text box and table cell has the same lines
python tools/compare_sheet.py NN [slides]   # web and PowerPoint side by side: out/sheets/cmpNN-*.png
```
The web shots come from the audit, so run the audit again after a text change.
PowerPoint breaks a line after a hyphen and the website does not: reword so that a word such
as "low-pass" or "16-QAM" is not at the end of a line. A no-break space (U+00A0) joins a number
and its unit, or a short word that PowerPoint fits on the line before.
Widgets use $c = 3 \times 10^8$ m/s (`App.dsp.C`), the value used on the slides.
