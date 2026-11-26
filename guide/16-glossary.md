# Glossary of TTS terms

> The terms of art used in this guide, in plain words, in alphabetical order.

**Activations.** The intermediate values a model computes on the way to its output. Training has to keep them in GPU memory until the update is applied, which is why training needs more memory than running.

**AdamW.** The most common optimiser for training large models. It keeps two extra values for every weight, which is why a full fine-tune needs several times the memory of the model itself. 8-bit versions of it store those values more compactly.

**Autoregressive (AR).** Generating output one piece at a time, each piece conditioned on the pieces before it. Autoregressive TTS models can usually stream, because they never need to know the whole output in advance.

**Bandwidth.** The highest frequency actually present in a recording. A file saved at 48 kHz can still contain only 4 kHz of real sound if it came from a phone call. Measure it; do not trust the file header.

**Brouhaha.** An open model that estimates, for each moment of a recording, whether someone is speaking, the signal-to-noise ratio and the amount of echo (C50).

**C50.** A measure of how much echo a recording has: the ratio of early to late sound energy. Higher means drier, closer-miked audio.

**CER and WER.** Character error rate and word error rate: the share of characters or words a speech recogniser gets wrong when it transcribes generated audio. Lower means more intelligible. Use CER for Hindi, WER for English.

**CMOS and MUSHRA.** Two formats for listening tests. CMOS asks listeners which of two clips they prefer and by how much. MUSHRA asks them to rate several systems side by side against a reference.

**Codec (neural audio codec).** A model that compresses audio into a short sequence of discrete tokens and decodes it back. Most autoregressive TTS models predict codec tokens rather than raw audio.

**Code-mixing, code-switching.** Using two languages within one sentence or conversation. Hinglish is code-mixed Hindi and English.

**Continuous latent.** A vector of numbers representing a slice of audio, as opposed to a discrete token. Some newer streaming models predict these directly.

**CTC.** Connectionist temporal classification: a way of training speech recognisers to predict characters frame by frame. CTC aligners reuse those predictions to find where each word starts and ends.

**DeepSpeed.** A library that spreads a model's training memory (weights, optimiser values, activations) across several GPUs, so larger models can be fine-tuned.

**Devanagari.** The script Hindi is written in: आपका. Romanised Hindi writes the same words in Latin letters: aapka.

**Diarization.** Working out who spoke when in a recording with several speakers.

**DNSMOS.** An automatic estimate, from Microsoft, of how clean speech sounds on a 1 to 5 scale, without needing a clean reference. Good for dropping bad clips; poor at ranking good ones. Different versions give different scores, so cut-offs do not transfer between papers.

**DPO and GRPO.** Two methods of preference tuning: after normal training, the model is nudged toward outputs you score higher (for example, lower error rate or closer speaker similarity).

**Flow matching.** A way of training a model to turn noise into audio in a few smooth steps. Non-autoregressive flow-matching models fix the output length first and cannot stream.

**Fine-tuning, full and LoRA.** Continuing to train a pretrained model on new data. A full fine-tune updates every weight. LoRA (low-rank adaptation) trains a small set of added weights and leaves the original frozen, which needs far less memory.

**Forced alignment.** Finding the start and end time of each word or sound in a recording, given its transcript.

**G2P.** Grapheme-to-phoneme: converting written text into the sounds to pronounce. Many modern models skip it and learn pronunciation directly from text.

**GGUF.** A compressed file format for model weights, used by llama.cpp and similar runtimes to run models on modest hardware.

**Gradient accumulation.** Adding up the updates from several small batches before applying them, so a GPU with little memory can train as if it used one larger batch.

**Hinglish.** Everyday Hindi-English code-mixing. See [chapter 3](03-hinglish.md) for the three ways it is written.

**In-the-wild audio.** Speech collected from real-world sources such as podcasts, videos and broadcasts, rather than recorded for the purpose.

**MMS.** Massively Multilingual Speech, a family of speech models from Meta covering over a thousand languages, often used for alignment in languages other tools do not support.

**Native streaming.** In this guide: the model's own documentation describes audio produced while it generates. Splitting text into sentences does not count on its own. See [chapter 1](01-streaming.md).

**Normaliser (text normalisation).** The step that turns written forms into spoken words before synthesis: "₹2,850" into "do hazaar aath sau pachaas rupaye", "OTP" into its spoken letters.

**PEFT.** Parameter-efficient fine-tuning: Hugging Face's library for LoRA and similar methods that train only a small part of a model.

**RTF (real-time factor).** Compute time divided by audio duration. An RTF of 0.2 means one second of audio takes 0.2 seconds to produce. It decides how many streams one GPU can serve.

**SentencePiece.** A tokenizer that learns common pieces of words from your own text, so a model can read a new language or script.

**SNR.** Signal-to-noise ratio, in decibels: how much louder the speech is than the background. Studio recordings exceed 35 dB.

**Speaker similarity.** How close a generated voice is to a reference voice, measured by comparing speaker embeddings from a speaker-verification model.

**Tokenizer.** The part of a model that splits text into the pieces it reads. If it cannot represent Devanagari, the model cannot read Hindi until the tokenizer is extended.

**TRL.** Hugging Face's library for training models from feedback, including DPO and GRPO.

**TTFA, TTFB.** Time to first audio, or first byte: how long from sending text until the first sound comes back. The latency number that decides whether an agent feels responsive.

**VAD.** Voice activity detection: finding which parts of a recording contain speech.

**Vocoder, decoder.** The final stage that turns a model's internal representation (tokens, latents or a spectrogram) into a waveform you can play.
