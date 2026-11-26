# Measuring TTS quality in Hindi and Hinglish

> No public benchmark answers the question you actually have: how good is this voice, in Hindi and Hinglish, on my sentences, under my load? The benchmarks that exist are useful pieces. You will assemble the rest into your own test.

## What the public benchmarks cover

The [benchmarks page](../catalogue/benchmarks.md) reviews 25 benchmarks. They fall into a few groups, and each answers a narrower question than its name suggests:

- **Cloning accuracy**, mainly Seed-TTS-Eval, the head-to-head that almost every model card reports. It measures intelligibility and speaker similarity, in Chinese and English only.
- **Human preference arenas**, TTS Arena V2 and Artificial Analysis. They rank by blind listener votes, mostly in English.
- **Latency**, where Coval is the only live cross-vendor board. It measures hosted APIs over the network, not models you run yourself, and it has no concurrency test.
- **Indian languages**, where the picture is thin, as the table below shows.

<!-- embed: benchmarks cat=Indic -->
<!-- static -->
| Benchmark | Type | What it shows |
|---|---|---|
| [SpeechArenaBench](https://huggingface.co/datasets/ai4bharat/SpeechArenaBench) | Indic | Compares Gemini 2.5 Pro TTS, ElevenLabs v3, Sonic 3, Sarvam Bulbul v3, MiniMax 2.8 HD, GPT-4o-mini TTS, IndicF5. The credible Indic eval to anchor on, but no standing leaderboard |
| [IndicVoices-R + IV-R Benchmark](https://arxiv.org/abs/2409.05356) | Indic | Training base of IndicF5. Measures speaker generalisation, not quality |
| [LIMMITS](https://sites.google.com/view/limmits25) | Indic | Discontinued, last results Dec 2024, absent from ICASSP 2026 |
| [Bhashini / ULCA](https://github.com/bhashini-dibd/ulca) | Indic | Zero TTS benchmarks registered (vs 127 ASR, 271 translation). There is no government TTS leaderboard |
| [IndicEmo · nova-bench](https://github.com/ira-rumik/IndicEmo) | Indic | Self-reported by the vendor alongside its own model; weeks old, unreplicated. Cite with that caveat |

[Every benchmark in the catalogue](../catalogue/benchmarks.md)
<!-- /static -->

SpeechArenaBench is the credible Indian-language evaluation to anchor on: human preference on six dimensions for leading commercial voices and IndicF5. But it has no standing leaderboard. LIMMITS, the Indian TTS challenge whose 2025 edition focused on streaming, has been discontinued, and the national Bhashini platform registers no TTS benchmarks at all. In practice, you will test Hindi and Hinglish yourself.

## Build your own test set first

Before training anything, write the sentences you will judge every model by. Keep them fixed for the whole project, so results stay comparable from run to run. A good test set for a Hinglish voice agent includes:

- everyday agent replies in Hindi, in English and mixed: आपका order कल तक deliver हो जाएगा;
- numbers in every form: amounts, dates, times, phone numbers, OTPs, order IDs;
- English brand and product names inside Hindi sentences;
- questions and exclamations, not only statements;
- one or two long paragraphs, to catch drift and instability;
- the text formats your language model actually produces, including the romanised Hindi it sometimes slips into.

Write the expected reading of each sentence down. That is your reference.

## Four things to measure

For each candidate model and each training run, measure these:

1. **Intelligibility.** Transcribe the generated audio with a speech recogniser and compute the error rate against the text: CER (character error rate) with IndicConformer for Hindi, and WER (word error rate) with Whisper large-v3 for English. For Hinglish, convert both transcripts to the same script before comparing, as [chapter 3](03-hinglish.md) explains. Without that step the numbers can rank models backwards.
2. **Speaker similarity.** For a fixed or cloned voice, compare speaker embeddings of the generated audio and the reference with a WavLM speaker-verification model, exactly as Seed-TTS-Eval does, so your numbers sit next to published ones.
3. **Naturalness.** Automatic predictors such as UTMOSv2 estimate a listener score without listeners. They are trained on English ratings and saturate on near-human systems, so use them only to compare your own runs with each other, never as an absolute grade for Hindi. [TTSDS2](https://arxiv.org/abs/2506.19441), a distance from real speech, was the one automatic metric that tracked human judgement across every domain in its authors' own comparison, which covered 14 languages but none from India. Treat it like the others for Hindi: useful for comparing your own runs.
4. **Latency.** Time to first audio and real-time factor at your expected concurrency, on your serving stack, from where your users are. [Coval](https://benchmarks.coval.ai)'s open benchmark runner can be pointed at your own endpoint, and [VoxServe](https://arxiv.org/abs/2602.00269), a research paper on serving speech models, describes a load test that makes a good template.

## Listen with native speakers

Automatic metrics catch broken audio; they do not tell you whether a voice sounds right to a Hindi speaker. Run a listening test with native Hindi and Hinglish speakers before any release. AI4Bharat's Saffron supports the standard formats: MUSHRA (rate several systems side by side against a reference), CMOS (which of two do you prefer, and by how much) and simple human-or-machine judgements. Include one closed provider from [chapter 4](04-closed-source.md) in every test as a fixed reference point.

## What good enough means

Set the targets before you see the results, so you are not tempted to move them. A reasonable starting set for a production voice agent:

- Hindi CER and English WER close to your reference provider's on the same test set.
- No errors on numbers and OTPs. Read every one.
- A listening-test preference within a small margin of the reference provider, judged by native speakers.
- First audio within your latency budget at your expected concurrency, measured from your users' region.

When a model fails one of these, the failure tells you where to look: data for intelligibility and naturalness, the text frontend for numbers and code-mixing, and serving for latency.
