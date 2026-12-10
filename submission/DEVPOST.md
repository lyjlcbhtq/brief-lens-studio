# BriefLens

## Elevator pitch

Trace an assignment checklist to the teacher’s words, practice spotting tricky requirements, and export dates you can verify.

## Project story

### Inspiration

An assignment can ask for a sketch in one sentence, describe what goes on it in another, and hide the largest share of the grade near the end. Before a student starts drawing, they have a reading problem. Can they identify what counts as a complete answer and point to the words that justify their interpretation?

BriefLens gives students a way to practice that skill. Its starting point is a campus access audit. One line asks for the two hardest crossings on a route. Another sets the sketch deadline. A third gives peer feedback a numeric date that could mean either January 2 or February 1. Those distinctions matter to the student deciding what to do today.

### What it does

Paste an assignment in English or Chinese. BriefLens groups candidate deliverables, deadlines and grading criteria. Select a card to reach the original numbered line. If an instruction is missing, add its source line to the checklist and choose a category. The student’s addition stays labelled and can be removed.

The sample includes three questions with real alternatives from the same brief. A learner selects a line, gets a hint after a wrong answer, then sees an explanation tied to the text. The final question asks which criterion carries the most weight in the rubric. The sample calendar exports December 16 and December 18 and leaves the ambiguous peer-feedback date for the tutor to clarify.

### How it was built

BriefLens is a static browser app. A JavaScript parser classifies lines using heading context and English and Chinese phrases. A separate pass examines deadline clauses, including revisions and conflicting dates. Every item carries its original line number. Imported text stays in memory, and the downloadable calendar includes the cited lines. The app has local fonts, keyboard controls, adjustable reading text and a single-pane layout on small screens.

An earlier local prototype was developed on December 10, 2026. The ConstructEd version adds the bilingual reading practice, completes the manual recovery flow, and adds a classroom fixture evaluation. OpenAI Codex generated and revised the implementation, examples, tests and write-up and ran the checks. The app itself uses deterministic rules and makes no model calls.

### What testing revealed

Four invented classroom briefs contain 19 labelled line-and-category pairs. The parser found 17, produced zero extra labels, cited the right line for all 17 and exported the four expected dates. It missed two things students were asked to bring to class, a physical model in English and a scale drawing in Chinese. Browser tests recovered both through **Add a line** and verified that each addition returned to the correct quotation.

Another case changed the parser. “Upload a table by 2027-01-20” is a deadline. “Upload the plan by email” describes a method. Both cases now have regression tests. The 36 parser and calendar tests pass, alongside desktop and mobile-sized Chrome checks.

### What comes next

The next question is whether students can use this skill on a fresh brief without the checklist. A proposed pilot would invite six consenting adult learners, alternate which of two comparable briefs each reads first, and ask them to cite the deliverable, identify the most heavily weighted criterion and flag an ambiguous date. A final unaided brief would test transfer. These are planned learner measurements. The results above measure software behavior.

## Built with

HTML, CSS, JavaScript, Web APIs, Node.js, Python, Playwright, OpenAI Codex.
