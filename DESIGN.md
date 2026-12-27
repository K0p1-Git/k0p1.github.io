# K0P1 website design reference

This document records the site's visual language and interaction rules. Use it before adding or restyling a page. User instructions take precedence. A local mockup remains a proposal until the user approves it.

## Identity and tone

- Use **K0P1** in the header and footer. The homepage heading is **Welcome to K0P1.com**, without a final period.
- The blog is titled **The Blog**. Its existing **yap yap yap** line is user-provided copy, not a pattern for inventing more taglines.
- Keep the site personal, readable, and restrained. Let the teaching material and writing provide the content.
- Reuse the existing fonts, colours, and components. Add visual structure where it helps scanning or explains an interaction.
- Do not introduce decorative subtitles, unnecessary labels, promotional slogans, invented metrics, or repeated introductions.
- Write natural, complete sentences. Short interface labels and deliberate teaching examples can remain concise.
- Never use Unicode U+2014. Use commas, colons, semicolons, parentheses, or separate sentences.
- Preserve approved personal copy. Do not reintroduce previously removed slogans without a new request.

## Theme and colour

The default theme is graphite dark. Light mode uses a white background and the same blue accent family. Blue text is darker in light mode to keep it readable on white.

`style.css` owns the shared theme variables. Component styles should reference those variables instead of creating another palette.

| Role | CSS variable | Dark | Light |
| --- | --- | --- | --- |
| Page background | `--paper` | `#18191b` | `#ffffff` |
| Panel background | `--panel` | `#202225` | `#ffffff` |
| Main text | `--ink` | `#e2e2e4` | `#303640` |
| Headings | `--heading` | `#f0f0f2` | `#202631` |
| Secondary text | `--muted` | `#a9adb4` | `#596170` |
| Dividers | `--line` | `#363940` | `#dce1e9` |
| Accent | `--accent` | `#a9c8ff` | `#315ea8` |
| Strong accent | `--accent-dark` | `#d0e0ff` | `#24467e` |
| Hover tint | `--soft` | `#292e38` | `#edf3ff` |
| Primary button | `--button-bg` | `#354b72` | `#354b72` |
| Primary button text | `--button-ink` | `#ffffff` | `#ffffff` |
| Code background | `--code-bg` | `#131416` | `#f3f5f9` |

Green, amber, red, and additional diagram colours can communicate success, warnings, errors, or labelled categories. They are not replacements for the main blue accent. Teaching examples may intentionally demonstrate other colours.

Keep both themes functional through `theme.js`, the root `data-theme` attribute, and the existing `k0p1-theme` preference. Avoid duplicating theme logic. Apply the saved theme before styles paint.

## Typography

- Use `Segoe UI`, Arial, and the existing system sans-serif fallback for prose and controls.
- Use Consolas and the existing monospace fallbacks for commands, code, terminal output, and relevant numeric labels.
- Reading pages use an 18px body with a 1.7 line height. Existing mobile reading pages reduce this to 16px below 600px.
- Lesson pages use a 16px base so demonstrations and controls fit together.
- Reuse the shared heading scale. Main headings use a responsive size, roughly 32px to 42px. Section headings are smaller and visually distinct from prose.
- Keep prose lines below roughly 80 characters. Do not make ordinary reading pages as wide as a lesson workbench.
- Use weight and spacing for hierarchy. Avoid decorative all-caps labels, excessive letter spacing, and colouring isolated headline words.
- Let titles wrap naturally. Never use a fixed title height that can clip text. Test long titles and larger text settings.

## Layout and spacing

- Ordinary reading pages, including Home, About, Blog, and the lesson catalog, use a maximum width of 760px.
- Example / Code / Notes lessons can use the existing 1180px lesson wrapper.
- The AI course can use its existing 1280px course shell and integrated navigation.
- Use the current 24px desktop reading gutters and 18px mobile gutters. Preserve lesson-specific wrappers where needed.
- Follow the existing spacing rhythm: about 8px within a small group, 12px to 20px between related elements, and 30px to 44px between major sections.
- Prefer thin dividers and subtle panel backgrounds. Shared panels generally use 3px to 4px corner radii and no shadows.
- The mobile header uses two rows: brand and theme control first, navigation underneath. Keep navigation readable and comfortably spaced.
- Size controls for their content. Buttons in a shared row should have consistent heights and alignment. Do not let labels force accidental narrow columns.

## Links, previews, and hover

### Direct text links

Direct text links keep their usual text colour and underline treatment. Examples include links inside paragraphs, More about me, All posts, and Browse all materials.

Do not give a direct text link a card background, extra padding, or sideways movement. Do not restyle a sentence link as a tile solely to add a hover effect.

### Article previews and lesson rows

An article preview or lesson row can be a single clickable component. Its hover treatment uses the existing soft tint, blue emphasis, and at most 6px of horizontal movement.

- Make the whole preview or row the link. Avoid multiple duplicate links or nested links in one clickable card.
- Use an approximately 180ms transition. Keep the total horizontal padding constant so the content width and wrapping do not change.
- Hover must not change the component's height or move the content underneath it.
- Provide an equivalent visible keyboard-focus state.
- Apply pointer hover only where an input supports hover, such as with `@media (any-hover: hover)`. Pure touch devices should not retain a desktop hover tint or shifted padding after tapping.
- Respect `prefers-reduced-motion`. Remove movement and transitions when reduced motion is requested.
- Keep the existing visible focus outline. Hover colour alone is not a keyboard indicator.

### Blog previews on mobile

Below 520px, blog previews use a compact grid:

1. The authored date and an 88px-wide thumbnail share the first row.
2. The full title occupies its own row across the available width.
3. The read-post label sits beneath the title.

Preserve the image's aspect ratio and show the entire title. Avoid a large full-width thumbnail that dominates a small article preview. Remove negative card margins and horizontal movement at this size. Use this layout in both the blog listing and the homepage post preview.

## Teaching material components

- Preserve the Example / Code / Notes structure used by the existing development lessons.
- Retain the JavaScript functionality students use to change inputs, click examples, compare results, and inspect code.
- Keep a demo's controls, status, and Back / Next navigation close to the demo. Do not make students scroll repeatedly between an action and its result.
- For step-based lessons, distinguish moving through an explanation from running a demonstration. Name each action clearly.
- Animated demonstrations should support playback speed, pause or replay, and individual stepping where applicable. Keep the default pace easy to follow.
- Reserve enough space for changing output so step navigation does not jump. Let prose and controls wrap on small screens instead of clipping them.
- Align action buttons with their related textboxes or sliders. Align the bottom of slider actions with the slider. Group related dropdowns on one row and sliders on another when space allows.
- Do not let one long dropdown label make a neighbouring control misalign. Use shared control rows and consistent minimum heights.
- Use distinct, labelled colours in diagrams. For example, input, earlier turns, summaries, saved notes, free space, and reserved output must remain distinguishable in the context demo.
- SVGs should scale cleanly. Use explicit theme-aware fills and strokes, stable unique IDs, and arrowheads aligned with the path direction. Use the corrected Chapter 3 arrows as the reference for instructional diagrams.
- For material about model behaviour, explain what a demonstration shows in the actual teaching copy. Avoid repetitive small-print disclaimers beneath every interaction.

## Catalog navigation

- Keep Git / Developer Tools above AI & LLM Fundamentals.
- Search should find lesson titles, descriptions, and relevant AI terms. It should expose matching chapter links without requiring a second search inside the course.
- Keep topic filters, collapsible groups, result counts, and visible empty-state recovery.
- Preserve manually opened groups when temporary filters are cleared.
- Keep direct AI chapter links in sync with `ai/course-data.js` and `ai/course-extra-data.js`. Preserve stable chapter IDs and existing bookmark formats.
- Ordinary lesson links must remain available without JavaScript. Use native elements where possible.

## Images, icons, and social links

- Use the user's current profile photo, `image/profile.jpg`. Keep its aspect ratio, crop through layout styles when appropriate, and avoid stretching it.
- The homepage uses a circular 84px portrait on desktop and 60px on mobile. About focuses on research interests, teaching, and contact information without repeating the homepage portrait or introduction.
- Keep blog article figures within the article's text width. Preview thumbnails can be smaller than article images.
- Give images useful alt text and intrinsic width and height attributes.
- Social icon groups contain GitHub and LinkedIn. Do not add other services without a request.
- Use theme-aware `currentColor` SVG icons, accessible link labels, and visible focus states. Decorative SVGs should be hidden from assistive technology.
- Keep icon link hit areas at least 44px by 44px, even if the visible icon is about 23px.
- Samsung Internet's forced dark mode can recolour content and SVGs. Check the site's own themes separately before changing the whole palette. Investigate actual sizing and clipping problems independently.

## Downloadable material

- Provide a clearly labelled, working download link. Do not add a placeholder download button before a file exists.
- The Git page uses **Download Cheatsheet** beside its header navigation.
- PDFs should print on white paper with charcoal text, blue accents, and monospace commands. Keep headings, columns, and margins consistent.
- Do not add decorative subtitles or unnecessary footer notes. Keep useful instruction and placeholder definitions where they are needed.
- The current Git cheatsheet uses two A4 portrait pages. Its footer includes clickable website and LinkedIn links. Workflow arrows should be centred vertically and visually between the text groups.
- Render every PDF page and inspect it before delivery. Confirm text is readable, commands are complete, and links work.

## Homepage

The approved homepage uses:

- The existing welcome heading, the approved security-research and teaching introduction, a direct LinkedIn contact link, and a small profile photo.
- Compact lesson rows, starting with Git and AI, with short descriptions that explain each destination.
- A genuine latest-post preview with an authored date and thumbnail.
- A quieter footer with social icons and the existing ASCII duck.

Keep homepage-specific layout rules in `home.css`, scoped through the homepage class and its components. Keep direct links simple; article previews and lesson rows have the interactive tint. Future layout proposals still require review before publishing.

## About and video posts

- About uses the heading **Behind the pages** and sections for research interests, interactive teaching, and CV/contact links. Keep the homepage biography on Home.
- Research interests use a definition list with labels beside the descriptions on desktop and above them on mobile. Keep these rules scoped through `.about-story` in `about.css`.
- Link concrete examples of work from the relevant interest, including inference optimisation and local-model orchestration posts.
- Video articles use a native player with controls, inline mobile playback, a poster image, and metadata-only preloading. Do not autoplay the video.
- Keep the player within the article width at a 16:9 aspect ratio. Use `video-post.css` for article-specific presentation.
- Publish the approved 1080p web copy with its original audio track. Keep source originals and quality-comparison tools outside the repository.
- Update both the blog listing and the homepage latest-post preview when publishing a new article. Include the authored date and matching thumbnail.

## Files and change scope

| File | Responsibility |
| --- | --- |
| `style.css` | Shared theme tokens, typography, reading layout, header, footer, and common controls |
| `theme.js` | Theme preference and toggle behaviour |
| `lessons.css` | Shared lesson layouts and control conventions |
| `learn.css` and `learn.js` | Catalog layout, filtering, and group behaviour |
| `blog.css` | Blog previews and article reading styles |
| `home.css` | Approved homepage introduction, lesson rows, post preview, and footer layout |
| `about.css` | About interests, teaching rationale, and contact layout |
| `video-post.css` | Embedded video and prompt presentation in blog articles |
| `git.css` and `git.js` | Git lesson presentation and practice repository |
| `ai/course.css` and `ai/workbench.css` | AI course diagrams, controls, and lesson workbench |

Scope page-specific rules to their components or page class. Avoid overrides that accidentally change another lesson. Version stylesheet references when a published markup change requires new CSS and old cached rules could break the page.

Do not reorganize the repository as part of visual work unless explicitly requested. The previous repository-cleanup request was cancelled.

## Review and publishing

1. Build and show a local preview first. Keep unapproved mockups separate from the real homepage.
2. Check both themes at 320px, 360px, 390px, 430px, tablet widths, and desktop widths.
3. Check larger text settings, keyboard navigation, focus visibility, pointer and touch behaviour, and reduced motion.
4. Confirm no horizontal page overflow, clipped titles, overlapping controls, stretched images, or unstable demo navigation.
5. Run meaningful checks for changed interactions and inspect screenshots. A page that fits the viewport can still have an oversized or awkward component.
6. Preserve normal direct-link behaviour and existing lesson interactions.
7. Show the user what changed and wait for their explicit instruction before pushing to GitHub. A previous push request is not blanket permission for future updates.

Keep this reference aligned with the implemented theme and newly approved decisions. Clearly label proposals and pending local changes.
