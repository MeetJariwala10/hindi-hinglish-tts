# Frameworks and libraries around TTS (verified 2026-09-25)
Scope: tools an engineer needs to fine-tune, self-host and stream an EN + HI + Hinglish TTS
inside a voice agent. Activity numbers come from the GitHub API (pushed_at, stars, licence,
archived) and PyPI (latest version + upload date), all pulled on 2026-09-25.
Status key: active = pushed/released within ~2 months; maintained = within ~12 months;
stale = older than ~12 months; archived = GitHub archived flag or officially wound down.
Machine-readable copy: frameworks-libraries.jsonl (one object per tool, same facts).

## 1. TTS training toolkits
Classic recipe-driven toolkits. Good for non-LLM acoustic models (VITS, FastSpeech2, Matcha, flow matching) and for codec training; LLM-style TTS fine-tuning is covered in section 2.

### ESPnet (ESPnet2 TTS, ESPnet-Codec, ESPnet-SpeechLM)  (espnet (CMU WAVLab and community))
End-to-end speech toolkit with Kaldi-style recipes for TTS, ASR, codecs and speech LMs.
- Licence: Apache-2.0 | Open source: True | Status: active (last activity 2026-09-24)
- Use directly: partial: pip install for inference; training needs repo checkout and egs2 recipe | Install: `pip install espnet espnet_model_zoo`
- Models: ESPnet2 TTS families (Tacotron2, Transformer-TTS, FastSpeech/FastSpeech2, VITS, JETS) plus codec and SpeechLM recipes; egs2 has tts, codec and speechlm dirs
- Streaming: n.a. (training); some ASR streaming
- Indic/Hindi: egs2 recipes named indic_speech, cmu_indic, ms_indic_18, kathbath, spring_speech, iwslt24_indic exist
- Notes: ~10k stars; PyPI espnet 202610.post2 (2026-09-24). Calendar-versioned releases.
- https://github.com/espnet/espnet | docs: https://espnet.github.io/espnet/

### Coqui TTS (idiap fork: coqui-tts)  (Idiap Research Institute (fork of Coqui AI))
Maintained fork of the Coqui TTS toolkit (XTTS, VITS, YourTTS, Tortoise, Bark wrappers) with training and inference.
- Licence: MPL-2.0 (code); XTTS-v2 weights are under the Coqui Public Model License (non-commercial) | Open source: True | Status: maintained (last activity 2026-06-10)
- Use directly: yes: pip ready | Install: `pip install coqui-tts`
- Models: XTTS v2, VITS/YourTTS, Glow-TTS, Tacotron2, Overflow, Tortoise, Bark (inference)
- Streaming: yes (XTTS inference_stream)
- Indic/Hindi: XTTS v2 lists Hindi among its languages; VITS recipes can be trained on any language
- Notes: Original coqui-ai/TTS is NOT archived-flagged but last push 2024-08-16 (company shut down Jan 2024); treat as dead. Fork PyPI coqui-tts 0.27.5 (2026-01-26).
- https://github.com/idiap/coqui-ai-TTS | docs: https://coqui-tts.readthedocs.io

### NVIDIA NeMo Speech (NeMo toolkit, incl. MagpieTTS)  (NVIDIA)
NVIDIA's speech training framework (repo renamed NVIDIA/NeMo -> NVIDIA-NeMo/Speech) covering ASR, TTS and speech LLMs.
- Licence: Apache-2.0 (code); MagpieTTS weights under NVIDIA Open Model License (cardData license: other) | Open source: True | Status: active (last activity 2026-09-24)
- Use directly: yes: pip + NGC container | Install: `pip install nemo-toolkit[tts]  (or NGC container nemo-speech:26.07.00)`
- Models: MagpieTTS multilingual 357M (codec-LM TTS), FastPitch, HiFi-GAN, NanoCodec training; Parakeet/Canary/Nemotron ASR
- Streaming: model-dependent; Riva serves NeMo TTS with streaming
- Indic/Hindi: MagpieTTS v2602/v2607 supports Hindi (hi) among 12 languages (en, es, de, fr, vi, it, zh, hi, ja, ar, ko, pt)
- Notes: NeMo Speech 3.0 (v3.0.0, PyPI nemo-toolkit 3.0.0 on 2026-08-07). Best-supported open recipe that already includes Hindi in a streaming-capable codec-LM TTS.
- https://github.com/NVIDIA-NeMo/Speech | docs: https://docs.nvidia.com/nemo-framework/user-guide/latest/

### Amphion  (open-mmlab / CUHK-Shenzhen)
Toolkit for audio, music and speech generation with reproducible TTS, VC and codec models plus the Emilia data pipeline.
- Licence: MIT (code); Emilia data CC BY-NC 4.0 | Open source: True | Status: maintained (last activity 2026-03-25)
- Use directly: partial: repo checkout and per-model configs | Install: `git clone https://github.com/open-mmlab/Amphion`
- Models: MaskGCT, Metis, Vevo/Vevo1.5/Vevo2, VALL-E, NaturalSpeech2, VITS, FastSpeech2; codecs DualCodec, FACodec
- Streaming: no
- Notes: Last news item Vevo2 (2026-03-25). Emilia-Pipe lives in preprocessors/Emilia (see section 5).
- https://github.com/open-mmlab/Amphion

### SpeechBrain  (SpeechBrain (Mila / Avignon and others))
PyTorch speech toolkit with recipes for ASR, TTS, vocoders, enhancement and speaker verification.
- Licence: Apache-2.0 | Open source: True | Status: active (last activity 2026-08-27)
- Use directly: yes: pip ready | Install: `pip install speechbrain`
- Models: Tacotron2, FastSpeech2, HiFi-GAN, DiffWave vocoder recipes; ECAPA speaker embeddings
- Streaming: n.a.
- Notes: PyPI 1.1.1 (2026-08-27). More useful for ECAPA speaker similarity and enhancement than for modern TTS.
- https://github.com/speechbrain/speechbrain | docs: https://speechbrain.readthedocs.io

### PaddleSpeech  (Baidu PaddlePaddle)
PaddlePaddle speech toolkit with TTS, ASR and streaming TTS server.
- Licence: Apache-2.0 | Open source: True | Status: maintained (last activity 2026-08-12)
- Use directly: yes: pip ready (PaddlePaddle runtime required) | Install: `pip install paddlespeech`
- Models: FastSpeech2, SpeedySpeech, VITS, Tacotron2, HiFi-GAN, MB-MelGAN, WaveRNN
- Streaming: yes (streaming TTS server)
- Notes: Latest PyPI 1.5.0 is 2025-05-23; repo pushes continue. Paddle-only stack; low relevance unless you already run Paddle.
- https://github.com/PaddlePaddle/PaddleSpeech

### k2 / icefall  (k2-fsa (Next-gen Kaldi))
Next-gen Kaldi recipe collection (ASR mostly, plus TTS recipes) built on k2 and lhotse.
- Licence: Apache-2.0 | Open source: True | Status: active (last activity 2026-07-16)
- Use directly: partial: repo checkout + recipes | Install: `git clone https://github.com/k2-fsa/icefall`
- Models: TTS recipes under egs/ljspeech, egs/vctk, egs/libritts, egs/baker_zh (VITS, Matcha); ASR Zipformer
- Streaming: n.a.
- Indic/Hindi: no Indic TTS recipe in egs/
- Notes: Models export to sherpa-onnx.
- https://github.com/k2-fsa/icefall | docs: https://k2-fsa.github.io/icefall/

### ZipVoice (and OmniVoice)  (k2-fsa (Xiaomi))
Flow-matching zero-shot TTS repo with full training recipes (ZipVoice, ZipVoice-Distill, ZipVoice-Dialog); sibling repo OmniVoice is a 600+ language zero-shot TTS with training code.
- Licence: Apache-2.0 | Open source: True | Status: maintained (last activity 2025-12-02 (ZipVoice); 2026-09-21 (OmniVoice))
- Use directly: yes: pip install zipvoice for inference; training via repo egs | Install: `pip install zipvoice  |  git clone https://github.com/k2-fsa/OmniVoice`
- Models: ZipVoice, ZipVoice-Distill, ZipVoice-Dialog(-Stereo); OmniVoice
- Streaming: no (non-autoregressive; chunked use only)
- Indic/Hindi: OmniVoice claims 600+ languages (docs/languages.md); ZipVoice is zh+en
- Notes: OmniVoice (13.8k stars) is served by vLLM-Omni. ZipVoice exported to sherpa-onnx.
- https://github.com/k2-fsa/ZipVoice | docs: https://github.com/k2-fsa/OmniVoice

### Piper (piper1-gpl) training  (Open Home Foundation (OHF-Voice), originally rhasspy)
Fast local VITS-based TTS engine; the maintained piper1-gpl repo includes training (python -m piper.train fit).
- Licence: GPL-3.0 (piper1-gpl); old rhasspy/piper was MIT and is archived | Open source: True | Status: active (last activity 2026-09-17)
- Use directly: yes: pip install piper-tts for inference; training needs repo + cython build | Install: `pip install piper-tts  |  pip install -e '.[train]'`
- Models: Piper VITS voices (ONNX export)
- Streaming: sentence-level streaming of raw audio via CLI/API
- Indic/Hindi: Hindi voices hi_IN pratham, priyamvada, rohan in rhasspy/piper-voices; espeak-ng phonemes for Hindi
- Notes: rhasspy/piper archived (last push 2025-08-26). PyPI piper-tts 1.8.0 (2026-09-04). Licence changed to GPL because of espeak-ng linkage.
- https://github.com/OHF-Voice/piper1-gpl | docs: https://github.com/OHF-Voice/piper1-gpl/blob/main/docs/TRAINING.md

### fairseq (MMS-TTS)  (Meta FAIR)
Meta's seq2seq toolkit that hosts MMS (Massively Multilingual Speech) including 1,100+ language VITS TTS checkpoints.
- Licence: MIT (code); MMS weights CC-BY-NC 4.0 | Open source: True | Status: archived (last activity 2025-09-30)
- Use directly: no: archived; use the transformers VITS port of MMS instead | Install: `pip install transformers (facebook/mms-tts-hin etc.)`
- Models: MMS-TTS (VITS), wav2vec2/MMS ASR and aligner
- Streaming: no
- Indic/Hindi: MMS-TTS has per-language VITS checkpoints incl. Hindi (mms-tts-hin); MMS aligner covers Indic
- Notes: GitHub archived flag = true.
- https://github.com/facebookresearch/fairseq

### Matcha-TTS  (Shivam Mehta (KTH))
Conditional flow-matching acoustic model with a simple training repo; decoder reused in CosyVoice.
- Licence: MIT | Open source: True | Status: active (last activity 2026-08-31)
- Use directly: yes: pip ready | Install: `pip install matcha-tts`
- Models: Matcha-TTS (+ HiFi-GAN vocoder); ONNX export
- Streaming: no
- Notes: PyPI 0.0.7.2 is 2024-11-14 but repo still pushed 2026-08-31. Runs in sherpa-onnx.
- https://github.com/shivammehta25/Matcha-TTS

### WeTTS  (wenet-e2e)
Production-oriented end-to-end TTS toolkit (VITS) with runtime.
- Licence: Apache-2.0 | Open source: True | Status: maintained (last activity 2025-11-20)
- Use directly: partial: repo checkout | Install: `git clone https://github.com/wenet-e2e/wetts`
- Models: VITS; prosody frontend
- Streaming: no
- Notes: 417 stars; Mandarin focus. Its sibling WeTextProcessing is more useful (section 6).
- https://github.com/wenet-e2e/wetts

## 2. LLM-style fine-tuning frameworks that support TTS models
Modern open TTS (Orpheus, Llasa, Spark, CSM, Qwen3-TTS, Higgs, VibeVoice) is an LLM emitting codec tokens, so generic LLM trainers work if the codec tokenisation step is done in data prep. Verified support (file/notebook actually present) is listed; anything not found is stated as not found.

### Unsloth  (Unsloth AI)
Fast, low-VRAM LoRA/full fine-tuning library for LLMs with ready TTS fine-tuning notebooks.
- Licence: Apache-2.0 (library); notebooks repo LGPL-3.0 | Open source: True | Status: active (last activity 2026-09-25)
- Use directly: yes: pip ready + Colab/Kaggle notebooks | Install: `pip install unsloth`
- Models: TTS notebooks verified in unslothai/notebooks: Orpheus 3B, Sesame CSM 1B, Spark-TTS 0.5B, Llasa 1B and 3B, Oute-TTS 1B; plus Whisper (ASR) and Gemma 3n / Gemma 4 audio. No Qwen3-TTS notebook found.
- Streaming: n.a.
- Indic/Hindi: None built in; Orpheus/Llasa/Spark notebooks can be pointed at a Hindi dataset (tokeniser covers Devanagari only via base LLM vocab)
- Notes: PyPI unsloth 2026.9.11 (2026-09-23). Fastest path for a LoRA on an Orpheus/Llasa-style codec LM.
- https://github.com/unslothai/unsloth | docs: https://unsloth.ai/docs/basics/text-to-speech-tts-fine-tuning

### ms-swift  (ModelScope (Alibaba))
Large-scale LLM/MLLM training framework (SFT, DPO, GRPO, Megatron) covering 600+ LLMs and omni models.
- Licence: Apache-2.0 | Open source: True | Status: active (last activity 2026-09-25)
- Use directly: yes: pip ready (swift sft CLI) | Install: `pip install ms-swift`
- Models: Verified TTS example examples/models/qwen3_tts (prepare_data.py, train.sh, infer.py) doing full SFT of Qwen/Qwen3-TTS-12Hz-1.7B-Base; Qwen2.5-Omni and Qwen3-Omni training examples
- Streaming: n.a.
- Notes: PyPI 4.5.3 (2026-09-08). The only generic trainer found with a first-party Qwen3-TTS recipe. Note Qwen3-TTS card lists 10 languages, no Hindi.
- https://github.com/modelscope/ms-swift | docs: https://swift.readthedocs.io

### LlamaFactory (LLaMA-Factory)  (hiyouga)
Unified web-UI/CLI fine-tuning of 100+ LLMs and VLMs.
- Licence: Apache-2.0 | Open source: True | Status: active (last activity 2026-09-14)
- Use directly: yes: pip ready | Install: `pip install llamafactory`
- Models: Audio UNDERSTANDING only: Qwen2-Audio, Qwen2.5-Omni, Qwen3-Omni, MiniCPM-o-2.6. No TTS / speech-output recipe found in repo tree.
- Streaming: n.a.
- Notes: Repo renamed LLaMA-Factory -> LlamaFactory. Can still train a Llama-backbone codec LM (e.g., Orpheus) as plain text-token SFT if you pre-tokenise audio yourself.
- https://github.com/hiyouga/LlamaFactory | docs: https://llamafactory.readthedocs.io

### Axolotl  (Axolotl AI)
YAML-configured LLM fine-tuning framework (LoRA/QLoRA/full, FSDP/DeepSpeed).
- Licence: Apache-2.0 | Open source: True | Status: active (last activity 2026-09-25)
- Use directly: yes: pip / docker | Install: `pip install axolotl`
- Models: Verified example examples/orpheus (finetune.yml) fine-tuning canopylabs/orpheus-tts-0.1-pretrained with SNAC tokens added to the tokenizer
- Streaming: n.a.
- Notes: PyPI 0.19.0 (2026-09-10). Example says 45 GB VRAM at default batch size.
- https://github.com/axolotl-ai-cloud/axolotl | docs: https://docs.axolotl.ai

### torchtune  (Meta PyTorch)
PyTorch-native LLM post-training library.
- Licence: BSD-3-Clause | Open source: True | Status: archived (last activity 2025-04-07 (last PyPI 0.6.1); repo push 2026-09-09)
- Use directly: no: no longer maintained | Install: `pip install torchtune`
- Models: No TTS recipes
- Streaming: n.a.
- Notes: README: 'Torchtune is no longer actively maintained: development wound down in 2025'. Avoid for new work.
- https://github.com/meta-pytorch/torchtune | docs: https://github.com/meta-pytorch/torchtune/issues/2883

### Hugging Face transformers (native TTS/audio models) + Trainer  (Hugging Face)
Model-definition library; many TTS models and codecs are native classes trainable with Trainer/Accelerate.
- Licence: Apache-2.0 (library); model weights have their own licences | Open source: True | Status: active (last activity 2026-09-25)
- Use directly: yes: pip ready | Install: `pip install transformers`
- Models: Native TTS/speech-generation model dirs (verified in src/transformers/models): bark, csm, dia, fastspeech2_conformer, higgs_audio_v2, speecht5, vits (MMS-TTS), vibevoice (VibeVoice-1.5B/7B-hf), seamless_m4t(_v2), qwen2_5_omni, qwen3_omni_moe, musicgen. Codecs: dac, encodec, mimi, xcodec, xcodec2, neucodec, higgs_audio_v2_tokenizer, vibevoice_acoustic_tokenizer, univnet. ASR: parakeet, kyutai_speech_to_text, voxtral, voxtral_realtime, nemotron_asr_streaming, moonshine_streaming, granite_speech, glmasr. NOT native: Parler-TTS (separate parler-tts package), Orpheus/Llasa (plain Llama checkpoints, so they load as LlamaForCausalLM).
- Streaming: generation streamers only; not a TTS server
- Indic/Hindi: MMS-TTS VITS checkpoint for Hindi (facebook/mms-tts-hin); seamless_m4t supports Hindi speech output
- Notes: Latest release v5.17.0 (2026-09-09).
- https://github.com/huggingface/transformers | docs: https://huggingface.co/docs/transformers

### PEFT  (Hugging Face)
LoRA/QLoRA/DoRA and other adapter methods for any transformers or torch model.
- Licence: Apache-2.0 | Open source: True | Status: active (last activity 2026-09-24)
- Use directly: yes: pip ready | Install: `pip install peft`
- Models: Model-agnostic; used under Unsloth/Axolotl/ms-swift for Orpheus, Llasa, CSM, Qwen3-TTS LoRAs
- Streaming: n.a.
- Notes: PyPI 0.21.0 (2026-09-15). Needed when you want to hot-swap per-speaker LoRAs at serving time.
- https://github.com/huggingface/peft | docs: https://huggingface.co/docs/peft

### TRL  (Hugging Face)
Post-training library (SFT, DPO, GRPO, PPO, online RL) for transformers models.
- Licence: Apache-2.0 | Open source: True | Status: active (last activity 2026-09-25)
- Use directly: yes: pip ready | Install: `pip install trl`
- Models: No TTS-specific trainer or example found in the repo tree; GRPO/DPO can be applied to codec-LM TTS with custom reward functions (e.g., ASR-CER + speaker-sim rewards)
- Streaming: n.a.
- Notes: PyPI 1.14.0 (2026-09-25). For RL-on-TTS you write the reward (WER from Whisper/IndicConformer, SIM from WavLM-SV) yourself.
- https://github.com/huggingface/trl | docs: https://huggingface.co/docs/trl

## 3. Serving / inference engines
See also serving-stacks.md (2026-09-24) for the per-model matrix of vLLM-Omni and SGLang-Omni. Here the focus is activity, licence and install path.

### vLLM-Omni  (vLLM project)
vLLM extension for omni-modality models with multi-stage pipelines, streaming output and OpenAI-compatible /v1/audio/speech.
- Licence: Apache-2.0 | Open source: True | Status: active (last activity 2026-09-25)
- Use directly: yes: pip ready | Install: `pip install vllm-omni`
- Models: CosyVoice3, Qwen3-TTS (0.6B/1.7B Base/CustomVoice/VoiceDesign), VoxCPM2, OmniVoice, MOSS-TTS family, Higgs Audio v2/v3, IndexTTS-2/2.5, Fish Speech S2 Pro, Voxtral TTS, Ming-omni-tts, GLM-TTS, MiMo-Audio, Breeze-TTS-2, AuK (per supported_models page, see serving-stacks.md)
- Streaming: yes
- Indic/Hindi: Only via the models it serves (Voxtral TTS lists HI; VoxCPM2 lists Hindi; OmniVoice 600+ langs)
- Notes: PyPI 0.28.0 (2026-08-31), 7k stars. Best general-purpose self-host server for codec-LM TTS in 2026. LoRA serving inherits from vLLM.
- https://github.com/vllm-project/vllm-omni | docs: https://docs.vllm.ai/projects/vllm-omni/en/latest/

### SGLang-Omni  (SGLang / LMSYS)
SGLang-based serving framework for audio (TTS, ASR) and omni models with OpenAI-compatible speech endpoint and PCM streaming.
- Licence: Apache-2.0 | Open source: True | Status: active (last activity 2026-09-25)
- Use directly: yes: pip ready | Install: `pip install sglang-omni  (sgl-omni serve --model-path ...)`
- Models: Higgs Audio v3, MOSS-TTS, MOSS-TTS Local, Fish Speech S2-Pro, Qwen3-TTS, Voxtral TTS, Ming-Omni-TTS, dots.tts, ZONOS2
- Streaming: yes (stream:true + response_format:pcm)
- Indic/Hindi: via served models only
- Notes: PyPI 0.1.6 (2026-09-17). Young (1.3k stars) but very active.
- https://github.com/sgl-project/sglang-omni | docs: https://sgl-project.github.io/sglang-omni/

### TensorRT-LLM + Triton Inference Server (TTS recipes)  (NVIDIA)
TensorRT-LLM compiles the LLM part of codec-LM TTS; Triton hosts the full pipeline. Model repos ship ready triton_trtllm runtimes.
- Licence: TensorRT-LLM: Apache-2.0 (GitHub reports NOASSERTION); Triton: BSD-3-Clause | Open source: True | Status: active (last activity 2026-09-24 (TRT-LLM); 2026-09-23 (Triton))
- Use directly: partial: docker build from the model repo's runtime/triton_trtllm dir | Install: `docker build -f runtime/triton_trtllm/Dockerfile.server (CosyVoice); src/f5_tts/runtime/triton_trtllm (F5-TTS)`
- Models: Verified dirs: CosyVoice runtime/triton_trtllm with READMEs for CosyVoice2 (DiT and UNet variants) and CosyVoice3; F5-TTS src/f5_tts/runtime/triton_trtllm. CosyVoice repo also ships cosyvoice/vllm
- Streaming: yes (CosyVoice Triton streaming mode)
- Notes: CosyVoice repo moved FunAudioLLM/CosyVoice -> QwenAudio/CosyVoice. tensorrt-llm PyPI 1.2.1 (2026-04-20). Highest throughput on NVIDIA if you can pay the build complexity.
- https://github.com/NVIDIA/TensorRT-LLM | docs: https://github.com/QwenAudio/CosyVoice/tree/main/runtime/triton_trtllm

### NVIDIA Riva / Speech NIM (TTS NIM)  (NVIDIA)
Containerised gRPC/HTTP/realtime speech microservices; TTS NIM serves Magpie and Chatterbox models with streaming.
- Licence: Proprietary (NVIDIA AI Enterprise; free dev access via NGC/build.nvidia.com); client libs open | Open source: False | Status: active (last activity docs version 26.07.0)
- Use directly: yes: docker (NGC) | Install: `docker run nvcr.io/nim/nvidia/... (NGC key) ; pip install nvidia-riva-client`
- Models: Magpie TTS Multilingual, Magpie TTS Zeroshot, Chatterbox TTS Multilingual (support matrix); custom NeMo models via RMIR
- Streaming: yes (Streaming & Offline listed per model; realtime TTS API)
- Indic/Hindi: Magpie TTS Multilingual and Zeroshot list Hindi (hi-IN) with streaming
- Notes: Only production-grade server found that ships a Hindi streaming TTS out of the box. Fine-tuned NeMo Magpie can be deployed via custom RMIR.
- https://docs.nvidia.com/nim/speech/latest/ | docs: https://docs.nvidia.com/nim/speech/latest/reference/support-matrix/tts.html

### llama.cpp (llama-tts)  (ggml-org)
C/C++ LLM runtime with a model-agnostic tools/tts binary for codec-LM TTS in GGUF.
- Licence: MIT | Open source: True | Status: active (last activity 2026-09-25)
- Use directly: yes: build or prebuilt binaries | Install: `brew install llama.cpp / cmake build (llama-tts)`
- Models: tools/tts README sections: Qwen3-TTS and Pocket TTS; tool originally a demo for OuteTTS (WavTokenizer)
- Streaming: partial (streaming ISTFT path noted in serving-stacks.md)
- Notes: 129k stars. Good for CPU / edge; also runs Orpheus-style Llama checkpoints for token generation with external SNAC decode.
- https://github.com/ggml-org/llama.cpp | docs: https://github.com/ggml-org/llama.cpp/tree/master/tools/tts

### audio.cpp  (0xShug0 (community))
Pure C++ ggml engine for audio models (TTS, STT, VAD, VC, music), no Python.
- Licence: NOASSERTION on GitHub (check LICENSE file) | Open source: True | Status: active (last activity 2026-09-25)
- Use directly: partial: build from source; GGUFs at audio-cpp/audio.cpp-gguf | Install: `git clone https://github.com/0xShug0/audio.cpp && cmake`
- Models: Supertonic-3, Qwen3-TTS, MioTTS, DotTTS, Irodori-TTS, MagpieTTS-Multilingual-357M, PocketTTS (GGUF repo); streaming on some families
- Streaming: partial (initial streaming support per family)
- Indic/Hindi: MagpieTTS-Multilingual GGUF (Hindi capable)
- Notes: 3k stars, very fast-moving; GGUFs are not interchangeable with llama.cpp ones.
- https://github.com/0xShug0/audio.cpp

### sherpa-onnx  (k2-fsa)
ONNX-based on-device speech runtime (ASR, TTS, VAD, diarization, KWS) with 12 language bindings and mobile/WASM builds.
- Licence: Apache-2.0 | Open source: True | Status: active (last activity 2026-09-22)
- Use directly: yes: pip / prebuilt binaries / Android-iOS | Install: `pip install sherpa-onnx`
- Models: TTS: Piper/VITS, Matcha, Kokoro-82M, ZipVoice, Pocket TTS, Supertonic, MeloTTS/VITS exports
- Streaming: callback-based generation (sentence chunks); no token-level streaming
- Indic/Hindi: Piper Hindi voices and Kokoro Hindi voices run here; Indic ASR models (e.g., Zipformer) available
- Notes: PyPI 1.13.8 (2026-09-10). Best CPU/edge fallback voice.
- https://github.com/k2-fsa/sherpa-onnx | docs: https://k2-fsa.github.io/sherpa/onnx/

### ONNX Runtime  (Microsoft)
Cross-platform inference runtime used under sherpa-onnx, Kokoro-ONNX, Piper and exported vocoders/codecs.
- Licence: MIT | Open source: True | Status: active (last activity 2026-09-25)
- Use directly: yes: pip ready | Install: `pip install onnxruntime-gpu`
- Models: Any ONNX export (Piper, Kokoro, Matcha, Vocos, HiFi-GAN, SNAC decoder)
- Streaming: n.a.
- Notes: PyPI 1.30.0 (2026-09-10).
- https://github.com/microsoft/onnxruntime | docs: https://onnxruntime.ai

### MLX-Audio  (Prince Canuma (Blaizzy))
TTS/STT/STS library on Apple MLX with CLI, Python API, OpenAI-compatible server and streaming.
- Licence: MIT | Open source: True | Status: active (last activity 2026-09-24)
- Use directly: yes: pip ready (Apple Silicon) | Install: `pip install mlx-audio`
- Models: Kokoro, KittenTTS, Qwen3-TTS, Higgs Audio v3, OmniVoice, CSM, Dia, OuteTTS, Spark, Chatterbox v2/v3, Soprano, Ming Omni TTS, KugelAudio, Voxtral TTS, rumik-oss 1 (from README table)
- Streaming: yes (--stream)
- Indic/Hindi: README lists HI for Kokoro and Voxtral TTS; rumik-oss 1 = 3B Indic TTS for 22 Indic languages
- Notes: PyPI 0.5.6 (2026-09-24). Mac-only; useful for local dev/demos, not GPU serving.
- https://github.com/Blaizzy/mlx-audio

### CTranslate2  (OpenNMT)
Optimised Transformer inference engine; in speech it powers faster-whisper (ASR), not TTS.
- Licence: MIT | Open source: True | Status: active (last activity 2026-08-31)
- Use directly: yes: pip ready | Install: `pip install ctranslate2`
- Models: Whisper (via faster-whisper); encoder-decoder and decoder LLMs. No TTS model support found.
- Streaming: n.a.
- Notes: Relevant for the ASR-in-the-loop part of data prep/eval.
- https://github.com/OpenNMT/CTranslate2 | docs: https://opennmt.net/CTranslate2/

### Nano-vLLM-VoxCPM  (a710128 (linked as official from OpenBMB/VoxCPM README))
Lightweight vLLM-style engine for VoxCPM production deployment.
- Licence: NOASSERTION on GitHub | Open source: True | Status: active (last activity 2026-09-24)
- Use directly: partial: repo checkout | Install: `git clone https://github.com/a710128/nanovllm-voxcpm`
- Models: VoxCPM / VoxCPM1.5 / VoxCPM2
- Streaming: yes (VoxCPM streaming; README quotes RTF ~0.13 on RTX 4090 with Nano-vLLM or vLLM-Omni)
- Indic/Hindi: VoxCPM2 lists Hindi among 30 languages
- Notes: VoxCPM itself ships SFT and LoRA fine-tuning (VoxCPM1.5+), pip install voxcpm 2.0.3.
- https://github.com/a710128/nanovllm-voxcpm | docs: https://github.com/OpenBMB/VoxCPM

### FlashCosyVoice  (xingchensong)
Lightweight from-scratch vLLM-style implementation for fast CosyVoice inference.
- Licence: Apache-2.0 | Open source: True | Status: maintained (last activity 2026-02-25)
- Use directly: partial: repo checkout | Install: `git clone https://github.com/xingchensong/FlashCosyVoice`
- Models: CosyVoice2 (per repo description: CosyVoice)
- Streaming: no (offline batch focus)
- Notes: Useful for bulk synthetic data generation more than live serving.
- https://github.com/xingchensong/FlashCosyVoice

### Kokoro-FastAPI  (remsky)
Dockerised OpenAI-compatible server for Kokoro-82M with CPU/GPU images and streaming.
- Licence: Apache-2.0 | Open source: True | Status: active (last activity 2026-09-10)
- Use directly: yes: docker | Install: `docker run -p 8880:8880 ghcr.io/remsky/kokoro-fastapi-gpu`
- Models: Kokoro-82M
- Streaming: yes
- Indic/Hindi: Kokoro has Hindi voices (via misaki/espeak G2P)
- Notes: 5.5k stars. Drop-in baseline voice for agent plumbing tests.
- https://github.com/remsky/Kokoro-FastAPI

### Orpheus-FastAPI  (Lex-au)
OpenAI-compatible Orpheus TTS server (8 voices, emotion tags) backed by an external LLM server.
- Licence: Apache-2.0 | Open source: True | Status: stale (last activity 2025-07-05)
- Use directly: yes: docker | Install: `git clone + docker compose`
- Models: Orpheus 3B (GGUF via llama.cpp/LM Studio backends)
- Streaming: yes
- Notes: No push in 14 months; Baseten truss-examples orpheus-3b-websockets / orpheus-best-performance are better-maintained references.
- https://github.com/Lex-au/Orpheus-FastAPI

### openedai-speech  (matatonic)
OpenAI-API-compatible TTS server wrapping XTTS v2 and Piper.
- Licence: AGPL-3.0 | Open source: True | Status: archived (last activity 2025-02-02)
- Use directly: no: archived | Install: `docker (archived)`
- Models: XTTS v2, Piper
- Streaming: partial
- Notes: GitHub archived flag true.
- https://github.com/matatonic/openedai-speech

### Chatterbox streaming forks / servers  (community (davidbrowne17, devnen, travisvn))
Community wrappers adding streaming and OpenAI-compatible APIs to Resemble's Chatterbox.
- Licence: MIT (chatterbox-streaming, upstream Chatterbox) | Open source: True | Status: maintained (last activity davidbrowne17/chatterbox-streaming 2025-06-15; devnen/Chatterbox-TTS-Server 2026-05-26; travisvn/chatterbox-tts-api 2025-12-23; upstream resemble-ai/chatterbox 2026-07-21)
- Use directly: partial | Install: `git clone https://github.com/devnen/Chatterbox-TTS-Server`
- Models: Chatterbox, Chatterbox Multilingual
- Streaming: yes (chatterbox-streaming; Chatterbox-TTS-Server)
- Indic/Hindi: Chatterbox Multilingual V3 lists Hindi (hi) among 23 languages, and a dedicated Hindi single-language finetune exists (ResembleAI/Chatterbox-Multilingual-hi); verified in upstream README
- Notes: davidbrowne17 fork (294 stars) is stale. Riva TTS NIM also serves Chatterbox Multilingual with streaming.
- https://github.com/devnen/Chatterbox-TTS-Server | docs: https://github.com/davidbrowne17/chatterbox-streaming

### Baseten truss-examples (TTS)  (Baseten)
Deployable Truss templates for TTS models on Baseten (or self-run via Truss).
- Licence: MIT (repo) | Open source: True | Status: active (last activity 2026-09-24)
- Use directly: yes: truss push | Install: `pip install truss`
- Models: Dirs: orpheus-3b-websockets, orpheus-best-performance, kokoro, chatterbox-tts, piper-tts, mistral/voxtral-streaming-4b (ASR), parakeet
- Streaming: yes (orpheus websockets)
- Notes: orpheus-best-performance is a good reference for TRT-LLM + SNAC streaming.
- https://github.com/basetenlabs/truss-examples | docs: https://docs.baseten.co

### BentoML TTS templates  (BentoML)
Example BentoML services for XTTS with and without streaming.
- Licence: Apache-2.0 (BentoML) | Open source: True | Status: maintained (last activity 2026-07-14)
- Use directly: partial | Install: `pip install bentoml; git clone bentoml/BentoXTTSStreaming`
- Models: XTTS v2
- Streaming: yes (BentoXTTSStreaming)
- Indic/Hindi: XTTS v2 supports Hindi
- Notes: Tiny repos (8-12 stars); template value only.
- https://github.com/bentoml/BentoXTTSStreaming | docs: https://github.com/bentoml/BentoXTTS

### Modal examples (TTS)  (Modal Labs)
Serverless GPU examples; TTS example is chatterbox_tts.py.
- Licence: MIT | Open source: True | Status: active (last activity 2026-09-24)
- Use directly: yes: modal deploy | Install: `pip install modal`
- Models: Chatterbox (06_gpu_and_ml/text-to-audio/chatterbox_tts.py)
- Streaming: no (example is request/response)
- Notes: Also contains Whisper fine-tuning on Common Voice Hindi sample.
- https://github.com/modal-labs/modal-examples | docs: https://modal.com/docs/examples

### Xinference  (Xorbits)
Model serving platform with OpenAI-compatible endpoints for LLM, embedding and audio models.
- Licence: Apache-2.0 | Open source: True | Status: active (last activity 2026-09-25)
- Use directly: yes: pip / docker | Install: `pip install 'xinference[all]'`
- Models: Audio model files in xinference/model/audio: CosyVoice, F5-TTS (+MLX), FishSpeech, IndexTTS2, Kokoro (+MLX, zh), MegaTTS, MeloTTS, ChatTTS, FireRedTTS3, Qwen3-TTS, VoxCPM, Irodori-TTS, Breeze-TTS, AuK, mlx-audio bridge, vllm bridge; ASR Whisper, FunASR, Qwen3-ASR
- Streaming: yes for some (CosyVoice stream)
- Notes: PyPI 3.4.0 (2026-09-11).
- https://github.com/xorbitsai/inference | docs: https://inference.readthedocs.io

### LocalAI  (mudler)
OpenAI-compatible local AI engine with pluggable backends including many TTS engines.
- Licence: MIT | Open source: True | Status: active (last activity 2026-09-25)
- Use directly: yes: docker | Install: `docker run localai/localai`
- Models: Python backends: chatterbox, coqui, faster-qwen3-tts, qwen-tts, fish-speech, kitten-tts, kokoro, neutts, outetts, pocket-tts, vibevoice, voxcpm, vllm-omni, mlx-audio (+ faster-whisper, whisperx, nemo, qwen-asr, moonshine)
- Streaming: partial (backend-dependent)
- Notes: 49k stars. Convenience layer, not a throughput server.
- https://github.com/mudler/LocalAI | docs: https://localai.io

## 4. Voice-agent frameworks (how a self-hosted TTS plugs in)
All the serious frameworks stream TTS audio frames out as they arrive; the practical question is whether you can point them at your own server. The cheapest integration path for a custom model is to expose an OpenAI-compatible /v1/audio/speech with streaming PCM (vLLM-Omni, SGLang-Omni, Kokoro-FastAPI all do this) and use each framework's OpenAI TTS plugin with a custom base_url; for lowest TTFB write a websocket plugin.

### LiveKit Agents  (LiveKit)
Python/Node framework for realtime voice agents over WebRTC with STT/LLM/TTS plugin pipeline, turn detection and telephony.
- Licence: Apache-2.0 | Open source: True | Status: active (last activity 2026-09-25)
- Use directly: yes: pip ready | Install: `pip install livekit-agents 'livekit-plugins-openai'`
- Models: TTS plugins (livekit-plugins-*): openai (accepts base_url, so any OpenAI-compatible self-hosted server), nvidia (Riva tts.py), baseten, fishaudio, resemble, neuphonic, sarvam, gnani, vakyam, upliftai, smallestai, cartesia, elevenlabs, deepgram, rime, lmnt, inworld, hume, minimax, murf, speechify, and more
- Streaming: yes (streaming TTS interface with sentence tokenizer + ChunkedStream fallback)
- Indic/Hindi: Indian TTS vendors as plugins: sarvam, gnani, smallestai, vakyam, upliftai; self-hosted Hindi via nvidia (Riva Magpie) or openai base_url
- Notes: PyPI livekit-agents 1.8.3 (2026-09-23). Write a custom tts.TTS subclass for a websocket server if you need word timestamps.
- https://github.com/livekit/agents | docs: https://docs.livekit.io/agents/

### Pipecat  (Daily (pipecat-ai))
Python frame-pipeline framework for voice and multimodal agents with many STT/LLM/TTS services and transports.
- Licence: BSD-2-Clause | Open source: True | Status: active (last activity 2026-09-25)
- Use directly: yes: pip ready | Install: `pip install 'pipecat-ai[openai]'`
- Models: src/pipecat/services includes self-hostable TTS: kokoro, piper, pocket_tts, xtts, nvidia (Riva), openai (base_url), fish, qwen, baseten; cloud: sarvam, cartesia, elevenlabs, rime, neuphonic, smallest, inworld, hume, speechify, minimax, resembleai, deepgram
- Streaming: yes (TTSService with websocket and HTTP variants, word timestamps)
- Indic/Hindi: sarvam and smallest services (Indian vendors); self-hosted Hindi via nvidia Riva or custom service
- Notes: PyPI pipecat-ai 1.11.0 (2026-09-18). Subclassing WebsocketTTSService is the cleanest way to plug a custom streaming model.
- https://github.com/pipecat-ai/pipecat | docs: https://docs.pipecat.ai

### TEN Framework  (TEN (Agora-backed))
Multi-language (C++/Go/Python) realtime conversational AI framework with graph-based extensions and TEN VAD / turn detection.
- Licence: Apache-2.0 with additional conditions (GitHub reports NOASSERTION) | Open source: True | Status: active (last activity 2026-09-24)
- Use directly: partial: docker + TMAN designer | Install: `git clone https://github.com/TEN-framework/ten-framework (docker compose)`
- Models: TTS extensions include cosy_tts_python, qwen3_tts_python, vibevoice_tts_websocket_python, nvidia_riva_tts_python, openai_tts2_python, fish_audio, sarvam_http_tts, dubverse_tts, smallest, elevenlabs, cartesia, rime, azure, polly and more
- Streaming: yes
- Indic/Hindi: sarvam_http_tts and dubverse_tts (Indian vendors) extensions
- Notes: 11k stars. Heavier to adopt than Pipecat/LiveKit; TEN VAD and TEN Turn Detection are useful standalone.
- https://github.com/TEN-framework/ten-framework | docs: https://theten.ai/docs

### FastRTC  (Gradio (Hugging Face))
Python library turning any function into a realtime WebRTC/WebSocket audio stream with pause detection and optional built-in STT/TTS.
- Licence: MIT | Open source: True | Status: maintained (last activity 2026-01-12)
- Use directly: yes: pip ready | Install: `pip install 'fastrtc[vad, tts]'`
- Models: Built-in TTS helper (get_tts_model; Kokoro per docs) or any user generator yielding audio chunks
- Streaming: yes (generator of audio chunks)
- Notes: PyPI 0.0.34 (2025-11-24); activity slowed. Good for demos, not production telephony.
- https://github.com/gradio-app/fastrtc | docs: https://fastrtc.org

### Vocode  (Vocode)
Early open-source voice-agent library (telephony, STT/LLM/TTS).
- Licence: MIT | Open source: True | Status: stale (last activity 2024-11-15)
- Use directly: no: stale | Install: `pip install vocode`
- Models: Cloud TTS synthesizers (ElevenLabs, Azure, etc.) plus Coqui
- Streaming: yes
- Notes: PyPI last 0.1.113 (2024-06-17). Do not start new work on it.
- https://github.com/vocodedev/vocode-core

### RealtimeTTS  (Kolja Beigel)
Python library that converts streamed LLM text into low-latency audio with sentence splitting and many engine backends.
- Licence: MIT | Open source: True | Status: active (last activity 2026-09-19)
- Use directly: yes: pip ready | Install: `pip install 'realtimetts[all]'`
- Models: Engines dir: kokoro, orpheus, chatterbox, coqui (XTTS), piper, parler, pocket (+gpu), qwen (+cpu), higgs, moss_tts, neutts, omnivoice, soprano, sopro, zipvoice, luxtts, style(TTS2), edge, openai, elevenlabs, azure, cartesia, minimax, typecast, camb, gtts, system
- Streaming: yes
- Indic/Hindi: via engines that support Hindi (Kokoro, OmniVoice, XTTS)
- Notes: PyPI 0.8.6 (2026-09-20). Handy for rapid A/B of local engines inside one streaming loop.
- https://github.com/KoljaB/RealtimeTTS

### Ultravox  (Fixie.ai)
Speech-in LLM (audio encoder + Llama/Gemma/Qwen) that skips ASR; outputs text, so it still needs an external TTS.
- Licence: MIT (code); weights follow base-LLM licences | Open source: True | Status: maintained (last activity 2025-12-12)
- Use directly: yes: HF weights + vLLM | Install: `pip install vllm (fixie-ai/ultravox-* checkpoints)`
- Models: Ultravox checkpoints; no TTS
- Streaming: n.a. (text out)
- Notes: LiveKit and Pipecat both have ultravox plugins.
- https://github.com/fixie-ai/ultravox | docs: https://ultravox.ai

### Bolna  (Bolna (India))
Open-source conversational voice-agent orchestration focused on telephony, built by an Indian team.
- Licence: MIT | Open source: True | Status: active (last activity 2026-09-25)
- Use directly: yes: pip / docker | Install: `pip install bolna`
- Models: Synthesizers: sarvam, smallest, azure, cartesia, deepgram, elevenlabs, gemini, openai, polly, rime, soniox, pixa, kalpa, maya, plus generic stream_synthesizer
- Streaming: yes
- Indic/Hindi: Indian TTS vendors (sarvam, smallest, pixa, kalpa, maya) first-class; Hindi telephony use cases
- Notes: PyPI 0.10.262 (2026-09-25). No self-hosted open TTS synthesizer; you would add one.
- https://github.com/bolna-ai/bolna | docs: https://docs.bolna.ai

### Unmute (Kyutai)  (Kyutai)
Wraps any text LLM with Kyutai's streaming STT and TTS (Delayed Streams Modeling) for low-latency voice chat.
- Licence: MIT (unmute); Kyutai DSM code Apache-2.0; TTS weights CC-BY-4.0 per Kyutai | Open source: True | Status: active (last activity 2026-09-09)
- Use directly: yes: docker compose (GPU) | Install: `git clone https://github.com/kyutai-labs/unmute && docker compose up`
- Models: Kyutai TTS 1.6B (DSM), Kyutai STT; LLM via vLLM
- Streaming: yes (text-streaming in, audio-streaming out)
- Indic/Hindi: No; Kyutai TTS is EN/FR
- Notes: Kyutai's Rust server (moshi-server) is the reference for true text-in-streaming TTS; the pattern is worth copying even if the model is not.
- https://github.com/kyutai-labs/unmute | docs: https://github.com/kyutai-labs/delayed-streams-modeling

### Vapi (open parts)  (Vapi)
Hosted voice-agent platform; open parts are server SDKs and a Custom TTS webhook integration.
- Licence: Proprietary platform; SDK repos (e.g., VapiAI/server-sdk-python) have no licence file on GitHub | Open source: False | Status: active (last activity 2026-09-25 (server-sdk-python))
- Use directly: partial: hosted platform with custom TTS endpoint | Install: `pip install vapi_server_sdk`
- Models: Custom TTS: Vapi POSTs text to your endpoint and you return raw PCM, which Vapi streams to the caller
- Streaming: yes (PCM streamed from your endpoint)
- Notes: Lets you keep the self-hosted Hindi TTS while using Vapi for orchestration/telephony.
- https://docs.vapi.ai/customization/custom-voices/custom-tts | docs: https://github.com/VapiAI/server-sdk-python

## 5. Data processing / preparation pipelines
The typical in-the-wild TTS data recipe (Emilia-Pipe style): loudness normalise -> source separation -> VAD/diarization -> segment -> ASR transcribe (Indic ASR for Hindi) -> forced align -> quality filter (DNSMOS/UTMOS, SNR/C50) -> codec tokenise -> shard (WebDataset / lhotse / HF datasets).

### Emilia-Pipe  (open-mmlab Amphion)
Open pipeline that turned in-the-wild video/podcast audio into the Emilia TTS corpus.
- Licence: MIT (code); Emilia dataset CC BY-NC 4.0 | Open source: True | Status: maintained (last activity 2026-03-25 (Amphion repo))
- Use directly: partial: repo checkout + config.json + model downloads | Install: `git clone Amphion; cd preprocessors/Emilia; pip install -r requirements.txt`
- Models: Pipeline components: UVR-MDX-NET-Inst_HQ_3 (source separation), pyannote speaker-diarization-3.1, Silero VAD, WhisperX (medium) ASR, DNSMOS filtering
- Streaming: n.a.
- Indic/Hindi: Emilia covers En, Zh, De, Fr, Ja, Ko only; swapping WhisperX for an Indic ASR is required for Hindi
- Notes: Best template to copy for a Hindi/Hinglish scrape pipeline; main_multi.py for multi-GPU.
- https://github.com/open-mmlab/Amphion/tree/main/preprocessors/Emilia

### Data-Speech (dataspeech)  (Hugging Face)
Scripts that annotate speech datasets with pitch, speaking rate, SNR, C50 and natural-language descriptions for Parler-TTS style training.
- Licence: MIT | Open source: True | Status: stale (last activity 2024-09-03)
- Use directly: partial: repo checkout | Install: `git clone https://github.com/huggingface/dataspeech`
- Models: Parler-TTS (description-conditioned); annotations reusable for any controllable TTS
- Streaming: n.a.
- Indic/Hindi: AI4Bharat's Indic Parler-TTS used this annotation style (not re-verified in repo)
- Notes: Still the simplest way to get per-utterance SNR / C50 / pitch / rate columns; uses Brouhaha and PENN.
- https://github.com/huggingface/dataspeech

### NeMo Speech Data Processor (SDP)  (NVIDIA)
Config-driven processors for building speech datasets (download, normalise, filter, ASR-based cleaning, manifest writing).
- Licence: Apache-2.0 | Open source: True | Status: maintained (last activity 2026-03-29)
- Use directly: partial: repo checkout + YAML configs | Install: `git clone https://github.com/NVIDIA/NeMo-speech-data-processor`
- Models: dataset_configs for arabic, armenian, english, georgian, italian, kazakh, portuguese, spanish, uzbek, multilingual, ipl, and a tts/ytc (YouTube-commons TTS) config
- Streaming: n.a.
- Indic/Hindi: No Hindi config in dataset_configs; processors are language-agnostic
- Notes: Pairs with NeMo Curator (below) for scale.
- https://github.com/NVIDIA/NeMo-speech-data-processor | docs: https://nvidia.github.io/NeMo-speech-data-processor/

### NeMo Curator (audio curation)  (NVIDIA)
Ray-based GPU data-curation toolkit; audio pipelines do ASR transcription, WER filtering, quality assessment, tagging and diarization.
- Licence: Apache-2.0 | Open source: True | Status: active (last activity 2026-09-23)
- Use directly: yes: pip / container | Install: `pip install nemo-curator`
- Models: NeMo ASR models for transcription/WER filter
- Streaming: n.a.
- Notes: Repo moved NVIDIA/NeMo-Curator -> NVIDIA-NeMo/Curator. 26.02 introduced Ray pipelines for audio.
- https://github.com/NVIDIA-NeMo/Curator | docs: https://docs.nvidia.com/nemo/curator/latest/curate-audio

### Lhotse  (lhotse-speech (k2-fsa ecosystem))
Data representation library (Recordings/Supervisions/Cuts) with 100+ corpus recipes, on-the-fly features and Shar sharded format.
- Licence: Apache-2.0 | Open source: True | Status: active (last activity 2026-09-24)
- Use directly: yes: pip ready | Install: `pip install lhotse`
- Models: Used by icefall, ZipVoice, NeMo (lhotse dataloading), ESPnet partially
- Streaming: n.a.
- Indic/Hindi: Recipes include cmu_indic, mls; others not Indic-specific
- Notes: PyPI 1.33.0 (2026-04-20). Also has emilia and libritts recipes.
- https://github.com/lhotse-speech/lhotse | docs: https://lhotse.readthedocs.io

### WebDataset  (webdataset (NVIDIA-origin))
Tar-shard streaming dataset format and loader for large-scale training.
- Licence: BSD-3-Clause | Open source: True | Status: maintained (last activity 2026-02-09)
- Use directly: yes: pip ready | Install: `pip install webdataset`
- Models: Format used by Emilia (HF webdataset shards), many codec-LM trainers
- Streaming: n.a.
- Notes: PyPI 1.0.2 (2025-06-19).
- https://github.com/webdataset/webdataset

### Hugging Face datasets  (Hugging Face)
Dataset loading/processing library with Audio feature, streaming mode and Parquet/Arrow storage.
- Licence: Apache-2.0 | Open source: True | Status: active (last activity 2026-09-24)
- Use directly: yes: pip ready | Install: `pip install datasets`
- Models: Everything on the Hub (IndicVoices-R, Rasa, Emilia, etc.)
- Streaming: yes (dataset streaming)
- Indic/Hindi: Most Indic TTS corpora are distributed as HF datasets
- Notes: PyPI 5.0.1 (2026-07-28). v4+ decodes audio via torchcodec.
- https://github.com/huggingface/datasets | docs: https://huggingface.co/docs/datasets

### Demucs  (Alexandre Defossez (originally Meta))
Hybrid Transformer music/vocal source separation, used to strip background music.
- Licence: MIT | Open source: True | Status: maintained (last activity 2026-08-31 (adefossez/demucs))
- Use directly: yes: pip ready | Install: `pip install demucs`
- Models: htdemucs, htdemucs_ft, mdx models
- Streaming: no
- Notes: facebookresearch/demucs is archived (2024-04); the author's fork is where development continues; PyPI 4.1.0 (2026-07-11).
- https://github.com/adefossez/demucs

### UVR / python-audio-separator  (Anjok07 (UVR GUI); nomadkaraoke (python-audio-separator))
Ultimate Vocal Remover model zoo (MDX-Net, VR, Demucs, Roformer) as GUI and as a pip-installable CLI/library.
- Licence: MIT | Open source: True | Status: active (last activity 2026-08-27 (audio-separator); UVR GUI 2025-03-13)
- Use directly: yes: pip ready (audio-separator) | Install: `pip install 'audio-separator[gpu]'`
- Models: UVR MDX-Net (e.g., UVR-MDX-NET-Inst_HQ_3 used by Emilia), VR arch, Demucs, MelBand/BS-Roformer
- Streaming: no
- Notes: PyPI audio-separator 0.47.0 (2026-08-27). ZFTurbo/Music-Source-Separation-Training (2026-09) trains Roformer separators.
- https://github.com/nomadkaraoke/python-audio-separator | docs: https://github.com/Anjok07/ultimatevocalremovergui

### DeepFilterNet  (Hendrik Schroter (Rikorose))
Real-time full-band speech denoiser.
- Licence: MIT OR Apache-2.0 (dual; GitHub shows NOASSERTION) | Open source: True | Status: stale (last activity 2024-10-17)
- Use directly: yes: pip ready | Install: `pip install deepfilternet`
- Models: DeepFilterNet 1/2/3
- Streaming: yes (real-time capable)
- Notes: PyPI 0.5.6 (2023-08-31). Still widely used; denoising TTS training data can add artefacts, so prefer filtering over enhancing.
- https://github.com/Rikorose/DeepFilterNet

### Resemble-Enhance  (Resemble AI)
Speech denoiser + enhancer (bandwidth extension) for restoring noisy recordings.
- Licence: MIT | Open source: True | Status: stale (last activity 2024-12-03)
- Use directly: yes: pip ready | Install: `pip install resemble-enhance`
- Models: Resemble-Enhance denoiser/enhancer
- Streaming: no
- Notes: PyPI 0.0.1 (2023-12-14).
- https://github.com/resemble-ai/resemble-enhance

### VoiceFixer  (Haohe Liu)
General speech restoration (noise, reverb, clipping, low bandwidth).
- Licence: MIT | Open source: True | Status: stale (last activity 2025-02-17)
- Use directly: yes: pip ready | Install: `pip install voicefixer`
- Models: VoiceFixer
- Streaming: no
- https://github.com/haoheliu/voicefixer

### Sidon  (sarulab-speech (UTokyo))
Speech restoration model and training code intended for cleansing TTS training datasets (2025-26 successor to Miipher-style restoration).
- Licence: MIT | Open source: True | Status: maintained (last activity 2026-04-24)
- Use directly: partial: repo checkout | Install: `git clone https://github.com/sarulab-speech/Sidon`
- Models: Sidon restoration model
- Streaming: no
- Notes: Newer option to evaluate vs Resemble-Enhance.
- https://github.com/sarulab-speech/Sidon

### ClearerVoice-Studio  (ModelScope (Alibaba Tongyi))
Toolkit with pretrained speech enhancement, separation, super-resolution and target-speaker extraction (MossFormer family).
- Licence: Apache-2.0 | Open source: True | Status: maintained (last activity 2025-08-14)
- Use directly: yes: pip ready | Install: `pip install clearvoice`
- Models: MossFormer2/MossFormerGAN SE, MossFormer2 separation, super-resolution models
- Streaming: no
- Notes: 4.5k stars.
- https://github.com/modelscope/ClearerVoice-Studio

### Silero VAD  (Silero)
Small, fast, language-agnostic voice activity detector (PyTorch/ONNX).
- Licence: MIT | Open source: True | Status: active (last activity 2026-09-23)
- Use directly: yes: pip ready | Install: `pip install silero-vad`
- Models: Silero VAD v5/v6
- Streaming: yes (chunked VAD)
- Indic/Hindi: language-agnostic
- Notes: PyPI 6.2.3 (2026-09-23). Also the default VAD in LiveKit/Pipecat. TEN VAD is an alternative.
- https://github.com/snakers4/silero-vad

### pyannote.audio  (pyannote (pyannoteAI))
Speaker diarization, VAD, overlap detection and speaker embedding toolkit.
- Licence: MIT (code); pretrained pipelines gated on HF | Open source: True | Status: active (last activity 2026-09-24)
- Use directly: yes: pip ready | Install: `pip install pyannote.audio`
- Models: speaker-diarization-community-1 (open), speaker-diarization-3.1, segmentation-3.0, WeSpeaker embeddings
- Streaming: no
- Indic/Hindi: language-agnostic
- Notes: PyPI 4.0.7 (2026-06-30). Use to drop multi-speaker / overlapped segments.
- https://github.com/pyannote/pyannote-audio

### Brouhaha  (Marianne Metais et al.)
Joint VAD + SNR + C50 (reverberation) estimator per frame, used to filter noisy/reverberant clips.
- Licence: MIT | Open source: True | Status: maintained (last activity 2026-05-23)
- Use directly: partial: pip install from git | Install: `pip install git+https://github.com/marianne-m/brouhaha-vad`
- Models: Brouhaha model (pyannote-based)
- Streaming: no
- Indic/Hindi: language-agnostic
- Notes: Used inside Data-Speech.
- https://github.com/marianne-m/brouhaha-vad

### WhisperX  (Max Bain)
Batched faster-whisper ASR plus wav2vec2 word-level alignment and pyannote diarization.
- Licence: BSD-2-Clause | Open source: True | Status: active (last activity 2026-08-30)
- Use directly: yes: pip ready | Install: `pip install whisperx`
- Models: faster-whisper models; wav2vec2 align models per language
- Streaming: no
- Indic/Hindi: Default align model for hi is theainerd/Wav2Vec2-large-xlsr-hindi (alignment.py); Whisper Hindi WER is weak vs Indic ASR
- Notes: PyPI 3.8.6 (2026-05-25).
- https://github.com/m-bain/whisperX

### Montreal Forced Aligner  (MontrealCorpusTools)
Kaldi-based phone/word forced aligner with pretrained acoustic models and dictionaries.
- Licence: MIT | Open source: True | Status: active (last activity 2026-08-20)
- Use directly: yes: conda / pip | Install: `conda install -c conda-forge montreal-forced-aligner`
- Models: Pretrained MFA acoustic models + dictionaries
- Streaming: n.a.
- Indic/Hindi: mfa-models repo has a hindi-urdu MFA acoustic config and a Hindi dictionary (Common Voice Hindi corpus)
- Notes: PyPI 3.4.2 (2026-08-20). Needed for duration-based models (FastSpeech2/Piper); codec-LM TTS does not need alignments.
- https://github.com/MontrealCorpusTools/Montreal-Forced-Aligner | docs: https://montreal-forced-aligner.readthedocs.io

### ctc-forced-aligner  (Mahmoud Ashraf)
CTC forced alignment using MMS/wav2vec2 models with uroman romanisation, 1,100+ languages.
- Licence: BSD-2-Clause (code); MMS-300m aligner weights CC-BY-NC | Open source: True | Status: active (last activity 2026-09-07)
- Use directly: yes: pip ready | Install: `pip install git+https://github.com/MahmoudAshraf97/ctc-forced-aligner.git`
- Models: MMS-based aligner (default), any HF CTC wav2vec2/HuBERT model
- Streaming: no
- Indic/Hindi: Hindi via ISO 639-3 'hin' + --romanize; handles Devanagari and code-mixed text via uroman
- Notes: Replacement for torchaudio's MMS aligner (see torchaudio entry). PyPI 1.0.2 (2025-02-09).
- https://github.com/MahmoudAshraf97/ctc-forced-aligner

### torchaudio (forced_align / MMS aligner)  (PyTorch)
PyTorch audio library; in maintenance mode since 2.8/2.9.
- Licence: BSD-2-Clause | Open source: True | Status: maintained (last activity 2026-09-24 (repo); PyPI 2.11.0 (2026-03-23))
- Use directly: partial: forced_align was deprecated in 2.8 and REMOVED in 2.9 | Install: `pip install torchaudio<2.9 (for forced_align)`
- Models: MMS_FA bundle (older versions)
- Streaming: n.a.
- Indic/Hindi: MMS_FA covered Indic via romanisation (pre-2.9)
- Notes: README: 'transitioned TorchAudio into a maintenance phase... deprecated from 2.8 and removed in 2.9' incl. forced_align. Pin or migrate to ctc-forced-aligner / NeMo Forced Aligner.
- https://github.com/pytorch/audio | docs: https://pytorch.org/audio/main/

### NeMo Forced Aligner (NFA)  (NVIDIA)
Tool in NeMo that produces token/word/segment timestamps using any NeMo CTC or hybrid ASR model.
- Licence: Apache-2.0 | Open source: True | Status: active (last activity 2026-09-24 (NeMo repo))
- Use directly: partial: NeMo install + tools/nemo_forced_aligner script | Install: `pip install nemo-toolkit[asr]; python tools/nemo_forced_aligner/align.py`
- Models: NeMo CTC/Hybrid models (Parakeet, FastConformer, IndicConformer NeMo checkpoints)
- Streaming: n.a.
- Indic/Hindi: Works for Hindi when pointed at a Hindi NeMo CTC model such as AI4Bharat IndicConformer
- Notes: Same tools/ dir also has ctc_segmentation and speech_data_explorer (useful for manual QA).
- https://github.com/NVIDIA-NeMo/Speech/tree/main/tools/nemo_forced_aligner

### pyloudnorm  (Christian Steinmetz)
ITU-R BS.1770-4 loudness meter and normaliser.
- Licence: MIT | Open source: True | Status: maintained (last activity 2026-01-04)
- Use directly: yes: pip ready | Install: `pip install pyloudnorm`
- Models: n.a.
- Streaming: n.a.
- Notes: PyPI 0.2.0 (2026-01-04). Normalise to e.g. -23 LUFS before training.
- https://github.com/csteinmetz1/pyloudnorm

### audiomentations  (Iver Jordal)
Waveform augmentation library (noise, RIR, codecs, pitch, gain).
- Licence: MIT | Open source: True | Status: maintained (last activity 2026-04-13)
- Use directly: yes: pip ready | Install: `pip install audiomentations`
- Models: n.a.
- Streaming: n.a.
- Notes: More useful for ASR/eval robustness and reference-audio augmentation than for TTS targets.
- https://github.com/iver56/audiomentations

## 6. Text frontends (normalisation, transliteration, G2P, tokenizers)
For Hinglish the frontend is the hardest part: decide ONE canonical script per token (most open Indic TTS expect Devanagari for Hindi words and Latin for English words), detect romanized Hindi (IndicLID), transliterate it (IndicXlit / indic-transliteration), and verbalise numbers, currency, dates and phone numbers in the right language (NeMo TN 'hi', indic-numtowords). Codec-LM TTS usually consumes graphemes directly (no G2P), so G2P matters mainly for Piper/Kokoro/VITS style models.

### NeMo Text Processing (TN/ITN)  (NVIDIA)
WFST (Pynini) text normalisation and inverse normalisation grammars for ASR and TTS.
- Licence: Apache-2.0 | Open source: True | Status: active (last activity 2026-09-23)
- Use directly: yes: pip ready (needs pynini) | Install: `pip install nemo-text-processing`
- Models: Model-agnostic frontend; used by NeMo TTS/Riva
- Streaming: n.a. (sentence-level, fast)
- Indic/Hindi: TN grammars include hi (Hindi); ITN includes hi, hi_en (Hinglish) and mr. TN also has en, ar, de, es, fr, hu, hy, it, ja, ko, pt, ru, rw, sv, vi, zh
- Notes: PyPI 1.2.0 (2026-06-05). Only open, maintained WFST TN found with a Hindi grammar; best base for Hinglish number/date/currency verbalisation.
- https://github.com/NVIDIA/NeMo-text-processing | docs: https://docs.nvidia.com/nemo-framework/user-guide/latest/nemotoolkit/nlp/text_normalization/wfst/wfst_text_normalization.html

### WeTextProcessing  (wenet-e2e)
Production WFST TN/ITN with C++ runtime.
- Licence: Apache-2.0 | Open source: True | Status: active (last activity 2026-07-29)
- Use directly: yes: pip ready | Install: `pip install WeTextProcessing`
- Models: Used by CosyVoice and other Chinese TTS stacks
- Streaming: n.a.
- Indic/Hindi: No; tn/ has chinese, english, japanese only
- Notes: PyPI 1.2.0 (2026-06-10). Relevant only if you fine-tune CosyVoice (its default frontend).
- https://github.com/wenet-e2e/WeTextProcessing

### indic-numtowords  (AI4Bharat (mirrored by Sarvam))
Lightweight number-to-words library for Indian languages and English.
- Licence: MIT | Open source: True | Status: maintained (last activity 2025-09-30 (AI4Bharat repo); PyPI 1.1.0 2025-08-18; Sarvam fork pushed 2026-04-15)
- Use directly: yes: pip ready | Install: `pip install indic-numtowords`
- Models: n.a.
- Streaming: n.a.
- Indic/Hindi: num2words(n, lang='hi' etc.) for Indian languages incl. Hindi; Indian numbering (lakh/crore)
- Notes: Handy complement to NeMo TN for spoken Hindi numerals.
- https://github.com/AI4Bharat/indic-numtowords | docs: https://github.com/sarvamai/indic-numtowords

### Indic NLP Library  (Anoop Kunchukuttan)
Indic script normalisation, tokenisation, script conversion and romanisation utilities.
- Licence: MIT | Open source: True | Status: stale (last activity 2024-06-07)
- Use directly: yes: pip ready | Install: `pip install indic-nlp-library`
- Models: n.a.
- Streaming: n.a.
- Indic/Hindi: Unicode normaliser for Devanagari (nukta, visarga, chandrabindu variants), sentence splitter, ITRANS romanisation
- Notes: PyPI 0.92 (2023-05-15). Sarvam maintains forks (sarvamai/indic_nlp_library 2025-05, indic_nlp_library_rdt 2026-02). Still the standard Devanagari Unicode normaliser.
- https://github.com/anoopkunchukuttan/indic_nlp_library

### IndicLID  (AI4Bharat)
Language identifier for 22 Indian languages in both native script and romanized text.
- Licence: no licence file on GitHub (check model card) | Open source: True | Status: maintained (last activity 2025-12-02)
- Use directly: partial: repo checkout + model download | Install: `git clone https://github.com/AI4Bharat/IndicLID`
- Models: n.a.
- Streaming: n.a.
- Indic/Hindi: Detects romanized Hindi vs English tokens, the first step for Hinglish routing
- Notes: Use word/span-level to decide which romanized words to transliterate to Devanagari.
- https://github.com/AI4Bharat/IndicLID

### IndicXlit (ai4bharat-transliteration)  (AI4Bharat)
Neural transliteration models (romanized <-> native) for 21 Indic languages.
- Licence: MIT | Open source: True | Status: stale (last activity 2023-10-13 (repo); PyPI 1.1.3 2022-09-14)
- Use directly: yes: pip (old, pins fairseq) | Install: `pip install ai4bharat-transliteration`
- Models: n.a.
- Streaming: n.a.
- Indic/Hindi: Romanized Hindi -> Devanagari (Hinglish normalisation) with top-k candidates
- Notes: Best open quality for Hinglish romanized -> Devanagari but depends on archived fairseq; plan to export the model or wrap it in its own container.
- https://github.com/AI4Bharat/IndicXlit

### indic-transliteration (sanscript)  (indic-transliteration community)
Rule-based transliteration between Indic scripts and romanisation schemes (ITRANS, IAST, HK, OPTITRANS).
- Licence: MIT | Open source: True | Status: active (last activity 2026-09-08)
- Use directly: yes: pip ready | Install: `pip install indic-transliteration`
- Models: n.a.
- Streaming: n.a.
- Indic/Hindi: Deterministic Devanagari <-> scheme conversion; not suited to informal Hinglish spelling
- Notes: PyPI 2.3.82 (2026-04-06).
- https://github.com/indic-transliteration/indic_transliteration_py

### eSpeak NG  (espeak-ng community)
Formant synthesizer whose rule-based phonemiser is the de facto multilingual G2P backend.
- Licence: GPL-3.0 | Open source: True | Status: active (last activity 2026-09-22)
- Use directly: yes: apt/brew + espeakng-loader | Install: `apt install espeak-ng  |  pip install espeakng-loader`
- Models: Phoneme frontend for Piper, Kokoro (fallback), VITS, StyleTTS2, XTTS-era models
- Streaming: n.a.
- Indic/Hindi: hi_rules, hi_list, hi_emoji dictionaries in dictsource
- Notes: GPL: linking it makes your binary GPL (why Piper went GPL). Call as a separate process to keep boundaries clean.
- https://github.com/espeak-ng/espeak-ng

### phonemizer  (bootphon (CoML))
Python wrapper for espeak-ng / festival / segments phonemisation.
- Licence: GPL-3.0 | Open source: True | Status: active (last activity 2026-08-04)
- Use directly: yes: pip ready | Install: `pip install phonemizer`
- Models: Used by VITS, StyleTTS2, many recipes
- Streaming: n.a.
- Indic/Hindi: via espeak-ng hi
- Notes: PyPI 3.4.0 (2026-07-31).
- https://github.com/bootphon/phonemizer

### misaki  (hexgrad (Kokoro))
G2P library built for Kokoro: dictionary + rules for English, with ja/ko/zh modules and espeak fallback for others.
- Licence: Apache-2.0 | Open source: True | Status: maintained (last activity 2025-08-11)
- Use directly: yes: pip ready | Install: `pip install 'misaki[en]'`
- Models: Kokoro-82M
- Streaming: n.a.
- Indic/Hindi: No native Hindi module; Hindi goes through espeak-ng fallback
- Notes: PyPI 0.9.4 (2025-04-05).
- https://github.com/hexgrad/misaki

### g2p_en  (Kyubyong Park)
English G2P (CMUdict + neural fallback) producing ARPAbet.
- Licence: Apache-2.0 | Open source: True | Status: stale (last activity 2023-01-05 (repo); PyPI 2.1.0 2019-12-31)
- Use directly: yes: pip ready | Install: `pip install g2p_en`
- Models: FastSpeech2 / Tacotron-era English recipes
- Streaming: n.a.
- Notes: Frozen but stable.
- https://github.com/Kyubyong/g2p

### gruut  (rhasspy)
Tokenizer, text cleaner and phonemizer for many languages (used by early Piper/Coqui).
- Licence: MIT | Open source: True | Status: archived (last activity 2024-11-15)
- Use directly: no: archived | Install: `pip install gruut`
- Models: Coqui/Larynx legacy
- Streaming: n.a.
- Notes: GitHub archived flag true.
- https://github.com/rhasspy/gruut

### CharsiuG2P  (Jian Zhu (lingjzhu))
ByT5-based multilingual G2P covering 100 languages.
- Licence: MIT | Open source: True | Status: stale (last activity 2023-05-26)
- Use directly: yes: HF transformers checkpoints | Install: `pip install transformers (charsiu/g2p_multilingual_byT5_*)`
- Models: n.a.
- Streaming: n.a.
- Indic/Hindi: Hindi training data (data/train/hin.tsv) included
- Notes: Useful as a neural fallback for Devanagari words not handled by rules.
- https://github.com/lingjzhu/CharsiuG2P

### Epitran  (David Mortensen (CMU))
Rule-based orthography-to-IPA transliteration for 100+ language-script pairs.
- Licence: MIT | Open source: True | Status: maintained (last activity 2026-06-18)
- Use directly: yes: pip ready | Install: `pip install epitran`
- Models: n.a.
- Streaming: n.a.
- Indic/Hindi: Maps hin-Deva, mar-Deva, ben-Beng, urd-Arab present
- Notes: PyPI 1.35.2 (2026-06-18). Needs schwa-deletion care for Hindi.
- https://github.com/dmort27/epitran

### SentencePiece  (Google)
Unsupervised subword tokenizer (BPE/unigram) used by most TTS/LLM text encoders.
- Licence: Apache-2.0 | Open source: True | Status: active (last activity 2026-09-22)
- Use directly: yes: pip ready | Install: `pip install sentencepiece`
- Models: General-purpose; used for text tokenizers in many ASR/TTS recipes (e.g., NeMo, ESPnet BPE)
- Streaming: n.a.
- Indic/Hindi: Train a joint EN+Devanagari vocab when adding Hindi to a model whose tokenizer fragments Devanagari
- Notes: PyPI 0.2.2 (2026-07-12).
- https://github.com/google/sentencepiece

## 7. ASR used inside TTS data pipelines and evals (Indic focus)
Two jobs: (a) transcribe scraped Hindi/Hinglish audio for training, (b) compute WER/CER on synthesized audio for eval and RL rewards. For Hindi, Indic-trained ASR beats Whisper by a wide margin (Vistaar benchmark). For Hinglish, run two ASRs or a code-switch-capable one and compare in a transliteration-normalised space.

### OpenAI Whisper large-v3 / faster-whisper  (OpenAI / SYSTRAN)
Multilingual ASR (99 languages); faster-whisper is the CTranslate2 reimplementation (~4x faster).
- Licence: MIT (code); Apache-2.0 (large-v3 weights per HF card) | Open source: True | Status: maintained (last activity openai/whisper 2026-08-31; faster-whisper 2025-11-19 (PyPI 1.2.1 2025-10-31))
- Use directly: yes: pip ready | Install: `pip install faster-whisper`
- Models: Whisper tiny..large-v3, large-v3-turbo, distil-whisper
- Streaming: no (chunked only)
- Indic/Hindi: Hindi supported (hi in model card); WER on Hindi is clearly worse than IndicWhisper/IndicConformer per Vistaar
- Notes: Used by Emilia-Pipe (via WhisperX) and seed-tts-eval (English WER). Transcribes Hinglish often in Latin script.
- https://github.com/SYSTRAN/faster-whisper | docs: https://github.com/openai/whisper

### IndicConformer (AI4Bharat)  (AI4Bharat)
600M multilingual Conformer ASR (CTC and RNNT decoding) for all 22 scheduled Indian languages.
- Licence: MIT (HF card) | Open source: True | Status: maintained (last activity 2026-02-07 (HF); GitHub IndicConformerASR 2025-06-20)
- Use directly: yes: HF transformers remote code / NeMo | Install: `transformers AutoModel.from_pretrained('ai4bharat/indic-conformer-600m-multilingual', trust_remote_code=True)`
- Models: indic-conformer-600m-multilingual; per-language NeMo checkpoints
- Streaming: no
- Indic/Hindi: Hindi + 21 other Indian languages (IN-22)
- Notes: ~520k downloads. Recommended Hindi ASR for data labelling and TTS CER eval; pair with NeMo Forced Aligner.
- https://huggingface.co/ai4bharat/indic-conformer-600m-multilingual | docs: https://github.com/AI4Bharat/IndicConformerASR

### IndicWhisper / Vistaar  (AI4Bharat)
Whisper fine-tuned on Indian-language data plus the Vistaar suite of 59 ASR benchmarks across 12 languages.
- Licence: MIT | Open source: True | Status: maintained (last activity 2025-06-08)
- Use directly: partial: repo checkout + checkpoint download | Install: `git clone https://github.com/AI4Bharat/vistaar`
- Models: IndicWhisper (Whisper-medium based)
- Streaming: no
- Indic/Hindi: 12 Indian languages incl. Hindi; README shows lowest WER on most Hindi Vistaar subsets
- Notes: No 'ai4bharat/IndicWhisper' HF repo found; checkpoints linked from the GitHub README.
- https://github.com/AI4Bharat/vistaar

### NVIDIA Parakeet / Canary / Nemotron ASR Streaming  (NVIDIA)
FastConformer ASR family in NeMo: Parakeet-TDT (fast), Canary (ASR+AST), Nemotron ASR Streaming (cache-aware low-latency).
- Licence: Parakeet-TDT-0.6b-v3 and Canary-1b-v2: CC-BY-4.0; Nemotron-3.5-ASR-Streaming: NVIDIA open model licence (card: other) | Open source: True | Status: active (last activity 2026-09-10 (nemotron-3.5-asr-streaming HF))
- Use directly: yes: pip nemo-toolkit[asr] / transformers (parakeet) | Install: `pip install nemo-toolkit[asr]`
- Models: parakeet-tdt-0.6b-v3 (25 EU langs), canary-1b-v2 (25 langs), nemotron-3.5-asr-streaming-0.6b (card lists 35 languages incl. hi)
- Streaming: yes (Nemotron ASR Streaming 80ms-1s latency)
- Indic/Hindi: Hindi only in nemotron-3.5-asr-streaming-0.6b; Parakeet v3 and Canary v2 cards do NOT list hi
- Notes: Nemotron streaming ASR is also a strong candidate for the voice agent's own STT.
- https://huggingface.co/nvidia/nemotron-3.5-asr-streaming-0.6b | docs: https://github.com/NVIDIA-NeMo/Speech

### FunASR / Paraformer  (ModelScope (Alibaba))
ASR toolkit with Paraformer, SenseVoice, VAD (fsmn), punctuation and streaming ASR; used in CosyVoice/seed-tts-eval for Chinese WER.
- Licence: MIT (code); model licences vary | Open source: True | Status: active (last activity 2026-09-25)
- Use directly: yes: pip ready | Install: `pip install funasr`
- Models: Paraformer(-zh, -large), SenseVoiceSmall, Fun-ASR, fsmn-vad, ct-punc
- Streaming: yes (paraformer-zh-streaming)
- Indic/Hindi: No Hindi Paraformer
- Notes: PyPI 1.4.16 (2026-09-18). Paraformer-zh is the standard for Chinese WER in seed-tts-eval.
- https://github.com/modelscope/FunASR

### SenseVoice  (FunAudioLLM / Qwen audio team)
Small non-autoregressive ASR + LID + emotion + audio-event model.
- Licence: MIT (code); model licence 'other' on HF | Open source: True | Status: active (last activity 2026-09-22)
- Use directly: yes: via funasr | Install: `pip install funasr (FunAudioLLM/SenseVoiceSmall)`
- Models: SenseVoiceSmall
- Streaming: no
- Indic/Hindi: No (zh, yue, en, ja, ko)
- Notes: Repo moved FunAudioLLM -> QwenAudio. Emotion/event tags useful for tagging expressive data (English only).
- https://github.com/QwenAudio/SenseVoice

### Qwen3-ASR (+ Qwen3-ForcedAligner)  (Qwen (Alibaba))
LLM-based ASR (0.6B/1.7B) with language ID for 30 languages + 22 Chinese dialects, plus a NAR forced aligner.
- Licence: Apache-2.0 | Open source: True | Status: active (last activity 2026-06-26)
- Use directly: yes: pip / vLLM | Install: `pip install qwen-asr`
- Models: Qwen3-ASR-1.7B, Qwen3-ASR-0.6B, Qwen3-ForcedAligner-0.6B
- Streaming: yes (repo lists streaming inference mode)
- Indic/Hindi: Hindi (hi) supported for ASR; ForcedAligner does NOT include Hindi (11 langs)
- Notes: 2M downloads. Second-opinion ASR for Hindi/Hinglish and for English WER.
- https://github.com/QwenLM/Qwen3-ASR | docs: https://huggingface.co/Qwen/Qwen3-ASR-1.7B

## 8. Evaluation toolkits
Minimum eval harness for EN+HI+Hinglish: CER/WER with a Hindi ASR (IndicConformer) + English ASR (Whisper-large-v3) after transliteration-normalising both sides; speaker SIM with WavLM-large-SV (seed-tts-eval style); UTMOSv2 for naturalness (English-trained; treat Hindi scores as relative only); TTFA/RTF latency under concurrency; then human MUSHRA/CMOS with native Hindi raters (Saffron).

### VERSA  (WAVLab (CMU) / ESPnet)
Unified toolkit exposing 90+ speech/audio evaluation metrics (MOS predictors, intelligibility, speaker, signal, distributional) with ESPnet and Slurm integration.
- Licence: Apache-2.0 | Open source: True | Status: active (last activity 2026-09-20)
- Use directly: partial: pip install from repo checkout (optional metric groups) | Install: `git clone https://github.com/wavlab-speech/versa && pip install .`
- Models: Metrics include UTMOS family, DNSMOS, PESQ/STOI, speaker similarity, ASR-WER, FAD/KID, Qwen2-Audio perceptual metrics
- Streaming: n.a.
- Indic/Hindi: ASR-based metrics can be pointed at Indic ASR models
- Notes: Not on PyPI under 'versa-speech'. One-stop metric runner; heavy dependency tree.
- https://github.com/wavlab-speech/versa | docs: https://wavlab-speech.github.io/versa/

### seed-tts-eval  (ByteDance Speech)
Test sets and scripts for the de facto zero-shot TTS benchmark (WER + speaker SIM).
- Licence: No licence file on GitHub | Open source: True | Status: stale (last activity 2024-06-14)
- Use directly: partial: scripts (cal_wer.sh, cal_sim.sh) | Install: `git clone https://github.com/BytedanceSpeech/seed-tts-eval`
- Models: WER: Whisper-large-v3 (en), Paraformer-zh (zh); SIM: WavLM-large fine-tuned for speaker verification (UniSpeech checkpoint)
- Streaming: n.a.
- Indic/Hindi: None; en/zh only. Swap ASR for IndicConformer to build a Hindi analogue
- Notes: Frozen but still the reference protocol; replicate its SIM exactly for comparability.
- https://github.com/BytedanceSpeech/seed-tts-eval

### UTMOSv2  (UTokyo SaruLab)
MOS predictor (VoiceMOS 2024 winner) combining SSL features and spectrograms.
- Licence: MIT | Open source: True | Status: maintained (last activity 2026-04-02)
- Use directly: yes: pip from git | Install: `pip install git+https://github.com/sarulab-speech/UTMOSv2.git`
- Models: UTMOSv2 checkpoint
- Streaming: n.a.
- Indic/Hindi: Trained on English MOS data; use only for relative comparisons on Hindi
- Notes: Not on PyPI as utmosv2.
- https://github.com/sarulab-speech/UTMOSv2

### SpeechMOS (UTMOS22 strong)  (tarepan)
torch.hub wrapper for UTMOS22 strong learner and other MOS predictors.
- Licence: MIT | Open source: True | Status: stale (last activity 2023-10-24)
- Use directly: yes: pip ready | Install: `pip install speechmos`
- Models: UTMOS22 strong
- Streaming: n.a.
- Notes: The 'UTMOS' number most TTS papers report comes from this wrapper.
- https://github.com/tarepan/SpeechMOS

### DNSMOS  (Microsoft)
Non-intrusive P.835 (SIG/BAK/OVRL) quality predictor from the DNS Challenge; used for data filtering (Emilia) and eval.
- Licence: CC-BY-4.0 (DNS-Challenge repo) | Open source: True | Status: maintained (last activity 2024-07-25 (DNS-Challenge); torchmetrics 2026-09-22)
- Use directly: yes: ONNX models in repo; also in torchmetrics | Install: `pip install torchmetrics[audio] (DeepNoiseSuppressionMeanOpinionScore) or DNS-Challenge/DNSMOS scripts`
- Models: DNSMOS P.835 / P.808 ONNX
- Streaming: n.a.
- Indic/Hindi: language-agnostic (noise-focused)
- Notes: Good for data filtering thresholds (e.g., OVRL > 3.0), weak as a TTS naturalness metric.
- https://github.com/microsoft/DNS-Challenge/tree/master/DNSMOS | docs: https://github.com/Lightning-AI/torchmetrics

### emotion2vec  (Ziyang Ma et al. (SJTU / Alibaba))
Self-supervised speech emotion representation; emotion2vec_plus models classify 9 emotions.
- Licence: No licence file on GitHub; HF models licence 'other' | Open source: True | Status: stale (last activity 2024-12-23)
- Use directly: yes: via funasr | Install: `pip install funasr (AutoModel('iic/emotion2vec_plus_large'))`
- Models: emotion2vec_base, emotion2vec_plus_seed/base/large
- Streaming: n.a.
- Indic/Hindi: Language-agnostic acoustics; not validated for Hindi
- Notes: Use for emotion-control accuracy tests (e.g., does 'happy' prompt produce happy).
- https://github.com/ddlBoJack/emotion2vec | docs: https://huggingface.co/emotion2vec/emotion2vec_plus_large

### WavLM speaker-verification similarity  (Microsoft (UniSpeech))
WavLM-large fine-tuned for speaker verification; cosine similarity of embeddings = 'SIM' in TTS papers.
- Licence: UniSpeech repo: NOASSERTION on GitHub; HF microsoft/wavlm-base-plus-sv has no licence field | Open source: True | Status: stale (last activity 2024-04-05 (UniSpeech))
- Use directly: partial: UniSpeech downstreams/speaker_verification scripts; or transformers WavLMForXVector | Install: `pip install transformers (microsoft/wavlm-base-plus-sv) or UniSpeech checkout for WavLM-large SV`
- Models: WavLM-large SV (seed-tts-eval), wavlm-base-plus-sv; alternatives: SpeechBrain ECAPA, WeSpeaker, pyannote embeddings
- Streaming: n.a.
- Indic/Hindi: language-agnostic
- Notes: Always state which SV model; numbers differ across models.
- https://github.com/microsoft/UniSpeech/tree/main/downstreams/speaker_verification

### SHEET (MOS-Bench)  (Wen-Chin Huang (unilight))
Speech Human Evaluation Estimation Toolkit: trains/benchmarks MOS predictors, torch.hub pretrained SSQA models, MOS-Bench.
- Licence: MIT | Open source: True | Status: maintained (last activity 2026-03-31)
- Use directly: yes: torch.hub | Install: `torch.hub.load('unilight/sheet:v0.1.0', ...)`
- Models: Multiple pretrained SSQA models (list on project site)
- Streaming: n.a.
- Notes: Useful if you want to train your own Hindi MOS predictor from Saffron ratings.
- https://github.com/unilight/sheet | docs: https://unilight.github.io/sheet/

### TTSDS / TTSDS2  (Christoph Minixhofer (ttsds))
Distributional TTS benchmark scoring prosody, speaker, intelligibility, environment and general factors against real speech; multilingual TTSDS2 updated quarterly.
- Licence: No licence file on GitHub | Open source: True | Status: maintained (last activity 2026-07-07 (repo); PyPI 2.1.3 2026-06-05)
- Use directly: yes: pip ready | Install: `pip install ttsds`
- Models: n.a.
- Streaming: n.a.
- Indic/Hindi: TTSDS2 described as multilingual (language list not checked)
- Notes: Correlates better with human ratings than UTMOS alone per the authors.
- https://github.com/ttsds/ttsds | docs: https://ttsdsbenchmark.com

### Coval Benchmarks runner  (Coval)
Open, continuously run voice-AI benchmark (TTS/STT/S2S) measuring TTFA, RTF, end-to-end latency and WER on synthesized audio across ~40 providers.
- Licence: Apache-2.0 per README badge (GitHub reports NOASSERTION) | Open source: True | Status: active (last activity 2026-09-25)
- Use directly: partial: repo checkout, Python 3.12 runner, your API keys | Install: `git clone https://github.com/coval-ai/benchmarks (runner/)`
- Models: Provider adapters in runner/src/coval_bench/providers/ (one file each); tts-v1 prompt set = 30 short customer-service prompts
- Streaming: yes (measures time-to-first-audible-sample)
- Indic/Hindi: No Hindi prompt set found; add your own
- Notes: Write a provider adapter for your self-hosted endpoint to get apples-to-apples TTFA vs Cartesia/ElevenLabs/Sarvam.
- https://github.com/coval-ai/benchmarks | docs: https://benchmarks.coval.ai

### Saffron (AI4Bharat)  (AI4Bharat)
Self-hostable platform for human TTS listening tests (HFR human-vs-machine, MUSHRA-granular, CMOS and more) with Prolific integration.
- Licence: No licence file on GitHub | Open source: True | Status: active (last activity 2026-09-04)
- Use directly: partial: self-host (backend + Vue frontend) | Install: `git clone https://github.com/AI4Bharat/saffron`
- Models: n.a.
- Streaming: n.a.
- Indic/Hindi: Built by AI4Bharat for Indic TTS evaluation
- Notes: New (2026). Use for Hindi/Hinglish native-rater MUSHRA/CMOS.
- https://github.com/AI4Bharat/saffron

## 9. Codec / audio-tokenizer and vocoder libraries
If you fine-tune an existing codec-LM TTS you inherit its codec; you only choose a codec when training from scratch or when adding a streaming decoder. For streaming, the decoder must be causal/chunkable (Mimi, SNAC with sliding window, NanoCodec, NeuCodec; Vocos/BigVGAN operate on mel frames). Low frame rate (12.5 Hz) cuts LLM steps per second of audio.

### DAC (Descript Audio Codec)  (Descript)
RVQ-GAN high-fidelity neural audio codec (44.1/24/16 kHz).
- Licence: MIT | Open source: True | Status: maintained (last activity 2026-07-16 (repo); PyPI 1.0.0 2023-07-20)
- Use directly: yes: pip ready | Install: `pip install descript-audio-codec`
- Models: Used by Parler-TTS (DAC 44kHz), Dia (DAC), many research TTS; native in transformers (dac)
- Streaming: no (non-causal conv)
- Indic/Hindi: language-agnostic
- Notes: 86 Hz x 9 codebooks at 44 kHz is expensive for LLM TTS.
- https://github.com/descriptinc/descript-audio-codec

### EnCodec  (Meta FAIR)
Streaming-capable RVQ neural codec (24 kHz mono, 48 kHz stereo).
- Licence: MIT (code); PyPI metadata lists CC BY-NC for weights | Open source: True | Status: stale (last activity 2024-01-04)
- Use directly: yes: pip / transformers (encodec) | Install: `pip install encodec`
- Models: VALL-E family, Bark, MusicGen; transformers EncodecModel
- Streaming: yes (causal 24 kHz model)
- Indic/Hindi: language-agnostic
- Notes: Superseded by Mimi/DAC for new work.
- https://github.com/facebookresearch/encodec

### SNAC  (Hubert Siuzdak)
Multi-scale neural audio codec with hierarchical token rates (12/23/47 Hz at 24 kHz).
- Licence: MIT | Open source: True | Status: stale (last activity 2024-11-19 (repo); PyPI 1.2.1 2024-09-11)
- Use directly: yes: pip ready | Install: `pip install snac`
- Models: Orpheus TTS (snac_24khz), Axolotl/Unsloth Orpheus recipes, many Orpheus-derived Indic fine-tunes
- Streaming: partial (decode in sliding windows of frames, as Orpheus servers do)
- Indic/Hindi: language-agnostic
- Notes: 590k downloads/month on HF; stable despite no commits.
- https://github.com/hubertsiuzdak/snac | docs: https://huggingface.co/hubertsiuzdak/snac_24khz

### Mimi (moshi)  (Kyutai)
12.5 Hz streaming causal codec with semantic distillation, used by Moshi, Kyutai TTS/STT, Sesame CSM.
- Licence: Code MIT/Apache (moshi package: MIT on PyPI); weights CC-BY-4.0 | Open source: True | Status: active (last activity 2026-09-09 (kyutai-labs/moshi); PyPI moshi 0.2.13 2026-02-12)
- Use directly: yes: pip moshi or transformers (mimi) | Install: `pip install moshi`
- Models: Moshi, Kyutai DSM TTS, Sesame CSM-1B, Unmute; transformers MimiModel
- Streaming: yes (fully causal, frame-by-frame)
- Indic/Hindi: language-agnostic (trained mostly on English)
- Notes: Best-proven streaming codec for low TTFA.
- https://github.com/kyutai-labs/moshi | docs: https://huggingface.co/kyutai/mimi

### NeuCodec  (Neuphonic)
50 Hz, 0.8 kbps single-codebook FSQ codec at 24 kHz output.
- Licence: Apache-2.0 (repo and HF weights) | Open source: True | Status: maintained (last activity 2026-06-22 (repo); HF 2026-09-02)
- Use directly: yes: pip ready | Install: `pip install neucodec`
- Models: NeuTTS Air / NeuTTS family; native in transformers (neucodec)
- Streaming: yes (NeuTTS streams via this codec)
- Indic/Hindi: language-agnostic
- Notes: PyPI 0.0.6. Single codebook simplifies LLM TTS training.
- https://github.com/neuphonic/neucodec | docs: https://huggingface.co/neuphonic/neucodec

### XCodec2  (HKUST Audio (Llasa authors))
50 Hz single-codebook (FSQ, 65k vocab) speech codec used by Llasa.
- Licence: MIT (code); HF weights HKUSTAudio/xcodec2 CC-BY-NC-4.0 | Open source: True | Status: maintained (last activity 2026-06-25 (repo); PyPI 0.1.5 2025-02-13)
- Use directly: yes: pip ready | Install: `pip install xcodec2`
- Models: Llasa 1B/3B/8B (Unsloth Llasa notebooks); transformers xcodec2
- Streaming: no
- Indic/Hindi: language-agnostic
- Notes: Non-commercial weights: a blocker for commercial Llasa fine-tunes.
- https://github.com/zhenye234/X-Codec-2.0 | docs: https://huggingface.co/HKUSTAudio/xcodec2

### WavTokenizer  (Shengpeng Ji (ZJU))
Single-quantizer acoustic codec at 40 or 75 tokens/s for speech, music and audio (ICLR 2025).
- Licence: MIT | Open source: True | Status: stale (last activity 2025-03-02)
- Use directly: partial: repo checkout | Install: `git clone https://github.com/jishengpeng/WavTokenizer`
- Models: OuteTTS 0.2/0.3 (via llama.cpp tts demo)
- Streaming: no
- Indic/Hindi: language-agnostic
- https://github.com/jishengpeng/WavTokenizer

### NVIDIA NanoCodec  (NVIDIA)
Low-frame-rate FSQ speech codec (12.5 or 21.5 fps, 0.6-1.89 kbps, 22 kHz) trained in NeMo.
- Licence: NVIDIA Open Model License (weights); NeMo code Apache-2.0 | Open source: True | Status: active (last activity 2026-08-05 (HF))
- Use directly: yes: NeMo | Install: `pip install nemo-toolkit[tts] (nvidia/nemo-nano-codec-22khz-*)`
- Models: MagpieTTS (NanoCodec family); checkpoints nemo-nano-codec-22khz-1.89kbps-21.5fps, -1.78kbps-12.5fps, -0.6kbps-12.5fps
- Streaming: yes (low-latency design; Magpie streams in Riva)
- Indic/Hindi: Used by Hindi-capable MagpieTTS
- https://huggingface.co/nvidia/nemo-nano-codec-22khz-1.89kbps-21.5fps | docs: https://github.com/NVIDIA-NeMo/Speech

### Qwen3-TTS-Tokenizer-12Hz  (Qwen (Alibaba))
12.5 Hz multi-codebook speech tokenizer/decoder behind Qwen3-TTS.
- Licence: Apache-2.0 | Open source: True | Status: maintained (last activity 2026-01-29 (HF))
- Use directly: yes: via qwen-tts package / vLLM-Omni | Install: `HF Qwen/Qwen3-TTS-Tokenizer-12Hz`
- Models: Qwen3-TTS 0.6B/1.7B; ms-swift Qwen3-TTS SFT example
- Streaming: yes (Qwen3-TTS streaming)
- Indic/Hindi: language-agnostic
- Notes: 315k downloads. Commercially usable, low frame rate: a strong choice if training a codec LM from scratch.
- https://huggingface.co/Qwen/Qwen3-TTS-Tokenizer-12Hz

### DualCodec  (Amphion)
Low-frame-rate (12.5/25 Hz) semantically enhanced dual-stream codec.
- Licence: MIT (Amphion code; check checkpoint card) | Open source: True | Status: maintained (last activity PyPI 0.4.2 2025-08-22)
- Use directly: yes: pip ready | Install: `pip install dualcodec`
- Models: Amphion research TTS
- Streaming: no
- Indic/Hindi: language-agnostic
- https://github.com/open-mmlab/Amphion/tree/main/models/codec/dualcodec

### Vocos  (Gemelo AI)
Fourier-based (iSTFT) neural vocoder, fast mel-to-wave and EnCodec-token-to-wave decoder.
- Licence: MIT | Open source: True | Status: maintained (last activity 2026-08-29 (repo); PyPI 0.1.0 2023-10-14)
- Use directly: yes: pip ready | Install: `pip install vocos`
- Models: F5-TTS (default vocoder), WavTokenizer decoder design, many flow-matching TTS
- Streaming: partial (frame-wise; chunked with overlap)
- Indic/Hindi: language-agnostic
- Notes: Much faster than BigVGAN on CPU.
- https://github.com/gemelo-ai/vocos

### BigVGAN (v2)  (NVIDIA)
Universal GAN vocoder (22/24/44 kHz) with CUDA anti-aliased activation kernel.
- Licence: MIT | Open source: True | Status: stale (last activity 2024-09-05 (v2.4 'final release of the BigVGAN-v2 checkpoints'))
- Use directly: yes: pip / HF | Install: `pip install bigvgan`
- Models: IndexTTS family and many mel-based TTS; also the F5-TTS alternative vocoder
- Streaming: partial (chunked)
- Indic/Hindi: language-agnostic
- Notes: Finished project; still the quality reference for mel vocoding.
- https://github.com/NVIDIA/BigVGAN

## 1b. Model repos that double as training frameworks (Indic-relevant additions)
Not general toolkits, but the fine-tuning path for the strongest open Hindi-capable checkpoints runs through these repos.

### Parler-TTS (library)  (Hugging Face)
Training and inference library for description-conditioned TTS (text prompt describes voice/style), DAC codec based.
- Licence: Apache-2.0 | Open source: True | Status: stale (last activity 2024-12-10)
- Use directly: yes: pip ready | Install: `pip install parler-tts`
- Models: Parler-TTS mini/large, AI4Bharat indic-parler-tts (Apache-2.0, 307k downloads)
- Streaming: yes (ParlerTTSStreamer)
- Indic/Hindi: ai4bharat/indic-parler-tts is fine-tuned from Parler for Indian languages incl. Hindi; training recipe uses dataspeech annotations
- Notes: PyPI 0.2.3. Library frozen but the Indic Parler checkpoint is still one of the most-downloaded Hindi TTS models; not served by vLLM-Omni/SGLang-Omni.
- https://github.com/huggingface/parler-tts | docs: https://huggingface.co/ai4bharat/indic-parler-tts

### F5-TTS (training framework)  (SWivid (SJTU X-LANCE))
Flow-matching DiT TTS repo with training, fine-tuning (Gradio finetune UI), inference and Triton/TRT-LLM runtime.
- Licence: MIT (code); official F5 checkpoints CC-BY-NC | Open source: True | Status: active (last activity 2026-09-21)
- Use directly: yes: pip install f5-tts; training via editable install | Install: `pip install f5-tts  |  pip install -e . (training)`
- Models: F5-TTS v1, E2-TTS; community derivatives incl. ai4bharat/IndicF5 (MIT card, 31k downloads)
- Streaming: partial (chunked inference; Triton runtime supports streaming-ish chunking)
- Indic/Hindi: IndicF5 (AI4Bharat) is an F5 fine-tune for Indian languages
- Notes: PyPI f5-tts 1.1.22 (2026-07-23). Non-autoregressive: good quality, weaker first-chunk latency than codec LMs.
- https://github.com/SWivid/F5-TTS

### CosyVoice (training + runtime)  (Qwen audio team (repo moved FunAudioLLM -> QwenAudio))
Multilingual LLM + flow-matching TTS repo with training recipes, vLLM integration and Triton/TRT-LLM runtime.
- Licence: Apache-2.0 | Open source: True | Status: maintained (last activity 2026-05-25)
- Use directly: partial: repo checkout | Install: `git clone --recursive https://github.com/QwenAudio/CosyVoice`
- Models: CosyVoice 1/2/3 (Fun-CosyVoice3-0.5B)
- Streaming: yes (bi-streaming text-in/audio-out)
- Notes: 23.7k stars. Frontend uses WeTextProcessing; you would replace it for Hindi.
- https://github.com/QwenAudio/CosyVoice

### VoxCPM (training + serving)  (OpenBMB)
Tokenizer-free (continuous) TTS with built-in SFT and LoRA fine-tuning and streaming API.
- Licence: Apache-2.0 | Open source: True | Status: active (last activity 2026-09-02)
- Use directly: yes: pip ready | Install: `pip install voxcpm`
- Models: VoxCPM 0.5B, VoxCPM1.5, VoxCPM2 (2B, 30 languages, 48 kHz)
- Streaming: yes
- Indic/Hindi: VoxCPM2 lists Hindi among 30 languages
- Notes: PyPI 2.0.3 (2026-05-11). Served by vLLM-Omni and Nano-vLLM-VoxCPM; one of few open models with official LoRA + Hindi + streaming.
- https://github.com/OpenBMB/VoxCPM | docs: https://voxcpm.readthedocs.io

## Recommended stack for an EN+HI+Hinglish streaming TTS
Picks favour tools that are active as of 2026-09, commercially licensed, and already proven on
Hindi or on streaming codec-LM TTS. Status and licence facts are in the entries above.

**Training**
- Primary: pick a commercially usable streaming base that already speaks Hindi and has a trainer:
  - **VoxCPM2** with its built-in SFT/LoRA (Hindi among its 30 languages), served by vLLM-Omni or Nano-vLLM-VoxCPM. Or
  - **NeMo MagpieTTS** multilingual 357M (Hindi included) fine-tuned in **NeMo Speech 3.0**, served by Riva TTS NIM
    (Hindi streaming out of the box) or vLLM-Omni (NeMo ships `tools/easymagpie_vllm_omni`).
    Check the NVIDIA Open Model License terms for your use.
  - Also viable: Chatterbox Multilingual V3 (MIT, Hindi + a Hindi single-language finetune) if you accept a community
    streaming wrapper or Riva NIM for serving.
  - Qwen3-TTS-1.7B-Base has the best trainer + server story (**ms-swift** first-party `examples/models/qwen3_tts` SFT
    recipe; vLLM-Omni and SGLang-Omni serving) but its card lists 10 languages WITHOUT Hindi, so it needs substantial
    Hindi continued training before it is a candidate.
- Fast LoRA experiments on Llama-style codec LMs: **Unsloth** (Orpheus/Llasa/Spark/CSM/Oute notebooks) or
  **Axolotl** (Orpheus example). Watch licences: Llasa's XCodec2 weights are CC-BY-NC.
- Wrap everything in **transformers + PEFT**; use **TRL** GRPO/DPO later with rewards =
  IndicConformer CER + WavLM-SV SIM + UTMOSv2 (custom reward functions).
- Avoid for new work: torchtune (wound down), original Coqui (dead), fairseq (archived), Vocode (stale).

**Data prep** (Emilia-Pipe pattern, swapped to Indic components)
- Loudness: **pyloudnorm**. Music removal: **python-audio-separator** (UVR MDX/Roformer) or **Demucs** (adefossez fork).
- VAD/diarization: **Silero VAD** + **pyannote.audio** (community-1); SNR/C50: **Brouhaha**; quality gate: **DNSMOS** (torchmetrics).
- Transcription: **IndicConformer** (Hindi) + **Whisper-large-v3 / faster-whisper** (English), **Qwen3-ASR** as tie-breaker
  for Hinglish; keep segments where the ASRs agree after transliteration normalisation.
- Alignment (only if you train duration-based models): **NeMo Forced Aligner** with IndicConformer, or **ctc-forced-aligner**
  (`--language hin --romanize`). Do NOT rely on torchaudio forced_align (removed in 2.9).
- Orchestration/sharding: **NeMo Curator** (audio pipelines) or plain Ray + **Lhotse Shar** / **WebDataset** / **HF datasets**.
- Style annotations for controllability: **Data-Speech** columns (pitch, rate, SNR, C50) + descriptions.

**Text frontend for Hinglish and numbers**
1. Unicode-normalise Devanagari with **Indic NLP Library**.
2. Token-level language ID with **IndicLID** (native + romanized).
3. Romanized-Hindi tokens -> Devanagari with **IndicXlit** (containerise it; it pins old fairseq); keep true English words in Latin.
4. Verbalise numbers, currency, dates, times, phone numbers with **NeMo Text Processing** (`hi` TN grammar; `hi_en` ITN
   exists for the reverse direction) and **indic-numtowords** for lakh/crore and per-language numerals; decide the
   verbalisation language from the surrounding span's LID.
5. G2P only for phoneme-based voices (Piper/Kokoro): **espeak-ng** (`hi`) via **phonemizer**, **misaki** for English,
   **CharsiuG2P** / **Epitran** (hin-Deva) as fallbacks. Codec-LM models take graphemes directly.
6. If the base tokenizer fragments Devanagari, extend it with a **SentencePiece** vocab trained on your EN+HI corpus.

**Serving**
- GPU: **vLLM-Omni** (widest TTS model coverage, streaming, OpenAI `/v1/audio/speech`) or **SGLang-Omni** (PCM streaming);
  **TensorRT-LLM + Triton** for max throughput where a recipe exists (CosyVoice, F5, Baseten Orpheus template).
- Managed-ish NVIDIA path: **Riva TTS NIM** with fine-tuned Magpie (Hindi streaming supported).
- CPU/edge fallback voice: **sherpa-onnx** (Piper Hindi voices, Kokoro) or **Kokoro-FastAPI**.
- Mac dev loop: **MLX-Audio** (Kokoro HI, Voxtral TTS HI, rumik-oss 1 Indic).

**Agent framework**
- **Pipecat** or **LiveKit Agents**. Expose your server as OpenAI-compatible streaming TTS and use the OpenAI plugin with
  `base_url` first; then write a websocket TTS service (Pipecat `WebsocketTTSService` / LiveKit `tts.TTS` subclass) for
  lowest TTFA and word timestamps. **Bolna** if you want an India-telephony-first orchestrator; **Vapi Custom TTS** if you
  keep a hosted orchestrator but your own voice. Copy **Unmute**/Kyutai's text-streaming-in pattern for LLM-to-TTS overlap.

**Eval**
- Intelligibility: CER with **IndicConformer** (Hindi) and WER with **Whisper-large-v3** (English), computed after the same
  transliteration normalisation as the frontend; separate Hinglish test set.
- Speaker SIM: **WavLM-large SV** exactly as **seed-tts-eval**; naturalness: **UTMOSv2** (relative only on Hindi) plus **VERSA**
  for the long tail of metrics; distributional: **TTSDS2**.
- Latency: **Coval benchmarks runner** with a custom provider adapter for your endpoint (TTFA, RTF, WER vs commercial APIs).
- Humans: **AI4Bharat Saffron** MUSHRA/CMOS/human-vs-machine with native Hindi and Hinglish raters.
