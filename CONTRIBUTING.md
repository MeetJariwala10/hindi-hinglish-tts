# Contributing

Thank you for helping. This guide is only useful if it is right, so the rules below are mostly about evidence. They are short; please read them before opening a pull request.

## The one rule: every claim has a source

Every number, licence, language claim and recommendation must trace to a primary source: a model card, a paper, a repository, a dataset page or the vendor's own documentation. Write the claim the way the source states it, link the source, and say when you read it. If a source is unclear or two sources disagree, say so rather than picking one. A missing fact is left empty; it is shown as a dash, which readers understand as "not stated", never as zero.

If you measured something yourself, say how: the hardware, the test set, the command and the date.

## What to change, and where

| You want to | Edit | Then |
|---|---|---|
| Fix or improve a chapter | `guide/NN-name.md` | Rebuild, check |
| Add or correct a dataset | Append a line to `research/expressive-datasets-hindi.jsonl` or `-english.jsonl` | Rebuild, check |
| Add or correct a model | `data/models.json`, and its audit line in `research/language-audit-*.jsonl` and `research/gpu-requirements-*.jsonl` | Rebuild, check |
| Add or correct a tool or pipeline | Append a line to `research/frameworks-libraries.jsonl` or `research/tts-curation-frameworks.jsonl` | Rebuild, check |
| Change a catalogue page's intro text | `data/pages.json` | Rebuild, check |
| Change how the site looks or works | `site/` | Check in light and dark, and at 375 px wide |

Two kinds of text are generated, so never edit them by hand: the tables between `<!-- static -->` and `<!-- /static -->` in chapters, which copy the live table named on the line above them, and everything in `catalogue/`. Change the data and rebuild instead.

In the `.jsonl` files, **append a line rather than editing an old one**: the last line for a given name wins, so a correction is a new line, and the history of what changed stays readable. The format for dataset records is in [`research/expressive-datasets-SCHEMA.md`](research/expressive-datasets-SCHEMA.md), and [`docs/DATA.md`](docs/DATA.md) describes every data file.

## Build and check

There is nothing to install beyond Python 3.9 or newer.

```bash
python3 scripts/build.py          # writes site/data.js, the static tables in guide/, and catalogue/
python3 scripts/check.py          # links, copy rules, record values, secrets, and that data.js is current
python3 -m unittest discover -s scripts -p "test_*.py"
```

Open `site/index.html` in a browser to see the result. Commit everything the build changed (`site/data.js`, chapters, `catalogue/`) along with your change, so the site and GitHub both show it without a build.

## Writing

The guide is written for engineers who are new to speech, so write plainly. [`docs/WRITING.md`](docs/WRITING.md) has the full style guide; the short version:

- Short sentences, active voice, second person ("you").
- Explain a term the first time you use it, or link to the glossary.
- Numbers with units and sources. No adjectives where a number would do.
- No em dashes, no arrows and no emoji; `check.py` enforces this.
- Say what a reader should do, not only what is true.

## Before you open a pull request

- [ ] Every new or changed claim links to its source, with the date you read it.
- [ ] I did not overstate a source: claims are the authors' own unless I say I measured them.
- [ ] `python3 scripts/build.py` ran, and I committed the new `site/data.js`.
- [ ] `python3 scripts/check.py` reports no errors, and the tests pass.
- [ ] I looked at the changed pages in a browser.
- [ ] No secrets, tokens, personal data or local paths are in the change.
- [ ] For datasets: I recorded the licence and access route as the source states them, and flagged any conflict.

## Reporting a problem

Open an issue with the page or record, what is wrong, and the source that shows it. A link and a quote are enough.

## Licence of contributions

By contributing, you agree that code you contribute is released under the MIT licence and text or data under CC BY 4.0, the same terms as the rest of the project.
