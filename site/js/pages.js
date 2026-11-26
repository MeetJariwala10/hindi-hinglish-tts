/* The catalogue pages: models, datasets, providers, tools, GPU, papers, benchmarks and leaderboards. Each is a
   searchable, filterable table over one part of data.js. Their titles and intro text come from data/pages.json. */
(function () {
  "use strict";
  const U = window.U, D = U.D, R = U.R;
  const {esc, enc, strip, fmt, miss, val, txt, rich, ext, tag, h2, kpis, table, kv, list, note, pageHead, mdBlock, views, listView, clickRow, PAGES} = U;
  const models = D.models || [];

  // ------------------------------------------------------------------------------------------------ models
  PAGES.models = q => pageHead("models", models.length) + listView({
    id: "models", q, rows: models, noun: "models", placeholder: "Search models, organisations, languages", filters: R.MODEL_FILTERS,
    text: m => strip([m.n, m.o, m.a, m.lang, m.lic].join(" ")), key: m => strip(m.n), open: R.openModel,
    heads: ["Model", ["Streaming", "", R.T.native], "English", "Hindi", ["Hinglish", "", R.T.hinglish], ["Hindi training", "", R.T.hiPath], "Reported latency", ["Licence", "", R.T.licence], "Languages", "Architecture", ["Params", "r"], "Cloning"],
    row: (m, i) => clickRow(i, `<td class="w-md"><span class="name">${m.n}</span><span class="sub">${strip(m.o)}</span></td>
      <td>${R.stream(m.s)}</td><td>${R.langTag(R.LX(m).english)}</td><td>${R.langTag(R.LX(m).hindi)}</td><td>${R.langTag(R.LX(m).hinglish)}</td><td>${R.hiPath(R.LX(m).trainable_hi)}</td>
      <td class="w-md"><span class="clip2">${val(m.lat)}</span></td><td>${R.licTag(m.comm)}<span class="sub">${strip(m.lic)}</span></td>
      <td class="w-lg"><span class="clip2">${m.lang}</span></td><td class="w-md"><span class="clip2">${val(m.a)}</span></td><td class="n">${val(m.p)}</td><td>${R.yesNo(m.clone)}</td>`)});

  // ------------------------------------------------------------------------------------------------ datasets
  PAGES.datasets = q => {
    const C = (D.corpus || []).slice().sort((a, b) => R.score(b) - R.score(a));
    const permission = C.filter(d => ["gated-click", "request", "licence-sign"].includes(d.access)).length;
    return `${pageHead("datasets", C.length)}
      ${kpis([
        {l: "Datasets", v: C.length, s: "each checked on its own page"},
        {l: "Hindi", v: C.filter(d => R.yesPart(d.hindi)).length, s: `${C.filter(d => d.hindi === "yes").length} mainly Hindi`},
        {l: "Hinglish", v: C.filter(d => R.yesPart(d.hinglish)).length, acc: 1, s: "natural code-mixing"},
        {l: "Indian English", v: C.filter(d => ["indian", "indian-accented"].includes(d.english)).length, s: "Indian or Indian-accented"},
        {l: "Studio grade", v: C.filter(d => d.quality === "A").length, s: `${C.filter(d => d.quality === "B").length} more clean read`},
        {l: "Highly expressive", v: C.filter(d => d.expressiveness === "high").length, acc: 1, s: `${C.filter(d => d.expressiveness === "high" && ["A", "B"].includes(d.quality)).length} also A or B quality`},
        {l: "Open download", v: C.filter(d => d.access === "open").length, s: `${permission} need permission`},
      ])}
      ${listView({id: "datasets", q, rows: C, noun: "datasets", placeholder: "Search names, organisations, styles, licences",
        groupLabel: "Access", groups: R.DATASET_GROUPS, filters: R.DATASET_FILTERS,
        text: d => JSON.stringify(d), key: d => strip(d.name), open: R.openDataset,
        sorts: [[2, "quality", d => R.QRANK[d.quality]], [3, "expr", d => R.XRANK[d.expressiveness]], [5, "hours", d => R.num(d.hours)], [6, "speakers", d => R.num(d.speakers)]],
        heads: ["Dataset", "Languages", ["Quality", "", R.T.quality + " Click to sort."], ["Expressive", "", R.T.expressive],
          "Recording and style", ["Hours", "r"], ["Speakers", "r"], "Sample rate", ["Access", "", R.T.access], "Licence", "Links"],
        row: (d, i) => clickRow(i, `<td class="w-md"><span class="name">${esc(d.name)}</span><span class="sub">${esc(d.org || "")}</span></td>
          <td style="min-width:120px">${R.langTags(d)}</td><td>${R.qTag(d.quality)}</td><td>${R.xTag(d.expressiveness)}</td>
          <td class="w-md"><span class="clip2">${esc([d.recording, d.style].filter(Boolean).join(" · ")) || miss()}</span></td>
          <td class="n">${R.hours(d) || miss()}${d.hours_note ? `<span class="sub" data-tip="${esc(d.hours_note)}" style="white-space:normal;min-width:120px;max-width:180px">${esc(String(d.hours_note).length > 46 ? String(d.hours_note).slice(0, 44) + "…" : d.hours_note)}</span>` : ""}</td>
          <td class="n">${d.speakers != null && d.speakers !== "" ? (typeof d.speakers === "number" ? fmt(d.speakers) : esc(d.speakers)) : miss()}</td>
          <td style="min-width:90px">${txt(d.sample_rate)}</td><td>${R.aTag(d.access, d.access_notes)}</td>
          <td class="w-md">${R.cTag(d.commercial)}<span class="sub">${esc(d.licence || "")}</span></td><td class="w-md">${R.linkList(d)}</td>`)})}`;
  };

  // ------------------------------------------------------------------------------------------------ providers
  PAGES.providers = q => {
    if (!D.providers) return pageHead("providers");
    const rows = D.providers.providers, dead = rows.filter(p => p.status);
    const cell = s => s && !/^(not disclosed|not stated|not found|none found|none|n\/a|not verified|not captured)\.?$/i.test(strip(s)) ? `<span class="clip2">${rich(s)}</span>` : miss();
    return `${pageHead("providers", rows.length)}
      ${kpis([
        {l: "Providers", v: rows.length, s: "researched"},
        {l: "Indian languages", v: rows.filter(R.provIndic).length, acc: 1, s: "cover at least one"},
        {l: "Hindi", v: rows.filter(R.provHi).length, s: `${rows.filter(R.provHl).length} also mention Hinglish`},
        {l: "Architecture", v: rows.filter(R.archKnown).length, s: "disclosed publicly"},
        {l: "Indian vendors", v: rows.filter(p => p.region === "India").length},
        {l: "Not active", v: dead.length, s: "shut down or uncertain"},
      ])}
      ${note(`<strong>Do not build on:</strong> ${dead.map(p => esc(p.name.split(" (")[0])).join(", ")}. Each has shut down, lost its API or had no verifiable public service when checked.`, true)}
      ${listView({id: "prov", q, rows, noun: "providers", placeholder: "Search providers, models, languages", groupLabel: "Region",
        groups: [...new Set(rows.map(p => p.region))].map(r => [r, r, p => p.region === r]), filters: R.PROVIDER_FILTERS,
        text: p => JSON.stringify(p), key: p => p.name, open: R.openProvider,
        heads: ["Provider", "Status", "Hindi", ["Hinglish", "", "Hindi listed, and code-mixing, code-switching or Hinglish mentioned in the provider's docs"], "Flagship models", "Architecture", "Reported latency", "Languages", "Pricing"],
        row: (p, i) => clickRow(i, `<td class="w-md"><span class="name">${esc(p.name)}</span><span class="sub">${esc(p.country)}</span></td><td>${R.provStatus(p)}</td>
          <td>${R.provHi(p) ? tag("ok", "Yes") : miss("Not listed")}</td><td>${R.provHl(p) ? tag("ok", "Yes") : miss("Not mentioned")}</td>
          <td class="w-lg">${cell(p.flagship || p.note)}</td><td class="w-md">${cell(p.arch)}</td><td class="w-md">${cell(p.latency)}</td>
          <td class="w-lg">${cell(p.languages)}</td><td class="w-md">${cell(p.pricing)}</td>`)})}
      ${h2("What the research found")}
      ${mdBlock(D.providers.summary)}
      ${h2("How providers build and serve TTS", `${(D.eng_blogs || []).length} engineering posts`)}
      ${listView({id: "blogs", url: false, q: {}, rows: D.eng_blogs || [], noun: "posts", placeholder: "Search posts", text: b => JSON.stringify(b),
        heads: ["Post", "Organisation", ["Date", "r"], "Key technical claim"],
        row: b => `<tr><td class="w-lg">${ext(b.url, b.title)}</td><td>${esc(b.org)}</td><td class="n">${esc(b.date)}</td><td class="w-lg">${rich(b.claim)}</td></tr>`})}`;
  };

  // ------------------------------------------------------------------------------------------------ tools
  function curationGrid(C) {
    const wide = C.filter(c => (c.stages || []).length >= 4).sort((a, b) => (b.stages || []).length - (a.stages || []).length);
    if (!wide.length) return "";
    return `${h2("Which steps each pipeline covers", `${wide.length} with 4 or more steps`, "A dot means the framework does that step itself. Hover a dot for the step's name as the framework lists it.")}
      <div class="tblwrap"><table class="tbl compact sticky1"><thead><tr><th>Framework</th>${R.STAGES.map(([s]) => `<th class="r" style="white-space:normal;min-width:58px">${esc(s)}</th>`).join("")}</tr></thead><tbody>
      ${wide.map(c => `<tr><td><a class="name" href="#tools?v=cur&open=${enc(strip(c.name))}">${esc(c.name)}</a></td>${R.STAGES.map(([s, re]) => {
        const hit = (c.stages || []).filter(x => re.test(x));
        return hit.length ? `<td class="n" data-tip="${esc(s + ": " + hit.join(", "))}">●<span class="sr">${esc(s)}</span></td>` : `<td class="n"><span class="miss" data-tip="Not a step of this framework">·</span></td>`;
      }).join("")}</tr>`).join("")}</tbody></table></div>`;
  }
  U.curationGrid = curationGrid;

  PAGES.tools = q => {
    const F = D.frameworks || [], C = D.curation || [], Q = D.quality_tools || [];
    const withLx = models.filter(m => m.lx);
    const items = [
      ["fw", `Frameworks and libraries (${F.length})`, qq => listView({id: "fw", q: qq, rows: F, noun: "tools", placeholder: "Search tools, models, licences", groupLabel: "Category",
        groups: [...new Set(F.map(f => f.category))].map(c => [c, R.catName(c), f => f.category === c]), filters: R.TOOL_FILTERS,
        text: f => JSON.stringify(f), key: f => strip(f.name), open: R.openTool,
        heads: ["Tool", "Category", "What it is", "Supports", "Use directly", "Indic support", "Licence", ["Last activity", "r"]],
        row: (f, i) => clickRow(i, `<td class="w-md"><span class="name">${esc(f.name)}</span><span class="sub">${esc(f.org)}</span></td><td>${tag("l", R.catName(f.category))}</td>
          <td class="w-lg"><span class="clip2">${txt(f.what)}</span></td><td class="w-lg"><span class="clip2">${txt(f.supports_models)}</span></td><td>${R.useTag(f.use_directly)}</td>
          <td class="w-md"><span class="clip2">${txt(f.indic_support)}</span></td><td class="w-md"><span class="clip2">${txt(f.licence)}</span></td>
          <td class="n">${f.last_activity ? esc(f.last_activity) : miss()}<span class="sub">${esc(f.status || "")}</span></td>`)})],
      ["cur", `Data curation pipelines (${C.length})`, qq => `${listView({id: "cur", q: qq, rows: C, noun: "pipelines", placeholder: "Search pipelines, steps, languages", groupLabel: "Kind",
        groups: [...new Set(C.map(c => c.kind).filter(Boolean))].map(k => [k, k, c => c.kind === k]), filters: R.CURATION_FILTERS,
        text: c => JSON.stringify(c), key: c => strip(c.name), open: R.openCuration,
        sorts: [[2, "stages", c => (c.stages || []).length], [7, "activity", c => c.last_activity || ""]],
        heads: ["Framework", "Kind", ["Steps", "r", "How many curation steps it chains. Click to sort."], "Languages", "Scale", "Ready to use", "Licence", ["Last activity", "r"], "Links"],
        row: (c, i) => clickRow(i, `<td class="w-md"><span class="name">${esc(c.name)}</span><span class="sub">${esc(c.org || "")}</span></td>
          <td style="min-width:130px">${tag("l", c.kind || "")} ${R.ttsTag(c.tts_specific)}</td>
          <td class="n" data-tip="${esc((c.stages || []).join(", "))}">${fmt((c.stages || []).length)}</td>
          <td class="w-md"><span class="clip2">${txt(c.languages)}</span></td><td class="w-md"><span class="clip2">${txt(c.scale)}</span></td>
          <td>${R.readyTag(c.ready_to_use)}</td><td class="w-md">${c.open_source === true ? tag("ok", "Open") : ""}<span class="sub">${esc(c.licence || "")}</span></td>
          <td class="n">${txt(c.last_activity)}<span class="sub">${esc(c.status || "")}</span></td><td class="w-md">${R.curLinks(c)}</td>`)})}
        ${curationGrid(C)}`],
      ["qt", `Quality metrics and cleanup tools (${Q.length})`, qq => listView({id: "qt", q: qq, rows: Q, noun: "tools", placeholder: "Search tools, metrics, thresholds", groupLabel: "Kind",
        groups: [...new Set(Q.map(t => t.kind).filter(Boolean))].map(k => [k, k, t => t.kind === k]), text: t => JSON.stringify(t),
        heads: ["Tool or metric", "Kind", "Measures or does", "Cut-offs others used", "Licence", "Link"],
        row: t => `<tr><td class="w-md"><span class="name">${esc(t.name)}</span></td><td>${tag("l", t.kind || "")}</td><td class="w-lg">${rich(t.measures)}</td>
          <td class="w-lg">${rich(t.thresholds_used || "")}</td><td class="w-md">${txt(t.licence)}</td><td>${t.url ? ext(t.url) : miss()}</td></tr>`})],
      ["scripts", "Training code by model", () => `${table(["Model", "Training code", "Where the script is", "Modes", "Other frameworks that train it", ["Hindi training", "", R.T.hiPath], "How to run it"], withLx.map(m => {
        const x = m.lx, tc = String(x.training_code || "").toLowerCase();
        return `<tr><td class="w-md"><a class="name" href="#models?open=${enc(strip(m.n))}">${esc(strip(m.n))}</a><span class="sub">${strip(m.o)}</span></td>
          <td>${tc === "yes" ? tag("ok", "Yes") : tc === "partial" ? tag("warn", "Community") : tc === "no" ? tag("", "No") : miss()}</td>
          <td class="w-lg">${x.train_script ? ext(x.train_script, x.train_script.replace(/^https?:\/\/(www\.)?/, "").slice(0, 70)) : miss("None found")}</td>
          <td class="w-md">${txt(x.train_modes)}</td><td class="w-md">${txt(x.third_party_train)}</td><td>${R.hiPath(x.trainable_hi)}</td><td class="w-md">${txt(x.inference_ready)}</td></tr>`;
      }).join(""))}<p class="muted small">${withLx.length} of ${models.length} models audited. A model that was not audited is missing from this table; it is not shown as having no script.</p>`],
    ];
    return `${pageHead("tools", F.length + C.length + Q.length)}
      ${kpis([
        {l: "Frameworks and libraries", v: F.length, s: `${F.filter(f => /^yes/i.test(f.use_directly || "")).length} ready to use directly`},
        {l: "Curation pipelines", v: C.length, s: `${C.filter(c => c.tts_specific === "yes").length} built for TTS`},
        {l: "Quality tools", v: Q.length, s: "metrics, enhancers, aligners"},
        {l: "Training scripts", v: withLx.filter(m => m.lx.train_script).length, acc: 1, s: `located, of ${models.length} models`},
      ])}
      ${views("tools", items, q, "Tools view")}`;
  };

  // ------------------------------------------------------------------------------------------------ GPU
  PAGES.gpu = q => {
    const rows = models.filter(m => m.gx);
    let mine = R.TIERS.some(t => t[0] === q.gpu && t[0] !== "cpu") ? q.gpu : null;
    const fitsN = (list, k) => list.filter(m => m.gx[k] in R.RANK && R.RANK[m.gx[k]] <= R.RANK[mine]).length;
    const seg = `<div class="ctl"><span class="lab">My GPU</span><div class="seg" id="gpu-seg" role="group" aria-label="My GPU">
      <button type="button" data-t="" aria-pressed="${mine == null}">Any</button>${R.TIERS.filter(t => t[0] !== "cpu").map(([id, l, ex]) => `<button type="button" data-t="${id}" aria-pressed="${id === mine}" data-tip="${esc(ex)}">${esc(l)}</button>`).join("")}</div></div>`;
    return `${pageHead("gpu", rows.length)}
      ${listView({id: "gpu", q, rows, noun: "models", placeholder: "Search models", extra: seg,
        filters: [["native", "Native streaming", m => m.s === "native"], ["hi", "Hindi", R.hasHindi],
          ["comm", "Commercial licence", m => m.comm], ["doc", "Documented only", m => m.gx.estimated === false, "Hide models whose numbers include estimates"]],
        text: m => strip(m.n),
        count: list => mine == null ? `<b>${fmt(list.length)}</b> of ${fmt(rows.length)} models`
          : `On ${esc(R.tierName(mine))}: <b>${fitsN(list, "infer_tier")}</b> run · <b>${fitsN(list, "lora_tier")}</b> LoRA · <b>${fitsN(list, "full_tier")}</b> full fine-tune (of ${fmt(list.length)})`,
        ready: draw => {
          const s = U.$("#gpu-seg"), body = U.$("#lv-gpu tbody");
          s.onclick = e => {
            const b = e.target.closest("button"); if (!b) return;
            mine = b.dataset.t || null;
            U.$$("button", s).forEach(x => x.setAttribute("aria-pressed", x === b));
            U.setQ({gpu: mine || ""});
            draw();
          };
          const go = e => { const tr = e.target.closest("tr[data-i]"); if (tr) location.hash = "#models?open=" + enc(strip(rows[+tr.dataset.i].n)); };
          body.onclick = go;
          body.onkeydown = e => { if (e.key === "Enter") go(e); };
        },
        heads: ["Model", "Streaming", "Run on", ["LoRA fine-tune on", "", "Not possible: the model has no LoRA path. Small models (PocketTTS, Kokoro, F5, Piper and others) are fully fine-tuned instead, so on a given GPU more models can be fully fine-tuned than LoRA fine-tuned."], "Full fine-tune on",
          ["Numbers", "", "Documented: the model's own docs or a public training run. Estimated: worked out from the model's size."], "Recommendation", "Documented training run"],
        row: (m, i) => { const g = m.gx; return clickRow(i, `<td class="w-md"><span class="name">${esc(strip(m.n))}</span><span class="sub">${esc(g.params || strip(m.p))}</span></td>
          <td>${R.stream(m.s)}</td><td>${R.tierCell(g.infer_tier, g.infer_vram_gb, mine)}</td><td>${R.tierCell(g.lora_tier, g.lora_vram_gb, mine)}</td><td>${R.tierCell(g.full_tier, g.full_vram_gb, mine)}</td>
          <td>${g.estimated ? tag("warn", "Estimated") : tag("ok", "Documented")}</td>
          <td class="w-lg"><span class="clip2">${txt(g.recommended_train_gpu)}</span></td><td class="w-lg"><span class="clip2">${txt(g.train_example)}</span></td>`); }})}
      ${h2("The GPU tiers used here", `${R.TIERS.length} tiers`)}
      ${table(["Tier", "Example GPUs"], R.TIERS.map(([, l, ex]) => `<tr><td><span class="name">${esc(l)}</span></td><td>${esc(ex)}</td></tr>`).join(""), "compact")}`;
  };

  // ------------------------------------------------------------------------------------------------ papers
  PAGES.papers = q => {
    const P = D.papers;
    const count = P.landmark.rows.length + P.codecs.rows.length + P.recent.rows.length;
    const group = g => qq => {
      const t = P[g];
      const cell = (c, i) => {
        const col = t.columns[i] || "";
        if (/^link/i.test(col) || /^https?:/.test(c)) { const us = String(c).match(/https?:\/\/[^\s|,;)]+/g) || []; return `<td>${us.map(u => ext(u)).join(" ") || val(esc(c))}</td>`; }
        if (/citation/i.test(col)) return `<td class="n">${val(rich(c))}</td>`;
        if (i === 0) return `<td class="w-md"><span class="name">${rich(c)}</span></td>`;
        return `<td class="${/idea|why/i.test(col) ? "w-lg" : ""}">${val(rich(c))}</td>`;
      };
      return listView({id: "pp-" + g, q: qq, rows: t.rows, noun: "papers", placeholder: "Search papers", text: r => strip(r.join(" ")),
        heads: t.columns.map(c => /citation/i.test(c) ? [esc(c), "r"] : esc(c)), row: r => `<tr>${r.map(cell).join("")}</tr>`});
    };
    return `${pageHead("papers", count)}
      ${h2("How the families evolved, and which ones stream")}
      ${list(P.lineage.map(rich))}
      ${h2("The papers")}
      ${views("pp", [["landmark", `Landmark (${P.landmark.rows.length})`, group("landmark")], ["codecs", `Codecs and tokenizers (${P.codecs.rows.length})`, group("codecs")], ["recent", `2025 to 2026 (${P.recent.rows.length})`, group("recent")]], q, "Paper group")}
      ${h2("Read these numbers with care")}
      ${list(P.caveats.map(rich))}`;
  };

  // ------------------------------------------------------------------------------------------------ benchmarks
  PAGES.benchmarks = q => {
    const B = D.benchmarks || [];
    return `${pageHead("benchmarks", B.length)}
      ${listView({id: "bench", q, rows: B, noun: "benchmarks", placeholder: "Search benchmarks", groupLabel: "Type",
        groups: [...new Set(B.map(b => b.cat))].map(c => [c, c, b => b.cat === c]), text: b => strip(Object.values(b).join(" ")),
        heads: ["Benchmark", "Type", "Measures", "Method and metrics", "Coverage", "What it shows", "Link"],
        row: b => `<tr><td class="w-md"><span class="name">${b.n}</span><span class="sub">${strip(b.o)}</span></td><td>${tag("", b.cat)}</td>
          <td class="w-md">${b.m}</td><td class="w-lg">${b.meth}</td><td class="w-md">${b.cov}</td><td class="w-lg">${b.res}</td><td>${ext(b.u)}</td></tr>`})}`;
  };

  // ------------------------------------------------------------------------------------------------ leaderboards
  PAGES.leaderboards = q => {
    const status = s => s === "Active" ? tag("ok", "Active") : s === "Retired" ? tag("", "Retired") : tag("warn", "Preliminary");
    const items = [
      ["arena", "TTS Arena V2", () => `${h2("TTS Arena V2", "open-weight entries", "Bradley-Terry rating from blind pairwise votes, English only, 41 listed models. Top overall is Aurora at 1580. Two vendors were suspended for vote manipulation.")}
        ${table(["Model", ["Rank", "r"], ["Rating", "r"], ["Votes", "r"], "Status"], D.arena_ttsv2.map(r => `<tr><td><span class="name">${esc(r.model)}</span></td><td class="n">${r.rank ? "#" + esc(r.rank) : miss("Not ranked")}</td><td class="n">${esc(r.rating)}</td><td class="n">${esc(r.votes)}</td><td>${status(r.status)}</td></tr>`).join(""))}`],
      ["aa", "Artificial Analysis", () => `${h2("Artificial Analysis", "open-weight entries", D.lb_aa.note)}
        ${table(["Model", ["Provider voice rank", "r"], ["Elo", "r"], ["Controlled voice rank", "r"], ["Elo", "r"]], D.lb_aa.rows.map(r => `<tr><td><span class="name">${esc(r[0])}</span></td><td class="n">#${esc(r[1])}</td><td class="n">${esc(r[2])}</td><td class="n">${r[3] ? "#" + esc(r[3]) : miss("Not on this board")}</td><td class="n">${r[4] ? esc(r[4]) : miss("Not on this board")}</td></tr>`).join(""))}`],
      ["emergent", "EmergentTTS-Eval", () => `${h2("EmergentTTS-Eval", "judged hard cases", D.lb_emergent.note)}
        ${table(["Model", ["Win rate", "r"], ["WER", "r"], "Weights"], D.lb_emergent.rows.map(r => `<tr><td><span class="name">${esc(r[0])}</span></td><td class="n">${esc(r[1])} %</td><td class="n">${esc(r[2])}</td><td>${r[3] === "Open" ? tag("ok", "Open") : tag("", "Closed")}</td></tr>`).join(""))}`],
      ["coval", "Coval latency", () => `${h2("Coval latency", "measured, hosted APIs", D.lb_coval.note + " The gap between vendor claims and these numbers is network and load.")}
        ${table(["Model (provider)", ["p95 time to first audio", "r"], "Note"], D.lb_coval.rows.map(r => `<tr><td><span class="name">${esc(r[0])}</span></td><td class="n">${fmt(r[1])} ms</td><td>${r[2] ? (r[2] === "Open weights" ? tag("ok", "Open weights") : esc(r[2])) : miss()}</td></tr>`).join(""))}`],
    ];
    return `${pageHead("leaderboards", 4)}${views("lb", items, q, "Leaderboard")}`;
  };
})();
