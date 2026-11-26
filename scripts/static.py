"""Static Markdown versions of the site's tables, for readers on GitHub.

On the website a chapter line `<!-- embed: models f=native,hi -->` becomes a live table. GitHub hides that comment,
so the build writes a plain Markdown copy of the same table right under it, between `<!-- static -->` and
`<!-- /static -->`. The site skips those copies; GitHub shows them. The build also writes catalogue/*.md, plain
versions of the site's catalogue pages, which chapters link to.

Filters here mirror site/js/records.js. If you change a filter there, change it here too; scripts/check.py fails
when a chapter uses a filter key that either side does not know.
"""
import html
import re

SITE_PAGES = ("models", "datasets", "providers", "tools", "gpu", "papers", "benchmarks", "leaderboards")


# ------------------------------------------------------------------------------------------------ helpers
def plain(s):
    """Data text as safe Markdown: tags and line breaks gone, entities decoded, then <, > and | escaped."""
    s = html.unescape(re.sub(r"<[^>]+>", "", str(s if s is not None else "")))
    s = re.sub(r"\s+", " ", s).strip()
    return s.replace("|", "\\|").replace("<", "&lt;").replace(">", "&gt;")


def cut(s, n=160):
    s = plain(s)
    return s if len(s) <= n else s[: n - 1].rstrip() + "…"


def table(heads, rows):
    if not rows:
        return "_Nothing matches._"
    out = ["| " + " | ".join(heads) + " |", "|" + "---|" * len(heads)]
    out += ["| " + " | ".join(r) + " |" for r in rows]
    return "\n".join(out)


def link(label, url):
    url = str(url or "")
    return f"[{plain(label)}]({url})" if re.match(r"^https?://", url) else plain(label)


def num(v):
    if isinstance(v, (int, float)):
        return v
    m = re.search(r"\d+(\.\d+)?", str(v or "").replace(",", ""))
    return float(m.group(0)) if m else None


def fmt_hours(d):
    h = d.get("hours")
    if h in (None, ""):
        return "–"
    return f"{h:,.0f}" if isinstance(h, (int, float)) and h >= 10 else plain(h)


NUMBERED = re.compile(r"^\d+\.\s*")                                # "3. Convert" reads "Convert" in a numbered list


def args_of(s):
    return dict(a.split("=", 1) for a in (s or "").split() if "=" in a)


def catalogue_link(page, query=""):
    return f"../catalogue/{page}.md" + (f"#{query}" if query else "")


# ------------------------------------------------------------------------------------------------ filters (mirror records.js)
LX = lambda m: m.get("lx") or {}
has_hindi = lambda m: LX(m).get("hindi") == "yes" if m.get("lx") else bool(m.get("indic"))
MODEL_FILTERS = {
    "native": lambda m: m.get("s") == "native", "comm": lambda m: bool(m.get("comm")),
    "en": lambda m: LX(m).get("english") == "yes", "hi": has_hindi,
    "hl": lambda m: LX(m).get("hinglish") in ("yes", "partial"),
    "hit": lambda m: LX(m).get("trainable_hi") in ("proven", "likely"),
    "tr": lambda m: m.get("train_src") == "official", "clone": lambda m: bool(m.get("clone")),
}
yes_part = lambda v: v in ("yes", "part")
DATASET_FILTERS = {
    "hi": lambda d: yes_part(d.get("hindi")), "hl": lambda d: yes_part(d.get("hinglish")),
    "ien": lambda d: d.get("english") in ("indian", "indian-accented", "mixed"), "gen": lambda d: d.get("english") in ("global", "mixed"),
    "qa": lambda d: d.get("quality") == "A", "qab": lambda d: d.get("quality") in ("A", "B"),
    "hx": lambda d: d.get("expressiveness") == "high", "co": lambda d: d.get("commercial") == "yes",
    "tr": lambda d: "human" in str(d.get("transcript", "")).lower(),
}
DATASET_GROUPS = {"open": lambda d: d.get("access") == "open", "gated": lambda d: d.get("access") == "gated-click",
                  "req": lambda d: d.get("access") in ("request", "licence-sign"), "links": lambda d: d.get("access") == "link-list",
                  "paid": lambda d: d.get("access") == "paid", "na": lambda d: d.get("access") == "unavailable"}
INDIC = re.compile(r"hindi|tamil|telugu|bengali|marathi|kannada|malayalam|gujarati|punjabi|odia|assamese|urdu", re.I)
prov_hi = lambda p: bool(re.search(r"hindi", p.get("languages") or "", re.I))
PROVIDER_FILTERS = {
    "hi": prov_hi,
    "hl": lambda p: prov_hi(p) and bool(re.search(r"hinglish|code[- ]?mix|code[- ]?switch", " ".join(str(p.get(k) or "") for k in ("languages", "flagship", "control", "note")), re.I)),
    "indic": lambda p: p.get("region") == "India" or bool(INDIC.search(p.get("languages") or "")),
    "arch": lambda p: bool(p.get("arch")) and not re.match(r"^(not disclosed|undisclosed|not publicly|not formally)", p["arch"].strip(), re.I),
    "live": lambda p: not p.get("status"),
}
FILTER_KEYS = {"models": MODEL_FILTERS, "scripts": MODEL_FILTERS, "gpu": MODEL_FILTERS, "datasets": DATASET_FILTERS, "providers": PROVIDER_FILTERS}
QRANK, XRANK = {"A": 4, "B": 3, "C": 2, "D": 1}, {"high": 3, "medium": 2, "low": 1}
score = lambda d: QRANK.get(d.get("quality"), 0) * 1e7 + XRANK.get(d.get("expressiveness"), 0) * 1e6 + min(num(d.get("hours")) or 0, 999999)


def pick(filters, keys):
    return [filters[k] for k in str(keys or "").split(",") if k in filters]


# ------------------------------------------------------------------------------------------------ labels
STREAM = {"native": "Native", "partial": "Partial", "none": "No"}
LANG = {"yes": "Yes", "partial": "Partial", "no": "No"}
HIPATH = {"proven": "Proven", "likely": "Likely", "hard": "Tokenizer work", "no": "No code"}
QUALITY = {"A": "A, studio", "B": "B, clean", "C": "C, filter first", "D": "D, recognition only"}
ACCESS = {"open": "Open", "gated-click": "Gated", "request": "Request", "licence-sign": "Licence", "paid": "Paid",
          "link-list": "Link list", "unavailable": "Not released"}
COMM = {"yes": "Commercial", "no": "Non-commercial", "unclear": "Unclear"}
TIERS = [("cpu", "CPU"), ("8", "8 GB"), ("12", "12 GB"), ("16", "16 GB"), ("24", "24 GB"), ("48", "40 to 48 GB"), ("80", "80 GB"), ("multi", "Multi-GPU")]
TIER_EXAMPLES = {"cpu": "No GPU needed", "8": "RTX 3060 Ti, RTX 4060", "12": "RTX 3060 12 GB, RTX 4070", "16": "T4, RTX 4060 Ti 16 GB, A4000",
                 "24": "RTX 3090, RTX 4090, L4, A10", "48": "A100 40 GB, A6000, L40S", "80": "A100 80 GB, H100", "multi": "More than one 80 GB GPU, or H200"}
tier = lambda t: dict(TIERS).get(str(t), "None" if str(t) == "none" else "–")
dash = lambda v: "–" if v in (None, "") else v


def dlangs(d):
    out = []
    if d.get("hindi") == "yes":
        out.append("Hindi")
    elif d.get("hindi") == "part":
        out.append("Hindi (part)")
    if yes_part(d.get("hinglish")):
        out.append("Hinglish")
    e = {"global": "English", "indian": "Indian English", "indian-accented": "Indian-accented English", "mixed": "English (mixed)"}.get(d.get("english"))
    if e:
        out.append(e)
    return ", ".join(out) or "–"


def dlink(d):
    links = d.get("links") or {}
    return links.get("hf") or d.get("url") or next((u for u in links.values() if u), "")


def mlink(m):
    return next((u for l, u in (m.get("l") or []) if str(u).startswith("http")), "")


# ------------------------------------------------------------------------------------------------ embeds
def embed(name, a, B):
    """The static Markdown for one embed, or None if it has no static version."""
    M, C = B.get("models", []), B.get("corpus", [])
    if name == "stats":
        native = [m for m in M if m.get("s") == "native"]
        goal = [m for m in native if m.get("comm") and has_hindi(m)]
        return "\n".join([
            f"- **{len(M)}** open models, **{len(native)}** of them streaming natively; **{len(goal)}** stream, allow commercial use and speak Hindi.",
            f"- **{len(C)}** speech datasets, **{sum(yes_part(d.get('hindi')) for d in C)}** with Hindi and **{sum(yes_part(d.get('hinglish')) for d in C)}** with natural Hinglish.",
            f"- **{len(B.get('providers', {}).get('providers', []))}** closed-source providers, **{len(B.get('frameworks', [])) + len(B.get('curation', []))}** tools and pipelines, **{sum(len(B['papers'][g]['rows']) for g in ('landmark', 'codecs', 'recent'))}** papers and **{len(B.get('benchmarks', []))}** benchmarks.",
            f"- Browse them as plain tables in the [catalogue](../catalogue/README.md)."])
    if name == "families":
        return table(["", "Family", "Streams", "Examples"], [[plain(f["id"]), plain(f["name"]), "Yes" if f["streams"] == "yes" else "No", cut(f["examples"], 120)] for f in B["architecture"]["families"]])
    if name in ("models", "scripts", "gpu"):
        F = pick(MODEL_FILTERS, a.get("f"))
        rows = [m for m in M if all(f(m) for f in F) and (name != "scripts" or m.get("lx")) and (name != "gpu" or m.get("gx"))]
        if a.get("limit"):
            rows = rows[: int(a["limit"])]
        if name == "models":
            body = table(["Model", "Streaming", "Hindi", "Hinglish", "Hindi training", "Licence", "Parameters"],
                         [[link(m["n"], mlink(m)), STREAM.get(m.get("s"), "–"), LANG.get(LX(m).get("hindi"), "–"), LANG.get(LX(m).get("hinglish"), "–"),
                           HIPATH.get(LX(m).get("trainable_hi"), "–"), ("Commercial: " if m.get("comm") else "Restricted: ") + cut(m.get("lic"), 50), cut(m.get("p"), 40)] for m in rows])
        elif name == "scripts":
            tc = lambda x: {"yes": "Yes", "partial": "Community", "no": "No"}.get(str(x.get("training_code", "")).lower(), "–")
            body = table(["Model", "Training code", "Where the script is", "Hindi training"],
                         [[plain(m["n"]), tc(LX(m)), link(re.sub(r"^https?://(www\.)?", "", LX(m).get("train_script", ""))[:60], LX(m).get("train_script")) if LX(m).get("train_script") else "None found", HIPATH.get(LX(m).get("trainable_hi"), "–")] for m in rows])
        else:
            body = table(["Model", "Run on", "LoRA fine-tune on", "Full fine-tune on", "Numbers"],
                         [[plain(m["n"]), tier(m["gx"].get("infer_tier")), tier(m["gx"].get("lora_tier")), tier(m["gx"].get("full_tier")), "Estimated" if m["gx"].get("estimated") else "Documented"] for m in rows])
        page = {"models": "models", "scripts": "tools", "gpu": "gpu"}[name]
        return body + f"\n\n[All of them in the catalogue]({catalogue_link(page)})"
    if name == "shortlist":
        return "\n".join(f"- **{plain(p['name'])}** ({plain(p['tag'])}). {plain(p['why'])} *Catch:* {plain(p['catch'])}" for p in B["picks"])
    if name == "conventions":
        return table(["", "Convention", "Example", "Verdict", "What it is"], [[plain(c["id"]), plain(c["name"]), plain(c["example"]), plain(c["verdict"]), cut(c["desc"], 200)] for c in B["hinglish"]["conventions"]])
    if name == "hinglish-pipeline":
        P = B["hinglish"].get("pipeline") or {}
        steps = "\n".join(f"{i}. **{plain(NUMBERED.sub('', s['title']))}.** {plain(s['body'])}" + (f" Tool: {plain(s['tool'])}." if s.get("tool") else "") for i, s in enumerate(P.get("steps", []), 1))
        return steps + (f"\n\n{plain(P['latency'])}" if P.get("latency") else "")
    if name == "hinglish-rules":
        return "\n".join(f"{i}. {plain(r)}" for i, r in enumerate(B["hinglish"]["rules"], 1))
    if name == "hinglish-evidence":
        H = B["hinglish"]
        return "\n".join([f"- **Real dataset lines** from {len(H['dataset_rows'])} datasets, showing which convention each uses.",
                          f"- **How {len(H['models'])} models were trained**: script, base model, data, tokenizer and result.",
                          f"- **What {len(H['vendors'])} vendors ask for** in their documentation.",
                          f"- **{len(H['papers'])} papers and write-ups**, **{len(H.get('tools', []))} conversion tools** tested, and **{len(H.get('options', []))} pipeline options** compared.",
                          "- The full evidence, with every source, is in [`research/hinglish-practice.md`](../research/hinglish-practice.md) and [`research/hinglish-input-pipeline.md`](../research/hinglish-input-pipeline.md)."])
    if name == "providers":
        F = pick(PROVIDER_FILTERS, a.get("f"))
        rows = [p for p in B["providers"]["providers"] if not p.get("status") and all(f(p) for f in F)]
        return table(["Provider", "Country", "Hinglish mentioned"], [[plain(p["name"]), plain(p.get("country")), "Yes" if PROVIDER_FILTERS["hl"](p) else "–"] for p in rows]) + f"\n\n[All providers in the catalogue]({catalogue_link('providers')})"
    if name == "io":
        S = B["datasets"]
        return ("- **What goes in:** text to speak, written as spoken; a voice (a speaker id or a short reference clip); optional controls (tags, a style prefix, a caption, speed); an optional language tag.\n"
                "- **The model** turns text into audio tokens or continuous latents, frame by frame if it streams, and in training learns from pairs of that input and the real recording.\n"
                "- **What comes out:** codec tokens or latents at 12.5 to 25 frames a second, which a decoder turns into a waveform, usually at 24 kHz.\n\n"
                + table(["Training shape", "Each row contains", "Used by"], [[plain(s["shape"]), plain(s["rows"]), cut(s["models"], 140)] for s in S["io_shapes"]]))
    if name == "goals":
        return table(["Goal", "Data you need", "Main pitfall"], [[f"{plain(c['id'])}. {plain(c['name'])}", cut(c["data"], 260), cut(c["pitfall"], 200)] for c in B["datasets"]["cases"]])
    AQ = B.get("audio_quality") or {}
    if name == "audio-kinds":
        return table(["Kind of audio", "Typical quality", "Expressiveness", "Used for", "Cautions"],
                     [[plain(c["category"]), QUALITY.get(c["quality"], plain(c["quality"])), plain(c["expressiveness"]).capitalize(), plain(c["stage"]), cut(c["cautions"], 180)] for c in AQ.get("categories", [])])
    if name == "clip-specs":
        return table(["What", "Recommended", "Source"], [[plain(s["what"]), plain(s["recommend"]), link("source", s.get("url"))] for s in AQ.get("specs", [])])
    if name == "recipe":
        return "\n".join(f"{i}. **{plain(NUMBERED.sub('', r['stage']))}.** {plain(r['data'])} Filters: {plain(r['filters'])} Tools: {plain(r['tools'])}" for i, r in enumerate(AQ.get("recipe", []), 1))
    if name == "findings":
        F = B.get("quality_findings", [])
        topics = {}
        for f in F:
            topics[f.get("topic", "other")] = topics.get(f.get("topic", "other"), 0) + 1
        return (f"{len(F)} findings, each with its source, by topic: " + ", ".join(f"{plain(t)} ({n})" for t, n in sorted(topics.items(), key=lambda x: -x[1]))
                + ". They are searchable on the website, and listed in [`research/tts-data-quality-findings.jsonl`](../research/tts-data-quality-findings.jsonl) with the full report in [`research/tts-data-quality.md`](../research/tts-data-quality.md).")
    if name == "dataset-picks":
        names = {d["name"]: d for d in C}
        return "\n\n".join(f"**{plain(g['group'])}**\n\n" + "\n".join(f"- {link(x['name'], dlink(names.get(x['name'], {})))}: {plain(x['why'])}" for x in g["items"]) for g in B.get("corpus_picks", []))
    if name == "datasets":
        F = pick(DATASET_FILTERS, a.get("f"))
        G = DATASET_GROUPS.get(a.get("g"))
        rows = sorted([d for d in C if (not G or G(d)) and all(f(d) for f in F)], key=score, reverse=True)
        shown = rows[: int(a["limit"])] if a.get("limit") else rows
        q = "&".join(x for x in (f"f={a['f']}" if a.get("f") else "", f"g={a['g']}" if a.get("g") else "") if x)
        return table(["Dataset", "Languages", "Quality", "Expressive", "Total hours, all languages", "Access", "Licence"],
                     [[link(d["name"], dlink(d)), dlangs(d), QUALITY.get(d.get("quality"), "–"), plain(d.get("expressiveness")).capitalize() or "–", fmt_hours(d), ACCESS.get(d.get("access"), "–"), COMM.get(d.get("commercial"), "–")] for d in shown]) \
            + "\n\n" + (f"Showing the best {len(shown)} of {len(rows)}. " if len(shown) < len(rows) else "") + f"[All datasets in the catalogue]({catalogue_link('datasets', q)})"
    CP = B.get("curation_plan") or {}
    if name == "curation-steps":
        return table(["Step", "Tool", "Hindi or Hinglish caveat"], [[plain(s["stage"]), plain(s["tool"]), plain(s.get("caveat")) or "–"] for s in CP.get("steps", [])])
    if name == "curation-grid":
        wide = sorted([c for c in B.get("curation", []) if len(c.get("stages") or []) >= 4], key=lambda c: -len(c.get("stages") or []))
        return table(["Pipeline", "Steps it performs"], [[plain(c["name"]), str(len(c.get("stages") or []))] for c in wide]) + f"\n\n[Every pipeline, with its steps, in the catalogue]({catalogue_link('tools', 'v=cur')})"
    D = B.get("datasets") or {}
    if name == "formats":
        return "\n\n".join(f"**{link(f['model'], f.get('url'))}.** {plain(f['how'])} Audio: {plain(f['audio'])}.\n\n```text\n{str(f['example']).strip()}\n```" for f in D["formats"])
    if name == "audio-specs":
        return table(["Model", "Training sample rate", "Output sample rate", "Clip length"], [[plain(r[0]), plain(r[1]), plain(r[2]), plain(r[3]) if len(r) > 3 and r[3] else "–"] for r in D["audio_specs"]])
    if name == "controls":
        return table(["Mechanism", "Examples", "What the data needs", "Fit for a streaming agent"], [[plain(c["mechanism"]), cut(c["examples"], 140), cut(c["data"], 140), cut(c["fit"], 160)] for c in D["controls"]])
    if name == "annotation":
        return table(["Column", "How to produce it", "Used for"], [[f"`{plain(r[0])}`", plain(r[1]), plain(r[2])] for r in D["annotation"]])
    if name == "recording-spec":
        return "\n\n".join(f"**{plain(s['title'])}**\n\n" + "\n".join(f"- {plain(x)}" for x in s["items"]) for s in D["spec"])
    if name == "gpu-tiers":
        return table(["Tier", "Example GPUs"], [[label, TIER_EXAMPLES[k]] for k, label in TIERS])
    if name == "serving":
        return table(["Runtime", "By", "What it gives you", "TTS models supported"], [[link(r["runtime"], r.get("url")), plain(r["by"]), plain(r["gives"]), cut(r["models"], 200)] for r in B.get("serving", [])])
    if name == "coval":
        return table(["Model (provider)", "p95 time to first audio", "Note"], [[plain(r[0]), f"{int(float(r[1])):,} ms", plain(r[2]) or "–"] for r in B["lb_coval"]["rows"]])
    if name == "benchmarks":
        rows = [b for b in B.get("benchmarks", []) if not a.get("cat") or b["cat"] == a["cat"].replace("_", " ")]
        return table(["Benchmark", "Type", "What it shows"], [[link(b["n"], b.get("u")), plain(b["cat"]), cut(b["res"], 220)] for b in rows]) + f"\n\n[Every benchmark in the catalogue]({catalogue_link('benchmarks')})"
    if name == "questions":
        return "\n".join(f"- **{plain(x['q'])}.** {plain(x['a'])}" for x in B.get("questions", []))
    if name == "research":
        desc = B.get("research_notes", {})
        return table(["File", "What it holds"], [[f"[`{n['file']}`](../research/{n['file']})", plain(desc.get(n["file"], n.get("title")))] for n in B.get("research", [])])
    return None


STATIC_RE = re.compile(r"(<!--\s*embed:\s*([\w-]+)\s*(.*?)\s*-->)\n(?:\n?<!-- static -->\n.*?\n<!-- /static -->\n?)?", re.S)


def with_static(md, B):
    """A chapter's Markdown with every embed followed by a fresh static copy of its table."""
    def sub(m):
        body = embed(m.group(2), args_of(m.group(3)), B)
        if body is None:
            return m.group(1) + "\n"
        return f"{m.group(1)}\n<!-- static -->\n{body}\n<!-- /static -->\n"
    return STATIC_RE.sub(sub, md)


# ------------------------------------------------------------------------------------------------ catalogue pages
HEAD = "<!-- Generated by scripts/build.py from data/ and research/. Do not edit: change the data and rebuild. -->\n\n"


def catalogue(B):
    """{path: Markdown} for catalogue/*.md."""
    M, C = B.get("models", []), sorted(B.get("corpus", []), key=score, reverse=True)
    P = B["providers"]["providers"]
    out = {}
    out["catalogue/README.md"] = HEAD + """# Catalogue: TTS models, datasets, providers and tools

Every list in the guide as a plain table. The interactive version of each is searchable and filterable, and every row opens its full record with sources. The guide's chapters explain how to use them: start with the [contents](../guide/README.md).

| Catalogue | What it lists |
|---|---|
""" + "\n".join(f"| [{t}]({f}.md) | {d} |" for f, t, d in [
        ("models", "Models", f"{len(M)} open TTS models: streaming, languages, Hindi training path, licence, training code and GPU needs"),
        ("datasets", "Datasets", f"{len(C)} speech datasets for Hindi, English and Hinglish, graded for quality and expressiveness"),
        ("providers", "Providers", f"{len(P)} closed-source TTS providers"),
        ("tools", "Tools", f"{len(B.get('frameworks', []))} frameworks and libraries, {len(B.get('curation', []))} curation pipelines, {len(B.get('quality_tools', []))} quality tools"),
        ("gpu", "GPU sizing", "The smallest GPU to run, LoRA fine-tune and fully fine-tune each model"),
        ("papers", "Papers", "Landmark architectures, codecs and 2025 to 2026 papers"),
        ("benchmarks", "Benchmarks", f"{len(B.get('benchmarks', []))} TTS benchmarks and what each measures"),
        ("leaderboards", "Leaderboards", "Where open models land on four public boards")]) + "\n"
    out["catalogue/models.md"] = HEAD + f"# Open-source TTS models: streaming, Hindi support, licences and training\n\n{len(M)} open TTS models, checked against their own documentation. Streaming is native, partial or no; Hindi training is proven, likely, tokenizer work or no code ([chapter 2](../guide/02-models.md) explains each). Facts are as each model's authors state them.\n\n" + table(
        ["Model", "Organisation", "Streaming", "English", "Hindi", "Hinglish", "Hindi training", "Licence", "Training code", "Parameters"],
        [[link(m["n"], mlink(m)), cut(m.get("o"), 50), STREAM.get(m.get("s"), "–"), LANG.get(LX(m).get("english"), "–"), LANG.get(LX(m).get("hindi"), "–"), LANG.get(LX(m).get("hinglish"), "–"),
          HIPATH.get(LX(m).get("trainable_hi"), "–"), ("Commercial: " if m.get("comm") else "Restricted: ") + cut(m.get("lic"), 60), {"official": "Official", "community": "Community", "none": "None"}.get(m.get("train_src"), "–"), cut(m.get("p"), 40)] for m in M]) + "\n"
    out["catalogue/datasets.md"] = HEAD + f"# Hindi, Hinglish and English speech datasets for TTS\n\n{len(C)} datasets, best first: by audio quality (A studio, B clean, C filter first, D recognition only), then expressiveness, then size. Hours are the dataset's total across all its languages; the website shows the Hindi share where the source gives it. [Chapter 6](../guide/06-datasets.md) explains the grades and where to start. Licences are as each source states them; check before use.\n\n" + table(
        ["Dataset", "Organisation", "Languages", "Quality", "Expressive", "Total hours", "Speakers", "Access", "Licence"],
        [[link(d["name"], dlink(d)), cut(d.get("org"), 40), dlangs(d), QUALITY.get(d.get("quality"), "–"), plain(d.get("expressiveness")).capitalize() or "–", fmt_hours(d),
          cut(dash(d.get("speakers")), 30), ACCESS.get(d.get("access"), "–"), COMM.get(d.get("commercial"), "–") + (": " + cut(d.get("licence"), 40) if d.get("licence") else "")] for d in C]) + "\n"
    out["catalogue/providers.md"] = HEAD + f"# Closed-source TTS providers compared: Hindi, latency and pricing\n\n{len(P)} commercial TTS providers, from their own documentation. Latency figures are the vendors' own unless stated. [Chapter 4](../guide/04-closed-source.md) explains what to take from them.\n\n" + table(
        ["Provider", "Country", "Status", "Hindi", "Hinglish mentioned", "Flagship models", "Docs"],
        [[plain(p["name"]), plain(p.get("country")), "Not active: " + cut(p["status"], 80) if p.get("status") else "Active", "Yes" if prov_hi(p) else "–",
          "Yes" if PROVIDER_FILTERS["hl"](p) else "–", cut(p.get("flagship"), 100), link("docs", (re.findall(r"https?://[^\s;,)]+", p.get("docs") or "") or [""])[0])] for p in P]) + "\n"
    F, CU, Q = B.get("frameworks", []), B.get("curation", []), B.get("quality_tools", [])
    out["catalogue/tools.md"] = HEAD + "# TTS tools and frameworks: training, serving and data curation\n\nWhat trains, serves, cleans and measures TTS. Chapters [7](../guide/07-curation.md) and [8](../guide/08-fine-tuning.md) explain how to use them.\n\n" \
        + f"## Frameworks and libraries ({len(F)})\n\n" + table(["Tool", "Category", "What it is", "Use directly", "Licence", "Last activity"],
            [[link(f["name"], f.get("url")), plain(f.get("category")), cut(f.get("what"), 140), cut(f.get("use_directly"), 40) or "–", cut(f.get("licence"), 40) or "–", plain(f.get("last_activity")) or "–"] for f in F]) \
        + f"\n\n## Data curation pipelines ({len(CU)})\n\n" + table(["Pipeline", "Kind", "Steps", "Languages", "Ready to use", "Licence", "Last activity"],
            [[link(c["name"], c.get("url")), plain(c.get("kind")), str(len(c.get("stages") or [])), cut(c.get("languages"), 100), cut(c.get("ready_to_use"), 30) or "–", cut(c.get("licence"), 30) or "–", plain(c.get("last_activity")) or "–"] for c in CU]) \
        + f"\n\n## Quality metrics and cleanup tools ({len(Q)})\n\n" + table(["Tool or metric", "Kind", "Measures or does", "Cut-offs others used"],
            [[link(t["name"], t.get("url")), plain(t.get("kind")), cut(t.get("measures"), 140), cut(t.get("thresholds_used"), 200) or "–"] for t in Q]) + "\n"
    G = [m for m in M if m.get("gx")]
    out["catalogue/gpu.md"] = HEAD + "# GPU requirements for TTS models: run, LoRA and full fine-tune\n\nThe smallest GPU that can run each model, LoRA fine-tune it and fully fine-tune it. \"None\" means the model has no path for that task. Estimated numbers were worked out from model size; [chapter 8](../guide/08-fine-tuning.md) gives the rule.\n\n" \
        + table(["Tier", "Example GPUs"], [[label, TIER_EXAMPLES[k]] for k, label in TIERS]) + "\n\n" \
        + table(["Model", "Streaming", "Run on", "LoRA fine-tune on", "Full fine-tune on", "Numbers"],
                [[plain(m["n"]), STREAM.get(m.get("s"), "–"), tier(m["gx"].get("infer_tier")), tier(m["gx"].get("lora_tier")), tier(m["gx"].get("full_tier")), "Estimated" if m["gx"].get("estimated") else "Documented"] for m in G]) + "\n"
    PP = B["papers"]
    out["catalogue/papers.md"] = HEAD + "# TTS research papers: architectures, codecs and 2025 to 2026 work\n\nCitation counts are from Semantic Scholar, read on 25 Sep 2026.\n\n" + "\n\n".join(
        f"## {title} ({len(PP[g]['rows'])})\n\n" + table([plain(c) for c in PP[g]["columns"]], [[cut(x, 160) for x in r] for r in PP[g]["rows"]]) for g, title in (("landmark", "Landmark"), ("codecs", "Codecs and tokenizers"), ("recent", "2025 to 2026"))) + "\n"
    out["catalogue/benchmarks.md"] = HEAD + f"# TTS benchmarks: what each measures and misses\n\n{len(B.get('benchmarks', []))} TTS benchmarks: what each measures and what it misses. [Chapter 10](../guide/10-measuring.md) explains which matter for a voice agent.\n\n" + table(
        ["Benchmark", "Type", "Measures", "What it shows"], [[link(b["n"], b.get("u")), plain(b["cat"]), cut(b["m"], 120), cut(b["res"], 220)] for b in B.get("benchmarks", [])]) + "\n"
    out["catalogue/leaderboards.md"] = HEAD + "# TTS leaderboards: where open models rank\n\nWhere open models land on four public boards, read on 25 Sep 2026. Only open-weight entries are listed, except on Coval.\n\n" \
        + "## TTS Arena V2\n\n" + table(["Model", "Rank", "Rating", "Votes", "Status"], [[plain(r["model"]), plain(r.get("rank")) or "–", plain(r["rating"]), plain(r["votes"]), plain(r["status"])] for r in B["arena_ttsv2"]]) \
        + "\n\n## Artificial Analysis\n\n" + plain(B["lb_aa"]["note"]) + "\n\n" + table(["Model", "Provider voice rank", "Elo", "Controlled voice rank", "Elo"], [[plain(r[0]), "#" + plain(r[1]), plain(r[2]), ("#" + plain(r[3])) if r[3] else "–", plain(r[4]) or "–"] for r in B["lb_aa"]["rows"]]) \
        + "\n\n## EmergentTTS-Eval\n\n" + plain(B["lb_emergent"]["note"]) + "\n\n" + table(["Model", "Win rate", "WER", "Weights"], [[plain(r[0]), plain(r[1]) + " %", plain(r[2]), plain(r[3])] for r in B["lb_emergent"]["rows"]]) \
        + "\n\n## Coval latency\n\n" + plain(B["lb_coval"]["note"]) + "\n\n" + embed("coval", {}, B) + "\n"
    return out
