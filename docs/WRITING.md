# Writing

How the guide is written. The reader is an engineer who is new to speech, reading because they have a decision to make. Every rule below serves that reader.

## Voice

- **Talk to the reader.** "You", not "the user" or "one". "We" only for the research itself.
- **Plain words.** "Use", not "leverage"; "about", not "approximately"; "start", not "commence".
- **Short sentences, active voice.** One idea per sentence. Name who does what.
- **Say what to do.** Every section should leave the reader knowing their next step, not only a fact.
- **Be honest about limits.** If the evidence is thin, say so. "Not measured" is a finding.

## Structure of a chapter

1. A `#` title that says what the chapter is about in plain words.
2. A one- or two-sentence summary as the first `>` block quote. It should answer the chapter's question on its own.
3. Sections with `##` headings that read as a list of what the chapter covers.
4. Live tables where the data is the point, introduced by a sentence that says what to look for.
5. An ending that points to the next step or the next chapter.

On GitHub, the build puts a plain copy of each live table under its embed line, so the evidence is there; still put the key facts in the prose, because the table is the evidence, not the argument.

## Terms

- Explain a term of art the first time a chapter uses it, in a clause: "LoRA (training a small set of added weights while the original model stays frozen)".
- Add any new term to the [glossary](../guide/16-glossary.md).
- Use the same word for the same thing everywhere: "native streaming", "time to first audio", "Hinglish", "mixed script".

## Numbers

- Give the number, its unit and where it came from: "51 ms to first audio on one CPU thread, per the model card".
- Say whose number it is when it is a claim: "its authors report", "the vendor claims".
- Round sensibly for prose (about 1,000 hours), but keep exact figures in the data.
- Write ranges with "to": 20 to 90 hours.
- Use thousands separators: 14,900.

## Copy rules (enforced by `check.py`)

- No em dashes. Use a comma, a colon or a new sentence.
- No arrows. Say "becomes", "then" or "to".
- No emoji.

## Things to avoid

- Hype: "revolutionary", "state of the art", "blazing fast".
- Hedging that says nothing: "it may potentially be possible that".
- Internal or temporary language: project phases, team names, "as discussed".
- Claims about people's identities or preferences that the sources do not support.

## Hindi and Hinglish examples

- Write Hindi in Devanagari, Hinglish in mixed script, and romanised examples only when the point is romanisation.
- Give a short gloss when the meaning matters: "aapka payment successful ho gaya hai" (your payment went through).
