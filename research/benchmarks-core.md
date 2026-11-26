# TTS Benchmarks, Leaderboards & Eval Metrics — Core Reference
Compiled 2026-09-25. Entries are appended as verified. "not verified" = could not confirm from a primary source during this research pass.
Verification methods: GitHub API `pushed_at`, HF API `lastModified`, direct page fetch.

## A) Objective zero-shot / cloning
- Seed-TTS-eval
- LibriSpeech-PC test-clean (4–10 s cross-sentence subset)
- LibriTTS / LibriTTS-R
- VCTK
- CV3-Eval
- MiniMax TTS-Multilingual-Test-Set
- "MOSS multilingual benchmark"

## B) Human-preference arenas
- TTS Arena V2
- TTS Arena V1
- Artificial Analysis Speech Arena (TTS)
- Voice Arena™ (voicearena.com)

## C) Distributional
- TTSDS / TTSDS2 (Text-to-Speech Distribution Score)
- Audiobox-Aesthetics
- FAD

## D) MOS prediction
- UTMOS (UTMOS22 "strong")
- UTMOSv2
- NISQA
- DNSMOS (P.808 & P.835)
- SQuId (Speech Quality Identification)
- SOMOS
- BVCC
- VoiceMOS Challenge (2022 → 2026) / AudioMOS 2025
- VERSA / VERSA-v2

## F) Classic / academic
- Blizzard Challenge
- CMU ARCTIC
- LJSpeech

## H) Codec / representation
- Codec-SUPERB
- DASB
- SUPERB
- ESPnet-Codec

---
(Index above; full entries below. Also: '## Streaming latency benchmarks' and '## Verdict' at end.)

## Entries (appended in verification order; category tag in each heading)

### [A] Seed-TTS-eval — ByteDance Seed (BytedanceSpeech)
- Measures: zero-shot voice cloning — intelligibility (content consistency) and speaker similarity to a short reference prompt; also zero-shot VC subsets.
- Metrics + scoring models (from repo README): WER via **Whisper-large-v3** (EN) and CER via **Paraformer-zh** (FunASR) (ZH); SIM = cosine sim of **WavLM-large fine-tuned for speaker verification** (UniSpeech/WavLM-TDNN checkpoint on Google Drive) between generated and reference clip. Scripts `cal_wer.sh`, `cal_sim.sh`.
- Size / coverage: test-en = 1,000 samples from Common Voice; test-zh = 2,000 samples from DiDiSpeech-2 (README says 2,000; OmniVoice README counts "2020 samples / 3.3h"); test-hard (zh/hardcase.lst) = tongue-twisters/repetitions, count not verified (commonly cited ~400). Meta: filename|prompt text|prompt wav|target text|GT.
- Last update: repo pushed_at **2024-06-14** (GitHub API) → repo frozen, but the benchmark is **alive and the de-facto #1 cloning benchmark in 2026** — reported in 2026 READMEs of MOSS-TTS (pushed 2026-09-06), Qwen3-TTS, Fish Audio S2, CosyVoice 3, OmniVoice.
- Adoption: CosyVoice 3 (test-zh/en/hard CER/WER/SS table), Qwen3-TTS ("Seed-TTS test set", test-zh | test-en), Fish Audio S2 (0.54% zh / 0.99% en), MOSS-TTS ("SOTA on Seed-TTS-eval"), F5-TTS eval scripts.
- License: no license file (GitHub API license = None); audio derived from Common Voice (CC0) and DiDiSpeech-2 — redistribution terms not verified.
- Caveat: SIM numbers are only comparable if the exact WavLM-TDNN checkpoint is used; CosyVoice papers report "SS" with the same model; some papers use ERes2Net → not comparable. Saturated at the top (sub-1% zh CER).
- Links: https://github.com/BytedanceSpeech/seed-tts-eval · paper https://arxiv.org/abs/2406.02430

### [A] LibriSpeech-PC test-clean (4–10 s cross-sentence subset) — origin: NVIDIA LibriSpeech-PC (punctuation+case restored) ; protocol popularised by F5-TTS (SJTU/SWivid)
- Measures: English zero-shot cloning with cross-sentence prompts (prompt = another utterance of same speaker).
- Metrics: WER via Whisper-large-v3 (F5-TTS uses faster-whisper-large-v3; older VALL-E/NaturalSpeech 3 papers used HuBERT-large-CTC ASR — numbers not comparable); SIM-o via same WavLM-large SV model as Seed-TTS-eval; F5-TTS also reports UTMOS.
- Size: F5-TTS list `data/librispeech_pc_test_clean_cross_sentence.lst` = **1,127 lines** (verified by curl). Source LibriSpeech test-clean (40 speakers, ~5.4 h).
- Last update: F5-TTS repo pushed 2026-09-21 (list file static); LibriSpeech itself frozen (2015). → **alive** as secondary EN cloning benchmark (mostly flow-matching / academic papers).
- Adoption: F5-TTS, MOSS Audio Tokenizer (LibriSpeech test-clean recon), E2/MaskGCT-family papers (not individually verified this research pass).
- License: LibriSpeech CC-BY-4.0; LibriSpeech-PC CC-BY-4.0 (OpenSLR 145) — not re-verified.
- Links: https://github.com/SWivid/F5-TTS/tree/main/src/f5_tts/eval · https://www.openslr.org/145/

### [A] LibriTTS / LibriTTS-R — Google (Zen et al. 2019; Koizumi et al. 2023)
- Measures: not a benchmark per se — 585 h multi-speaker English TTS corpus (24 kHz); LibriTTS-R = Miipher-restored version. test-clean split used for cloning/codec resynthesis eval.
- Metrics: whatever the paper uses (typically WER/SIM/UTMOS/PESQ).
- Last update: HF mirror mythicinfinity/libritts_r lastModified 2024-02-09 (HF API), 8,140 downloads/month → **frozen corpus, still widely used as training data and codec test set**.
- License: CC-BY-4.0 (HF card). Links: https://www.openslr.org/60/ · https://www.openslr.org/141/

### [A] VCTK — CSTR, University of Edinburgh
- Measures: 110 English speakers with various accents, ~400 sentences each, 48 kHz. Used as unseen-speaker cloning test (YourTTS, older VITS papers) and codec eval.
- Last update: v0.92 (2019) — frozen. **Legacy** for zero-shot evaluation in 2026; still common in codec/enhancement papers.
- License: CC-BY-4.0. Link: https://datashare.ed.ac.uk/handle/10283/3443

### [A] CV3-Eval — Alibaba Tongyi (FunAudioLLM; repo now redirects to QwenAudio/CV3-Eval)
- Measures: in-the-wild zero-shot synthesis. Objective subsets: multilingual voice cloning, cross-lingual voice cloning, emotion cloning. Subjective subsets: expressive voice cloning, expressive continuation, Chinese-accent cloning. Reference audio from Common Voice, FLEURS, EmoBox, web-crawled audio.
- Metrics (README): CER/WER via Whisper-large-v3 (EN) and Paraformer (ZH) [other languages: per repo scripts, not verified]; SIM via **ERes2Net** SV (NOT WavLM — not comparable with Seed-TTS-eval SIM); audio quality via **DNSMOS**; emotion score script.
- Size: languages incl. zh, en, ja, ko, de, es, fr, it, ru (per MOSS-TTS report); exact utterance count not verified.
- Last update: GitHub pushed_at **2025-08-25** → alive (used in 2026 reports).
- Adoption: CosyVoice 3, IndexTTS (Table 1/2 "Zero-shot / Cross-lingual TTS on CV3-Eval"), MOSS-TTS technical report (arXiv 2603.18090, multilingual subset).
- License: Apache-2.0 (GitHub API). Links: https://github.com/FunAudioLLM/CV3-Eval · https://arxiv.org/abs/2505.17589

### [A] MiniMax TTS-Multilingual-Test-Set — MiniMax
- Measures: multilingual zero-shot cloning across **24 languages** (zh, en, yue, ja, ko, ar, es, tr, id, pt, fr, it, nl, vi, de, ru, uk, th, pl, ro, el, cs, fi, **hi**).
- Metrics: dataset card recommends WER + SIM "e.g. seed-tts-eval" tooling; ASR per language is chosen by each paper (not standardised → cross-paper numbers are only loosely comparable).
- Size: per language 100 test sentences × 2 speakers (1 M, 1 F from Common Voice) prompts.
- Last update: HF lastModified **2025-05-23** (HF API), 1,022 downloads → frozen but **alive/adopted**.
- Adoption: Qwen3-TTS ("TTS multilingual test set", MiniMax column), Fish Audio S2 ("Multilingual (MiniMax Testset) best WER 11/24, best SIM 17/24"), MiniMax-Speech paper.
- License: CC-BY-SA-4.0. Link: https://huggingface.co/datasets/MiniMaxAI/TTS-Multilingual-Test-Set
- Note: only Indic language is Hindi.

### [A] "MOSS multilingual benchmark" — OpenMOSS (Fudan/SII)
- Finding: no standalone public MOSS multilingual benchmark found. MOSS-TTS README reports Seed-TTS-eval; MOSS-TTS technical report (arXiv 2603.18090) evaluates multilingual cloning on **CV3-Eval multilingual subset**; MOSS-TTSD uses its own dialogue metrics (speaker attribution ACC, SIM, WER) plus an Elo arena of human pairwise ratings (internal, not public). → treat as not a standard benchmark.
- Links: https://github.com/OpenMOSS/MOSS-TTS (pushed 2026-09-06)

### [B] TTS Arena V2 — TTS-AGI (Hugging Face community; mrfakename et al.)
- Measures: blind pairwise human preference, "which voice sounds more human?", English only, prompts ≤1,000 chars.
- Method (docs.ttsarena.org/ranking, fetched 2026-09-25): **Bradley–Terry** fit over full vote history, centred at 1500 ("Elo-like"); **sorted by lower bound of CI**; ≥100 votes to appear, <300 = "Preliminary"; light regularisation toward mean. Only votes on first-use *Random* pool prompts count; custom prompts don't. HF sign-in, accounts ≥30 days old; anti-fraud (behavioural risk scoring, ring detection, "recognition" test). Suspensions for vote manipulation are shown publicly.
- Size: 41 ranked/listed rows on default board, **34,663 counted votes** summed over rows (each battle counted in two rows → ≈17.3k battles; derived). 46 rows with preliminary models shown.
- Last update: HF Space lastModified **2026-09-05** (HF API), runtime RUNNING; GitHub TTS-AGI/TTS-Arena pushed **2026-09-06**; a suspension dated 2026-09-05 → **alive**. The "conversational" leaderboard type returns empty.
- Adoption: cited by Kokoro, Chatterbox (Resemble), Inworld, Hume marketing; widely referenced but vote counts per model are small (300–2,000).
- License: Apache-2.0 (code). Links: https://huggingface.co/spaces/TTS-AGI/TTS-Arena-V2 · API used: https://tts-agi-tts-arena-v2.hf.space/api/leaderboard?type=tts (add `&preliminary=1`) · docs https://docs.ttsarena.org/

#### TTS Arena V2 — full leaderboard snapshot (scraped via JSON API, 2026-09-25)
Default view (preliminary hidden). "Open" = arena's own open-weights flag (note: Chatterbox is flagged N though its weights are MIT-licensed — arena flag likely refers to the served endpoint; treat with care). Active = N means retired/out of rotation.

| # | Model | Rating ±CI | Win % | Votes | Open | Active |
|---|---|---|---|---|---|---|
| 1 | Aurora | 1580 ±30 | 58.7 | 612 | N | Y |
| 2 | CastleFlow v1.0 | 1559 ±20 | 60.1 | 1643 | N | N (retired) |
| 3 | Inworld TTS MAX | 1558 ±20 | 59.4 | 1498 | N | Y |
| 4 | Deepdub eTTS 3.2 | 1559 ±35 | 55.7 | 343 | N | Y |
| 5 | Inworld TTS | 1541 ±18 | 57.1 | 1979 | N | Y |
| 6 | Papla P1 | 1549 ±25 | 58.8 | 958 | N | N (retired) |
| 7 | star-june-2026 | 1548 ±30 | 53.9 | 527 | N | Y |
| 8 | Lightning v3.1 Pro | 1534 ±31 | 51.5 | 583 | N | Y |
| 9 | Hume Octave | 1525 ±22 | 53.8 | 1165 | N | Y |
| 10 | MiniMax Speech 2.8 HD | 1531 ±31 | 51.6 | 543 | N | Y |
| 11 | Gradium TTS (pre-2026.08) | 1528 ±28 | 51.2 | 600 | N | Y |
| 12 | MiniMax Speech 2.6 Turbo | 1524 ±30 | 50.5 | 592 | N | Y |
| 13 | MiniMax Speech 02 HD | 1513 ±21 | 52.5 | 1258 | N | Y |
| 14 | MiniMax Speech 2.8 Turbo | 1524 ±31 | 50.5 | 570 | N | Y |
| 15 | OpenAudio S2 | 1525 ±32 | 50.7 | 584 | N | Y |
| 16 | Inworld TTS 1.5 MAX | 1518 ±29 | 50.9 | 639 | N | Y |
| 17 | Eleven Flash v2.5 | 1508 ±21 | 51.4 | 1183 | N | Y |
| 18 | Eleven Turbo v2.5 | 1506 ±22 | 51.3 | 1155 | N | Y |
| 19 | Eleven Multilingual v2 | 1507 ±24 | 51.4 | 1158 | N | Y |
| 20 | MiniMax Speech 02 Turbo | 1505 ±21 | 51.4 | 1247 | N | Y |
| 21 | Cartesia Sonic 2 | 1510 ±28 | 48.0 | 481 | N | Y |
| 22 | MiniMax Speech 2.6 HD | 1509 ±31 | 48.4 | 601 | N | Y |
| 23 | Parmesan | 1501 ±21 | 50.6 | 1430 | N | Y |
| 24 | OpenAudio S1 | 1508 ±31 | 47.8 | 582 | N | Y |
| 25 | Typecast SSFM 3.0 | 1512 ±30 | 48.6 | 589 | N | Y |
| 26 | Hithink Speech 2.6 | 1504 ±30 | 47.9 | 591 | N | Y |
| 27 | Eleven v3 | 1502 ±30 | 47.1 | 596 | N | Y |
| 28 | Chatterbox | 1479 ±19 | 47.9 | 1797 | N | Y |
| 29 | Tontaube V0 | 1487 ±30 | 44.7 | 519 | N | N (retired) |
| 30 | Kokoro v1.0 | 1477 ±25 | 47.7 | 1033 | Y | N (retired) |
| 31 | Voice.ai Text to Speech V1 | 1477 ±28 | 43.5 | 595 | N | Y |
| 32 | Magpie Research Preview | 1473 ±36 | 45.3 | 448 | N | N (retired) |
| 33 | NeuTTS Max | 1439 ±26 | 41.2 | 755 | N | N (retired) |
| 34 | Magpie Multilingual | 1406 ±24 | 38.0 | 1056 | N | N (retired) |
| 35 | Maya 1 | 1410 ±33 | 38.5 | 467 | N | N (retired) |
| 36 | Silk Mulberry 1.5 | 1405 ±45 | 34.1 | 311 | N | Y |
| 37 | Wordcab TTS | 1360 ±19 | 30.3 | 1741 | N | N (retired) |
| 38 | Fluxions Vui | 1392 ±57 | 32.7 | 153 | Y | Y |
| 39 | Veena | 1363 ±33 | 33.3 | 510 | Y | N (retired) |
| - | U2-TTS | 1577 ±62 | 60.6 | 127 | N | SUSPENDED (vote manipulation) |
| - | Vocu V3.0 | 1563 ±21 | 59.8 | 1444 | N | SUSPENDED (vote manipulation) |

Preliminary-only entries (<100 votes, shown with 'show new models'):
- Gradium TTS 2026.08: 1646 ±96, 73 votes, open=N
- Tontaube V1: 1526 ±131, 23 votes, open=Y
- CosyVoice 2.0: 1447 ±90, 58 votes, open=Y
- Tontaube V1 (pre-filter-fix): 1370 ±100, 57 votes, open=Y
- MARS: 1403 ±203, 4 votes, open=N
- Suspensions: U2-TTS (Unisound) suspended 2026-09-05, Vocu V3.0 suspended 2026-07-03 — both "vote manipulation".
- Open-weights entries on the board: Kokoro v1.0 (#30, 1477), Fluxions Vui, Veena (Maya Research), plus preliminary Tontaube V1, CosyVoice 2.0. Chatterbox (#28, 1479) is open-weights in reality. Best open model sits ~100 points below #1 (≈ 36% expected win-rate vs top, derived from BT scale).
- Caveat: many top entries are codenames (Aurora, Parmesan, star-june-2026) — providers may list under codename.

### [B] TTS Arena V1 — TTS-AGI (original 2024 arena)
- Measures: same blind pairwise preference, Elo; included many open models (XTTS, StyleTTS2, Parler, MeloTTS, etc.).
- Last update: Space TTS-AGI/TTS-Arena lastModified **2025-05-02** (HF API; still RUNNING as a Gradio app) → **frozen** (superseded by V2 in 2025). Useful only historically.
- Link: https://huggingface.co/spaces/TTS-AGI/TTS-Arena

### [B] Artificial Analysis Speech Arena (TTS) — Artificial Analysis (independent benchmarking co.)
- Measures: blind pairwise preference ("which sounds more natural") on same text; two boards:
  - **Provider Voice Leaderboard** — each model uses its own native voices (filterable by accent/category).
  - **Controlled Voice Leaderboard** (new in 2026) — all models clone the **same 8 voices (4 US, 4 UK)**, English only → isolates model quality from voice-casting. Only cloning-capable models appear.
- Metrics: Elo with 95% CI, sample counts, plus API price per 1M chars and release date. Filters: All / Open Weights / Open Weights Commercial (AA definition: downloadable weights or provider-supplied runtime; "commercial" = license permits commercial use).
- Size: 92 models on provider-voice board; per-model samples ~1k–7k.
- Last update: board lists models released **Sept 2026** (Gemini 3.8 Flash TTS, Qwen-Audio-3.0-TTS-Plus) → **alive, updated continuously** (rendered 2026-09-25 via headless browser).
- Current top (Provider Voice, 2026-09-25): 1 Cartesia Sonic 3.6 (1279), 2 Google Gemini 3.8 Flash TTS (1265), 3 Alibaba Qwen-Audio-3.0-TTS-Plus (1259), 4 Inworld Realtime TTS-2 (1246), 5 Speechify Simba 3.2 (1239), 6 Gemini 3.8 Flash-Lite TTS (1239), 7 VUI Labs Luna TTS (1229), 8 Inworld Realtime TTS-2 Flash (1210), 9 **BreezeBlue Breeze TTS 2 [Open Weights] (1205)**, 10 Gemini 3.1 Flash TTS (1202), … 17 Eleven v3 (1169).
- Open-weights entries (provider board): Breeze TTS 2 #9 (1205), Fish Audio S2 Pro #27 (1122), Step Audio EditX #36 (1095), Mistral Voxtral TTS #41 (1078), NVIDIA Magpie-Multilingual 357M #48 (1063), Kokoro 82M v1.0 #49 (1063), Maya1 #60 (1044), OpenAudio S1 Mini #61 (1041), Boson Higgs Audio V3 #64 (1032), Resemble Chatterbox #70 (1023), Zyphra Zonos-v0.1 #75 (1000, anchor), MS VibeVoice 1.5B #77 (950), OpenVoice v2 #78, Coqui XTTS v2 #84 (916), StyleTTS 2 #87 (892), MetaVoice v1 #91 (845).
- Current top (Controlled Voice, 8 cloned voices): 1 Inworld Realtime TTS-2 (1142), 2 Cartesia Sonic 3.6 (1137), 3 Qwen-Audio-3.0-TTS-Plus (1123), 4 Sonic 3.5 (1118), 5 Eleven v3 (1073), 6 StepAudio 2.5 TTS (1070) … open weights: Breeze TTS 2 #14 (1022), OpenAudio S1 Mini #18 (1012), Fish Audio S2 Pro #19 (1009), Voxtral TTS #20 (1005), Higgs Audio V3 #27 (963), NVIDIA Magpie TTS Zeroshot #30 (942), Chatterbox #32 (934), XTTS v2 #35 (842), OpenVoice v2 #36 (805).
- Methodology page URL (/methodology/speech-arena) 404s; methodology only in on-page FAQ ("Elo from blind comparisons … choose which sounds more natural"). Voter pool, fraud controls, Elo anchor not publicly documented (Zonos-v0.1 / OpenAudio S1 show ±0 → fixed anchors at 1000, inferred).
- Adoption: the most-cited commercial TTS ranking in 2026 vendor launches (Cartesia, Inworld, Speechify, Fish Audio marketing) — specific citations not individually verified.
- License: proprietary site; data not downloadable (no public API for arena data verified).
- Links: https://artificialanalysis.ai/text-to-speech/leaderboard · https://artificialanalysis.ai/text-to-speech/leaderboard/controlled-voice · https://artificialanalysis.ai/text-to-speech/arena

### [B] Voice Arena™ (voicearena.com) — operator not named on site (San Francisco address)
- TTS board: pairwise naturalness (A / B / both natural / neither) + closed issue-tag inventory; Bradley–Terry Elo with 200-resample bootstrap CIs; **100–200 native-speaker raters per language**, mix of paid panel + volunteer public raters, with comprehension/environment checks. Languages: US English, **Hindi**, Japanese, Brazilian Portuguese, Arabic MSA, Vietnamese; v1 = 9 TTS systems, 6–8 per language. Latency/cost "coming soon" (not present). Vote counts not disclosed.
- Also runs "Jarvis Bench v0.5 Beta" for speech-to-speech voice agents (human agent anchored at top, 1281 naturalness Elo; Gemini 3.8 Live 991, GPT-Realtime-2.1 986).
- Status: live (fetched 2026-09-25); young, low adoption; notable as one of few arenas with Hindi. Links: https://voicearena.com/ · https://voicearena.com/tts-methodology
- Other: pandanpc.com/leaderboard/text-to-speech appears to be an aggregator (not verified as an independent arena).

### [C] TTSDS / TTSDS2 (Text-to-Speech Distribution Score) — Christoph Minixhofer, Ondřej Klejch, Peter Bell (University of Edinburgh CSTR)
- Measures: distributional similarity of a system's synthetic speech to real speech vs. to noise, per factor. Categories: **Speaker** (SV embeddings), **Intelligibility** (ASR-derived features), **Prosody** (pitch, speaking rate, etc.), **Generic** (SSL embeddings e.g. HuBERT/wav2vec2/WavLM), **Environment** (noise; excluded by default). Score 0–100 via Wasserstein distances normalised between reference-speech and noise distributions; weighted average = OVERALL. Reference-free w.r.t. content (no paired GT needed).
- TTSDS2 (2025): multilingual (leaderboard data for 14 langs: ar, de, en, es, fr, it, ja, ko, nl, pl, pt, ru, tr, zh — **no Indic**), reported Spearman correlation with human MOS/CMOS/SMOS listening tests (paper arXiv 2506.19441; ρ>0.5 across domains per paper — exact figure not re-verified).
- Size: 35+ open TTS systems evaluated in EN (from ttsds/leaderboard_data).
- Last update: GitHub ttsds/ttsds pushed **2026-07-07**; PyPI ttsds 2.1.3 on **2026-06-05** (compat release); HF dataset ttsds/requests modified 2026-06-21; but **leaderboard_data last modified 2025-05-15** and the README's leaderboard site **ttsdsbenchmark.com did not resolve (DNS NXDOMAIN) on 2026-09-25**; HF Space ttsds/benchmark last modified 2024-08-31. README claims "updated quarterly, new dataset every time" — **not evidenced on HF since May 2025**. → code alive, **public leaderboard stale/dormant**.
- TTSDS2 EN OVERALL (ttsds/leaderboard_data, May 2025): Ground truth 91.6 · MaskGCT 90.3 · F5-TTS 89.6 · E2-TTS 89.5 · Tortoise 87.8 · GPT-SoVITS v2 87.2 · Pheme 87.1 · FishSpeech 1.5 86.8 · Vevo 86.5 · VoiceCraft-830M 86.4 · HierSpeech++ 1.1 86.3 · MetaVoice 86.3 · WhisperSpeech-M 86.2 · XTTS v2 85.2 · StyleTTS2 84.7. (No 2026-era models.)
- Adoption: cited in academic TTS papers; not reported on major 2026 model cards checked (CosyVoice 3, Qwen3-TTS, MOSS-TTS, Fish S2 READMEs contain no TTSDS mention).
- License: MIT (per PyPI classifier not stated; GitHub API license None) — not verified.
- Links: https://github.com/ttsds/ttsds · https://huggingface.co/datasets/ttsds/leaderboard_data · https://arxiv.org/abs/2407.12707 (TTSDS1) · https://arxiv.org/abs/2506.19441 (TTSDS2)

### [C] Audiobox-Aesthetics — Meta FAIR (Tjandra et al., 2025)
- Measures: reference-free predicted aesthetic scores on 4 axes (1–10 scale): **PQ** Production Quality, **PC** Production Complexity, **CE** Content Enjoyment, **CU** Content Usefulness. Unified model for speech, music, sound (WavLM-style encoder + regression heads; trained on human annotations with detailed rater guidelines).
- Metrics: raw per-axis predictions; TTS papers mostly report PQ (and sometimes CE). Used heavily as a **data-filtering** signal for TTS pre-training corpora.
- Size: single checkpoint (`checkpoint.pt`), CLI `audio-aes`.
- Last update: GitHub pushed **2025-06-05**; HF model facebook/audiobox-aesthetics lastModified 2025-03-04 with **~608k downloads/month** (HF API, 2026-09-25) → frozen model, **very alive in use**.
- Adoption: integrated in VERSA; used in TTS data pipelines and papers (specific 2026 model-card citations not verified this research pass).
- License: CC-BY-4.0 (GitHub API). Links: https://github.com/facebookresearch/audiobox-aesthetics · https://arxiv.org/abs/2502.05139

### [C] FAD — Fréchet Audio Distance (Kilgour et al., Google, 2019)
- Measures: Fréchet distance between Gaussian fits of embedding distributions (generated set vs reference set). Originally VGGish embeddings; modern variants use CLAP, EnCodec, PANNs, MERT, wav2vec2/WavLM etc. Embedding choice changes results dramatically; small sample sizes bias FAD (→ FAD∞ extrapolation, Gui et al. 2024 "Adapting FAD", Microsoft fadtk).
- Use for TTS: secondary; common in audio/music generation and codec papers, rare on TTS model cards (TTS prefers WER/SIM/UTMOS). TTSDS is effectively a speech-specific, factorised successor.
- Toolkits: microsoft/fadtk (MIT; pushed 2025-08-22), gudgud96/frechet-audio-distance (MIT; pushed 2026-02-11), also in VERSA.
- Status: metric, not a leaderboard → **alive as a metric**, not a TTS standard.
- Links: https://arxiv.org/abs/1812.08466 · https://github.com/microsoft/fadtk · https://github.com/gudgud96/frechet-audio-distance

### [D] UTMOS (UTMOS22 "strong") — UTokyo SaruLab (Saeki et al.)
- Measures: reference-free predicted naturalness MOS (1–5) for synthetic speech; SSL (wav2vec2) + contrastive/listener-dependent learning; VoiceMOS 2022 winning system (main track).
- Trained on: BVCC (English, VCC/Blizzard systems). English-centric; unreliable on non-English and on modern near-human TTS (ceiling effects).
- Last update: GitHub sarulab-speech/UTMOS22 pushed **2024-04-11** → frozen model; **still the most-reported MOS proxy on 2025–26 TTS/codec cards**.
- Adoption: F5-TTS eval scripts (WER/SIM/**UTMOS**), Qwen3-TTS (tokenizer table "UTMOS"), codec papers (DASB/Codec-SUPERB-style tables); included in VERSA.
- License: MIT. Links: https://github.com/sarulab-speech/UTMOS22 · https://arxiv.org/abs/2204.02152

### [D] UTMOSv2 — UTokyo SaruLab (Baba et al., T05 system, VoiceMOS 2024)
- Measures: naturalness MOS of **high-quality** synthetic speech ("zoomed-in" VMC 2024 Track 1): fuses EfficientNet on spectrograms (image-classifier transfer) + SSL features. README: 1st in 7/16 and 2nd in remaining 9 metrics in VMC 2024 Track 1.
- Last update: GitHub pushed **2026-04-02** (maintained; Python 3.9–3.13) → **alive**.
- Adoption: increasingly used alongside UTMOS in 2025–26 TTS papers; specific model cards not verified this research pass.
- License: MIT. Links: https://github.com/sarulab-speech/UTMOSv2 · https://arxiv.org/abs/2409.09305 · HF Space sarulab-speech/UTMOSv2

### [D] NISQA — Gabriel Mittag (TU Berlin)
- Measures: non-intrusive speech quality for **telecom-type distortions**: overall MOS + Noisiness, Coloration, Discontinuity, Loudness; separate NISQA-TTS naturalness model (older). Trained/evaluated on 81 datasets, 13k+ new files (paper abstract).
- Last update: GitHub pushed **2024-12-01** → frozen but widely used (974★).
- Adoption: used in codec/enhancement papers and VERSA; weak for modern TTS naturalness. Specific TTS model cards not verified.
- License: MIT (code); **weights/corpus license CC BY-NC-SA 4.0 per repo** (not re-verified). Links: https://github.com/gabrielmittag/NISQA · https://arxiv.org/abs/2104.09494

### [D] DNSMOS (P.808 & P.835) — Microsoft
- Measures: non-intrusive quality for noise suppression: P.835 → **SIG** (speech), **BAK** (background), **OVRL** (overall); P.808 → single MOS. Trained on ITU-T P.808/P.835 crowdsourced ratings.
- Last update: microsoft/DNS-Challenge pushed **2024-07-25** → frozen, still used.
- Adoption: **CV3-Eval** (CosyVoice 3) uses DNSMOS as its audio-quality metric; common in in-the-wild TTS data filtering (Emilia pipeline uses DNSMOS — covered elsewhere); VERSA.
- License: CC-BY-4.0 (repo; models ONNX in repo). Links: https://github.com/microsoft/DNS-Challenge/tree/master/DNSMOS · https://arxiv.org/abs/2110.01763
- Caveat: measures noisiness, not naturalness/prosody; clean-but-robotic TTS scores high.

### [D] SQuId (Speech Quality Identification) — Google Research (Sellam et al., ICASSP 2023)
- Measures: multilingual naturalness MOS prediction; mSLAM-based; trained on **>1 million ratings, tested in 65 locales** (abstract, arXiv 2210.06324); +50% over w2v-BERT/VoiceMOS baseline.
- Availability: **no public weights or code found** (HF/GitHub search) → **not usable externally**; academic reference only. Status: dead as a tool.
- Links: https://arxiv.org/abs/2210.06324

### [D] SOMOS — Samsung (Maniati et al., Interspeech 2022)
- Measures: MOS **dataset** (not a model): 20k synthetic utterances of the LJSpeech voice from 200 neural TTS acoustic models (LPCNet vocoder fixed), with crowd MOS naturalness — training/eval data for MOS predictors.
- Status: frozen (2022); used as MOS-predictor training/benchmark data. License CC-BY-4.0 (per Zenodo; not re-verified). Link: https://arxiv.org/abs/2204.03040

### [D] BVCC — Cooper & Yamagishi (NII), 2021
- Measures: MOS dataset of samples from past Blizzard Challenges, Voice Conversion Challenges and ESPnet-TTS systems, re-rated in one listening test (~7k utts, 187 systems — figures from memory of VMC 2022 paper, not re-verified). Main-track data of VoiceMOS 2022; UTMOS trained on it.
- Status: frozen; still the canonical English MOS-prediction benchmark. Available via Zenodo (license not verified). Link: https://arxiv.org/abs/2203.11389

### [D] VoiceMOS Challenge (2022 → 2026) / AudioMOS 2025 — Cooper, Huang, Tsao, Toda, Yamagishi et al. (NII / Nagoya / Academia Sinica)
- What it is: annual shared task on automatic prediction of subjective ratings. Primary metric per system: utterance/system-level LCC, SRCC, KTAU, MSE.
- 2022 (arXiv 2203.11389): main track BVCC; OOD track Blizzard Chinese. UTMOS won.
- 2023 (arXiv 2310.02640): zero-shot OOD: French TTS (Blizzard 2023), singing voice conversion, noisy/enhanced speech. 10 teams.
- 2024 (arXiv 2409.07001): Track 1 "zoomed-in" high-quality TTS; Track 2 singing/VC; Track 3 semi-supervised noisy/enhanced speech. 8 teams. UTMOSv2 top in Track 1.
- AudioMOS 2025 (arXiv 2509.01336; ASRU 2025): Track 1 text-to-music quality+alignment; **Track 2 predicting Meta Audiobox-Aesthetics 4 axes on TTS/TTA/TTM**; Track 3 speech quality at different sampling rates. 24 teams.
- **VoiceMOS 2026 (5th edition; arXiv 2609.13792, 2026-09-12)**: three tracks — (1) ACR + comparative ratings for enhanced speech, (2) **naturalness and emotion-related prediction for emotional TTS**, (3) **speaker and accent similarity for codec-based speech synthesis (accented TTS)**. 18 teams; results released 2026-08-31.
- Status: **alive** (series continuous through 2026). Links: https://sites.google.com/view/voicemos-challenge
- Also: unilight/sheet (SHEET toolkit, Wen-Chin Huang; MIT; pushed 2026-03-31) — standard MOS-predictor training/benchmark toolkit over BVCC/SOMOS/NISQA/etc.

### [D] VERSA / VERSA-v2 — CMU WAVLab (Jiatong Shi, Shinji Watanabe et al.; NAACL 2025 demo)
- What: evaluation toolkit, **90+ metrics with 10x variants** — independent (UTMOS, UTMOSv2, DNSMOS, NISQA, Audiobox-Aesthetics, SpeechBERTScore, Qwen2-Audio-based perceptual metrics), dependent (PESQ, STOI, MCD, F0-RMSE, speaker SIM), distributional (FAD, KID), ASR-WER etc. Integrated with ESPnet; used as the scoring backend for several challenges.
- Last update: GitHub pushed **2026-09-20**; news: May 2026 object-oriented metric migration (corpus FAD/KID), Sep 2025 "VERSA-v2" visualisation + LLM summarisation → **alive, most complete OSS metric toolkit**.
- License: Apache-2.0 per GitHub API (README badge says MIT — inconsistent). Links: https://github.com/wavlab-speech/versa · https://arxiv.org/abs/2412.17667

### [F] Blizzard Challenge — SynSIG / originally CSTR Edinburgh (Black & Tokuda, 2005–)
- Measures: large-scale **human listening tests** of systems built on a common released corpus: naturalness MOS, similarity to original speaker, intelligibility (transcription WER on SUS / hard sentences), plus edition-specific criteria (e.g., appropriateness, word-level quality). Tests use paid listeners + volunteers + speech experts; results published with Wilcoxon significance tests.
- History highlights: 2005 onward mostly English (ARCTIC → audiobooks), Mandarin; **2013–2015 Indian languages** (2014–15 Hindi, Bengali, Tamil, Telugu, Malayalam, Marathi etc. — from memory, not re-verified); 2019 Mandarin talk-show; 2020 Mandarin + Shanghainese; 2021 Spanish; 2023 French (also feeding VoiceMOS 2023); **2025 (19th, SSW13, Helsinki)**: Bildts (Dutch low-resource variety, ~6k speakers), main task 7-h single-speaker data restricted to public data/pretrained models; optional zero-shot task with 10 s references from 2 speakers; evaluated on Bildts-likeness, naturalness, appropriateness, signal quality, word-level quality; **7 teams main / 5 zero-shot** (ISCA archive do25_blizzard).
- Next: **Blizzard Challenge 2027** announced (registration + training data 2026-07-01; workshop 2027-09-09, Maceió, Brazil; theme Brazilian-Portuguese accents "Speaking in sub-tongues") per LINGUIST List 37.2248.
- Status: **alive but niche** — academic, few teams, frontier industrial models don't participate; not used for model selection. Note: the SynSIG domain (synsig.org) served unrelated spam content on 2026-09-25 — use ISCA archive / CSTR pages instead.
- Data licence: per-edition, typically non-commercial research licence. Links: https://www.cstr.ed.ac.uk/projects/blizzard/ · https://www.isca-archive.org/blizzard_2025/do25_blizzard.html · https://linguistlist.org/issues/37/2248/

### [F] CMU ARCTIC — CMU (Kominek & Black, 2003)
- Phonetically balanced ~1,132-utterance prompt set recorded by several (7 standard: bdl, slt, clb, rms, jmk, awb, ksp) US/other-accent speakers, 16 kHz. Used for unit selection/HMM-era TTS and VC (VCC).
- Status: **frozen/legacy** — not used for modern TTS evaluation except VC and the ARCTIC sentence list as prompts. License: permissive BSD-style (CMU). Link: http://festvox.org/cmu_arctic/

### [F] LJSpeech — Keith Ito (2017)
- 13,100 clips, ~24 h, single female US English speaker (LibriVox audiobooks), 22.05 kHz. The classic single-speaker TTS/vocoder benchmark (Tacotron2, FastSpeech2, VITS, HiFi-GAN); also basis of SOMOS.
- Status: HF mirror keithito/lj_speech lastModified 2024-08-14, 1,235 downloads/month (HF API); **frozen; legacy for evaluation** (single-speaker, not a cloning/in-the-wild test; used for small-model/fine-tune demos and vocoder MOS). License: public domain. Link: https://keithito.com/LJ-Speech-Dataset/

### [H] Codec-SUPERB — NTU (Haibin Wu, Hung-yi Lee et al.) + collaborators
- Measures: whether neural audio codecs preserve information: (a) signal-level resynthesis metrics (PESQ, STOI, mel distance, SI-SDR etc.) and (b) downstream task performance on resynthesised audio (ASR WER, speaker verification EER, emotion, audio event classification, music). SLT 2024 challenge used a lightweight "codec-superb-tiny" set with hidden test.
- Last update: GitHub voidful/Codec-SUPERB pushed **2026-07-04**; README "codec-superb-tiny regression results" → **alive (maintained code)**; public leaderboard site (eric-lam.com/Codec-SUPERB, codecsuperb.com) — codecsuperb.com gave no HTTP response on 2026-09-25; leaderboard freshness not verified.
- Adoption: codec papers (e.g., comparisons of EnCodec/DAC/SpeechTokenizer/Mimi); not reported on TTS model cards.
- License: MIT (README badge). Links: https://github.com/voidful/Codec-SUPERB · https://arxiv.org/abs/2402.13071 · https://arxiv.org/abs/2409.14085

### [H] DASB — Discrete Audio and Speech Benchmark — SpeechBrain (Mousavi, Ravanelli et al., 2024)
- Measures: discrete audio tokens (semantic: HuBERT/WavLM/wav2vec2 k-means; compression: EnCodec, DAC, SpeechTokenizer, etc.) on **discriminative** (ASR, speaker ID/verification, emotion, keyword spotting, intent) and **generative** tasks (speech enhancement, separation, TTS) with low/medium/high bitrate settings; generative outputs scored with UTMOS / dWER / speaker sim.
- Last update: DASB folder last commit **2025-07-15** (speechbrain/benchmarks repo pushed 2026-02-03) → **semi-dormant**.
- License: Apache-2.0. Links: https://github.com/speechbrain/benchmarks/tree/main/benchmarks/DASB · https://arxiv.org/abs/2406.14294

### [H] SUPERB — NTU / CMU / JHU / MIT / Meta (Yang et al., Interspeech 2021)
- Measures: frozen SSL speech representations across ~10 tasks (PR, ASR, KS, QbE, SID, ASV, SD, IC, SF, ER) + SUPERB-SG (generative: enhancement, separation, VC, translation). Toolkit s3prl.
- Status: s3prl pushed 2026-03-12 (maintained); superbbenchmark.org did not respond on 2026-09-25; leaderboard **frozen (~2022–23)**. Relevance to TTS: indirect (choice of SSL encoders for SIM/MOS predictors). → legacy.
- License: Apache-2.0 (s3prl). Links: https://github.com/s3prl/s3prl · https://arxiv.org/abs/2105.01051

### [H] ESPnet-Codec — CMU WAVLab / ESPnet (Shi et al., SLT 2024)
- What: unified training + evaluation recipes for neural codecs (SoundStream, EnCodec, DAC, HiFi-Codec…) on speech/audio/music, with evaluation via VERSA (resynthesis quality, UTMOS, speaker sim, WER, etc.).
- Last update: espnet2/gan_codec last commit **2026-09-12** (espnet pushed 2026-09-24) → **alive** (as toolkit, not leaderboard).
- License: Apache-2.0. Links: https://github.com/espnet/espnet · https://arxiv.org/abs/2409.15897

## Streaming latency benchmarks
Question: is there a public benchmark measuring TTS TTFB / time-to-first-audio or throughput-under-concurrency **across models on common hardware**? Findings (2026-09-25):

**What exists**
1. **Coval Voice AI Benchmarks** — https://benchmarks.coval.ai (runner: https://github.com/coval-ai/benchmarks, Apache-2.0, pushed 2026-09-25, 90★). Continuously run (every 30 min) against ~40 **hosted API providers**. TTS metrics: **TTFA = time to first *audible* sample incl. front-loaded silence**, RTF, end-to-end synthesis latency, WER of output (dataset `tts-v1`: 30 short customer-service prompts, SHA-pinned). Reports median + p25–p99; TCP/TLS handshakes excluded, clients pre-warmed. Also STT (TTFT/TTFS/WER on noisy sets), S2S voice-to-voice latency, and a Bradley–Terry(-Davidson) voice arena.
   - Snapshot (TTS page, default 24h window, p95 TTFA, ~96 samples each): Fluxions Vui 90 ms · Inworld TTS Flash 2 93 ms · Gradium Default 93 ms · "Qwen3 TTS Fast" (listed under Nari Labs) 96 ms · Gradium TTS Beta 96 ms · Palabra v1 147 ms · Speechify Simba 3.0 160 ms / 3.2 167 ms · Inworld TTS 2 188 ms · ElevenLabs Flash v2.5 218 ms · Deepgram Flux TTS 241 ms · Soniox RT v1/v2 ~310 ms · Cartesia Sonic 3.5 324 ms / 3.6 376 ms · Rime Mist v3 362 ms · Eleven v3 Conversational 435 ms · Rime Coda 445 ms · SpaceXAI Grok TTS 486 ms · Deepgram Aura 2 495 ms · Fish S1 525 ms / S2.1 Pro 546 ms · Deepdub 602 ms · Smallest Lightning v3.1 Pro 659 ms · Murf Falcon 2 676 ms · Alibaba Qwen3 TTS Flash Realtime 788 ms · Google Chirp 3 HD 983 ms · Cloudflare Aura 2 En 1,799 ms · OpenAI GPT-4o-mini-TTS 5,019 ms. Median TTFA across all ~30 models: 275 ms. Lowest WER: Chirp 3 HD 1.1%.
   - Limitation: measures **vendor APIs over the network from Coval's runners** (vendor hardware, region and load unknown) — NOT self-hosted models on common hardware; no concurrency sweep.
2. **Artificial Analysis** — TTS "Compare Providers" page has a **Throughput (characters per second of generation time)** and price-vs-speed chart per provider; no TTFA/TTFB metric shown; hosted APIs only (charts showed "No data available" until a model is selected). https://artificialanalysis.ai/text-to-speech/providers
3. **VoxServe (academic, arXiv 2602.00269, 2026-01-30; code github.com/vox-serve/vox-serve, Apache-2.0, pushed 2026-06-20)** — the closest thing to a common-hardware, open-model streaming benchmark: TTFA, throughput and "streaming viability" vs request rate on a **single H100** for CosyVoice 2.0, Orpheus 3B, Step-Audio 2 (per search summary; exact numbers not verified). It is a serving-system paper, not a maintained leaderboard.
4. **Pipecat stt-benchmark** (Daily; https://github.com/pipecat-ai/stt-benchmark, pushed 2026-09-18) — **STT only** (TTFB + semantic WER). No Pipecat TTS benchmark repo exists (pipecat-ai/tts-benchmark → 404).
5. **LiveKit eot-bench** (https://github.com/livekit/eot-bench, pushed 2026-09-16) — end-of-turn detection, not TTS.
6. **Voice Arena** — lists latency/cost as "coming soon"; nothing published.
7. Vendor/self-reported: model cards (e.g., Fish S2 ~100 ms TTFA, RTF 0.195 on its serving stack; Kokoro, Chatterbox) and many one-off blogs/repos (Medium "100 concurrent calls" post, Spheron, Modal/BentoML/Baseten blogs, dozens of 0–1★ GitHub repos) — **not independent, not reproducible across a common hardware config**.

**What does NOT exist (as of 2026-09-25)**
- No maintained, independent leaderboard that benchmarks **open-weight TTS models self-hosted on identical hardware** (e.g., 1×L4 / 1×H100) for TTFB and **throughput at N concurrent streams** (p50/p95 TTFA vs concurrency, max real-time streams per GPU). LiveKit, Pipecat/Daily, Vapi, Baseten, Modal, Fal publish no such cross-model TTS leaderboard (searches + GitHub org checks found none).
- Implication: for a self-hosting decision, TTFA/concurrency must be measured in-house (VoxServe's methodology — TTFA and streaming viability vs request rate — is a reasonable template; Coval's TTFA definition incl. leading silence is the right metric definition).

## Verdict
**Established standards in 2026 (use these):**
1. **Seed-TTS-eval** (test-zh / test-en / test-hard) — the universal zero-shot cloning benchmark; every major 2025–26 open and closed model card reports it (CosyVoice 3, Qwen3-TTS, MOSS-TTS, Fish S2, MiniMax). Use the exact scoring stack: Whisper-large-v3 (EN WER), Paraformer-zh (ZH CER), WavLM-large-SV cosine (SIM). Near-saturated at the top, so gaps <0.3 pt are noise.
2. **Artificial Analysis Speech Arena** (Provider-Voice + the new Controlled-Voice board) — the de-facto human-preference ranking for commercial + open-weights TTS; updated with Sept-2026 releases; has an Open-Weights filter. Weakness: opaque methodology.
3. **TTS Arena V2** (HF / TTS-AGI) — open, well-documented Bradley–Terry arena with anti-fraud; alive (updated Sept 2026). Weakness: English-only, small vote counts per model, codename entries.
4. **UTMOS / UTMOSv2** (+ DNSMOS as noise check) — the default reference-free MOS proxies on model cards and in eval scripts; best run via **VERSA**, which is the de-facto open metric toolkit (active Sept 2026).
5. **Multilingual cloning: MiniMax 24-language test set and CV3-Eval** — the two multilingual sets adopted by 2026 cards (Qwen3-TTS, Fish S2 → MiniMax; CosyVoice 3, IndexTTS, MOSS-TTS → CV3-Eval). Only Hindi among Indic languages (MiniMax); CV3-Eval SIM uses ERes2Net (not comparable with Seed SIM).
6. **VoiceMOS Challenge** — alive (2026 edition, emotional + accented TTS tracks) as the research standard for *validating* MOS predictors, not for ranking TTS models.
Runner-up: LibriSpeech-PC test-clean (1,127-utt F5 subset) for English cloning in academic papers.

**Frozen / legacy / dead:**
- **TTS Arena V1** — frozen since 2025-05 (superseded by V2).
- **TTSDS/TTSDS2 public leaderboard** — code maintained (2026), but leaderboard data last updated 2025-05 and ttsdsbenchmark.com no longer resolves; no 2026 models → effectively dormant.
- **SQuId** — no public weights → unusable (dead as a tool).
- **NISQA, DNSMOS, UTMOS22, SOMOS, BVCC** — frozen artefacts, still used (not dead) but designed for older/noisier speech; saturate on modern TTS.
- **SUPERB leaderboard** (frozen ~2022–23), **DASB** (last touched 2025-07), **CMU ARCTIC, LJSpeech, VCTK** (legacy datasets; no longer meaningful for ranking modern zero-shot TTS).
- **Blizzard Challenge** — alive but niche (2025 Bildts, 7 teams; 2027 Brazilian-Portuguese edition announced); irrelevant for production model selection.
- **Codec-SUPERB / ESPnet-Codec** — alive, but only relevant if choosing a codec/tokenizer, not a TTS model.
- **Streaming latency** — Coval is the only live cross-vendor TTFA leaderboard (hosted APIs only); no public common-hardware, concurrency-aware benchmark for self-hosted open TTS exists.
