# Constraints

Hard rules for anyone changing this project, people and AI assistants alike. If a change would break one, stop and ask in an issue first.

## Never

- **Never add a fact without a source.** No numbers from memory, no "everyone knows". Missing facts stay empty.
- **Never present an estimate as documented.** GPU sizes, hours and grades that were worked out rather than read are marked as such.
- **Never edit generated text by hand:** `site/data.js`, `catalogue/`, or the tables between `<!-- static -->` markers in chapters. Change `guide/`, `data/` or `research/` and rebuild.
- **Never rewrite a line in a `research/*.jsonl` file.** Append a correcting line instead (see [DATA.md](DATA.md)).
- **Never put data on the page without escaping it.** Use `esc()`, `txt()` or `rich()` in the site code; widen `build.py: MARKUP_FILES` only after reading [THREAT.md](THREAT.md).
- **Never load anything from the internet in the site:** no CDN scripts, web fonts, analytics or remote images.
- **Never add a dependency** to the build, checks or site without a decision record in [DECISIONS.md](DECISIONS.md).
- **Never commit secrets, tokens, personal data or local paths.** `check.py` looks for the common shapes, but it cannot catch everything.
- **Never change a described work's licence.** The guide records each model's and dataset's licence as its source states it.

## Always

- **Always keep `site/index.html` working when opened from disk.** That rules out ES modules and runtime `fetch` (see D-002 and D-003).
- **Always run `scripts/build.py`, `scripts/check.py` and the tests before committing.**
- **Always follow the copy rules in guide text:** no em dashes, no arrows, no emoji. [WRITING.md](WRITING.md) has the rest.
- **Always check a site change in light and dark themes, and at 375 px wide** with no sideways scrolling.
- **Always keep every view a link:** filters, sub-views and open records live in the address.

## Only

- **Only these tags in markup data:** `strong`, `em`, `code`, `b`, `i`, `br`, with no attributes.
- **Only `http`, `https`, `mailto`, in-page and relative links** anywhere on the site.
- **Only the six shared folders** (`site`, `guide`, `catalogue`, `data`, `research`, `docs`) and a few root files are served by `serve.py`.

## Protected areas

Changes here need extra care and a second reader:

- `scripts/build.py: sanitize`, `MARKUP_FILES` and `scripts/markdown.py: inline`: the escaping that keeps contributed text safe.
- `scripts/build.py: merge_corpus`, `ALIASES` and `OWNER`: how two research passes become one dataset record.
- `site/js/core.js: esc`, `safeUrl` and `rich`: the last line of escaping in the browser.
