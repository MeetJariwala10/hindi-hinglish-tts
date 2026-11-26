# Benchmarks & data — Category G: multilingual + Indic
Source: benchmark sub-agent report, dates from HF / GitHub APIs and live sites, 2026-09-24.

## Multilingual datasets
| Name | Org | Size / coverage | License | Last update | Status |
|---|---|---|---|---|---|
| MLS | Meta | ~50.5K h; en ~44.5K h; 8 langs (en,de,nl,fr,it,es,pt,pl) | CC BY 4.0 | HF 2024-08-12 | Frozen, load-bearing (184 models list it) |
| VoxPopuli | Meta | 100K h unlabelled / 23 langs; 1.8K h transcribed / 16 langs | cc0-1.0 + other | HF 2026-01-30; GH archived 2023-04-02 | Weak for TTS (parliament, far-field) |
| Common Voice | Mozilla | v27.0 (2026-09-11): 42,593 h / 29,295 validated / 295 locales | CC0-1.0 | 2026-09-11 | Very alive; thin Indic |
| Emilia / Emilia-Large | Amphion (CUHK-SZ) | Emilia 101.7K h; YODAS 113.9K h; Large 215.6K h; 6 langs | SPLIT: core CC BY-NC 4.0, YODAS CC BY 4.0 | HF 2025-02-28 | De-facto zero-shot training corpus (150 models) |
| WenetSpeech4TTS | academic consortium | 12,800 h Mandarin | CC BY 4.0 | 2024-07-25 | Dormant, superseded by Emilia |

- Common Voice 27.0 Indic validated hours: Tamil 234.8, Urdu 79.9, Bengali 54.4, Marathi 18.9, Hindi 15.7, Odia 6.3,
  Malayalam 4.1, Assamese 3.0, Punjabi 2.4, Nepali 1.4, Telugu 0.9.  -> NOT viable as Indic TTS training source.
- Common Voice tracks: Scripted (cv-corpus-27.0), Spontaneous (sps-corpus-5.0, 2026-09-11), Code-switching (README only, unreleased).
- Emilia has NO official test split; "evaluated on Emilia" is not reproducible. Community standard = Seed-TTS-eval.
- LICENCE TRAP: training commercially on "Emilia-Large" ingests 101.7K h of CC BY-NC data (HF tag says cc-by-4.0 — misleading).
- Emilia-Pipe (Amphion preprocessors/Emilia): source separation -> VAD -> ASR -> DNSMOS filter. Influential.

## Indic
| Name | Org | Type | Size / coverage | License | Last update | Status |
|---|---|---|---|---|---|---|
| IndicTTS | IIT Madras (DON/SMT lab), MeitY | Dataset | 13 langs + Indian English; ~40 h/lang; 1M+1F per lang | CC BY 4.0 | GH 2024-11-08; SPRINGLab mirrors to 2025-06-26 | Frozen; canonical site unreliable |
| Rasa | AI4Bharat (Bhashini/MeitY funded) | Expressive dataset | NOW 22 langs, 44 speaker-lang pairs, 1,145.44 h, 640,950 utts, 48 kHz | CC BY 4.0 (gated) | 2026-06-06 | ACTIVE |
| LIMMITS | SPIRE Lab IISc (SYSPIN) | ICASSP challenge | '23 mr/hi/te; '24 +voice cloning; '25 streaming TTS w/ neural codecs | SYSPIN terms | results 2024-12-05 | DEAD — not in ICASSP 2026; limmits26 site doesn't exist |
| IndicVoices | AI4Bharat | ASR (spontaneous) | NOW 23.7K h total, 11.2K h transcribed, 51K spk, 400+ districts, 22 langs | CC BY 4.0 (gated) | 2026-06-15 | ACTIVE, most maintained |
| IndicVoices-R | AI4Bharat | TTS-restored + IV-R Benchmark | 1,704 h, 10,496 spk, 22 langs | CC BY 4.0 (gated) | 2025-03-06 | Stale, heavily used |
| Bhashini / ULCA | MeitY | Registry + benchmark platform | 74 TTS models; ZERO TTS benchmarks | per-asset | ULCA GH 2026-01-27 | No TTS evaluation exists |
| SpeechArenaBench | AI4Bharat | Human-preference benchmark | 5,357 sentences, 120K+ pairwise, 1,900+ raters, 22 states, 7 systems, 10 langs | MIT, ungated | 2026-06-19 | ACTIVE — the credible Indic TTS eval |
| IndicEmo | Rumik AI (vendor) | Expressiveness, code-switched | 100 prompts, en/hi/te/ta/kn/bn/pa | Apache-2.0 | 2026-09-07 | New, vendor-authored, unreplicated |
| nova-bench (NoVA) | Rumik AI (vendor) | Non-verbal vocalization adherence | 149 prompts, ENGLISH only | Apache-2.0 | 2026-09-06 | New, vendor-authored |

### Rasa detail
- Paper arXiv 2407.14056 (Interspeech 2024) was 3 langs (as, bn, ta); HF release expanded to all 22 scheduled languages.
- Content: neutral (Wikipedia + IndicTTS texts), six Ekman emotions, commands (Alexa/BigBasket/UMANG/DigiPay), conversation, news, narration.
- Paper finding: 1 h neutral + 30 min expressive -> "Fair" MUSHRA; fear + surprise hardest; pooling emotions helps.
- 26 models on HF trained on it (headline ai4bharat/IndicF5). https://huggingface.co/datasets/ai4bharat/Rasa

### IndicVoices-R detail
- arXiv 2409.05356, NeurIPS 2024 D&B. Restores noisy IndicVoices ASR audio with English-trained denoise/enhancement models.
- IV-R Benchmark = zero/few/many-shot speaker generalisation (not quality).
- Rasa (clean, expressive) + IV-R (speaker diversity) together = what IndicF5 was built on.
- Ungated per-language mirrors: SPRINGLab/IndicVoices-R_{Hindi,Tamil,Bengali}.

### LIMMITS detail (IISc SPIRE Lab, SYSPIN: hi, bn, mr, te, bhojpuri, kn, magahi, chhattisgarhi, maithili; agri + finance domains)
- '23 lightweight multi-speaker multilingual (tracks: data-constrained <=5 h/spk; <=5M-param text-to-mel)
- '24 + voice cloning; added bn/chhattisgarhi/Indian-en/kn 80 h each
- '25 "Multilingual streaming TTS with neural codecs"; results 2024-12-05. Metrics: Naturalness + Speaker Similarity (subjective).
- Discontinued (verified: absent from ICASSP 2026 list; sites.google.com/view/limmits26 doesn't exist).

### Bhashini / ULCA (queried live API 2026-09-24)
| task | benchmarks | models |
|---|---|---|
| tts | 0 | 74 |
| asr | 127 | 101 |
| translation | 271 | 2,545 |
| transliteration | 67 | - |
- Any claim "Bhashini provides a TTS leaderboard" is FALSE as of 2026-09-24.

### SpeechArenaBench detail
- https://huggingface.co/datasets/ai4bharat/SpeechArenaBench · arXiv 2604.21481 · Interspeech 2026 · DOI 10.57967/hf/9219
- Bradley-Terry over 120K+ pairwise; langs bn, gu, hi, kn, ml, mr, or, ta, te, ur + code-mixing.
- Dimensions: intelligibility, expressiveness, voice quality, liveliness, hallucinations, noise + overall preference.
- Systems: Gemini 2.5 Pro TTS, ElevenLabs v3, Cartesia Sonic 3, Sarvam Bulbul v3 Beta, MiniMax Speech 2.8 HD, GPT-4o-mini TTS, IndicF5.
- Ships sentences + generated audio + raw judgments (re-analyzable). No public leaderboard/arena.

### Rumik vendor benchmarks (self-reported)
- IndicEmo overall /5: Gemini 3.1 Flash TTS preview 4.58, rumik-oss-1 2.92, Cartesia Sonic preview 2.71, Sonic 3.5 2.32, ElevenLabs v3 2.16.
- NoVA rendering: Grok TTS 0.972, Inworld TTS-2 0.941, rumik-oss-1 0.884, Orpheus 3B 0.813, ElevenLabs v3 0.705,
  Gemini 3.1 Flash TTS 0.664, Cartesia Sonic 3.6 0.498.
- WER/CER bench: https://github.com/Demon-Sheriff/rumik-oss-bench — IndicConformer RNNT 600M judge, 130 FLEURS prompts.
- Treat as vendor-published, openly licensed, weeks old, unreplicated.

## Takeaways
- Gating (HF auto click-through) on Emilia, WenetSpeech4TTS, IndicVoices, IV-R, Rasa -> needs HF auth in pipelines.
- Anchor Indic evaluation on SpeechArenaBench; LIMMITS is gone, Bhashini has none, Rumik benches are vendor.
- Could not verify: IIT Madras 22-language "Unified Framework" corpus sizes (arXiv 2410.14197); SYSPIN 2026 availability;
  LIMMITS'25 result values; canonical IndicTTS site reachability.
