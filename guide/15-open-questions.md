# Open questions in Hindi and Hinglish TTS

> Some answers are not in any documentation. These are the questions the research could not settle, why they matter, and how you would find out. If you measure one of them, please contribute the result.

## What the documentation cannot tell you

<!-- embed: questions -->
<!-- static -->
- **Real TTFB under concurrency.** Published numbers are single-stream and chosen by the publisher. Coval measures hosted APIs only. Higgs TTS 3 and Gepard-1.0 are the only ones that published concurrency numbers, and indus-pocket-tts published a per-stream CPU benchmark with a script to reproduce it.
- **How much data a new language needs.** Documented cases so far: indus-pocket-tts used about 90 h of one Hindi voice; pocket-tts-hindi used 932 h; IndicF5 about 1,417 h; svara-TTS 2,000+ h. VoxCPM2 claims 5 to 10 minutes for speaker adaptation, which is a different task from adding a language.
- **Indic quality.** Only 5 native-streaming, commercially licensed models support Hindi today (VoxCPM2, Orpheus, indus-pocket-tts, dots.tts, ZONOS2), and only indus-pocket-tts explicitly claims Hinglish. None publishes a Hinglish benchmark, and dots.tts's own Hindi WER (14.2%) is double MiniMax's. SpeechArenaBench is the credible Indic evaluation but has no standing leaderboard, so you will have to test Hindi and Hinglish yourself.
- **Whether emotion tags survive fine-tuning.** Every model with tag control trained those tags in. No documentation covers what happens to them after domain adaptation; indus-pocket-tts explicitly ships without tags.
<!-- /static -->

## More questions the research raised

- **How much conversational Hinglish does natural code-switching prosody need?** The public Hinglish voices used about 20 to 90 hours, from one speaker or mixed sources, but none reports how much of that was natural conversation rather than read sentences, or what changed when more was added.
- **Do upsampled 8 kHz Indian conversations help or hurt a 24 kHz voice?** Telephone recordings are the most conversational Indian speech available. Moshi used English phone conversations with super-resolution; IndicVoices-R left its 8 kHz conversations out. Nobody has published the comparison for Hindi.
- **How often do speech restorers invent sounds in Hindi?** Restoration models can drop or invent phonemes while quality predictors still score the audio well. The rate has been measured for English, not for Hindi.
- **Which DNSMOS cut-off is right for expressive data?** Published cut-offs range from 2.24 to 3.4. No study compares them for expressive output at matched training cost.
- **What do the commercial Indian voices train on?** Sarvam, Veena and most commercial Indian voices do not disclose their data, and the largest open-weight English models (Higgs Audio, Chatterbox, Sesame) publish no filtering thresholds.

## How to help

If you measure one of these, the result belongs in this guide. The [contributing guide](../CONTRIBUTING.md) explains how to add a finding with its evidence. A small, careful measurement with its method written down is worth more than a large claim without one.
