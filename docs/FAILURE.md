# Failure

Where this project breaks, what the first limits are, and how you would notice. Walk this list when something looks wrong.

## The content goes stale

This is the most likely failure, and the most damaging, because a confident but outdated fact misleads people.

- **What happens:** a model gains Hindi, changes licence or is withdrawn; a dataset moves or closes; a provider shuts down. Open TTS changed month to month throughout the research.
- **How you notice:** readers open issues; links start returning 404; dates on records grow old. Nothing automatic flags it today.
- **What limits the damage:** every record carries the date it was checked, the method chapter says facts are true on that date, and corrections are cheap (append a line).
- **What would help:** a scheduled job that checks every link and lists records older than six months. It is not built yet.

## Links rot

- **What happens:** model cards, datasets and papers move. Some sources were already unreachable during the research (a certificate-expired catalogue, a domain that stopped resolving).
- **How you notice:** a dead link in a table. `check.py` checks only links inside the guide, not the thousands of external links in the records.

## The build stops

- **What happens:** a contributor's text has a character the copy rules cannot fix, a pick names a dataset that does not exist, or a chapter file is missing.
- **How you notice:** `build.py` prints `Build stopped:` and writes nothing; CI goes red. The old `site/data.js` stays, so the live site keeps working.

## data.js is out of date

- **What happens:** someone changes a chapter or record and forgets to rebuild, so the site shows the old text.
- **How you notice:** `check.py` reports it, and CI fails.

## A record is wrong after merging

- **What happens:** the same dataset was recorded under two names and appears twice, or two different datasets share a name and merge into one.
- **How you notice:** duplicates or odd combinations in the catalogue. Fix with an alias in `build.py: ALIASES`, or rename one record.

## The bundle grows too big

- **First limit:** `site/data.js` is about 1.3 MB and loads in full on every visit. Comfortable up to a few megabytes; past about 5 MB, first load slows noticeably on mobile.
- **How you notice:** the build prints the size every time.
- **What to do:** split the bundle so heavy catalogues load only on their own page (with script tags, to keep `file://` working).

## Browsers

- **Limit:** the site uses modern JavaScript, including regular-expression lookbehind (Safari 16.4 or newer, 2023) and the native `<dialog>` element. Older browsers will fail to run the site.
- **How you notice:** a blank page and an error in the console.

## Hosting quirks

- **GitHub Pages** serves `.md` files in `research/` as raw text unless `repo_url` is set in `data/site.json`, in which case research links go to GitHub's rendered view. Set it after publishing.
- **Opening from disk** works in current browsers. Some browser extensions or enterprise policies block local scripts; serve it with `scripts/serve.py` instead.

## The local server

- **What happens:** `serve.py --lan` exposes the guide to everyone on the network, with no password.
- **What limits it:** it serves only the public folders, never hidden folders or directory listings, and listens on this machine only unless `--lan` is given. See [THREAT.md](THREAT.md).
