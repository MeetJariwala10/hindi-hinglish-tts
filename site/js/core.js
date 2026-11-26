/* Hindi & Hinglish TTS Guide: the site's core. Plain JavaScript, no build step, no dependencies, works from file://.

   Reads window.TTS (site/data.js, written by scripts/build.py). Every view is a link: the address holds the page,
   the chapter and any filters (#guide/hinglish, #models?f=native,hi&open=Orpheus%20TTS).

   Load order (index.html): data.js, core.js, records.js, pages.js, guide.js. core.js puts the shared helpers on
   window.U; the other files add pages to U.PAGES and chapter embeds to U.EMBEDS; core.js starts the site once the
   document is ready. docs/ARCHITECTURE.md and docs/FLOW.md describe how the pieces fit. */
(function () {
  "use strict";
  const D = window.TTS || {};

  // ------------------------------------------------------------------------------------------------ helpers
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  // Every value from data goes through esc() before it reaches the page: data is text, never markup.
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));
  const enc = encodeURIComponent;
  const strip = h => String(h ?? "").replace(/<[^>]+>/g, "").replace(/&[a-z#0-9]+;/gi, " ").replace(/\s+/g, " ").trim();
  const fmt = n => n == null || Number.isNaN(Number(n)) ? "–" : Math.round(Number(n)).toLocaleString("en-US");
  const help = tip => `<button type="button" class="help" data-tip="${esc(tip)}" aria-label="${esc(tip)}">?</button>`;
  // Missing is not zero: a value the source does not state shows as an en dash with the reason in its tooltip.
  const MISSING = /^(not published|not documented|not disclosed|not mentioned|not stated|not verified|not found|not captured|none found|n\/a|na|-|–|)\.?$/i;
  const miss = (why = "Not stated in the source") => `<span class="miss" data-tip="${esc(why)}">–</span>`;
  const val = h => MISSING.test(strip(h)) ? miss() : h;                 // for data that already carries safe markup
  const txt = s => MISSING.test(strip(s)) ? miss() : esc(s);            // for plain data text
  const safeUrl = u => /^(https?:\/\/|#|\.\.?\/)/i.test(String(u || "")) ? String(u) : "#";
  // Research text: bold, inline code, Markdown links and bare links become markup; everything else is escaped.
  const rich = s => esc(s)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+|#[^\s)]*)\)/g, (m, t, u) => u[0] === "#" ? `<a href="${u}">${t}</a>` : `<a href="${u}" target="_blank" rel="noopener">${t}</a>`)
    .replace(/(?<!href=")(https?:\/\/[^\s;,)<"]+)/g, u => `<a href="${u}" target="_blank" rel="noopener">${u.replace(/^https?:\/\/(www\.)?/, "").slice(0, 48)}${u.length > 60 ? "…" : ""}</a>`);
  const linkLabel = u => /arxiv\.org/.test(u) ? "arXiv" : /github\.com/.test(u) ? "GitHub" : /huggingface\.co/.test(u) ? "Hugging Face" : "Link";
  const ext = (u, label) => u ? `<a href="${esc(safeUrl(u))}" target="_blank" rel="noopener">${esc(label || linkLabel(u))}</a>` : miss();
  const tag = (cls, text, tip) => `<span class="tag ${cls}"${tip ? ` data-tip="${esc(tip)}"` : ""}>${esc(text)}</span>`;
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  function when(s) {                                                    // "2026-11-20" reads "20 Nov 2026"
    const m = String(s || "").match(/^(\d{4})-(\d\d)-(\d\d)/);
    return m ? `${+m[3]} ${MON[+m[2] - 1]} ${m[1]}` : (s ? String(s) : "–");
  }

  // ------------------------------------------------------------------------------------------------ page pieces
  const h1 = (title, note, tip) => `<div class="h1row"><h1 class="h1">${esc(title)}</h1>${tip ? help(tip) : ""}${note ? `<span class="muted">${note}</span>` : ""}</div>`;
  const h2 = (title, aside, tip, id) => `<h2 class="h2"${id ? ` id="${esc(id)}"` : ""}>${esc(title)}${tip ? help(tip) : ""}${aside ? `<span class="aside">${aside}</span>` : ""}</h2>`;
  const kpis = arr => `<div class="kpis">${arr.map(k => `<div class="kpi${k.acc ? " accent" : ""}"><div class="lab">${esc(k.l)}${k.tip ? help(k.tip) : ""}</div>
    <div class="v">${k.href ? `<a href="${esc(k.href)}">` : ""}${k.v == null ? "–" : typeof k.v === "number" ? fmt(k.v) : k.v}${k.href ? "</a>" : ""}</div>${k.s ? `<div class="s">${k.s}</div>` : ""}</div>`).join("")}</div>`;
  const table = (heads, body, cls = "") => `<div class="tblwrap"><table class="tbl ${cls}"><thead><tr>${heads.map(h => typeof h === "string" ? `<th>${h}</th>` : `<th class="${h[1] || ""}">${h[0]}${h[2] ? help(h[2]) : ""}</th>`).join("")}</tr></thead><tbody>${body}</tbody></table></div>`;
  const kv = rows => `<div class="tblwrap"><table class="tbl kv"><tbody>${rows.filter(Boolean).map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${v}</td></tr>`).join("")}</tbody></table></div>`;
  const list = (items, ordered) => `<${ordered ? "ol" : "ul"} class="plain">${items.map(x => `<li>${x}</li>`).join("")}</${ordered ? "ol" : "ul"}>`;
  const note = (html, bad) => `<div class="note${bad ? " bad" : ""}">${html}</div>`;
  // Text written for a page lives in data/pages.json, not here: writers edit text, never code.
  const P = id => (D.pages || {})[id] || {};
  function pageHead(id, count) {
    const p = P(id);
    const n = count == null ? "" : String(p.count || "").replace("{n}", fmt(count));
    return `${h1(p.title || id, n, p.help)}${p.lead ? `<p class="lead">${rich(p.lead)}</p>` : ""}${(p.notes || []).map(x => note(rich(x))).join("")}`;
  }
  // a few lines of a research note's Markdown: paragraphs, "- " lists and "#" headings
  function mdBlock(text) {
    let out = "", inList = false;
    for (const raw of String(text || "").split("\n")) {
      const l = raw.trim(); if (!l) continue;
      const li = /^[-*] /.test(l);
      if (li && !inList) { out += '<ul class="plain">'; inList = true; }
      if (!li && inList) { out += "</ul>"; inList = false; }
      if (li) out += `<li>${rich(l.slice(2))}</li>`;
      else if (/^#+ /.test(l)) out += `<h3 class="h3" style="margin-top:22px">${rich(l.replace(/^#+ /, ""))}</h3>`;
      else out += `<p class="lead" style="margin-top:8px">${rich(l)}</p>`;
    }
    return out + (inList ? "</ul>" : "");
  }

  // ------------------------------------------------------------------------------------------------ the address
  // "#guide/hinglish?at=rules" or "#models?f=native,hi&open=Orpheus%20TTS". Filter changes rewrite the address in
  // place (no new history step), so the back button leaves the page rather than undoing a click.
  const ALIASES = {home: "guide", corpus: "datasets", frameworks: "tools", shortlist: "guide/models", hinglish: "guide/hinglish",
    architecture: "guide/streaming", serving: "guide/serving", questions: "guide/open-questions", sources: "guide/method"};
  function parse() {
    const h = location.hash.replace(/^#\/?/, "");
    const i = h.indexOf("?");
    let path = (i < 0 ? h : h.slice(0, i)) || "guide";
    if (ALIASES[path]) path = ALIASES[path];
    const [page, sub = ""] = path.split("/");
    return {page, sub, path, q: Object.fromEntries(new URLSearchParams(i < 0 ? "" : h.slice(i + 1)))};
  }
  function setQ(patch) {
    const {path, q} = parse();
    const next = Object.assign(q, patch);
    for (const k of Object.keys(next)) if (next[k] === "" || next[k] == null) delete next[k];
    const qs = new URLSearchParams(next).toString().replace(/\+/g, "%20").replace(/%2C/g, ",");
    history.replaceState(null, "", "#" + path + (qs ? "?" + qs : ""));
  }

  // wiring that runs once a page's markup is in place
  let later = [];
  const after = fn => later.push(fn);
  function flush() { const fs = later; later = []; fs.forEach(f => f()); }

  // ------------------------------------------------------------------------------------------------ details dialog
  let onClose = null;
  function openDialog(title, body, close) {
    const d = $("#dlg");                                                // already open: new details replace the old
    d.innerHTML = `<div class="dh"><h3 id="dlg-title">${esc(title)}</h3><button type="button" class="btn tiny" data-copy="">Copy link</button>
      <button type="button" class="btn tiny" id="dlg-x">Close</button></div>${body}`;
    $("[data-copy]", d).setAttribute("data-copy", location.href);
    $("#dlg-x", d).onclick = () => d.close();
    onClose = close || null;
    if (!d.open) d.showModal();
    $("#dlg-x", d).focus();
    d.scrollTop = 0;
    flush();
  }

  // ------------------------------------------------------------------------------------------------ sub-views
  // A segmented control that swaps one panel. The choice is kept in the address as v.
  function views(id, items, q, label) {
    const cur = items.some(x => x[0] === q.v) ? q.v : items[0][0];
    after(() => {
      const seg = $(`#seg-${id}`), panel = $(`#panel-${id}`);
      if (!seg) return;
      seg.onclick = e => {
        const b = e.target.closest("button"); if (!b) return;
        $$("button", seg).forEach(x => x.setAttribute("aria-pressed", x === b));
        setQ({v: b.dataset.v === items[0][0] ? "" : b.dataset.v, f: "", g: "", q: "", s: "", open: ""});
        panel.innerHTML = items.find(x => x[0] === b.dataset.v)[2](parse().q);
        flush();
      };
    });
    return `<div class="bar-ctl"><div class="seg" id="seg-${id}" role="group" aria-label="${esc(label || "View")}">${items.map(([k, l]) =>
      `<button type="button" data-v="${k}" aria-pressed="${k === cur}">${esc(l)}</button>`).join("")}</div></div>
      <div id="panel-${id}">${items.find(x => x[0] === cur)[2](q)}</div>`;
  }

  // ------------------------------------------------------------------------------------------------ a filtered table
  // Search, filter chips (all must match), an optional group (one at a time), a count, sortable heads, and rows that
  // open a dialog. sorts: [[column index, key, value of a row]]; a missing value sorts last either way.
  // State lives in the address (q, f, g, s, open) unless url is false (for a second table on one page).
  function listView(o) {
    const url = o.url !== false, q = url ? o.q : {};
    const filters = o.filters || [], groups = o.groups || [], sorts = o.sorts || [];
    const on = new Set((q.f || "").split(",").filter(k => filters.some(f => f[0] === k)));
    let grp = groups.some(g => g[0] === q.g) ? q.g : null;
    let sk = sorts.some(x => x[1] === String(q.s || "").replace(/^-/, "")) ? q.s : (o.sort || "");
    after(() => {
      const root = $(`#lv-${o.id}`);
      if (!root) return;
      const inp = $("input", root), body = $("tbody", root), cnt = $(".count", root);
      inp.value = q.q || "";
      const draw = () => {
        const t = inp.value.trim().toLowerCase();
        const g = groups.find(x => x[0] === grp);
        const rows = o.rows.filter(r => (!g || g[2](r)) && [...on].every(k => filters.find(f => f[0] === k)[2](r)) && (!t || o.text(r).toLowerCase().includes(t)));
        const so = sorts.find(x => x[1] === sk.replace(/^-/, ""));
        if (so) {
          const dir = sk.startsWith("-") ? -1 : 1;
          rows.sort((a, b) => {
            const x = so[2](a), y = so[2](b);
            if (x == null || x === "") return y == null || y === "" ? 0 : 1;
            if (y == null || y === "") return -1;
            return (typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y))) * dir;
          });
        }
        cnt.innerHTML = o.count ? o.count(rows) : `<b>${fmt(rows.length)}</b> of ${fmt(o.rows.length)} ${o.noun}`;
        body.innerHTML = rows.length ? rows.map(r => o.row(r, o.rows.indexOf(r))).join("")
          : `<tr><td colspan="${o.heads.length}"><div class="empty">Nothing matches. Clear a filter or the search.</div></td></tr>`;
      };
      const sync = () => { if (url) setQ({f: [...on].join(","), g: grp || "", q: inp.value.trim(), s: sk === (o.sort || "") ? "" : sk}); };
      const ths = $$("thead th", root);
      const mark = () => sorts.forEach(([i, k]) => ths[i].setAttribute("aria-sort", sk === k ? "ascending" : sk === "-" + k ? "descending" : "none"));
      sorts.forEach(([i, k]) => { ths[i].classList.add("sort"); ths[i].dataset.s = k; ths[i].tabIndex = 0; });
      const resort = e => {
        const th = e.target.closest("th[data-s]"); if (!th || e.target.closest(".help")) return;
        const k = th.dataset.s;
        sk = sk === "-" + k ? k : "-" + k;                              // the first click puts the largest or best first
        mark(); sync(); draw();
      };
      $("thead", root).onclick = resort;
      $("thead", root).onkeydown = e => { if (e.key === "Enter") resort(e); };
      mark();
      $$(".chips", root).forEach(c => c.onclick = e => {
        const b = e.target.closest(".chip"); if (!b) return;
        if (b.dataset.g) { grp = grp === b.dataset.g ? null : b.dataset.g; $$("[data-g]", root).forEach(x => x.setAttribute("aria-pressed", x.dataset.g === grp)); }
        else { const k = b.dataset.f; on.has(k) ? on.delete(k) : on.add(k); b.setAttribute("aria-pressed", on.has(k)); }
        sync(); draw();
      });
      inp.oninput = () => { sync(); draw(); };
      if (o.open) {
        const open = r => {
          if (url) setQ({open: o.key(r)});
          o.open(r, () => { if (url) setQ({open: ""}); });
        };
        const pick = e => { const tr = e.target.closest("tr[data-i]"); if (tr && !e.target.closest("a")) open(o.rows[+tr.dataset.i]); };
        body.onclick = pick;
        body.onkeydown = e => { if (e.key === "Enter") pick(e); };
        if (url && q.open) { const r = o.rows.find(x => o.key(x) === q.open); if (r) open(r); }
      }
      if (o.ready) o.ready(draw);
      draw();
    });
    const chip = (attr, [k, l, , tip], pressed) => `<button class="chip" type="button" data-${attr}="${esc(k)}" aria-pressed="${pressed}"${tip ? ` data-tip="${esc(tip)}"` : ""}>${esc(l)}</button>`;
    return `<div id="lv-${o.id}">
      <div class="bar-ctl">
        <input type="search" placeholder="${esc(o.placeholder || "Search")}" aria-label="${esc(o.placeholder || "Search")}">
        ${o.extra || ""}
        ${groups.length ? `<div class="chips" role="group" aria-label="${esc(o.groupLabel || "Group")}">${groups.map(g => chip("g", g, g[0] === grp)).join("")}</div>` : ""}
        ${filters.length ? `<div class="chips" role="group" aria-label="Filters">${filters.map(f => chip("f", f, on.has(f[0]))).join("")}</div>` : ""}
        <span class="count" aria-live="polite"></span>
      </div>
      ${table(o.heads, "")}
    </div>`;
  }
  const clickRow = (i, cells) => `<tr class="click" tabindex="0" data-i="${i}">${cells}</tr>`;

  // ------------------------------------------------------------------------------------------------ pages and navigation
  const PAGES = {}, EMBEDS = {};
  // The top bar: the guide first, then the catalogues it draws on. The rest sits under More.
  const TABS = [["guide", "Guide"], ["models", "Models"], ["datasets", "Datasets"], ["providers", "Providers"], ["tools", "Tools"], ["gpu", "GPU"], ["papers", "Papers"]];
  const MORE = [["benchmarks", "Benchmarks"], ["leaderboards", "Leaderboards"]];
  const pageName = id => ((TABS.concat(MORE)).find(p => p[0] === id) || [])[1] || id;

  function route() {
    const r = parse();
    const id = PAGES[r.page] ? r.page : "guide";
    const d = $("#dlg");
    if (d.open) { onClose = null; d.close(); }
    $$("#tabs a, #more-menu a").forEach(a => { if (a.dataset.v === id) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    $("#more").classList.toggle("on", MORE.some(p => p[0] === id));
    $("#more").open = false;
    later = [];
    const out = PAGES[id](r.q, r.sub);
    $("#main").innerHTML = typeof out === "string" ? out : out.html;
    document.title = (typeof out === "object" && out.title ? out.title : id === "guide" ? "" : pageName(id) + " · ") + (D.site?.title || "Hindi & Hinglish TTS Guide");
    flush();
    const at = r.q.at && document.getElementById(r.q.at);
    if (at) at.scrollIntoView(); else window.scrollTo(0, 0);
  }

  // ------------------------------------------------------------------------------------------------ search
  let INDEX = null, hits = [], sel = 0;
  function buildIndex() {
    const C = (D.guide || {}).chapters || [];
    return [
      ...C.map(c => ({t: c.title + " " + c.summary + " " + strip(c.html), label: c.title, k: "Chapter", go: "#guide/" + c.slug})),
      ...C.flatMap(c => c.heads.map(h => ({t: h.text + " " + c.title, label: `${h.text}`, k: c.short, go: `#guide/${c.slug}?at=${h.id}`}))),
      ...TABS.concat(MORE).filter(p => p[0] !== "guide").map(([id, name]) => ({t: name, k: "Page", go: "#" + id})),
      ...(D.models || []).map(m => ({t: strip(m.n) + " " + strip(m.o), label: strip(m.n), k: "Model", go: "#models?open=" + enc(strip(m.n))})),
      ...(D.corpus || []).map(d => ({t: strip(d.name) + " " + strip(d.aka) + " " + strip(d.org), label: strip(d.name), k: "Dataset", go: "#datasets?open=" + enc(strip(d.name))})),
      ...(D.providers ? D.providers.providers.map(p => ({t: p.name, k: "Provider", go: "#providers?open=" + enc(p.name)})) : []),
      ...(D.frameworks || []).map(f => ({t: strip(f.name), k: "Tool", go: "#tools?open=" + enc(strip(f.name))})),
      ...(D.curation || []).map(c => ({t: strip(c.name), k: "Pipeline", go: "#tools?v=cur&open=" + enc(strip(c.name))})),
      ...(D.benchmarks || []).map(b => ({t: strip(b.n), k: "Benchmark", go: "#benchmarks?q=" + enc(strip(b.n))})),
      ...(D.papers ? ["landmark", "codecs", "recent"].flatMap(g => D.papers[g].rows.map(r => ({t: strip(r[0]), k: "Paper", go: `#papers?v=${g}&q=${enc(strip(r[0]))}`}))) : []),
    ];
  }
  function openFind() {
    const d = $("#find");
    $("#more").open = false;
    if (!d.open) d.showModal();
    const inp = $("#find-q"); inp.value = ""; inp.focus(); runFind();
  }
  function runFind() {
    INDEX = INDEX || buildIndex();
    const t = $("#find-q").value.trim().toLowerCase();
    hits = (t ? INDEX.filter(x => x.t.toLowerCase().includes(t)) : INDEX.filter(x => x.k === "Chapter")).slice(0, 40);
    sel = 0; drawHits();
  }
  function drawHits() {
    $("#find-hits").innerHTML = hits.length ? hits.map((h, i) => `<li><a href="${esc(h.go)}" class="${i === sel ? "sel" : ""}" data-i="${i}"><span>${esc(h.label || h.t)}</span><span class="lab">${esc(h.k)}</span></a></li>`).join("")
      : `<li class="empty">No results. Try a model, dataset, provider, tool or paper name.</li>`;
  }
  function choose(i) {
    const h = hits[i]; if (!h) return;
    $("#find").close();
    if (location.hash === h.go) route(); else location.hash = h.go;
  }

  // ------------------------------------------------------------------------------------------------ tooltip, copy, keys, theme
  function wireGlobal() {
    const tip = $("#tip");
    let cur = null;
    const show = el => {
      const t = el.getAttribute("data-tip");
      if (!t) return;
      cur = el;
      const host = el.closest("dialog") || document.body;              // a modal dialog sits above the page
      if (tip.parentNode !== host) host.appendChild(tip);
      tip.textContent = t;
      tip.hidden = false;
      const r = el.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
      const x = Math.min(Math.max(8, r.left + r.width / 2 - w / 2), innerWidth - w - 8);
      let y = r.bottom + 8;
      if (y + h > innerHeight - 8) y = Math.max(8, r.top - h - 8);
      tip.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
    };
    const hide = () => { cur = null; tip.hidden = true; };
    document.addEventListener("pointerover", e => {
      const el = e.target.closest && e.target.closest("[data-tip]");
      if (el && el !== cur) show(el); else if (!el && cur) hide();
    });
    document.addEventListener("pointerout", e => { if (!e.relatedTarget) hide(); });
    document.addEventListener("focusin", e => { const el = e.target.closest("[data-tip]"); if (el) show(el); else hide(); });
    document.addEventListener("focusout", hide);
    window.addEventListener("scroll", hide, true);
    document.addEventListener("click", async e => {
      const b = e.target.closest("[data-copy]");
      if (b) {
        e.preventDefault();
        const text = b.getAttribute("data-copy");
        try { await navigator.clipboard.writeText(text); } catch (err) {
          const ta = document.createElement("textarea");
          ta.value = text; document.body.appendChild(ta); ta.select();
          try { document.execCommand("copy"); } catch (x) { /* nothing more to try */ }
          ta.remove();
        }
        const old = b.textContent;
        b.textContent = "Copied";
        setTimeout(() => { b.textContent = old; }, 1200);
      }
      const more = $("#more");
      if (more.open && !more.contains(e.target)) more.open = false;
    });
    for (const d of [$("#dlg"), $("#find")]) d.addEventListener("click", e => { if (e.target === d) d.close(); });
    // "close" arrives a moment later; if the dialog was opened again meanwhile, the new details keep their link
    $("#dlg").addEventListener("close", () => { hide(); if ($("#dlg").open) return; const f = onClose; onClose = null; if (f) f(); });
    $("#find").addEventListener("close", hide);
    $("#find-q").oninput = runFind;
    $("#find-q").onkeydown = e => {
      if (e.key === "ArrowDown") { sel = Math.min(sel + 1, hits.length - 1); drawHits(); e.preventDefault(); }
      else if (e.key === "ArrowUp") { sel = Math.max(sel - 1, 0); drawHits(); e.preventDefault(); }
      else if (e.key === "Enter") { e.preventDefault(); choose(sel); }
    };
    $("#find-hits").onclick = e => { const a = e.target.closest("a[data-i]"); if (a) { e.preventDefault(); choose(+a.dataset.i); } };
    document.addEventListener("keydown", e => {
      if (e.key === "Escape") hide();
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); openFind(); return; }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target;
      if (t && t.closest && t.closest("input, textarea, select, [contenteditable]")) return;
      if ($("#dlg").open || $("#find").open) return;
      if (e.key === "/") { e.preventDefault(); openFind(); }
    });
    const btn = $("#themeBtn");
    const label = () => {
      const th = document.documentElement.dataset.theme;
      btn.textContent = th === "dark" ? "Dark" : th === "light" ? "Light" : "Auto";
      btn.setAttribute("data-tip", "Colour theme: " + btn.textContent + " (click to change)");
    };
    label();
    btn.onclick = () => {
      const r = document.documentElement, th = r.dataset.theme;
      const next = !th ? "light" : th === "light" ? "dark" : "";
      if (next) r.dataset.theme = next; else delete r.dataset.theme;
      try { if (next) localStorage.setItem("tts-theme", next); else localStorage.removeItem("tts-theme"); } catch (x) { /* private mode */ }
      label();
    };
  }

  function drawFrame() {
    $(".brand").textContent = D.site?.title || "Hindi & Hinglish TTS Guide";
    $("#tabs").innerHTML = TABS.map(([id, name]) => `<a href="#${id}" data-v="${id}">${esc(name)}</a>`).join("");
    $("#more-menu").innerHTML = MORE.map(([id, name]) => `<a href="#${id}" data-v="${id}">${esc(name)}</a>`).join("")
      + (D.site?.repo_url ? `<a href="${esc(safeUrl(D.site.repo_url))}" target="_blank" rel="noopener">Source on GitHub</a>` : "")
      + `<hr><button type="button" id="findBtn">Search <span class="kbd">/</span></button>`;
    $("#findBtn").onclick = openFind;
    const f = $("#fresh");
    if (D.built) {
      f.textContent = "Updated " + when(D.built);
      f.setAttribute("data-tip", "The date of the last change to the guide's data. Each fact carries its own source and date.");
    }
  }

  window.U = {D, $, $$, esc, enc, strip, fmt, help, miss, val, txt, rich, ext, safeUrl, linkLabel, tag, when, h1, h2, kpis, table, kv, list, note,
    P, pageHead, mdBlock, after, flush, setQ, parse, openDialog, views, listView, clickRow, PAGES, EMBEDS, route};

  document.addEventListener("DOMContentLoaded", () => {
    drawFrame();
    wireGlobal();
    window.addEventListener("hashchange", route);
    route();
  });
})();
