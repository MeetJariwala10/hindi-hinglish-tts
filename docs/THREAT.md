# Threats

Who could misuse this project, what they could do, and what stops them. Known gaps are listed at the end; an admitted gap is better than a hidden one.

## What there is to protect

The site has no server, no accounts and no data about its readers. What matters is:

- **Readers' browsers:** the site must never run code someone slipped into the data.
- **Readers' trust:** the guide must not send people to harmful links or misstate a licence they then rely on.
- **The maintainers:** no secrets or personal data in the repository.

## Actors and what they could try

| Actor | Could try | What stops it |
|---|---|---|
| **A contributor with bad intent** | Add `<script>`, an `onerror` attribute or a `javascript:` link to a chapter, a data file or a research record | The Markdown renderer escapes all raw HTML and turns `javascript:` and other unknown schemes into `#`. The build escapes every tag except six formatting tags (no attributes) in the four files shown as markup. The site escapes every other value with `esc()` and keeps only `http`, `https`, `mailto`, in-page and relative links (`safeUrl`). Tests cover these paths (`scripts/test_build.py: Escaping, Markdown`). |
| **The same contributor** | Point a dataset or model link at a phishing page or malware | Review: every pull request needs a source for each claim, so a reviewer opens the link. External links open with `rel="noopener"`. This is a review control, not a code one. |
| **The same contributor** | Misstate a licence as commercial so readers misuse a dataset | Review against the source, and the licence chapter's warnings. The guide tells readers to check every licence themselves. |
| **A careless contributor** | Commit an API token, a personal path or a private note | `check.py` flags common token shapes, private keys and home paths, and CI runs it on every pull request. `.gitignore` excludes tool state folders. |
| **Anyone on the same network** | Read files from a laptop running `serve.py --lan` | The server listens on this machine only unless `--lan` is given, serves only the six public folders and a few root files, refuses hidden paths, `..` and directory listings. |
| **A compromised dependency** | Ship malicious code through a package update | There are no dependencies: the build is standard-library Python and the site loads nothing from the internet. CI uses pinned major versions of GitHub's own checkout and setup actions. |
| **The reader's own browser storage** | Leak anything | Only the theme choice (`tts-theme`) is stored, locally. Nothing is sent anywhere. |

## Known gaps

- **No Content-Security-Policy.** A CSP would be a second line of defence, but it breaks or behaves inconsistently on `file://` pages (DECISIONS D-010). Escaping is the only line today.
- **External links are not checked automatically.** Neither for safety nor for rot. Review is the control.
- **Research notes are shown as files, not rendered.** The `.md` notes in `research/` are linked, not rendered by the site, so they cannot inject anything into it; a reader opening one sees plain text or GitHub's rendering.
- **Third-party claims are reported, not verified.** Latencies, language support and licences are as each source states them. A wrong source makes a wrong record.

## If you find a problem

For a security problem in the site or scripts, open an issue marked security without exploit details and ask a maintainer for a private channel. For a wrong fact or a bad link, a normal issue with the source is enough.
