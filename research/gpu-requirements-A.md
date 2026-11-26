# GPU requirements audit, batch A (as of 2026-09-25)

Tiers: cpu / 8 / 12 / 16 / 24 / 48 (40-48 GB) / 80 / multi / none. Estimates use this rule (infer ≈ B×2×1.3+codec; LoRA ≈ B×2 +30-60%; full ≈ B×16 + activations).

### Qwen3-TTS
- Run: 8 GB tier | LoRA: 24 | Full: 48 | estimated=True
- Community LoRA guide: 'use an RTX 3090 Ti or RTX 4090 class 24GB card for comfortable LoRA sweeps'; hardware 'RTX 3090 Ti 24 GB' (https://instavar.com/research/tts/qwen3-tts-lora-fine-tuning). Official finetuning/README uses BATCH_SIZE=2 on cuda:0; README: 'we recommend using FlashAttention 2 to reduce GPU memory usage'. Full SFT VRAM estimated (~32 GB for 1.7B).

### MOSS-TTS-Realtime
- Run: 8 GB tier | LoRA: 8 | Full: 48 | estimated=True
- Finetuning README: 'sft.py: supports single-GPU, data parallel training, and optional FSDP / DeepSpeed ZeRO-3 sharded training'; configs accelerate_ddp_8gpu.yaml, accelerate_zero3_1.7b.yaml; '2 nodes and 16 GPUs'. Issue #199 (1.7B full SFT): 'GPU: 16GB VRAM ... 即便使用了 DeepSpeed ZeRO-3 ... 显存峰值触及了 16GB 的硬件极限' (OOM even with ZeRO-3 at 16 GB). Numbers otherwise estimated.

### MOSS-TTS v1.5
- Run: 24 GB tier | LoRA: 48 | Full: multi | estimated=True
- PR #200: bf16 8B 'alone needs ≈15.5 GB of VRAM (measured: torch.OutOfMemoryError with "15.50 GiB in use")' on T4. PR #67: '8B model fits onto 8GB GPUs !' via staged loading (llama.cpp). Issue #75: 'fully fine-tuning MOSS-TTS-8B on a 5,000-hour Arabic dataset ... batch_size=1, gradient_accumulation_steps=128 ... to avoid OOM on the H200'. README: 'sft.py supports ... 8B-scale FSDP / DeepSpeed ZeRO-3 sharded training'.

### Fun-CosyVoice 3 / CosyVoice 2
- Run: 8 GB tier | LoRA: 8 | Full: 24 | estimated=True
- Issue #645: '3000+小时的数据微调300M base模型，机器是3090 24G' (fine-tuned on one 3090 24G). Issue #177: '使用deepspeed zero3微调时，只需11G显存，我用的是4X1080Ti'. Issue #593: 'batchsize=2, single-machine 1 gpu ... GPU memory is 26483 MIB'. Issue #1321: '单机多卡H800' for flow training from scratch. Official run.sh uses torchrun DDP or DeepSpeed ds_stage2.json.

### VoxCPM2
- Run: 8 GB tier | LoRA: 24 | Full: 48 | estimated=False
- Finetune docs table: 'VoxCPM 2 (2B) ~20 GB VRAM [LoRA] ~40 GB VRAM [full]'; 'rough estimates with batch_size=16 and max_batch_tokens=8192'. 'LoRA (r=32) achieved approximately 98% of the speaker similarity of full fine-tuning, while using roughly half the VRAM'. README: 'VRAM ~8 GB', 'RTF as low as ~0.3 on NVIDIA RTX 4090, and ~0.13 accelerated by Nano-vLLM'.

### FireRedTTS-2
- Run: 12 GB tier | LoRA: 12 | Full: 48 | estimated=True
- README: 'Supports bf16 inference, reducing VRAM usage from 14GB to 9GB and enabling consumer-grade GPU deployment.' Finetune tutorial: 'Configure parameters like batch_size according to your GPU resources' with "batch_size": 12. Issue #17: OOM on 11.66 GiB GPU. Training VRAM estimated.

### Orpheus TTS
- Run: 12 GB tier | LoRA: 16 | Full: 80 | estimated=True
- Issue #115: 'Loading model weights took 6.1799 GB'. Yotta/Unsloth: 'Minimum ... ≥16GB VRAM (V100, T4, A10), recommended ≥24GB (A100, RTX 3090/4090)'; tested '2× Tesla T4 ... 5.6 hours for 7 epochs' (1,443 samples); Unsloth: 'On a Colab T4 GPU, a few epochs on 3 hours of data may take 1-2 hours'. README: 'base model trained on 100k+ hours', 'We train the 3b model on sequences of length 8192'. Full SFT VRAM estimated.

### OpenAudio S2-Pro
- Run: 24 GB tier | LoRA: 24 | Full: multi | estimated=True
- install.md: 'GPU Memory: 24GB (Inference)'. PR #1306 (T4 16GB): 'pre-allocates a ~4.5GB KV cache ... on top of the ~8.5GB of bf16 weights'; with smaller cache 'runs comfortably in ~9.9GB'. finetune.md: adjust 'batch_size, gradient_accumulation_steps, etc. to fit your GPU memory' (LoRA only). Training VRAM estimated.

### Higgs TTS 3
- Run: 12 GB tier | LoRA: 24 | Full: 80 | estimated=True
- Spheron (third-party): 'At FP16, you need roughly 10 GB of VRAM'. Community notes: '4B model + KV cache + codec needs ~10–12 GB+'. Community repo txya900619/Higgs-tts-3-finetune: 'full-parameter SFT or LoRA. Supports multi-GPU training via Accelerate / FSDP'; LoRA example '--per-device-batch-size 4', full '--per-device-batch-size 1'. No official training code; training VRAM estimated.

### VibeVoice-Realtime
- Run: 8 GB tier | LoRA: none | Full: none | estimated=True
- Docs: 'NVIDIA T4 / Mac M4 Pro achieve real-time performance in our tests'; 'Real-time TTS (~200 milliseconds first audible latency)'. Voice prompts are embedded; 'For users requiring voice customization, please reach out to our team.' No training code; inference VRAM estimated.

### Kyutai TTS
- Run: 8 GB tier | LoRA: none | Full: none | estimated=False
- Unmute README: './dockerless/start_tts.sh # Needs 5.3GB of vram'; whole stack 'at least 16 GB VRAM'. DSM README: 'on a L40S GPU, we can serve 64 simultaneous connections at a real-time factor of 3x'. No training code.

### Voxtral-4B-TTS
- Run: 16 GB tier | LoRA: none | Full: none | estimated=False
- Card: 'can run on a single GPU with >= 16GB memory'. vLLM recipe on '1× RTX 4090 24 GB': 'Stage 0 (audio_generation) uses ~18.95 GiB, Stage 1 (audio_tokenizer) ~1.55 GiB, server-startup peak ~20.5 GiB' (includes KV reservation). No training code.

### Breeze-TTS-2
- Run: 12 GB tier | LoRA: none | Full: none | estimated=False
- README: 'Eager inference uses approximately 7.7 GiB of GPU memory; a 12 GB GPU is the minimum recommended configuration'; '14.4 GiB with --fast-all; use ... a 24 GB GPU for the fast path'; 'RTF 0.32 ... on an NVIDIA H100'. No training code.

### Maya1
- Run: 16 GB tier | LoRA: 16 | Full: 80 | estimated=True
- Card/guides: 'The entire model can run on a single GPU with 16GB or more of VRAM'. Community maya1-finetuning: 'GPU: NVIDIA H100 (recommended) or min 48GB', 'VRAM: 80GB for full fine-tuning (all parameters unfrozen + gradient checkpointing)', 'batch_size: 4, gradient_accumulation_steps: 16'. LoRA estimated.

### XTTS-v2
- Run: 8 GB tier | LoRA: 8 | Full: 16 | estimated=True
- XTTS docs: 'To make the XTTS_v2 fine-tuning more accessible for users that do not have good GPUs available we did a Google Colab Notebook.' Recipe: 'BATCH_SIZE = 3', 'GRAD_ACUMM_STEPS = 84', 'BATCH_SIZE * GRAD_ACUMM_STEPS need to be at least 252'. Issue #3807: 'training XTTSv2 ... x6 RTX a6000'. VRAM numbers estimated.

### Marvis-TTS
- Run: 8 GB tier | LoRA: 8 | Full: 16 | estimated=True
- README: 'Pretraining ... Training Steps: 2M steps, Hardware: 1x NVIDIA GH200 96GB, Precision: bfloat16, Batch Size: 64'; 'Pretraining and fine-tuning: $246.69 (1x GH200)'. Finetune config: "max_batch_size": 64, "precision": "bf16", "freeze_backbone": true. VRAM numbers estimated.

### Step-Audio 2
- Run: 24 GB tier | LoRA: none | Full: none | estimated=True
- README vLLM example serves Step-Audio-2-mini with '--tensor-parallel-size 1', '--max-model-len 16384'; 'We highly recommend using our vLLM backend ... also deploying across multiple GPUs'. No VRAM figure and no training code; inference VRAM estimated.

### NeuTTS Air
- Run: cpu GB tier | LoRA: 8 | Full: 16 | estimated=True
- README: 'Optimised for on-device deployment - quantisations provided in GGUF format, ready to run on phones, laptops, or even Raspberry Pis'. TRAINING.md: 'for a dataset of 10 hours, 1000 to 2000 steps is often sufficient'. finetune_config.yaml: per_device_train_batch_size 2, max_seq_len 2048. Training VRAM estimated.

### X2Streaming-TTS
- Run: 8 GB tier | LoRA: 24 | Full: 48 | estimated=True
- README: 'CustomVoice model fine-tuned from Qwen3-TTS-12Hz-1.7B-Base'; TensorRT path 'exercised with a real custom-1.7b TensorRT checkpoint on an RTX 4090 D'. No own training code; sizing follows upstream Qwen3-TTS (estimated).

### Parler-TTS
- Run: 8 GB tier | LoRA: 8 | Full: 16 | estimated=True
- Training README: 'we used 4 nodes of 8 H100 80GB to train Parler-TTS Mini for around 1.5 days'; 'released a 880M checkpoint trained on 45K hours'. Fine-tune notebook: 'configured to use the free 16GB T4 GPU provided through Google Colab Free Tier'. Large is 'a 2.3B parameter model' (its full-FT VRAM estimated).

### Indic Parler-TTS
- Run: 8 GB tier | LoRA: 8 | Full: 16 | estimated=True
- Same training code as Parler-TTS. Upstream: fine-tune notebook 'configured to use the free 16GB T4 GPU'; Mini pretraining '4 nodes of 8 H100 80GB ... around 1.5 days'. No Indic-specific hardware numbers; inference/LoRA estimated.

### PocketTTS
- Run: cpu GB tier | LoRA: none | Full: 16 | estimated=False
- Training README: 'One NVIDIA GPU (the default batch size wants ~56 GB; a consumer GPU runs batch_size: 16 with grad_accum_steps: 4 in ~16 GB)'. Table: '1 x H100-80GB | 64 | ... | 54 GiB | ~8.8 h | ~17.5 h'; '8 x H100-80GB | 8 | ... | 12 GiB | ~5.3 h | ~10.7 h'. README: '~6x real-time on a CPU of MacBook Air M4', 'Uses only 2 CPU cores'.

### indus-pocket-tts
- Run: cpu GB tier | LoRA: none | Full: 16 | estimated=False
- Upstream training README: 'a consumer GPU runs batch_size: 16 with grad_accum_steps: 4 in ~16 GB'; '1 x H100-80GB ... 54 GiB ... ~8.8 h' to 200k steps. Inference CPU per upstream README. Indus training data/hardware not published.

### dots.tts
- Run: 8 GB tier | LoRA: none | Full: 48 | estimated=True
- README memory table: '<64 patches | <10.24s | 5.65 GB ... <512 patches | <81.92s | 10.51 GB'. 'dots.tts-soar reaches RTF p50 0.20 / 0.18'. Fine-tuning: 'configs/dots_tts.yaml is a smoke configuration that verifies the pipeline runs end-to-end on commodity hardware'. Full-SFT VRAM estimated.

### Gepard-1.0
- Run: 8 GB tier | LoRA: 8 | Full: 24 | estimated=True
- README: 'Pretrain — the base model on the full corpus (4-GPU FSDP)'; 'make finetune # LoRA short-phrase fine-tune (single GPU)'; '≈ 0.040 RTF with ≈ 0.032 s time-to-first-audio on an RTX 5090'. pretrain.yaml: 'effective batch = per_device(64) x GA(2) x num_processes(4) = 512', bf16, gradient_checkpointing true. finetune_lora.yaml: 'per_device(16) x GA(4) x 1 = 64'. VRAM numbers estimated.

### ZONOS2
- Run: 16 GB tier | LoRA: none | Full: none | estimated=False
- Search/cards: 'ZONOS2 is a ~7.6B-param MoE', 'model.pth, is about 15.3GB', '16GB+ VRAM recommended, RTX 4060 Ti class', GGUF 'Q4_K (4.9 GB) with audio quality within eval noise of F16'. README: 'trained on more than 6 million hours'. No training code.

### CuteTTS
- Run: cpu GB tier | LoRA: none | Full: 12 | estimated=True
- README: 'A lightweight (~230M-parameter) continuous autoregressive TTS model that runs efficiently on GPUs, CPUs, and Apple silicon'; '~40 ms to the first audio chunk and a throughput of ~9× real time on an NVIDIA RTX 4090'. No official training code; community JP full SFT exists; training VRAM estimated.

### GLM-TTS
- Run: 8 GB tier | LoRA: none | Full: 48 | estimated=True
- GRPO Readme: 'Start the server on your machine with multiple GPUs: # 8 servers listen on ports 8080 to 8087 on GPU 0~4'; 'To run a training script on a single GPU ... runs pretrain-GRPO on GPU 1' (--train_engine=deepspeed). README: LLM 'Supported Modes: Pretrained (PRETRAIN), Fine-tuning (SFT), and LoRA modes' but only GRPO training is shipped. VRAM estimated.

### Confucius4-TTS
- Run: 8 GB tier | LoRA: none | Full: 16 | estimated=True
- train_t2s.yaml: 'batch_size: 2', 'num_layers: 24', 'model_dim: 1280', 'precision: 16-mixed'. README: training covers T2S and S2A modules; 'We currently support vLLM 0.16.0 (V1 engine)'. No VRAM numbers published; all estimated.

### Soprano-1.1
- Run: cpu GB tier | LoRA: none | Full: 8 | estimated=True
- README: 'Up to 20x real-time generation on CPU and 2000x real-time on GPU'; '<1 GB memory usage with a compact 80M parameter architecture'. Soprano-Factory: 'train/fine-tune Soprano models with their own data, on their own hardware'; 'I did not originally design Soprano with finetuning in mind'. Training VRAM estimated.

### sopro-v2-turbo
- Run: cpu GB tier | LoRA: none | Full: none | estimated=False
- README: '120M-parameter open model that streams, runs comfortably on a laptop CPU or in the browser'; '0.24 RTF offline / 0.21 RTF streaming on an M3 CPU, 0.07 RTF on an H100'; 'We are not planning to release the training code in the near future due to its complexity.'

### Vui / Vui Nano
- Run: cpu GB tier | LoRA: none | Full: none | estimated=False
- README: 'Vui Nano ... 219M active parameters (305M total) ... runs on CPU'; 'Streaming TTS — ~9× realtime on a 4090, bf16 inference, CUDA graphs'; 'a pure-C engine ... no Python, PyTorch, or ONNX at runtime'. No training code.

### ZeroTTS
- Run: cpu GB tier | LoRA: none | Full: none | estimated=False
- README: 'Real-time on CPU, streaming — ~2× faster than real time (RTF 0.5×), first audio chunk in ~70 ms. No GPU required.'; table 'Parameters 202 M'. No training code.

### K&#305;zagan-TTS v1.0
- Run: 8 GB tier | LoRA: 24 | Full: 48 | estimated=False
- Upstream VoxCPM finetune docs: 'VoxCPM 2 (2B) ~20 GB VRAM [LoRA] ~40 GB VRAM [full]' at batch_size=16, max_batch_tokens=8192; upstream README 'VRAM ~8 GB'. No Kızagan-specific training hardware published.

### Dhee Pravega-TTS
- Run: 8 GB tier | LoRA: 8 | Full: 24 | estimated=True
- Uses upstream CosyVoice3 recipe. Upstream issue #645: fine-tune '300M base模型，机器是3090 24G'; #177: 'deepspeed zero3微调时，只需11G显存 ... 4X1080Ti'. No Dhee-specific hardware; inference/LoRA estimated.

### TADA-1b
- Run: 8 GB tier | LoRA: none | Full: none | estimated=True
- README: 'bf16 inference support via torch_dtype=torch.bfloat16 — halves model memory (~9 GB for 3B)'; 'Encoder no longer loaded inside TadaForCausalLM — saves ~2.5 GB VRAM'; '~0.12x RTF on H100 with cached prompts'. 1B figure estimated; no training code.

### LFM2-Audio-1.5B
- Run: 8 GB tier | LoRA: none | Full: 48 | estimated=True
- README: 'Finetuning is now supported in both interleaved and sequential generation modes. Version 1.2.0 introduces data preparation tools and a lightweight trainer'. trainer.py: mixed_precision="bf16"; train.py: '--batch-size', default=64, '--lr' 1e-4. VRAM estimated.

### Covo-Audio-Chat
- Run: 24 GB tier | LoRA: none | Full: none | estimated=True
- README: 'Covo-Audio is a 7B-parameter end-to-end large audio language model that directly processes continuous audio inputs and generates audio outputs'. No VRAM or training hardware published; inference estimated (~23 GB bf16).

### Freya-TTS (small)
- Run: cpu GB tier | LoRA: none | Full: 12 | estimated=True
- README: 'runs comfortably where 2B-class TTS models cannot: 1.5 GB of VRAM on a GPU, real time on a laptop CPU'; 'RTX 4090 | 0.10-0.11 | TTFT ~0.5 s, 1.5 GB VRAM'. Configs: pretrain 'steps: 150000, batch_size: 64'; sft_stage1 'steps: 3000 ... released checkpoints were selected around step 1000'. Training VRAM estimated.

### Inflect-Micro-v2
- Run: cpu GB tier | LoRA: none | Full: 12 | estimated=False
- finetune/README: 'Available presets are balanced, micro-12gb, and nano-8gb. They are starting points, not memory or quality guarantees.' README: '9,356,513' params, 'FP32 weights 37.53 MB', 'Managed CPU throughput 6.28x real time'.

### OmniVoice
- Run: 8 GB tier | LoRA: 8 | Full: 24 | estimated=True
- README: 'RTF as low as 0.025 (40x faster than real-time)'; XPU 'Tested on Arc A310 (Alchemist, 4 GB) and Arc Pro B50 (Battlemage, 16 GB)'. training.md: '--gpu_ids "0,1,2,3,4,5,6,7"', 'batch_tokens ... 8192', 'batch_tokens remains the primary control for memory usage'. lora_finetuning.md: '--gpu_ids "0,1"'. Training VRAM estimated.

### Chatterbox (+ Turbo / Nano / Multilingual)
- Run: 8 GB tier | LoRA: 24 | Full: 24 | estimated=True
- chatterbox-streaming README (LoRA, lora.py): 'You will need a CUDA gpu with at least 18gb of vram depending on your dataset size and training params'. gokhaneraslan kit: LoRA 'uses ~60% less VRAM'; full FT 'Requires massive GPU VRAM'; 'Gradient Checkpointing is already enabled by default'. Official README: Nano '110M ... also runs on CPU'. Full FT VRAM estimated.

### IndexTTS-2.5
- Run: 8 GB tier | LoRA: none | Full: none | estimated=True
- README: 'enable BF16 (IndexTTS-2.5) / FP16 (IndexTTS-2) inference (lower VRAM usage)'; 'RTF ... on an NVIDIA RTX 4090'. Issue #77: '模型开加载后，显存占用2490M ... 500字左右的文本后，显存占用5722M'. Issue #747: '8gb显存3070'. No training code; 2.5 VRAM estimated.

### Supertonic-3
- Run: cpu GB tier | LoRA: none | Full: none | estimated=False
- README: '99M-Parameter Open-Weight Model'; 'Runs locally on desktop, mobile, browsers, and resource-constrained hardware like Raspberry Pi or e-readers, with zero network dependency ... and no GPU r[equired]'. ONNX-only, no training code.


## Streaming models: GPU summary

Tiers are the smallest GPU class that fits. * = at least one number estimated (see `basis` in the JSONL). 'n/a' = no training code; 'no LoRA mode' = full-FT code exists but no LoRA path.

| Model | Stream | Run on | LoRA on | Full fine-tune on |
|---|---|---|---|---|
| Qwen3-TTS* | native | 8 GB | 24 GB | 48 GB |
| MOSS-TTS-Realtime* | native | 8 GB | 8 GB | 48 GB |
| MOSS-TTS v1.5* | partial | 24 GB | 48 GB | multi-GPU (>80 GB) |
| Fun-CosyVoice 3 / CosyVoice 2* | native | 8 GB | 8 GB | 24 GB |
| VoxCPM2 | native | 8 GB | 24 GB | 48 GB |
| FireRedTTS-2* | native | 12 GB | 12 GB | 48 GB |
| Orpheus TTS* | native | 12 GB | 16 GB | 80 GB |
| OpenAudio S2-Pro* | native | 24 GB | 24 GB | multi-GPU (>80 GB) |
| Higgs TTS 3* | native | 12 GB | 24 GB | 80 GB |
| VibeVoice-Realtime* | native | 8 GB | n/a | n/a |
| Kyutai TTS | native | 8 GB | n/a | n/a |
| Voxtral-4B-TTS | native | 16 GB | n/a | n/a |
| Breeze-TTS-2 | native | 12 GB | n/a | n/a |
| Maya1* | native | 16 GB | 16 GB | 80 GB |
| XTTS-v2* | native | 8 GB | 8 GB | 16 GB |
| Marvis-TTS* | native | 8 GB | 8 GB | 16 GB |
| Step-Audio 2* | native | 24 GB | n/a | n/a |
| NeuTTS Air* | partial | CPU | 8 GB | 16 GB |
| X2Streaming-TTS* | native | 8 GB | 24 GB | 48 GB |
| Parler-TTS* | partial | 8 GB | 8 GB | 16 GB |
| Indic Parler-TTS* | partial | 8 GB | 8 GB | 16 GB |
| PocketTTS | native | CPU | no LoRA mode | 16 GB |
| indus-pocket-tts | native | CPU | no LoRA mode | 16 GB |
| dots.tts* | native | 8 GB | no LoRA mode | 48 GB |
| Gepard-1.0* | native | 8 GB | 8 GB | 24 GB |
| ZONOS2 | native | 16 GB | n/a | n/a |
| CuteTTS* | native | CPU | no LoRA mode | 12 GB |
| GLM-TTS* | native | 8 GB | no LoRA mode | 48 GB |
| Confucius4-TTS* | native | 8 GB | no LoRA mode | 16 GB |
| Soprano-1.1* | native | CPU | no LoRA mode | 8 GB |
| sopro-v2-turbo | native | CPU | n/a | n/a |
| Vui / Vui Nano | native | CPU | n/a | n/a |
| ZeroTTS | native | CPU | n/a | n/a |
| K&#305;zagan-TTS v1.0 | native | 8 GB | 24 GB | 48 GB |
| Dhee Pravega-TTS* | partial | 8 GB | 8 GB | 24 GB |
| TADA-1b* | partial | 8 GB | n/a | n/a |
| LFM2-Audio-1.5B* | partial | 8 GB | no LoRA mode | 48 GB |
| Covo-Audio-Chat* | partial | 24 GB | n/a | n/a |
| Freya-TTS (small)* | partial | CPU | no LoRA mode | 12 GB |
| Inflect-Micro-v2 | partial | CPU | no LoRA mode | 12 GB |
