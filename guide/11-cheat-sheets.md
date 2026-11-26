# TTS cheat sheets: models, data, GPUs and Hinglish

> The main decisions in this guide, each on one page. Use them once you have read the chapters behind them; every row links back to the reasoning.

## Which model to start with

| Your situation | Start with | Why | Watch out for |
|---|---|---|---|
| Hinglish in production, soon | indus-pocket-tts | Built for Indian support calls; Hindi and Hinglish; 51 ms to first audio on one CPU thread | One voice, no cloning; plain-English sentences not demonstrated; romanised Hindi is read as English unless you convert it ([chapter 3](03-hinglish.md)) |
| Hindi, with the most community help | Orpheus TTS | Official Hindi checkpoint, several Hindi and Hinglish fine-tunes, plain Hugging Face training | 3 billion parameters, so it needs a GPU to serve; built on Llama 3.2, so check those licence terms too; Hindi checkpoint is a research preview |
| Hindi in the base model, quick voice adaptation | VoxCPM2 | 30 languages including Hindi; LoRA from minutes of audio | No published first-audio latency; no code-switching claim |
| Serving is the priority | Qwen3-TTS | 97 ms first packet; runs on vLLM-Omni and SGLang-Omni | Hindi only from community fine-tunes |
| Your language model streams slowly | dots.tts | Takes text one token at a time | Weak Hindi in its own table: plan a fine-tune |
| A serious Hindi training project | CosyVoice 3 or MOSS-TTS-Realtime | Streaming, Apache-2.0, training recipes, Devanagari in the tokenizer | No Hindi in the released weights: this is a training project |

The reasoning is in [chapter 2](02-models.md).

## What data a goal needs

| Goal | Speakers | Hours | Start from |
|---|---|---|---|
| A preset voice in a language the model speaks | 1 per voice | 1 to 2 h minimum; 10 to 20 h for studio quality | Your own studio recordings |
| Voice cloning | 1,000 or more per language | 500 to 2,000 h per language | Many-speaker corpora such as IndicVoices-R, cleaned in-the-wild audio |
| Adding Hindi to a model | Many | 100 h to be intelligible; 500 to 1,000 h for quality | SYSPIN, Rasa, IndicTTS, IndicVoices-R, plus cleaned web audio |
| Expressiveness | The target voice | About a fifth of the neutral data in each style | Improvised dialogue and styled reading, recorded |
| Hinglish | Native code-mixing speakers | 15 to 25% code-mixed utterances when adding Hinglish (at least 20% of a Hindi preset voice's lines); indus-pocket-tts used about 90 h of one voice | Mostly your own recordings; MUCS 2021 for coverage |

The reasoning is in chapters [5](05-training-data.md) and [6](06-datasets.md).

## What fits on your GPU

Smallest documented or estimated GPU for each task, for the models above. "None" means the model has no path for that task, such as no LoRA support.

| Model | Run | LoRA fine-tune | Full fine-tune |
|---|---|---|---|
| indus-pocket-tts, PocketTTS | CPU | None | 16 GB |
| CosyVoice 3 | 8 GB | 8 GB | 24 GB |
| MOSS-TTS-Realtime | 8 GB | 8 GB | 40 to 48 GB |
| Qwen3-TTS | 8 GB | 24 GB | 40 to 48 GB |
| VoxCPM2 | 8 GB | 24 GB | 40 to 48 GB |
| dots.tts | 8 GB | None | 40 to 48 GB |
| Orpheus TTS | 12 GB | 16 GB | 80 GB |

Most of these numbers include an estimate; the [GPU page](../catalogue/gpu.md) marks which, and lets you pick your own GPU.

## Writing Hinglish

| Rule | Example |
|---|---|
| Train on mixed script: Hindi in Devanagari, English in Latin | आपका payment successful हो गया है |
| Keep one fixed list of words that stay in Latin | payment, order, OTP, account, confirm |
| Convert romanised Hindi to Devanagari before the TTS | aapka order confirm ho gaya becomes आपका order confirm हो गया |
| Never mix romanised Hindi and Devanagari in one sentence | Not: aapka order confirm हो गया |
| Acronyms in upper-case Latin | OTP, KYC, EMI, UPI |
| Numbers as words, in the language actually spoken | Check every number line with speech recognition |

The reasoning is in [chapter 3](03-hinglish.md).

## Red flags in a model card or dataset card

| You see | Ask |
|---|---|
| "Real-time" or "low latency" with no number | Measured how, on what hardware, with how many streams? |
| A latency figure with no hardware named | Is that the model alone, or including network and decoding? |
| "Supports Hindi" with no evaluation | Has anyone measured its Hindi error rate? On what text? |
| "Code-switching" claimed in general | Does that include Hindi-English, and in which script? |
| A permissive licence tag on a re-upload | What licence did the original audio carry? |
| "Fine-tunable" with no training script | Official code, community code, or a promise? |
| Hours with no speaker count | How many voices? It decides whether cloning is possible. |
| A demo with no failure cases | Where does it break: numbers, names, long text, load? |
