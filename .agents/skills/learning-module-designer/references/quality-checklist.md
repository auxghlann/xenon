# Quality checklist (run before delivering)

## Objectives and scope
- [ ] 2-4 objectives, each starting with an observable action verb
- [ ] Every chunk maps to an objective; anything that doesn't is cut or moved to "Go deeper"
- [ ] Module fits the time budget (or is split)

## Cognitive load
- [ ] One idea per chunk
- [ ] No more than about 2 screens of text without a visual or action
- [ ] Paragraphs are 1-3 sentences; most sentences under 20 words
- [ ] Terms defined at first use and used consistently
- [ ] Heavy and light chunks alternate
- [ ] Table previews show 4-5 rows plus a `...` continuation row (unless showing a tiny exact query result)
- [ ] Best practices live in collapsible `Go deeper` disclosures or closing `Practical Take` (not code-comment lectures)
- [ ] Engine/runtime internals are deferred to their dedicated topic (optional `Into the rabbit hole` only where learners have prerequisites)
- [ ] Operations that transform tables, rows, columns, or state have a focused visual counterpart where genuinely helpful (never forced decoratively)
- [ ] Formal `Key terms` disclosure sits inside the Conclusion section, not mid-body
- [ ] Nothing decorative; every visual and callout earns its place
- [ ] Cards whose primary action is navigation are fully clickable with no redundant `Open` / `Syllabus` / `Resume` buttons
- [ ] Module cards show lesson count only (no diagram/animation/lab/quiz inventories or `Ready` pills)
- [ ] Progress uses circular SVG rings; primary/immediate actions pair icon + concise label (`Start`/`Resume`, `Check`, `Mark solved`), and low-frequency utility buttons stay icon-only with `aria-label` + `title`

## Visuals
- [ ] Each visual makes one point, stated in its title or caption
- [ ] Text interprets the visual instead of repeating it
- [ ] Accessible: alt text, sufficient contrast, no color-only meaning

## Interactivity
- [ ] Every new keyword or technical concept is clearly defined and explained with balanced depth and plain English (never rushed or name-dropped)
- [ ] Quick Checks and Knowledge Checks use novel scenarios/data instead of reusing the exact lesson examples
- [ ] In-lesson cards use their distinct semantic colors (amber Predict, teal Go deeper, green Practical Take, slate Key terms, deep Xenon-blue Quick Check)
- [ ] Breadcrumbs match the exact unit label (`activeItem.label`) 1:1
- [ ] Every interaction has a purpose tied to an objective
- [ ] Every `.predict-box` sits immediately before the teaching subsection (`<h2>`, SQL, visual, or table) that reveals and explains its answer; zero stranded Predict cards before `Go deeper`, `Practical Take`, `Conclusion`, or `Quick Check`
- [ ] Every `.predict-box` tests the same core concept using a fresh scenario (no exact reuse of worked lesson rows and no verbatim duplication of Quick Check prompts)
- [ ] Drag-to-reorder code questions animate smoothly (FLIP sibling slide, lifted drag, drop settle, `prefers-reduced-motion` safe)
- [ ] Feedback explains why, for right and wrong answers
- [ ] Distractors are plausible misconceptions
- [ ] Interactions are spread through the module, not clustered at the end
- [ ] Includes at least one Apply task using several ideas together

## Flow and feel
- [ ] Every lesson `.lede` is a plain 1-2 sentence overview stating what the lesson covers (`"This lesson covers/introduces..."`); zero dramatic hooks (`"Real ... rarely..."`, `"Most subtle bugs..."`, `"look straightforward until..."`)
- [ ] Zero leaked authoring commentary in learner prose (`"never collides"`, `"do not collide"`, `"dedicated table"`, `"fresh tables not worked inside"`)
- [ ] No crammed lessons: max 1 core concept or 1 tight family of 3-5 related keywords/functions per lesson; every SQL example includes its actual result table (or 4-5 row preview with `...`) and transformations show intermediate row-evaluation tables
- [ ] Module overview (`index.html`) Previous pager links to `../../index.html` (`Course` / `All Modules`)
- [ ] Opens with a direct conceptual introduction stating what the topic is and what the unit covers (no fictional bug-story opener)
- [ ] Roadmap tells the learner what they'll do and how long it takes
- [ ] Ends with a recap, collapsible `Key terms`, and one concrete next step
- [ ] Transitions bridge each concept smoothly without compressing mental-model shifts into two abrupt sentences
- [ ] Reading it start to finish feels light; no section makes you want to skim

## Accuracy
- [ ] Facts, code, and numbers verified
- [ ] Analogies note where they break down
