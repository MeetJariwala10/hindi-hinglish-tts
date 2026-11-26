# GPU requirements audit — batch B (44 models)

Date: 2026-09-25. Tiers: cpu/8/12/16/24/48/80/multi/none. "(est)" = estimated with this rule (infer ≈ P×2×1.3 + codec; LoRA ≈ P×2 ×1.3–1.6; full ≈ P×16 + activations).

## AuK / AuK-Flash
Run: 24 GB tier · LoRA: none · Full: 80 (some est)
Evidence: README "Peak VRAM measured on one NVIDIA A800-SXM4-80GB with bf16 inference: AuK text only 24.78 GiB / 16.75 GiB with CPU offload". FINETUNING.md: "num_gpus=8", "Accelerate, DDP, and bf16 mixed precision"; frames_threshold 2700 is "the main memory/throughput knob". Full-FT VRAM estimated (~60 GB).

## CSM-1B
Run: 8 GB tier · LoRA: 16 · Full: 24 (some est)
Evidence: Unsloth TTS docs — Sesame-CSM (1B) notebook on free Colab; "on a Colab T4 GPU, a few epochs on 3h of data may take 1-2 hours"; notebooks use LoRA 16-bit (`load_in_4bit = False`). HF card has a Transformers Trainer example. Inference and full-FT VRAM estimated.

## Zonos-v0.1
Run: 8 GB tier · LoRA: none · Full: none
Evidence: README "GPU: 6GB+ VRAM, Hybrid additionally requires a 3000-series or newer Nvidia GPU"; "real-time factor of ~2x on an RTX 4090". Issue #183: "6.5-7gb". No training code (issues #21/#35 request it).

## Spark-TTS
Run: 8 GB tier · LoRA: 8 · Full: 16 (some est)
Evidence: issue #221 "running inference directly via the CLI only uses about 5GB" (RTX 4090); README L20 TRT-LLM "RTF 0.1362" at concurrency 1. Official training code is a README TODO; community Unsloth Spark-TTS notebook runs on free T4. LoRA/full VRAM estimated.

## Kokoro-82M
Run: cpu GB tier · LoRA: none · Full: 16 (some est)
Evidence: card "Training Costs ... in A100 80GB GPU hours | 500 | 500 | 1000"; "About $1000 for 1000 hours of A100 80GB vRAM". StyleTTS2 README: fine-tune on 1 h LJSpeech "took about 4 hours to finish on four NVidia A100". Official repo inference-only; only community fine-tune code. Full-FT VRAM estimated.

## F5-TTS / E2-TTS
Run: 8 GB tier · LoRA: none · Full: 12 (some est)
Evidence: config "batch_size_per_gpu: 38400 # 8 GPUs, 8 * 38400 = 307200"; issue #686 fine-tune on "RTX 3080 with 10GB of VRAM" (bf16); issue #566 RTX 4090 "19552 MiB" used; issue #548 from-scratch on "a Single A100 SXM 80 GB". Paper: 8x A100 80G pretraining. No LoRA in official code.

## IndicF5
Run: 8 GB tier · LoRA: none · Full: 12 (some est)
Evidence: GitHub README "trained on 1417 hours"; issue #14 "I am using a T4 GPU to do TTS inference"; issue #6 "Taking 2-3 seconds for a sentence with 10 words". Training uses bundled F5-TTS trainer; VRAM estimated from F5 analogue.

## rumik-oss-1
Run: 12 GB tier · LoRA: none · Full: none (some est)
Evidence: card "3b multilingual text-to-speech model ... trained on fewer than 70,000 hours"; "we plan to release the training recipe ... alongside the technical report". Base checkpoint released. All VRAM estimated.

## indic-speak
Run: 12 GB tier · LoRA: 16 · Full: 80 (some est)
Evidence: marathi-indic-speak-qlora card: "Peak allocated GPU memory | 12.43 GiB", "GPU | NVIDIA H200", "Runtime | 9,594.42 seconds (~2 h 40 min)", 4-bit NF4, r16; "A CUDA GPU with at least 24 GiB is a practical starting point." Inference/full estimated.

## Veena
Run: 8 GB tier · LoRA: 16 · Full: 80 (some est)
Evidence: card "Hardware: 8× NVIDIA H100 80GB GPUs", "BF16 mixed precision training with gradient checkpointing", "4-bit quantization with NF4 + double quantization", lora_rank_attention 192 / ffn 96; latency "~200ms" on RTX 4090. No training code released; per-GPU VRAM estimated.

## Magpie TTS Multilingual
Run: 8 GB tier · LoRA: none · Full: 16 (some est)
Evidence: magpietts-finetuning.rst "trainer.devices=8 \ trainer.num_nodes=1 \ batch_size=16"; magpietts.yaml "precision: 32", "max_duration: 20.0". No LoRA in NeMo recipe (GRPO/PO configs exist). VRAM estimated.

## Audio8-TTS Preview
Run: 8 GB tier · LoRA: none · Full: 16 (some est)
Evidence: audio8_tts_sft.sh defaults `--bf16 true --gradient_checkpointing true --deepspeed configs/deepspeed_zero2.json --per_device_train_batch_size 2 --gradient_accumulation_steps 8`; README "Single GPU" / "Eight GPUs on one node"; H20 BF16 "0.691 s" RTF 0.116. VRAM estimated.

## VibeVoice-1.5B
Run: 8 GB tier · LoRA: 16 · Full: 48 (some est)
Evidence: voicepowered-ai/VibeVoice-finetuning README "To train a VibeVoice 1.5B LoRa, a machine with at least 16gb VRAM is recommended" / "7B LoRa ... at least 48gb"; "Keep in mind longer audios increase VRAM requirements". Community-only training. Inference/full estimated.

## Higgs Audio v2
Run: 24 GB tier · LoRA: 16 · Full: multi (some est)
Evidence: "run the generation examples on a machine equipped with GPU with at least 24GB memory!"; community train-higgs-audio: "Supports LoRA training, 16G memory is sufficient for training". Full FT estimated (>80 GB).

## Dia-1.6B
Run: 8 GB tier · LoRA: none · Full: 48
Evidence: Dia README "bfloat16 | x2.1 | x1.5 | ~4.4GB" on RTX 4090. dia-finetuning issue #25 "VRAM (GB)=15.70/31.52"; #5 "~5,000 audio samples ... approximately 5 hours on a 48GB GPU"; #23 T4 "crashes the GPU, even with a batch size of 1". Community-only training.

## MegaTTS 3
Run: 12 GB tier · LoRA: none · Full: none
Evidence: issue #86 "RTF = 0.2 - 显存占用：9GB" (RTX 5090); issue #67 "200 characters already takes up 11GB of VRAM"; PR #147 verified on "Tesla T4 16GB". No training code.

## ZipVoice
Run: cpu GB tier · LoRA: none · Full: 12 (some est)
Evidence: run_emilia.sh "--world-size 8 ... --max-duration 500"; run_finetune.sh "--world-size 4 --use-fp16 1 --max-duration 500"; paper "trained for 1M/60k updates ... total batch sizes of 4k/2k seconds"; CPU/ONNX inference. VRAM estimated.

## KaniTTS
Run: 8 GB tier · LoRA: 8 · Full: 12 (some est)
Evidence: card "Memory: 2GB GPU VRAM", "Hardware: 8x H100 GPUs, 45 hours training time", "~80k hours"; README RTF "RTX 3060 | 12GB | ... | 0.600". Finetune pipeline recommends "RTX 5090 or similar"; LoRA r16, batch 1. LoRA/full VRAM estimated.

## OuteTTS 1.0
Run: cpu GB tier · LoRA: 8 · Full: 24 (some est)
Evidence: README llama.cpp default backends (CPU), batched backends "Tested with NVIDIA L40S GPU"; Unsloth lists an Oute-TTS (1B) free Colab T4 notebook. Official training guide only for v0.3. VRAM estimated.

## IMS-Toucan
Run: cpu GB tier · LoRA: none · Full: 8 (some est)
Evidence: README "For inference, you don't need a GPU"; "should have at least one cuda enabled GPU if you intend to train"; torchrun example "--nproc_per_node=4". Training VRAM estimated (small model).

## MMS-TTS
Run: cpu GB tier · LoRA: none · Full: 8 (some est)
Evidence: finetune-hf-vits "you only need one GPU to finetune VITS/MMS as the models are really lightweight (83M parameters)"; "finetuned ... in 20 minutes with as little as 80 to 150 samples". CPU inference via transformers pipeline. VRAM estimated.

## MeloTTS
Run: cpu GB tier · LoRA: none · Full: 8
Evidence: README "Fast enough for CPU real-time inference"; issue #230 "trained a model on 1xL4 in 10 minutes", "the GPU usage was only 8GB!"; issue #213 "~1.2 GB VRAM consumed".

## Piper
Run: cpu GB tier · LoRA: none · Full: 8
Evidence: TRAINING.md "trained/fine-tuned on ... either an NVIDIA A6000 (48 GB VRAM) or a 3090 (24 GB VRAM)"; "Users have reported success with as little as 8GB of VRAM and alternative GPUs like the RX 7600." CPU/ONNX inference.

## sanoTTS
Run: cpu GB tier · LoRA: none · Full: 8 (some est)
Evidence: card "294k to 2.27M parameters ... real-time on a ~$3 ESP32-S3"; distillation recipe "--steps 50000" / "40k steps each" from Piper/VITS or Kokoro teacher. Training hardware not stated; VRAM estimated.

## MaskGCT
Run: 16 GB tier · LoRA: none · Full: none
Evidence: Amphion issue #344 "It takes about 12G VRAM" on one 3090 Ti; issue #328 "Gradio playground for MaskGCT load fails with less than 16GB VRAM". No training recipe released.

## Llasa-3B
Run: 12 GB tier · LoRA: 24 · Full: 80 (some est)
Evidence: run_slurm.sh "--nodes=5" "--gpus-per-node=8"; README "trained on 250,000 hours of speech data"; config_lora.json bf16, batch 4, grad-accum 4, ZeRO-2; online finetune "requires more GPU memory because the codec model is involved". Per-GPU VRAM estimated.

## Bark
Run: 12 GB tier · LoRA: none · Full: none
Evidence: README "The full version of Bark requires around 12GB of VRAM"; small models "should fit into 8GB VRAM"; "smaller cards down to ~2Gb work" with CPU offload. No training code.

## svara-TTS v1
Run: 12 GB tier · LoRA: 16 · Full: 80 (some est)
Evidence: card "Trained on 2000+ hours", "LoRA-friendly", thanks "Unsloth — helpful notes & tooling" and RunPod credits. Orpheus-3B Unsloth notebook runs on free T4 (analogue). All VRAM estimated.

## Ming-omni-tts
Run: 8 GB tier · LoRA: none · Full: none (some est)
Evidence: README "We test the examples on hardware of NVIDIA H800-80GB/H20-96G with CUDA 12.4." No training code. VRAM estimated (0.5B: ~3 GB; 16.8B-A3B: ~34 GB+).

## MOSS-TTSD v1.0
Run: 24 GB tier · LoRA: 48 · Full: multi (some est)
Evidence: finetuning README "supports single-GPU, data parallel training, and 8B-scale FSDP / DeepSpeed ZeRO-3 sharded training"; fsdp_8b config "num_processes: 8", bf16, batch 1, grad checkpointing. Issue #200: bf16 8B model "≈15.5 GB" OOM on T4; issue #62 quantized "only 9GB vram"; README "8B model fits onto 8GB GPUs" (llama.cpp). LoRA/full VRAM estimated.

## MOSS-VoiceGenerator
Run: 8 GB tier · LoRA: 12 · Full: 48 (some est)
Evidence: shares MossTTSDelay sft.py (single-GPU/DDP/FSDP/ZeRO-3, batch 1, grad checkpointing). Issue #199: full fine-tune of 1.7B MOSS model on "GPU: 16GB VRAM" with ZeRO-3 OOMs on native Ubuntu, works under WSL2. VRAM estimated; realistic full FT needs 24-48 GB without offload.

## MiMo-Audio-7B
Run: 24 GB tier · LoRA: none · Full: none (some est)
Evidence: no fine-tuning code (issues #17 "Any plan to release info about training or fine tuning", #22). Inference VRAM estimated (~22 GB bf16).

## kugelaudio-0-open
Run: 24 GB tier · LoRA: none · Full: none
Evidence: card "VRAM Required | ~19GB", "Hardware: 8x NVIDIA H100 GPUs", "Training Duration: 5 days", "~200,000 hours from YODAS2". No training code; VibeVoice-7B community LoRA ("at least 48gb") is the nearest path.

## MioTTS
Run: 8 GB tier · LoRA: none · Full: none (some est)
Evidence: card RTF table "Measured on an NVIDIA RTX 5090 using vLLM 0.15.1"; "~100k hours"; base LFM2-2.6B. No training code. Inference VRAM estimated.

## Irodori-TTS v4.1
Run: 8 GB tier · LoRA: 12 · Full: 24 (some est)
Evidence: README "Fine-tune v4-Small from its inference checkpoint on a single GPU"; DDP "--nproc_per_node 4"; "Enable gradient_checkpointing: true ... if GPU memory is tight"; LoRA config batch_size 40, precision bf16. VRAM estimated.

## SoulX-Podcast-1.7B
Run: 8 GB tier · LoRA: none · Full: none (some est)
Evidence: no VRAM or training hardware documented in card/README; no training code. Inference estimated (~6.5 GB bf16).

## Dramabox
Run: 24 GB tier · LoRA: 24 · Full: 80 (some est)
Evidence: card "VRAM: ~24 GB peak, warm server. Speed: ~2.5 s / generation on H100". ltx-trainer README "Nvidia GPU with 80GB+ VRAM - Recommended for the standard config. For GPUs with 32GB VRAM (e.g., RTX 5090), use the low VRAM config" (base LTX-2, audio+video). Dramabox has no own trainer; audio-only LoRA/full VRAM estimated.

## Muyan-TTS
Run: 12 GB tier · LoRA: 24 · Full: 80 (some est)
Evidence: README costs "60K(A10)", "19.2K(A100)", "1.34K(A100)"; "inference ... on a single NVIDIA A100 (40G, PCIe)"; sft.yaml "finetuning_type: full", "ds_z0_config.json", "per_device_train_batch_size: 1", bf16. Per-GPU VRAM estimated.

## V&#257;gdhenu
Run: 8 GB tier · LoRA: none · Full: 48
Evidence: TECH_REPORT "Peak inference 2.5GB", "nfe32 RTF 0.63"; "accelerate launch --multi_gpu --num_processes 2, lr 1–2e-5, frame-batch 12800 (≈28GB stable)"; hosts "2× RTX A6000 48GB | All production + training"; E32 "frame-batch 19200, 600 epochs, bf16".

## NeuTTS Nano / 2E
Run: cpu GB tier · LoRA: none · Full: 8 (some est)
Evidence: README "ready to run on phones, laptops, or even Raspberry Pis"; TRAINING.md "for a dataset of 10 hours, 1000 to 2000 steps is often sufficient"; config batch 2, max_seq_len 2048. Training VRAM estimated.

## Vocetta2
Run: cpu GB tier · LoRA: none · Full: 8 (some est)
Evidence: card "~80x real time on CPU (RTF 0.0125)"; train/README: pack "~90 min (GPU)", acoustic "25,000 steps ... ~75 min", joint "50,000 ... ~3 h"; "Total trained parameters: 276,765". Training VRAM estimated.

## Sofelia-TTS
Run: 8 GB tier · LoRA: 8 · Full: 16 (some est)
Evidence: card "Batch Size | 8 (effective: 2 per device × 4 accumulation steps)", "Precision | BF16 (H100) / FP32", "Hardware | NVIDIA H100 / A100 GPU", 400 h data; MiraTTS "Works within 6gb vram". LoRA/full VRAM estimated.

## Amphion Metis
Run: 16 GB tier · LoRA: none · Full: none (some est)
Evidence: card lists Metis-TSE/SE "in both full-scale and LoRA (r = 32) versions", "fewer than 20M trainable parameters". No training code; inference VRAM estimated from MaskGCT analogue.

## IndicF5 Hindi-English code-switch
Run: 8 GB tier · LoRA: 16 · Full: 24 (some est)
Evidence: card "Adapter / QLoRA, backbone frozen", "Batch size | 19200 frames", "Hardware | 2× NVIDIA T4, 32 GB combined (Kaggle)", "Training time | ~10 hours"; "A full fine-tune is not feasible in a single Kaggle session on this hardware."


## Summary tables

Streaming models in batch B: **none** — every model in this batch has streaming = "none" in data/models.json (all are offline / non-streaming). Full batch summary instead (tiers in GB; cpu = no GPU needed; none = no training code; * = contains estimates):

| model | run on | LoRA on | full fine-tune on |
|---|---|---|---|
| AuK / AuK-Flash * | 24 | none | 80 |
| CSM-1B * | 8 | 16 | 24 |
| Zonos-v0.1 | 8 | none | none |
| Spark-TTS * | 8 | 8 | 16 |
| Kokoro-82M * | cpu | none | 16 |
| F5-TTS / E2-TTS * | 8 | none | 12 |
| IndicF5 * | 8 | none | 12 |
| rumik-oss-1 * | 12 | none | none |
| indic-speak * | 12 | 16 | 80 |
| Veena * | 8 | 16 | 80 |
| Magpie TTS Multilingual * | 8 | none | 16 |
| Audio8-TTS Preview * | 8 | none | 16 |
| VibeVoice-1.5B * | 8 | 16 | 48 |
| Higgs Audio v2 * | 24 | 16 | multi |
| Dia-1.6B | 8 | none | 48 |
| MegaTTS 3 | 12 | none | none |
| ZipVoice * | cpu | none | 12 |
| KaniTTS * | 8 | 8 | 12 |
| OuteTTS 1.0 * | cpu | 8 | 24 |
| IMS-Toucan * | cpu | none | 8 |
| MMS-TTS * | cpu | none | 8 |
| MeloTTS | cpu | none | 8 |
| Piper | cpu | none | 8 |
| sanoTTS * | cpu | none | 8 |
| MaskGCT | 16 | none | none |
| Llasa-3B * | 12 | 24 | 80 |
| Bark | 12 | none | none |
| svara-TTS v1 * | 12 | 16 | 80 |
| Ming-omni-tts * | 8 | none | none |
| MOSS-TTSD v1.0 * | 24 | 48 | multi |
| MOSS-VoiceGenerator * | 8 | 12 | 48 |
| MiMo-Audio-7B * | 24 | none | none |
| kugelaudio-0-open | 24 | none | none |
| MioTTS * | 8 | none | none |
| Irodori-TTS v4.1 * | 8 | 12 | 24 |
| SoulX-Podcast-1.7B * | 8 | none | none |
| Dramabox * | 24 | 24 | 80 |
| Muyan-TTS * | 12 | 24 | 80 |
| V&#257;gdhenu | 8 | none | 48 |
| NeuTTS Nano / 2E * | cpu | none | 8 |
| Vocetta2 * | cpu | none | 8 |
| Sofelia-TTS * | 8 | 8 | 16 |
| Amphion Metis * | 16 | none | none |
| IndicF5 Hindi-English code-switch * | 8 | 16 | 24 |
