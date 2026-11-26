/* How each kind of record is tagged, filtered and opened: models, datasets, providers, tools, curation pipelines and
   GPU tiers. Catalogue pages (pages.js) and the live tables inside chapters (guide.js) both use these, so a record
   looks the same everywhere and a chapter's filter keys (f=native,hi) match the catalogue's. */
(function () {
  "use strict";
  const U = window.U, D = U.D;
  const {esc, strip, fmt, miss, val, txt, rich, ext, tag, h2, kv, openDialog} = U;

  // ------------------------------------------------------------------------------------------------ terms used in tooltips
  const T = {
    native: "Native streaming: the model's own documentation describes audio produced while it generates (a streaming API, a causal or chunked decoder, or a first-packet latency). Splitting text into sentences does not count.",
    hinglish: "Yes: the source claims Hindi-English code-mixing. Partial: it speaks both languages and claims generic code-switching.",
    hiPath: "Proven: a public Hindi fine-tune exists. Likely: training code exists and the tokenizer already covers Devanagari. Tokenizer work: trainable after extending the vocabulary or phonemizer. No code: nothing to train with.",
    licence: "Commercial: Apache-2.0, MIT, BSD, CC0 or CC-BY. Anything else restricts use, so read the licence.",
    quality: "A studio, TTS-grade. B clean read speech. C in-the-wild or crowd audio that needs filtering first. D good enough only for speech recognition (phone, 8 kHz, heavy noise).",
    expressive: "How much natural variation the voice has. Improvised dialogue and podcasts are high; news and flat reading are low. This is about the voice, not emotion tags.",
    access: "Open download, gated on Hugging Face (accept terms), by request or signed licence, a link list you download yourself, paid, or not released.",
  };

  // ------------------------------------------------------------------------------------------------ models
  const LX = m => m.lx || {};
  const hasHindi = m => m.lx ? m.lx.hindi === "yes" : !!m.indic;
  const stream = s => s === "native" ? tag("ok", "Native", "The model's own docs describe incremental audio output")
    : s === "partial" ? tag("warn", "Partial", "Streaming exists but only on one backend, is inherited, or is undocumented")
    : tag("bad", "No", "Generates the whole utterance before any audio comes out");
  const licTag = c => c ? tag("ok", "Commercial") : tag("warn", "Restricted", "Not Apache-2.0, MIT, BSD, CC0 or CC-BY: read the licence");
  const yesNo = b => b ? tag("ok", "Yes") : tag("", "No");
  const langTag = v => v === "yes" ? tag("ok", "Yes") : v === "partial" ? tag("warn", "Partial") : v === "no" ? tag("", "No") : miss("Not audited, or the source is unclear");
  const hiPath = v => v === "proven" ? tag("ok", "Proven", "A public Hindi fine-tune exists")
    : v === "likely" ? tag("acc", "Likely", "Training code exists and the tokenizer already covers Devanagari")
    : v === "hard" ? tag("warn", "Tokenizer work", "Trainable after extending the vocabulary or phonemizer")
    : v === "no" ? tag("", "No code", "Nothing to train with") : miss("Not audited yet");
  const trainSrc = m => m.train_src === "official" ? tag("ok", "Official") : m.train_src === "community" ? tag("warn", "Community", "Someone else's training code, not the authors'") : tag("", "None");
  const MODEL_FILTERS = [
    ["native", "Native streaming", m => m.s === "native", T.native], ["comm", "Commercial licence", m => m.comm, T.licence],
    ["en", "English", m => LX(m).english === "yes"], ["hi", "Hindi", hasHindi],
    ["hl", "Hinglish", m => ["yes", "partial"].includes(LX(m).hinglish), "Yes or partial"],
    ["hit", "Trainable for Hindi", m => ["proven", "likely"].includes(LX(m).trainable_hi), "Proven or likely"],
    ["tr", "Official training code", m => m.train_src === "official"], ["clone", "Voice cloning", m => m.clone]];

  function openModel(m, close) {
    const x = m.lx, g = m.gx;
    openDialog(strip(m.n), `
      ${kv([
        ["Organisation", m.o],
        ["Streaming", `${stream(m.s)} ${val(m.sd)}`],
        ["Reported latency", `${val(m.lat)}${m.latd ? `<span class="muted"> · ${m.latd}</span>` : ""}`],
        ["Licence", `${licTag(m.comm)} ${m.lic}`],
        ["Languages", m.lang],
        ["Architecture", val(m.a)],
        ["Parameters", val(m.p)],
        ["Voice cloning", `${yesNo(m.clone)} ${val(m.cl)}`],
        ["Emotion, speed, style", val(m.ctrl)],
        ["Training", `${trainSrc(m)} ${val(m.tr)}`],
        ["Links", (m.l || []).map(([l, u]) => ext(u, l === "GH" ? "GitHub" : l === "HF" ? "Hugging Face" : l)).join(" · ") || miss()],
      ])}
      ${h2("English, Hindi and Hinglish")}
      ${x ? kv([
        ["English", langTag(x.english)], ["Hindi", langTag(x.hindi)], ["Hinglish", langTag(x.hinglish)],
        ["Other Indian languages", txt(x.other_indic)], ["Evidence", txt(x.evidence)], ["Text frontend", txt(x.text_frontend)],
        ["Devanagari coverage", txt(x.devanagari_ok)], ["Hindi training path", `${hiPath(x.trainable_hi)} ${txt(x.trainable_reason)}`],
        ["Hindi fine-tunes", (x.hindi_finetunes || []).length ? x.hindi_finetunes.map(r => ext("https://huggingface.co/" + r, r)).join("<br>") : miss("None found")],
        ["Training script", x.train_script ? ext(x.train_script, x.train_script.replace(/^https?:\/\//, "")) : miss("None found")],
        ["Training modes", txt(x.train_modes)], ["Other frameworks that train it", txt(x.third_party_train)], ["How to run it", txt(x.inference_ready)],
      ]) : `<p class="empty">No language audit for this model yet.</p>`}
      ${h2("GPU requirements")}
      ${g ? kv([
        ["Run on", `${tierCell(g.infer_tier, g.infer_vram_gb)}${g.infer_note ? ` ${esc(g.infer_note)}` : ""}`],
        ["LoRA fine-tune on", tierCell(g.lora_tier, g.lora_vram_gb)], ["Full fine-tune on", tierCell(g.full_tier, g.full_vram_gb)],
        ["Recommendation", txt(g.recommended_train_gpu)], ["Documented training run", txt(g.train_example)], ["Largest documented setup", txt(g.max_setup)],
        ["Where the numbers come from", `${g.estimated ? tag("warn", "Includes estimates") : tag("ok", "Documented")} ${txt(g.basis)}`],
      ]) : `<p class="empty">No GPU sizing for this model yet.</p>`}`, close);
  }

  // ------------------------------------------------------------------------------------------------ GPU tiers
  const TIERS = [["cpu", "CPU", "No GPU needed"], ["8", "8 GB", "RTX 3060 Ti, RTX 4060"], ["12", "12 GB", "RTX 3060 12 GB, RTX 4070"],
    ["16", "16 GB", "T4, RTX 4060 Ti 16 GB, A4000"], ["24", "24 GB", "RTX 3090, RTX 4090, L4, A10"], ["48", "40 to 48 GB", "A100 40 GB, A6000, L40S"],
    ["80", "80 GB", "A100 80 GB, H100"], ["multi", "Multi-GPU", "More than one 80 GB GPU, or H200"]];
  const RANK = {cpu: 0, "8": 1, "12": 2, "16": 3, "24": 4, "48": 5, "80": 6, multi: 7};
  const tierName = t => (TIERS.find(x => x[0] === String(t)) || [])[1];
  // A tier tag. With a chosen GPU it turns green (fits) or red (too small), and its tooltip says which.
  function tierCell(tier, gb, mine) {
    const t = String(tier ?? "");
    if (t === "none") return tag("", "Not possible", "The model has no path for this (for example no LoRA support)");
    if (!(t in RANK)) return miss();
    const fits = mine == null ? null : RANK[t] <= RANK[mine];
    const tip = fits == null ? "" : fits ? `Fits on your ${tierName(mine)}` : `Needs more than your ${tierName(mine)}`;
    return `${tag(fits == null ? "" : fits ? "ok" : "bad", tierName(t), tip)}${gb ? `<span class="sub">~${esc(gb)} GB</span>` : ""}`;
  }

  // ------------------------------------------------------------------------------------------------ datasets
  const QUALITY = {
    A: ["ok", "A · Studio", "Studio or TTS-grade: clean, consistent, recorded for synthesis"],
    B: ["", "B · Clean", "Clean read speech on good microphones, light noise"],
    C: ["warn", "C · Filter", "In-the-wild or crowd audio: usable after filtering or enhancement"],
    D: ["bad", "D · ASR only", "Phone, heavy noise or 8 kHz: fit for speech recognition, not for a voice"],
  };
  const QRANK = {A: 4, B: 3, C: 2, D: 1}, XRANK = {high: 3, medium: 2, low: 1};
  const ACCESS = {
    "open": ["ok", "Open", "Direct download"],
    "gated-click": ["", "Gated", "Accept the terms on Hugging Face, then download"],
    "request": ["warn", "Request", "Fill a form or email the owners and wait for approval"],
    "licence-sign": ["warn", "Licence", "Sign a licence agreement (LDC, ELRA, TDIL or the owner's)"],
    "paid": ["bad", "Paid", "Sold by a data vendor"],
    "link-list": ["", "Link list", "Only URLs or IDs: you download and process the audio yourself"],
    "unavailable": ["bad", "Not released", "Announced or described, but not downloadable"],
  };
  const CASE_NAMES = {"1": "Preset voices", "2": "Cloning", "3": "Control", "4": "Languages", eval: "Evaluation", none: "Do not use"};
  const LINK_NAMES = {hf: "Hugging Face", github: "GitHub", paper: "Paper", site: "Site", download: "Download", form: "Access form", mirror: "Mirror"};
  const qTag = q => QUALITY[q] ? tag(QUALITY[q][0], QUALITY[q][1], QUALITY[q][2]) : miss("Not graded");
  const xTag = x => x === "high" ? tag("ok", "High") : x === "medium" ? tag("", "Medium") : x === "low" ? tag("", "Low") : miss("Not judged");
  const aTag = (a, why) => ACCESS[a] ? tag(ACCESS[a][0], ACCESS[a][1], why || ACCESS[a][2]) : miss("Not stated");
  const cTag = c => c === "yes" ? tag("ok", "Commercial") : c === "no" ? tag("bad", "Non-commercial") : tag("warn", "Unclear", "Read the licence before using it in a product");
  const yesPart = v => v === "yes" || v === "part";
  const indEn = d => ["indian", "indian-accented", "mixed"].includes(d.english);
  const gloEn = d => d.english === "global" || d.english === "mixed";
  // the first number in a value such as 1200, "~1,200 h" or "120 (Hindi)"
  const num = v => { if (typeof v === "number") return v; const m = String(v ?? "").replace(/,/g, "").match(/\d+(\.\d+)?/); return m ? +m[0] : null; };
  const langTags = d => [
    d.hindi === "yes" ? tag("", "Hindi") : d.hindi === "part" ? tag("", "Hindi part", "Hindi is one subset of a multilingual set") : "",
    yesPart(d.hinglish) ? tag("acc", "Hinglish", d.hinglish === "part" ? "Some utterances mix Hindi and English" : "Natural Hindi-English code-mixing") : "",
    d.english === "global" ? tag("", "English") : d.english === "indian" ? tag("", "Indian English") : d.english === "indian-accented" ? tag("", "Indian accent", "Indian speakers speaking English as a second language")
      : d.english === "mixed" ? tag("", "English mixed", "Global and Indian English") : "",
  ].filter(Boolean).join(" ") || miss("Not stated");
  const linkList = d => {
    const L = Object.entries(d.links || {}).filter(([, u]) => u && /^https?:/.test(u));
    if (!L.length && d.url) return ext(d.url, "Page");
    return L.map(([k, u]) => ext(u, LINK_NAMES[k] || k)).join(" · ") || miss("No link found");
  };
  const hours = d => d.hours != null && d.hours !== "" ? (typeof d.hours === "number" ? fmt(d.hours) : esc(d.hours)) : "";
  // best first: quality, then expressiveness, then size
  const score = d => (QRANK[d.quality] || 0) * 1e7 + (XRANK[d.expressiveness] || 0) * 1e6 + Math.min(num(d.hours) || 0, 999999);
  const DATASET_FILTERS = [["hi", "Hindi", d => yesPart(d.hindi)], ["hl", "Hinglish", d => yesPart(d.hinglish)], ["ien", "Indian English", indEn],
    ["gen", "Global English", gloEn], ["qa", "Studio (A)", d => d.quality === "A"], ["qab", "A or B", d => ["A", "B"].includes(d.quality)],
    ["hx", "High expressiveness", d => d.expressiveness === "high"], ["co", "Commercial", d => d.commercial === "yes"],
    ["tr", "Human transcripts", d => /human/i.test(d.transcript || "")]];
  const DATASET_GROUPS = [["open", "Open download", d => d.access === "open"], ["gated", "Gated", d => d.access === "gated-click"],
    ["req", "Request or licence", d => ["request", "licence-sign"].includes(d.access)], ["links", "Link list", d => d.access === "link-list"],
    ["paid", "Paid", d => d.access === "paid"], ["na", "Not released", d => d.access === "unavailable"]];

  function openDataset(d, close) {
    openDialog(strip(d.name), kv([
      d.aka && ["Also known as", esc(d.aka)],
      ["Organisation", txt(d.org)],
      ["Languages", `${langTags(d)} ${(d.langs || []).length ? `<span class="muted">${esc((d.langs || []).join(", "))}</span>` : ""}`],
      ["Script", txt(d.script)],
      ["Hours", `${hours(d) ? hours(d) + (typeof d.hours === "number" ? " h" : "") : miss()}${d.hours_note ? ` <span class="muted">${esc(d.hours_note)}</span>` : ""}`],
      ["Speakers", d.speakers != null && d.speakers !== "" ? esc(typeof d.speakers === "number" ? fmt(d.speakers) : d.speakers) : miss()],
      ["Sample rate", txt(d.sample_rate)], ["Recording", txt(d.recording)], ["Style", txt(d.style)],
      ["Expressiveness", `${xTag(d.expressiveness)} ${txt(d.expressive_notes)}`],
      ["Audio quality", `${qTag(d.quality)} ${txt(d.quality_notes)}`],
      ["Transcript", txt(d.transcript)], ["Annotations", txt(d.annotations)],
      ["Access", `${aTag(d.access)} ${txt(d.access_notes)}`],
      ["Licence", `${cTag(d.commercial)} ${txt(d.licence)}`],
      ["Released", txt(d.year)], ["Last updated", txt(d.updated)],
      ["Used by", txt(d.used_by)], ["Good for", txt(d.tts_fit)],
      d.cases && ["Goals", d.cases.map(c => tag(c === "none" ? "bad" : "", CASE_NAMES[c] || c)).join(" ")],
      ["Links", linkList(d)], ["Checked", txt(d.verified)], ["Found by searching", txt(d.found_via)],
    ]), close);
  }

  // ------------------------------------------------------------------------------------------------ providers
  const INDIC = /hindi|tamil|telugu|bengali|marathi|kannada|malayalam|gujarati|punjabi|odia|assamese|urdu/i;
  const provHi = p => /hindi/i.test(p.languages || "");
  const provHl = p => provHi(p) && /hinglish|code[- ]?mix|code[- ]?switch/i.test([p.languages, p.flagship, p.control, p.note].join(" "));
  const provIndic = p => p.region === "India" || INDIC.test(p.languages || "");
  const archKnown = p => p.arch && !/^(not disclosed|undisclosed|not publicly|not formally)/i.test(p.arch.trim());
  const provStatus = p => p.status ? tag("bad", /shut|discontinu/i.test(p.status) ? "Discontinued" : "Uncertain", p.status) : tag("ok", "Active");
  const PROVIDER_FILTERS = [["hi", "Hindi", provHi], ["hl", "Hinglish", provHl, "Hindi listed, and code-mixing, code-switching or Hinglish mentioned in the provider's docs"],
    ["indic", "Indian languages", provIndic], ["arch", "Discloses architecture", archKnown], ["live", "Active only", p => !p.status]];
  function openProvider(p, close) {
    openDialog(p.name, kv([
      ["Status", p.status ? `${tag("bad", "Not active")} ${esc(p.status)}` : tag("ok", "Active")], ["Country", esc(p.country)],
      ...[["Flagship models", p.flagship], ["Architecture", p.arch], ["Streaming", p.streaming], ["Reported latency", p.latency], ["Languages", p.languages],
        ["Voice cloning", p.cloning], ["Emotion, style, speed", p.control], ["Pricing", p.pricing], ["Self-host or open weights", p.selfhost],
        ["Independent benchmarks", p.bench], ["Docs", p.docs], ["Engineering blog", p.blog], ["Papers", p.papers], ["Notes", p.note]]
        .filter(([, v]) => v).map(([k, v]) => [k, val(rich(v))]),
    ]), close);
  }

  // ------------------------------------------------------------------------------------------------ tools and frameworks
  const CAT = {"training-toolkit": "Training toolkit", "llm-finetune": "LLM fine-tuning", serving: "Serving and inference", "voice-agent": "Voice-agent framework",
    agent: "Voice-agent framework", "data-processing": "Data processing", "data-prep": "Data processing", "text-frontend": "Text frontend and G2P",
    asr: "ASR for data and eval", evaluation: "Evaluation", codec: "Codec and tokenizer"};
  const catName = c => CAT[c] || String(c || "Other").replace(/[-_]/g, " ").replace(/^\w/, m => m.toUpperCase());
  const useTag = u => { const v = String(u || "").toLowerCase(); return v.startsWith("yes") ? tag("ok", "Ready") : v.startsWith("partial") ? tag("warn", "Needs setup") : v.startsWith("no") ? tag("", "Research code") : miss(); };
  const statusTag = s => { const v = String(s || "").toLowerCase(); return v === "active" || v === "maintained" ? tag("ok", v) : v === "stale" ? tag("warn", "Stale") : v === "archived" ? tag("bad", "Archived") : ""; };
  const hasText = s => s && !/^(none|n\.?a\.?|not documented|not stated|)$/i.test(String(s).trim());
  const TOOL_FILTERS = [["ready", "Ready to use", f => /^yes/i.test(f.use_directly || "")],
    ["active", "Active in 2026", f => /active|maintained/i.test(f.status || "") && String(f.last_activity || "").startsWith("2026")],
    ["stream", "Streaming", f => /^yes/i.test(String(f.streaming || ""))], ["indic", "Indic support", f => hasText(f.indic_support)], ["open", "Open source", f => f.open_source === true]];
  function openTool(f, close) {
    openDialog(strip(f.name), kv([
      ["Category", esc(catName(f.category))], ["What it is", txt(f.what)], ["Supports", txt(f.supports_models)],
      ["Use directly", `${useTag(f.use_directly)} ${txt(f.use_directly)}`], ["Install", f.install ? `<code>${esc(f.install)}</code>` : miss()],
      ["Streaming", txt(f.streaming)], ["Indic support", txt(f.indic_support)],
      ["Open source", f.open_source === true ? "Yes" : f.open_source === false ? "No" : miss()], ["Licence", txt(f.licence)],
      ["Last activity", `${txt(f.last_activity)} ${statusTag(f.status)}`], ["Notes", txt(f.notes)],
      ["Links", [f.url, f.docs].filter(Boolean).map(u => ext(u, u.replace(/^https?:\/\//, "").slice(0, 60))).join("<br>") || miss()],
    ]), close);
  }

  // ------------------------------------------------------------------------------------------------ curation pipelines
  // The steps shown in the coverage grid; each matches a pipeline's own step names by these words.
  const STAGES = [
    ["VAD", /vad|voice activity/i], ["Segment", /segment/i], ["Diarize", /diariz/i], ["Separate", /separat|music/i],
    ["Denoise", /denois|restor|enhanc/i], ["Quality score", /quality scor|mos|snr/i], ["Language ID", /language id|lid/i],
    ["ASR", /asr|transcri/i], ["CER filter", /cer|correction/i], ["Align", /align/i], ["Normalise", /normali|punctuat/i],
    ["Speaker", /speaker/i], ["Style tags", /emotion|style|caption/i], ["Dedup", /dedup/i], ["Export", /export|shard/i]];
  const readyTag = r => { const v = String(r || "").toLowerCase(); return v.startsWith("yes") ? tag("ok", "Run a config") : v.startsWith("partial") ? tag("warn", "Adapt code") : v.startsWith("no") ? tag("", "Research code") : miss(); };
  const ttsTag = t => t === "yes" ? tag("acc", "TTS") : t === "partly" ? tag("", "Partly TTS") : t === "no" ? tag("", "General") : "";
  const curIndic = c => /hindi|indic|indian/i.test(String(c.languages || "")) && !/unsupported|no indic|not support/i.test(String(c.languages || ""));
  const CURATION_FILTERS = [["tts", "Built for TTS", c => c.tts_specific === "yes"], ["ready", "Run a config", c => /^yes/i.test(c.ready_to_use || "")],
    ["indic", "Hindi or Indic", curIndic, "Its languages mention Hindi, Indic or Indian support"], ["active", "Active", c => /active|maintained/i.test(c.status || "")],
    ["open", "Open source", c => c.open_source === true]];
  const curLinks = c => {
    const L = Object.entries(c.links || {}).filter(([, u]) => u && /^https?:/.test(u));
    return L.length ? L.map(([k, u]) => ext(u, {github: "GitHub", docs: "Docs", paper: "Paper", example: "Example"}[k] || k)).join(" · ") : c.url ? ext(c.url) : miss();
  };
  function openCuration(c, close) {
    openDialog(strip(c.name), kv([
      ["Organisation", txt(c.org)], ["Kind", txt(c.kind)],
      ["Ready to use", `${readyTag(c.ready_to_use)} ${ttsTag(c.tts_specific)}`],
      ["Steps", (c.stages || []).length ? (c.stages || []).map(s => tag("l", s)).join(" ") : miss()],
      ["How each step works", txt(c.stage_details)], ["Input", txt(c.input)], ["Output", txt(c.output)],
      ["Languages", txt(c.languages)], ["Scale", txt(c.scale)], ["GPU", txt(c.gpu)], ["Datasets built with it", txt(c.used_to_build)],
      ["Install", c.install ? `<code>${esc(c.install)}</code>` : miss()],
      ["Strengths", txt(c.strengths)], ["Limits", txt(c.limits)], ["For Hindi and Hinglish", txt(c.fit)],
      ["Licence", `${c.open_source === true ? tag("ok", "Open source") : c.open_source === false ? tag("warn", "Closed") : ""} ${txt(c.licence)}`],
      ["Last activity", `${txt(c.last_activity)} ${statusTag(c.status)}`],
      ["Links", curLinks(c)], ["Checked", txt(c.verified)], ["Found by searching", txt(c.found_via)],
    ]), close);
  }

  // ------------------------------------------------------------------------------------------------ Hinglish conventions
  // A recommends mixed script for training; C (romanized) is converted at the input. The tag colour follows that.
  const conv = c => { const v = String(c || ""); return /^A\b|^A,|^A$/.test(v) ? tag("ok l", v) : /^C/.test(v) ? tag("bad l", v) : /^B/.test(v) ? tag("warn l", v) : tag("l", v); };

  U.R = {T, LX, hasHindi, stream, licTag, yesNo, langTag, hiPath, trainSrc, MODEL_FILTERS, openModel,
    TIERS, RANK, tierName, tierCell,
    QUALITY, ACCESS, QRANK, XRANK, CASE_NAMES, qTag, xTag, aTag, cTag, yesPart, num, langTags, linkList, hours, score, DATASET_FILTERS, DATASET_GROUPS, openDataset,
    provHi, provHl, provIndic, archKnown, provStatus, PROVIDER_FILTERS, openProvider,
    catName, useTag, statusTag, TOOL_FILTERS, openTool,
    STAGES, readyTag, ttsTag, CURATION_FILTERS, curLinks, openCuration, conv};
})();
