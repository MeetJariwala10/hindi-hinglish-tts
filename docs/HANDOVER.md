# Handover

Where things stand right now. Read this first; update it last. Newest entry on top.

---

## 2026-11-26

**Done**
- Restructured the research into an open-source guide: `guide/` (18 Markdown chapters), `data/`, `research/`, `site/`, `scripts/`, `docs/`.
- Wrote every chapter for readers new to speech, with live tables embedded from the data.
- Split the site code into `core.js`, `records.js`, `pages.js` and `guide.js`; moved page text into `data/pages.json`.
- Build: Markdown rendering, escaping of contributed markup, emoji stripped from quoted sources, git-based dates.
- `scripts/check.py`, 32 unit tests, a CI workflow, a pull request template.
- README, CONTRIBUTING, MIT licence for code, CC BY 4.0 for text and data, CITATION.cff, and this `docs/` set.

- After an independent review: every live table now has a static Markdown copy for GitHub readers, chapters link to generated `catalogue/*.md` pages, numbers that disagreed between chapters were reconciled against the data, and dropped caveats (indus-pocket-tts English, Magpie licence and streaming, Orpheus's Llama base) were restored.

- Renamed to "Hindi & Hinglish TTS Guide", with chapter titles written for search. `scripts/publish.py` and `.github/workflows/pages.yml` publish a static page per chapter and catalogue (titles, descriptions, canonical addresses, structured data, sitemap); the interactive site moves to `/app/`.

**In progress**
- Nothing.

**Broken or risky**
- External links in the research records are not checked automatically (see [FAILURE.md](FAILURE.md)).
- Facts date from September to November 2026; some will already be out of date.

**Next**
- Publish the repository, set Pages > Source to GitHub Actions, and submit `sitemap.xml` in Google Search Console.
- Add a scheduled link checker and a list of records older than six months.
- Measure what the guide could only report: Hindi and Hinglish quality and latency under load for the shortlisted models (see the open questions chapter).

**Do not touch without reading first**
- The escaping code listed under "Protected areas" in [CONSTRAINTS.md](CONSTRAINTS.md).
- `build.py: ALIASES` and `OWNER`, which decide how dataset records merge.

**Read first:** [ARCHITECTURE.md](ARCHITECTURE.md), [CONSTRAINTS.md](CONSTRAINTS.md).
