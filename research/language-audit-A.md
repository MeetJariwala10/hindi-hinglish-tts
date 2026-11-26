# Language audit A (English / Hindi / Hinglish) - 2026-09-25

### Qwen3-TTS
- Card lists 10 langs, no Hindi. Byte-level BPE tokenizer round-trips Devanagari (tested). Hindi FTs on HF: littleFishhhh/...0.6B-Hindi-SFT-Merged, akashicmarga/qwen3-tts-hindi-lora(+grpo), saumilyajj/...Base-hindi-ft. -> trainable: proven.

(Qwen3-TTS train: github.com/QwenLM/Qwen3-TTS/tree/main/finetuning, single-speaker full SFT; infer: qwen-tts pip, vLLM-Omni, SGLang-Omni.)

### MOSS-TTS-Realtime
- HF tags list 20 langs, no hi. Qwen BPE tokenizer handles Devanagari (tested). Official finetuning in moss_tts_realtime/finetuning; Persian LoRA exists. No Hindi FT found. -> likely.

### MOSS-TTS v1.5
- Card: 31 langs "including ... Hindi"; generic "code-switched speech" -> Hinglish partial. Same Qwen BPE. SFT in moss_tts_delay/finetuning; vLLM-Omni + SGLang-Omni. -> likely.

### Fun-CosyVoice 3 / CosyVoice 2
- Card: 9 langs + 18 zh dialects, no Hindi. Qwen2.5 BPE handles Devanagari (tested). Proven: dheeyantra/dhee-pravega-tts is a CosyVoice3 Indic FT (hi CER 0.143). Recipe examples/libritts/cosyvoice3/run.sh. vLLM-Omni + SGLang-Omni.

### VoxCPM2
- Card: 30 langs incl. Hindi; no code-switch claim -> Hinglish unclear. MiniCPM BPE w/ byte fallback, Devanagari no unk (tested). Hindi LoRA chandrashekars/VoxCPM2-Indic-LoRA (IndicVoices-R Hindi). SFT+LoRA script; pip voxcpm; vLLM-Omni. -> proven.

### FireRedTTS-2
- README: 7 langs (en zh ja ko fr de ru) + generic code-switching; no Hindi. Text tokenizer = Qwen2.5-1.5B BPE (Devanagari OK). bin/finetune_example/posttrain.py + tutorial. No Hindi FT. -> likely.

### Orpheus TTS
- Official multilingual research release includes canopylabs/3b-hi-pretrain + 3b-hi-ft (Hindi). Llama-3.2 BPE Devanagari OK. ~20 community Hindi FTs (CoriolisTechnologies/orpheus-3b-tts-hindi, traromal/Hindi_Orpheus_3B_TTS...) and Hinglish (Aman-ray/orpheus-3b-hinglish-stage1, gated). Unsloth notebook. -> proven.

### OpenAudio S2-Pro
- Card: 80+ langs, Hindi in "Other supported languages" tier (plus ta ur bn te mr gu etc.). No code-switch claim. Qwen3 BPE Devanagari OK. LoRA fine-tune doc (fish-speech docs/en/finetune.md). Hindi LoRAs exist only for Fish-Speech 1.x. Research licence (non-commercial). -> likely.

### Higgs TTS 3
- Card: 102 langs; Hindi + as bn gu kn ml mr ne ta te ur sd in the <5 WER tier. No code-switch claim. Qwen3 BPE OK. No official training code; community transformers port used for Telugu LoRAs (BNarayanaReddy). Restrictive licence. -> likely (unofficial).

### VibeVoice-Realtime
- Card: English only ("trained only on English data"). Qwen2.5 BPE. Official repo only has ASR finetuning; community LoRA code for 1.5B/7B has Hindi FTs (tarun7r/vibevoice-hindi-1.5B) but not for Realtime-0.5B. -> no.

### Kyutai TTS
- en/fr only; SPM 8k en_fr, Devanagari -> byte fallback (tested). No TTS training code in delayed-streams-modeling. -> no.

### Voxtral-4B-TTS
- Card: 9 langs incl. Hindi; ships hi_female/hi_male voice embeddings. Tekken BPE has 1,812 Devanagari tokens. No training code; CC BY-NC. vLLM-Omni/SGLang-Omni. -> no (but Hindi native).

### Breeze-TTS-2
- Card: English + Chinese only. Gemma 262k tokenizer handles Devanagari at word level (tested). Inference code only, non-commercial weights. -> no.

### Maya1
- English (multi-accent) only. Llama-3 BPE + SNAC (Orpheus-like). No official train script but plain HF causal LM; community Slovenian/Bambara FTs. -> likely.

### XTTS-v2
- Card: 17 langs incl. Hindi. BPE vocab has 515 Devanagari tokens (tested, no unk). Official GPT fine-tune recipe; Hindi FTs Abhinay45/XTTS-Hindi-finetuned etc. CPML non-commercial. -> proven.

### Marvis-TTS
- v0.1 en; v0.2 "English, French, and German". SmolLM2 byte BPE (Devanagari as bytes, tested). train.py + finetune config in repo. -> likely.

### Step-Audio 2
- Audio LLM; tags en/zh, eval covers zh/yue/ja/ar/en. No Hindi. Qwen2.5 BPE. No training code. -> no.

### NeuTTS Air
- English (family: en/es/de/fr). espeak-ng phonemes -> Qwen2.5-0.5B. finetune.py + TRAINING.md. Hindi FT jaeyong2/neutts-air-hi-preview (IndicVoices-R). -> proven.

### X2Streaming-TTS
- Single Mandarin voice fine-tuned from Qwen3-TTS-1.7B-Base (zh/en). Qwen BPE. Upstream Qwen3-TTS SFT applies. -> likely (use Qwen3-TTS base instead).

### Parler-TTS
- English only; Flan-T5 SPM maps Devanagari to <unk> (tested). Open training code; Indic Parler proves the tokenizer-swap route. -> proven (via Indic Parler).

### Indic Parler-TTS
- Card: 21 langs (20 Indic + English), Hindi speakers Rohit/Divya/Aman/Rani, Indian English accent, auto language detection; no code-mix claim. 90k byte-fallback SPM, Devanagari = word tokens (tested). Community Hindi audiobook FT. -> proven.

### PocketTTS
- 6 Latin langs; per-language ~4k SPM, new language = train_tokenizer.py + finetune_language.yaml. Training code released Aug 2026. Hindi FTs: saryps-labs/pocket-tts-hindi, Indus-Labs/indus-pocket-tts, prasadvittaldev/...-syspin. -> proven.

### indus-pocket-tts
- Card: "Hindi and Hinglish... 51 ms to first audio on a single CPU thread"; explicit Hinglish; romanised Hindi read as English; English marked partial (single voice, only within Hinglish). New 4k SPM Devanagari+Latin. -> proven (is a fine-tune).

### dots.tts
- 24-lang MiniMax eval incl. Hindi, but Hindi WER 14.24 (card flags Hindi gap); generic code-switch via --language -> partial. Qwen BPE. scripts/train_dots_tts.py; pip dots.tts; SGLang-Omni streaming. -> likely.

### Gepard-1.0
- en/es-MX/pt-BR/nl only. Qwen3.5 248k BPE, Devanagari efficient (tested). gepard-train: pretrain + LoRA + DPO. Slovenian LoRA exists. -> likely.

### ZONOS2
- Tier table: Hindi, Tamil, Telugu, Bengali in Tier 3 (34 langs listed). UTF-8 byte input after NeMo TN. No training code. SGLang-Omni. -> no.

### CuteTTS
- en/zh/fr/de/es. SPM 16k with 40 Devanagari chars (char-level, no unk). No official training code; community JP recipe ayutaz/CuteTTS-jp. -> likely.

### GLM-TTS
- zh primary + English mixed. ChatGLM tiktoken BPE + zh G2P. Only GRPO RL code released. -> no.

### Confucius4-TTS
- 14 langs (no hi), cross-lingual. 32k BPE w/ byte fallback, Devanagari chars present (tested). Official train_t2s/train_s2a. -> likely.

### Soprano-1.1
- English only. 8k BPE, no byte fallback -> Devanagari = [UNK] (tested). Soprano-Factory train.py exists. -> hard.

### sopro-v2-turbo
- en/pt/fr/de; SPM 8k byte-fallback; "not planning to release the training code". -> no.

### Vui / Vui Nano
- English conversational only. Byte-level tokenizer (cl100k/SmolLM2 + bytes). No training code. -> no.

### ZeroTTS
- Vietnamese + code-switched English only. 8k BPE, Devanagari -> <unk> (tested). ONNX-only, no training code. -> no.

### Kızagan-TTS v1.0
- Turkish single-speaker merged LoRA of VoxCPM2; no Hindi claim. Use VoxCPM2 upstream scripts. -> likely (but pointless vs base VoxCPM2).

### Dhee Pravega-TTS
- CosyVoice3 FT: 11 Indic + Indian English (+ar), Hindi CER 0.143; code-mixed untested -> Hinglish unclear. Research-only licence. Upstream CosyVoice recipe. -> proven.

### TADA-1b
- English; 3b-ml adds 9 langs (no hi). Llama BPE but needs per-language aligner. No training code. -> no.

### LFM2-Audio-1.5B
- "Supported languages: English". Byte-level BPE. liquid-audio 1.2.0 trainer (examples/train.py) supports TTS fine-tuning (input flag said no; verified yes). -> likely.

### Covo-Audio-Chat
- 7B speech-to-speech LLM, en/zh. No training code. -> no.

### Freya-TTS (small)
- Turkish only, 92-char vocab. Full pretrain+SFT code. -> hard (vocab extension + retrain).

### Inflect-Micro-v2
- English fixed-voice, espeak-ng EN phonemes. Toolkit says new language needs phoneme frontend + symbol migration. Niansuh1/Inflect-Nano-Hindi is an empty repo. -> hard.

### OmniVoice
- 600+ langs (651 tags) incl. hi and ~26 other Indian codes; no code-switch claim; CC-BY-NC weights. Qwen BPE OK. training.md + lora_finetuning.md. Hindi checkpoint HimanshuPathak/omnivoice-hindi-checkpoint-5000 is gated (unverified). -> likely.

### Chatterbox (+ Turbo / Nano / Multilingual)
- Multilingual V3: 23 langs incl. Hindi + official Hindi single-language pack. Multilingual tokenizer has Devanagari chars; English/Turbo tokenizer -> [UNK]. Community Hinglish FT ketav/chatterbox-turbo-hinglish (romanized Hindi+English). Community trainer gokhaneraslan/chatterbox-finetuning. -> proven.

### IndexTTS-2.5
- zh/en/ja/es/ar. tiktoken 58.8k with byte coverage. No official training code; community German/Turkish FTs exist. -> no.

### Supertonic-3
- 31 langs incl. Hindi (table). Char-level Unicode indexer with 62 Devanagari codepoints. ONNX-only, no training code. -> no.

---
## Summary (batch A, 44 models; JSONL = language-audit-A.jsonl, last line per name wins)

- **Hindi = yes: 15** — MOSS-TTS v1.5, VoxCPM2, Orpheus (official hi research ckpt), OpenAudio S2-Pro, Higgs TTS 3, Voxtral-4B-TTS, XTTS-v2, Indic Parler-TTS, indus-pocket-tts, dots.tts, ZONOS2, Dhee Pravega-TTS, OmniVoice, Chatterbox Multilingual, Supertonic-3.
- **Hinglish = yes: 1** (indus-pocket-tts, explicit). partial (generic code-switching, Hindi+English): 3 (MOSS-TTS v1.5, dots.tts, Chatterbox). Unclear: 11. No: 29.
- **Trainable for Hindi: proven 12 + likely 15 = 27**; hard 3 (Soprano, Freya, Inflect); no 14.
  - proven: Qwen3-TTS, CosyVoice3, VoxCPM2, Orpheus, XTTS-v2, NeuTTS Air, Parler-TTS, Indic Parler-TTS, PocketTTS, indus-pocket-tts, Dhee Pravega, Chatterbox.
- Tokenizer finding: almost every LLM-backbone model (Qwen/Llama/Gemma/Mistral/MiniCPM BPE) already encodes Devanagari without <unk> (tested). Devanagari -> <unk> in: Parler-TTS (Flan-T5), Soprano, ZeroTTS, Chatterbox English/Turbo tokenizer. Needs new vocab: PocketTTS, Kyutai TTS, sopro, Freya, Inflect, TADA (aligner).
- Input-flag corrections: LFM2-Audio does have training code (liquid-audio examples/train.py); VibeVoice-Realtime and Kyutai TTS do NOT have TTS training code for these checkpoints.

### Top 10 from this batch for an English + Hindi + Hinglish streaming voice agent
1. **indus-pocket-tts**: the only one with an explicit Hinglish claim. 51 ms first audio on 1 CPU thread, CC-BY-4.0. Downsides: a single voice, Devanagari-only input, romanised Hindi is read as English.
2. **Orpheus TTS**: official Hindi checkpoint, about 200 ms streaming, vLLM, Apache. There are many community Hindi fine-tunes and a Hinglish one, plus an Unsloth notebook.
3. **Chatterbox Multilingual V3 + Hindi pack**: official Hindi, and a community Hinglish Turbo fine-tune exists. MIT. Downside: only a community trainer.
4. **VoxCPM2**: Hindi native, official full SFT + LoRA, a Hindi LoRA exists, vLLM-Omni, Apache.
5. **Qwen3-TTS**: no Hindi out of the box, but several Hindi SFTs/LoRAs are public. Streaming, vLLM-Omni + SGLang-Omni, Apache.
6. **Higgs TTS 3**: Hindi and 11 other Indic languages score under 5% WER, and it is built for voice chat with SGLang-Omni streaming. Downsides: restrictive commercial licence, no official trainer.
7. **MOSS-TTS v1.5**: Hindi + generic code-switching, official SFT, vLLM/SGLang-Omni. Downside: 8B, so it is heavy. For streaming, the MOSS-TTS-Realtime variant could be fine-tuned for Hindi instead.
8. **Fun-CosyVoice3 (+ Dhee Pravega Indic FT)**: bi-streaming, Apache base, and the Hindi fine-tune is proven. Downside: Dhee weights are research-only.
9. **Indic Parler-TTS**: 21 languages covering Hindi and 20 other Indian languages, named Hindi speakers, Indian English, Apache, fully trainable. Downsides: no Hinglish claim, heavier streaming.
10. **PocketTTS (base)**: CPU streaming and a documented recipe for adding a new language. Several Hindi fine-tunes exist, so it works as a base for custom Hindi/Hinglish voices.
Honourable mentions: Voxtral-4B-TTS (native Hindi voices, vLLM-Omni) and XTTS-v2. Both have non-commercial licences, and Voxtral has no training code. dots.tts has Hindi, but its WER is about 14%.
