# How people actually build Hinglish TTS: datasets, script conventions, training

Researched 2026-09-25. Conventions: **A** = mixed script (Devanagari Hindi + Latin English), **B** = all Devanagari (English transliterated), **C** = all romanized.
Every quote below was fetched from a public endpoint unless marked UNVERIFIED.

**TL;DR:** Public Hinglish speech data is A (MUCS) or B-with-Latin-glosses (IndicVoices). Models that really do Hinglish were trained on A. The vendors that document it (Sarvam, Smallest, Gnani) ask for A, and Cartesia accepts C as well. **Recommendation: canonical A with a fixed loanword lexicon, plus an auto-derived C column** (see Synthesis at the end).

## Part 1: Real transcripts from datasets

### 1.1 MUCS 2021 Hindi-English (OpenSLR-104), HF mirror `dianavdavidson/MUCS-Hinglish`: **Convention A (with leakage into B)**
Source: datasets-server first-rows, train + test splits (fetched 2026-09-25). Columns: `transcript, ratio_english_words, ratio_hindi_words, english_words, count_english_words, count_dev_words, ratio_english_words_range` (the mirror adds per-row English-ratio stats, which is handy for filtering by code-mix density).
Actual rows:
- train `100051_..._0000`: "दोस्तों bash में nested और multilevel if statement के spoken tutorial में आपका स्वागत है"
- train `..._0005`: "इस tutorial के अनुसरण के लिए आपको लिनक्स operating system से परिचित होना चाहिए"
- train `..._0006`: "यदि नहीं तो सम्बंधित tutorials के लिए कृपया हमारी website पर जाएँ"
- test `103085_..._0002`: "यहाँ हम अपने ऑपरेटिंग सिस्टम के रूप में gnu/linux और लिबरऑफिस वर्जन 334 का उपयोग कर रहे हैं"
- test `..._0006`: "जैसे कि आप देख सकते हैं workspace में 5 tabs हैं जिन्हें view buttons कहते हैं"
- test `..._0007`: "फिलहाल normal टैब चुनित हैं"
Observations: English words are mostly Latin, lowercase, no punctuation, digits kept as digits ("5", "334"). BUT the same speaker/file mixes conventions: "operating system" (Latin) in one row vs "ऑपरेटिंग सिस्टम" (Devanagari) in another; "tabs" vs "टैब"; "लिनक्स", "लिबरऑफिस". So the transcripts are A-dominant but not consistent: loanwords that the original Spoken-Tutorial Hindi script-writers already wrote in Devanagari stay in Devanagari. Domain: read-speech technical tutorials (Spoken Tutorial project), ~90 h train + 5 h test (from earlier notes; OpenSLR-104).

### 1.2 `agarwalayushi/hinglish` (aggregate, 815,171 clips, "2,264+ h", 6,304 speakers): **A for code-mixed rows, `<hi-en>` prefix tag**
Card: "Transcripts normalised to Unicode NFC; language tags added (`<hi-en>` for code-switched utterances)". Schema `source, text, audio, quality, duration`. 521,028 of the 815,171 clips come from Spoken-Tutorial (NPTEL); rest Kathbath, IndicTTS, ujs/hinglish-compressed (25,378), Common Voice hi, Mann Ki Baat hi+en, Shekharmeena single-speaker sets, Orpheus Indian-English sets.
Actual first rows (they are the MUCS/Spoken-Tutorial clips concatenated into ~9-13 s chunks, same speaker):
- "<hi-en> दोस्तों bash में nested और multilevel if statement के spoken tutorial में आपका स्वागत है इस tutorial में हम निम्न के बारे में सीखेंगे"
- "<hi-en> यदि कंडीशन 2 true है तो statement 1 निष्पादित किया जाएगा जिसका मतलब है केवल जब conditions 1 और 2 दोनों true हैं that statement 1 निष्पादित किया जायेगा"
- "<hi-en> यह शीबैंग line है variable name को value anusha नियुक्त की गयी है variable password को value abc123 नियुक्त की गयी है"
- "<hi-en> read command मानक input से data की एक line को पढ़ता है hyphen p flag prompt को दिखाता है hyphen p के बाद enter name यह string terminal पर दिखाया जायेगा"
Note the inconsistency again: "कंडीशन 2" and "condition 2" in consecutive lines. The tag is a single utterance-level prefix, not per-word. First rows are dominated by technical read speech, not conversational.

### 1.3 `HumynLabs/e-commerce-customersupport-hinglish-audio`: **C (romanized), but just ONE sentence**
Card: "Text spoken by all participants: 'Mera order abhi tak nahi aaya, uska tracking kar sakte hain? Kal tak aana tha, mujhe lagta hai kahin kho gaya. Please update dein.'" Audio-only repo (loose .wav files named by participant, e.g. "1 - Ayush Sahu.wav"), n<1K, task tag audio-classification (emotion). Useless for TTS text convention except as evidence that non-ASR vendors write Hinglish prompts romanized.

### 1.4 IndicVoices Hindi (`ai4bharat/IndicVoices`): official columns are **B**, with Latin glosses in brackets; community derivative converts to **A**
`ai4bharat/IndicVoices` and `ai4bharat/Spoken-Tutorial`: datasets-server returns "not accessible without authentication (private or gated)" -> **gated, not readable** directly. Read via the public derivative `dianavdavidson/indic-voices-hinglish-nospeakeroverlap-spon3.3-acronyms-fixed2` (293,821 train rows; it keeps the original IndicVoices columns `verbatim, normalized, unsanitized_verbatim, unsanitized_normalized` and adds `sanitized_no_latin, hinglish_mixed_scripts, hinglish_mixed_script_lowercase, english_words, ratio_english_words, ...`). Real rows (datasets-server /rows, offset 0):
| column | row 1 (Conversation) | row 2 (Conversation) |
|---|---|---|
| `verbatim` (official) | खाना भी होटल भी अच्छा है ... इधर मार्केट भी अच्छा है | अरे यार तो आपका टिकट उकट भी कटाना पड़ेगा ... कि रिजर्वेसन ओसन कराए हैं |
| `unsanitized_normalized` (official) | खाना भी होटल [Hotel] भी अच्छा है ... इधर मार्केट [Market] भी अच्छा है | ... आपका टिकट [Ticket]-उकट भी कटाना पड़ेगा ... रिजर्वेसन [Reservation]-ओसन कराए हैं <Persistent-noise-end> |
| `hinglish_mixed_scripts` (derived) | खाना भी Hotel भी अच्छा है ... इधर Market भी अच्छा है | अरे यार तो आपका Ticket -उकट भी कटाना पड़ेगा ... कि Reservation -ओसन कराए हैं |
More: verbatim "अच्छा रेलवे इस्टेसन जाना है" -> unsanitized_normalized "अच्छा रेलवे [Railway] इस्टेसन [Station] जाना है" -> derived "अच्छा Railway Station जाना है"; "पन्द्रह किलोमीटर [Kilometre] ... मैनेज [Manage] कर लिया".
Key points:
- IndicVoices' native convention is **B**: annotators write English words in Devanagari *as pronounced* (even dialectal "इस्टेसन" for station, "रिजर्वेसन"), and add the canonical English spelling in `[brackets]` in the unsanitized/normalized column. So the official data carries both B and a recoverable A.
- Transcribers bracket not only English but proper nouns/place names: "चीन [china] ... मयन्मार [Myanmar] ... भूटान [bhutan]", "ढाका [dhaka] इस्लामाबाद [Islamabad] पेरिश [paris]". The derived `hinglish_mixed_scripts` naively swaps them all ("dhaka Islamabad paris"), so bracket-swap A-conversion over-romanizes names. Capitalisation of the bracketed words is inconsistent.
- Echo-reduplication ("टिकट-उकट", "रिजर्वेसन-ओसन") survives as "Ticket -उकट" in A: a real Hinglish prosodic pattern that A cannot write cleanly.
- For TTS, the B verbatim column encodes *how the speaker actually pronounced* the English word (Indian accent); A loses that and relies on the model.

### 1.5 `ujs/hinglish-compressed` (and `ujs/hinglish`): **A** - it is just MUCS again
first-rows: `{'path': 'train/100051_GigsEKRBMhvNwolC_0000.wav', 'sentence': 'दोस्तों bash में nested और multilevel if statement के spoken tutorial में आपका स्वागत है'}` - identical segment IDs to MUCS. So MUCS/Spoken-Tutorial is re-uploaded under at least 4 names (dianavdavidson/MUCS-*, ujs/hinglish*, inside agarwalayushi/hinglish). Don't double-count it.

### 1.6 `ketav/hinglish-tts-data` (2026-03): a TTS project that went **C (fully romanized)**
No README (card "Entry not found"). File tree: `Hindi_fem_mono.zip` (3.3 GB), `Hindi_male_mono.zip`, `hindi_female_english.zip`, `hindi_male_english.zip` (the IIT Madras IndicTTS layout: Hindi speakers' Hindi + English recordings), `romanized_transcripts_hindimale.zip` (1.1 MB), NeMo `FastPitch_Checkpoints/fastpitch_bilingual_best.nemo`, `HiFiGAN_Checkpoints/hifigan_bilingual_*.nemo`, plus NeMo `cmudict-0.7b_nv22.10`. I downloaded the romanized zip; real lines from `hindi_male_romanized.json` / `metadata_ljspeech.csv`:
- "khitabi jeet mein federer ko do ghante minute ka waqt laga ."
- "mele mein lagi mithaiyion aur khilaunon ki dukaanen bachon ke liye aakarshan ka kendra tha ."
- "yahan prastut , maandna bhitti chitron ka sanchayan , unke dwara kiye gaye , photography dastaavezkaran ka ek namoona hai ."
- "maine jigyasavash , giraffe ki bhaanti gardan oonchi kar dekhne ka prayatn kiya ."
English side (`english_male.json`, same speaker): "He tried to fulfill their every wish."
Interpretation (inferred from files, not documented): the author romanized IndicTTS Hindi transcripts (ad-hoc, WhatsApp-style: "mein", "hoon", "aakarshan") so a single Latin-script FastPitch + CMUdict frontend could cover Hindi and English. Same author published `ketav/chatterbox-turbo-hinglish` (romanized, see earlier notes). This is the "C because my base model's tokenizer/frontend is English-only" pattern.

### 1.7 Other Hinglish sets found by HF search (search=hinglish, 2026-09-25)
- `HumynLabs/banking-customersupport-hinglish-audio`, `HumynLabs/airline-customersupport-Hinglish-audio`: same one-prompt, audio-only format as 1.3 (not re-inspected).
- `ysangam/Indian_Cyber_Scam_PhoneCall_Hinglish_Dataset` (text + label; `language_style: hinglish`): **C**, e.g. "Ji namaskar Aapka KYC pending hai. Account 2 ghante mein block ho jayega. OTP share kijiye." / "Namaste ma'am Project ka review meeting kal 4 baje hai kya?" (synthetic LLM-style text, no audio in first rows).
- `hinglish-asr-dataset/hinglish-asr`, `manishkumar2101114/Rajesh-shunyalabs-8k-hinglish`: audio-only in the viewer, no transcript column visible.
- `addyo07/noisy-hinglish-asr`: first rows are plain English YouTube ("To go out into that field and exchange your laundry.").
- `lingamvamshikrishnareddy/octopus-tts-hinglish`, `Shekharmeena/hinglish-test-tts`, `abhishek-040010/smart-turn-hinglish-val`: gated / 401, not readable.
- `ai4bharat/Rasa` (expressive TTS dataset, Hindi included): **gated, not readable** (README also behind login). Whether Rasa Hindi text contains English words and how they are written: UNVERIFIED.
- Text-only (for normalisation/transliteration; brief): `festvox/cmu_hinglish_dog` (CMU Hinglish Document-grounded conversations, romanized C), `findnitai/english-to-hinglish`, `rvv-karma/English-Hinglish(-TOP)`, `Abhishekcr448/Hinglish-Everyday-Conversations-1M`, `codebyam/Hinglish-Hindi-Transliteration-Dataset`, `IB-Emper/hinglish-translit-sarvam`, `bingbangboom/adaption-hinglish-transliterate-dataset`. The text-side Hinglish world (chat, LLM instruct sets) is overwhelmingly **C**; the speech-side (ASR corpora from institutions) is **A or B**.


## Part 2 findings (model cards, fetched 2026-09-25 via huggingface.co/<repo>/raw/main/README.md)

### 2.1 Indus-Labs/indus-pocket-tts (created 2026-09-25): **A (mixed script), explicitly; romanized does NOT work**
- Base: `kyutai/pocket-tts`; "A 6-layer model distilled from a 24-layer finetune". 110M params, one female voice (Inaya), 24 kHz, CC-BY-4.0.
- Data: "finetuned on about 90 hours of Hindi and Hinglish customer-service speech in a single voice" (source not named).
- Tokenizer: "a new 4,000-token SentencePiece tokenizer for Devanagari and Latin text".
- Every sample input is convention A: "नमस्ते! आपका payment successful हो गया है।", "मैं आपको हमारे एजेंट से connect कर रही हूँ कृपया लाइन पर बने रहिए", "आपका OTP 4821 है, इसे किसी के साथ शेयर न करें।". Note it is itself inconsistent: "एजेंट", "शेयर", "ऑर्डर नंबर" in Devanagari alongside "connect", "payment successful" in Latin, which suggests the transcripts had both, like MUCS.
- Romanized: "**Script.** Hindi words are expected in Devanagari; romanised Hindi ('aap kaise hain') is read as English."
- Numbers: "Lines whose audio said the number in English while the text said it in Hindi were dropped — about a third of them" then ~0.8 h number-focused speech added; `ID_DIGITS=en` switch for reading identifiers in English. (Lesson: in Hinglish speech, numbers are the biggest text/audio mismatch.)
- Results: Whisper-large-v3 char-match 0.83, UTMOS 4.20 on 20 lines; 51 ms first audio on 1 CPU thread (int8).

### 2.2 saryps-labs/pocket-tts-hindi (2026-09-02): Hindi only (Devanagari), trained from scratch on IndicVoices + Kathbath
- Base: Pocket TTS architecture, "a 24-layer Hindi teacher was trained from scratch, then distilled into a six-layer student"; 109.5M params.
- Data: 469,795 utts / 932.11 h = IndicVoices Hindi 803.31 h + Kathbath Hindi 128.81 h; "filtered, normalized, and aligned with a Hindi wav2vec2 CTC aligner". Which IndicVoices column was used is not stated (the "Hindi SentencePiece, 4,000 tokens" tokenizer + Hindi CTC aligner suggests the Devanagari-only verbatim/normalized columns, i.e. **B**; inference).
- "Hindi only; code-switching and English words were not systematically tested." Results: WER 23.28% / CER 11.54% (Whisper-v3), SIM 0.93, UTMOS 3.12.

### 2.3 Gated Orpheus / other repos: gated, not readable
`Aman-ray/orpheus-3b-hinglish-stage1` (created 2026-06-17), `canopylabs/3b-hi-ft-research_release` (2025-04-08), `rudraPtGenAi/Orpheus-3B-Hindi-syspin-Smart` (2025-12-03), `bodhan-ai/indic-speak` (2026-08-31): README returns "Access ... is restricted" -> **gated, not readable**. `traromal/Hindi_Orpheus_3B_TTS` README is literally "test" (no info).

- Metadata still public for gated repos (HF API `cardData`/tags): `Aman-ray/orpheus-3b-hinglish-stage1` = PEFT LoRA on `unsloth/orpheus-3b-0.1-ft` (the English Orpheus, not the Hindi one), Apache-2.0, ships own `tokenizer.json`; data and script UNVERIFIED. `canopylabs/3b-hi-ft-research_release` = fine-tune of `canopylabs/orpheus-3b-0.1-pretrained`, language `hi`. `rudraPtGenAi/Orpheus-3B-Hindi-syspin-Smart` = Unsloth LoRA on `canopylabs/3b-hi-pretrain-research_release` (name implies SYSPIN Hindi data; UNVERIFIED). `bodhan-ai/indic-speak` = full fine-tune of `meta-llama/Llama-3.2-3B`, 22 Indic langs + en, tags `code-switching`, `code-mixing`, `stem`, `education`, ships `token_contract.md` and a Vocos vocoder; custom "Indic Open Model License"; script convention UNVERIFIED.

### 2.4 CoriolisTechnologies/orpheus-3b-tts-hindi (2026-08-06): Devanagari Hindi; Hinglish data from agarwalayushi/hinglish (so A-with-tags)
- Base `unsloth/orpheus-3b-0.1-ft` (English Orpheus, Llama-3.2 BPE, no tokenizer change stated), LoRA, 3-stage SFT: "Stage 1 (Pronunciation SFT): Teaches Devanagari script reading", Stage 2 `[Speaker: Name]`, Stage 3 `[Speaker: Name] [Tone: Emotion]`.
- Data: Rasa 10,250 samples/~18.6 h; Kathbath 9,000/~12.1 h; "Hinglish Corpus: (12,144 samples / ~22.1 hrs)" (card `datasets:` lists `agarwalayushi/hinglish`, whose code-mixed rows are A with `<hi-en>` prefix, see 1.2). ~53 h total.
- Inference example is pure Devanagari ("इस कूरियर सर्विस की गुणवत्ता बहुत बेहतरीन है!", note "कूरियर सर्विस" = English loanwords in Devanagari). Results: WER 0.309, CER 0.154 (Whisper), speaker SIM 0.70. No romanized-input claim.

### 2.5 Qwen3-TTS Hindi fine-tunes: all **Devanagari; IndicVoices-R text is B**
- `akashicmarga/qwen3-tts-hindi-lora` (2026-03-29): base `mlx-community/Qwen3-TTS-12Hz-0.6B-Base-8bit`, LoRA r=8, "~1900 Hindi speech samples (IndicVoices-R, CC-BY-4.0)", 10 epochs, MLX; no tokenizer change ("`lang_code: auto` (nothink prefix — no dedicated Hindi token)"; Qwen BPE already covers Devanagari). "The base Qwen3-TTS model was pretrained on 10 languages ... but not Hindi."
- `akashicmarga/qwen3-tts-hindi-lora-grpo` (2026-06-16): GRPO on top, reward `1 − min(1, CER)` via whisper-large-v3-turbo, 863 IndicVoices-R "Read" prompts, 400 steps; CER 0.205 -> 0.183. **Its held-out prompts show IndicVoices-R's convention for English words is B (Devanagari transliteration, acronyms spelled out):** "फ़्रेशो सिग्नेचर हैंडमेड स्पिनच लवाश की कीमत एम आर पी से अधिक क्यों", "फ़ोन नंबर … के लिए टीकाकरण प्रमाणपत्र डाउनलोड करने के लिए ओ टी पी …", "मेरा ट्विटर नोटिफिकेशन चेक करें". Those were among the worst SFT cases (CER 1.63, 1.03, 0.61) -> transliterated English is hard for a small LoRA'd model.
- `littleFishhhh/Qwen3-TTS-12Hz-0.6B-Hindi-SFT-Merged` (2026-09-13): just the above LoRA merged into `Qwen/Qwen3-TTS-12Hz-0.6B-Base`.

- `saumilyajj/Qwen3-TTS-12Hz-1.7B-Base-hindi-ft` (2026-03-14): base `Qwen/Qwen3-TTS-12Hz-1.7B-Base`; "Optional fine-tuning on IndicTTS-Hindi + English replay data" with `hindi_ratio`/`replay_ratio` in config (replay to avoid forgetting English). Hours not stated. Examples pure Devanagari ("नमस्ते, यह हिंदी में एक परीक्षण है।"). No Hinglish claim.

### 2.6 chandrashekars/VoxCPM2-Indic-LoRA (2026-04-21): Devanagari, IndicVoices-R Hindi (so B for loanwords)
Base `openbmb/VoxCPM2`, LoRA r=32, 5 epochs, lr 1e-4, "Datasets: SPRINGLab/IndicVoices-R_Hindi". Hours not stated. Usage example is **A**: "नमस्ते, यह VoxCPM2 है।" (Latin brand name inside Devanagari), relying on the base model's English.

### 2.7 Tharshan/indicf5_hindi-english_code_switch (2026-09-21): **A**, trained on MUCS (OpenSLR-104) - the clearest public A-vs-B experiment
- Base `ai4bharat/IndicF5` (F5-TTS DiT 0.3B). "Adapter / QLoRA, backbone frozen", 20 epochs, 2x T4 ~10 h, **"Vocab 2546, unchanged"** (character vocab; Latin letters already present). Data: OpenSLR-104 Hindi-English (~90 h, convention A as shown in 1.1).
- Input is A: "मैं आज office जा रहा हूँ, morning में एक important meeting है।"
- Base IndicF5 on Latin-script English words "produces nonsense": "मैं आज **अफे** जा रहा हूँ **ओडे** में एक **टहौर का निये** है" (IndicF5 was trained on Devanagari-only Indic TTS data, so Latin characters were effectively untrained). After fine-tune on MUCS: "मैं आज **ओफिस** जा रहा हूँ, **मॉर्णिंग** में एक **इंपोर्टेंट मीटिंग** है ... **टीम** के साथ **नी प्रोजेक्ट डिस्कस**". Pure Hindi unchanged (CER 0 -> 0). Pure English improved but unreliable (CER 0.725 -> 0.209).
- Evaluation caveat quoted: "CER ... On code-switched text it **ranks the two models backwards**: Whisper writes correctly-pronounced English in the local script (*morning* → मॉर्णिंग), so every correct English word scores as several character errors. Read the transcripts instead." (Relevant: for A-convention eval, normalise ASR output to a common script before CER.)
- Transfer: "Trained on Hindi-English only ... yet the English rendering improves in all eight" other Indic languages -> "The capability appears to be script-level". So ~90 h of A-script code-mixed read speech taught a model to read Latin-script English inside Indic text.

### 2.8 kenpath/svara-tts-v1 (2025-10-26): Devanagari (native scripts), "code-switch aware"
Base `canopylabs/3b-hi-ft-research_release` (Orpheus Hindi), LoRA. "Trained on **2000+ hours** of open, high-quality speech from **SYSPIN**, **RASA**, **IndicTTS**, and **SPICOR**, covering **~50 speakers** ... across **19 languages**" (18 Indic + Indian English). Prompt example Devanagari: "आज... सच में अच्छी खबर है — शाम को मिलते हैं! <happy>". Limitations: "**Code-mixing:** common patterns work; it's not a deterministic rules engine." No explicit script guidance for English words; none of the listed corpora is a code-mixed corpus (SYSPIN/IndicTTS/Rasa are read studio speech with mostly native-script text), so Hinglish ability comes from having Indian English (SPICOR) + Hindi in one model.

### 2.9 maya-research/veena (2025): **A** in examples; proprietary data; romanized not mentioned
3B Llama-style AR -> SNAC 24 kHz; LoRA r=192 attn / 96 FFN with `modules_to_save: ["embed_tokens"]` (no new text tokens; Llama-3 BPE). Data: "proprietary ... 15,000+ utterances per speaker (60,000+ total)", 4 professional voice artists, "Native Hindi and English utterances with code-mixed support". Code-mixed example is A: "मैं तो पूरा presentation prepare कर चुका हूं! कल रात को ही मैंने पूरा code base चेक किया।" (note "चेक" in Devanagari next to Latin "code base": the same mixed-inside-A inconsistency again). Claimed MOS 4.2, "Intelligibility 98%".

### 2.10 rumik-ai/rumik-oss-1 (2026-09-06): claims native + romanized + code-switched; **HOW romanized works is not documented**
- Base: Cohere `CohereLabs/tiny-aya-fire` LLM (multilingual tokenizer, Latin + Indic scripts natively) + Mimi codec, llama-mimi flattened 8-codebook formulation; 3B; CC-BY-NC-4.0 (non-commercial).
- Card: "22 indic languages in their native scripts and romanized forms, plus english, with support for single-language and code-switched synthesis." Base card: "accepts native-script, romanized, or code-switched text". "trained on **fewer than 70,000 hours**"; curriculum "from english speech generation to indic-language continuation and named-speaker adaptation".
- Data (blog rumik.ai/research/rumik-oss via WebFetch): Emilia English ~40,000 h; IndicVoices 7,348 h; IndicVoices-R 1,704 h; Rasa ~1,145 h; plus "remaining quality proprietary audio" for style/accent. None of those public sets is romanized, so the romanized capability must come from synthetic transliteration of transcripts, the proprietary data, or the LLM backbone's own romanized-Hindi knowledge. **Mechanism UNVERIFIED** (the blog "does not explain"; technical report "coming soon"; training recipe unreleased).
- Every published sample (samples/showcase/manifest.json) is **A**: "आज की meeting में सबको हमारा idea पसंद आया। I was so nervous, लेकिन तुमने कहा था ना, बस दिल से बोलो। <chuckle> अब coffee मेरी तरफ़ से, और cake तुम्हारी तरफ़ से!" (Telugu analog: "మన కొత్త demo సిద్ధంగా ఉంది. You can choose a voice..."). No romanized sample is shown.
- Eval: WER/CER with IndicConformer RNNT across 15 languages; IndicEmo code-switched expressiveness benchmark (100 prompts mixing 2-5 languages): rumik 2.92/5 vs Gemini 3.1 Flash TTS 4.58, Cartesia Sonic 3.5 2.32, ElevenLabs v3 2.16.

### 2.11 dheeyantra/dhee-pravega-tts v5 (2026-09-21): native script; code-mixed untested
Base `FunAudioLLM/Fun-CosyVoice3-0.5B-2512`; fine-tuned LM + flow; "unchanged from base: vocoder, speech tokenizer, speaker encoder, text encoder" (so no tokenizer change; CosyVoice3's BPE covers Devanagari). Data includes IIT-Madras Indic TTS (hours not stated). Hindi CER 0.143 (n=4). Limitations: "does not yet include ... long-form/code-mixed testing." Research-only licence.

### 2.12 ketav/chatterbox-turbo-hinglish (2026-03-19): **C (fully romanized), documented pipeline** - the reference C recipe
- Base `ResembleAI/chatterbox-turbo` (350M, GPT-2 backbone). "Hindi text is written in **romanized form** (Latin script), not Devanagari. This allows the GPT-2 BPE tokenizer to handle it natively without any vocabulary extension." Vocab 50,276 unchanged.
- Data: "**14,085 samples** (~20.4 hours) from a single male Hindi/English speaker; 7,320 Hindi samples (romanized via IndicXlit + loanword dictionary); 6,765 English samples" (matches the IndicTTS-Hindi-male files in `ketav/hinglish-tts-data`, 1.6).
- Text pipeline (verbatim): "1. Indic Normalize (DevanagariNormalizer) 2. English loanword replacement (23,019 entry dictionary) 3. IndicXlit transliteration cache (235,973 entries) 4. Lowercase + standardize romanization (62 rules)". Romanization table: है->hai, में->mein, यह->yeh, वो->voh, नहीं->nahi, क्योंकि->kyonki. The loanword dictionary step maps Devanagari English loanwords back to English spelling (e.g. "photography", "giraffe" in the transcripts), i.e. B->C conversion for English words.
- 100 epochs, RTX 3090, ~14 h. "Only handles **romanized** Hindi text, not Devanagari script". No eval numbers. Hinglish claim is example-only ("mujhe lagta hai ki yeh project bahut successful hoga"); training data contained no genuinely code-mixed utterances (Hindi-only + English-only lines).

### 2.13 Other Hinglish TTS models found on HF (search=hinglish, 2026-09-25)
| model | base | data | script of training text / input | notes |
|---|---|---|---|---|
| `Saravananravi/indicf5-hinglish` (2026-04-24) | ai4bharat/IndicF5 | OpenSLR-104 (MUCS), 32,990 steps | **A**: `model.generate("मैं आज office जा रहा हूँ")` | no metrics |
| `SwarajSolanke-turtle/F5-TTS-Hinglish` (2026-06-02) | SPRINGLab/F5-Hindi-24KHz (151M) | `ujs/hinglish` = OpenSLR-104 (A), 10 epochs, lr 1e-5 | training data is A, **but the usage example is C**: `ref_text="yaar kya scene hai"`, `gen_text="aaj ki meeting cancel ho gayi, let's go for lunch"` | contradiction; romanized input on an A-trained char model is unlikely to work well (UNVERIFIED, no metrics) |
| `harrrshall/xtts-hinglish-265m` (2026-06-25) | coqui/XTTS-v2, GPT distilled 30->16 layers, RFT + DPO | not stated | **A** with `language="hi"`: "मैंने आज ek नया project start किया है and यह बहुत interesting लग रहा है" (note stray romanized "ek") | reward = "English-word ASR recall" (whisper-en) to recover code-switch accent; UTMOS delta −0.03 vs 443M teacher |
| `akh-mysterio/veena-hinglish` (2026-04-12) | maya-research/Veena, LoRA merged | `akh99/indictts-hinglish` (gated, 401): "IndicTTS Hindi corpus converted to Hinglish using LLM transliteration" | **C**: example "Aaj mausam bohot acha hai, chalo bahar chalte hain!" | MOS base 4.12 -> 4.66 "on Hinglish evaluation set" (protocol not given). Second example of B/Devanagari corpus -> romanized via transliteration |
| `snorbyte/snorTTS-Indic-v0` (2025-07-09) | canopylabs/3b-hi-pretrain-research_release (Llama-3.2-3B + SNAC) | `snorbyte/indic-tts-sample-snac-encoded` (gated) + blog (JS page, not readable) | UNVERIFIED | lists "Code Switching" capability; many community fine-tunes named "*-hinglish" (`sanchitcloud16/snorTTS-munni-hinglish`, `snorTTS-vaarti-hinglish`, `snorTTS-roopa-*-hinglish`) with empty Unsloth cards |
| `manish92596/kenTTS-Hinglish-Female-1500-wtw` (2026-01-21) | kenpath/svara-tts-v1 | not stated (empty Unsloth card) | UNVERIFIED | name suggests 1,500 samples |
Also: `dianavdavidson/mms-1b-all_..._hinglish_mixed_scripts_...` are **ASR** models trained on the A-converted IndicVoices column (`hinglish_mixed_scripts`), i.e. the dataset in 1.4 exists to train ASR that emits A.


## Part 3 findings: papers and technical writing

### 3.1 Joshi & Garera, "Code-Mixed Text to Speech Synthesis under Low-Resource Constraints", SPECOM 2023, arXiv 2312.01103 (Flipkart): **B (single Devanagari script via transliteration)**
Abstract: "Code-mixed TTS is also relevant in these applications since the product names are commonly described in English while the surrounding text is in a regional language." Method (WebFetch summary of abstract): separate monolingual Hindi and English datasets; English Roman-script text transliterated to Devanagari to make one all-Devanagari corpus; Tacotron2 + WaveGlow; works on code-mixed test data without code-mixed training examples; speaker adaptation with ~3 h; CMOS +0.02 vs Google TTS. https://arxiv.org/abs/2312.01103

### 3.2 Harshal Singh, "How I Built an Open-Source Hinglish TTS" (2026, harrrshall.github.io/hinglish-tts, GitHub harrrshall/hinglish-tts): inference-time **normalise everything to B**
No training: patches IndicF5 inference + "a 14-line preprocessing wrapper". IndicF5 was "trained on Indic-script audio with Devanagari text inputs"; romanized input converted with IndicXlit ("`kal` → `कल`. `office` → `ऑफिस`"); English loanwords get "fixed canonical Devanagari forms" via a 36-entry lookup. Failure modes quoted: "The embedding matrix has entries for every Unicode character, including A to Z. But those entries were never trained on meaningful data." and IndicXlit errors on function words: "mai" -> "माई" instead of "मैं". Also a duration bug from UTF-8 byte counting (Devanagari ~3 bytes/char vs ASCII 1). Claims 4.70/5 intelligibility on 30 sentences across pure Devanagari / pure Roman / mixed / English-with-Indian-names. (Same author later released the A-script XTTS model in 2.13.)

### 3.3 Sitaram, Rallabandi, Rijhwani, Black, "Experiments with Cross-lingual Systems for Synthesis of Code-Mixed Text", SSW9 2016 (Microsoft Research India + CMU) [+ Sitaram & Black, "Speech Synthesis of Code-Mixed Text", LREC 2016]: input **C** (romanized social media) -> converted to **A** internally -> Hindi phone set
PDF read directly (microsoft.com/en-us/research/wp-content/uploads/2016/08/ssw9_codemix_submit.pdf). Pipeline quoted: "We identified the language of each word ... Once the languages were identified, we transliterated the Hindi words into Devanagari using the transliteration model. Then, we ran the words through their respective frontends (Hindi for the Devanagari words, English for the Romanized words) and mapped phonemes to the target language's frontend." Transliteration: "a decision-tree based model trained on a few hundred Romanized Hindi-Devanagari pairs". Cites a corpus where "40% of the Hindi words in the corpus were written in Romanized script". Word-level LID accuracy on romanized Hinglish: dictionary 66% (69% after spelling normalisation) vs MaxEnt 78% (89% normalised). Listener preference for Hindi as matrix language: Hindi 79% vs English 17% (10 bilingual Turkers x 10 sentences). Takeaway: romanized input needs LID + spelling normalisation + transliteration, and LID alone was only ~89% accurate even after normalisation.

### 3.4 IIT Madras Indic TTS database + Unified Parser / Common Label Set (CLS)
- Unified Parser (Baby et al., "A Unified Parser for Developing Indian Language Text to Speech Synthesizers", TSD 2016, https://www.iitm.ac.in/donlab/indictts/unified): rule-based G2P that "takes a UTF-8 word as input, recognises the script based on the Unicode range, and applies relevant language-specific rules to output the constituent phones in terms of CLS" (search-result summary). CLS maps similar phones across 13 Indian languages to shared labels. English words in Latin script are outside the parser (it is script-driven), so CLS-based systems either transliterate English to Devanagari (B) or run a separate English G2P and map to CLS.
- IndicTTS corpus: per-language male + female speakers recording native-language and English utterances (the `ketav/hinglish-tts-data` layout in 1.6 mirrors this). Search summary says it includes "code-switched utterances with a female speaker speaking Hindi and English" (UNVERIFIED from primary source).
- 2.12 and 2.13 show community projects converting IndicTTS Hindi to C via IndicXlit or an LLM; Joshi & Garera (3.1) went the other way to B.

### 3.5 LIMMITS challenges (SYSPIN, IISc): no code-mixing track found
LIMMITS'23 (ICASSP 2023): Marathi, Hindi, Telugu multi-speaker. LIMMITS'24: adds Bengali, Chhattisgarhi, English, Kannada (7 langs, 14 speakers, "320 hours" new data), voice cloning. LIMMITS'25 (sites.google.com/view/limmits25): "Multilingual streaming TTS with neural codecs for Indian languages"; Indian English 80 h, Kannada 80 h, Gujarati 40 h, Bhojpuri 80 h. The pages fetched mention no code-mixed task or code-mixed evaluation. SYSPIN text is native-script read speech (used by svara-tts, 2.8).

### 3.6 AI4Bharat IndicVoices (Javed et al., ACL Findings 2024, arXiv 2403.01926) + IndicVoices-R (NeurIPS 2024 D&B): the transcription guideline that produces **B + [Latin glosses]**
Read from the arXiv PDF appendix (Devanagari glyphs were lost in pdftotext; the Latin parts are exact):
- "Rules for dealing with loan words: 1. If common words borrowed from english or english named entities such as proper nouns, places, brands, food, month/day names, etc are present in isolation without any inflection (-ein, -ne, -ka, etc), then add the english spelling in brackets, while leaving the original transcript as verbatim." Examples: "amjon (...) -> (...) [amazon] (note that the (...) spelling has not been corrected from 'amjon' to 'amazon' but the correct english spelling has been added in brackets [])", "aktubar -> [october]", "ooder -> [order]", "fusT -> [First]", "kilogram -> [kilogram]".
- Acronyms: "If acronyms are spoken word by word (in English) then always write it with a space. E.g.: NRI -> N R I ([N] [R] [I])"; spoken-as-word acronyms stay whole ("ASAP", "BhaJPa").
- Numbers: "If numbers ... are uttered in English then represent them exactly as it is in the target transcription language. E.g.: kilogram ([kilogram]), kg (.[k] .[g]), first ([first])" -> English-spoken numbers are written in Devanagari as spoken, not as digits.
- "Don't change during Level-2: Borrowed words with native suffixes ... should be written as it is ... calendar-on should not be written as calendar ... Friendo should not be written as friends". Reduplication gets a hyphen ("chai vai").
- Collection deliberately elicits code-mixing: MASSIVE prompts translated with "colloquial translation which contains code-mixing"; digital-payments prompts with "code-mixing to integrate everyday banking terminology in English".
- So: IndicVoices Hindi text = Devanagari-as-pronounced (**B**) with the canonical English spelling recoverable from `[...]` for *uninflected* loanwords only; inflected loanwords ("calendar-on") stay Devanagari with no gloss. That is exactly what the rows in 1.4 show.
- IndicVoices-R (1,704 h, 10,496 speakers, 22 langs; TTS-grade subset): their VoiceCraft fine-tune extended an English grapheme tokenizer "from 100 tokens to 1089 tokens pooled across all 22 languages" and "chose graphemes over phonemes ... due to the lack of phonemizers for all Indian languages." No code-mixed TTS evaluation found in the paper text (grep for code-mix/code-switch: none).

### 3.7 Other writing found (brief)
- "Enhancing Code-switched Text-to-Speech Synthesis Capability in Large Language Models with only Monolingual Corpora", arXiv 2409.10969 (ASRU 2025 per search snippet): language pair not verified (likely zh-en); relevant only as "monolingual data -> code-switched LLM-TTS" method. UNVERIFIED details.
- "Phrase-Localized Language-Contrastive Guidance: Training-Free Localized Accent Control for Code-Switching TTS", arXiv 2609.01016 (2026-09-01, SNU): inference-time accent control for code-switched phrases; abstract does not name Hindi.
- No 2025-2026 peer-reviewed paper specifically on Hinglish TTS text convention was found in this sweep; the practical evidence is in model cards (Part 2) and the IndicVoices guideline (3.6).

## Part 4 findings: production vendors

### 4.1 Sarvam (Bulbul v2/v3; Saaras ASR): **A, explicitly; romanized discouraged**
- Bulbul model page (docs.sarvam.ai/api-reference-docs/getting-started/models/bulbul): "Transliterated input (e.g., 'Aapka order confirm ho gaya hai') significantly reduces output quality." and "Always use native script for Indic words (e.g., 'आपका order confirm हो गया है')".
- "Building for India" guide (docs.sarvam.ai/api/getting-started/building-for-india): TTS: "Pass code-mixed text directly." example "आपका OTP 4321 है। Please use it...". Their ASR `saaras:v3` has modes `transcribe` ("Transcription in the native script"), `codemix` ("Natural code-mixed text, English words stay in English", e.g. "मुझे flight बुक करनी है।"), `translit` ("Romanized (Latin-script) output"), `translate`, `verbatim`. Note their own codemix example writes "flight" in Latin but "बुक" in Devanagari: A with the same loanword leakage as MUCS.
- TTS API ref: `text` "Supports code-mixed text (English and Indic languages)"; `enable_preprocessing` (bulbul:v2 only, default false) "Controls whether normalization of English words and numeric entities (e.g., numbers, dates) is performed. Set to true for better handling of mixed-language text." bulbul:v3 does not take it. Language codes `hi-IN`, `en-IN`, etc.
- Bulbul V3 blog (sarvam.ai/blogs/bulbul-v3): sample "Hello… मैं Suresh बोल रहा हूँ ABC Finance से." (A). Robustness eval covers "numerics, STEM terms, Indian named entities, code-mixed and Romanized speech, abbreviations, and URLs" with min-CER over Gemini-2.5-Pro-generated spoken-form variants; claims lowest CER in every domain incl. romanized. (So romanized works to some degree, but their docs still say native script is better.)

### 4.2 Cartesia (Sonic 3.6): **accepts A, B, C; says romanized is "the highest-traffic combination"; forbids mixing romanized Hindi with Devanagari**
docs.cartesia.ai (llms-full.txt, "Advanced capabilities > Hinglish"), verbatim:
- "Sonic supports code-switching between Hindi and English (Hinglish) in a single generation. Pass the transcript in conventional written form — Devanagari, Latin script, or a mix — and the model switches languages naturally mid-sentence." Example transcript: "आपका order confirm हो गया है। Delivery expected by Friday." with `language="hi"`.
- "Sonic reads Hindi and other Indic languages written in Latin script ... and follows romanized transcripts materially better in Sonic 3.6. Write romanized text the way it's naturally typed, and keep English words in their standard spelling: `Aapka order confirm ho gaya hai. Delivery kal shaam tak hogi.` Set the `language` field to the language of the transcript (`hi` for Hinglish) even when the text is romanized."
- Script-mix table: Pure Devanagari `आपका औडर आ गया है।` (hi / normalization hi-IN); Pure romanized `Aapka order aa gaya hai.` (hi / en-IN); Romanized Hindi + English `Aapka order confirm ho gaya hai.` (hi / en-IN); Devanagari + English loanwords `आपका order confirm हो गया है।` (hi / hi-IN); **Devanagari + romanized Hindi `आपका order aa gaya hai.` -> "Not supported"**; **All three scripts `आपका order confirm ho gaya है।` -> "Not supported"**.
- "#### Romanized Hindi with English read-outs: The highest-traffic combination: a Hinglish transcript spoken with a Hindi-Indian accent while dates, times, and digits follow English-Indian conventions." Example: "Aapka order 14/08/2026 ko deliver hoga, confirmation code 4821 hai." with `locale: hi-IN`, `normalization: en-IN`.
- Changelog: "Sonic 3.6 has expanded support for Hindi transcripts written in Latin script"; "For Hinglish, pair `language: hi` with `normalization: en-IN` so numbers and dates are read in English while the voice speaks Hindi."
- Takeaway: a major vendor trained on all three and reports that real customer traffic is mostly C (i.e. what LLMs/agents emit). Note the "pure Devanagari" example spells order as "औडर" (B).

### 4.3 ElevenLabs: **no script guidance for Hinglish found**
elevenlabs.io/docs llms-full.txt + TTS/best-practices/models/agents-language pages grepped for hinglish/romaniz/devanagari/transliterat/code-switch: **no hits**. Docs only list Hindi among supported languages (Multilingual v2, Flash v2.5, Eleven v3). Marketing pages exist for "Hinglish"/"Desi" voices (elevenlabs.io/text-to-speech/desi) but no documented input convention. Rumik's IndicEmo (2.10) scored Eleven v3 2.16/5 on code-switched Indic prompts.

### 4.4 Smallest.ai (Lightning v3.1 / v3.1 Pro): **A (native script per language); transliterated input discouraged**
docs.smallest.ai model cards, verbatim:
- v3.1 Pro: "`language: hi` → Indian accented English + Hindi (mid-utterance code-switching)"; "Omit → defaults to `en + hi`". Text formatting: "**Script integrity.** Use native script for each language. Mixed-script input within a single language token produces unpredictable phoneme mappings." (i.e. don't mix scripts *inside a word*, not a ban on A).
- v3.1: "**Script encoding.** Input text must use native script for each language (Devanagari for Hindi/Marathi/Gujarati, respective Brahmic scripts for Dravidian languages, Latin for European languages). Transliterated input degrades synthesis quality." Voices table: "Hindi (Devanagari script) | `devansh` (M) / `sunidhi` (F)". Word timestamps: "Non-Latin scripts are preserved verbatim (e.g. Devanagari for Hindi)."
- Reading: English in Latin, Hindi in Devanagari = convention A; romanized Hindi (C) = "transliterated input", degraded.

### 4.5 Google Cloud TTS (Chirp 3 HD, Gemini-TTS) and Azure Speech: **no Hinglish script guidance found**
Fetched docs.cloud.google.com/text-to-speech/docs/chirp3-hd and /gemini-tts and learn.microsoft.com Azure language-support + SSML voice pages; grep for hinglish/romaniz/devanagari/translit/code-switch found only locale lists (`hi-IN`, `en-IN`; Azure `hi-IN-AaravNeural`, `hi-IN-KavyaNeural`, ... ; Azure STT "display text format" supports `hi-IN`). No documented convention. Note: Gemini 3.1 Flash TTS preview topped rumik's IndicEmo code-switched benchmark (4.58/5), so Google's LLM-TTS handles code-mixed input well empirically, script unspecified.

### 4.6 Gnani (Timbre v2.0 TTS, Prisma v2.5 STT): **A is the Hinglish trigger; all-Latin text is treated as English**
docs.gnani.ai/llms-full.txt, verbatim:
- "`hinglish` is **not** a valid `language` value. It appears only as an internal outcome of `auto` detection on code-mixed Devanagari + Latin text."
- `auto` detection table: "Devanagari + Latin mixed | Hinglish (code-mixed)"; "No Indic script | English".
- "`auto` cannot select a non-English profile for text that contains no Indic script. A message that's entirely in Latin letters and digits (e.g. `"42"`) always normalizes as English under `auto` ... Pass the language hint explicitly".
- Hinglish voice "Poorvi": "Use `auto` to detect the language from the input script — this is also what the Hinglish voice expects." Voice catalog lists `hi-en` Hinglish.
- Normaliser keeps a list of "English words that always stay in English" and letter-by-letter abbreviations (OTP, EMI, UPI, KYC, IFSC, ...); "Devanagari-spelled Latin abbreviations are recognized the same way — e.g. `केवाईसी` expands to 'के वाई सी' (KYC)" (so B input is also tolerated).
- Their ITN (ASR side) outputs A: "कल 15:50 को ₹500 transfer करना है". STT table: "Hinglish | `hi-en` | Latin + Devanagari". HF card `gnani-ai/gnani`: STT "trained on over 14 million hours of Indic speech data"; "10 Indian languages + Hinglish code-mixed and Latin-script variants".

### 4.7 Krutrim: nothing found
One search found only Krutrim's Dhwani speech-LLM (understanding) and translation plans; no public TTS docs describing Hinglish input. UNVERIFIED / not found.

(For the inference-side pipeline, meaning transliteration tools, word-level LID, normalisers and what LLMs emit, see the sibling file `hinglish-input-pipeline.md`.)

## Synthesis

### (a) Datasets: public Hinglish *speech* is A or B, and never natively C
- **A (mixed script)**: MUCS 2021 / OpenSLR-104 (~90 h train + ~5 h test, read technical tutorials). It is the only sizeable public code-mixed TTS-usable corpus, and it is re-uploaded as `ujs/hinglish*`, `dianavdavidson/MUCS-*`, and inside `agarwalayushi/hinglish` (its 521k Spoken-Tutorial clips). Its A is **inconsistent**: some loanwords appear in Devanagari in one line and Latin in the next ("ऑपरेटिंग सिस्टम" vs "operating system", "टैब" vs "tabs", "कंडीशन" vs "condition").
- **B (all Devanagari) + recoverable A**: IndicVoices Hindi, the largest source (IndicVoices 7,348 h across languages, of which IndicVoices-R is the 1,704 h TTS-grade subset). Annotators write English as pronounced in Devanagari ("रेलवे इस्टेसन", "टिकट-उकट") and add `[English spelling]` for uninflected loanwords/names only. IndicVoices-R prompts show brand names and acronyms in Devanagari ("फ़्रेशो सिग्नेचर हैंडमेड स्पिनच लवाश", "ओ टी पी", "एम आर पी"). Community derivatives turn it into A by swapping in the bracket text (`hinglish_mixed_scripts`), which also over-romanizes place names.
- **Native-script only**: IndicTTS (IITM), SYSPIN/LIMMITS, Kathbath, Rasa (gated; English-word handling unverified).
- **C** shows up only in text corpora (CMU Hinglish DoG, chat/LLM sets, scam-call text), in one-sentence demo audio sets (HumynLabs), and in *derived* TTS sets where someone romanized IndicTTS Hindi with IndicXlit or an LLM (`ketav/hinglish-tts-data`, `akh99/indictts-hinglish`).

### (b) Trained models: A dominates for models that actually claim Hinglish
- **A**: indus-pocket-tts (~90 h single-voice customer-service speech; new 4k SPM over Devanagari and Latin; "romanised Hindi ... is read as English"), Tharshan and Saravananravi IndicF5 (MUCS ~90 h; vocab unchanged), Veena (proprietary, 60k+ utterances, 4 voices), rumik-oss-1 samples, XTTS-Hinglish, Coriolis Orpheus (whose Hinglish slice is ~22 h from agarwalayushi).
- **B / native only**: the Hindi fine-tunes trained on IndicVoices(-R)/IndicTTS/Kathbath, which do not claim Hinglish: saryps pocket-tts-hindi 932 h, Qwen3-TTS LoRAs (~1,900 samples), VoxCPM2 LoRA, svara (2,000+ h across 19 langs), Pravega. Joshi & Garera (Flipkart, 2023) deliberately transliterated English to Devanagari (all-B) and still got code-mixed output (CMOS +0.02 vs Google).
- **C**: only small community models whose base tokenizer/frontend is English-only (Chatterbox-Turbo with GPT-2 BPE, ~20 h; FastPitch + CMUdict; veena-hinglish via LLM transliteration). They lose Devanagari input entirely. rumik-oss-1 says it accepts romanized text but does not document how; it reports <70k h total, of which ~40k h is English (Emilia).
- Data volume for a single-voice Hinglish voice-agent TTS in practice: **~20-90 h** of one speaker on top of a pretrained multilingual/Indic base. Hindi-from-scratch or broad Indic models use 900-2,000+ h.
- A lesson that holds whatever the script: **numbers**. indus dropped about 1/3 of number-bearing lines where the audio said the number in English but the text said it in Hindi. IndicVoices writes English-spoken numbers as words in the transcription script. Write numbers as the words actually spoken.

### (c) Vendors: A is the documented input; C is tolerated and is what traffic looks like
- **Sarvam**: "Always use native script for Indic words (e.g., 'आपका order confirm हो गया है')", and transliterated input "significantly reduces output quality".
- **Smallest.ai**: native script per language, "Transliterated input degrades synthesis quality".
- **Gnani**: Hinglish is detected *only* from "Devanagari + Latin mixed". All-Latin text is normalised as English.
- **Cartesia**: accepts Devanagari, Latin or a mix, and calls romanized Hindi "the highest-traffic combination". It explicitly does **not support** Devanagari mixed with romanized Hindi ("आपका order aa gaya hai").
- **Google, Azure, ElevenLabs, Krutrim**: no documented convention.

### Recommendation for the reader's training text
**Record and store transcripts in convention A as the canonical form**: Hindi words in Devanagari, English words in standard English spelling in Latin script, following written rules. Derive other forms automatically.

Why A:
1. It is what the vendors who document the question ask for (Sarvam, Smallest, Gnani), and what every public model that demonstrably does Hinglish was trained on (indus, IndicF5-MUCS, Veena).
2. Script equals language, so word-level LID is free. That makes the per-language number/date normalisation, English-word spelling and eval straightforward. C needs LID, which reached only 89% even after spelling normalisation in Sitaram et al. 2016.
3. English words keep one canonical spelling. B has pronunciation-driven spelling drift ("इस्टेसन"/"स्टेशन", "औडर"/"ऑर्डर"), and romanized Hindi has uncontrolled spelling (mein/me/main, hai/hain).
4. A converts to the other forms cheaply. A→C only has to transliterate the Devanagari part, which is reliable. A→B needs only an English→Devanagari lexicon. C→A is the lossy direction.
5. Modern LLM-TTS bases (Qwen3, Orpheus/Llama, CosyVoice, VoxCPM, Aya) already tokenize both scripts, so A needs no tokenizer surgery. Base models trained only on Devanagari (IndicF5) learn Latin English from about 90 h of A data (Tharshan).

Rules to write down before collection (the gaps that made MUCS, indus and Veena inconsistent):
- Keep a fixed loanword lexicon that decides once, for every word, whether it goes in Latin or Devanagari. For a voice agent: payment, order, OTP, account, confirm, meeting → Latin. Fully nativised words (e.g. "स्टेशन"?) are a judgment call, but must be consistent.
- Inflected English goes in Latin plus the Hindi suffix, joined by a consistent separator, or stays whole in Latin. Never switch scripts inside a word (Smallest: "Mixed-script input within a single language token produces unpredictable phoneme mappings").
- Acronyms in uppercase Latin (OTP, KYC, EMI). Spell-outs are handled by the normaliser, not the transcript.
- Numbers, dates and amounts are verbalised **in the language actually spoken**, and that exact form is saved per utterance.
- Keep a second column with an **auto-derived C version**. You can train on a slice of it, or on a C→A front end at inference, because LLM agents often emit romanized Hinglish (Cartesia's "highest-traffic" remark). Never mix romanized Hindi with Devanagari in one utterance.
- Eval: normalise ASR output to a common script before CER. Whisper writes correctly spoken English in Devanagari ("मॉर्णिंग"), which "ranks the two models backwards" (Tharshan).
