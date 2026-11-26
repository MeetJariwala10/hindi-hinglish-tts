# Start here: five questions before you pick a TTS model

> Most TTS choices are made from a demo clip. This guide asks you to make yours from five questions instead, and to be able to defend the answer to anyone who asks.

## Who this guide is for

You are building something that talks back in real time: a support agent, a voice assistant, a phone bot. Your users speak English, Hindi, or the everyday mix of both that people call Hinglish ("aapka payment successful ho gaya hai"). You want to run the voice yourself on open models, either because of cost, privacy or control, or because no closed vendor sounds right in Hindi.

You do not need to be a speech researcher. You do need to be comfortable reading a model card, running a Python training script and renting a GPU. Where the guide uses a term of art, it explains it the first time, and the [glossary](16-glossary.md) collects them all.

## The five questions

The chapters in Parts 1 and 2 answer these. Keep them next to you while you read.

1. **Does it stream natively?** A voice agent has to start speaking before the whole sentence is synthesised. Some models can do that by design; many cannot and never will, whatever their demo sounds like. [Chapter 1](01-streaming.md) shows how to tell from the architecture alone.
2. **Does it speak Hindi and Hinglish, or can it learn them?** Only a handful of streaming models support Hindi today, and very few claim Hinglish. Many more can be taught. [Chapter 3](03-hinglish.md) covers what Hinglish text even looks like, which decides how you train.
3. **Can you train it?** Some models ship official fine-tuning code, some rely on a community script, and some have nothing. That decides whether "we will fine-tune it for Hindi" is a plan or a hope. [Chapter 8](08-fine-tuning.md) has the scripts.
4. **Can you ship it legally?** The model's licence and the licence of every dataset you train on both have to allow commercial use. Many of the most expressive datasets do not. Chapters [2](02-models.md) and [6](06-datasets.md) flag this on every row.
5. **What hardware will it need?** Running a model, fine-tuning it with LoRA and fully fine-tuning it need very different GPUs. [Chapter 8](08-fine-tuning.md) and the [GPU page](../catalogue/gpu.md) give the smallest GPU for each.

Here is the state of the field in numbers. Each figure links to the table behind it.

<!-- embed: stats -->
<!-- static -->
- **88** open models, **30** of them streaming natively; **5** stream, allow commercial use and speak Hindi.
- **277** speech datasets, **148** with Hindi and **37** with natural Hinglish.
- **47** closed-source providers, **179** tools and pipelines, **136** papers and **25** benchmarks.
- Browse them as plain tables in the [catalogue](../catalogue/README.md).
<!-- /static -->

The short version: of the models checked, only five stream natively, carry a commercial licence and support Hindi today (VoxCPM2, Orpheus TTS, indus-pocket-tts, dots.tts and ZONOS2), and only indus-pocket-tts explicitly claims Hinglish. Expressive Hinglish training data barely exists in the open, so you will almost certainly record some yourself. The rest of the guide explains how to get from there to a voice you can ship.

## The whiteboard test

A demo clip proves that a model can sound good once. It does not prove that it will start speaking in 200 milliseconds under load, read an OTP correctly, or survive a fine-tune on your data. Before you commit to a model, you should be able to stand at a whiteboard and answer these out loud, without notes:

- **Why this model and not the obvious alternative?** Name the alternative and what it would have cost you.
- **What will it be trained on, and can you legally use that data?**
- **Where does it fail?** Numbers, English brand names inside Hindi sentences, long inputs, many users at once. Every model fails somewhere; know where yours does.
- **How will you know it is good enough?** Which measurement, on which test set, with what target?

If you cannot answer one of these, that is exactly the gap to close before you build. The [checklists](12-checklists.md) turn these questions into a gate you can run before each stage.

## How to read the rest

- **Choosing a model?** Read Part 1 in order: [streaming](01-streaming.md), [the models](02-models.md), [Hindi and Hinglish](03-hinglish.md), then [closed-source providers](04-closed-source.md) for comparison.
- **Already chose, and need data?** Start at [chapter 5](05-training-data.md), which explains what good training audio looks like, then [the datasets](06-datasets.md).
- **In a hurry?** The [cheat sheets](11-cheat-sheets.md) put the main decisions on one page each, and the [worked example](14-worked-example.md) shows one complete plan for a Hindi voice on a single 16 GB GPU.
