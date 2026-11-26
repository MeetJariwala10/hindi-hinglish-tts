# Serving-stack support matrix (verified 2026-09-24)
Why this matters: for a voice agent, concurrency and TTFB under load are decided by the
serving stack, not by the checkpoint. A model with a production server behind it beats a
slightly better model you have to wrap in a Flask loop yourself.

## vLLM-Omni  (https://docs.vllm.ai/projects/vllm-omni/en/latest/models/supported_models/)
Adds to vanilla vLLM: streaming outputs, full-duplex realtime serving (streaming audio in
AND out), heterogeneous multi-stage pipeline abstraction, pipelined stage-execution overlap.
Supported TTS/speech models listed:
  CosyVoice3 (FunAudioLLM/Fun-CosyVoice3-0.5B-2512)
  Qwen3-TTS-12Hz-1.7B  (CustomVoice / VoiceDesign / Base)
  VoxCPM2 (openbmb/VoxCPM2)
  OmniVoice (k2-fsa/OmniVoice)
  AuK / AuK-Flash  (assembled with Qwen/Qwen2.5-Omni-3B)
  Breeze-TTS-2 (voice design, voice clone, voice direction, CFG)
  MOSS-TTS: Nano, standard, TTSD, SoundEffect, VoiceGenerator, Realtime
  Higgs-Audio v2 and v3 (bosonai/higgs-audio-v3-tts-4b)
  IndexTTS-2 / IndexTTS-2.5
  Fish Speech S2 Pro (fishaudio/s2-pro)
  Voxtral TTS (mistralai/Voxtral-4B-TTS-2603)
  Audio8 TTS Preview (Audio8/Audio8-TTS-Preview-0.6b)
  Ming-omni-tts (dense 0.5B)          <- NOT yet in atlas
  GLM-TTS (zai-org/GLM-TTS)           <- NOT yet in atlas
  MiMo-Audio-7B-Instruct (Xiaomi)     <- NOT yet in atlas
  Covo-Audio-Chat (tencent)           <- NOT yet in atlas
  Gepard-1.0 (nineninesix)            <- NOT yet in atlas
Docs do not state streaming support per-model; check each recipe.

## SGLang-Omni  (https://sgl-project.github.io/sglang-omni/)
"High-performance serving framework for audio models (TTS, ASR) and unified multimodal
models", built on SGLang. OpenAI-compatible /v1/audio/speech, batch, streaming, uploaded
voices. Streaming for Higgs TTS = raw PCM bytes: set "stream": true and
"response_format": "pcm".
Supported TTS: Higgs Audio v3, MOSS-TTS, MOSS-TTS Local, Fish Speech S2-Pro, Qwen3-TTS,
Voxtral TTS, Ming-Omni-TTS, dots.tts, ZONOS2.
Launch: sgl-omni serve --model-path bosonai/higgs-audio-v3-tts-4b --port 8000
LMSYS blog: https://www.lmsys.org/blog/2026-06-04-higgs-audio-v3-tts/

## sherpa-onnx (k2-fsa)  Apache-2.0
On-device / embedded / CPU. 12 language bindings (C++, C, Python, JS, Java, C#, Kotlin,
Swift, Go, Dart, Rust, Pascal). Android, iOS, Windows, macOS, Linux, HarmonyOS, WASM,
embedded. TTS models: Piper, Matcha (zh+en), ZipVoice (zh+en cloning), Pocket TTS (en
cloning), Supertonic, Kokoro-82M, VITS.
Docs show offline synthesis; true streaming TTS not explicitly stated.

## audio.cpp (ggml)  — pure C++, no Python
All-in-one audio engine: TTS, STT, VAD, voice conversion, music. Grew Jun->Jul 2026 into
broad TTS coverage "with initial streaming support"; a family is marked streaming when it
exposes a streaming server/session path. GGUF here is a CONTAINER, not a universal adapter:
llama.cpp / whisper.cpp GGUFs are NOT automatically compatible unless tensor names and
metadata are mapped to an audio.cpp family implementation.
GGUF conversions hosted at audio-cpp/audio.cpp-gguf (2.5M downloads): Supertonic-3,
Qwen3-TTS (0.6B/1.7B, Base/CustomVoice/VoiceDesign), MioTTS-1.7B, DotTTS variants,
Irodori-TTS, MagpieTTS-Multilingual-357M, PocketTTS.

## llama.cpp (native TTS path)
Generates discrete audio tokens through libllama, then a decoder to PCM. Supports
streaming ISTFT for real-time synthesis.

## Reading
- Model families appearing in BOTH vLLM-Omni and SGLang-Omni: Qwen3-TTS, MOSS-TTS,
  Fish S2-Pro, Voxtral TTS, Higgs, Ming-omni-tts. These have the strongest production
  serving story of any open models.
- VoxCPM2 and CosyVoice3 are vLLM-Omni only.
- Chatterbox, Kokoro, F5, XTTS, IndicF5, Indic Parler appear in NEITHER omni stack.
