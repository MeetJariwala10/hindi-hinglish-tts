# Architecture

One page on how the project is put together. For how a single piece of text travels through it, see [FLOW.md](FLOW.md); for the formats, [DATA.md](DATA.md); for why it is built this way, [DECISIONS.md](DECISIONS.md).

## The shape of it

The project is a static website built from plain files by one script. There is no server, no database and nothing to install.

```text
  guide/*.md  ─┐
  data/*.json ─┼─▶ scripts/build.py ─▶ site/data.js ─▶ site/index.html + site/js/*.js ─▶ the reader's browser
  research/*  ─┘    (+ markdown.py,     (committed)      (static files, no server needed)
                     static.py) ─▶ static tables in guide/*.md and catalogue/*.md, for GitHub readers
```

## The parts and what each owns

| Part | Owns | Written by |
|---|---|---|
| `guide/` | The chapters, in Markdown. `guide/README.md` is the contents and decides chapter order and parts. | People |
| `data/` | Structured catalogues (models, providers, benchmarks, papers, serving), the site's own text (`pages.json`, `site.json`), and structured summaries of research (`audio_quality.json`, `curation_plan.json`, `corpus_picks.json`). | People |
| `research/` | The raw research: notes (`.md`) and records (`.jsonl`). The build reads the records directly: datasets, frameworks, curation pipelines, quality findings and tools, language and GPU audits. | Research passes, then people |
| `scripts/build.py` | Reads everything above, cleans it to the copy rules, escapes markup, merges the research records into the catalogues, renders the chapters, and writes `site/data.js`. | Code |
| `scripts/markdown.py` | Renders chapter Markdown to HTML. Escapes any raw HTML; turns `<!-- embed: ... -->` lines into placeholders and skips the static copies under them. | Code |
| `scripts/static.py` | Writes a plain Markdown copy of each live table under its embed line, and the `catalogue/*.md` pages, so the guide reads completely on GitHub. Its filters mirror `records.js`. | Code |
| `catalogue/` | Plain Markdown versions of the site's catalogue pages. Chapters link here; on the site those links open the live pages. | The build |
| `scripts/publish.py` | Writes the public website into `_site/`: a static page per chapter and catalogue with its own title, description, canonical address and structured data, a sitemap, and the interactive site under `/app/` (marked noindex). Run by `.github/workflows/pages.yml`. | Code |
| `scripts/check.py` | Everything the build does not check: links, embeds, record values, secrets, and that `site/data.js` is current. | Code |
| `site/data.js` | One `window.TTS = {...}` object holding all text and data. Generated; never edited by hand. | The build |
| `site/js/core.js` | Shared helpers, page components (tables, filters, dialogs, tooltips), the router and search. | Code |
| `site/js/records.js` | How each kind of record (model, dataset, provider, tool, pipeline, GPU tier) is tagged, filtered and shown in a dialog. | Code |
| `site/js/pages.js` | The catalogue pages: models, datasets, providers, tools, GPU, papers, benchmarks, leaderboards. | Code |
| `site/js/guide.js` | The contents page, each chapter, and the live tables chapters embed. | Code |
| `site/styles.css` | The whole look, as design tokens and components. See [DESIGN.md](DESIGN.md). | Code |

## Trust boundaries

Two kinds of outside input enter the project, and both are handled at the boundary:

1. **Contributed text and data** (pull requests to `guide/`, `data/` and `research/`). The build escapes every HTML tag except `strong`, `em` and `code` in the data files shown as markup, and the Markdown renderer escapes all raw HTML and drops `javascript:` links. The site then escapes every other value it shows. See [THREAT.md](THREAT.md).
2. **External links** to papers, repositories and datasets. They open in a new tab with `rel="noopener"`, and only `http`, `https`, `mailto`, in-page and relative links are kept. Whether a link points somewhere trustworthy is a review question, not a code one.

The site sends nothing anywhere. It loads no fonts, scripts or images from the internet, and stores only the reader's theme choice in their own browser.

## Where it runs

Anywhere that serves static files, or nowhere: `site/index.html` works opened straight from disk. The public website is `_site/`, built by `scripts/publish.py` and deployed to GitHub Pages by `.github/workflows/pages.yml`. `scripts/serve.py` serves the repository locally for previews and sharing.

To publish: in the repository's settings, under Pages, set Source to "GitHub Actions"; every push to `main` then deploys. To preview the published site locally, run `python3 scripts/publish.py && python3 -m http.server 8000 --bind 127.0.0.1 -d _site`. A fork must first change `site_url` and `repo_url` in `data/site.json`.
