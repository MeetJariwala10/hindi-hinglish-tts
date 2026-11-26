/* The guide: the contents page (#guide), each chapter (#guide/hinglish), and the live tables a chapter embeds.

   A chapter is Markdown in guide/, rendered to HTML by scripts/build.py. Where a chapter has a line such as
   <!-- embed: models f=native,comm,hi -->, the build leaves a placeholder and this file fills it from data.js.
   On GitHub the comment is invisible, so every chapter must also read well without its tables. */
(function () {
  "use strict";
  const U = window.U, D = U.D, R = U.R;
  const {$, $$, esc, enc, strip, fmt, miss, txt, rich, ext, tag, h1, h2, kpis, table, kv, list, note, views, listView, PAGES, EMBEDS, safeUrl} = U;
  const G = D.guide || {parts: [], chapters: []};
  const models = D.models || [];
  const minutes = w => Math.max(1, Math.round(w / 200));

  // ------------------------------------------------------------------------------------------------ the contents page
  function contents() {
    const C = G.chapters;
    const first = C[0];
    return `<div class="hero">
        <div class="lab">${esc(D.site?.subtitle || "")}</div>
        ${h1(G.title || D.site?.title || "Hindi & Hinglish TTS Guide")}
        <div class="prose">${G.intro_html || ""}</div>
        ${first ? `<p><a class="btn primary" href="#guide/${esc(first.slug)}">Start reading</a></p>` : ""}
      </div>
      ${EMBEDS.stats()}
      ${G.parts.map(p => `${h2(p.name, `${p.chapters.length} chapter${p.chapters.length > 1 ? "s" : ""}`)}
        <ol class="toc">${p.chapters.map(s => C.find(c => c.slug === s)).filter(Boolean).map(c => `<li>
          <span class="num">${esc(String(+c.num))}</span>
          <div><a class="t" href="#guide/${esc(c.slug)}">${esc(c.title)}</a><p>${esc(c.summary)}</p></div>
          <span class="lab">${minutes(c.words)} min</span></li>`).join("")}</ol>`).join("")}`;
  }

  // ------------------------------------------------------------------------------------------------ a chapter
  function chapter(slug, q) {
    const C = G.chapters, i = C.findIndex(c => c.slug === slug);
    if (i < 0) return {html: `${h1("Chapter not found")}<p class="lead">There is no chapter called “${esc(slug)}”. <a href="#guide">See all chapters.</a></p>`};
    const c = C[i], prev = C[i - 1], next = C[i + 1];
    const heads = c.heads.filter(h => h.level === 2);
    const repo = (D.site?.repo_url || "").replace(/\/$/, "");
    U.after(() => fillEmbeds($("#main .prose")));
    return {title: c.title + " · ", html: `
      <div class="lab crumb"><a href="#guide">Guide</a> · ${esc(c.part)} · Chapter ${+c.num} of ${C.length - 1} · ${minutes(c.words)} min read</div>
      ${h1(c.title)}
      ${heads.length >= 3 ? `<nav class="onpage" aria-label="On this page"><span class="lab">On this page</span>${heads.map(h => `<a href="#guide/${esc(c.slug)}?at=${esc(h.id)}">${esc(h.text)}</a>`).join("")}</nav>` : ""}
      <article class="prose">${c.html}</article>
      <nav class="pager-nav" aria-label="Chapters">
        ${prev ? `<a class="prev" href="#guide/${esc(prev.slug)}"><span class="lab">Previous</span>${esc(prev.title)}</a>` : "<span></span>"}
        ${next ? `<a class="next" href="#guide/${esc(next.slug)}"><span class="lab">Next</span>${esc(next.title)}</a>` : `<a class="next" href="#guide"><span class="lab">Back to</span>All chapters</a>`}
      </nav>
      <p class="muted small">${c.updated ? `Last changed ${esc(U.when(c.updated))}. ` : ""}${repo ? `<a href="${esc(safeUrl(repo + "/blob/main/guide/" + c.file))}" target="_blank" rel="noopener">Read or edit this chapter on GitHub</a>.` : `Source: <code>guide/${esc(c.file)}</code>.`}</p>`};
  }

  // Each placeholder becomes its live table. An embed that fails shows a note instead of breaking the chapter.
  function fillEmbeds(root) {
    if (!root) return;
    $$(".embed", root).forEach(el => {
      const name = el.dataset.embed, args = Object.fromEntries((el.dataset.args || "").split(/\s+/).filter(Boolean).map(a => a.split("=")));
      try {
        el.innerHTML = EMBEDS[name] ? EMBEDS[name](args, U.parse().q) : note(`Unknown table “${esc(name)}”.`, true);
      } catch (err) {
        el.innerHTML = note(`This table could not be drawn (${esc(err.message)}).`, true);
      }
    });
    U.flush();
  }

  PAGES.guide = (q, sub) => sub ? chapter(sub, q) : {html: contents()};

  // Rows inside chapter tables open the same details dialogs as the catalogues, without changing the address.
  document.addEventListener("click", e => {
    const tr = e.target.closest("tr[data-kind]");
    if (!tr || e.target.closest("a")) return;
    const k = tr.dataset.key, kind = tr.dataset.kind;
    if (kind === "model") { const m = models.find(x => strip(x.n) === k); if (m) R.openModel(m); }
    if (kind === "dataset") { const d = (D.corpus || []).find(x => strip(x.name) === k); if (d) R.openDataset(d); }
    if (kind === "provider") { const p = (D.providers?.providers || []).find(x => x.name === k); if (p) R.openProvider(p); }
  });
  document.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.matches && e.target.matches("tr[data-kind]")) e.target.click(); });
  const row = (kind, key, cells) => `<tr class="click" tabindex="0" data-kind="${kind}" data-key="${esc(key)}">${cells}</tr>`;
  const more = (href, text) => `<p class="more-link"><a href="${esc(href)}">${esc(text)}</a></p>`;
  const pick = (filters, keys) => String(keys || "").split(",").map(k => filters.find(f => f[0] === k)).filter(Boolean);

  // ------------------------------------------------------------------------------------------------ embeds: overview
  EMBEDS.stats = () => {
    const native = models.filter(m => m.s === "native"), C = D.corpus || [];
    const goal = native.filter(m => m.comm && R.hasHindi(m));
    return kpis([
      {l: "Open models", v: models.length, s: `${native.length} stream natively`, href: "#models"},
      {l: "Stream, commercial, Hindi", v: goal.length, acc: 1, s: "all three at once", href: "#models?f=native,comm,hi"},
      {l: "Datasets", v: C.length, s: `${C.filter(d => R.yesPart(d.hindi)).length} with Hindi`, href: "#datasets"},
      {l: "Hinglish datasets", v: C.filter(d => R.yesPart(d.hinglish)).length, acc: 1, s: "natural code-mixing", href: "#datasets?f=hl"},
      {l: "Providers", v: (D.providers?.providers || []).length, s: "closed-source, compared", href: "#providers"},
      {l: "Tools", v: (D.frameworks || []).length + (D.curation || []).length, s: "frameworks and pipelines", href: "#tools"},
      {l: "Papers", v: D.papers ? D.papers.landmark.rows.length + D.papers.codecs.rows.length + D.papers.recent.rows.length : null, s: `${(D.benchmarks || []).length} benchmarks too`, href: "#papers"},
    ]);
  };

  // ------------------------------------------------------------------------------------------------ embeds: models
  EMBEDS.families = () => {
    const A = D.architecture;
    return table(["", "Family", "How it works", "Examples", "Streams"], A.families.map(f => `<tr><td class="n" style="text-align:left">${esc(f.id)}</td><td class="w-md"><span class="name">${esc(f.name)}</span></td>
      <td class="w-lg" style="max-width:640px">${f.desc}</td><td class="w-md">${f.examples}</td><td>${f.streams === "yes" ? tag("ok", "Can stream") : tag("bad", "Cannot")}</td></tr>`).join(""));
  };
  EMBEDS.models = a => {
    const F = pick(R.MODEL_FILTERS, a.f);
    const rows = models.filter(m => F.every(f => f[2](m)));
    const shown = a.limit ? rows.slice(0, +a.limit) : rows;
    return `${table(["Model", ["Streaming", "", R.T.native], "Hindi", ["Hinglish", "", R.T.hinglish], ["Hindi training", "", R.T.hiPath], ["Licence", "", R.T.licence], ["Params", "r"]],
      shown.map(m => row("model", strip(m.n), `<td class="w-md"><span class="name">${m.n}</span><span class="sub">${strip(m.o)}</span></td><td>${R.stream(m.s)}</td>
        <td>${R.langTag(R.LX(m).hindi)}</td><td>${R.langTag(R.LX(m).hinglish)}</td><td>${R.hiPath(R.LX(m).trainable_hi)}</td><td>${R.licTag(m.comm)}<span class="sub">${strip(m.lic)}</span></td><td class="n">${U.val(m.p)}</td>`)).join(""), "compact")}
      ${more(`#models${a.f ? "?f=" + a.f : ""}`, `${shown.length < rows.length ? `Showing ${shown.length} of ${rows.length}. ` : ""}Open these in the models catalogue`)}`;
  };
  EMBEDS.shortlist = () => `<div class="cols3">${(D.picks || []).map(p => `<section class="blk">
      <div class="lab">${esc(p.tag)}</div><h3 class="h3">${esc(p.name)}</h3><p>${p.why}</p>
      <ul>${p.points.map(x => `<li>${x}</li>`).join("")}</ul>
      ${note(`<strong>Catch:</strong> ${p.catch}`)}</section>`).join("")}</div>`;

  // ------------------------------------------------------------------------------------------------ embeds: Hinglish
  EMBEDS.conventions = () => {
    const H = D.hinglish, tone = t => t === "crit" ? "bad" : t;
    return `<div class="cols3">${H.conventions.map(c => `<section class="blk">
      <div class="lab">Convention ${esc(c.id)} ${tag(tone(c.tone), c.verdict)}</div><h3 class="h3">${esc(c.name)}</h3>
      <div class="tx ${c.tone === "ok" ? "final" : c.tone === "warn" ? "source" : "nf"}" lang="${/[ऀ-ॿ]/.test(c.example) ? "hi" : "en"}">${esc(c.example)}</div>
      <p>${esc(c.desc)}</p>
      ${kv([["Datasets", esc(c.datasets)], ["Models", esc(c.models)], ["Vendors", esc(c.vendors)], ["Good", esc(c.pros)], ["Bad", esc(c.cons)]])}</section>`).join("")}</div>`;
  };
  EMBEDS["hinglish-pipeline"] = () => {
    const H = D.hinglish;
    if (!H.pipeline) return "";
    return `${table([["Step", "r"], "What happens", "Tool"], H.pipeline.steps.map((s, i) => `<tr><td class="n">${i + 1}</td><td class="w-lg" style="max-width:720px"><span class="name">${esc(String(s.title).replace(/^\d+\.\s*/, ""))}</span><span class="sub plain">${esc(s.body)}</span></td><td class="w-md">${s.tool ? esc(s.tool) : miss()}</td></tr>`).join(""))}
      ${H.pipeline.latency ? `<p class="muted small">${esc(H.pipeline.latency)}</p>` : ""}`;
  };
  EMBEDS["hinglish-rules"] = () => list(D.hinglish.rules.map(esc), true);
  EMBEDS["hinglish-evidence"] = (a, q) => {
    const H = D.hinglish, conv = R.conv;
    const items = [
      ["ds", "Real dataset lines", () => `<div class="cols">${H.dataset_rows.map(d => `<section class="blk"><div class="lab">${conv(d.convention)} ${d.url ? ext(d.url) : ""}</div><h3 class="h3">${esc(d.dataset)}</h3>
        <pre class="code" lang="hi">${d.lines.map(esc).join("\n")}</pre><p>${esc(d.note)}</p></section>`).join("")}</div>`],
      ["md", "How models were trained", () => `${table(["Model", "Script of training text", "Base", "Data", "Tokenizer", "Romanized input", "Result"], H.models.map(m => `<tr>
        <td class="w-md">${ext(m.url, m.model)}</td><td style="min-width:150px">${conv(m.convention)}</td><td class="w-md">${esc(m.base)}</td><td class="w-lg">${esc(m.data)}</td>
        <td class="w-md">${esc(m.tokenizer)}</td><td class="w-md">${esc(m.romanized)}</td><td class="w-lg">${esc(m.result)}</td></tr>`).join(""))}
        <p class="muted small">${esc(H.volume)}</p>`],
      ["vn", "What vendors say", () => table(["Vendor", "Asks for", "What their docs say", "Source"], H.vendors.map(v => `<tr><td class="w-md"><span class="name">${esc(v.vendor)}</span></td><td style="min-width:150px">${conv(v.convention)}</td><td class="w-lg">${esc(v.quote)}</td><td>${v.url ? ext(v.url, "Docs") : miss()}</td></tr>`).join(""))],
      ["pp", "Papers and write-ups", () => table(["Source", "Script used", "Finding", "Link"], H.papers.map(p => `<tr><td class="w-lg"><span class="name">${esc(p.title)}</span></td><td style="min-width:150px">${conv(p.convention)}</td><td class="w-lg">${esc(p.finding)}</td><td>${ext(p.url)}</td></tr>`).join(""))],
    ];
    if (H.tools) items.push(["tl", "Conversion tools", () => table(["Tool", "What it does", "Keeps English words", "Tested output", "Speed", "Licence"], H.tools.map(t => `<tr>
      <td class="w-md">${t.url ? ext(t.url, t.tool) : `<span class="name">${esc(t.tool)}</span>`}</td><td class="w-md">${esc(t.does)}</td><td class="w-md">${esc(t.keeps_english)}</td>
      <td class="w-lg">${t.tested ? `<pre class="code" lang="hi">${esc(t.tested)}</pre>` : miss("Not tested")}</td><td>${txt(t.speed)}</td><td>${txt(t.licence)}</td></tr>`).join(""))]);
    if (H.options) items.push(["op", "Pipeline options", () => table(["Option", "How it works", "Good", "Bad", "Added latency", "Who does this"], H.options.map(o => `<tr>
      <td class="w-md"><span class="name">${esc(o.option)}</span></td><td class="w-lg">${esc(o.how)}</td><td class="w-md">${esc(o.pros)}</td><td class="w-md">${esc(o.cons)}</td><td>${esc(o.latency)}</td><td class="w-md">${esc(o.used_by)}</td></tr>`).join(""))]);
    return views("hg", items, q, "Evidence");
  };

  // ------------------------------------------------------------------------------------------------ embeds: providers
  EMBEDS.providers = a => {
    const F = pick(R.PROVIDER_FILTERS, a.f);
    const rows = (D.providers?.providers || []).filter(p => !p.status && F.every(f => f[2](p)));
    const cell = s => s && !/^(not disclosed|not stated|none|n\/a)\.?$/i.test(strip(s)) ? `<span class="clip2">${rich(s)}</span>` : miss();
    return `${table(["Provider", "Hinglish", "Flagship models", "Reported latency", "Pricing"], rows.map(p => row("provider", p.name, `<td class="w-md"><span class="name">${esc(p.name)}</span><span class="sub">${esc(p.country)}</span></td>
      <td>${R.provHl(p) ? tag("ok", "Yes") : miss("Not mentioned")}</td><td class="w-lg">${cell(p.flagship || p.note)}</td><td class="w-md">${cell(p.latency)}</td><td class="w-md">${cell(p.pricing)}</td>`)).join(""), "compact")}
      ${more(`#providers${a.f ? "?f=" + a.f : ""}`, "Open these in the providers catalogue")}`;
  };

  // ------------------------------------------------------------------------------------------------ embeds: training data
  EMBEDS.io = () => {
    const S = D.datasets;
    return `<div class="cols3">
      <section class="blk"><div class="lab">1 · What goes in</div><ul><li><strong>Text</strong> to speak, written the way it is spoken</li><li><strong>Voice</strong>: a speaker id, or a short reference clip</li><li><strong>Controls</strong> (optional): tags, a style prefix, a caption, speed</li><li><strong>Language</strong> tag (optional)</li></ul></section>
      <section class="blk"><div class="lab">2 · The model</div><ul><li>Turns text into audio tokens or continuous latents, frame by frame if it streams</li><li>In training it learns from pairs of that input and the real recording</li></ul></section>
      <section class="blk"><div class="lab">3 · What comes out</div><ul><li>Codec tokens or latents at 12.5 to 25 frames a second</li><li>A decoder turns them into a <strong>waveform</strong>, usually at 24 kHz (22.05 to 48 kHz depending on the model)</li></ul></section></div>
      ${table(["Training shape", "Each row contains", "Used by", "Reference transcript", "Speaker labels"], S.io_shapes.map(s => `<tr><td class="w-md"><span class="name">${esc(s.shape)}</span></td><td class="w-md">${esc(s.rows)}</td><td class="w-lg">${esc(s.models)}</td><td>${esc(s.prompt_text)}</td><td>${esc(s.speaker_labels)}</td></tr>`).join(""))}`;
  };
  EMBEDS.goals = () => {
    const C = D.datasets.cases;
    const ROWS = [["building", "What you are building"], ["row", "One training row"], ["output", "What the model outputs"], ["data", "Data you need"],
      ["audio", "Audio"], ["text", "Text"], ["datasets", "Datasets to start from"], ["eval", "How to evaluate"], ["pitfall", "Main pitfall"]];
    return `<div class="tblwrap"><table class="tbl sticky1"><thead><tr><th></th>${C.map(c => `<th>${esc(c.id)}. ${esc(c.name)}</th>`).join("")}</tr></thead><tbody>${ROWS.map(([k, label]) =>
      `<tr><td class="row-h">${label}</td>${C.map(c => k === "row"
        ? `<td style="min-width:240px"><pre class="code">${esc(c.row)}</pre><span class="sub">${esc(c.row_note)}</span></td>`
        : k === "pitfall" ? `<td style="min-width:240px">${tag("warn", "Pitfall")} ${esc(c[k])}</td>` : `<td style="min-width:240px">${esc(c[k])}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  };
  const AQ = () => D.audio_quality || {};
  EMBEDS["audio-kinds"] = () => table(["Kind of audio", "Typical quality", "Expressiveness", "Used for", "Examples", "Cautions"], (AQ().categories || []).map(c => `<tr><td class="w-md"><span class="name">${esc(c.category)}</span></td>
      <td>${R.QUALITY[c.quality] ? R.qTag(c.quality) : txt(c.quality)}</td><td>${["high", "medium", "low"].includes(c.expressiveness) ? R.xTag(c.expressiveness) : txt(c.expressiveness)}</td>
      <td class="w-md">${txt(c.stage)}</td><td class="w-md">${txt(c.examples)}</td><td class="w-lg">${txt(c.cautions)}</td></tr>`).join(""));
  EMBEDS["clip-specs"] = () => table(["What", "Recommended", "Evidence", "Source"], (AQ().specs || []).map(s => `<tr><td class="w-md"><span class="name">${esc(s.what)}</span></td><td class="w-md">${rich(s.recommend)}</td>
      <td class="w-lg">${rich(s.evidence || "")}</td><td>${s.url ? ext(s.url) : miss()}</td></tr>`).join(""));
  EMBEDS["recipe"] = () => table(["Stage", "Data", "Filters and thresholds", "Tools"], (AQ().recipe || []).map(r => `<tr><td class="w-md"><span class="name">${esc(r.stage)}</span></td><td class="w-lg">${rich(r.data)}</td>
      <td class="w-lg">${rich(r.filters)}</td><td class="w-md">${rich(r.tools)}</td></tr>`).join(""));
  EMBEDS.findings = () => {
    const F = D.quality_findings || [];
    return listView({id: "qf", url: false, q: {}, rows: F, noun: "findings", placeholder: "Search findings, numbers, sources", groupLabel: "Topic",
      groups: [...new Set(F.map(f => f.topic).filter(Boolean))].map(t => [t, t, f => f.topic === t]), text: f => JSON.stringify(f),
      heads: ["Topic", "Finding", "Numbers", "Source", ["Year", "r"]],
      row: f => `<tr><td style="min-width:130px">${tag("l", f.topic || "")}</td><td class="w-lg" style="max-width:640px">${rich(f.finding)}</td>
        <td class="w-md">${txt(f.numbers)}</td><td class="w-md">${f.url ? ext(f.url, f.source || "Link") : txt(f.source)}</td><td class="n">${txt(f.year)}</td></tr>`});
  };

  // ------------------------------------------------------------------------------------------------ embeds: datasets
  EMBEDS["dataset-picks"] = () => `<div class="cols">${(D.corpus_picks || []).map(p => `<section class="blk"><div class="lab">${esc(p.group)}</div>
      <ul>${p.items.map(x => `<li><a href="#datasets?open=${enc(x.name)}">${esc(x.name)}</a>: ${rich(x.why)}</li>`).join("")}</ul></section>`).join("")}</div>`;
  EMBEDS.datasets = a => {
    const F = pick(R.DATASET_FILTERS, a.f), Gp = (R.DATASET_GROUPS.find(g => g[0] === a.g) || [])[2];
    const rows = (D.corpus || []).filter(d => (!Gp || Gp(d)) && F.every(f => f[2](d))).sort((x, y) => R.score(y) - R.score(x));
    const shown = a.limit ? rows.slice(0, +a.limit) : rows;
    return `${table(["Dataset", "Languages", ["Quality", "", R.T.quality], ["Expressive", "", R.T.expressive], ["Hours", "r", "The dataset's total across all its languages. Open a row for the Hindi share where the source gives it."], ["Access", "", R.T.access], "Licence"],
      shown.map(d => row("dataset", strip(d.name), `<td class="w-md"><span class="name">${esc(d.name)}</span><span class="sub">${esc(d.org || "")}</span></td><td style="min-width:120px">${R.langTags(d)}</td>
        <td>${R.qTag(d.quality)}</td><td>${R.xTag(d.expressiveness)}</td><td class="n">${R.hours(d) || miss()}</td><td>${R.aTag(d.access, d.access_notes)}</td><td class="w-md">${R.cTag(d.commercial)}<span class="sub">${esc(d.licence || "")}</span></td>`)).join(""), "compact")}
      ${more(`#datasets?${[a.f && "f=" + a.f, a.g && "g=" + a.g].filter(Boolean).join("&")}`, `${shown.length < rows.length ? `Showing the best ${shown.length} of ${rows.length}. ` : ""}Open these in the datasets catalogue`)}`;
  };

  // ------------------------------------------------------------------------------------------------ embeds: curation and training
  const CP = () => D.curation_plan || {};
  EMBEDS["curation-steps"] = () => table(["Step", "Tool", "Why", "Hindi or Hinglish caveat"], (CP().steps || []).map(s => `<tr><td class="w-md"><span class="name">${esc(s.stage)}</span></td><td class="w-lg">${rich(s.tool)}</td>
      <td class="w-md">${rich(s.why)}</td><td class="w-lg">${s.caveat ? rich(s.caveat) : miss("None noted")}</td></tr>`).join(""));
  EMBEDS["curation-grid"] = () => U.curationGrid(D.curation || []) + more("#tools?v=cur", "Open every pipeline in the tools catalogue");
  EMBEDS.formats = () => `<div class="cols">${D.datasets.formats.map(f => `<section class="blk"><div class="lab">${ext(f.url)}</div><h3 class="h3">${esc(f.model)}</h3>
      <p>${esc(f.how)}</p><pre class="code">${esc(f.example)}</pre>${kv([["Audio", esc(f.audio)], ["Steps", esc(f.steps)]])}</section>`).join("")}</div>`;
  EMBEDS["audio-specs"] = () => table(["Model", "Training sample rate", "Output sample rate", "Clip length"], D.datasets.audio_specs.map(r => `<tr><td><span class="name">${esc(r[0])}</span></td><td>${esc(r[1])}</td><td>${esc(r[2])}</td><td>${r[3] ? esc(r[3]) : miss()}</td></tr>`).join(""), "compact");
  EMBEDS.controls = () => table(["Mechanism", "Examples", "What the data needs", "Fit for a streaming agent"], D.datasets.controls.map(c => `<tr><td class="w-md"><span class="name">${esc(c.mechanism)}</span></td><td class="w-lg">${esc(c.examples)}</td><td class="w-md">${esc(c.data)}</td><td class="w-lg">${esc(c.fit)}</td></tr>`).join(""));
  EMBEDS.annotation = () => table(["Column", "How to produce it", "Used for"], D.datasets.annotation.map(r => `<tr><td class="w-md"><code>${esc(r[0])}</code></td><td class="w-lg">${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join(""));
  EMBEDS["recording-spec"] = () => `<div class="cols">${D.datasets.spec.map(s => `<section class="blk"><h3 class="h3">${esc(s.title)}</h3><ul>${s.items.map(x => `<li>${esc(x)}</li>`).join("")}</ul></section>`).join("")}</div>`;
  EMBEDS.scripts = a => {
    const F = pick(R.MODEL_FILTERS, a.f);
    const rows = models.filter(m => m.lx && F.every(f => f[2](m)));
    return `${table(["Model", "Training code", "Where the script is", "Modes", ["Hindi training", "", R.T.hiPath]], rows.map(m => {
      const x = m.lx, tc = String(x.training_code || "").toLowerCase();
      return row("model", strip(m.n), `<td class="w-md"><span class="name">${esc(strip(m.n))}</span></td>
        <td>${tc === "yes" ? tag("ok", "Yes") : tc === "partial" ? tag("warn", "Community") : tc === "no" ? tag("", "No") : miss()}</td>
        <td class="w-lg">${x.train_script ? ext(x.train_script, x.train_script.replace(/^https?:\/\/(www\.)?/, "").slice(0, 60)) : miss("None found")}</td>
        <td class="w-md">${txt(x.train_modes)}</td><td>${R.hiPath(x.trainable_hi)}</td>`);
    }).join(""), "compact")}${more("#tools?v=scripts", "Every model's training code, in the tools catalogue")}`;
  };
  EMBEDS["gpu-tiers"] = () => table(["Tier", "Example GPUs"], R.TIERS.map(([, l, ex]) => `<tr><td><span class="name">${esc(l)}</span></td><td>${esc(ex)}</td></tr>`).join(""), "compact");
  EMBEDS.gpu = a => {
    const F = pick(R.MODEL_FILTERS, a.f);
    const rows = models.filter(m => m.gx && F.every(f => f[2](m)));
    return `${table(["Model", "Run on", "LoRA fine-tune on", "Full fine-tune on", "Numbers"], rows.map(m => {
      const g = m.gx;
      return row("model", strip(m.n), `<td class="w-md"><span class="name">${esc(strip(m.n))}</span><span class="sub">${esc(g.params || strip(m.p))}</span></td>
        <td>${R.tierCell(g.infer_tier, g.infer_vram_gb)}</td><td>${R.tierCell(g.lora_tier, g.lora_vram_gb)}</td><td>${R.tierCell(g.full_tier, g.full_vram_gb)}</td>
        <td>${g.estimated ? tag("warn", "Estimated") : tag("ok", "Documented")}</td>`);
    }).join(""), "compact")}${more(`#gpu${a.f ? "?f=" + a.f : ""}`, "Pick your own GPU on the GPU page")}`;
  };

  // ------------------------------------------------------------------------------------------------ embeds: shipping and measuring
  EMBEDS.serving = () => table(["Runtime", "What it gives you", "TTS models supported", "Link"], (D.serving || []).map(r => `<tr><td class="w-md"><span class="name">${esc(r.runtime)}</span><span class="sub">${esc(r.by)}</span></td>
      <td class="w-lg">${esc(r.gives)}</td><td class="w-lg">${esc(r.models)}</td><td>${ext(r.url)}</td></tr>`).join(""));
  EMBEDS.coval = () => table(["Model (provider)", ["p95 time to first audio", "r"], "Note"], D.lb_coval.rows.map(r => `<tr><td><span class="name">${esc(r[0])}</span></td><td class="n">${fmt(r[1])} ms</td><td>${r[2] ? (r[2] === "Open weights" ? tag("ok", "Open weights") : esc(r[2])) : miss()}</td></tr>`).join(""), "compact");
  EMBEDS.benchmarks = a => {
    const B = (D.benchmarks || []).filter(b => !a.cat || b.cat === a.cat.replace(/_/g, " "));
    return `${table(["Benchmark", "Type", "Measures", "What it shows"], B.map(b => `<tr><td class="w-md"><span class="name">${b.n}</span><span class="sub">${strip(b.o)}</span></td><td>${tag("", b.cat)}</td><td class="w-md">${b.m}</td><td class="w-lg">${b.res}</td></tr>`).join(""), "compact")}
      ${more("#benchmarks", "Every benchmark, with method and links")}`;
  };
  EMBEDS.questions = () => table(["Question", "What we know, and what to measure"], (D.questions || []).map(x => `<tr><td class="w-md"><span class="name">${esc(x.q)}</span></td><td class="w-lg" style="max-width:820px">${esc(x.a)}</td></tr>`).join(""));
  EMBEDS.research = () => {
    const desc = D.research_notes || {};
    const repo = (D.site?.repo_url || "").replace(/\/$/, "");
    const href = f => repo ? `${repo}/blob/main/research/${f}` : `../research/${f}`;
    return table(["File", "What it holds", ["Lines", "r"]], (D.research || []).map(n => `<tr><td class="w-md"><a class="mono" href="${esc(safeUrl(href(n.file)))}" target="_blank" rel="noopener">${esc(n.file)}</a></td>
      <td class="w-lg">${desc[n.file] ? rich(desc[n.file]) : esc(n.title)}</td><td class="n">${fmt(n.lines)}</td></tr>`).join(""), "compact");
  };
})();
