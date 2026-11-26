# Fine-tuning TTS models: code, frameworks and GPUs

> Fine-tuning is where "we will teach it Hindi" becomes a plan or stays a hope. You need official training code, data in the exact format that code expects, and a GPU big enough for the kind of fine-tuning you choose. This chapter covers all three.

## Three kinds of training

People say "fine-tune" for three quite different jobs. Know which one you are doing, because data and hardware differ by an order of magnitude:

- **A new voice in a language the model already speaks.** One speaker, 1 to 20 hours of clean audio. LoRA (training a small set of added weights while the original model stays frozen) is often enough, and it fits on modest GPUs.
- **Adding a language, or fixing a weak one.** Hundreds of hours from many speakers, usually a full fine-tune of all the weights, plus 10 to 20% of the model's original language mixed in so it does not forget it.
- **Adding control:** emotion tags, styles or speaking rate. This needs data labelled with those controls, which [chapter 5](05-training-data.md) covers.

## Start from official training code

A model with official training code from its authors has a recipe that was at least run once by the people who know it best. A community script may work, but you inherit its bugs. Of the 88 models checked, 45 have official training code, 18 rely on community code, and 25 have none.

These are the native-streaming models and where their training code lives:

<!-- embed: scripts f=native -->
<!-- static -->
| Model | Training code | Where the script is | Hindi training |
|---|---|---|---|
| Qwen3-TTS | Yes | [github.com/QwenLM/Qwen3-TTS/tree/main/finetuning](https://github.com/QwenLM/Qwen3-TTS/tree/main/finetuning) | Proven |
| MOSS-TTS-Realtime | Yes | [github.com/OpenMOSS/MOSS-TTS/tree/main/moss_tts_realtime/fin](https://github.com/OpenMOSS/MOSS-TTS/tree/main/moss_tts_realtime/finetuning) | Likely |
| Fun-CosyVoice 3 / CosyVoice 2 | Yes | [github.com/FunAudioLLM/CosyVoice/blob/main/examples/libritts](https://github.com/FunAudioLLM/CosyVoice/blob/main/examples/libritts/cosyvoice3/run.sh) | Proven |
| VoxCPM2 | Yes | [github.com/OpenBMB/VoxCPM/blob/main/scripts/train_voxcpm_fin](https://github.com/OpenBMB/VoxCPM/blob/main/scripts/train_voxcpm_finetune.py (configs conf/voxcpm_v2/; guide https://voxcpm.readthedocs.io/en/latest/finetuning/finetune.html)) | Proven |
| FireRedTTS-2 | Yes | [github.com/FireRedTeam/FireRedTTS2/blob/main/bin/finetune_ex](https://github.com/FireRedTeam/FireRedTTS2/blob/main/bin/finetune_example/tutorial.md (posttrain.py)) | Likely |
| Orpheus TTS | Yes | [github.com/canopyai/Orpheus-TTS/tree/main/finetune (train.py](https://github.com/canopyai/Orpheus-TTS/tree/main/finetune (train.py + config.yaml; pretraining scripts in /pretrain)) | Proven |
| OpenAudio S2-Pro | Yes | [github.com/fishaudio/fish-speech/blob/main/docs/en/finetune.](https://github.com/fishaudio/fish-speech/blob/main/docs/en/finetune.md (LoRA configs fish_speech/configs/lora; doc examples still use openaudio-s1-mini and warn against fine-tuning RL-trained models)) | Likely |
| Higgs TTS 3 | Community | None found | Likely |
| VibeVoice-Realtime | Community | None found | No code |
| Kyutai TTS | No | None found | No code |
| Voxtral-4B-TTS | No | None found | No code |
| Breeze-TTS-2 | No | None found | No code |
| Maya1 | Community | None found | Likely |
| XTTS-v2 | Yes | [docs.coqui.ai/en/latest/models/xtts.html#training (recipes/l](https://docs.coqui.ai/en/latest/models/xtts.html#training (recipes/ljspeech/xtts_v2/train_gpt_xtts.py in coqui-ai/TTS; maintained fork github.com/idiap/coqui-ai-TTS)) | Proven |
| Marvis-TTS | Yes | [github.com/Marvis-Labs/marvis-tts/blob/main/train.py (config](https://github.com/Marvis-Labs/marvis-tts/blob/main/train.py (configs/train_cuda_finetune.json)) | Likely |
| Step-Audio 2 | No | None found | No code |
| X2Streaming-TTS | No | [github.com/QwenLM/Qwen3-TTS/tree/main/finetuning (upstream;](https://github.com/QwenLM/Qwen3-TTS/tree/main/finetuning (upstream; X2 publishes none)) | Likely |
| PocketTTS | Yes | [github.com/kyutai-labs/pocket-tts/blob/main/training/README.](https://github.com/kyutai-labs/pocket-tts/blob/main/training/README.md (configs finetune.yaml, finetune_language.yaml, train_tokenizer.py)) | Proven |
| indus-pocket-tts | Yes | [github.com/kyutai-labs/pocket-tts/blob/main/training/README.](https://github.com/kyutai-labs/pocket-tts/blob/main/training/README.md (upstream; Indus publishes weights + normalizer, not its training data)) | Proven |
| dots.tts | Yes | [github.com/studio-dots-ai/dots.tts/blob/main/scripts/train_d](https://github.com/studio-dots-ai/dots.tts/blob/main/scripts/train_dots_tts.py (configs/dots_tts.yaml)) | Likely |
| Gepard-1.0 | Yes | [github.com/nineninesix-ai/gepard-train](https://github.com/nineninesix-ai/gepard-train) | Likely |
| ZONOS2 | No | None found | No code |
| CuteTTS | Community | None found | Likely |
| GLM-TTS | Community | [github.com/zai-org/GLM-TTS/tree/main/grpo (RL only)](https://github.com/zai-org/GLM-TTS/tree/main/grpo (RL only)) | No code |
| Confucius4-TTS | Yes | [github.com/netease-youdao/Confucius4-TTS/blob/main/confucius](https://github.com/netease-youdao/Confucius4-TTS/blob/main/confuciustts/cli/train_t2s.py (+ train_s2a.py; config/train_t2s.yaml)) | Likely |
| Soprano-1.1 | Yes | [github.com/ekwek1/soprano-factory (train.py)](https://github.com/ekwek1/soprano-factory (train.py)) | Tokenizer work |
| sopro-v2-turbo | No | None found | No code |
| Vui / Vui Nano | No | None found | No code |
| ZeroTTS | No | None found | No code |
| Kızagan-TTS v1.0 | Community | [github.com/OpenBMB/VoxCPM/blob/main/scripts/train_voxcpm_fin](https://github.com/OpenBMB/VoxCPM/blob/main/scripts/train_voxcpm_finetune.py (upstream)) | Likely |

[All of them in the catalogue](../catalogue/tools.md)
<!-- /static -->

## Match the exact data format

Every model wants its data in its own format: a CSV, a JSON-lines manifest, a folder layout, sometimes a reference clip per row. Getting this wrong is the most common reason a first training run fails or produces nonsense. These are the formats for the models on the shortlist and a few others, each with an example line:

<!-- embed: formats -->
<!-- static -->
**[Qwen3-TTS](https://github.com/QwenLM/Qwen3-TTS/tree/main/finetuning).** Single-speaker SFT on the Base model; multi-speaker support is announced for later. Output is a CustomVoice-style model called with speaker="name". Audio: 24 kHz only (asserted in code).

```text
{"audio":"./data/utt0001.wav","text":"She said she would be here by noon.","ref_audio":"./data/ref.wav"}
```

**[CosyVoice 2 and 3](https://github.com/FunAudioLLM/CosyVoice).** Kaldi-style folders, then speaker embeddings and speech tokens are extracted, then packed to parquet. Audio: 16 kHz for the tokenizer, 24 kHz output; clips 1 to 60 s, tokenizer rejects over 30 s.

```text
wav.scp: utt1 /data/utt1.wav
text: utt1 normalized transcript
utt2spk: utt1 spk1
instruct (v3): utt1 You are a helpful assistant.<|endofprompt|>
```

**[VoxCPM2](https://voxcpm.readthedocs.io/en/latest/finetuning/finetune.html).** JSONL manifest; LoRA or full SFT. Reference cloning pairs are explicit and optional. Audio: 16 kHz encoder, 48 kHz output; 3 to 30 s; trailing silence under 0.5 s.

```text
{"audio":"a2.wav","text":"Transcript of audio 2.","ref_audio":"a1.wav","duration":3.5}
```

**[PocketTTS](https://github.com/kyutai-labs/pocket-tts/tree/main/training).** JSONL with word-level forced alignments (required). New language: train a SentencePiece tokenizer and reset text embeddings. Audio: 24 kHz (Mimi); crops to 30 s; voice prompt 5 s from the same file.

```text
{"path":"chapter.mp3","start":12.34,"duration":7.9,"transcript":"...","speaker":"id","words":[{"word":"Hello","start":0.12,"end":0.40}]}
```

**[F5-TTS](https://github.com/SWivid/F5-TTS/tree/main/src/f5_tts/train).** Pipe-separated CSV. Character vocabulary, so a new script needs vocab extension (as IndicF5 did). Audio: 24 kHz; 0.3 to 30 s.

```text
audio_file|text
/abs/wavs/0001.wav|She said she would be here by noon.
```

**[Orpheus](https://github.com/canopyai/Orpheus-TTS).** A Hugging Face dataset with text and audio columns; tags like are just text. Prefix the speaker name for multi-speaker. Audio: Encoded to SNAC 24 kHz.

```text
text: "tara: Jake, have you started packing? <laugh>" audio: (48 kHz wav)
```

**[MOSS-TTS](https://github.com/OpenMOSS/MOSS-TTS).** JSONL; audio is pre-encoded to codes. Set language whenever known. Dialogue and voice-design variants use extra fields. Audio: 24 kHz (v1 tokenizer) or 48 kHz stereo (v2).

```text
{"audio":"utt1.wav","text":"...","ref_audio":"ref.wav","language":"English"}
```

**[dots.tts](https://github.com/studio-dots-ai/dots.tts).** JSONL with fid, text, audio; several sources mixed by weight. Audio: 48 kHz; edge silence normalised to 250 ms.

```text
{"fid":"LJ001-0001","audio":"/data/wavs/LJ001-0001.wav","text":"..."}
```

**[Gepard-1.0](https://github.com/nineninesix-ai/gepard-train).** A Hugging Face dataset of pre-computed NanoCodec codes plus transcript and speaker id; at least 3 clips per speaker. Audio: 22.05 kHz; up to 40 s; references cropped to 3 to 15 s.

```text
columns: nano_layer_1 .. nano_layer_8, encoded_len, text, speaker_id
```

**[XTTS-v2](https://github.com/idiap/coqui-ai-TTS).** Pipe CSV with speaker name; the conditioning clip is a 3 to 6 s slice. Audio: 22.05 kHz in, 24 kHz out; target up to about 11.6 s.

```text
audio_file|text|speaker_name
wavs/me_00000001.wav|Hello there.|me
```

**[Piper (VITS)](https://github.com/OHF-Voice/piper1-gpl/blob/main/docs/TRAINING.md).** Pipe CSV; text becomes espeak-ng phonemes (espeak-ng has a Hindi voice). Audio: 22.05 kHz.

```text
utt1.wav|Text for utterance 1.
utt1.wav|speaker_1|Text for utterance 1.
```

**[NVIDIA NeMo (MagpieTTS)](https://github.com/NVIDIA-NeMo/Speech).** JSON-lines manifest; MagpieTTS adds context-audio fields for explicit reference pairs. Audio: 22.05 or 44.1 kHz.

```text
{"audio_filepath":"/data/wavs/LJ001-0001.wav","text":"It'll be $16 sir.","normalized_text":"It'll be sixteen dollars sir.","speaker":0,"duration":2.35}
```
<!-- /static -->

Models also train at different sample rates. Record once at 48 kHz mono and convert per model; one master set then serves every model in this table:

<!-- embed: audio-specs -->
<!-- static -->
| Model | Training sample rate | Output sample rate | Clip length |
|---|---|---|---|
| Qwen3-TTS | 24 kHz | 24 kHz | not specified |
| CosyVoice 2 and 3 | 16 kHz tokenizer, 24 kHz decoder | 24 kHz | 1 to 60 s; tokenizer max 30 s |
| VoxCPM2 | 16 kHz | 48 kHz | 3 to 30 s; trailing silence under 0.5 s |
| PocketTTS | 24 kHz | 24 kHz | crop to 30 s; prompt up to 5 s |
| F5-TTS | 24 kHz | 24 kHz | 0.3 to 30 s |
| XTTS-v2 | 22.05 kHz | 24 kHz | target up to 11.6 s; reference 3 to 6 s |
| dots.tts | 48 kHz | 48 kHz | up to 30 s; 250 ms edges |
| Gepard-1.0 | 22.05 kHz | 22.05 kHz | up to 40 s; reference 3 to 15 s |
| MOSS-TTS | 24 kHz (v1), 48 kHz stereo (v2) | same | – |
| Piper, LJSpeech, NeMo | 22.05 kHz (NeMo also 44.1 kHz) | same | 1 to 10 s typical |
<!-- /static -->

## Choose the tooling

The research recommends this stack, chosen for tools that are actively maintained, commercially licensed and already proven on Hindi or on streaming codec models:

- **Start from a base that already speaks Hindi and has a trainer.** VoxCPM2, with its built-in LoRA and full fine-tuning, is the most direct option. NVIDIA's MagpieTTS multilingual model is often suggested as the other, with three caveats: its open checkpoint does not stream (it handles long text with a sliding window), its NVIDIA Open Model Licence does not meet this guide's commercial test, and the streaming version runs in NVIDIA's own Riva containers, which you host yourself. Read the licence before you build on it. Qwen3-TTS has the best training and serving story overall (an official ms-swift recipe and support in both open serving stacks), but Hindi is not in its official languages, so it needs substantial Hindi training first.
- **For quick LoRA experiments** on Llama-style codec models such as Orpheus, Llasa, Spark or CSM, Unsloth publishes ready notebooks, and Axolotl has an Orpheus example. Watch licences: some codec weights, such as Llasa's XCodec2, are non-commercial.
- **Wrap training in Hugging Face transformers and PEFT** (Hugging Face's library for LoRA and similar methods). Later, preference tuning with TRL, its library for training from feedback, can reward lower error rates and closer speaker similarity; DPO and GRPO are the two common methods, both of which nudge the model toward outputs you score higher.
- **Avoid for new work** torchtune (wound down), the original Coqui project (no longer maintained), fairseq (archived) and Vocode (stale).

Every framework, with its licence, status and Indian-language support, is in the [tools catalogue](../catalogue/tools.md).

## How to avoid ruining the model

Fine-tuning can make a model worse at what it already did well. Three habits from the published recipes reduce that risk:

- **Mix in old data.** When adding a language, keep 10 to 20% of the model's original language in every batch. VoxCPM's documentation recommends exactly this.
- **Train several voices at once.** Fine-tuning on the target voice plus a few others, with speaker tags and a low learning rate (about 1e-5), forgets less than training on one voice alone. CosyVoice 2 and 3 describe this approach.
- **Keep a fixed test set from day one.** The same sentences, scored the same way, after every run. [Chapter 10](10-measuring.md) describes what to put in it.

## What GPU you need

Running a model, LoRA fine-tuning it and fully fine-tuning it need very different hardware. The research recorded the smallest GPU for each, from the model's own documentation where it exists and estimated from the model's size where it does not. Most numbers (66 of 88) include an estimate, and the [GPU page](../catalogue/gpu.md) marks which.

These are the tiers used:

<!-- embed: gpu-tiers -->
<!-- static -->
| Tier | Example GPUs |
|---|---|
| CPU | No GPU needed |
| 8 GB | RTX 3060 Ti, RTX 4060 |
| 12 GB | RTX 3060 12 GB, RTX 4070 |
| 16 GB | T4, RTX 4060 Ti 16 GB, A4000 |
| 24 GB | RTX 3090, RTX 4090, L4, A10 |
| 40 to 48 GB | A100 40 GB, A6000, L40S |
| 80 GB | A100 80 GB, H100 |
| Multi-GPU | More than one 80 GB GPU, or H200 |
<!-- /static -->

And these are the native-streaming models with a commercial licence:

<!-- embed: gpu f=native,comm -->
<!-- static -->
| Model | Run on | LoRA fine-tune on | Full fine-tune on | Numbers |
|---|---|---|---|---|
| Qwen3-TTS | 8 GB | 24 GB | 40 to 48 GB | Estimated |
| MOSS-TTS-Realtime | 8 GB | 8 GB | 40 to 48 GB | Estimated |
| Fun-CosyVoice 3 / CosyVoice 2 | 8 GB | 8 GB | 24 GB | Estimated |
| VoxCPM2 | 8 GB | 24 GB | 40 to 48 GB | Documented |
| FireRedTTS-2 | 12 GB | 12 GB | 40 to 48 GB | Estimated |
| Orpheus TTS | 12 GB | 16 GB | 80 GB | Estimated |
| VibeVoice-Realtime | 8 GB | None | None | Estimated |
| Kyutai TTS | 8 GB | None | None | Documented |
| Maya1 | 16 GB | 16 GB | 80 GB | Estimated |
| Marvis-TTS | 8 GB | 8 GB | 16 GB | Estimated |
| Step-Audio 2 | 24 GB | None | None | Estimated |
| X2Streaming-TTS | 8 GB | 24 GB | 40 to 48 GB | Estimated |
| PocketTTS | CPU | None | 16 GB | Documented |
| indus-pocket-tts | CPU | None | 16 GB | Documented |
| dots.tts | 8 GB | None | 40 to 48 GB | Estimated |
| ZONOS2 | 16 GB | None | None | Documented |
| CuteTTS | CPU | None | 12 GB | Estimated |
| GLM-TTS | 8 GB | None | 40 to 48 GB | Estimated |
| Confucius4-TTS | 8 GB | None | 16 GB | Estimated |
| Soprano-1.1 | CPU | None | 8 GB | Estimated |
| sopro-v2-turbo | CPU | None | None | Documented |
| Vui / Vui Nano | CPU | None | None | Documented |
| ZeroTTS | CPU | None | None | Documented |
| Kızagan-TTS v1.0 | 8 GB | 24 GB | 40 to 48 GB | Documented |

[All of them in the catalogue](../catalogue/gpu.md)
<!-- /static -->

When a model documents nothing, use this rule of thumb. The weights take about 2 GB per billion parameters at 16-bit precision. **Running** needs about 1.3 times that, so 2.6 GB per billion parameters, plus the codec. **LoRA fine-tuning** needs the frozen weights times about 1.3 to 1.6, so roughly the same as running or a little more, plus activations (the intermediate values kept for the training step). **Full fine-tuning** with the AdamW optimiser needs about 16 GB per billion parameters, because the optimiser keeps extra copies of every weight, plus activations. 8-bit optimisers, or DeepSpeed (a library that spreads that memory across several GPUs), bring it down.

One pattern surprises people. Many small models, including PocketTTS, Kokoro, F5 and Piper, have no LoRA path at all and are always fully fine-tuned. Because they are small, a full fine-tune of one still fits on a 16 GB GPU, so on a given GPU you can often fully fine-tune more models than you can LoRA fine-tune.

The [worked example](14-worked-example.md) walks through one full plan: a Hindi voice trained on a single 16 GB GPU.
