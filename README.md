# BriefLens

BriefLens helps students read an assignment closely. A checklist groups deliverables, due dates and grading criteria. Selecting an item takes the student to the original numbered line. The included campus design assignment has three short practice questions in English and Chinese.

Watch the 49-second browser demonstration with English captions, or read its transcript. [Play the demonstration](submission/brieflens-demo.mp4) · [Caption transcript](submission/brieflens-demo.srt)

![The peer-feedback deadline selected in the checklist and highlighted on its original line](submission/screenshots/01-source-citation.png)

## Try the reader

1. Open the sample and choose **Deadlines**. Select the peer-feedback item on line 13. The source says `01/02/2027`, which could refer to January 2 or February 1. The other two deadlines can be downloaded as all-day calendar events.
2. Choose **Practice reading this sample**. Find the sketch instructions, the date to ask the tutor about and the highest-weighted rubric item. Each answer points back to a specific line.
3. Choose **Edit brief**, paste the following instruction and select **Read brief**.

   > Bring a physical model to the critique.

   This wording has no automatic checklist item. Select **Add a line**, choose line 1 and **Deliverable**, then **Add to checklist**. The new item cites the sentence and carries an **Added by you** label.

Use **Reading settings** to increase reading size and line spacing. On a narrow screen, selecting an item opens the source pane. The language switch changes interface labels. The bundled sample has parallel translations. A pasted assignment keeps its own wording when the interface language changes.

## Run locally

From this directory, run the following command with Python 3. Open `http://127.0.0.1:8080/` in a browser.

```sh
python -m http.server 8080 --bind 127.0.0.1
```

The app is a static site built with HTML, CSS and JavaScript modules. It loads its fonts locally and requires no API keys, build step or account. To host it, serve this directory over HTTPS with its existing relative paths.

## What happens to a brief

The parser, reading practice and calendar builder run in the browser. A text edit replaces the current brief and clears its manual additions. Applying the same text preserves those additions. Reloading starts a new sample session. The app does not use analytics, cookies, browser storage or a backend. A static host can still log ordinary requests to load the site.

Choosing **Export due dates** creates a local `.ics` file containing the original deadline lines and any stated times. Calendar entries are all-day events. If the student imports that file into a calendar service, they share those lines with that service. Relative dates, conflicting dates and manually labelled items stay in the reader.

## Scope

The parser recognizes selected English and Chinese phrases, section headings and date formats in pasted plain text. It accepts up to 64,000 UTF-16 code units and 2,000 lines. Layout-heavy PDF tables, implied instructions and cross-line exceptions can need a closer reading. Every original line remains available.

Four constructed classroom briefs contain 19 labelled line-and-category pairs. The parser returned 17 matching pairs and zero additional pairs on this set. It exported the four expected calendar days. The labels, two missed requirements, browser checks and proposed learner study are available in the [evaluation notes](submission/VALIDATION.md).

## Reproduce the checks

```sh
node --test engine.test.mjs
node tests/evaluate.mjs
python -m pip install playwright
python tests/browser_acceptance.py
```

The browser check uses a locally installed Google Chrome. Pass `--capture submission/screenshots` to reproduce the four gallery images. The measurements use synthetic material written for this project.

## Credits and development

The first local version was developed on December 10, 2026. The ConstructEd version adds the bilingual practice sequence, completes manual source-line recovery, expands deadline handling and includes reproducible checks. OpenAI Codex generated and revised the code, examples, tests and written materials and ran the software checks. The reader uses deterministic local rules at runtime.

DM Sans and Bricolage Grotesque are distributed under the SIL Open Font License. Their notices are bundled with the fonts. [DM Sans license](assets/fonts/dm-sans-LICENSE.txt) · [Bricolage Grotesque license](assets/fonts/bricolage-grotesque-LICENSE.txt)
