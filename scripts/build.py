#!/usr/bin/env python3
"""Build site/data.js, the one file the site reads, from the guide, the data and the research records.

    python3 scripts/build.py

Inputs (only read here):
  guide/README.md        the contents: chapter order and the part each chapter belongs to
  guide/NN-name.md       one chapter each, rendered to HTML by scripts/markdown.py
  data/*.json            catalogues and the site's own text
  research/*.jsonl       research records the site shows directly (datasets, frameworks, language and GPU audits)
  research/*.md          listed on the "How this was researched" page

Outputs (all committed, so neither the site nor GitHub readers need a build):
  site/data.js           a single `window.TTS = {...}` object, the only file the site reads
  guide/NN-name.md       each live-table comment gets a static Markdown copy of its table under it (scripts/static.py)
  catalogue/*.md         plain Markdown versions of the site's catalogues, for reading on GitHub

The build refuses to write if data breaks a copy rule (an em dash, an arrow or an emoji survives cleaning) or if a
"best starting point" names a dataset that is not in the catalogue. scripts/check.py runs the deeper checks.
"""
import html
import json
import os
import re
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from markdown import render  # noqa: E402  (the local renderer, not the PyPI package)
import static  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, "data")
RESEARCH = os.path.join(ROOT, "research")
GUIDE = os.path.join(ROOT, "guide")
OUT = os.path.join(ROOT, "site", "data.js")

EMOJI = re.compile("[\U0001F300-\U0001FAFF\U00002600-\U000027BF\U0001F000-\U0001F2FF\U0001F900-\U0001F9FF⭐⭕✅❌]")


# ------------------------------------------------------------------------------------------------ copy rules
def clean(text):
    """Rewrite one data string to the copy rules: no em dashes, no arrows. Research text arrives in many styles."""
    s = re.sub(r"&(mdash|ndash|rarr|larr|harr|ldquo|rdquo|lsquo|rsquo|middot|hellip|times|plusmn|nbsp|#\d+);",
               lambda m: html.unescape(m.group(0)), text)
    s = re.sub(r"^(\d[\d,+]*)\s+—\s+", r"\1: ", s)                 # "10 — zh, en" reads "10: zh, en"
    s = re.sub(r"(\d)\s*–\s*(\d)", r"\1 to \2", s)                  # an en dash between numbers is a range
    s = re.sub(r"(\d)\s*-\s*(\d+\s*(?:ms|s|h|min|minutes|hours|kHz|Hz|B|M)\b)", r"\1 to \2", s)
    if s.strip() in ("—", "–", "-"):                                 # a dash on its own means "missing"
        return ""
    s = re.sub(r"\s*[—–]\s*", ", ", s)                               # dashes inside prose become commas
    s = re.sub(r"\s*(?:→|->|=>)\s*", " to ", s)
    s = re.sub(r"\s*(?:←|<-)\s*", " from ", s)
    s = s.replace("↔", " and ").replace(" ", " ")
    return re.sub(r"  +", " ", s).strip()


# Data files whose text the site shows as markup. Everything except a few formatting tags is escaped in them, so a
# contributed record can never put a script or a link with an odd scheme on the page (docs/THREAT.md).
MARKUP_FILES = {"models", "benchmarks", "picks", "architecture"}
_ALLOWED_TAG = re.compile(r"</?(?:strong|em|code|b|i|br)\s*/?>", re.I)


def sanitize(s):
    """Escape every "<" that does not open or close an allowed formatting tag (no attributes allowed)."""
    out, i = [], 0
    for m in _ALLOWED_TAG.finditer(s):
        out.append(s[i:m.start()].replace("<", "&lt;").replace(">", "&gt;"))
        out.append(m.group(0))
        i = m.end()
    out.append(s[i:].replace("<", "&lt;").replace(">", "&gt;"))
    return "".join(out)


def walk(obj, path, problems, markup=False, quoted=False):
    """Clean every string in a JSON value; record anything the cleaning could not fix.

    quoted: the text is quoted from sources (research records), so emoji in it are dropped rather than reported.
    """
    if isinstance(obj, str):
        out = sanitize(clean(obj)) if markup else clean(obj)
        if quoted:
            out = EMOJI.sub("", out).strip()
        if re.search("[—→←]", out):
            problems.append(f"{path}: dash or arrow left in {out[:60]!r}")
        if EMOJI.search(out):
            problems.append(f"{path}: emoji in {out[:60]!r}")
        return out
    if isinstance(obj, list):
        return [walk(v, f"{path}[{i}]", problems, markup, quoted) for i, v in enumerate(obj)]
    if isinstance(obj, dict):
        return {k: walk(v, f"{path}.{k}", problems, markup, quoted) for k, v in obj.items()}
    return obj


# ------------------------------------------------------------------------------------------------ reading
def _key(name):
    """How records are matched by name: tags stripped, entities decoded, spaces collapsed, lower case."""
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", "", name or ""))).strip().lower()


def load_jsonl(name):
    """Read research/<name> as JSON lines. A later line with the same "name" replaces an earlier one."""
    path = os.path.join(RESEARCH, name)
    if not os.path.exists(path):
        return []
    out = {}
    with open(path, encoding="utf-8") as f:
        for n, line in enumerate(f, 1):
            line = line.strip()
            if not line:
                continue
            try:
                rec = json.loads(line)
            except json.JSONDecodeError:
                print(f"  skipped a malformed line: {name}:{n}")
                continue
            out[str(rec.get("name", f"#{n}"))] = rec
    return list(out.values())


def git_date(path):
    """The date a file was last committed (YYYY-MM-DD), or "" outside git. File times are useless after a clone."""
    try:
        r = subprocess.run(["git", "log", "-1", "--format=%cs", "--", path], cwd=ROOT, capture_output=True, text=True, timeout=10)
        return r.stdout.strip()
    except (OSError, subprocess.SubprocessError):
        return ""


def md_section(name, heading):
    """The text of one '## ' section of a research note, or ""."""
    path = os.path.join(RESEARCH, name)
    if not os.path.exists(path):
        return ""
    text = open(path, encoding="utf-8").read()
    i = text.find(heading)
    if i < 0:
        return ""
    rest = text[i + len(heading):]
    rest = rest.split("\n", 1)[1] if "\n" in rest else ""
    j = rest.find("\n## ")
    return (rest if j < 0 else rest[:j]).strip()


# ------------------------------------------------------------------------------------------------ merging research into data
def attach_audit(models, prefix, field, problems):
    """Attach research/<prefix>*.jsonl records to the models they name, as model[field]. Returns how many matched."""
    audit = {}
    for name in sorted(os.listdir(RESEARCH)):
        if name.startswith(prefix) and name.endswith(".jsonl"):
            for rec in load_jsonl(name):
                audit[_key(rec.get("name"))] = rec
    n = 0
    for m in models:
        rec = audit.get(_key(m.get("n")))
        if rec:
            m[field] = walk(rec, f"{field}:{m.get('n')}", problems, quoted=True)
            n += 1
    return n


# Datasets that two research passes wrote down under different names. Each maps to the name kept.
ALIASES = {
    "700 hrs hindi, english, hinglish high-quality tts data": "700hrs hindi-english-hinglish tts data (shiprocket-ai)",
    "bhasaanuvaad: nptel": "nptel (bhasaanuvaad subset)",
    "emilia / emilia-yodas": "emilia",
    "mucs 2021 hindi-english code-switched (sub-task 2)": "mucs 2021 sub-task 2 (hindi-english code-switched)",
}
# When two passes wrote the same dataset, each pass decides the fields about its own language.
OWNER = {"hindi": "hindi", "hinglish": "hindi", "script": "hindi", "english": "english"}


def merge_corpus(old_datasets):
    """One record per dataset from research/expressive-datasets-*.jsonl.

    Records match by name (plus ALIASES), never by link: subsets with different licences share one repository
    (Emilia and Emilia-YODAS) and vendors share one page. For a matched pair the pass in OWNER decides the
    language fields; otherwise the first value given wins, languages are united and "found via" notes joined.
    The goal tags of data/datasets.json (cases) carry over by name.
    """
    recs = []
    for name in sorted(os.listdir(RESEARCH)):
        if name.startswith("expressive-datasets-") and name.endswith(".jsonl"):
            area = name[len("expressive-datasets-"):-len(".jsonl")]
            for rec in load_jsonl(name):
                if rec.get("name"):
                    rec["area"] = area
                    recs.append(rec)
    out, by_name = [], {}
    for rec in recs:
        k = ALIASES.get(_key(rec["name"]), _key(rec["name"]))
        cur = by_name.get(k)
        if cur is None:
            cur = by_name[k] = {}
            out.append(cur)
        for f, v in rec.items():
            if v in (None, "", [], {}):
                continue
            if f == "langs":
                cur["langs"] = list(dict.fromkeys((cur.get("langs") or []) + (v if isinstance(v, list) else [v])))
            elif f == "links":
                cur["links"] = {**v, **(cur.get("links") or {})}
            elif f in ("found_via", "area") and cur.get(f) and str(v) not in str(cur[f]):
                cur[f] = f"{cur[f]}; {v}"
            elif f not in cur or cur[f] in (None, "") or OWNER.get(f) == rec["area"]:
                cur[f] = v
    cases = {_key(d["name"]): d.get("cases") for d in old_datasets or []}
    for d in out:
        if cases.get(_key(d["name"])):
            d["cases"] = cases[_key(d["name"])]
    return out


# ------------------------------------------------------------------------------------------------ the guide
def link_for(site):
    """How a link written in a chapter becomes a link on the site.

    Chapter files (`03-hinglish.md#rules`) become routes (`#guide/hinglish?at=rules`); `../site/index.html#x` becomes
    `#x`; other repository files go to the repository on GitHub when data/site.json names it, else stay relative.
    """
    repo = (site.get("repo_url") or "").rstrip("/")

    def link(url):
        if url.startswith(("http://", "https://", "mailto:", "#")):
            return url
        path, _, anchor = url.partition("#")
        m = re.match(r"^(?:\./)?(\d\d)-([\w-]+)\.md$", path)
        if m:
            return f"#guide/{m.group(2)}" + (f"?at={anchor}" if anchor else "")
        if path in ("README.md", "./README.md"):
            return "#guide"
        if path.startswith("../site/index.html"):
            return "#" + anchor if anchor else "#guide"
        c = re.match(r"^\.\./catalogue/([\w-]+)\.md$", path)               # catalogue files are site pages
        if c and c.group(1) in static.SITE_PAGES:
            return f"#{c.group(1)}" + (f"?{anchor}" if "=" in anchor else "")
        target = os.path.normpath(os.path.join("guide", path)).replace(os.sep, "/")
        if target.startswith(".."):
            return "#"
        if repo:
            return f"{repo}/blob/main/{target}" + (f"#{anchor}" if anchor else "")
        return f"../{target}" + (f"#{anchor}" if anchor else "")
    return link


def build_guide(site, problems, texts=None):
    """The chapters in reading order, from guide/README.md's contents list. texts: chapter Markdown by file name."""
    contents = open(os.path.join(GUIDE, "README.md"), encoding="utf-8").read()
    link = link_for(site)
    parts, chapters, part = [], [], None
    for line in contents.splitlines():
        h = re.match(r"^##\s+(.*)$", line)
        if h:
            part = h.group(1).strip()
            parts.append({"name": part, "chapters": []})
            continue
        m = re.match(r"^\s*(?:[-*]|\d+\.)\s+\[([^\]]+)\]\((\d\d-[\w-]+\.md)\)(.*)$", line)
        if not m or part is None:
            continue
        file = m.group(2)
        path = os.path.join(GUIDE, file)
        if not os.path.exists(path):
            problems.append(f"guide/README.md lists {file}, which does not exist")
            continue
        md = (texts or {}).get(file) or open(path, encoding="utf-8").read()
        body, heads = render(md, link)
        title = re.search(r"^#\s+(.*)$", md, re.M)
        summary = re.search(r"^>\s+(.*)$", md, re.M)
        slug = file[3:-3]
        chapters.append({
            "slug": slug, "file": file, "num": file[:2], "part": part, "short": m.group(1).strip(),
            "title": title.group(1).strip() if title else m.group(1).strip(),
            "summary": re.sub(r"[*`]|\[([^\]]+)\]\([^)]*\)", r"\1", summary.group(1)).strip() if summary else "",
            "html": re.sub(r"^<h1 [^>]*>.*?</h1>\n?", "", body),
            "heads": [{"level": lv, "text": re.sub(r"[*`]", "", t), "id": i} for lv, t, i in heads],
            "words": len(re.findall(r"\w+", re.sub(r"<!-- static -->.*?<!-- /static -->|<!--.*?-->", "", md, flags=re.S))),
            "updated": git_date(os.path.join("guide", file)),
        })
        parts[-1]["chapters"].append(slug)
    head = contents.split("\n## ", 1)[0]                          # the guide's title and introduction
    title = re.search(r"^#\s+(.*)$", head, re.M)
    intro, _ = render(re.sub(r"^#\s+.*$", "", head, count=1, flags=re.M), link)
    return {"title": title.group(1).strip() if title else "", "intro_html": intro,
            "parts": [p for p in parts if p["chapters"]], "chapters": chapters}


def research_index():
    """Every research note and record file, with its title and size, for the "How this was researched" page."""
    items = []
    for name in sorted(os.listdir(RESEARCH)):
        if not name.endswith((".md", ".jsonl")) or name.startswith(".") or name == "README.md":
            continue
        text = open(os.path.join(RESEARCH, name), encoding="utf-8").read()
        title = next((l.lstrip("# ").strip() for l in text.splitlines() if l.startswith("#")), "") if name.endswith(".md") else ""
        items.append({"file": name, "title": clean(title), "lines": text.count("\n") + 1,
                      "updated": git_date(os.path.join("research", name))})
    return items


# ------------------------------------------------------------------------------------------------ main
def main(write=True):
    """Build everything. With write=False, return {path: content} of every output instead of writing (check.py)."""
    bundle, problems = {}, []
    for name in sorted(os.listdir(DATA)):
        if name.endswith(".json"):
            with open(os.path.join(DATA, name), encoding="utf-8") as f:
                bundle[name[:-5]] = walk(json.load(f), name[:-5], problems, markup=name[:-5] in MARKUP_FILES)
    site = bundle.get("site", {})
    models = bundle.get("models", [])
    lang = attach_audit(models, "language-audit-", "lx", problems)
    gpu = attach_audit(models, "gpu-requirements-", "gx", problems)
    bundle["frameworks"] = walk(load_jsonl("frameworks-libraries.jsonl"), "frameworks", problems, quoted=True)
    bundle["frameworks_stack"] = walk(md_section("frameworks-libraries.md", "## Recommended stack"), "frameworks_stack", problems, quoted=True)
    bundle["corpus"] = walk(merge_corpus((bundle.get("datasets") or {}).get("datasets")), "corpus", problems, quoted=True)
    names = {d["name"] for d in bundle["corpus"]}
    for g in bundle.get("corpus_picks") or []:
        for x in g["items"]:
            if x["name"] not in names:
                problems.append(f"corpus_picks: {x['name']!r} is not a dataset in research/expressive-datasets-*.jsonl")
    bundle["quality_findings"] = walk(load_jsonl("tts-data-quality-findings.jsonl"), "quality_findings", problems, quoted=True)
    bundle["quality_tools"] = walk(load_jsonl("tts-data-quality-tools.jsonl"), "quality_tools", problems, quoted=True)
    bundle["curation"] = walk(load_jsonl("tts-curation-frameworks.jsonl"), "curation", problems, quoted=True)
    bundle["research"] = research_index()

    # Static copies of the live tables, so chapters read completely on GitHub, and the plain catalogue pages.
    outputs, texts = {}, {}
    for name in sorted(os.listdir(GUIDE)):
        if name.endswith(".md"):
            path = os.path.join(GUIDE, name)
            texts[name] = static.with_static(open(path, encoding="utf-8").read(), bundle)
            outputs[path] = texts[name]
    for rel, md in static.catalogue(bundle).items():
        outputs[os.path.join(ROOT, rel)] = md

    bundle["guide"] = build_guide(site, problems, texts)
    bundle["built"] = git_date(".") or ""
    if problems:
        print("Build stopped:", *problems[:40], sep="\n  ")
        sys.exit(1)
    outputs[OUT] = ("/* Generated by scripts/build.py. Do not edit: change guide/, data/ or research/ and rebuild. */\n"
                    "window.TTS = " + json.dumps(bundle, ensure_ascii=False, separators=(",", ":")) + ";\n")
    if not write:
        return outputs
    changed = []
    for path, text in outputs.items():
        old = open(path, encoding="utf-8").read() if os.path.exists(path) else None
        if old != text:
            os.makedirs(os.path.dirname(path), exist_ok=True)
            with open(path, "w", encoding="utf-8") as f:
                f.write(text)
            changed.append(os.path.relpath(path, ROOT))
    g = bundle["guide"]
    print(f"{len(g['chapters'])} chapters in {len(g['parts'])} parts; {len(models)} models "
          f"(language audit {lang}, GPU sizing {gpu}); {len(bundle['corpus'])} datasets; "
          f"{len(bundle['frameworks'])} tools; {len(bundle['curation'])} curation pipelines")
    print(f"site/data.js is {os.path.getsize(OUT) // 1024} KB; "
          + (f"updated {len(changed)} file(s): {', '.join(changed)}" if changed else "nothing changed"))
    return outputs


if __name__ == "__main__":
    main()
