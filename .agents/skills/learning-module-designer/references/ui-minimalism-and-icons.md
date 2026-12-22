# UI Minimalism and Icon Standards

Apply these rules across every web surface in this platform (Dashboard, Course Syllabus, Lessons, Practice, Projects) so pages stay calm, scannable, and uncluttered.

## 1. Clickable Cards and Redundant Actions
- When a card's primary purpose is opening a destination (course catalog cards, module/syllabus rows, project cards), make the **entire card clickable** via a native stretched-link overlay (`::after { content: ""; position: absolute; inset: 0; }` on the title `<a>`) so keyboard focus, middle-click, and accessibility remain native.
- **Do not** add redundant `Open`, `View syllabus`, or `Resume` buttons on a card whose whole surface already navigates there. Keep Resume strictly inside the destination syllabus header.
- Pair clickable cards with a single quiet right-side chevron icon (`i-next`) as the affordance.

## 2. Metadata Minimalism
- Show only metrics that help the learner decide what to study next:
  - Course cards: title, chapter count (`N chapters`), concise 1-sentence overview, circular `%` ring, and estimated time remaining.
  - Module cards: title, concise summary, **lesson count only** (`N lessons`), and circular `%` ring (or check mark when `100%`).
- **Strip** internal asset inventories and promotional clutter: no `diagrams`, `animations`, `interactive labs`, `quiz items`, `SQL Server 2022`, `Ready` pills, eyebrow labels, SaaS `Premium` tags, lock icons, or AI-mentor banners.
- Keep dimmed non-clickable styling with a quiet `Planned` label on unbuilt modules so learners clearly tell live modules from upcoming ones.

## 3. Progress Indicators
- Use circular SVG progress rings (`LM.progressRingHtml`) with `%` centered inside instead of wide rectangular progress strips on Dashboard, Syllabus, Practice, and Projects.
- On course syllabus headers, show **modules left** and **estimated time remaining** beside the ring (not raw total/unit math).
- On lesson pages, anchor the hairline `.read-progress` bar directly beneath the sticky `.breadcrumb-bar`.

## 4. Hub Banners and Single-Line Syllabus Headers
- Render top-level hub pages (`Courses`, `Practice`, `Projects`, and course syllabi) with the rounded deep Xenon-blue `.hub-hero` banner (`--hero-*` tokens in `base.css`, `0.9rem` radius, subtle radial glow).
- **Do not** add pill badges beside banner titles, decorative right-side cycle graphics, or redundant `<footer class="colophon"><p>xenon</p></footer>` dividers.
- Keep banner subtext catalog-agnostic (1 short evergreen line; no XP/gamification fluff and no tight inventory of current topics).
- Keep standalone section titles plain: `<title>Practice</title>` and `<title>Projects</title>` (no `· xenon` or em-dash suffix).
- Inside course syllabus headers (`.hub-hero-stack`), place the title and concise overview above **one horizontal `.hub-progress-row`**: circular `%` ring, modules left, `i-clock` time remaining, icon-only `i-reset`, and high-contrast white `Start`/`Resume` CTA pushed right (`margin-inline-start: auto`). At `<= 40rem`, stack the meta beside the ring and expand the CTA full-width below.

## 5. Action-Priority Icon and Label Pairing
Reuse monochrome inline SVG symbols from `ICON_SPRITE` (`src/assets/js/app.js`) across every page (zero emojis, zero external icon CDNs). Pair icons with labels based on how immediately the user needs the action:
- **Icon + concise label** for **primary / immediate-attention actions**: `Start` / `Resume`, `Check` (Quick Checks and Knowledge Checks), `Mark solved` / `Solved`, and `Download`. Visible labels remove guesswork when learners must act or confirm progress.
- **Icon-only** (with both `aria-label` and `title`) for **secondary / low-frequency utility controls**: `Copy`, `Collapse sidebar`, `Theme toggle`, `Sort`, `Filter`, `Shuffle`, `Prev` / `Next` chevrons, animation playback controls, and compact hub `Reset` icons.

| Action / Concept | Symbol ID | Pattern |
| :--- | :--- | :--- |
| Start / Resume | `i-play` | Icon + label on primary hub CTA |
| Check answer / Grade | `i-check-sm` | Icon + label (`Check`) |
| Mark solved / Solved | `i-circle` / `i-check` | Icon + label |
| Play / Pause (animation) | `i-play` / `i-pause` | Icon-only in playback controls |
| Reset progress / quiz / filters | `i-reset` | Icon-only on compact utility bars |
| Copy SQL / code | `i-copy` (swaps to `i-check-sm`) | Icon-only |
| Collapse / expand sidebar | `i-collapse` | Icon-only |
| Time remaining / duration | `i-clock` | Icon + concise duration (`42 min left`, `60 min`) |
| Clickable card / next / previous | `i-next` / `i-prev` | Quiet chevron icon |
| Search / Sort / Filter / Shuffle | `i-search` / `i-sort` / `i-filter` / `i-shuffle` | Icon-only controls |
| Completed state | `i-check` / `i-check-sm` | Green icon / ring |
| Drag handle (code reorder) | `i-grip` | Icon-only grip beside code line |

## 6. Lesson Focus Chrome
- Auto-hide `.topbar` when scrolling down on lesson pages; reveal immediately on scroll up, top of page, or `:focus-within`.
- Limit `.rail-footer-links` inside the sidebar to clickable Previous / Next module cards with icons (no `All Chapters` or `All Courses` links).

## 7. Palette, Breadcrumbs, CSS, and Mobile Invariants
- **Primary accent**: Use the deep Xenon blue (`--accent: #0b3d6d` light / `#6ca6d9` dark) aligned with the `.hub-hero` banner gradient rather than pale light blue.
- **Distinct in-lesson card colors**: Keep card types visually distinct instead of reusing one blue everywhere: `.predict-box` (warm amber `--card-amber*`), `details.is-go-deeper` (deep teal `--card-teal*`), `.callout-take` (forest green `--card-green*`), `details.is-key-terms` (slate `--card-slate*`), and `.quick-check` / `.anim-stage` (deep Xenon blue `--accent`).
- **1:1 breadcrumbs**: Render the exact unit label (`activeItem.label` in `app.js`), never shortened `crumb` nicknames.
- Keep `[hidden]:not([hidden="until-found"]) { display: none !important; }` in `src/assets/css/base.css` so `el.hidden = true` overrides `display: grid` on filterable cards without breaking `hidden="until-found"` tab panels.
- At `<= 40rem` (`375px` mobile), hide `.brand-wordmark` and tighten `.topbar-nav-link` horizontal padding so nav links never overlap the theme toggle. Keep compact `.filter-group` controls on a single balanced row where space permits.
