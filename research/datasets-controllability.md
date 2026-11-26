# Datasets & data formats for CONTROLLABLE TTS (emotion, tags, rate, pitch, energy, style captions)
Compiled 2026-09-25. Goal: collect/finetune data for a streaming voice-agent TTS (English + foreign + Indic).
Convention: [V] = verified today from primary source (HF API / model card / GitHub / arXiv); [NV] = not verified.
Cross-refs: benchmarks-expressivity.md, benchmarks-indic-multilingual.md, raw-model-notes.md.

## Contents (sections appended below in research order)
A1 inline-tag formats per model · A2/A2b Data-Speech pipeline + real annotated rows · B2 Indian expressive data · B3 style-caption datasets ·
B4 non-verbal datasets · B1 emotion corpora · A3 control-mechanism tradeoffs · A4 how labels are produced at scale · A5 input->output pair shapes ·
B5 speed/pitch metadata · B6 conversational/voice-agent data · PART C benchmark map · Recommended annotation spec (end).

TL;DR: Commercially clean controllable data = Rasa (Indic, CC-BY), IndicVoices-R (CC-BY), Parler/LibriTTS-P (CC-BY), Emilia-YODAS (CC-BY),
otoSpeech-280h (CC-BY), AppTek call-center (CC-BY-SA), CREMA-D (ODbL), VocalSound (CC-BY-SA). Nearly all non-verbal-tag and rich-caption corpora are NC.
The practical recipe is: annotate permissive natural speech with Data-Speech-style measurements + SER + NV detection/rich transcription, render to tags/captions.

---
# Findings log (appended as verified)

## A1 [V]. Inline-tag / control formats as they appear in real model cards (quoted verbatim, fetched 2026-09-25)

| Model | Control channel | Exact syntax (quoted) | Tag inventory | Source |
|---|---|---|---|---|
| Orpheus 3B (Canopy) | inline tags in transcript, speaker prefix | `{name}: I went to the ...` + `<laugh>` | `<laugh>, <chuckle>, <sigh>, <cough>, <sniffle>, <groan>, <yawn>, <gasp>` (EN finetune-prod) | github.com/canopyai/Orpheus-TTS README "Prompting" |
| Orpheus finetune data format | HF dataset with only `text`,`audio` columns; tags live INSIDE text | sample row: `"...The Lord of the Rings <breathe/> The Chronicles of Narnia..."` | whatever you put in the text | huggingface.co/datasets/canopylabs/zac-sample-dataset (verified via datasets-server first-rows) ; README: "high quality results after ~50 examples ... aim for 300 examples/speaker"; warns against synthetic data (poor codebook utilisation) |
| Maya1 (maya-research, 3B Llama->SNAC) | global NL description prefix + inline tags | `<description="40-year-old, warm, low pitch, conversational">` ... `Our new update <laugh> finally ships...` | emotions.txt: `<laugh> <laugh_harder> <sigh> <chuckle> <gasp> <angry> <excited> <whisper> <cry> <scream> <sing> <snort> <exhale> <gulp> <giggle> <sarcastic> <curious>` | huggingface.co/maya-research/maya1 (+ /blob/main/emotions.txt) |
| Maya1 format ablation (useful!) | card compares 4 description formats | `{description}: {text}` -> "model spoke descriptions"; `<{age}, {pitch}, {character}>` too rigid; `<age=40><pitch=low>` "token bloat, brittle"; **`<description="...">` XML-attribute = winner** | — | same card, "Voice Design Experiments" |
| Maya1 data pipeline | SFT on "Proprietary curated dataset of studio recordings with human-verified voice descriptions, 20+ emotion tags per sample" | 24 kHz mono, -23 LUFS, VAD trim 1-14 s, MFA forced alignment, MinHash-LSH text dedup, Chromaprint audio dedup, SNAC 7 tok/frame | — | same card |
| Chatterbox-Turbo (Resemble, 350M) | inline square-bracket tags | `"Hi there, Sarah here from MochaFone calling you back [chuckle], have you got one minute..."` | `[cough]`, `[laugh]`, `[chuckle]`, "and more" | huggingface.co/ResembleAI/chatterbox-turbo |
| Chatterbox (500M, original) | continuous scalars, NOT tags | `exaggeration=0.5`, `cfg_weight=0.5`; "Higher exaggeration tends to speed up speech" | — | huggingface.co/ResembleAI/chatterbox |
| Fish Audio S2 Pro | FREE-FORM NL inside `[ ]`, word-level position | `[whisper in small voice]`, `[professional broadcast tone]`, `[pitch up]` | "15,000+ unique tags", common: `[pause] [emphasis] [laughing] [inhale] [chuckle] [tsk] [singing] [excited] [laughing tone] [interrupting] [volume up] [echo] [angry] [low volume] [sigh] [whisper] [screaming] [shouting] [short pause] [exhale] [panting] [audience laughter] [with strong accent] [clearing throat] [sad] [shocked]` | huggingface.co/fishaudio/s2-pro ; tech report arXiv 2603.08823. Licence: Fish Audio Research License (NC) |
| Dia 1.6B (Nari) | speaker tags + parenthesised non-verbals | `[S1] ... Wow. Amazing. (laughs) [S2] Try it now...` | `(laughs), (clears throat), (sighs), (gasps), (coughs), (singing), (sings), (mumbles), (beep), (groans), (sniffs), (claps), (screams), (inhales), (exhales), (applause), (burps), (humming), (sneezes), (chuckle), (whistles)` | huggingface.co/nari-labs/Dia-1.6B |
| Higgs TTS 3 (Boson, 4B, 2026-06) | `<|category:value|>` special tokens, sentence-initial or inline | `<|emotion:elation|>Welcome aboard...`; `<|style:whispering|>Come closer...`; `Hello there <|prosody:pause|> and welcome`; `<|sfx:laughter|>Haha, so glad...` (sfx tag FIRST then onomatopoeia) | emotion (21): elation, amusement, enthusiasm, determination, pride, contentment, affection, relief, contemplation, confusion, surprise, awe, longing, arousal, anger, fear, disgust, bitterness, sadness, shame, helplessness. style: singing/shouting/whispering. sfx: cough, laughter, crying, screaming, burping, humming, sigh, sniff, sneeze. prosody: speed_very_slow(~0.65x) speed_slow(~0.85x) speed_fast(~1.2x) speed_very_fast(~1.4x), pitch_low(~-3 st) pitch_high(~+2.5 st), pause(400-700 ms), long_pause(700-1500 ms), expressive_high/low | huggingface.co/bosonai/higgs-tts-3-4b (+PROMPTING.md). NOTE: there is no `<|emotion:happy|>`; the happy token is `elation`. Licence: Research & Non-Commercial (+Creator Use Grant) |
| Higgs Audio v2 | ChatML with a `scene` system role + `[SPEAKER0]` tags | `{"role":"scene","content":"Audio is recorded from a quiet room."}` | — | huggingface.co/bosonai/higgs-audio-v2-generation-3B-base |
| svara-TTS v1 (Kenpath, 3.3B Orpheus-style, Apache-2.0) | END-of-utterance style tag + `Language (Gender)` speaker id | `आज... सच में अच्छी खबर है — शाम को मिलते हैं! <happy>`; `<clear>` for dense/technical text | `<happy>`, `<sad>`, `<anger>`, `<fear>`, `<clear>` (e.g. listed) | huggingface.co/kenpath/svara-tts-v1 ; trained on 2000+ h of SYSPIN, RASA, IndicTTS, SPICOR, ~50 speakers, 19 langs. Card: "Emotion strength varies by language due to data density" |
| rumik-oss-1 (Rumik, 3B, CC-BY-NC-4.0) | description prefix + inline vocalisations, speaker name | prompt: `<text>{SPEAKER}: <description="{DESCRIPTION}"> {TEXT}<audio>`; example `<description="excited, Hindi accent, fast pace"> जल्दी आओ, हमारा नाम लिस्ट में है! <laugh> आज घर में जश्न होगा।` | speaker Ira/Aisha/Siya/Zoya; tone happy/sad/angry/excited/professional; accent Hindi/Telugu/Tamil/Kannada/Bengali/Punjabi/Indian English; pace slow/fast/steady; `<laugh> <chuckle> <sigh>` | huggingface.co/rumik-ai/rumik-oss-1 (<70k h training). NC licence incl. self-hosted deployments |
| Indic Parler-TTS (AI4Bharat, Apache-2.0) | separate NL caption (own tokenizer, T5 encoder) + transcript | `"Divya's voice is monotone yet slightly fast in delivery, with a very close recording that almost has no background noise."`; `"A female speaker with a British accent delivers a slightly expressive and animated speech with a moderate speed and pitch. The recording is of very high quality..."` | controls: gender, background noise, reverberation, expressivity, pitch, speaking rate, 69 named speakers, emotions (Command, Anger, Narration, Conversation, Disgust, Fear, Happy, Neutral, Proper Noun, News, Sad, Surprise — officially 10 langs) | huggingface.co/ai4bharat/indic-parler-tts ; data = GLOBE 535 h + IndicTTS 382 h + LIMMITS 568 h + Rasa 288 h; card dataset tag `ai4b-hf/GLOBE-annotated` |
| Zonos v0.1 (Zyphra) | CONTINUOUS conditioning dict, no text tags | `emotion=[Happiness, Sadness, Disgust, Fear, Surprise, Anger, Other, Neutral]` default `[0.3077, 0.0256, 0.0256, 0.0256, 0.0256, 0.0256, 0.2564, 0.3077]`; `pitch_std=20.0` ("20-45 normal, 60-150 expressive"); `speaking_rate=15.0` (code comment: "phonemes per minute (0 to 40). 30 is very fast, 10 is slow" — unit is clearly per-second-ish; comment as written); `fmax=22050`; `vqscore_8=[0.78]*8`; `dnsmos_ovrl=4.0` | code comment: "Emotion ... Is entangled with pitch_std because more emotion => more pitch variation; VQScore and DNSMOS because they favor neutral speech" | github.com/Zyphra/Zonos zonos/conditioning.py `make_cond_dict` |
| IndexTTS-2 / 2.5 (bilibili) | ref audio for timbre + separate emotion ref audio OR 8-float vector OR emotion text (Qwen-based text->vector) | `emo_vector=[0, 0, 0.8, 0, 0, 0, 0, 0]` order `[happy, angry, sad, afraid, disgusted, melancholic, surprised, calm]`; `emo_alpha` 0-1 (0.6 recommended with text); `use_emo_text=True, emo_text="你吓死我了！你是鬼吗？"` | — | github.com/index-tts/index-tts README; IndexTTS-2 arXiv 2506.21619 |
| IndexTTS-2.5 speed | scalar | `duration_factor=1.2` (slower) / `0.8` (faster), range 0.5-2.0 | NOTE: `duration_factor` shipped with **IndexTTS-2.5 (2026-08-10, arXiv 2601.03888)**; IndexTTS-2 README says its duration control "is not yet enabled in this release" | same README |
| CosyVoice 2/3 (Alibaba) | instruction text before `<|endofprompt|>` + inline tags in text | `'You are a helpful assistant. 请用尽可能快地语速说一句话。<|endofprompt|>'`; `"You are a helpful assistant. Please say a sentence as loudly as possible.<|endofprompt|>"`; inline `[breath]`, `[laughter]`, `<laughter></laughter>`, `<strong>勇气</strong>` | instruct_list in cosyvoice/utils/common.py: 17 Chinese dialects, loud, very soft, slowest, fastest, very happy, very sad, very angry, Peppa-Pig style, robot | github.com/FunAudioLLM/CosyVoice example.py + cosyvoice/utils/common.py |
| Qwen3-TTS CustomVoice / VoiceDesign (Apache-2.0) | `instruct=` free NL string, separate from text | CustomVoice: `instruct="用特别愤怒的语气说"`, `"Very happy."`; VoiceDesign: `instruct="Speak in an incredulous tone, but with a hint of panic beginning to creep into your voice."`; `"Male, 17 years old, tenor range, gaining confidence - deeper breath support now, though vowels still tighten when nervous"` | open vocabulary | huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice |

Taxonomy of placement (derived from table):
1. Event tags at the exact position of the event (Orpheus, Chatterbox-Turbo, Dia, Maya1 inline, rumik inline, CosyVoice `[laughter]`, Higgs `sfx`). Data needs event TIMESTAMPS aligned to words.
2. Span/region style tags that scope following text (Fish S2 `[whisper in small voice]`, Higgs `<|style:whispering|>`, CosyVoice `<strong>..</strong>`, `<laughter>..</laughter>` = speech-laugh).
3. Utterance-global label: prefix (Maya1/rumik `<description>`, Higgs `<|emotion:*|>` at start), suffix (svara `<happy>`), or separate channel (Parler caption, Qwen/CosyVoice instruct).
4. Continuous vectors/scalars outside the text (Zonos, IndexTTS-2 emo_vector, Chatterbox exaggeration, IndexTTS-2.5 duration_factor).

## A2 [V]. Data-Speech (Parler-TTS) auto-annotation pipeline — the practical way to label speed/pitch/noise
Repo: https://github.com/huggingface/dataspeech — MIT, 401 stars, last push 2024-09-03 (frozen but works). Paper it reproduces:
Lyth & King 2024, "Natural language guidance of high-fidelity TTS with synthetic annotations" (arXiv 2402.01912).
Requirements: HF `datasets` with audio + transcript; gender + speaker_id columns needed for pitch keywords.

### Step 1 — continuous features (`main.py`)
| Feature column | How it is computed (from code) | Tool |
|---|---|---|
| `speaking_rate`, `phonemes` | `len(phonemes) / duration` where phonemes = `g2p.make_g2p('eng','eng-ipa')` string length (IPA CHARACTERS/sec, not syllables); duration = VAD `speech_duration` if available else full clip length | `g2p` (NRC) — **English-only G2P: must swap for Indic** (e.g. espeak-ng / IndicG2P / syllable count via aksharas) |
| `utterance_pitch_mean`, `utterance_pitch_std` | PENN (FCNF0++) F0, hop 10 ms, fmin 30 / fmax 1000 Hz, unvoiced interpolated at periodicity 0.065; mean & std over frames (Hz) | `penn` |
| `snr`, `c50`, `speech_duration` | Brouhaha (pyannote-based) regressive VAD + SNR + C50 (clarity/reverb) per 16 ms frame, averaged over speech frames | `ylacombe/brouhaha-best` checkpoint |
| `pesq`, `si-sdr`, `stoi` (opt. `--apply_squim_quality_estimation`) | TorchAudio SQUIM_OBJECTIVE reference-free estimates, first 15 s | torchaudio |
Output example on HF: `ylacombe/libritts-r-text-tags-v3`, then `parler-tts/libritts-r-tags-and-text`.

### Step 2 — bin to words (`scripts/metadata_to_text.py`)
- Histogram over the training split with outliers removed (|x-mean| < std_tolerance(5)*std), `np.histogram(bins=len(text_bins))` = EQUAL-WIDTH bins; values then mapped with searchsorted.
- Pitch is SPEAKER-LEVEL: mean pitch per speaker, binned separately per gender ("compared to speakers of the same gender").
- v02 text bins (examples/tags_to_annotations/v02_text_bins.json, quoted):
  - speaking rate: "very slowly","slowly","slightly slowly","moderate speed","slightly fast","fast","very fast"
  - snr: "very noisy","noisy","slightly noisy","balanced in clarity","slightly clean","clean","very clean"
  - reverberation (C50): "very distant-sounding","distant-sounding","slightly distant-sounding","slightly close-sounding","very close-sounding"
  - utterance pitch std (monotony): "very monotone","monotone","slightly expressive and animated","expressive and animated","very expressive and animated"
  - speaker pitch: "very low-pitch" ... "moderate pitch" ... "very high-pitch"
- v02 bin edges actually used for Parler-TTS v1 (v02_bin_edges.json): speaking_rate [0, 3.83, 7.65, 11.48, 15.30, 19.13, 22.95, 26.78] (phone-chars/s);
  reverberation (C50) [10,35,45,55,59,60]; speech_monotony (pitch std Hz) [0, 20.4, 40.8, 70, 90, 142.7];
  pitch_bins_male [64.7, 81.7, 98.7, 115.7, 132.7, 149.7, 166.7, 183.7] Hz; pitch_bins_female [120.2, 141.6, 163.1, 184.5, 206.0, 227.4, 248.9, 270.3] Hz;
  si-sdr [-17.8, -0.4, 10, 20, 25, 28, 34.4]; pesq [1, 1.7, 2.4, 3.1, 3.6, 4, 4.5].
  -> Recommendation: RE-FIT bin edges on your own Indic+English pool (the README warns LibriTTS-R is homogeneous); keep edges frozen afterwards so words stay stable across data refreshes.

### Step 3 — LLM rewrites keywords into a caption (`scripts/run_prompt_creation.py`)
- Models used: Mistral-7B-Instruct-v0.2 (Jenny / TGI swarm), Llama-3-8B-Instruct (LibriTTS-R 1k example); accelerate or TGI+llm-swarm.
- NEW_PROMPT (quoted excerpt): "You will be given six descriptive keywords ... gender ... reverberation ... noise ... tone (very monotone ... very expressive and animated) ... pace ... pitch ... If the amount of noise is 'very noisy' and the level of reverberation is 'very distant-sounding', you must include terms such as 'very poor recording' ... You can randomly omit the following terms, as they are default terms: 'moderate speed' and 'moderate pitch'. Do not add extra details beyond what has been provided above."
  Few-shot output: "A woman speaks very slowly but has a very animated delivery. The recording is noisy and there is some roominess."
- Variants: NEW_PROMPT_WITH_ACCENT (7th keyword = accent), NEW_SINGLE_SPEAKER_PROMPT (uses `[speaker_name]` -> "Jenny speaks..."), `--speaker_ids_to_name_json` for speaker-consistent names (this is how Indic Parler gets "Divya's voice is ...").
- NOTE: Data-Speech has NO emotion, age, or non-verbal dimension; accent classifier was a TODO. Later works (ParaSpeechCaps, CapSpeech, Indic Parler emotions) bolt these on.

### Resulting training tuple (Parler-TTS)
(description string -> flan-T5 encoder -> cross-attention) + (transcript -> decoder prompt tokens) -> DAC codec tokens.
Row example shape: {text, speaker_id, gender, utterance_pitch_mean, utterance_pitch_std, snr, c50, speaking_rate, phonemes, pesq, si-sdr, speaking_rate_bin(word), noise(word), reverberation(word), speech_monotony(word), pitch(word), text_description}.

### A2b [V]. Real annotated rows (HF datasets-server, first-rows)
- `parler-tts/libritts-r-filtered-speaker-descriptions` (CC-BY-4.0, mod 2024-08-08) columns:
  text, speaker_id, snr, c50, speech_duration, speaking_rate(word), phonemes, stoi, si-sdr, pesq, gender, utterance_pitch_std, utterance_pitch_mean,
  pitch, noise, reverberation, speech_monotony, sdr_noise, pesq_speech_quality, accent, text_description. Example row:
  `snr 52.2, c50 59.85, speaking_rate "fast", utterance_pitch_mean 184.7, utterance_pitch_std 34.98, pitch "slightly low-pitch", noise "slightly clean", reverberation "very close-sounding", speech_monotony "monotone", accent "American"`
  -> text_description: "A female speaker delivers her monotone speech quickly with a slightly low-pitch, making every word clear in this close-up recording."
- `ai4b-hf/GLOBE-annotated` (AI4Bharat's annotation of GLOBE for Indic Parler; no licence tag on repo; mod 2024-10-31; 100K-1M rows). Extra columns beyond Data-Speech:
  `MOS`, `accent`, **`short_captions`** and **`masked_captions`** (caption-dropout / partial-caption augmentation). Example:
  - text_description: "A male speaker in his forties speaks with great speech quality, delivering his lines at a slightly fast pace. His voice is moderately pitched, and slightly monotone..."
  - short_captions: "male, not very slow, proximate, little background noise, fairly monotone, exceptional speech quality, Northern accent"
  - masked_captions: "The audio sample features a Northern Irish male speaker in his forties with a speedy and clear voice."
  -> Good pattern to copy: train on full / short keyword / partially-masked captions so the model tolerates under-specified prompts at inference.
- Other Parler sets on HF (all CC-BY-4.0, EN): parler-tts/libritts_r_filtered (mod 2024-08-06), parler-tts/mls_eng (10M-100M rows, raw audio), parler-tts/mls_eng_10k,
  parler-tts/mls-eng-speaker-descriptions (captions for MLS-eng ~45k h), parler-tts/libritts_r_tags_tagged_10k_generated, parler-tts/mls-eng-10k-tags_tagged_10k_generated;
  ylacombe/jenny-tts-10k-tagged (Jenny single-speaker, 10K-100K rows; Jenny corpus has its own attribution licence — [NV] check). Parler-TTS Mini/Large v1 trained on 45k h (= MLS-eng + LibriTTS-R) + 34 named speakers.

## B2 [V]. INDIAN expressive / emotional speech
| Dataset | Link | Size | Speakers | Langs | Labels | Licence / commercial | Updated |
|---|---|---|---|---|---|---|---|
| **Rasa** (AI4Bharat, Interspeech 2024, arXiv 2407.14056) | huggingface.co/datasets/ai4bharat/Rasa (gated: auto-accept) | card total 1,145.44 h / 640,950 utt (the table's second total column reads 1,035.51 h / 582,199 — probably train only; not verified). ~22-30 h per speaker | 44 speaker-language pairs (1 F + 1 M per language) | all 22 scheduled Indian languages (as, bn, brx, doi, gu, hi, kn, ks, kok, mai, ml, mni, mr, ne, or, pa, sa, sat, sd, ta, te, ur) | `style` column per utterance. Values seen in Hindi (sampled): WIKI, INDIC, BOOK, NEWS, CONV, PROPER NOUN, ALEXA, UMANG, DIGI, BB (BigBasket), and Ekman emotions HAPPY, SAD, ANGER, FEAR, DISGUST, SURPRISE; plus gender. 48 kHz mono studio | **CC-BY-4.0 -> commercial OK** with attribution | HF mod 2026-06-06 (wav paths show a 2025-12-03 data build) |
| **RASMALAI** (AI4Bharat, arXiv 2505.18609) | paper only; no HF repo named "rasmalai" found (searched 2026-09-25); Indic Parler card lists GLOBE/IndicTTS/LIMMITS/Rasa subsets, and `ai4b-hf/GLOBE-annotated` looks like the English slice | 13,000 h, 24M text descriptions | named speakers (e.g. "Jaya") | 23 Indian languages + English | Data-Speech features (pitch via PENN, C50, SNR, speaking rate, PESQ) + metadata (age, gender, speaker id) + style/Ekman emotion when present -> LLM writes **3 captions per utt: Descriptive, Concise, Attribute-Robust**; captions **machine-translated into native languages** | paper licence CC BY 4.0 (arXiv); data release location [NV] | 2025-05 |
| **IndicVoices-R** | huggingface.co/datasets/ai4bharat/indicvoices_r (gated auto) | 1,704 h (per the NeurIPS'24 paper; [NV] today) | 10,496 speakers ([NV]) | 22 langs | restored read + extempore + conversational; age/gender metadata; no emotion labels -> auto-label | CC-BY-4.0 | HF mod 2025-03-06 |
| Indic Parler-TTS training mix | huggingface.co/ai4bharat/indic-parler-tts | GLOBE 535 h/581,725 utt; IndicTTS 382 h/220,606; LIMMITS 568 h/246,008; Rasa 288 h/155,734 | 69 named speakers | 18 incl. English + Chhattisgarhi | captions + 12 emotion/style prompts (Command, Anger, Narration, Conversation, Disgust, Fear, Happy, Neutral, Proper Noun, News, Sad, Surprise) — note these are exactly Rasa's style classes | model Apache-2.0; data licences as listed on card (IndicTTS & LIMMITS "CC BY 4.0" per card — IndicTTS original IITM licence has had NC terms historically: [NV], check) | card |
| svara-TTS training set | card only (SYSPIN, RASA, IndicTTS, SPICOR) | 2000+ h | ~50 | 19 | end-of-utterance emotion tag | model Apache-2.0 | — |
| IITKGP-SEHSC (Hindi) / IITKGP-SESC (Telugu) | IIT Kharagpur, Koolagudi & Rao et al. (2009-2011) | [NV] ~10 speakers, 8 emotions (anger, disgust, fear, happy, neutral, sad, sarcastic, surprise) | — | hi / te | acted categorical emotion | [NV] available on request, research-only — not on HF | old |
| Hindi emotion refs on HF | sumedhu/hindi-emotion-voice-references (mod 2026-04-27) | small, unvetted | — | hi | — | [NV] | — |
Takeaways: Rasa is the ONLY large, permissive, multi-language Indian expressive corpus (Ekman x 22 langs + agent-style "command" domains like ALEXA/UMANG/BigBasket, which are directly relevant to voice agents). Per Rasa paper: 1 h neutral + 30 min expressive already gives a "Fair" system; more neutral data raises expressiveness; pooling emotions helps; fear & surprise are hardest.
No Indian dataset with inline non-verbal tags (laugh/sigh) was found — must be built (see spec).

## B3 [V]. Style-caption / instruction datasets
| Dataset | Link | Size | Langs | Label types | Licence | Updated |
|---|---|---|---|---|---|---|
| TextrolSpeech (ICASSP'24, 2308.14430) | github.com/jishengpeng/TextrolSpeech | 330 h, 236,220 prompt-speech pairs | en | gender, pitch, speed, energy, emotion(8); GPT multi-stage prompt writing; audio from LibriTTS+VCTK+ESD+TESS+MEAD | repo MIT but inherits ESD (research-only) / MEAD etc. | repo 2024-11-22 |
| SpeechCraft (ACM MM'24, 2408.13608) | github.com/thuhcsi/SpeechCraft | ZH: Zhvoice 799.68 h/1,020,427 + AISHELL-3 63.70 h; EN: GigaSpeech-M 739.91 h/670,070 + LibriTTS-R 548.88 h/352,265 | zh, en | gender, age(5), pitch/speed/volume (low/normal/high), emotion (7; EN via `iic/emotion2vec_base_finetuned`), emphasis words, topic; captions by fine-tuned LLaMA; SECap for zh emotion captions | no repo licence; audio copyright stays with sources ("non-commercial research") | repo 2026-02-28 |
| LibriTTS-P (2406.07969) | github.com/line/LibriTTS-P | all LibriTTS-R (~585 h) | en | style key e.g. `M_p-low_s-slow_e-low` (gender, pitch, speed, loudness) -> prompt candidates; HUMAN speaker-identity prompts from 3 annotators | **CC BY 4.0** (commercial OK; LibriTTS-R also CC BY 4.0) | 2024-06-13 |
| PromptSpeech / PromptTTS (2211.12171) | microsoft/PromptSpeech GitHub 404 today | [NV] | en | gender, pitch, speed, volume, emotion | [NV] | — |
| Parler-TTS sets | see A2b | MLS-eng ~45k h + LibriTTS-R | en | Data-Speech bins + captions (+accent in v1 speaker-descriptions) | CC-BY-4.0 | 2024-08 |
| **ParaSpeechCaps** (2503.04713) | huggingface.co/datasets/ajd12342/paraspeechcaps ; code github.com/ajd12342/paraspeechcaps (MIT) | 342 h human (PSC-Base, 116,516 rows) + 2,427 h auto (PSC-Scaled, 924,651 rows); total 1,068,136 rows | en | 59 style tags: intrinsic (speaker: shrill, guttural, husky, nasal...) + situational (happy, whispered, pained...) + basic (pitch, speed, gender, noise); 1-2 captions per utt. Audio NOT included — pulled from VoxCeleb, Expresso, EARS, Emilia | **CC BY-NC-SA 4.0** | HF 2025-11-22; train intrinsic/situational splits 2026-04-06 |
| **CapSpeech** (2506.02863) | huggingface.co/datasets/OpenSound/CapSpeech (+ -PT, -SEDB, -AgentDB, per-source subsets) | >10M machine-annotated + ~0.36M human-annotated pairs | en | pitch, age, gender, speaking_rate, speech_monotony, accent, noise, intrinsic/situational tags, sound-event (SE) captions; **AgentDB** (9,625 train/500 val, voice-actor recorded) has `hl` (high-level, e.g. "awkward") + `ll` (low-level, e.g. "stutter") + caption + disfluent content text | **CC BY-NC 4.0** | 2025-07-28 |
| EmoVoice-DB (2504.12867) | huggingface.co/datasets/yhaha/EmoVoice-DB | 40.45 h, 22,100 utt (7 emotions ~3k each), 5 timbres | en | emotion + free-text emotion description, 3 paraphrases each | tag MIT, BUT audio is **synthetic GPT-4o-audio output** (OpenAI terms) — do not treat as clean-commercial | 2026-03-27 |
| OVSpeech / OV-InstructTTS (ICASSP'26, 2601.01459) | huggingface.co/datasets/y-ren16/OVSpeech | 1,920,238 rows (1.90M train) | built on ContextSpeech ([NV] language, likely zh) | open-vocabulary instructions + reasoning chain linking instruction -> acoustic features | CC BY-NC 4.0 | 2026-04-22 |
| FCaps (2601.03065) | huggingface.co/datasets/yfyeung/FCaps | 47k h, 19M fine-grained captions | en | end-to-end audio-grounded captions (no LLM rewriting cascade) | CC BY-NC-SA 4.0 | 2026-06-19 |
| VoiceSculptor (2601.10629) | github.com/ASLP-lab/VoiceSculptor (Apache-2.0, code+models) | training data NOT released (README TODO: "Release ... a sample dataset") | zh(+en) | — | — | 2026-02-26 |
| MOSS-VoiceGenerator (2603.28086) | paper; trained on cinematic/expressive in-the-wild speech | [NV] | — | voice-design descriptions | [NV] | 2026-03 |
| SpeechCaps | not found under this name on HF/arXiv search — [NV]; possibly confused with CapSpeech / ParaSpeechCaps | | | | | |
| NaturalVoices (2511.00256) | huggingface.co/datasets/JHU-SmileLab/NaturalVoices_* | 5,049 h podcasts (VC_870h, EVC subsets on HF) | en | auto emotion (categorical + attribute), quality, transcripts, speaker, sound events | no licence tag on HF [NV] | 2025-11-11 |
| Emotion-caption eval sets | InstructTTSEval (CaasiHUANG/InstructTTSEval, MIT, 6k), VStyle (zhanjun/VStyle, 1,523, MIT; arXiv 2509.09716) | | en/zh | eval only | | |

## B4 [V]. Paralinguistic / non-verbal (inline event tags)
| Dataset | Link | Size | Langs | Tag set & format | Licence | Updated |
|---|---|---|---|---|---|---|
| **NonverbalTTS (NVTTS)** (SSW'25, 2507.13155) | huggingface.co/datasets/deepvk/NonverbalTTS | 17 h; 6,256 rows (train 3,641 / dev 46 / test 359 / other 2,210); 2,296 speakers | en | 10 NVs (breathing, laughter, sighing, sneezing, coughing, throat clearing, groaning, grunting, snoring, sniffing) as **emoji inline in text** (e.g. `"So, Mom, 🌬️ how've you been?"`), 8 emotions; dnsmos, gender. Pipeline: BEATs NV detection + emotion2vec+ large + Canary ASR -> 3 human annotators -> majority-vote fusion (pyalign) | HF tag Apache-2.0, but sources are VoxCeleb (YouTube) + Expresso (CC BY-NC) -> commercial use risky | 2025-10-04 |
| **NonVerbalSpeech-38K** (2508.05385) | huggingface.co/datasets/nonverbalspeech/nonverbalspeech38k | 38,718 samples, ~131 h, 24 kHz | zh + en | `[snore] [throatclearing] [crying] [breath] [sniff] [laughing] [coughing] [gasp] [yawn] [sigh]`, `<B>...</B>` marks NV overlapping words; `non_verbal_region` [start,end] seconds; v2 captions (2025-08-31) re-aligned without ASR timestamps | **CC BY-NC 4.0**, copyright with original creators (radio dramas, comedy, cartoons, movies) | 2025-12-10 |
| NVSpeech / Emilia-NV (2508.04195) | huggingface.co/datasets/amphion/Emilia-NV (gated) | 48,430 human-annotated utt + 174,179 auto (573.4 h) | zh | 18 word-level inline tokens: `[Breathing] [Laughter] [Cough] [Sigh] [Uhm] [Shh] [Crying]` + lexicalised interjections `[Confirmation-en] [Question-ah] [Surprise-oh] [Dissatisfaction-hnn]`...; auto-labels from a paralinguistic-aware ASR that decodes tags inline ("You're so funny [Laughter]") | CC BY-NC-SA 4.0 | 2025-09-18 |
| SMIIP-NV | huggingface.co/datasets/xunyi/SMIIP-NV (gated) | 33+ h, 37 speakers | zh | NV events with start/end timestamps + 5 emotions (happy, sad, neutral, angry, surprised); CosyVoice2 finetune recipe provided | CC BY-NC-SA 4.0 | 2025-06-25 |
| SynParaSpeech (2509.14946) | huggingface.co/datasets/shawnpi/SynParaSpeech (gated) | 118.75 h, 6 categories, precise timestamps | zh | synthesised-into-natural-conversation paralinguistics | CC BY-NC-SA 4.0 | 2026-04-27 |
| MNV-17 (2509.18196) | huggingface.co/datasets/maimai11/MNV_17 (gated) | performative, 17 NV classes | zh | NV recognition | Apache-2.0 | 2025-10-13 |
| VocalSound (ICASSP'22) | github.com/YuanGongND/vocalsound ; HF mirrors e.g. lmms-lab-audio/vocalsound | 21,024 clips, 3,365 subjects | (language-free) | isolated laughter, sighs, coughs, throat clearing, sneezes, sniffs + age/gender/native language/country | **CC BY-SA 4.0** (commercial OK, share-alike) | 2022 |
| Expresso (2308.05725) | huggingface.co/datasets/ylacombe/expresso (+ `ylacombe/expresso-tagged` Parler captions) | 40 h, 4 speakers, 48 kHz | en | styles: read (default, confused, enunciated, happy, laughing, sad, whisper...) + 26 improvised dialogue styles; laughing/whisper are STYLES not inline events | CC BY-NC 4.0 | 2024-04-30 |
| DisfluencySpeech (2406.08820) | huggingface.co/datasets/amaai-lab/DisfluencySpeech | ~10 h single speaker, studio | en | re-performed Switchboard utterances; 3 transcripts: `transcript_annotated` (all non-speech events + disfluencies), `transcript_a` (disfluencies kept, laughter/sighs removed), `transcript_b` (clean) — great for learning fillers "um/uh" | Apache-2.0 (tag) | 2024-06-27 |
| CapSpeech-AgentDB | see B3 | 10,125 rows | en | disfluent "Content" text (`"U-uh... yeah... it's... um..."`) + hl/ll labels + caption | CC BY-NC 4.0 | 2025-07-28 |
| Orpheus / Maya1 / Dia / rumik tag data | not released (Maya1 SFT = proprietary studio set) | | | | | |
Laughter-specific: Switchboard/Fisher laughter annotations exist inside LDC transcripts (`[laughter]` tokens) — LDC licence, commercial requires LDC membership/licence; ICSI Meeting corpus laughter (CC BY 4.0 [NV]).
Takeaway: almost every open NV corpus with inline tags is NC (-NC or -NC-SA) and Chinese-heavy. Commercially clean options: VocalSound (isolated events only, CC BY-SA), DisfluencySpeech (Apache tag), otherwise self-record or auto-tag permissive speech (Rasa CONV, IndicVoices-R, otoSpeech) with an NV detector.

## B1 [V unless marked]. Emotion corpora (mostly English/acted) — licence is the main filter
| Corpus | Link | Size | Speakers | Lang | Labels | Licence | Commercial? | Last update |
|---|---|---|---|---|---|---|---|---|
| ESD | github.com/HLTSingapore/Emotional-Speech-Data | ~29 h, 35,000 utt (350 parallel sentences x 5 emotions x 20 spk) | 10 en + 10 zh | en, zh | neutral/happy/angry/sad/surprise (parallel!) | repo MIT tag but data "research purpose only", signed agreement; HF mirror jspaulsen/esd tagged CC-BY-NC-4.0 | **NO** | 2022-01-06 |
| CREMA-D | github.com/CheyneyComputerScience/CREMA-D | 7,442 clips, 12 sentences | 91 actors (48 M/43 F, ages 20-74, diverse ethnicity) | en | 6 emotions (anger, disgust, fear, happy, neutral, sad) x 4 INTENSITY levels (low/med/high/unspecified) + crowd ratings (2,443 raters, >7 ratings for 95%) -> perceived-emotion & intensity | **ODbL 1.0 + DbCL 1.0** | Yes (attribution + share-alike on the database) — lowest-friction acted-emotion corpus; audio quality mediocre (webcam-era), not TTS-grade | repo 2025-03-21 |
| RAVDESS | zenodo.org/records/1188976 | 7,356 files incl. song ([NV] count from paper) | 24 actors | en (N. American) | 8 emotions x 2 intensities (normal/strong), speech + song | **CC BY-NC-SA 4.0** (Zenodo API) | NO | 2018-04-05 |
| TESS (Toronto) | borealisdata.ca doi:10.5683/SP2/E8H2MF | 2,800 stimuli ([NV]) | 2 female (26 & 64) | en | 7 emotions, carrier phrase "Say the word ___" | **CC BY-NC 4.0** (Borealis API) | NO | — |
| EmoV-DB | github.com/numediart/EmoV-DB | Je/Bea/Sa/Jsh file counts in README (e.g. Sa: neutral 493, amused 501, angry 468, sleepy 495, disgust 497) | 4 (2 M, 2 F) | en | neutral, sleepiness, anger, disgust, amused; contains non-verbal laughs/yawns before/after sentences (README gives MFA-based trimming) | repo NOASSERTION; [NV] data terms | [NV] treat as research | 2023-10-10 |
| MSP-Podcast (2509.09791) | lab-msp.com (UT Dallas) | >400 h (v1.12+ [NV] exact) | thousands | en | primary + secondary categorical emotions, valence/arousal/dominance, >=5 raters each, human transcripts, speaker id | Academic licence via UTD; source audio under CC licences; commercial licence sold separately [NV terms] | Paid | 2025-09 paper |
| IEMOCAP | sail.usc.edu/iemocap | ~12 h dyadic, 10 actors | 10 | en | categorical + dimensional, scripted & improvised | USC release form, research only [NV exact wording] | NO | old |
| MEAD | github.com/uniBruce/Mead (code MIT) | 60 actors, 8 emotions x 3 intensities, 7 camera views | 60 | en | emotion + intensity | data licence not stated in README — [NV] | [NV] assume NO | 2024-07-07 |
| Expresso | huggingface.co/datasets/ylacombe/expresso | 40 h, 48 kHz | 4 | en | 8 read styles + 26 dialogue styles incl. whisper, laughing, fast, projected | CC BY-NC 4.0 | NO | 2024-04-30 |
| EmoV / EmoVoice-DB | see B3 | 40 h synthetic | 5 timbres | en | 7 emotions + free-text description | MIT tag, synthetic OpenAI output | caution | 2026-03-27 |
| EmoBox (collection) | github.com/emo-box/EmoBox | 32 corpora, 14 langs, 262,020 utt, 294.4 h | — | 14 | unified splits for SER (it is a toolkit/benchmark — each corpus keeps its own licence) | per-corpus | per-corpus | 2026-03-18 |
| MIKU-EmoBench (2505.15772) | paper (MIKU-PAL auto pipeline over video, 26 fine emotions, Fleiss kappa 0.93) | 131.2 h | — | [NV] | 26 fine-grained emotion categories via MLLM on face+voice | [NV] | [NV] | 2025-05 |
| NaturalVoices | see B3 | 5,049 h podcast | — | en | auto emotion categorical + attributes | [NV] | [NV] | 2025-11 |
Rule of thumb: for a COMMERCIAL model, only CREMA-D (ODbL), Rasa (CC-BY), LibriTTS-P (CC-BY), Parler sets (CC-BY), VocalSound (CC-BY-SA) and IndicVoices-R (CC-BY) are clean among the big names. Everything else (ESD, RAVDESS, TESS, Expresso, IEMOCAP, ParaSpeechCaps, CapSpeech, NVTTS sources, NVS-38K, Emilia-NV) is NC or research-only -> usable for research ablations/eval, or to TRAIN LABELLERS only after legal review, not as TTS training audio in a product.

## A3. Continuous conditioning vs discrete tags vs captions — tradeoffs (synthesis of the verified formats above)
| Mechanism | Examples | Pros | Cons | Streaming voice-agent fit |
|---|---|---|---|---|
| Continuous scalars/vectors outside text | Zonos (emotion 8-vec, pitch_std, speaking_rate phonemes/s, fmax, vqscore, dnsmos), IndexTTS-2 emo_vector(8)+emo_alpha, IndexTTS-2.5 duration_factor, Chatterbox exaggeration/cfg | Exact, monotone dials; trivially auto-labelled (the label IS the measurement); no text-token overhead; interpolation works | Entanglement (Zonos code comment: emotion correlates with pitch_std; DNSMOS/VQScore favour neutral speech); users/LLMs can't author them naturally; utterance-global only unless you add per-segment vectors | Good for server-side knobs (speed, loudness) the agent runtime sets; hand-set per turn |
| Discrete inline tags in the transcript | Orpheus `<laugh>`, Chatterbox-Turbo `[chuckle]`, Dia `(laughs)`, Higgs 3 `<|prosody:speed_fast|>`, CosyVoice `[breath]`, NVS-38K `[sigh]<B>..</B>` | Positional (word-level), LLM upstream can emit them, cheap tokens, stream naturally with text chunks; closed vocab = easy to evaluate (PCER, tag adherence) | Needs time-aligned event labels in data; closed vocab; tags leak/are read aloud if undertrained; rare tags under-realised | **Best fit**: the agent LLM writes tags inline as it streams text |
| Utterance-level label token (prefix/suffix) | svara `<happy>` at end, Higgs `<|emotion:elation|>` at start, rumik/Maya1 `<description=...>` prefix | Simple, one label per clip = easy SER auto-labels | End-of-utterance tag (svara) forces model to see whole sentence before style is known -> conflicts with incremental text streaming; prefer PREFIX | Prefix OK |
| Free-form NL caption / instruct (separate channel) | Parler / Indic Parler caption, Qwen3-TTS instruct & VoiceDesign, CosyVoice `...<|endofprompt|>`, Fish S2 `[whisper in small voice]` (inline free-form) | Open vocabulary, composable, voice design w/o reference audio, human/LLM-authorable | Needs captioner pipeline; hallucinated captions; evaluation requires LLM judge; caption drift vs audio; long prompts add prefill latency | Good for session-level persona set once; inline free-form (Fish S2) is the most expressive per-word option |
| Reference audio (emotion ref) | IndexTTS-2 emo_audio_prompt, CosyVoice zero-shot, Higgs scene role | Captures un-nameable nuances | Timbre/emotion leakage; needs curated reference bank per emotion per voice | Useful for "brand voice x emotion" libraries |
Practical hybrid used by 2026 frontier open models: speaker/persona via reference audio or caption, + utterance-level emotion/style prefix, + inline event tags, + scalar speed/loudness at runtime (Higgs TTS 3 does tags for all of these; Fish S2 learns everything from rich-transcription text).

## A4 [V]. How emotion / style labels are produced at scale
1. **SER classifiers** (cheap, closed-set):
   - emotion2vec+ large (huggingface.co/emotion2vec/emotion2vec_plus_large; ~300M; classes angry, disgusted, fearful, happy, neutral, other, sad, surprised, unknown; fine-tuned on 42,526 h pseudo-labelled out of 160k h; licence "other" = FunASR model licence). Used by NVTTS and SpeechCraft (emotion2vec_base_finetuned) pipelines.
   - SenseVoice-Small (FunAudioLLM/SenseVoiceSmall; ASR + LID + SER + audio-event detection incl. bgm, applause, laughter, crying, coughing, sneezing; FunASR model licence "other").
   - audeering wav2vec2-large-robust-12-ft-emotion-msp-dim (arousal/dominance/valence, trained on MSP-Podcast) — **CC BY-NC-SA 4.0**.
   - Vox-Profile (github.com/tiantiaf0627/vox-profile-release): age, sex, accent, voice quality, emotion cat+dim, fluency, expressiveness.
   - CAVEAT: all are trained on English/Chinese acted or podcast data; on Indic speech expect degraded accuracy -> calibrate on Rasa (which has gold Ekman labels in 22 languages).
2. **Event/NV detectors**: BEATs fine-tuned NV detector (NVTTS), unified NV detector + temporal-semantic alignment (NVS-38K), paralinguistic-aware ASR emitting inline tokens (NVSpeech: "You're so funny [Laughter]"), SenseVoice AED, VocalSound-trained classifiers, MFA `sil/spn` gaps (EmoV-DB README trick).
3. **Signal features -> words** (Data-Speech, A2): speaking rate, pitch mean/std, SNR, C50, PESQ/SI-SDR, binned; plus metadata (gender/age/accent/speaker name).
4. **LLM rewriting of structured attributes into captions**: Mistral-7B / Llama-3-8B (Data-Speech), GPT multi-stage prompting (TextrolSpeech), fine-tuned LLaMA (SpeechCraft), GPT-4o (EmoVoice-DB descriptions + paraphrase x3), LLM + machine translation into native languages (RASMALAI, 3 caption granularities).
5. **Audio-LLM direct captioning / rich transcription** (2025-26 trend, avoids cascade error):
   - Fish Audio S2 (arXiv 2603.08823, sec 3.2, quoted): "rich-transcription ASR model by fine-tuning the Qwen3-Omni-30B-A3B foundation model to jointly transcribe spoken content and annotate speaker turns and vocal events ... curated using a video-based pseudo-labeling approach, followed by human verification ... injects vocal instructions such as [prolonged laugh], [inhale], [angry], [emphasis] and [in a hurry] directly into the text stream alongside natural disfluencies." The SAME model is reused as the RL reward (re-transcribe generated audio, penalise ignored instructions).
   - Qwen3-Omni-30B-A3B-Captioner (released 2025-09-15; audio-in, text-out only, no text prompt; "detailed, low-hallucination captions", identifies speaker emotions; HF licence tag "other" [NV exact terms]).
   - FCaps (2601.03065): 19M captions over 47k h via end-to-end audio-grounded captioner, beats cascaded LLM-rewrite captions on LLM-judge correctness.
   - ParaSpeechCaps: text+speech embedders + classifiers + an audio LM to scale 59 rich tags from 342 h human seed to 2,427 h (auto pipeline code still TODO in repo).
   - MIKU-PAL: multimodal (face+voice) MLLM labelling from video, Fleiss kappa 0.93, 26 emotions.
   - Gemini 2.5 Pro/Flash used as JUDGE in EmergentTTS-Eval / InstructTTSEval (Flash = Pro fidelity per benchmarks-expressivity.md) — same models are commonly used as captioners (no single verified public dataset recipe found here).
6. **Human annotation**: CREMA-D crowd ratings (2,443 raters), MSP-Podcast (>=5 raters, primary+secondary+VAD), NVTTS 3 annotators + fusion, ParaSpeechCaps-Base 342 h, LibriTTS-P speaker prompts (3 annotators), NVSpeech 48,430 manual utt. Use humans to build the SEED/EVAL set and to validate auto-labellers; never for the full corpus.
7. **Synthetic generation** (label first, audio second): EmoVoice-DB (GPT-4o-audio), SynParaSpeech (inserts paralinguistics into natural conversation), CosyVoice/Higgs-generated data. Orpheus README warns synthetic data harms codebook utilisation for finetuning; licence of generator output matters.

## A5. Input -> output training-pair shapes (what one row looks like)
| Paradigm | Input (conditioning) | Target | Real example |
|---|---|---|---|
| Inline-tag LM TTS (Orpheus/Maya1/rumik/svara) | `speaker: [<description="...">] text with <laugh> at event position [<emotion>]` | codec tokens (SNAC/Mimi) of audio in which the event occurs at that position | Orpheus sample: text `"...The Lord of the Rings <breathe/> The Chronicles of Narnia..."` + audio; rumik prompt `<text>{SPEAKER}: <description="{DESCRIPTION}"> {TEXT}<audio>` |
| Rich-transcription LM TTS (Fish S2) | text stream with free-form bracket instructions + `<|speaker:N|>` turns (produced by captioner on the target audio itself) | codec tokens | `[whisper in small voice] ... [prolonged laugh] ...` |
| Special-token control (Higgs 3) | `<|emotion:x|><|style:y|><|prosody:z|>` + text; `<|sfx:laughter|>Haha,` pairs tag with onomatopoeia | codec tokens (8 codebooks, 25 fps) | `<|emotion:elation|><|sfx:laughter|>Haha, welcome, welcome...` |
| Caption-conditioned (Parler / Indic Parler / CapSpeech / ParaSpeechCaps) | (caption -> T5 encoder) + (transcript -> decoder prompt) | DAC codec tokens | caption "A female speaker delivers her monotone speech quickly with a slightly low-pitch..." + text + audio |
| Instruct LM TTS (CosyVoice, Qwen3-TTS) | `instruction<|endofprompt|>` + text (+ optional speaker/ref audio) | speech tokens -> flow matching | `"You are a helpful assistant. Please say a sentence in a very soft voice.<|endofprompt|>"` |
| Vector-conditioned (Zonos, IndexTTS-2) | ref audio (speaker emb) + text + emotion vector (+ pitch_std, rate, quality) | codec tokens | `emotion=[0.31,0.03,...]`, `speaking_rate=15`, `pitch_std=20` — at TRAIN time these are the measured values of the target clip (SER posteriors, measured rate/pitch), at inference user-set |
| Emotion-reference (IndexTTS-2) | speaker ref audio + separate emotion ref audio (+ emo_alpha) + text | codec tokens | `spk_audio_prompt=voice_07.wav, emo_audio_prompt=emo_sad.wav` — training needs pairs of same text/speaker with different emotions OR disentanglement losses |
Key point: in every paradigm the training label is DERIVED FROM THE TARGET AUDIO (measured or captioned), so the data job is "annotate natural expressive audio well", not "record per-tag scripts" — except for rare events/emotions where scripted recording (Rasa-style) is needed for coverage.

## B5. Speed / pitch / prosody metadata — which datasets already carry per-utterance numbers
Most open controllable models learn speed/pitch from AUTO-annotated corpora (Parler, Indic Parler, CapSpeech, Zonos-style conditioning). Verified columns:
| Dataset | Per-utt continuous columns | Binned words | Licence |
|---|---|---|---|
| parler-tts/libritts-r-filtered-speaker-descriptions | speaking_rate(num in tags-v3; word here), utterance_pitch_mean, utterance_pitch_std, snr, c50, speech_duration, pesq, si-sdr, stoi | pitch, noise, reverberation, speech_monotony, sdr_noise, pesq_speech_quality, speaking_rate | CC-BY-4.0 |
| parler-tts/mls-eng-speaker-descriptions (~45k h MLS-eng) | same Data-Speech set | same | CC-BY-4.0 |
| ai4b-hf/GLOBE-annotated (Indic Parler English slice) | utterance_pitch_mean/std, snr, c50, speech_duration, speaking_rate (e.g. 16.65), PESQ, STOI, SI-SDR, **MOS** | *_category words + text_description + short_captions + masked_captions + accent | no tag (GLOBE source is CC0 per its card [NV]) |
| RASMALAI (13k h Indic) | same Data-Speech features (per paper) | 3 caption granularities, translated | release [NV] |
| CapSpeech-PT (10M+) | speech_duration | pitch, speaking_rate, speech_monotony, age, gender, accent, noise | CC-BY-NC-4.0 |
| ParaSpeechCaps | duration + basic_tags (pitch, speed, gender, noise) | + 59 rich tags | CC-BY-NC-SA-4.0 |
| SpeechCraft | structured metadata (pitch, energy, speed, age, gender, emotion tone, emphasis) — 3-level bins low/normal/high | captions | NC / source-bound |
| LibriTTS-P | style key: pitch, speed, loudness (3 levels) + gender | prompt candidates | CC-BY-4.0 |
| TextrolSpeech | pitch, speed, energy (3 levels), gender, emotion | GPT captions | MIT (+source licences) |
| NVTTS | dnsmos, duration | — | Apache tag |
None of the Indic corpora (Rasa, IndicVoices-R, IndicTTS) ship speaking-rate/pitch columns -> run Data-Speech yourself with an Indic-aware rate measure.
Speed-control specific research (2026): VoXtream2 (2603.13518, full-stream TTS, speaking-rate updatable mid-utterance, 74 ms first packet), MAGIC-TTS (2604.21164, token-level duration & pause control), Segment-Aware Conditioning (2601.03170, training-free intra-utterance emotion+duration), dots.tts.edit (2608.02673). IndexTTS-2.5 duration_factor 0.5-2.0; Higgs 3 speed tokens 0.65x-1.4x.

## B6 [V]. Conversational / voice-agent style data
| Dataset | Link | Size | Langs | What it gives | Licence | Updated |
|---|---|---|---|---|---|---|
| otoSpeech-full-duplex-280h | huggingface.co/datasets/otoearth/otoSpeech-full-duplex-280h (gated auto) | ~280 h raw 2-speaker, 48 kHz channel-separated | en (accent_region incl. Indian) | overlaps, interruptions, laughter; speaker profiles (age, dialect, L1/L2), impression tags (Calm, Energetic, Confident...), audio_quality/background_noise scores; RAW (transcripts [NV]) | **CC BY 4.0** (commercial inquiries section for more) | 2026-02-06 |
| otoSpeech-full-duplex-turn-104h / task-oriented-20h / v2 | otoearth/* | 104 h / 20 h | en | turn-segmented, task-oriented (agent-like) | "other" (check) | 2026-08/09 |
| AppTek Call-Center Dialogues | huggingface.co/datasets/apptek-com/apptek_callcenter_dialogues | 128.6 h long-form | en, multi-accent | service-domain calls, per-channel, timestamped speaker segments (ASR benchmark) | **CC BY-SA 4.0** | 2026-08-25 |
| DailyTalk (2207.01063) | kyutai/DailyTalkContiguous (stereo) | ~20 h ([NV]), 2 speakers | en | scripted DailyDialog read conversationally, with dialogue emotion labels | CC BY-SA 4.0 ("freely available for academic use" wording on card) | 2025-03-24 |
| MultiDialog (ACL'24) | huggingface.co/datasets/IVLLab/MultiDialog | 8,733 dialogues, avg 2.33 min (~340 h [derived]) | en | audio-visual, emotion per utterance, gold-emotion actor subset (a,b,c,e,f,g,i,j,k) | "cc" (unspecified variant) [NV] | 2024-08-29 |
| OpenDialog (ZipVoice-Dialog, 2507.09318) | huggingface.co/datasets/k2-fsa/OpenDialog | 6.8k h in-the-wild dialogue | en + zh | 2-speaker dialogue segments | CC BY-NC 4.0 | 2026-04-18 |
| Full-duplex conversational (2509.04093) | paper (15 h, zh + en, isolated rooms, separate tracks, backchannels, laughter, NVs) | 15 h | zh, en | dual-track spontaneous | [NV] release link | 2025-09 |
| DisfluencySpeech | amaai-lab/DisfluencySpeech | ~10 h | en | fillers/disfluencies/laughter with 3 transcript levels | Apache-2.0 tag | 2024-06-27 |
| CapSpeech-AgentDB | OpenSound/CapSpeech-AgentDB | 10,125 utt | en | agent-style emotional responses w/ disfluent text | CC BY-NC 4.0 | 2025-07-28 |
| Emilia / Emilia-YODAS | huggingface.co/datasets/amphion/Emilia-Dataset | 215.6k h total (Emilia 101.7k NC; YODAS 113.9k CC-BY); en 139k, zh 50.3k, de, fr, ja, ko — **no Indic** | 6 | in-the-wild talk shows/podcasts, spontaneous prosody | Emilia CC-BY-NC, **Emilia-YODAS CC-BY** (card terms) | 2025-02-28 |
| Rasa CONV + ALEXA/UMANG/BB/DIGI styles | ai4bharat/Rasa | part of 1,145 h | 22 Indic | conversational + assistant-command read speech | CC-BY-4.0 | 2026-06-06 |
| IndicVoices (extempore/conversational) | ai4bharat/IndicVoices (gated) | 7,200+ h, 16,237 speakers, 22 langs (per RASMALAI paper) | Indic | natural conversational Indic speech (ASR-grade, varied quality) | [NV] CC-BY-4.0 | 2026-06-15 |
| Fisher / Switchboard | LDC (LDC2004S13/T19, LDC97S62) | ~2,000 h / ~260 h, 8 kHz telephone | en | `[laughter]`, `[noise]`, fillers in transcripts | LDC licence; commercial needs LDC for-profit membership; 8 kHz = not TTS-grade (use for tag LMs / text priors) | — |
| CoVoMix (2404.06690) / MOSS-TTSD | training data not released (CoVoMix trained on Fisher) [NV] | | | | | |
Commercial-clean voice-agent picks: otoSpeech-280h (CC-BY), AppTek (CC-BY-SA), Emilia-YODAS (CC-BY), Rasa CONV/command styles (CC-BY), DailyTalk (CC-BY-SA; card says academic use — clarify).

## PART C. Which benchmark / metric for which control
| Control | Primary eval (link) | Metric | Notes |
|---|---|---|---|
| Emotion (categorical) — targeted | Emotion-classifier accuracy on synthesized audio: emotion2vec+ large (huggingface.co/emotion2vec/emotion2vec_plus_large), EmoBox splits/toolkit (github.com/emo-box/EmoBox); CV3-Eval emotion-cloning subset uses EmoBox | accuracy / confusion vs requested label; also ESD-style WER+SIM | Classifiers are EN/ZH-biased; for Indic, fine-tune a SER head on Rasa and report per-language; pair with human MUSHRA as Rasa paper does |
| Emotion / expressiveness — open-ended hard cases | EmergentTTS-Eval (github.com/boson-ai/EmergentTTS-Eval-public ; HF bosonai/EmergentTTS-Eval; arXiv 2505.23009) | win-rate vs gpt-4o-mini-tts, Gemini 2.5 judge; categories Emotions, Paralinguistics, Questions, Foreign words, Syntactic complexity, Complex pronunciation | EN only; 1,645 cases |
| NL style instruction / voice design | InstructTTSEval (HF CaasiHUANG/InstructTTSEval, arXiv 2506.16381) | APS (acoustic-parameter spec, 12 features), DSD (descriptive style directive), RP (role-play); Gemini judge; en+zh | the de-facto report card (Qwen3-TTS, VoxCPM2, VoiceSculptor...) |
| Multilingual instruction following | MINT-Bench (arXiv 2604.17958, ASLP; demo aslp-lab.github.io/MINT-Bench-Demo/) | hierarchical: content consistency + instruction following + perceptual quality, 10 languages | dataset repo link not verified today |
| Voice-style adaptation in spoken LMs | VStyle (HF zhanjun/VStyle, 1,523 items, MIT; arXiv 2509.09716) | LALM-as-judge: textual faithfulness, style adherence, naturalness; acoustic attrs / NL instruction / role-play / implicit empathy | zh + en |
| Fine-grained paralinguistic generation (100+ features) | SpeechParaling-Bench (HF Ruohan2/SpeechParaling-Bench, Apache-2.0; arXiv 2604.20842) | pairwise LALM judge vs fixed baseline; fine-grained control, intra-utterance variation, context-aware adaptation | en/zh, 1,000+ parallel queries |
| Non-verbal tag adherence (laugh/sigh) | nova-bench / NoVA (github.com/ira-rumik/nova-bench, Apache-2.0, 149 prompts, EN) | rendered-at-requested-word rate per listener (silk-ASR, Gemini verifier, ElevenLabs Scribe v2) + % clips with unrequested sounds | vendor-authored (Rumik) but methodology is good: multi-listener, exact placement, false-positive rate |
| Non-verbal (broad taxonomy) | NVV-SuperBench (arXiv 2604.16211, Interspeech 2026; 45 NVV types, en/zh, 15 systems); NV-Bench (HF CharlesNi/NV-Bench, CC-BY-NC-SA, 1,651 utt, 14 NV categories, nvbench.github.io, arXiv 2603.15352) | NV-Bench: PCER (paralinguistic character error rate) + acoustic fidelity (distribution gap to real refs); NVV-SuperBench: controllability, placement, salience | NVTTS paper uses "NV Jaccard" |
| Speaking rate | No standard public benchmark; compute **rate error**: measured syllables (or phones) per second of VAD speech vs requested (or vs ratio for relative controls like 0.8x). Tools: Data-Speech `rate_apply` (phone chars/s, EN g2p), forced alignment (MFA / CTC aligner) for syllable timing; VoXtream2 has a dedicated speaking-rate test set (2603.13518) | MAE in syll/s, % within +-10% of target, monotonicity across 5 levels | For Indic count aksharas/syllables, not IPA chars |
| Pitch | F0 error: PENN or torchcrepe/pyworld F0 mean (semitones re speaker baseline) vs requested; pitch_std for "expressive/monotone" | semitone error; bin-accuracy vs Data-Speech words | Higgs 3 advertises pitch_low ~-3 st / pitch_high ~+2.5 st — use such targets |
| Energy / loudness / whisper | LUFS (pyloudnorm) or RMS dB difference; whisper via voicing ratio (periodicity) or classifier | dB error, whisper detection rate | CosyVoice instruct list includes "as loudly as possible" / "very soft voice" |
| Noise / reverb / quality (caption fidelity) | Brouhaha SNR & C50, SQUIM PESQ/SI-SDR, DNSMOS, UTMOS | bin accuracy vs caption words | reuse the Data-Speech bins |
| Speaker traits (age, gender, accent, voice quality) | Vox-Profile (github.com/tiantiaf0627/vox-profile-release; in VERSA-v2) | trait classifier agreement with caption | accent models weak on Indic accents [NV] |
| Caption <-> audio consistency (any style) | ParaSpeechCLAP (github.com/ajd12342/paraspeechclap, arXiv 2603.28737) as automatic scorer / RL reward | CLAP similarity, attribute classification | Fish S2 instead reuses its rich-transcription ASR as instruction-following reward |
| Indic expressiveness | IndicEmo (Rumik vendor, 100 prompts, 7 langs) — see benchmarks-indic-multilingual.md; Rasa test split + MUSHRA | judge /5; MUSHRA | vendor, unreplicated |
| Content preservation under control | WER/CER (Whisper-large-v3 / IndicConformer), SIM (WavLM-SV) | — | always report alongside control metrics: expressive control often raises WER (e.g. Higgs v2 WER 19.45 on EmergentTTS) |

## Recommended annotation spec (controllable Indic + English streaming voice-agent TTS)
Principle: store MEASUREMENTS (continuous) + DERIVED WORDS (binned) + RENDERED PROMPTS (tags/captions) separately, so the conditioning format can change without re-annotating. Keep bin edges frozen per release (fit per language x gender).

### Per-utterance columns
| Column | Type / values | How to produce (open tools) | Used for |
|---|---|---|---|
| utt_id, speaker_id, source, licence, consent_commercial | str / bool | ingest | legal filter (drop NC for product training) |
| language, script, code_switch_ratio | ISO code; % tokens in 2nd language | IndicLID / fastText LID on text; per-word script detection | multilingual + Hinglish control |
| transcript_raw, transcript_norm | str | human/ASR (IndicConformer, Whisper-large-v3); normaliser | text input |
| transcript_rich | str with inline tags at word positions: `[laugh] [chuckle] [sigh] [breath] [cough] [throat_clear] [um] [uh] [hmm]`, `<B>..</B>` for speech-laugh overlap | NV detector (BEATs/VocalSound-trained or SenseVoice AED) + ASR word timestamps -> insert tags; or rich-transcription audio-LLM (Fish S2 recipe: fine-tuned Qwen3-Omni); human-verify a seed set (NVTTS 3-annotator fusion) | inline-tag conditioning |
| events[] | list of {type, start_s, end_s, word_index, overlaps_speech, confidence} | same as above; `non_verbal_region` style (NVS-38K) | tag placement training + NoVA/NV-Bench-style eval |
| fillers[] / disfluency flags | list of {token, word_index} | ASR with verbatim mode; DisfluencySpeech-style 3-level transcripts (annotated / fillers-kept / clean) | natural agent speech; toggle "clean vs natural" |
| duration_s, speech_duration_s | float | VAD (Silero / Brouhaha) | rate denominators |
| speaking_rate_sps | syllables / s of VAD speech | EN: syllable count via CMUdict/g2p; Indic: akshara/syllable count (indic_nlp_library syllabifier [NV]); also keep Data-Speech `phones_per_s` for comparability | speed control & eval |
| local_rate / pauses[] | per-word durations, pause lengths (ms) | forced alignment (MFA; CTC aligner w/ MMS for Indic [NV]) | pause tags `<pause>`, MAGIC-TTS-style local control |
| f0_mean_hz, f0_std_hz, f0_mean_semitone_rel_speaker | float | PENN (Data-Speech) or torchcrepe/pyworld; speaker baseline = median of speaker | pitch words, pitch control eval |
| energy_lufs, energy_std_db | float | pyloudnorm / RMS | loudness control, whisper/shout |
| voicing_ratio / whisper_flag | float / bool | periodicity from PENN; or classifier | whisper style |
| snr_db, c50_db | float | Brouhaha (Data-Speech) | noise/reverb words; filter |
| pesq, si_sdr, stoi, dnsmos, utmos | float | TorchAudio SQUIM; DNSMOS; UTMOS | quality filter + "very clear audio" words |
| gender, age_bucket | cat | metadata or Vox-Profile / audeering age-gender (check licences) | voice design captions |
| accent / L1 | cat (e.g. Hindi, Tamil, Telugu, Bengali, Indian English, American, British) | metadata; accent classifier (Vox-Profile) — verify on Indic | rumik-style `Hindi accent` descriptor |
| emotion_label | Ekman+neutral (+ agent-relevant: calm, warm/empathetic, apologetic, cheerful, confident, sarcastic) | emotion2vec+ large posteriors -> argmax; calibrate on Rasa gold (22 langs) + human seed; for acted sets keep gold label | emotion tag/prefix |
| emotion_posteriors[] | 9-dim (emotion2vec+) | same | Zonos/IndexTTS-style vector conditioning |
| emotion_intensity | low/med/high (or 0-1) | CREMA-D-style human ratings on seed; proxy = arousal (dim SER) x classifier confidence | "slightly/very" words, emo_alpha |
| valence, arousal, dominance | float | dimensional SER (audeering MSP-dim is CC-BY-NC-SA — research only; train own on MSP-Podcast only if licensed) | intensity + calibration |
| speaking_style / domain | cat: conversational, assistant-command, news, narration, read, customer-service, role-play | source metadata (Rasa `style`: CONV, ALEXA, UMANG, BB, DIGI, NEWS, BOOK, WIKI) + LLM classification of text | style prefix |
| rate_word, pitch_word, monotony_word, noise_word, reverb_word, quality_word | Data-Speech 5-7 level words | metadata_to_text.py with re-fit edges | captions |
| caption_descriptive, caption_short (keywords), caption_masked (partial), caption_native_lang | str | LLM rewrite of attributes (Data-Speech prompt + accent/emotion/age); GLOBE-annotated pattern (text_description / short_captions / masked_captions); RASMALAI-style MT into Hindi/Tamil/...; optionally audio-LLM direct caption (Qwen3-Omni-30B-A3B-Captioner) and reject if it disagrees with measurements | caption conditioning + robustness to under-specified prompts |
| instruct_freeform | str (e.g. "reassuring, a little slower, smile in the voice") | LLM from (transcript + attributes + dialogue context) | Qwen/CosyVoice-style instruct |
| dialogue_context | prev turn text/audio id, role (agent/user), turn position | conversational sources (otoSpeech, AppTek, Rasa CONV) | context-aware prosody |
| label_provenance, label_confidence | per field: human / model@version / measured | pipeline | filtering, active learning |

### Rendering to training inputs (pick per architecture, generate from the columns above)
- Inline-tag LM (Orpheus/Maya1/rumik style, streaming-friendly): `{speaker}: <description="{caption_short or accent+emotion+pace}"> {transcript_rich}` — put style as PREFIX (not svara-style suffix) so the first text chunk already carries it.
- Special-token variant (Higgs 3 style): `<|emotion:{label}|><|prosody:speed_{bin}|> ... <|sfx:laughter|>Haha, ...`.
- Caption model (Parler/Indic Parler): (caption_* randomly chosen among descriptive/short/masked/native-language) + transcript_norm.
- Vector conditioning: emotion_posteriors, speaking_rate_sps, f0_std, energy as continuous inputs with dropout (CFG) so each can be left unspecified.
- Always also train with ~10-20% of prompts stripped (no tags/caption) so the model has a sensible default voice.

### Tool shortlist (open)
Data-Speech (MIT) · PENN · Brouhaha · TorchAudio SQUIM · DNSMOS/UTMOS · emotion2vec+ (FunASR model licence) · SenseVoice-Small (AED + SER) · BEATs NV detector (NVTTS recipe) · MFA / CTC forced aligner · IndicConformer / Whisper-large-v3 · Qwen3-Omni-30B-A3B-Captioner (audio captions) · Vox-Profile (traits) · ParaSpeechCLAP (caption-audio consistency / reward) · Mistral/Llama/Qwen LLM for caption rewriting · IndicTrans2 for caption translation [NV licence].

### Collection priorities (derived from Parts B/C)
1. Base Indic expressive: Rasa (CC-BY, 22 langs, Ekman + command/conversation styles) + IndicVoices-R (CC-BY) -> run the full annotation stack.
2. English expressive + agent: LibriTTS-P, Parler sets, Emilia-YODAS (CC-BY), otoSpeech-280h (CC-BY), AppTek call-center (CC-BY-SA), CREMA-D (ODbL) for intensity.
3. Non-verbals: no permissive Indic NV corpus exists -> record a targeted set (per voice: laugh, chuckle, sigh, breath, hmm/um/uh, "acha"/"haan" backchannels, speech-laughs) with event timestamps; auto-mine events from Rasa CONV / IndicVoices / otoSpeech with a detector and human-verify.
4. Use NC corpora (Expresso, ESD, ParaSpeechCaps, CapSpeech, NVS-38K, NVTTS, Emilia-NV) only for research ablations / evaluation unless legal clears otherwise.
5. Evaluate each control with Part C metrics, in Indic too: emotion accuracy (SER calibrated on Rasa), rate error (syll/s), pitch error (semitones), NoVA-style tag placement + false-positive rate, InstructTTSEval/MINT-Bench for captions.
