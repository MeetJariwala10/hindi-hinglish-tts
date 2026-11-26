# Hindi and Hinglish TTS: how to write the text

> Hinglish can be written three ways, and the one you train on decides almost everything else. Train on mixed script, keep a fixed list of which words stay English, and convert whatever your language model writes into that form before it reaches the TTS.

## What Hinglish is, and why it is hard for TTS

Hinglish is the everyday mix of Hindi and English that many urban Indians speak: "aapka payment successful ho gaya hai". It is not Hindi with a few loanwords, and it is not English with an accent. Speakers switch language mid-sentence, often mid-phrase, and the English words keep their English pronunciation.

For a TTS model this raises a question that pure Hindi or pure English never does: **how is the text written?** The model learns to pronounce from text paired with audio, so the way its training text was written becomes the way your input text must be written at run time. Get that wrong and the model reads English words with Hindi phonetics, or Hindi words as if they were English.

## The three ways Hinglish gets written

Datasets, models and vendors use three conventions, and they are not interchangeable.

<!-- embed: conventions -->
<!-- static -->
|  | Convention | Example | Verdict | What it is |
|---|---|---|---|---|
| A | Mixed script | आपका payment successful हो गया है | Recommended for training | Hindi words in Devanagari, English words in Latin. The convention of the only large public code-mixed speech corpus (MUCS) and of every vendor that documents Hinglish input. |
| B | All Devanagari | आपका पेमेंट सक्सेसफुल हो गया है | Common in data, not the target | English words transliterated into Devanagari as they are pronounced. |
| C | Romanized (WhatsApp style) | aapka payment successful ho gaya hai | Convert at input | Everything in Latin letters, Hindi spelled phonetically the way people chat. |
<!-- /static -->

Most of the problems people report with Hinglish TTS trace back to a mismatch between these. A model trained on all-Devanagari text (B) has never seen the Latin word "payment" and may spell it out. A model trained on romanised text (C) cannot tell whether "main" is the Hindi word for "I" or the English word "main". Mixed script (A) avoids both: every word is written in its own language's script, so the script itself tells the model how to pronounce it.

## The recommendation

**Train on mixed script, and convert everything else at the input.** Store every training transcript in convention A, as in आपका payment successful हो गया है. Keep a fixed word list that decides, once, which words are written in Latin. For a voice agent that list usually starts with payment, order, OTP, account, confirm and meeting. At run time, ask your language model to write the same way, and put a small converter in front of the TTS that turns any romanised Hindi words into Devanagari before they are spoken.

This is what the public evidence points to: the one large open code-mixed speech corpus (MUCS 2021) and every vendor that documents Hinglish input use mixed script. It is the best-supported option, not the only one that works: a Flipkart system ([Joshi and Garera, 2023](https://arxiv.org/abs/2312.01103)) transliterated everything into Devanagari and still produced good code-mixed speech. Mixed script is recommended because it removes the ambiguity, and because the data, tools and vendor documentation for it are the most plentiful.

## From language model to speech: the input pipeline

Even with a good prompt, a language model will sometimes write Hindi in Latin letters. The fix is a short pipeline that runs once per sentence, while the language model is already writing the next one.

<!-- embed: hinglish-pipeline -->
<!-- static -->
1. **LLM reply.** Prompt the LLM to write Hindi in Devanagari and English in Latin, with a worked example in the prompt. Romanized words will still slip through. Tool: System prompt with an example exchange.
2. **Which words are Hindi.** Run word-level language ID on any Latin-script words. Skip acronyms and digits. Tool: PhysicsWallah muril-hinglish-lid (Apache-2.0, 99.2% word accuracy, 15 to 20 ms per sentence on CPU).
3. **Convert Hindi words only.** Hindi words to Devanagari; English words and acronyms stay Latin. Tool: Override list of the most common Hinglish words, then IndicXlit, with a word cache.
4. **Numbers.** IDs digit by digit after OTP, number, PIN or code, or when 5+ digits; amounts, dates and times as Hindi words. Tool: indus-pocket-tts normaliser (regex, under 0.1 ms; fix its rupee word order and AM/PM bugs first) or NeMo Hindi text normalisation (Linux).
5. **TTS.** A model trained on mixed-script text reads the result. Tool: Same convention as the training data.

Measured on a laptop CPU: language ID 15 to 20 ms plus transliteration 30 to 60 ms per sentence, run once per sentence while the LLM streams the next one. With batching, a word cache or a GPU, expect roughly 10 to 30 ms per sentence (estimate). Run it on whole sentences or clauses: short fragments raise language-ID errors to 12.8% on the model's own card.
<!-- /static -->

Two details matter in practice:

- **Run it on whole sentences or clauses, never single tokens.** Word-level language identification is accurate on sentences but much worse on fragments: the model card of muril-hinglish-lid, the identifier tested here, reports 12.8% false-Hindi labels on short pieces.
- **Keep a correction list in front of the transliterator.** IndicXlit, the transliterator tested, gets common casual spellings wrong (for example "accha" and "nahi"); a list of the few hundred most frequent Hinglish words, with their correct Devanagari, fixes most of these before they reach the model.

Avoid rule-based transliterators, unofficial web input tools and small local language models in the live path. In testing they mangled casual spellings or English words, added hundreds of milliseconds of network time, or translated words instead of transliterating them.

## Numbers are where Hinglish breaks

Numbers deserve their own rule, because speakers say them inconsistently. An OTP is usually read digit by digit, an amount as a Hindi or English number, a date either way. If the audio says a number in English and the transcript writes it in Hindi, the model learns the wrong thing. indus-pocket-tts discarded about a third of the number lines in its own training data for exactly this reason.

So: write numbers, dates and amounts in the training text as words in the language actually spoken, and check each line with a round trip through speech recognition. At run time, a normaliser decides how each number should be read. The rules below include this.

## Rules to write down before you record

If you record or transcribe any Hinglish data, agree on these first. Changing them later means re-transcribing everything.

<!-- embed: hinglish-rules -->
<!-- static -->
1. Store every transcript in mixed script (A) as the master copy.
2. Keep a fixed word list that decides once, for every word, whether it is written in Latin or Devanagari. For a voice agent: payment, order, OTP, account, confirm, meeting in Latin.
3. Never switch scripts inside a word. Write inflected English whole in Latin, or in Latin plus the Hindi suffix with one consistent separator.
4. Write acronyms in uppercase Latin (OTP, KYC, EMI, UPI) and let the normaliser decide how they are spoken.
5. Write numbers, dates and amounts as words in the language actually spoken, and check with an ASR round trip. indus-pocket-tts dropped a third of its number lines because audio and text disagreed.
6. Add an automatically generated romanized (C) column for each line, for a slice of training or for testing the input converter.
7. Never mix romanized Hindi with Devanagari in one utterance (Cartesia explicitly does not support it).
8. When measuring CER, convert ASR output to one script first: Whisper writes correctly spoken English in Devanagari (morning as मॉर्णिंग), which ranks models backwards.
<!-- /static -->

## Measuring Hinglish correctly

The usual way to check a TTS voice is to transcribe its output with a speech recogniser and count errors against the input text. On Hinglish this misleads unless you normalise first. Whisper, the most common recogniser, often writes correctly pronounced English words in Devanagari, for example "morning" as मॉर्णिंग. That counts as an error against a mixed-script reference, and it can rank two models in the wrong order. Convert both texts to one script before comparing them. [Chapter 10](10-measuring.md) covers evaluation in full.

## How much data it takes

The few public Hinglish voices give a sense of scale. indus-pocket-tts used about 90 hours of one speaker on top of a pretrained base. Other public Hinglish fine-tunes used 20 to 53 hours of mixed sources: an Orpheus fine-tune combined about 22 hours of Hinglish with Hindi from Rasa and Kathbath (53 hours in all), and a Chatterbox one used about 20 hours of romanised Hindi rather than mixed script. Broad Hindi models trained on many speakers used 900 to over 2,000 hours. [Chapter 5](05-training-data.md) explains what those hours should sound like, and [chapter 6](06-datasets.md) where to find them.

## The evidence

Everything above comes from real dataset lines, model training reports, vendor documentation, papers and tests of conversion tools. Each tab below holds one kind of evidence.

<!-- embed: hinglish-evidence -->
<!-- static -->
- **Real dataset lines** from 5 datasets, showing which convention each uses.
- **How 9 models were trained**: script, base model, data, tokenizer and result.
- **What 5 vendors ask for** in their documentation.
- **4 papers and write-ups**, **11 conversion tools** tested, and **4 pipeline options** compared.
- The full evidence, with every source, is in [`research/hinglish-practice.md`](../research/hinglish-practice.md) and [`research/hinglish-input-pipeline.md`](../research/hinglish-input-pipeline.md).
<!-- /static -->

Next, [chapter 4](04-closed-source.md) looks at the commercial voices yours will be compared with.
