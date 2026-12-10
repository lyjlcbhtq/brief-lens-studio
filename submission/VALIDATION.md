# BriefLens evaluation

Checks recorded on December 10, 2026. All example assignment texts were written for this prototype. The English and Chinese campus walk-throughs are translations of the same authored assignment. The four classroom fixtures below are separate from that sample. Their labels and the parser were developed in the same project.

## Four classroom briefs

The reference for each brief lists a source line, a category and the dates that qualify for export. One line can carry two categories. Prohibitions, optional material and a class meeting date have no positive requirement label. After parsing, the evaluation compares exact line-and-category pairs, compares original source quotes and reads the dates from the generated calendar file. [Labelled fixture text](../tests/classroom-fixtures.json) · [Evaluation script](../tests/evaluate.mjs)

| Brief | Language | Matched / reference labels | Extra labels | Exact citations | Expected dates exported |
| --- | --- | ---: | ---: | ---: | ---: |
| Design critique | English | 5 / 6 | 0 | 5 | 1 |
| Field observation | Chinese | 6 / 7 | 0 | 6 | 1 |
| Revised lab deadline | English | 4 / 4 | 0 | 4 | 2 |
| Community reading group | English | 2 / 2 | 0 | 2 | 0 |
| **Total** | | **17 / 19** | **0** | **17** | **4** |

“Bring a physical model to the critique” and “研讨课时带上比例图” (bring the scale drawing to the seminar) express expected physical materials without a recognized submission cue. Both stayed in the source. The browser checks manually added each one and then followed its new citation. Manual additions are excluded from the figures above. Nineteen constructed labels cannot establish accuracy on unfamiliar assignments.

## Automated checks

- **Parser and calendar.** All 36 Node.js tests passed. Cases include negative instructions, ambiguous formats, leap dates, relative and revised deadlines, source-line preservation, international text folding and all-day dates across year boundaries. Two regressions distinguish uploading by a date from uploading by email or naming a work’s author. [Test cases](../engine.test.mjs)
- **Interaction.** Separate Chrome contexts at 1440 × 900 and 390 × 844 CSS pixels completed all three practice questions in both languages. Checks covered wrong-answer feedback, keyboard focus, reading settings, jumping to a source, cancelling an edit, adding and removing the two missed lines, duplicate prevention, manual deadline exclusion and downloading the actual calendar. Both runs completed with zero JavaScript or console errors. [Browser checks](../tests/browser_acceptance.py)
- **Privacy.** After the page and fonts loaded, the checks observed every browser request while entering both fixtures and a unique text marker, switching languages, annotating and exporting. Those actions produced zero requests. Initial and reload requests were same-origin GETs for app assets. No cookies or local/session storage entries appeared. Reload removed the private marker. These observations apply to the tested app. A hosting provider can log initial asset requests.
- **Reading access.** The browser checks exercised the skip link, keyboard dialog acceptance and cancellation, restored focus, larger reading text, wider spacing and switching the mobile panes. Assistive-technology interoperability and actual learner outcomes still need a separate study.

## Proposed learner pilot

Invite six consenting adult learners for a short, ungraded study. Prepare two new assignments with the same number of deliverables, one weighted rubric and one ambiguous date apiece. Include one implicit instruction to bring an item. Have three participants start with the plain brief and three start with the reader. Swap the condition for the second assignment and rotate the brief order. Use fresh material for a final unaided question.

Record whether each answer includes the correct source line, whether the participant identifies the ambiguous date, and whether they can recover the implied instruction. Record task time and one short comment about confusion. Never collect participants’ own assignments. Review task-level patterns and the reasons for errors before expanding the pilot. The study has yet to be conducted.
