# Hindi, Hinglish and English speech datasets for TTS

> There are 277 speech datasets with English, Hindi or Hinglish worth knowing about, and only a few are both expressive and clean enough for a product voice. This chapter shows how to read the catalogue, where to start, and what you will have to record because nobody has.

## How the catalogue grades a dataset

The [datasets catalogue](../catalogue/datasets.md) covers every open, gated, request-only and licence-only speech dataset found for Hindi, English and Hinglish, plus the few paid ones that fill gaps. Each record was checked on the dataset's own page or paper, and each is graded on two separate scales.

**Audio quality, A to D:**

- **A, studio:** recorded for speech synthesis: clean, consistent, one speaker per clip. Only 24 datasets reach this grade.
- **B, clean:** clean read speech on decent microphones, with light noise.
- **C, filter first:** in-the-wild or crowd-sourced audio that is usable only after filtering or enhancement ([chapter 7](07-curation.md)). Nearly half the catalogue, 133 of 277 datasets, is here.
- **D, recognition only:** phone-quality, heavy noise or 8 kHz audio. Good for training speech recognisers, not voices.

**Expressiveness, high to low:** how much natural variation the voices have. Improvised dialogue and podcasts are high; news reading and flat dictation are low. This grade is about the voice itself, not about emotion tags.

Each record also notes how you get it. **Open** means a direct download. **Gated** means accepting terms on Hugging Face. **Request** means filling a form or emailing the owners. **Licence** means signing an agreement with a body such as the LDC, ELRA or TDIL. **Link list** means you get only video or podcast IDs and must download and process the audio yourself. And the licence is marked commercial, non-commercial or unclear.

## The best starting points

If you read nothing else in the catalogue, start here. Click any name for its full record.

<!-- embed: dataset-picks -->
<!-- static -->
**Expressive Hindi: studio and acted**

- [Rasa](https://huggingface.co/datasets/ai4bharat/Rasa): the best open expressive Hindi: about 51 h in two studio voices (48 kHz) with emotion, conversation, news and narration styles. CC BY 4.0, gated on Hugging Face.
- [IISc SYSPIN_S1.0 Corpus (Hindi)](https://aikosh.indiaai.gov.in/home/datasets/details/iisc_syspin_s1_0_corpus.html): about 110 h of human-checked studio Hindi in one male and one female voice (48 kHz, 24-bit). Neutral reading: the cleanest large base-voice data. CC BY 4.0, open.
- [IndicTTS Phase 3 (IndicTTS23) - Hindi Female Mono](https://aikosh.indiaai.gov.in/home/datasets/details/hindi_female_mono_indictts_phase3.html): about 10 h of studio Hindi, including about 1 h of children's stories. CC BY 4.0, open.
- [Indic TTS Database (IIT Madras) - Hindi](https://huggingface.co/datasets/SPRINGLab/IndicTTS-Hindi): two studio voices (about 10 h) with Indian English from the same speakers. Commercial use allowed under the IIT Madras licence; by request.
- [STORiCo: Hindi Storytelling TTS](https://huggingface.co/datasets/Pavankalyan/Hindi_story_telling): 16.8 h of one narrator voicing children's stories, with narrator and character labels. The most expressive open Hindi narration, but 16 kHz and academic use only.
- [Basis Global Emotions](https://huggingface.co/datasets/basis-ai/basis-global-emotions): 3.4 h of Hindi from 47 speakers, each line at three emotion intensities plus whisper and scream (48 kHz). Commercial use allowed, no redistribution; by request.
- [IITKGP-SEHSC (Simulated Emotion Hindi Speech Corpus)](https://github.com/ankuPRK/Emotion-Recognition-in-Hindi-Speech): the classic acted Hindi emotion set from 10 radio artists, including sarcasm. By request; its counts come from secondary sources.

**Natural Hindi at scale (clean it first)**

- [IndicVoices-R](https://huggingface.co/datasets/ai4bharat/indicvoices_r): 74.6 h of natural unscripted Hindi from 399 speakers, restored to 48 kHz with per-clip quality data. CC BY 4.0, gated.
- [Chaashini](https://huggingface.co/datasets/kapturecx/Chaashini): 1,395 h of filtered single-speaker Hindi talks, podcasts and interviews at 24 kHz. Machine transcripts; the rights to the source recordings are unclear.
- [Basis Conversations 1500](https://huggingface.co/datasets/basis-ai/basis-conversations-1500): 182 h of Hindi multi-party conversation at 48 kHz, one track per speaker. Commercial use allowed, no redistribution; machine transcripts.
- [YODAS / YODAS2 (Hindi hi000, hi100)](https://huggingface.co/datasets/espnet/yodas2): about 480 h of YouTube Hindi with uploader captions, CC BY 3.0. Check captions against audio and denoise before use.
- [Vaani](https://huggingface.co/datasets/ARTPARK-IISc/Vaani): the biggest pool of natural Hindi speakers (crowd phone recordings), mostly untranscribed. Suits pseudo-labelling and speaker diversity after strict filtering.

**Hinglish (code-mixed)**

- [CoSHE-Eval: Code-Switching ASR Benchmark for Hindi-English](https://huggingface.co/datasets/soketlabs/CoSHE-Eval): 30 h of real Hinglish conversations, interviews and podcasts with mixed-script human transcripts. Research use only.
- [MUCS 2021 sub-task 2 (Hindi-English code-switched)](https://huggingface.co/datasets/dianavdavidson/MUCS-Hinglish): the only sizeable open natural Hinglish: about 90 h of technical tutorials at 16 kHz, CC BY-SA 4.0. Flat delivery; use for pronunciation coverage.
- [HiACC: Hinglish Adult & Children Code-switched corpus](https://zenodo.org/records/15551669): 5.2 h of genuine Hinglish with code-switch tags, CC BY 4.0. For evaluation and code-mix pronunciation.
- [Vartalaap](https://huggingface.co/datasets/kapturecx/Vartalaap): 5,446 h of Hinglish two-channel support calls, but synthetic: useful for turn-taking structure, not for voice quality. Non-commercial.
- [700hrs Hindi-English-Hinglish TTS data (shiprocket-ai)](https://huggingface.co/datasets/shiprocket-ai/700hrs-hindi-english-hinglish-high-quality-tts-data): 776 h of mixed Hindi, English and Hinglish of unclear origin; verify its sources before any use.

**Expressive English**

- [Expresso](https://huggingface.co/datasets/ylacombe/expresso): 40 h of studio 48 kHz speech in four voices: read styles plus improvised dialogue. Non-commercial.
- [EARS](https://github.com/facebookresearch/ears_dataset): 100 h of anechoic studio speech from 107 speakers, whisper to yell, 22 emotions. Non-commercial.
- [Open Yap 1K](https://huggingface.co/datasets/TheAgenticDataCompany/open-yap-1k): 1,000 h of 48 kHz two-channel conversations between people who know each other. Free for commercial use, by request.
- [CANDOR Corpus v1.1](https://huggingface.co/collections/betterup/candor-corpus): 850+ h of natural two-person video calls; its licence now allows commercial use.
- [Seamless Interaction Dataset](https://huggingface.co/datasets/facebook/seamless-interaction): 4,000+ h of face-to-face pairs at 48 kHz, one channel per speaker. Non-commercial.
- [Emilia-YODAS](https://huggingface.co/datasets/amphion/Emilia-Dataset): about 92k h of spontaneous English from YouTube under CC BY 4.0 (the original Emilia is non-commercial). Filter further before use.
- [otoSpeech-full-duplex-processed-141h](https://huggingface.co/datasets/otoearth/otoSpeech-full-duplex-processed-141h): 141 h of cleaned two-channel dialogue at 44.1 kHz, CC BY 4.0.
- [DailyTalk](https://github.com/keonlee9420/DailyTalk): 20 h of studio conversation recorded for conversational TTS, two voices.

**Indian English and Indian-accented English**

- [NPTEL2020 Indian English Speech Dataset](https://github.com/AI4Bharat/NPTEL2020-Indian-English-Speech-Dataset): 15,700 h of Indian lecturers speaking English, CC BY 4.0. Lecture style and needs cleaning.
- [Indic TTS (IIT Madras) - English recordings](https://huggingface.co/datasets/SPRINGLab/IndicTTS-English): studio 48 kHz Indian-accented English voices across many first languages, by request. Read, low prosodic range.
- [SPIRE-SIES](https://arxiv.org/abs/2312.00698): 170.83 h of spontaneous Indian-accented English from crowd phones, by request form; 23 h transcribed.
- [Defined.ai Indian English Podcasts](https://defined.ai/datasets/indian-english-podcasts): 250 h of wideband Indian-English podcasts, paid: the only highly expressive wideband Indian-English source found.
- [EdAcc](https://huggingface.co/datasets/edinburghcstr/edacc): natural conversational English with an Indian-English slice and Hindi-L1 speakers, CC BY-SA 4.0. Small; for evaluation and light fine-tuning.
- [Svarah](https://huggingface.co/datasets/ai4bharat/Svarah): 9.6 h of Indian-accented English, CC BY 4.0. An evaluation and prompt-voice set, too small to train on.
<!-- /static -->

## The honest picture

The research turned up clear gaps, and it is better to know them before you plan:

- **There is no open studio Hinglish corpus.** The only sizeable natural code-mixed speech is MUCS 2021: about 90 hours of technical tutorials at 16 kHz, with flat lecture delivery. The real Hinglish conversation sets are small, research-only or synthetic.
- **Expressive Hindi studio data is thin.** Rasa's two voices, about 51 hours, are the only large open studio Hindi set recorded for expression. The larger clean sets such as SYSPIN are neutral reading.
- **There is no open, studio-grade, expressive Indian English.** The best Indian-English sources are lecture recordings (NPTEL, 15,700 hours), small studio read sets, and one paid podcast collection.
- **Most of the best expressive English is non-commercial.** Expresso, EARS and Seamless Interaction are excellent and cannot go into a product. The commercially usable expressive English sets include Open Yap 1K, CANDOR v1.1, otoSpeech, Emilia-YODAS and DisfluencySpeech.

In practice this means a production Hinglish voice will be built from three layers: open Hindi and English data to teach the language, cleaned in-the-wild audio to add speakers and natural delivery, and your own recordings for the voice itself and for code-mixed speech.

## Live tables to start from

Each table below is a filtered view of the catalogue, best first by quality, then expressiveness, then size. Open the full catalogue from the link under each one to change the filters.

### Hindi, clean enough to train a voice

<!-- embed: datasets f=hi,qab limit=12 -->
<!-- static -->
| Dataset | Languages | Quality | Expressive | Total hours, all languages | Access | Licence |
|---|---|---|---|---|---|---|
| [Rasa](https://huggingface.co/datasets/ai4bharat/Rasa) | Hindi (part) | A, studio | High | 1,145 | Gated | Commercial |
| [DataOcean AI King-TTS-094 Hindi Multi-speaker Speech Synthesis Corpus (Multi-emotion)](https://dataoceanai.com/datasets/tts/hindi-multi-speaker-speech-synthesis-corpus-multi-emotion/) | Hindi | A, studio | High | 9.08 | Paid | Commercial |
| [indic-tts-mini-24k (Hindi voices)](https://huggingface.co/datasets/sulabhkatiyar/indic-tts-mini-24k) | Hindi (part), Indian-accented English | A, studio | Medium | 544 | Open | Commercial |
| [Curated High-Quality Studio Hindi TTS Corpus (24 kHz)](https://huggingface.co/datasets/kalita11/Hindi-TTS-corpus) | Hindi | A, studio | Medium | 122 | Open | Commercial |
| [IndicTTS Phase 3 (IndicTTS23) - Hindi Female Mono](https://aikosh.indiaai.gov.in/home/datasets/details/hindi_female_mono_indictts_phase3.html) | Hindi | A, studio | Medium | 10 | Open | Commercial |
| [IndicTTS23 (IIT Madras, 22 languages + Indian English)](https://arxiv.org/abs/2410.14197) | Hindi, Indian-accented English | A, studio | Medium | – | Not released | Commercial |
| [DataCatalyst Multilingual TTS Sample](https://huggingface.co/datasets/DataCatalystAI/DataCatalyst_Multilingual_TTS_Sample) | Hindi, Hinglish, Indian English | A, studio | Medium | – | Paid | Non-commercial |
| [IISc SYSPIN_S1.0 Corpus (Hindi)](https://aikosh.indiaai.gov.in/home/datasets/details/iisc_syspin_s1_0_corpus.html) | Hindi (part) | A, studio | Low | 920 | Open | Commercial |
| [Indic TTS Database (IIT Madras) - Hindi](https://huggingface.co/datasets/SPRINGLab/IndicTTS-Hindi) | Hindi, Indian-accented English | A, studio | Low | 10 | Request | Commercial |
| [Datoric TTS Conversational Voice 20,000h](https://huggingface.co/datasets/Datoric/tts-conversational-voice-20000h) | Hindi (part), English | B, clean | High | 20,000 | Paid | Commercial |
| [Chaashini](https://huggingface.co/datasets/kapturecx/Chaashini) | Hindi (part), Hinglish, Indian English | B, clean | High | 2,966 | Request | Unclear |
| [SpeechData.ai Hindi Conversational Speech Dataset](https://huggingface.co/datasets/SpeechDataAI/hindi-conversational-speech) | Hindi | B, clean | High | 2,000 | Paid | Commercial |

Showing the best 12 of 48. [All datasets in the catalogue](../catalogue/datasets.md#f=hi,qab)
<!-- /static -->

### Hinglish

<!-- embed: datasets f=hl limit=12 -->
<!-- static -->
| Dataset | Languages | Quality | Expressive | Total hours, all languages | Access | Licence |
|---|---|---|---|---|---|---|
| [DataCatalyst Multilingual TTS Sample](https://huggingface.co/datasets/DataCatalystAI/DataCatalyst_Multilingual_TTS_Sample) | Hindi, Hinglish, Indian English | A, studio | Medium | – | Paid | Non-commercial |
| [Chaashini](https://huggingface.co/datasets/kapturecx/Chaashini) | Hindi (part), Hinglish, Indian English | B, clean | High | 2,966 | Request | Unclear |
| [Hinglish Casual Speech (TinyAya)](https://huggingface.co/datasets/tiny-aya-translate/hinglish-casual) | Hindi, Hinglish, Indian English | B, clean | High | – | Open | Unclear |
| [Vartalaap](https://huggingface.co/datasets/kapturecx/Vartalaap) | Hindi, Hinglish, Indian English | B, clean | Medium | 5,446 | Request | Non-commercial |
| [IndicVoices-R](https://huggingface.co/datasets/ai4bharat/indicvoices_r) | Hindi (part), Hinglish | B, clean | Medium | 1,704 | Gated | Commercial |
| [BhasaAnuvaad: Spoken-Tutorial](https://huggingface.co/datasets/ai4bharat/Spoken-Tutorial) | Hindi (part), Hinglish | B, clean | Low | Hindi 63.6 h (Indic-En) | Gated | Unclear |
| [SpeechArenaBench](https://huggingface.co/datasets/ai4bharat/SpeechArenaBench) | Hindi (part), Hinglish | B, clean | Low | – | Gated | Commercial |
| [Hindi YouTube ASR Transcripts (21 channels)](https://huggingface.co/datasets/ketav/hindi-youtube-asr-transcripts) | Hindi, Hinglish, Indian English | C, filter first | High | 22,186 | Link list | Unclear |
| [Indic DiarBench](https://huggingface.co/datasets/sarvamai/indic-diarbench) | Hindi (part), Hinglish, Indian English | C, filter first | High | 108 | Open | Commercial |
| [CoSHE-Eval: Code-Switching ASR Benchmark for Hindi-English](https://huggingface.co/datasets/soketlabs/CoSHE-Eval) | Hindi, Hinglish, Indian English | C, filter first | High | 30 | Open | Non-commercial |
| [Hinglish Code-Switched Conversational Dataset v1](https://huggingface.co/datasets/naradatum/hinglish-code-switched-conversations-v1) | Hindi, Hinglish, Indian English | C, filter first | High | – | Gated | Non-commercial |
| [Hinglish Code-Switched Conversational Dataset v1 (Sonexis)](https://huggingface.co/datasets/sonexis-ai/hinglish-code-switched-conversations-v1) | Hindi, Hinglish, Indian English | C, filter first | High | – | Request | Non-commercial |

Showing the best 12 of 37. [All datasets in the catalogue](../catalogue/datasets.md#f=hl)
<!-- /static -->

### Indian and Indian-accented English

<!-- embed: datasets f=ien,qab limit=10 -->
<!-- static -->
| Dataset | Languages | Quality | Expressive | Total hours, all languages | Access | Licence |
|---|---|---|---|---|---|---|
| [indic-tts-mini-24k (Hindi voices)](https://huggingface.co/datasets/sulabhkatiyar/indic-tts-mini-24k) | Hindi (part), Indian-accented English | A, studio | Medium | 544 | Open | Commercial |
| [IndicTTS23 (IIT Madras, 22 languages + Indian English)](https://arxiv.org/abs/2410.14197) | Hindi, Indian-accented English | A, studio | Medium | – | Not released | Commercial |
| [DataCatalyst Multilingual TTS Sample](https://huggingface.co/datasets/DataCatalystAI/DataCatalyst_Multilingual_TTS_Sample) | Hindi, Hinglish, Indian English | A, studio | Medium | – | Paid | Non-commercial |
| [CSTR VCTK Corpus 0.92](https://huggingface.co/datasets/CSTR-Edinburgh/vctk) | English (mixed) | A, studio | Low | around 44 | Open | Commercial |
| [Indic TTS Database (IIT Madras) - Hindi](https://huggingface.co/datasets/SPRINGLab/IndicTTS-Hindi) | Hindi, Indian-accented English | A, studio | Low | 10 | Request | Commercial |
| [Indic TTS (IIT Madras) - English recordings](https://huggingface.co/datasets/SPRINGLab/IndicTTS-English) | Indian-accented English | A, studio | Low | – | Request | Unclear |
| [Chaashini](https://huggingface.co/datasets/kapturecx/Chaashini) | Hindi (part), Hinglish, Indian English | B, clean | High | 2,966 | Request | Unclear |
| [Basis Global Emotions](https://huggingface.co/datasets/basis-ai/basis-global-emotions) | Hindi (part), English (mixed) | B, clean | High | 525 | Request | Commercial |
| [Defined.ai Indian English Podcasts](https://defined.ai/datasets/indian-english-podcasts) | Indian English | B, clean | High | 250 | Paid | Commercial |
| [otoSpeech-full-duplex-processed-141h](https://huggingface.co/datasets/otoearth/otoSpeech-full-duplex-processed-141h) | English (mixed) | B, clean | High | 141 | Gated | Commercial |

Showing the best 10 of 25. [All datasets in the catalogue](../catalogue/datasets.md#f=ien,qab)
<!-- /static -->

### Expressive English you can use commercially

<!-- embed: datasets f=gen,hx,co limit=12 -->
<!-- static -->
| Dataset | Languages | Quality | Expressive | Total hours, all languages | Access | Licence |
|---|---|---|---|---|---|---|
| [DisfluencySpeech](https://huggingface.co/datasets/amaai-lab/DisfluencySpeech) | English | A, studio | High | nearly 10 | Open | Commercial |
| [Datoric TTS Conversational Voice 20,000h](https://huggingface.co/datasets/Datoric/tts-conversational-voice-20000h) | Hindi (part), English | B, clean | High | 20,000 | Paid | Commercial |
| [Open Yap 1K](https://huggingface.co/datasets/TheAgenticDataCompany/open-yap-1k) | English | B, clean | High | 1,000 | Request | Commercial |
| [Basis Global Emotions](https://huggingface.co/datasets/basis-ai/basis-global-emotions) | Hindi (part), English (mixed) | B, clean | High | 525 | Request | Commercial |
| [otoSpeech-full-duplex-processed-141h](https://huggingface.co/datasets/otoearth/otoSpeech-full-duplex-processed-141h) | English (mixed) | B, clean | High | 141 | Gated | Commercial |
| [EMNS](https://huggingface.co/datasets/ylacombe/emns) | English | B, clean | High | 2.3 | Open | Commercial |
| [YODAS2-Sidon](https://huggingface.co/datasets/sarulab-speech/yodas2_sidon) | Hindi (part), English | B, clean | High | – | Open | Commercial |
| [JL-Corpus](https://www.kaggle.com/datasets/tli725/jl-corpus) | English | B, clean | High | – | Open | Commercial |
| [Pragmatic Similarity Judgments](https://www.openslr.org/152/) | English | B, clean | High | – | Open | Commercial |
| [Basis Conversations 1500](https://huggingface.co/datasets/basis-ai/basis-conversations-1500) | Hindi (part), English (mixed) | B, clean | High | – | Request | Commercial |
| [YODAS](https://huggingface.co/datasets/espnet/yodas) | Hindi (part), English | C, filter first | High | 369,510 | Open | Commercial |
| [CANDOR Corpus v1.1](https://huggingface.co/collections/betterup/candor-corpus) | English | C, filter first | High | 850+ | Request | Commercial |

Showing the best 12 of 18. [All datasets in the catalogue](../catalogue/datasets.md#f=gen,hx,co)
<!-- /static -->

## Getting access

Most datasets you will want are not one click away:

- **Gated sets on Hugging Face** need a free account and a click to accept the terms. Some, such as Rasa and IndicVoices-R, are approved automatically; others are reviewed by hand.
- **Request and licence sets** can take days or weeks. Academic corpora such as IITKGP-SEHSC, SPIRE-SIES and the IIT Madras Indic TTS database are given out by email or form, and LDC and ELRA corpora need a signed licence and sometimes a fee. Start these requests early.
- **Link lists** such as YODAS give you only the IDs of public videos. You download and process the audio yourself, which is exactly what [chapter 7](07-curation.md) is about.

## Licences: read them twice

The commercial flag in the catalogue is a starting point, not legal advice. Three traps come up again and again:

- **Derived datasets inherit their sources' terms.** A cleaned or relabelled copy of a non-commercial corpus is still non-commercial, whatever its own card says. Emilia is non-commercial; its sibling Emilia-YODAS is CC BY. They live in one repository.
- **Some cards contradict their sources.** Several community uploads carry an Apache or MIT tag over audio scraped from elsewhere. Where the research found a conflict, the record says so.
- **Voices need consent.** One popular fine-tuning dataset was taken down after a copyright claim. If you record people, get written consent for AI training and commercial use.

## What you will probably record yourself

Given the gaps, plan to record at least three things: your product voice in a treated room (1 to 20 hours), natural code-mixed Hinglish in your domain, and some improvised two-person dialogue if your agent needs to sound conversational. The [templates](13-templates.md) give the recording specification, a manifest format and a test set to start from, and the [checklists](12-checklists.md) list what to settle before a session.
