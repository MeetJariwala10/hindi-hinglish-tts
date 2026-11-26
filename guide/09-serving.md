# Serving streaming TTS: runtimes and latency

> For a voice agent, what your users hear is decided as much by the server as by the model. A model that answers in under 100 ms alone can take several times longer under load, as the one published example below shows. This chapter covers the runtimes that serve streaming TTS, how to plug them into an agent, and where latency really goes.

## Why the server matters

A TTS model's published latency is measured with one request on a fast GPU. In production you have many callers, a network in between, and a language model feeding text in pieces. The serving runtime decides how requests share the GPU (continuous batching), whether audio streams out as it is made, and what the interface looks like to the rest of your agent.

One published example shows the scale of the effect. NVIDIA reports 32 ms to first audio for its Magpie model, served in its own Riva containers on a B200 GPU, with a single stream, and 239 ms with 64 streams ([performance page](https://docs.nvidia.com/nim/riva/tts/latest/performance.html)). [indus-pocket-tts](https://huggingface.co/Indus-Labs/indus-pocket-tts) reports 51 ms on one CPU thread and 63 ms with eight parallel streams. Few other publishers report anything under load, so you will have to measure it yourself.

## The runtimes

Four open runtimes serve TTS models without your writing a server. vLLM-Omni and SGLang-Omni stream from GPUs. sherpa-onnx runs on CPUs and devices but documents only offline synthesis, and audio.cpp, a C++ engine, added streaming only in mid-2026.

<!-- embed: serving -->
<!-- static -->
| Runtime | By | What it gives you | TTS models supported |
|---|---|---|---|
| [vLLM-Omni](https://docs.vllm.ai/projects/vllm-omni/en/latest/models/supported_models/) | vLLM project | Streaming output, full-duplex realtime serving (audio in and out), multi-stage pipeline abstraction, pipelined stage overlap. | Qwen3-TTS (1.7B variants), CosyVoice3, VoxCPM2, OmniVoice, AuK and AuK-Flash, Breeze-TTS-2, MOSS-TTS (Nano, standard, TTSD, Realtime, VoiceGenerator), Higgs Audio v2 and v3, IndexTTS-2 and 2.5, Fish… |
| [SGLang-Omni](https://sgl-project.github.io/sglang-omni/) | SGLang, LMSYS | OpenAI-compatible /v1/audio/speech, batch, streaming (raw PCM with stream: true), uploaded voices. | Higgs Audio v3, MOSS-TTS, MOSS-TTS Local, Fish S2-Pro, Qwen3-TTS, Voxtral TTS, Ming-omni-tts, dots.tts, ZONOS2 |
| [sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx) | k2-fsa, Apache-2.0 | On-device, CPU and embedded. 12 language bindings; Android, iOS, desktop, HarmonyOS, WASM. Offline synthesis documented; streaming TTS not stated. | Piper, Matcha, ZipVoice, Pocket TTS, Supertonic, Kokoro-82M, VITS |
| [audio.cpp](https://huggingface.co/audio-cpp/audio.cpp-gguf) | ggml, pure C++ | TTS, STT, VAD and voice conversion in one engine, no Python. Initial streaming support per model family from mid-2026. Its GGUFs are not interchangeable with llama.cpp GGUFs. | Supertonic-3, Qwen3-TTS (0.6B, 1.7B), MioTTS, dots.tts variants, Irodori-TTS, Magpie Multilingual, PocketTTS |
<!-- /static -->

Model support is the deciding factor. Qwen3-TTS, MOSS-TTS, Fish S2-Pro, Voxtral, Higgs and Ming-omni-tts run in both of the large GPU stacks. VoxCPM2, CosyVoice 3 and Gepard run in vLLM-Omni only; dots.tts and ZONOS2 in SGLang-Omni only. Chatterbox, Kokoro, F5, XTTS, IndicF5 and Indic Parler-TTS run in neither, so for those you would write and maintain your own server.

For a CPU or edge fallback voice, sherpa-onnx runs Piper's Hindi voices and Kokoro on modest hardware. NVIDIA's Riva containers serve a fine-tuned Magpie model with Hindi streaming; they are proprietary software you host yourself, and Magpie's licence needs checking ([chapter 8](08-fine-tuning.md)).

## Plugging it into an agent

The two common open agent frameworks are Pipecat and LiveKit Agents. The simplest path is to expose your TTS server as an OpenAI-compatible streaming endpoint (vLLM-Omni provides `/v1/audio/speech`) and point the framework's OpenAI plugin at it with a custom base URL. Once that works, write a WebSocket TTS service for the framework, which cuts the time to first audio further and gives you word timestamps for interruptions.

Two other options are worth knowing. Bolna is an orchestrator built around Indian telephony. Vapi supports a custom TTS endpoint if you keep a hosted orchestrator but want your own voice.

Whichever you choose, overlap the stages: start synthesising the first clause while the language model is still writing the rest. Kyutai's Unmute is an open example of feeding text into TTS as it streams out of the language model. The Hinglish input pipeline from [chapter 3](03-hinglish.md) fits into the same overlap, running once per sentence while the next one is being written.

## Where latency goes

When a turn feels slow, the time is usually in one of these places:

- **Waiting for text.** If the TTS needs a whole sentence and the language model is slow to finish one, nothing else matters. Input streaming, or synthesising clause by clause, fixes this.
- **The first chunk.** Each streaming model emits audio in chunks; a larger first chunk adds latency but avoids clicks. Most runtimes let you tune it.
- **Load.** Under concurrency the GPU is shared, and first audio waits for a batching slot. Measure at the concurrency you expect, not at one.
- **The network.** On the independent Coval board, hosted voices measured roughly 100 to over 400 ms above their vendors' model-only claims. That compares Coval's 95th percentile with vendors' typical figures, so it is not like for like, but the direction is clear. If your users are in India, serve from India and measure from India.

## Before you call it fast enough

Pick a target before you measure, for example first audio under 300 ms at 95th percentile with your expected number of concurrent callers, measured from where your users are. Then measure your chosen model on your chosen runtime against that target, and against one closed provider as a reference ([chapter 4](04-closed-source.md)). [Chapter 10](10-measuring.md) describes the tools.
