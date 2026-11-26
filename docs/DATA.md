# Data

Every data file, its shape, who writes it, who reads it and roughly how big it is. Field-level detail for dataset records is in [`research/expressive-datasets-SCHEMA.md`](../research/expressive-datasets-SCHEMA.md).

## Rules that apply to all of it

- **Missing is empty, not zero.** A fact the source does not state is left out or written as `""`. The site shows it as a dash with "Not stated in the source".
- **JSON-lines files are append-only.** In `research/*.jsonl`, a later line with the same `name` replaces an earlier one (`build.py: load_jsonl`). Correct a record by appending a new line.
- **Text is plain.** Only `data/models.json`, `benchmarks.json`, `picks.json` and `architecture.json` may contain markup, and only `<strong>`, `<em>`, `<code>`, `<b>`, `<i>` and `<br>`; the build escapes anything else (`build.py: MARKUP_FILES`, `sanitize`). Everywhere else, text is escaped when shown.
- **Copy rules are applied by the build** to data (`build.py: clean`): en dashes between numbers become "to", other dashes become commas, arrows become words.

## `data/` (written by people)

| File | Shape | Read by | Notes |
|---|---|---|---|
| `models.json` | list of 88 objects | Models catalogue, chapters 1 to 3 and 8 | Short keys: `n` name, `o` organisation, `s` streaming (`native`, `partial`, `none`), `comm` commercial (bool), `lic`, `lang`, `a` architecture, `p` parameters, `lat`/`latd` latency and its detail, `clone`/`cl`, `ctrl`, `tr`, `train_src` (`official`, `community`, `none`), `l` links as `[label, url]` pairs. The build attaches `lx` (language audit) and `gx` (GPU sizing). |
| `providers.json` | `{providers: [...], summary, leaderboard_only}` | Providers catalogue, chapter 4 | 47 providers; `status` is set only when a provider is not active. |
| `benchmarks.json` | list of 25 | Benchmarks page, chapter 10 | `cat` groups them. |
| `papers.json` | `{landmark, codecs, recent: {columns, rows}, lineage, caveats}` | Papers page | Rows are lists matching `columns`. |
| `architecture.json` | `{question, quote, families}` | Chapter 1 | 11 families; `streams` is `yes` or `no`. |
| `picks.json` | list of 6 | Chapter 2 shortlist | `why`, `points` and `catch` may hold markup. |
| `hinglish.json` | conventions, pipeline, rules, dataset lines, models, vendors, papers, tools, options | Chapter 3 | |
| `datasets.json` | cases, io_shapes, formats, audio_specs, controls, annotation, spec, and the original 54-dataset list | Chapters 5, 8, 13 | The 54-dataset list now only supplies goal tags (`cases`) to the catalogue. |
| `audio_quality.json` | answer, categories, specs, expressive, indic, recipe, unknowns | Chapter 5 | A structured summary of `research/tts-data-quality.md`. |
| `curation_plan.json` | answer, steps, gaps | Chapter 7 | A structured summary of `research/tts-curation-frameworks.md`. |
| `corpus_picks.json` | groups of `{name, why}` | Chapter 6 | Each `name` must match a dataset name exactly; the build checks. |
| `serving.json`, `questions.json`, `arena_ttsv2.json`, `lb_*.json`, `eng_blogs.json` | small lists | Chapters 9, 15, leaderboards, providers | |
| `pages.json` | `{page id: {title, count, help, lead, notes}}` | Every catalogue page's heading | `count` may contain `{n}`. `lead` and `notes` may use Markdown links and bold. |
| `research_notes.json` | `{file name: description}` | Chapter 17's research table | Add an entry when you add a research file. |
| `site.json` | title, subtitle, `repo_url`, `site_url` | Header, links | Set `repo_url` once the repository is public. |

## `research/` (written by research passes; read by the build)

| Files | Becomes | Size |
|---|---|---|
| `expressive-datasets-{hindi,english,quality}.jsonl` | `corpus`, merged by name | 277 datasets after merging |
| `language-audit-{A,B}.jsonl` | `models[].lx` | 88 records |
| `gpu-requirements-{A,B}.jsonl` | `models[].gx` | 88 records |
| `frameworks-libraries.jsonl` | `frameworks` | 124 tools |
| `tts-curation-frameworks.jsonl` | `curation` | 55 pipelines |
| `tts-data-quality-findings.jsonl` | `quality_findings` | 108 findings |
| `tts-data-quality-tools.jsonl` | `quality_tools` | 49 tools |
| `*.md` | listed in `research`, with titles and line counts | 25 notes |

## Generated Markdown (written by the build)

- **Static tables in chapters:** under each `<!-- embed: ... -->` line, between `<!-- static -->` and `<!-- /static -->`. Regenerated on every build; never edit them.
- **`catalogue/*.md`:** one file per site catalogue page, plus an index. Chapters link to these; on the site the links open the live pages.

## `site/data.js` (written by the build)

One object, `window.TTS`, with one key per `data/` file plus `corpus`, `frameworks`, `frameworks_stack`, `curation`, `quality_findings`, `quality_tools`, `guide` (`title`, `intro_html`, `parts`, `chapters`), `research` and `built`. About 1.3 MB. It is committed so the site works without a build; `check.py` fails if it is out of date.

**Trade-off:** one file keeps the site simple and makes it work from disk, at the cost of loading everything up front. At 1.3 MB that is fine; past about 5 MB, consider splitting it (see [FAILURE.md](FAILURE.md)).
