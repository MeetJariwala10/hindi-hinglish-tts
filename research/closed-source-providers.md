# Closed-source / commercial TTS providers

Compiled: 2026-09-25. Rule: anything not stated in a primary source = "not disclosed". Vendor marketing claims are marked [vendor claim].

## 0. Independent benchmark snapshots (fetched 2026-09-25)

### Artificial Analysis TTS Arena (Elo, price per 1M chars)
Source: https://artificialanalysis.ai/text-to-speech/leaderboard (table extracted via page fetch; model names spot-checked against raw HTML).
Top of table: 1 Cartesia Sonic 3.6 1279 ($49) · 2 Google Gemini 3.8 Flash TTS 1265 ($16.5) · 3 Alibaba Qwen-Audio-3.0-TTS-Plus 1259 ($27.6) · 4 Inworld Realtime TTS-2 1246 ($20.8) · 5 Speechify Simba 3.2 1239 ($6.6) · 6 Gemini 3.8 Flash-Lite TTS 1239 ($11) · 7 VUI Labs Luna TTS 1229 · 8 Inworld Realtime TTS-2 Flash 1210 ($10.4) · 9 BreezeBlue Breeze TTS 2 1205 · 10 Gemini 3.1 Flash TTS 1202 · 11 StepFun StepAudio 2.5 TTS 1199 ($85) · 12 ElevenLabs v3 Conversational 1196 ($50) · 13 Cartesia Sonic 3.5 1185 · 14 Smallest.ai Lightning V3.1 Pro 1174 ($19.5) · 15 Soniox TTS Real-Time v2 1173 · 16 MiniMax Speech 2.8 HD 1170 ($100) · 17 Eleven v3 1169 ($100) · 18 Murf Falcon 2 1159 ($10) · 19 MiniMax Speech 2.8 Turbo 1149 ($60) · 20 Gradium TTS 1149 ($47.2) · ... 23 StepFun Step TTS 2 1130 · 25 MiniMax Speech 2.6 HD 1129 · 26 Microsoft Azure HD 2.5 1128 ($22) · 28 Simba 3.0 1119 · 32 OpenAI TTS-1 HD 1101 ($30) · 33 Resemble Chatterbox HD 1098 · 34 Hithink Speech 2.6 1096 · 35 ElevenLabs Turbo v2.5 1095 · 37 Multilingual v2 1093 · 38 OpenAI TTS-1 1087 · 44 Flash v2.5 1074 · 45 OpenAI GPT-Realtime-2 1074 ($191.6) · 51 Amazon Polly Generative 1061 ($30) · 52 Cartesia Sonic 3 1057 · 53 Rime Coda 1055 · 54 Google Chirp 3 HD 1053 ($30) · 56 Hume Octave 2 1050 ($87.5) · 63 Azure Neural 1032 ($15) · 65 Microsoft MAI-Voice-1 1032 · 66 Polly Long-Form 1032 ($100) · 67 Hume Octave TTS 1028 · 72 Smallest Lightning v3.1 1020 ($25) · 74 Rime Arcana v3 1000 · 76 Murf Speech Gen 2 983 · 79 Qwen3 TTS Flash 943 · 80 Neuphonic TTS 937 · 81 KugelAudio Kugel 3 933 · 85 Rime Mist V2 908 · 88 Polly Neural 890 · 92 Polly Standard 829.
Caveat: Elo gaps under ~20-30 are within noise; AA prices are AA's normalization.

### TTS Arena V2 (Hugging Face, crowd-sourced blind A/B)
Source: https://huggingface.co/spaces/TTS-AGI/TTS-Arena-V2 (raw JSON: https://tts-agi-tts-arena-v2.hf.space/api/leaderboard)
Rank | Model | Elo ± CI | votes: 1 Aurora (stealth) 1580±30 (612) · 2 CastleFlow v1.0 (async.ai, inactive) 1559±20 (1643) · 3 Inworld TTS MAX 1558±20 (1498) · 4 Deepdub eTTS 3.2 1559±35 (343) · 5 Inworld TTS 1541±18 (1979) · 6 Papla P1 (inactive) 1549±25 · 7 star-june-2026 (stealth) 1548 · 8 Smallest Lightning v3.1 Pro 1534±31 · 9 Hume Octave 1525±22 · 10 MiniMax Speech 2.8 HD 1531±31 · 11 Gradium TTS (pre-2026.08) 1528±28 · 12 MiniMax Speech 2.6 Turbo 1524 · 13 MiniMax Speech 02 HD 1513 · 14 MiniMax Speech 2.8 Turbo 1524 · 15 OpenAudio S2 1525 · 16 Inworld TTS 1.5 MAX 1518 · 17 Eleven Flash v2.5 1508±21 · 18 Eleven Turbo v2.5 1506 · 19 Eleven Multilingual v2 1507 · 20 MiniMax Speech 02 Turbo 1505 · 21 Cartesia Sonic 2 1510±28 · 22 MiniMax Speech 2.6 HD 1509 · 23 Parmesan 1501 · 24 OpenAudio S1 1508 · 25 Typecast SSFM 3.0 1512±30 · 26 Hithink Speech 2.6 1504±30 · 27 Eleven v3 1502±30 · 28 Chatterbox 1479 · 31 Voice.ai TTS V1 1477 · 33 NeuTTS Max (Neuphonic) 1439 · 34 NVIDIA Magpie Multilingual 1406 · 35 Maya 1 1410 · 39 Veena (open, Maya Research Indian model) 1363. Unranked/preliminary: U2-TTS 1577±62 (127 votes), Vocu V3.0 1563±21.
Caveat: Many CIs overlap; ranks 8-27 are essentially a statistical tie. Several newer models (Cartesia Sonic 3.x, Gemini TTS, OpenAI) are not on this arena.

---

### ElevenLabs — USA (founded by Polish founders; HQ New York/London)
- Flagship model(s) + tiers: Eleven v3 (most expressive, not for real-time per docs), **Eleven v3 Conversational** (realtime, WebSocket Text-to-Dialogue), Eleven Multilingual v2 (long-form stability), **Eleven Flash v2.5** (lowest latency), Flash v2 (English). Turbo v2 / v2.5 deprecated ("outclassed by Flash").
- Architecture: not disclosed.
- Streaming: yes — HTTP streaming + Text-to-Speech WebSocket (input text streaming); v3 Conversational uses WebSocket-based Text to Dialogue. Docs: "Streaming does not reduce model inference latency, but it dramatically reduces perceived latency."
- Reported latency: Flash v2.5 "Ultra-low latency (~75ms†)", † = "excludes application & network latency" (model-only, vendor claim). v3 Conversational "Low latency (~280ms)". Latency doc: North America baseline network adds "roughly 40ms"; Professional Voice Clones add "per-generation overhead" vs default/IVC voices. Clusters in North America, Europe, SE Asia.
- Languages: v3 / v3 Conversational "70+" (74 listed) — Indian: Assamese, Bengali, Gujarati, Hindi, Kannada, Malayalam, Marathi, Nepali, Punjabi, Sindhi, Tamil, Telugu, Urdu. Multilingual v2: 29 (Indian: Hindi, Tamil). Flash v2.5: 32 (v2 set + Hungarian, Norwegian, Vietnamese → Indian: Hindi, Tamil only).
- Voice cloning: Instant Voice Cloning ("short audio samples", most plans); Professional Voice Cloning ("extended training audio", Creator plan+). Voice Design from 20–1000 char text prompt.
- Emotion/style/speed control: v3 inline audio tags (e.g. [whispers], [laughs]); voice settings (stability, similarity, style, speed) on v2/Flash.
- Pricing (API, overage-rate reference): Flash/Turbo $0.05/1K chars (= $50/1M); v3 Conversational $0.05/1K ($50/1M); v3 and Multilingual v2 $0.10/1K ($100/1M). Subscription tiers $6–$990/mo with bundled chars.
- Self-host / on-prem / open weights: none found (no open-weights TTS).
- Docs: https://elevenlabs.io/docs/overview/models ; https://elevenlabs.io/docs/eleven-api/concepts/latency ; https://elevenlabs.io/pricing/api
- Engineering blog / research: https://elevenlabs.io/blog/meet-flash ; https://elevenlabs.io/blog/enhancing-conversational-ai-latency-with-efficient-tts-pipelines
- Papers / tech reports: none found.
- Independent benchmarks: AA Elo — v3 Conversational 1196 (#12), Eleven v3 1169, Turbo v2.5 1095, Multilingual v2 1093, Flash v2.5 1074. TTS Arena V2 — Flash v2.5 1508±21, Turbo v2.5 1506, Multilingual v2 1507, v3 1502±30 (mid-pack, overlapping CIs).

### OpenAI — USA
- Flagship model(s) + tiers: `gpt-4o-mini-tts` ("our newest and most reliable text-to-speech model"), legacy `tts-1` (lower latency) and `tts-1-hd` (higher quality). Speech-to-speech: `gpt-realtime-2` (launched 2026-05-07 with GPT-5-class reasoning per press), `gpt-realtime-2.1`, `gpt-realtime-mini` / `-2.1-mini`, plus a separate GPT-Live endpoint (`gpt-live-1`, `v1/live/sessions`).
- Architecture: not disclosed beyond "built on GPT-4o mini" framing for gpt-4o-mini-tts (model page); realtime models are native audio-in/audio-out LLMs, internals undisclosed. (Third-party claims about "vibe embeddings"/48 kHz vocoder are unsourced — ignore.)
- Streaming: yes — chunked HTTP streaming of audio (mp3/opus/aac/flac/wav/pcm; docs recommend wav/pcm "for the fastest response times"). No text-input streaming on /audio/speech; Realtime API is WebSocket/WebRTC/SIP bidirectional.
- Reported latency: no numeric figure published in TTS docs; only "tts-1 provides lower latency". Realtime-2: "Higher reasoning effort can increase latency".
- Languages: follows Whisper language list, 50+ languages (includes Hindi, Marathi, Tamil, Kannada, Urdu, Nepali per Whisper list), but "voices are currently optimized for English".
- Voice cloning: "Custom voices" limited to eligible customers via sales; sample ≤30 s with ≥5 s actual speech + recorded consent phrase; max 20 voices/org; works with gpt-4o-mini-tts, gpt-realtime-2, Chat Completions audio. 13 stock voices (alloy, ash, ballad, coral, echo, fable, nova, onyx, sage, shimmer, verse, marin, cedar).
- Emotion/style/speed: natural-language `instructions` field on gpt-4o-mini-tts ("Accent, Emotional range, Intonation, Impressions, Speed of speech, Tone, Whispering"); `speed` param.
- Pricing: gpt-4o-mini-tts $0.60/1M text-input tokens + $12/1M audio-output tokens; tts-1 $15/1M chars; tts-1-hd $30/1M chars; gpt-realtime(-2/-2.1) audio out $64/1M tokens, audio in $32/1M (cached $0.40); realtime-mini audio out $20/1M tokens.
- Self-host / open weights: none for TTS (Whisper STT is open).
- Docs: https://developers.openai.com/api/docs/guides/text-to-speech ; https://developers.openai.com/api/docs/guides/custom-voices ; https://developers.openai.com/api/docs/models/gpt-realtime-2 ; https://developers.openai.com/api/docs/pricing
- Engineering blog / research: https://openai.com/index/introducing-our-next-generation-audio-models/ (Mar 2025; 403 to fetcher) ; https://www.openai.fm (demo)
- Papers: none for TTS (GPT-4o system card covers audio safety only).
- Independent benchmarks: AA — TTS-1 HD 1101, TTS-1 1087, GPT-Realtime-2 1074 ($191.6/1M-char equivalent). gpt-4o-mini-tts not listed in the fetched AA table. Not on TTS Arena V2.

### Google (Gemini API TTS; Cloud Text-to-Speech Chirp 3 HD) — USA
- Flagship model(s) + tiers: Gemini API: `gemini-3.8-flash-tts`, `gemini-3.8-flash-lite-tts` (current); legacy previews `gemini-3.1-flash-tts-preview`, `gemini-2.5-pro-preview-tts`, 2.5 Flash TTS. Cloud TTS: Chirp 3: HD voices, Chirp 3 Instant Custom Voice, Gemini-TTS on Cloud TTS, legacy Neural2 / WaveNet / Studio / Standard / Polyglot.
- Architecture: not disclosed. Chirp 3 HD docs only say "Powered by our latest generation of generative models". Gemini TTS is a native-audio output of the Gemini LLM family (internals undisclosed).
- Streaming: Gemini TTS: yes, `stream: true` returns headerless 24 kHz 16-bit mono PCM (`audio/l16`) chunks; docs point to the **Live API** (WebSocket) for interactive, real-time audio. Chirp 3 HD: streaming synthesis supported (SSML not supported in streaming requests).
- Reported latency: none published in either doc set (not disclosed).
- Languages: Gemini 3.8 Flash TTS "over 130 languages", Flash-Lite "over 100"; Indian languages listed for both: Assamese, Awadhi, Bengali, Bhojpuri, Chhattisgarhi, Gujarati, Hindi, Kannada, Kashmiri, Malayalam, Manipuri, Marathi, Nepali, Odia, Punjabi, Santali, Tamil, Telugu. Chirp 3 HD: 59 locales incl. bn-IN, gu-IN, hi-IN, kn-IN, ml-IN, mr-IN, pa-IN, ta-IN, te-IN, ur-IN.
- Voice cloning: Gemini "Voice replication" on 3.8 Flash / Flash-Lite TTS — 10–30 s clean reference + mandatory consent recording ("I am the owner of this voice and I consent…") with speaker-verification check; stored voices max 200/project, 1-yr TTL; stateless voice keys 7-day TTL. Cloud: Chirp 3 Instant Custom Voice (allowlisted, $60/1M chars).
- Emotion/style/speed: Gemini TTS — natural-language prompting plus structured `speech_metadata` turn metadata and inline vocal tags for style/accent/pace/tone; multi-speaker (up to 2 speakers). Chirp 3 HD — `speaking_rate` 0.25–2x, `[pause long]` markup, IPA/X-SAMPA custom pronunciations.
- Pricing: Gemini 3.8 Flash TTS $0.50/1M text-in tokens + $9/1M audio-out tokens (through 2026-12-31; $1/$18 from 2027-01-01); 3.8 Flash-Lite TTS $0.50 + $6 ($1/$12 from 2027); 3.1 Flash TTS preview $1 + $20; 2.5 Flash TTS $0.50 + $10; 2.5 Pro TTS $1 + $20. Cloud TTS: Chirp 3 HD $30/1M chars (first 1M free/mo), Instant Custom Voice $60/1M, Neural2 $16/1M, WaveNet $4/1M, Studio $160/1M, Standard $4/1M.
- Self-host / on-prem / open weights: none for TTS (Google Distributed Cloud options not verified).
- Docs: https://ai.google.dev/gemini-api/docs/speech-generation ; https://ai.google.dev/gemini-api/docs/voice-replication ; https://ai.google.dev/gemini-api/docs/pricing ; https://docs.cloud.google.com/text-to-speech/docs/chirp3-hd ; https://cloud.google.com/text-to-speech/pricing
- Engineering blog / research: Google Research audio-generation line (AudioLM, SoundStorm) is public research but NOT confirmed as Chirp/Gemini TTS architecture.
- Papers: none specific to Chirp 3 / Gemini TTS.
- Independent benchmarks: AA — Gemini 3.8 Flash TTS 1265 (#2), 3.8 Flash-Lite TTS 1239 (#6), 3.1 Flash TTS 1202, 2.5 Flash Lite TTS 1081, Studio 1075, Journey 1073, Chirp 3 HD 1053, 2.5 Flash TTS 1052, 2.5 Pro 1026, WaveNet 917, Neural2 895. Not on TTS Arena V2.

### Microsoft Azure Speech (Foundry Tools) — USA
- Flagship model(s) + tiers: Neural HD voices — **DragonHD** (30+ fine-tuned personas; Neural HD 2.5 update 2026), **Dragon HD Omni** (700+ voices incl. 300+ AI-generated, multilingual), **Dragon HD Flash** (latency-optimized, zh-CN + en-US only); standard Neural voices (500+/600+ voices, 150+ languages/locales); Azure OpenAI voices (6); Custom Neural Voice (Pro) and Personal Voice (zero-shot). Microsoft AI separately ships MAI-Voice-1 (consumer/Copilot).
- Architecture: not formally disclosed. HD doc: base model "understands the input text and predicts the speaking pattern", "trained on millions of hours of multilingual data". Dragon HD Omni exposes `temperature`, `top_p`, `top_k`, `cfg_scale` sampling params — consistent with a sampled generative (likely token-based autoregressive + classifier-free guidance) model, but that is an inference, not a disclosure. Microsoft Research published VALL-E / NaturalSpeech families; no official link to production Dragon models.
- Streaming: yes — Speech SDK real-time synthesis with streamed audio, word-boundary events (HD Omni), visemes (non-HD); HD voices "Real-time only" (no batch). Text-streaming input supported in SDK (not re-verified here). Voice Live API for speech-to-speech agents.
- Reported latency: HD voices "Less than 300 ms"; non-HD Azure Speech voices "Less than 300 ms"; Azure OpenAI HD voices "Greater than 500 ms" (doc comparison table; definition of latency not stated).
- Languages: 150+ languages/locales for neural voices; Personal Voice "more than 90 languages … more than 100 locales". Indian TTS locales: as-IN, bho-IN, bn-IN, en-IN, gu-IN, hi-IN, kn-IN, ml-IN, mr-IN, or-IN, pa-IN, ta-IN, te-IN, ur-IN. HD Omni voices multilingual with auto language detection; HD Flash only zh-CN/en-US.
- Voice cloning: Personal Voice (Limited Access) — "5–90-second human speech sample" + recorded consent statement, "Training time less than 5 seconds", ~100 languages; Custom Neural Voice Pro — studio data, training $52/compute-hour, hosting $4.032/hr.
- Emotion/style/speed: SSML (`prosody`, `express-as`, `break`, etc. on non-HD); HD: inline `[excited]`-style tags + ~50–60 styles + paralinguistics (laughter, coughing, sighing, breathing…); HD Omni natural-language style descriptions (Ava/Andrew), temperature/top_p/top_k/cfg_scale ("cfg_scale affects how quickly the voice speaks").
- Pricing (Azure retail API, East US, PAYG): Neural $15/1M chars; Neural HD $22/1M; Custom Neural realtime $24/1M; CNV Neural HD $48/1M; long-audio $100/1M; commitment tiers down to $6/1M (4000M tier overage). Free tier 0.5M chars/mo.
- Self-host / on-prem: YES for non-HD neural voices — "Cloud, embedded, hybrid, and containers" (connected/disconnected containers). HD voices "Cloud only". Microsoft open weights: VibeVoice (1.5B, research; TTS Arena/AA listed) — separate from Azure product.
- Docs: https://learn.microsoft.com/en-us/azure/ai-services/speech-service/high-definition-voices ; https://learn.microsoft.com/en-us/azure/ai-services/speech-service/language-support?tabs=tts ; https://learn.microsoft.com/en-us/azure/ai-services/speech-service/personal-voice-overview ; https://azure.microsoft.com/en-us/pricing/details/speech/
- Engineering blog: https://techcommunity.microsoft.com/blog/azure-ai-foundry-blog/azure-speech-%E2%80%93-neural-hd-text-to-speech-recent-voice-updates/4505380 ; https://techcommunity.microsoft.com/blog/azure-ai-foundry-blog/azure-speech-at-build-2026-powering-voice-agents-with-real-time-and-life-like-ex/4524638
- Papers: none tied to Dragon HD. Related MSR research: VALL-E (https://arxiv.org/abs/2301.02111), NaturalSpeech 3 (https://arxiv.org/abs/2403.03100) — not confirmed as production.
- Independent benchmarks: AA — Azure HD 2.5 1128 (#26), Azure Neural 1032, MAI-Voice-1 1032, VibeVoice 1.5B 950. Not on TTS Arena V2.

### AWS Amazon Polly — USA
- Flagship model(s) + tiers: engines Generative (43 voices), Long-Form, Neural, Standard. Brand Voice (custom, enterprise engagement).
- Architecture (disclosed in docs): Generative engine "deploys a billion-parameter transformer that converts raw text into speech codes, followed by a convolution-based decoder that converts these speech codes into waveforms in an incremental, streamable manner"; renders "speech token by token" with an "emergency stop mechanism" against hallucination. → AR speech-code LM + conv decoder. This matches Amazon AGI's BASE TTS paper design (https://arxiv.org/abs/2402.08093) but AWS does not explicitly name it.
- Streaming: yes. **Bidirectional Streaming API** (StartSpeechSynthesisStream, HTTP/2 event stream; TextEvent in / AudioEvent out) for Generative engine, launched Mar 2026; plus classic streamed SynthesizeSpeech. Output MP3/OGG Vorbis/PCM, generative default 24 kHz.
- Reported latency: no TTFB figure published. AWS blog benchmark: 7,045-char text, simulated LLM tokens every ~30 ms — total ~115 s (27 sentence-buffered calls) vs ~70 s bidirectional ("39% faster") — end-to-end wall-clock, not TTFB.
- Languages: Generative: 23 locales, mostly English/European + ko-KR; Indian: en-IN (Kajal) only. Hindi (hi-IN) exists on Neural/Standard voices (not generative).
- Voice cloning: no self-serve cloning; Brand Voice via AWS engagement.
- Emotion/style/speed: SSML subset (prosody rate etc.); no newscaster style in Generative; no emotion tags.
- Pricing: Standard $4/1M chars; Neural $16/1M; Generative $30/1M; Long-Form $100/1M. Free tier: 100K generative chars/mo for 12 months.
- Self-host / on-prem: none (cloud-only; Polly regional endpoints). No open weights (BASE TTS weights not released).
- Docs: https://docs.aws.amazon.com/polly/latest/dg/generative-voices.html ; https://docs.aws.amazon.com/polly/latest/dg/API_StartSpeechSynthesisStream.html ; https://aws.amazon.com/polly/pricing/
- Engineering blog: https://aws.amazon.com/blogs/machine-learning/introducing-amazon-polly-bidirectional-streaming-real-time-speech-synthesis-for-conversational-ai/ (2026-03-26) ; https://aws.amazon.com/about-aws/whats-new/2026/03/amazon-polly-expands-TTS-new-voices-and-bidirectional-streaming
- Papers: BASE TTS (Amazon AGI) https://arxiv.org/abs/2402.08093 (related research; production linkage not stated).
- Independent benchmarks: AA — Polly Generative 1061, Long-Form 1032, Neural 890, Standard 829. Not on TTS Arena V2.

### Cartesia — USA (San Francisco; founded by Stanford SSM/Mamba researchers)
- Flagship model(s) + tiers: **Sonic 3.6** (GA, launched Aug 2026), Sonic 3.5 (back-compatible predecessor), Sonic 3 (Oct 2025), Sonic 2, Sonic Turbo, original Sonic (May 2024). Also Ink-2 (STT) and Line (agent platform).
- Architecture: original Sonic publicly described as a **state space model (SSM)** with a custom SSM inference stack (Sonic launch blog, May 2024). Launch blog claims vs "parameter-matched" Transformer on Multilingual LibriSpeech: "20% lower validation perplexity", "2x lower word error rate", +1 NISQA point, "2x lower real-time factor", "4x" throughput [vendor claims]. Promised separate architecture report — not found. Sonic 3.6 blog only says "rebuilt our data, model architecture, training and evaluation from the ground up" — current-gen architecture NOT explicitly disclosed (SSM lineage likely but unconfirmed for 3.x). Tokenizer/codec, parameter count: not disclosed.
- Research lineage (company-published): Mamba-3 (Mar 2026, https://arxiv.org/abs/2603.15569; exponential-trapezoidal discretization, complex-valued SSM, MIMO SSM for inference efficiency), H-Net dynamic chunking / hierarchical modeling (https://arxiv.org/abs/2507.07955; explicitly motivated by audio vs text tokenization-rate mismatch), Llamba distillation, Based linear attention, Mamba-3B-SlimPJ. None of these posts state they are used in Sonic production.
- Streaming: yes — /tts/bytes, /tts/sse, /tts/websocket; WebSocket **continuations** for input-text streaming (`continue: true` flag; `max_buffer_delay_ms` default 3000 ms, range 0–5000 — the model buffers until it has enough context; docs warn un-punctuated sentences add up to 3 s latency).
- Reported latency: original Sonic "model latency of 135ms"; Sonic 3.6 marketing "Replies under 90ms" / "sub-90ms latency" (model-level, vendor claim); Sonic 3.6 throughput "132 vs 68 characters/sec" vs ElevenLabs v3 Conversational. Sonic Turbo "40ms" and Sonic 3 "~190ms" end-to-end appear only in third-party writeups — not verified on a Cartesia primary page.
- Languages: Sonic 3.6 — 44 languages / 61 locales, "11 Indic languages"; Indian named in docs: Hindi, Bengali, Tamil, Telugu, Gujarati, Kannada, Malayalam, Marathi, Punjabi, + new Odia and Urdu (">96% transcript accuracy"); Hinglish code-switching in a single generation.
- Voice cloning: instant cloning from ~10 s audio (Pro plan+); Professional Voice Cloning (Startup plan+; 1.5 credits/char after one-time training fee).
- Emotion/style/speed: automatic emotion from text; laughter/non-verbal tags inline; speed, volume, emotion controls (Sonic 3); pronunciation dictionaries.
- Pricing: ~1 credit per character on all TTS endpoints. Plans: Free 20K credits; Pro $5/100K; Startup $49/1.25M (~$39/1M chars); Scale $299/8M (~$37/1M); Enterprise custom. AA lists $49/1M.
- Self-host / on-prem: yes — Sonic 3.6 blog: "Cloud and on-premises", marketplace deploys via Baseten, Amazon SageMaker, Together AI; Sonic On-Device (private beta, 2024). Open weights: Edge library (Apache-2.0, Metal kernels for Mamba-2), Rene 1.3B LM, Mamba checkpoints, H-Net checkpoints — no open TTS weights.
- Docs: https://docs.cartesia.ai/build-with-cartesia/tts-models/latest ; https://docs.cartesia.ai/build-with-cartesia/capability-guides/stream-inputs-using-continuations ; https://docs.cartesia.ai/pricing ; https://cartesia.ai/pricing
- Engineering blog / research: https://cartesia.ai/blog/sonic ; https://cartesia.ai/blog/sonic-3.6 ; https://cartesia.ai/blog/on-device ; https://cartesia.ai/blog/hierarchical-modeling ; https://cartesia.ai/blog/mamba-3 ; https://cartesia.ai/blog/multilingual-voices (2026-09-23)
- Papers: https://arxiv.org/abs/2603.15569 (Mamba-3) ; https://arxiv.org/abs/2507.07955 (H-Net). No Sonic tech report.
- Independent benchmarks: AA — **Sonic 3.6 #1, Elo 1279**; Sonic 3.5 1185; Sonic 3 1057 (a large generational jump). Vendor-run blind tests: 92% preference over Eleven v3 (US English) [vendor claim]. TTS Arena V2: Sonic 2 1510±28 (3.x not listed).

### Deepgram — USA
- Flagship model(s) + tiers: **Flux TTS** (GA 2026-08-12, "conversation-native", English only at GA); **Aura-2** (enterprise TTS, 2025; 40+ English voices + Spanish etc.); Aura-1 legacy. Docs include "Migrating from Aura to Flux TTS".
- Architecture: Flux TTS — **disclosed at high level: "Mamba state-space backbone with fixed-size memory"** to hold whole-session context "without the quadratic cost"; "interleaved text-to-audio generation, so audio starts streaming on the first token"; "high-fidelity neural codec". Parameter count/codec details not disclosed. Aura-2 model architecture not disclosed; runtime = Deepgram Enterprise Runtime (Rust orchestration, CUDA graphs, Triton kernels, dynamic GPU memory, isolated prompt processing).
- Streaming: yes — REST batch + WebSocket streaming for both Aura and Flux TTS; Flux keeps state across turns, handles interruptions natively; integrations Pipecat, LiveKit, jambonz, Twilio.
- Reported latency: Flux TTS "as low as 80ms" time-to-first-audio and "stays under 200ms regardless of response length" [vendor claim; network inclusion not stated]. Aura-2: launch "sub-200ms" TTFB, RTF 0.111; engineering blog "p95 TTFB under 200 ms, steady-state often around 90 ms" (H200 / L40S; network inclusion not specified).
- Languages: Aura-2 — 7: English (US/UK/AU/IE/PH accents), Spanish, German, French, Dutch, Italian, Japanese. Flux TTS — English at GA; product page mentions "ten languages" (conflicts with launch blog; treat as roadmap). No Indian languages.
- Voice cloning: not offered at Flux GA ("on roadmap"); Aura-2 none self-serve.
- Emotion/style/speed: Flux adapts tone/pacing from conversation context automatically, no style tags; speed & style adjustable mid-conversation; docs: speed, pause, pronunciation, expressivity controls.
- Pricing: Aura-2 $0.030/1K chars ($30/1M); Flux TTS $0.045/1K ($45/1M) with volume discounts.
- Self-host / on-prem: YES — "Cloud, self-hosted, or on-prem, with the same model and same benchmarks across all three" (Flux); Aura-2 cloud/VPC/on-prem. No open weights.
- Docs: https://developers.deepgram.com/docs/text-to-speech ; https://developers.deepgram.com/docs/tts-models ; https://deepgram.com/product/text-to-speech
- Engineering blog: https://deepgram.com/learn/introducing-flux-tts-conversation-native-text-to-speech-for-real-time-voice-agents ; https://deepgram.com/learn/engineering-real-time-low-latency-voice-ai-at-scale ; https://deepgram.com/learn/introducing-aura-2-enterprise-text-to-speech ; https://deepgram.com/learn/aura-2-leads-coval-real-time-tts-benchmarks
- Papers: none.
- Independent benchmarks: Not in AA fetched table nor TTS Arena V2. Coval benchmark (third-party, promoted by Deepgram) reportedly ranks Aura-2 top on real-time latency — see link above. Flux WER claims (median 2.2%) are vendor-run.

### PlayAI / PlayHT — USA — **DISCONTINUED (do not select)**
- Status: Team acqui-hired by Meta (Superintelligence Labs), confirmed publicly 2025-07-12; API offline late July 2025; service terminated 2025-12-31 per multiple secondary reports. play.ht and api.play.ai returned no HTTP response when checked 2026-09-25.
- Former models: Play 3.0 mini (low-latency), PlayDialog (Oct 2024, multi-speaker long-form; served on GroqCloud). Architecture was never formally disclosed.
- Sources (secondary; no primary shutdown notice retrievable): https://infrabase.ai/audio/playht ; https://aitoolgraveyard.com/what-happened-to-play-ht ; https://inworld.ai/resources/migrate-from-playht
- Independent benchmarks: none current.

### Rime (Rime Labs) — USA (San Francisco)
- Flagship model(s) + tiers: **Coda** (flagship, May 2026; 287 voices), **Arcana v3** (Feb 2026; also Arcana v3 Turbo on Together AI), **Mist v3** (Mar 2026, lowest latency, default model), Mist v2 (Feb 2025, inline pronunciation control).
- Architecture: Coda — "pairs an LLM backbone with a dedicated speech inference engine trained on full-duplex conversational data" (docs; no further detail). Arcana v3 — "dual model system" (fast English–Spanish bilingual model + slower multilingual model); serving on bare-metal Rust inference stack. Mist — not disclosed.
- Streaming: HTTP and WebSocket audio streaming (all models); word-level timestamps (Arcana v3).
- Reported latency: Mist v3 "approximately 37ms P50" time to first audio (docs); Coda "sub-100ms model latency on the GPU engine" + 25–50 ms network on cloud; Arcana v3 "120ms on-prem model latency", "~200ms TTFB via cloud API"; Mist v2 175 ms median on-prem (A10G, 40–50-char sentences).
- Languages: Coda 9 (English, Hindi, Arabic, French, German, Italian, Japanese, Portuguese, Spanish; only 2 Hindi voices); Arcana v3 10 incl. **Hindi and Tamil** with code-switching; Mist v2/v3: English, French, German, Spanish.
- Voice cloning: custom voice clones on Starter; "unlimited custom TTS voice clones" Enterprise. Audio requirement not disclosed.
- Emotion/style/speed: speed; custom pauses (Mist); inline phonetic pronunciation (Mist v2); `spell()`; Coda/Arcana infer conversational style (non-verbals) from text.
- Pricing: Mist v3 $0.03/1K chars ($30/1M); Coda $0.05/1K ($50/1M) (pricing page also inconsistently says "/minute"). Free 800 min.
- Self-host / on-prem: YES — Coda and Mist on-prem (Docker Compose / Kubernetes), VPC; Arcana v3 "100+ concurrent generations per machine" on-prem. No open weights.
- Docs: https://docs.rime.ai/docs/models ; https://docs.rime.ai/api-reference/models ; https://www.rime.ai/pricing
- Engineering blog: https://www.rime.ai/resources/arcana-v3 ; https://rime.ai/resources/rime-together-ai-better-voice-agents ; https://www.together.ai/blog/rime-arcana-v3-turbo-and-rime-arcana-v3-now-available-on-together-ai
- Papers: none.
- Independent benchmarks: AA — Coda 1055, Arcana v3 1000, Mist V2 908. Not on TTS Arena V2.

### Hume AI — USA (New York)
- Flagship model(s) + tiers: **Octave 2** (Oct 2025 launch; still labelled "preview" in some docs) and Octave 1; EVI (empathic voice interface, speech-to-speech; EVI 4 mini). Open-source **TADA** (1B English, 3B multilingual; Mar 2026).
- Architecture: Octave — "the first text-to-speech system built on LLM intelligence"; Octave 2 launch: a native **speech-language model** with new inference stack built with SambaNova; infers prosody from text semantics. Tokenizer/params not disclosed. TADA (open, disclosed): Llama-based LM; Text-Acoustic Dual Alignment — one AR step per text token, encoder-aligner in, **flow-matching head** out conditioned on LLM hidden states; 2–3 acoustic frames/s (vs 12.5–75 tokens/s elsewhere); RTF 0.09; one-to-one text↔audio mapping so it "cannot skip or hallucinate by construction" [vendor claim: "zero hallucinations" on 1000+ LibriTTS-R samples at CER<0.15]. Hume does NOT state Octave uses TADA.
- Streaming: yes — HTTP streaming (JSON or file) and bidirectional WebSocket ("send text incrementally and receive audio continuously").
- Reported latency: docs: Octave 2 "model latency of approximately 100ms", Octave 1 ~200 ms (model-only). Launch post: "under 200ms" / "40% faster" than Octave 1.
- Languages: Octave 2 — 11: English, Japanese, Korean, Spanish, French, Portuguese, Italian, German, Russian, **Hindi**, Arabic. Octave 1 — English, Spanish. TADA 3B — English + 7 others.
- Voice cloning: "as little as 15 seconds of audio"; voice design by text prompt; Octave 2 adds voice conversion and direct phoneme editing.
- Emotion/style/speed: natural-language "acting instructions" (Octave 1; "coming soon" for Octave 2 in docs), speed; model infers emotion from text.
- Pricing: plans $0–$500/mo; overage $0.15/1K (Free/Starter) → $0.10/1K Pro → $0.05/1K Scale (= $50–150/1M chars). Launch blog: dedicated deployments "under a cent per minute". AA lists $87.5/1M.
- Self-host / on-prem / open weights: TADA open weights (MIT per secondary sources; HF: HumeAI/tada-1b, tada-3b-ml, tada-codec). Octave on-prem not advertised.
- Docs: https://dev.hume.ai/docs/text-to-speech-tts/overview ; https://www.hume.ai/pricing
- Engineering blog: https://www.hume.ai/blog/octave-2-launch ; https://www.hume.ai/blog/opensource-tada
- Papers: TADA https://arxiv.org/abs/2602.23068 ; code https://github.com/HumeAI/tada
- Independent benchmarks: AA — Octave 2 1050, Octave TTS 1028. TTS Arena V2 — Hume Octave 1525±22 (#9).

### Inworld AI — USA (Mountain View)
- Flagship model(s) + tiers: **Realtime TTS-2** (`inworld-tts-2`; research preview May 2026, GA announced 2026-08-31/09-02) and **Realtime TTS-2 Flash** (`inworld-tts-2-flash`); earlier TTS-1.5 Max / Mini, TTS-1 / TTS-1-Max.
- Architecture: TTS-1 family **disclosed in tech report**: Transformer **autoregressive SpeechLM on LLaMA backbones** (TTS-1 1.6B on 1B LLaMA; TTS-1-Max 8.8B on 8B LLaMA), neural audio codec as tokenizer, 48 kHz output; pre-training → SFT → RL alignment. TTS-2: backbone not disclosed; "closed-loop" — "conditions on prior multi-turn audio, not just the current sentence" (prior turns flow in via persistent WebSocket).
- Streaming: yes — WebSocket (bidirectional; Realtime API PCM16 24 kHz), HTTP streaming; timestamps with phonemes/visemes; backchannel fillers streamed in parallel, "anticipatory generation begins before reasoning finishes".
- Reported latency: docs — TTS-2 "100 ms", TTS-2 Flash "20 ms", both "P90 time to first audio byte, measured server-side — excludes network latency". Launch blog — "Sub-200ms median time-to-first-audio for the TTS layer alone". Third-party Coval benchmark: Flash 25 ms TTFB (per press). Modular serving blog (TTS-1 era): median ~200 ms first audio segment on B200.
- Languages: "100+"/"200+" languages; Tier 1 (15): Arabic, Chinese, Dutch, English, French, German, Hebrew, **Hindi**, Italian, Japanese, Korean, Polish, Portuguese, Russian, Spanish. Tier 2 includes Bengali, Tamil, Telugu, Marathi, Gujarati, Kannada, Malayalam, Punjabi ("results can vary more").
- Voice cloning: instant 5–15 s audio; professional (TTS-2, beta) 30+ min recommended (min ~5 min).
- Emotion/style/speed: natural-language voice direction across 8 dimensions (emotion, articulation, intonation, volume, pitch, range, speed, vocal style); inline non-verbals [laugh] [sigh] [breathe] [cough]; disfluency control; stability modes Expressive/Balanced/Stable; `deliveryMode`.
- Pricing: TTS-2 $25/1M chars (On-Demand) down to $5/1M (Enterprise); TTS-2 Flash $15/1M down to sub-$5/1M.
- Self-host / on-prem / open: TTS-1 training & modeling code open-sourced (MIT) — https://github.com/inworld-ai/tts ; model weights not released. On-prem not advertised publicly.
- Docs: https://docs.inworld.ai/docs/tts/tts ; https://docs.inworld.ai/tts/capabilities/multilingual ; https://inworld.ai/pricing ; https://inworld.ai/tts
- Engineering blog: https://inworld.ai/blog/realtime-tts-2 ; https://inworld.ai/blog/introducing-inworld-tts-1-5 ; https://inworld.ai/blog/how-we-made-state-of-the-art-speech-synthesis-scalable-with-modular ; https://inworld.ai/blog/how-to-measure-tts-latency ; https://inworld.ai/blog/tts-custom-pronunciation-timestamps-websockets
- Papers: TTS-1 Technical Report https://arxiv.org/abs/2507.21138
- Independent benchmarks: AA — Realtime TTS-2 1246 (#4), TTS-2 Flash 1210 (#8). TTS Arena V2 — Inworld TTS MAX 1558±20 (#3), Inworld TTS 1541±18 (#5), TTS 1.5 MAX 1518. Among the most consistently top-ranked vendors across both arenas.

### Speechify (SpeechifyAI API; Simba) — USA
- Flagship model(s) + tiers: **Simba 3.2** (July 2026, recommended, English only), Simba 3.0 (default, 6 languages/7 locales), legacy Simba Multilingual / Simba English (Simba 1.6; retired from API version 2026-09-21).
- Architecture: not disclosed. Simba 3.0 blog calls it "a unified architecture" for TTS/STT/S2S — no model type, params, or codec.
- Streaming: yes, "streaming-native" chunked HTTP (up to 20,000 chars/request); WebSocket not stated in fetched pages. Speech marks for word timing.
- Reported latency: realtime page "56 ms p50 first byte" (measured 2026-09-15, streaming over chunked HTTP; unclear whether client-side incl. network) [vendor claim]; Simba 3.0 blog "under 250 milliseconds"; a July-2026 50-trial streaming benchmark cited in search results reported median 428 ms — inconsistent figures, treat all as vendor/secondary.
- Languages: Simba 3.2 English only; Simba 3.0 English, German, Spanish (ES, MX), French, Italian, Brazilian Portuguese. Legacy multilingual (30+) retired. **No Indian languages in current models.**
- Voice cloning: zero-shot from 10–30 s sample (paid plans); fine-tuned voices from hours of audio (sales).
- Emotion/style/speed: SSML incl. emotion tags (supported on all Simba models).
- Pricing: dollar balance drawn down per character; plans Free → Starter $10 → Pro $99 → Scale $499 (~78M chars/mo ≈ $6.4/1M) → Enterprise. AA lists $6.6/1M — the cheapest top-10 model on AA.
- Self-host / on-prem / open weights: not advertised; voice agents enterprise-only.
- Docs: https://docs.speechify.ai/build/guides/concepts/models ; https://speechify.ai/realtime-tts ; https://speechify.ai/pricing
- Engineering blog: https://speechify.ai/blog/simba-3-2-and-the-models-endpoint ; https://speechify.com/blog/inside-simba-3-voice-model-powering-speechify/ ; https://speechify.ai/blog/simba-3-tops-artificial-analysis-tts-leaderboard
- Papers: none.
- Independent benchmarks: AA — Simba 3.2 1239 (#5), Simba 3.0 1119. Vapi "Humanness Index" also lists Simba 3.2 (https://humannessindex.vapi.ai/models/speechify-simba-3-2). Not on TTS Arena V2.

### LMNT — USA — **SHUT DOWN (do not select)**
- Status: https://www.lmnt.com/ (page title "LMNT has shut down") states "Our speech generation journey has come to an end." Shutdown date not stated on page. Docs and pricing pages now show the same notice.
- Former products: Blizzard / Aurora models, full-duplex WebSocket streaming, instant cloning (historical; not re-verifiable).
- Note: Pipecat/Vapi/Vercel integrations still reference LMNT — stale.

### Resemble AI — USA (Toronto/SF)
- Flagship model(s) + tiers: Managed API: Chatterbox HD, Chatterbox Pro (enterprise fine-tuning), Chatterbox Multilingual (Pro). Open (MIT): Chatterbox (0.5B, English), Chatterbox-Turbo (350M, English), Chatterbox-Nano (110M, CPU/on-device), Chatterbox-Multilingual V3 (0.5B, 23+ langs), Single Language Pack (6 dedicated 0.5B finetunes).
- Architecture (disclosed for open models): Llama-style token LM ("T3") predicting S3Tokenizer speech tokens → speech-token-to-mel decoder (CosyVoice-derived flow-matching) → vocoder; README credits CosyVoice, Llama 3, S3Tokenizer. Turbo "distilled the speech-token-to-mel decoder … from 10 steps to just one". CFG + `exaggeration` knob. Managed "HD" model internals not disclosed.
- Streaming: WebSocket streaming (agents) + HTTP streaming (long-form).
- Reported latency: Turbo "75ms" on GPU, "6× faster than real-time on a single GPU"; managed WebSocket "200ms TTFS"; "Sub-200ms" TTFS claim; Nano "3x faster than realtime on 8 CPU cores". [vendor claims; network not specified]
- Languages: managed platform "100 languages and regional dialects"; Chatterbox Multilingual 23: ar, da, de, el, en, es, fi, fr, he, **hi**, it, ja, ko, ms, nl, no, pl, pt, ru, sv, sw, tr, zh. Only Hindi among Indian languages.
- Voice cloning: zero-shot from "5 seconds of reference audio, no training"; professional/custom fine-tuning via Pro.
- Emotion/style/speed: `exaggeration` (emotion intensity) + `cfg_weight`; paralinguistic tags [laugh] [cough] [sigh] [whisper] etc. (Turbo); SSML on managed API.
- Pricing: not shown on fetched product page; AA lists Chatterbox HD $40/1M, Chatterbox $25/1M.
- Self-host / on-prem: YES — MIT open weights (GitHub/HF) + managed on-prem and air-gapped deployments. PerTh neural watermark built into outputs.
- Docs: https://www.resemble.ai/products/text-to-speech ; https://www.resemble.ai/chatterbox-turbo/ ; https://github.com/resemble-ai/chatterbox ; https://huggingface.co/ResembleAI/chatterbox
- Engineering blog: README/model cards are the main technical source.
- Papers: none found.
- Independent benchmarks: AA — Chatterbox HD 1098, Chatterbox 1023. TTS Arena V2 — Chatterbox 1479±19 (1,797 votes).

### Murf AI — India/USA (founded Bengaluru; US-incorporated)
- Flagship model(s) + tiers: **Falcon 2** (public GA Aug 2026; streaming, voice-agent model), Falcon (Nov 2025), **Gen2** (studio / most customizable).
- Architecture: not disclosed ("compute-efficient architecture" marketing only).
- Streaming: yes — HTTP streaming + WebSocket; 11 regional endpoints (US-East, US-West, **India**, Canada, South Korea, UAE, Japan, Australia, EU-Central, UK, São Paulo) + Global Router; "10,000+ concurrent calls".
- Reported latency: Falcon launch "55 ms" model latency (press); Falcon 2 docs "time-to-first-audio under 100ms". Murf-run benchmark via apiping.io relay from 32 edge locations, 1,500+ streaming requests/provider: Falcon 2 median TTFA 61–97 ms across regions, vs ElevenLabs Flash v2.5, Cartesia Sonic 3.5, Deepgram Aura-2, Sarvam Bulbul V3 (Sarvam tested from India only). Network-inclusive (measures DNS/TLS/TTFA) but vendor-run [vendor claim].
- Languages: "35 languages", 150+ voices, 20+ styles; multinative code-switching (e.g. Hindi–English). Indian locales in voice library: en-IN, hi-IN, hi-LATN (Hinglish), bn-IN, as-IN, gu-IN, kn-IN, ml-IN, mr-IN, or-IN, pa-IN, ta-IN, te-IN.
- Voice cloning: Instant and Professional Voice Cloning (audio requirement not stated on fetched pages).
- Emotion/style/speed: 20+ named speaking styles (e.g. Conversational), pronunciation control; speed/pitch (Gen2 most customizable).
- Pricing: Falcon 2 "1 cent per 1000 characters" (= $10/1M chars; marketing also says "1 cent per minute"). AA lists Falcon 2 $10/1M, Murf Speech Gen 2 $100/1M.
- Self-host / on-prem: on-prem deployment offered (enterprise, separate config); data residency US/EU/India/UAE/Japan/Australia. No open weights.
- Docs: https://murf.ai/api/docs/introduction/overview ; https://murf.ai/api/docs/text-to-speech-models/falcon-2 ; https://murf.ai/api/docs/voices-styles/voice-library
- Engineering blog / benchmarks: https://murf.ai/falcon ; https://murf.ai/falcon/benchmarks
- Papers: none.
- Independent benchmarks: AA — Falcon 2 1159 (#18); Murf Speech Gen 2 983. Not on TTS Arena V2.

### WellSaid Labs — USA (Seattle)
- Flagship model(s) + tiers: proprietary "Caruso" model (API + studio); 120+ voice styles.
- Architecture: not disclosed ("proprietary AI models trained on exclusive and licensed voice data").
- Streaming: yes — `/tts/stream` returns audio/mpeg stream as rendered; word-level timing.
- Reported latency: "approximately 500ms per 30 characters" (standard endpoint); "sub-600ms latency" marketing; streaming "significantly reducing TTFB" (no number).
- Languages: English focus + Cantonese, Mandarin, French, German, Italian, Japanese, Korean, Portuguese, Spanish. **No Indian languages.**
- Voice cloning: custom voices via sales engagement (studio-recorded, consented talent model).
- Emotion/style/speed: pitch, speed, pausing, pronunciation, tone controls ("respellings").
- Pricing: monthly character plans + overages (numbers not on FAQ); 2025 press: "lowest-cost API … slashes costs by 50%". Rate limit 3 req/s, 1,000 chars/request.
- Self-host / on-prem: not advertised. No open weights.
- Docs: https://docs.wellsaidlabs.com/docs/frequently-asked-questions ; https://www.wellsaid.io/products/api
- Blog: https://www.businesswire.com/news/home/20250624721617/en/WellSaid-Expands-AI-Voice-Offering-with-Lowest-Cost-API-and-Revenue-Ready-Partner-Program
- Papers: none. Independent benchmarks: not on AA or TTS Arena V2.
- Verdict for voice agents: latency profile (≈500 ms/30 chars) and language coverage make it a poor fit.

### CAMB.AI (MARS8) — USA/UAE (Dubai-founded)
- Flagship model(s) + tiers: MARS8 family (Jan 2026): **mars-flash** (600M, real-time agents), **mars-pro** (600M, expressive), **mars-instruct** (1.2B, director-style text prosody control), **mars-nano** (50M, on-device); betas mars-8.1-flash-beta / mars-8.1-pro-beta (48 kHz).
- Architecture: MARS8 technical report gives parameter counts but NOT model type/codec. Earlier generations disclosed: MARS5 (open, AR + NAR diffusion refinement) and **MARS6** (arXiv 2501.05787, "small and robust hierarchical-codec TTS", 70M). MARS8 lineage not stated.
- Streaming: not stated in fetched docs (verify).
- Reported latency: tech report — Flash "TTFB as low as 100ms", Nano "as low as 50ms", Pro "800ms-2s"; docs — mars-flash "As low as 150 ms on certain GPUs like Blackwell", mars-nano "500 ms – 2 s" (inconsistent across sources) [vendor claims].
- Languages: mars-flash / mars-pro 33; mars-instruct 142; 8.1 betas "312 languages"; marketing "150+ languages … 99% of the world's speaking population". Indian languages not enumerated in fetched pages (JS-rendered docs).
- Voice cloning: reference-audio zero-shot; report claims 0.87 speaker similarity from 2-second references (1,334 samples) [vendor].
- Emotion/style/speed: mars-instruct textual prosody descriptions; `user_instructions`, `voice_settings`, `inference_options`.
- Pricing: not found on fetched pages.
- Self-host / on-prem / open weights: MARS5 open-sourced (https://github.com/Camb-ai/MARS5-TTS); mars-nano positioned for on-device; MARS8 weights not released.
- Docs: https://docs.camb.ai/models
- Engineering blog: https://www.camb.ai/blog-post/camb-ai-unveils-mars8-the-first-family-of-tts-models ; https://www.camb.ai/blog-post/mars8-technical-report ; https://www.camb.ai/blog-post/mars8-vs-sonic-vs-elevenlabs-vs-minimax
- Papers: MARS6 https://arxiv.org/abs/2501.05787
- Independent benchmarks: not on AA fetched table or TTS Arena V2.

### Papla Media (Papla P1) — Europe (EU startup; exact HQ not re-verified) — **status uncertain**
- Flagship: Papla P1 (2025), API-only, instant cloning from ~10 s audio; "primarily trained with English audio" (P2 promised more languages).
- Architecture / latency / pricing: not disclosed on retrievable pages.
- Status check 2026-09-25: `papla.media` DNS does not resolve (ENOTFOUND); TTS Arena V2 marks Papla P1 **inactive** (Elo 1549±25, 958 votes — was top-6). Treat as unavailable until confirmed.
- Sources: https://papla.media/blog/p1 (unreachable now) ; https://huggingface.co/posts/mrfakename/885217607595675

### Gradium — France (Paris; Kyutai spin-off, founded Sept 2025, $70M seed)
- Flagship model(s) + tiers: Gradium TTS (current model released 2026-08-31; earlier "pre-2026.08" version on TTS Arena), plus STT and voice cloning in one API.
- Architecture: built on Kyutai's **Delayed Streams Modeling (DSM)** — streaming seq2seq decoder-only model with time-aligned text/audio streams and a fixed delay (https://arxiv.org/abs/2509.08753); Mimi neural codec (RVQ) referenced. Gradium publishes a codebook-depth tradeoff: 8 codebooks → 160.3 ms TTFA, 7.71x RT; 32 codebooks → 228.4 ms TTFA, 4.43x RT. (Kyutai's open DSM-TTS 1.6B is the open sibling.)
- Streaming: WebSocket-native with **connection multiplexing** across turns; full text-in/audio-out streaming (DSM is inherently streaming in text).
- Reported latency: Coval board 2026-09-08: "214 ms median perceived time to first audio", P25–P75 spread 31 ms, "0 ms leading silence" (Paris client, handshake excluded). Earlier Coval claim P50 155 ms. Pipeline: "420 to 520 ms total turn latency" STT+LLM+TTS [vendor-reported].
- Languages: English, French, Spanish, German, Portuguese with mid-sentence code-switching. **No Indian languages.**
- Voice cloning: instant from ~10 s sample; Pro cloning from M plan.
- Emotion/style/speed: not documented on fetched pages.
- Pricing: 1 credit/char (~45K chars ≈ 1 h); XS $13/225K (~$58/1M) → L $1,615/45M (~$36/1M). AA lists $47.2/1M.
- Self-host / open weights: company itself — not advertised; sibling lab Kyutai open-sources DSM TTS/STT, Moshi, Mimi (CC-BY/MIT).
- Docs / blog: https://gradium.ai/pricing ; https://gradium.ai/content/tts-latency-benchmark-2026 ; https://gradium.ai/content/best-low-latency-tts-apis-2026
- Papers: DSM https://arxiv.org/abs/2509.08753 ; Moshi/Mimi https://arxiv.org/abs/2410.00037
- Independent benchmarks: AA — Gradium TTS 1149 (#20). TTS Arena V2 — Gradium TTS (pre-2026.08) 1528±28 (#11). Coval latency board (third-party) — see above. Vapi Humanness Index lists it.

### Deepdub — Israel (Tel Aviv)
- Flagship model(s) + tiers: **Phantom X 3.2** (Sept 2026; eTTS line — TTS Arena lists "Deepdub eTTS 3.2"); earlier eTTS 2.1. Products: TTS API, Voice API for Agents, Deepdub GO (localization), Deepdub Live (real-time dubbing, 10–15 s delay).
- Architecture: not disclosed; blog describes "streaming speech generation" processing text "in parallel batches as it arrives rather than waiting for complete sentences".
- Streaming: yes (text-incremental streaming claimed); WebSocket not mentioned on fetched pages.
- Reported latency: Phantom X 3.2 "~125ms end-to-end latency" for agent deployments; Voice API page "Real-time latency (~250ms)", "Time-to-First-Audio under 250ms" [vendor claims; definitions unclear].
- Languages: "100+ languages and dialects", accent control for 130+; Indian languages not enumerated.
- Voice cloning: zero-shot from "approximately one second of reference audio" with built-in audio cleaning [vendor claim].
- Emotion/style/speed: emotion layering (joy, giggle, laughter; combinable), paralinguistics (breathing), tempo control, Key Names & Phrases pronunciation system.
- Pricing: not disclosed (free trial; enterprise sales).
- Self-host / on-prem: not advertised.
- Docs / blog: https://deepdub.ai/tts-api ; https://deepdub.ai/voice-api-for-agents ; https://deepdub.ai/post/phantom-x-3-2-studio-grade-dubbing-and-ultra-low-latency-voice-agents-for-global-enterprises
- Papers: none.
- Independent benchmarks: TTS Arena V2 — Deepdub eTTS 3.2 **1559±35 (#4, 343 votes — small sample)**. Not in AA fetched table.

### Sesame — USA (San Francisco)
- Flagship: CSM (Conversational Speech Model) powering "Maya"/"Miles" consumer agents (research preview app, mobile preview); smart eyewear "coming 2027". Open: **CSM-1B** (Apache-2.0, gated HF).
- Architecture (disclosed in research post): two-stage Llama-variant transformers — multimodal backbone over interleaved text+audio predicts codebook 0; small audio decoder with per-codebook linear heads predicts remaining RVQ codebooks; **Mimi** split-RVQ codec at 12.5 Hz (1 semantic + N−1 acoustic codebooks). Sizes: 1B+100M, 3B+250M, 8B+300M decoder. ~1M hours mostly English audio. Compute amortization: decoder trained on random 1/16 of frames.
- Streaming / latency / pricing: **no production developer API** for Sesame's production voice (homepage lists none; secondary sources say "early developer access" only). CSM-1B available via third parties (e.g. OpenRouter listing ~$7/1M chars).
- Languages: predominantly English.
- Voice cloning: context/prompt audio conditioning in CSM-1B (open model).
- Docs / research: https://www.sesame.com/research/crossing_the_uncanny_valley_of_voice ; https://github.com/SesameAILabs/csm ; https://www.sesame.com/
- Papers: none on arXiv (research blog only).
- Independent benchmarks: not on AA/TTS Arena V2 as an API.
- Verdict: architecture reference, not a procurable commercial TTS API today.

### Neuphonic — UK (London)
- Flagship: hosted API + on-device models; open **NeuTTS Air** (748M, Qwen 0.5B backbone + custom NeuCodec, Apache-2.0), NeuTTS Nano, **NeuTTS-2M** multilingual (~60M active params, CPU with 2 threads); NeuTTS Max (closed; appeared on TTS Arena).
- Architecture: speech language model (small LLM backbone predicting neural-codec tokens) — disclosed for open NeuTTS models; hosted API model internals not detailed.
- Streaming: API streaming (details not re-verified).
- Reported latency: no exact figure on homepage.
- Languages: NeuTTS-2M: English, Spanish, German, French, Japanese, Korean, Chinese; NeuTTS Air: EN/ES/DE/FR. **No Indian languages.**
- Voice cloning: instant cloning from short reference (NeuTTS Air ~3 s per model card, not re-verified).
- Pricing: not on homepage; AA lists Neuphonic TTS $20.8/1M.
- Self-host / on-prem / open weights: YES — on-device, on-prem, open weights (HF neuphonic/neutts-air; GitHub neuphonic/neutts).
- Docs: https://www.neuphonic.com/ ; https://huggingface.co/neuphonic/neutts-air ; https://github.com/neuphonic/neutts
- Independent benchmarks: AA — Neuphonic TTS 937. TTS Arena V2 — NeuTTS Max 1439±26 (inactive).

### KugelAudio — Germany (Berlin, KugelAudio GmbH)
- Flagship: hosted **kugel-3** (premium) and **kugel-2-turbo** (fast; AA also lists "Kugel 3"; search results mention "kugel-3-turbo"); STT "luchs-1". Open: **kugelaudio-0-open** (MIT).
- Architecture: open model disclosed — "hybrid Autoregressive + Diffusion architecture based on Microsoft's VibeVoice", Qwen2.5-7B backbone + diffusion head + acoustic decoder, 24 kHz; ~200K h YODAS2 data; ~19 GB VRAM, ~1.0x real-time. Hosted kugel-3 architecture not disclosed.
- Streaming: REST + WebSocket streaming ("Suited to LLM integrations where text arrives token by token"); LiveKit, Pipecat, Vapi, Cognigy integrations.
- Reported latency: pricing page — kugel-2-turbo "~40–50 ms TTFA", kugel-3 "~60–80 ms TTFA", footnote "Inference TTFA, measured server-side" (excludes network). Secondary: "39ms" for turbo.
- Languages: hosted "39 languages"; open model 23–24 European languages (quality varies). No Indian languages advertised.
- Voice cloning: yes (all hosted tiers).
- Emotion/style/speed: speed control, `<break>` tags, dictionaries, IPA (kugel-3), word timestamps.
- Pricing: kugel-2-turbo €0.035/min (~€42.42/1M chars at 825 chars/min); kugel-3 €0.07/min (~€84.85/1M).
- Self-host / on-prem: YES — Enterprise on-prem; guaranteed EU hosting / EU sovereign cloud; open weights for kugelaudio-0.
- Docs: https://docs.kugelaudio.com ; https://www.kugelaudio.com/en/pricing ; https://huggingface.co/kugelaudio/kugelaudio-0-open ; https://github.com/Kugelaudio/kugelaudio-open
- Independent benchmarks: AA — Kugel 3 933 (low). Vendor A/B: 78% win rate (339 evals) for open model [vendor].

### MiniMax (Hailuo / MiniMax Audio) — China (Shanghai)
- Flagship model(s) + tiers: **speech-2.8-hd**, **speech-2.8-turbo** (current); legacy speech-2.6-hd/turbo, speech-02-hd/turbo, speech-01. International platform platform.minimax.io; China platform minimaxi.com.
- Architecture: **disclosed (for Speech-02 generation) in tech report** — autoregressive Transformer TTS with a **learnable speaker encoder** (transcript-free reference), **Flow-VAE** decoder for quality; emotion via LoRA, text-to-voice from description, PVC via timbre-feature fine-tuning. 2.6 / 2.8 changes not documented architecturally.
- Streaming: yes — HTTP (sync, ≤10K chars), WebSocket, and **WebSocket bidirectional** ("send text character by character and let the server buffer it into sentences"); async long-form up to 1M chars.
- Reported latency: no latency figure in fetched official docs. Third-party/marketing: "sub-250ms end-to-end", "sub-300ms TTFT" (not verified on a MiniMax primary page); Turbo "2–3x faster than HD" (secondary).
- Languages: "40 languages"; `language_boost` enum includes **Hindi and Tamil** (only Indian languages; docs note speech-01/02 don't support Tamil/Persian/Filipino). Full enum: Chinese, Cantonese, English, Arabic, Russian, Spanish, French, Portuguese, German, Turkish, Dutch, Ukrainian, Vietnamese, Indonesian, Japanese, Italian, Korean, Thai, Polish, Romanian, Greek, Czech, Finnish, Hindi, Bulgarian, Danish, Hebrew, Malay, Persian, Slovak, Swedish, Croatian, Filipino, Hungarian, Norwegian, Slovenian, Catalan, Nynorsk, Tamil, Afrikaans.
- Voice cloning: Rapid Voice Cloning ($1.5/voice, charged on first use) — upload mp3/m4a/wav **10 s – 5 min**, ≤20 MB; optional prompt audio improves similarity; clones unused for 7 days deleted. Voice Design from text ($3/voice).
- Emotion/style/speed: `emotion` enum (happy, sad, angry, fearful, disgusted, surprised, calm; fluent/whisper only on 2.6), auto-emotion by default; 2.8 adds interjection/sound tags; volume/pitch/speed; timbre mixing (`timbre_weights`).
- Pricing (PAYG): speech-2.8-hd **$100/1M chars**; speech-2.8-turbo **$60/1M**; same for 2.6/02 tiers (billed in tokens≈chars).
- Self-host / on-prem / open weights: none for TTS (MiniMax self-host docs exist only for Music 3; MiniMax open-sources LLMs, not Speech).
- Docs: https://platform.minimax.io/docs/guides/models-intro ; https://platform.minimax.io/docs/api-reference/speech-t2a-http ; https://platform.minimax.io/docs/api-reference/speech-t2a-websocket-bidi ; https://platform.minimax.io/docs/guides/pricing-paygo
- Engineering blog / research: https://minimax-ai.github.io/tts_tech_report (demo page linked from paper)
- Papers: MiniMax-Speech https://arxiv.org/abs/2505.07916
- Independent benchmarks: AA — Speech 2.8 HD 1170, 2.8 Turbo 1149, 2.6 HD 1129, 2.6 Turbo 1115, Speech-02-HD 1111, 02-Turbo 1085. TTS Arena V2 — 2.8 HD 1531±31, 2.6 Turbo 1524, 2.8 Turbo 1524, 02 HD 1513, 2.6 HD 1509, 02 Turbo 1505 (MiniMax has six models in the 1505–1531 band).

### ByteDance (Seed Speech / Doubao TTS; Volcano Engine in China, BytePlus internationally) — China
- Flagship model(s) + tiers: **Seed TTS 2.0** (resource ID `seed-tts-2.0`, "Doubao TTS 2.0"), Seed TTS 1.0 (+ high-concurrency 1.0), voice replication `seed-icl-2.0` (Voice Replication 2.0). Also Doubao end-to-end realtime voice model (speech-to-speech) in China.
- Architecture: Seed-TTS research paper discloses two variants — **large AR speech-token LM + diffusion/flow decoder**, and fully **diffusion-based NAR "Seed-TTS_DiT"** (no duration predictor); RL used for robustness. Whether TTS 2.0 production = either variant is not stated. TTS 2.0 is a "conversational TTS paradigm" with a **Query-Response mechanism** ("synchronously understand both Query and Response texts") — conditions on the user's query text as context.
- Streaming: uni-directional streaming HTTP; uni- and **bi-directional streaming WebSocket** (text in / audio out; `wss://openspeech.bytedance.com/api/v3/tts/bidirection` on Volcano); PCM/OGG_OPUS/MP3; bidi supports 48/24/16/8 kHz.
- Reported latency: no official figure found in fetched docs. Third-party client README: "~750 ms end-to-end for ~2 s of speech … network dominates" (from outside China; anecdotal).
- Languages (BytePlus TTS 2.0 doc): English, Chinese, Japanese, German, French, Castilian Spanish, Mexican Spanish, Indonesian, Brazilian Portuguese, Italian, Korean, Egyptian Arabic, Filipino, Malay, Russian, Thai, Vietnamese (17). **No Indian languages.**
- Voice cloning: Voice Replication 2.0 (`seed-icl-2.0`); audio requirement not extracted.
- Emotion/style/speed: natural-language **text prompt** (emotion, tone, rate, pitch), sentence-level emotion tags, `context_texts` (e.g. "Make your tone a bit more cheerful."), `emotion_scale`.
- Pricing: not retrievable from JS-rendered BytePlus/Volcano pricing pages (not verified).
- Self-host / on-prem / open: Seed-TTS weights NOT released. ByteDance has released other open speech models (e.g. MegaTTS 3 — separate team; not verified here).
- Docs: https://docs.byteplus.com/en/docs/byteplusvoice/texttospeechv2 ; https://docs.byteplus.com/en/docs/byteplusvoice/streaming_tts ; https://www.byteplus.com/en/product/seedspeech
- Research: https://bytedancespeech.github.io/seedtts_tech_report/ (demo) ; https://seed.bytedance.com/en/
- Papers: Seed-TTS https://arxiv.org/abs/2406.02430
- Independent benchmarks: not on AA fetched table or TTS Arena V2 (under ByteDance name).

### Alibaba (Qwen / Tongyi; Alibaba Cloud Model Studio, a.k.a. Bailian/DashScope) — China
- Flagship model(s) + tiers: **qwen-audio-3.0-tts-plus** and **qwen-audio-3.0-tts-flash** (July 2026, hosted-only); qwen3-tts-flash (+ `-realtime`), qwen3-tts-instruct-flash(-realtime), qwen3-tts-vc (cloning), qwen3-tts-vd (voice design); CosyVoice v2 / v3 / v3.5 (flash/plus) hosted.
- Architecture: Qwen3-TTS **disclosed** (tech report, open Apache-2.0): **dual-track LM** for real-time synthesis + two tokenizers — 25 Hz single-codebook semantic codec with block-wise **DiT** streaming decoder, and 12.5 Hz 16-layer multi-codebook codec with lightweight causal ConvNet enabling "first-packet emission (97 ms)"; >5M hours, 10 languages. CosyVoice 2/3 (open): LLM speech-token AR + chunk-aware flow matching. Qwen-Audio-3.0-TTS internals not disclosed.
- Streaming: yes — HTTP chunked streaming (Base64 PCM) and **WebSocket realtime** with streaming text input; modes `server_commit` (server segments text) vs `commit` (client triggers).
- Reported latency: Qwen3-TTS paper — 97 ms first packet (12 Hz tokenizer, model-side). Qwen-Audio-3.0-TTS-Flash ~300 ms first packet (secondary report, not on a primary page fetched). Model Studio docs: "low first-packet latency" only.
- Languages: Qwen-Audio-3.0 — 16 languages + 20 Chinese dialect regions (secondary); Qwen3-TTS — 10 languages (zh, en, ja, ko, de, fr, ru, pt, es, it per model card); **no Indian languages** documented.
- Voice cloning: Qwen3-TTS "3-second voice cloning" (paper); qwen3-tts-vc hosted cloning; dialects only on system voices.
- Emotion/style/speed: natural-language instructions (qwen3-tts-instruct-flash; zh/en, ≤1,600 tokens); description-based voice design.
- Pricing (Model Studio International, per 10K chars): qwen-audio-3.0-tts-plus $0.20 (=$20/1M), -flash $0.15 ($15/1M); qwen3-tts-flash $0.10 ($10/1M); cosyvoice-v3-plus $0.26 ($26/1M), v3-flash $0.13 ($13/1M); Beijing: cosyvoice-v3.5-plus $0.22, v3.5-flash $0.116. AA lists Qwen-Audio-3.0-TTS-Plus $27.6/1M.
- Self-host / open weights: YES for Qwen3-TTS (models + tokenizers, Apache-2.0) and CosyVoice / Fun-CosyVoice3 (open). Qwen-Audio-3.0-TTS hosted-only.
- Docs: https://www.alibabacloud.com/help/en/model-studio/qwen-tts ; https://www.alibabacloud.com/help/en/model-studio/realtime-tts-user-guide ; https://www.alibabacloud.com/help/en/model-studio/model-pricing
- Blog: https://dev.to/lukeocodes/qwen-audio-30-tts-flash-alibaba-just-came-for-the-real-time-market-23k3 (secondary)
- Papers: Qwen3-TTS https://arxiv.org/abs/2601.15621 ; CosyVoice 2 https://arxiv.org/abs/2412.10117
- Independent benchmarks: AA — **Qwen-Audio-3.0-TTS-Plus 1259 (#3)**; Qwen3 TTS Flash 943; Qwen3 TTS 927 (big generational jump). Not on TTS Arena V2.

### Tencent Cloud TTS — China (Shenzhen)
- Flagship: Tencent Cloud Text To Speech (standard + premium timbres; enterprise custom voice); TRTC TTS (380+ preset voices per third-party SDK). June 2026: strategic partnership to offer **Inworld TTS inside Tencent RTC** console/SDK (i.e., Tencent resells a US model for realtime agents).
- Architecture: not disclosed. Streaming: TRTC TTS streaming (per SDK); WebSocket not confirmed on international page. Latency: not disclosed.
- Languages (international product page): Chinese, English, Chinese-English mixed. **No Indian languages.**
- Controls: SSML, volume, speech rate. Pricing: usage-based daily billing, rates not on product page. Self-host: not advertised.
- Docs: https://www.tencentcloud.com/products/tts ; https://trtc.io/document/68340 ; partnership: https://www.prnewswire.com/apac/news-releases/tencent-cloud-and-inworld-ai-announce-strategic-partnership-to-deliver-a-one-stop-lifelike-realtime-voice-ai-solution-302799015.html
- Papers / benchmarks: none found.

### Baidu (Baidu AI Cloud / Qianfan speech synthesis) — China (Beijing)
- Flagship: online TTS with "large-model" voices (context-aware emotion/intonation prediction, emotion parameter control), plus **offline (on-device) TTS SDK**.
- Architecture / latency / pricing: not disclosed on retrievable pages. ai.baidu.com pages were unreachable from this environment (HTTP 000); details from search snippets only.
- Languages: Mandarin, English, multiple Chinese dialects (per search snippet). No Indian languages found.
- Self-host: offline TTS SDK (on-device) — https://ai.baidu.com/tech/speech/tts_offline
- Docs: https://ai.baidu.com/tech/speech/tts_online ; https://cloud.baidu.com/product/speech/tts
- Benchmarks: none.

### iFlytek (科大讯飞 / iFLYTEK Open Platform) — China (Hefei)
- Flagship: Online TTS WebAPI (global), **超拟人语音合成 "Ultra-realistic / Super-human-like TTS"** (Spark-based, 50+ voices with breathing/pauses/emotion), SMART-TTS; Spark super-human-like interaction ("unified neural network framework for end-to-end speech modeling", interaction delay "within 0.5 seconds" — secondary report).
- Architecture: not disclosed beyond "end-to-end" framing.
- Streaming: WebSocket (`wss://tts-api-sg.xf-yun.com/v2/tts` for global); text ≤8000 bytes base64 (~2,000 Chinese chars)/request; pcm/mp3/speex; 8/16 kHz.
- Latency: not stated in API docs.
- Languages: global online TTS 30+ languages incl. Chinese, English, Japanese, Indonesian, Russian, French…; **Hindi supported (voices "abha", "mohita", both female)**. Other Indian languages not listed.
- Controls: speed/volume/pitch 0–100.
- Pricing: not retrieved. Self-host: iFlytek historically sells offline/embedded SDKs (not re-verified).
- Docs: https://global.xfyun.cn/doc/tts/online_tts/API.html ; https://www.xfyun.cn/doc/spark/super%20smart-tts.html (unreachable here) ; https://global.iflytek.com/ai-wiki/iflyteks-smart-text-to-speech-smart-tts-imbues-ai-created-voices-with-emotion/
- Benchmarks: none.

### StepFun (阶跃星辰) — China (Shanghai)
- Flagship: **StepAudio 2.5 TTS** (`step-audio-2.5-tts`, 2026; contextual TTS), Step TTS 2 (Mar 2026), StepAudio 2.5 Realtime (end-to-end speech-to-speech with roleplay RLHF, May 2026). Open: Step-Audio (TTS-3B), Step-Audio 2 mini, **Step-Audio-EditX** (open editing TTS).
- Architecture: StepAudio 2.5 TTS — "contextual understanding [integrated] into the entire speech generation pipeline"; internals not disclosed. Open Step-Audio papers describe LLM-based speech token generation (see research page).
- Streaming: WebSocket `wss://api.stepfun.ai/v1/realtime/audio` ("low-latency streaming playback").
- Latency: not disclosed.
- Languages: Chinese and English (per secondary listing; docs examples English). **No Indian languages.**
- Voice cloning: zero-shot from "3-second reference audio clip"; preview endpoint.
- Emotion/style: global `instruction` (≤200 chars natural language, e.g. "restrained sadness, no sobbing…") + inline parenthesized context per sentence.
- Pricing: StepAudio 2.5 TTS $0.85/10K chars (= **$85/1M**, secondary; matches AA $85). Step TTS 2 $40/1M (AA).
- Self-host / open: Step-Audio family open weights (GitHub stepfun-ai); 2.5 TTS hosted-only.
- Docs: https://platform.stepfun.ai/docs/en/guides/models/stepaudio-2.5-tts ; https://platform.stepfun.ai/
- Research: https://stepfun.ai/research/en/step-audio2 ; https://www.marktechpost.com/2026/05/24/stepfun-releases-stepaudio-2-5-realtime-an-end-to-end-voice-model-with-roleplay-specific-rlhf-and-paralinguistic-comprehension/
- Independent benchmarks: AA — StepAudio 2.5 TTS 1199 (#11), Step TTS 2 1130, Step Audio EditX 1095.

### Hithink (同花顺 / Hithink RoyalFlush) — China (Hangzhou) — **minimal public info**
- Only evidence: "Hithink Speech 2.6" on AA (Elo 1096, 8 voices, price N/A) and TTS Arena V2 (1504±30). No public API docs, architecture, latency, languages, or pricing found in English or via search. Treat as not procurable for an India deployment.
- Sources: https://artificialanalysis.ai/text-to-speech/leaderboard/provider-voice ; TTS Arena V2 JSON.

### Mobvoi (出门问问) — China (Beijing)
- Flagship: TTS + voice clone API on the "Sequence Monkey" (序列猴子) open platform; consumer 魔音工坊 dubbing app. Official MCP server (mobvoi-tts-mcp).
- Architecture / latency / languages / pricing: not disclosed in retrievable sources (Chinese-focused). Voice clone from URL/local audio returns speaker ID; speed/volume params.
- Self-host: embedded Linux/Android/iOS Chinese speech SDK historically (https://github.com/mobvoi/speech_sdk).
- Sources: https://glama.ai/mcp/servers/@mobvoi/mobvoi-tts-mcp ; https://context7.com/websites/openapi_mobvoi
- Benchmarks: none. Not relevant for Indian languages.

### Typecast (Neosapience) — South Korea (Seoul)
- Flagship: **SSFM 3.0** (`ssfm-v30`, Jan 2026; conversational API model), SSFM 2.x; 500+ voices.
- Architecture: not disclosed (acronym SSFM not expanded in fetched pages).
- Streaming: yes — real-time chunked audio streaming; TTS-with-timestamps endpoint; Pipecat integration.
- Reported latency: no figure published.
- Languages: ssfm-v30 **37** (ISO 639-3): Arabic, **Bengali**, Bulgarian, Czech, Danish, German, Greek, English, Finnish, French, **Hindi**, Indonesian, Italian, Japanese, Korean, Malay, Min Nan, Dutch, Norwegian, **Punjabi**, Polish, Portuguese, Romanian, Russian, Slovak, Spanish, Swedish, **Tamil**, Tagalog, Thai, Turkish, Ukrainian, Vietnamese, …; auto-detect if omitted.
- Voice cloning: separate product (not tied to SSFM 3.0 in fetched pages).
- Emotion/style: `prompt` with emotion presets (normal/happy/sad/angry/whisper/toneup/tonedown) + intensity 0.0–2.0, or "smart" context-inferred emotion; speed, pitch.
- Pricing: not captured. Self-host: not advertised.
- Docs: https://typecast.ai/docs/api-reference/text-to-speech/text-to-speech-with-timestamps ; https://typecast.ai/developers/api/
- Blog: https://typecast.ai/learn/text-to-voice-ai-api-ssfm-3-0/ (2026-01-21)
- Independent benchmarks: TTS Arena V2 — Typecast SSFM 3.0 1512±30 (#25). Not on AA fetched table.

### Supertone (HYBE subsidiary) — South Korea (Seoul) — **API being discontinued**
- Flagship: Supertone API (Supertonic 3 + preset/cloned voices), Supertone Play; open **Supertonic 3** (Apr 2026; ~99M params, ONNX, 44.1 kHz, 31 languages incl. **Hindi**; "167x faster than real-time on M4 Pro" [vendor]).
- Architecture (disclosed): SupertonicTTS — speech autoencoder (continuous latents) + **flow-matching** text-to-latent module + utterance-level duration predictor; character-level input with cross-attention alignment (no G2P); ConvNeXt blocks.
- Status: secondary sources report Supertone API **discontinued 2026-08-31** (new sign-ups ended 2026-07-23); the Supertonic GitHub repo is now under `supertone-oss-archive` with "No updates, bug fixes, security patches, or support". Primary discontinuation notice page returned 404 on fetch.
- Docs / code: https://github.com/supertone-inc/supertonic (→ supertone-oss-archive) ; https://huggingface.co/supertone-oss-archive/supertonic-3 ; https://www.supertone.ai/en/work/unlimited-on-device-tts-supertonic
- Paper: https://arxiv.org/abs/2503.23108
- Relevance: on-device fallback reference only; not a supported commercial API.

### NAVER Cloud (CLOVA Voice) — South Korea (Seongnam)
- Flagship: CLOVA Voice (merged CLOVA Speech Synthesis + CLOVA Premium Voice), ~100 voices; HyperCLOVA X-based voice tech announced (LLM contextual understanding for prosody/emotion).
- Architecture / latency: not disclosed. Streaming: not stated.
- Languages: Korean, English, Japanese, Chinese, Spanish, others. **No Indian languages.**
- Controls: volume, speed, pitch, emotion (per voice). Pricing: on NCP (not captured).
- Docs: https://api.ncloud-docs.com/docs/en/ai-naver-clovavoice-ttspremium ; https://guide.ncloud-docs.com/docs/en/clovavoice-overview ; https://www.ncloud.com/product/aiService/clovaVoice
- Benchmarks: none.

---
## INDIA

### Sarvam AI (Bulbul) — India (Bengaluru)
- Flagship model(s) + tiers: **bulbul:v3** (launched 2026-02-05; current per docs and API product page), bulbul:v2 (legacy). A secondary outlet (AlphaSignal, 2026-07-30) reports a "Bulbul V4" with wider emotion range and sub-250 ms streaming — **not confirmed on Sarvam primary pages fetched 2026-09-25** (docs list only v3/v2).
- Architecture: "Built on [an] LLM to analyze text and infer the prosodic elements … emphasis, pauses, tone, and pacing"; otherwise not disclosed (no params, codec, or paper).
- Streaming: yes — WebSocket and HTTP streaming (both capped at 24 kHz; 32/44.1/48 kHz REST-only on v3); LiveKit and Pipecat plugins.
- Reported latency: API page "Sub-250ms first byte with WebSocket streaming" [vendor claim; network not specified]. Search snippet mentions "<200ms TTFB" (not on fetched primary page). Murf's benchmark tested Bulbul V3 from India only (see Murf).
- Languages: **11** — Hindi, Bengali, Tamil, Telugu, Gujarati, Kannada, Malayalam, Marathi, Punjabi, Odia, English (all -IN). Blog: "will soon expand to support 22 Indian languages" (i.e., all 8th-Schedule languages; not yet live per docs). Code-mixing, Romanized text, numerics, Indian names emphasized; 8 kHz telephony output.
- Voice cloning: "Consent-based voice cloning with built-in safeguards for high-volume enterprise use cases" (enterprise); separate Voice Cloning API rate limits exist. Audio requirement not disclosed.
- Emotion/style/speed: pace 0.5–2.0 (v3); v2 had pitch/loudness; temperature/expressiveness; 35+ professional voice-artist voices.
- Pricing: **₹30 per 10,000 characters** (≈ ₹3,000/1M ≈ US$34/1M at ~₹88/$ — conversion approximate); ₹100 free credits; Pro ₹10,000 / Business ₹50,000 plans.
- Self-host / on-prem / open weights: not advertised for Bulbul (Sarvam open-sources some LLMs; not TTS as of this check).
- Docs: https://docs.sarvam.ai/api-reference-docs/getting-started/models/bulbul ; https://docs.sarvam.ai/api-reference-docs/getting-started/pricing ; https://www.sarvam.ai/apis/text-to-speech
- Engineering blog: https://www.sarvam.ai/blogs/bulbul-v3 ; https://www.sarvam.ai/blogs/blog-bulbul
- Papers: none.
- Independent benchmarks: Vendor-commissioned blind A/B by Josh Talks (~2,000 votes/language, 11 languages, 500+ annotators): Bulbul V3 preferred over Cartesia Sonic-3, ElevenLabs v3 alpha and Flash v2.5 (full-band and 8 kHz) [vendor-commissioned]. CER eval auto-judged by Gemini 2.5 Pro [vendor]. Not on AA or TTS Arena V2.

### Smallest.ai (Waves; Lightning TTS) — India/USA (Bengaluru + San Francisco)
- Flagship model(s) + tiers: **Lightning v3.1 Pro** (44.1 kHz premium voice pool on dedicated capacity), **Lightning v3.1** (standard), older Lightning v2/v3, original Lightning (v1). Platform renamed from "Waves" docs to docs.smallest.ai; also Pulse STT and Atoms agents.
- Architecture: original Lightning blog — **non-autoregressive** model, "generates 10 seconds of … audio in just 100 milliseconds" (RTF 0.01), phoneme input, "Style Diffusor" for reference-audio style matching, quantization + distillation, <1 GB VRAM. v3.x architecture not disclosed.
- Streaming: HTTP, SSE, and WebSocket; geo-routed servers US (Oregon) and **India (Hyderabad)**.
- Reported latency: v3.1 / v3.1 Pro "200ms" TTFB "at 40 concurrent requests (within same AWS region; client-to-server round-trip adds additional time)" — i.e. near-server measurement under load. Original Lightning "sub-100ms" [vendor].
- Languages: v3.1 Pro — English + Hindi with code-switching (lang "hi" = Indian-accented English + Hindi), plus 27 others incl. **9 Indian: Marathi, Tamil, Malayalam, Telugu, Kannada, Punjabi, Bengali, Odia, Gujarati**; 8 Asian/Middle-Eastern; 10 European.
- Voice cloning: yes — voice-cloning API with `model: lightning-v3.1-pro`; audio requirement not stated on fetched page.
- Emotion/style/speed: speed; style via reference audio (v1); Indian Pro voices (meher, rhea, aviraj…).
- Pricing: v3.1 Pro "~$0.195/10K characters" (≈ **$19.5/1M**, Standard plan); AA lists Lightning v3.1 at $25/1M.
- Self-host / on-prem: original Lightning marketed as able to run on laptops/mobile/RPi; on-prem not stated on current model card (enterprise likely — not verified).
- Docs: https://docs.smallest.ai/models/model-cards/text-to-speech/lightning-v-3-1-pro ; https://docs.smallest.ai/models/model-cards/text-to-speech/lightning-v-3-1 ; https://docs.smallest.ai/models/documentation/text-to-speech-lightning/overview
- Engineering blog: https://smallest.ai/blog/lightning-fastest-text-to-speech-model-by-smallestai (original Lightning; page date unreliable)
- Papers: none.
- Independent benchmarks: AA — **Lightning V3.1 Pro 1174 (#14)**, Lightning v3.1 1020. TTS Arena V2 — **Lightning v3.1 Pro 1534±31 (#8)**. Vapi Humanness Index lists v3.1. Best-ranked India-built TTS on both public arenas.

### Gnani.ai (Inya VoiceOS; Vachana TTS / Timbre) — India (Bengaluru)
- Flagship model(s) + tiers: **Vachana TTS** (launched 2026-02-19 under the IndiaAI Mission; part of "Inya VoiceOS", described as India's first 5B-parameter voice-to-voice foundation model); TTS API page calls the product "Timbre v2.5" with API model id `vachana-voice-v3`.
- Architecture: not disclosed (only "foundational TTS", within 5B voice-to-voice VoiceOS; proprietary, "no third-party models").
- Streaming: yes — WebSocket streaming ("6 chunks per second"); real-time and batch modes; built for low-bandwidth / high-concurrency telephony.
- Reported latency: "P95 latency - 242 ms" for telephony audio, "first byte in <250ms" via WebSocket [vendor claim; measurement location not stated].
- Languages: Vachana TTS launch — **12**: Hindi, Bengali, Tamil, Telugu, Kannada, Malayalam, Gujarati, Marathi, Punjabi, Odia, Assamese, Indian English. TTS API page lists 10 (no Odia/Assamese) — discrepancy.
- Voice cloning: zero-shot with "less than 10 seconds of reference audio", cross-lingual cloning.
- Emotion/style/speed: not detailed.
- Quality claims: MOS 4.23 (on 8 kHz telephony audio), CER <0.6% [vendor].
- Pricing: not disclosed; launch offered "100,000 free minutes for early adopters".
- Self-host / on-prem: **yes — on-prem for regulated sectors**; trained and served in Indian data centres (data localization). Open weights: none found.
- Docs / blog: https://www.gnani.ai/text-to-speech-api ; https://www.gnani.ai/ ; press https://analyticsindiamag.com/ai-news/gnaniai-unveils-vachana-tts-zero-shot-voice-cloning-model-for-12-indian-languages ; https://www.business-standard.com/technology/tech-news/gnani-ai-expands-inya-voiceos-capabilities-with-two-new-speech-models-126021900332_1.html
- Papers: none. Independent benchmarks: none found (not on AA/TTS Arena V2).

### Krutrim (Ola; Krutrim Cloud "Bhashik" / LanguageLabs) — India (Bengaluru)
- Flagship: **Bhashik** Indic speech+text model; TTS via Krutrim Cloud LanguageLabs API (`POST https://cloud.olakrutrim.com/api/v1/languagelabs/tts`), plus text→translate→speech (`tts_trans`) and speech-to-speech translation.
- Architecture: not disclosed.
- Streaming: **no** — API returns a download URL for a generated audio file (batch/non-streaming per OpenAPI spec). Not suitable for low-latency agents as documented.
- Latency: not disclosed.
- Languages (TTS enum): **9** — English, Gujarati, Bengali, Hindi, Kannada, Malayalam, Marathi, Tamil, Telugu (marketing claims all 22 scheduled languages for the broader platform).
- Voices / controls: only `input_speaker` = female | male; no emotion/speed params.
- Voice cloning: none.
- Pricing: INR billing on Krutrim Cloud; TTS rate not found.
- Self-host / open: Krutrim open-sourced several models (Feb 2025 per secondary); Bhashik TTS weights not confirmed.
- Docs: https://docs.cloud.olakrutrim.com/api-references/bhashik-speech-api ; https://docs.cloud.olakrutrim.com/basics/ai-solutions/bhashik ; https://www.olakrutrim.com/language-hub
- Benchmarks: none.

### Reverie Language Technologies — India (Bengaluru)
- Flagship: Reverie TTS API (Indic voices, male/female variants per language e.g. `hi_male`, `hi_female_3`).
- Architecture: not disclosed.
- Streaming: Python SDK `tts_streaming()` chunks large texts (client-side chunking; server true streaming not confirmed).
- Latency: not disclosed.
- Languages: **11 Indic + English** — Hindi, Bengali, Kannada, Malayalam, Tamil, Telugu, Gujarati, Odia, Assamese, Marathi, Punjabi.
- Controls: speed 0.5–1.5, pitch −3…+3 semitones, sample rate; WAV/MP3.
- Voice cloning: not offered in docs. Pricing: not on docs. On-prem: Reverie historically sells enterprise/on-prem language stacks (not verified here).
- Docs: https://docs.reverieinc.com/endpoints/text-to-speech ; https://reverieinc.com/developers/text-to-speech-api/ ; SDK https://github.com/reverieinc/python-sdk
- Benchmarks: none.

### Dubverse (NeoDub) — India (Gurugram)
- Flagship: **NeoDub** TTS (v2.5 production as of Feb 2024) behind Dubverse dubbing platform + TTS API.
- Architecture (disclosed in engineering blog): **TalkNet2-based** non-autoregressive pipeline — duration predictor + pitch predictor + mel generator (1D depthwise-separable convs) → pre-trained **HiFi-GAN** vocoder; eSpeak-ng phonemizer; trained partly on IIT Madras open Indic datasets; "11x RTF" on a single T4 with 4 workers. (Older-generation design vs 2026 LLM-based TTS.)
- Streaming: Aug 2024 launch post says "soon adding streaming support" — current status not verified.
- Reported latency: "average latency of just 308ms for short-form text"; long-form "16.9 times faster than real-time" [vendor, 2024].
- Languages: 10 Indian — Hindi, Bengali, Telugu, Tamil, Marathi, Gujarati, Kannada, Malayalam, Punjabi, Odia (+ English); 30 speakers.
- Voice cloning: cross-lingual voice cloning (per NeoDub blog).
- Pricing: platform plans (Pro $18/mo, Supreme $30/mo per secondary Aug-2026 snapshot); API rate not found.
- Docs / blog: https://docs.dubverse.ai/api-references/text-to-speech ; https://dubverse.ai/api/ ; https://dubverse.ai/blog/launch-low-latency-ai-voices-for-a-fast-growing-india/ ; https://black.dubverse.ai/p/research-to-production-neodub
- Benchmarks: vendor claim "80% of users prefer our voices" vs Google/Azure.

### CoRover.ai (BharatGPT) — India (Bengaluru)
- Flagship: BharatGPT conversational platform with STT/TTS components; voice modality in "12+"/"14+" Indian languages, text in 22.
- Architecture / latency / TTS model identity / pricing: **not disclosed** — TTS is a platform component, not documented as a standalone model API; unclear if in-house or third-party TTS.
- Positioning: sovereign/data-in-India, enterprise & government deployments.
- Sources: https://corover.ai/bharatgpt/ ; https://bharatgpt.ai/
- Verdict: not evaluable as a TTS provider from public information.

### Bhashini (MeitY, Government of India — Digital India Bhashini Division) — India
- What it exposes: ULCA-compliant inference APIs (pipeline config + compute calls; served via the open-source **Dhruva** platform) for ASR, NMT, TTS, transliteration, OCR. Free for registered users (government DPI).
- TTS models listed: **IIT Madras** `Bhashini/IITM/TTS` (23 languages incl. Assamese, Bengali, English, Hindi, Kannada, Malayalam, Marathi, Odia, Punjabi, Sanskrit, Tamil, Telugu…); **AI4Bharat** models grouped Dravidian (ml, kn, ta, te), Indo-Aryan (hi, mr, as, bn, gu, or, raj, pa), misc (en, mni, brx); **IISc** `Bhashini/IISC/TTS` (11 languages + Sourashtra); **Bodhan.AI** `bhashini/bodhan/indic-tts` (19 languages).
- Architecture: underlying models are mostly open academic systems (e.g. AI4Bharat Indic-TTS: FastPitch + HiFi-GAN; IndicF5 / Indic Parler-TTS from AI4Bharat are open) — which exact checkpoint serves each endpoint is not stated in the Bhashini docs.
- Streaming / latency / SLAs: not documented in the model list; Bhashini also exposes WebSocket streaming for ASR (not verified for TTS).
- Voice cloning / emotion: not offered via API docs.
- Docs: https://dibd-bhashini.gitbook.io/bhashini-apis/available-models-for-usage ; https://bhashini.gitbook.io/bhashini-apis ; ULCA https://github.com/bhashini-dibd/ulca ; AI4Bharat Indic-TTS https://github.com/AI4Bharat/Indic-TTS
- Relevance: widest scheduled-language coverage (incl. low-resource: Bodo, Manipuri, Sanskrit, Rajasthani, Sourashtra) at zero cost; quality/latency not competitive with commercial LLM-TTS per public evidence, and no SLA.

---
## OTHER SIGNIFICANT PROVIDERS FOUND DURING RESEARCH

### Soniox (TTS Real-Time v2) — USA/Slovenia
- Model: `tts-rt-v2` (launched 2026-08-11); single model for narration + agents; available US/EU/Japan regions.
- Architecture: "a new model architecture, a new audio codec, and an extremely efficient inference engine … developed in-house from scratch" — not further disclosed.
- Streaming: text-in streaming ("start playback while text is still streaming"; synthesis starts "from the first few words"); LiveKit plugin.
- Latency: "sub-200ms" per press coverage (not re-found on primary blog text).
- Languages: 60+ with mid-utterance switching; Indian: **Hindi, Malayalam, Gujarati, Kannada, Marathi, Punjabi, Tamil, Telugu, Urdu** (blog list; Bengali/Odia not seen).
- Cloning: "from seconds of audio", denoises casual phone recordings. Expressive control, character-level timing.
- Pricing: **"$0.70 per generated hour"** (vendor) — AA normalizes to $14.2/1M chars.
- Docs/blog: https://soniox.com/blog/soniox-tts-v2 ; https://soniox.com/docs/tts/models ; https://soniox.com/docs/tts/concepts/supported-languages
- Benchmarks: AA — Soniox TTS Real-Time v2 1173 (#15).

### Mistral AI (Voxtral TTS) — France
- Model: Voxtral-4B-TTS-2603 (2026-03-26); API + **open weights (CC BY-NC 4.0)** on HF; vLLM-Omni serving.
- Architecture: 4B-parameter model (details in model card; not re-verified here). "Voice-as-an-instruction": prosody/emotion copied from 2–3 s reference audio, no tags.
- Latency: docs "approximately 90ms" processing; end-to-end API ~0.8 s (PCM) / ~3 s (MP3) per docs; press "70 ms model latency, RTF ~9.7x".
- Languages: 9 — English, French, Spanish, Portuguese, Italian, Dutch, German, **Hindi**, Arabic; cross-lingual cloning, code-mixing.
- Pricing: $0.016/1K chars (**$16/1M**) (secondary; AA also $16).
- Docs: https://docs.mistral.ai/capabilities/audio/text_to_speech ; press https://www.marktechpost.com/2026/03/28/mistral-ai-releases-voxtral-tts-a-4b-open-weight-streaming-speech-model-for-low-latency-multilingual-voice-generation/
- Benchmarks: AA — Voxtral TTS 1078.

### NVIDIA (Riva / Speech NIM — Magpie TTS Multilingual) — USA — self-hostable reference
- Model: Magpie TTS Multilingual (357M/364M params; v2602 added Hindi + Japanese, Mar 2026); deployed as NVIDIA Speech NIM containers; open weights under NVIDIA Open Model License.
- Architecture (disclosed): codec-token model with **frame stacking** (decoder emits 2 audio frames/step) + **local transformer** for intra-frame codebook dependencies.
- Latency (vendor, self-hosted, model-side): TTFA 1-stream B200 32 ms / H100 47 ms / A100 79 ms; 64 streams B200 239 ms / H100 275 ms / A100 395 ms; B200 320x real-time at 64 streams.
- Languages: 12 — en, es, fr, de, it, vi, zh, **hi**, ja, ar, ko, pt-BR (5 English speaker voices; M/F per language).
- Streaming: Riva streaming gRPC API, barge-in support.
- Docs/blog: https://huggingface.co/blog/nvidia/magpie-tts-multilingual-voice-agents (2026-08-10) ; https://huggingface.co/nvidia/magpie_tts_multilingual_357m ; https://docs.nvidia.com/nim/riva/tts/latest/performance.html
- Benchmarks: AA — Magpie-Multilingual 357M 1063; TTS Arena V2 — Magpie Multilingual 1406 (inactive).

### Maya Research (Veena / VeenaMAX / Maya1 / Maya 2) — India (Bengaluru)
- Models: **Veena** (open, 3B Llama-based AR transformer → **SNAC** codec tokens, 24 kHz; Hindi + English + Hinglish; 4 speakers; "sub-80 ms on high-end GPUs" with 4-bit quant [vendor]); VeenaMAX (hosted, Hindi Devanagari + Roman, English, Hinglish, streaming/non-streaming, domain text-normalization); Maya1 (open, expressive English); Maya 2 Flash / Maya 2 Global (on AA, price N/A).
- API: via third parties (e.g. Segmind serverless) — first-party API/pricing not verified.
- Sources: https://huggingface.co/maya-research/Veena ; https://www.segmind.com/models/veena-max-tts ; https://www.firstlinemodel.com/
- Benchmarks: AA — Maya 2 Flash 1067, Maya 2 Global 1047, Maya1 1044. TTS Arena V2 — Maya 1 1410, Veena 1363 (both inactive).

### Leaderboard-only entrants (insufficient primary info gathered; note for completeness)
- **async (CastleFlow v1.0 / Async Flash v1.5 / Async Pro)** — TTS Arena V2 #2 (1559±20, now inactive), AA Async Flash v1.5 1130 ($10.1/1M). https://async.ai/
- **VUI Labs "Luna TTS"** — AA 1229 (#7, $15/1M). Fluxions "Vui" open model on TTS Arena (Coval board lists Fluxions vui P50 TTFA 51 ms per Gradium's summary).
- **BreezeBlue "Breeze TTS 2"** — AA 1205 (#9, $34/1M).
- **Fish Audio (S2.1 Pro / S2 Pro / OpenAudio S1)** — AA 1140 / 1122 / 1077 ($15/1M); TTS Arena V2 OpenAudio S2 1525, S1 1508. Commercial API + open S1-mini weights.
- **"SpaceXAI TTS"** (xAI) — AA 1130 ($15/1M).
- **Xiaomi MiMo-V2.5-TTS** — AA 1049. **Krafton Raon SpeechLM** — AA 1002. **Boson AI Higgs Audio V3** — AA 1032.
- **Stealth "Aurora" / "star-june-2026" / "U2-TTS" / "Vocu V3.0"** — top of TTS Arena V2 (1548–1580) with undisclosed owners.

---
## Summary

**Status changes you must know before shortlisting.** PlayHT/PlayAI shut down (Meta acqui-hire, terminated 2025-12-31). LMNT shut down (lmnt.com shows a shutdown notice). Supertone API reportedly discontinued 2026-08-31, and its open Supertonic repo is archived. Papla's domain no longer resolves, and TTS Arena marks Papla P1 inactive. Deepgram's new Flux TTS is English-only at GA.

**Who discloses architecture.**
- Disclosed through a paper, tech report, docs or open weights:
  - Amazon Polly Generative: a billion-parameter transformer that emits speech codes, followed by a convolutional streaming decoder.
  - Inworld TTS-1: an AR SpeechLM on LLaMA 1B/8B.
  - MiniMax: an AR Transformer with a learnable speaker encoder and a Flow-VAE.
  - ByteDance Seed-TTS: an AR LM with a diffusion decoder, or a fully diffusion DiT.
  - Alibaba Qwen3-TTS: a dual-track LM with a 12.5 Hz multi-codebook tokenizer.
  - Deepgram Flux TTS: a Mamba SSM backbone.
  - Cartesia Sonic (2024): an SSM.
  - Gradium: Kyutai DSM with the Mimi codec.
  - Sesame CSM: a Llama backbone plus a Mimi RVQ decoder.
  - Hume TADA: an LLM with a flow-matching head (open). Octave is only described as a "speech-LM".
  - Resemble Chatterbox: a Llama token LM, S3 tokens and a flow-matching decoder (open).
  - NVIDIA Magpie: codec tokens with frame stacking and a local transformer.
  - SupertonicTTS: flow matching over autoencoder latents.
  - Smallest Lightning v1 (NAR), Dubverse NeoDub (TalkNet2 + HiFi-GAN), Camb MARS6 (paper).
  - KugelAudio open model: VibeVoice-style AR + diffusion.
- Partially disclosed:
  - Rime Coda: "LLM backbone … full-duplex data".
  - Sarvam Bulbul: "LLM-based prosody".
  - Azure Dragon HD: sampling params (temperature/top-k/cfg_scale) suggest a sampled token model, but nothing is stated.
  - Inworld TTS-2: multi-turn audio conditioning.
  - ByteDance TTS 2.0: a Query-Response context mechanism.
- Not disclosed: ElevenLabs, OpenAI, Google (Gemini TTS / Chirp 3 HD), Speechify, Murf, Gnani, WellSaid, Deepdub, Typecast, Naver, Tencent, Baidu, iFlytek, Soniox, Cartesia Sonic 3.x (the current generation is "rebuilt from the ground up" with no details).

**Indian-language options.** Counts below cover Indian languages other than Indian English unless noted.
- India-built, Indic-first:
  - **Sarvam Bulbul v3**: 10 Indic + en-IN. WebSocket, <250 ms first-byte claim, ₹30 per 10K chars.
  - **Smallest Lightning v3.1 Pro**: Hindi plus 9 Indian languages. Hyderabad region, 200 ms TTFB at 40 concurrent requests, ~$19.5/1M. It is the top-ranked Indian model on both public arenas.
  - **Gnani Vachana/Timbre**: 11 Indic + en-IN. P95 242 ms on telephony audio, **on-prem offered**, data trained and served in India.
  - **Murf Falcon 2**: 12 Indian locales, plus Hinglish and en-IN. India region endpoint, ~$10/1M, on-prem offered.
  - **Reverie** (11 + English) and **Dubverse** (10; older NAR tech). Neither has published latency; Dubverse's figure is from 2024.
  - **Krutrim Bhashik**: 8 Indic + English. File-URL output only, no streaming.
  - **Bhashini**: IITM / AI4Bharat / IISc / Bodhan TTS covering 22+ languages, including low-resource ones. Free, with no SLA and no documented streaming.
  - **Maya Research Veena**: Hindi/Hinglish, open.
- Global vendors with broad Indic coverage:
  - **Google Gemini 3.8 Flash TTS**: 18 Indian languages, including Bhojpuri, Awadhi, Santali, Manipuri and Kashmiri.
  - **Google Chirp 3 HD**: 10 -IN locales.
  - **Azure**: 13 Indian locales + en-IN. Neural voices can run in on-prem **containers**; HD voices are cloud-only.
  - **ElevenLabs v3 / v3 Conversational**: 13 Indian languages. Flash v2.5 covers only Hindi and Tamil.
  - **Cartesia Sonic 3.6**: 11 Indic, with Hinglish code-switching.
  - **Inworld TTS-2**: Hindi is Tier 1; 8 others are Tier 2.
  - **Soniox v2**: 9 Indian languages.
  - **Typecast SSFM 3.0**: Hindi, Bengali, Punjabi, Tamil.
- Hindi-only or Hindi + Tamil: MiniMax (hi, ta), Rime Arcana v3 (hi, ta), Hume Octave 2, Mistral Voxtral, NVIDIA Magpie (self-host), Resemble Chatterbox Multilingual, iFlytek, OpenAI (Whisper-list languages, "optimized for English").
- No Indian languages: Deepgram, Speechify, WellSaid, Gradium, KugelAudio, Neuphonic, ByteDance Seed TTS 2.0, Alibaba Qwen, Tencent, Naver.

**Lowest verified latencies (vendor-published; the measurement basis matters).**
- Server-side or model-only TTFA:
  - Inworld TTS-2 Flash: **20 ms P90**. Inworld TTS-2: 100 ms P90. Both server-side, network excluded.
  - NVIDIA Magpie (self-hosted, 1 stream): **32 ms on B200**, 47 ms on H100. It rises to 239 ms at 64 streams.
  - Rime Mist v3: **~37 ms P50**. Rime Coda: sub-100 ms model latency, plus 25–50 ms network.
  - KugelAudio kugel-2-turbo: ~40–50 ms. kugel-3: ~60–80 ms. Both server-side.
  - Speechify: 56 ms p50 first byte.
  - ElevenLabs Flash v2.5: ~75 ms, excluding app and network. v3 Conversational: ~280 ms.
  - Resemble Chatterbox Turbo: 75 ms on GPU.
  - Deepgram Flux TTS: "as low as 80 ms". Aura-2: ~90 ms steady-state, p95 <200 ms.
  - Cartesia Sonic 3.6: "under 90 ms".
  - Hume Octave 2: ~100 ms model latency.
  - Qwen3-TTS paper: 97 ms first packet.
- Network-inclusive:
  - Murf's own geo-distributed test: Falcon 2 median TTFA of **61–97 ms** across 32 edge locations. This is vendor-run.
  - Gradium on the third-party Coval board: 214 ms median perceived TTFA with 0 ms leading silence.
- For India specifically, the verified Indic figures are all around 200–250 ms (Sarvam, Smallest, Gnani). The one exception is Murf's vendor-run test, which puts Falcon 2 under 100 ms.
- No independent India-hosted latency benchmark was found. You would need to run your own measurement from an Indian PoP.

**Independent quality signal.**
- Artificial Analysis Elo: Cartesia Sonic 3.6 (1279) > Gemini 3.8 Flash TTS (1265) > Qwen-Audio-3.0-TTS-Plus (1259) > Inworld Realtime TTS-2 (1246) > Speechify Simba 3.2 (1239).
- TTS Arena V2 top-named: Inworld TTS MAX (1558), Deepdub eTTS 3.2 (1559, small sample), Smallest Lightning v3.1 Pro (1534), Hume Octave (1525), MiniMax 2.8 HD (1531).
- Neither arena measures Indic-language quality.
