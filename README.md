# Communication Technology (010741104): lecture slides

These are the lecture slides of the course, as a website. The same slides are used in class.
Each chapter also comes as a PDF file and as a PowerPoint file.

Website: <https://aikatan.github.io/CommunicationTechnology/>

## For students

### Chapters

| Week | Chapter |
|---|---|
| 1 | 00 Course Guide |
| 1 | 01 Fundamentals of Communication Systems |
| 2 | 02 Signal and System Analysis |
| 3 | 03 Fourier Series and Fourier Transform |
| 4 | 04 Amplitude Modulation |
| 5 | 05 Angle Modulation |
| 6 | 6–8 (1) Sampling, Quantization and PCM |
| 7 | 6–8 (2) Pulse Modulation and Multiplexing |
| 8 | Midterm examination |
| 9 | Time to finish the chapters |
| 10 | 09 Noise and Digital Modulation |
| 11 | 10 Radio Wave Propagation |
| 12 | 11–12 Transmission Lines, Microwave, Satellite and Fibre |
| 13 | Time to finish the chapters |
| 14 to 16 | Presentations, review and final examination |

Every chapter has the same order: the lesson in parts, each part with worked examples and
practice; then a summary, the key formulas, the key terms, review questions and the homework.

### Using the website
- Open the website and click a chapter.
- Next slide: → or Space, or the **Next** button. Previous slide: ←, or the **Prev** button.
- **O** or the **Outline** button shows the list of slides. Click a slide to go to it.
- **F** switches full screen on and off. **Home** and **End** go to the first and last slide.
- The button at the top switches between the light and the dark theme.
- Many slides have an interactive figure. Move the sliders and click the buttons to change
  the numbers, and watch how the signal, the spectrum or the link changes.
- **Settings** in the top bar shows the reserve chapters 6, 7, 8, 11 and 12. They are longer versions of
  Chapters 6–8 (1), 6–8 (2) and 11–12, and are not part of the course plan. The setting is kept in the browser.
- The website works on a phone or a tablet. Turn the device sideways for larger slides.

### Using the PDF and the PowerPoint file
- The slide number in the website address (for example `#/c/06/12`) is the same as the
  slide number in the PowerPoint file and the page number in the PDF.
- The PDF is for reading and printing. The PowerPoint file can be edited, so you can add
  your own notes to the slides.
- In the PDF and the PowerPoint file, an interactive figure is a picture of one setting,
  without its buttons. A figure with several settings has one slide for each setting and
  one slide that shows them together. Open the same slide on the website to use the figure.
- The answers to the practice problems and the review questions are not in the student
  files. They are shown in class.

## For the instructor

### Instructor mode
Click **Instructor** in the top bar and sign in. The answers then appear on the slides, and
**A** (or the **Answer** button) shows or hides the answer of a slide. A worked answer opens
step by step (Variables, Equation, Substitute, Calculate, Answer): **Step ›** (or **S** or **]**) shows
the next step and **‹ Step** (or **[**) hides it again, so that the class can answer each step
first. The slide arrows still move between slides. In the instructor PowerPoint file every
step is shown. Click the **Instructor** button again to sign out. The mode also ends when the
browser tab is closed.

Change the login before the site is public:

```bash
python tools/set-instructor-login.py
```

The script asks for a username and a password. It writes a new salt and the SHA-256 hash of
the login to `js/instructor.js`. Instructor mode only hides the answers: they remain in the
page source, and the hash is public. Do not reuse the password of another account, and do
not put examination answers on the site.

### Files for students
`node tools/export.mjs --all` writes three files per chapter to `out/`:
`chNN-student.pptx` (no answers), `chNN-instructor.pptx` (with answers) and `chNN.pdf`
(the student slides). Give the students the PDF and the student PowerPoint file only.
The folder `out/` is not part of the website.

## For authors

### Run locally
```bash
node tools/serve.mjs
```
Then open <http://127.0.0.1:8130/>. The site has no build step and no packages.
KaTeX 0.16.29 and the Arimo font are in `vendor/` and `fonts/`.

### Check and export
```bash
node tools/lint.mjs             # writing and code rules
node tools/test-dsp.mjs         # numbers of the signal and link functions
node tools/audit.mjs [NN]       # fit, font sizes, math errors; contact sheets in out/sheets
node tools/export.mjs [NN]      # out/chNN-student.pptx, out/chNN-instructor.pptx, out/chNN.pdf
```
Export needs Google Chrome (or Edge) and Python with python-pptx, Pillow and NumPy.
The PowerPoint files use Arial, which has the same letter widths as Arimo.
To compare the PowerPoint line breaks with the website on Windows:

```bash
powershell -ExecutionPolicy Bypass -File tools/pptx_check.ps1 out/chNN-instructor.pptx out/pptshots/chNN
python tools/line_check.py NN
python tools/box_check.py NN
```
`line_check.py` compares whole rows of the slide; `box_check.py` compares each text box and
table cell. PowerPoint breaks a line after a hyphen and the website does not, so keep words
such as "low-pass" or "16-QAM" away from the end of a line.

### Writing slides
See [AUTHORING.md](AUTHORING.md).

### Publishing
The workflow `.github/workflows/static.yml` publishes the repository to GitHub Pages on
every push to `main`.

## Licenses
KaTeX: MIT (`vendor/katex/LICENSE`). Arimo: SIL Open Font License 1.1 (`fonts/LICENSE-Arimo.txt`).
The figures are drawn by the code of the site; the slides use no outside images.
