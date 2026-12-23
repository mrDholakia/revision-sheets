# Unstuck (mistakes.cool)

Find it, practise it, fix it yourself.

Live: https://mrdholakia.github.io/revision-sheets/

Pupils tick up to 8 lesson objectives (or paste codes from a test), choose
**Support + Core** or **Core + Stretch**, and download two PDFs:

- **Practice sheet**: one A4 page per objective. The top half has key notes, a worked example
  and "watch out" tips. The bottom half has two questions with working space.
- **Answers**: a separate PDF with full working, matched by the sheet code (e.g. `VKJB-P38M`).

Everything runs in the pupil's browser. There is no server and no API key, nothing is sent
anywhere, and it costs nothing to run. Questions use seeded random numbers, so every sheet is
fresh.

**Sheet codes carry the whole sheet.** The code printed on a sheet (e.g. `K7QM-2RZD`) holds its topics,
pages, level, notes setting and a random number, plus a check character. Typing it into the search box
rebuilds exactly the same sheet and answers on any device. Codes grow with the sheet, but topics close
together cost little: 7 characters for one topic, about 9 for eight topics from one unit. There is no page limit. `js/codebook.js` is the fixed topic list the codes refer to: **append only**.

**Quick test and Spot the mistake** are on-screen games started from the buttons beside a topic. One
question at a time, with the answer shown straight away and a row of lights: green right, red wrong, orange "I don't
know". A round has one question of each kind the topic has (3 to 7). Quick test: three answers, two of them common
mistakes. Spot the mistake: a pupil's working with one wrong line to find. A topic shows only the buttons it has questions for.
Each answer is recorded on the device, with no names: open the page with `#results` on the end to see or download it.
Nothing is sent anywhere unless `RS.PLAY_LOG_URL` in `js/play.js` is filled in.

## Files
- `index.html`, `js/app.js`: the picker page
- `js/engine.js`: topic registry, seeded randomness, sheet codes, maths formatting. **The content authoring guide is at the top.**
- `js/mathtext.js`: draws maths in the PDF (powers `x^2`, fractions `{3|4}`, `**bold**`)
- `js/pdf.js`: page layout for the sheet and the answers
- `catalogue.js`: all 342 objectives, generated from `criteria.json` by `tools/build_catalogue.py`
- `content/*.js`: one file per unit. All four years are complete: 342 objectives in 56 files (Y5 100, Y6 63, Y7 143, Y8 36).
  New unit files must also be added to `index.html`. `tools/CONTENT_BRIEF.md` is the brief for writing a unit.
- **Mixed quiz** (`startMix` in `js/play.js`): Quick test questions from 2 or more ticked topics, shuffled, 6 to 10 questions.
- **Randomiser** (`RS.startRandom` in `js/play.js`, form in `js/app.js`): 10 sheet questions from a run of units at one level. Pupils mark themselves, and each missed topic gets a page in a practice PDF. Questions that need a printed grid are left out (`RS.screenQuestion`).
- **Ready to recall** (`RS.recall` in `js/play.js`, card in `js/app.js`): brings a topic back 2, 7, 21 then 60 days after good rounds (80% or more), or the next day after a weaker one. Kept only in the browser (`rs-recall`).
- `cognitive-load.html`, `scaffolding.html`: how the design fits cognitive load theory and scaffolding. The arch picture was drawn for this page.
- `learn.html`, `parents.html`, `learn.css`: how to learn (for pupils) and the research behind the app (for parents), based on learningscientists.org.
- `js/play.js`: the two games and the record of answers. **The guide to writing their questions is at the top.**
- `play/*.js`: the games' questions, one file per unit, loaded only when a game is opened. After adding or changing one, run
  `node tools/checkplay.js .`, which checks everything and rewrites `play/index.js` (the list of which topics have which game).
- `js/figure.js`: draws the sheets' diagrams on screen for the games.
- `links.js`: links to the games and resources on mistakes.cool, shown at the top of a unit.
- `fonts/`: DejaVu Sans (free licence, see `fonts/FONT-LICENSE.txt`), which has all the maths symbols
- `lib/jspdf.umd.min.js`: jsPDF 2.5.1

## Checking content
The development tools (`tools/`) are kept outside this repository.

    node tools/check.js . [unit]     # runs every generator 500× per tier, flags NaN, undefined, "+ −" etc.
    node tools/layout.js . [unit] 15 # lays out every page at 15 seeds, flags overflow or cramped pages
    node tools/render.js . out SC TEST-0001 7.03.01,7.03.05   # builds both PDFs headless

## Hosting
Any static host works. For GitHub Pages: put this folder in a repository, then
Settings → Pages → deploy from the main branch. In Google Sites: Insert → Embed → By URL.
Some browsers block downloads from inside an embedded frame, so the page shows an
"Open full screen" link when it is embedded.

**Answers** come four ways (a setting remembered on each device): two files with full answers, two files with
compact answers (no repeated question text, two columns), one file with compact answers at the end, or a QR code
in the sheet's first header. The QR opens `#a=CODE`, which rebuilds the answers on the pupil's phone.
`lib/qrcode.js` is qrcode-generator 1.4.4 by Kazuhiko Arase (MIT).

## Copyright
© 2026 Mr Dholakia. All rights reserved. See `LICENSE`. Libraries and fonts by other people keep their own licences.
