# Curating TTS training data from raw audio

> Raw audio is not training data. Between a podcast episode and a usable training clip sit a dozen steps: removing music, separating speakers, transcribing, checking the transcript, cutting at sentence boundaries and scoring quality. A few open frameworks chain most of these for you; none handles Hinglish end to end yet.

## What curation does

Whether your audio comes from podcasts, YouTube, a crowd-sourcing app or your own studio, it arrives in the wrong shape for training. Long files have to become short clips. Each clip must have one speaker, no music, an accurate transcript in the right script, and silence trimmed at the edges. Clips that are noisy, mis-transcribed or cut mid-word have to be found and dropped, or at least labelled.

A curation pipeline does this in a fixed sequence of steps. The order matters: you separate music before you transcribe, and you align text to audio before you cut, so cuts land between words.

## Two frameworks do most of the job

Of 55 frameworks and released pipelines checked, only two take raw long-form audio all the way to labelled TTS clips with a ready-made configuration:

- **NVIDIA NeMo Curator (audio).** Its [GitHub repository](https://github.com/NVIDIA-NeMo/Curator), well ahead of its documentation, ships a TTS tagging configuration (resampling, speaker diarization with overlap splitting, alignment, bandwidth checks, quality scores, and sentence-complete clips of 5 to 20 seconds) and a quality filter. It also includes Hindi pieces: an IndicConformer Hindi speech-recognition step, and a Hindi tutorial for the transcription stage alone, benchmarked on 532 hours of Hindi at about 3,600 hours of audio per hour on eight H100 GPUs. That tutorial's preferred path uses an Indian-language model that is not public; the IndicConformer step is the one you can use. It scales across many GPUs and machines, is Apache-2.0, and was actively maintained when checked. It lacks music removal, style captions, speaker clustering across files and deduplication.
- **[Emilia-Pipe](https://github.com/open-mmlab/Amphion/tree/main/preprocessors/Emilia) (Amphion)** is the proven recipe for in-the-wild speech: music removal, speaker diarization, voice activity detection into 3 to 30 second clips, WhisperX transcription, a DNSMOS quality cut-off of 3.0 and a speaking-rate filter. It built Emilia (about 101,000 hours) and its extension Emilia-Large (about 215,000 hours). Its language filter keeps only Chinese, English, French, Japanese, Korean and German, so it drops Hindi as shipped.

Close behind are NeMo's [Speech Data Processor](https://github.com/NVIDIA/NeMo-speech-data-processor) (the same TTS segmentation as a single-machine configuration), VoxKitchen (52 operators in one Docker pipeline, but a small personal project) and Lowcost-ITW-curation (small, with a paper that compares 24 denoising and filtering settings).

This grid shows which steps each multi-step pipeline performs itself:

<!-- embed: curation-grid -->
<!-- static -->
| Pipeline | Steps it performs |
|---|---|
| VoxKitchen | 18 |
| NVIDIA NeMo Curator (audio modality) | 15 |
| NVIDIA NeMo Speech Data Processor (SDP) | 15 |
| Vakyansh Intelligent Data Pipeline + Data Acquisition Pipeline (EkStep) | 13 |
| VocalForge | 13 |
| PilotTTS data recipe (AMAP / Alibaba) | 13 |
| Audio Dataset Studio (artificialguybr/voice-dataset-studio) | 12 |
| speech-dataset-generator (davidmartinrius) | 11 |
| Lowcost-ITW-curation (in-the-wild TTS preprocessing pipeline) | 11 |
| Emilia-Pipe (Amphion) | 10 |
| WenetSpeech-Pipe (WenetSpeech-Yue / WenetSpeech-Chuan) | 10 |
| DuplexChat-Pipe (sarulab-speech) | 10 |
| Multilingual Telugu-English Speech Pipeline (Suhas-Koheda/speech-pipeline) | 10 |
| NaturalVoices pipeline (MSP-Podcast sourcing) | 9 |
| ESPnet2 TTS data recipes (egs2/TEMPLATE/tts1 + Indic recipes) | 9 |
| NVIDIA Granary pseudo-labelling pipeline (SDP config + Curator Granary v2) | 9 |
| Lhotse (workflows + Shar) | 8 |
| GigaSpeech 2 pipeline | 8 |
| NeMo CTC-Segmentation dataset creation tool | 8 |
| AutoPrep (Tencent AI Lab) | 7 |
| whisper-diarization (MahmoudAshraf97) | 7 |
| LEMAS dataset pipeline | 7 |
| OWSM v4 YODAS cleaning recipe (ESPnet egs2/owsm_v4) | 7 |
| IndicVoices-R restoration pipeline | 7 |
| People's Speech data pipelines (MLCommons galvasr2) | 7 |
| Data-Juicer (audio operators) | 6 |
| IndicWav2Vec pretraining data scripts (AI4Bharat) | 6 |
| GPT-SoVITS WebUI dataset tools | 6 |
| Label Studio (audio/speech templates + ML backend) | 6 |
| Potato annotation tool (audio) | 6 |
| Raon-OpenTTS data pool and rank filter (KRAFTON) | 6 |
| k2 text_search (Libriheavy alignment pipeline) | 6 |
| Ray Data audio curation example (Anyscale template audio-dataset-curation-llm-judge) | 6 |
| Coqui TTS dataset utilities (idiap coqui-ai-TTS fork) | 6 |
| VoxBox annotation tools (Spark-TTS) | 5 |
| CapSpeech data and evaluation toolkit | 5 |
| Fish Audio Preprocessor (fish-audio-preprocess, fap) | 5 |
| CS-YODAS code-switch mining pipeline | 5 |
| JTubeSpeech collection scripts | 5 |
| Shoonya (AI4Bharat annotation platform) | 4 |
| ParaSpeechCaps scaling pipeline | 4 |
| Speech Data Builder (FS-17) | 4 |
| Piper Recording Studio | 4 |
| Mimic Recording Studio | 4 |
| Prodigy (audio recipes) | 4 |
| CVAT (audio workspace) | 4 |
| MMS data_prep (align_and_segment, fairseq) | 4 |
| Praat (+ Parselmouth for scripted use) | 4 |

[Every pipeline, with its steps, in the catalogue](../catalogue/tools.md#v=cur)
<!-- /static -->

## What breaks for Hindi and Hinglish

Every pipeline above was built for languages that are written one way and spoken one at a time. Hinglish breaks four assumptions:

- **One language per clip.** Every language-identification step checked assumes a single language per segment, so it drops or mislabels code-mixed speech. You have to accept "mixed" as a valid answer.
- **One script per language.** Speech recognisers disagree about whether English words in Hindi speech are written in Latin or Devanagari, so comparing two transcripts fails until you transliterate both to one convention.
- **Punctuation.** NeMo Curator's TTS segmenter cuts at sentence-ending punctuation, and its default list leaves out the danda (।), the Hindi full stop. Without punctuation it cuts mid-sentence.
- **English-trained quality scores.** The automatic quality predictors were trained on English listeners' ratings. Use them to rank Hindi clips within each source, not as absolute cut-offs.

## The recommended pipeline

Use NeMo Curator as the backbone and add the missing steps from other pipelines. The thresholds are starting points from the pipelines cited; tune them on a sample of Hindi and Hinglish clips you have checked by hand.

<!-- embed: curation-steps -->
<!-- static -->
| Step | Tool | Hindi or Hinglish caveat |
|---|---|---|
| 1. Acquire podcasts | DuplexChat-Pipe RSS crawler with a Hindi language filter (podcastindex.org feeds) | Hindi podcasts tag their language inconsistently (en or hi-IN): widen the filter and rely on audio language ID later |
| 2. Acquire YouTube and broadcast | GigaSpeech 2 crawler (channel lists, yt-dlp) seeded with IndicWav2Vec's hindi.txt and JTubeSpeech's Hindi list (132,175 videos with manual subtitles) | Lists date from 2021 to 2022 and many videos are gone; respect licences |
| 3. Studio and crowd recording | Piper Recording Studio (ships Hindi and Indian-English prompt sets); Kathbath's app only if you need many crowd speakers | Write your own expressive and code-mixed prompts; phone crowd audio needs restoration |
| 4. Standardise | Curator ResampleAudioStage or ffmpeg | – |
| 5. Remove music | UVR-MDX-NET-Inst_HQ_3 (as in Emilia-Pipe) or Demucs htdemucs vocals | Run it only where a music detector fires, to avoid artefacts on clean speech |
| 6. VAD, diarization, overlap | pyannote diarization (Curator PyAnnoteDiarizationStage) or Sortformer; drop overlapped segments; Silero VAD for fine cuts | Language-agnostic; Curator suggests a 20 s maximum segment for talk shows |
| 7. Language ID, code-switch aware | An audio language-ID vote (SpeechBrain, Whisper) plus an LLM check on the transcript (the CS-YODAS method) | Keep hi, en and mixed. Do not apply single-language gates such as Emilia's probability above 0.8 |
| 8. Transcribe with several systems | IndicConformer (a Curator stage exists) plus Whisper large-v3 or Qwen3-ASR | Systems write English words in different scripts: transliterate to one convention (IndicXlit) before comparing |
| 9. Correct transcripts | A ROVER-style vote (WenetSpeech-Pipe), Curator's Whisper hallucination rules, optionally an LLM minimal correction | The LLM must keep code-mixing verbatim, never translate |
| 10. Punctuation and normalisation | LLM punctuation restoration (as in Granary) then Indic text normalisation (NeMo text processing) | Add the danda (।) to Curator's sentence-end marks; the default list omits it |
| 11. Align and segment | Curator NeMoASRAligner with a Hindi NeMo model, or ctc-forced-aligner (MMS with uroman, handles mixed script); then Curator's TTS segmenter (5 to 20 s, at most 2 s pause) | MFA has a Hindi dictionary if a duration model needs phone-level alignment |
| 12. Score and gate quality | Curator bandwidth classifier, TorchSQUIM, UTMOS (start 3.4), SIGMOS, DNSMOS (start 3.0), Brouhaha SNR 25 dB and C50 30 dB, a seconds-per-character outlier filter | The MOS predictors are English-trained: rank within each source and drop the worst ~15% rather than using fixed cut-offs |
| 13. Speaker identity across files | Speaker embeddings (WeSpeaker, ECAPA, TitaNet) and clustering per channel (AutoPrep's recipe) | – |
| 14. Dedup and safety | Acoustic and transcript dedup and a PII scan (Audio Dataset Studio); synthetic-speech and truncation checks (PilotTTS's recipe) | No open synthetic-speech detector ships inside any pipeline |
| 15. Style captions | dataspeech features (pitch, rate, SNR, C50), an emotion model, LLM descriptions (the Rasmalai method) | Swap dataspeech's English syllable counter for a Devanagari one; validate the emotion model on Hindi first |
| 16. Human review | Shoonya (Indic transcription workflows) or Label Studio; NeMo Speech Data Explorer for error triage; Praat for alignment spot checks | Native Hinglish raters fix script conventions and tag switch points |
| 17. Export | Lhotse Shar or WebDataset shards (NeMo tarred for NeMo models); a last character-inventory check | Look for stray scripts (Urdu, Gurmukhi) and inconsistent nukta use |
<!-- /static -->

## Human review is still a step

No automatic step catches everything. Plan for a native Hindi and Hinglish speaker to review a sample of every source: listening for wrong transcripts, the wrong script for English words, numbers read differently from how they are written, and clips that sound broken but scored well. AI4Bharat's Shoonya and Label Studio both support this kind of audio review.

## Gaps no open framework fills today

- **No Indian in-the-wild TTS pipeline with released code.** IndicVoices-R published its thresholds but not its scripts, and no Hindi version of Emilia-Pipe exists.
- **No code-switch-aware language identification** inside any pipeline. One research project mined Hindi-English code-switching with a language model, and released no code.
- **No Hindi punctuation model** inside any pipeline. Restoring punctuation with a general language model is the workaround.
- **Weak expressive labelling.** The open caption pipelines are English or Chinese, and the emotion models have not been validated on Hindi.
- **No synthetic-speech detector.** AI voice-overs are spreading on Indian YouTube, and one paper describes a detector, but no open pipeline ships one.

All 55 frameworks, with the steps each covers, the models each step uses and their links, are in the [tools catalogue](../catalogue/tools.md#v=cur). The quality metrics and cleanup tools are in the [same catalogue](../catalogue/tools.md#v=qt).
