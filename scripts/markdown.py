"""A small Markdown renderer for the guide's chapters, with no dependencies.

It covers what the chapters use: headings, paragraphs, lists (one level of nesting), block quotes, fenced code,
pipe tables, rules, and inline bold, italic, code and links. Two additions for the site:

- `<!-- embed: models f=native,hi -->` on its own line becomes a placeholder the site fills with a live table.
  GitHub hides the comment, so the chapter still reads as plain prose there.
- Links go through a caller-supplied `link(url)` so chapter links (`03-hinglish.md`) can become site links.

Everything else is escaped: raw HTML in a chapter is shown as text, never run.
"""
import html
import re

_EMBED = re.compile(r"^<!--\s*embed:\s*([\w-]+)\s*(.*?)\s*-->$")
_COMMENT = re.compile(r"^<!--.*-->$")
_TABLE_RULE = re.compile(r"^\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)*\|?$")
_LIST = re.compile(r"^(\s*)([-*]|\d+\.)\s+(.*)$")


def slug(text):
    """A heading's anchor id: lower case, words joined by hyphens."""
    s = re.sub(r"<[^>]+>", "", text).lower()
    s = re.sub(r"[^\w\s-]", "", s, flags=re.UNICODE)
    return re.sub(r"[\s_]+", "-", s).strip("-")


def inline(text, link=lambda u: u):
    """Render one line of inline Markdown. Code spans are protected first so nothing inside them changes."""
    codes = []

    def keep(m):
        codes.append(m.group(1))
        return f"\x00{len(codes) - 1}\x00"

    s = re.sub(r"`([^`]+)`", keep, text)
    s = html.escape(s, quote=False)

    def a(m):
        label, url = m.group(1), html.unescape(m.group(2))
        if re.match(r"^[a-z][a-z0-9+.-]*:", url, re.I) and not url.lower().startswith(("http://", "https://", "mailto:")):
            url = "#"                                               # no javascript: or data: links
        href = link(url)
        ext = href.startswith(("http://", "https://"))
        attrs = ' target="_blank" rel="noopener"' if ext else ""
        return f'<a href="{html.escape(href, quote=True)}"{attrs}>{label}</a>'

    s = re.sub(r"\[([^\]]+)\]\(([^)\s]+)\)", a, s)
    s = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", s)
    s = re.sub(r"(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?![\w*])", r"<em>\1</em>", s)
    return re.sub(r"\x00(\d+)\x00", lambda m: f"<code>{html.escape(codes[int(m.group(1))], quote=False)}</code>", s)


def _cells(line):
    line = line.strip()
    if line.startswith("|"):
        line = line[1:]
    if line.endswith("|"):
        line = line[:-1]
    return [c.strip() for c in re.split(r"(?<!\\)\|", line)]


def render(md, link=lambda u: u, published=False):
    """Render a chapter. Returns (html, headings) where headings is [(level, text, id)] for levels 2 and 3.

    published: render for the published static pages (scripts/publish.py): keep the static table copies, which
    need no JavaScript, and drop the live-table placeholders. The default renders for the interactive site.
    """
    lines = md.replace("\r\n", "\n").split("\n")
    out, heads, i = [], [], 0
    para = []

    def flush():
        if para:
            out.append(f"<p>{inline(' '.join(para), link)}</p>")
            para.clear()

    while i < len(lines):
        line = lines[i]
        s = line.strip()
        if not s:
            flush(); i += 1; continue
        if s.startswith("```"):                                     # fenced code
            flush()
            body = []
            i += 1
            while i < len(lines) and not lines[i].strip().startswith("```"):
                body.append(lines[i]); i += 1
            out.append(f'<pre class="code">{html.escape(chr(10).join(body), quote=False)}</pre>')
            i += 1; continue
        if s == "<!-- static -->" and not published:              # a static copy of an embed, for GitHub only
            while i < len(lines) and lines[i].strip() != "<!-- /static -->":
                i += 1
            i += 1; continue
        m = _EMBED.match(s)
        if m and published:
            flush(); i += 1; continue
        if m:
            flush()
            out.append(f'<div class="embed" data-embed="{html.escape(m.group(1))}" data-args="{html.escape(m.group(2))}"></div>')
            i += 1; continue
        if _COMMENT.match(s):
            flush(); i += 1; continue
        m = re.match(r"^(#{1,4})\s+(.*)$", s)
        if m:                                                       # heading
            flush()
            level, text = len(m.group(1)), m.group(2).strip()
            hid = slug(text)
            if level in (2, 3):
                heads.append((level, text, hid))
            out.append(f'<h{level} id="{hid}">{inline(text, link)}</h{level}>')
            i += 1; continue
        if re.match(r"^(-{3,}|\*{3,})$", s):
            flush(); out.append("<hr>"); i += 1; continue
        if s.startswith(">"):                                       # block quote, may span lines
            flush()
            body = []
            while i < len(lines) and lines[i].strip().startswith(">"):
                body.append(lines[i].strip()[1:].strip()); i += 1
            inner, _ = render("\n".join(body), link, published)
            out.append(f"<blockquote>{inner}</blockquote>")
            continue
        if s.startswith("|") and i + 1 < len(lines) and _TABLE_RULE.match(lines[i + 1].strip()):
            flush()                                                 # pipe table
            head = _cells(s)
            rows = []
            i += 2
            while i < len(lines) and lines[i].strip().startswith("|"):
                rows.append(_cells(lines[i])); i += 1
            th = "".join(f"<th>{inline(c, link)}</th>" for c in head)
            tb = "".join("<tr>" + "".join(f"<td>{inline(c, link)}</td>" for c in r) + "</tr>" for r in rows)
            out.append(f'<div class="tblwrap"><table class="tbl md"><thead><tr>{th}</tr></thead><tbody>{tb}</tbody></table></div>')
            continue
        m = _LIST.match(line)
        if m and not para:                                          # list, one level of nesting
            flush()
            ordered = m.group(2)[0].isdigit()
            items = []
            while i < len(lines):
                m = _LIST.match(lines[i])
                if m and len(m.group(1)) < 2:
                    items.append([m.group(3), []]); i += 1
                elif m and items:
                    items[-1][1].append(m.group(3)); i += 1
                elif lines[i].startswith("  ") and lines[i].strip() and items:
                    target = items[-1][1] if items[-1][1] else None
                    if target is not None:
                        target[-1] += " " + lines[i].strip()
                    else:
                        items[-1][0] += " " + lines[i].strip()
                    i += 1
                else:
                    break
            tag = "ol" if ordered else "ul"
            parts, checks = [], 0
            for text, sub in items:
                subhtml = f"<ul>{''.join(f'<li>{inline(x, link)}</li>' for x in sub)}</ul>" if sub else ""
                box = re.match(r"^\[( |x|X)\]\s+(.*)$", text)          # "- [ ] item" is a checklist item
                if box:
                    checks += 1
                    mark = " checked" if box.group(1) != " " else ""
                    parts.append(f'<li><label><input type="checkbox"{mark}> {inline(box.group(2), link)}</label>{subhtml}</li>')
                else:
                    parts.append(f"<li>{inline(text, link)}{subhtml}</li>")
            cls = ' class="checklist"' if checks == len(items) else ""
            out.append(f"<{tag}{cls}>{''.join(parts)}</{tag}>")
            continue
        para.append(s)
        i += 1
    flush()
    return "\n".join(out), heads
