# Worked example: fine-tuning a Hindi TTS voice on a 16 GB GPU

> One complete plan, from dataset to running voice, under a real constraint: a single GPU with 16 GB of memory and a large crowd-sourced Hindi dataset. It applies the rest of the guide to one concrete case, and every choice comes with its alternative.

## The situation

A common starting point: you have a GPU with 16 GB of memory available: a T4, or a larger card shared with other work. You have access to Vaani, a large crowd-sourced multilingual dataset from IISc and ARTPARK, recorded by many speakers on their own phones while describing images. Its card's per-district figures add up to about 14,900 hours of Hindi audio, of which about 1,000 hours are transcribed. It is CC BY 4.0 and gated on Hugging Face. The goal is a first Hindi voice that streams. The scenario is illustrative: swap in your own dataset and GPU, and the steps stay the same.

## Step 1: pick a model that fits

On 16 GB, most large models are out for full fine-tuning. The model to start with is **PocketTTS**:

- **It fits.** Its training README says a consumer GPU runs it with a batch size of 16 and 4 gradient accumulation steps (adding up the updates from 4 small batches before applying them, so it trains like one batch of 64) in about 16 GB. That is documented, not estimated.
- **Hindi is proven.** Four public Hindi fine-tunes exist, including saryps-labs/pocket-tts-hindi (trained on 932 hours) and indus-pocket-tts (about 90 hours of one speaker, built for Hinglish calls).
- **It has an official recipe for a new language:** train a small tokenizer with `train_tokenizer.py`, then fine-tune with `finetune_language.yaml`.
- **It streams natively and runs on a CPU**, so serving the result is cheap.

Should you start from the base model or from an existing Hindi fine-tune? saryps-labs/pocket-tts-hindi (CC BY 4.0, trained on 932 hours of IndicVoices and Kathbath) already speaks Hindi, and continuing from it is faster. Starting from the base model lets you train your own tokenizer, which you need if the voice must also handle Hinglish (see step 4). If you only need Hindi, try continuing from the Hindi fine-tune first.

Write the decision down, with the alternatives ([templates](13-templates.md) has a format). Two are worth recording:

- **CosyVoice 3.** It streams, is Apache-2.0 and has Devanagari in its tokenizer. LoRA is estimated to fit in 8 GB and a full fine-tune in 24 GB, so on 16 GB it is a LoRA project.
- **Orpheus TTS with LoRA.** It has the strongest community Hindi support. LoRA is estimated to fit in 16 GB, but at 3 billion parameters it needs a GPU per few streams to serve.

## Step 2: use the right transcript

Crowd-sourced datasets often carry more than one transcript per clip. If your copy has a romanised Hindi column and a Devanagari column, **train on the Devanagari one**. PocketTTS-based Hindi models read romanised Hindi as English; indus-pocket-tts documents exactly that. Keep the romanised column for testing your input converter later ([chapter 3](03-hinglish.md)).

Use only the transcribed subset for TTS training. The untranscribed bulk can wait for a later stage that machine-transcribes it.

## Step 3: clean the audio

Vaani is crowd audio recorded on phones in real rooms, so it sits at grade C: usable after filtering. Apply the curation steps from [chapter 7](07-curation.md), with these starting settings from [chapter 5](05-training-data.md):

1. **Measure the real bandwidth.** The dataset card does not state a sample rate, so measure each file and drop audio whose real bandwidth is below about 11 kHz. Resample what remains to PocketTTS's 24 kHz.
2. **Trim and cut.** Keep clips between roughly 2 and 15 seconds, cut at pauses, with at most half a second of silence at each edge.
3. **Score quality and drop the worst lightly.** Score each clip with DNSMOS and Brouhaha, a model that estimates noise and echo (SNR and C50). Rank clips within each source rather than applying one cut-off, and drop roughly the worst 15 to 30%. Heavier filtering performed worse in the studies cited in chapter 5.
4. **Check the transcript against the audio.** Transcribe each clip with IndicConformer, normalise both texts the same way, and drop clips whose character error rate is above about 10%. Look closely at lines with numbers, which are the most common mismatch.
5. **One speaker per clip.** Drop clips with overlapping speech or a second voice.

Keep a log of how many clips each step removes. If one step removes far more than the others, check it by listening before trusting it.

## Step 4: tokenizer and alignments

PocketTTS uses a small per-language SentencePiece tokenizer (one that learns common pieces of words from your text), about 4,000 pieces, so train one on your cleaned transcripts with the recipe's `train_tokenizer.py`. If the voice will ever need Hinglish, include Latin-script English in the tokenizer's training text now, as indus-pocket-tts did with its Devanagari plus Latin tokenizer; a Devanagari-only tokenizer would have to be retrained later.

PocketTTS also expects word-level alignments, meaning the start and end time of each word in the audio. The Montreal Forced Aligner has no Hindi acoustic model, so use a CTC aligner, one that works from a speech recogniser's per-character predictions: ctc-forced-aligner with Meta's multilingual MMS model and romanisation, or IndicConformer's CTC output.

## Step 5: train

- **Pin the code.** Use a fixed commit of the PocketTTS repository. Upstream changes mid-run are a common source of confusion.
- **Use the 16 GB settings** from the README: batch size 16 with 4 gradient accumulation steps.
- **Keep the base checkpoint**, and save checkpoints often enough to go back.
- **Score every checkpoint** on a fixed test set ([chapter 10](10-measuring.md)): Hindi CER with IndicConformer, plus a few sentences you listen to every time, including numbers.

## Step 6: from Hindi to a product voice

A model trained on hundreds of crowd-sourced speakers learns Hindi, but it does not have *a voice*: its default output averages many speakers recorded on many phones. For a voice you would put in front of customers, record one speaker in a treated room and fine-tune again on that recording. indus-pocket-tts used about 90 hours of one speaker; 10 to 20 hours is the usual range for a preset voice. Include natural Hinglish in that recording if you need it, because the crowd data will not teach it.

## Step 7: serve and measure

PocketTTS runs on a CPU, so the first deployment can be a small CPU server behind your agent framework ([chapter 9](09-serving.md)). Put the Hinglish input pipeline from chapter 3 in front of it, measure first-audio latency at your expected concurrency, and run a listening test with native speakers before anyone else hears it.

## What this plan does not tell you

How many clips survive cleaning, how long training takes on your GPU, and how good the result sounds all depend on the data and the hardware, and were not measured for this guide. The published training times are for H100 GPUs, which are much faster than a 16 GB card. Run the first stages on a small slice of the data, a few hours, to measure throughput and catch format errors before committing the full run.
