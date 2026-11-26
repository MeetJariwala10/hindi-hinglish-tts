# Flow

How things actually travel through the code, traced end to end. When you change one of these paths, update the trace.

## 1. A chapter, from Markdown to the screen

1. `guide/README.md` lists the chapter under a `## Part` heading. `build.py: build_guide()` reads that list to get the order and the part.
2. `build_guide()` reads `guide/03-hinglish.md` and calls `markdown.py: render(md, link)`.
   - `render()` turns headings into `<h2 id="...">` and collects them for the "On this page" links and search.
   - A line `<!-- embed: conventions -->` becomes `<div class="embed" data-embed="conventions" data-args="">`.
   - Before rendering, `static.py: with_static()` writes a plain Markdown copy of the embed's table under the embed line, between `<!-- static -->` and `<!-- /static -->`, and the build saves the chapter file. `render()` skips that copy, so the site shows only the live table and GitHub shows only the copy.
   - Every link goes through `build.py: link_for()`. `03-hinglish.md#rules` becomes `#guide/hinglish?at=rules`; `../catalogue/models.md#f=native` becomes `#models?f=native`; repository files become GitHub links when `data/site.json` names the repository.
3. The chapter's title (its `#` heading), summary (its first `>` line), HTML, headings, word count and git date go into `bundle["guide"]["chapters"]`, then into `site/data.js`.
4. In the browser, `core.js: route()` reads the address `#guide/hinglish`, finds `PAGES.guide` (in `guide.js`) and calls it with the sub-path `hinglish`.
5. `guide.js: chapter()` returns the page HTML and registers `fillEmbeds` to run after the HTML is inserted (`U.after`).
6. `route()` inserts the HTML and runs the queued functions (`flush`). `fillEmbeds()` finds each `.embed` placeholder and calls `EMBEDS[name](args)`, which draws the table from `window.TTS` using the helpers in `records.js`.
7. If the address has `?at=rules`, `route()` scrolls to that heading.

## 2. A dataset, from a research line to a table row

1. A research pass (or a contributor) appends a JSON line to `research/expressive-datasets-hindi.jsonl`.
2. `build.py: load_jsonl()` reads the file. A later line with the same `name` replaces an earlier one.
3. `build.py: merge_corpus()` merges all `expressive-datasets-*.jsonl` files by name (plus the short `ALIASES` list). When two passes wrote the same dataset, the Hindi pass decides `hindi`, `hinglish` and `script`, the English pass decides `english`, and otherwise the first value given wins.
4. `walk(..., quoted=True)` applies the copy rules and drops emoji from the quoted text.
5. The merged list becomes `bundle["corpus"]` in `site/data.js`. `build.py` also checks that every name in `data/corpus_picks.json` exists in it.
6. In the browser, `pages.js: PAGES.datasets` sorts the list best-first (`records.js: score`) and hands it to `core.js: listView()`, with the filters and groups from `records.js`.
7. `listView()` draws the rows, keeps the search, filters and sort in the address (`setQ`), and opens `records.js: openDataset()` when a row is clicked or `?open=` names it.
8. In a chapter, `<!-- embed: datasets f=hi,qab limit=12 -->` reaches `guide.js: EMBEDS.datasets`, which uses the same filters and `score`, shows the first 12, and links to the catalogue with the same filters.

## 3. A click on a filter

1. `listView()` updates its set of active filters and calls `setQ({f: ...})`.
2. `setQ()` rewrites the address with `history.replaceState`, so the filter is in the link but the back button still leaves the page.
3. `draw()` filters, sorts and redraws only the table body.

## 4. A build and a check

1. `python3 scripts/build.py`: reads `data/*.json` (cleaning and escaping), attaches the language and GPU audits to models, loads and merges the research records, renders the guide, lists the research files, and writes `site/data.js`. It stops without writing if any problem was recorded.
2. `python3 scripts/check.py`: builds again into a temporary file and compares it with the committed `site/data.js` (ignoring git dates), then checks copy rules, links, embeds, record values and secrets.
