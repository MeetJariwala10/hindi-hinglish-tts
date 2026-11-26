# TTS Training / Fine-tuning Datasets & Formats (preset voices, cloning, multilingual incl. Indic)

_Compiled 2026-09-25. Sources verified via GitHub raw files and Hugging Face API where marked. "not verified" = could not confirm from primary source in this research pass._

## Contents
- PART A — formats per approach: A.1 Qwen3-TTS · A.2 CosyVoice 1/2/3 · A.3 VoxCPM/VoxCPM2 · A.4 Kyutai Pocket TTS · A.5 F5-TTS · A.6 Orpheus · A.7 LJSpeech / Piper / XTTS-v2 / NeMo (+MagpieTTS) · A.8 MOSS-TTS · A.9 dots.tts · A.10 Gepard · A.11 Emilia-Pipe cleaning · **A.12 synthesis (what the model sees, audio specs table, text specs, outputs)**
- PART B — B.1 preset-voice corpora · B.2 cloning corpora + speaker-vs-hours · B.3 multilingual & code-mixed · B.4 case studies (hours actually used)
- PART C — 2025–2026 HF sweep (Indic, multilingual, conversational/voice-agent)
- PART D — benchmark per case
- **Recommended collection spec** (end of file)

---
# Findings log (appended as verified)

## A.1 Qwen3-TTS fine-tuning format (VERIFIED from github.com/QwenLM/Qwen3-TTS/tree/main/finetuning, 2026-09-25)
- Supported: **single-speaker SFT only** on `Qwen3-TTS-12Hz-1.7B/0.6B-Base` ("Multi-speaker fine-tuning ... will be supported in future releases" — README). Output is a *CustomVoice*-style model called by `speaker="<speaker_name>"`.
- Step 1 raw JSONL (`train_raw.jsonl`), one object per line, required keys `audio`, `text`, `ref_audio`; optional `language` (dataset.py: `item.get('language','Auto')`):
```jsonl
{"audio":"./data/utt0001.wav","text":"其实我真的有发现，我是一个特别善于观察别人情绪的人。","ref_audio":"./data/ref.wav"}
{"audio":"./data/utt0002.wav","text":"She said she would be here by noon.","ref_audio":"./data/ref.wav"}
```
- README: "Strongly recommended: use the same `ref_audio` for all samples" (improves speaker consistency).
- Step 2 `prepare_data.py` runs `Qwen/Qwen3-TTS-Tokenizer-12Hz` over each `audio` and adds `audio_codes` (list of frames x **16 codebooks** at 12.5 Hz) to each line -> `train_with_codes.jsonl`.
- `dataset.py`: `ref_audio` is converted to a 128-bin mel for the speaker encoder and **asserts sr == 24000** ("Only support 24kHz audio") -> store/resample everything to **24 kHz mono wav**. Text is raw text (Qwen BPE tokenizer), no phonemes.
- Train: `sft_12hz.py --init_model_path Qwen/Qwen3-TTS-12Hz-1.7B-Base --train_jsonl train_with_codes.jsonl --batch_size 32 --lr 2e-6 --num_epochs 10 --speaker_name speaker_test` (one-click script example uses bs 2, lr 2e-5, 3 epochs).
- INPUT->OUTPUT: (text tokens + speaker embedding from ref mel) -> 16-codebook 12.5 Hz codec tokens -> tokenizer decoder -> 24 kHz waveform.

## A.2 CosyVoice 1/2/3 (Fun-CosyVoice3) data prep (VERIFIED from github.com/FunAudioLLM/CosyVoice -> now redirects to QwenAudio/CosyVoice, examples/libritts/cosyvoice{,2,3}/run.sh + tools/)
Kaldi-style directory per split, produced by `local/prepare_data.py` (LibriTTS recipe reads `*.wav` + sibling `*.normalized.txt`; speaker = filename prefix before `_`):
```
data/train/wav.scp      # <utt_id> <abs/path/to/utt.wav>
data/train/text         # <utt_id> <transcript (normalized text)>
data/train/utt2spk      # <utt_id> <spk_id>
data/train/spk2utt      # <spk_id> <utt_id1> <utt_id2> ...
data/train/instruct     # (CosyVoice3 only) <utt_id> You are a helpful assistant.<|endofprompt|>
```
- Stage 1 `tools/extract_embedding.py` (campplus.onnx) -> `utt2embedding.pt`, `spk2embedding.pt` (speaker vectors).
- Stage 2 `tools/extract_speech_token.py` (speech_tokenizer_v3.onnx for CV3, v2 for CV2) -> `utt2speech_token.pt`. Script resamples to **16 kHz** for tokenization and **refuses audio > 30 s** ("do not support extract speech token for audio longer than 30s"). run.sh notes this is now optional (online extraction supported, slower).
- Stage 3 `tools/make_parquet_list.py --num_utts_per_parquet 1000` -> parquet shards with columns: `utt, audio_data (raw wav bytes), wav, text, spk, utt_embedding, spk_embedding, speech_token, instruct, [reject_speech_token for DPO]` + `data.list`, `utt2data.list`, `spk2data.list`.
- `conf/cosyvoice3.yaml`: `sample_rate: 24000` (acoustic/flow + HiFT vocoder output), filter `max_length: 6000` / `min_length: 100` in 10 ms frames => keeps **1 s – 60 s** clips, `token_max_length: 200` text tokens; `truncate_length: 24960` samples for flow/vocoder training. Audio is downmixed to mono in `processor.filter`.
- INPUT->OUTPUT: LLM stage: text (BPE) [+ prompt text + prompt speech tokens at inference] -> 25 Hz single-codebook supervised semantic speech tokens; flow-matching stage: tokens + speaker embedding + prompt mel -> 80-bin mel; HiFT vocoder -> 24 kHz (CV1 was 22.05 kHz). Zero-shot: the model is trained on plain (text, speech_token) sequences with speaker embedding; prompts at inference are just prefix continuation, so **no explicit prompt/target pairing needed in data** — but transcripts for all audio are required.

## A.3 VoxCPM / VoxCPM2 SFT + LoRA (VERIFIED: github.com/OpenBMB/VoxCPM examples/train_data_example.jsonl, conf/voxcpm_v2/*.yaml, src/voxcpm/training/data.py, and https://voxcpm.readthedocs.io/en/latest/finetuning/finetune.html)
- Manifest JSONL (`train_manifest`), fields `audio` (req), `text` (req), `ref_audio` (opt), `duration` (opt, seconds, speeds filtering), `dataset_id` (opt int for multi-dataset mixing):
```jsonl
{"audio": "path/to/audio1.wav", "text": "Transcript of audio 1."}
{"audio": "path/to/audio2.wav", "text": "Transcript of audio 2.", "ref_audio": "path/to/audio1.wav"}
{"audio": "path/to/audio3.wav", "text": "Optional fields.", "duration": 3.5, "dataset_id": 1}
```
- **Cloning pairs are explicit here**: with `ref_audio` the sequence is `[103, ref_feats, 104, text, 101, audio_feats, 102]`, loss only on target audio. Docs: ref_audio "is typically another clip randomly sampled from the same speaker"; **recommend 30–50% of samples carry `ref_audio`** so both zero-shot and reference cloning survive. Note: ref transcript is NOT needed in this mode (only ref audio features).
- Audio: WAV recommended; dataloader auto-resamples to the AudioVAE **encoder** rate (VoxCPM1 16 kHz, VoxCPM1.5 44.1 kHz, **VoxCPM2 16 kHz in / 48 kHz decoder out**). Clip length "3–30 s is the practical sweet spot", <1 s unstable. **Trim trailing silence to < 0.5 s** ("one of the most common causes of 'generation doesn't stop'"), normalise volume, exact transcripts, remove noisy samples.
- Data-size guidance (docs table): clone a single speaker 5–50 clips -> LoRA; domain/style 50–500 clips -> LoRA r=32–64; **add a new language 500+ hours -> full FT, mix some zh/en to reduce forgetting**; README: "as little as 5–10 minutes of audio" for speaker adaptation. Single-speaker: 1–3 epochs usually enough; overfit symptom = model ignores text.
- LoRA defaults (v2): r=32, alpha=32, lr 1e-4, max_batch_tokens 8192, ~20 GB VRAM LoRA / ~40 GB full for the 2B model.
- INPUT->OUTPUT: tokenizer-free — text tokens (MiniCPM-4 BPE) -> continuous AudioVAE latents (25 fps per data.py `audio_vae_fps: int = 25`) via LM + diffusion transformer (loss/diff + loss/stop) -> AudioVAE decoder -> 48 kHz waveform.

## A.4 Kyutai Pocket TTS training (VERIFIED: github.com/kyutai-labs/pocket-tts/tree/main/training — README, dataloader/types.py, scripts/prepare_data.py, configs/*.yaml)
- Manifest: **JSONL, one utterance per line** ("moshi-finetune style"): `{"path", "duration", "transcript", "words", "start", "speaker", "audio_filepath"}`. `words` = `[{"word","start","end"}]` **forced word alignments are REQUIRED** ("it's not enough to have pairs of (speech audio, transcript), we also need to know when exactly each word was said" — audio is cut into windows during training). `start`+`duration` let one line point into a long file (their HiFiTTS-2 prep keeps whole chapter mp3s; nothing is cut/re-encoded).
  Example line built by prepare_data.py: `{"path": ".../chapter.mp3", "start": 12.34, "duration": 7.9, "transcript": "<normalized_text>", "speaker": "<id>", "audio_filepath": "<nvidia id>", "words": [{"word":"Hello","start":0.12,"end":0.40}, ...]}`
- Alignment: CTC forced alignment with a language-specific wav2vec2 (Czech example `comodoro/wav2vec2-xls-r-300m-cs-250`); fallback whisper-timestamped (noisier).
- **Voice prompt sampling**: "one sample = one utterance (cropped to max_duration_sec) + its transcript tokens + a voice prompt (a random window elsewhere in the same file)". Configs: `max_duration_sec: 30.0`, `max_voice_prompt_sec: 5.0`, `text_dropout: 0.2`, `voice_dropout: 0.2` (CFG). => prompt has **no transcript**; prompt/target come from the same recording (so long single-speaker recordings are ideal).
- New language: train a sentencepiece tokenizer (`train_tokenizer.py`), `finetune_language.yaml` sets `reset_text_embedding: true`, lr 2e-4. Czech: 976 h -> 12% WER by 10k steps (scratch still 46%), both settle ~10–12%.
- Data amounts (README): 200 h English -> intelligible; **2,000 h -> on par with official model**; new language: "100 hours is a minimum", "aim for 1000+ hours". HiFiTTS-2 2k-h subset matched full 31.7k h (WER 0.94% vs 0.82%, SIM 0.929, UTMOS 4.32 vs 4.33). ~60 GB disk per 1,000 h.
- Quality lessons (README): bad transcript adherence = inaccurate transcripts (prefer human-transcribed); clipped first/last words = alignment problems; "reading from a book" prosody comes from audiobook data; under-represented voice types/accents perform worse.
- INPUT->OUTPUT: text (sentencepiece) + 5 s voice prompt -> continuous Mimi latents (12.5 Hz, CALM / LSD flow head) -> Mimi decoder -> 24 kHz waveform. Eval built-in: WER (ASR), speaker SIM (wavlm-base-plus-sv), UTMOS on LibriSpeech test-clean.

## A.5 F5-TTS finetune (VERIFIED: github.com/SWivid/F5-TTS src/f5_tts/train/README.md, datasets/prepare_csv_wavs.py, model/dataset.py, model/cfm.py, configs/F5TTS_v1_Base.yaml)
- Custom data: **pipe-separated CSV with required header `audio_file|text`, absolute audio paths**:
```
audio_file|text
/abs/data/wavs/0001.wav|She said she would be here by noon.
```
  `python src/f5_tts/train/datasets/prepare_csv_wavs.py /path/to/metadata.csv /path/to/output` -> `raw.arrow` (rows `{"audio_path","text","duration"}`), `duration.json`, `vocab.txt` (char-level vocab; zh converted to pinyin; for finetune the pretrained Emilia_ZH_EN_pinyin vocab is reused — **new scripts (Devanagari etc.) need vocab extension**, which is what IndicF5 did).
- Filter in dataset.py: keeps **0.3 s ≤ duration ≤ 30 s**. Config: `target_sample_rate: 24000`, 100 mel bins, hop 256, Vocos (or BigVGAN) vocoder; tokenizer `pinyin` / `char` / `custom` (vocab.txt path).
- Zero-shot training objective (cfm.py): text-guided **speech infilling** — a random span of **70–100%** (`frac_lengths_mask=(0.7,1.0)`) of each clip's mel is masked and must be reconstructed; the unmasked rest is the "prompt". Text = full transcript of the whole clip (prompt text + target text concatenated). `audio_drop_prob=0.3`, `cond_drop_prob=0.2` (CFG). => **no explicit pairing, but reference transcript is mandatory at inference** (ref_text is prepended; F5 infers it with Whisper if not given).
- Prebuilt prep scripts exist for Emilia, WenetSpeech4TTS, LibriTTS, LJSpeech. Tip in README: `use_ema=True` may hurt early finetuned checkpoints.
- INPUT->OUTPUT: char/pinyin text (padded filler tokens to mel length) + masked mel -> 100-bin mel (flow matching DiT) -> Vocos -> 24 kHz.

## A.6 Orpheus TTS finetune (VERIFIED: github.com/canopyai/Orpheus-TTS README + finetune/config.yaml + orpheus_tts/decoder.py; HF dataset canopylabs/zac-sample-dataset via datasets-server)
- Raw dataset = a **Hugging Face dataset with two columns: `text` (string) and `audio` (Audio feature)**. Reference sample `canopylabs/zac-sample-dataset`: 20 rows, audio stored at 48 kHz, e.g. `text: "Jake, have you started packing for your camping trip this weekend?"`.
- A Colab preprocessing notebook tokenizes: audio -> **SNAC 24 kHz** codes (`hubertsiuzdak/snac_24khz`, 3 hierarchical codebooks flattened to 7 tokens/frame), text -> Llama-3 tokens; pushes an intermediate `input_ids/labels/attention_mask` dataset that `finetune/train.py` (plain HF Trainer, `pad_token: 128263`, lr 5e-5, 1 epoch) consumes. Multi-speaker finetunes prefix the text with `"{name}: ..."` (prompt format of finetune-prod voices tara/leah/...); emotive tags `<laugh> <chuckle> <sigh> <cough> <sniffle> <groan> <yawn> <gasp>` are just inline text.
- Data amount (README): "high quality results after ~50 examples but for best results, **aim for 300 examples/speaker**". Pretrained base = 100k+ h English. Pretrained model is NOT trained on a zero-shot cloning objective (cloning via in-context text-speech pairs only).
- INPUT->OUTPUT: text tokens -> SNAC tokens (~83 tok/s) autoregressively by Llama-3B -> SNAC decoder -> 24 kHz mono 16-bit.

## A.7 Classic / manifest formats (VERIFIED from repos)
**LJSpeech layout** (Coqui formatter docstring, github.com/idiap/coqui-ai-TTS `TTS/tts/datasets/formatters.py`):
```
LJSpeech-1.1/
  wavs/LJ001-0001.wav ...          # 22.05 kHz, mono, 16-bit PCM
  metadata.csv                      # pipe-delimited, NO header:
LJ001-0001|This is the transcription.|This is the normalized transcription.
LJ001-0002|It'll be $16 sir.|It'll be sixteen dollars sir.
```
(`.wav` appended to id; only 3rd column — normalized text — is used by Coqui.)

**Piper (VITS)** (github.com/OHF-Voice/piper1-gpl docs/TRAINING.md): pipe CSV, first column = audio file name in `--data.audio_dir`:
```
utt1.wav|Text for utterance 1.                       # single speaker; text -> espeak-ng phonemes (--data.espeak_voice e.g. en-us, hi, ta)
utt1.wav|speaker_1|Text for utterance 1 ...          # multi-speaker: speaker NAMES, mapped to ids in config.json
utt1.wav|phonemes_for_utt_1                          # --data.phoneme_type text (custom phonemes, NFD codepoints)
utt1.wav|Text for utterance 1.|0 1 2 3 4 5           # --data.data_type phoneme_ids
```
`--model.sample_rate 22050` usual; `--ckpt_path` of an existing Piper checkpoint "highly recommended" even across languages (only `medium` quality ckpts without extra tweaks). Output: VITS, raw waveform at 22.05 kHz (G2P via espeak-ng -> phoneme ids -> end-to-end waveform).

**XTTS-v2 finetune** (coqui-ai-TTS `TTS/demos/xtts_ft_demo/utils/formatter.py` + `recipes/ljspeech/xtts_v2/train_gpt_xtts.py`): demo auto-segments long audio with Whisper into sentence clips `wavs/<name>_00000001.wav` and writes `metadata_train.csv` / `metadata_eval.csv` with header **`audio_file|text|speaker_name`** (pipe separated; "coqui" formatter). Recipe: `max_wav_length=255995` (~11.6 s @22.05 kHz), `max_text_length=200`, conditioning (reference) clip **3–6 s** (`min/max_conditioning_length=66150/132300`) — randomly cropped from the same speaker/utterance; audio `sample_rate=22050`, `output_sample_rate=24000`. Output: GPT-2-style AR over DVAE (discrete VQ mel) tokens -> HiFi-GAN decoder from GPT latents -> 24 kHz.

**NVIDIA NeMo TTS** (docs/source/tts/datasets.rst + scripts/dataset_processing/tts/ljspeech/get_data.py): one-JSON-per-line manifest, absolute paths, no blank lines:
```json
{"audio_filepath": "/data/wavs/LJ001-0001.wav", "text": "It'll be $16 sir.", "normalized_text": "It'll be sixteen dollars sir.", "speaker": 0, "duration": 2.35}
```
`text` may be graphemes, phonemes or mixed; `speaker` = integer id; scripts target 22,050 or 44,100 Hz (auto-resample). Text normalization via `nemo_text_processing` Normalizer (punct_pre/post_process). **MagpieTTS** (NeMo codec-LLM TTS with zero-shot) extends the manifest with `context_audio_filepath`, `context_audio_duration`, `target_audio_codes_path`, `context_audio_codes_path` — i.e. explicit (context/reference clip -> target clip) pairs; DPO manifests via `scripts/magpietts/dpo/create_text_contextpairs.py`.
- XTTS prompt detail (verified `TTS/tts/layers/xtts/trainer/dataset.py`): with `gpt_use_masking_gt_prompt_approach` the conditioning clip is a 3–6 s slice **of the target clip itself** (and masked from the loss); otherwise it uses an optional per-sample `reference_path` (a different clip) or falls back to the same file. Clips < 0.5 s are rejected; per-sample `language` key is required (multilingual sampling picks a random language bucket each step: `lang = random.choice(list(self.samples.keys()))`).

## A.8 MOSS-TTS (OpenMOSS) SFT (VERIFIED: github.com/OpenMOSS/MOSS-TTS moss_tts_delay/finetuning/README.md, README.md, community/norwegian-lora/README.md)
- Same shape as Qwen3-TTS: raw JSONL with `audio` (target; encoded to `audio_codes` by `prepare_data.py` with `OpenMOSS-Team/MOSS-Audio-Tokenizer`), all other fields go into `processor.build_user_message(...)`:
```jsonl
{"audio":"./data/utt0001.wav","text":"Actually, I noticed that I am very sensitive to other people's emotions.","language":"English"}
{"audio":"./data/utt0001.wav","text":"...","ref_audio":"./data/ref.wav","language":"English"}          # cloning / reference-conditioned
{"audio":"./data/dialog_target.wav","text":"[S1] ... [S2] ... [S1] ...","reference":["./data/s1_ref.wav", null],"language":"English"}   # MOSS-TTSD dialogue
{"audio":"./data/old_man.wav","text":"...","instruction":"A tired, hoarse elderly voice ..."}          # VoiceGenerator (voice design)
```
  "set `language` whenever the language is known" (names like `Chinese`, `English`, `French`); ref audio is also pre-encoded (disable with `--skip-reference-audio-codes`); "no extra `prompt_audio` field is required; autoregressive continuation is already learned through standard teacher-forcing". Sharded multi-GPU preprocessing via `accelerate launch`. Defaults in README: lr 1e-5, 3 epochs, `--channelwise-loss-weight 1,32` (text head vs RVQ heads).
- Codec: MOSS-Audio-Tokenizer v1 = **24 kHz -> 12.5 Hz, 32-layer RVQ**; v2 (2026-06) = **48 kHz stereo**, 12-codebook RVQ (used by MossTTSLocal-4B v1.5). v1.5 supports 31 languages incl. **Hindi** (added in v1.5 with Cantonese, Dutch, Finnish, Macedonian, Malay, Romanian, Swahili, Tagalog, Thai, Vietnamese). Text can mix raw text with Pinyin or IPA and `[pause 3.2s]` markers.
- Community case study: Norwegian LoRA (ToSee-Norway/MOSS-TTS-Norwegian-LoRA) trained on HF `NbAiLab/NST`, LoRA r16/alpha32 on MLP only, lr 2e-6, 30k steps (hours used: not stated in README).

## A.9 dots.tts (studio-dots-ai / rednote-hilab, Apache-2.0, released 2026-06) (VERIFIED: github.com/studio-dots-ai/dots.tts README, configs/dots_tts.yaml, scripts/prepare_train_jsonl_manifest.py, src/dots_tts/data/*)
- 2B **fully continuous AR** TTS: semantic encoder + LLM + AR flow-matching head over a **48 kHz AudioVAE**, "no discrete tokens anywhere". Fine-tune entry: `accelerate launch scripts/train_dots_tts.py --config configs/dots_tts.yaml` (smoke config; base = `dots.tts-base` or `dots.tts-soar`).
- Manifest: JSONL, each sample must carry **`fid`, `text`, `audio`** (e.g. `{"fid": "LJ001-0001", "audio": "/data/LJSpeech-1.1-48kHz/wavs/LJ001-0001.wav", "text": "..."}`); multiple sources mixed by `weight` via `WeightedMultiSourceAdapter` (`class_name: JsonlManifestSourceAdapter`). Example prep script downloads **LJSpeech-1.1-48kHz**.
- Pipeline (tts_pipeline.py): resample to `train_audio_sample_rate: 48000`; **edge silence normalised to 250 ms** (`DEFAULT_EDGE_SILENCE_MS = 250.0`, top_db 30) on both ends; speaker fbank extracted from the target itself (x-vector-style conditioning). Batching `max_audio_seconds_in_batch: 30.0`, `max_text_tokens_in_batch: 2048`. Losses: ce + fm + eos. No explicit prompt/ref field in the basic pipeline — continuation cloning (`--prompt-audio` + `--prompt-text`) at inference is learned from plain continuation; x-vector-only cloning when prompt-text is absent; random-voice sampling "only meaningful on a fine-tuned single-speaker checkpoint" (=> preset voice finetune works by plain single-speaker data).

## A.10 Gepard (nineninesix, Apache-2.0; gepard-1.0 2026-06, gepard-1.1 2026-09) (VERIFIED: github.com/nineninesix-ai/gepard-train README, docs/MODEL_GUIDE.md §4/§9.9, docs/NEW_LANGUAGE_GUIDE.md)
- Decoder-only Qwen3.5 backbone -> 32-channel FSQ **NVIDIA NanoCodec** frames at **21.5 Hz** -> **22.05 kHz** waveform; vLLM-native single-pass; zero-shot cloning via Q-Former (8 query tokens) speaker prefix + SupCon loss.
- Training data is an **HF dataset of pre-tokenized codec codes** (prepare step never reads audio): columns `nano_layer_1..nano_layer_8` (packed FSQ indices), `encoded_len` (frames), transcript (`text_col_name`), ideally a **speaker column** (`speaker_id_col_name`). Audio -> codes via github.com/nineninesix-ai/nano-codec-processing-pipeline. Public example: `nineninesix/emolia_filtered_nano_codec_21_dataset` (filtered Emilia slice).
- Data config keys (conf/data/full_corpus.yaml): `max_duration_sec: 40`, `add_speaker_id: true`, `singleton_policy: null_prefix|remove`, **`min_clips_per_speaker: 3`**, per-source `speaker_prefix`, `max_len` (row cap = replay-ratio knob). Mixing ratio is decided by row counts (no online weighting).
- **How cloning pairs are sampled (§9.9)**: pretrain = "a random *other* clip of the same speaker" (cross-recording) from candidates ≥ 3.0 s; singleton speakers -> same audio; speaker-less rows -> null prefix (unconditional path for CFG). Each reference is **randomly cropped to 3–15 s** at random offset. Fine-tune (qformer_frozen) = self-reference (target's own audio). => **Reference transcripts are not needed; speaker labels are** (for cross-clip sampling + SupCon).
- New-language recipe (Arabic example): first check tokenizer covers the script as real subwords (Qwen3.5 vocab 248,077: Arabic 1.5–3.0 tok/word vs English 1.0–1.3); **do not extend vocab / resize embeddings**; LoRA on frozen backbone; **mixed corpus: target + ~50/50 replay of resident languages** ("single most important anti-forgetting lever"; no validated ratio); recalibrate short-phrase text-repetition thresholds for token density; language tag optional (§10). Community finetunes exist: `texdata/Gepard-Slovenian-TTS`, `premlal/spx-gepard-telugu-v0` (HF, hours not verified).

## A.11 In-the-wild -> TTS-grade cleaning reference: Emilia-Pipe (VERIFIED: github.com/open-mmlab/Amphion preprocessors/Emilia config.json, main.py, utils/tool.py; HF card amphion/Emilia-Dataset)
Pipeline steps: (1) standardise to **24 kHz** mono (`SAMPLE_RATE: 24000`); (2) **source separation** with UVR-MDX-NET-Inst_HQ_3 to strip background music; (3) speaker diarization (pyannote) -> per-speaker segments; (4) Silero VAD segmentation; (5) Whisper ASR with language-ID, keep only if **language prob > 0.8** and in supported list; (6) DNSMOS scoring per segment. Filter `calculate_audio_stats(min_duration=3, max_duration=30, min_dnsmos=3, min_char_count=2)` => **keep 3–30 s, DNSMOS OVRL ≥ 3.0**, plus per-file outlier removal on seconds-per-character (IQR from 25th/75th percentile) to kill mis-transcribed / misaligned clips. Output per-utterance JSON:
```json
{"id": "EN_B00000_S00000_W000000", "wav": "EN_B00000/EN_B00000_S00000/mp3/EN_B00000_S00000_W000000.mp3", "text": " You can help my mother and you- No. ...", "duration": 6.264, "speaker": "EN_B00000_S00000", "language": "en", "dnsmos": 3.2927}
```
Note: Emilia "speaker" = diarized speaker *within one source video* (so cross-video same-person is not linked) — fine for prompt/target pairing within a session.

## A.12 Synthesis — what the model actually sees, audio specs, text specs (derived from A.1–A.11; each claim traceable to a repo above)
**Three training "shapes" in practice:**
| Shape | Rows contain | Who uses it | Needs transcripts of prompt? | Needs speaker labels? |
|---|---|---|---|---|
| (a) Plain (text, audio) pairs, speaker implicit or via id/embedding | `audio`, `text` [+ `speaker`] | LJSpeech/Piper/VITS, NeMo, CosyVoice (spk embedding from campplus), F5 (in-clip infilling), dots.tts, Orpheus | F5: the in-clip prompt's text is part of the full transcript; others: n/a | Only for multi-speaker preset voices (Piper, NeMo, CosyVoice utt2spk) |
| (b) Explicit (reference audio -> target) pairs | `audio`, `text`, `ref_audio` | Qwen3-TTS (same ref for all rows in single-speaker SFT), VoxCPM2 (30–50% rows with ref from same speaker), MOSS-TTS (`ref_audio` / `reference` list), NeMo MagpieTTS (`context_audio_filepath`), XTTS (`reference_path` or slice of self) | **No** — ref audio only | Yes, to pick a *different* clip of the same speaker |
| (c) Prompt sampled on the fly | `audio`, `text`, `speaker` (+ word alignments) | Pocket TTS (random ≤5 s window elsewhere in same file), Gepard (random other clip of same speaker, cropped 3–15 s; SupCon over speakers) | No | Yes (or long same-speaker recordings) |
At inference, *continuation-style* models (CosyVoice, F5, dots.tts continuation mode, Orpheus pretrained, MOSS) want the **prompt transcript** (prefix = prompt text + target text, prompt audio tokens), while *speaker-encoder/prefix* models (Qwen3 x-vector mode, Gepard, Pocket TTS, VoxCPM ref mode, dots.tts x-vector mode) do not.

**Audio specs used by the repos** (so collect at ≥ 44.1/48 kHz and downsample):
| Model | Train SR | Output SR | Clip length rule | Silence rule |
|---|---|---|---|---|
| Qwen3-TTS | 24 kHz (asserted) | 24 kHz | not specified | — |
| CosyVoice2/3 | 16 kHz tokenizer / 24 kHz flow+vocoder (CV1: 22.05 kHz) | 24 kHz | 1–60 s kept; tokenizer rejects >30 s | — |
| VoxCPM2 | 16 kHz encoder | 48 kHz | 3–30 s sweet spot; <1 s unstable | trailing silence < 0.5 s |
| Pocket TTS | Mimi 24 kHz | 24 kHz | crop to 30 s; prompt ≤ 5 s | word alignments define edges |
| F5-TTS | 24 kHz | 24 kHz | 0.3–30 s | — |
| XTTS-v2 | 22.05 kHz | 24 kHz | ≤ ~11.6 s target, 3–6 s conditioning, ≥0.5 s | — |
| dots.tts | 48 kHz | 48 kHz | ≤30 s audio per batch unit | edges normalised to 250 ms |
| Gepard | NanoCodec 22.05 kHz | 22.05 kHz | ≤ 40 s; ref crops 3–15 s | — |
| MOSS-TTS v1 / v1.5-Local | 24 kHz / 48 kHz stereo | same | — | — |
| Piper / LJSpeech / NeMo | 22.05 kHz (NeMo also 44.1 kHz) | same | LJSpeech clips 1–10 s | — |
Corpus-builder thresholds seen: Emilia-Pipe 3–30 s + DNSMOS OVRL ≥ 3.0 + language-ID prob > 0.8 + music removal (UVR-MDX); IndicVoices-R = HTDemucs demix -> VoiceFixer dereverb -> DeepFilterNet3 -> filter on SNR/clarity(C50)/pitch/speaking-rate -> PyDub volume normalisation, stored 48 kHz with per-utterance `snr`, `c50`, `speaking_rate`, `cer` columns; HiFiTTS-2 keeps per-utterance `bandwidth`, `wer`, `cer`, `speaker_count` (drop multi-speaker clips and low-bandwidth audio). All repos: **mono**. Bit depth: studio corpora ship 16-bit (LJSpeech) or 24-bit (Expresso) — any ≥16-bit PCM is fine since everything is resampled/float-converted.

**Text specs (verified examples):**
- Punctuation and casing are kept and matter: HiFiTTS-2 is used with `normalized_text` "casing and punctuation kept" (Pocket TTS prepare_data docstring); MOSS v1.5 "follows punctuation-driven pauses". Modern LLM/codec TTS (Qwen3, CosyVoice, VoxCPM, MOSS, dots, Gepard, Orpheus) take **raw text through a BPE tokenizer — no G2P**. Piper/VITS use **espeak-ng phonemes** (or custom phoneme ids). F5 uses characters (pinyin for zh) and needs **vocab extension for new scripts**.
- Normalisation: LJSpeech ships both raw and normalized columns (`It'll be $16 sir.` -> `It'll be sixteen dollars sir.`); NeMo uses `nemo_text_processing` Normalizer; IndicVoices ships `verbatim` vs `normalized` vs `unsanitized_*` (with noise tags like `<clinking>`, fillers `<umm>`). **Rule: train on the spoken form (numbers/dates/currency expanded as actually said), and apply the same normaliser at inference.**
- Code-mixed Indian text: IndicVoices writes English words **in native script** with the Latin word in brackets in the unsanitized form (`थ्री [Three] फोर [Four] ... पिन [PIN] कोड [Code]`) and in plain Devanagari in `normalized`; psk/indic-tts-966h says "natural English code-switching preserved" in native script. Decide one convention (e.g. Latin script for English words — what LLM front-ends emit — or native-script transliteration) and keep it consistent between train and inference; Gepard guide shows how to check the tokenizer covers the script with real subwords, not bytes.
- Transcript accuracy is the #1 failure driver: Pocket TTS ("If the TTS ... doesn't follow the transcript: your transcripts are inaccurate. Prefer hand-transcribed"), VoxCPM ("Mismatched text degrades both cloning quality and text adherence"), Emilia char-duration outlier filter, IndicVoices-R `cer` column (ASR re-check).

**Model outputs (intermediate -> waveform):** Qwen3-TTS 16-codebook 12.5 Hz codes -> 24 kHz; CosyVoice 25 Hz single-codebook semantic tokens -> 80-bin mel (flow matching) -> HiFT 24 kHz; VoxCPM2 continuous AudioVAE latents (25 fps) -> 48 kHz; Pocket TTS continuous Mimi latents 12.5 Hz -> 24 kHz; F5 100-bin mel -> Vocos 24 kHz; Orpheus SNAC 3-level codes -> 24 kHz; XTTS DVAE tokens -> GPT latents -> HiFi-GAN 24 kHz; MOSS 32-RVQ 12.5 Hz -> 24 kHz (v2 tokenizer 48 kHz stereo); dots.tts continuous 48 kHz AudioVAE latents; Gepard 32-ch FSQ NanoCodec 21.5 Hz -> 22.05 kHz; Piper/VITS -> direct waveform 22.05 kHz.

---
# PART B — Datasets per case (metadata from HF API `api/datasets/<id>` / cards / openslr.org pages, fetched 2026-09-25)
Commercial column: "Yes" = licence permits commercial use (CC0/PD/CC-BY/Apache; CC-BY-SA adds share-alike); "No" = NC/research-only terms; always re-check source-content copyright (YouTube/podcast derived sets) with counsel.

## B.1 Case 1 — PRESET VOICES (fixed trained speakers)
**How much per speaker (sourced):** LJSpeech single speaker = 13,100 clips (1–10 s), ~24 h (HF card "total length" line; 22.05 kHz 16-bit mono); Hi-Fi TTS designed with "**at least 17 hours per speaker**" (OpenSLR 109); Rasa: "**a minimum of 20 hours per speaker**" (ai4bharat/Rasa card); Orpheus finetune: "~50 examples" gives results, "**300 examples/speaker**" for best; VoxCPM: "5–10 minutes"/5–50 clips via LoRA for a speaker clone; Qwen3-TTS: single-speaker SFT (no stated minimum). => Practical ladder for LLM/codec TTS finetunes: 15–30 min = usable LoRA voice; 1–2 h = solid preset; 10–20+ h = studio-grade with style/emotion coverage (what IndicTTS/Rasa/Hi-Fi TTS provide per speaker). Classic VITS/Piper from scratch needs the high end; with `--ckpt_path` finetune much less (no official number in Piper docs — not verified).

| Dataset | Link | Lang | Speakers | Hours | SR | Licence | Commercial | Last modified |
|---|---|---|---|---|---|---|---|---|
| LJSpeech 1.1 | hf.co/datasets/keithito/lj_speech | en | 1 F | ~24 (13,100 clips) | 22.05 kHz | Public domain ("unlicense" tag) | Yes | 2024-08-14 |
| Hi-Fi TTS | openslr.org/109 ; hf.co/datasets/MikhailT/hifi-tts | en | 10 | 291.6 (≥17 h/spk) | 44.1 kHz | CC-BY-4.0 | Yes | HF 2023-11-30 |
| HiFiTTS-2 (2025) | hf.co/datasets/nvidia/hifitts-2 | en | ~5k | 36.7k (22 kHz set), 31.7k (44 kHz set); metadata only — audio pulled from LibriVox | 22/44.1 kHz | CC-BY-4.0 | Yes | 2025-11-18 |
| VCTK | hf.co/datasets/CSTR-Edinburgh/vctk | en (accents) | 110 | ~44 (≈400 sent./spk) | 48 kHz | CC-BY-4.0 | Yes | 2024-08-14 |
| LibriTTS-R | openslr.org/141 ; hf.co/datasets/mythicinfinity/libritts_r | en | 2,456 | 585 | 24 kHz | CC-BY-4.0 | Yes | 2024-02-09 |
| Expresso | hf.co/datasets/ylacombe/expresso | en | 4 (2M/2F) | 40 (11 h read; card) ; read 8 styles + improvised dialogues 26 styles | 48 kHz/24-bit | **CC-BY-NC-4.0** | **No** | 2024-04-30 |
| IndicTTS (IIT Madras) — HF mirrors by SPRINGLab e.g. SPRINGLab/IndicTTS-Hindi (10.33 h, 1M+1F, 48 kHz) and _Bengali/_Gujarati/_Telugu/_Tamil/_Marathi/_Assamese/_Kannada/_Malayalam/-English | iitm.ac.in/donlab/indictts (site unreachable today) | 13 Indian langs + Indian English | 2/lang (M,F) | ~10 h/lang in Hindi mirror | 48 kHz | "License For Use of Indic TTS" (custom IITM licence — **commercial terms not verified**; some mirrors tag CC-BY-4.0) | verify with IITM | mirrors 2024-11 – 2025-01 |
| **Rasa** (AI4Bharat, 2025) | hf.co/datasets/ai4bharat/Rasa | all 22 scheduled Indian langs | 44 speaker-language pairs (1M+1F per lang) | ~1,145 h total; ~22–30 h per speaker (e.g. Hindi F 27.05 h, M 23.78 h; Kashmiri F 10.95 h) | 48 kHz mono | CC-BY-4.0 (tag) | Yes | **2026-06-06** |
| SYSPIN (IISc SPIRE lab + Bhashini; used for LIMMITS'23/'24) | syspin.iisc.ac.in (JS site; not fetchable); community HF copies: SayantanJoker/SYSPIN_Hindi_{Female,Male}_TTS, arpit-tiwari/syspin-{kannada,telugu}-tts, Firoj112/maithili_syspin_female_tts_22050 (CC-BY-4.0 tag) | 9 langs (per Kaira table; community copies cover Hindi, Kannada, Telugu, Maithili — full list not verified) | 18 speakers (1M+1F per lang) | **1,706.5 h total (~95 h/speaker)** per projectkaira/Pretraining-V1 `syspin` config (sourced from kenpath/tts-SYSPIN, now 404) | — | CC-BY-4.0 per community copies (verify at source) | likely Yes | copies 2025–2026 |
| SPICOR (IISc) | only HF copy `shiprocket-ai/IISc_SPICOR_Data` (403, gated) | 1 language, **2 speakers** | **99.4 h** per projectkaira/Pretraining-V1 `spicor` config (kenpath/tts-SPICOR, now 404) | — | not verified | not verified | 2026-02-07 |
| Google crowdsourced high-quality TTS corpora (He et al., LREC 2020) | openslr.org/63 (ml), /64 (mr), /65 (ta), /66 (te), /78 (gu), /79 (kn), /37 (bn-BD+bn-IN) | Malayalam, Marathi, Tamil, Telugu, Gujarati, Kannada, Bengali | multi-speaker M+F volunteers (per-speaker hours small) | per-lang archives ~0.7–1.8 GB (e.g. gu 917M F + 825M M; kn 980M F + 840M M; mr 712M F only); hours not stated on page | 48 kHz WAV + `line_index.tsv` (FileID \t transcript) | **CC-BY-SA-4.0** | Yes (share-alike) | — |
| Indic-TTS-966h (community, 2026) | hf.co/datasets/psk/indic-tts-966h | bn 94.9, ml 192.5, mr 213.4, pa 161.8, ta 171.1, te 132.8 h | not stated | ~966 | 24 kHz | **no licence stated; provenance not stated** (enhanced; "prepared originally for F5-TTS") | **Avoid until provenance clear** | 2026-07-29 |

## B.2 Case 2 — PRESET + ZERO-SHOT CLONING (many speakers, in-the-wild)
| Dataset | Link | Lang | Speakers | Hours | SR / format | Licence | Commercial | Last modified |
|---|---|---|---|---|---|---|---|---|
| Emilia (orig.) | hf.co/datasets/amphion/Emilia-Dataset (`Emilia/` tars) | en 46.8k, zh 49.9k, de 1.6k, fr 1.4k, ja 1.7k, ko 0.2k | diarized per video (very many) | 101.7k | mp3 in WebDataset + JSON (id, text, duration, speaker, language, dnsmos) | **CC-BY-NC-4.0** (card note 1) | **No** | 2025-02-28 |
| Emilia-YODAS (in Emilia-Large) | same repo, `Emilia-YODAS/` tars | en 92.2k, zh 0.3k, de 5.6k, fr 7.4k, ja 1.1k, ko 7.3k | many | 113.9k | same | **CC-BY-4.0** | Yes (source = CC-licensed YouTube via YODAS2) | 2025-02-28 |
| HiFiTTS-2 | nvidia/hifitts-2 | en | ~5k | 36.7k | 22/44.1 kHz | CC-BY-4.0 | Yes | 2025-11-18 |
| LibriHeavy | hf.co/datasets/pkufool/libriheavy ; arXiv 2309.08105 | en | ~7k (LibriLight; not re-verified) | 50k, **with punctuation + casing + context** | 16 kHz | Apache-2.0 tag | Yes (LibriVox PD audio) | 2023-09-19 |
| MLS | hf.co/datasets/facebook/multilingual_librispeech | en 44.5k + ~6k (de, nl, fr, es, it, pt, pl) | thousands | ~50.5k | 16 kHz (HF) | CC-BY-4.0 | Yes | 2024-08-12 |
| GigaSpeech | hf.co/datasets/speechcolab/gigaspeech | en | many | 10k | 16 kHz | tag Apache-2.0 but **terms of access: "non-commercial research and educational purposes"** | **No** (for the audio) | 2026-02-07 |
| YODAS | hf.co/datasets/espnet/yodas | 149 langs | very many | 369,510 (manual + automatic captions; "manual" ≠ human-verified) | 16 kHz | CC-BY-3.0 | Yes (CC-licensed videos) | 2024-06-10 |
| YODAS2 | hf.co/datasets/espnet/yodas2 | ~149 langs | very many | (long-form version; hours not on card) | **24 kHz** | CC-BY-3.0 | Yes | 2025-05-15 |
| WenetSpeech4TTS | hf.co/datasets/Wenetspeech4TTS/WenetSpeech4TTS (gated 403 for card) ; arXiv 2406.05763 | zh | many | 12,800 | — | CC-BY-4.0 tag (WenetSpeech source terms are non-commercial — verify) | verify | 2024-07-25 |
| VoxBox (Spark-TTS) | hf.co/datasets/SparkAudio/voxbox | zh, en | many | aggregate of open corpora (hours not on card) | + age/gender/emotion labels | **CC-BY-NC-SA-4.0**; "refer to original licenses of each sub-corpus" | **No** | 2025-04-15 |
| Common Voice 17+ | now only via Mozilla Data Collective (datacollective.mozillafoundation.org) — HF card: "Effective October 2025 ... exclusively available through Mozilla Data Collective" | 100+ langs, thin Indic | very many | varies | 48 kHz mp3 (read prompts, phone mics) | CC0 | Yes | HF stub 2025-10-24 |
| **IndicVoices-R** | hf.co/datasets/ai4bharat/indicvoices_r | 22 Indian langs (9–175 h/lang) | **10,496** | 1,704 | 48 kHz wav, `verbatim`+`normalized` text, speaker_id, gender, age_group, district, state, `snr`, `c50`, `speaking_rate`, `cer`, `duration`; 93.25% extempore | CC-BY-4.0 | Yes | 2025-03-06 |
| IndicVoices (ASR source) | hf.co/datasets/ai4bharat/IndicVoices | 22 Indian langs | 51K (card) | 23.7K h recorded, **11.2K h transcribed** (card update 23 Dec 2025); read 8% / extempore 76% / conversational 15% | `audio_filepath, text, verbatim, normalized, unsanitized_*` + rich demographics | CC-BY-4.0 | Yes | 2026-06-15 |
| Kathbath | hf.co/datasets/ai4bharat/Kathbath | 12 Indian langs | 1,218 contributors, 203 districts | 1,684 | read, phone-ish quality | CC0 (packaging) / tag CC-BY-4.0 | Yes | 2025-03-07 |
| Shrutilipi | hf.co/datasets/ai4bharat/Shrutilipi | 12 Indian langs (AIR news) | many (newsreaders) | 6,400+ | broadcast, mined alignment | CC-BY-4.0 | Yes (check AIR content rights) | 2025-03-07 |
| Vaani (IISc/ARTPARK + Google) | hf.co/datasets/ARTPARK-IISc/Vaani | 105 langs/dialects, 165 districts | **156K** | ~31,278 h audio, **2,122 h transcribed** (image-prompted spontaneous) | 106 configs; columns incl. speakerID, district, `isTranscriptionAvailable`, `transcript` | CC-BY-4.0 | Yes | **2026-09-17** |
| Svarah | hf.co/datasets/ai4bharat/Svarah | Indian-accented English | 117 | 9.6 | eval benchmark | CC-BY-4.0 | Yes | 2025-03-10 |
| Lahaja | hf.co/datasets/ai4bharat/Lahaja | Hindi, multi-accent | (not re-verified) | (not re-verified; ~12.5 h per paper) | eval (test split only) | CC-BY-4.0 (card; HF tag says MIT) | Yes | 2025-03-07 |

**Speaker-count vs hours trade-off (from verified sources):** zero-shot cloning quality scales with *speaker diversity*, not just hours — Pocket TTS README: under-represented voice types/accents fail; HiFiTTS-2 2k-h subset matched 31.7k h on WER/SIM/UTMOS when drawn across the ~5k speakers (so beyond a few thousand hours, diversity + cleanliness dominate); Gepard drops speakers with < 3 clips (`min_clips_per_speaker: 3`) and routes singletons to the null prefix because cross-clip reference sampling needs ≥ 2–3 clips/speaker; SupCon needs several clips per speaker per batch. Rule of thumb for a cloning-capable finetune: thousands of speakers × ≥ 3 clips (ideally ≥ 5 min) each, rather than a few speakers × many hours. Preset voices are the opposite: few speakers × many hours of consistent studio audio.

## B.3 Case 4 — SINGLE vs MULTI-LANGUAGE
**What changes (verified mechanisms):**
- *Language tag/token*: Qwen3-TTS row key `language` (default `Auto`); MOSS-TTS v1.5 "set `language` whenever the language is known" (`English`, `Chinese`, ...); XTTS requires per-sample `language` and samples a random language bucket per step (implicit **balanced sampling across languages**); Gepard: language tag optional, usually skippable for scripts the tokenizer already covers.
- *Tokenizer coverage for new scripts*: BPE-LLM TTS (Qwen3, MOSS, Gepard, VoxCPM, dots) — check tokens/word for Devanagari/Tamil/etc. before training (Gepard guide recipe); byte-fallback scripts need vocab surgery (forgetting risk). Pocket TTS trains a new sentencepiece tokenizer + `reset_text_embedding: true`. F5-TTS char vocab must be extended with new-script characters. Piper uses espeak-ng voices (`hi`, `ta`, `te`, `bn`, `gu`, `mr`, `kn`, `ml`, `pa` exist in espeak-ng — not re-verified per language).
- *Per-language hours / forgetting*: VoxCPM docs: new language = 500+ h, full FT, **mix some zh/en**; Pocket TTS: 100 h minimum, 1000+ h strong (Czech 976 h -> ~10–12% WER); Gepard: ~50/50 target vs replay of resident languages, ratio set by row caps.
- *Balanced sampling*: dots.tts `WeightedMultiSourceAdapter` per-source `weight`; Gepard static row caps (`max_len`); VoxCPM `dataset_id` column; XTTS language buckets.
- *Code-switching*: include genuinely code-mixed utterances in training (not just monolingual Hindi + monolingual English), with a consistent script convention (see A.12).

**Genuinely multilingual TTS-grade sets:** Emilia-YODAS (6 langs, CC-BY), MLS (8 European langs, 16 kHz audiobooks — needs upsampling-tolerant codec), YODAS/YODAS2 (149 langs, noisy captions: re-transcribe + Emilia-Pipe style filtering), IndicVoices-R (22 Indic, TTS-restored), Rasa (22 Indic studio), Vaani (105 langs but only 2,122 h transcribed), FLEURS (**eval only**: 102 langs, 2,009 n-way parallel FLoRes sentences, ~10 h train supervision/lang, train/test speakers disjoint), VoxPopuli (18 langs transcribed, parliament speech, 16 kHz, heavy European bias + 29 h accented English — caveat: reverberant, formal register, not Indic), Common Voice (CC0 but now only via Mozilla Data Collective since Oct 2025; read, phone-mic quality; thin Indic coverage — Hindi subset used in aggregators ~24.6k clips).

**Code-mixed Hindi-English (Hinglish) speech:**
| Dataset | Link | Hours / size | Notes | Licence |
|---|---|---|---|---|
| MUCS 2021 sub-task 2 | openslr.org/104 ; HF mirror dianavdavidson/MUCS-Hinglish | hi-en train 89.86 h + test 5.18 h; bn-en 46.11 + 7.02 h | spoken technical tutorials, code-switch from technical terms | CC-BY-SA-4.0 |
| agarwalayushi/hinglish (2026) | hf.co/datasets/agarwalayushi/hinglish | 815,171 clips, 2,264+ h, 6,304 speakers; hi / hi-en / en-IN | **aggregator of 14 corpora** (Spoken-Tutorial, Kathbath, IndicTTS, Common Voice, Mann Ki Baat, Orpheus Indian-English sets...), text may carry `<hi-en>` tags; per-source licences mixed ("See source"), and it labels IndicTTS CC-BY which is not what IITM states — **treat as a pointer list, not a clean licence** | tag CC-BY-4.0 (inherits sources) |
| ai4bharat/Spoken-Tutorial (BhasaAnuvaad) | hf.co/datasets/ai4bharat/Spoken-Tutorial | part of 44,400 h BhasaAnuvaad (13 Indic + en) | technical lectures, natural English-term code-mixing | CC-BY-4.0 |
| IndicVoices (Hindi) | ai4bharat/IndicVoices | see B.2 | English words transliterated in Devanagari, bracketed Latin in `unsanitized_normalized` — derived community subsets `dianavdavidson/indic-voices-hinglish-*` (2026) | CC-BY-4.0 |
| HumynLabs/e-commerce-customersupport-hinglish-audio | HF | n<1K rows | customer-support domain (voice-agent-like) | CC-BY-4.0 |

## B.4 Documented case studies — how much data was actually used (VERIFIED from HF model cards, 2026-09-25)
| Model | Base / arch | Data used | Hours | Speakers | Result / note |
|---|---|---|---|---|---|
| saryps-labs/pocket-tts-hindi (2026-09-02, CC-BY-4.0) | Pocket TTS (24-layer teacher 400k steps -> 6-layer student 200k steps) | IndicVoices Hindi 381,496 utt / 803.31 h + Kathbath Hindi 88,299 utt / 128.81 h; filtered, normalized, **aligned with Hindi wav2vec2 CTC** | **932.11 h** (469,795 utt) + 13.49 h val + 11.37 h speaker-disjoint eval | thousands (ASR corpora) | Hindi SentencePiece 4,000 tokens; 21 held-out speakers: WavLM SIM 0.93, Whisper-large-v3 WER 23.3% / CER 11.5% (bf16); "code-switching and English words were not systematically tested" |
| ai4bharat/IndicF5 (2025-03, MIT) | F5-TTS | Rasa + IndicTTS + LIMMITS (SYSPIN) + IndicVoices-R | **1,417 h** | many (IV-R 10k + studio) | 11 Indic langs; needs reference audio + its transcript at inference |
| kenpath/svara-tts-v1 (2025-10, Apache-2.0) | Orpheus-style LLM + SNAC | SYSPIN + Rasa + IndicTTS + SPICOR | **2,000+ h** | **~50 speakers** (balanced M/F), 19 languages => ~40 h/speaker | preset IDs `Language (Gender)`, emotion tags `<happy>` etc., "code-switch aware", LoRA-friendly |
| AlicanKiraz0/Kizagan-TTS-v1.0 (2026-09-07, Apache-2.0) | VoxCPM2 finetune, 48 kHz | `AlicanKiraz0/TR-Voice-TTS` (private Turkish single-speaker corpus; 404 publicly) | not stated ("original training input manifest ... not recovered") | 1 | card warns: no cloning claim for unseen speakers; numbers must be spelled out (no Turkish normaliser) |
| alkhrzmy/qwen3-tts-0.6b-sundanese (2026-08) | Qwen3-TTS 0.6B single-speaker SFT | OpenSLR SLR44 female only (su_id_female.zip 861 MB, CC-BY-SA-4.0) | not stated (~few h) | 1 | 4 epochs, lr 1e-6, bs 2 |
| alkhrzmy/qwen3-tts-0.6b-indonesian (2026-08) | same | "Indonesian TTS dataset" (unspecified) | not stated | 1 | 4 epochs, lr 1e-6, bs 2 |
| daje/Qwen3-TTS-12Hz-0.6B-Korean (2026-05) | same | daje/korean-tts-training (CC-BY-4.0) | **120 rows, ~30 MB** (≈ tens of minutes) | 1 | shows Qwen3 single-speaker SFT works with very small data (quality not benchmarked) |
| anke01/qwen3-tts-uyghur (2026-03) | same | Common Voice Uyghur v24, **14,211 samples** (multi-speaker CV collapsed into one `uyghur_speaker`) | not stated | many -> 1 label | stopped at epoch 0 (55%) |
| ToSee-Norway/MOSS-TTS-Norwegian-LoRA | MOSS-TTS LoRA | NbAiLab/NST | not stated | multi | 30k steps LoRA r16 |
| Kyutai Pocket TTS Czech (training/README) | Pocket TTS finetune_language | ParCzech4Speech | 976 h | many | WER ~10–12% |
Takeaway: single-speaker preset finetunes on Qwen3/VoxCPM succeed with minutes to a few hours; adding a new language with cloning needs ~900–2,000 h across many speakers (Pocket-Hindi 932 h, IndicF5 1,417 h, Pocket-Czech 976 h, VoxCPM docs 500+ h); multilingual preset-voice Indic model = ~2,000 h over ~50 studio speakers (svara).

---
# PART C — Latest sweep: TTS-relevant datasets created / majorly updated 2025–2026 (HF API sweep 2026-09-25: `api/datasets?search=<tts|text-to-speech|speech|voice|indic|hindi|telephony|conversational|call center|expressive|emotion speech|podcast>&sort=<downloads|likes|trendingScore>` + `filter=task_categories:text-to-speech` sorted by trending/downloads/likes/createdAt + per-language filters hi/ta/te/bn/mr/gu/kn/ml; kept audio-modality sets created ≥2025-01 or modified ≥2025-06; cards read for the ones below)

### C.1 Indian-language / Indic-relevant
| Dataset | Created → modified | What | Size | Licence | Use for |
|---|---|---|---|---|---|
| ai4bharat/Rasa | 2025-03 → 2026-06-06 | studio expressive TTS, 22 langs, M+F per lang, 48 kHz, style column (BOOK, emotions, commands, conversation, news) | ~1,145 h / 640,950 utt | CC-BY-4.0 | preset voices (case 1), multilingual (4b) |
| ai4bharat/indicvoices_r | 2025-03 | TTS-restored IndicVoices, 22 langs, 10,496 speakers, 48 kHz | 1,704 h | CC-BY-4.0 | cloning (2) |
| ai4bharat/IndicVoices | 2025-03 → 2026-06-15 | natural/extempore/conversational ASR corpus, 51K speakers | 23.7K h, 11.2K h transcribed | CC-BY-4.0 | cloning after restoration/filtering |
| ARTPARK-IISc/Vaani | 2024-09 → **2026-09-17** | image-prompted spontaneous speech, 165 districts, 105 langs | ~31,278 h audio, 2,122 h transcribed, 156K speakers | CC-BY-4.0 | speaker diversity / accent pretraining; only transcribed part for TTS |
| projectkaira/Pretraining-V1 | 2026-08-02 | unified 24 kHz aggregate of 17 sources; notable per-config numbers: `syspin` 1,706.5 h / 18 speakers / 9 langs; `spicor` 99.4 h / 2 speakers / 1 lang; `rasa` 1,035.5 h / 40 spk; `ivr` 1,656.5 h / 10,152 spk; `kathbath` 1,475.2 h / 985 spk; `shrutilipi` 4,665 h; `indictts` 527 h (14 SPRINGLab sets); `msft_indian` 134.9 h; `cv22_sidon` 4,614 h; `libritts_r` 585 h | 26,885+ h, 14.1M utt, 58+ langs | tag CC-BY-4.0 (**inherits each source's terms**; includes Expresso(NC)-derived and distilled-from-commercial-model subsets) | one-stop loader; filter by `source` and licence |
| kapturecx/Chaashini | 2026-09-04 → 2026-09-25 | Indic multilingual speech (25+ langs incl. bho, mai, sat...) | 1M–10M rows | Apache-2.0 tag, **gated manual** (card not readable) | not verified |
| lingamvamshikrishnareddy/ramanv-tts-all-raw | 2026-08-20 → 2026-09-13 | Indic + European TTS raw pool | 1M–10M rows | CC-BY-4.0 tag, gated manual | not verified |
| psk/indic-tts-966h | 2026-07-29 | enhanced 6-lang Indic TTS (bn, ml, mr, pa, ta, te) 24 kHz | ~966 h | none stated | provenance unclear |
| agarwalayushi/hinglish | 2026-04 | hi / hi-en / en-IN aggregate, `<hi-en>` tags | 2,264+ h, 6,304 spk | mixed | code-mix pointer list |
| sarvamai/indic-diarbench | 2026-07-25 → 08-11 | conversational multi-speaker, all 22 langs, human-corrected speaker-attributed transcripts (Interspeech 2026, arXiv 2607.23808) | ~108 h, 1,164 samples | CC-BY-4.0 | conversational eval / turn-taking prosody reference |
| krutrim-ai-labs/VoiceAgentBench | 2026-01-29 → 02-16 | spoken agentic queries + tool calls, en/hi/bn/ta/te/ml/mr (arXiv 2510.07978) | 1K–10K | other | voice-agent eval (input side) |
| ai4bharat/MANGO | 2024-12 → 2025-05 | MUSHRA human ratings of TTS (FastSpeech2, VITS, StyleTTS2, XTTS) in Hindi, Tamil, English | 10K–100K ratings | CC-BY-4.0 | Indic TTS listening-test protocol |
| VoiceArena/MonsoonASR-Open-ASR-leaderboard-en-IN | 2026-07 → 08 | Indian English, 1,444 speakers, 12 speaker attributes, 16 kHz | small hours | CC-BY-4.0 | Indian-English accent eval |
| vdivyasharma/IndicSynth | 2025-06 → 2026-01 | **synthetic** Indic speech for deepfake detection, 12 langs | 4,000+ h | CC-BY-NC-4.0 | **do not train TTS on it** (synthetic, NC) |
| grushaaaaa/indic-dialect-asr ; aman-hf/indic_asr | 2026-02 / 2026-03 | community Indic ASR aggregates | 1M–10M / 10M–100M rows | CC-BY-4.0 tags | not verified |

### C.2 Multilingual / large TTS-grade (non-Indic-specific)
| Dataset | Created → modified | What | Size | Licence |
|---|---|---|---|---|
| amphion/Emilia-Dataset (Emilia-Large) | 2024-08 → 2025-02-28 | + Emilia-YODAS 113.9k h CC-BY | 215.6k h, 6 langs | NC (Emilia) / CC-BY (YODAS part) |
| nvidia/hifitts-2 | 2025-05 → 2025-11 | LibriVox metadata + bandwidth/WER/CER per utt | 36.7k h / ~5k spk | CC-BY-4.0 |
| disco-eth/WorldSpeech | 2026-04-28 → 05-18 | human-transcribed parliaments / broadcasters / audiobooks, 24 kHz | 65,072 h, 88 langs (24 ≥1,000 h) | **CC-BY-NC-4.0** |
| disco-eth/EuroSpeech (+ EuroSpeech-24kHz) | 2025-05 → 2026-05 | parliamentary aligned speech, 22 EU langs | ~78.1k h aligned; 50.5k h at CER<20% | other |
| LEMAS-Project/LEMAS-Dataset-train | 2025-12 → 2026-03 | 10 langs (it, pt, es, fr, de, vi, id, ru, en, zh) **with word-level alignment** + 500-utt/lang eval | 150k+ h | CC-BY-4.0 |
| sarulab-speech/yodas2_sidon | 2025-11 | YODAS2 restored with Sidon speech restoration, 24 kHz flac | 1M–10M rows, ~149 langs | CC-BY-3.0 |
| sarulab-speech/mls_sidon | 2025-09 → 10 | MLS restored with Sidon, **48 kHz** | MLS-scale, 8 langs | CC-BY-4.0 |
| sarulab-speech/commonvoice22_sidon | 2025-10 | Common Voice 22 restored (Sidon) | 10M–100M rows | CC0 |
| KRAFTON/Raon-OpenTTS-Pool | 2026-03 → 05 | 11 public English corpora unified, ≤30 s segments, 16 kHz Opus | 615K h | mixed (per source) |
| speechbrain/LoquaciousSet | 2025-01 → 2026-02 | English ASR "for research and commercial use", clean subset 13k h | 25k h | CC-BY-3.0 / CC-BY-4.0 |
| fsicoli/common_voice_22_0 | 2025-06 → 08 | community mirror of CV22 (official now only via Mozilla Data Collective) | huge | CC0 |
| google/WaxalNLP | 2026-01 → 09 | African languages ASR + TTS (arXiv 2602.02734) | ~1,250 h ASR, 19 langs | CC-BY-4.0 / CC-BY-SA-4.0 |
| SparkAudio/voxbox | 2025-04 | zh/en aggregate + age/gender/emotion | 10M–100M rows | CC-BY-NC-SA-4.0 |

### C.3 Conversational / expressive / voice-agent-relevant
| Dataset | Created → modified | What | Size | Licence |
|---|---|---|---|---|
| TheAgenticDataCompany/open-yap-1k | 2026-09-02 → 09-06 | full-duplex dual-channel English conversation, 48 kHz, per-track metadata | HF sample 8.9 h / 16 convs; full 1,000 h / 1,602 convs on request | sample CC-BY-4.0; full "free for commercial use" under Open Yap 1K DUA |
| apptek-com/apptek_callcenter_dialogues | 2026-04 → 08 | multi-accent long-form English **call-center** dialogues, split-channel | 128.6 h | CC-BY-SA-4.0 |
| HumynLabs/e-commerce-customersupport-hinglish-audio | 2025-07 | Hinglish customer-support audio | <1K rows | CC-BY-4.0 |
| DuplexGen/duplexgen-spoken | 2026-07 → 08 | **synthetic** two-speaker dialogues, 24 kHz, per-turn gaps | ~704 GB | other |
| laion/laion-voice-profiles-annotated | 2026-08 → 09 | **synthetic** en/de voice acting, 40 emotion intensities, 57 perceptual dims, captions | 71,056 h | CC-BY-4.0 |
| nonverbalspeech/nonverbalspeech38k | 2025-08 → 12 | in-the-wild non-verbal vocalisations tagged inline (`[sniff]` etc.), zh/en | 38,718 samples | CC-BY-NC-4.0 |
| ylacombe/expresso | 2024-04 | studio expressive + improvised dialogues | 40 h / 4 spk | CC-BY-NC-4.0 |
| MiniMaxAI/TTS-Multilingual-Test-Set | 2025-05 | eval set, 24 langs (see Part D) | <1K | CC-BY-SA-4.0 |
| VoiceHub/voicehub-arena-seed-tts-eval | 2026-09-16 | Seed-TTS-eval packaging (en) | — | not stated |
Note: 8 kHz telephony-native TTS corpora were **not found** in the sweep; for a telephony voice agent, train at 24/48 kHz and band-limit/μ-law at serving time (or simulate codecs as augmentation for eval) — Open Yap's card explicitly contrasts itself with Fisher's 8 kHz telephone band.

---
# PART D — Which benchmark for which case (details/links for each benchmark are in `notes/benchmarks-core.md` and `notes/benchmarks-indic-multilingual.md`; items below re-checked today where marked)

| Case | Primary automatic metrics | Test data | Human eval | Notes |
|---|---|---|---|---|
| **1 Preset voices** | WER/CER of an ASR on synthesized held-out text (Whisper-large-v3 for en; **ai4bharat/indic-conformer-600m-multilingual** (MIT, verified on HF) for Indic); UTMOS (as Pocket TTS eval) / DNSMOS for quality; SIM vs the target speaker's real held-out clips (WavLM-SV `microsoft/wavlm-base-plus-sv`, as Pocket TTS) to catch voice drift; stop/EOS failure rate & runaway rate (Gepard/VoxCPM failure modes) | **Held-out sentences never recorded by the voice talent** incl. domain text (numbers, dates, currency, addresses, product names, code-mix) + a long-form paragraph set; keep 1–2% of the recorded set as a speaker-matched reference | MOS / MUSHRA (MANGO protocol for Hindi/Tamil/English: ai4bharat/MANGO), A/B preference vs previous voice or vendor | Voice-agent: also measure TTFA/RTF on streaming chunks |
| **2 Preset + cloning (zero-shot)** | WER + SIM (+ UTMOS) on **Seed-TTS-eval** (test-en / test-zh / hard), **LibriSpeech-PC test-clean 4–10 s cross-sentence** (F5 protocol), **CV3-Eval** (in-the-wild, multilingual, emotion cloning; SIM via ERes2Net), **MiniMax TTS-Multilingual-Test-Set** (24 langs, 2 CV speakers/lang) | + your own speaker-disjoint split: e.g. Pocket-TTS-Hindi held out 11.37 h / 21 speakers speaker-disjoint; IndicVoices-R ships a zero/few/many-shot benchmark (NORESQA-MOS, SNR, C50, S-SIM) | CMOS/SMOS vs ground truth | Keep ASR + SV model fixed across runs; cross-paper numbers are not comparable when ASR differs |
| **4 Multilingual / new Indian language** | Per-language WER/CER: FLEURS sentences (102 langs; speaker-disjoint train/test) synthesised with fixed prompt voices, scored with IndicConformer (Indic) / Whisper-large-v3 (others); code-mix WER on a Hinglish set (e.g. MUCS 2021 test 5.18 h); resident-language regression = re-run case-2 suite (Gepard guide: watch target WER *and* resident WER) | **MiniMax 24-lang set contains Hindi only among Indic langs** (verified list: Chinese, English, Cantonese, Japanese, Korean, Arabic, Spanish, Turkish, Indonesian, Portuguese, French, Italian, Dutch, Vietnamese, German, Russian, Ukrainian, Thai, Polish, Romanian, Greek, Czech, Finnish, Hindi); IndicVoices-R benchmark; LEMAS eval (500 utt × 10 langs, non-Indic) | **ai4bharat/SpeechArenaBench** (MIT, created 2026-04-30; bn, gu, hi, kn, ml, mr, or, ta, te, ur; pairwise human preference) ; MANGO MUSHRA | Also report per-language speaker SIM (cross-lingual cloning: prompt in lang A, text in lang B) |

---
## Recommended collection spec
(Derived from the verified repo constraints above: the union of Qwen3 24 kHz, CosyVoice ≤30 s tokenizer, VoxCPM 3–30 s & <0.5 s trailing silence, dots.tts 250 ms edges, Pocket TTS alignments, Gepard ≥3 clips/speaker & 3–15 s refs, Emilia/IndicVoices-R filtering.)

### Common to all collections (master format)
- **Record/store**: 48 kHz, 24-bit (or ≥16-bit) PCM WAV, **mono**, one speaker per file; keep untouched masters. Derive 24 kHz (Qwen3/CosyVoice/F5/Pocket/MOSS v1/Orpheus-SNAC), 22.05 kHz (Piper/XTTS/Gepard), 16 kHz (VoxCPM2 encoder, CosyVoice tokenizer) at training time.
- **Segments**: sentence/phrase-level clips **2–15 s (hard bounds 1–30 s)**; ≥10% short 1–3 s turns (voice-agent "Sure.", "One moment please") and some 15–25 s multi-sentence clips for prosody continuity. Edge silence **100–300 ms** each side (dots.tts normalises to 250 ms; VoxCPM: trailing < 0.5 s); no clipped onsets (Pocket TTS alignment lesson).
- **Acoustics**: noise floor ≤ −60 dBFS studio / SNR ≥ 35 dB (IndicVoices-R exposes `snr`; in-the-wild keep DNSMOS OVRL ≥ 3.0 as Emilia), low reverb (C50 reported), no music/background speech, peaks ≤ −1 dBFS, loudness normalise to about −23 to −20 LUFS per clip (consistent level; PyDub-style volume norm as IV-R).
- **Transcripts**: human-verified, *verbatim of what was spoken*, punctuation + casing kept; store **three text columns**: `text_raw` (as the script/LLM would emit, e.g. "₹1,250 on 5/3"), `text_spoken` (normalized spoken form "बारह सौ पचास रुपये" / "twelve hundred fifty rupees"), and optional `text_tagged` (non-verbal/emotion tags like `<laugh>`, `[pause]`). Train on `text_spoken` unless the model ships its own normaliser. ASR re-check every clip (keep CER column; reject CER > ~5% for studio, > ~10% for crowd).
- **Script policy for Indic**: native script (Devanagari/Tamil/…) for native words; pick ONE policy for English words in code-mix — recommended: **Latin script for English tokens** (matches what an LLM response will contain), and also collect a subset with the same sentences in native-script transliteration if the front-end may emit either. Record numerals/acronyms in both spoken styles common in the target region (e.g. "पिन कोड" vs "PIN code").
- **Metadata columns (JSONL, one row per clip)**: `utt_id, audio_path, sample_rate, duration, speaker_id, gender, age_group, accent/region(district,state), language (ISO 639-1/3), is_code_mixed, text_raw, text_spoken, text_tagged, style (neutral|conversational|news|command|emotion:<x>), channel/mic, session_id, snr, dnsmos, cer_asr, words:[{word,start,end}] (forced alignment), consent_id, licence`. This is a superset from which each repo format (LJSpeech csv, Piper csv, NeMo manifest, CosyVoice wav.scp/text/utt2spk, Qwen3/VoxCPM/MOSS JSONL, F5 csv, Pocket TTS aligned JSONL, HF dataset for Orpheus) is a trivial export.
- **Consent/licence**: written consent covering synthetic-voice use + cloning, per-speaker `consent_id`; prefer CC-BY/CC0/own data; exclude NC corpora (Emilia-orig, Expresso, VoxBox, GigaSpeech audio, WorldSpeech, IndicSynth) from commercial training.

### (1) Preset-voice finetune (fixed voice for the agent)
- Speakers: 1 per voice (plan M+F per language).
- Hours: **minimum 1–2 h clean per voice for LoRA/SFT on Qwen3-TTS / VoxCPM2 / Orpheus-style** (Orpheus: 300 utt/speaker ~ 0.5–1 h; VoxCPM LoRA works from 5–50 clips), **target 10–20 h per voice** for studio quality with style coverage (Hi-Fi TTS ≥17 h/spk, Rasa ≥20 h/spk, svara ~40 h/spk).
- Content mix: 50% conversational agent turns (questions, confirmations, apologies, short acks), 20% domain entities (numbers, dates, currency, phone numbers, addresses, product/brand names, spelled-out codes), 15% long-form/multi-sentence, 10% expressive (friendly, empathetic, urgent), 5% non-verbal (laugh, breath) with tags; for Indic voices ≥20% code-mixed lines.
- Single mic/room/session settings for the whole set; one `ref_audio` (10–15 s, neutral) chosen for Qwen3 ("use the same ref_audio for all samples").
- Hold out 2% (≥100 sentences) + a never-recorded domain text list for eval (Part D case 1).

### (2) Cloning-capable finetune (keep/extend zero-shot)
- Speakers: **≥ 1,000 distinct speakers (ideally several thousand)** per major language, balanced gender/age/region; **≥ 3 clips per speaker, ideally ≥ 20 clips / ≥ 5 min** so cross-clip prompt sampling works (Gepard `min_clips_per_speaker: 3`, refs 3–15 s; Pocket TTS prompt ≤ 5 s from same file; VoxCPM 30–50% rows with `ref_audio` from same speaker).
- Hours: **500–2,000 h per language** (VoxCPM new-language 500+ h; Pocket-Hindi 932 h; IndicF5 1,417 h; Pocket-Czech 976 h); plus keep replay of the base model's languages (≈50/50 per Gepard guide) to avoid forgetting.
- Sources: in-house crowd recordings (phone + headset + laptop mics, varied rooms, then enhanced/filtered like IndicVoices-R) + CC-BY corpora (IndicVoices-R, IndicVoices, Kathbath, Vaani-transcribed, Emilia-YODAS, LibriTTS-R, HiFiTTS-2, MLS/LEMAS for Europe).
- Extra columns: `speaker_id` mandatory; `session_id` (to avoid prompt/target from identical acoustic session when you want robustness); precomputed speaker embedding optional; word alignments (needed for Pocket TTS).
- Also collect pairs of (same speaker, different language) for cross-lingual cloning evaluation.

### (4) Adding ONE new Indian language to an existing model
- First check tokenizer coverage (Gepard recipe: tokens/word; byte-fallback => vocab work). For F5/Pocket, extend vocab / train SentencePiece (Pocket-Hindi used 4,000-token Hindi SentencePiece).
- Data: **≥ 100 h to get intelligible (Pocket TTS minimum), 500–1,000 h for strong** multi-speaker (≥ 500 speakers) + **10–30 h of studio data from 2 target voices** (M/F) for presets; ≥ 15–25% natural code-mixed utterances with English (the case-study Pocket-Hindi explicitly did *not* test code-switching — a gap to avoid).
- Normaliser: build/verify text normalisation for the language (numbers, dates, currency ₹, units, abbreviations) before recording scripts are finalised; record the spoken forms.
- Mix: target + replay of resident languages (start ~50/50 by rows, tune on target WER vs resident WER).
- Eval: FLEURS-based CER/WER with IndicConformer, IndicVoices-R speaker-disjoint split, SpeechArenaBench (if in its 10 langs) / MANGO-style MUSHRA.

### (4b) Multilingual (English + foreign + several Indian languages)
- Per language: **≥ 300–500 h** cloning-grade multi-speaker (hi/bn/ta/te/mr/gu/kn/ml via IndicVoices-R + Kathbath + Vaani-transcribed + in-house), **≥ 10–20 h × 2 studio voices** (Rasa/IndicTTS/SYSPIN-style), English ≥ 2,000 h (HiFiTTS-2 2k-h subset matched 31.7k h in Pocket TTS), foreign languages from Emilia-YODAS / LEMAS / MLS-Sidon / YODAS2-Sidon with licence checks.
- Language tag on every row (`language` field — Qwen3/MOSS/XTTS style), temperature/row-cap balancing so low-resource languages are ≥ 5–10% of steps; dedicated code-switch bucket (Hinglish, Tanglish, etc.) ≥ 5% of Indic data.
- Cross-lingual cloning data: speakers recorded in ≥2 languages (Indian speakers in English + native language) to teach accent-preserving cross-lingual cloning.
- Eval per language as Part D case 4; publish a per-language table (WER/CER, SIM, UTMOS) and track resident-language regressions.
