# Closed-source TTS providers for Hindi: the bar to beat

> Before you train anything, know what you are competing with. Commercial voices set the quality and latency your users will compare you to, and a few of them already handle Hindi and Hinglish well. This chapter is the honest comparison.

## Why look at closed providers at all

Even if you are committed to open models, closed providers are useful in three ways:

- **They set the bar.** Your users have heard them. If your open voice is noticeably worse, the cost savings will not matter.
- **They show what is possible.** When a vendor documents its architecture, it tells you which open design to copy.
- **They are the fallback.** If your Hindi fine-tune is not ready in time, a provider can carry production while you finish it.

The [providers catalogue](../catalogue/providers.md) covers 47 commercial vendors, 10 of them Indian, researched from their own documentation, papers and engineering posts.

## Check that they still exist

The market moves fast, and several names you may know are gone. When last checked, PlayHT (PlayAI) had shut down after its team joined Meta, LMNT showed a shutdown notice, Supertone's API was reported discontinued, and Papla's domain no longer resolved. Do not build on any of them. The catalogue marks each provider's status.

## Who supports Hindi and Hinglish

Hindi support is common; good Hinglish is not. The vendors worth testing for an Indian voice agent fall into three groups:

- **Built in India, Indian languages first.** Sarvam (Bulbul v3, 10 Indian languages plus Indian English, a first-byte claim under 250 ms), Smallest.ai (Lightning, Hindi plus 9 others, 200 ms at 40 concurrent requests, the top-ranked Indian model on both public arenas), Gnani (11 Indian languages, on-premise deployment offered) and Murf (Falcon 2, 12 Indian locales plus Hinglish, with an India endpoint and on-premise option).
- **Global vendors with broad Indian coverage.** Google Gemini TTS (18 Indian languages), Azure (13 Indian locales, with on-premise containers for its neural voices), ElevenLabs v3 (13 Indian languages), and Cartesia Sonic 3.6 (11 Indian languages with Hinglish code-switching).
- **Hindi only, or Hindi and Tamil.** MiniMax, Rime, Hume, Mistral, NVIDIA Magpie and several others.

These are the providers that list Hindi and are still active:

<!-- embed: providers f=hi -->
<!-- static -->
| Provider | Country | Hinglish mentioned |
|---|---|---|
| ElevenLabs | USA (founded by Polish founders; HQ New York/London) | – |
| OpenAI | USA | – |
| Google (Gemini API TTS; Cloud Text-to-Speech Chirp 3 HD) | USA | – |
| AWS Amazon Polly | USA | – |
| Cartesia | USA (San Francisco; founded by Stanford SSM/Mamba researchers) | Yes |
| Rime (Rime Labs) | USA (San Francisco) | Yes |
| Hume AI | USA (New York) | – |
| Inworld AI | USA (Mountain View) | – |
| Resemble AI | USA (Toronto/SF) | – |
| Murf AI | India/USA (founded Bengaluru; US-incorporated) | Yes |
| MiniMax (Hailuo / MiniMax Audio) | China (Shanghai) | – |
| iFlytek (科大讯飞 / iFLYTEK Open Platform) | China (Hefei) | – |
| Typecast (Neosapience) | South Korea (Seoul) | – |
| Sarvam AI (Bulbul) | India (Bengaluru) | Yes |
| Smallest.ai (Waves; Lightning TTS) | India/USA (Bengaluru + San Francisco) | Yes |
| Gnani.ai (Inya VoiceOS; Vachana TTS / Timbre) | India (Bengaluru) | – |
| Krutrim (Ola; Krutrim Cloud "Bhashik" / LanguageLabs) | India (Bengaluru) | – |
| Reverie Language Technologies | India (Bengaluru) | – |
| Dubverse (NeoDub) | India (Gurugram) | – |
| Soniox (TTS Real-Time v2) | USA/Slovenia | – |
| Mistral AI (Voxtral TTS) | France | Yes |

[All providers in the catalogue](../catalogue/providers.md)
<!-- /static -->

## What they tell you about architecture

Most vendors say nothing about how their models work. The ones that do are almost all building the same thing the open families in [chapter 1](01-streaming.md) describe: an autoregressive language model over audio tokens, followed by a fast streaming decoder. Amazon Polly's generative voice, Inworld, MiniMax, Seed-TTS and Sesame all fit that pattern; Cartesia's first Sonic and Deepgram's newest use state-space models instead. ElevenLabs, OpenAI, Google and Cartesia's current generation disclose nothing.

Our reading of this evidence: the open models on the shortlist are architecturally the same kind of system as the leading commercial ones, so the gap, where there is one, is more likely to be in data and serving than in design. That is what Parts 2 and 3 of this guide are about.

## Latency: read the small print

Vendors publish very low first-audio numbers, often 40 to 100 ms. Most of these are measured on the server and leave out the network. The one independent measurement, the [Coval board](https://benchmarks.coval.ai), times first audible audio from outside, including the network, over a full day:

<!-- embed: coval -->
<!-- static -->
| Model (provider) | p95 time to first audio | Note |
|---|---|---|
| Fluxions Vui | 90 ms | Open weights |
| Inworld TTS Flash 2 | 93 ms | – |
| Gradium Default | 93 ms | – |
| Qwen3 TTS Fast | 96 ms | Listed under Nari Labs as host |
| Speechify Simba 3.0 | 160 ms | – |
| Speechify Simba 3.2 | 167 ms | – |
| Inworld TTS 2 | 188 ms | – |
| ElevenLabs Flash v2.5 | 218 ms | Vendor claims about 75 ms model-only |
| Deepgram Flux TTS | 241 ms | – |
| Cartesia Sonic 3.5 | 324 ms | – |
| Rime Mist v3 | 362 ms | – |
| Cartesia Sonic 3.6 | 376 ms | – |
| Deepgram Aura 2 | 495 ms | – |
| Fish S1 (hosted) | 525 ms | Vendor claims about 100 ms on its own stack |
| Fish S2.1 Pro (hosted) | 546 ms | – |
| Smallest Lightning v3.1 Pro | 659 ms | Indian vendor |
| Alibaba Qwen3 TTS Flash Realtime | 788 ms | – |
| Google Chirp 3 HD | 983 ms | Lowest WER on the board (1.1%) |
| OpenAI GPT-4o-mini-TTS | 5,019 ms | – |
<!-- /static -->

The board reports the 95th percentile: the time that 19 requests in 20 beat. Across about 30 voices the median of those figures was 275 ms, and vendors that claim under 100 ms for the model alone land well above their claims. Cartesia Sonic 3.6 claims under 90 ms and measured 376 ms; ElevenLabs Flash claims about 75 ms and measured 218 ms. For India specifically, Indian vendors claim around 200 to 250 ms. The one independent measurement of an Indian vendor, Smallest's Lightning v3.1 Pro on the same board, was 659 ms from Coval's test locations, which are not in India. No independent benchmark measures latency from an Indian network location, so if latency in India matters to you, measure it from India.

## Quality: what the arenas can and cannot say

Two public arenas rank voices by blind listener preference: TTS Arena V2 and Artificial Analysis. Both are useful for English, and neither measures Indian-language quality. A voice that tops either arena may still mispronounce Hindi. The [leaderboards page](../catalogue/leaderboards.md) has the full rankings for open models.

## How to use this chapter

Pick one or two providers as a reference before you start training: one Indian vendor and one global vendor that both list Hinglish. Run your own test sentences through them and record the results. That gives you a concrete target for quality and latency, and a fallback if your open model is not ready on time.
