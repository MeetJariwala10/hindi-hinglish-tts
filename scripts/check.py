#!/usr/bin/env python3
"""Check the guide before it is published. Run it before every commit:

    python3 scripts/check.py

It checks, and exits non-zero if any error is found:
  1. every generated file (site/data.js, static tables in chapters, catalogue/) matches a fresh build;
  2. copy rules in the guide and data: no em dashes, arrows or emoji outside code;
  3. links in the guide: chapters, headings, site pages, repository files;
  4. every <!-- embed: ... --> names a table the site can draw, with filter keys it knows;
  5. research records: every line is valid JSON, and dataset fields use the allowed values;
  6. nothing that looks like a secret or a local home path.

Warnings (missing optional facts) are printed but do not fail the check. docs/TESTING.md explains each one.
"""
import glob
import json
import os
import re
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import build  # noqa: E402
import static  # noqa: E402

ROOT = build.ROOT
errors, warnings = [], []
err = errors.append
warn = warnings.append


def read(path):
    return open(os.path.join(ROOT, path), encoding="utf-8").read()


def outside_code(md):
    """Chapter text with fenced code blocks and inline code removed, for the copy-rule check."""
    md = re.sub(r"```.*?```", "", md, flags=re.S)
    return re.sub(r"`[^`]*`", "", md)


# ------------------------------------------------------------------------------------------------ 1. generated files are current
def check_generated():
    """Build in memory and compare with what is committed: site/data.js, static tables in chapters, catalogue/."""
    try:
        sys.stdout, real = open(os.devnull, "w"), sys.stdout
        try:
            outputs = build.main(write=False)
        finally:
            sys.stdout.close()
            sys.stdout = real
    except SystemExit:
        err("scripts/build.py stops with errors: run it to see them")
        return
    # Dates come from git and change when the change itself is committed, so they are not compared.
    strip_date = lambda s: re.sub(r'"(built|updated)":"(\d{4}-\d\d-\d\d)?"', "", s)
    for path, text in outputs.items():
        rel = os.path.relpath(path, ROOT)
        current = open(path, encoding="utf-8").read() if os.path.exists(path) else None
        if current is None or strip_date(current) != strip_date(text):
            err(f"{rel} is out of date: run python3 scripts/build.py and commit the result")


# ------------------------------------------------------------------------------------------------ 2. copy rules
def check_copy():
    for path in sorted(glob.glob(os.path.join(ROOT, "guide", "*.md"))) + [os.path.join(ROOT, "README.md")]:
        if not os.path.exists(path):
            continue
        rel = os.path.relpath(path, ROOT)
        for n, line in enumerate(outside_code(open(path, encoding="utf-8").read()).splitlines(), 1):
            if "—" in line:
                err(f"{rel}:{n}: em dash; use a comma, colon or full stop")
            if re.search(r"→|←|(?<![<-])->|<-(?!-)", line) and not line.strip().startswith("<!--"):
                err(f"{rel}:{n}: arrow; say it in words")
            if build.EMOJI.search(line):
                err(f"{rel}:{n}: emoji")
    for path in ["data/pages.json", "data/corpus_picks.json", "data/audio_quality.json", "data/curation_plan.json", "data/site.json"]:
        if os.path.exists(os.path.join(ROOT, path)) and re.search("[—→←]", read(path)):
            warn(f"{path}: em dash or arrow (the build converts it, but write it the plain way)")


# ------------------------------------------------------------------------------------------------ 3. links
def site_pages():
    core = read("site/js/core.js")
    tabs = re.findall(r'\["([a-z-]+)", "[^"]+"\]', core[core.find("const TABS"):core.find("const pageName")])
    return set(tabs)


def check_links():
    chapters = {os.path.basename(p): read(os.path.relpath(p, ROOT)) for p in glob.glob(os.path.join(ROOT, "guide", "[0-9][0-9]-*.md"))}
    heads = {f: {h[2] for h in build.render(md)[1]} for f, md in chapters.items()}
    pages = site_pages()
    for path in sorted(glob.glob(os.path.join(ROOT, "guide", "*.md"))):
        rel, md = os.path.relpath(path, ROOT), open(path, encoding="utf-8").read()
        for n, line in enumerate(md.splitlines(), 1):
            for url in re.findall(r"\]\(([^)\s]+)\)", line):
                if url.startswith(("http://", "https://", "mailto:")):
                    continue
                target, _, anchor = url.partition("#")
                if re.match(r"^\d\d-[\w-]+\.md$", target):
                    if target not in chapters:
                        err(f"{rel}:{n}: link to missing chapter {target}")
                    elif anchor and anchor not in heads[target]:
                        err(f"{rel}:{n}: no heading #{anchor} in {target}")
                elif target.startswith("../site/index.html"):
                    page = re.split(r"[?/]", anchor)[0] if anchor else "guide"
                    if page not in pages:
                        err(f"{rel}:{n}: link to unknown site page #{page}")
                elif target.startswith("../catalogue/"):
                    page = os.path.basename(target)[:-3]
                    if page != "README" and (page not in pages or page not in static.SITE_PAGES):
                        err(f"{rel}:{n}: link to unknown catalogue page {target}")
                elif target in ("README.md", ""):
                    continue
                else:
                    resolved = os.path.normpath(os.path.join(ROOT, "guide", target))
                    if not resolved.startswith(ROOT) or not os.path.exists(resolved):
                        err(f"{rel}:{n}: link to missing file {target}")


# ------------------------------------------------------------------------------------------------ 4. embeds
def check_embeds():
    js = read("site/js/guide.js")
    known = set(re.findall(r'EMBEDS\.([\w]+)\s*=', js)) | set(re.findall(r'EMBEDS\["([\w-]+)"\]\s*=', js))
    rec = read("site/js/records.js")

    def keys(name):
        block = rec[rec.find(f"const {name} = ["):]
        block = block[:block.find("]];") + 3]
        # a filter entry is ["key", "Label", predicate]; value lists such as ["proven", "likely"] are not
        return set(re.findall(r'\["(\w+)", "[^"]*", (?:\w+\s*=>|[A-Za-z_][\w.]*\s*[,\]])', block))
    fkeys = {"models": keys("MODEL_FILTERS"), "scripts": keys("MODEL_FILTERS"), "gpu": keys("MODEL_FILTERS"),
             "datasets": keys("DATASET_FILTERS"), "providers": keys("PROVIDER_FILTERS")}
    for name, js_keys in fkeys.items():                         # the static copies must filter the same way
        py_keys = set(static.FILTER_KEYS[name])
        if js_keys != py_keys:
            err(f"filter keys differ for '{name}': site/js/records.js has {sorted(js_keys - py_keys)} that scripts/static.py lacks, "
                f"and static.py has {sorted(py_keys - js_keys)} that records.js lacks")
    for path in sorted(glob.glob(os.path.join(ROOT, "guide", "*.md"))):
        rel = os.path.relpath(path, ROOT)
        for n, line in enumerate(open(path, encoding="utf-8").read().splitlines(), 1):
            m = re.match(r"^<!--\s*embed:\s*([\w-]+)\s*(.*?)\s*-->$", line.strip())
            if not m:
                continue
            name, args = m.group(1), dict(a.split("=", 1) for a in m.group(2).split() if "=" in a)
            if name not in known:
                err(f"{rel}:{n}: unknown embed '{name}' (known: {', '.join(sorted(known))})")
            for k in args.get("f", "").split(","):
                if k and name in fkeys and k not in fkeys[name]:
                    err(f"{rel}:{n}: embed '{name}' has no filter '{k}' (known: {', '.join(sorted(fkeys[name]))})")


# ------------------------------------------------------------------------------------------------ 5. records
ENUMS = {"hindi": {"yes", "part", "no"}, "hinglish": {"yes", "part", "no"},
         "english": {"global", "indian", "indian-accented", "mixed", "no"}, "quality": {"A", "B", "C", "D"},
         "expressiveness": {"high", "medium", "low"},
         "access": {"open", "gated-click", "request", "licence-sign", "paid", "link-list", "unavailable"},
         "commercial": {"yes", "no", "unclear"}}


def check_records():
    for path in sorted(glob.glob(os.path.join(ROOT, "research", "*.jsonl"))):
        rel = os.path.relpath(path, ROOT)
        for n, line in enumerate(open(path, encoding="utf-8"), 1):
            if not line.strip():
                continue
            try:
                rec = json.loads(line)
            except json.JSONDecodeError as e:
                err(f"{rel}:{n}: invalid JSON ({e.msg})")
                continue
            if not os.path.basename(path).startswith("expressive-datasets-"):
                continue
            if not rec.get("name"):
                err(f"{rel}:{n}: dataset record without a name")
            if not (rec.get("url") or rec.get("links")):
                err(f"{rel}:{n}: {rec.get('name')}: no url or links")
            for field, allowed in ENUMS.items():
                v = rec.get(field)
                if v in (None, ""):
                    warn(f"{rel}:{n}: {rec.get('name')}: {field} not set")
                elif v not in allowed:
                    err(f"{rel}:{n}: {rec.get('name')}: {field}={v!r} is not one of {sorted(allowed)}")
            for u in [rec.get("url")] + list((rec.get("links") or {}).values()):
                if u and not re.match(r"^(https?://|mailto:)", str(u)) and " " not in str(u):
                    warn(f"{rel}:{n}: {rec.get('name')}: link {str(u)[:60]!r} is not an http(s) URL")
    described = json.loads(read("data/research_notes.json"))
    for f in sorted(os.listdir(os.path.join(ROOT, "research"))):
        if f.endswith((".md", ".jsonl")) and f != "README.md" and f not in described:
            warn(f"research/{f}: no description in data/research_notes.json")
    for m in json.loads(read("data/models.json")):
        if m.get("s") not in ("native", "partial", "none"):
            err(f"data/models.json: {m.get('n')}: s={m.get('s')!r} must be native, partial or none")
        for label, u in m.get("l") or []:
            if not str(u).startswith(("http://", "https://")):
                err(f"data/models.json: {m.get('n')}: link {u!r} is not an http(s) URL")


# ------------------------------------------------------------------------------------------------ 6. secrets and local paths
SECRETS = [(r"hf_[A-Za-z0-9]{30,}", "a Hugging Face token"), (r"sk-[A-Za-z0-9]{32,}", "an API key"),
           (r"ghp_[A-Za-z0-9]{30,}", "a GitHub token"), (r"AKIA[0-9A-Z]{16}", "an AWS key"),
           (r"/Users/[a-z][\w.-]+/", "a local home path"), (r"-----BEGIN [A-Z ]*PRIVATE KEY-----", "a private key")]


def check_secrets():
    skip = (".git", ".claude", ".gstack", "__pycache__")
    for dirpath, dirs, files in os.walk(ROOT):
        dirs[:] = [d for d in dirs if d not in skip]
        for f in files:
            if not f.endswith((".md", ".json", ".jsonl", ".js", ".py", ".html", ".css", ".txt", ".cff", ".yml", ".yaml")):
                continue
            path = os.path.join(dirpath, f)
            text = open(path, encoding="utf-8", errors="ignore").read()
            for pat, what in SECRETS:
                if re.search(pat, text):
                    err(f"{os.path.relpath(path, ROOT)}: looks like {what}")


def main():
    for step in (check_generated, check_copy, check_links, check_embeds, check_records, check_secrets):
        step()
    for w in warnings:
        print("warning:", w)
    for e in errors:
        print("error:  ", e)
    print(f"\n{len(errors)} errors, {len(warnings)} warnings")
    sys.exit(1 if errors else 0)


if __name__ == "__main__":
    main()
