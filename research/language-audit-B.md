# Language audit B (en / hi / Hinglish) — 2026-09-25

One entry per model; machine-readable data in language-audit-B.jsonl.

## AuK / AuK-Flash
- en=yes hi=no hinglish=no other_indic=- | frontend: Qwen2.5-Omni-3B MLLM text encoder (config text_encoder_path: ckpts/Qwen2.5-Omni-3B) → Qwen2.5 byte-level BPE on raw text (devanagari yes) | train code=yes → trainable_hi=likely
- Evidence: Cookbook: 'This guide provides English and Chinese instruction templates'; card/abstract list no languages beyond zh/en, no Hindi mention. https://github.com/Tencent-Hunyuan/AuK/blob/main/docs/COOKBOOK.md , https://arxiv.org/abs/2609.08936
- Official fine-tuning pipeline (src/auk/train/train.py, docs/FINETUNING.md) and a Qwen2.5 byte-level BPE text encoder that already tokenizes Devanagari; needs Hindi speech data only.

## AuK / AuK-Flash
- en=yes hi=no hinglish=no other_indic=- | frontend: Qwen2.5-Omni-3B MLLM text encoder (config text_encoder_path: ckpts/Qwen2.5-Omni-3B) → Qwen2.5 byte-level BPE on raw text (devanagari yes) | train code=yes → trainable_hi=likely
- Evidence: Cookbook: 'This guide provides English and Chinese instruction templates'; card/abstract list no languages beyond zh/en, no Hindi mention. https://github.com/Tencent-Hunyuan/AuK/blob/main/docs/COOKBOOK.md , https://arxiv.org/abs/2609.08936
- Official fine-tuning pipeline (src/auk/train/train.py, docs/FINETUNING.md) and a Qwen2.5 byte-level BPE text encoder that already tokenizes Devanagari; needs Hindi speech data only.
- Train: https://github.com/Tencent-Hunyuan/AuK/blob/main/docs/FINETUNING.md (entry src/auk/train/train.py via scripts/train.sh) | modes: full SFT of DiT backbone + conditioning fusion (Qwen2.5-Omni encoder and VAE frozen); Accelerate/DDP | 3rd-party: - | inference: repo pip install -e . (CLI/Python/Gradio/ComfyUI); SGLang-Omni day-0 support

## CSM-1B
- en=yes hi=no hinglish=no other_indic=- | frontend: Llama-3 byte-level BPE (tokenizer.json, 128,256 vocab); Devanagari test string tokenized to byte-BPE pieces, 0 unk (devanagari yes) | train code=yes → trainable_hi=proven
- Evidence: Card tags language: en; FAQ: 'The model has some capacity for non-English languages due to data contamination in the training data, but it likely won't do well.' https://huggingface.co/sesame/csm-1b
- Public Hindi LoRA adapter (namankhurpia/csm-1b-hindi-lora, trained on FLEURS Hindi) exists; Llama BPE already covers Devanagari and fine-tuning works via HF Trainer/Unsloth. Hindi FTs: namankhurpia/csm-1b-hindi-lora
- Train: https://huggingface.co/sesame/csm-1b#fine-tuning--training- (Transformers Trainer example on card) | modes: full SFT / LoRA (PEFT) | 3rd-party: HF transformers Trainer, Unsloth (Sesame-CSM notebook) | inference: HF transformers native (CsmForConditionalGeneration); repo scripts

## Zonos-v0.1
- en=yes hi=no hinglish=no other_indic=- | frontend: eSpeak-ng IPA phonemes (symbol set of punctuation + ASCII letters + IPA) + language-ID embedding (devanagari yes) | train code=no → trainable_hi=no
- Evidence: Card: 'Multilingual support: Zonos-v0.1 supports English, Japanese, Chinese, French, and German'. conditioning.py accepts any eSpeak code incl. 'hi' as a language ID, but Hindi is not an officially supported/trained language. https://huggingface.co/Zyphra/Zonos-v0.1-transformer , https://github.com/Zyphra/Zonos/blob/main/zonos/conditioning.py
- No official training/fine-tuning code is released (README covers inference only), even though eSpeak already phonemizes Devanagari Hindi and 'hi' is an accepted language code.
- Train: none | modes: none | 3rd-party: - | inference: pip install from repo (zonos package) + apt espeak-ng; Gradio app; Docker

## Spark-TTS
- en=yes hi=no hinglish=no other_indic=- | frontend: Qwen2.5-0.5B byte-level BPE (LLM/tokenizer.json, raw text) (devanagari yes) | train code=partial → trainable_hi=proven
- Evidence: Card: 'Bilingual Support: Supports both Chinese and English, and is capable of zero-shot voice cloning for cross-lingual and code-switching scenarios' (zh-en only). https://huggingface.co/SparkAudio/Spark-TTS-0.5B
- Official training code is still a TODO, but Unsloth supports Spark-TTS fine-tuning and a public Hindi fine-tune exists (kapilkarda/tts-spark, 'Spark-TTS 0.5B — Hindi Fine-Tuned (v4)'); Qwen2.5 BPE already covers Devanagari. Hindi FTs: kapilkarda/tts-spark
- Train: none | modes: official: none (README TODO 'Release the training code'); community: full SFT / LoRA of the Qwen2.5 LLM via Unsloth | 3rd-party: Unsloth (Spark-TTS notebook) | inference: repo scripts (cli/inference.py, webui.py); Triton/TensorRT-LLM runtime in repo

## Kokoro-82M
- en=yes hi=yes hinglish=unclear other_indic=- | frontend: misaki G2P → IPA phonemes; Hindi via espeak-ng 'hi' (fixed ~178-symbol phoneme vocab) (devanagari yes) | train code=partial → trainable_hi=likely
- Evidence: VOICES.md: '🇮🇳 Hindi: 2F 2M' (hf_alpha, hf_beta, hm_omega, hm_psi; lang_code='h', espeak-ng hi, overall grade C); 'Support for non-English languages may be absent or thin due to weak G2P and/or lack of training data'. No code-switching claim. https://huggingface.co/hexgrad/Kokoro-82M/blob/main/VOICES.md
- Hindi already works through espeak-ng phonemes, but hexgrad never released Kokoro training code; fine-tuning relies on upstream StyleTTS2 training code or small community recipes (e.g. github.com/Jeevav62/tts-finetune-recipes, hidude562/kokoro-finetune), none shown for Hindi.
- Train: none | modes: official: none (inference-only repo); community: full SFT / voice-pack (speaker embedding) tuning via StyleTTS2-derived scripts | 3rd-party: - | inference: pip install kokoro (+ misaki[en], espeak-ng); ONNX/kokoro-onnx, many community servers

## F5-TTS / E2-TTS
- en=yes hi=no hinglish=no other_indic=- | frontend: character vocab (vocab.txt, ~2.5k chars incl. pinyin-converted Chinese + Latin); Chinese converted to pinyin (devanagari needs-extension) | train code=yes → trainable_hi=proven
- Evidence: Base trained on Emilia zh/en (card tag dataset:amphion/Emilia-Dataset); F5TTS_v1_Base/vocab.txt has 0 Devanagari characters. Hindi only via community fine-tunes, e.g. SPRINGLab/F5-Hindi-24KHz (IndicTTS/IndicVoices-R Hindi), multilingual-tts/F5-TTS-OpenBible-Hindi (base_model: SWivid/F5-TTS). https://huggingface.co/SWivid/F5-TTS
- Multiple public Hindi fine-tunes exist; the official finetune_gradio.py includes a vocab-extension step (expand_model_embeddings) for adding Devanagari characters, and IndicF5 is itself a Hindi-capable F5 derivative. Hindi FTs: SPRINGLab/F5-Hindi-24KHz, multilingual-tts/F5-TTS-OpenBible-Hindi, Futurix-AI/Hindi-TTS, telecmiusa/F5_TTS_Hindi, Umadevi0305/F5TTS-Hindi
- Train: https://github.com/SWivid/F5-TTS/tree/main/src/f5_tts/train (train.py, finetune_cli.py, finetune_gradio.py) | modes: pretraining / full SFT fine-tuning with vocab extension | 3rd-party: - | inference: pip install f5-tts (f5-tts_infer-cli / Gradio); community ONNX/TensorRT-LLM ports

## IndicF5
- en=unclear hi=yes hinglish=unclear other_indic=as, bn, gu, kn, ml, mr, or, pa, ta, te | frontend: character vocab (checkpoints/vocab.txt, 2,546 symbols incl. Devanagari and other Indic scripts) (devanagari yes) | train code=yes → trainable_hi=proven
- Evidence: Card: 'IndicF5 supports 11 Indian languages: Assamese, Bengali, Gujarati, Hindi, Kannada, Malayalam, Marathi, Odia, Punjabi, Tamil, Telugu.' English/code-mixing not claimed (vocab.txt keeps 55 Latin letters from F5 lineage + 104 Devanagari symbols). https://huggingface.co/ai4bharat/IndicF5
- Hindi/Hinglish fine-tunes exist (Tharshan code-switch adapter on OpenSLR-104; tryorato/orato-tts-hindi-v1 on ~194 h Hindi/Hinglish calling-domain speech); F5-TTS training code bundled. Hindi FTs: Tharshan/indicf5_hindi-english_code_switch, tryorato/orato-tts-hindi-v1
- Train: https://huggingface.co/ai4bharat/IndicF5/tree/main/f5_tts (bundled F5-TTS train configs + model/trainer.py); upstream https://github.com/SWivid/F5-TTS/tree/main/src/f5_tts/train | modes: full SFT (F5-TTS trainer); community adapter fine-tunes | 3rd-party: - | inference: HF transformers AutoModel trust_remote_code; pip install git+https://github.com/ai4bharat/IndicF5.git

## rumik-oss-1
- en=yes hi=yes hinglish=yes other_indic=bn, ta, te, mr, gu, kn, ml, pa, or, as, ur, ne, sa, mai, mni, brx, doi, kok, sat, ks | frontend: Cohere Tiny Aya Fire byte-level BPE (277k vocab); Devanagari test string → compact multi-char tokens, 0 unk (devanagari yes) | train code=no → trainable_hi=no
- Evidence: Card: 'multilingual synthesis: 22 indic languages in their native scripts and romanized forms, plus english, with support for single-language and code-switched synthesis'; sample 'ira · hindi + english'; IndicEmo benchmark of code-switched prompts mixing english, hindi, ... https://huggingface.co/rumik-ai/rumik-oss-1
- Already Hindi/Hinglish native, but no training code is published (only a rumik-oss-1-base checkpoint 'for the community to post-train'); as a plain HF causal LM it could be fine-tuned with generic tooling, unverified. License CC-BY-NC-4.0.
- Train: none | modes: none official (base checkpoint rumik-ai/rumik-oss-1-base released for post-training) | 3rd-party: - | inference: HF transformers AutoModelForCausalLM trust_remote_code + MimiModel; bundled server.py

## indic-speak
- en=yes hi=yes hinglish=yes other_indic=bn, mr, te, ta, gu, kn, ml, or, pa, as, ur (production); brx, doi, kok, ks, mai, ne, mni, sa, sat, sd (preview) | frontend: Llama-3.2-3B byte-level BPE (base_model meta-llama/Llama-3.2-3B) → SNAC codes → Vocos; tokenizer files gated (not downloadable with our token) (devanagari yes) | train code=partial → trainable_hi=likely
- Evidence: Card (gated; public page text): 'Production (13) English, Hindi, Bengali, ...'; 'reading sentences that mix an Indian language with English'; 'Code-mixed speech, read naturally... English terms, acronyms, and numerals sitting inside an Indic sentence are read in the surrounding voice and accent'; tags code-switching, code-mixing. https://huggingface.co/bodhan-ai/indic-speak
- No official training code, but it is a standard Llama-3.2 causal LM and a community QLoRA adaptation exists (PrakashPask/marathi-indic-speak-qlora on ai4bharat/Rasa), so PEFT fine-tuning for Hindi voices is practical; gated Bodhan AI Open Model License.
- Train: none | modes: none official; community QLoRA/LoRA via PEFT | 3rd-party: HF PEFT (QLoRA), verified by PrakashPask/marathi-indic-speak-qlora | inference: HF transformers>=5 AutoModelForCausalLM + repo inference.py (snac, Vocos decoder); gated access

## Veena
- en=yes hi=yes hinglish=yes other_indic=- | frontend: Llama-3 byte-level BPE (156,951 vocab incl. SNAC audio tokens); Devanagari test → byte-BPE pieces, 0 unk (devanagari yes) | train code=no → trainable_hi=no
- Evidence: Card: 'synthesize high-quality speech from text in Hindi and English, including code-mixed scenarios'; example text_mixed = 'मैं तो पूरा presentation prepare कर चुका हूं!'; 'Currently supports only Hindi and English'. https://huggingface.co/maya-research/veena-tts
- Already Hindi/English/code-mixed with 4 speakers, but no training code or data is released (card only describes internal LoRA training); Orpheus-style Llama+SNAC layout means generic Orpheus recipes would likely transfer, unverified.
- Train: none | modes: none released (card: internal LoRA with differentiated ranks) | 3rd-party: - | inference: HF transformers AutoModelForCausalLM + snac package (card example, 4-bit BnB)

## Magpie TTS Multilingual
- en=yes hi=yes hinglish=yes other_indic=- | frontend: per-language NeMo tokenizers: Hindi = HindiCharsTokenizer (Devanagari graphemes + ASCII letters), English = IPA phonemes; ByT5 for text context (devanagari yes) | train code=yes → trainable_hi=likely
- Evidence: Card: 'across 12 languages: Arabic (ar), Chinese (zh), English (en), French (fr), German (de), Hindi (hi), ...'; Hindi training data includes 'Multilingual and code-switching ASR Challenge Dataset – sub-task2' (OpenSLR-104 Hindi-English); card: 'IPA G2P support for custom dictionaries and code-switching'; NeMo HindiCharsTokenizer: 'Devanagari + ascii_letters ... for mixed-language text' and 'Hindi code-switching: hi_prondict + ipa_cmudict'. Voices are 5 English speakers used across all languages. https://huggingface.co/nvidia/magpie_tts_multilingual_357m , https://github.com/NVIDIA-NeMo/Speech/blob/main/nemo/collections/common/tokenizers/text_to_speech/tts_tokenizers.py
- Full NeMo training/fine-tuning recipe (examples/tts/magpietts.py) and a Devanagari+Latin char tokenizer already in the model; community fine-tunes for other languages (Hebrew, Georgian, Arabic dialects) show the path, none for Hindi yet.
- Train: https://github.com/NVIDIA-NeMo/Speech/blob/main/examples/tts/magpietts.py (configs examples/tts/conf/magpietts/) | modes: pretraining / full SFT fine-tuning (+ GRPO preference optimisation configs) | 3rd-party: NeMo | inference: NeMo (MagpieTTSModel.from_pretrained); NeMo-Speech.cpp GGUF; NVIDIA NIM API; community MLX/CoreML ports

## Audio8-TTS Preview
- en=yes hi=no hinglish=no other_indic=- | frontend: Qwen-family byte-level BPE (tokenizer.json, 155,774 vocab); Devanagari test → byte-BPE pieces, 0 unk (devanagari yes) | train code=yes → trainable_hi=likely
- Evidence: Card language list: yue, zh, nl, en, fr, de, it, ja, ko, pl, es; 'Evaluation coverage does not expand the Preview checkpoint's supported-language claim beyond the 11 languages listed above.' No Hindi. https://huggingface.co/Edge0/Audio8-TTS-Preview-0.6b
- Official SFT pipeline (audio8_tts_prepare.py / audio8_tts_sft.py) and a byte-level BPE that already encodes Devanagari; Hindi would need new speech data only.
- Train: https://github.com/Audio8-AI/Audio8_TTS/blob/main/audio8_tts_sft.py (+ audio8_tts_sft.sh, audio8_tts_prepare.py) | modes: full SFT | 3rd-party: - | inference: HF transformers AutoModel trust_remote_code; repo CLI/HTTP server with SSE streaming; SGLang-Omni adapter; ONNX INT4 CPU build

## VibeVoice-1.5B
- en=yes hi=no hinglish=no other_indic=- | frontend: Qwen2.5-1.5B byte-level BPE (raw text) (devanagari yes) | train code=partial → trainable_hi=proven
- Evidence: Card: 'the model is trained only on English and Chinese data; outputs in other languages are unsupported'. Hindi via community fine-tunes: tarun7r/vibevoice-hindi-1.5B ('specifically fine-tuned for Hindi language synthesis'), tarun7r/vibevoice-hindi-lora (7B). https://huggingface.co/microsoft/VibeVoice-1.5B
- Several public Hindi fine-tunes exist, trained with the unofficial community fine-tuning code (Microsoft only ships ASR fine-tuning); Qwen2.5 BPE already covers Devanagari. Hindi FTs: tarun7r/vibevoice-hindi-1.5B, tarun7r/vibevoice-hindi-lora, tarun7r/vibevoice-hindi-7b, sg123321/vibevoice-hindi-7b, facelessMogger/vibevoice-hindi-lora
- Train: https://github.com/vibevoice-community/VibeVoice/blob/main/FINETUNING.md (community); https://github.com/voicepowered-ai/VibeVoice-finetuning (unofficial LoRA) | modes: community LoRA / full SFT of LLM + diffusion head (tokenizers frozen) | 3rd-party: - | inference: HF transformers native (vibevoice arch); repo demo scripts; vllm_plugin in official repo; MLX/CoreML community ports

## Higgs Audio v2
- en=yes hi=no hinglish=no other_indic=- | frontend: Llama-3.2-3B byte-level BPE (tokenizer.json, 128,256 vocab); Devanagari tokenizes with 0 unk (devanagari yes) | train code=partial → trainable_hi=likely
- Evidence: Card language tags: en, zh, de, ko; no Hindi mention; demos 'multi-speaker dialogues in multiple languages' only generically. https://huggingface.co/bosonai/higgs-tts-2-3b-base
- No official fine-tuning code in boson-ai/higgs-audio (inference, vLLM examples only), but community trainers exist (JimmyMa99/train-higgs-audio) and the Llama-3.2 BPE already covers Devanagari; no Hindi fine-tune found.
- Train: https://github.com/JimmyMa99/train-higgs-audio (community) | modes: community full SFT / LoRA | 3rd-party: - | inference: HF transformers native (HiggsAudioV2ForConditionalGeneration); boson_multimodal pip package; vLLM OpenAI server (examples/vllm); MLX ports

## Dia-1.6B
- en=yes hi=no hinglish=no other_indic=- | frontend: raw UTF-8 byte vocabulary (encoder vocab_size 256, dia/config.py) (devanagari yes) | train code=partial → trainable_hi=likely
- Evidence: Card: 'The model only supports English generation at the moment.' https://huggingface.co/nari-labs/Dia-1.6B
- No official training code, but community trainers (github.com/stlohrey/dia-finetuning with multilingual [iso] language tags; Vietnamese/Dhivehi fine-tunes exist) and a byte-level text encoder that represents Devanagari; Devanagari costs ~3 bytes/char, lengthening sequences. No Hindi fine-tune found.
- Train: https://github.com/stlohrey/dia-finetuning (community finetune.py) | modes: community full SFT | 3rd-party: - | inference: pip install from repo (dia package); HF transformers native (DiaForConditionalGeneration)

## MegaTTS 3
- en=yes hi=no hinglish=no other_indic=- | frontend: Qwen2.5-0.5B fine-tuned G2P model → zh/en phoneme inventory fed to a DiT (devanagari needs-extension) | train code=no → trainable_hi=no
- Evidence: README: 'Bilingual Support: Supports both Chinese and English, and code-switching.' (zh-en only). https://github.com/bytedance/MegaTTS3
- Only inference code and checkpoints are released (plus aligner/G2P helpers); no TTS training code, and the zh/en phoneme set would need a Hindi G2P and new phoneme vocab.
- Train: none | modes: none | 3rd-party: - | inference: repo scripts only (tts/infer_cli.py, Gradio); checkpoints on HF ByteDance/MegaTTS3

## ZipVoice
- en=yes hi=no hinglish=no other_indic=- | frontend: EmiliaTokenizer (pypinyin for zh + espeak-ng IPA for en) in the released model; EspeakTokenizer(lang=...) available for other languages (devanagari needs-extension) | train code=yes → trainable_hi=hard
- Evidence: README: 'Multi-lingual: support Chinese and English.' Fine-tune recipe egs/zipvoice/run_finetune.sh: 'Language identifier, used when language is not Chinese or English ... Example of French: lang=fr' (switches to espeak tokenizer). Community fine-tunes for Vietnamese, Arabic, Serbian, Finnish, Catalan; none for Hindi. https://github.com/k2-fsa/ZipVoice
- Official training/fine-tuning recipes exist and explicitly support new languages via EspeakTokenizer(lang='hi'), but the token set must be rebuilt/extended from the released zh/en tokens (documented in egs/zipvoice/run_finetune.sh); many non-English community fine-tunes show it works.
- Train: https://github.com/k2-fsa/ZipVoice/blob/master/egs/zipvoice/run_finetune.sh (also run_custom.sh, run_emilia.sh) | modes: pretraining / full SFT fine-tuning / distillation (k2 + lhotse) | 3rd-party: - | inference: pip install from repo (python -m zipvoice.bin.infer_zipvoice); ONNX; community GGUF

## KaniTTS
- en=yes hi=no hinglish=no other_indic=- | frontend: LFM2 byte-level BPE (80,539 vocab); Devanagari splits into byte pieces (~2 tokens/char), 0 unk (devanagari yes) | train code=yes → trainable_hi=proven
- Evidence: README: 'kani-tts-370m multilingual - English, Spanish, Chinese, German, Korean, Arabic'; per-language 400m checkpoints en/ar/es/de/zh/ko/ky + ja; no official Hindi. Community Hindi fine-tune kapilkarda/kani-tts-hindi (gated; HF metadata language hi, base_model nineninesix/kani-tts-450m-0.2-pt). https://github.com/nineninesix-ai/kani-tts
- Official KaniTTS-Finetune-pipeline (LoRA/full, 'on your own speakers and languages') plus a public (gated) Hindi fine-tune of the 450m-0.2-pt checkpoint; tokenizer covers Devanagari but inefficiently. Hindi FTs: kapilkarda/kani-tts-hindi
- Train: https://github.com/nineninesix-ai/KaniTTS-Finetune-pipeline (data prep: https://github.com/nineninesix-ai/nano-codec-dataset-pipeline) | modes: full SFT / LoRA; pretrained -pt checkpoints for post-training | 3rd-party: HF transformers Trainer (pipeline built on it) | inference: pip install kani-tts; HF transformers (lfm2); MLX builds; vLLM-based server repo

## OuteTTS 1.0
- en=yes hi=no hinglish=no other_indic=bn, ta | frontend: Llama-3.2 byte-level BPE on raw native-script text (134k vocab incl. audio tokens); 0.6B variant uses Qwen3 BPE (devanagari yes) | train code=partial → trainable_hi=likely
- Evidence: Llama-OuteTTS-1.0-1B card: high-data languages 'English, Arabic, Chinese, Dutch, French, German, Italian, Japanese, Korean, Lithuanian, Russian, Spanish'; moderate 'Portuguese, Belarusian, Bengali, Georgian, Hungarian, Latvian, Persian/Farsi, Polish, Swahili, Tamil, Ukrainian'; no Hindi; 'Mixing languages in a single prompt may lead to mistakes.' https://huggingface.co/OuteAI/Llama-OuteTTS-1.0-1B
- Only an older OuteTTS-0.3 training guide ships in the repo (examples/training/OuteTTS-0.3/train.md), but Unsloth supports Oute-TTS fine-tuning and the Llama BPE already covers Devanagari (Bengali/Tamil already trained); no Hindi fine-tune found. CC-BY-NC-SA.
- Train: https://github.com/edwko/OuteTTS/blob/main/examples/training/OuteTTS-0.3/train.md (v0.3 guide) | modes: full SFT / LoRA (as a Llama causal LM) | 3rd-party: Unsloth (Oute-TTS notebook) | inference: pip install outetts (llama.cpp / HF transformers / ExLlamaV2 / vLLM backends); GGUF

## IMS-Toucan
- en=yes hi=yes hinglish=unclear other_indic=as, bn, gu, kn, ml, mr, ne, pa, ta, te, ur (+ many minor Indic ISO codes) | frontend: eSpeak-ng IPA phonemes → articulatory feature vectors (language-agnostic phoneme embedding) (devanagari yes) | train code=yes → trainable_hi=likely
- Evidence: README: 'Text-to-Speech for over 7000 Languages'; Utility/language_list.md includes '| hin | Hindi |', eng, ben, tam, tel, ...; TextFrontend.py: 'elif language == "hin": self.g2p_lang = "hi"'. Many languages are zero-shot via meta-learning, quality not guaranteed; no code-switching claim. https://github.com/DigitalPhonetics/IMS-Toucan
- Full training toolkit with fine-tuning recipes (TrainingInterfaces/Recipes/finetuning_example_simple.py / _multilingual.py) and an espeak 'hi' G2P already wired in; no public Hindi fine-tune found.
- Train: https://github.com/DigitalPhonetics/IMS-Toucan/tree/MassiveScaleToucan/TrainingInterfaces/Recipes (finetuning_example_simple.py, finetuning_example_multilingual.py) | modes: pretraining / full SFT fine-tuning (single or multilingual) | 3rd-party: - | inference: repo scripts only (InferenceInterfaces/ToucanTTSInterface.py, run_interactive_demo.py)

## MMS-TTS
- en=yes hi=yes hinglish=no other_indic=bn, ta, te, mr, gu, kn, ml, pa, or, as, ur and many more (one checkpoint each) | frontend: per-language character vocab (Hindi: 72 Devanagari chars); uroman romanization for some languages (devanagari yes) | train code=yes → trainable_hi=proven
- Evidence: facebook/mms-tts-hin card: 'This repository contains the Hindi (hin) language text-to-speech (TTS) model checkpoint'; 'a separate VITS checkpoint is trained on each langauge'. mms-tts-hin vocab.json = 72 symbols, Devanagari + digits only, no Latin letters (is_uroman false) → English words in Latin script cannot be voiced by the Hindi model; Hinglish needs switching checkpoints. https://huggingface.co/facebook/mms-tts-hin
- Public Hindi fine-tunes exist (Anjan9320/fb-mms-tts-hin-ft-female/male, base_model facebook/mms-tts-hin) using the HF VITS fine-tuning recipe (github.com/ylacombe/finetune-hf-vits); Hindi char vocab ships with the checkpoint. CC-BY-NC-4.0. Hindi FTs: Anjan9320/fb-mms-tts-hin-ft-female, Anjan9320/fb-mms-tts-hin-ft-male, Anjan9320/mms-tts-hin-pt
- Train: https://github.com/ylacombe/finetune-hf-vits (HF-maintained VITS/MMS fine-tuning) | modes: full SFT (single speaker per checkpoint); fairseq pretraining | 3rd-party: HF transformers + accelerate (finetune-hf-vits), Coqui/fairseq VITS | inference: HF transformers native (VitsModel); transformers.js (Xenova/mms-tts-hin); sherpa-onnx

## MeloTTS
- en=yes hi=no hinglish=no other_indic=- | frontend: per-language G2P modules → fixed phoneme symbol list (melo/text/symbols.py; English via g2p_en/CMUdict + BERT features) (devanagari needs-extension) | train code=yes → trainable_hi=hard
- Evidence: README supported languages: English (American, British, Indian, Australian), Spanish, French, Chinese (mix EN), Japanese, Korean; 'The Chinese speaker supports mixed Chinese and English'. No Hindi. https://github.com/myshell-ai/MeloTTS
- Training on custom datasets is documented (docs/training.md) but only for the 6 built-in languages; Hindi needs a new text/ language module, G2P and phoneme symbols added to symbols.py (no official doc or Hindi fork found). Note an Indian-English speaker (EN_INDIA) exists.
- Train: https://github.com/myshell-ai/MeloTTS/blob/main/docs/training.md (melo/train.sh, melo/preprocess_text.py) | modes: full SFT / training from scratch (VITS-style) | 3rd-party: - | inference: pip install melotts (git install); Docker; CPU real-time

## Piper
- en=yes hi=yes hinglish=unclear other_indic=ml, mr, te, ne, bn (bn_BD), ur (ur_PK) | frontend: espeak-ng IPA phonemes (--data.espeak_voice, e.g. 'hi') (devanagari yes) | train code=yes → trainable_hi=proven
- Evidence: docs/VOICES.md lists 'हिंदी, India (Hindi, hi_IN)'; rhasspy/piper-voices ships hi_IN voices pratham, priyamvada, rohan (pratham MODEL_CARD: 'Language: hi_IN (Hindi, India)... Trained by PravalX'); also ml_IN, mr_IN, te_IN, ne_NP. 53 language folders. No code-switching claim. https://github.com/OHF-Voice/piper1-gpl/blob/main/docs/VOICES.md , https://huggingface.co/rhasspy/piper-voices/tree/main/hi/hi_IN
- Community-trained Hindi voices are already in the official catalogue, trained with the bundled trainer (python3 -m piper.train fit --data.espeak_voice hi, fine-tuning from an existing checkpoint recommended). Hindi FTs: rhasspy/piper-voices (hi/hi_IN/pratham, priyamvada, rohan), pronoobie/piper-voices-hindi
- Train: https://github.com/OHF-Voice/piper1-gpl/blob/main/docs/TRAINING.md (src/piper/train) | modes: full SFT fine-tuning from checkpoint / training from scratch (single-speaker VITS) | 3rd-party: - | inference: pip install piper-tts (ONNX, CPU real-time); C/C++ and other bindings

## sanoTTS
- en=yes hi=yes hinglish=unclear other_indic=ne (Nepali); te_IN distillation textset in repo | frontend: espeak-ng phoneme IDs (Piper phoneme config) (devanagari yes) | train code=yes → trainable_hi=likely
- Evidence: Card: 'Coverage: 11 voices across 6 languages — English, Nepali (नेपाली), Hindi (हिन्दी), Vietnamese, Indonesian, Chinese'; Hindi voice 1.50M params 'not exported yet — see web/voices/hindi/ in the GitHub repo'. Tiny distilled Piper/Kokoro-student voices; no code-mixing claim. https://huggingface.co/ampixa/sanoTTS
- Distillation recipe is published (docs/distillation-recipe.md) and espeak-ng 'hi' already phonemizes Devanagari; a Hindi voice already exists in the GitHub repo (web/voices/hindi), but voices are tiny students of a Piper/Kokoro teacher so quality is capped by the teacher.
- Train: https://github.com/Ampixa/sanoTTS/blob/master/docs/distillation-recipe.md | modes: teacher→student distillation (per-voice) | 3rd-party: - | inference: pip package sanotts (pypkg); npm package; WASM browser demo; ESP32/ESPHome firmware

## MaskGCT
- en=yes hi=no hinglish=no other_indic=- | frontend: per-language G2P (espeak-ng phonemizer + custom zh/ja/ko) → fixed phone vocab (g2p/vocab.json) (devanagari needs-extension) | train code=no → trainable_hi=no
- Evidence: Card language tags en, zh, ko, ja, fr, de; 'we use English and Chinese data from Emilia, each with 50K hours'. G2P modules exist only for en/zh/fr/de/ja/ko. No Hindi. https://huggingface.co/amphion/MaskGCT , https://github.com/open-mmlab/Amphion/tree/main/models/tts/maskgct/g2p/g2p
- Amphion released only inference code for MaskGCT (GitHub issue #380 'MaskGCT training code' still open); Hindi would also need a new G2P module and phone-vocab entries.
- Train: none | modes: none | 3rd-party: - | inference: repo scripts only (Amphion models/tts/maskgct/maskgct_inference.py, Gradio demo)

## Llasa-3B
- en=yes hi=no hinglish=no other_indic=- | frontend: Llama-3.2-3B-Instruct byte-level BPE (+65,536 XCodec2 speech tokens); Llama BPE encodes Devanagari (verified on CSM's identical Llama-3 tokenizer) (devanagari yes) | train code=yes → trainable_hi=likely
- Evidence: Card: 'We trained Llasa on a dataset comprising 250,000 hours of Chinese-English speech data'; language tags zh, en. No Hindi fine-tune found on HF. https://huggingface.co/HKUSTAudio/Llasa-3B
- Official pretraining and fine-tuning code (zhenye234/LLaSA_training incl. finetune/), Unsloth support, and a Llama BPE that already covers Devanagari; community fine-tunes exist for German/Polish/Japanese but none for Hindi.
- Train: https://github.com/zhenye234/LLaSA_training/tree/main/finetune (pretraining: https://github.com/zhenye234/LLaSA_training) | modes: pretraining / full SFT / LoRA | 3rd-party: Unsloth (Llasa-TTS notebook), HF transformers Trainer | inference: HF transformers AutoModelForCausalLM + xcodec2 pip package; vLLM-compatible (Llama arch)

## Bark
- en=yes hi=yes hinglish=partial other_indic=- | frontend: bert-base-multilingual-cased WordPiece (per card: 'tokenized with BERT tokenizer'); mBERT vocab includes Devanagari (devanagari yes) | train code=no → trainable_hi=no
- Evidence: README language table: '| Hindi (hi) | ✅ |'; 'When prompted with code-switched text, Bark will attempt to employ the native accent for the respective languages. English quality is best for the time being'; ships hi_speaker_0..9 prompts. https://github.com/suno-ai/bark , https://huggingface.co/suno/bark
- Suno released inference checkpoints only (README points to AudioLM for training code); Bark is also slow, hallucination-prone and unsuited to streaming agents.
- Train: none | modes: none | 3rd-party: - | inference: pip install git+https://github.com/suno-ai/bark (suno-bark); HF transformers native (BarkModel)

## svara-TTS v1
- en=yes hi=yes hinglish=partial other_indic=bn, mr, te, kn, bho, mag, hne, mai, as, brx, doi, gu, ml, pa, ta, ne, sa | frontend: Llama-3 byte-level BPE (Orpheus 3B tokenizer) + SNAC audio tokens (devanagari yes) | train code=partial → trainable_hi=proven
- Evidence: Card: 'Languages (19): Hindi, Bengali, Marathi, ... Indian English'; 'Expressivity: ... code-switch aware'; 'Code-mixing: common patterns work; it's not a deterministic rules engine.' (generic, not Hindi-English specific). Base canopylabs/3b-hi-ft-research_release (Orpheus Hindi). https://huggingface.co/kenpath/svara-tts-v1
- No official training code (card: 'LoRA-friendly'), but Hindi/Hinglish fine-tunes exist, e.g. samudr-ai/svara-tts-v1-hindi-ft (LoRA on loopassembly/hindi-tts) and Unsloth-tagged manish92596/kenTTS-Hinglish-Female-1500-wtw. Hindi FTs: samudr-ai/svara-tts-v1-hindi-ft, manish92596/kenTTS-Hinglish-Female-1500-wtw, dare43321/hindi-tts-model-8
- Train: none | modes: none official; community LoRA / full SFT via Orpheus-style recipes | 3rd-party: Unsloth (Orpheus-compatible; used by community fine-tunes tagged 'unsloth') | inference: HF transformers (Llama) + snac; GGUF; https://github.com/Kenpath/svara-tts-inference

## Ming-omni-tts
- en=yes hi=no hinglish=no other_indic=- | frontend: Qwen2-family byte-level BPE (tokenizer.json, 151,716 vocab); Devanagari → byte pieces, 0 unk (devanagari yes) | train code=no → trainable_hi=no
- Evidence: Card/README evaluate only Chinese (AISHELL-3, Seed-tts-eval zh, Cantonese/dialect evals) and English (VCTK); dialect control for Cantonese etc.; no Hindi mention. https://huggingface.co/inclusionAI/Ming-omni-tts-0.5B , https://github.com/inclusionAI/Ming-omni-tts
- GitHub repo contains inference/modeling code, cookbooks and Docker only; no training or fine-tuning scripts found in the tree, though the BPE tokenizer would accept Devanagari.
- Train: none | modes: none | 3rd-party: - | inference: repo scripts (HF-style custom modeling_bailingmm.py, trust_remote_code); Docker; vLLM support is a TODO; community MLX port

## MOSS-TTSD v1.0
- en=yes hi=no hinglish=no other_indic=- | frontend: Qwen3 byte-level BPE (tokenizer.json, 151,669 vocab); Devanagari → byte pieces, 0 unk (devanagari yes) | train code=yes → trainable_hi=likely
- Evidence: Card: 'MOSS-TTS, MOSS-TTSD and MOSS-TTS-Realtime currently supports 20 languages' — tags zh, en, de, es, fr, ja, it, he, ko, ru, fa, ar, pl, pt, cs, da, sv, hu, el, tr; no Hindi or other Indic. https://huggingface.co/OpenMOSS-Team/MOSS-TTSD-v1.0
- Official MossTTSDelay fine-tuning tutorial (sft.py with FSDP/DeepSpeed ZeRO-3, per-sample 'language' field) plus a community Norwegian LoRA recipe, and the Qwen BPE already encodes Devanagari; 8B size makes Hindi fine-tuning expensive.
- Train: https://github.com/OpenMOSS/MOSS-TTS/tree/main/moss_tts_delay/finetuning (sft.py); community LoRA: https://github.com/OpenMOSS/MOSS-TTS/tree/main/community/norwegian-lora | modes: full SFT (single-GPU/DDP/FSDP/ZeRO-3); community LoRA | 3rd-party: - | inference: HF transformers AutoModel trust_remote_code; SGLang backend; vLLM-Omni; SGLang-Omni

## MOSS-VoiceGenerator
- en=yes hi=no hinglish=no other_indic=- | frontend: Qwen3 byte-level BPE (same MossTTSDelay tokenizer family as MOSS-TTSD, 151k vocab) (devanagari yes) | train code=yes → trainable_hi=likely
- Evidence: Card: 'Multilingual Support: High-quality synthesis in Chinese and English'; no Hindi. https://huggingface.co/OpenMOSS-Team/MOSS-VoiceGenerator
- The official MossTTSDelay fine-tuning tutorial explicitly covers MOSS-VoiceGenerator, and the Qwen BPE already encodes Devanagari; Hindi would need description+speech pairs.
- Train: https://github.com/OpenMOSS/MOSS-TTS/tree/main/moss_tts_delay/finetuning (sft.py) | modes: full SFT (DDP/FSDP/ZeRO-3); community LoRA recipe available for the same architecture | 3rd-party: - | inference: HF transformers AutoModel trust_remote_code; vLLM-Omni; SGLang

## MiMo-Audio-7B
- en=yes hi=unclear hinglish=unclear other_indic=- | frontend: Qwen2 byte-level BPE (model_type qwen2, tokenizer.json/merges.txt) (devanagari yes) | train code=no → trainable_hi=no
- Evidence: No supported-language list on card or GitHub; technical report evaluates TTS only on SeedTTS 'English and Chinese subsets'. Pretrained on >100M hours (languages undisclosed). No Hindi mention. https://huggingface.co/XiaomiMiMo/MiMo-Audio-7B-Instruct , https://github.com/XiaomiMiMo/MiMo-Audio/blob/main/MiMo-Audio-Technical-Report.pdf
- The GitHub repo only ships inference scripts (inference_example_pretrain.py / _sft.py, run_mimo_audio.py); no training code, though third-party LoRA adapters (mrfakename/EmoAct-MiMo) show it is technically adaptable.
- Train: none | modes: none official | 3rd-party: - | inference: repo scripts only (run_mimo_audio.py Gradio, inference examples) + MiMo-Audio-Tokenizer

## kugelaudio-0-open
- en=yes hi=no hinglish=no other_indic=- | frontend: Qwen2.5-7B byte-level BPE (VibeVoice-style AR + diffusion) (devanagari yes) | train code=no → trainable_hi=no
- Evidence: Card: 'Open-source text-to-speech for European languages'; language tags en, de, fr, es, it, pt, nl, pl, ru, uk, cs, ro, hu, sv, da, fi, no, el, bg, sk, hr, sr, tr; no Hindi mention. https://huggingface.co/kugelaudio/kugelaudio-0-open
- No training code in github.com/Kugelaudio/kugelaudio-open (inference package only); VibeVoice community trainers might transfer to this 7B architecture but that is unverified.
- Train: none | modes: none | 3rd-party: - | inference: pip package from repo (kugelaudio-open); HF weights

## MioTTS
- en=yes hi=no hinglish=no other_indic=- | frontend: LFM2 byte-level BPE (base LiquidAI/LFM2-2.6B; same tokenizer family verified to encode Devanagari as byte pieces with 0 unk); 0.1B variant uses Falcon-H1 tokenizer (devanagari yes) | train code=no → trainable_hi=no
- Evidence: Card: 'Bilingual Support: Trained on approximately 100,000 hours of English and Japanese data.'; tags ja, en. https://huggingface.co/Aratako/MioTTS-2.6B
- Only an inference repository (Aratako/MioTTS-Inference) is published; no training code.
- Train: none | modes: none | 3rd-party: - | inference: HF transformers (lfm2) / vLLM via https://github.com/Aratako/MioTTS-Inference (WebUI)

## Irodori-TTS v4.1
- en=no hi=no hinglish=no other_indic=- | frontend: ModernBERT-ja Unigram SentencePiece with byte_fallback (tokenizer/tokenizer.json has only 18 Devanagari pieces; rest via <0xE0>-style byte tokens), fed to a Japanese ModernBERT encoder (devanagari yes) | train code=yes → trainable_hi=likely
- Evidence: Card language: ja only; text/caption encoder is 'sbintuitions/modernbert-ja-310m — Pretrained Japanese text and caption encoder'. https://huggingface.co/Aratako/Irodori-TTS-v4.1-Small
- Full training + PEFT LoRA scripts (train.py, torchrun) exist and byte-fallback lets Devanagari tokenize without <unk>, but the Japanese-only ModernBERT encoder has no Hindi/English knowledge, so large Hindi data (or an encoder swap) would be needed.
- Train: https://github.com/Aratako/Irodori-TTS (train.py; README 'PEFT LoRA Fine-Tuning') | modes: pretraining / full SFT / PEFT LoRA | 3rd-party: - | inference: repo scripts (uv run infer.py, Gradio); HF weights

## SoulX-Podcast-1.7B
- en=yes hi=no hinglish=no other_indic=- | frontend: Qwen3-1.7B byte-level BPE (model_type qwen3) + CosyVoice-style flow/HiFT decoder (devanagari yes) | train code=no → trainable_hi=no
- Evidence: README: 'supports both Mandarin and English, as well as several Chinese dialects, including Sichuanese, Henanese, and Cantonese'; tags en, zh. https://github.com/Soul-AILab/SoulX-Podcast , https://huggingface.co/Soul-AILab/SoulX-Podcast-1.7B
- GitHub repo tree contains inference, WebUI and a vLLM runtime but no training/fine-tuning scripts; Qwen3 BPE would accept Devanagari if training code appears.
- Train: none | modes: none | 3rd-party: - | inference: repo scripts (example/infer, webui); modified vLLM 0.10.1 runtime with Docker

## Dramabox
- en=yes hi=no hinglish=no other_indic=- | frontend: Gemma 3 12B text encoder (Gemma SentencePiece 262k multilingual vocab, includes Devanagari) (devanagari yes) | train code=partial → trainable_hi=likely
- Evidence: Card language: en only; 'an IC-LoRA fine-tune of the LTX-2.3 3.3B audio-only model ... conditioned on Gemma 3 12B text embeddings'. No Hindi mention. https://huggingface.co/ResembleAI/Dramabox
- Dramabox's own repo (resemble-ai/DramaBox) has no training scripts, but the base LTX-2 ltx-trainer supports text-to-audio LoRA / IC-LoRA / full fine-tuning, and the Gemma 3 encoder already understands Hindi text; diffusion (non-streaming) and LTX-2 Community License limit agent use.
- Train: https://github.com/Lightricks/LTX-2/tree/main/packages/ltx-trainer (base-model trainer; Dramabox itself ships none) | modes: LoRA / IC-LoRA / full fine-tuning via ltx-trainer (base model) | 3rd-party: - | inference: repo scripts (github.com/resemble-ai/DramaBox inference.py, TTSServer); output watermarked (Perth)

## Muyan-TTS
- en=yes hi=no hinglish=no other_indic=- | frontend: Llama-3.2-3B byte-level BPE for the LLM + GPT-SoVITS decoder conditioned on (English) phonemes (devanagari needs-extension) | train code=yes → trainable_hi=hard
- Evidence: GitHub README: 'Muyan-TTS only supports English input since the training data is heavily skewed toward English.' https://github.com/MYZY-AI/Muyan-TTS
- train.sh + LLaMA-Factory SFT of the LLM is released (aimed at speaker adaptation), but the SoVITS decoder consumes an English phoneme set, so Hindi needs a Hindi G2P/phoneme symbols and SoVITS retraining (not documented).
- Train: https://github.com/MYZY-AI/Muyan-TTS (train.sh, training/sft.yaml) | modes: full SFT of LLM for speaker adaptation (via LLaMA-Factory); SoVITS decoder not retrained | 3rd-party: LLaMA-Factory (bundled) | inference: repo scripts + API server with vLLM acceleration

## V&#257;gdhenu
- en=no hi=no hinglish=no other_indic=sa (Sanskrit, input via Kannada script) | frontend: IndicF5 character vocab (vocab.txt, includes Devanagari and Kannada) (devanagari yes) | train code=yes → trainable_hi=proven
- Evidence: Card: language sa; 'Sanskrit is routed through Kannada script (Devanagari triggers Hindi schwa-deletion)'; 'Fine-tuned from IndicF5 on a ~5 h single-speaker Sanskrit chant corpus'. https://huggingface.co/prathoshap/vagdhenu
- It is itself an IndicF5 fine-tune; its IndicF5 base already speaks Hindi and has public Hindi/Hinglish fine-tunes (Tharshan/indicf5_hindi-english_code_switch), so re-targeting to Hindi is just using/fine-tuning IndicF5 — this Sanskrit chant voice adds nothing for Hindi agents.
- Train: F5-TTS/IndicF5 training (https://github.com/SWivid/F5-TTS/tree/main/src/f5_tts/train); method in the Vagdhenu repo docs/TECH_REPORT.md | modes: full SFT from IndicF5 + voice-steering retrain | 3rd-party: - | inference: repo scripts (IndicF5 DiT + bundled BigVGAN-v2 vocoder)

## V&#257;gdhenu
- en=no hi=no hinglish=no other_indic=sa (Sanskrit, input via Kannada script) | frontend: IndicF5 character vocab (vocab.txt, includes Devanagari and Kannada) (devanagari yes) | train code=yes → trainable_hi=likely
- Evidence: Card: language sa; 'Sanskrit is routed through Kannada script (Devanagari triggers Hindi schwa-deletion)'; 'Fine-tuned from IndicF5 on a ~5 h single-speaker Sanskrit chant corpus'. https://huggingface.co/prathoshap/vagdhenu
- (Corrected from 'proven': no Hindi fine-tune of Vagdhenu itself exists.) It is an IndicF5 fine-tune with F5 training code and a Devanagari char vocab; its IndicF5 base already speaks Hindi, so for Hindi agents use IndicF5 directly — this Sanskrit chant voice adds nothing.
- Train: F5-TTS/IndicF5 training (https://github.com/SWivid/F5-TTS/tree/main/src/f5_tts/train); method in https://github.com/prathoshap/vagdhenu docs/TECH_REPORT.md | modes: full SFT from IndicF5 + voice-steering retrain | 3rd-party: - | inference: repo scripts (bash scripts/setup.sh; python src/render.py) with bundled BigVGAN-v2 vocoder

## NeuTTS Nano / 2E
- en=yes hi=no hinglish=no other_indic=- | frontend: espeak-ng IPA phonemes, then tokenized by the LM's BPE (Nano: Llama-style; 2E: Qwen3); espeak 'hi' handles Devanagari (devanagari yes) | train code=yes → trainable_hi=likely
- Evidence: neutts-nano card (gated; public page): 'This model is English only: see the multilingual collection page for other languages'; Nano collection 'now in English, Spanish, French, and German versions'; neutts-2e tags: en, qwen3 (gated). No official Hindi. Sibling NeuTTS Air has a community Hindi fine-tune jaeyong2/neutts-air-hi-preview (language hi, en; Devanagari example); Nano has Urdu fine-tunes (arch-stanton-1/NeuTTS-nano_ur_v2). https://huggingface.co/neuphonic/neutts-nano
- Official fine-tuning script and guide exist (TRAINING.md, examples/finetune.py: 'modify the phonemizer and tokenizer ... to suit your dataset') and espeak covers Hindi; a Hindi fine-tune exists only for the sibling NeuTTS Air (jaeyong2/neutts-air-hi-preview), Urdu for Nano.
- Train: https://github.com/neuphonic/neutts/blob/main/TRAINING.md (examples/finetune.py, finetune_config.yaml) | modes: full SFT of the LM backbone (HF Trainer based) | 3rd-party: HF transformers Trainer (used by examples/finetune.py) | inference: pip install neutts (github.com/neuphonic/neutts); GGUF q4/q8 via llama.cpp; ONNX codec decoder; CPU real-time

## Vocetta2
- en=yes hi=no hinglish=no other_indic=- | frontend: English dictionary G2P (misaki-style us_gold/us_silver + BART OOV model) → frozen 62-symbol IPA vocab (devanagari needs-extension) | train code=yes → trainable_hi=hard
- Evidence: Card: language en; dictionary G2P (microtts/g2p/english.py, us_gold/us_silver dictionaries) 'mapped to a frozen 62-symbol vocabulary'. No other languages. https://huggingface.co/VantoraLabs/Vocetta2-276k
- Distillation training scripts ship in train/ (build_pack.py, train_duration/acoustic/decoder/joint.py), but Hindi needs a new G2P (e.g. espeak 'hi') and an enlarged phoneme vocab beyond the frozen 62 symbols, plus a Hindi-capable teacher TTS; tiny 276k-param student caps quality.
- Train: https://huggingface.co/VantoraLabs/Vocetta2-276k/tree/main/train (README + train_*.py) | modes: teacher→student distillation (duration, acoustic, decoder, joint fine-tune) | 3rd-party: - | inference: bundled microtts package (pure CPU, no espeak/torch at runtime)

## Sofelia-TTS
- en=yes hi=no hinglish=no other_indic=- | frontend: Qwen2 (Spark-TTS 0.5B) byte-level BPE + BiCodec tokens (devanagari yes) | train code=yes → trainable_hi=likely
- Evidence: Card: 'fine-tuned ... specifically trained for Palestinian Arabic dialect'; tags ar, en; base_model YatharthS/MiraTTS (a Spark-TTS fine-tune). No Hindi. Hindi exists only on the MiraTTS base: edwixx/miraTTS-hindi (Unsloth/TRL SFT). https://huggingface.co/hamdallah/Sofelia-TTS
- MiraTTS training code/Kaggle notebook (github.com/ysharma3501/MiraTTS 'Released training code!') and Unsloth work for this Qwen2/BiCodec stack, BPE covers Devanagari; a Hindi fine-tune exists for the MiraTTS base (edwixx/miraTTS-hindi), not for Sofelia itself.
- Train: https://www.kaggle.com/code/yatharthsharma888/miratts-training (MiraTTS training, linked from github.com/ysharma3501/MiraTTS) | modes: full SFT / LoRA (two-phase LR schedule with NEFTune per card) | 3rd-party: Unsloth, TRL (per MiraTTS community fine-tunes) | inference: pip install git+https://github.com/ysharma3501/MiraTTS.git (LMDeploy-backed); HF transformers

## Amphion Metis
- en=yes hi=no hinglish=no other_indic=- | frontend: MaskGCT per-language G2P (espeak phonemizer + custom zh/ja/ko) → fixed phone vocab (devanagari needs-extension) | train code=no → trainable_hi=no
- Evidence: Metis README: 'For zero-shot text-to-speech, you can download the text2semantic model from MaskGCT' ('Metis-TTS ... as same as the first stage of MaskGCT'); card lists only Emilia (en/zh-dominant) data and no language list. TTS therefore inherits MaskGCT's en/zh/ko/ja/fr/de G2P; no Hindi. https://github.com/open-mmlab/Amphion/tree/main/models/tts/metis , https://huggingface.co/amphion/Metis
- Amphion ships Metis inference scripts and configs (config/ft.json, tts.json) but no training entry point; TTS relies on MaskGCT T2S whose training code is unreleased, and Hindi would need a new G2P/phone vocab.
- Train: none | modes: none released (paper describes LoRA/full task fine-tuning; only configs published) | 3rd-party: - | inference: repo scripts only (python -m models.tts.metis.metis_infer_tts / _omni)

## IndicF5 Hindi-English code-switch
- en=no hi=yes hinglish=yes other_indic=ta, bn, gu, kn, ml, mr, or, pa, te (reference voices; code-switch ability transfers at script level, untrained) | frontend: IndicF5 character vocab (Devanagari + Latin letters); English words embedded in Latin script inside Devanagari sentences (devanagari yes) | train code=partial → trainable_hi=proven
- Evidence: Card: 'Text-to-speech for Indian languages that pronounces embedded English words correctly. ai4bharat/IndicF5 fine-tuned on OpenSLR-104 Hindi-English speech'; Hinglish example 'मैं आज office जा रहा हूँ...' → all six English words correct; 'English only — improved but unreliable. CER 0.725 → 0.209 ... drops and garbles words on longer input'; Hindi CER unchanged 0.000. https://huggingface.co/Tharshan/indicf5_hindi-english_code_switch
- It is itself a public Hindi-English fine-tune (adapter-style, frozen backbone, ~10 h on Kaggle); its own training scripts are not linked (card's GitHub link is empty), but the IndicF5/F5-TTS trainer reproduces it. Hindi FTs: Tharshan/indicf5_hindi-english_code_switch
- Train: not linked (card 'GitHub' link blank); base trainer https://github.com/SWivid/F5-TTS/tree/main/src/f5_tts/train | modes: adapter fine-tuning with frozen F5 DiT backbone | 3rd-party: - | inference: HF transformers AutoModel trust_remote_code (model.voice('ritu_hinglish')); Apache-2.0

---

## Summary (batch B, 44 models; last JSONL line per name wins. AuK and Vāgdhenu were re-appended with corrections)

- **Hindi officially supported (13):** Kokoro-82M, IndicF5, rumik-oss-1, indic-speak, Veena, Magpie TTS Multilingual, IMS-Toucan, MMS-TTS, Piper, sanoTTS, Bark, svara-TTS v1, IndicF5 Hindi-English code-switch. (MiMo-Audio: unclear.)
- **Hinglish "yes" (5):** rumik-oss-1, indic-speak, Veena, Magpie TTS Multilingual (NeMo HindiCharsTokenizer handles Devanagari+Latin and was trained on OpenSLR-104 Hindi-English), IndicF5 Hindi-English code-switch. **"partial" (2):** Bark, svara-TTS v1 (generic code-switching claims).
- **trainable_hi: proven 10 + likely 18 = 28** (hard 4, no 12). Proven = CSM-1B, Spark-TTS, F5-TTS, IndicF5, VibeVoice-1.5B, KaniTTS, MMS-TTS, Piper, svara-TTS v1, IndicF5 code-switch.
- Devanagari tokenizes without new vocab in 36/44 models. The 8 that need extension are F5-TTS base, MegaTTS3, ZipVoice, MeloTTS, MaskGCT, Metis, Muyan and Vocetta2.
- Training-code flags from the input that turned out wrong on inspection: MaskGCT, Ming-omni-tts, SoulX-Podcast and MiMo-Audio have no training code in their repos. Kokoro, Higgs v2 and VibeVoice have only community or unofficial trainers. NeuTTS does ship official fine-tuning code (TRAINING.md), although the input flag said false.

### Top 10 from this batch for an English + Hindi + Hinglish streaming voice agent
1. **indic-speak** (Bodhan): en+hi production tier, explicit Indic-English code-mixing, ~200 ms first audio, Llama-3.2 + SNAC. A community QLoRA exists for Marathi. Gated and custom-licensed.
2. **Veena** (Maya Research): Hindi + English + code-mixed, Llama + SNAC (Orpheus-style, streamable), Apache-2.0, 4 voices. No training code.
3. **rumik-oss-1**: 22 Indic languages + English in native and romanized script, code-switched, Mimi codec AR. CC-BY-NC, no training code.
4. **Magpie TTS Multilingual** (NVIDIA): hi+en, Hindi-English code-switch tokenizer, full NeMo training, NIM/GGUF serving. Its voices are English speakers, so Hindi accent may suffer.
5. **svara-TTS v1**: Hindi + Indian English + 17 Indic, Orpheus/SNAC, Apache-2.0. Hindi and Hinglish community fine-tunes exist (LoRA and Unsloth).
6. **KaniTTS**: low-latency LFM2 + NanoCodec, official LoRA/full fine-tune pipeline, a Hindi fine-tune exists (gated), Apache-2.0.
7. **CSM-1B**: strong English conversational model, a public Hindi LoRA exists, trainable with HF Trainer and Unsloth.
8. **IndicF5 Hindi-English code-switch**: best-evidenced Hinglish from Devanagari text, but pure English is unreliable. It is a non-autoregressive flow model, so it only streams by chunking.
9. **Kokoro-82M**: very fast, and ships official Hindi voices (grade C) through espeak. No Hinglish claim and no official trainer.
10. **Spark-TTS**: Qwen2.5 BPE, a Hindi fine-tune exists (kapilkarda/tts-spark), Unsloth-trainable. CC-BY-NC-SA.

Honourable mentions: Piper and MMS-TTS (Hindi, CPU, lower quality; MMS cannot mix scripts), VibeVoice-1.5B (several Hindi fine-tunes but not a streaming model), and Llasa-3B / Audio8 / MOSS-TTSD (clean training code plus a BPE that covers Devanagari, but Hindi data would have to be brought in).
