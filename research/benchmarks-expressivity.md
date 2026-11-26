# Benchmarks — Category E: expressivity / instruction-following / hard cases
Source: benchmark sub-agent report, dates verified 2026-09-24 via GitHub API pushed_at, HF lastModified, arXiv, Semantic Scholar.

| Benchmark | Org | Measures | Metric / judge | Size | Last update | 2026 status |
|---|---|---|---|---|---|---|
| EmergentTTS-Eval | Boson AI | Hard prosody / expressive / linguistic cases in TTS output | Win-rate vs gpt-4o-mini-tts Alloy, judge gemini-2.5-pro; + WER (Whisper-v3-large), MOS (wv_mos) | 1,645 cases, EN only | repo 2025-12-09; HF 2025-06-23 | Semi-active, NeurIPS'25 D&B |
| InstructTTSEval | Fudan (Xipeng Qiu) | NL style-instruction following | Binary per item, macro-avg -> APS/DSD/RP; judge gemini-2.5-pro-preview-05-06 | 6,000 (1k x 3 tasks x en/zh) | repo 2025-06-25; HF 2025-06-23 | Code frozen, dataset heavily adopted |
| SALMon | Hebrew Univ. Jerusalem (Maimon, Roth, Adi) | Speech-LM acoustic consistency + alignment | Log-likelihood pos>neg accuracy, no judge | 1,600 pairs (200 x 8) | repo 2025-08-15; HF 2025-03-09 | Leaderboard live |
| EmoBox | SJTU + Sheffield | Speech emotion RECOGNITION toolkit | WA, UA, micro/macro-F1 | 32 corpora, 14 langs, 262,020 utt, 294.4 h | repo 2026-03-18 | Most actively maintained |
| ESD | NUS (Zhou, Sisman, Liu, Li) | Parallel emotional speech corpus | none built in | 20 spk (10 en + 10 zh), 5 emotions, 35,000 utt, ~29 h | repo 2022-01-06 | Dead project, used as data |
| Expresso | Meta AI | Expressive corpus + discrete resynthesis | resynthesis metrics | 40 h @48 kHz, 4 spk, 8 read + 26 dialogue styles | textlesslib archived 2024-11-01 | Dead project, data standard |
| TextrolSpeech | Zhejiang Univ. + Huawei | Style-controllable TTS corpus | none built in | 330 h, 236,220 prompt-speech pairs, 5 style factors | repo 2024-11-22 | Frozen |
| Vox-Profile | USC SAIL + JHU (inferred) | Speaker/speech trait profiling | per-trait classifiers | 15+ corpora, 13 models | repo 2026-02-16 | Active; in VERSA-v2 |

## EmergentTTS-Eval — detail
- Paper arXiv 2505.23009 (Manku, Tang, Shi, Li, Smola — Boson AI). NeurIPS 2025 Datasets & Benchmarks. 37 citations (S2).
- GH https://github.com/boson-ai/EmergentTTS-Eval-public (Apache-2.0; README clone cmd points at non-public name — 404 bug)
- HF https://huggingface.co/datasets/bosonai/EmergentTTS-Eval
- 6 categories: Emotions, Paralinguistics, Foreign Words, Syntactic Complexity, Complex Pronunciation (URLs, formulas), Questions.
  280 each for 5 categories; 245 Complex Pronunciation. evolution_depth 0-3 (LLM refinement of human seeds). English only.
- Win-rate = (sum wins + 0.5 x ties) / n vs fixed baseline gpt-4o-mini-tts Alloy.
- Judge migrated from gemini-2.5-pro-preview-05-06 to gemini-2.5-pro (thinking budget 256); leaderboards Spearman 0.98.
- Judge vs human Spearman (512 pairs x 8 humans): Gemini 2.5 Pro 90.5%, Gemini 2.0 Flash 90.5%, Gemini 2.5 Flash 90.5%,
  GPT-4o-audio 90.5%, Qwen 2.5 Omni 88.1%, GPT-4o-mini-audio 76.2%.  => cheap Flash judge is as good as Pro.
- Leaderboard (WER / win-rate; * = strong prompting):
  Gemini-2.5-Flash-Preview-TTS Zephyr* 10.39 / 75.57% · gpt-4o-audio-preview Ballad* 11.87 / 72.67% ·
  Gemini-2.5-Pro-Preview-TTS* 11.79 / 72.15% · gpt-4o-mini-tts Alloy* 10.76 / 60.24% · BASELINE gpt-4o-mini-tts 10.61 / 50% ·
  HumeAI* 12.85 / 46.77% · Higgs Audio V2 (Belinda) 19.45 / 38.90% · ElevenLabs multilingual v2 (Brian) 11.19 / 33.64% ·
  Orpheus (Tara) 17.71 / 29.44% · Qwen 2.5 Omni* 23.03 / 28.99% · Kokoro-82M 13.41 / 25.89% · Deepgram Aura-2 16.83 / 25.80% ·
  Chatterbox 13.05 / 24.49% · Kyutai-TTS 12.72 / 21.94% · F5-TTS 16.47 / 17.11% · MiniCPM-o 31.40 / 17.02% ·
  Tortoise 28.62 / 16.36% · Zonos 19.12 / 14.07% · Sesame-1B 32.32 / 13.37% · Suno Bark 20.71 / 9.02% · VITS-VCTK 27.45 / 8.47%.
- Adoption: Higgs Audio v2 card reports 75.7% Emotions, 55.7% Questions. Cited by Fish Audio S2 (2603.08823), dots.tts (2606.07080),
  VoxCPM2, Luna-TTS, Chatterbox-Flash, ZONOS2 (2606.24320). Fish S2 "81.88% overall" = second-hand, NOT verified.
  NOT reported by: Qwen3-TTS report, Step-Audio 2, MOSS-TTSD, MiniMax-Speech, CosyVoice 3, VibeVoice-1.5B card.

## InstructTTSEval — detail
- arXiv 2506.16381 (Huang ... Xipeng Qiu, Fudan). 32 citations. No venue confirmed.
- GH https://github.com/KexinHUANG19/InstructTTSEval (no license) · HF https://huggingface.co/datasets/CaasiHUANG/InstructTTSEval (MIT)
- Tasks: APS Acoustic-Parameter Specification (12 acoustic features); DSD Descriptive-Style Directive (free-form, attributes omitted);
  RP Role-Play (infer style from scenario). 1,000 per task per language, en + zh = 6,000.
- Scoring binary True/False per item, macro-averaged; judge gemini-2.5-pro-preview-05-06.
  Human agreement 79.0% (APS 87, DSD 79, RP 71; en 76.7, zh 81.3).
- Qwen3-TTS report (verified): 1.7B-VoiceDesign zh APS 85.2 / DSD 81.1 / RP 65.1, en 82.9 / 82.4 / 68.4;
  1.7B-CustomVoice zh 83.0 / 77.8 / 61.2; GPT-4o-mini-tts zh 54.9 / 52.3 / 46.0, en 76.4 / 74.3 / 54.8.
- Also used by StepAudio 3 Gen, FireRedTTS3, FireRedAudio, VoxCPM2, MiMo-Audio, MOSS-VoiceGenerator, AuK, and more.
- Newer competitor: MINT-Bench (arXiv 2604.17958), multilingual instruction-following TTS.

## SALMon — detail
- arXiv 2409.07437, ICASSP 2025 Oral. GH https://github.com/slp-rl/salmon · HF slprl/SALMon (CC-BY-NC-4.0)
- Leaderboard https://pages.cs.huji.ac.il/adiyoss-lab/salmon/
- 8 tasks: consistency (speaker, gender, sentiment, background in-domain, background random, room) + alignment (sentiment, background).
- Human: sentiment 97.2, speaker 91.2, gender 98.6, bg-in 83.1, bg-rand 88.7, room 94.4, sent-align 93.3, bg-align 95.7.
- CAVEAT: needs a model exposing log-likelihood over audio -> NOT runnable on a plain TTS model. Speech-LM only.

## EmoBox — https://github.com/emo-box/EmoBox · arXiv 2406.07162 (INTERSPEECH 2024)
- SER toolkit, fixed intra-/cross-corpus splits. CosyVoice 3 uses it for the emotion-cloning subset of CV3-Eval.

## ESD — https://github.com/HLTSingapore/Emotional-Speech-Data · arXiv 2105.14762
- neutral/happy/angry/sad/surprise. LICENSE TRAP: repo MIT tag but data "can only be used for research purpose", signed agreement.
- Reported by Higgs Audio v2 card (WER + SIM).

## Expresso — https://speechbot.github.io/expresso/ · arXiv 2308.05725 (Interspeech 2023, 134 citations)
- CC BY-NC 4.0. CosyVoice 3 uses it for instructed-generation eval (8 styles, 3,000 samples).

## TextrolSpeech — https://github.com/jishengpeng/TextrolSpeech · arXiv 2308.14430 (ICASSP 2024, 90 citations)
- MIT. LibriTTS + VCTK + ESD + TESS + MEAD. Factors: gender, pitch, speed, energy, emotion (8). Salle model.

## Vox-Profile — https://github.com/tiantiaf0627/vox-profile-release · arXiv 2505.14648 (45 citations, under review)
- Traits: age, sex, accent (broad/narrow), voice quality, emotion (cat + dim), fluency, expressiveness. Integrated in VERSA-v2.

## Takeaways
- If running only two: EmergentTTS-Eval (hard cases) + InstructTTSEval (what frontier labs actually publish).
- Judge cost: Gemini Flash = Pro on ranking fidelity (90.5%); avoid GPT-4o-mini-audio (76.2%).
- Licence risk: ESD research-only; Expresso + SALMon CC-BY-NC; Vox-Profile NOASSERTION.
