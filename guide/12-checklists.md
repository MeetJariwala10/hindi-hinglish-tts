# TTS project checklists: pick, record, train, ship

> Four gates, one before each stage that is expensive to undo. If you cannot tick a box honestly, you are not ready for the next stage. On the website you can tick them as you go; nothing is saved, so print the page or copy it into your own notes if you want a record.

## Before you pick a model

These are the whiteboard questions from [Start here](00-start-here.md), as a gate.

- [ ] The model streams natively, by its own documentation, not only by its architecture ([chapter 1](01-streaming.md)).
- [ ] I can name the obvious alternative and say why this one wins for my case.
- [ ] Its licence allows commercial use, and I have read the licence itself, not only the tag.
- [ ] It speaks Hindi today, or its Hindi training path is proven or likely, with official training code ([chapter 2](02-models.md)).
- [ ] I know how it handles Hinglish, and which script its training text used ([chapter 3](03-hinglish.md)).
- [ ] I know the smallest GPU that runs it and the one that fine-tunes it ([chapter 8](08-fine-tuning.md)).
- [ ] It runs in a serving stack I can use, or I am ready to write my own server ([chapter 9](09-serving.md)).
- [ ] I have listened to it on my own test sentences, including numbers and English brand names.

## Before you record

Recording sessions are the hardest thing to redo. Settle everything first.

- [ ] Every speaker has signed consent for AI training and commercial use of their voice.
- [ ] The script convention is fixed: mixed script, with a written list of words that stay in Latin ([chapter 3](03-hinglish.md)).
- [ ] Numbers, dates, amounts and IDs are written as words in the language they will be spoken.
- [ ] The script covers statements, questions, exclamations, short phrases and some full paragraphs.
- [ ] The room is treated and the noise floor is at or below -60 dBFS (Microsoft's guideline asks for -70 dB before speech).
- [ ] Recording is 48 kHz, 24-bit, mono, with no clipping: peaks at or below -1 dBFS (Microsoft recommends -3 to -6 dBFS).
- [ ] Microphone, distance and settings are written down and identical every session.
- [ ] A reference "match" line is recorded at the start of each session to check consistency.
- [ ] Transcripts are verbatim, with fillers marked, and checked by a native speaker.
- [ ] For dialogue, each speaker is on a separate channel.

## Before you train

- [ ] Every dataset's licence allows my use, including datasets derived from other datasets ([chapter 6](06-datasets.md)).
- [ ] The data is in the exact format the training script expects, and one batch has been loaded and played back ([chapter 8](08-fine-tuning.md)).
- [ ] Clips are cut at sentence or breath boundaries, 1 to 30 seconds, with at most 0.5 s of silence at each edge.
- [ ] Quality filters were applied lightly, and I know roughly what share of clips each one removed ([chapter 5](05-training-data.md)).
- [ ] When adding a language, some of the original language is mixed into training (10 to 20% per VoxCPM's guidance; up to half for larger additions).
- [ ] A fixed test set exists, and the base model has been scored on it before any training ([chapter 10](10-measuring.md)).
- [ ] The base checkpoint is saved, so I can go back to it.
- [ ] The GPU is big enough for the kind of fine-tuning I chose, with headroom.

## Before you ship

Run this before a voice reaches real users.

- [ ] I can explain at a high level, without notes, how the voice is produced from text to audio.
- [ ] I can say why this model and this data, over at least one alternative.
- [ ] Hindi CER and English WER on the fixed test set are within my targets.
- [ ] Every number, OTP and amount in the test set was read correctly. I listened to each one.
- [ ] Native Hindi and Hinglish speakers preferred it, or rated it close to my reference provider, in a blind test.
- [ ] Time to first audio meets my target at my expected concurrency, measured from my users' region.
- [ ] The text frontend handles romanised Hindi, acronyms and numbers before they reach the model.
- [ ] I know where it fails first (long text, rare names, load) and how I would notice in production.
- [ ] A fallback voice or provider is ready if the model or server fails.
- [ ] The licence of the model and of every training dataset is recorded, with consent records for recorded voices.
- [ ] I know how to roll back to the previous voice in minutes.
