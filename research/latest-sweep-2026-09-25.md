# Latest sweep — TTS models on Hugging Face created 2026-09-18 .. 2026-09-25
Method: HF API, pipeline_tag text-to-speech + text-to-audio, sorted by createdAt and trendingScore, authenticated.
Result: no new major-lab TTS release since the 2026-09-24 gap-fill. Mostly GGUF/CoreML/LiteRT conversions,
music models (YuE2, MiniMax-Music3, SynapseMusic), and community fine-tunes. Two Indic items matter:

## 1. Indus-Labs/indus-pocket-tts  (created 2026-09-25)  — WORKED EXAMPLE OF THE "PRESET VOICE" CASE
https://huggingface.co/Indus-Labs/indus-pocket-tts
- Licence: weights CC-BY-4.0 (derivative of kyutai/pocket-tts); scripts + normaliser MIT.
- 110M params, ONE female voice ("Inaya"), 24 kHz, STREAMING output (`stream()` yields float32 chunks as generated).
- Hindi + Hinglish; built for Indian customer-service calls.
- Text normaliser: ₹2,800 -> "दो हज़ार आठ सौ रुपये"; OTP / order / phone numbers read digit-by-digit
  (ID_DIGITS=en to read them in English); dates, times, percentages, abbreviations.
- Latency (AMD EPYC Genoa, ONE CPU thread per stream, warmed up, normalisation included):
  int8 1 stream: first audio p50 51 ms / p90 55 ms, 6.3x RT, 0.29 core-s per audio-s, 1.2 GiB RAM
  int8 4 streams: 51 / 60 ms, 5.7x per stream
  int8 8 streams: 63 / 77 ms, 5.1x per stream
  fp32 1 stream: 111 / 131 ms, 3.0x RT
  Under background load: 57 ms p50, 5.3x. First request after load ~66 ms. benchmark.py included.
- Quality: Whisper-large-v3 char-level match 0.83 (int8) / 0.80 (fp32); UTMOS 4.20 / 4.17.
- HOW IT WAS MADE (the data recipe):
  1. Fine-tuned Kyutai's 24-layer Pocket TTS on ~90 HOURS of Hindi + Hinglish customer-service speech, SINGLE VOICE,
     with a NEW 4,000-token SentencePiece tokenizer covering Devanagari + Latin.
  2. Number audit: every training line containing a number was transcribed back with Whisper (digits suppressed);
     lines where audio said the number in English but text had it in Hindi were DROPPED (~1/3 of number lines);
     ~0.8 h of number-focused speech was added.
  3. Distilled 24 -> 6 layers (100k steps), CFG baked in; student matches teacher intelligibility at ~3x speed.
  4. Released without the audio encoder (so NO voice cloning); voice ships as precomputed state voices/inaya.safetensors.
- Limitations stated: one voice; no emotion/style tags; weak on literary/ornate prose and long technical sentences;
  Hindi must be Devanagari (romanised Hindi read as English); 9+ digit strings can drop a digit; pin pocket-tts commit 0c2db3b.
- Takeaways for data collection: ~90 h of ONE speaker in-domain was enough for a production-grade preset voice;
  tokenizer had to be extended for the script; number/normalisation mismatches between text and audio are the
  #1 data-quality bug and need an ASR round-trip audit.

## 2. Tharshan/indicf5_hindi-english_code_switch  (created 2026-09-21)
https://huggingface.co/Tharshan/indicf5_hindi-english_code_switch
- Apache-2.0. Base ai4bharat/IndicF5 (F5 DiT 0.3B) -> NOT streaming (F5 family).
- Fine-tuned on OpenSLR-104 Hindi-English code-switched speech (https://openslr.org/104/).
- Method: adapter / QLoRA, backbone frozen, 20 epochs, lr 5e-5, batch 19,200 frames, grad-accum 4, 500 warmup,
  2x NVIDIA T4 (Kaggle), ~10 hours, vocab 2546 unchanged, 24 kHz.
- Result: Hindi CER unchanged (0.000 -> 0.000); English words inside Hindi sentences now pronounced correctly
  (base produced "अफे" for "office").
- Voices: ritu_hinglish, ta_hinglish, bn, gu, kn, ml, mr, or, pa, te. Cloning requires EXACT reference transcript.
- Takeaway: code-switching can be fixed with a cheap adapter fine-tune on a public corpus (OpenSLR-104).

## 3. Language-extension evidence (Qwen3-TTS LoRA)
- xelsoft-ai-lab/AfriVoxAccent_QW3_spk_acc_pre-wolof_12hz_lora-r16_* (2026-09-22): Qwen3-TTS 12Hz LoRA r16 for Wolof,
  adding to Indonesian, Sundanese, Korean, Uyghur, Arabic community fine-tunes seen earlier.

## Other (not relevant for this use case)
VieNeu-TTS-v3-Turbo-GGUF (Vietnamese), sopro-v2-turbo LiteRT port, MOSS-TTS-v1.5/TTSD GGUF, Kokoro CoreML,
Amharic GGUFs, Hojo-TTS NPU, NeuroVoice-0.5B (Turkish), many YuE2 / music models.
