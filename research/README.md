# Research archive

The raw research behind the guide: notes from each research pass, the search logs, and the JSON-lines records that the site's tables are built from. These are working notes, kept as they were written so that every claim in the guide can be traced to its source. They are denser and less polished than the [guide](../guide/README.md).

## How to read these files

- **`.md` notes** are what each research pass found, with a source link after each claim. The dataset and curation notes also log every search query and dead end.
- **`.jsonl` records** hold one JSON object per line. The build reads them directly; [`docs/DATA.md`](../docs/DATA.md) says which file feeds which table. A later line with the same `name` replaces an earlier one, so corrections are appended, not edited in place.
- **Dates matter.** The research ran from September to November 2026. Each record says when it was checked; treat every fact as true on that date.
- **Claims are the sources' own.** Latencies, language support and licences are as each model card, paper or vendor states them, unless a note says they were measured.

## Files

| File | What it holds |
|---|---|
| [`architecture-families.md`](architecture-families.md) | The eleven architecture families and why each can or cannot stream, with the papers behind them. The source for chapter 1. |
| [`benchmarks-core.md`](benchmarks-core.md) | The core TTS benchmarks: what each measures, its method, whether it is maintained, and what it misses. |
| [`benchmarks-expressivity.md`](benchmarks-expressivity.md) | Benchmarks for expressiveness, emotion and instruction following. |
| [`benchmarks-indic-multilingual.md`](benchmarks-indic-multilingual.md) | Indian-language and multilingual benchmarks, including SpeechArenaBench, LIMMITS and the Bhashini registry. |
| [`closed-source-providers.md`](closed-source-providers.md) | The research on 47 commercial TTS providers: architecture, streaming, latency, languages, pricing and status. |
| [`datasets-controllability.md`](datasets-controllability.md) | Datasets and annotation schemes for controlling emotion, style, speed and non-verbal sounds. |
| [`datasets-formats-voices-cloning-multilingual.md`](datasets-formats-voices-cloning-multilingual.md) | Training formats by model, data needs for preset voices, cloning and new languages, and the first dataset survey. |
| [`engineering-blogs.md`](engineering-blogs.md) | Engineering posts from providers and labs on how they build and serve TTS. |
| [`expressive-datasets-SCHEMA.md`](expressive-datasets-SCHEMA.md) | The record format for every dataset in the catalogue: each field and its allowed values. |
| [`expressive-datasets-english.jsonl`](expressive-datasets-english.jsonl) | Dataset records for English: global, Indian and Indian-accented. One JSON object per line. |
| [`expressive-datasets-english.md`](expressive-datasets-english.md) | The English dataset search: every query, where it was run, dead ends, and a summary. |
| [`expressive-datasets-hindi.jsonl`](expressive-datasets-hindi.jsonl) | Dataset records for Hindi and Hinglish. One JSON object per line. |
| [`expressive-datasets-hindi.md`](expressive-datasets-hindi.md) | The Hindi and Hinglish dataset search: every query, where it was run, dead ends, and a summary. |
| [`expressive-datasets-quality.jsonl`](expressive-datasets-quality.jsonl) | Datasets found while researching training-audio quality. |
| [`frameworks-libraries.jsonl`](frameworks-libraries.jsonl) | Records for 124 frameworks and libraries: training, serving, agents, data processing, text frontends and evaluation. |
| [`frameworks-libraries.md`](frameworks-libraries.md) | The frameworks research, including the recommended stack for English, Hindi and Hinglish. |
| [`gpu-requirements-A.jsonl`](gpu-requirements-A.jsonl) | GPU sizing records, first half of the models: run, LoRA and full fine-tune, documented or estimated. |
| [`gpu-requirements-A.md`](gpu-requirements-A.md) | Notes and sources behind the first half of the GPU sizing. |
| [`gpu-requirements-B.jsonl`](gpu-requirements-B.jsonl) | GPU sizing records, second half of the models. |
| [`gpu-requirements-B.md`](gpu-requirements-B.md) | Notes and sources behind the second half of the GPU sizing. |
| [`hinglish-input-pipeline.md`](hinglish-input-pipeline.md) | How to turn a language model's Hinglish output into text a TTS model reads well: transliteration, language ID, normalisation, tested tools and the recommended pipeline. |
| [`hinglish-practice.md`](hinglish-practice.md) | How Hinglish is written in datasets, models and vendor documentation, with real dataset lines. The source for chapter 3. |
| [`language-audit-A.jsonl`](language-audit-A.jsonl) | English, Hindi and Hinglish audit records, first half of the models. |
| [`language-audit-A.md`](language-audit-A.md) | Notes and evidence behind the first half of the language audit. |
| [`language-audit-B.jsonl`](language-audit-B.jsonl) | English, Hindi and Hinglish audit records, second half of the models. |
| [`language-audit-B.md`](language-audit-B.md) | Notes and evidence behind the second half of the language audit. |
| [`latest-sweep-2026-09-25.md`](latest-sweep-2026-09-25.md) | A sweep for models and changes released in late September 2026. |
| [`new-open-models-2026-09.md`](new-open-models-2026-09.md) | Open models released in September 2026, checked against the same questions as the rest. |
| [`raw-model-notes.md`](raw-model-notes.md) | The first model survey, kept for the record. |
| [`research-papers.md`](research-papers.md) | The architecture, codec and recent papers, with citation counts and the lineage of model families. |
| [`serving-stacks.md`](serving-stacks.md) | Serving runtimes for streaming TTS and which models each supports. |
| [`tts-curation-frameworks.jsonl`](tts-curation-frameworks.jsonl) | Records for 55 data curation frameworks and pipelines: steps, languages, scale, licence and status. |
| [`tts-curation-frameworks.md`](tts-curation-frameworks.md) | The curation framework research: comparison, notes per framework, the recommended pipeline, gaps and the search log. |
| [`tts-data-quality-findings.jsonl`](tts-data-quality-findings.jsonl) | 108 findings on what training audio should look like, each with its source. |
| [`tts-data-quality-tools.jsonl`](tts-data-quality-tools.jsonl) | 49 quality metrics, enhancement models, separators, aligners and pipelines, with the cut-offs others used. |
| [`tts-data-quality.md`](tts-data-quality.md) | The report on what audio TTS models train on and what training audio should look like. The source for chapter 5. |

To add a file here, also add a one-line description to `data/research_notes.json`, which feeds this table on the website.
