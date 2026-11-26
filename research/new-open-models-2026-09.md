# Gap-fill: new open-weight TTS models (not in the original 52)
Source: gap-fill research agent, 2026-09-24. Method: HF API sweeps (text-to-speech, text-to-audio; sorted by
createdAt / trending / downloads / likes) + vLLM-Omni and SGLang-Omni registries + name-by-name checks.
Every streaming verdict is backed by a literal quote from model card / README / paper.
Spot-checked again in a second, independent pass (2026-09-24): PocketTTS, pocket-tts-hindi, ZONOS2, svara-TTS,
dots.tts, Gepard-1.0 — all six confirmed.
Srv column: vLLM = listed in vLLM-Omni supported models; SGL = listed in SGLang-Omni.

## TIER 1 — NATIVE STREAMING (quoted evidence)

### 1. PocketTTS — Kyutai  [VERIFIED]
- Params 100M. License CC-BY-4.0 (gated auto click-through).
- Langs 6: en, fr, de, pt, it, es. Community Indic checkpoints trained with the released code:
  Hindi `saryps-labs/pocket-tts-hindi` (CC-BY-4.0, 109.5M, "streaming generation"),
  Telugu `prasadvittaldev/pocket-tts-telugu-female-syspin`, Gujarati `Arjun4707/pocket-tts-gu-base`.
- STREAMING: "Audio streaming" / "Low latency, ~200ms to get the first audio chunk".
- Perf: "~6x real-time on a CPU of MacBook Air M4"; "Uses only 2 CPU cores"; ~2.6x GPU speedup on T4.
- Cloning: "--voice argument can also take a plain wav file as input for voice cloning".
- TRAINING CODE: "New (August 2026): We've released the training code!" -> training/
- HF https://huggingface.co/kyutai/pocket-tts · GH https://github.com/kyutai-labs/pocket-tts · arXiv 2509.06926
- pocket-tts-hindi detail [VERIFIED]: 2-stage distillation (24-layer teacher from scratch -> 6-layer student,
  CFG baked in). Data 469,795 utts / 932.11 h = AI4Bharat IndicVoices Hindi 803.31 h + Kathbath Hindi 128.81 h.
  Whisper WER 23.28% (genuine audio 26.74%), UTMOS 3.1234 (genuine 2.5469), WavLM SIM 0.9305.
  Code-switching / English words not systematically tested.
  https://huggingface.co/saryps-labs/pocket-tts-hindi

### 2. dots.tts (-base / -soar / -mf / -mf-2steps-stts) — dots-studio (studio-dots-ai)  [VERIFIED]
- Params ~2.2B. License Apache-2.0.
- Langs 24 (MiniMax multilingual set): ar, yue, zh, cs, nl, en, fi, fr, de, el, hi, id, it, ja, ko, pl, pt, ro,
  ru, es, th, tr, uk, vi. Card: WER higher on Arabic, Hindi, Turkish, Vietnamese.
- STREAMING: "use generate_stream instead — it yields audio chunks ... as they are produced".
- DOUBLE-STREAMING (unique): "For duplex dialogue systems where an upstream LLM emits text tokens incrementally,
  use the double-streaming runtime. It accepts one text token at a time and returns either an audio chunk or None".
  API: `chunk = session.push_text_token(token_id)`; recommended ckpt dots.tts-mf-2steps-stts.
- Latency (H800, --optimize): soar first-chunk 225 ms clone / 69 ms text-only, RTF p50 0.20/0.18;
  mf 204 ms / 68 ms, RTF 0.15/0.13.
- Cloning zero-shot. Control: CFG/NFE on base/soar; CFG fused on mf.
- Training: scripts/train_dots_tts.py, scripts/train_dots_tts_meanflow.py.  Srv: SGL.
- HF https://huggingface.co/dots-studio/dots.tts-soar · GH https://github.com/studio-dots-ai/dots.tts
- Tech report arXiv 2606.07080 (cited by EmergentTTS agent; not independently opened)

### 3. Gepard-1.0 — nineninesix.ai (KaniTTS team)  [VERIFIED]
- Params ~555.7M. License Apache-2.0 weights; codec under NVIDIA Open Model License Agreement.
- Langs 4: English (US/UK), Spanish (MX), Portuguese (BR), Dutch.
- STREAMING: "It starts speaking the moment text begins arriving, generating audio piece by piece instead of
  waiting for a full sentence"; gepard-vllm "streaming audio chunk-by-chunk as text arrives" (FSQ NanoCodec).
- Latency: ~25x RT on 1x RTX 5090, TTFA ~50 ms. Paper: RTF ~0.067, TTFB ~0.046 s (RTX PRO 6000 Blackwell);
  256 concurrent streams ~204x aggregate on one server-class (96 GB) GPU. vLLM without kernel changes.
  CFG distilled via DPO. Addresses short-register (1-2 word) failure mode.
- Cloning few-second clip. Training repo nineninesix-ai/gepard-train.  Srv: vLLM.
- HF https://huggingface.co/nineninesix/gepard-1.0 · GH https://github.com/nineninesix-ai/gepard-inference · arXiv 2609.04222

### 4. ZONOS2 — Zyphra  [VERIFIED]
- MoE backbone; params not documented. LICENSE CONFLICT: HF tag apache-2.0, GitHub README "released under the MIT License".
- Langs 33 in 3 tiers. T1 en, zh, ja. T2 ko, ru, it, pt, fr, es, vi, de, he, nl.
  T3 sv, HINDI, TAMIL, TELUGU, th, no, BENGALI, tl, ar, da, id, pl, uk, ro, fi, hu, lt, et, sk, hr, lv.
- STREAMING: API `stream` bool default true, "Stream audio chunks"; "Full-featured TTS endpoint with streaming support".
- Arch: nemo TN normalized UTF-8 bytes + ECAPA-TDNN speaker embedding -> DAC tokens via MoE backbone.
- Latency not documented. Cloning via ECAPA-TDNN. No training code.  Srv: SGL.
- HF https://huggingface.co/Zyphra/ZONOS2 · GH https://github.com/Zyphra/ZONOS2 · tech report arXiv 2606.24320 (cited)

### 5. CuteTTS — OPPO (OPPO-Mente-Lab)
- ~230M "continuous autoregressive TTS". Apache-2.0. Langs 5: en, zh, fr, de, es.
- STREAMING: "Ultra-low latency: ~40 ms to the first audio chunk and a throughput of ~9x real time on an NVIDIA RTX 4090."
- Cloning yes (claims beats MOSS-TTS 8B on LibriSpeech WER). Training code not documented.
- HF https://huggingface.co/OPPOer/CuteTTS · GH https://github.com/OPPO-Mente-Lab/CuteTTS · arXiv 2608.08638

### 6. Soprano-1.1-80M — ekwek (indie)
- 79.7M. Apache-2.0. English only.
- STREAMING: "Lossless streaming with <15 ms latency on GPU, <250 ms on CPU"; `model.infer_stream(..., chunk_size=1)`.
  CAVEAT: the OpenAI-compatible server endpoint is non-streaming; Python API + CLI stream. Hardware not named.
- No cloning. Training: soprano-factory (~600-LOC script).
- HF https://huggingface.co/ekwek/Soprano-1.1-80M · GH https://github.com/ekwek1/soprano

### 7. sopro-v2-turbo — samuel-vitorino (indie)
- 121.6M. Apache-2.0. Langs 4: en, pt, fr, de.
- STREAMING: "a 120M-parameter open model that streams"; "~300 ms time-to-first-audio on a laptop CPU";
  RTF 0.24 offline / 0.21 streaming (M3 CPU), 0.07 (H100). `for chunk in tts.stream(...)`.
- Cloning zero-shot 5-20 s. NO training code ("not planning to release"). Also litert-community/sopro-v2-turbo.
- HF https://huggingface.co/samuel-vitorino/sopro-v2-turbo · GH https://github.com/samuel-vitorino/sopro

### 8. Vui / Vui Nano — Fluxions AI
- 219M active / 305M total. Apache-2.0. English.
- STREAMING: "voice cloning, real-time streaming, and a dependency-free C build that runs on CPU"; ~9x RT streaming on 4090.
- Cloning yes. TTS Arena V2: "Fluxions Vui" 1384 Elo (preliminary).
- HF https://huggingface.co/fluxions/vui · GH https://github.com/fluxions-ai/vui

### 9. GLM-TTS — zai-org (Zhipu / Z.ai)
- 1.5B. MIT. zh (primary) + en.
- STREAMING: "Streaming Inference: Supports real-time audio generation suitable for interactive applications". No TTFB/RTF published.
- Cloning 3-10 s prompt. Emotion via multi-reward RL (GRPO); phoneme-level pronunciation.
- Training: grpo/train_ds_grpo.py; PRETRAIN/SFT/LoRA modes.  Srv: vLLM.
- HF https://huggingface.co/zai-org/GLM-TTS · GH https://github.com/zai-org/GLM-TTS · arXiv 2512.14291

### 10. Confucius4-TTS — NetEase Youdao
- Params not documented (t2s 2.64 GB + s2a 417 MB). Apache-2.0.
- Langs 14: zh, en, ja, ko, de, fr, es, id, it, th, pt, ru, ms, vi.
- STREAMING (GitHub only, not on HF card): "Both non-streaming and streaming generation are supported via the --stream flag";
  model.generate_stream; endpoint /api/tts/stream raw int16-LE PCM. vLLM path only. No latency published.
- Cloning without reference transcript. Training: confuciustts.cli.train_t2s + train_s2a.
- HF https://huggingface.co/netease-youdao/Confucius4-TTS · GH https://github.com/netease-youdao/Confucius4-TTS · arXiv 2608.11650

### 11. ZeroTTS — zeroweight-ai
- 202M. MIT (benchmark data CC-BY-NC). Vietnamese (+EN code-switch).
- STREAMING: "first audio chunk in ~70 ms"; "real streaming path — first audio frame, not first full utterance".
  TTFA 53/66/89 ms short/med/long, RTF 0.47-0.53, CPU 8 threads.
- NO cloning in this release (voice encoder unpublished). No training code.
- HF https://huggingface.co/zeroweight-ai/ZeroTTS · GH https://github.com/zeroweight-ai/ZeroTTS

### 12. Kizagan-TTS v1.0 — Alican Kiraz (indie)
- 2.29B, Apache-2.0, Turkish. VoxCPM2 fine-tune; `generate_streaming(...)`. No server. No training code.
- HF https://huggingface.co/AlicanKiraz0/Kizagan-TTS-v1.0

### 13. Dhee Pravega-TTS — Dheeyantra Research Labs  (PARTIAL)
- CosyVoice-3 0.5B fine-tune. License dhee-research-only-v1.0 — RESEARCH ONLY, NOT COMMERCIAL
  (training data from IIT-Madras Indic TTS database).
- Langs 17, 12 Indic: as, bn, gu, hi, kn, ml, mr, ODIA, pa, ta, te, Indian English + ar; de/es/fr/ru retained.
- Streaming inherited from CosyVoice 3 but card makes no claim (only a stream=False kwarg). Cloning yes.
- HF https://huggingface.co/dheeyantra/dhee-pravega-tts

## TIER 2 — no / partial streaming, but notable

- svara-TTS v1 — Kenpath [VERIFIED]. 3.3B, Apache-2.0. 19 langs = 18 Indic + Indian English: Hindi, Bengali, Marathi,
  Telugu, Kannada, Bhojpuri, Magahi, Chhattisgarhi, Maithili, Assamese, Bodo, Dogri, Gujarati, Malayalam, Punjabi,
  Tamil, Nepali, Sanskrit. NO streaming claim. Emotion tags <happy> <sad> <anger> <fear> <clear>. Speaker IDs
  "Language (Gender)". 2000+ h from SYSPIN, RASA, IndicTTS, SPICOR (~50 speakers). Orpheus-style. Inference repo
  "coming soon"; no training code. https://huggingface.co/kenpath/svara-tts-v1
- MOSS-TTSD v1.0 — OpenMOSS. 8.36B, Apache-2.0, 20 langs (no Indic). No streaming (dialogue/podcast). vLLM family.
  https://huggingface.co/OpenMOSS-Team/MOSS-TTSD-v1.0
- MOSS-VoiceGenerator — OpenMOSS. 2.11B, Apache-2.0. Voice DESIGN from free text, no reference audio.
  https://huggingface.co/OpenMOSS-Team/MOSS-VoiceGenerator
- Ming-omni-tts 0.5B / 16.8B-A3B — inclusionAI (Ant). Apache-2.0. zh (incl. Cantonese) + en. No streaming claim;
  "Patch-by-Patch compression ... LLM inference frame rate to 3.1Hz". Control: rate, pitch, volume, emotion, dialect;
  100+ voices; Seed-TTS zh WER 0.83%. vLLM + SGL. https://huggingface.co/inclusionAI/Ming-omni-tts-0.5B
- MiMo-Audio-7B-Instruct — Xiaomi. 8B, MIT. Audio LM, not dedicated TTS. vLLM.
  https://huggingface.co/XiaomiMiMo/MiMo-Audio-7B-Instruct
- Covo-Audio-Chat — Tencent. 8.4B, custom license file. en/zh. Separate FD variant is full-duplex. vLLM.
  https://huggingface.co/tencent/Covo-Audio-Chat
- TADA-1b — Hume AI. 1B. Weights Llama 3.2 Community License (gated) + MIT code. English (tada-3b-ml multilingual).
  PARTIAL: "streamable decoder using a local attention schema" but no chunk API. RTF ~0.12 H100. Inference only.
  https://huggingface.co/HumeAI/tada-1b · arXiv 2602.23068
- kugelaudio-0-open — KugelAudio / HPI. 7B, MIT, 23-24 European langs. No streaming (the <100 ms claim is the hosted API).
  ~1.0x RT, ~19 GB VRAM. No cloning (4 fixed voices). VibeVoice-derived. https://huggingface.co/kugelaudio/kugelaudio-0-open
- Freya-TTS small — freyavoice (YC S25). 183.2M, Apache-2.0, Turkish. PARTIAL text-level (first synthesized clause).
  RTX 4090 RTF 0.10-0.11, TTFT ~0.5 s. No cloning. Training code yes. arXiv 2607.09530. FreyaTTS-large commercial-only.
- MioTTS 0.1B-2.6B — Aratako. MIXED licenses by size (LFM Open v1.0 / Apache-2.0 / Falcon-LLM). ja + en. No streaming.
  RTF 0.135-0.145 (2.6B, RTX 5090, vLLM). MioCodec-25Hz. https://huggingface.co/Aratako/MioTTS-2.6B
- Irodori-TTS v4.1 — Aratako / phasefield-audio. 766M, MIT, Japanese. RF-DiT flow matching, no streaming.
  Voice design + emoji style control. Training scripts. https://huggingface.co/Aratako/Irodori-TTS-v4.1-Small
- Inflect-Micro-v2 — owensong. Apache-2.0, English, one voice. PARTIAL: punctuation-aware chunking. 6.28x RT CPU.
  Adaptation toolkit for new language. https://huggingface.co/owensong/Inflect-Micro-v2
- SoulX-Podcast-1.7B — Soul AI Lab. Apache-2.0, zh/en+dialects. Explicit TODO "Add support for streaming inference."
  https://huggingface.co/Soul-AILab/SoulX-Podcast-1.7B
- Dramabox — Resemble AI. LTX-2.3 audio-branch IC-LoRA, ltx-2-community license, English. DiT + flow matching,
  no streaming. Strongest prompt control. https://huggingface.co/ResembleAI/Dramabox
- Muyan-TTS — MYZY-AI. 3.6B, Apache-2.0, no streaming, podcast-oriented, trainable.
- LFM2-Audio-1.5B — Liquid AI. LFM Open License v1.0, English. PARTIAL: interleaved speech-to-speech LM.
- Vagdhenu — prathoshap. IndicF5 DiT ~337M + BigVGAN-v2. Apache-2.0 (BigVGAN keeps NVIDIA terms). Sanskrit. No streaming.
- NeuTTS Nano / NeuTTS 2E — Neuphonic. 229M / 236M, "other" license. English (+ nano-spanish).
- Vocetta2 — Vantora Labs. 276K (!) params, MIT, English. RTF 0.0125 CPU. Full distillation recipe.
- Vaniq-Edge — Abiray. 8.5M, MIT, English. No streaming.
- Sofelia-TTS — hamdallah. 507M, Apache-2.0, Palestinian Arabic + en. No streaming.
- MisoTTS — Miso Labs. 8.19B, "other" (no name). Near-empty card — low confidence.
- BlueMagpie-TTS — OpenFormosa. "other", zh-TW + en. PARTIAL chunking.
- dacvae-tts-tr — VoiceHub. CC-BY-NC-4.0, Turkish. No streaming.
- Amphion Metis — <20M trainable, CC-BY-NC-4.0. Masked generative, no streaming.
- Gander — Gander-Omni. Apache-2.0. Streams (25 S3 tokens ~0.5 s chunks) but it is a full-duplex omni agent, not a standalone TTS.

## REJECTED / RESOLVED
- Not open-weight / not findable: Takin, Meta Audiobox/Voicebox (401), EmotiVoice (no official HF), PolyAI Pheme (abandoned),
  Matcha-TTS & Lina-Speech HF ids 401.
- Wrong category: Hibiki (S2ST), Moonshine (ASR), Unmute (stack), MOSS-SoundEffect (SFX), music models.
- Name resolution: DotTTS = dots.tts; VieNeu-TTS = NeuTTS Air Vietnamese fine-tune (629k downloads).
- Superseded: Soprano-80M -> Soprano-1.1-80M. Older 2023-24 models (ChatTTS, OpenVoice v2, GPT-SoVITS, Bert-VITS2,
  MARS5 (AGPL), MetaVoice-1B, WhisperSpeech, SpeechT5, VoiceCraft, StyleTTS2) excluded: no streaming, no Indic, no new version.

## Agent's reading
- Native-streaming shortlist among new: PocketTTS (best all-round fit incl. real Hindi path), dots.tts (only
  double-streaming), ZONOS2 (broadest Indic among streaming; license conflict; no training code), Gepard-1.0 (best
  throughput documentation).
- Indic gap: svara-TTS has the best new Indic breadth but does not stream; Dhee Pravega streams (inherited) but is research-only.
- License traps: ZONOS2 Apache vs MIT; many "other" tags; Gepard codec NVIDIA license; TADA weights Llama 3.2 license.
