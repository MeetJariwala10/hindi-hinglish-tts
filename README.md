# Hindi & Hinglish TTS Guide

**Open-source, streaming text-to-speech for Hindi, Hinglish and English: a field guide.** Which models can stream, which can speak or learn Hindi and Hinglish, what to train them on, how to clean that data, what hardware you need, and how to serve and measure the result. Every fact links to its primary source.

It is written for engineers building real-time voice agents who want to run their own voice on open models, especially for Indian users who mix Hindi and English in one sentence.

## Read it

- **On the website:** https://meetjariwala10.github.io/hindi-hinglish-tts/ , or open [`site/index.html`](site/index.html) straight from disk. The website has live, filterable tables inside every chapter, plus searchable catalogues of models, datasets, providers, tools and papers.
- **On GitHub:** start with the [contents](guide/README.md). Every chapter is a Markdown file in [`guide/`](guide/) and reads on its own, with plain copies of its tables; the [catalogue](catalogue/README.md) has every list in full.

## What is inside

| | |
|---|---|
| [**The guide**](guide/README.md) | 18 chapters: five questions to start, then choosing a model, building the data and training, shipping, a toolkit of cheat sheets, checklists and templates, and a worked example on a 16 GB GPU |
| **88 open models** | Streaming, English, Hindi and Hinglish support, Hindi training path, licence, training code and GPU needs for each |
| **277 speech datasets** | Graded for audio quality (studio to recognition-only) and expressiveness, with access route, licence and links |
| **47 closed providers** | Architecture, latency, Indian languages, pricing and status, as a reference to beat |
| **179 tools** | Training and serving frameworks, data curation pipelines, quality metrics, and the training code for every model |
| **136 papers, 25 benchmarks** | The architecture lineage, and what each benchmark does and does not measure |

The research was done between September and November 2026. Open models change monthly: each fact is true on the date it was checked, and each record carries that date.

## How it is built

There is nothing to install. The text and data are plain files, and one Python script (standard library only) turns them into the single data file the website reads.

```text
guide/       the chapters, one Markdown file each; guide/README.md sets their order
data/        catalogues and page text as JSON
research/    the raw research: notes, search logs and the JSON-lines records the tables are built from
site/        the website: index.html, styles.css, js/, and data.js (generated, committed)
catalogue/   plain Markdown versions of the website's catalogues, for GitHub readers (generated, committed)
scripts/     build.py, check.py, publish.py, serve.py, markdown.py, static.py and tests
docs/        how the project works: architecture, data formats, decisions, testing, threats, writing rules
```

To rebuild after changing anything in `guide/`, `data/` or `research/`:

```bash
python3 scripts/build.py
```

Before you commit, run the checks and the tests:

```bash
python3 scripts/check.py && python3 -m unittest discover -s scripts -p "test_*.py"
```

To preview over HTTP (only needed for sharing; opening the file works too), run `python3 scripts/serve.py`, or add `--lan` to share it on your local network.

## Publish it with GitHub Pages

The workflow `.github/workflows/pages.yml` publishes the guide on every push to `main`. In the repository's settings, under Pages, set **Source** to **GitHub Actions**; the site then appears at the `site_url` in `data/site.json`.

`scripts/publish.py` writes the published site into `_site/` (not committed): one page per chapter and per catalogue, each with its own address, title, description and structured data, plus a sitemap. Search engines can index every chapter separately, which they cannot do with the single-page interactive site; that one is published too, under `/app/`. To preview the published site on your own machine:

```bash
python3 scripts/publish.py && python3 -m http.server 8000 --bind 127.0.0.1 -d _site
```

If you fork the guide, change `site_url` and `repo_url` in `data/site.json` first.

## Contribute

Corrections and additions are welcome, especially measurements: Hindi and Hinglish quality, latency under load, and anything listed under [open questions](guide/15-open-questions.md). Every claim needs a source. [CONTRIBUTING.md](CONTRIBUTING.md) explains how to add a model or dataset, how to change a chapter, and what the checks expect.

## Licence

- **Code** (`site/`, `scripts/`): [MIT](LICENSE).
- **Text and data** (`guide/`, `data/`, `research/`, `docs/`): [CC BY 4.0](LICENSE-CONTENT.md). You may reuse and adapt them, including commercially, with credit.

The datasets, models and papers this guide describes have their own licences. The guide records them but does not change them: check each one before you use it.
