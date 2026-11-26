# How this guide was researched

> Every fact in this guide was read from its primary source and written down with a link. This chapter explains how, what that means for how far you can trust it, and where to find the raw research.

## The method

The research was done between September and November 2026, in passes, each with a narrow brief:

- **Models.** Every open-weight TTS model that was actively used or recently released was checked against its model card, paper and repository: streaming, languages, licence, training code and latency claims.
- **Language and GPU audits.** Each of the 88 models was audited separately for English, Hindi and Hinglish support, including whether its tokenizer covers Devanagari, and for the smallest GPU that can run, LoRA fine-tune and fully fine-tune it.
- **Closed providers, benchmarks, papers and frameworks.** Each was read from its own documentation or paper.
- **Datasets.** Two passes, one for Hindi and Hinglish and one for English, searched Hugging Face (many search terms and many organisations), the open web, GitHub, arXiv, OpenSLR and data catalogues such as the LDC, ELRA and TDIL. Every query was logged.
- **Training audio and curation.** One pass read the papers and model reports on what audio TTS models are trained on; another catalogued the frameworks that curate it.

The rule throughout: **no number from memory.** A fact was recorded only after it was read on its source, and the record says where and when. Where a source could not be opened, or two sources disagreed, the record says so.

The research was carried out with AI research agents working from written briefs, with every report checked before it was used. Treat it as you would any careful literature review: a strong starting point, to be re-checked before you commit money to a decision.

## How far to trust it

- **Facts are true on the date they were checked.** Models, licences and datasets change monthly. Each record carries the date it was verified.
- **Claims are the authors' own.** Latency figures, language support and quality numbers are what each model's authors published, unless a page says they were independently measured.
- **Estimates are marked.** GPU requirements that were worked out from model size, rather than documented, are labelled as estimates.
- **Missing is not zero.** A dash in any table means the source did not say. It never means no or none.

If you find an error, please open an issue with the source that shows it.

## The raw research

Everything the guide is built from is in the `research/` folder of the repository: the notes from each pass, the structured records the site's tables are built from, and the search logs. These are working notes, kept as they were written so every claim can be traced; they are denser and less polished than the guide.

<!-- embed: research -->
<!-- static -->
| File | What it holds |
|---|---|
| [`architecture-families.md`](../research/architecture-families.md) | The eleven architecture families and why each can or cannot stream, with the papers behind them. The source for chapter 1. |
| [`benchmarks-core.md`](../research/benchmarks-core.md) | The core TTS benchmarks: what each measures, its method, whether it is maintained, and what it misses. |
| [`benchmarks-expressivity.md`](../research/benchmarks-expressivity.md) | Benchmarks for expressiveness, emotion and instruction following. |
| [`benchmarks-indic-multilingual.md`](../research/benchmarks-indic-multilingual.md) | Indian-language and multilingual benchmarks, including SpeechArenaBench, LIMMITS and the Bhashini registry. |
| [`closed-source-providers.md`](../research/closed-source-providers.md) | The research on 47 commercial TTS providers: architecture, streaming, latency, languages, pricing and status. |
| [`datasets-controllability.md`](../research/datasets-controllability.md) | Datasets and annotation schemes for controlling emotion, style, speed and non-verbal sounds. |
| [`datasets-formats-voices-cloning-multilingual.md`](../research/datasets-formats-voices-cloning-multilingual.md) | Training formats by model, data needs for preset voices, cloning and new languages, and the first dataset survey. |
| [`engineering-blogs.md`](../research/engineering-blogs.md) | Engineering posts from providers and labs on how they build and serve TTS. |
| [`expressive-datasets-SCHEMA.md`](../research/expressive-datasets-SCHEMA.md) | The record format for every dataset in the catalogue: each field and its allowed values. |
| [`expressive-datasets-english.jsonl`](../research/expressive-datasets-english.jsonl) | Dataset records for English: global, Indian and Indian-accented. One JSON object per line. |
| [`expressive-datasets-english.md`](../research/expressive-datasets-english.md) | The English dataset search: every query, where it was run, dead ends, and a summary. |
| [`expressive-datasets-hindi.jsonl`](../research/expressive-datasets-hindi.jsonl) | Dataset records for Hindi and Hinglish. One JSON object per line. |
| [`expressive-datasets-hindi.md`](../research/expressive-datasets-hindi.md) | The Hindi and Hinglish dataset search: every query, where it was run, dead ends, and a summary. |
| [`expressive-datasets-quality.jsonl`](../research/expressive-datasets-quality.jsonl) | Datasets found while researching training-audio quality. |
| [`frameworks-libraries.jsonl`](../research/frameworks-libraries.jsonl) | Records for 124 frameworks and libraries: training, serving, agents, data processing, text frontends and evaluation. |
| [`frameworks-libraries.md`](../research/frameworks-libraries.md) | The frameworks research, including the recommended stack for English, Hindi and Hinglish. |
| [`gpu-requirements-A.jsonl`](../research/gpu-requirements-A.jsonl) | GPU sizing records, first half of the models: run, LoRA and full fine-tune, documented or estimated. |
| [`gpu-requirements-A.md`](../research/gpu-requirements-A.md) | Notes and sources behind the first half of the GPU sizing. |
| [`gpu-requirements-B.jsonl`](../research/gpu-requirements-B.jsonl) | GPU sizing records, second half of the models. |
| [`gpu-requirements-B.md`](../research/gpu-requirements-B.md) | Notes and sources behind the second half of the GPU sizing. |
| [`hinglish-input-pipeline.md`](../research/hinglish-input-pipeline.md) | How to turn a language model's Hinglish output into text a TTS model reads well: transliteration, language ID, normalisation, tested tools and the recommended pipeline. |
| [`hinglish-practice.md`](../research/hinglish-practice.md) | How Hinglish is written in datasets, models and vendor documentation, with real dataset lines. The source for chapter 3. |
| [`language-audit-A.jsonl`](../research/language-audit-A.jsonl) | English, Hindi and Hinglish audit records, first half of the models. |
| [`language-audit-A.md`](../research/language-audit-A.md) | Notes and evidence behind the first half of the language audit. |
| [`language-audit-B.jsonl`](../research/language-audit-B.jsonl) | English, Hindi and Hinglish audit records, second half of the models. |
| [`language-audit-B.md`](../research/language-audit-B.md) | Notes and evidence behind the second half of the language audit. |
| [`latest-sweep-2026-09-25.md`](../research/latest-sweep-2026-09-25.md) | A sweep for models and changes released in late September 2026. |
| [`new-open-models-2026-09.md`](../research/new-open-models-2026-09.md) | Open models released in September 2026, checked against the same questions as the rest. |
| [`raw-model-notes.md`](../research/raw-model-notes.md) | The first model survey, kept for the record. |
| [`research-papers.md`](../research/research-papers.md) | The architecture, codec and recent papers, with citation counts and the lineage of model families. |
| [`serving-stacks.md`](../research/serving-stacks.md) | Serving runtimes for streaming TTS and which models each supports. |
| [`tts-curation-frameworks.jsonl`](../research/tts-curation-frameworks.jsonl) | Records for 55 data curation frameworks and pipelines: steps, languages, scale, licence and status. |
| [`tts-curation-frameworks.md`](../research/tts-curation-frameworks.md) | The curation framework research: comparison, notes per framework, the recommended pipeline, gaps and the search log. |
| [`tts-data-quality-findings.jsonl`](../research/tts-data-quality-findings.jsonl) | 108 findings on what training audio should look like, each with its source. |
| [`tts-data-quality-tools.jsonl`](../research/tts-data-quality-tools.jsonl) | 49 quality metrics, enhancement models, separators, aligners and pipelines, with the cut-offs others used. |
| [`tts-data-quality.md`](../research/tts-data-quality.md) | The report on what audio TTS models train on and what training audio should look like. The source for chapter 5. |
<!-- /static -->

## How the site is built

The chapters are Markdown files in `guide/`, the catalogues are JSON files in `data/` and JSON-lines records in `research/`, and one script, `scripts/build.py`, turns them into the single data file the website reads. There are no dependencies to install. The repository's `docs/` folder explains the architecture, the data formats and the decisions behind them, and [CONTRIBUTING.md](../CONTRIBUTING.md) explains how to add or correct something.
