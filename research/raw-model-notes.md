# Raw model notes (verified from HF model cards, fetched 2026-09-10)

## Qwen3-TTS-12Hz-1.7B-CustomVoice (Alibaba)
- License: Apache-2.0
- Params: 1.7B (also 0.6B variants; Base / CustomVoice / VoiceDesign)
- Langs: zh,en,ja,ko,de,fr,ru,pt,es,it (10)
- STREAMING: NATIVE. "Dual-Track hybrid streaming generation architecture", first audio packet after a single character input
- Latency: "as low as 97ms" end-to-end streaming
- Cloning: Base = 3s rapid voice clone; CustomVoice = 9 premium timbres + instruction style control
- Control: natural-language instructions -> timbre, emotion, prosody
- Finetune: Base model intended for FT
- GH: https://github.com/QwenLM/Qwen3-TTS ; paper arXiv 2601.15621

## k2-fsa/OmniVoice
- License: model CC-BY-NC (Emilia data), code Apache-2.0
- Params: 0.6B
- Langs: 600+
- STREAMING: not stated on card - NEED GITHUB CHECK
- RTF: 0.025 (40x realtime)
- Cloning: yes, short ref audio; voice design by attributes (gender/age/pitch/dialect/whisper)
- GH: https://github.com/k2-fsa/OmniVoice ; paper arXiv 2604.00688

## openbmb/VoxCPM2
- License: Apache-2.0
- Params: 2B
- Langs: 30 + 9 Chinese dialects (incl. Hindi, Arabic, Thai, Vietnamese, Swahili...)
- STREAMING: "Real-Time Streaming - RTF as low as ~0.3 on RTX 4090, ~0.13 with Nano-VLLM"
- Cloning: 3 modes (basic / controllable / ultimate w/ transcript)
- Control: parenthetical style text e.g. "(slightly faster, cheerful tone)"
- Finetune: LoRA + full SFT, 5-10 min audio
- GH: https://github.com/OpenBMB/VoxCPM ; paper arXiv 2509.24650

## kyutai/tts-1.6b-en_fr
- License: CC-BY 4.0
- Params: 1.8B (1B backbone + 600M depth transformer)
- Langs: en, fr ONLY
- STREAMING: NATIVE - delayed streams modeling; audio shifted 16 steps (1.28s) vs text; starts output as soon as first few words given
- Throughput: 75x realtime per compute unit
- Cloning: restricted to pre-computed voice embeddings (deliberate)
- GH: https://github.com/kyutai-labs/delayed-streams-modeling ; paper arXiv 2509.08753

## OpenMOSS-Team/MOSS-TTS-Realtime
- License: Apache-2.0
- Params: 1.7B
- Langs: 20 (zh,en,de,es,fr,ja,it,he,ko,ru,fa,ar,pl,pt,cs,da,sv,hu,el,tr)
- STREAMING: NATIVE - "context-aware, multi-turn streaming TTS", conditions on dialogue history text+prior user acoustics, low-latency synthesis, ~40 min context
- Latency: no numbers on card
- Cloning: high-fidelity + multi-turn consistency
- GH: https://github.com/OpenMOSS/MOSS-TTS ; paper arXiv 2602.10934 (tokenizer)

## microsoft/VibeVoice-Realtime-0.5B
- License: MIT
- Params: 0.5B
- Langs: English only supported (9 more "exploration, unsupported")
- STREAMING: NATIVE - streaming TEXT INPUT + interleaved windowed design, incremental text encode + parallel diffusion latent gen; "initial audible speech in ~300 ms"
- Cloning: NOT supported (single speaker only in realtime variant)
- GH: https://github.com/microsoft/VibeVoice ; paper arXiv 2508.19205

## FunAudioLLM/Fun-CosyVoice3-0.5B-2512
- License: Apache-2.0
- Params: 0.5B
- Langs: 9 (zh,en,ja,ko,de,es,fr,it,ru) + 18 Chinese dialects
- STREAMING: NATIVE BIDIRECTIONAL - "text-in streaming and audio-out streaming", latency as low as 150ms
- Cloning: zero-shot, cross-lingual
- Control: emotion, speed, volume, language, dialect instructions; pronunciation inpainting (pinyin/CMU)
- Finetune: base + RL model + training/inference scripts released
- GH: https://github.com/FunAudioLLM/CosyVoice ; papers 2505.17589, 2412.10117, 2407.05407

## bosonai/higgs-tts-3-4b
- License: Boson Higgs TTS 3 Research & Non-Commercial License (+Creator Use Grant)
- Params: ~4B AR decoder (36L, 2560 hidden, GQA 32/8)
- Langs: 102 (85 with WER/CER <5%, 17 at 5-10%)
- STREAMING: NATIVE via SSE, base64 WAV chunks as vocoder emits, sub-second TTFA
- Latency H100: mean 617ms-1079ms by concurrency; RTF 0.147-0.262; up to 14.74 req/s @16 concurrent
- Cloning: zero-shot; ref transcript improves fidelity
- Control: 21 emotion tags, 3 style tags, 4 speed levels, pitch, pause, 9 SFX tags; syntax <|category:value|>
- Finetune: not mentioned
- Benchmarks: MOSS multilingual clone WER/CER 1.11; EmergentTTS win-rate 53.65%

## fishaudio/s2-pro (OpenAudio S2)
- License: Fish Audio Research License (non-commercial; commercial via business@fish.audio)
- Params: 5B (Slow AR 4B + Fast AR 400M)
- Langs: 80+
- STREAMING: NATIVE - RTF 0.195, time-to-first-audio ~100ms, 3000+ acoustic tokens/s on 1x H200
- Control: inline tags, 15,000+ unique tags, e.g. [whisper in small voice], [pitch up]
- Finetune: fine-tuning code included
- GH: https://github.com/fishaudio/fish-speech ; paper arXiv 2603.08823

## ResembleAI/chatterbox-turbo
- License: MIT
- Params: 350M
- Langs: Turbo = English only; Chatterbox Multilingual = 23 langs (incl. Hindi)
- STREAMING: not stated as native on card - NEED GITHUB CHECK
- Cloning: yes, ref clip
- Control: paralinguistic tags [cough][laugh][chuckle]; base Chatterbox has exaggeration + CFG weight
- GH: https://github.com/resemble-ai/chatterbox

## IndexTeam/IndexTTS-2.5 (bilibili)
- License: bilibili Model Use License Agreement
- Params: ~0.8B GPT backbone
- Langs: zh,en,ja,es,ar (5)
- STREAMING: NOT native - splits long text into segments concatenated with silence
- Cloning: zero-shot single ref clip
- Control: 8-dim emotion vector (happy/angry/sad/afraid/disgusted/melancholic/surprised/calm); duration_factor 0.5-2.0
- Finetune: none mentioned, inference-only
- GH: https://github.com/index-tts/index-tts ; paper arXiv 2601.03888

## Supertone/supertonic-3
- License: model OpenRAIL-M; sample code MIT
- Params: ~99M ONNX
- Langs: 31
- STREAMING: not mentioned
- Cloning: preset voice styles only; custom voices need PAID Voice Builder
- Control: tags <laugh> <breath> <sigh>
- Finetune: none, inference only
- GH: https://github.com/supertone-inc/supertonic

## tencent/AuK (Hunyuan)
- License: MIT
- Params: 1.5B foundation (+ AuK-Flash 4-step distilled)
- Langs: not specified on card
- STREAMING: no native streaming mentioned
- Cloning: zero-shot
- Control: emotion editing, speed editing (speed factor), paralinguistic editing, instruction interface
- GH: https://github.com/Tencent-Hunyuan/AuK ; paper arXiv 2609.08936

## mistralai/Voxtral-4B-TTS-2603
- License: CC-BY-NC-4.0
- Params: 4B
- Langs: en,fr,es,de,it,pt,nl,ar,hi (9)
- STREAMING: yes, "streaming and batch inference"
- Latency: concurrency 1 -> 70ms, RTF 0.103; concurrency 16 -> 331ms, RTF 0.237
- Cloning: 20 preset voices + "easy adaptation to new voices"
- GH (serving): https://github.com/vllm-project/vllm-omni ; paper arXiv 2603.25551

## canopylabs/orpheus-3b-0.1-ft
- License: Apache-2.0
- Params: 3B (Llama-3.2-3B base)
- Langs: English (multilingual research variants exist - CHECK)
- STREAMING: NATIVE - "~200ms streaming latency, reducible to ~100ms with input streaming"
- Cloning: zero-shot
- Control: emotion tags
- Finetune: code on GitHub
- GH: https://github.com/canopyai/Orpheus-TTS

## sesame/csm-1b
- License: Apache-2.0
- Params: 1B (card says 2B tensors)
- Langs: English primarily
- STREAMING: not mentioned on HF card - CHECK repo
- Cloning: base model, not fine-tuned to specific voice
- Finetune: HF Trainer example provided
- Blog: sesame.com/research/crossing_the_uncanny_valley_of_voice

## neuphonic/neutts-air
- License: Apache-2.0
- Params: 0.7B (Qwen 0.5B backbone)
- Langs: English
- STREAMING: not explicit on card - CHECK repo
- Cloning: 3 seconds of audio
- Watermark: Perth watermarker on all output
- GH: https://github.com/neuphonic/neutts-air

## maya-research/maya1
- License: Apache-2.0
- Params: 3B Llama-style decoder
- Langs: English + multi-accent
- STREAMING: NATIVE, SNAC codec ~0.98kbps, "sub-100ms latency" w/ vLLM; vllm_streaming_inference.py
- Voice design: natural-language description tag <description="...">
- Emotion: 20+ inline tags <laugh> <sigh> <whisper> <angry> <cry> etc.
- Finetune: supports FT on custom datasets

## ai4bharat/IndicF5
- License: MIT; Params 0.4B; Langs: 11 Indian (as,bn,gu,hi,kn,ml,mr,or,pa,ta,te)
- STREAMING: not mentioned (F5/flow-matching NAR -> not native)
- Cloning: yes via reference prompt audio; Trained on ~1417h (Rasa, IndicTTS, LIMMITS, IndicVoices-R)
- GH: https://github.com/ai4bharat/IndicF5

## ai4bharat/indic-parler-tts
- License: Apache-2.0; Params 0.9B; Langs: 21 (incl. Bodo, Dogri, Konkani, Maithili, Manipuri, Sanskrit, Santali, Sindhi, Urdu, English)
- STREAMING: not explicitly stated on card (Parler repo has streaming support - see parler-tts)
- Cloning: NO true cloning; 69 named speaker identities via description
- Control: emotion (10 langs), speaking rate, pitch, bg noise, reverb, expressivity via natural-language description
- Finetune: YES - https://github.com/huggingface/parler-tts train + finetune
- Paper: arXiv 2402.01912

## bodhan-ai/indic-speak
- License: Indic Open Model License v1.0 (custom; attribution, same-license, hosted-service restriction)
- Params: 3B (Llama-3.2-3B) ; Langs: 13 production + 10 preview Indian langs
- STREAMING: not mentioned; pipeline text->LM->SNAC->Vocos ; "~200ms" before audio starts
- Cloning: explicitly NOT supported; 95 library voices
- Control: style field preview-quality only
- Training code: not public

## BreezeBlue/Breeze-TTS-2
- License: BreezeBlue Research & Non-Commercial (weights); code Apache-2.0; commercial = paid
- Params: 3B; Langs: en, zh
- STREAMING: NATIVE streaming API; TTFA under 40ms, RTF 0.32 (~3.1x realtime) on H100
- Cloning: yes w/ ref audio + exact transcript
- Control: Voice Direction (tone, emotion, pace, delivery); inline vocal events
- Finetune: not mentioned
- GH: https://github.com/breezeblue-ai/breeze-tts

## nvidia/magpie_tts_multilingual_357m
- License: NVIDIA Open Model License Agreement
- Params: 364M; Langs: 12 (ar,zh,en,fr,de,hi,it,ja,ko,pt,es,vi)
- STREAMING: NOT native; sliding-window for long text
- Cloning: REMOVED for security; 5 fixed voices
- Finetune: YES via NVIDIA NeMo Speech Framework
- GH: https://github.com/NVIDIA-NeMo/Speech ; paper arXiv 2509.19592

## rumik-ai/rumik-oss-1
- License: CC-BY-NC-4.0 + acceptable-use addendum
- Params: 3B; Langs: 22 Indic (native + romanized) + English
- STREAMING: NOT native (generates full audio tokens before decode)
- Cloning: NO; 4 fixed voices (Ira, Aisha, Siya, Zoya)
- Control: <description="excited, Hindi accent, fast pace"> tone/accent/pace; inline vocalizations
- Training recipe: PLANNED, not released
- Bench repos: ira-rumik/IndicEmo, ira-rumik/nova-bench

## k2-fsa/OmniVoice (GitHub check)
- STREAMING: NOT supported (no streaming/chunked gen in docs)
- RTF 0.025; 0.0115 w/ FlashInfer H100 bs=8
- Training+finetuning pipeline in examples/ -> YES
- Code Apache-2.0; weights CC-BY-NC

## ResembleAI Chatterbox (GitHub check)
- STREAMING: NOT native in official repo. Turbo "sub 200ms" latency claim only.
- Training code: NOT provided (inference only)
- License MIT
- Variants: Turbo 350M en | Nano 110M en (CPU 3x realtime, 8 cores) | Multilingual V3 500M 23+ langs | Original 500M en (CFG + exaggeration)

## sesame/csm-1b (GitHub check)
- STREAMING: not documented in repo
- Training code: not included (inference only); HF card shows Trainer example
- English primarily; Apache-2.0

## neuphonic/neutts-air (GitHub check)
- STREAMING: YES but GGUF backbone only (basic_streaming_example_emotions)
- Langs: English, Spanish, German, French (model-dependent)
- Finetuning script + TRAINING.md -> YES
- License: Air = Apache-2.0; Nano & 2E = NeuTTS Open License 1.0
- Perth watermark on output

## Zyphra/Zonos-v0.1
- License: Apache-2.0; Params 2B; Langs: en,ja,zh,fr,de
- STREAMING: not mentioned on card; RTF ~2x realtime on RTX4090
- Cloning: zero-shot 10-30s
- Control: speaking rate, pitch variation, audio quality, emotions (happiness, anger, sadness, fear)
- Training code: not mentioned
- GH: https://github.com/Zyphra/Zonos

## SparkAudio/Spark-TTS-0.5B
- License: CC-BY-NC-SA-4.0; Params 0.5B (Qwen2.5 based); Langs: en, zh
- STREAMING: not mentioned
- Cloning: zero-shot; Control: gender, pitch, speaking rate
- Training code: TODO (not released)
- GH: https://github.com/SparkAudio/Spark-TTS ; paper arXiv 2503.01710

## hexgrad/Kokoro-82M
- License: Apache-2.0; Params 82M; Langs: 8 langs / 54 voices (v1.0)
- STREAMING: not mentioned (StyleTTS2-style NAR decoder)
- Cloning: NOT supported
- GH: https://github.com/hexgrad/kokoro ; StyleTTS2 arXiv 2306.07691

## coqui/XTTS-v2
- License: Coqui Public Model License (CPML) - NON-COMMERCIAL
- Langs: 17 (en,es,fr,de,it,pt,pl,tr,ru,nl,cs,ar,zh-cn,ja,hu,ko,hi)
- STREAMING: YES - docs state "Streaming inference with < 200ms latency"
- Cloning: 6-second clip; cross-language cloning; emotion/style transfer by cloning
- Control: `speed` param (artifacts if far from 1.0)
- Finetune: YES (GPT encoder training + Gradio demo)
- GH: https://github.com/coqui-ai/TTS (archived upstream; forks active: idiap/coqui-ai-TTS)

## SWivid/F5-TTS
- License: CC-BY-NC-4.0
- STREAMING: not native (NAR flow matching, needs full duration up front)
- GH: https://github.com/SWivid/F5-TTS ; paper arXiv 2410.06885

## bosonai/higgs-tts-2-3b-base (Higgs Audio v2)
- License: "other" (see repo LICENSE)
- Params: 5.8B total (3.6B LLM + 2.2B Audio Dual FFN); Langs: 4
- STREAMING: not mentioned for v2
- Cloning: zero-shot + multi-speaker
- Training code: available; use_text_head=True for FT
- Bench: Seed-TTS Eval WER 2.44 / SIM 67.70 ; EmergentTTS Emotions 75.71% win vs gpt-4o-mini-tts ; Questions 55.71%
- GH: https://github.com/boson-ai/higgs-audio

## microsoft/VibeVoice-1.5B
- License: MIT; Params 3B (1.5B name); Langs: en, zh
- STREAMING: not native on this variant (separate Realtime-0.5B variant)
- Multi-speaker: up to 4 speakers, up to 90 min audio
- GH: https://github.com/microsoft/VibeVoice ; paper arXiv 2508.19205

## Edge0/Audio8-TTS-Preview-0.6b
- License: Apache-2.0; Params 0.6B; Langs: 11 (yue,zh,nl,en,fr,de,it,ja,ko,pl,es)
- STREAMING: not native per card
- Cloning: zero-shot (needs ref transcript)
- Finetune: SFT in repo
- GH: https://github.com/Audio8-AI/Audio8_TTS ; DualAR arch inspired by Fish Audio S2 Pro

## FireRedTTS2
- License: Apache-2.0; Langs: en,zh,ja,ko,fr,de,ru + code-switching
- STREAMING: NATIVE - first-packet latency as low as 140ms on L20 GPU; 12.5Hz streaming speech tokenizer; sentence-by-sentence
- Cloning: zero-shot (academic research only per disclaimer)
- Finetune: YES - finetuning code + tutorials (LJSpeech based)
- VRAM 14GB / 9GB bf16 ; 4-speaker 3-min dialogue
- Paper: arXiv 2509.02020

## Marvis-AI/marvis-tts-250m-v0.1
- License: Apache-2.0; Params 600M total (250M backbone + 60M decoder)
- Langs: English now; de/pt/fr/zh "coming soon"
- STREAMING: NATIVE - "Stream audio chunks as text is processed"
- Cloning: 10s reference audio
- GH: https://github.com/Marvis-Labs/marvis-tts

## KaniTTS (nineninesix-ai)
- License: Apache-2.0; Params 370M-450M
- Langs: en,zh,de,ar,es,ko,ja + multilingual checkpoints
- STREAMING: not stated in README; RTF 0.190-0.600 by GPU
- Cloning: roadmap only
- Finetune: YES - KaniTTS-Finetune-pipeline repo

## OuteTTS (v1.0)
- License: Apache-2.0
- STREAMING: not mentioned; batched RTF benchmarks on L40S
- Cloning: speaker profiles; cross-lingual
- Training code: not mentioned

## k2-fsa/ZipVoice
- License: Apache-2.0; Params 123M; Langs: zh, en
- STREAMING: not mentioned
- Control: --speed
- Finetune: YES (egs/ has training, finetuning, eval)
- Deploy: NVIDIA Triton + sherpa-onnx CPU
- Papers: arXiv 2506.13053, 2507.09318

## Piper (OHF-Voice/piper1-gpl)
- License: GPL-3.0 ; VITS-based, embeds espeak-ng
- Training: docs/TRAINING.md -> YES
- STREAMING: not in README (needs deeper check)

## huggingface/parler-tts
- License: Apache-2.0; Mini 880M / Large 2.3B
- STREAMING: inference guide covers "SDPA, torch.compile and streaming"
- Control: gender, speaking rate, pitch, reverberation via description
- Training + finetuning code: YES

## FunAudioLLM/CosyVoice2-0.5B
- License: Apache-2.0; Params 0.5B; Langs 9 + 18 zh dialects
- STREAMING: NATIVE BIDIRECTIONAL, latency as low as 150ms; KV cache + SDPA
- Cloning: zero-shot multilingual
- Control: emotion, speed, volume, language, dialect instructions; pinyin/CMU inpainting
- Training code: YES (+ GRPO)
- Papers: arXiv 2412.10117, 2407.05407

## maya-research/veena
- License: Apache-2.0; Params 3B; Langs: Hindi + English (code-mixed)
- STREAMING: NOT yet - "Streaming inference support" on roadmap
- Latency: H100 <80ms, A100 ~120ms, RTX4090 ~200ms; RTF 0.05x
- Cloning: NO; 4 voices (kavya, agastya, maitri, vinaya)
- Emotion/prosody control tokens: planned
- Training code: not public (config details only)

## stepfun-ai/Step-Audio2
- License: Apache-2.0; Langs: en,zh,yue,ja,ar (in evals)
- STREAMING: vLLM backend streaming inference (examples-vllm-stream.py)
- Training code: NOT available (inference only)
- Paper: arXiv 2507.16632

## bytedance/MegaTTS3
- License: Apache-2.0; Params 0.45B DiT backbone; Langs: zh, en + code-switch
- STREAMING: not mentioned
- Cloning: high quality BUT WaveVAE encoder weights NOT released (needs .npy from authors)
- Control: accent intensity; duration control "coming soon"
- Training code: NOT available
- Paper: arXiv 2502.18924
