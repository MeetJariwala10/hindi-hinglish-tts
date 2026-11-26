# Open-source TTS models worth testing for Hindi and Hinglish

> Out of 88 open models, five stream natively, allow commercial use and speak Hindi today. Eleven more stream natively, allow commercial use and could be taught Hindi. This chapter shows how to narrow that to the two or three worth a week of your time.

## What the catalogue checks

The [models catalogue](../catalogue/models.md) lists every open text-to-speech model we found that is actively used or recently released, 88 in all. Each one was checked against its own documentation rather than reviews, and each row records:

- **Streaming:** native, partial or none, as defined in [chapter 1](01-streaming.md).
- **English, Hindi and Hinglish:** yes, partial or no, from a language audit of the model card, the code and any published evaluations. "Partial" Hinglish means the model speaks both languages and claims code-switching in general, without saying it handles Hindi-English mixing.
- **Hindi training path:** whether you could realistically teach it Hindi. *Proven* means a public Hindi fine-tune already exists. *Likely* means official training code exists and the tokenizer already covers Devanagari, the Hindi script. *Tokenizer work* means it is trainable, but its vocabulary or phonemizer has to be extended first. *No code* means there is nothing to train with.
- **Licence:** marked commercial only for Apache-2.0, MIT, BSD, CC0 or CC-BY. Everything else needs a careful read.
- **Training code:** official (from the authors), community (someone else's), or none.

Click any row in the catalogue for the evidence behind each answer, the training script, the GPU it needs and every link.

## The five that meet all three conditions today

These stream natively, carry a commercial licence and support Hindi out of the box.

<!-- embed: models f=native,comm,hi -->
<!-- static -->
| Model | Streaming | Hindi | Hinglish | Hindi training | Licence | Parameters |
|---|---|---|---|---|---|---|
| [VoxCPM2](https://huggingface.co/openbmb/VoxCPM2) | Native | Yes | – | Proven | Commercial: Apache-2.0 | 2B |
| [Orpheus TTS](https://huggingface.co/canopylabs/orpheus-3b-0.1-ft) | Native | Yes | – | Proven | Commercial: Apache-2.0 | 3B (Llama-3.2 to 3B) |
| [indus-pocket-tts](https://huggingface.co/Indus-Labs/indus-pocket-tts) | Native | Yes | Yes | Proven | Commercial: CC-BY-4.0 (scripts MIT) | 110M |
| [dots.tts](https://huggingface.co/dots-studio/dots.tts-soar) | Native | Yes | Partial | Likely | Commercial: Apache-2.0 | 2.2B |
| [ZONOS2](https://huggingface.co/Zyphra/ZONOS2) | Native | Yes | – | No code | Commercial: Conflicting: Apache-2.0 on HF, MIT on GitHub | MoE (undisclosed) |

[All of them in the catalogue](../catalogue/models.md)
<!-- /static -->

Two things stand out. First, they are very different machines: indus-pocket-tts has 110 million parameters and runs on a single CPU thread, while Orpheus has 3 billion and needs a GPU to serve; the research estimates one GPU per few concurrent callers, though that was not measured. Second, only indus-pocket-tts explicitly claims Hinglish, and even it has not shown plain English sentences: its card claims English only inside code-mixed speech. Supporting Hindi is not the same as reading "aapka order confirm ho gaya" naturally, which is why [chapter 3](03-hinglish.md) exists.

Four more models stream and speak Hindi but carry licences that restrict commercial use: OpenAudio S2-Pro (Fish Audio Research Licence), Higgs TTS 3 (research and non-commercial), Voxtral-4B-TTS (CC BY-NC 4.0) and XTTS-v2 (Coqui Public Model Licence, non-commercial). They are useful for research and comparison, not for a product.

Read the licences even for the five. Orpheus is Apache-2.0, but it is built on Meta's Llama 3.2, whose community licence has its own terms for derived models; check both. ZONOS2's tags conflict (Apache-2.0 on Hugging Face, MIT on GitHub).

## The shortlist

Filtering on native streaming, a commercial licence, a proven or likely Hindi training path and official or community training code leaves about fifteen models. From those, the research picked six to test first, each with its catch. ZONOS2, one of the five above, is not among them: it has no training code and no published latency.

<!-- embed: shortlist -->
<!-- static -->
- **Orpheus TTS** (Best-supported Hindi path on a streaming model). Apache-2.0, native streaming (about 200 ms, about 100 ms with input streaming), served by vLLM. Canopy Labs ships an official Hindi research checkpoint, and the community has published at least five Hindi and Hinglish fine-tunes, including an explicit Hinglish one. Fine-tuning is plain Hugging Face Trainer, and Unsloth has an official notebook. *Catch:* The Hindi checkpoint is a research preview and none of the Hinglish fine-tunes are benchmarked. A 3B model needs a GPU per few streams.
- **indus-pocket-tts (PocketTTS)** (The only streaming model that claims Hinglish). Built for Indian customer-service calls: Hindi and Hinglish, 51 ms to first audio on a single CPU thread, 63 ms with 8 parallel streams, and a normaliser that reads amounts in Hindi and OTPs digit by digit. The base PocketTTS has official training code with a new-language recipe, and four public Hindi fine-tunes exist. *Catch:* One voice and no cloning in this release. Plain-English sentences are not established, and romanised Hindi is read as English.
- **VoxCPM2** (Hindi in the base model, fine-tunes from minutes). Apache-2.0, streaming, 30 languages including Hindi out of the box, and official LoRA and full fine-tuning (LoRA from 5 to 10 minutes of audio for a voice). A public Indic LoRA trained on IndicVoices-R Hindi already exists. *Catch:* No first-packet latency is published, and it makes no code-switching claim. Measure both before committing.
- **Qwen3-TTS** (Strongest serving, Hindi proven by the community). Hindi is not in the official list, but five public Hindi fine-tunes exist (full SFT, LoRA and a GRPO variant), and its byte-level tokenizer covers Devanagari. Apache-2.0, 97 ms first packet, supported by both vLLM-Omni and SGLang-Omni, with an official ms-swift recipe. *Catch:* Official fine-tuning is single-speaker only so far, and the community Hindi checkpoints are not benchmarked. English and Hindi code-mixing would have to come from your data.
- **dots.tts** (Built for agents, needs Hindi work). The only model with double-streaming: it takes the LLM's output one token at a time. Apache-2.0, 24 languages including Hindi, generic code-switching claimed, official training script. *Catch:* Its own table shows weak Hindi: 14.2% WER against MiniMax's 7.0%. Plan on Hindi fine-tuning before production.
- **CosyVoice 3 and MOSS-TTS-Realtime** (Next in line for a Hindi fine-tune). Both stream natively, are Apache-2.0, have official training recipes and tokenizers that cover Devanagari. CosyVoice 3 already has an Indic fine-tune (Dhee Pravega, 12 Indian languages, research-only licence). MOSS-TTS v1.5 learned Hindi through continued training, so the Realtime variant is a likely target. *Catch:* Neither ships Hindi in the commercial checkpoint today, so both are training projects.
<!-- /static -->

## How to choose between them

The shortlist covers different situations. Start from yours:

- **You need Hinglish in production soon.** Start with indus-pocket-tts. It was built for Indian customer-service calls, handles amounts and OTPs, and runs on a CPU. Its limits are one voice and no cloning in the current release, plain-English sentences that have not been demonstrated, and romanised Hindi read as English (chapter 3 shows how to fix that at the input). Test English separately before you commit.
- **You need Hindi with the most community support.** Orpheus TTS has an official Hindi research checkpoint and several community Hindi and Hinglish fine-tunes, and fine-tuning it is ordinary Hugging Face training. Budget for a GPU per few streams.
- **You want Hindi in the base model and quick voice adaptation.** VoxCPM2 ships Hindi among 30 languages and fine-tunes a voice with LoRA from minutes of audio. It publishes no first-packet latency, so measure that first.
- **Serving matters most.** Qwen3-TTS reports 97 ms to first packet and runs on both vLLM-Omni and SGLang-Omni, the two main open serving stacks ([chapter 9](09-serving.md)). Hindi comes from community fine-tunes, not the official release.
- **Your language model streams slowly.** dots.tts takes text one token at a time, but its own table shows Hindi error rates about twice those of a leading closed model, so plan a Hindi fine-tune.
- **You plan a serious Hindi training run anyway.** CosyVoice 3 and MOSS-TTS-Realtime stream, are Apache-2.0, ship training recipes and already cover Devanagari in their tokenizers.

## Models you could teach Hindi

If none of the shortlist fits, widen the search to every native-streaming model whose Hindi path is proven or likely. Nineteen qualify, fifteen of them with a commercial licence (four of those fifteen are among the five above).

<!-- embed: models f=native,hit -->
<!-- static -->
| Model | Streaming | Hindi | Hinglish | Hindi training | Licence | Parameters |
|---|---|---|---|---|---|---|
| [Qwen3-TTS](https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice) | Native | No | No | Proven | Commercial: Apache-2.0 | 0.6B & 1.7B |
| [MOSS-TTS-Realtime](https://huggingface.co/OpenMOSS-Team/MOSS-TTS-Realtime) | Native | No | No | Likely | Commercial: Apache-2.0 | 1.7B |
| [Fun-CosyVoice 3 / CosyVoice 2](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512) | Native | No | No | Proven | Commercial: Apache-2.0 | 0.5B |
| [VoxCPM2](https://huggingface.co/openbmb/VoxCPM2) | Native | Yes | – | Proven | Commercial: Apache-2.0 | 2B |
| [FireRedTTS-2](https://github.com/FireRedTeam/FireRedTTS2) | Native | No | No | Likely | Commercial: Apache-2.0 |  |
| [Orpheus TTS](https://huggingface.co/canopylabs/orpheus-3b-0.1-ft) | Native | Yes | – | Proven | Commercial: Apache-2.0 | 3B (Llama-3.2 to 3B) |
| [OpenAudio S2-Pro](https://huggingface.co/fishaudio/s2-pro) | Native | Yes | – | Likely | Restricted: Fish Audio Research Licence | 5B (4B slow AR + 400M fast AR) |
| [Higgs TTS 3](https://huggingface.co/bosonai/higgs-tts-3-4b) | Native | Yes | – | Likely | Restricted: Boson Research & Non-Commercial | ~4B AR decoder |
| [Maya1](https://huggingface.co/maya-research/maya1) | Native | No | No | Likely | Commercial: Apache-2.0 | 3B |
| [XTTS-v2](https://huggingface.co/coqui/XTTS-v2) | Native | Yes | – | Proven | Restricted: Coqui Public Model Licence (non-commercial) |  |
| [Marvis-TTS](https://huggingface.co/Marvis-AI/marvis-tts-250m-v0.1) | Native | No | No | Likely | Commercial: Apache-2.0 | 600M (250M backbone + 60M decoder) |
| [X2Streaming-TTS](https://huggingface.co/x-square-robot/X2Streaming-TTS-1.7B) | Native | No | No | Likely | Commercial: Apache-2.0 | 2B (1.7B talker + code predictor) |
| [PocketTTS](https://huggingface.co/kyutai/pocket-tts) | Native | No | No | Proven | Commercial: CC-BY-4.0 | 100M |
| [indus-pocket-tts](https://huggingface.co/Indus-Labs/indus-pocket-tts) | Native | Yes | Yes | Proven | Commercial: CC-BY-4.0 (scripts MIT) | 110M |
| [dots.tts](https://huggingface.co/dots-studio/dots.tts-soar) | Native | Yes | Partial | Likely | Commercial: Apache-2.0 | 2.2B |
| [Gepard-1.0](https://huggingface.co/nineninesix/gepard-1.0) | Native | No | No | Likely | Restricted: Apache-2.0 weights · codec under NVIDIA Open Mode… | 556M |
| [CuteTTS](https://huggingface.co/OPPOer/CuteTTS) | Native | No | No | Likely | Commercial: Apache-2.0 | ~230M |
| [Confucius4-TTS](https://huggingface.co/netease-youdao/Confucius4-TTS) | Native | No | No | Likely | Commercial: Apache-2.0 | Not documented |
| [Kızagan-TTS v1.0](https://huggingface.co/AlicanKiraz0/Kizagan-TTS-v1.0) | Native | No | No | Likely | Commercial: Apache-2.0 | 2.29B |

[All of them in the catalogue](../catalogue/models.md)
<!-- /static -->

A *likely* rating means the hard prerequisites are in place, not that anyone has done it. Treat it as the start of a training project, and read [chapter 8](08-fine-tuning.md) before committing.

## What the catalogue cannot tell you

The catalogue records what each model's authors claim and what the code allows. It cannot tell you how a model sounds on your sentences, how it handles your numbers and brand names, or how fast it is on your hardware under your load. Pick two or three candidates here, then test them yourself with the plan in [chapter 10](10-measuring.md).
