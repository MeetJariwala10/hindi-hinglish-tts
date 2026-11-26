# Hindi & Hinglish TTS Guide

You want a voice for a real-time agent that speaks English, Hindi and the everyday Hindi-English mix that many Indians speak, and you would rather build on open models than rent a closed API. This guide walks you through that decision from start to finish: which models can stream at all, which can speak or learn Hindi and Hinglish, what data to train them on, how to clean that data, what hardware you need, and how to serve and measure the result.

Everything here was researched from primary sources between September and November 2026: model cards, papers, repositories and vendor documentation. Every fact traces to a source: rows in the tables link to theirs, the prose links the sources behind its key claims, and the research archive holds the rest. Open models change monthly, so treat each fact as true on the date it was checked, and check again before you commit to anything.

The chapters are short and build on each other, but each one also stands on its own. On the website, the tables inside each chapter are live: you can filter them, sort them and open any row for its evidence. On GitHub, each chapter shows a plain copy of the same tables, and the [catalogue](../catalogue/README.md) has every list in full.

## Start here

- [Start here: five questions before you pick a TTS model](00-start-here.md)

## Part 1: Choose a model

1. [Streaming TTS: why the architecture decides it](01-streaming.md)
2. [Open-source TTS models worth testing for Hindi and Hinglish](02-models.md)
3. [Hindi and Hinglish TTS: how to write the text](03-hinglish.md)
4. [Closed-source TTS providers for Hindi: the bar to beat](04-closed-source.md)

## Part 2: Get the data and train

5. [TTS training data: what good audio looks like](05-training-data.md)
6. [Hindi, Hinglish and English speech datasets for TTS](06-datasets.md)
7. [Curating TTS training data from raw audio](07-curation.md)
8. [Fine-tuning TTS models: code, frameworks and GPUs](08-fine-tuning.md)

## Part 3: Ship it

9. [Serving streaming TTS: runtimes and latency](09-serving.md)
10. [Measuring TTS quality in Hindi and Hinglish](10-measuring.md)

## Toolkit

11. [TTS cheat sheets: models, data, GPUs and Hinglish](11-cheat-sheets.md)
12. [TTS project checklists: pick, record, train, ship](12-checklists.md)
13. [TTS templates: recording spec, manifest, test set](13-templates.md)
14. [Worked example: fine-tuning a Hindi TTS voice on a 16 GB GPU](14-worked-example.md)

## Appendix

15. [Open questions in Hindi and Hinglish TTS](15-open-questions.md)
16. [Glossary of TTS terms](16-glossary.md)
17. [How this guide was researched](17-method.md)
