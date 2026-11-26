# Testing

What to run before a change counts as done, and what a pass looks like. Paste real output into your pull request rather than saying "tests pass".

## 1. Build

```bash
python3 scripts/build.py
```

A pass prints one summary line and the size, for example:

```text
18 chapters in 6 parts; 88 models (language audit 88, GPU sizing 88); 277 datasets; 124 tools; 55 curation pipelines
wrote site/data.js (1300 KB)
```

If it prints `Build stopped:` followed by problems, nothing was written. The usual causes:

| Message | Fix |
|---|---|
| `dash or arrow left in ...` | The text has an em dash or arrow the cleaner could not convert; reword it. |
| `emoji in ...` | Remove the emoji from authored data. |
| `corpus_picks: 'X' is not a dataset` | A name in `data/corpus_picks.json` does not match any dataset record exactly. |
| `guide/README.md lists X, which does not exist` | The contents links to a chapter file that is missing. |

## 2. Checks

```bash
python3 scripts/check.py
```

A pass ends with `0 errors`; warnings are allowed. What each error means:

| Error | Fix |
|---|---|
| `... is out of date` (data.js, a chapter or a catalogue file) | Run the build and commit everything it changed. |
| `em dash`, `arrow`, `emoji` in a chapter | Reword. Code blocks and inline code are exempt. |
| `link to missing chapter`, `no heading #x` | Fix the link; heading ids are the heading text in lower case with hyphens. |
| `link to unknown site page` | Site links must name a real page: `guide`, `models`, `datasets`, `providers`, `tools`, `gpu`, `papers`, `benchmarks` or `leaderboards`. |
| `unknown embed`, `has no filter` | Use an embed and filter key that exist; the error lists the known ones. |
| `filter keys differ` | A filter was added to `site/js/records.js` or `scripts/static.py` but not both; mirror it. |
| `invalid JSON`, `is not one of` | Fix the record line, or append a corrected one. |
| `looks like a ...` | Remove the secret or local path. If it is a false alarm, reword so it does not match. |

## 3. The published site

```bash
python3 scripts/publish.py
```

A pass ends with `published N pages to _site/ (no broken links)`. It fails if `data/site.json` has no `site_url`, or if any link between published pages leads nowhere.

## 4. Tests

```bash
python3 -m unittest discover -s scripts -p "test_*.py"
```

A pass ends with `OK` (32 tests at the time of writing). The tests cover the copy rules, escaping, the Markdown renderer, link mapping, static tables and dataset merging. Add a test when you change any of those.

## 5. In a browser

Open `site/index.html` and check by hand. This is the one path a real reader takes, and no script covers it:

1. The contents page loads, and **Start reading** opens chapter 0.
2. The chapter you changed reads correctly, its live tables are filled, and clicking a table row opens a details dialog.
3. A catalogue page filters, sorts and searches; the address changes as you click, and reloading keeps the state.
4. Search (press `/`) finds a chapter heading and a model.
5. Switch the theme to Light and Dark; nothing is unreadable.
6. At 375 px wide (your browser's device mode) nothing scrolls sideways.
7. The browser console shows no errors.

## Continuous integration

`.github/workflows/check.yml` runs the tests and `check.py` on every push and pull request. A red check means one of the steps above fails.
