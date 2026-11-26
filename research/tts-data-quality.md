# What audio modern TTS models train on, and what training audio should look like for expressive Hindi, English and Hinglish TTS

Research pass 19 Nov 2026. Structured data: `tts-data-quality-findings.jsonl` (108 findings, one per line, each with
source and URL) and `tts-data-quality-tools.jsonl` (49 metrics, enhancement models, separators, VAD, diarization,
aligners, ASR and pipelines, with who used which cut-off). New datasets met on the way are in
`expressive-datasets-quality.jsonl`. Every number below was read in the linked source (paper PDF, model card or
official doc) during this pass; where a source was not opened it says so. Full curation frameworks (NeMo Curator,
SDP, Lhotse, Data-Juicer and pipeline internals) are covered by the separate pass in `tts-curation-frameworks.jsonl`.

---

## 1. Short answer

"Clean, noisy, studio" is the wrong axis. What matters is four things at once: **acoustic quality** (noise,
reverberation, bandwidth, codec damage, music), **speaking style** (read, acted, improvised, conversational,
spontaneous), **label quality** (transcript accuracy, punctuation that matches pauses, speaker purity), and **who it is
for** (many speakers for a base model, one consistent voice for a product voice). Modern systems use different
categories of audio at different stages:

| Stage | What modern systems actually use | Evidence |
|---|---|---|
| **Pretraining a base model** (timbre and language coverage, zero-shot) | Tens of thousands to millions of hours of filtered in-the-wild video, podcast and audiobook audio with ASR transcripts; quality filter is mild (drop the worst 15-70%) | VALL-E 60k h Libri-Light ([2301.02111](https://arxiv.org/abs/2301.02111)); Emilia 101k h ([2407.05361](https://arxiv.org/abs/2407.05361)); CosyVoice 3 1M h ([2505.17589](https://arxiv.org/abs/2505.17589)); Raon-OpenTTS 510k h ([2605.20830](https://arxiv.org/abs/2605.20830)); Kyutai 2.5M h ([2509.08753](https://arxiv.org/abs/2509.08753)) |
| **High-fidelity stage of pretraining** | The same data restricted to a stricter quality and bandwidth subset (or quality labels in the prompt) | MOSS-TTSD stage 2: DNSMOS >= 3.4 and true sample rate >= 24 kHz ([2603.19739](https://arxiv.org/abs/2603.19739)); Fish-Speech SFT on "smaller batches of high-quality data" ([2411.01156](https://arxiv.org/abs/2411.01156)); Parler-TTS ~1% LibriTTS-R ([2402.01912](https://arxiv.org/abs/2402.01912)) |
| **Adding or fixing a language** | Hundreds of hours of many-speaker data in that language (studio read + enhanced crowd speech), mixed with some old-language data | VoxCPM: 500+ h, 10-20% replay ([docs](https://voxcpm.readthedocs.io/en/latest/finetuning/finetune.html)); IndicF5 1,417 h ([card](https://huggingface.co/ai4bharat/IndicF5)); IndicVoices-R beat studio IndicTTS on zero-shot similarity ([2409.05356](https://arxiv.org/abs/2409.05356)) |
| **Fine-tuning a product voice** | 1-20 h (300-2,000+ utterances) of one consistent professional voice in a treated room, 24 kHz or higher | Seed-TTS SFT 1-10 h per speaker, +0.37 CMOS ([2406.02430](https://arxiv.org/abs/2406.02430)); Microsoft 300 to 2,000 utterances ([MS Learn](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/record-custom-voice-samples)); ElevenLabs PVC 2-3 h ([docs](https://elevenlabs.io/docs/product-guides/voices/voice-cloning/professional-voice-cloning)); Orpheus 300 examples ([README](https://github.com/canopyai/Orpheus-TTS)) |
| **Expressiveness** | Small amounts (minutes to tens of hours) of acted, improvised or conversational audio from the same voice or similar voices, plus large neutral data; or style instructions on top of large data | Amazon ~20 h neutral + ~4 h newscaster ([1904.02790](https://arxiv.org/abs/1904.02790)); Rasa 1 h neutral + 30 min per emotion is "Fair", 10 h neutral helps most ([2407.14056](https://arxiv.org/abs/2407.14056)); CosyVoice 2/3 instruct data 1,500 h then 5,000 h ([2412.10117](https://arxiv.org/abs/2412.10117), [2505.17589](https://arxiv.org/abs/2505.17589)); Expresso improvised dialogues ([2308.05725](https://arxiv.org/abs/2308.05725)) |
| **Conversation and turn-taking** | Two-channel conversations (one speaker per channel), real or synthetic | Moshi: Fisher 2,000 h + 170 h studio conversations + 20k h synthetic ([2410.00037](https://arxiv.org/abs/2410.00037)); MOSS-TTSD real + spliced multi-speaker ([2603.19739](https://arxiv.org/abs/2603.19739)) |

The categories that matter beyond clean/noisy/studio:

1. **Studio read** (professional talent, script) - fidelity and pronunciation, but flat prosody.
2. **Studio acted / emotional read** - style coverage, but often implausible "acted" emotion ([Expresso](https://arxiv.org/abs/2308.05725)).
3. **Studio improvised or conversational** (actors improvise scenes, two channels) - the most natural expressive data you can control ([Expresso](https://arxiv.org/abs/2308.05725), [Moshi](https://arxiv.org/abs/2410.00037)).
4. **Long-form / paragraph read** (stories, narration, news articles) - inter-sentence prosody ([Expresso long-form](https://arxiv.org/abs/2308.05725), [IndicTTS23 children's stories](https://arxiv.org/abs/2410.14197), [Microsoft contextual mode](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/record-custom-voice-samples)).
5. **Clean home / prosumer recordings** (audiobooks, LibriVox, LJSpeech) - large, cheap, often narrowband or MP3-damaged ([Hi-Fi TTS](https://arxiv.org/abs/2104.01497), [LJSpeech](https://keithito.com/LJ-Speech-Dataset/)).
6. **Podcasts** - spontaneous, conversational, mostly one good mic per speaker, music beds and overlap ([Szekely 2019](https://www.isca-archive.org/interspeech_2019/szekely19b_interspeech.html), [MSP-Podcast](https://arxiv.org/abs/2509.09791)).
7. **Broadcast / talk shows / interviews / commentary** - expressive, noisy, overlapping, music ([Emilia](https://arxiv.org/abs/2407.05361), [MOSS-TTSD](https://arxiv.org/abs/2603.19739)).
8. **In-the-wild video (YouTube)** - scale and diversity; needs separation, diarization, ASR and filtering ([YODAS](https://arxiv.org/abs/2406.00899), [Raon](https://arxiv.org/abs/2605.20830)).
9. **Crowd phone recordings** (participants' own phones) - diversity of speakers and dialects; needs enhancement ([IndicVoices](https://arxiv.org/abs/2403.01926), [IndicVoices-R](https://arxiv.org/abs/2409.05356)).
10. **Telephony 8 kHz** - most conversational, but bandwidth-limited; used only after super-resolution or for 8 kHz products ([Moshi/Fisher + AudioSR](https://arxiv.org/abs/2410.00037); IndicVoices-R excluded its 8 kHz conversations: [2409.05356](https://arxiv.org/abs/2409.05356)).
11. **Restored / enhanced** (Miipher, Sidon, VoiceFixer chains) - turns 6-10 into usable TTS data; risk of hallucinated phonemes ([LibriTTS-R](https://arxiv.org/abs/2305.18802), [Sidon](https://arxiv.org/abs/2509.17052), [2601.12254](https://arxiv.org/abs/2601.12254)).
12. **Synthetic** - for structure (dialogues, rare text, instruct data), not for voice quality ([Moshi](https://arxiv.org/abs/2410.00037), [Seed-TTS](https://arxiv.org/abs/2406.02430), [Orpheus](https://github.com/canopyai/Orpheus-TTS)).

---

## 2. Audio categories at a glance

| Category | Typical quality | Expressiveness | Used for | Examples | Cautions |
|---|---|---|---|---|---|
| Studio read, professional | 44.1-48 kHz, SNR > 35 dB, DNSMOS OVRL ~3.2-3.3, N-MOS 4.3-4.4 ([MS](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/record-custom-voice-samples), [Emilia T3](https://arxiv.org/abs/2407.05361), [IV-R T1](https://arxiv.org/abs/2409.05356)) | Low (constant rate by design: 6-8 syll/s, [IndicTTS23](https://arxiv.org/abs/2410.14197)) | Product voices, language pronunciation, fidelity stage | Tacotron 2 24.6 h ([1712.05884](https://arxiv.org/abs/1712.05884)), IndicTTS, SYSPIN/LIMMITS, IndicTTS23, Veena ([card](https://huggingface.co/maya-research/veena-tts)) | Flat; even studio sets ship errors (SYSPIN list: [page](https://sites.google.com/view/syspinttschallenge2023/dataset/tts-training-data)) |
| Studio acted emotional | Studio | Medium-high but stylised | Emotion/style control | Rasa ([2407.14056](https://arxiv.org/abs/2407.14056)), EARS 22 emotions ([2406.06185](https://arxiv.org/abs/2406.06185)), Expresso read styles | "Not very plausible rendering" when actors read neutral text in an emotion ([Expresso](https://arxiv.org/abs/2308.05725)) |
| Studio improvised dialogue | 48 kHz/24-bit, one channel per actor ([Expresso](https://arxiv.org/abs/2308.05725)) | High, natural (hesitations, laughter) | Conversational expressiveness, dialogue models | Expresso 26 styles; Moshi 170 h ([2410.00037](https://arxiv.org/abs/2410.00037)) | Hard to transcribe; expensive; few public examples |
| Audiobooks (LibriVox etc.) | Often MP3, many narrowband; LibriTTS lost ~25% to SNR < 20 dB ([1904.02882](https://arxiv.org/abs/1904.02882)); HiFiTTS-2 DNSMOS 3.20 ([Raon](https://arxiv.org/abs/2605.20830)) | Low-medium (formal read) | Base models, long-form prosody | LibriTTS, MLS, LibriHeavy, HiFiTTS-2 | Bandwidth labels needed; character voices hurt consistency ([Coqui](https://docs.coqui.ai/en/latest/what_makes_a_good_dataset.html)) |
| Podcasts | Variable; WADA-SNR >= 15 dB kept in MSP-Podcast ([2509.09791](https://arxiv.org/abs/2509.09791)) | High, spontaneous | Spontaneity, expressive mining | Emilia sources; Szekely 9 h podcast voice ([IS19](https://www.isca-archive.org/interspeech_2019/szekely19b_interspeech.html)) | Music beds, overlap, licences |
| Broadcast, talk shows, commentary | Noisy, music, overlap | High | Base-model diversity | Emilia, MOSS-TTSD (denoised with MossFormer2) | Needs separation + diarization; Whisper hallucination |
| YouTube in-the-wild | Raw DNSMOS ~2.5 ([Emilia](https://arxiv.org/abs/2501.15907)), Whisper WER 0.30 against its own transcripts ([Raon](https://arxiv.org/abs/2605.20830)) | Medium-high | Pretraining at scale | YODAS, Emilia-YODAS, Raon-YouTube-Commons | 16 kHz/Opus copies; licences differ per subset |
| Crowd phone (app) | 44.1 kHz app but noisy rooms; after enhancement N-MOS 3.38 vs 4.29 studio IndicTTS ([IV-R](https://arxiv.org/abs/2409.05356)) | Medium (extempore) | Speaker diversity, Indic coverage | IndicVoices, IndicVoices-R, Vaani | Identity fraud found in collection ([IndicVoices](https://arxiv.org/abs/2403.01926)) |
| Telephony 8 kHz | 8 kHz | Highest (real dialogue) | Turn-taking; 8 kHz voice products | Fisher (Moshi), IndicVoices conversations | Must super-resolve (AudioSR) or exclude ([Moshi](https://arxiv.org/abs/2410.00037), [IV-R](https://arxiv.org/abs/2409.05356)) |
| Restored / enhanced | Can reach near-studio MOS (LibriTTS-R TTS MOS 4.23 vs 2.83) ([2305.18802](https://arxiv.org/abs/2305.18802)) | Keeps source prosody | Making 4-10 usable | LibriTTS-R, IndicVoices-R, Sidon-cleaned sets | Hallucination (phoneme loss, speaker change) that MOS predictors miss ([2601.12254](https://arxiv.org/abs/2601.12254)); 2/640 failures in LibriTTS-R |
| Synthetic | Clean, uniform | Whatever the generator has | Dialogue structure, instruct data, rare cases | Moshi 20k h; Kyutai 22k h dialogs | Lacks real acoustic variety (Seed-TTS ASR test: +1.6-1.8% WER on noisy sets, [2406.02430](https://arxiv.org/abs/2406.02430)); hurts later voice fine-tunes ([Orpheus](https://github.com/canopyai/Orpheus-TTS)) |

---

## 3. Concrete specs, with who uses what

### 3.1 Sample rate and bandwidth
- Record at 44.1/48 kHz and 24-bit; train at the model's rate (24 kHz is most common; 22.05 kHz for VITS/Piper; 44.1/48 kHz for high-fidelity codecs). Microsoft: record 48 kHz/24-bit, they downsample to 24 kHz/16-bit; files under 16 kHz rejected ([MS Learn](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/how-to-custom-voice-training-data)). Rasa and IndicTTS23 record 48 kHz/16-bit ([2407.14056](https://arxiv.org/abs/2407.14056), [2410.14197](https://arxiv.org/abs/2410.14197)); Expresso 48 kHz/24-bit; EARS 48 kHz/32-bit ([2406.06185](https://arxiv.org/abs/2406.06185)); SYSPIN 48 kHz/24-bit ([page](https://sites.google.com/view/syspinttschallenge2023/dataset/tts-training-data)).
- 24 kHz beats 16 kHz audibly: same model, MOS +0.175 (female) and +0.133 (male) ([LibriTTS](https://arxiv.org/abs/1904.02882)).
- **Measure real bandwidth, not the header.** Bandwidth = highest frequency within -50 dB of the spectral peak. Hi-Fi TTS needs >= 13 kHz ([2104.01497](https://arxiv.org/abs/2104.01497)); HiFiTTS-2 needs >= 11 kHz for 22.05 kHz training and >= 13 kHz for 44.1 kHz ([2506.04152](https://arxiv.org/abs/2506.04152)). Mixed-bandwidth training makes codecs attenuate everything above a threshold ([2506.04152](https://arxiv.org/abs/2506.04152)); Sidon's vocoder was trained on 48 kHz only because mixing 24 kHz hurt ([2509.17052](https://arxiv.org/abs/2509.17052)). MOSS-TTSD estimates the "true sample rate" and keeps >= 24 kHz for its high-fidelity stage ([2603.19739](https://arxiv.org/abs/2603.19739)).

### 3.2 Bit depth, channels, format
- 16-bit PCM minimum (Microsoft, Rasa, Emilia's standardisation), 24-bit at capture ([MS](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/record-custom-voice-samples), [Emilia](https://arxiv.org/abs/2407.05361)).
- Mono per speaker. For dialogue keep **one channel per speaker** (Expresso, Fisher/Moshi) ([2308.05725](https://arxiv.org/abs/2308.05725), [2410.00037](https://arxiv.org/abs/2410.00037)).
- Compression: little or none (max 4:1) at recording ([MS](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/record-custom-voice-samples)). ElevenLabs recommends MP3 at 192 kbps or higher for cloning uploads ([docs](https://elevenlabs.io/docs/product-guides/voices/voice-cloning/professional-voice-cloning)); archive WAV/FLAC for training.

### 3.3 Loudness
| Source | Rule |
|---|---|
| Microsoft | Peak -3 to -6 dB; flagged if overall below -18 dB; no clipping ([MS](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/record-custom-voice-samples)) |
| ElevenLabs PVC | -23 to -18 dB RMS, true peak -3 dB ([docs](https://elevenlabs.io/docs/product-guides/voices/voice-cloning/professional-voice-cloning)) |
| Emilia-Pipe | -20 dBFS target, gain change capped at +/-3 dB ([2407.05361](https://arxiv.org/abs/2407.05361)) |
| CosyVoice 3 | Peak-normalise to 0.6 ([2505.17589](https://arxiv.org/abs/2505.17589)) |
| IndicVoices-R | PyDub peak normalise with 0.1 dB headroom ([2409.05356](https://arxiv.org/abs/2409.05356)) |
| Rasa | Manual amplitude normalisation ([2407.14056](https://arxiv.org/abs/2407.14056)) |

Do not normalise away the dynamics inside an utterance (that is part of expressiveness); normalise per file or per session.

### 3.4 Clip length
| Source | Range |
|---|---|
| Emilia | 3-30 s ([2407.05361](https://arxiv.org/abs/2407.05361)) |
| LEMAS | 0.5-30 s ([2601.04233](https://arxiv.org/abs/2601.04233)) |
| IndicVoices-R | 0.2-30 s ([2409.05356](https://arxiv.org/abs/2409.05356)) |
| HiFiTTS-2 | <= 20 s, bell-shaped distribution ([2506.04152](https://arxiv.org/abs/2506.04152)) |
| Microsoft | 2-15 s utterances, < 15 s files; contextual mode paragraphs > 30 s ([MS](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/how-to-custom-voice-training-data)) |
| MSP-Podcast | 2.75-11 s ([2509.09791](https://arxiv.org/abs/2509.09791)) |
| VoxCPM | 3-30 s, < 1 s unstable ([docs](https://voxcpm.readthedocs.io/en/latest/finetuning/finetune.html)) |
| CosyVoice 3 | < 30 s segments ([2505.17589](https://arxiv.org/abs/2505.17589)) |
| Kyutai DSM-TTS / CSM | 150 s extracts / ~2 min context ([2509.08753](https://arxiv.org/abs/2509.08753), [Sesame](https://www.sesame.com/research/crossing_the_uncanny_valley_of_voice)) |

Split at sentence or breath boundaries, not at arbitrary silences: LibriTTS moved from 0.3 s silence splits to sentence splits to learn sentence prosody ([1904.02882](https://arxiv.org/abs/1904.02882)); Szekely split podcasts at breaths ([IS19](https://www.isca-archive.org/interspeech_2019/szekely19b_interspeech.html)). Keep a spread of lengths; only-short clips hurt long sentences ([Coqui](https://docs.coqui.ai/en/latest/what_makes_a_good_dataset.html)). For conversational and long-form models, also keep the long-form context (minutes) and not only isolated sentences.

### 3.5 Silence and trimming
- Microsoft: 100-200 ms at start and end; inter-word silence < -30 dB; after last word < -60 dB; pre-speech noise < -70 dB ([MS](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/record-custom-voice-samples)).
- HiFiTTS-2: 50 dB energy trim, <= 0.5 s at each edge ([2506.04152](https://arxiv.org/abs/2506.04152)); VoxCPM: trailing silence < 0.5 s or the model may not stop ([docs](https://voxcpm.readthedocs.io/en/latest/finetuning/finetune.html)).
- CosyVoice 3 drops clips cut mid-word (energy at the first/last frames) before trimming ([2505.17589](https://arxiv.org/abs/2505.17589)); LEMAS drops clips with any silence or unaligned region > 4 s ([2601.04233](https://arxiv.org/abs/2601.04233)).
- Keep internal pauses: they carry prosody, and CosyVoice 3 even rewrites punctuation from them (comma at >= 300 ms gap, remove at <= 50 ms) ([2505.17589](https://arxiv.org/abs/2505.17589)).

### 3.6 Noise, reverberation and quality cut-offs actually used

| Metric | Cut-off | Who |
|---|---|---|
| WADA-SNR | >= 20 dB clean, >= 0 dB other | LibriTTS ([1904.02882](https://arxiv.org/abs/1904.02882)) |
| WADA-SNR | >= 15 dB (corpus paper; a 2025 secondary says > 20 dB) | MSP-Podcast ([2509.09791](https://arxiv.org/abs/2509.09791)) |
| Band SNR (0.3-4 kHz) | >= 32 dB | Hi-Fi TTS ([2104.01497](https://arxiv.org/abs/2104.01497)) |
| SNR (studio target) | > 35 dB; < 20 dB gives audible noise | Microsoft ([MS](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/record-custom-voice-samples)) |
| Brouhaha SNR / C50 | SNR >= 25 dB, C50 >= 30 dB (after enhancement) | IndicVoices-R ([2409.05356](https://arxiv.org/abs/2409.05356)) |
| DNSMOS P.835 OVRL | >= 3.0 | Emilia ([2407.05361](https://arxiv.org/abs/2407.05361)) |
| DNSMOS OVRL | >= 2.8 best in ablation | Flow-matching zero-shot TTS ([2406.05699](https://arxiv.org/abs/2406.05699)) |
| DNSMOS OVRL | >= 2.8 all, >= 3.4 high-fidelity stage | MOSS-TTSD ([2603.19739](https://arxiv.org/abs/2603.19739)) |
| DNSMOS OVRL | >= 2.4 | AutoPrep ([2309.13905](https://arxiv.org/abs/2309.13905)) |
| DNSMOS / WER / speech ratio | drop bottom 15% of combined rank (DNSMOS < 2.24, WER > 0.35, speech ratio < 0.79) | Raon-OpenTTS ([2605.20830](https://arxiv.org/abs/2605.20830)) |
| Enhancer confidence | keep top 70-80% | GSE confidence filter ([2601.12254](https://arxiv.org/abs/2601.12254)) |
| Audiobox Aesthetics | filter 25-50th percentile worked; quality-as-prompt worked better | Meta ([2502.05139](https://arxiv.org/abs/2502.05139)) |

Reference levels (DNSMOS OVRL, Emilia Table 3): LJSpeech 3.30, VCTK 3.20, LibriTTS 3.25, MLS 3.33, Libri-Light 3.25, filtered Emilia 3.26, raw GigaSpeech 2.52 ([2407.05361](https://arxiv.org/abs/2407.05361)). Studio and good audiobook sets all land at 3.2-3.3, so (my inference from these numbers) DNSMOS separates bad from acceptable, not good from excellent. NORESQA-MOS (non-matching reference) separates studio sets better: LJSpeech 4.36, IndicTTS 4.29, LIMMITS 4.30, LibriTTS 3.76, IndicVoices-R 3.38 ([2409.05356](https://arxiv.org/abs/2409.05356)). PESQ and STOI need the clean reference, which found data does not have; use Squim estimates or DNSMOS/NISQA instead ([2304.01448](https://arxiv.org/abs/2304.01448), [2110.01763](https://arxiv.org/abs/2110.01763)).

### 3.7 Transcript accuracy
| Rule | Who |
|---|---|
| 100% accurate transcripts; normalised to what was spoken ("forty-five dollars") | Microsoft ([MS](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/how-to-custom-voice-training-data)) |
| Zero WER from two ASR models | Hi-Fi TTS ([2104.01497](https://arxiv.org/abs/2104.01497)) |
| WER 0% audiobook, <= 4% podcast/YouTube, with filler-aware rewriting | GigaSpeech ([2106.06909](https://arxiv.org/abs/2106.06909)) |
| CER <= 3% (training subset), CER < 100% (dataset) | HiFiTTS-2 ([2506.04152](https://arxiv.org/abs/2506.04152)) |
| CER <= 5% between verbatim and standardised transcript | IndicVoices-R ([2409.05356](https://arxiv.org/abs/2409.05356)) |
| WER <= 0.05 vs second ASR | Spark-TTS VoxBox ([2503.01710](https://arxiv.org/abs/2503.01710)) |
| Average pairwise WER < 15% across 3 ASR systems | CosyVoice 3 ([2505.17589](https://arxiv.org/abs/2505.17589)) |
| Speaking-rate outliers (1.5 x IQR) and length-ratio tails (bottom 1%, top 5%) | Emilia, CosyVoice 3 |
| CTC alignment confidence (score >= -2; mean word conf > 0.2-0.5; lowest 10% quantile dropped) | Hi-Fi TTS, LEMAS ([2601.04233](https://arxiv.org/abs/2601.04233)), OWSM v4 ([2506.00338](https://arxiv.org/abs/2506.00338)) |

Two warnings: (1) a tight WER filter on expressive data selects "standardized" flat speech ([Seed-TTS](https://arxiv.org/abs/2406.02430)); (2) human and ASR transcripts drop fillers and repeats, so keep a verbatim transcript with disfluencies if you want them reproduced ([GigaSpeech](https://arxiv.org/abs/2106.06909), [ElevenLabs](https://elevenlabs.io/docs/product-guides/voices/voice-cloning/professional-voice-cloning)). Keep punctuation and casing; they drive pauses and emphasis ([LibriTTS](https://arxiv.org/abs/1904.02882), [HiFiTTS-2](https://arxiv.org/abs/2506.04152), [Llasa](https://arxiv.org/abs/2502.04128)).

### 3.8 Speaker consistency
- One-voice fine-tune: "should all sound like they were made on the same day in the same room"; 2-3 h of recording per day, 3-4 days a week; a repeated "match file" line every page ([MS](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/record-custom-voice-samples)); voice checked before each session, 15 min break per 45 min ([IndicTTS23](https://arxiv.org/abs/2410.14197)).
- Found data: speaker-similarity gates (segment-to-centroid >= 0.5, cluster mean >= 0.55, max >= 0.6 in AutoPrep; context-target >= 0.6 in HiFiTTS-2) ([2309.13905](https://arxiv.org/abs/2309.13905), [2506.04152](https://arxiv.org/abs/2506.04152)); remove multi-speaker clips (23.3% removed, similarity improved: [2406.05699](https://arxiv.org/abs/2406.05699)).
- Crowd data: IndicVoices found registered age/gender not matching voices and several people under one ID; it added a video check ([2403.01926](https://arxiv.org/abs/2403.01926)).

### 3.9 Hours per goal
| Goal | Hours / items | Source |
|---|---|---|
| Classic single-voice TTS from scratch | ~15 h minimum (~15,000 utts); 24 h typical | Amazon citing Latorre ([1904.02790](https://arxiv.org/abs/1904.02790)); Tacotron 2 24.6 h ([1712.05884](https://arxiv.org/abs/1712.05884)) |
| Piper/VITS voice | 15-30 h scratch; < 5 h fine-tune; 0.9-4 h works | [Piper](https://github.com/OHF-Voice/piper1-gpl/blob/main/docs/TRAINING.md) |
| Custom product voice (cloud) | 300 utts minimum; 1,000-2,000 utts for expressive persona | [MS](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/record-custom-voice-samples) |
| Professional voice clone | 30 min to 1 h minimum, 2-3 h recommended (ElevenLabs); 10-25+ min (Resemble) | [ElevenLabs](https://elevenlabs.io/docs/product-guides/voices/voice-cloning/professional-voice-cloning) |
| LLM-TTS voice fine-tune | ~50 examples start, 300 per speaker best (Orpheus); 1-10 h per speaker (Seed-TTS SFT) | [Orpheus](https://github.com/canopyai/Orpheus-TTS), [2406.02430](https://arxiv.org/abs/2406.02430) |
| Expressive style on top of a voice | ~1/5 of neutral data (~4 h on 20 h) | [1904.02790](https://arxiv.org/abs/1904.02790) |
| Emotion per style (low-resource) | 30 min per emotion + 1 h neutral = "Fair"; 10 h neutral + 1-3 h per emotion better | [Rasa](https://arxiv.org/abs/2407.14056) |
| Add a language to a big base | 500+ h (VoxCPM); ~50-75 h worked in XTTS (Czech 52.4 h, Hungarian 62.0 h) | [VoxCPM](https://voxcpm.readthedocs.io/en/latest/finetuning/finetune.html), [XTTS](https://arxiv.org/abs/2406.04904) |
| Zero-shot base model | 10k h ~ 50k h for VALL-E 2; gains slow after 46k h, plateau ~100k h (Emilia-Large); 3k to 170k h gave 63-75% WER/CER gains, 1M h plateauing (CosyVoice 3) | [2406.05370](https://arxiv.org/abs/2406.05370), [2501.15907](https://arxiv.org/abs/2501.15907), [2505.17589](https://arxiv.org/abs/2505.17589) |

---

## 4. How expressive data is collected or selected, and the evidence it helps

**Improvised dialogue in a studio.** Expresso: two actors get a situation and characters (car accident drivers, parent and child) and improvise; separate booths watching each other by video; stereo with one channel per actor; 25 dialogue styles; long-form news and narration added for long-range prosody ([2308.05725](https://arxiv.org/abs/2308.05725)). Rationale: acted emotional reading of neutral sentences is implausible. Moshi sourced 170 h of natural and scripted two-channel conversations, plus one actor's monologues in 70+ styles to give the agent its own consistent voice ([2410.00037](https://arxiv.org/abs/2410.00037)).

**Script design for expressive read speech.** Rasa: first-person everyday-Indian-scenario sentences per emotion from LLM prompting plus native writers, kept only if annotators certify the emotion (2,075 rejected); voice artist chosen by native listeners from 2-5 min auditions; retakes for irregular pauses or stutters ([2407.14056](https://arxiv.org/abs/2407.14056)). Microsoft: 70-80% statements, 10-20% questions (half rising, half falling), 10-20% exclamations, ~10% short phrases; include domain sentences; paragraph-level recordings for contextual intonation ([MS](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/record-custom-voice-samples)). IndicTTS23 adds 1 h of children's stories per 9 h read ([2410.14197](https://arxiv.org/abs/2410.14197)). EARS covers reading styles (loud, whisper, fast, slow, high, low), 22 emotions, non-verbal sounds and freeform speech ([2406.06185](https://arxiv.org/abs/2406.06185)).

**Style prompts and labels instead of filtering.** Parler-TTS writes SNR, C50, pitch, rate and gender into a description (7 bins each) and needs only ~1% high-fidelity data to generate clean audio for styles seen only in noisy data ([2402.01912](https://arxiv.org/abs/2402.01912)); Audiobox Aesthetics found quality-as-prompt better than filtering ([2502.05139](https://arxiv.org/abs/2502.05139)); CosyVoice 2/3 use 1,500 then 5,000 h of instruction data with 100+ styles ([2412.10117](https://arxiv.org/abs/2412.10117), [2505.17589](https://arxiv.org/abs/2505.17589)).

**Conversational pairs and context.** Sesame CSM trains on interleaved multi-turn text and audio with ~2 minutes of context ([blog](https://www.sesame.com/research/crossing_the_uncanny_valley_of_voice)); Moshi learned real turn-taking only after Fisher fine-tuning because simulated data "contains no overlap" ([2410.00037](https://arxiv.org/abs/2410.00037)); MOSS-TTSD trains up to 3,600 s dialogues ([2603.19739](https://arxiv.org/abs/2603.19739)).

**Podcast and web mining.** MSP-Podcast ranks podcast segments with SER-model ensembles (48+ criteria) to oversample emotional speech before annotation ([2509.09791](https://arxiv.org/abs/2509.09791)); Szekely used a breath detector on one host's podcast to get 9 h of breath groups ([IS19](https://www.isca-archive.org/interspeech_2019/szekely19b_interspeech.html)); Emilia mines talk shows, interviews, debates and commentary ([2407.05361](https://arxiv.org/abs/2407.05361)).

**Evidence it helps.**
- Emilia (in-the-wild) vs MLS (audiobook), same models: equal on read test, better on spontaneous test (AR WER 7.7% to 6.6%, SIM 0.587 to 0.618, FSD 20.76 to 12.73) ([2407.05361](https://arxiv.org/abs/2407.05361)).
- Found podcast voice judged more appropriate than found read speech and a lab-recorded spontaneous corpus, for both speeches and casual prompts; fillers raised authenticity ([IS19](https://www.isca-archive.org/interspeech_2019/szekely19b_interspeech.html)).
- ~4 h newscaster data on 20 h neutral closed ~2/3 of the style gap ([1904.02790](https://arxiv.org/abs/1904.02790)).
- Rasa Exp-MUSHRA rises from 57.30 (1 h N + 0.5 h E) to 68.66 (10 h N + 3 h E) ([2407.14056](https://arxiv.org/abs/2407.14056)).
- Seed-TTS speaker fine-tune +0.37 CMOS from capturing prosody nuances; zero-shot from a 15 s prompt loses on exaggerated or accented speakers whose characteristic prosody was not in the prompt ([2406.02430](https://arxiv.org/abs/2406.02430)).
- Spontaneous Indic speech (IndicVoices-R) has wider pitch range (to 350 Hz) and more varied rate than read IndicTTS ([2409.05356](https://arxiv.org/abs/2409.05356)).
- Reference clips: "more excited and energetic than monotone"; no pauses in the reference gives a voice that cannot pause ([Google Chirp 3](https://docs.cloud.google.com/text-to-speech/docs/chirp3-instant-custom-voice)).

---

## 5. Hindi and Hinglish

**What exists (studio, read, mostly flat):** IndicTTS23 Hindi (10 h per speaker incl. 1 h stories), SYSPIN/LIMMITS (40 h per speaker; Indian English included), and, per the sibling file `expressive-datasets-hindi.jsonl` (not re-checked in this pass), IndicTTS Hindi ~10.3 h, SYSPIN Hindi ~110 h human-checked, Rasa Hindi ~50.8 h expressive/neutral; Veena (4 voice artists, 15,000+ utterances each, proprietary) ([IndicTTS23](https://arxiv.org/abs/2410.14197), [SYSPIN page](https://sites.google.com/view/syspinttschallenge2023/dataset/tts-training-data), [LIMMITS'24](https://sites.google.com/view/limmits24/dataset/tts-training-data), [Veena](https://huggingface.co/maya-research/veena-tts)). Open Indic TTS models are built from these: Indic Parler-TTS has only 107 h Hindi vs 802.81 h English ([card](https://huggingface.co/ai4bharat/indic-parler-tts)); svara-TTS ~100 h Hindi ([blog](https://huggingface.co/blog/kenpath/svara-tts-open-multilingual-speech-for-india)); IndicF5 1,417 h total ([card](https://huggingface.co/ai4bharat/IndicF5)).

**Natural / spontaneous Hindi (needs cleaning):** IndicVoices (74% extempore, 17% conversational, phone app at 44.1 kHz and 8 kHz telephony) ([2403.01926](https://arxiv.org/abs/2403.01926)); IndicVoices-R Hindi 74.60 h after enhancement (paper Table 3, recorded in `expressive-datasets-hindi.jsonl`) ([2409.05356](https://arxiv.org/abs/2409.05356)); Vaani Hindi 14,923.7 h audio, 1,003.78 h transcribed, image-prompted crowd speech ([card](https://huggingface.co/datasets/ARTPARK-IISc/Vaani)); SPIRE-SIES 170.83 h spontaneous Indian English, 23 h transcribed ([2312.00698](https://arxiv.org/abs/2312.00698)); Svarah 9.6 h Indian-accented English test set ([2305.15760](https://arxiv.org/abs/2305.15760)).

**Hinglish:** the only sizeable open natural code-switched speech is MUCS 2021 (OpenSLR 104): 89.86 h of technical spoken tutorials at 16 kHz, CC BY-SA ([OpenSLR](https://www.openslr.org/104/)). That is lecture speech and narrowband for TTS. Production Hinglish voices were built on proprietary single-voice recordings: indus-pocket-tts used ~90 h of Hindi/Hinglish customer-service speech in one voice ([card](https://huggingface.co/Indus-Labs/indus-pocket-tts)); Veena claims code-mixed support from its studio set. **Conversational, expressive Hinglish must be recorded.**

**How to filter Indic in-the-wild data (what worked):**
- IndicVoices-R chain: HTDemucs, VoiceFixer, DeepFilterNet3, then SNR >= 25 dB, C50 >= 30 dB, pitch mean <= 350 Hz and std <= 150 Hz, <= 30 chars/s, CER <= 5% between transcript levels; English-trained enhancers generalised to Indian languages ([2409.05356](https://arxiv.org/abs/2409.05356)). Sidon/Miipher-2-style SSL restorers are multilingual (Sidon 104 languages; Miipher-2 300+ via USM) and beat Demucs/VoiceFixer in Sidon's TTS test ([2509.17052](https://arxiv.org/abs/2509.17052), [2505.04457](https://arxiv.org/abs/2505.04457)); check for hallucinations with an ASR CER pass after restoration ([2601.12254](https://arxiv.org/abs/2601.12254)).
- Do not use plain Whisper LID or CER for Hinglish: Whisper writes correctly pronounced English in Devanagari, which made CER rank two models backwards ([card](https://huggingface.co/Tharshan/indicf5_hindi-english_code_switch)). Normalise both sides to one script before CER, and accept two languages for code-mixed segments. OWSM v4's LID filter (text and audio LID must both match the label) would delete code-mixed speech ([2506.00338](https://arxiv.org/abs/2506.00338)).
- Alignment: MFA has no Hindi acoustic model (its English model covers India dialect) ([MFA models](https://mfa-models.readthedocs.io/en/latest/acoustic/index.html)); use CTC aligners (MMS with uroman, which LEMAS used for code-switching; IndicConformer CTC; IndicWav2Vec) ([2601.04233](https://arxiv.org/abs/2601.04233), [IndicConformer](https://huggingface.co/ai4bharat/indic-conformer-600m-multilingual)).
- Numbers and English words are where Hinglish data breaks: indus-pocket-tts dropped about a third of number lines because audio said the number in English and text in Hindi ([card](https://huggingface.co/Indus-Labs/indus-pocket-tts)). Script convention must match between training and inference (see `hinglish-practice.md`).
- Base models trained only on Devanagari read English in Latin script as Indic phonetics (IndicF5 base "unusable" on Latin English) ([card](https://huggingface.co/Tharshan/indicf5_hindi-english_code_switch)); code-mixed training data is required, not just separate Hindi and English sets.
- Even studio Indic sets have errors (SYSPIN list) so run the same ASR/CER and silence checks on them ([page](https://sites.google.com/view/syspinttschallenge2023/dataset/tts-training-data)). Speaker voice quality matters as much as studio spec (IndicTTS Hindi male out-scored IndicTTS23 Hindi male "due to the superior voice quality of the professional speaker") ([2410.14197](https://arxiv.org/abs/2410.14197)).

---

## 6. Recommended recipe for this project

Assumes fine-tuning a strong multilingual base (LLM-codec or flow model) rather than training from scratch.

**A. Language adaptation (Hindi + Indian English + Hinglish), target 500-1,500 h, many speakers.**
1. Studio read: IndicTTS Hindi, IndicTTS23, SYSPIN/LIMMITS Hindi + Indian English, Rasa Hindi as the clean anchor (licences differ: IndicTTS is under an IIT Madras EULA, the others CC BY 4.0 per `expressive-datasets-hindi.jsonl`; check before commercial use).
2. Spontaneous: IndicVoices-R Hindi; IndicVoices 44.1 kHz parts and Vaani Hindi (sample rate not stated on its card; measure bandwidth) after restoration; YODAS Hindi and Indian-English YouTube processed with an Emilia-style pipeline (Emilia and Emilia-YODAS themselves cover only en, zh, de, fr, ja, ko: [2501.15907](https://arxiv.org/abs/2501.15907)). Exclude 8 kHz unless super-resolved and tagged.
3. Hinglish: MUCS (16 kHz, use for text/pronunciation coverage, tag as low-bandwidth) plus your own recordings (below).
4. Filters (start mild, as Raon and the confidence-filter study found heavy filtering hurts): measured bandwidth >= 11 kHz for 22-24 kHz training; DNSMOS OVRL >= 2.8 for the bulk and a >= 3.3/3.4 subset for a late high-fidelity stage; Brouhaha SNR >= 25 dB and C50 >= 30 dB for the fidelity subset; single speaker (pyannote + embedding similarity >= 0.6); speech ratio >= 0.8; script-normalised CER <= 5-10% with IndicConformer, looser for expressive clips; speaking-rate and length-ratio outlier removal; 1-30 s clips, <= 0.5 s edge silence. Add quality labels (DNSMOS bin, SNR/C50 bin, source type) to the prompt or metadata instead of dropping everything below the strict line.
5. Mix 10-20% of the base model's original English data to avoid forgetting ([VoxCPM](https://voxcpm.readthedocs.io/en/latest/finetuning/finetune.html)).

**B. Product voice and expressiveness, per voice 10-20 h, recorded.**
1. Talent: native Hindi speaker comfortable in Indian English and natural Hinglish, chosen by listener panel from 2-5 min auditions ([Rasa](https://arxiv.org/abs/2407.14056)); consent for AI training and release.
2. Room and chain: treated booth, large-diaphragm condenser, pop filter, fixed distance; 48 kHz/24-bit mono; noise floor <= -70 dB; peaks -3 to -6 dBFS; minimal compression; 2-3 h a day, match-file line each page ([MS](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/record-custom-voice-samples)).
3. Content mix (my proposal from the evidence above): ~8-10 h neutral-conversational read (agent-style sentences in Hindi, English and Hinglish with the target script convention, 5-15 word sentences, syllable/phone coverage, 10-20% questions, 10-20% exclamations, numbers in all formats), ~2-3 h paragraph/long-form (explanations, stories), ~2-4 h improvised two-person dialogue with a second speaker on a separate channel (customer-support and casual scenarios, Hinglish allowed to flow), and ~1-2 h targeted styles (warm, apologetic, excited, calm, fast/slow). Keep verbatim transcripts with fillers marked.
4. Checks: ASR CER after script normalisation, re-record on failure; edge silence 100-200 ms (keep inner pauses); per-session loudness match; listen-through by a native editor.
5. Fine-tune as multi-speaker SFT (target voice plus a few other voices and some base data, speaker tags, lr ~1e-5) rather than single-speaker only, to avoid forgetting ([CosyVoice 2](https://arxiv.org/abs/2412.10117), [CosyVoice 3](https://arxiv.org/abs/2505.17589)); then optional DPO on WER and similarity.

**Tools:** Brouhaha (SNR, C50), DNSMOS P.835, UTMOS/Audiobox Aesthetics for ranking, bandwidth -50 dB rule, Silero VAD, pyannote 3.1, UVR-MDX-Net (as in Emilia) for music, Sidon (open) for restoration with a CER re-check, DeepFilterNet for light denoise, IndicConformer and Whisper large-v3 for transcripts, MMS/CTC aligner for timestamps (see `tts-data-quality-tools.jsonl`).

---

## 7. Disagreements and unknowns

- **Filter hard or keep noisy data?** HiFiTTS-2 does not filter on SNR because in-context models can model acoustics ([2506.04152](https://arxiv.org/abs/2506.04152)); LEMAS deliberately skips enhancement ([2601.04233](https://arxiv.org/abs/2601.04233)); Emilia, IndicVoices-R and MOSS-TTSD filter on DNSMOS/SNR. Raon and the GSE confidence study both find mild filtering (15-30% removed) beats heavy (50%) ([2605.20830](https://arxiv.org/abs/2605.20830), [2601.12254](https://arxiv.org/abs/2601.12254)); Audiobox finds labelling beats filtering ([2502.05139](https://arxiv.org/abs/2502.05139)). For a fine-tuned product voice everyone agrees on studio-clean audio.
- **DNSMOS cut-offs differ:** 2.24 (Raon, percentile), 2.4 (AutoPrep), 2.8 (MOSS-TTSD, noise-robustness study), 3.0 (Emilia), 3.4 (MOSS-TTSD HQ). No study isolates DNSMOS threshold at matched compute for expressive output.
- **MSP-Podcast SNR threshold:** corpus paper says WADA-SNR < 15 dB rejected; a 2025 paper using it says > 20 dB ([2509.09791](https://arxiv.org/abs/2509.09791)).
- **Emilia licences:** Emilia's card says Emilia CC BY-NC 4.0 and Emilia-YODAS CC BY 4.0 ([card](https://huggingface.co/datasets/amphion/Emilia-Dataset)); the Raon-OpenTTS-Pool card lists them the other way round ([card](https://huggingface.co/datasets/KRAFTON/Raon-OpenTTS-Pool)). Trust Emilia's card.
- **Minimum clone data:** ElevenLabs states 30 min in one place and 1 h in another ([docs](https://elevenlabs.io/docs/product-guides/voices/voice-cloning/professional-voice-cloning)). Microsoft says more data does not raise MOS beyond ~300 utterances but reduces glitches.
- **Expresso size:** paper says 47 h with read 37% and improvised 72% (overlapping figures) ([2308.05725](https://arxiv.org/abs/2308.05725)); `expressive-datasets-english.jsonl` records 40 h (11 h read + 30 h improvised) from the release site.
- **Indic Parler-TTS hours:** card says 1,806 h but its source table sums to 1,773 h ([card](https://huggingface.co/ai4bharat/indic-parler-tts)).
- **SYSPIN quality:** studio 48 kHz/24-bit, yet organisers list many errors; IIT Madras cites them ([page](https://sites.google.com/view/syspinttschallenge2023/dataset/tts-training-data), [2410.14197](https://arxiv.org/abs/2410.14197)).
- **Enhancement trust:** LibriTTS-R and Sidon show big gains; the GSE study shows restorers hallucinate content that UTMOS rates 4.01. Restoration of Hindi with English-trained or multilingual SSL restorers is reported to work (IV-R) but no Hindi-specific hallucination rate is published.
- **Unknown:** how much conversational Hinglish is needed for natural code-switch prosody; whether 8 kHz Indic conversations upsampled with AudioSR help or hurt a 24 kHz voice; data recipes of Sarvam Bulbul, Veena and most commercial Indic voices are not disclosed ([Bulbul V3](https://www.sarvam.ai/blogs/bulbul-v3)); Higgs Audio (10M h), Chatterbox (0.5M h) and Sesame (1M h) do not publish thresholds.
- **Provenance:** the Elise set used in Unsloth's notebook is disabled after a DMCA notice ([card](https://huggingface.co/datasets/MrDragonFox/Elise)); voice data needs documented consent.

---

## Source index (opened in this pass)

Dataset papers: LibriTTS [1904.02882](https://arxiv.org/abs/1904.02882); LibriTTS-R [2305.18802](https://arxiv.org/abs/2305.18802); Hi-Fi TTS [2104.01497](https://arxiv.org/abs/2104.01497); HiFiTTS-2 [2506.04152](https://arxiv.org/abs/2506.04152); Emilia [2407.05361](https://arxiv.org/abs/2407.05361); Emilia-Large [2501.15907](https://arxiv.org/abs/2501.15907); GigaSpeech [2106.06909](https://arxiv.org/abs/2106.06909); Libri-Light [1912.07875](https://arxiv.org/abs/1912.07875); LibriHeavy [2309.08105](https://arxiv.org/abs/2309.08105); YODAS [2406.00899](https://arxiv.org/abs/2406.00899); Expresso [2308.05725](https://arxiv.org/abs/2308.05725); EARS [2406.06185](https://arxiv.org/abs/2406.06185); MSP-Podcast [2509.09791](https://arxiv.org/abs/2509.09791); IndicVoices [2403.01926](https://arxiv.org/abs/2403.01926); IndicVoices-R [2409.05356](https://arxiv.org/abs/2409.05356); Rasa [2407.14056](https://arxiv.org/abs/2407.14056); IndicTTS23 [2410.14197](https://arxiv.org/abs/2410.14197); SYSPIN page; LIMMITS'24 page; Svarah [2305.15760](https://arxiv.org/abs/2305.15760); Vaani card; SPIRE-SIES [2312.00698](https://arxiv.org/abs/2312.00698); MUCS [OpenSLR 104](https://www.openslr.org/104/); LJSpeech page; LEMAS [2601.04233](https://arxiv.org/abs/2601.04233); Raon-OpenTTS [2605.20830](https://arxiv.org/abs/2605.20830).
Model reports: Tacotron 2, VITS, VALL-E, VALL-E 2, NaturalSpeech 2/3, Seed-TTS, CosyVoice 1/2/3, MaskGCT, F5-TTS, Llasa, Spark-TTS, Parler-TTS, XTTS, StyleTTS 2, Moshi, Kyutai DSM, Fish-Speech, VibeVoice (no data section), MOSS-TTSD; Sesame blog; Higgs Audio README_V2; Orpheus README; Chatterbox card; Dia README (no data disclosed); Indic Parler-TTS, IndicF5, Veena, svara-TTS, indus-pocket-tts cards; Sarvam Bulbul V3 blog.
Tools and studies: DNSMOS P.808/P.835, NISQA, UTMOS, Brouhaha, WADA-SNR, Squim, Audiobox Aesthetics, emotion2vec, VoiceFixer, Apollo, AudioSR, Miipher, Miipher-2, Sidon, Resemble Enhance README, Silero VAD README, pyannote 3.1 card, NeMo NFA docs, MFA models, IndicConformer card, OWSM v4 [2506.00338](https://arxiv.org/abs/2506.00338), AutoPrep [2309.13905](https://arxiv.org/abs/2309.13905), noise robustness [2406.05699](https://arxiv.org/abs/2406.05699), GSE confidence filter [2601.12254](https://arxiv.org/abs/2601.12254), Szekely 2019, Amazon bi-style [1904.02790](https://arxiv.org/abs/1904.02790).
Engineering guidance: Microsoft custom voice (recording + training data), ElevenLabs PVC, Google Chirp 3 instant custom voice, Resemble (search summary only, not opened directly), Coqui dataset guide, Piper TRAINING.md, Unsloth TTS docs, VoxCPM fine-tuning docs. Google's full Custom Voice recording spec and Amazon Polly Brand Voice requirements could not be found publicly (Brand Voice is scoped per engagement).
