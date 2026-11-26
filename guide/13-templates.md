# TTS templates: recording spec, manifest, test set

> Copy-and-paste starting points: a recording specification, the columns to annotate, a training manifest line, a model decision record, a test set and a dataset record for contributing to this guide.

## Recording specification

What every recording session should follow, and what changes by goal. Pair this with the "before you record" list in the [checklists](12-checklists.md).

<!-- embed: recording-spec -->
<!-- static -->
**Every recording**

- Record 48 kHz, 24-bit (16-bit is fine) mono WAV, one speaker per file; keep untouched masters and downsample per model (24, 22.05 or 16 kHz).
- Clips of 2 to 15 s (hard limits 1 to 30 s), with 10% short agent turns of 1 to 3 s ("Sure.", "One moment please") and some 15 to 25 s multi-sentence clips.
- 100 to 300 ms of silence at each edge, no clipped first or last word, peaks at or below -1 dBFS, loudness about -23 to -20 LUFS.
- Noise floor at or below -60 dBFS in studio (SNR 35 dB or better); for crowd audio keep DNSMOS 3.0 or better; no music or background speech.
- Three text columns: text_raw (as an LLM would send it: "₹1,250 on 5/3"), text_spoken (as actually said), text_tagged (with laugh and pause tags).
- ASR re-check on every clip, stored as a CER column.
- Written consent covering synthetic voice use and cloning, one consent_id per speaker.

**Preset voice**

- 1 speaker per voice; plan a male and female voice per language.
- Minimum 1 to 2 h clean for a LoRA or SFT voice; aim for 10 to 20 h for studio quality.
- Content: 50% conversational agent turns, 20% entities (numbers, dates, currency, phone numbers, addresses, brand names), 15% long-form, 10% expressive, 5% non-verbal with tags; at least 20% code-mixed lines for Hindi voices.
- One mic, room and session setup for the whole set.
- Hold out 2% plus a list of domain sentences the talent never read.

**Cloning-capable**

- 1,000+ distinct speakers per major language, balanced by gender, age and region.
- At least 3 clips per speaker, ideally 20 clips or 5 minutes.
- 500 to 2,000 h per language, plus replay of the base model's languages (about 50/50).
- speaker_id is mandatory; add session_id and word alignments (PocketTTS needs them).
- Record some speakers in both Hindi and English for cross-lingual cloning.

**Adding Hindi or Hinglish**

- Check tokenizer coverage first (tokens per Devanagari word); extend or retrain it if Hindi falls back to bytes.
- 100 h minimum to be intelligible, 500 to 1,000 h for strong quality, plus 10 to 30 h from 2 studio voices.
- 15 to 25% natural Hindi-English code-mixed utterances, with English words in one fixed script (Latin recommended).
- Build the Hindi normaliser (numbers, ₹, dates, units, abbreviations) before finalising recording scripts, and record the spoken forms.
- Evaluate with IndicConformer CER on FLEURS Hindi, a code-mix test set, and SpeechArenaBench.
<!-- /static -->

## Columns to annotate

Annotate once and every model's format becomes an export. These are the columns worth keeping for each clip, how to produce each one, and what it is used for.

<!-- embed: annotation -->
<!-- static -->
| Column | How to produce it | Used for |
|---|---|---|
| `utt_id, speaker_id, source, licence, consent_commercial` | ingest | Drop non-commercial data from product training |
| `language, script, code_switch_ratio` | Language ID on text; per-word script detection | Multilingual and Hinglish control |
| `transcript_raw, transcript_spoken` | Human or ASR (IndicConformer, Whisper-large-v3), then the normaliser | Text input |
| `transcript_rich, events[]` | Non-verbal detector plus ASR word timestamps, or an audio-LLM rich transcriber (Fish S2 recipe); human-verify a seed set | Inline tags and their placement |
| `fillers[] and disfluency flags` | Verbatim ASR; DisfluencySpeech-style clean and natural transcripts | Natural agent speech, or a clean mode |
| `duration, speech_duration` | Silero VAD or Brouhaha | Rate denominators |
| `speaking_rate_sps, pauses[]` | Syllable counts (aksharas for Hindi) over VAD speech; forced alignment (MFA, CTC aligner) | Speed control and speed evaluation |
| `f0_mean, f0_std, energy_lufs, whisper_flag` | PENN or torchcrepe; pyloudnorm; periodicity | Pitch, loudness and whisper control |
| `snr, c50, pesq, dnsmos, utmos` | Brouhaha, TorchAudio SQUIM, DNSMOS, UTMOS | Quality filter and clarity words in captions |
| `gender, age_bucket, accent` | Metadata or Vox-Profile (verify on Indian accents) | Voice design captions |
| `emotion_label, emotion_posteriors, intensity` | emotion2vec+ calibrated on Rasa gold labels, plus a human seed | Emotion tag or vector |
| `speaking_style` | Source metadata (Rasa style column: conversation, command, news, book) plus LLM text classification | Style prefix |
| `caption_descriptive, caption_short, caption_masked, caption_hindi` | LLM rewrite of the measured attributes; translate for Hindi captions | Caption conditioning that tolerates short prompts |
| `label_provenance, label_confidence` | Pipeline | Filtering and re-labelling |
<!-- /static -->

## Ways to control delivery

If you want control over emotion, style or speed, the data has to carry it. These are the mechanisms models use, and what each asks of your data.

<!-- embed: controls -->
<!-- static -->
| Mechanism | Examples | What the data needs | Fit for a streaming agent |
|---|---|---|---|
| Inline event tags in the transcript | Orpheus , Chatterbox-Turbo [chuckle], Dia (laughs), CosyVoice [breath], Higgs TTS 3 | Event timestamps aligned to words | Best fit for a streaming agent: the LLM writes tags inline as it streams text |
| Style prefix for the whole utterance | Maya1 and rumik-oss-1 , Higgs TTS 3 | One label per clip, from an emotion classifier or human | Good as a prefix. svara-TTS puts it at the end (), which a streaming model sees too late |
| Natural-language caption or instruction | Parler and Indic Parler captions, Qwen3-TTS instruct and VoiceDesign, CosyVoice instruction before , Fish S2 [whisper in small voice] | A captioning pipeline: Data-Speech measurements plus an LLM, or an audio LLM captioner | Good for a persona set once per session; long prompts add prefill latency |
| Numeric knobs outside the text | Zonos emotion vector, pitch_std and speaking_rate; IndexTTS emotion vector and duration_factor (2.5); Chatterbox exaggeration | The label is the measurement (emotion posteriors, syllables per second, F0) | Good for server-side speed and loudness; emotion is entangled with pitch |
| Emotion reference audio | IndexTTS-2 separate emotion prompt, CosyVoice zero-shot | A bank of reference clips per emotion per voice | Useful for brand voice plus emotion libraries |
<!-- /static -->

## A training manifest line

Most training scripts read a JSON-lines manifest: one clip per line. Keep a master manifest with every column you have, and export each model's format from it. A master line for a Hinglish clip might look like this:

```json
{"audio": "clips/spk01/000123.wav", "duration": 4.21, "speaker": "spk01", "lang": "hi-en",
 "text": "आपका payment successful हो गया है", "text_deva": "आपका पेमेंट सक्सेसफुल हो गया है",
 "text_roman": "aapka payment successful ho gaya hai", "style": "neutral", "sample_rate": 48000,
 "dnsmos": 3.31, "snr_db": 31.0, "cer": 0.02, "source": "studio-2026-11", "licence": "own, consented"}
```

`text` is the mixed-script master transcript ([chapter 3](03-hinglish.md)). The all-Devanagari and romanised columns are optional extras, for models that want them and for testing the input converter. The quality columns let you filter or label later without reprocessing audio.

## A model decision record

Write one of these for every significant choice, before you make it. Six months later it is the only record of why.

```text
## TTS-001: Base model for the Hinglish support voice
Date: 2026-11-26
Context:   Need a streaming voice in Hindi and Hinglish, self-hosted, commercial use.
Options:   1) indus-pocket-tts   2) Orpheus TTS + Hindi fine-tune   3) VoxCPM2 + LoRA
Chosen:    1, with 3 as the fallback
Why:       Only streaming model that claims Hinglish; runs on CPU; trainable with the upstream PocketTTS code.
Trade-off: One voice, no cloning; plain English not demonstrated; romanised Hindi must be converted at the input.
Evidence:  Model card, own test set results (link), latency at 20 streams (link).
Revisit if: we need cloning, or a second voice is required before its next release.
```

## A test set file

Keep the test set in a file under version control, so every run is scored on exactly the same sentences.

```text
id	category	text	expected reading (if not obvious)
t001	agent-hi	आपका order कल तक deliver हो जाएगा	
t002	agent-en	Your refund has been processed.	
t003	otp	आपका OTP है 4 8 2 1 9 7	digits one by one, in Hindi
t004	amount	आपको ₹2,850 वापस मिलेंगे	do hazaar aath sau pachaas rupaye
t005	brand	मैंने Flipkart पर Samsung का phone order किया	English names in English
t006	question	क्या आप अपना order cancel करना चाहते हैं?	rising question intonation
t007	roman	aapka ticket confirm ho gaya hai	same as Devanagari after conversion
t008	long	(a paragraph of 60 to 80 words)	no drift, no repeated words
```

## A dataset record for this guide

To add a dataset to the catalogue, append one line to the right file in `research/` (`expressive-datasets-hindi.jsonl` or `expressive-datasets-english.jsonl`), then run the build. The full list of fields and their meaning is in `research/expressive-datasets-SCHEMA.md`, and [CONTRIBUTING.md](../CONTRIBUTING.md) explains the evidence rules.

```json
{"name": "Example Hindi Studio Corpus", "org": "Example Lab", "url": "https://huggingface.co/datasets/example/hindi-studio",
 "links": {"hf": "https://huggingface.co/datasets/example/hindi-studio", "paper": "https://arxiv.org/abs/0000.00000"},
 "langs": ["hi"], "hindi": "yes", "english": "no", "hinglish": "no", "script": "Devanagari",
 "hours": 12.5, "speakers": 2, "sample_rate": "48 kHz", "recording": "studio", "style": "read",
 "expressiveness": "low", "expressive_notes": "neutral read sentences",
 "quality": "A", "quality_notes": "professional studio, one speaker per clip",
 "transcript": "human verified", "access": "gated-click", "licence": "CC-BY-4.0", "commercial": "yes",
 "year": 2026, "verified": "HF card read on 2026-11-26", "found_via": "huggingface search 'hindi tts'"}
```
