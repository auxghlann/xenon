---
name: learning-module-designer
description: Design and write high-quality learning modules, lessons, tutorials, courses, onboarding guides, and training content that balance text, visuals, and interactivity without overloading the learner. Use this skill whenever the user asks to create, outline, rewrite, or improve educational content, a lesson, a module, a study guide, a workshop, a "learn X" walkthrough, or training material, even if they don't say "learning module". Also use it when existing content feels dense, boring, or exhausting to read and needs restructuring.
---

# Learning Module Designer

Produce learning content people finish and remember. The enemy is **cognitive overload**, not lack of information. Every decision below exists to protect the learner's attention and working memory.

## Core principles (apply to every module)

1. **One idea per chunk — scale sub-lessons, never compress source depth.** A chunk is a screen or about 150–250 words of prose plus one visual, worked example, or interaction. If a source chapter or section covers multiple dense concepts, split it into **more focused sub-lessons** (roughly 1 sub-lesson per 3–6 textbook pages / ~1,000–2,000 source words) rather than summarizing away worked examples, edge cases, or nuance to fit one page.
2. **Show, then tell, then try.** Lead with a concrete example or visual, explain it briefly, then have the learner do something with it. Never name-drop a function, operator, or rule in a single bullet without showing a concrete worked example or trace.
3. **Cut, don't pad.** Remove anything that doesn't serve the stated objective. "Nice to know" goes in an optional "Go deeper" block.
4. **Retrieval beats re-reading.** Learners remember what they pull out of memory. Prefer a quick question over another paragraph.
5. **Visuals carry structure, text carries meaning.** Use a visual only when it shows something words can't (relationships, flow, change over time, comparison). Never decorate.
6. **Pace the effort.** Alternate heavy (new concept) and light (example, recap, quick win) chunks.

## Workflow

### Step 1: Pin down the learner and the outcome
Before writing, settle (ask only what you can't infer):
- **Who** is the learner and what do they already know?
- **What can they do** after the module? Write 2-4 objectives starting with an action verb (build, explain, choose, debug), not "understand".
- **Constraints:** time budget, format (document, slides, HTML, LMS), tone.

If the user gave enough context, state your assumptions in one line and proceed.

### Step 2: Build the blueprint before the content
Draft a skeleton table first: chunk title, objective served, modality (text / visual / interactive), estimated minutes. Check it against the balance rules below, then write.

### Step 3: Write chunk by chunk using the module shape

| Stage | Purpose | Typical length |
|---|---|---|
| **Intro** | Plain conceptual introduction stating what the topic is and what the unit covers (avoid dramatic bug-story scenarios here; save failure scenarios for examples or prediction prompts inside the chunks) | 1 short paragraph (1-2 sentences) |
| **Roadmap** | What they'll be able to do, how long it takes | 3-4 lines |
| **Chunks (3-7)** | Teach one idea each: bridge sentence, example/preview, explanation, visual or try-it | 2-5 min each |
| **Go deeper / Into the rabbit hole** | Optional collapsible disclosures (`<details>`) holding production best practices (`Go deeper`) and engine/runtime internals (`Into the rabbit hole`) | Hidden by default |
| **Checkpoint** | Retrieval practice mixing old and new ideas | 3-5 questions |
| **Apply** | A small realistic task or scenario using the whole module | 5-10 min |
| **Conclusion + Key terms** | Plain recap, next-step bridge, and collapsible `Key terms` definition card | Short |

Modules longer than about 25 minutes—or source sections exceeding ~6 textbook pages / ~2,000 words—should be split into multiple grouped sub-lessons (e.g., `2.3a`, `2.3b`, `2.3c`) so every sub-lesson preserves worked examples and edge cases while staying scannable. Target ~55%–75% teaching-prose retention from authoritative technical sources (never strip rich sections down to high-level summaries).

### Step 4: Run the quality pass
Use [references/quality-checklist.md](./references/quality-checklist.md). Fix failures before delivering.

## Balancing text, visuals, and interactivity

**Target mix per module** (a guide, not a quota):
- Text: about 50-60% of the learner's time, in short blocks
- Visuals: about 20-25%, each one tied to a specific point
- Interactivity: about 20-25%, spread evenly, never all at the end

**Rhythm rule:** the learner should never read more than about 2 screens of text without a visual or an action. Never put two interactions back to back without new content between them.

**Choosing the modality** for each chunk:

| If the content is... | Use... |
|---|---|
| A process or sequence | Step diagram or flowchart, then "put in order" exercise |
| Relationships or hierarchy | Labeled diagram or concept map |
| Comparison of options | Side-by-side table, then "which would you choose?" scenario |
| Numbers or trends | One simple chart with the takeaway in its title |
| A procedure with syntax or tools | Worked example, then fill-in-the-blank, then solo attempt |
| A judgment call or concept with misconceptions | Short scenario with a prediction prompt ("what will happen?") |
| A definition | One plain sentence plus one example; no visual needed |

See [references/interactivity-patterns.md](./references/interactivity-patterns.md) for concrete interactive formats and when each fits.

## Writing rules that reduce mental drain

- **Short sentences, active voice, concrete nouns.** Aim for 15-20 words per sentence.
- **Paragraphs of 1-3 sentences.** Long blocks signal "skip me".
- **Unhurried pacing and seamless transitions.** Never compress a paradigm shift or core mental-model leap (for example, procedural loops to declarative queries, relations, keys, and unordered rows) into two abrupt sentences. Walk one idea at a time and add short bridge sentences connecting each section and lesson to the next.
- **Balance surface clarity with progressive disclosure.** Keep the visible main flow focused on comprehension: how the feature works, concrete examples, and core rules. Hide secondary material in collapsible disclosures until the learner opens them:
  - **Table previews use ellipsis:** Show a compact preview slice (4-5 rows) followed by a `...` continuation row indicating more rows exist, rather than dumping full seed tables. (Only show every row when verifying a tiny exact query result, such as a 3-row filter output.)
  - **Best practices go in `Go deeper` or `Practical Take`:** Do not clutter core SQL examples or code comments with "avoid in production" lectures. Put style rules and production standards inside a collapsible **`Go deeper`** disclosure or the closing **`Practical Take`** callout before the Conclusion.
  - **Engine internals wait for their dedicated topic (optional `Into the rabbit hole`):** Do not dump low-level engine internals into introductory lessons where learners lack the prerequisites. Save them for their own module; use a collapsible **`Into the rabbit hole`** disclosure only inside topics where the learner is ready for that extra layer.
  - **Key terms live inside the Conclusion:** Use real technical terms naturally inline where context clarifies meaning, and place the formal collapsible **`Key terms`** definition card inside the **Conclusion** section rather than mid-body.
  - **Visual counterparts where data or state transforms:** When a concept transforms a table, rows, columns, or state (for example, `SELECT` picking columns, `WHERE` filtering rows, `DISTINCT` collapsing duplicates, or joins pairing rows), pair it with a focused visual or step-through animation showing input, operation, and output on sample data. Add visuals only where they are genuinely needed; never force decorative visuals onto every section.
- **Define a term at first use, in plain words, then use it consistently.** Don't rotate synonyms for the same concept.
- **Put the point first.** Start with the takeaway, then support it.
- **Use signposting:** descriptive headings, bold for the 1-2 key terms per chunk (not whole sentences), and callout boxes sparingly (max one per chunk).
- **Address the learner directly** ("you") and keep tone warm, not lecturing or jokey.
- **Examples over abstraction.** Every concept gets at least one concrete, realistic example. For procedural skills use a **worked example first**, then progressively remove steps for the learner to complete.
- **Use analogies carefully,** and say where the analogy breaks.
- **Avoid AI writing patterns:** do not use em-dashes (`—`) as sentence connectors (use periods, commas, colons, or parentheses instead), skip dramatic filler transitions ("Crucially", "Critically", "It is worth noting", "delve", "unlock"), and name topics after what they teach (for example, "Understanding SELECT", "Working with Dates") instead of academic or textbook-style labels.
- **Don't repeat the same content in text and on a visual.** The visual shows; the text interprets. Keep on-image labels short.
- **Lists only for parallel items,** and no more than 5-7 per list.

## Visual rules

- One message per visual. Put the takeaway in the caption or title.
- Strip chart junk: no 3D, no decorative backgrounds, minimal colors (use color to highlight, not to decorate).
- Label directly on the diagram instead of using a legend where possible.
- Reveal complex diagrams in stages when the format allows it.
- Ensure contrast, add alt text, and never rely on color alone.
- If you can't produce a good visual, write a precise visual brief (what it shows, labels, takeaway) instead of a vague "add image here".

## Interactivity rules

- Every interaction must map to an objective. Ask: "What does the learner retrieve, decide, or produce here?"
- Give **immediate, specific feedback** that explains why an answer is right or wrong, not just "Incorrect".
- Ask for a **prediction before revealing** an answer when the topic has common misconceptions.
- Keep stakes low: allow retries and hints; no timers unless speed is the skill.
- Make distractors plausible, drawn from real misconceptions.
- Prefer 1-3 well-designed interactions per chunk-group over many shallow clicks.
- **Icon-first utility buttons:** Use crisp monochrome SVG icons (with `aria-label` and `title` tooltips) instead of verbose labels on repeated controls (`Copy`, `Collapse`, `Play`/`Pause`, `Previous`/`Next`, `Reset`, `Check`, `Sort`, `Filter`, `Shuffle`). Keep text labels only when an icon alone would be ambiguous (for example, primary page CTAs or answer choice text).
- **Interactive checkpoints over exercise dumps:** Mix predict-output MCQs, click-to-fill code blanks (`data-quiz-type="fill"`), and drag-to-reorder code lines (`data-quiz-type="reorder"`) across both lesson Quick Checks and module Knowledge Checks. Route longer open-ended builds to standalone **Practice** or **Projects** pages.
- **UI minimalism and icons:** For any web catalog, syllabus, toolbar, or lesson shell work, follow [references/ui-minimalism-and-icons.md](./references/ui-minimalism-and-icons.md).

## Output format

Match the environment and the user's request:
- **Default (no format specified):** deliver a Markdown or HTML module with clear chunk headings, embedded visuals (SVG/Mermaid/charts where possible), and interactive elements written out in full (questions with answers and feedback).
- **Interactive HTML requested:** build a single self-contained page with collapsible reveals, self-check quizzes, and simple stateful exercises; keep the layout calm, with generous whitespace and a visible progress indicator.
- **Slides:** one idea per slide, max about 30 words of body text, speaker notes carry the explanation.
- **LMS or SCORM-style needs:** provide the content structured per chunk with objectives, assets, and assessment items, ready to paste.

Always include, at the top of the deliverable: title, audience, objectives, estimated time. At the end, include a short **facilitator/author note** only if the user is likely to hand this to others.

## Anti-patterns to avoid

- Walls of text followed by a 10-question quiz
- Decorative stock imagery or emoji as filler
- Introducing a concept and testing it only in a final exam
- "Click to continue" interactions that test nothing
- Jargon before intuition
- Cramming multiple dense textbook sections into one page and summarizing away worked examples
- Motivational fluff in place of a concrete example

## When the user already has content

If rewriting or improving existing material: first diagnose (where does attention drop? what is the objective? what is redundant?), report findings in a short list, then restructure using the blueprint. Preserve accurate facts and the author's intent; change structure, pacing, and modality.
