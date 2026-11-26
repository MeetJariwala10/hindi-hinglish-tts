# Raw audio to curated TTS training data: frameworks and pipelines (Hindi, English, Hinglish focus)

Research pass of 19-20 Nov 2026. One JSON line per verified framework in `tts-curation-frameworks.jsonl` (55 entries).
Every fact was checked on the source (GitHub README, configs and code, docs, arXiv HTML, HF cards) on the date in each entry's
`verified` field. GitHub last-commit dates come from each repo's `commits.atom` feed or the path-level commit page (no API token).
Numbers are quoted as the source states them. Single-purpose tools already in `frameworks-libraries.jsonl` (WhisperX,
pyannote, Demucs, Silero, MFA, ctc-forced-aligner, DNSMOS, UTMOS and so on) appear here only as stages inside pipelines.

## Short answer

**Near-complete pipelines today.** Only two open projects take raw long-form audio all the way to TTS-ready, labelled segments
with a shipped TTS config:

1. **NVIDIA NeMo Curator (audio)**: the repo (well ahead of its docs page) ships a TTS tagging config
   (`tutorials/audio/tagging/tts_pipeline.yaml`: resample, pyannote diarization with overlap split, NeMo ASR alignment,
   bandwidth, TorchSQUIM PESQ/STOI/SI-SDR, sentence-complete 5-20 s segments), a quality filter
   (Silero VAD, UTMOS >= 3.4, SIGMOS noise >= 4.0 and overall >= 3.5, full-band classifier, Sortformer single-speaker split), and
   Hindi pieces (an IndicConformer Hindi stage, a Granary v2 Indic ASR tutorial benchmarked on 531.75763 h of Hindi at
   3,604.471 audio-hours per hour on 8x H100). It scales on Ray or Xenna and is Apache-2.0 and active (commit 2026-11-17).
   What it lacks: music separation, emotion or style captions, cross-file speaker clustering and dedup.
2. **Emilia-Pipe (Amphion)**: the proven in-the-wild TTS recipe (UVR-MDX music removal, pyannote, Silero 3-30 s, WhisperX,
   DNSMOS >= 3, character-rate IQR filter) that built 215.6k h. It has no Hindi support (its LID gate keeps only
   zh/en/fr/ja/ko/de), runs on one multi-GPU node and has no captions.

Close behind: **NeMo SDP** (the same TTS segmentation design as a single-node YAML config, `dataset_configs/tts/ytc`),
**VoxKitchen** (52 operators incl. dedup, UTMOS, emotion and WebDataset export in one Docker YAML, but tiny and single-node),
and **Lowcost-ITW-curation** (small, with a paper that measures the denoise vs filter trade-off).
Everything else covers part of the chain: acquisition (DuplexChat-Pipe, GigaSpeech 2, JTubeSpeech, OWSM v4),
captions (dataspeech, SpeechCraft), human review (Label Studio, Shoonya), or packaging (Lhotse, ESPnet).

**For Hindi and Hinglish, start from NeMo Curator.** Use its TTS tagging config as the backbone and swap the aligner for
a Hindi model that outputs punctuation, or add a punctuation-restoration stage. Bolt on Emilia-Pipe's UVR/Demucs separation
and character-rate filter, an IndicVoices-R-style SNR/C50 gate, multi-ASR agreement, and dataspeech-style captions. Then
review in Shoonya or Label Studio and export Lhotse Shar or WebDataset. No public pipeline handles Hinglish
end to end. The nearest examples are CS-YODAS (LLM-based code-switch mining; no code) and a one-person Telugu-English
pipeline built on Sarvam cloud APIs.

## Comparison table

55 entries: 8 end-to-end TTS data pipelines, 3 general audio curation frameworks, 9 speech data processing toolkits, 15 dataset-specific pipelines, 6 annotation and captioning pipelines, 4 recording and collection tools, 10 human review and labelling tools. 46 have open code (9 are recipes or papers whose pipeline code is not released). Ready to use: 24 yes, 23 partial, 8 no. Status: 19 active, 22 maintained, 14 stale. Stage abbreviations: ingest, fmt (format/resample), seg, diar, overlap, music-sep, denoise, bandwidth, quality, LID, ASR, CER/fix (transcript correction or CER filter), align, punct/TN, G2P, spk (speaker embedding/clustering), style/caption, dedup, rules, shard, export, review.

| Framework | Kind | Stages covered | Indic / Hindi support | Scale | Ready | Licence | Status (last activity) |
|---|---|---|---|---|---|---|---|
| [Emilia-Pipe (Amphion)](https://github.com/open-mmlab/Amphion/tree/main/preprocessors/Emilia) | end-to-end TTS data pipeline | fmt, music-sep, diar, VAD, seg, LID, ASR, quality, rules, export | Not supported: add 'hi' to LID list, swap WhisperX-medium | Single node multi-GPU | partial | MIT | maintained (2026-03) |
| [AutoPrep (Tencent AI Lab)](https://tomasjwyu.github.io/AutoPrepDemo) | end-to-end TTS data pipeline | denoise, VAD, seg, spk, quality, rules, ASR | No (no code; Mandarin) | n.a. / not stated | no | MIT | stale (2023-12) |
| [VoxKitchen](https://github.com/XqFeng-Josie/VoxKitchen) | end-to-end TTS data pipeline | ingest, fmt, denoise, VAD, seg, diar, LID, ASR, align, punct/TN, quality, bandwidth, CER/fix, spk, style/caption, dedup, rules, export | Whisper/Qwen3-ASR hi; default aligner lacks hi | Single machine | yes | Apache-2.0 | maintained (2026-06) |
| [speech-dataset-generator (davidmartinrius)](https://github.com/davidmartinrius/speech-dataset-generator) | end-to-end TTS data pipeline | ingest, denoise, VAD, seg, ASR, diar, spk, quality, style/caption, rules, export | Whisper hi | Single machine | yes | BSD-4-Clause + MIT files | stale (2024-06) |
| [GPT-SoVITS WebUI dataset tools](https://github.com/RVC-Boss/GPT-SoVITS) | end-to-end TTS data pipeline | music-sep, seg, denoise, ASR, review, export | ASR hi via Whisper; model has no hi | Single machine | yes | MIT | active (2026-11) |
| [VocalForge](https://github.com/rioharper/VocalForge) | end-to-end TTS data pipeline | ingest, VAD, overlap, diar, spk, denoise, fmt, ASR, punct/TN, align, CER/fix, export, review | English | Single machine | partial | MIT | stale (2023-08) |
| [Lowcost-ITW-curation (in-the-wild TTS preprocessing pipeline)](https://github.com/MatiasDiBernardo/Lowcost-ITW-curation) | end-to-end TTS data pipeline | ingest, VAD, seg, quality, denoise, ASR, overlap, diar, spk, rules, export | Whisper hi; Spanish-tuned | Single machine | yes | none stated | maintained (2026-02) |
| [Multilingual Telugu-English Speech Pipeline (Suhas-Koheda/speech-pipeline)](https://github.com/Suhas-Koheda/speech-pipeline) | end-to-end TTS data pipeline | ingest, fmt, diar, ASR, seg, rules, style/caption, LID, review, export | Indic code-mix via Sarvam APIs | Single machine | partial | none stated | maintained (2026-06) |
| [NVIDIA NeMo Curator (audio modality)](https://github.com/NVIDIA-NeMo/Curator) | general audio curation framework | ingest, fmt, VAD, seg, diar, overlap, bandwidth, quality, LID, ASR, CER/fix, align, punct/TN, rules, export | Hindi ASR stages built in (IndicConformer hi stage; Granary v2 Hindi path needs non-public Indic Canary); TTS config defaults to en | Ray / Xenna multi-node; 3,604 audio-h/h Hindi ASR on 8xH100 | yes | Apache-2.0 | active (2026-11) |
| [Data-Juicer (audio operators)](https://github.com/datajuicer/data-juicer) | general audio curation framework | fmt, quality, ASR, style/caption, rules, dedup | No Hindi ASR/emotion op | Ray multi-node | partial | Apache-2.0 | active (2026-11) |
| [Ray Data audio curation example (Anyscale template audio-dataset-curation-llm-judge)](https://docs.ray.io/en/master/ray-overview/examples/e2e-audio/README.html) | general audio curation framework | ingest, fmt, ASR, quality, rules, export | Generic | Ray multi-node | partial | Apache-2.0 | maintained (2026-08) |
| [NVIDIA NeMo Speech Data Processor (SDP)](https://github.com/NVIDIA/NeMo-speech-data-processor) | speech data processing toolkit | ingest, fmt, diar, overlap, seg, ASR, align, punct/TN, quality, bandwidth, LID, CER/fix, rules, shard, export | No Indic config; swap aligner to a Hindi NeMo model | Single node, optional Dask | yes | Apache-2.0 | maintained (2025-09) |
| [Lhotse (workflows + Shar)](https://github.com/lhotse-speech/lhotse) | speech data processing toolkit | ingest, fmt, VAD, ASR, align, quality, shard, export | Generic (Whisper/MMS cover hi) | Single node; Shar for distributed I/O | yes | Apache-2.0 | active (2026-11) |
| [whisper-diarization (MahmoudAshraf97)](https://github.com/MahmoudAshraf97/whisper-diarization) | speech data processing toolkit | music-sep, ASR, align, VAD, diar, spk, punct/TN | Whisper hi; no hi punctuation model | Single machine | partial | BSD-2-Clause | active (2026-08) |
| [Vakyansh Intelligent Data Pipeline + Data Acquisition Pipeline (EkStep)](https://github.com/Open-Speech-EkStep/audio-to-speech-pipeline) | speech data processing toolkit | ingest, fmt, VAD, seg, quality, dedup, LID, spk, style/caption, rules, ASR, punct/TN, export | Built for Indic (hi examples); paid cloud STT | Airflow + Kubernetes (GCP) | partial | MIT | stale (2022-03) |
| [Fish Audio Preprocessor (fish-audio-preprocess, fap)](https://github.com/fishaudio/audio-preprocess) | speech data processing toolkit | fmt, music-sep, seg, ASR, export | Whisper hi | Single machine | yes | Apache-2.0 | stale (2024-09) |
| [NeMo CTC-Segmentation dataset creation tool](https://github.com/NVIDIA-NeMo/Speech/tree/main/tools/ctc_segmentation) | speech data processing toolkit | fmt, punct/TN, align, seg, ASR, CER/fix, rules, export | Needs Hindi CTC model | Single machine | yes | Apache-2.0 | maintained (2026-09) |
| [k2 text_search (Libriheavy alignment pipeline)](https://github.com/k2-fsa/text_search) | speech data processing toolkit | ingest, ASR, align, seg, CER/fix, export | Needs hi ASR | Single machine | partial | Apache-2.0 | maintained (2025-06) |
| [ESPnet2 TTS data recipes (egs2/TEMPLATE/tts1 + Indic recipes)](https://github.com/espnet/espnet/tree/master/egs2/TEMPLATE/tts1) | speech data processing toolkit | ingest, fmt, spk, LID, rules, G2P, punct/TN, quality, export | hi G2P (espeak_ng_hindi); hi-en ASR recipe | Slurm/SGE/PBS via cmd.sh | yes | Apache-2.0 | active (2026-11) |
| [Coqui TTS dataset utilities (idiap coqui-ai-TTS fork)](https://github.com/idiap/coqui-ai-TTS) | speech data processing toolkit | fmt, VAD, quality, G2P, spk, export | Generic | Single machine | yes | MPL-2.0 | active (2026-11) |
| [LEMAS dataset pipeline](https://lemas-project.github.io/LEMAS-Project) | dataset-specific pipeline | ingest, punct/TN, align, CER/fix, rules, LID, export | Method fits (MMS + uroman); no code, no hi data | n.a. / not stated | no | none stated | maintained (2026-03) |
| [OWSM v4 YODAS cleaning recipe (ESPnet egs2/owsm_v4)](https://github.com/espnet/espnet/tree/master/egs2/owsm_v4/s2t1) | dataset-specific pipeline | ingest, align, seg, LID, CER/fix, rules, export | hin in aligner language list | Cluster jobs (ESPnet cmd.sh) | partial | Apache-2.0 | active (2026-10) |
| [GigaSpeech 2 pipeline](https://github.com/SpeechColab/GigaSpeech2) | dataset-specific pipeline | ingest, fmt, ASR, align, LID, rules, seg, export | Generic; rewrite charset filter | Single machine | partial | Apache-2.0 | maintained (2026-04) |
| [IndicVoices-R restoration pipeline](https://github.com/AI4Bharat/IndicVoices-R) | dataset-specific pipeline | fmt, music-sep, denoise, quality, CER/fix, rules, export | Built for 22 Indic incl. hi; code not released | n.a. / not stated | no | CC-BY-4.0 | stale (2024-12) |
| [IndicWav2Vec pretraining data scripts (AI4Bharat)](https://github.com/AI4Bharat/IndicWav2Vec/tree/main/data_prep_scripts) | dataset-specific pipeline | ingest, fmt, VAD, quality, rules, seg | hindi.txt YouTube list; no ASR | Single machine | partial | MIT | maintained (2025-08) |
| [WenetSpeech-Pipe (WenetSpeech-Yue / WenetSpeech-Chuan)](https://github.com/ASLP-lab/WenetSpeech-Yue) | dataset-specific pipeline | ingest, VAD, seg, diar, style/caption, quality, bandwidth, ASR, punct/TN, CER/fix | Method only (Cantonese) | n.a. / not stated | no | Apache-2.0 | maintained (2026-06) |
| [MMS data_prep (align_and_segment, fairseq)](https://github.com/facebookresearch/fairseq/tree/main/examples/mms/data_prep) | dataset-specific pipeline | punct/TN, align, seg, export | hin via uroman | Single machine | partial | MIT | stale (2024-01) |
| [CS-YODAS code-switch mining pipeline](https://huggingface.co/datasets/byan/cs-yodas) | dataset-specific pipeline | ingest, LID, review, rules, seg | Hindi code-switch (6.3 h); no code | n.a. / not stated | no | no code (data CC) | maintained (2026-06) |
| [Raon-OpenTTS data pool and rank filter (KRAFTON)](https://github.com/krafton-ai/RAON-OpenTTS) | dataset-specific pipeline | ingest, quality, VAD, CER/fix, rules, export | English only | Single machine | partial | Apache-2.0 | maintained (2026-05) |
| [NaturalVoices pipeline (MSP-Podcast sourcing)](https://github.com/Lab-MSP/NaturalVoices) | dataset-specific pipeline | VAD, diar, ASR, seg, style/caption, quality, music-sep, rules, spk | English emotion models | Single machine | partial | MIT | stale (2024-11) |
| [DuplexChat-Pipe (sarulab-speech)](https://github.com/sarulab-speech/DuplexChat) | dataset-specific pipeline | ingest, fmt, diar, seg, music-sep, denoise, rules, dedup, shard, export | RSS language filter; no ASR | Multi-node, resumable (MPI/PBS) | yes | MIT | active (2026-07) |
| [JTubeSpeech collection scripts](https://github.com/sarulab-speech/jtubespeech) | dataset-specific pipeline | ingest, align, CER/fix, spk, rules | hi video-ID list | Single machine | partial | Apache-2.0 | stale (2023-03) |
| [PilotTTS data recipe (AMAP / Alibaba)](https://github.com/AMAPVOICE/PilotTTS) | dataset-specific pipeline | fmt, VAD, diar, quality, denoise, ASR, CER/fix, overlap, align, spk, bandwidth, style/caption, rules | zh/en; no code | n.a. / not stated | no | Apache-2.0 | active (2026-06) |
| [People's Speech data pipelines (MLCommons galvasr2)](https://github.com/mlcommons/peoples-speech) | dataset-specific pipeline | ingest, ASR, align, seg, CER/fix, rules, export | English | Apache Spark | partial | Apache-2.0 | stale (2023-05) |
| [NVIDIA Granary pseudo-labelling pipeline (SDP config + Curator Granary v2)](https://github.com/NVIDIA/NeMo-speech-data-processor/tree/main/dataset_configs/multilingual/granary) | dataset-specific pipeline | fmt, LID, ASR, seg, CER/fix, punct/TN, rules, shard, export | v2 Hindi ASR path (Curator) | SDP multi-GPU; Curator Ray/Xenna | yes | Apache-2.0 | active (2026-11) |
| [Data-Speech (dataspeech, Parler-TTS annotation)](https://github.com/huggingface/dataspeech) | annotation and captioning pipeline | quality, style/caption, rules | Acoustic tags OK; swap English g2p for rate | Single machine | yes | MIT | stale (2024-09) |
| [VoxBox annotation tools (Spark-TTS)](https://github.com/SparkAudio/VoxBox) | annotation and captioning pipeline | VAD, style/caption, punct/TN, G2P, export | No (en/zh syllabifier) | Single machine | partial | CC BY-NC-SA 4.0 | stale (2025-05) |
| [SpeechCraft annotation pipeline](https://github.com/thuhcsi/SpeechCraft) | annotation and captioning pipeline | ASR, style/caption | en/zh models only | Single machine | partial | none stated | maintained (2026-02) |
| [ParaSpeechCaps scaling pipeline](https://github.com/ajd12342/paraspeechcaps) | annotation and captioning pipeline | spk, style/caption, quality, rules | English only; no code | n.a. / not stated | no | MIT | maintained (2026-03) |
| [CapSpeech data and evaluation toolkit](https://github.com/WangHelin1997/CapSpeech) | annotation and captioning pipeline | ASR, quality, style/caption, align, rules | English only | Single machine | partial | CC BY-NC 4.0 | stale (2025-08) |
| [Rasmalai / Indic Parler-TTS description pipeline (AI4Bharat)](https://huggingface.co/ai4bharat/indic-parler-tts) | annotation and captioning pipeline | quality, style/caption | Indic incl. hi; code not found | n.a. / not stated | no | no code found | maintained (2025-05) |
| [Kathbath / KathbathX (crowd speech collection on Karya)](https://github.com/AI4Bharat/KathbathXFrontend) | recording and collection tool | ingest, review | Built for 22 Indic | Crowd (phones) | partial | MIT | maintained (2025-09) |
| [Piper Recording Studio](https://github.com/rhasspy/piper-recording-studio) | recording and collection tool | ingest, VAD, fmt, export | hi-IN and en-IN prompt sets shipped | Single machine | yes | MIT | maintained (2026-08) |
| [Mimic Recording Studio](https://github.com/MycroftAI/mimic-recording-studio) | recording and collection tool | ingest, VAD, review, export | English corpus only | Single machine | yes | Apache-2.0 | stale (2022-06) |
| [Mozilla Common Voice platform (incl. Spontaneous Speech and Code Switching modalities)](https://github.com/common-voice/common-voice) | recording and collection tool | ingest, review, export | hi locale; code-switch modality alpha | Global crowd | partial | MPL-2.0 | active (2026-11) |
| [Shoonya (AI4Bharat annotation platform)](https://github.com/AI4Bharat/Shoonya) | human review and labelling tool | review, CER/fix, seg, diar | Built for 22 Indic incl. hi | Multi-user server | partial | MIT | active (2026-10) |
| [Speech Data Builder (FS-17)](https://github.com/FS-17/SpeechDataBuilder) | human review and labelling tool | ASR, punct/TN, review, export | Via cloud ASR | Single machine | yes | MIT | maintained (2026-07) |
| [Label Studio (audio/speech templates + ML backend)](https://github.com/HumanSignal/label-studio) | human review and labelling tool | review, CER/fix, seg, diar, quality, style/caption | Generic UI | Multi-user server | yes | Apache-2.0 | active (2026-11) |
| [Potato annotation tool (audio)](https://github.com/davidjurgens/potato) | human review and labelling tool | review, seg, diar, ASR, quality, style/caption | Generic UI | Multi-user server | yes | GPL-3.0 | active (2026-11) |
| [Prodigy (audio recipes)](https://prodi.gy/docs/audio-video) | human review and labelling tool | review, diar, seg, CER/fix | Generic UI | n.a. / not stated | yes | Commercial | maintained (unknown) |
| [CVAT (audio workspace)](https://github.com/cvat-ai/cvat) | human review and labelling tool | review, seg, ASR, CER/fix | Generic UI | Multi-user server | yes | MIT | active (2026-11) |
| [NeMo Speech Data Explorer (SDE)](https://github.com/NVIDIA-NeMo/Speech/tree/main/tools/speech_data_explorer) | human review and labelling tool | review, CER/fix, quality | Generic; alphabet view helps | Single machine | yes | Apache-2.0 | active (2026-11) |
| [audino v2.0](https://github.com/midas-research/audino) | human review and labelling tool | review, seg, CER/fix | Generic UI | Multi-user server | partial | MIT | maintained (2026-02) |
| [Audio Dataset Studio (artificialguybr/voice-dataset-studio)](https://github.com/artificialguybr/voice-dataset-studio) | human review and labelling tool | ingest, seg, ASR, align, diar, VAD, spk, quality, dedup, review, shard, export | WhisperX hi | Single machine | yes | MIT | active (2026-09) |
| [Praat (+ Parselmouth for scripted use)](https://github.com/praat/praat) | human review and labelling tool | review, align, quality, style/caption | Generic | Single machine | yes | GPL-2.0-or-later | active (2026-11) |

## Per-framework notes

Grouped by kind, in the same order as the table. Full structured fields are in the JSONL.

### End-to-end TTS data pipelines

**Emilia-Pipe (Amphion)** (open-mmlab Amphion (CUHK-Shenzhen and partners)). <https://github.com/open-mmlab/Amphion/tree/main/preprocessors/Emilia>. Open source: yes; ready to use: partial; TTS-specific: yes; licence: MIT (Amphion code); Emilia data CC BY-NC 4.0, Emilia-YODAS CC BY 4.0; maintained, last activity 2026-03.

- Stages: 0 Standardization (resample to SAMPLE_RATE 24000, loudness normalisation) -> 1 Source separation UVR-MDX-NET-Inst_HQ_3 ONNX (vocals kept, denoise true) -> 2 pyannote/speaker-diarization-3.1 -> 3 Silero VAD fine segmentation, merge gap 2 s, segments 3-30 s -> 4 WhisperX (faster-whisper, default --whisper_arch medium) with per-segment language detection, keep if language in supported list and prob > 0.8 -> 5 DNSMOS P.835 OVRL per segment; filter keeps min_duration 3, max_duration 30, min_dnsmos 3, min_char_count 2 and drops segments whose average per-character duration falls outside Q1-1.5*IQR .. Q3+1.5*IQR. Output MP3 per segment + JSON with text/start/end/language/dnsmos.
- In / out: Folder of raw audio files (in-the-wild video/podcast audio); Emilia raw URL list on HF to rebuild -> Per-source folder of MP3 segments + JSON list (text, start, end, language, dnsmos); released dataset is .tar shards on HF amphion/Emilia-Dataset (4,345 files)
- Languages: Config supports zh, en, fr, ja, ko, de only (supported list + LID prob > 0.8 drops everything else). Hindi needs adding 'hi' to the supported list and swapping WhisperX-medium for a Hindi ASR (IndicConformer/IndicWhisper); Hinglish segments would be language-ambiguous under Whisper LID.
- Scale and GPU: Single machine, multi-GPU via main_multi.py (CUDA_VISIBLE_DEVICES list). README: 'can process one hour of raw audio into model-ready data in just a few minutes'. No cluster backend.; GPU: Yes (UVR, pyannote, WhisperX, DNSMOS ONNX)
- Built: Emilia (101.7k h) and Emilia-YODAS (113.9k h) = Emilia-Large 215.6k h in En, Zh, De, Fr, Ja, Ko (README table); widely reused downstream (e.g. Raon-OpenTTS pool, VoxBox, ParaSpeechCaps, NonVerbalSpeech-38K preprocessing)
- Strengths: The reference in-the-wild TTS pipeline, proven at 200k+ hours; includes music removal, which Curator/SDP lack; simple JSON output; character-rate IQR filter catches ASR misalignments cheaply.
- Limits: Own TODO list says: no guarantee of single speaker per segment, no overlap/hallucination filtering, no punctuation fine-tuning, no labelling of emotion/style; ASR is Whisper-medium; Python 3.9 env; no resumable distributed runner.
- Fit for Hindi/Hinglish: Best stage template to copy for Hindi/Hinglish podcasts and YouTube: keep UVR + pyannote + Silero + DNSMOS, replace WhisperX-medium with IndicConformer or a Hinglish-tuned Whisper, add 'hi' and code-mix handling to the LID gate.
- Verified: GitHub README, config.json, main.py and utils/tool.py read 2026-11-19; last commit touching preprocessors/Emilia 2026-03-25

**AutoPrep (Tencent AI Lab)** (Tencent AI Lab). <https://tomasjwyu.github.io/AutoPrepDemo>. Open source: no (pipeline code not released); ready to use: no; TTS-specific: yes; licence: MIT (demo repo only); stale, last activity 2023-12.

- Stages: Paper: 1 enhancement with USRBSRNN (8-48 kHz) + non-streaming BSRNN denoiser, 12 s chunks / 4 s shift; 2 TDNN VAD threshold 0.76, split at silences > 1 s with 0.4 s padding, segments >= 1.5 s, truncated at 40 s; 3 WeSpeaker ResNet293 embeddings on 1.5 s windows, spectral (normalised Laplacian) speaker count + K-Means, merge clusters with centre cosine > 0.75; 4 target speech extraction with pBSRNN using cluster centre as enrolment; 5 drop segments with similarity < 0.5 to centre, clusters with mean < 0.55 and max < 0.6, DNSMOS OVRL < 2.4; 6 in-house conformer RNN-T ASR (~60k h).
- In / out: Long in-the-wild recordings -> Not specified (speaker-labelled, transcribed segments); speaker-label files released
- Languages: Demonstrated on Mandarin (WenetSpeech) and a private AutoPrepWild set; ASR is in-house. No Indic support.
- Scale and GPU: Not stated; WenetSpeech run ~10k h in -> ~2,840 h out with 60.5k speakers; AutoPrepWild 498 h in -> 39 h out, 48 speakers; GPU: Yes (BSRNN, ResNet293, pBSRNN, ASR)
- Built: WenetSpeech speaker labels, GigaSpeech speaker labels, AutoPrepWild (private); DurIAN multi-speaker TTS experiments
- Strengths: Clear recipe for cross-file speaker clustering + target-speaker extraction, which most open pipelines lack; documented thresholds.
- Limits: No pipeline code; enhancement and ASR models are in-house; applying enhancement before TTS training can add artefacts.
- Fit for Hindi/Hinglish: Use as a design reference for speaker clustering of Hindi podcast/YouTube channels (WeSpeaker ResNet293 + spectral clustering), not as runnable code.
- Verified: arXiv 2309.13905 HTML and demo page tomasjwyu.github.io/AutoPrepDemo; GitHub tomasJwYU/AutoPrepDemo (only site assets, last commit 2023-12-31), 2026-11-19

**VoxKitchen** (XqFeng-Josie (individual developer)). <https://github.com/XqFeng-Josie/VoxKitchen>. Open source: yes; ready to use: yes; TTS-specific: yes; licence: Apache-2.0; maintained, last activity 2026-06.

- Stages: 52 operators in one YAML pipeline, run in prebuilt Docker images (slim ~22 GB ... latest ~88 GB). Audio: ffmpeg_convert, resample, channel_merge, loudness_normalize (-23 LUFS). Segmentation: silero_vad (threshold 0.5), webrtc_vad, silence_split, fixed_segment. Annotation: faster_whisper_asr, whisper_openai_asr, whisperx_asr, qwen3_asr, paraformer_asr, sensevoice_asr, wenet_asr, forced_align (default Qwen/Qwen3-ForcedAligner-0.6B), pyannote_diarize, speaker_embed, speechbrain_langid, whisper_langid, emotion_recognize (iic/emotion2vec_plus_large), gender_classify (f0 threshold 165 Hz or speechbrain/spkrec-ecapa-voxceleb), speech_enhance (deepfilternet), normalize_text, codec_tokenize (encodec_24khz), mel_extract. Quality: snr_estimate, dnsmos_score, utmos_score, bandwidth_estimate, clipping_detect, pitch_stats, cer_wer, speaker_similarity, audio_fingerprint_dedup, duration_filter, quality_score_filter (expression conditions). Pack: pack_jsonl, pack_huggingface, pack_parquet, pack_webdataset, pack_kaldi, pack_manifest. tts-data-prep.yaml: wav -> 22050 Hz mono -> DeepFilterNet aggressiveness 0.3 -> Silero (min speech 1000 ms, min silence 500 ms) -> SNR -> keep 2-15 s and SNR > 15 -> Qwen3-ASR-0.6B -> normalize_text -> forced_align -> pack_jsonl.
- In / out: Directory of audio (ingest source dir) or dataset recipes (vkit recipes, e.g. LibriSpeech) -> Lhotse-like CutSet (cuts.jsonl.gz) with provenance + JSONL/HF/Parquet/WebDataset/Kaldi exports; HTML run report
- Languages: Depends on chosen ASR: faster-whisper and Qwen3-ASR cover Hindi; default forced aligner (Qwen3-ForcedAligner) does not list Hindi, so alignment for Hindi needs a different aligner; LID via SpeechBrain/Whisper
- Scale and GPU: Single machine, Docker; stage checkpoints and resume; no cluster backend; GPU: Needed for ASR/diarize/TTS images; slim image is CPU
- Built: None documented
- Strengths: Broadest single-tool operator coverage found (incl. dedup, bandwidth, UTMOS/DNSMOS, emotion, speaker similarity, WebDataset/HF packing), resumable checkpoints, inspectable reports, TTS template.
- Limits: Very new and tiny community (2 stars); single-node only; no source-separation operator; heavy Docker images; defaults tuned for Chinese/English (aligner language default 'Chinese').
- Fit for Hindi/Hinglish: Fast way to prototype a Hindi/Hinglish TTS cleaning pass on one GPU box (faster-whisper or Qwen3-ASR + Silero + UTMOS + dedup); add Demucs and a Hindi aligner yourself; not for 10k+ hour scale.
- Verified: GitHub README, docs/reference/operators.md, examples/pipelines/tts-data-prep.yaml, PyPI JSON, readthedocs index, 2026-11-19; last commit 2026-06-23

**speech-dataset-generator (davidmartinrius)** (David Martin Rius (community)). <https://github.com/davidmartinrius/speech-dataset-generator>. Open source: yes; ready to use: yes; TTS-specific: yes; licence: GitHub detects BSD-4-Clause and MIT licence files; stale, last activity 2024-06.

- Stages: Sources: local files/folders, YouTube videos/playlists, LibriVox audiobooks, TED Talks -> optional enhancers in order given (DeepFilterNet, Resemble-Enhance, Mayavoz; none by default) -> silence removal (unsilence) -> WhisperX transcription and segmentation, keep segments within --range_times (default 4-10 s) -> pyannote diarization + pyannote/embedding stored in ChromaDB for cross-file speaker naming -> gender identification per speaker -> MOSNet via speechmetrics, discard segment if MOS < 3 -> words/syllables per minute -> export LJSpeech (wavs + metadata.csv), LibriSpeech (beta) and MetaVoice layouts plus main_data.csv.
- In / out: Audio files/folders or YouTube / LibriVox / TED URLs -> LJSpeech-format wavs + metadata.csv; LibriSpeech (beta); MetaVoice; main_data.csv with speaker_id, gender, duration, language, wpm, syllables per minute
- Languages: Multilingual through WhisperX (Hindi transcribed by Whisper; WhisperX Hindi alignment uses a wav2vec2 Hindi model)
- Scale and GPU: Single machine, sequential; GPU: Recommended
- Built: None documented
- Strengths: One command from a YouTube playlist to an LJSpeech folder with cross-file speaker identities (ChromaDB) and a MOS gate; good for small single-speaker voice datasets.
- Limits: Inactive since 2024-06; MOSNet is an old MOS predictor; no music separation, overlap handling or LID; Whisper-only ASR.
- Fit for Hindi/Hinglish: Quick prototype for a single Hindi YouTuber's voice in LJSpeech format; not suitable for a curated multi-thousand-hour Hinglish corpus.
- Verified: GitHub README and audio_manager.py read 2026-11-19; last commit 2024-06-10

**GPT-SoVITS WebUI dataset tools** (RVC-Boss (community)). <https://github.com/RVC-Boss/GPT-SoVITS>. Open source: yes; ready to use: yes; TTS-specific: yes; licence: MIT; active, last activity 2026-11.

- Stages: WebUI chain for small single-speaker fine-tune sets: UVR5 vocal/accompaniment separation and de-reverb (MDX-Net/VR weights, optional bs_roformer / mel_band_roformer) -> audio slicer (openvpi audio-slicer, slicer2.py) -> optional denoise with ModelScope damo/speech_frcrn_ans_cirm_16k -> ASR: FunASR Paraformer-large + VAD + punctuation for Chinese, faster-whisper large-v3 for other languages -> SubFix-based proofreading WebUI (subfix_webui.py) for manual transcript correction -> .list file 'vocal_path|speaker_name|language|text'. Also AP-BWE bandwidth extension (tools/audio_sr.py) to 48 kHz.
- In / out: Raw recordings of a target voice -> .list annotation file (path|speaker|lang|text) + sliced WAVs
- Languages: Training/inference languages zh, ja, en, ko, yue only; faster-whisper ASR can transcribe Hindi but the model's text frontend has no Hindi
- Scale and GPU: Single machine, interactive; GPU: Recommended
- Built: Community voice clones (no named corpus)
- Strengths: Most-used (64.2k stars) GUI chain from raw audio to a proofread TTS list, including manual correction UI; great for 1-30 minute single-speaker sets.
- Limits: Interactive, single-speaker oriented; no diarization, quality scoring or LID; Hindi not supported by the TTS frontend.
- Fit for Hindi/Hinglish: Useful pattern and proofreading UI for a hand-checked studio Hindi voice; not for corpus-scale curation.
- Verified: GitHub README and tools/ tree (cmd-denoise.py, audio_sr.py) read 2026-11-19; last commit 2026-11-11

**VocalForge** (rioharper (community)). <https://github.com/rioharper/VocalForge>. Open source: yes; ready to use: partial; TTS-specific: yes; licence: MIT; stale, last activity 2023-08.

- Stages: Audio: YouTube playlist download (or local WAV) -> remove non-speech and overlapping speech (pyannote) -> split into speakers (diarization) -> isolate the same speaker across files (voice verification) -> DeepFilterNet denoise -> normalise -> export. Text: Whisper batch transcription -> NeMo WFST text normalisation -> CTC segmentation (lumaku ctc-segmentation) alignment -> split by alignment confidence -> LJSpeech metadata.csv. VCAuditor: WaveSurfer.js web UI to verify/edit transcripts and timestamps, sorted by confidence.
- In / out: YouTube playlists or WAV files -> LJSpeech-format dataset (wavs + metadata.csv)
- Languages: English-centred (NeMo TN English, CTC models); Hindi would need a Hindi CTC model and TN
- Scale and GPU: Single GPU, notebooks; GPU: Yes (README: CUDA required)
- Built: None documented
- Strengths: Early example combining overlap removal, cross-file speaker verification, CTC-confidence splitting and a review UI sorted by alignment confidence.
- Limits: Experimental, pinned to 2022-era stack (Python 3.8, torch 1.11); English only; unmaintained since 2023-08.
- Fit for Hindi/Hinglish: Idea source only (confidence-sorted audit UI, speaker verification across files); do not build on it.
- Verified: GitHub README read 2026-11-19; last commit 2023-08-27

**Lowcost-ITW-curation (in-the-wild TTS preprocessing pipeline)** (Matias Di Bernardo et al. (academic, Argentina)). <https://github.com/MatiasDiBernardo/Lowcost-ITW-curation>. Open source: yes; ready to use: yes; TTS-specific: yes; licence: No licence file shown on GitHub; maintained, last activity 2026-02.

- Stages: Folder-based chain (Audio_to_Process -> Audios_Raw -> Audios_VAD -> Audios_Denoise -> Audios_Clean -> Audios_Transcript -> Dataset): Silero VAD segmentation (VAD/VAD.py imports silero_vad, whisper and optuna) targeting mean 15 s, std 5 s -> MOS quality filter with NISQA (default) or DNSMOS, threshold 3.8, segments 8-40 s -> denoising DeepFilterNet (default) or Demucs or none -> Whisper transcription (default Large) -> speaker filtering: overlapped speech detection (min_overlap 0.05 s marks a segment dirty) and speaker verification clustering (agglomerative or spectral, cluster_threshold 0.6, min_clusters 2) -> merged dataset. Optional metrics extra reproduces the paper's evaluation (PESQ, SI-SDR, SNR, T30, C50, F0-STD, MCD).
- In / out: Long podcasts/videos placed in Data/Audio_to_Process -> Folder of clean segments + transcript CSVs merged into a dataset
- Languages: Built and evaluated for Argentine Spanish; Whisper covers Hindi but no LID or Hindi-specific checks
- Scale and GPU: Single machine, CPU-friendly design (paper: low-cost); GPU: Optional
- Built: First in-the-wild Argentine Spanish TTS collection (paper); 24 denoise/filter configurations compared
- Strengths: Small, readable end-to-end pipeline whose paper actually measures how denoising choice and filter strictness trade dataset size against voice preservation (finding: denoising + permissive filtering best compromise).
- Limits: No licence file; tiny project (7 stars); Spanish-only validation; no LID, alignment or caption stages.
- Fit for Hindi/Hinglish: Useful as an ablation harness: rerun its 24-config comparison on a Hindi/Hinglish podcast sample to choose denoise/filter settings before scaling with Curator.
- Verified: GitHub README, config.yaml, file tree; arXiv 2510.03111 abstract, 2026-11-19; last commit 2026-02-07

**Multilingual Telugu-English Speech Pipeline (Suhas-Koheda/speech-pipeline)** (Suhas Koheda (community)). <https://github.com/Suhas-Koheda/speech-pipeline>. Open source: yes; ready to use: partial; TTS-specific: yes; licence: No licence shown on GitHub; maintained, last activity 2026-06.

- Stages: yt-dlp metadata ingest from YouTube URLs/channels -> download + resample to 16 kHz mono WAV -> Sarvam Cloud ASR + Diarization Batch API; its speaker-turn and ASR boundaries replace VAD and slice 5.0-15.0 s segments -> quality_filter.py (duration 2.0-30.0 s, transcript >= 5 characters, speaker checks) -> tag_style.py: style and emotion labels per transcript from the Sarvam 30B LLM (sarvam-30b, reasoning disabled) -> schema/lineage validation -> React review UI with waveform and hotkeys -> apply_review.py -> relabel_language.py (en-IN relabelling) -> hf_export.py to a Hugging Face dataset.
- In / out: List of YouTube URLs / channels -> Hugging Face dataset (datasets/tts-training-dataset)
- Languages: Telugu and English (Indian code-mixed); Sarvam ASR also serves Hindi, so the same flow applies to Hinglish, but every model call is a paid cloud API
- Scale and GPU: Single machine orchestrator; throughput bound by Sarvam API; GPU: No (cloud APIs)
- Built: Telugu-English TTS training dataset (size not stated)
- Strengths: Only end-to-end, Indic code-mixed YouTube-to-TTS pipeline found, including LLM style/emotion tags and a human review UI.
- Limits: 1-star personal project with no licence; depends on proprietary Sarvam cloud APIs for ASR, diarization and tagging; text-only emotion tagging (no acoustic emotion model); no audio quality metrics (MOS/SNR) or music removal.
- Fit for Hindi/Hinglish: Closest working example of the exact Hinglish-style workflow; copy its structure (API-native segments, LLM style tags, review UI) but swap in open models and add acoustic quality gates.
- Verified: GitHub README, scripts/quality_filter.py and scripts/tag_style.py read 2026-11-19; last commit 2026-06-18


### General audio curation frameworks

**NVIDIA NeMo Curator (audio modality)** (NVIDIA). <https://github.com/NVIDIA-NeMo/Curator>. Open source: yes; ready to use: yes; TTS-specific: partly; licence: Apache-2.0; active, last activity 2026-11.

- Stages: TTS tagging config (tutorials/audio/tagging/tts_pipeline.yaml): ResampleAudioStage to 16 kHz mono WAV -> PyAnnoteDiarizationStage (pyannote speaker-diarization-3.1 / community-1, overlap turns go to overlap_segments) -> SplitLongAudioStage (max_segment_length 40 s) -> NeMoASRAlignerStage (NeMo FastConformer, decoder_type rnnt; README cites 'NeMo FastConformer (1.1B, CTC)') -> MergeAlignmentDiarization -> BandwidthEstimationStage -> TorchSquimQualityMetricsStage (PESQ, STOI, SI-SDR) -> PrepareModuleSegmentsStage module=tts, min_duration 5, max_duration 20, max_pause 2, terminal_punct_marks '.!?。？！。', full_utterance_ratio 1.0 -> ManifestWriter. README suggested TTS filter: bandwidth >= 8000 && si_sdr >= 15 && stoi_squim >= 0.9. Optional 2nd-pass ASR + ComputeWERStage (ASR config suggests wer <= 10%), InverseTextNormalizationStage. AudioDataFilterStage defaults (advanced_pipelines/audio_data_filter/default_config.yaml): mono at 48000 Hz, Silero VAD (threshold 0.5, min 2.0 s, max 60.0 s, speech_pad_ms 300), BandFilterStage full_band (model nvidia/nemocurator-speech-bandwidth-filter), UTMOS (tarepan/SpeechMOS utmos22_strong) mos_threshold 3.4, SIGMOS noise >= 4.0 and ovrl >= 3.5, Sortformer speaker separation (nvidia/diar_sortformer_4spk-v1, exclude_overlaps true). Granary v2: Sortformer + Silero TensorRT VAD + CNN14 sound-event detection + LID vote (SpeechBrain, Indic Canary, Whisper) -> Opus clips; Indic ASR = Indic Canary (TensorRT-LLM) + Hindi Parakeet RNN-T + rule-based WhisperHallucinationStage + SelectBestPrediction + regex cleanup + WER. Also an IndicConformer hybrid stage (default model ai4bharat/indicconformer_stt_hi_hybrid_ctc_rnnt_large), MFA alignment stage (TextGrid/RTTM/CTM), faster-whisper, Qwen3-ASR and Qwen3-Omni ASR adapters.
- In / out: NeMo-style JSONL manifest with audio_filepath (+ audio_item_id); loaders for local files and FLEURS; DNS read-speech downloader -> NeMo JSONL manifest with per-segment speaker, start/end, text, word timestamps and metrics; Parquet; Opus clip archives (Granary metadata); WebDataset-tagged long-form cutting tutorial
- Languages: Language-agnostic stages; Hindi is first-class in Granary v2 (Indic ASR tutorial runs on Hindi FLEURS; IndicConformer Hindi stage; LID keeps Indic languages). But the Indic Canary checkpoint and its NeMo fork must be 'obtained from the checkpoint producer' (not published), and the TTS tagging config defaults to English (language_short: en) and relies on punctuated ASR output, so for Hindi/Hinglish swap the aligner ASR to an Indic model that emits punctuation or add a punctuation stage.
- Scale and GPU: Ray Data or Cosmos-Xenna executors, multi-GPU and multi-node. Tagging: ~6-10 min per hour of audio on one A100-40GB. Granary v2 on 8x H100 (2026-10-20): Indic ASR 216,164 Hindi clips / 531.75763 h at 3,604.471 audio-hours/hour (Xenna) vs 387.649 (Ray Data); metadata 472.309 audio-hours/hour (Xenna).; GPU: Yes for diarization, ASR, SQUIM, UTMOS/SIGMOS (tagging peak ~6-9 GB VRAM; T4 works with smaller batches); Granary Indic ASR config expects 8x H100 80 GB, 128 CPUs, TensorRT engines. x86_64 Linux only for full audio stack.
- Built: Granary v2 (NVIDIA multilingual ASR/AST data, per tutorials); benchmark on ketav/parakeet-hindi-asr (216,164 clips)
- Strengths: Only framework here with a shipped TTS-labelled config plus Ray/Xenna scaling, resumability, TensorRT engines and published throughput; Hindi ASR, Indic LID and IndicConformer stages already exist; quality stack (UTMOS, SIGMOS, SQUIM, bandwidth classifier) built in.
- Limits: No source separation, denoising, speaker clustering across files, emotion/caption annotation or dedup stages for audio; TTS config is English-centred and depends on punctuated ASR; Granary Indic path needs unpublished Indic Canary checkpoint and H100-class TensorRT setup; heavy pinned stack (torch 2.10, transformers <5).
- Fit for Hindi/Hinglish: Best backbone to run at scale for Hindi/Hinglish: use the tagging TTS config with IndicConformer (or a punctuating Hindi ASR) as aligner, add Demucs/UVR and caption stages yourself.
- Verified: GitHub README/tutorials/source (tutorials/audio/*, nemo_curator/stages/audio/*) and docs.nvidia.com curate-audio, 2026-11-19; last commit 2026-11-17 (commits.atom)

**Data-Juicer (audio operators)** (Alibaba Tongyi / ModelScope (datajuicer)). <https://github.com/datajuicer/data-juicer>. Open source: yes; ready to use: partial; TTS-specific: no; licence: Apache-2.0; active, last activity 2026-11.

- Stages: Audio ops: audio_duration_filter, audio_nmf_snr_filter (NMF-based SNR, min_snr default 0 dB, nmf_iter_num 500), audio_size_filter, audio_ffmpeg_wrapped_mapper (any FFmpeg audio filter), audio_add_gaussian_noise_mapper. Video-audio ops (work on audio streams of videos, must follow video_tagging_from_audio_mapper with Audio Spectrogram Transformer): video_audio_ASR_mapper (FunAudioLLM/SenseVoiceSmall), video_audio_speech_emotion_mapper (SenseVoiceSmall), video_audio_detect_age_gender_mapper (audeering/wav2vec2-large-robust-24-ft-age-gender), video_captioning_from_audio_mapper (Qwen-Audio). Dedup ops are text/image/video only (no audio fingerprint dedup).
- In / out: JSONL/Parquet/HF datasets with audio (or video) paths -> Processed dataset (JSONL/Parquet) with stats fields
- Languages: Ops are language-agnostic except SenseVoiceSmall ASR/emotion (zh, yue, en, ja, ko: no Hindi)
- Scale and GPU: Local or Ray distributed ('ray_partitioned', GPU actor planning in v1.6.1); README: '70B samples in 2h on 50 Ray nodes (6400 cores)' (text workloads); GPU: Only for model-based mappers
- Built: No speech/TTS dataset found; HumanVBench video benchmark used the video-audio ops
- Strengths: Mature Ray-scale operator framework with sandbox/analysis tools; easy to add custom audio ops; SNR and duration filters ready.
- Limits: Audio support is thin: no VAD, diarization, separation, forced alignment or MOS ops; ASR/emotion ops are video-bound and SenseVoice-only (no Hindi).
- Fit for Hindi/Hinglish: Only worth it if you already run Data-Juicer for text; for Hindi/Hinglish TTS data you would write most speech ops yourself, so NeMo Curator is the better scale framework.
- Verified: docs/Operators.md and operator docs on GitHub, README, PyPI JSON, 2026-11-19; last commit 2026-11-18

**Ray Data audio curation example (Anyscale template audio-dataset-curation-llm-judge)** (Anyscale / Ray project). <https://docs.ray.io/en/master/ray-overview/examples/e2e-audio/README.html>. Open source: yes; ready to use: partial; TTS-specific: no; licence: Apache-2.0 (Ray and anyscale/templates repo); maintained, last activity 2026-08.

- Stages: Ray Data streaming: read Common Voice 11.0 English (Parquet copy on S3, 1,000-row demo) -> CPU resample to 16 kHz with TorchAudio -> GPU transcription (prose says openai/whisper-large-v3-turbo; code sets openai/whisper-tiny) -> vLLM LLM judge unsloth/Meta-Llama-3.1-8B-Instruct scores 'educational quality' 1-5 with constrained output -> ds.filter(expr='score >= 3') -> write_parquet (sharded). Per-stage concurrency; demo cluster of five L4 GPU workers.
- In / out: Any audio dataset readable by Ray Data (Parquet/S3/HF) -> Sharded Parquet
- Languages: Whatever the chosen ASR/LLM support (Whisper and Llama 3.1 handle Hindi to a degree); demo is English
- Scale and GPU: Ray cluster (multi-node GPU), streaming execution; GPU: Yes (ASR, vLLM judge)
- Built: Demo only
- Strengths: Minimal, readable pattern for streaming ASR + LLM-judge filtering on Ray; easy to extend with your own stages.
- Limits: Teaching example, not a speech toolkit: no VAD, diarization, quality MOS, alignment; LLM-judge criterion is 'educational quality'.
- Fit for Hindi/Hinglish: Reference if you build a custom Ray pipeline; for Hindi/Hinglish TTS NeMo Curator already provides these stages on Ray.
- Verified: docs.ray.io e2e-audio page read 2026-11-19; last commit touching templates/audio-dataset-curation-llm-judge 2026-08-18; anyscale/templates repo Apache-2.0


### Speech data processing toolkits

**NVIDIA NeMo Speech Data Processor (SDP)** (NVIDIA). <https://github.com/NVIDIA/NeMo-speech-data-processor>. Open source: yes; ready to use: yes; TTS-specific: partly; licence: Apache-2.0; maintained, last activity 2025-09.

- Stages: Config-driven chain of 'processor' classes over NeMo JSONL manifests (Hydra YAML, each processor reads/writes a manifest). TTS config dataset_configs/tts/ytc: CreateInitialManifestYTC (resample to 16 kHz mono WAV) -> PyAnnoteDiarizationAndOverlapDetection (pyannote/speaker-diarization-3.1, HF token) -> SplitLongAudio (max_segment_length 40, min_pause_len 1) -> NeMoASRAligner (default nvidia/parakeet-tdt_ctc-1.1b, batch 16) -> JoinSplitAudioMetadata -> MergeAlignmentDiarization -> InverseTextNormalizationProcessor (language_short) -> TorchSquimObjectiveQualityMetricsProcessor -> BandwidthEstimationProcessor -> PrepareTTSSegmentsProcessor (defaults min_duration 5, max_duration 20, max_pause 2, terminal_punct_marks '.!?'). HiFiTTS-2 configs: DownloadHiFiTTS2 from LibriVox at 22050 or 44100 Hz + RemovedFailedChapters; EstimateBandwidth (used for HiFiTTS and HiFiTTS-2, first 30 s of each chapter). Granary config: Whisper (faster-whisper) two-pass pseudo-labelling, FastText LID, hallucination/regex filters, vLLM LLM punctuation and translation, Comet-QE (pymarian) translation filtering, optional ConvertToTarredAudioDataset (lhotse/NeMo tarred). General processors: ASRInference WER/CER drop, SubRegex, DropNonAlphabet, DropHighWER/CER, Toloka crowd-sourcing processors.
- In / out: Raw corpus directory or NeMo JSONL manifest (audio_filepath, audio_item_id); dataset-specific downloaders (MCV, MLS, LibriSpeech, HiFiTTS-2, YTC, CORAAL, earnings...) -> NeMo JSONL manifests; NeMo/lhotse tarred audio shards (Granary)
- Languages: Processors are language-agnostic but configs exist only for ar, hy, en, ka, it, kk, pt, es, uz, multilingual Granary (25 European languages); no Hindi or Indic config. TTS config needs language_short for ITN and a Hindi-capable aligner (swap nvidia/parakeet-tdt_ctc-1.1b for a Hindi NeMo CTC/RNNT model such as IndicConformer).
- Scale and GPU: Single node; per-processor max_workers / optional Dask (use_dask) for CPU steps; multi-GPU auto-detected in Granary Whisper/vLLM steps. No cluster scheduler (the Ray-scaled successor stages live in NeMo Curator).; GPU: Yes for pyannote, NeMo ASR, SQUIM, Whisper, vLLM; Granary README: NVIDIA GPU with >= 16 GB VRAM (reference runs A100-80 GB)
- Built: Granary (~643k h ASR / ~351k h AST, nvidia/Granary), HiFiTTS-2 download, LibriSpeech-PC, many NeMo ASR corpora (MCV/MLS/VoxPopuli configs)
- Strengths: Ready TTS segmentation config (diarize, align, ITN, SQUIM, bandwidth, sentence-complete 5-20 s segments) identical in design to the Curator tagging pipeline; processors have inline test_cases; good for single-node runs and per-language regex cleanup.
- Limits: No separation/denoising/speaker clustering/caption stages; no Indic configs; development has largely moved to NeMo Curator (last main commit 2025-09-29); per-step full-manifest rewrites are I/O heavy at scale.
- Fit for Hindi/Hinglish: Quick single-node start for Hindi/Hinglish: copy dataset_configs/tts/ytc, set language_short=hi, swap the aligner to a Hindi NeMo model and add a Devanagari/Latin regex stage.
- Verified: GitHub README, dataset_configs/tts/ytc/config.yaml, english/hifitts2/*.yaml, multilingual/granary/README.md, sdp/processors/tts/*.py, 2026-11-19; last commit 2025-09-29 (commits.atom)

**Lhotse (workflows + Shar)** (lhotse-speech (k2-fsa ecosystem)). <https://github.com/lhotse-speech/lhotse>. Open source: yes; ready to use: yes; TTS-specific: no; licence: Apache-2.0; active, last activity 2026-11.

- Stages: CLI 'lhotse workflows': annotate-with-whisper (OpenAI Whisper variants, language inferred or set, optional non-overlapping timestamps), align-with-torchaudio (torchaudio pipeline bundles incl. MMS forced aligner; word-level alignments into supervisions), activity-detection (Silero VAD), annotate-dnsmos (DNSMOS ONNX scores per cut), simulate-meetings. Core: RecordingSet/SupervisionSet/CutSet manifests, resampling and cutting on the fly, Lhotse Shar sharded tar format for large-scale loading; 100+ corpus recipes (download + manifest), incl. Emilia and GigaSpeech 2.
- In / out: Audio directories or Lhotse recording manifests; corpus recipes download public datasets -> Lhotse manifests (JSONL.gz cuts/recordings/supervisions), Lhotse Shar shards; consumed by icefall, ZipVoice, NeMo dataloaders
- Languages: Whisper workflow covers Hindi via Whisper; MMS alignment covers Hindi via romanisation; recipes include cmu_indic only among Indic sets
- Scale and GPU: Single node multiprocessing (-j jobs); Shar format designed for distributed training I/O; GPU: Optional (Whisper, alignment, VAD can run on cpu or cuda)
- Built: Manifests for icefall/k2 recipes, ZipVoice (Emilia, LibriTTS) and NeMo Lhotse dataloading; Libriheavy
- Strengths: Standard data representation/sharding layer between curation and training; workflows give a minimal Whisper-annotate + align + VAD + DNSMOS chain in one tool.
- Limits: Workflows are thin wrappers (no diarization, separation, quality gating logic); align-with-torchaudio depends on torchaudio forced_align, which torchaudio removed in 2.9, so pin torchaudio<2.9.
- Fit for Hindi/Hinglish: Use as the manifest/sharding format for the final Hindi/Hinglish dataset (especially if training with ZipVoice, icefall or NeMo); not the curation engine itself.
- Verified: GitHub tree lhotse/workflows, lhotse/bin/modes/workflows.py, recipes list, PyPI JSON, 2026-11-19; last commit 2026-11-09

**whisper-diarization (MahmoudAshraf97)** (Mahmoud Ashraf (community)). <https://github.com/MahmoudAshraf97/whisper-diarization>. Open source: yes; ready to use: partial; TTS-specific: no; licence: BSD-2-Clause; active, last activity 2026-08.

- Stages: Demucs htdemucs --two-stems=vocals (disable with --no-stem) -> faster-whisper ASR (default medium.en, --language, --suppress_numerals) -> ctc-forced-aligner word timestamps -> NeMo diarization: MSDD (MarbleNet VAD + TitaNet embeddings) by default or --diarizer sortformer -> word-speaker mapping re-aligned at sentence ends using deepmultilingualpunctuation (punctuation model only for en, fr, de, es, it, nl, pt, bg, pl, cs, sk, sl). Output: speaker-attributed transcript (txt + SRT).
- In / out: Single audio file -> Speaker-labelled transcript .txt and .srt (no segmented clips or manifest)
- Languages: Whisper languages incl. Hindi ('hi' -> 'hin' for the aligner); punctuation realignment not available for Hindi; default model is English-only medium.en
- Scale and GPU: Single file, single GPU (diarize_parallel.py runs NeMo and Whisper concurrently with >= 10 GB VRAM); GPU: Recommended
- Built: None documented (general transcription tool)
- Strengths: Popular (5.7k stars) single-script chain of separation + Whisper + CTC alignment + NeMo diarization; good for diarizing podcasts before cutting per-speaker clips.
- Limits: README: overlapping speakers not handled; parameters hard-coded in diarize.py/helpers.py; outputs transcripts not training segments; no quality filtering.
- Fit for Hindi/Hinglish: Useful for diarizing multi-speaker Hindi podcasts in a pinch; you still need segmentation, quality filters and a Hindi ASR swap.
- Verified: GitHub README, helpers.py and diarize.py read 2026-11-19; last commit 2026-08-15

**Vakyansh Intelligent Data Pipeline + Data Acquisition Pipeline (EkStep)** (EkStep Foundation (Open-Speech-EkStep / Vakyansh)). <https://github.com/Open-Speech-EkStep/audio-to-speech-pipeline>. Open source: yes; ready to use: partial; TTS-specific: no; licence: MIT; stale, last activity 2022-03.

- Stages: Data acquisition: Scrapy 2.4.0 spiders + youtube-dl (channel or file mode, YouTube API mode, Selenium Google/YouTube crawlers) uploading to a GCS bucket with metadata files. Intelligent Data Pipeline (Airflow DAGs on Kubernetes/GCP): audio processing = convert to WAV, VAD chunking (aggressiveness default 2, retried higher if chunk > max_duration), per-chunk SNR with rejection below a configured threshold, checksum duplicate detection, catalogue in PostgreSQL; audio analysis = pre-trained language ID confidence per chunk, speaker clustering on embeddings (min_cluster_size 4, partial_set_size 15000, fit_noise_on_similarity 0.77, min_samples 2; Resemblyzer-style embeddings), gender classifier; data balancing by gender ratio, per-speaker duration, SNR range (example gte 15, lte 75); audio validation CSV reports; transcription via Google STT (e.g. hi-IN) or Azure STT (centralindia) with per-language text sanitisation; ULCA export module.
- In / out: Web/YouTube crawls into GCS buckets, or any raw audio source -> WAV chunks in buckets + PostgreSQL catalogue (speaker, gender, SNR), embeddings, CSV validation reports, transcripts paired for fine-tuning; ULCA format
- Languages: Built for Indian languages; docs examples use Hindi (hi-IN), Telugu, Kannada; transcription relies on paid Google/Azure STT
- Scale and GPU: Kubernetes pods (parallelism setting) orchestrated by Airflow / Cloud Composer; docs: '1,000 hours of raw data -> ~600 h pretraining + ~400 h fine-tuning in 2-3 days'; GPU: Not required for most stages (cloud STT); embeddings/LID models benefit from GPU
- Built: Vakyansh Indic ASR training data (README: part of Vakyansh's recipes to build speech recognition models); docs example: 1,000 h raw -> ~600 h pretraining + ~400 h fine-tuning
- Strengths: Only open, India-built end-to-end crawl-to-catalogue pipeline with speaker clustering, gender balancing and dedup; designed around Hindi and other Indic YouTube audio.
- Limits: Tightly bound to GCP (buckets, Cloud SQL, Composer) and paid cloud STT; no music separation, MOS or alignment; ASR-oriented; unmaintained since 2022 and old dependencies (youtube-dl 2020.9.20).
- Fit for Hindi/Hinglish: Reference design for crawling and speaker-balancing Hindi YouTube at scale; reuse its clustering/balancing logic, not the GCP stack.
- Verified: GitHub READMEs and package tree (audio-to-speech-pipeline last commit 2022-03-22; data-acquisition-pipeline 2021-04-28) and open-speech-ekstep.github.io/intelligent_data_pipelines docs, 2026-11-19

**Fish Audio Preprocessor (fish-audio-preprocess, fap)** (Fish Audio). <https://github.com/fishaudio/audio-preprocess>. Open source: yes; ready to use: yes; TTS-specific: yes; licence: Apache-2.0; stale, last activity 2024-09.

- Stages: CLI 'fap': convert video/audio to wav; separate (Demucs, default model htdemucs, keep track vocals); slice-audio (librosa.effects.split silence slicing; min duration 6.0 s, max 30.0 s, pad silence 0.4 s, top_db 60 defaults); loudness-norm (peak -1 dB, -23 LUFS, 0.4 s block); resample; length statistics; transcribe to .lab with Whisper (default medium) or FunASR (iic/SenseVoiceSmall), default language zh; merge-lab into list files 'PATH|spk|LANG|TEXT' (Bert-VITS2 / GPT-SoVITS style).
- In / out: Folders of audio or video -> Sliced WAVs + .lab transcripts; merged list file
- Languages: Whisper path covers Hindi; FunASR/SenseVoice path does not
- Scale and GPU: Single machine, multiprocess (num_workers default cpu_count); GPU: For Demucs and ASR
- Built: Fish-Speech / Bert-VITS2 community voice datasets (no named corpus)
- Strengths: Small, scriptable CLI covering the separation -> slice -> loudness -> transcribe chain used by voice-cloning communities.
- Limits: No diarization, quality scoring, LID or alignment; energy-based slicing; defaults are Chinese-centred; inactive since 2024-09.
- Fit for Hindi/Hinglish: Handy utility for cleaning a few hours of one Hindi speaker's audio; not a curation framework.
- Verified: GitHub README and fish_audio_preprocess/cli/*.py read 2026-11-19; PyPI JSON; last commit 2024-09-17

**NeMo CTC-Segmentation dataset creation tool** (NVIDIA). <https://github.com/NVIDIA-NeMo/Speech/tree/main/tools/ctc_segmentation>. Open source: yes; ready to use: yes; TTS-specific: no; licence: Apache-2.0; maintained, last activity 2026-09.

- Stages: For long audio with a known transcript (audiobooks, lectures, broadcasts): prepare_data.py splits text into sentences and normalises it (normalization_helpers.py, LANGUAGE default 'en') -> run_ctc_segmentation.py aligns sentences to audio with a NeMo CTC model (MIN_SCORE -2, MAX_SEGMENT_LEN 30, OFFSET 0; can run several window sizes) -> cut_audio.py writes segments + NeMo manifest -> run_filter.sh transcribes segments with an ASR model and get_metrics_and_filter.py drops by CER_THRESHOLD 30, WER_THRESHOLD 75, CER_EDGE_THRESHOLD 60, LEN_DIFF_RATIO_THRESHOLD 0.3, MIN_DURATION 1 s, MAX_DURATION 20 s; verify_segments.py for spot checks.
- In / out: Long audio files + matching plain-text transcripts -> Segmented WAVs + NeMo JSONL manifest with alignment scores and CER/WER
- Languages: Any language with a NeMo CTC model and a character vocabulary; Hindi works with an IndicConformer CTC checkpoint, but sentence splitting/normalisation helpers are tuned for en/es/ru
- Scale and GPU: Single node, joblib parallelism (NUM_JOBS); GPU: Recommended for alignment/ASR
- Built: NeMo ASR training sets from audiobook-style data (per tutorial)
- Strengths: Ready path for the cleanest TTS source type: long, well-read audio (audiobooks, AIR/DD news with scripts) plus its text; documented filter thresholds.
- Limits: Needs an existing transcript; thresholds are ASR-oriented (CER <= 30% is far too loose for TTS); text helpers not Indic-aware.
- Fit for Hindi/Hinglish: Use for Hindi audiobooks/news with published scripts: align with an IndicConformer CTC model, then tighten CER to a few percent for TTS.
- Verified: GitHub README, run_segmentation.sh and run_filter.sh in NVIDIA-NeMo/Speech read 2026-11-19; last commit touching tools/ctc_segmentation 2026-09-03

**k2 text_search (Libriheavy alignment pipeline)** (k2-fsa (Next-gen Kaldi)). <https://github.com/k2-fsa/text_search>. Open source: yes; ready to use: partial; TTS-specific: no; licence: Apache-2.0 (libriheavy repo); text_search shows no licence on GitHub; maintained, last activity 2025-06.

- Stages: General long-audio-to-long-text alignment: split long audio into overlapping chunks -> ASR (icefall/k2 model) on chunks to get tokens + timestamps -> merge overlapping chunks into utterances by timestamps -> fast approximate text search (suffix-array based, C++ with Python bindings) to locate each recognised span in the much longer reference text (book) -> Levenshtein-style alignment, split into short segments and exclude audio not matching the text -> Lhotse cuts (k2) and Kaldi dirs, keeping both original book text with casing/punctuation ('texts') and normalised decoding ('pre_texts') plus preceding-text context. Also a subtitle recipe.
- In / out: Long audio + much longer reference text (books, subtitles, scripts) -> Lhotse cuts (jsonl.gz) and Kaldi-format dirs with cased/punctuated and normalised text
- Languages: Language-agnostic search; needs an ASR model for the target language (Libriheavy used English icefall models)
- Scale and GPU: Multi-process (matching_parallel.py); built 50,000 h Libriheavy; GPU: For the ASR step
- Built: Libriheavy (50,000 h English with punctuation, casing and context); Raon-OpenTTS pool includes it
- Strengths: Best open tool for aligning long recordings to long, loosely matching texts (audiobooks with full book text) while keeping original punctuation and casing, which TTS needs.
- Limits: Needs a target-language k2/icefall-compatible ASR; recipe scripts are Libriheavy-specific; no quality or speaker stages.
- Fit for Hindi/Hinglish: For Hindi audiobooks or narrated literature with full source text: run a Hindi ASR, then text_search to recover punctuated Devanagari transcripts aligned to audio.
- Verified: GitHub READMEs (text_search last commit 2025-06-30; libriheavy 2024-09-10), examples/libriheavy/run.sh, PyPI JSON, 2026-11-19

**ESPnet2 TTS data recipes (egs2/TEMPLATE/tts1 + Indic recipes)** (ESPnet (CMU WAVLab and community)). <https://github.com/espnet/espnet/tree/master/egs2/TEMPLATE/tts1>. Open source: yes; ready to use: yes; TTS-specific: yes; licence: Apache-2.0; active, last activity 2026-11.

- Stages: tts.sh stages: 1 corpus-specific data prep (local/data.sh, Kaldi-style wav.scp/text/utt2spk) -> 2 format wav.scp (resample to fs, default 16000; indic_speech uses 24000) -> 3.1 speaker embeddings (spk_embed_tool espnet default; also speechbrain, rawnet, kaldi x-vector) -> 3.2 speaker id / 3.3 language id files -> 4 remove long/short data (min_wav_duration 0.1 s, max_wav_duration 20 s) -> 5 token list with text cleaner (default tacotron) and G2P (default g2p_en; Hindi recipe uses espeak_ng_hindi phonemes) -> 6-8 stats/training/decoding -> 9 scoring via VERSA -> 10-11 pack and upload to HF. Recipes exist for indic_speech (IndicSpeech Hindi TTS corpus), cmu_indic, emilia, ljspeech, vctk; ASR recipes for kathbath, ms_indic_18, mucs21_subtask1/2, spring_speech.
- In / out: Corpus-specific raw data via local/data.sh -> Kaldi-style data dirs + dumped features/tokens for ESPnet training
- Languages: Hindi works out of the box for the TTS front-end (espeak_ng_hindi G2P in indic_speech recipe, --lang hi); Hindi-English code-switching appears only in the ASR recipe egs2/mucs21_subtask2/asr1 (lang=hi-en)
- Scale and GPU: Single node or cluster via cmd.sh (Slurm/SGE/PBS backends); GPU: For training and embedding extraction
- Built: ESPnet TTS model zoo (LJSpeech, VCTK, IndicSpeech Hindi, CMU Indic...)
- Strengths: End-of-pipeline TTS data preparation that is reproducible and Indic-aware (Hindi espeak-ng G2P, speaker embeddings, duration filtering, VERSA scoring hook).
- Limits: Assumes an already curated corpus (no VAD, separation, ASR labelling or quality gating of raw audio); Kaldi-style plumbing.
- Fit for Hindi/Hinglish: Final packaging step if training an ESPnet TTS on the curated Hindi/Hinglish set; for codec-LM TTS use Lhotse/WebDataset instead.
- Verified: egs2/TEMPLATE/tts1/tts.sh stages and defaults, egs2/indic_speech/tts1 README and run.sh, egs2/mucs21_subtask2/asr1/run.sh, egs2 listing, 2026-11-19; last repo commit 2026-11-18 (commits.atom)

**Coqui TTS dataset utilities (idiap coqui-ai-TTS fork)** (Idiap Research Institute (fork of Coqui AI)). <https://github.com/idiap/coqui-ai-TTS>. Open source: yes; ready to use: yes; TTS-specific: yes; licence: MPL-2.0; active, last activity 2026-11.

- Stages: CLI scripts: resample.py; remove_silence_using_vad.py (Silero VAD via torch.hub, trims only leading/trailing non-speech by default, optional full trimming, CUDA/ONNX, multiprocess); compute_embeddings.py (speaker embeddings for multi-speaker training); compute_statistics.py; find_unique_chars.py / find_unique_phonemes.py (character and phoneme inventory checks). Notebooks: AnalyzeDataset, CheckDatasetSNR, CheckPitch, CheckSpectrograms, PhonemeCoverage. formatters.py converts corpus layouts (ljspeech, vctk, libri_tts, common_voice, mailabs, mls, css10, emotion, kokoro, open_bible and others) into Coqui's training format.
- In / out: An already segmented TTS corpus (LJSpeech-like or other supported layout) -> Trimmed WAVs, statistics, speaker embedding files; Coqui-formatted sample lists
- Languages: Language-agnostic utilities; phoneme checks via Coqui's phonemizers (espeak covers Hindi)
- Scale and GPU: Single machine, multiprocess; GPU: Optional
- Built: No named corpus (general Coqui/XTTS fine-tune preparation)
- Strengths: Final-mile sanity checks every TTS set needs: edge-silence trimming, character/phoneme inventory, SNR/pitch/length distributions.
- Limits: Post-curation utilities only (no segmentation, ASR or speaker diarization of raw audio).
- Fit for Hindi/Hinglish: Run find_unique_chars and the analysis notebooks on the final Hindi/Hinglish set to catch stray scripts and outlier clips; trim edges with the Silero script.
- Verified: GitHub tree TTS/bin, notebooks/dataset_analysis, remove_silence_using_vad.py, TTS/utils/vad.py, formatters.py (dev branch) 2026-11-19; last commit on dev 2026-11-16 (commits.atom)


### Dataset-specific pipelines

**LEMAS dataset pipeline** (LEMAS-Project (Zhao et al., arXiv 2601.04233)). <https://lemas-project.github.io/LEMAS-Project>. Open source: no (pipeline code not released); ready to use: no; TTS-specific: yes; licence: No licence shown on the LEMAS GitHub repos; maintained, last activity 2026-03.

- Stages: Paper Section 3.1: ingest existing audio-text corpora (GigaSpeech, GigaSpeech2, WenetSpeech4TTS, Emilia, MLS, mTEDx, Alcaim, Golos, YODAS) into one representation -> language-specific text normalisation + uroman romanisation (no G2P) -> MMS forced aligner via torchaudio (word boundaries + token posteriors) -> drop by average alignment confidence with dataset-specific thresholds in [0.2, 0.5] -> remove < 0.5 s or > 30 s and samples with silences > 4 s -> per-language characters-per-second bounds (values unpublished) -> script/emoji/symbol validation for 10 languages -> JSON with word timestamps and confidences, MP3 at original sample rate. No speech enhancement. Eval set: alignment score > 0.9, > 5 words, 3-15 s, end silence trimmed to <= 0.2 s, ~20% manually reviewed.
- In / out: Existing transcribed corpora (not raw untranscribed audio) -> JSON with word-level timestamps and confidence + MP3
- Languages: zh, en, ru, es, id, de, pt, vi, fr, it; no Hindi, though the MMS aligner + uroman method itself covers Hindi
- Scale and GPU: 150k+ hours processed; compute not stated; GPU: Yes (MMS aligner)
- Built: LEMAS-Dataset (150k+ h, 10 languages), LEMAS-TTS (F5-TTS based), LEMAS-Edit
- Strengths: Shows that alignment-confidence filtering with MMS + uroman alone can clean 150k h of existing ASR corpora for TTS; method maps directly onto Hindi (MMS has Hindi; uroman handles Devanagari and Latin Hinglish).
- Limits: Pipeline code unreleased; per-dataset thresholds and char-rate bounds unpublished; assumes transcripts already exist.
- Fit for Hindi/Hinglish: Recipe to re-filter existing Hindi ASR corpora (IndicVoices, Shrutilipi, Kathbath) into TTS-grade subsets via ctc-forced-aligner confidence + duration/pause/char-rate rules.
- Verified: arXiv 2601.04233 HTML read 2026-11-19; GitHub org LEMAS-Project listing (LEMAS-TTS last commit 2026-03-31, contains lemas_tts/ and uvr5/ only)

**OWSM v4 YODAS cleaning recipe (ESPnet egs2/owsm_v4)** (CMU WAVLab / ESPnet). <https://github.com/espnet/espnet/tree/master/egs2/owsm_v4/s2t1>. Open source: yes; ready to use: partial; TTS-specific: no; licence: Apache-2.0 (ESPnet); dataset CC-BY-3.0; active, last activity 2026-10.

- Stages: Stage 1 resegmentation: local/ctc_seg.py runs CTC segmentation with espnet/owsm_ctc_v3.2_ft_1B over YODAS2 long-form audio + subtitle text, then local/get_longform_from_reseg.py regroups into utterances up to 30 s. Stage 2 LID: local/lid.py runs speechbrain/lang-id-voxlingua107-ecapa on audio and fastText lid.176.bin on text; local/filter_lid.py drops utterances whose label matches neither. Stage 3: local/filter_score.py ranks CTC confidence of short utterances per language and keeps above a relative quantile (released subset yodas0.10 uses 0.10). local/convert_to_kaldi.py writes Kaldi-style data dirs.
- In / out: YODAS2 long-form audio + subtitle JSON (any long audio with approximate subtitles) -> Kaldi-style data directories (ESPnet); HF dataset espnet/yodas_owsmv4
- Languages: OWSM language list in ctc_seg.py includes hin plus asm, ben, guj, kan, mal, mar, ori, pan, tam, tel, urd; cleaned set covers 75 languages / 166k h (from 370k h, 149 languages per paper)
- Scale and GPU: Parallel jobs launched by the recipe on a cluster (cmd.sh: Slurm/queue backends via ESPnet); 370k h processed; GPU: Yes (OWSM-CTC 1B alignment, ECAPA LID)
- Built: espnet/yodas_owsmv4 (166k h, CC-BY-3.0) used to train OWSM v4 models
- Strengths: Released, language-aware recipe for turning YouTube audio with noisy subtitles into aligned, LID-checked utterances; Hindi is inside the aligner's language list; quantile thresholds avoid hand-tuning per language.
- Limits: ASR-oriented: no quality/MOS, diarization, separation or speaker filtering; segments regrouped up to 30 s (too long for many TTS models); Kaldi output format.
- Fit for Hindi/Hinglish: Good first pass for Hindi YouTube with subtitles (YODAS hi subsets or your own crawl): re-align with OWSM-CTC, LID-check (note Hinglish may fail VoxLingua 'hi' vs 'en' checks), then hand off to TTS-specific quality filtering.
- Verified: egs2/owsm_v4/s2t1/README.md and local/*.py on GitHub, HF card espnet/yodas_owsmv4, 2026-11-19; last commit touching egs2/owsm_v4 2026-10-16

**GigaSpeech 2 pipeline** (SpeechColab (SJTU, CUHK, Tsinghua, Seasalt AI and others)). <https://github.com/SpeechColab/GigaSpeech2>. Open source: yes; ready to use: partial; TTS-specific: no; licence: Apache-2.0; maintained, last activity 2026-04.

- Stages: crawler: yt-dlp over a list of YouTube channels (needs browser cookies file) -> convert_transcribe: resample to 16 kHz mono WAV, Whisper or faster-whisper transcription (default large-v3, --lang) -> force_alignment: torchaudio (>= 2.1.0) MMS-style CTC forced alignment with uroman submodule, ISO 639-2 code -> segmentation/filter_manifest.py: character-set filter per language, fastText lid.176.bin text LID with confidence_threshold 0.95, AudioDurationFilter min 1 s / max 30 s -> segment.sh cuts audio. Paper adds iterative noisy-student pseudo-label refinement (not in repo).
- In / out: YouTube channel list (channel name + @id) -> Segmented WAV + JSONL manifests; Lhotse recipe for the released corpus
- Languages: Built for Thai, Indonesian, Vietnamese; pipeline is generic (Whisper + MMS aligner + fastText all cover Hindi); the char-set filter must be rewritten for Devanagari/Latin Hinglish
- Scale and GPU: Shell scripts with list-based parallelism (segment_from_list.sh, force_align_from_list.sh); 30,000 h raw processed; GPU: Yes (Whisper large-v3, alignment)
- Built: GigaSpeech 2 raw (~30k h) and refined (10,262 h th / 5,714 h id / 6,039 h vi)
- Strengths: The clearest open recipe for a low-resource language from YouTube channels: crawl -> Whisper -> align -> LID/charset/duration filter -> cut; small, readable scripts.
- Limits: ASR-oriented (no quality, speaker or separation stages); torchaudio alignment pinned to old versions; refinement (NST) code absent; crawler requires cookies.
- Fit for Hindi/Hinglish: Template for crawling Hindi/Hinglish YouTube channels and getting aligned, LID-checked segments; then add Emilia/Curator-style TTS quality and speaker filters.
- Verified: GitHub README and pipeline/*/README.md + filter_manifest.py, convert_and_transcribe.py read 2026-11-19; last commit 2026-04-28

**IndicVoices-R restoration pipeline** (AI4Bharat (IIT Madras)). <https://github.com/AI4Bharat/IndicVoices-R>. Open source: no (pipeline code not released); ready to use: no; TTS-specific: yes; licence: CC-BY-4.0 (repo/data); stale, last activity 2024-12.

- Stages: Paper: keep 44.1 kHz extempore and read speech, drop > 30 s, upmix mono to stereo with ffmpeg -> HTDemucs (demix + noise reduction) -> VoiceFixer (dereverberation) -> DeepFilterNet3 (remove VoiceFixer artefacts) -> filters C50 >= 30 dB, SNR >= 25 dB, 0.2 s < duration < 30 s, pitch mean <= 350 Hz, pitch std <= 150 Hz, speaking rate <= 30 chars/s, CER between IndicVoices' two human transcript levels <= 5% -> PyDub normalize loudness with 0.1 dB headroom; verbatim text kept. Manifest fields (snr, c50, utterance_pitch_mean/std) follow the dataspeech/Brouhaha naming. NORESQA-MOS used only for reporting.
- In / out: IndicVoices ASR recordings (crowd-collected, human-transcribed) -> Per-language tar of WAV + manifest (text, verbatim, normalized, speaker_id, gender, age_group, district, state, snr, c50, pitch, cer...)
- Languages: All 22 scheduled Indian languages incl. Hindi; enhancement models are English-trained but the paper reports good cross-lingual generalisation
- Scale and GPU: Not stated; 1,704 h from 10,496 speakers output; GPU: Yes (HTDemucs, VoiceFixer, DeepFilterNet3)
- Built: IndicVoices-R (1,704 h, 22 languages, 10,496 speakers); VoiceCraft Indic TTS baseline; reused in the Rasmalai description dataset (arXiv 2505.18609)
- Strengths: The only published restoration-plus-filter recipe validated on Hindi and 21 other Indic languages, with concrete thresholds; shows that crowd-recorded Indic ASR speech can be lifted to TTS quality.
- Limits: Pipeline code not released; three chained enhancers can leave artefacts and flatten expressivity; depends on two-level human transcripts for the CER filter, which raw web audio lacks (replace with ASR-vs-ASR CER).
- Fit for Hindi/Hinglish: Copy its thresholds (SNR >= 25, C50 >= 30, <= 30 chars/s) for Hindi read/extempore speech; for expressive podcast data prefer filtering over three-stage restoration.
- Verified: GitHub README and tree (VoiceCraft/, assets/, data_links.txt only; last commit 2024-12-11), arXiv 2409.05356v2 HTML, 2026-11-19

**IndicWav2Vec pretraining data scripts (AI4Bharat)** (AI4Bharat (IIT Madras)). <https://github.com/AI4Bharat/IndicWav2Vec/tree/main/data_prep_scripts>. Open source: yes; ready to use: partial; TTS-specific: no; licence: MIT; maintained, last activity 2025-08.

- Stages: dw_util.sh / process_data.sh: youtube_dl / yt_dlp download of per-language URL lists, extract WAV and downsample to 16 kHz -> vad.py with webrtcvad -> snr_filter.py with WADA-SNR, files with snr < 15 moved to snr_rejected -> chunking.py with pydub splitting files longer than 25 s. Also NoA (News on AIR) path with normalize_sr.sh. Fine-tuning scripts (ft_scripts) build manifests for labelled corpora.
- In / out: Per-language lists of YouTube URLs (data_prep_scripts/urls) or News on AIR downloads -> Unlabelled 16 kHz WAV chunks per language folder (fairseq manifests via manifest_creation.py)
- Languages: Indian languages incl. Hindi (URL lists per language); unlabelled audio only, no transcripts
- Scale and GPU: Single machine, thread-parallel downloads, per-language-folder parallelism; GPU: No
- Built: IndicWav2Vec pretraining corpus (YouTube + NoA audio for 40 Indian languages per paper)
- Strengths: Ready Hindi/Indic YouTube URL lists and a very light download -> VAD -> WADA-SNR -> chunk chain.
- Limits: Unlabelled-audio pipeline (no ASR, speaker, music or quality-MOS stages); WADA SNR >= 15 is loose for TTS; webrtcvad is crude.
- Fit for Hindi/Hinglish: Source of seed Hindi YouTube channel lists and a cheap first SNR gate; everything TTS-specific has to be added downstream.
- Verified: GitHub tree and data_prep_scripts/pret_scripts readme, snr_filter.py, vad.py, chunking.py read 2026-11-19; last repo commit 2025-08-28

**WenetSpeech-Pipe (WenetSpeech-Yue / WenetSpeech-Chuan)** (ASLP-lab (Northwestern Polytechnical University) with WeNet, AISHELL, TeleAI, HKUST). <https://github.com/ASLP-lab/WenetSpeech-Yue>. Open source: no (pipeline code not released); ready to use: no; TTS-specific: partly; licence: Apache-2.0 (repo); maintained, last activity 2026-06.

- Stages: README: collect in-the-wild recordings (storytelling, drama, commentary, vlogs, news, education...) -> VAD into utterances -> speaker attributes: pyannote diarization + Vox-Profile age/gender -> quality: Brouhaha SNR, DNSMOS MOS, bandwidth detection -> multi-system ASR: SenseVoice, TeleASR (commercial, China Telecom), Whisper -> text post-processing (punctuation removal, traditional-to-simplified, normalisation; text_postprocessing.py) -> extended ROVER voting with DP alignment, edit-distance outlier removal, per-utterance voting confidence plus pinyin-level pronunciation confidence -> Qwen3-4B minimal LLM correction referencing all hypotheses.
- In / out: In-the-wild web audio -> Utterances with transcripts, confidence, speaker id, age, gender, SNR, MOS, bandwidth
- Languages: Cantonese (Yue) and Sichuanese (Chuan); method (multi-ASR ROVER + LLM fix) transfers to Hindi/Hinglish with Indic ASRs
- Scale and GPU: Not stated; ~21,800 h Cantonese produced; GPU: Yes
- Built: WenetSpeech-Yue (~21,800 h), WSYue-ASR-eval / WSYue-TTS-eval; CosyVoice2-Yue and Llasa-1B-Yue TTS
- Strengths: Multi-ASR ROVER voting with confidence and LLM correction is the best documented answer to noisy pseudo-labels for a low-resource, code-switching language; also attaches age/gender/SNR/MOS/bandwidth for TTS selection.
- Limits: Most stage code unreleased; relies on a commercial ASR; Cantonese-specific normalisation.
- Fit for Hindi/Hinglish: Copy the ROVER + LLM-correction idea for Hinglish transcripts (vote across IndicConformer, Whisper, Qwen3-ASR; correct with a Hindi-capable LLM); confidence becomes a TTS filter.
- Verified: GitHub README (WenetSpeech-Pipe section) and tree of ASLP-lab/WenetSpeech-Yue (last commit 2026-06-06), 2026-11-19

**MMS data_prep (align_and_segment, fairseq)** (Meta AI (FAIR)). <https://github.com/facebookresearch/fairseq/tree/main/examples/mms/data_prep>. Open source: yes; ready to use: partial; TTS-specific: partly; licence: MIT (fairseq code); MMS alignment model weights CC-BY-NC per MMS release; stale, last activity 2024-01.

- Stages: text_normalization.py + norm_config.py (per-language punctuation lists) -> uroman romanisation -> MMS CTC forced alignment via torchaudio (open-sourced in torchaudio PR 3348; README asks for torchaudio nightly) -> one output segment (FLAC) per line of the input transcript -> manifest.json with audio_start_sec, audio_filepath, duration, text, normalized_text. README recommends NeMo Speech Data Explorer to inspect results.
- In / out: Long audio + transcript file with one segment per line -> FLAC segments + JSON manifest (NeMo-style fields)
- Languages: 1,100+ languages via uroman, incl. Hindi (--lang hin) and romanised Hinglish
- Scale and GPU: Single file per call; script-level parallelism; GPU: Recommended
- Built: MMS-lab segmented read-speech data (paper) used for MMS ASR and MMS-TTS
- Strengths: The original recipe used to cut long read-speech recordings for 1,100+ languages; handles Devanagari and mixed scripts via uroman.
- Limits: Depends on torchaudio forced_align, which torchaudio removed in 2.9 (use ctc-forced-aligner instead); no confidence-based filtering in the script; inactive since 2024-01.
- Fit for Hindi/Hinglish: Use the method (or its maintained successor ctc-forced-aligner) to cut long Hindi read-speech/audiobook audio with scripts into sentence clips.
- Verified: fairseq examples/mms/data_prep README and file list read 2026-11-19; last commit touching the folder 2024-01-24

**CS-YODAS code-switch mining pipeline** (Academic (authors of arXiv 2606.11514; HF user byan)). <https://huggingface.co/datasets/byan/cs-yodas>. Open source: no (pipeline code not released); ready to use: no; TTS-specific: no; licence: Dataset Creative Commons (exact licence not checked); no code licence (code not released); maintained, last activity 2026-06.

- Stages: Paper: start from YODAS segments cleaned by OWSM v4 (with automatic transcripts) -> text-only LID per transcript line with Qwen3-14B returning primary + other languages; keep lines with >= 2 languages -> human annotators answer five questions (Q1-Q5: Yes/No/I can't tell) on samples -> their answers become in-context examples for an LLM that answers Q1-Q5 on all candidates; keep Q1-Q4 = Yes and Q5 = No -> merge CS segments within 30 s and add 15 s context padding each side. Precision of mined code-switch segments rose from 18.0% (mine_iter0) to 70.0% (mine_iter1). No audio LID or forced alignment step described.
- In / out: OWSM v4-cleaned YODAS segments with transcripts -> HF dataset of code-switched segments with context chunks
- Languages: 7 matrix languages incl. Hindi: hin 6.3 h code-switched / 21.2 h with context, CS rate 29.7% (Table 4); total 37.3 h CS / 312.7 h contextual
- Scale and GPU: Not stated; GPU: Yes (14B LLM)
- Built: CS-YODAS (Creative Commons-licensed per abstract)
- Strengths: Only pipeline found that explicitly mines Hindi-English code-switching from in-the-wild YouTube; LLM-with-human-examples loop is cheap to replicate.
- Limits: Code unreleased; transcripts are YODAS automatic/manual subtitles (often Romanised or Devanagari-inconsistent); tiny Hindi yield (6.3 h); no audio quality stages.
- Fit for Hindi/Hinglish: Directly reusable idea for finding Hinglish segments: run an LLM LID over Hindi/English YouTube transcripts, validate with a few hundred human judgements, then pass hits to TTS quality filters.
- Verified: arXiv 2606.11514 abstract and HTML v1 read 2026-11-19 (HF dataset card not opened)

**Raon-OpenTTS data pool and rank filter (KRAFTON)** (KRAFTON). <https://github.com/krafton-ai/RAON-OpenTTS>. Open source: yes; ready to use: partial; TTS-specific: yes; licence: Apache-2.0; maintained, last activity 2026-05.

- Stages: download_datasets.sh pulls 13 public English sources (Emilia ~50K h, Emilia-YODAS2 ~100K h, LibriHeavy ~50K h, GigaSpeech ~10K h, VoxPopuli ~24K h, People's Speech clean ~12K h / dirty ~18K h, HiFi-TTS 2 ~10K h, LibriTTS-R ~585 h, SPGISpeech ~5K h, SPGISpeech2-Cut ~3K h, YouTube Commons ~200K h, LibriLight text-corrected ~60K h) -> per-segment scores DNSMOS OVRL, WER and VAD ratio (read from pre-computed Arrow columns) -> build_filter_index.py ranks each metric and drops the worst fraction (README: 'removing the bottom 15%') -> keep-indices JSON -> prepare_arrow.py / prepare_duration.py for F5-TTS training.
- In / out: Public English corpora (HF datasets) -> Arrow datasets + keep-index JSON; HF dataset KRAFTON/Raon-OpenTTS-Pool with core split
- Languages: English only
- Scale and GPU: 615K h pool / 240M segments -> 510.1K h Core / 194.5M segments; GPU: Scoring (DNSMOS, ASR) needs GPUs; ranking script is CPU
- Built: Raon-OpenTTS-Core; Raon-OpenTTS-0.3B and 1B (F5-TTS DiT) models
- Strengths: Shows that a simple relative filter (drop worst 15% on DNSMOS + WER + VAD ratio) over a huge open pool is enough for a competitive open-data TTS; fully open data and code.
- Limits: Score computation scripts not visible in the repo (filter reads pre-computed columns); English only; aggregation of existing corpora, not raw-audio curation.
- Fit for Hindi/Hinglish: Pattern for the final selection step of a Hindi/Hinglish pool: compute DNSMOS/UTMOS, ASR-CER and speech ratio per segment, drop the bottom quantile per source instead of hand-tuned absolute thresholds.
- Verified: GitHub README, scripts/data/build_filter_index.py and download_datasets.sh read 2026-11-19; last commit 2026-05-21; arXiv 2605.20830 abstract

**NaturalVoices pipeline (MSP-Podcast sourcing)** (UT Dallas MSP Lab / JHU SMILE Lab). <https://github.com/Lab-MSP/NaturalVoices>. Open source: yes; ready to use: partial; TTS-specific: partly; licence: MIT (code); stale, last activity 2024-11.

- Stages: Podcast-level: Faster-Whisper ASR, pyannote diarization + VAD + speaker overlap, speech/music classification -> utterances defined from Whisper segments (generate_utt) -> utterance-level: emotion categories with PEFT-SER (WavLM + LoRA; anger, sadness, happiness, neutral), emotion attributes valence/arousal/dominance with 3loi/SER-Odyssey-Baseline-WavLM-Multi-Attributes, age/gender with audeering w2v2-age-gender, AST sound-event detection (527 classes), WADA-SNR, TorchAudio-Squim (PESQ, STOI, SI-SDR, MOS) and DNSMOS Pro; speaker labels mapped to MSP-Podcast annotations. VC subset filters: label 'Speech', exactly one speaker, 1-20 s, DNSMOS >= 2.6, SNR >= 30, ASR confidence >= 0.7 (870.26 h). Music/noise detection is used for labelling and filtering, not removal.
- In / out: Podcast audio (MSP-Podcast sources) -> Pickled per-podcast predictions (vad, pyannote, faster-whisper) + all_data.json utterance-level predictions
- Languages: English podcasts; emotion models trained on English MSP-Podcast
- Scale and GPU: Notebook-based, single node; 5,049 h processed; GPU: Yes
- Built: NaturalVoices (5,049 h spontaneous podcast speech), NaturalVoices_VC_870h and EVC subsets
- Strengths: Released, emotion-rich podcast labelling chain (categorical + VAD-attribute emotion, age/gender, sound events, SQUIM, DNSMOS Pro) with concrete subset thresholds: closest open template for expressive conversational data.
- Limits: Jupyter notebooks, not a packaged pipeline; English emotion models; inactive since 2024-11.
- Fit for Hindi/Hinglish: Copy its utterance-level emotion/attribute labelling for expressive Hindi/Hinglish podcasts (swap in multilingual emotion models, validate on Hindi), and its 1-speaker + SNR + DNSMOS + ASR-confidence subset rule.
- Verified: GitHub README and pipeline_code listing (last commit 2024-11-01), HF dataset card JHU-SmileLab/NaturalVoices_VC_870h, arXiv 2511.00256 HTML, 2026-11-19

**DuplexChat-Pipe (sarulab-speech)** (University of Tokyo, Saruwatari Lab (sarulab-speech)). <https://github.com/sarulab-speech/DuplexChat>. Open source: yes; ready to use: yes; TTS-specific: partly; licence: MIT (code and metadata); no rights to source audio; active, last activity 2026-07.

- Stages: Four concurrent thread pools: RSS pool parses the podcastindex.org feed DB and RSS feeds (--languages filter) -> download pool fetches audio, ffprobe duration -> diarize pool transcodes to 16 kHz mono and runs pyannote/speaker-diarization-community-1, extracts two-speaker dialogue runs (turns split on >= 5 s gaps; each dialogue >= 10 s and <= 10 min; no single speaker > 80% of turn time; episodes with < 4 valid dialogues dropped) -> separation pool runs DialogueSidon (gated sarulab-speech/DialogueSidon; joint separation, denoising, dereverberation) to write stereo MP3 (L = speaker A, R = speaker B). Post: filter_shards.py drops music-genre feeds, (audio_url, dialogue_idx) duplicates, and dialogues >= 1/3 of the episode; WebDataset shards; export of a metadata-only manifest; SQLite ledgers for resumable distributed crawling and reconstruction.
- In / out: podcastindex.org feed database + public RSS feeds -> WebDataset .tar.gz shards (stereo MP3 + meta.json + diarization.json); metadata-only JSONL manifests on HF
- Languages: Released corpus: English (282,634 h) and Japanese (132,723 h); RSS language filter is configurable, so Hindi feeds can be targeted, but there is no ASR or transcript stage
- Scale and GPU: Multi-node (stride sharding by feed, MPI/PBS job templates), resumable; produced 415k+ h; GPU: Yes (pyannote, DialogueSidon)
- Built: DuplexChat (en 282,634 h / ja 132,723 h of two-speaker dialogue)
- Strengths: Most scalable open podcast crawler found (podcastindex RSS, resumable, multi-node) with copyright-safe metadata-only release model; produces clean per-speaker channels for conversational/dialogue TTS.
- Limits: No ASR, LID, quality scoring or transcripts; dialogue-oriented (two-speaker); DialogueSidon weights gated; restoration may alter expressive timbre.
- Fit for Hindi/Hinglish: Best open starting point to harvest Hindi/Hinglish podcasts at scale (set --languages to Hindi feeds), then feed separated speaker channels into an ASR/alignment/quality stage (NeMo Curator or Emilia-style).
- Verified: GitHub README, src/duplexchat_pipe file list, cli.py, HF dataset card OpenT2S/DuplexChat, 2026-11-19; last commit 2026-07-05

**JTubeSpeech collection scripts** (University of Tokyo, Saruwatari Lab (sarulab-speech)). <https://github.com/sarulab-speech/jtubespeech>. Open source: yes; ready to use: partial; TTS-specific: no; licence: Apache-2.0; stale, last activity 2023-03.

- Stages: step1 make search words from a Wikipedia dump of the language; step2 query YouTube for video IDs; step3 check whether manual/automatic subtitles exist; step4 download videos with manual subtitles; step5 (ASR) CTC segmentation of subtitles against audio with an ESPnet2 ASR model (scripts/align.py), README example keeps segments with confidence score > -0.3; step5 (ASV) speaker-variation scoring to classify videos as TTS-voice, single-speaker or multi-speaker (README names a placeholder scripts/xxx.py; an x-vector extractor lives in the separate sarulab-speech/xvector_jtubespeech repo).
- In / out: Language code + Wikipedia dump (search terms) -> YouTube -> CSV lists of video IDs with subtitle flags; aligned segment lists
- Languages: Japanese corpus; ready ID lists for many languages incl. Hindi: hi/202203_middle.csv lists 132,175 videos with manual subtitles and 172,565 with automatic subtitles (also bn, ta, ur)
- Scale and GPU: Script-level; Japanese list has 110,000 subtitled videos (10,000 hours); GPU: For alignment (ESPnet ASR)
- Built: JTubeSpeech (Japanese ASR and ASV corpus)
- Strengths: Ready-made Hindi YouTube video-ID list with manual-subtitle flags (cheap source of aligned Hindi speech) and a CTC-confidence + speaker-variation recipe to separate monologues from dialogue.
- Limits: Lists date from 2022; YouTube download and ESPnet versions have moved on; no quality or music stages; Japanese-tuned search words.
- Fit for Hindi/Hinglish: Seed list for Hindi/Hinglish YouTube with human subtitles; re-align with OWSM-CTC or ctc-forced-aligner and pass to TTS quality filters.
- Verified: GitHub README (statistics table, steps) read 2026-11-19; last commit 2023-03-02

**PilotTTS data recipe (AMAP / Alibaba)** (AMAPVOICE (Alibaba AMAP)). <https://github.com/AMAPVOICE/PilotTTS>. Open source: no (pipeline code not released); ready to use: no; TTS-specific: yes; licence: Apache-2.0 (repo); active, last activity 2026-06.

- Stages: Paper Section 2: standardise format and rate -> pyannote speech activity and speaker-change detection -> DNSMOS, SenseVoiceSmall speech/non-speech classifier and SNR estimator; segments with MOS <= 3.5, non-speech or low SNR are flagged and enhanced with resemble-enhance -> multi-ASR transcription (Paraformer, FireRedASR, Whisper, internal) with cross-system agreement -> pyannote segmentation-3.0 overlap detection, forced alignment, hierarchical prosody annotation built on Qwen3 forced alignment -> 3D-Speaker-Toolkit speaker tagging -> spectral rolloff bandwidth check -> truncation detector and synthetic-speech detector -> keep samples passing all criteria; rejected samples kept with quality tags. ~200,000 h pre-training; 2,200 h emotion, 200 h paralinguistic, 16,000 h dialect post-training data.
- In / out: Large-scale Internet audio -> Not specified (tagged segments)
- Languages: Chinese (incl. 14 dialects) and English
- Scale and GPU: ~200k h processed; compute not stated; GPU: Yes
- Built: PilotTTS base and instruct models (CER 0.87% and SIM 0.862 on Seed-TTS test per README)
- Strengths: Most complete modern recipe in one place: enhance-only-flagged-segments, multi-ASR agreement, overlap, truncation and synthetic-speech detection, quality tags kept for later reweighting.
- Limits: Recipe described, operator code not in the repo as of 2026-11; Chinese/English only.
- Fit for Hindi/Hinglish: Checklist for a production Hindi/Hinglish filter: add truncation and synthetic-speech (TTS-generated audio) detectors, which web Hindi audio increasingly needs, and keep rejected clips with tags.
- Verified: GitHub README and tree (last commit 2026-06-02), arXiv 2605.27258v2 HTML, 2026-11-19

**People's Speech data pipelines (MLCommons galvasr2)** (MLCommons). <https://github.com/mlcommons/peoples-speech>. Open source: yes; ready to use: partial; TTS-specific: no; licence: Apache-2.0; stale, last activity 2023-05.

- Stages: Apache Spark pipeline (galvasr2/align/spark/align_cuda_decoder.py) over Internet Archive audio with existing transcripts: CUDA (GPU) ASR decoding of long audio -> forced alignment of decoded words to the provided transcript -> segment cutting -> stage 3 split by CER and licence: 'clean' max_cer 10.0, 'dirty' 10.0-36.0, durations 1,000-16,700 ms, separate CC-BY and CC-BY-SA subsets; outputs written to GCS work dirs.
- In / out: Long CC-licensed audio with transcripts (archive.org) -> Segmented audio + transcripts by subset (clean/dirty x licence) on GCS
- Languages: English
- Scale and GPU: Apache Spark on GCP (Dataproc-style), GPU decoding; GPU: Yes (CUDA decoder)
- Built: The People's Speech (~30,000 h English; clean/dirty subsets used in Raon-OpenTTS pool)
- Strengths: Only open Spark-scale forced-alignment pipeline found; CER-banded clean/dirty split is a reusable idea.
- Limits: Hard-wired to GCS paths and 2021-era stack; English models; unmaintained since 2023-05.
- Fit for Hindi/Hinglish: Design reference for Spark-based alignment at scale; for Hindi use NeMo Curator (Ray) instead.
- Verified: GitHub README and create_peoples_speech.sh read 2026-11-19; last commit 2023-05-16

**NVIDIA Granary pseudo-labelling pipeline (SDP config + Curator Granary v2)** (NVIDIA). <https://github.com/NVIDIA/NeMo-speech-data-processor/tree/main/dataset_configs/multilingual/granary>. Open source: yes; ready to use: yes; TTS-specific: no; licence: Apache-2.0 (code); nvidia/Granary dataset cc-by-4.0 (HF API cardData); active, last activity 2026-11.

- Stages: SDP config: FfmpegConvert to 16 kHz mono FLAC -> GetAudioDuration -> faster-whisper large-v3 pass-1 language detection (7 segments), keep if language == source_lang and probability >= min_audio_lid_probability 0.7 -> two-pass Whisper large-v3 transcription -> split Whisper segments into utterances, durations 0.1-40.0 s -> DetectWhisperHallucinationFeatures + regex (repeated n-grams, garbage tokens, filler phrases) -> punctuation and capitalisation restoration with vLLM Qwen/Qwen2.5-7B-Instruct-1M -> translation with utter-project/EuroLLM-9B-Instruct -> charset histogram ratio >= 0.8, FastText text LID >= 0.3, word-length ratio <= 4 -> Comet-QE (pymarian) score >= 0.75 -> decoder flags (<|emo:undefined|>, itn, pnc) -> optional ConvertToTarredAudioDataset (num_shards 16). Granary v2 in NeMo Curator adds Sortformer + Silero + CNN14 sound events + 3-model LID vote, Indic Canary + Hindi Parakeet ASR with hallucination checks, Qwen3-Omni ASR, and a text pipeline (entity recovery, punctuation, language verification, normalisation).
- In / out: Large noisy speech corpora (YODAS2, MOSEL, YouTube-Commons) as NeMo manifests -> NeMo manifests with transcripts + translations; NeMo/Lhotse tarred shards
- Languages: Release v1: 25 European languages (no Hindi). Granary v2 tutorials in Curator add Hindi (Indic Canary + Hindi Parakeet; benchmark 216,164 Hindi clips / 531.75763 h)
- Scale and GPU: SDP: single node multi-GPU; Curator Granary v2: Ray/Xenna on 8x H100 (Indic ASR 3,604.471 audio-hours/hour with Xenna); GPU: Yes (Whisper, vLLM, Comet-QE; H100-class for Granary v2 Indic)
- Built: nvidia/Granary (~643k h ASR / ~351k h AST); Canary/Parakeet multilingual training data
- Strengths: Released, documented recipe for hallucination-filtered Whisper pseudo-labels with LLM punctuation restoration (which TTS segmentation by sentence boundaries needs); Hindi path now in Curator.
- Limits: ASR/AST-oriented (no audio quality, speaker or style stages); 40 s segments; Indic Canary weights not public; EuroLLM translation irrelevant for TTS.
- Fit for Hindi/Hinglish: Reuse its LID gate, hallucination detectors and LLM punctuation restoration for Hindi/Hinglish transcripts, then hand segments to TTS quality filtering.
- Verified: SDP granary README and config.yaml (step list, thresholds, models), Curator granary_v2 READMEs, 2026-11-19


### Annotation and captioning pipelines

**Data-Speech (dataspeech, Parler-TTS annotation)** (Hugging Face). <https://github.com/huggingface/dataspeech>. Open source: yes; ready to use: yes; TTS-specific: yes; licence: MIT; stale, last activity 2024-09.

- Stages: main.py computes continuous tags on an HF dataset: speaking rate (nb_phonemes / utterance_length, phonemes from g2p), SNR and C50 reverberation (Brouhaha), pitch mean/std (PENN), optional TorchSQUIM PESQ/SI-SDR/STOI (--apply_squim_quality_estimation), speech monotony; scripts/metadata_to_text.py maps them to text bins using fixed bin edges (v02) so new data matches Parler-TTS bins; pitch keyword is relative to speakers of the same gender; scripts/run_prompt_creation.py uses an LLM (README examples: mistralai/Mistral-7B-Instruct-v0.2, meta-llama/Meta-Llama-3-8B-Instruct) via accelerate to write natural-language descriptions. README also suggests filtering datasets on SNR/reverberation tags.
- In / out: HF datasets dataset with audio + transcription columns (gender and speaker_id columns needed for pitch bins) -> HF datasets (pushed to Hub) with tag columns, text bins and a 'text_description' column
- Languages: Acoustic tags are language-agnostic; speaking-rate phonemisation uses the English g2p package, so Hindi/Hinglish needs a different phonemiser or character-rate; LLM prompt step is English. The ai4bharat/indic-parler-tts HF card links this repo and the Lyth and King method (RASMALAI used the same feature set).
- Scale and GPU: Single node; uses all visible GPUs for pitch/SNR/reverb and LLM prompt creation; cpu_num_workers for CPU steps; GPU: Recommended (Brouhaha, PENN, LLM)
- Built: Parler-TTS training sets (LibriTTS-R and MLS-English speaker descriptions), Jenny TTS tags example
- Strengths: Simplest open path from audio to Parler-style style captions (pitch, rate, noise, reverb, monotony, gender) with reusable bin edges; output is a Hub dataset.
- Limits: No emotion, accent or non-verbal tags (accent scripts still TODO); English g2p for rate; descriptions only cover a few acoustic attributes; repo inactive since 2024-09.
- Fit for Hindi/Hinglish: Use as the caption stage after segmentation: swap g2p for an Indic phonemiser or syllable rate, and add an emotion model before LLM description writing for Hindi/Hinglish.
- Verified: GitHub README read 2026-11-19; last commit 2024-09-03 (commits.atom)

**VoxBox annotation tools (Spark-TTS)** (SparkAudio (Spark-TTS authors)). <https://github.com/SparkAudio/VoxBox>. Open source: yes; ready to use: partial; TTS-specific: yes; licence: CC BY-NC-SA 4.0 (repo LICENSE); stale, last activity 2025-05.

- Stages: tools/annotation.py: load audio, remove silence on both ends (speech_duration), pitch mean/std (tools/audio_signal/pitch, PyWorld per paper), text normalisation with WeTextProcessing (tn.chinese / tn.english) and syllabification via g2p_en (English) and a Chinese syllable tokenizer -> speed = syllable_num / speech_duration. Paper: gender from a fine-tuned WavLM-large classifier (99.4% on AISHELL-3 test), not shipped in the tool. Metadata JSONL fields: language, age, gender, emotion, pitch, pitch_std, speed, duration, speech_duration, syllable_num, text, syllables, wav_path.
- In / out: Existing transcribed corpora (29 open datasets) -> Per-subset JSONL metadata + tar.gz audio on HF
- Languages: English and Chinese only (g2p_en, Chinese tokenizer); Hindi needs a Devanagari syllabifier
- Scale and GPU: Single process script; GPU: No for shipped tool (pitch, syllables)
- Built: VoxBox: 47,706,212 utterances, 102,500.26 h (47,627.15 h zh + 54,873.11 h en), used to train Spark-TTS
- Strengths: Syllable-based speaking-rate and pitch bins that Spark-TTS uses as controllable attributes; simple unified metadata schema across 29 corpora.
- Limits: Re-annotation of already-clean corpora, not raw-audio curation; gender/age/emotion models not released in the tool; NC-SA licence on the repo.
- Fit for Hindi/Hinglish: Borrow the metadata schema (gender, pitch, syllable speed) for Hindi/Hinglish controllable TTS; write a Devanagari + romanised syllable counter.
- Verified: GitHub README, tools/annotation.py, tools/text/text2syllable.py, LICENSE read 2026-11-19; last commit 2025-05-05

**SpeechCraft annotation pipeline** (Tsinghua University (THUHCSI)). <https://github.com/thuhcsi/SpeechCraft>. Open source: yes; ready to use: partial; TTS-specific: yes; licence: No licence file shown on GitHub; emphasis audio under EULA (non-commercial); maintained, last activity 2026-02.

- Stages: AutoPipeline.py scores each clip with expert models: gender alefiury/wav2vec2-large-xlsr-53-gender-recognition-librispeech, age audeering/wav2vec2-large-robust-24-ft-age-gender, ASR openai/whisper-medium or whisper-large-v3, English emotion iic/emotion2vec_base_finetuned (FunASR), Chinese emotion captions via SECap, plus pitch/energy/speed; Clustering.py bins raw scores into labels (pitch/speed/volume low-normal-high, age 5 bins, 7 emotions); llama-ft/llama_infer.py rewrites labels into natural-language descriptions with a LoRA-fine-tuned Baichuan2-13B-Base. Emphasis data (keyword stress) regenerated for AISHELL-3 and LibriTTS-R under EULA.
- In / out: Audio corpus scp list -> JSON with labels and natural-language style descriptions
- Languages: English and Chinese prompts/models; Hindi would need an emotion model validated on Hindi and an LLM that writes Hindi or English descriptions of Hindi speech
- Scale and GPU: Single node scripts; GPU: Yes (wav2vec2 classifiers, Whisper, 13B LLM)
- Built: SpeechCraft (~2,000 h, over 2 million clips, en + zh)
- Strengths: Richer captions than dataspeech (age, gender, emotion, emphasis, topic) with a released LoRA describer; label schema reusable.
- Limits: No licence file; describer fine-tuned on Chinese/English; emotion and age models not validated on Indic speech; operates on already-clean clips.
- Fit for Hindi/Hinglish: Template for the caption stage of expressive Hindi/Hinglish data: keep the expert-classifier + LLM-rewrite pattern, swap in a multilingual LLM and Hindi-validated emotion tagging.
- Verified: GitHub README and tree read 2026-11-19; last commit 2026-02-28

**ParaSpeechCaps scaling pipeline** (Diwan, Zheng, Harwath, Choi (paper authors)). <https://github.com/ajd12342/paraspeechcaps>. Open source: no (pipeline code not released); ready to use: no; TTS-specific: yes; licence: MIT (code); dataset and models CC-BY-NC-SA 4.0; maintained, last activity 2026-03.

- Stages: Paper: source = English Emilia with speakers under 5 minutes removed. Intrinsic (speaker-level) tags: VoxSim perceptual speaker embeddings (median over 10 utterances), Emilia speakers with cosine >= 0.8 to a human-tagged VoxCeleb speaker inherit its tags (ablation: WavLM-Large ECAPA-TDNN threshold 0.41). Situational tags: (1) expressivity filter with a dominance-valence-arousal classifier (keep any dimension < 0.35 or > 0.75), (2) semantic matching of transcripts with SFR-Embedding-Mistral (drops transcripts containing emotion keywords), (3) acoustic check with Gemini 1.5 Flash rating 5-point Likert, keep only 5. Basic tags via dataspeech (PENN pitch, g2p phonemes/s, Brouhaha SNR) + a gender classifier; captions written by Mistral-7B-Instruct-v0.2. 59 style tags.
- In / out: Emilia English segments + a human-tagged seed set (VoxCeleb speakers, Expresso and EARS utterances) -> HF dataset with tag lists and natural-language style prompts (342 h human PSC-Base + 2,427 h PSC-Scaled)
- Languages: English only
- Scale and GPU: Not stated; GPU: Yes (embedders, classifiers) + Gemini API
- Built: ParaSpeechCaps (59 tags); Parler-TTS mini v1 fine-tunes
- Strengths: Shows how to scale rare expressive tags cheaply: seed human labels + speaker-embedding propagation + text-semantic and audio-LLM agreement; reported human tag recall 50.3% intrinsic / 71.3% situational for the scaled set.
- Limits: Annotation code unreleased; English-only seeds; depends on a commercial audio LLM.
- Fit for Hindi/Hinglish: Recipe for expressive Hindi/Hinglish tags: hand-label a seed set of speakers/styles, propagate by speaker similarity, verify emotions with transcript semantics plus an audio LLM that understands Hindi.
- Verified: GitHub README (TODO list shows annotation pipeline not released; last commit 2026-03-26) and arXiv 2503.04713v2 HTML, 2026-11-19

**CapSpeech data and evaluation toolkit** (Helin Wang et al. (OpenSound HF org)). <https://github.com/WangHelin1997/CapSpeech>. Open source: yes; ready to use: partial; TTS-specific: yes; licence: CC BY-NC 4.0 (code, data, checkpoints); stale, last activity 2025-08.

- Stages: Paper: CapTTS-PT built from Emilia (reusing ParaSpeechCaps tags), MLS, GigaSpeech, CommonVoice; tags age/gender (w2v2 age-gender estimator), pitch and expressiveness (PENN), speaking rate (phonemes / silence-removed duration), binned as in Parler-TTS; captions by Mistral-7B-Instruct-v0.3 (GPT-4o-mini for AgentDB prompts); filters keep 3-18 s, Whisper WER <= 25%, Squim SNR >= 20 dB. Sound-event variant mixes LibriTTS-R with VGGSound, FSDKaggle2018, ESC-50 (394 event types) at -3 to 6 dB with MFA-chosen insertion points. Released code: training/inference for AR and NAR CapTTS models plus capspeech/eval scripts (age_gender, pitch, speed, UTMOS, ASR WER) and bin.json bin edges; the annotation/captioning scripts themselves are not in the repo.
- In / out: Public English corpora (audio downloaded separately) -> HF datasets with captions; evaluation scores
- Languages: English only (paper limitations)
- Scale and GPU: Not stated; 10,054,530 machine-annotated pairs + 358,783 human-annotated pairs; GPU: Yes
- Built: CapSpeech (CapTTS, CapTTS-SE, AccCapTTS, EmoCapTTS, AgentTTS benchmarks)
- Strengths: Released bin edges and attribute estimators (age/gender, pitch, speed) to check that captions match audio; documents concrete filter thresholds for captioned TTS data.
- Limits: Captioning pipeline scripts not released; non-commercial licence on code; English only.
- Fit for Hindi/Hinglish: Use its eval scripts to audit caption consistency of a Hindi/Hinglish captioned set; licence blocks commercial reuse of the code.
- Verified: GitHub README, tree (capspeech/ar, nar, eval; scripts/; docs/), docs/dataset.md and arXiv 2506.02863v1 HTML, 2026-11-19; last commit 2025-08-14

**Rasmalai / Indic Parler-TTS description pipeline (AI4Bharat)** (AI4Bharat (Indic Parler-TTS card) / RASMALAI paper authors). <https://huggingface.co/ai4bharat/indic-parler-tts>. Open source: no (pipeline code not released); ready to use: no; TTS-specific: yes; licence: Paper says models and code are released, but no annotation-code repository was found (GitHub AI4Bharat/Rasmalai and AI4Bharat/dataspeech return 404; HF dataset search for 'rasmalai' returned nothing); maintained, last activity 2025-05.

- Stages: Paper (Section on annotation): following Lyth and King / dataspeech, extract pitch (F0 mean and std), C50, SNR, speaking rate and PESQ; take age, gender, speaker id and emotion/style from source metadata where available; bin continuous values; Llama-3.1-8B-Instruct writes three caption types (Descriptive, Concise, Attribute-Robust); Descriptive captions translated into native languages with IndicTrans2. Sources: Rasa (~400 h, 20 speakers, 13 languages), IndicVoices (> 7,200 h, 22 languages), IndicVoices-R, IndicTTS, LIMMITS, GLOBE (535 h English, 164 accents). Totals: ~13,000 h and 24 million descriptions. The Indic Parler-TTS card lists its fine-tune subset: GLOBE 535.0 h, IndicTTS 382.0 h, LIMMITS 568.0 h, Rasa 288.0 h; Hindi 107.00 h / 46,135 utterances, English 802.81 h.
- In / out: Existing Indic and English TTS/ASR corpora with metadata -> Text descriptions per utterance (English + native-language translations)
- Languages: 23 Indian languages + English per abstract; Hindi present in the Indic Parler-TTS training mix (107.00 h)
- Scale and GPU: ~13,000 h annotated, 24 million descriptions; GPU: Yes (feature extractors, 8B LLM, IndicTrans2)
- Built: Rasmalai dataset; Indic Parler-TTS (Apache-2.0 model)
- Strengths: The only captioning pipeline validated on Hindi and other Indian languages; shows that dataspeech-style tags + metadata + an LLM is enough for a working Indic description-conditioned TTS.
- Limits: Annotation code not located; emotion/style labels come from source metadata (Rasa) rather than prediction, so it does not solve tagging unlabelled web audio; no Hinglish-specific handling.
- Fit for Hindi/Hinglish: Closest precedent for captioning Hindi/Hinglish expressive data: reuse dataspeech features + metadata, but add a predicted emotion/style stage for web audio and write captions in English and Hindi.
- Verified: arXiv 2505.18609v2 HTML, HF model card ai4bharat/indic-parler-tts, GitHub/HF probes, 2026-11-19


### Recording and collection tools

**Kathbath / KathbathX (crowd speech collection on Karya)** (AI4Bharat (built on Microsoft Research Karya)). <https://github.com/AI4Bharat/KathbathXFrontend>. Open source: yes; ready to use: partial; TTS-specific: no; licence: MIT; maintained, last activity 2025-09.

- Stages: Open-source crowdsourcing framework with an Android (Flutter) frontend for microtasks on phones and a backend server; IndicVoices README: 'built on top of Karya, Microsoft's open-source crowdsourcing platform toolkit'. Used to collect read, extempore and conversational speech with speaker metadata (age group, gender, district) from crowd workers.
- In / out: Prompt sets / scenarios configured on the server -> Phone-recorded audio + speaker metadata (consumed by IndicVoices manifests)
- Languages: All 22 scheduled Indian languages via IndicVoices; any language via prompts
- Scale and GPU: Crowd scale on phones (IndicVoices-R subset alone has 10,496 speakers); GPU: No
- Built: IndicVoices (source of IndicVoices-R) and Kathbath
- Strengths: Proven route to collect consented, metadata-rich Hindi speech from many speakers on cheap phones.
- Limits: Phone-quality recordings (noise/reverb; IndicVoices needed restoration for TTS); sparse docs (README even says repository URL 'to be added'); tiny community.
- Fit for Hindi/Hinglish: Use only if you need many-speaker Hindi/Hinglish crowd data; for expressive studio TTS voices use a studio recording tool instead.
- Verified: GitHub READMEs (KathbathXFrontend, IndicVoices) and commits.atom (Backend 2025-03-19, Frontend 2025-09-22), 2026-11-19

**Piper Recording Studio** (rhasspy / Open Home Foundation (Nabu Casa sponsored)). <https://github.com/rhasspy/piper-recording-studio>. Open source: yes; ready to use: yes; TTS-specific: yes; licence: MIT; maintained, last activity 2026-08.

- Stages: Local web app (port 8000) that shows prompts per language and records the speaker in the browser; prompts are '<id>\t<text>' files under prompts/<Language>_<code>/ (Hindi hi-IN, English en-IN/en-US/en-GB and ~60 locales shipped). export_dataset trims leading/trailing silence with Silero VAD (--threshold default 0.5) via ffmpeg and writes a Piper-compatible LJSpeech dataset. Multi-user mode with login codes.
- In / out: Prompt text files; a microphone -> LJSpeech-format dataset (wavs + metadata.csv)
- Languages: Hindi (India) hi-IN prompt set ships in the repo; English (India) en-IN too; any language by adding prompt files
- Scale and GPU: Single speaker per session; multi-user mode for several voice talents; GPU: No
- Built: Community single-speaker Piper voices (README links a tutorial by Thorsten Mueller)
- Strengths: Simplest maintained studio recording tool with ready Hindi and Indian-English prompt sets and VAD-trimmed LJSpeech export.
- Limits: Read-speech prompts only (no expressive/emotion scripts); browser recording quality depends on the setup; no QC metrics beyond trimming.
- Fit for Hindi/Hinglish: Good for recording a studio Hindi/Hinglish voice talent: write your own expressive and code-mixed prompt files, record, export LJSpeech, then run the same QC stages as web data.
- Verified: GitHub README, prompts/ tree and export_dataset/__main__.py read 2026-11-19; last commit 2026-08-10

**Mimic Recording Studio** (Mycroft AI). <https://github.com/MycroftAI/mimic-recording-studio>. Open source: yes; ready to use: yes; TTS-specific: yes; licence: Apache-2.0; stale, last activity 2022-06.

- Stages: Docker Compose app (React frontend + Python backend + SQLite): shows prompts from a tab-separated corpus CSV, records, plays back and displays per-recording metrics (speaking speed vs average) so the talent can re-record; backend automatically trims beginning and ending silence; recordings tracked per speaker uuid in SQLite and filesystem (backend/audio_files/<uuid>), exported as metadata text for Mimic/Tacotron-style training.
- In / out: Tab-separated prompt corpus CSV (English corpus shipped) -> WAV files + metadata in SQLite / text file
- Languages: English corpus shipped; other languages by supplying your own corpus CSV (README gives guidance on phoneme coverage)
- Scale and GPU: One or more speakers on one machine; GPU: No
- Built: Mycroft voices (README references Mimic 2)
- Strengths: Re-record loop with live speaking-rate feedback keeps prompt reading consistent; SQLite makes session QC queries easy.
- Limits: Unmaintained since 2022 (Mycroft wound down); no Hindi corpus; must reset DB to switch corpus.
- Fit for Hindi/Hinglish: Superseded by Piper Recording Studio for new recordings; its consistency-feedback idea is worth copying for Hindi studio sessions.
- Verified: GitHub README read 2026-11-19; last commit 2022-06-03

**Mozilla Common Voice platform (incl. Spontaneous Speech and Code Switching modalities)** (Mozilla Foundation). <https://github.com/common-voice/common-voice>. Open source: yes; ready to use: partial; TTS-specific: no; licence: MPL-2.0 (platform code); datasets CC0; active, last activity 2026-11.

- Stages: Web app (MPL-2.0, self-hostable via docker-compose) where volunteers read community-submitted sentences (Scripted Speech) or answer prompts (Spontaneous Speech) and other volunteers listen and vote; releases split clips into validated.tsv / invalidated.tsv with demographic fields (gender, age, accent). cv-dataset README lists three modalities: Scripted Speech (v27.0, 295 locales listed in the table column), Spontaneous Speech (v5.0), and Code Switching (status 'Alpha', no releases yet: speech that 'naturally switches between two or more languages within a single utterance').
- In / out: Sentence collections / prompts per locale; volunteer browsers -> MP3 clips + TSV metadata (validated/invalidated, demographics), released quarterly
- Languages: Hindi (hi) is a Common Voice locale: cv-corpus-13.0-2023-03-09.json lists hi with validHrs 13.13, totalHrs 18.78, 365 users (later releases not checked); Code Switching modality is in alpha (languages not listed yet)
- Scale and GPU: Global crowd; quarterly dataset releases; GPU: No
- Built: Common Voice Scripted and Spontaneous Speech corpora
- Strengths: Battle-tested crowd recording + peer validation workflow; upcoming code-switching modality is directly relevant to Hinglish.
- Limits: Uncontrolled microphones and rooms: ASR-grade, not TTS-grade audio; read sentences are short and flat; code-switching not yet released.
- Fit for Hindi/Hinglish: Source of many-speaker Hindi reference/eval audio and a model for crowd validation; watch the Code Switching modality for Hinglish, but do not expect TTS-quality recordings.
- Verified: GitHub README (common-voice/common-voice, last commit 2026-11-19), cv-dataset README + code-switching README, cv-corpus-13.0-2023-03-09.json (hi stats), 2026-11-19


### Human review and labelling tools

**Shoonya (AI4Bharat annotation platform)** (AI4Bharat (IIT Madras)). <https://github.com/AI4Bharat/Shoonya>. Open source: yes; ready to use: partial; TTS-specific: no; licence: MIT (Shoonya, Shoonya-Backend); Shoonya-Frontend shows no licence on GitHub; active, last activity 2026-10.

- Stages: Django backend + React frontend embedding Label Studio components. Audio project types in project_registry.yaml (SpeechConversation dataset with audio_url, reference_raw_transcript, speakers_json, machine_transcribed_json prediction): AudioTranscription, AudioSegmentation (audio/audio_segmentation.jsx), AudioTranscriptionEditing (post-edit machine transcripts), AcousticNormalisedTranscriptionEditing (verbatim + normalised levels), VerbatimTranscriptionCharacterTagging. Supports multi-stage annotation/review workflows and Indic-language input.
- In / out: SpeechConversation datasets with audio URLs and optional machine transcripts / speaker JSON -> In-place annotations: transcribed_json / prediction_json (segment times, speaker, verbatim and normalised text)
- Languages: Built for all 22 scheduled Indian languages (transliteration-assisted typing); used for Hindi
- Scale and GPU: Multi-user web platform with annotator/reviewer/super-checker roles; used by AI4Bharat's annotation teams; GPU: No
- Built: IndicVoices transcriptions (two-level verbatim and normalised transcripts that IndicVoices-R later filtered on with CER <= 5%)
- Strengths: Only open annotation platform built around Indic transcription conventions (verbatim vs normalised, character tagging); proven on IndicVoices scale.
- Limits: Heavy self-hosting (separate backend/frontend repos, Label Studio components); no automatic quality scoring; documentation is thin.
- Fit for Hindi/Hinglish: Best fit for paying Hindi/Hinglish annotators to correct ASR transcripts and segment boundaries of the final TTS subset (verbatim layer captures code-mixing and disfluencies).
- Verified: GitHub READMEs (Shoonya, IndicVoices), Shoonya-Backend project_registry.yaml, commits.atom (Shoonya 2026-06-23, Backend 2026-08-13, Frontend 2026-10-27), 2026-11-19

**Speech Data Builder (FS-17)** (FS-17 (community)). <https://github.com/FS-17/SpeechDataBuilder>. Open source: yes; ready to use: yes; TTS-specific: yes; licence: MIT; maintained, last activity 2026-07.

- Stages: Browser-only (no server-side processing) React/Vite PWA: upload MP3/WAV/OGG/FLAC, AI transcription via Google AI Studio or OpenAI APIs (user's own key), waveform region selection for transcript alignment, text normalisation 'with special handling for multiple languages', import of existing LJSpeech/CSV/TSV/JSON/TXT metadata, batch processing, export LJSpeech, Common Voice and custom formats.
- In / out: Audio files in the browser; optional existing transcripts -> LJSpeech (wavs + metadata.csv), Common Voice, custom formats
- Languages: Depends on the chosen cloud model (Gemini / OpenAI transcribe Hindi); normalisation language list not checked
- Scale and GPU: Single user, browser; GPU: No
- Built: None documented
- Strengths: Zero-install review/correction UI for small TTS sets with waveform editing and LJSpeech export.
- Limits: Single-user, cloud-API transcription (sends audio to third parties), no quality metrics, not for large corpora.
- Fit for Hindi/Hinglish: Lightweight option for a voice actor or linguist to correct Hindi/Hinglish transcripts of a small studio set; Shoonya or Label Studio for team-scale review.
- Verified: GitHub README read 2026-11-19; last commit 2026-07-20

**Label Studio (audio/speech templates + ML backend)** (HumanSignal). <https://github.com/HumanSignal/label-studio>. Open source: yes; ready to use: yes; TTS-specific: no; licence: Apache-2.0; active, last activity 2026-11.

- Stages: Audio templates in the repo (audio-speech-processing/): automatic-speech-recognition, automatic-speech-recognition-using-segments (Labels Speech/Noise regions on <Audio> + per-region editable TextArea transcription), speech-transcription, speaker-segmentation, signal-quality-detection (Rating 1-10 stars), sound-event-detection, intent-classification, conversational-analysis. Pre-annotation through label-studio-ml-backend; the shipped audio example is nemo_asr (NVIDIA NeMo ASR). Custom XML configs can add emotion/style Choices per region.
- In / out: Tasks JSON with audio URLs (+ optional predictions, e.g. ASR transcripts and segments) -> Label Studio JSON export (also CSV/TSV and other converters); region start/end + text per region
- Languages: Language-agnostic UI (Unicode text entry; Devanagari works); pre-annotation quality depends on the ML backend
- Scale and GPU: Multi-user server (Community edition open source; Enterprise adds reviewer workflows); GPU: No (ML backend optional)
- Built: Widely used for ASR/audio labelling; Shoonya builds its Indic audio UIs on Label Studio components
- Strengths: Most mature open audio annotation UI: segment-level transcription, speaker turns, quality ratings, custom tag configs, ML pre-annotation hooks.
- Limits: Review-at-scale features (task assignment, agreement metrics) are mostly in the paid Enterprise edition; no built-in Indic transliteration typing.
- Fit for Hindi/Hinglish: Default choice to have Hindi/Hinglish raters fix transcripts, mark bad segments and tag emotion/style on a sampled QC subset; pre-load ASR output as predictions.
- Verified: GitHub tree annotation_templates/audio-speech-processing, config.yml files, ml-backend examples list, PyPI JSON, labelstud.io ASR gallery, 2026-11-19; last commit 2026-11-19

**Potato annotation tool (audio)** (David Jurgens' lab (Blablablab)). <https://github.com/davidjurgens/potato>. Open source: yes; ready to use: yes; TTS-specific: no; licence: GPL-3.0; active, last activity 2026-11.

- Stages: Audio annotation with waveform, zoom/mini-map, segment labels (mode: label / questions / both, per-segment schemes such as multirate 1-5 ratings), ELAN-style tiers; reads 21 transcript/subtitle formats (Whisper, cloud ASR, SRT/VTT, YouTube captions, TextGrid, EAF) and, without a transcript, 'runs Whisper and speaker diarization locally'; diarized transcripts synced to audio for dialogue; trainable helpers include an audio segment tagger and Whisper fine-tuning on corrected transcripts; 'labeling engine' accepts machine labels after testing a blind human sample against an error limit.
- In / out: Audio files + optional transcripts in many formats -> Annotation exports (JSON/CSV etc.) incl. segments, labels, ratings
- Languages: Language-agnostic UI; local Whisper covers Hindi
- Scale and GPU: Self-hosted multi-annotator server; one-command cloud deploy; HF Spaces demos; GPU: Optional (local Whisper/diarization)
- Built: Research annotation projects (NLP-focused); no named speech corpus found
- Strengths: Very active, free alternative to Label Studio Enterprise features: rating scales per segment, transcript import from Whisper/TextGrid, statistical acceptance of machine labels.
- Limits: GPL-3.0; no built-in per-segment transcription field on the audio page (transcripts handled through the dialogue/transcript view); speech is a small part of a general tool.
- Fit for Hindi/Hinglish: Good for Hindi/Hinglish rater studies on segments (style tags, 1-5 quality, keep/drop) and for auditing a machine-labelled sample before accepting a whole batch.
- Verified: GitHub README, readthedocs audio_annotation page, PyPI JSON, 2026-11-19; last commit 2026-11-17

**Prodigy (audio recipes)** (Explosion AI). <https://prodi.gy/docs/audio-video>. Open source: no (pipeline code not released); ready to use: yes; TTS-specific: no; licence: Commercial: Personal $390 lifetime licence, Company $490 per seat in packs of 5 (12 months of upgrades included); maintained, last activity unknown.

- Stages: Built-in recipes: audio.manual (label overlapping time regions on a waveform, e.g. speakers; --loader video shows video above waveform), audio.transcribe (audio player + text box, saves 'transcript'; --playpause-key). Custom Python recipes (-F recipe.py) can pre-fill model output (e.g. ASR or diarization) and add classification choices; scriptable, keyboard-driven, single-annotator-first design.
- In / out: Audio/video files or JSONL tasks -> Prodigy database exportable to JSONL
- Languages: Language-agnostic UI
- Scale and GPU: Single annotator or small teams (company seats); GPU: No
- Built: None documented for speech corpora
- Strengths: Fast keyboard-driven transcript correction and region labelling with Python-scriptable recipes for model-in-the-loop review.
- Limits: Paid and closed source; audio UI is basic (one audio UI per interface); no Indic-specific features.
- Fit for Hindi/Hinglish: Optional for a small in-house team correcting Hindi/Hinglish transcripts if already licensed; Label Studio or Potato cover the same ground for free.
- Verified: prodi.gy/docs/audio-video and prodi.gy/buy read 2026-11-19 (last_activity reflects the live docs/site; no public repo to date-check)

**CVAT (audio workspace)** (CVAT.ai). <https://github.com/cvat-ai/cvat>. Open source: yes; ready to use: yes; TTS-specific: no; licence: MIT; active, last activity 2026-11.

- Stages: CVAT Community (self-hosted) added audio in 2026: 2.68.0 (2026-06-10) audio annotation workspace with waveform, interval regions and audio task creation; Server API audio tasks, ground-truth jobs in audio tasks, backup export/import; 2.78.0 (2026-10-06) 'Annotations from audio projects now can be exported'; later releases fix playback-rate, minimap and navigation. Marketing pages list speech-to-text transcription, audio segmentation and audio classification/attribution. Inherits CVAT's QA features (ground-truth jobs, review stages, team management) and auto-labeling framework.
- In / out: Audio files uploaded to tasks/projects (local or cloud storage) -> CVAT export formats for audio projects (format list not checked)
- Languages: Language-agnostic UI
- Scale and GPU: Multi-user server with organisations, jobs and review stages; GPU: No (auto-labeling models optional)
- Built: None documented for speech
- Strengths: Strong team QA machinery (ground-truth jobs, review stages) now applies to audio; very active (2.83.0 on 2026-11-12).
- Limits: Audio support is months old (first in 2.68.0) and still receiving basic fixes; speech-specific features (per-interval transcript, ASR pre-labelling) less proven than Label Studio.
- Fit for Hindi/Hinglish: Consider if the team already runs CVAT; otherwise Label Studio or Shoonya are more established for Hindi transcript review.
- Verified: GitHub README and CHANGELOG.md (develop) read 2026-11-19; last commit 2026-11-19

**NeMo Speech Data Explorer (SDE)** (NVIDIA). <https://github.com/NVIDIA-NeMo/Speech/tree/main/tools/speech_data_explorer>. Open source: yes; ready to use: yes; TTS-specific: partly; licence: Apache-2.0; active, last activity 2026-11.

- Stages: Dash web app over a NeMo JSONL manifest: dataset statistics (alphabet, vocabulary, duration histograms), sorting/filtering of utterances, per-utterance waveform, spectrogram and audio player, error analysis (WER, CER, Word Match Rate, Mean Word Accuracy, diff) between text and pred_text, comparison of two ASR models, reads manifests/audio from S3 or AIStore and tarred datasets via DALI index files, sharded path patterns.
- In / out: NeMo manifest (audio_filepath, duration, text, optional pred_text) local or on S3/AIStore -> Interactive inspection (no annotation write-back)
- Languages: Language-agnostic; alphabet view helps spot non-Devanagari / stray Latin characters in Hindi manifests
- Scale and GPU: Single user, large manifests (sharded, tarred, S3); GPU: No
- Built: Internal QA for NeMo datasets
- Strengths: Zero-config QA browser for exactly the manifests NeMo Curator/SDP produce; CER sorting and alphabet view are ideal for catching bad Hindi/Hinglish transcripts.
- Limits: Read-only (no correction write-back or multi-user workflow); ASR-centric metrics.
- Fit for Hindi/Hinglish: Use after every curation run to eyeball the worst-CER and oddest-alphabet Hindi/Hinglish segments before training.
- Verified: GitHub README in NVIDIA-NeMo/Speech tools/speech_data_explorer read 2026-11-19; last commit touching the folder 2026-11-19

**audino v2.0** (midas-research (MIDAS group); sponsored by Human Protocol). <https://github.com/midas-research/audino>. Open source: yes; ready to use: partial; TTS-specific: no; licence: MIT (README badge; GitHub does not detect a licence); maintained, last activity 2026-02.

- Stages: Self-hosted web audio annotation tool (v2.0 on 'main', docker-compose stack configured via CVAT_HOST, i.e. CVAT-derived): audio annotations with custom labels, multi-language text, emoji labels, user-level projects/tasks/jobs, export in several formats; tutorials cover ground-truth jobs, analytics, quality reports, annotation quality settings and GT conflict review.
- In / out: Uploaded audio files -> Exported annotations (formats per tutorials)
- Languages: Multi-language text entry (Indian lab; Devanagari input works as Unicode)
- Scale and GPU: Multi-user server (projects, tasks, jobs); GPU: No
- Built: Human Protocol annotation services (per README)
- Strengths: Purpose-built audio annotation UI (1.1k stars) with project/job management, lighter than CVAT core.
- Limits: v2.0 'actively under development'; sparse docs; no ML pre-annotation hooks documented.
- Fit for Hindi/Hinglish: Alternative to Label Studio for segment-level Hindi transcript review with built-in ground-truth/quality-report workflow.
- Verified: GitHub README (main branch) read 2026-11-19; last commit 2026-02-03

**Audio Dataset Studio (artificialguybr/voice-dataset-studio)** (artificialguybr (community)). <https://github.com/artificialguybr/voice-dataset-studio>. Open source: yes; ready to use: yes; TTS-specific: partly; licence: MIT; active, last activity 2026-09.

- Stages: Local-first web studio (SQLite, no GPU required): import files/folders/links/HF files/JSONL/CSV/TSV/Parquet/Kaldi wav.scp/ZIP with SHA-256, codec/sample-rate probe, licence and provenance -> Explorer with waveform/spectrogram and keyboard decisions (keep/review/quarantine/reject) -> cut segments, temporal rubrics, speakers/turns/consent registry -> staged analysis gates (Files, Risk, Speech, Release): silence, clipping, low RMS, zero-duration issues (never auto-reject), PII/secret scan on transcripts, exact / re-encoded / acoustic duplicate groups, leakage checks -> optional providers: whisperx (transcription + alignment), pyannote.audio (diarization, VAD, speaker embeddings) -> speaker-aware deterministic splits, immutable versions with checksums/diffs -> exports kaldi, rttm, textgrid, lhotse, hf parquet, webdataset, audformat-style, jsonl with licence/consent/quality/provenance reports.
- In / out: Local audio collections and manifests -> Versioned exports: Kaldi, RTTM, TextGrid, Lhotse, HF Parquet, WebDataset, JSONL + reports
- Languages: Language-agnostic UI; WhisperX provider covers Hindi transcription
- Scale and GPU: Single workstation; GPU: Optional (only for local ML providers)
- Built: None documented
- Strengths: Unusually complete governance layer (provenance, consent, PII scan, acoustic dedup, leakage checks, versioned releases) that big curation frameworks lack.
- Limits: Brand-new, 2-star personal project; single-machine; no MOS/quality models or separation built in.
- Fit for Hindi/Hinglish: Candidate for the final human-review and release-governance layer of a Hindi/Hinglish TTS set (consent and licence tracking for podcast/YouTube sources), after bulk curation elsewhere.
- Verified: GitHub README read 2026-11-19; last commit 2026-09-22

**Praat (+ Parselmouth for scripted use)** (Paul Boersma and David Weenink (Praat); Yannick Jadoul (Parselmouth)). <https://github.com/praat/praat>. Open source: yes; ready to use: yes; TTS-specific: no; licence: GPL-2.0-or-later for most Praat source (README section 2.1); Parselmouth GPLv3 (PyPI); active, last activity 2026-11.

- Stages: Desktop phonetics tool: waveform/spectrogram/pitch/intensity display, TextGrid tier editor for correcting word/phone boundaries produced by forced aligners (MFA, NFA, ctc-forced-aligner exports), manual prosody/intonation labelling tiers, scripting language for batch measurements; Parselmouth exposes Praat's pitch, intensity, formant, HNR and jitter/shimmer analyses to Python for computing style/prosody features at scale.
- In / out: WAV + TextGrid (or none) -> TextGrid annotations; acoustic measurements (via scripts or Parselmouth)
- Languages: Language-agnostic (Unicode tiers; Devanagari labels work)
- Scale and GPU: Single annotator (GUI); Parselmouth scales as a Python library; GPU: No
- Built: Standard tool behind phonetically labelled corpora; used with MFA TextGrids
- Strengths: Gold standard for inspecting and fixing alignments and intonation on a small sample; Parselmouth gives reproducible pitch/HNR features for style tags.
- Limits: Manual, single-user; no project/workflow management; GPL.
- Fit for Hindi/Hinglish: Use to spot-check Hindi/Hinglish forced alignments (schwa deletion, code-switch boundaries) and to label a prosody/emotion seed set; Parselmouth for pitch/HNR features in the caption stage.
- Verified: GitHub README (licence section) for praat/praat (last commit 2026-11-17) and PyPI JSON for praat-parselmouth, 2026-11-19


## Recommended assembled pipeline for Hindi, English and Hinglish expressive TTS

Backbone: NeMo Curator stages on Ray/Xenna (one manifest format end to end), with missing stages added as custom
`ProcessingStage`s that wrap the tools below. Thresholds marked "start" are starting points taken from the cited
pipelines; tune them on a hand-checked Hindi/Hinglish sample (Lowcost-ITW-curation's 24-config comparison is a ready harness).

| # | Stage | Tool (source entry) | Why | Hindi / Hinglish caveat |
|---|---|---|---|---|
| 1 | Acquire podcasts | DuplexChat-Pipe RSS crawler with a Hindi language filter (podcastindex.org feeds, resumable, metadata-only manifests) | Only scalable open podcast harvester; copyright-safe release model | Hindi podcasts often tag RSS language as en or hi-IN inconsistently; widen the filter and rely on audio LID later |
| 2 | Acquire YouTube / broadcast | GigaSpeech 2 crawler (channel lists, yt-dlp) seeded with IndicWav2Vec `hindi.txt` and JTubeSpeech `hi/202203_middle.csv` (132,175 videos with manual subtitles) | Free channel and video lists; subtitled videos give cheap alignment targets | Lists date from 2021-2022; many videos are gone. YouTube needs cookies; respect licences |
| 3 | Studio and crowd recording | Piper Recording Studio (ships hi-IN and en-IN prompt sets) for voice talent; Kathbath only if you need many crowd speakers | Clean, consented, expressive studio data is the core of an expressive TTS | Write your own expressive and code-mixed prompt files; phone crowd audio needs restoration |
| 4 | Standardise | Curator `ResampleAudioStage` / ffmpeg; keep a 44.1 or 48 kHz copy for training, 16 kHz for analysis models | Analysis models need 16 kHz; TTS wants full band | none |
| 5 | Music / background removal | UVR-MDX-NET-Inst_HQ_3 (Emilia-Pipe) or Demucs htdemucs vocals stem | Indian podcasts and YouTube have heavy intro/BGM music | Run it only where a music detector fires (e.g. AST/CNN14 sound events as in Curator Granary v2 or NaturalVoices) to avoid artefacts on clean speech |
| 6 | VAD + diarization + overlap | pyannote speaker-diarization-community-1 / 3.1 (Curator PyAnnoteDiarizationStage) or Sortformer; drop `overlap_segments`; Silero VAD for fine cuts | Single-speaker, non-overlapped segments are required | Language-agnostic; tune max_segment_length 20 s for talk shows (Curator guidance) |
| 7 | Language ID incl. code-switch | Audio LID vote (Curator Granary v2: SpeechBrain primary, Indic Canary secondary, Whisper tertiary; or OWSM v4's speechbrain/lang-id-voxlingua107-ecapa + fastText lid.176 on text) plus an LLM text LID on the transcript (CS-YODAS method, Qwen3-14B) | Audio LID alone mislabels Hinglish as hi or en; the text check finds mixed lines | Keep hi, en and mixed. Do not apply Emilia's "prob > 0.8 single language" gate to Hinglish |
| 8 | ASR transcription (multi-system) | IndicConformer (`ai4bharat/indicconformer_stt_hi_hybrid_ctc_rnnt_large` stage in Curator, or the 600M multilingual model) + Whisper large-v3 / Qwen3-ASR (hi supported) | Agreement between systems is the cheapest transcript-quality signal (WenetSpeech-Pipe ROVER, PilotTTS, PersianVox) | Hinglish script choice differs per system (Devanagari vs Latin for English words); transliterate to one convention (IndicXlit / indic-transliteration) before comparing CER |
| 9 | Transcript correction | ROVER-style vote (WenetSpeech-Pipe) + rule-based hallucination checks (Curator `WhisperHallucinationStage`, Granary repeated n-gram / filler filters) + optional LLM minimal correction | Removes Whisper loops and hallucinations common on Hindi | LLM must keep code-mixing verbatim; no translation |
| 10 | Punctuation + normalisation | LLM punctuation restoration (Granary uses Qwen2.5-7B-Instruct-1M) then Indic TN (NeMo text processing / indic-numtowords) | Curator's TTS segmenter splits on . ! ? and the README warns it cuts mid-sentence without punctuation | Hindi uses the danda (।); add it to `terminal_punct_marks`, which defaults to `.!?。？！。` |
| 11 | Forced alignment + TTS segmentation | Curator NeMoASRAligner with a Hindi NeMo CTC/RNNT model, or ctc-forced-aligner (MMS + uroman, handles mixed script) -> Curator `PrepareModuleSegmentsStage` module=tts (5-20 s, max pause 2 s) | Sentence-complete clips with word timings | MFA has a Hindi dictionary for phone-level alignment if a duration model needs it |
| 12 | Quality scoring + gate | Curator bandwidth classifier (full_band), TorchSQUIM, UTMOS (start 3.4) / SIGMOS (noise >= 4.0, overall >= 3.5), DNSMOS (Emilia start >= 3.0), Brouhaha SNR/C50 (IndicVoices-R start SNR >= 25 dB, C50 >= 30 dB), Emilia char-duration IQR filter | Multi-metric gate; char-rate IQR catches misalignments cheaply | MOS predictors are English-trained: use them for ranking. Raon-OpenTTS's "drop the worst 15% per source" works better than fixed cut-offs |
| 13 | Speaker identity across files | Speaker embeddings (WeSpeaker / ECAPA / TitaNet) + clustering per channel (AutoPrep recipe: ResNet293 + spectral clustering; TAGARELA: per-podcast HDBSCAN) | Consistent speaker IDs for multi-speaker TTS and train/test split | none |
| 14 | Dedup and safety | Acoustic and transcript dedup + PII scan (Audio Dataset Studio), synthetic-speech and truncation detectors (PilotTTS recipe) | Re-uploads, clips and TTS-generated voices are common on Indian YouTube | Synthetic-speech detection is an open need; no open detector was found inside any pipeline |
| 15 | Expressive / style captions | dataspeech features (pitch, rate, SNR, C50) + emotion model + LLM descriptions (Rasmalai method: Llama-3.1-8B + IndicTrans2; ParaSpeechCaps: seed-and-propagate with speaker similarity + audio-LLM check); NaturalVoices notebooks for emotion categories and arousal-valence-dominance | Expressive control needs style tags or captions | Swap dataspeech's English g2p for a Devanagari/romanised syllable count (VoxBox-style syllable speed); validate the emotion model on Hindi before trusting it |
| 16 | Human review | Shoonya (Indic verbatim/normalised transcription workflows) or Label Studio (segment transcripts, quality ratings, style tags); NeMo Speech Data Explorer for CER/alphabet triage; Praat for alignment spot checks | Sampled QC and seed labels for style | Have native Hinglish raters fix script conventions and tag code-switch points |
| 17 | Export | Lhotse Shar or WebDataset shards (NeMo tarred if training NeMo/MagpieTTS); Coqui `find_unique_chars` / dataset notebooks as a final check | Training-format sharding and a last sanity pass | Check the character inventory for stray scripts (Urdu, Gurmukhi) and inconsistent nukta use |


## Gaps (what no open framework does today)

1. **No Indic in-the-wild TTS pipeline with released code.** IndicVoices-R published its thresholds but not its scripts.
   The Rasmalai annotation code was not found (GitHub `AI4Bharat/Rasmalai` returns 404). No public fork of Emilia-Pipe
   for Hindi exists. Vakyansh is Indic but GCP-bound and stale since 2022.
2. **No code-switch-aware stages.** Every LID gate here (Emilia prob > 0.8, Granary LID >= 0.7, OWSM label match) assumes
   one language per segment and will drop or mislabel Hinglish. Only CS-YODAS mines code-switching (Hindi 6.3 h), with an
   LLM text LID, and it released no code. Common Voice's Code Switching modality is still in alpha.
3. **No Hindi punctuation model inside any pipeline.** Curator's TTS segmenter depends on punctuation (and its default
   terminal marks omit the danda). Granary-style LLM punctuation restoration is the workaround.
4. **Hinglish script normalisation is unsolved in tooling.** ASR systems disagree on Devanagari vs Latin for English words,
   so CER-agreement and ROVER need a transliteration step that no pipeline ships.
5. **Expressive labelling is weak.** Open caption pipelines (dataspeech, SpeechCraft, CapSpeech) are English or Chinese.
   Emotion models (emotion2vec, NaturalVoices' WavLM models, EmpathicInsight-Voice) are not validated on Hindi. The best
   recipes (ParaSpeechCaps scaling, FCaps end-to-end captioner, NonVerbalSpeech-38K non-verbal tagging) have no released code.
6. **Non-verbal events (laughs, breaths) for expressive TTS.** NonverbalTTS, NVSpeech and NonVerbalSpeech-38K describe
   pipelines, but none released code.
7. **Synthetic-speech filtering.** PilotTTS describes a synthetic-speech detector and a truncation detector, but no open
   pipeline ships one. This matters as AI voice-overs spread on Indian YouTube.
8. **MOS predictors are English-trained.** UTMOS, DNSMOS, SIGMOS and NISQA should rank Hindi data within each source rather
   than gate it with absolute thresholds (Raon-OpenTTS bottom-15% approach). No Hindi MOS predictor ships in any pipeline.
9. **Docs lag code.** NeMo Curator's public audio docs (v26.04) show only ASR/ALM flows. The TTS tagging, quality filter and
   Hindi ASR stages are visible only in the GitHub tree, and the Indic Canary checkpoint they use is not public.

### Checked and not catalogued (dead ends or out of scope)

Argilla (no native audio field in docs; repo last commit 2025-08-05), doccano (text-only README, PyPI 1.8.4 from 2023-07),
Meta stopes (machine-translation and speech mining, not TTS curation), Unsloth/Orpheus TTS guide (only resampling to 24 kHz and
manual `<laugh>` tagging advice), Kimi-Audio (pipeline in the report, not the repo), CosyVoice (tools are training-prep only) and Step-Audio (inference code only), SpeechBrain (corpus loaders only),
NeMo TTS `get_data.py` scripts (LJSpeech, LibriTTS, Thorsten, HUI, SFBilingual; Hindi "under planning"), TAGARELA,
PersianVox and TouchTTS (pipelines described, no code), YODAS collection code (not found), Shrutilipi mining code (not found),
Sarvam/Bulbul and Bhashini ULCA (no published curation pipeline; ULCA is a dataset registry), EMOLIA / EmoNet-Voice
(annotation code "will be released"; covers en/de/fr/es only), FCaps/CLSP (README and assets only), CDAC/IITM TBT hybrid
segmentation (zip releases from 2019; IITM pages timed out, so features unverified), and small single-speaker LJSpeech makers
(echo-keeper, ozen-toolkit, LJSpeechTools, dswav, tts-dataset-generator, tts-dataset-pipeline: all stale or minimal).

## Query log (where, what, result)

| # | Where | Query / URL | Result |
|---|---|---|---|
| 1 | local | frameworks-libraries.jsonl (data-prep, asr, evaluation categories) | 24 data-prep, 7 asr, 11 eval entries read; pipelines Emilia-Pipe, dataspeech, SDP, Curator, Lhotse already listed as single lines; this pass adds stage-level curation facts |
| 2 | docs.nvidia.com | /nemo/curator/latest/curate-audio | Docs list only load / ASR / WER / duration / export; the GitHub tree is far richer than the docs page |
| 3 | GitHub tree | NVIDIA-NeMo/Curator nemo_curator/stages/audio + tutorials/audio | Found TTS tagging config (diarize, align, bandwidth, SQUIM, 5-20 s segments), audio_data_filter (UTMOS 3.4, SIGMOS, band filter, Silero, Sortformer), Granary v2 Indic ASR (Hindi), IndicConformer stage, MFA stage. tutorials/audio/tts is Chatterbox synthesis, not curation |
| 4 | GitHub tree | NVIDIA/NeMo-speech-data-processor dataset_configs | tts/ytc TTS config; english/hifitts2 is download + bandwidth only; granary config; no Hindi config; last commit 2025-09-29 |
| 5 | arxiv.org | abs/2506.04152 (HiFiTTS-2) | Paper names stages (bandwidth, segmentation, text preprocessing, multi-speaker detection); no pipeline code link beyond SDP download configs (dead end for full code) |
| 6 | GitHub | open-mmlab/Amphion preprocessors/Emilia README, main.py, utils/tool.py | Thresholds read from code: 3-30 s, DNSMOS >= 3, LID prob > 0.8, char-duration IQR filter |
| 7 | WebSearch | AutoPrep automatic preprocessing framework in-the-wild speech data TTS github | Paper + demo only; GitHub AutoPrepDemo has no code (dead end for code) |
| 8 | arxiv.org | html/2309.13905 | AutoPrep stage thresholds |
| 9 | GitHub | huggingface/dataspeech README | Parler annotation stages; English g2p for speaking rate |
| 10 | GitHub | lhotse-speech/lhotse workflows | annotate-with-whisper, align-with-torchaudio, activity-detection, annotate-dnsmos |
| 11 | GitHub | datajuicer/data-juicer docs/Operators.md | Only 5 audio ops + SenseVoice video-audio ops; no Hindi |
| 12 | GitHub | MahmoudAshraf97/whisper-diarization README + helpers.py | Demucs + Whisper + ctc-forced-aligner + NeMo MSDD/Sortformer; punctuation realign not for Hindi |
| 13 | WebSearch | LEMAS speech dataset pipeline TTS large-scale multilingual github arXiv 2025 | arXiv 2601.04233; MMS+uroman confidence filter; pipeline code NOT released (LEMAS-Project org has model code only) |
| 14 | WebSearch | YODAS youtube-oriented dataset audio speech pipeline code github espnet yodas2 collection script | No YODAS collection code found (dead end) |
| 15 | WebSearch | OWSM v4 YODAS data cleaning pipeline language identification CTC segmentation scores released code | HF card espnet/yodas_owsmv4 -> ESPnet egs2/owsm_v4/s2t1 local/*.py (released); aligner language list includes hin |
| 16 | GitHub | SpeechColab/GigaSpeech2 pipeline/ | crawler, Whisper large-v3, torchaudio alignment, fastText LID 0.95, 1-30 s |
| 17 | WebSearch | VoxBox SparkAudio github annotation gender pitch speed TTS dataset tools | SparkAudio/VoxBox tools/annotation.py (pitch, syllable speed, en/zh only) |
| 18 | WebSearch | IndicVoices-R pipeline code github AI4Bharat TTS restoration data processing | Repo has VoiceCraft + data links only; thresholds from arXiv 2409.05356 (HTDemucs, VoiceFixer, DeepFilterNet3, SNR >= 25, C50 >= 30) |
| 19 | WebSearch | AI4Bharat Shrutilipi mining code github All India Radio news bulletins transcribed audio alignment | No Shrutilipi code repo (AI4Bharat registry github_link null; dead end). Side find: VoxKitchen docs |
| 20 | readthedocs + GitHub | voxkitchen.readthedocs.io; XqFeng-Josie/VoxKitchen | New 52-operator YAML/Docker toolkit with TTS template (2 stars) |
| 21 | GitHub probe | Open-Speech-EkStep/{audio-to-speech-pipeline,data-acquisition-pipeline}; open-speech-ekstep.github.io docs | Vakyansh pipeline (Airflow/K8s/GCP, Hindi examples), stale since 2022 |
| 22 | GitHub | AI4Bharat/IndicWav2Vec data_prep_scripts | YouTube URL lists incl. hindi.txt; webrtcvad + WADA SNR < 15 reject + 25 s chunks |
| 23 | GitHub | AI4Bharat/IndicVoices README | Points to Kathbath (on Karya) for collection and Shoonya for transcription |
| 24 | GitHub | AI4Bharat/Shoonya-Backend project_registry.yaml | Audio project types: AudioTranscription, AudioSegmentation, AcousticNormalisedTranscriptionEditing... |
| 25 | arXiv API | id_list check of cited IDs | All cited arXiv IDs resolve to the expected titles |
| 26 | WebSearch | SpeechCraft speech captioning annotation pipeline github code release fine-grained style description | thuhcsi/SpeechCraft (annotation code + LoRA released 2024-12-20); also surfaced CapSpeech and FCaps/CLSP |
| 27 | WebSearch + GitHub | ParaSpeechCaps github scaling rich style prompted TTS annotation pipeline code ajd12342 | Repo README TODO: automatic and human annotation pipeline code NOT released; method read from arXiv 2503.04713v2 |
| 28 | arxiv + GitHub | arxiv.org/html/2506.02863v1; WangHelin1997/CapSpeech | Eval toolkit released (age/gender, pitch, speed, UTMOS, WER), captioning scripts not; CC BY-NC 4.0 |
| 29 | WebSearch | WenetSpeech-Pipe open-source pipeline WenetSpeech-Yue speech data processing github TTS ASR | README documents WenetSpeech-Pipe (multi-ASR ROVER + Qwen3-4B fix) but only text_postprocessing.py released; Chuan-Pipe in WenetSpeech-Chuan same design |
| 30 | WebSearch | github speech-dataset-generator youtube audio to TTS dataset diarization whisper LJSpeech format enhancement | davidmartinrius/speech-dataset-generator (MOSNet < 3 discard), VocalForge, whisper-yt |
| 31 | GitHub | fishaudio/audio-preprocess, RVC-Boss/GPT-SoVITS tools/, rioharper/VocalForge | fap CLI defaults read; GPT-SoVITS UVR5 -> slicer -> FRCRN denoise -> ASR -> SubFix proofreading |
| 32 | WebSearch | github "tts dataset" builder whisper podcast to LJSpeech dataset 2025 tool | Small LJSpeech makers: echo-keeper (2023-05), ozen-toolkit (2023-02), LJSpeechTools (2024-02), dswav (2024-01, StyleTTS2 focus): all stale, single-speaker, not catalogued as separate lines. SpeechDataBuilder (browser review tool, 2026-07) added |
| 33 | GitHub | rhasspy/piper-recording-studio, MycroftAI/mimic-recording-studio | Piper ships Hindi (India) hi-IN and English (India) prompt sets; Mimic stale since 2022 |
| 34 | GitHub | common-voice/common-voice + cv-dataset | Code Switching modality in Alpha (no release); Hindi stats from cv-corpus-13.0 JSON |
| 35 | labelstud.io + GitHub | templates/gallery_asr; label_studio/annotation_templates/audio-speech-processing | 8 audio templates; ML backend example nemo_asr |
| 36 | WebSearch | Argilla audio annotation support CustomField audio player speech dataset labeling | No Argilla audio evidence (docs custom_fields page has no audio; repo last commit 2025-08-05): dead end, not catalogued. Potato annotator surfaced and added |
| 37 | prodi.gy | /docs/audio-video, /buy | audio.manual, audio.transcribe; $390 personal / $490 per company seat |
| 38 | WebSearch + GitHub | CVAT audio annotation support speech transcription 2025 cvat.ai audio | CHANGELOG: audio workspace added in 2.68.0 (2026-06-10), export in 2.78.0 |
| 39 | GitHub | NVIDIA-NeMo/Speech tools/speech_data_explorer, tools/ctc_segmentation | SDE (Dash QA browser) and CTC-segmentation dataset tool with filter thresholds |
| 40 | GitHub | facebookresearch/fairseq examples/mms/data_prep | align_and_segment.py (uroman + MMS CTC alignment), last touched 2024-01 |
| 41 | GitHub | facebookresearch/stopes | MT/speech-mining library (LASER/SONAR); not TTS curation; checked and not catalogued |
| 42 | arXiv API | all:"speech data pipeline" (brief's URL) | 0 results (exact phrase); switched to abs: boolean queries |
| 43 | arXiv API | abs:"data pipeline" AND abs:speech AND abs:"text-to-speech" | 6 hits: Luna-TTS, PilotTTS, Fish Audio S2, HiFiTTS-2, OmniFysics... |
| 44 | arXiv API | abs:pipeline AND abs:"in-the-wild" AND abs:speech AND abs:(dataset OR corpus) | 25 hits: CS-YODAS (Hindi code-switch!), PersianVox, Raon-OpenTTS, Nord-Parl-TTS, TITW, preprocessing-pipeline evaluation (2510.03111) |
| 45 | arxiv.org | abs + html 2606.11514 (CS-YODAS) | Qwen3-14B text LID + human-in-the-loop LLM judge; hin 6.3 h CS; no code |
| 46 | arxiv.org | abs/2510.03111 | Argentine Spanish study of 24 denoise/filter configs: denoising + permissive filtering best compromise; no code |
| 47 | arxiv + GitHub | 2605.20830; krafton-ai/RAON-OpenTTS | Drop worst 15% on DNSMOS/WER/VAD rank; 615K h -> 510.1K h |
| 48 | arxiv.org | abs/2609.19324 (PersianVox) | Acoustic turn detection + dual-ASR agreement; no code link (dead end for code) |
| 49 | arXiv API | abs:(TTS OR "speech synthesis") AND abs:(dataset OR corpus) AND abs:(Hindi OR Indic OR Indian) | 102 hits; relevant: 2410.14197 (IITM 22-language TTS collection protocol, no code), RASMALAI 2505.18609, Rasa, IndicVoices-R, A2TTS |
| 50 | arxiv + HF | html/2505.18609v2; huggingface.co/ai4bharat/indic-parler-tts | Rasmalai captions via dataspeech features + Llama-3.1-8B + IndicTrans2; code repo not found (AI4Bharat/Rasmalai 404) |
| 51 | WebSearch | github open-source data processing pipeline for podcast dialogue speech generation dataset diarization ASR release 2026 | DuplexChat-Pipe, TAGARELA (2603.15326, Portuguese podcasts, no code link: dead end for code), NaturalVoices (2511.00256), vi-Sommelier (private repo) |
| 52 | HF + GitHub | huggingface.co/datasets/JHU-SmileLab/NaturalVoices_VC_870h -> github.com/Lab-MSP/NaturalVoices | Released notebooks (emotion cat + attributes, age/gender, AST events, SQUIM, DNSMOS Pro); VC subset thresholds from arXiv HTML |
| 53 | WebSearch + GitHub | DuplexChat-Pipe podcast two-speaker dialogue pipeline github pyannote separation restoration; sarulab-speech org | sarulab-speech/DuplexChat: podcastindex RSS crawler + pyannote + DialogueSidon, multi-node, MIT |
| 54 | GitHub | sarulab-speech/jtubespeech | Hindi video-ID list hi/202203_middle.csv (132,175 manual-subtitle videos) |
| 55 | arXiv API | id_list check (2112.09323, 2305.13516, 2607.04941, 2511.00256, 2509.03959, 2408.13608, 2503.04713, 2506.02863, 2007.09127) | All resolve to expected titles |
| 56 | WebSearch | Hinglish code-mixed Hindi English TTS dataset creation pipeline github podcast YouTube curation | No open end-to-end Hinglish speech pipeline found (dead end); only HF cards (synthetic Hinglish XTTS with lexicon + LLM text filters; a 25 h single-speaker set with Whisper-Hindi CER 90th-percentile cut) and text corpora (HingCorpus, MUTANT) |
| 57 | WebSearch | Sarvam AI Bulbul TTS data pipeline open source speech data curation Indic blog | No Sarvam/Bulbul pipeline published (dead end) |
| 58 | WebSearch | Bhashini open source speech data processing toolkit github ULCA dataset pipeline VAD ASR Indian languages | ULCA (bhashini-dibd/ulca) is a dataset registry/contract platform, not curation; Vakyansh ULCA export DAG already covered (dead end) |
| 59 | WebSearch | TTS technical report releases data processing pipeline code "data pipeline" github speech generation 2026 open-source preprocessing toolkit | PilotTTS (recipe only, no operator code in repo), TouchTTS 2412.08237, Lowcost-ITW-curation (code), NeMo TTS dataset scripts |
| 60 | GitHub + arxiv | AMAPVOICE/PilotTTS; html/2605.27258v2; MatiasDiBernardo/Lowcost-ITW-curation | PilotTTS recipe thresholds (MOS <= 3.5 -> enhance); Lowcost config defaults (NISQA 3.8, 8-40 s) |
| 61 | WebSearch | LAION Emolia emotion annotated Emilia EmoNet Empathic Insight Voice captioning pipeline github | EMOLIA (Emilia + EmpathicInsight-Voice 40 emotion scores + BUD-E-Whisper captions) and laion/voiceclap-data exist, but no annotation code found; EmoNet-Voice (2506.09827) covers en/de/fr/es only, code "will be released": not catalogued. Emo-Emilia (ASLP-lab) and VoiceNet (2609.32016) noted, not opened |
| 62 | GitHub | k2-fsa/libriheavy, k2-fsa/text_search | text_search: long-audio to long-text alignment (pip fasttextsearch 0.12) |
| 63 | GitHub + arXiv API | mlcommons/peoples-speech; abs 2111.09344 | Spark forced-alignment pipeline, CER-banded clean (<= 10) / dirty (10-36) |
| 64 | arXiv | abs/2412.08237 (TouchTTS) | S3Tokenizer-based simplified pipeline, > 50% retention; no code link (dead end for code) |
| 65 | WebSearch | Emilia-Pipe Hindi Indic fork github in-the-wild Indian speech TTS dataset pipeline IndicConformer pyannote demucs | No Indic fork of Emilia-Pipe exists publicly (dead end; confirms gap) |
| 66 | WebSearch + docs.ray.io | Ray Data audio curation pipeline speech dataset ASR filtering example Anyscale OR Daft audio processing whisper large-scale 2026 | Ray e2e-audio example + Anyscale template (Whisper + Llama 3.1 judge >= 3); no Daft audio example found |
| 67 | unsloth.ai | /docs/basics/text-to-speech-tts-fine-tuning | Only loading/resampling to 24 kHz and manual <laugh>/<sigh> tagging advice; no curation pipeline (dead end, not catalogued) |
| 68 | WebSearch + GitHub | Kimi-Audio data processing pipeline open source code ...; MoonshotAI/Kimi-Audio tree | Report describes enhancement/diarization/ASR/filter pipeline; repo has only infer/finetune code (dead end) |
| 69 | GitHub | speechbrain/speechbrain recipes | Only corpus loaders (LJSpeech, LibriTTS, Loquacious prepare scripts); no curation pipeline (dead end) |
| 70 | GitHub | espnet egs2/TEMPLATE/tts1, indic_speech/tts1, mucs21_subtask2/asr1 | TTS stages incl. espeak_ng_hindi G2P, 0.1-20 s filter; hi-en code-switch ASR recipe |
| 71 | GitHub | SDP dataset_configs/multilingual/granary/config.yaml; HF API nvidia/Granary | 47-processor Granary recipe (LID >= 0.7, Qwen2.5-7B PnC, Comet-QE >= 0.75); dataset cc-by-4.0 |
| 72 | docs.nvidia.com | /nemo/speech/latest/tts/datasets.html | NeMo TTS get_data.py scripts for LJSpeech, LibriTTS, Thorsten, HUI, SFBilingual only; Hindi "under planning"; HiFiTTS TBD (loaders, not catalogued) |
| 73 | GitHub | midas-research/audino (main) | v2.0 audio annotation tool with GT jobs/quality reports |
| 74 | GitHub | idiap/coqui-ai-TTS TTS/bin + notebooks/dataset_analysis | Silero edge trimming, char/phoneme inventories, SNR/pitch notebooks |
| 75 | WebSearch + GitHub | FCaps CLSP end-to-end style caption annotation pipeline grounded in audio github yfyeung | yfyeung/CLSP has README + assets only; FCaps captioning pipeline (captioner + verification agent) not released: not catalogued |
| 76 | WebSearch (extended) | github speech data cleaning pipeline TTS training data automatic segmentation transcription quality filtering open-source toolkit 2026 new | Small repos: voice-dataset-studio (added), Suhas-Koheda Telugu-English (added), multisource-speech-data-pipeline (README says incomplete; repo page no longer resolves), tts-dataset-generator (gokhaneraslan, 2025-06), tts-dataset-pipeline (MendoLeo, 2025-05), Speech-Annotation-Tool (inboxpraveen, 2026-10), indic-tts-speech-dataset (57 clips EN/HI, README 404) |
| 77 | GitHub topics | github.com/topics/speech-dataset?o=desc&s=updated | 20 repos listed; mostly single datasets; Urdu YouTube pipeline (faster-whisper + Roman Urdu transliteration, 0 stars) noted |
| 78 | WebSearch | NVIDIA technical blog NeMo Curator audio curation TTS speech data pipeline 2026 | No NVIDIA blog on TTS curation; docs (v26.04) describe ASR/ALM flows only, lagging the repo's TTS tagging config |
| 79 | WebSearch + GitHub | IIT Madras hybrid segmentation tool Indian language TTS phone alignment github ... | Hybrid HMM + group-delay segmentation lives in CDAC Mumbai TBT repo (zip releases v1.1-V2.0, last commit 2019-05-07); iitm.ac.in pages timed out twice, so features/licence unverified: not catalogued |
| 80 | GitHub + PyPI | praat/praat README; praat-parselmouth | GPL-2.0-or-later; Parselmouth 0.4.7 (2025-11-27) |
| 81 | GitHub + PyPI | doccano/doccano | README lists text tasks only, PyPI 1.8.4 (2023-07): no audio, not catalogued |
| 82 | WebSearch + arxiv | NonverbalTTS dataset pipeline code github deepvk ... OR NVSpeech pipeline release; html/2508.05385v2 | NonverbalTTS (2507.13155), NVSpeech (2508.04195), NonVerbalSpeech-38K (2508.05385, Emilia-based + wav2vec-BERT NV detector + CLAP >= 0.3 + TSA tag insertion): none release pipeline code; not catalogued |
| 83 | GitHub | FunAudioLLM/CosyVoice tools/; stepfun-ai/Step-Audio tree | CosyVoice tools are training-prep only (extract_embedding, extract_speech_token, make_parquet_list); Step-Audio repo has inference code only; MiniMax-Speech repo not found: no lab pipeline code (dead end) |
