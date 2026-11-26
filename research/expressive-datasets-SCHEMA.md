# Expressive TTS datasets: record format

Research pass started 19 Nov 2026. Goal: every open, gated or request-only speech dataset usable to train or
fine-tune a **highly expressive, high-quality** TTS for **Hindi, English (global, Indian English, Indian-accented
English) and Hindi-English code-mixing (Hinglish)**. Expressive means natural variation in the voice itself
(prosody, intonation, pace, energy, conversational life, acted delivery), not emotion tags.

Each agent appends one JSON object per line to its own file (`expressive-datasets-<area>.jsonl`), as soon as a
dataset is verified. The last line for a given `name` wins, so a correction is a new line.

## Fields

| Field | Type | Meaning |
|---|---|---|
| `name` | string | Dataset name as its owner writes it |
| `aka` | string | Other names, repo ids, mirrors |
| `org` | string | Who released it |
| `url` | string | The main page (HF dataset page, official site, or paper) |
| `links` | object | Any of `hf`, `github`, `paper`, `site`, `download`, `form` (request or licence form), `mirror` |
| `langs` | array | ISO codes or names: `hi`, `en`, `hinglish`, plus any others it contains |
| `hindi` | `yes` / `part` / `no` | Hindi speech present (part = a subset of a multilingual set) |
| `english` | `global` / `indian` / `indian-accented` / `mixed` / `no` | What English it has. `indian` = Indian English speakers; `indian-accented` = Indian speakers reading or speaking English as L2 |
| `hinglish` | `yes` / `part` / `no` | Natural Hindi-English code-mixed utterances present |
| `script` | string | Transcript script(s): Devanagari, Latin, mixed, romanized Hindi, IPA, none |
| `hours` | number or string | Total hours (Hindi or relevant subset in `hours_note`) |
| `hours_note` | string | e.g. "Hindi subset 120 h of 10k h" |
| `speakers` | number or string | Speaker count |
| `sample_rate` | string | e.g. "48 kHz" or "16 kHz (8 kHz phone)" |
| `recording` | string | studio / clean read (home mic) / audiobook / podcast / broadcast / YouTube in-the-wild / telephone / crowdsourced phone / acted / conversational dyadic / synthetic |
| `style` | string | read / acted emotional / conversational / spontaneous / storytelling / audiobook / news / whispered / singing / mixed |
| `expressiveness` | `high` / `medium` / `low` | How much natural prosodic variation the audio has |
| `expressive_notes` | string | Why: e.g. "improvised dyadic dialogues", "flat news reading" |
| `quality` | `A` / `B` / `C` / `D` | A = studio, TTS-grade, clean, consistent. B = clean read speech, good mics, light noise. C = in-the-wild or crowd audio that needs filtering or enhancement before TTS use. D = ASR-grade only (phone, heavy noise, 8 kHz) |
| `quality_notes` | string | SNR, DNSMOS, enhancement applied, background music, overlap |
| `transcript` | string | human verified / human / ASR / ASR then corrected / none |
| `annotations` | string | speaker id, gender, age, emotion labels, style captions, prosody, alignment, punctuation, disfluency marks |
| `access` | `open` / `gated-click` / `request` / `licence-sign` / `paid` / `link-list` / `unavailable` | open = direct download; gated-click = HF accept terms; request = form or email approval; licence-sign = signed agreement (LDC, ELRA, TDIL); link-list = only URLs or IDs, you download and process; unavailable = announced but not released |
| `access_notes` | string | What exactly you must do |
| `licence` | string | Exact licence string |
| `commercial` | `yes` / `no` / `unclear` | Allowed in a product |
| `year` | number | Release year |
| `updated` | string | Last update seen (YYYY-MM-DD) |
| `used_by` | string | TTS models or papers trained on it |
| `tts_fit` | string | One line: what it is good for in this project |
| `verified` | string | Where the facts were checked, e.g. "HF card + API 2026-11-19" |
| `found_via` | string | The search query or path that found it |

Missing facts stay out or are `""`. Never guess a number: write what the source says, and say so in a note.
