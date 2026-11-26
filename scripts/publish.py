#!/usr/bin/env python3
"""Publish the guide as static web pages that search engines can index, into _site/ (not committed).

    python3 scripts/publish.py               # writes _site/
    python3 scripts/publish.py --out DIR

Why: the interactive site keeps every view behind one address (site/index.html#guide/...), and search engines
treat everything after "#" as the same page. Publishing gives each chapter and catalogue its own address, title,
description and plain-HTML tables that need no JavaScript.

What it writes:
  index.html                    the landing page: introduction and contents
  guide/<chapter>/index.html    each chapter, with its tables as plain HTML
  catalogue/<page>/index.html   each catalogue, from catalogue/*.md
  app/                          the interactive site (a copy of site/), marked noindex because it repeats the pages
  assets/styles.css             the one stylesheet
  sitemap.xml, robots.txt, 404.html, .nojekyll

Every page carries its own <title>, meta description, canonical address, Open Graph tags and JSON-LD structured
data, built from data/site.json (site_url, repo_url). The workflow .github/workflows/pages.yml runs this on every
push to main and deploys _site/ to GitHub Pages. Uses only the standard library.
"""
import html
import json
import os
import re
import shutil
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build  # noqa: E402
from markdown import render  # noqa: E402

ROOT = build.ROOT
NAV = [("", "Guide"), ("catalogue/models/", "Models"), ("catalogue/datasets/", "Datasets"), ("catalogue/providers/", "Providers"),
       ("catalogue/tools/", "Tools"), ("catalogue/gpu/", "GPU"), ("catalogue/papers/", "Papers")]
esc = lambda s: html.escape(str(s or ""), quote=True)


def text_of(html_str, n=None):
    """Plain text from HTML, for descriptions."""
    t = re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", html_str))).strip()
    if n and len(t) > n:
        t = t[: n - 1].rsplit(" ", 1)[0] + "…"
    return t


def make_link(src, prefix, repo):
    """Map a link written in a Markdown file (src, a repository path) to an address on the published site."""
    def link(url):
        if url.startswith(("http://", "https://", "mailto:", "#")):
            return url
        path, _, anchor = url.partition("#")
        target = os.path.normpath(os.path.join(os.path.dirname(src), path)).replace(os.sep, "/")
        frag = f"#{anchor}" if anchor and "=" not in anchor else ""      # "#f=hi" filters only mean something in the app
        m = re.match(r"^guide/\d\d-([\w-]+)\.md$", target)
        if m:
            return f"{prefix}guide/{m.group(1)}/{frag}"
        if target == "guide/README.md":
            return prefix or "./"
        m = re.match(r"^catalogue/([\w-]+)\.md$", target)
        if m:
            return f"{prefix}catalogue/" + ("" if m.group(1) == "README" else f"{m.group(1)}/")
        if target.startswith("site/index.html"):
            return f"{prefix}app/" + (f"#{anchor}" if anchor else "")
        if target.startswith(".."):
            return "#"
        if repo:
            return f"{repo}/blob/main/{target}" + (f"#{anchor}" if anchor else "")
        return "#"
    return link


def page(site, path, title, description, body, prefix, kind="article", crumbs=(), updated="", app_route=""):
    """One complete HTML page. path is the page's address below site_url, e.g. "guide/hinglish/"."""
    base = (site.get("site_url") or "").rstrip("/") + "/"
    url = base + path
    brand = site.get("title", "")
    ld = [{"@context": "https://schema.org", "@type": "TechArticle" if kind == "article" else "WebSite",
           "headline" if kind == "article" else "name": title, "description": description, "url": url, "inLanguage": "en",
           **({"dateModified": updated} if updated else {}),
           "isPartOf" if kind == "article" else "publisher": {"@type": "WebSite" if kind == "article" else "Organization", "name": brand, "url": base},
           **({"license": "https://creativecommons.org/licenses/by/4.0/"} if kind == "article" else {})}]
    if crumbs:
        ld.append({"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": i + 1, "name": name, "item": base + p} for i, (p, name) in enumerate(crumbs)]})
    verify = site.get("google_site_verification")
    current = lambda p: (path.startswith(p) if p else (path == "" or path.startswith("guide/")))
    nav = "".join('<a href="{}{}"{}>{}</a>'.format(prefix, p, ' aria-current="page"' if current(p) else "", n) for p, n in NAV)
    repo = site.get("repo_url", "")
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{esc(title)}</title>
<meta name="description" content="{esc(description)}">
<link rel="canonical" href="{esc(url)}">
<meta property="og:type" content="{'article' if kind == 'article' else 'website'}">
<meta property="og:site_name" content="{esc(brand)}">
<meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(description)}">
<meta property="og:url" content="{esc(url)}">
<meta name="twitter:card" content="summary">
{f'<meta name="google-site-verification" content="{esc(verify)}">' if verify else ''}
<link rel="stylesheet" href="{prefix}assets/styles.css">
<script type="application/ld+json">{json.dumps(ld if len(ld) > 1 else ld[0], ensure_ascii=False)}</script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="top">
  <div class="wrap">
    <a class="brand" href="{prefix or './'}">{esc(brand)}</a>
    <nav class="tabs" aria-label="Sections">{nav}</nav>
    <div class="top-right"><a class="theme" href="{prefix}app/{'#' + app_route if app_route else ''}" title="Searchable, filterable tables">Interactive</a></div>
  </div>
</header>
<main class="wrap" id="main">
{body}
</main>
<footer class="wrap foot">
  <p>{esc(brand)}. Code under the MIT licence; text and data under CC BY 4.0. Every fact traces to its source; if one is wrong, please {f'<a href="{esc(repo)}/issues">open an issue</a>' if repo else 'open an issue'}.</p>
</footer>
</body>
</html>
"""


def write(out, rel, text):
    path = os.path.join(out, rel)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        f.write(text)


def publish(out):
    outputs = build.main(write=False)
    js = outputs[build.OUT]
    B = json.loads(js[js.index("=") + 1:].rstrip().rstrip(";"))
    site, G = B.get("site", {}), B["guide"]
    if not site.get("site_url"):
        sys.exit("data/site.json needs site_url (the published address, ending in /) before publishing")
    repo = (site.get("repo_url") or "").rstrip("/")
    brand = site.get("title", "")
    md = {os.path.relpath(p, ROOT).replace(os.sep, "/"): t for p, t in outputs.items() if p.endswith(".md")}
    if os.path.exists(out):
        shutil.rmtree(out)
    os.makedirs(out)
    pages, C = [], G["chapters"]
    minutes = lambda w: max(1, round(w / 200))

    # the landing page
    head = md["guide/README.md"].split("\n## ", 1)[0]
    intro, _ = render(re.sub(r"^#\s+.*$", "", head, count=1, flags=re.M), make_link("guide/README.md", "", repo), published=True)
    M, D = B.get("models", []), B.get("corpus", [])
    native = [m for m in M if m.get("s") == "native"]
    goal = [m for m in native if m.get("comm") and ((m.get("lx") or {}).get("hindi") == "yes")]
    kpi = lambda l, v, s, href: f'<div class="kpi"><div class="lab">{esc(l)}</div><div class="v"><a href="{href}">{v:,}</a></div><div class="s">{esc(s)}</div></div>'
    stats = '<div class="kpis">' + "".join([
        kpi("Open models", len(M), f"{len(native)} stream natively", "catalogue/models/"),
        kpi("Stream, commercial, Hindi", len(goal), "all three at once", "guide/models/"),
        kpi("Datasets", len(D), f"{sum(d.get('hindi') in ('yes', 'part') for d in D)} with Hindi", "catalogue/datasets/"),
        kpi("Hinglish datasets", sum(d.get("hinglish") in ("yes", "part") for d in D), "natural code-mixing", "guide/datasets/"),
        kpi("Providers", len(B.get("providers", {}).get("providers", [])), "closed-source, compared", "catalogue/providers/"),
        kpi("Tools", len(B.get("frameworks", [])) + len(B.get("curation", [])), "frameworks and pipelines", "catalogue/tools/")]) + "</div>"
    toc = "".join(f'<h2 class="h2">{esc(p["name"])}<span class="aside">{len(p["chapters"])} chapter{"s" if len(p["chapters"]) > 1 else ""}</span></h2><ol class="toc">'
                  + "".join(f'<li><span class="num">{int(c["num"])}</span><div><a class="t" href="guide/{c["slug"]}/">{esc(c["title"])}</a><p>{esc(c["summary"])}</p></div><span class="lab">{minutes(c["words"])} min</span></li>'
                            for c in (next(x for x in C if x["slug"] == s) for s in p["chapters"])) + "</ol>" for p in G["parts"])
    body = f'''<div class="hero"><div class="lab">{esc(site.get("subtitle"))}</div>
<div class="h1row"><h1 class="h1">{esc(brand)}</h1></div>
<div class="prose">{intro}</div>
<p><a class="btn primary" href="guide/{C[0]["slug"]}/">Start reading</a> <a class="btn" href="app/">Open the interactive tables</a></p></div>
{stats}
{toc}'''
    write(out, "index.html", page(site, "", site.get("home_title") or brand, site.get("description", ""), body, "", kind="website"))
    pages.append(("", B.get("built", "")))

    # the chapters
    for i, c in enumerate(C):
        prefix = "../../"
        html_body, heads = render(md[f"guide/{c['file']}"], make_link(f"guide/{c['file']}", prefix, repo), published=True)
        html_body = re.sub(r"^<h1 [^>]*>.*?</h1>\n?", "", html_body)
        h2s = [h for h in heads if h[0] == 2]
        prev, nxt = (C[i - 1] if i else None), (C[i + 1] if i + 1 < len(C) else None)
        onpage = (f'<nav class="onpage" aria-label="On this page"><span class="lab">On this page</span>'
                  + "".join(f'<a href="#{h[2]}">{esc(re.sub(r"[*`]", "", h[1]))}</a>' for h in h2s) + "</nav>") if len(h2s) >= 3 else ""
        pager = ('<nav class="pager-nav" aria-label="Chapters">'
                 + (f'<a class="prev" href="../{prev["slug"]}/"><span class="lab">Previous</span>{esc(prev["title"])}</a>' if prev else "<span></span>")
                 + (f'<a class="next" href="../{nxt["slug"]}/"><span class="lab">Next</span>{esc(nxt["title"])}</a>' if nxt else f'<a class="next" href="../../"><span class="lab">Back to</span>All chapters</a>')
                 + "</nav>")
        edit = f' <a href="{esc(repo)}/blob/main/guide/{esc(c["file"])}">Read or edit this chapter on GitHub</a>.' if repo else ""
        body = f'''<div class="lab crumb"><a href="../../">Guide</a> · {esc(c["part"])} · Chapter {int(c["num"])} of {len(C) - 1} · {minutes(c["words"])} min read</div>
<div class="h1row"><h1 class="h1">{esc(c["title"])}</h1></div>
{onpage}
<article class="prose">{html_body}</article>
<p class="lead"><a href="../../app/#guide/{c["slug"]}">Open this chapter with live, filterable tables</a></p>
{pager}
<p class="muted small">{"Last changed " + esc(c["updated"]) + "." if c.get("updated") else ""}{edit}</p>'''
        desc = c["summary"] or text_of(html_body, 160)
        write(out, f"guide/{c['slug']}/index.html", page(site, f"guide/{c['slug']}/", f"{c['title']} · {brand}", text_of(desc, 300), body, prefix,
                                                         crumbs=(("", "Guide"), (f"guide/{c['slug']}/", c["title"])), updated=c.get("updated", ""), app_route=f"guide/{c['slug']}"))
        pages.append((f"guide/{c['slug']}/", c.get("updated", "")))

    # the catalogues
    for rel, text in sorted(md.items()):
        m = re.match(r"^catalogue/([\w-]+)\.md$", rel)
        if not m:
            continue
        name = m.group(1)
        path = "catalogue/" if name == "README" else f"catalogue/{name}/"
        prefix = "../" if name == "README" else "../../"
        html_body, _ = render(text, make_link(rel, prefix, repo), published=True)
        title = text_of(re.search(r"<h1[^>]*>(.*?)</h1>", html_body).group(1)) if "<h1" in html_body else name
        html_body = re.sub(r"^<h1 [^>]*>.*?</h1>\n?", "", html_body)
        route = "" if name == "README" else name
        body = f'''<div class="lab crumb"><a href="{prefix}">Guide</a> · <a href="{prefix}catalogue/">Catalogue</a></div>
<div class="h1row"><h1 class="h1">{esc(title)}</h1></div>
<p class="lead"><a href="{prefix}app/{"#" + route if route else ""}">Search, filter and sort this catalogue, and open every record with its sources</a></p>
<article class="prose">{html_body}</article>'''
        write(out, f"{path}index.html", page(site, path, f"{title} · {brand}", text_of(html_body, 200), body, prefix, kind="article",
                                             crumbs=(("", "Guide"), ("catalogue/", "Catalogue")) + (((path, title),) if route else ()),
                                             updated=B.get("built", ""), app_route=route))
        pages.append((path, B.get("built", "")))

    # the interactive site, marked noindex: it repeats the pages above behind one address
    for f in ("styles.css",):
        os.makedirs(os.path.join(out, "assets"), exist_ok=True)
        shutil.copy(os.path.join(ROOT, "site", f), os.path.join(out, "assets", f))
    shutil.copytree(os.path.join(ROOT, "site"), os.path.join(out, "app"), ignore=shutil.ignore_patterns(".*", "data.js"))
    write(out, "app/data.js", js)
    app = open(os.path.join(out, "app", "index.html"), encoding="utf-8").read()
    app = app.replace('<meta name="viewport"', f'<meta name="robots" content="noindex, follow">\n<link rel="canonical" href="{esc(site["site_url"])}">\n<meta name="viewport"', 1)
    write(out, "app/index.html", app)

    # 404, sitemap, robots
    write(out, "404.html", page(site, "404.html", f"Page not found · {brand}", "This page does not exist.",
                                '<div class="h1row"><h1 class="h1">Page not found</h1></div><p class="lead">That page does not exist. <a href="' + esc(site["site_url"]) + '">Go to the guide.</a></p>',
                                site["site_url"], kind="website"))
    base = site["site_url"].rstrip("/") + "/"
    write(out, "sitemap.xml", '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
          + "".join(f"  <url><loc>{esc(base + p)}</loc>{f'<lastmod>{d}</lastmod>' if d else ''}</url>\n" for p, d in pages) + "</urlset>\n")
    write(out, "robots.txt", f"User-agent: *\nAllow: /\nSitemap: {base}sitemap.xml\n")
    write(out, ".nojekyll", "")
    return pages


def check_links(out):
    """Every relative link between published pages must reach a published file."""
    bad = []
    for dirpath, _, files in os.walk(out):
        for f in files:
            if not f.endswith(".html") or "/app" in dirpath.replace(out, ""):
                continue
            path = os.path.join(dirpath, f)
            for href in re.findall(r'href="([^"#]+)(?:#[^"]*)?"', open(path, encoding="utf-8").read()):
                if re.match(r"^(https?:|mailto:)", href):
                    continue
                target = os.path.normpath(os.path.join(dirpath, html.unescape(href)))
                if os.path.isdir(target):
                    target = os.path.join(target, "index.html")
                if not os.path.exists(target):
                    bad.append(f"{os.path.relpath(path, out)}: {href}")
    return bad


def main():
    out = os.path.join(ROOT, "_site")
    if "--out" in sys.argv:
        out = os.path.abspath(sys.argv[sys.argv.index("--out") + 1])
    pages = publish(out)
    bad = check_links(out)
    for b in bad:
        print("broken link:", b)
    print(f"published {len(pages)} pages to {os.path.relpath(out, ROOT)}/ ({'no broken links' if not bad else f'{len(bad)} broken links'})")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
