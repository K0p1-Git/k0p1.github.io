# AI & LLM Fundamentals

Static, browser-only lessons at `ai/index.html`, linked from `learn-index.html`.
Open through a local HTTP server or directly in a browser. No API key, build step,
external font, or model download is required. All experiments are local teaching
models, clearly identified as such.

## Files

- `course-data.js`: ordered `lessons`, planned `roadmap`, and `glossary` entries.
- `course-extra-data.js`: appends chapters 7–14 and their glossary entries.
- `scenes.js`: responsive SVG diagram renderers; no generated image dependency.
- `extra-scenes.js`: additional renderers registered through `K0P1Scenes.register()`.
- `activities.js`: local demonstration state, controls, calculations, and event handlers
  for chapters 7–14. It runs before the player and after the base SVG helpers.
- `course.js`: steps, demonstrations, quiz feedback, glossary, and local progress.
- `course.css`: course styles using the parent site's light/dark theme variables.
- `workbench.css`: integrated controls and responsive HTML diagrams for context
  and retrieval, including source inspection.
- `index.html`: accessible shell; shared `../style.css` and `../theme.js`.

## Add or insert a chapter

1. Add an object to `K0P1Course.lessons` at the intended position. Use the same
   fields as an existing chapter: `id`, title/summary, terms, scene, steps,
   exploration prompt, question/answers/correct/explanation, takeaways, sources.
   `correct` is the zero-based answer index. Step counts are dynamic.
   The extension data file currently appends the last eight chapters; use
   `splice()` with a stable preceding ID if an added chapter belongs between
   existing entries. The HTML script order ensures data exists before the player.
2. Keep existing chapter IDs unchanged. Bookmarks use `#chapter-id/step-number`;
   completion uses stable IDs, not chapter numbers. Progress counts adapt to the
   available chapter count. Remove the delivered topic from `roadmap`.
3. Add glossary rows as `[term, plain-English definition, chapterId]`. Reuse
   existing terms where appropriate. Term buttons search the glossary.
4. New scenes can use `extra-scenes.js` and `activities.js`, keeping the core
   player unchanged. Register a renderer returning `{ markup, description }`
   from `(stepIndex, state, compact, motion)`. Shared drawing helpers are exposed
   through `K0P1Scenes.helpers`. Escape all user-controlled SVG text.
   Add the scene name to the activity `kinds` set and implement its defaults,
   controls, prepare, status, click, input, and sync functions. `prepare()`
   calculates state before drawing; `sync()` updates existing controls without
   replacing the focused input. The first six chapters retain their original
   controls in `course.js`.
5. Supply both compact and wide diagrams. Never rely on color alone or animation
   alone to explain a concept. Describe the diagram and respect reduced motion.
6. Verify all steps, the actual experiment, wrong/correct quiz feedback, glossary,
   reload persistence, keyboard access, both themes, and mobile wrapping.

## Editorial choices

Use natural, complete sentences in prose. Avoid slogan-like sequences of short fragments separated by full stops. Short interface labels and deliberate teaching examples can remain concise.

Do not use em dashes (Unicode U+2014). This writing preference applies to lesson
copy, glossary definitions, accessible labels, code comments, and documentation.
Use commas, colons, semicolons, parentheses, or separate sentences as appropriate.

Explain the user's question before introducing terminology. Each chapter should
teach one connected idea through an illustrated sequence, a working experiment,
and a short check. Define jargon on first use and cite primary educational
sources. Keep each numerical simplification visible: token IDs, embedding bars,
attention links, and generation scores in this MVP are teaching examples, not
measurements from a real LLM. The training experiment performs a real update on
a one-parameter toy regression model.

Put useful qualifications and numerical assumptions in the main step description.
The user prefers no separate small-print notes, diagram captions, or repeated
reminders that an example is not training/running an LLM. Keep SVG descriptions
accessible through their image labels and keep changing activity results visible.
Only the chapter list scrolls on desktop; its heading, count, and progress stay
outside that scrolling area.

The browser stores the current chapter, current step, and completed chapter IDs
under `k0p1-ai-course-v1`. It does not send students' inputs anywhere. Experiment
state resets on reload; chapter completion persists on the same browser.

## Playback controls

Training and the tool-loop example support both timed playback and individual
steps. Training plays ten real gradient updates; One update remains available.
The tool loop exposes Create request, Check permission, Run lookup, Return result, and Write answer as separate manual actions. Its five stages distinguish creating a call, checking it, executing it, delivering the result, and composing the reply. Playback runs that same permission-checked state machine and stops
when access is blocked. Both examples have 0.5×, 1×, 2×, and 4× speed controls,
pause/continue, and reset. Manual steps pause playback first. Chapter changes,
page departure, and reduced-motion changes stop any pending timer. Reduced motion
runs a requested sequence directly to its result without timed animation.
Keep playback buttons and speed fields equal in height; align other actions to
the bottom of the input they accompany. The training and sampling sliders keep native range inputs and full-size hit areas, with custom track/thumb styling so the visible thumb bottom aligns with the adjacent buttons. Test both pointer and keyboard input after changing this styling. Keep sliders left and actions right on
wide screens, then wrap into clear rows on narrow screens.

## Current course and experiments

The course now has 14 chapters, 70 illustrated steps, 14 quizzes, and 66 glossary
terms. The original eight planned topics have been delivered, so the empty
roadmap is hidden. New topics can still be added normally.

The context exercise starts with a 32-unit window, 20 units of preloaded input,
4 units reserved for output, and 8 free. Each full turn costs 4 units, and the
saved note costs 2. Whole-turn eviction can leave a gap smaller than a turn;
the event message explains that change. The Add button says “Add + drop oldest” or “Add + drop summary” before an insertion would exclude existing input. The result identifies excluded turns and shows the before/after context arithmetic. The chapter and exercise description explain automatic truncation and recommend compacting first to preserve details. Reserve stable heights for the result and conversation list so fullness notices do not resize the demo. New turns are generated without a
fixed six-turn cap. Compaction replaces prior turns with a four-unit summary,
while later turns remain separate; restoration uses the retained originals.
The summary is intentionally lossy. The bar models context allocation, not
KV-cache bytes. The chapter text and glossary distinguish these concepts.

Every chapter keeps the same Back/Next controls inside `#scene-panel`.
The `#demo-footer` contains the activity panel and navigation for diagram chapters.
On wide, sufficiently tall screens, scenes with sparse controls (system, history,
tokens, attention, assistant, and multimodal) use its empty right-hand area for
navigation. Richer controls keep navigation below. Compact navigation remains
static relative to its footer. Narrow/short screens use the existing viewport
navigation dock and return the activity to full width. The footer measurement in
`fitDemoFrame()` must count side-by-side panels once, and reserve docked navigation
separately when it is outside normal flow.
Diagram chapters place the working experiment directly below the SVG and directly above Back/Next, before the step description. Experiment headings, inputs, actions, and live results move together into the demo; reserve result space to avoid moving navigation when feedback changes. On desktop, `fitDemoFrame()` measures the toolbar, activity panel, and navigation with a ResizeObserver and reserves their height before capping the SVG to the remaining viewport space. Keep the diagram at least 285px tall; do not squeeze mobile diagrams. Chapter 13 uses a responsive HTML diagram and reveals controls per step: model size and GPU capacity, bits per weight, context length, response timing, then fixed A/B comparisons. Never show all calculator controls together. Keep reply length on its own row and the two timing sliders in the row below on desktop. Reserve the control area height so Back/Next do not move between steps. Memory and timing are separate views, and comparison rows share one time scale. Keep the same underlying memory and constant-speed timing calculations; disclose their assumptions in the collapsed recap. Memory settings do not automatically predict token speed. Its diagram has no looping animation, so hide unused replay/pause controls for this chapter only. Context and retrieval use HTML workbenches with integrated
activity controls: `selectLesson()` moves those same navigation buttons and the
activity panel into a side rail. For other chapters it returns both the activity panel and navigation to `#demo-footer` in that order, retaining all listeners. There is only
one copy of each button and step counter.
The desktop rail is static and stretches to the demo height; its navigation is
anchored to the bottom with an automatic top margin. Do not make it sticky:
it must move with the demo as one block during page scrolling. Check navigation
coordinates relative to the demo border at multiple page scroll positions and
across steps in every chapter. On narrow screens or viewports shorter than 760px, all chapters pin navigation
along the viewport bottom with space reserved for content and safe-area insets.
`workbench.css` owns this shared navigation and the two workbench layouts.
These scenes need not return a full SVG; context includes an accessible SVG
allocation strip while retrieval uses semantic HTML panels. Other renderers
continue using SVG. Functional checks should target the relevant live panel.

Retrieval ranks seven overlapping chunks by real keyword overlap and supplies
one to three selected chunks. The composed answer uses predefined, paraphrased
facts only when their source is in that context. Missing required sources produce
explicit gaps. Citation buttons highlight the original chunk in Collection and scroll only that list to reveal it. The Answer step
shows a populated example by default; a student's manual controls take priority
after their first retrieval action. Auditing examples use the first four
handbook records, so preserve those IDs and meanings when extending the corpus.
The collection header shows the selected count (for example, 2 of 7 selected),
while ranking scores show keyword matches. Search chunks and Compose answer stretch to the same width and height, even when a label wraps. There is no separate supplied-context
panel. Use one full-width composed-answer box at a fixed height sized for the fixed questions; there is no separate source-preview box. Keep overflow scrollable as a fallback. Keep Collection expanded initially so citation sources remain visible. Preserve collection expansion and list scroll
positions when refreshing results so composition does not move the demo.
The tool exercise enforces its read-only permission before a local stock lookup. Its diagram shows the original chip, rules, and paper icons at a smaller scale inside separate model, harness, and inventory lookup cards. The chapter explains that stock means the available supplies and that lookup_stock reads the stored count of notebooks or markers. Keep a clear gap between actor cards and the first arrow label; outgoing and returning lanes move together with the event panel below them. Spaced outgoing and returning arrows carry large labelled packets; an event panel shows the exact route and payload. Actor cards show a single state line rather than repeated metadata. At 1×, each tool stage lasts three seconds: its packet travels for 1.5 seconds, then stays at its destination for reading. Other speed settings scale both timings; training keeps its own update interval. Packets travel once per event, then remain at their destination; no small looping ball is used. A result exists in the tool at stage 3 but is available to the model only after stage 4. Terminology examples compare fixed support workflows, model-directed coding, and coordinated specialist agents, with primary references.
Multimodal diagrams use synthetic pixels and a silent, invented waveform; no
speech or audio is generated. The runtime comparison uses the same 80-token task for a CPU with 32 GiB system RAM and a GPU with 8 GiB VRAM. Its chosen rates are 8 and 32 tokens/sec, explicitly introduced in the chapter as illustrative. A 6 GiB memory need fits both; 12 GiB fits RAM but blocks the GPU-only lane. Do not equate VRAM with a processor or imply a universal GPU speedup. Both lanes share a generation clock, updated in 0.25-second steps; playback speed changes wall-clock pacing, not the example rates or finish times. Pause, manual stepping, reset, chapter departure, and reduced motion use the shared run manager. The local/hosted step replaces the generation comparison with two physical host boxes. The chat app stays on the user computer; one model-weights-and-engine block moves to the selected host. Highlight that computing host and show outgoing API requests plus returning replies only for hosted mode. Hide memory and generation controls in this location view, and stop its generation clock on entry. Location does not set the illustrative CPU/GPU speeds. It does not load real weights. The memory calculator estimates dense weight storage,
one toy architecture's full-attention KV cache, and a labelled 2 GiB overhead;
timing is TTFT + (output tokens − 1) / assumed decode TPS. Evaluation checks
four fixed examples, and its score measures the student's classifications.

Changes to the shared theme or existing lessons are unnecessary for adding
chapters. Publishing remains a separate user-authorized action.

Lesson 14 keeps clear space between the source cards, animated evidence paths, and classification panel, with at least 30 SVG units below that panel. It animates both evidence paths from its first step on desktop and mobile. Entering that chapter starts motion, while its pause/replay controls and reduced-motion preference remain effective. Animation does not choose an answer or advance the practice item.

All diagram arrowheads use chapter 3’s closed, filled triangle: the same 12-unit marker geometry and tip reference. Shared flow paths choose an accent marker when active and a line-colour marker when inactive. Keep the training return arrow’s straight endpoint and filled marker.
