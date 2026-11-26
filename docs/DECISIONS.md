# Decisions

Why the project is built the way it is. Each entry records the options considered, so the rejected ones are not re-argued later. Newest first.

---

## D-013: Publish static pages for search engines, keep the interactive site alongside
Date: 2026-11-26
Context: The guide should be found through search. The interactive site keeps every view behind one address (`#guide/...`), and search engines treat everything after `#` as the same page.
Options: 1) switch the interactive site to path-based routing 2) render static pages at publish time, one per chapter and catalogue, and keep the interactive site under `/app/` 3) do nothing
Chosen: 2
Why: Each chapter gets its own address, title, description and plain-HTML tables that need no JavaScript, while the interactive site keeps working from `file://` (D-002, D-003), which path routing would break. The static pages come from the same Markdown and static table copies GitHub readers see.
Trade-off: Two renderings of the same content; the interactive copy is marked noindex with a canonical link so it does not compete in search.
Revisit if: the interactive site no longer needs to open from disk.

## D-012: The local server listens only on this machine by default
Date: 2026-11-26
Context: `serve.py` previews the guide over HTTP and can share it on a local network.
Options: 1) always listen on all interfaces 2) localhost by default, `--lan` to share
Chosen: 2
Why: Opening a port to the whole network should be a deliberate act, not a side effect of previewing.
Trade-off: One more flag to type when you do want to share.
Revisit if: never, unless the server grows features that need it.

## D-011: Escape at build time and again at render time
Date: 2026-11-26
Context: Once the repository is public, anyone can propose changes to data that the site shows.
Options: 1) trust data files 2) escape everything at render 3) allow a few formatting tags, escape the rest at build, and escape all other values at render
Chosen: 3
Why: The model and benchmark records use `<strong>`, `<em>` and `<code>` for readability. Allowing exactly those, with no attributes, keeps the formatting and closes the door on scripts and odd links. Markdown chapters escape all raw HTML.
Trade-off: A contributor who writes other tags sees them shown as text.
Revisit if: a richer format is needed; then move those fields to Markdown rather than widen the allow-list.

## D-010: No Content-Security-Policy header
Date: 2026-11-26
Context: A CSP would be a second line of defence against injected scripts.
Options: 1) a strict CSP meta tag 2) none, relying on escaping
Chosen: 2
Why: `script-src 'self'` does not reliably match `file://` pages in every browser, and opening the guide straight from disk is a core feature. The site also loads nothing from the internet and has no inline event handlers.
Trade-off: One fewer layer if escaping ever fails.
Revisit if: the guide is only ever served over HTTP, or a future CSP level handles `file://` consistently.

## D-009: Build dates come from git, not file times
Date: 2026-11-26
Context: The site shows when each chapter last changed.
Options: 1) file modification times 2) the last git commit touching the file 3) no dates
Chosen: 2
Why: After a clone, every file's modification time is the clone time, which is meaningless.
Trade-off: A file not yet committed has no date; `check.py` ignores these dates when comparing builds.
Revisit if: the site is built outside git.

## D-008: Chapters are Markdown, with live tables as HTML comments
Date: 2026-11-26
Context: The guide should read well on GitHub and on the website.
Options: 1) chapters as HTML strings in JavaScript 2) Markdown with a custom embed syntax 3) Markdown with embeds as `<!-- embed: ... -->` comments
Chosen: 3
Why: GitHub hides HTML comments, so a chapter reads as plain prose there, while the site swaps each comment for a live table. Writers edit text files, never code.
Trade-off: On GitHub, readers do not see the tables, so each chapter must make sense without them.
Revisit if: GitHub starts rendering something better, or the tables become essential to the argument.

## D-007: A small Markdown renderer instead of a library
Date: 2026-11-26
Context: The build needs Markdown to HTML.
Options: 1) a PyPI library 2) a small renderer for exactly the features the chapters use
Chosen: 2
Why: Keeps the build dependency-free (D-001), and lets the renderer escape raw HTML and handle the embed comments.
Trade-off: Less of Markdown is supported: one level of list nesting, no footnotes, no reference-style links.
Revisit if: chapters need features the renderer lacks; then reconsider a library.

## D-006: Datasets are merged by name, not by link
Date: 2026-11-20
Context: Two research passes recorded some of the same datasets.
Options: 1) merge by shared link 2) merge by name plus a short alias list 3) keep duplicates
Chosen: 2
Why: Merging by link wrongly joined different datasets that share a repository or vendor page; Emilia (non-commercial) and Emilia-YODAS (CC BY) share one repository. Each pass decides the fields about its own language.
Trade-off: A dataset recorded under two different names needs an alias entry in `build.py`.
Revisit if: duplicates become common; then add a stable `id` field to records.

## D-005: Audio quality and expressiveness are graded separately
Date: 2026-11-19
Context: Readers need to find data that is both clean and lively.
Options: 1) one overall score 2) two independent grades
Chosen: 2: quality A to D, expressiveness high, medium or low
Why: The research found these vary independently: a studio news reading is clean and flat, a podcast is lively and noisy. One score would hide that.
Trade-off: Grades are judgements from each dataset's own description, not measurements.
Revisit if: someone measures the datasets with the same tools; then add the measurements alongside.

## D-004: JSON-lines research records are append-only
Date: 2026-11-19
Context: Research passes write records while they work, and records need correcting later.
Options: 1) edit records in place 2) append, with the last line for a name winning
Chosen: 2
Why: Agents and people can write safely while working, and the history of a correction stays visible in the file.
Trade-off: Files grow; old lines remain.
Revisit if: files grow past a few megabytes; then compact them in one reviewed commit.

## D-003: One committed data.js
Date: 2026-10-27
Context: The site needs the data, and must work opened from disk.
Options: 1) fetch JSON files at runtime 2) one generated script that sets a global
Chosen: 2
Why: Browsers block `fetch` from `file://` pages; a script tag works everywhere. Committing it means readers never need to build.
Trade-off: The whole bundle loads at once (about 1.3 MB), and contributors must rebuild and commit it; `check.py` enforces that.
Revisit if: the bundle passes about 5 MB.

## D-002: Classic scripts, not ES modules
Date: 2026-11-26
Context: The site's code was split into four files.
Options: 1) ES modules with `import` 2) classic scripts sharing one `window.U` namespace
Chosen: 2
Why: Browsers refuse module imports from `file://` pages, which would break opening the guide from disk.
Trade-off: Load order matters (`index.html` lists it), and the files share one global.
Revisit if: opening from disk stops mattering.

## D-001: No dependencies and no build tools
Date: 2026-09-25
Context: The project is a reference that should still work years from now and be easy to contribute to.
Options: 1) a framework and bundler 2) plain HTML, CSS, JavaScript and standard-library Python
Chosen: 2
Why: Nothing to install, nothing to update, nothing to break; any contributor can read every line.
Trade-off: Components and routing are written by hand.
Revisit if: the site needs features that would be hard to build by hand, such as server-side search.
