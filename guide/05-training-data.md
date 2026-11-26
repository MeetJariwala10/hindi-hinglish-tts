# TTS training data: what good audio looks like

> Every TTS model learns from the same thing: text paired with a recording of someone saying it. What separates a good voice from a flat one is less the amount of audio than its kind: how it was recorded, how it was spoken, how accurately it was transcribed, and who it is for.

## One training example

Strip away the differences between models and every training example has the same shape. Some text goes in, the model predicts audio, and during training it is corrected against a real recording of that text.

<!-- embed: io -->
<!-- static -->
- **What goes in:** text to speak, written as spoken; a voice (a speaker id or a short reference clip); optional controls (tags, a style prefix, a caption, speed); an optional language tag.
- **The model** turns text into audio tokens or continuous latents, frame by frame if it streams, and in training learns from pairs of that input and the real recording.
- **What comes out:** codec tokens or latents at 12.5 to 25 frames a second, which a decoder turns into a waveform, usually at 24 kHz.

| Training shape | Each row contains | Used by |
|---|---|---|
| Plain text and audio pairs | audio, text, and optionally speaker | LJSpeech, Piper and VITS, NeMo, CosyVoice (speaker embedding extracted), F5 (infills part of the same clip), dots.tts, Orpheus |
| Explicit reference and target pairs | audio, text, ref_audio | Qwen3-TTS, VoxCPM2 (30 to 50% of rows carry a reference), MOSS-TTS, NeMo MagpieTTS, XTTS-v2 |
| Reference sampled during training | audio, text, speaker, plus word alignments for PocketTTS | PocketTTS (random 5 s window elsewhere in the same file), Gepard (random other clip of the same speaker, 3 to 15 s) |
<!-- /static -->

The three shapes in the table differ in one way: how the model learns to copy a voice. Plain pairs teach a fixed set of voices. Reference-and-target pairs teach cloning, by showing the model a short clip of a speaker and then a different sentence from the same speaker. The third shape samples that reference automatically from the same file or speaker during training. Check which shape your chosen model expects before you prepare anything; [chapter 8](08-fine-tuning.md) has each model's exact format.

## What each goal needs

How much data you need depends far more on what you are building than on which model you use. Five goals cover most projects.

<!-- embed: goals -->
<!-- static -->
| Goal | Data you need | Main pitfall |
|---|---|---|
| 1. Preset voices | 1 speaker per voice. Minimum 1 to 2 h of clean audio for a LoRA or SFT voice; 10 to 20 h per voice for studio quality with style coverage. Evidence: indus-pocket-tts used about 90 h of one voice; Orpheus says 300 lines per speaker; VoxCPM2 LoRA works from 5 t… | Transcripts that do not match the audio for numbers and dates. indus-pocket-tts dropped about a third of its number lines for this. Long trailing silence makes models fail to stop. |
| 2. Preset voices plus voice cloning | Many speakers matter more than many hours: 1,000+ speakers per major language, at least 3 clips each (ideally 5+ minutes), 500 to 2,000 h per language. Evidence: pocket-tts-hindi 932 h, IndicF5 1,417 h, PocketTTS Czech 976 h. | Licences: original Emilia, GigaSpeech, VoxBox and WorldSpeech are non-commercial. Speaker labels must be real, or prompt and target leak from the same recording. |
| 3. Control: emotion, tags, speed, pitch, naturalness | Labels come from the target audio (measured or captioned), so annotate natural expressive speech rather than recording one script per tag. Script only rare emotions and non-verbals. Rasa's paper: 1 h neutral plus 30 min expressive per voice already gives a fa… | Nearly every tagged or captioned corpus is non-commercial. Data-Speech measures speaking rate with an English-only G2P; swap it for syllable counts in Hindi. Emotion classifiers are trained on Englis… |
| 4a. One language (for example Hindi only) | If the model already speaks Hindi: 1 to 20 h per preset voice. If you are adding Hindi: 100 h minimum to be intelligible (PocketTTS guidance), 500 to 1,000 h for strong multi-speaker quality, plus 10 to 30 h from 2 studio voices. | A model trained only on Devanagari reads romanised Hindi (aap kaise hain) as English, which indus-pocket-tts documents as a limitation. |
| 4b. Several languages, including English, Hindi and Hinglish | Per language 300 to 500 h of multi-speaker data plus 10 to 20 h from 2 studio voices; English 2,000 h or more; code-mixed utterances at least 5% of the Indian data. When extending a model, replay its existing languages roughly 50/50 to avoid forgetting. | pocket-tts-hindi explicitly did not test code-switching, so Hinglish has to be in the training data, not assumed. |
<!-- /static -->

The pattern is worth stating plainly. A **preset voice** needs hours of one speaker. **Cloning** needs many speakers more than many hours. **Control** over delivery needs naturally expressive speech that is labelled afterwards, rather than one script read in each emotion. And **adding a language** needs at least 100 hours from many speakers to be intelligible, and 500 to 1,000 hours for good quality.

## "Clean, noisy or studio" is the wrong question

It is natural to sort audio by how clean it sounds. The research behind this chapter found that four separate things matter, and they vary independently:

1. **Acoustic quality:** noise, echo, the real bandwidth of the recording, damage from compression, background music.
2. **Speaking style:** read, acted, improvised, conversational, spontaneous.
3. **Label quality:** how accurately the transcript matches what was said, whether punctuation matches the pauses, whether each clip has one speaker.
4. **Who it is for:** many speakers for a base model, or one consistent voice for a product.

A studio recording of someone reading news aloud is acoustically perfect and expressively flat. A podcast is full of life and full of noise. Both are useful, for different stages of training.

## Kinds of training audio

These are the kinds of audio modern TTS systems actually train on, with the stage each one serves.

<!-- embed: audio-kinds -->
<!-- static -->
| Kind of audio | Typical quality | Expressiveness | Used for | Cautions |
|---|---|---|---|---|
| Studio read, professional | A, studio | Low | Product voices, pronunciation, high-fidelity stage | Flat: read at a constant rate by design (6 to 8 syllables a second in IndicTTS23). Even studio sets ship errors (SYSPIN publishes a list). |
| Studio acted emotional | A, studio | Medium | Emotion and style control | Stylised: Expresso found emotions read onto neutral text 'not very plausible'. |
| Studio improvised dialogue | A, studio | High | Conversational expressiveness, dialogue models | Expensive, hard to transcribe, few public examples. |
| Long-form or paragraph read | A, studio | Medium | Prosody across sentences: stories, explanations, narration | Needs paragraph-level text and alignment, not isolated sentences. |
| Audiobooks and home recordings | B, clean | Low to medium | Base models, long-form prosody | Often MP3 and narrowband: LibriTTS lost about 25% to SNR under 20 dB. Character voices hurt one-voice consistency. |
| Podcasts | C, filter first | High | Spontaneity, mining expressive speech | Music beds, overlapping speech, licences. |
| Broadcast, talk shows, commentary | C, filter first | High | Base-model diversity | Needs music separation and diarization; Whisper hallucinates on it. |
| YouTube and other web video | C, filter first | Medium to high | Pretraining at scale | Raw DNSMOS about 2.5; often 16 kHz or Opus copies; licences differ per subset. |
| Crowd phone recordings | C, filter first | Medium | Speaker and dialect diversity, Indic coverage | Noisy rooms; after enhancement IndicVoices-R reaches N-MOS 3.38 against 4.29 for studio IndicTTS. IndicVoices found identity fraud during collection. |
| Telephony at 8 kHz | D, recognition only | High | Turn-taking; 8 kHz voice products | Must be super-resolved (AudioSR) or excluded; IndicVoices-R left its 8 kHz conversations out. |
| Restored or enhanced audio | B, clean | Keeps the source's | Making podcast, web, crowd and phone audio usable | Restorers can drop or invent phonemes while quality predictors still score them well: re-check every clip with ASR. |
| Synthetic | clean but uniform | Whatever the generator has | Dialogue structure, instruction data, rare text | No real acoustic variety; Orpheus warns it hurts later voice fine-tunes. |
<!-- /static -->

How the stages fit together in current systems:

- **Pretraining a base model** uses tens of thousands to millions of hours of filtered, in-the-wild audio with machine transcripts, and the quality filter is mild. [Emilia](https://arxiv.org/abs/2407.05361) has about 101,000 hours (215,000 with its YouTube extension, Emilia-Large); [CosyVoice 3](https://arxiv.org/abs/2505.17589) trained on about a million.
- **A high-fidelity stage** then trains on a stricter subset of the same data. [MOSS-TTSD](https://arxiv.org/abs/2603.19739), for example, keeps only clips with a DNSMOS score of at least 3.4 and a true sample rate of at least 24 kHz. (DNSMOS is an automatic estimate of how clean speech sounds, explained in the [glossary](16-glossary.md).)
- **Adding a language** uses hundreds of hours from many speakers, mixed with some of the original language so the model does not forget it. VoxCPM's documentation suggests 10 to 20%; for larger additions, the goals table above suggests up to half.
- **A product voice** needs 1 to 20 hours of one consistent speaker recorded in a treated room.
- **Expressiveness** comes from small amounts of acted, improvised or conversational speech on top of large neutral data. [Amazon](https://arxiv.org/abs/1904.02790) added about 4 hours of newscaster style to 20 hours of neutral speech and closed roughly two-thirds of the style gap.

## What a training clip should be

These are the concrete specifications, each with the evidence behind it.

<!-- embed: clip-specs -->
<!-- static -->
| What | Recommended | Source |
|---|---|---|
| Sample rate and bit depth | Record 48 kHz, 24-bit; train at the model's rate (24 kHz is most common) | [source](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/record-custom-voice-samples) |
| Real bandwidth | Measure it, do not trust the file header: keep 11 kHz or more for 22 to 24 kHz training, 13 kHz or more for 44.1 kHz | [source](https://arxiv.org/abs/2506.04152) |
| Channels and format | Mono per speaker; for dialogue one channel per speaker; WAV or FLAC, little or no compression | [source](https://arxiv.org/abs/2308.05725) |
| Loudness | Normalise per file or session, never inside an utterance; peaks -3 to -6 dB, no clipping | [source](https://arxiv.org/abs/2407.05361) |
| Clip length | 1 to 30 s, split at sentences or breaths; keep a spread of lengths; keep minutes of context for conversational models | [source](https://arxiv.org/abs/1904.02882) |
| Silence | 100 to 200 ms at each edge, at most 0.5 s; keep the pauses inside | [source](https://arxiv.org/abs/2505.17589) |
| Noise and quality cut-offs | Filter mildly: DNSMOS OVRL 2.8 or more for the bulk; 3.3 to 3.4 plus Brouhaha SNR 25 dB and C50 30 dB for a late high-fidelity subset | [source](https://arxiv.org/abs/2605.20830) |
| What DNSMOS can tell you | Use it to drop bad audio, not to rank good audio | [source](https://arxiv.org/abs/2409.05356) |
| Transcripts | Verbatim, written as spoken, with punctuation and casing kept; CER 3 to 5% or less; keep fillers if you want them reproduced | [source](https://arxiv.org/abs/2106.06909) |
| Speaker consistency | One speaker per clip (embedding similarity 0.5 to 0.6 or more); for a product voice the same room, mic and distance every session | [source](https://arxiv.org/abs/2309.13905) |
| Hours per goal | Product voice 1 to 20 h; expressive style about a fifth of the neutral data; a new language 50 to 500+ h; a zero-shot base 10k to 100k h | [source](https://arxiv.org/abs/2406.02430) |
<!-- /static -->

Two findings deserve emphasis because they run against intuition:

- **Filter lightly.** Removing the worst 15% of clips beat removing the worst 50% in [one large study](https://arxiv.org/abs/2605.20830), and keeping the top 70 to 80% beat keeping the top half in [another](https://arxiv.org/abs/2601.12254). Telling the model each clip's quality, as a label in its input, worked better still than throwing clips away ([Audiobox Aesthetics](https://arxiv.org/abs/2502.05139)).
- **Automatic quality scores separate bad audio from acceptable audio, not good from excellent.** Studio datasets and good audiobooks all score about 3.2 to 3.3 on DNSMOS. Use the score to drop broken clips, not to rank good ones. Cut-offs are also not portable between papers, which use different versions of DNSMOS: a cut-off of 3.4 copied from one paper could discard studio audio that scores 3.3 on another version. Calibrate any cut-off on a sample you have listened to.

## Expressive data is made, not found

If you want a voice that sounds alive, the evidence says to design for it:

- **Improvised dialogue in a studio** gives the most natural expressive data you can control. [Expresso](https://arxiv.org/abs/2308.05725) had pairs of actors improvise scenes in separate booths, each on their own channel. Its authors found that emotions read aloud from neutral sentences were "not very plausible".
- **Script design matters for read speech.** [Microsoft's custom voice guideline](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/record-custom-voice-samples) asks for 70 to 80% statements, 10 to 20% questions, 10 to 20% exclamations and some short phrases, plus whole paragraphs so the voice learns intonation across sentences.
- **Conversational data teaches turn-taking.** Models trained only on simulated dialogue never learn overlap and back-channels; [Moshi](https://arxiv.org/abs/2410.00037) learned them from real two-channel phone conversations.
- **In-the-wild speech generalises better.** Trained on the same models, Emilia's spontaneous web speech matched an audiobook corpus on read test sentences and beat it on spontaneous ones.

## Recommended recipe

Putting it together for an English, Hindi and Hinglish voice, assuming you fine-tune a strong multilingual base model rather than train from scratch:

<!-- embed: recipe -->
<!-- static -->
1. **Language adaptation: studio anchor.** IndicTTS Hindi, IndicTTS23, SYSPIN and LIMMITS Hindi and Indian English, Rasa Hindi. Licences differ (IndicTTS is under an IIT Madras EULA): check before commercial use. Filters: Run the same ASR, CER and silence checks as on found data: studio sets ship errors too. Tools: IndicConformer, Whisper large-v3, a CTC aligner
2. **Language adaptation: many speakers.** IndicVoices-R Hindi; IndicVoices 44.1 kHz parts and Vaani Hindi after restoration; YODAS Hindi and Indian-English video through an Emilia-style pipeline. Leave 8 kHz out unless super-resolved and tagged. Target 500 to 1,500 h with the studio anchor. Filters: Bandwidth 11 kHz or more; DNSMOS OVRL 2.8 or more; one speaker per clip (similarity 0.6 or more); speech ratio 0.8 or more; CER 5 to 10% after script normalisation, looser for expressive clips; speaking-rate and length outliers removed; 1 to 30 s; edge silence 0.5 s or less. Tools: UVR-MDX-Net for music, Sidon (with a CER re-check) or DeepFilterNet, Silero VAD, pyannote 3.1, Brouhaha, DNSMOS
3. **Hinglish coverage.** MUCS 2021 (16 kHz: for text and pronunciation coverage, tagged low-bandwidth) plus your own recordings (stage 5). Filters: Normalise both texts to one script before CER; accept two languages in language ID; check every line with a number. Tools: IndicConformer, MMS or IndicConformer CTC alignment (not MFA)
4. **High-fidelity stage.** The stricter subset of stages 1 to 3, plus 10 to 20% of the base model's English to avoid forgetting. Filters: DNSMOS 3.3 to 3.4, Brouhaha SNR 25 dB, C50 30 dB. Put quality and source labels in the prompt or metadata rather than dropping everything below the line. Tools: DNSMOS, Brouhaha, UTMOS or Audiobox Aesthetics for ranking
5. **Product voice and expressiveness (record).** 10 to 20 h per voice: about 8 to 10 h conversational read in Hindi, English and Hinglish (10 to 20% questions and exclamations, numbers in every format), 2 to 3 h paragraphs, 2 to 4 h improvised two-person dialogue on separate channels, 1 to 2 h targeted styles. This mix is the researcher's proposal from the evidence, not a published recipe. Filters: 48 kHz 24-bit mono, treated booth, noise floor -70 dB or lower, peaks -3 to -6 dBFS, same mic distance, a match-file line each page, 2 to 3 h a day. Verbatim transcripts with fillers marked; CER check and re-record on failure. Tools: A native editor's listen-through, ASR CER check, loudness match per session
6. **Fine-tune.** The target voice plus a few other voices and some base data, with speaker tags. Filters: Learning rate about 1e-5; then optional preference tuning (DPO) on WER and speaker similarity. Tools: The model's own fine-tuning script (see Frameworks)
<!-- /static -->

The recording mix in stage 5 is a proposal built from the evidence above, not a published recipe; adjust it to your product. [Chapter 7](07-curation.md) covers the tools for stages 1 to 4, and the [worked example](14-worked-example.md) applies all of this to a real dataset on a single GPU.

## The evidence

Every claim in this chapter comes from one of these findings, each with its source. Search them or filter by topic.

<!-- embed: findings -->
<!-- static -->
108 findings, each with its source, by topic: Indic-specific (13), hours needed per goal (12), studio vs in-the-wild (12), expressiveness and data (10), noise and SNR (9), transcript accuracy and CER filtering (9), data mixing and curriculum (8), pretraining vs fine-tuning data (7), speech restoration and enhancement (6), sample rate and bandwidth (3), punctuation and normalisation (3), silence and trimming (3), clip length (2), speaker consistency (2), synthetic data (2), loudness (2), overlapping speech (2), reverberation (2), background music (1). They are searchable on the website, and listed in [`research/tts-data-quality-findings.jsonl`](../research/tts-data-quality-findings.jsonl) with the full report in [`research/tts-data-quality.md`](../research/tts-data-quality.md).
<!-- /static -->

Next, [chapter 6](06-datasets.md) shows which existing datasets meet these specifications, and where the gaps are.
