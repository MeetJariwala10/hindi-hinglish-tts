# Streaming TTS: why the architecture decides it

> Whether a model can start speaking before it has finished thinking is fixed by how it was built, not by how good its demo sounds. One question about the architecture tells you, before you test anything.

## Why streaming matters for an agent

A voice agent is a relay race. The user stops talking, speech recognition finishes, the language model writes a reply, and the TTS model turns that reply into audio. The user hears silence until the first sound arrives, so every stage has to hand over as early as it can.

For the TTS stage, the number that matters is **time to first audio** (TTFA, sometimes called time to first byte): how long from receiving text until the first chunk of sound is ready. A model that needs the whole reply before it emits anything adds the full synthesis time to every turn. A model that streams can start speaking after a few words.

There is a common workaround: split the reply into sentences and synthesise each sentence whole, one after another. It works with any model, and many products do it. But it is not streaming: the user still waits for the whole first sentence to be generated, and the voice cannot carry intonation across sentence boundaries. Feeding sentences to a streaming model is different, and perfectly normal. The test is whether audio for a sentence starts coming out while the rest of that sentence is still being generated. This guide never counts sentence splitting alone as streaming.

## Three labels used in this guide

Every model in the [catalogue](../catalogue/models.md) carries one of these, taken from its own documentation:

- **Native:** the model's documentation describes audio produced while it generates: a streaming API, a causal or chunked decoder, or a published first-packet latency.
- **Partial:** streaming exists, but with a catch. It works on only one backend (for example a GGUF build, the compressed model format used by llama.cpp and similar runtimes), it is inherited from a base model without its own claim, or it is undocumented.
- **No:** the whole utterance is generated at once.

Of the 88 open models checked, 30 stream natively, 10 partially and 48 not at all.

## The one question

Ask this of any model:

**Does the model know the total length of its output before it produces the first frame of audio?**

If it does, it can never stream natively. That is a consequence of its training objective, not a missing feature that a later release will add. The clearest example is F5-TTS. Its own [abstract](https://arxiv.org/abs/2410.06885) says that "the text input is simply padded with filler tokens to the same length as input speech". The model then refines that whole length together, starting from noise, over a fixed number of steps; that is what "denoising" means here. The model cannot begin until it has decided how long the whole utterance will be. The same is true of E2-TTS, IndicF5, ZipVoice and MegaTTS3, which share the design.

If instead the model produces audio left to right, each piece conditioned only on what came before, it can stream. Most of the field has moved this way since 2024.

## The families

Most models in this guide belong to one of eleven architecture families; a few do not document their architecture. The first five families can stream; the last six cannot.

<!-- embed: families -->
<!-- static -->
|  | Family | Streams | Examples |
|---|---|---|---|
| A | Autoregressive codec LM | Yes | Qwen3-TTS, Orpheus, MOSS-TTS, OpenAudio S2-Pro (DualAR), Higgs TTS 3, Gepard-1.0, Dia, Llasa, Spark-TTS. Chatterbox has… |
| B | AR LM plus chunk-aware causal flow matching | Yes | CosyVoice 2, Fun-CosyVoice 3, FireRedTTS-2 (12.5 Hz streaming tokenizer), GLM-TTS, Dhee Pravega |
| C | Delayed streams modeling | Yes | Kyutai TTS (16-step, 1.28 s shift, Mimi codec) |
| D | Continuous-latent autoregression | Yes | VibeVoice (next-token diffusion), PocketTTS (CALM, consistency MLP, 100M), indus-pocket-tts, dots.tts (Qwen2.5-1.5B plu… |
| E | Tokenizer-free local diffusion | Yes | VoxCPM2 (ships generate_streaming), Kizagan-TTS (Turkish fine-tune) |
| F | Non-autoregressive flow matching | No | F5-TTS, E2-TTS, IndicF5, ZipVoice, MegaTTS3, Vagdhenu, Irodori-TTS |
| G | NAR discrete diffusion LM | No | OmniVoice (600+ languages, 581k h), MaskGCT, Amphion Metis |
| H | Rectified flow and MMDiT | No | Tencent AuK (AuK-Flash is 4-step, 4.5x faster), Dramabox |
| I | AR text-to-semantic plus NAR semantic-to-mel | No | IndexTTS 2.5 (Zipformer S2M, codec cut from 50 Hz to 25 Hz) |
| J | VITS line: VAE, flow and adversarial | No | Piper, MeloTTS, MMS-TTS (1,100+ languages), sanoTTS |
| K | StyleTTS2 line | No | StyleTTS 2, Kokoro-82M (plus ISTFTNet), Vokan |
<!-- /static -->

A few things are worth knowing about the families that stream:

- **Autoregressive codec language models** (family A) are the dominant design in 2026. They turn text into discrete audio tokens one step at a time, and a causal decoder turns those tokens into sound. Their latency floor is the number of tokens per chunk times the length of each token's frame, plus whatever lookahead the decoder needs. For example, a codec running at 12.5 frames a second produces one frame every 80 ms, so a model that emits two frames per chunk cannot start sooner than about 160 ms plus decoding time. Qwen3-TTS, Orpheus, MOSS-TTS and Higgs TTS are all in this family.
- **Chunk-aware causal flow matching** (family B) is the trick that lets CosyVoice stream. Flow matching normally works on a whole utterance; CosyVoice makes the decoder causal and chunked, so the same model serves both streaming and non-streaming requests.
- **Continuous-latent autoregression** (family D) predicts continuous vectors instead of discrete tokens, with a small head producing each next frame. It avoids the quality loss of quantising audio and still emits frame by frame. In the research's judgement it was the fastest-growing family in 2026, and it includes PocketTTS, indus-pocket-tts, VibeVoice and dots.tts.
- **Delayed streams** (family C), used by Kyutai TTS, model text and audio as two time-aligned streams with a fixed delay between them, so the audio always trails the text by a set amount.
- **Tokenizer-free local diffusion** (family E), used by VoxCPM2, generates speech in small chunks of continuous latents without a separate audio tokenizer.

A model can have a streaming architecture and still not ship a streaming API. Chatterbox is the example in this catalogue: its design would allow streaming, but no streaming interface is published. That is why the labels above come from documentation, not from the family.

## Streaming the input too

Most streaming models still need the full text of a sentence before they start. That is fine when the language model writes quickly, but an agent's language model also produces its reply one token at a time. A few models accept text the same way:

- **dots.tts** calls this double streaming: it takes the language model's output token by token and emits audio as it goes.
- **CosyVoice 2 and 3** describe bidirectional streaming, with text in and audio out, at about 150 ms.
- **Orpheus** reports about 200 ms to first audio, falling to about 100 ms with input streaming.

If your agent's language model is slow to finish a sentence, input streaming is worth more than a few milliseconds of TTS speed.

## What streaming does not promise

A native streaming label tells you the model can start early. It does not tell you how early on your hardware, with twenty users at once. Published latency figures are measured by each model's authors, on their own GPU, with one request at a time. Only a few publishers report numbers under concurrency, and the one independent latency benchmark measures hosted APIs over the network, not models you run yourself. [Chapter 9](09-serving.md) covers how the serving stack changes these numbers, and [chapter 10](10-measuring.md) how to measure them.

**In short:** rule out any model that fixes its output length up front, prefer models that document streaming rather than merely allow it, and treat every published latency as a best case to be re-measured.
