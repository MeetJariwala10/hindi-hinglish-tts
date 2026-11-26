# Hinglish TTS input pipeline: romanized / mixed-script / Devanagari

Research date: 2026-09-25. Status markers: [VERIFIED] = checked against source or run locally; [UNVERIFIED] = from memory / not re-checked.
Test sentences:
- S1 "aapka order kal deliver ho jayega"
- S2 "mera payment fail ho gaya, please check karo"
- S3 "kya aap mujhe OTP 4821 bhej sakte ho?"
- S4 "thank you so much, aapka din accha ho"

## Part 1: Transliteration (romanized Hindi -> Devanagari)

## Part 2: Word-level language identification

## Part 3: Text normalisation (Hindi / Hinglish)

## Part 4: What LLMs emit for Hinglish; voice-agent framework guidance

## Part 5: Architecture options

## Recommendation

### 1a. Rule-based transliterators (tested locally) [VERIFIED, run 2026-09-25, Python 3.11, macOS arm64]
Packages: `indic-transliteration` (sanscript; MIT; https://github.com/indic-transliteration/indic_transliteration_py) and `aksharamukha` (AGPL-3.0 per upstream repo https://github.com/virtualvinodh/aksharamukha-python [licence UNVERIFIED this research pass]). Both pure-Python, pip-installable, sub-ms to ~1 ms per sentence (Aksharamukha first call ~13 ms warm-up).

Real outputs (roman -> Devanagari):
| Scheme | S1 "aapka order kal deliver ho jayega" | S4 "thank you so much, aapka din accha ho" |
|---|---|---|
| sanscript ITRANS | आप्क ओर्देर् कल् देलिवेर् हो जयेग (1.8 ms first call, then ~0.03 ms) | थन्क् योउ सो मुच्, आप्क दिन् अच्च हो |
| sanscript HK | अअप्क ओर्देर् कल् देलिवेर् हो जयेग | थन्क् योउ सो मुछ्, अअप्क दिन् अच्छ हो |
| aksharamukha RomanReadable | आप्क ओर्देर् कल् देलिवेर् हो जयेग | थण्क् योउ सो मुच्, आप्क दिण् अcच हो |
| aksharamukha autodetect | अअप्क ओर्देर् कल् देलिवेर् हो जयेग | थन्क् योउ सो मुछ्, अअप्क दिन् अच्छ हो |

S3 ITRANS: `क्य आप् मुझे Oट्P ४८२१ भेज् सक्ते हो?` (OTP mangled, digits converted to Devanagari numerals).
S2 ITRANS: `मेर पय्मेन्त् फ़ैल् हो गय, प्लेअसे चेच्क् करो`.

Verdict: these are scholarly schemes (ITRANS/HK/IAST) where "a" = schwa and "aa/A" = long a; casual WhatsApp spelling breaks them: final-a words get halant or wrong vowel ("aapka" -> आप्क, "jayega" -> जयेग), English words become gibberish (ओर्देर्, थन्क् योउ), no English-keeping. **Unusable as a front-end for casual Hinglish.** Useful only for (a) the REVERSE direction to create romanized training text, and (b) deterministic scheme conversion.

Reverse direction (Devanagari -> Roman), real outputs for "आपका ऑर्डर कल डिलीवर हो जाएगा":
- sanscript ITRANS: `ApakA ऑrDara kala DilIvara ho jAegA` (fails on ऑ, keeps inherent schwa "kala")
- aksharamukha RomanReadable: `aapakaa ord'ara kala d'ileevara ho jaaegaa` (readable but not WhatsApp-like: no schwa deletion, "aapakaa" not "aapka")
- aksharamukha ISO: `āpakā ôrḍara kala ḍilīvara hō jāēgā`
=> rule-based reverse gives "pedantic" romanization; real users write "aapka order kal deliver ho jayega". To synthesize realistic romanized training text you need schwa deletion + English back-mapping (English loanwords in Devanagari -> original English spelling), i.e. a learned model (IndicXlit en direction) or an LLM.

### 3a. indus-pocket-tts normaliser (inspected + run locally) [VERIFIED 2026-09-25]
Repo: https://huggingface.co/Indus-Labs/indus-pocket-tts (weights CC-BY-4.0, derivative of kyutai/pocket-tts; `speak.py`, `benchmark.py`, `normalizer/` MIT). Tree: `normalizer/{__init__.py, base_normalizer.py (2.3 KB), en_normalizer.py (20 KB), hi_normalizer.py (32 KB)}`, `speak.py`, `tokenizer.model` (4,000-token SentencePiece for Devanagari + Latin), `model.safetensors` (438 MB), one voice `voices/inaya.safetensors`.

**Input script convention (README, verbatim):** "Hindi words are expected in Devanagari; romanised Hindi ("aap kaise hain") is read as English." Training text = Devanagari Hindi + Latin English ("नमस्ते! आपका payment successful हो गया है।", "मैं आपको हमारे एजेंट से connect कर रही हूँ"). Note the corpus is itself inconsistent: some loanwords appear in Devanagari (ऑर्डर, एजेंट, शेयर) and some in Latin (payment, connect). So this is pipeline option (1) below: the model expects mixed script, and a romanized front-end is NOT included.

Pipeline in `speak.py`: `normalize(text) = HindiNormalizer("hi-IN").normalize(_spell_identifiers(text))`. Pure Python regex, no deps. Only the hi-IN normaliser is wired in (en_normalizer.py exists, reads numbers in Indian English "lakh", but speak.py never calls it, so English-only sentences also get Hindi numerals).

**How it decides digit-by-digit vs number (`_spell_identifiers`, verbatim comment):** "A number counts as an identifier when an ID word comes just before it, or when it is 5+ plain digits that are not an amount." ID words regex: `नंबर|नम्बर|नं.|संख्या|क्रमांक|आईडी|ओटीपी|पिन|कोड|खाता|अकाउंट|number|no.|id|otp|pin|code|account|a/c|ref`. Amount guards: preceded by `₹|rs|inr|रु` or followed by `रुपये|रुपए|rupees|rs|/-` -> read as quantity. Only 3+ digit runs are considered. Language of digits: env var `ID_DIGITS=hi` (default, "चार आठ दो एक") or `en` ("four eight two one"); README says Indian callers often say IDs in English but the model says Hindi digits more clearly. Everything else (amounts, dates, times, %, units) is always Hindi words. Devanagari numerals (०-९) are always read digit by digit.

Other rules in hi_normalizer.py: currency `₹|रु|Rs` + Indian comma grouping -> "रुपये <words>" (+ "और N पैसे"); integer->words up to 99 crore with lakh/crore and colloquial forms (1500 -> डेढ़ हज़ार, 2500 -> ढाई हज़ार, 150 -> डेढ़ सौ); decimals "दशमलव" + digits; DD/MM/YYYY dates with Hindi month names; HH:MM times -> "X बजकर Y मिनट" with सुबह/दोपहर/शाम/रात prefix; Indian mobile regex `(\+91)?[6-9]\d{9}` digit-by-digit; `%` -> प्रतिशत; °C/°F; units km/kg/cm/m/g/l/ml (Latin or Devanagari) -> Hindi unit names; acronyms from a fixed list (RBI GST UPI OTP KYC ATM PF ESI NPS PAN IFSC EMI SIP UIDAI) -> spaced letters "K Y C" (left in Latin for the model to letter-spell); email/URL verbalisation; ordinals 1st/2nd; alphanumeric codes `[A-Z]+\d+` spelled out; a few Devanagari->English swaps (प्रोजेक्ट -> project, प्रोडक्ट -> product).

Real runs (latency 0.02-0.07 ms per sentence):
- `आपका OTP 4821 है` -> `आपका O T P चार आठ दो एक है`
- `kya aap mujhe OTP 4821 bhej sakte ho?` -> `kya aap mujhe O T P चार आठ दो एक bhej sakte ho?` (romanized Hindi left untouched -> model would read it as English)
- `आपका ऑर्डर नंबर 78213 है` -> `आपका ऑर्डर नंबर सात आठ दो एक तीन है`
- `मेरा नंबर 9876543210 है` -> `... नौ आठ सात छः पाँच चार तीन दो एक शून्य है`
- `आपका order 2 दिन में 1500 रुपये` -> `आपका order दो दिन में डेढ़ हज़ार रुपये`
- `KYC और UPI 25% discount 5 kg` -> `K Y C और U P I पच्चीस प्रतिशत discount पाँच किलोग्राम`
- `call me at 4821` -> `call me at चार हज़ार आठ सौ इक्कीस` (English context, still Hindi; no ID word so read as a quantity)
- `आपकी EMI ₹2,800 है, 10/10/2026 को 3:30 PM पर कटेगी` -> `आपकी E M I रुपये दो हज़ार आठ सौ है, दसवाँ अक्टूबर दो हज़ार छब्बीस को रात तीन बजकर तीस मिनट PM पर कटेगी`
  Observed bugs: (a) currency comes out as "रुपये दो हज़ार आठ सौ" (symbol-first order), although the README claims `₹2,800 -> दो हज़ार आठ सौ रुपये`; (b) date day read as ordinal "दसवाँ"; (c) "3:30 PM" -> "रात ... PM" (wrong period word and leftover "PM"). So it is a reasonable starting point, but needs fixing for AM/PM and ₹ word order.

### 1b. Google Input Tools (unofficial public endpoint) [VERIFIED by live call 2026-09-25]
Endpoint: `https://inputtools.google.com/request?text=...&itc=hi-t-i0-und&num=N` (no key; undocumented, used by Google's input-tools demo page; no SLA, no published ToS for server use, so not safe for production). Closed source. The old "Google Transliteration API" (AJAX) was deprecated years ago [UNVERIFIED date].
Real outputs (whole sentence in one call, measured from macOS over home network):
- S1 -> `आपका आर्डर कल डिलीवर हो जायेगा` (475 ms first call)
- S2 -> `मेरा पेमेंट फ़ैल हो गया, प्लीज चेक करो` (174 ms)
- S3 -> `क्या आप मुझे ोटप ४८२१ भेज सकते हो?` (461 ms) -- "OTP" broken into an invalid string starting with a dangling matra; digits converted to Devanagari numerals
- S4 -> `थैंक यू सो मच, आपका दिन अच्छा हो` (178 ms)
Word-level top-3 (per-word calls, ~300-450 ms each): kya -> क्या; accha -> अच्छा; jayega -> जायेगा/जाएगा; fail -> फ़ैल/फैल/फाइल; please -> प्लीज.
Observations: handles WhatsApp spelling very well (kya, accha, jayega, mujhe all correct). It does NOT keep English in Latin: it phonetically Devanagari-izes English words, but into the *conventional Hindi spelling* (पेमेंट, डिलीवर, प्लीज, थैंक यू) rather than gibberish. For a TTS trained on all-Devanagari text this is actually acceptable; for a TTS trained on mixed script (indus-pocket-tts) it shifts English words to the "Hindi-accented loanword" pronunciation. Failures: acronyms (OTP -> ोटप), homographs (fail -> फ़ैल could be read as फैल "spread"), digits -> ४८२१. Network round trip (170-480 ms) makes it unusable in a live TTS path anyway.

### 1c. Commercial APIs (docs-verified; not called: no keys) 
**Sarvam Transliterate** [VERIFIED docs 2026-09-25, https://docs.sarvam.ai/api-reference/text/transliterate-text.md]. `POST https://api.sarvam.ai/transliterate`, fields `input`, `source_language_code` (`auto`, `en-IN`, `hi-IN`, ... 11 langs), `target_language_code`, `numerals_format` (`international`|`native`), `spoken_form` (bool; e.g. `मुझे कल 9:30am को appointment है` -> `मुझे कल सुबह साढ़े नौ बजे को अपॉइंटमेंट है`), `spoken_form_numerals_language` (`english`|`native`; `मेरे पास ₹200 है` -> `... टू हन्डर्ड रूपीस है` vs `... दो सौ रुपये है`). Docs example of code-mixed output keeps English in Latin: `मेरा phone number है: 9840950950`. Closed, paid, network hop. Note: its `spoken_form` example Devanagari-izes "appointment" -> अपॉइंटमेंट, so behaviour on English-keeping is input-dependent [UNVERIFIED live].
**Sarvam Bulbul v3 TTS docs, Known Limitations (verbatim):** "**Romanised Indic input degrades quality** | Transliterated input (e.g., `"Aapka order confirm ho gaya hai"`) significantly reduces output quality | Always use native script for Indic words (e.g., `"आपका order confirm हो गया है"`)". Also: "The target language code is primarily used by the pre-TTS text normalization model." (https://docs.sarvam.ai/api/getting-started/models/bulbul.md) => Sarvam's own production convention = mixed script (Devanagari Hindi + Latin English), same as indus-pocket-tts.

**Azure Translator transliterate** [VERIFIED docs + public languages endpoint 2026-09-25]. `POST https://api.cognitive.microsofttranslator.com/transliterate?api-version=3.0&language=hi&fromScript=Latn&toScript=Deva`; Hindi supports Deva<->Latn both ways (from `GET /languages?api-version=3.0&scope=transliteration`). Limits: 10 array elements, 1,000 chars per element, 5,000 total. Docs say nothing about code-mixed/English-keeping; output quality on casual spelling [UNVERIFIED, needs key]. Paid per character; network hop 50-200 ms typical [UNVERIFIED].

### 2a. Candidate models (docs-verified 2026-09-25 via HF/GitHub APIs)
| Model | Level | Labels | Licence | Size | Reported accuracy | Last update |
|---|---|---|---|---|---|---|
| **PhysicsWallahAI/muril-hinglish-lid** https://huggingface.co/PhysicsWallahAI/muril-hinglish-lid | word (token-cls), romanized Hinglish | HIN / ENG | Apache-2.0 | 237M (MuRIL-base, 12L) | gold held-out 0.9920 acc (108k tokens), contextual homographs 0.9861, false-Hindi on English-only text 0.02%; LinCE hi-en dev (2-class subset) 0.9643 acc | 2026-08-09 |
| l3cube-pune/hing-bert-lid https://huggingface.co/l3cube-pune/hing-bert-lid | word | EN / HI | CC-BY-4.0 | BERT-base 12L | see paper arXiv 2204.08398 (L3Cube-HingLID) [number not re-checked] | 2023-07 |
| sagorsarker/codeswitch-hineng-lid-lince https://huggingface.co/sagorsarker/codeswitch-hineng-lid-lince | word, LinCE 8-class | en, hin, ne, mixed, ambiguous, fw, other, unk | MIT | mBERT 12L | eval acc 0.9658, F1 0.870 (its eval_results.txt) | 2023-08 |
| AI4Bharat IndicLID https://github.com/AI4Bharat/IndicLID (paper arXiv 2305.15814) | **sentence**, not word | 47 classes incl. hin_Latn, hin_Deva, eng_Latn | repo has no SPDX licence in GitHub API [check repo] | FTR 357 MB fastText; BERT 1.1 GB | roman LID: FTR acc 0.71 (37k sent/s), BERT 0.80 (3 sent/s), ensemble 0.80 | pushed 2025-12 |
| LinCE benchmark https://ritual.uh.edu/lince/ ; GLUECoS (Microsoft, https://github.com/microsoft/GLUECoS) | benchmarks | LinCE lid_hineng: tweets with lang1/lang2/ne/other/... | -- | -- | -- | -- |

The muril-hinglish-lid card is the single most relevant source found: it is explicitly built as a **TTS front-end** ("Intended use: Preprocessing for text-to-speech; Transliteration pipelines") and says (verbatim): "a `HIN` label causes a word to be transliterated to Devanagari and pronounced with Hindi phonology. A mislabelled word is therefore **mispronounced**, not dropped." Its training labels were derived "by aligning Hinglish text to its Devanagari rewrite". Documented hard cases: `to` (तो vs English, 775 occurrences, lookup ceiling 56%, model 98.3%), `use` (उसे vs use, 78%), `main` (मैं vs main), `is` (इस vs is). Limitations (verbatim): chat shorthand `ur, u, h, k, b, r, g` is the largest out-of-domain error class; short homograph-dense English fragments ("Let me know so I can do it in the morning") hit 12.8% false-Hindi; named entities out of scope. Latency on card: 0.099 ms/word on A10 GPU. => This is evidence that at least one real Indian ed-tech company (PhysicsWallah) runs pipeline option (2) (LID -> transliterate Hindi words -> TTS).
Why IndicLID is not enough: it is sentence-level (tells you "this sentence is hin_Latn"), cannot say which words to keep in Latin.
Cheap non-neural baseline: an English wordlist + Hindi-romanized stoplist (hai, ka, ki, ke, ko, se, mein, nahi, kya, aap, ho, to...) gets most tokens but fails exactly on homographs (to, main, is, use, me, so, do, bhi/be) -- the muril card quantifies the ceiling (56% on "to").

### 2b. Word-level LID: local test results [VERIFIED, run 2026-09-25, macOS Apple Silicon CPU, torch 2.14, 4 threads, fp32, batch 1, first-sub-token labelling]
All three models got all four test sentences 100% right; latency ~14-20 ms per sentence on CPU (i.e. dominated by BERT-base forward pass, roughly constant for <30 words).
- muril-hinglish-lid: `aapka/HIN order/ENG kal/HIN deliver/ENG ho/HIN jayega/HIN` (19.8 ms first); `mera/HIN payment/ENG fail/ENG ho/HIN gaya/HIN please/ENG check/ENG karo/HIN`; `kya/HIN aap/HIN mujhe/HIN OTP/ENG 4821/ENG bhej/HIN sakte/HIN ho/HIN`; `thank/ENG you/ENG so/ENG much/ENG aapka/HIN din/HIN accha/HIN ho/HIN`.
- Homographs: `Main/HIN is/HIN question/ENG ka/HIN main/ENG point/ENG ...` -- muril and hing-bert-lid both correct; codeswitch-lince got the second `main` wrong (hin).
- `to/HIN aap kal aa rahe ho? Let/ENG me/ENG know/ENG so/ENG I/ENG can/ENG do/ENG ...` -- all three correct (long enough context).
- Chat shorthand (muril): `ok/ENG ur/HIN order/ENG h/ENG ready/ENG u/HIN can/ENG ...` -- 3 errors (ur, u should be ENG; h = "hai" should be HIN), exactly the failure class the card warns about. LLM output rarely uses this shorthand, so less relevant for a voice agent than for user-typed text.
- `mujhe use nahi karna, main use karta hu` -> use/ENG, main/HIN, use/ENG (first "use" is ambiguous: उसे or English "use"; the card reports 78% on "use").
- codeswitch-lince tags `4821` as `other` (useful: numbers routed to normaliser); the 2-class models force it into ENG/HIN, so strip digits/acronyms with regex before LID.
Model load (download) was slow: 140-200 s first time for hing-bert-lid / codeswitch (~700 MB-950 MB each); 0.3 s from cache.

### 1d. AI4Bharat IndicXlit (`ai4bharat-transliteration`) [VERIFIED, run locally 2026-09-25]
Links: https://github.com/AI4Bharat/IndicXlit (MIT, 142 stars, last push 2023-10-13), PyPI `ai4bharat-transliteration` 1.1.3 (MIT, last release 2022-09-14), paper arXiv 2205.03018, data: Aksharantar (26M word pairs, 20 langs, https://huggingface.co/datasets/ai4bharat/Aksharantar). ~11M-param transformer, fairseq; both directions (roman->Indic and Indic->roman). Word-level model; `translit_sentence` splits on spaces and returns top-1 per word.
**Install pain (real):** requires `fairseq==0.12.2`, which breaks on Python 3.11 (`ValueError: mutable default ... CommonConfig`); works on Python 3.10 + torch 2.2.2 + numpy<2. Its `urduhack` dependency pulls TensorFlow (crashed with Keras 3); I had to stub the import. Default `rescore=True` downloads word-probability dictionaries for all 21 languages (~3+ GB extracted; filled my disk) -- tests below are with `rescore=False`, beam 4. Model download en->indic 119 MB. Load 7.8 s.
Real outputs (Apple Silicon CPU, ~90-115 ms per sentence, beam 4):
- S1 -> `आपका आर्डर कल डिलिवर हो जाएगा` (94 ms)
- S2 -> `मेरा पेमेंट फैल हो गया, प्लीज चेक करो` (115 ms) -- "fail" -> फैल (= "spread"; wrong word)
- S3 -> `क्या आप मुझे ओटीपी ४८२१ भेज सकते हो?` (99 ms) -- OTP handled; digits become Devanagari numerals
- S4 -> `थांक यू सो मुच, आपका दिन अच्छ हो` (102 ms) -- English "thank"/"much" mangled; "accha" -> अच्छ (missing ा)
Word top-3: kya [क्या, क्य, कया]; hai [है, हाई, हाइ]; nahi [नही, नाही, नहि] (top-1 lacks anusvara, नहीं is standard); nahin [नहीं, ...]; acha [अचा, आचा, अछा] (wrong; अच्छा not in top-3); accha [अच्छ, अछा, अच्च]; order [आर्डर, ओर्डर, ऑर्डर]; payment [पेमेंट]; please [प्लीज]; OTP [ओटीपी].
Reverse (Devanagari -> roman, `src_script_type="indic"`, 90-100 ms): `आपका ऑर्डर कल डिलीवर हो जाएगा` -> `aapka order cull deliever hoe jaayega`; `क्या आप मुझे ओटीपी भेज सकते हो` -> `kyaa aap mujhe otp bhej sakate hoe`. More WhatsApp-like than rule-based (schwa deletion, "aapka", "order") but produces English-lookalike errors ("cull", "hoe", "deliever").
Verdict: handles casual spelling far better than rule-based, but (1) no concept of "keep English in Latin", it transliterates everything; (2) top-1 errors on very common words (accha, acha, nahi) without the rescoring dictionary; (3) old, fairseq-bound, awkward to deploy. Usable only behind a word-level LID and with a small override lexicon for the ~500 most frequent Hinglish words.

### 1e. Hybrid front-end prototype: muril-hinglish-lid + small override lexicon + IndicXlit [VERIFIED, run locally 2026-09-25]
Script: tokenize (letters / digits / punctuation), run LID on Latin words, skip ALL-CAPS tokens (acronyms) and digits, look up a 10-entry override lexicon (accha/acha -> अच्छा, nahi -> नहीं, hai -> है, main -> मैं, mein -> में, thik -> ठीक ...), else IndicXlit top-1 for HIN words; ENG words stay Latin. Apple Silicon CPU, 2 threads, per-word IndicXlit calls not batched.
- S1 `aapka order kal deliver ho jayega` -> `आपका order कल deliver हो जाएगा` (LID 17 ms + xlit 50 ms)
- S2 `mera payment fail ho gaya, please check karo` -> `मेरा payment fail हो गया, please check करो` (15 + 41 ms)
- S3 `kya aap mujhe OTP 4821 bhej sakte ho?` -> `क्या आप मुझे OTP 4821 भेज सकते हो?` (17 + 63 ms)
- S4 `thank you so much, aapka din accha ho` -> `thank you so much, आपका दिन अच्छा हो` (15 + 32 ms)
- `Main is question ka main point samajh nahi paya` -> `मैं इस question का main point समझ नहीं पाया` (16 + 40 ms)
All five exactly the Sarvam/indus mixed-script convention. Added latency ~50-80 ms per sentence on a laptop CPU; would drop to ~20-30 ms with batched xlit beam search, a word cache (Hinglish vocabulary is Zipfian: a 5-10k-word cache covers most LLM output), or GPU. OTP 4821 then goes to the number normaliser (Part 3).

### 3b. NVIDIA NeMo-text-processing (Hindi TN; hi_en only for ITN) [VERIFIED via GitHub tree + test files 2026-09-25; not run]
https://github.com/NVIDIA/NeMo-text-processing, Apache-2.0, 508 stars, pushed 2026-09-23, PyPI `nemo-text-processing` 1.2.0. WFST (pynini). **Install blocker on macOS:** `pynini==2.1.6.post1` ships only manylinux x86_64 wheels (checked PyPI), so mac needs conda-forge/OpenFST; Linux servers are fine. Not run here.
- Text normalisation (TN, written -> spoken) languages: ar de en es fr **hi** hu hy it ja ko pt ru rw sv vi zh. Hindi taggers: cardinal, date, decimal, electronic, fraction, measure, money, ordinal, punctuation, roman, serial, telephone, time, whitelist, word.
- Inverse TN (spoken -> written, for ASR) has **`hi_en`** (code-mixed Hindi-English) and `es_en`; there is **no hi_en TN** (so no code-mixed TN for TTS in NeMo).
- Input expected in Devanagari (tests are Devanagari sentences with Arabic or Devanagari digits). Examples from `tests/.../hi/data_text_normalization`: `₹111` -> `एक सौ ग्यारह रुपए`; `12:10:10` -> `बारह बजकर दस मिनट दस सेकंड`; `8:00` -> `आठ बजे`; `5जी` -> `पाँच जी`; `कोविड-19` -> `कोविड-उन्नीस`; `मेरा पिन कोड ११००२३ है` -> `... एक एक शून्य शून्य दो तीन है`; `भुगतान के लिए कार्ड के आखिरी अंक 1234 दर्ज करें` -> `... एक दो तीन चार ...`; `मेरा पुराना नंबर था 9157114007` -> `... शून्य नौ एक पाँच सात ...` (it inserts a spoken leading zero for 10-digit mobiles).
- **Digit-by-digit decision:** the telephone tagger is context-gated by keyword lists: `data/telephone/mobile_context.tsv` = नंबर, मोबाइल, फोन, कॉल; `credit_context.tsv` = नंबर, कार्ड, क्रेडिट; `pincode_context.tsv` = नंबर, पिन, कोड, पिनकोड; `landline_context.tsv` = नंबर, मोबाइल, फोन, लैंडलाइन, कॉल; plus shape rules (mobile starts 6-9 with 10 digits, +country code; landline STD code lengths; PIN 6 digits). Otherwise digits are cardinals in Hindi. OTP is not in any list (so "OTP 4821" would be read "चार हज़ार आठ सौ इक्कीस" unless you add ओटीपी/OTP to a context file) [inferred from the lists; not run]. Language: always Hindi words; no English-digit option.

### 3c. Other normalisers
- **WeTextProcessing** (https://github.com/wenet-e2e/WeTextProcessing, Apache-2.0, 826 stars, pushed 2026-07): TN/ITN only for Chinese, English, Japanese (tree: `tn/{chinese,english,japanese}`). **No Hindi.** [VERIFIED]
- **Kenpath/indic-text-normalization** (https://github.com/Kenpath/indic-text-normalization, Apache-2.0, 26 stars, pushed 2026-03-04): README: "an extension of NVIDIA NeMo Text Processing ... adding specialized language modules for 19 Indian languages" incl. Hindi and English (Indian); same WFST/pynini design; cardinal/ordinal/decimal/fraction/date/time/telephone/measure/money/electronic/roman/abbreviations/whitelist. Code-mixed handling not described [VERIFIED README; not run].
- **AI4Bharat/indic-numtowords** (https://github.com/AI4Bharat/indic-numtowords, MIT, pushed 2025-09-30): "A simple lightweight library for text normalization for Indian Languages" (numbers -> words) [description only; README fetch 404'd].
- **Sarvam** `spoken_form=true` on the transliterate API (hosted; see 1c) and Bulbul's internal "pre-TTS text normalization model" keyed by `target_language_code`; `spoken_form_numerals_language = english|native` is the only product found that exposes "numbers in English vs Hindi" as a switch [VERIFIED docs].
- **indus-pocket-tts** (3a): regex, `ID_DIGITS=hi|en` env var for identifiers only.

### 3d. How each decides "4821": Hindi vs English, digits vs number (summary)
| Tool | Digit-by-digit trigger | Language of digits |
|---|---|---|
| indus-pocket-tts | ID keyword immediately before (नंबर/ओटीपी/पिन/कोड/खाता/number/otp/pin/code/account/ref/...) OR >=5 bare digits not adjacent to ₹/रुपये; Indian mobile regex; Devanagari numerals always | Hindi by default; `ID_DIGITS=en` switches identifiers only |
| NeMo hi TN | Context keywords (नंबर, मोबाइल, फोन, कॉल, कार्ड, पिन, कोड) + shape (10-digit mobile, 6-digit PIN, landline) | Always Hindi |
| Sarvam | Model-based (opaque) | `spoken_form_numerals_language` english/native |
| Rule-based transliterators / Google / IndicXlit | none; they turn 4821 into ४८२१ (danger: indus then reads Devanagari digits one by one, NeMo reads as a cardinal) | n/a |
Practical rule for a Hinglish voice agent: decide at the LLM (tell it to write OTPs/IDs with spaces "4 8 2 1" or as words) or apply an indus-style keyword+length heuristic; choose digit language per sentence: if matrix language (majority LID label) is ENG -> English words, else Hindi; many Indian IVRs read OTPs in English even in Hindi calls (indus README: "which is how many Indian callers say them aloud").

## Part 4 findings: what LLMs emit, and what frameworks recommend

### 4a. Evidence on LLM script defaults
- **No vendor (OpenAI, Google, Anthropic, Meta) documents a default script for "reply in Hinglish".** [searched; nothing found] What is well established: the word "Hinglish" in a prompt, or a romanized user turn, strongly pulls models to romanized Latin output (WhatsApp-style), because that is how Hinglish appears on the web; a Devanagari user turn or "reply in Hindi" pulls to Devanagari, often formal/shuddh Hindi. Treat as practitioner consensus, not measured [UNVERIFIED as a benchmark].
- **Practitioner source, verbatim** (github.com/manojkumar69work-bit/Multi-lingual-Voice-Agents; LiveKit + Groq + Sarvam): "Hindi calls are Roman Hinglish — `Aapka budget kitna hai?` — because that is how urban callers actually speak, and because Devanagari pulls the LLM toward formal newsreader Hindi." and "Sarvam's docs say romanized Indic input degrades pronunciation ... If Roman does sound worse, the fix is a transliteration pass in front of the TTS call, not a change to what the LLM writes — the register depends on it staying Roman." Prompts "anchor the register with a worked example exchange rather than rules alone." => the register argument is the main reason teams keep LLM output romanized.
- **Sarvam-M** (24B, HF `sarvamai/sarvam-m`; per model card/blog as returned by search): training mix "40% English, 40% Indian languages in native scripts, 20% Indian languages in romanized script"; supports "native script, romanized, and code-mixed inputs". So Sarvam's own LLM is deliberately bilingual in script; output script follows the prompt [card quoted via search summary; not re-read].
- **Failure mode of LLM transliteration** (github.com/AdityaPainuli/clippings-vids issue #58, 2026-09-16, Gemini-backed romanizer): "a successful Gemini response can silently replace a Hindi word with an unrelated English word, an empty value, malformed output ... while still satisfying the existing length/alignment check" (example `["मैं","अच्छा"]` -> `["what","good"]`). => if an LLM is used as transliterator, validate per word (e.g. round-trip with IndicXlit / edit distance).
- **Sarvam STT has three output conventions** (docs.sarvam.ai building-for-india, "live output" for audio of "मुझे flight book करनी है"): `transcribe` -> `मुझे फ्लाइट बुक करनी है।`; `codemix` -> `मुझे flight बुक करनी है।`; `translit` -> `Mujhe flight book karni hai.` Note even Sarvam's "codemix" puts "book" in Devanagari: the Latin/Devanagari boundary for loanwords is fuzzy, which is why a TTS should tolerate both for loanwords.

### 4b. TTS / framework guidance (verbatim where possible)
- **Sarvam Bulbul v3** (docs.sarvam.ai/api/getting-started/building-for-india.md): "Pass code-mixed text directly. Mixed Hindi-English ("आपका OTP 4321 है। Please use it...") is spoken naturally; no need to romanize or split it." and "Normalize English words and numbers with `enable_preprocessing=true` when your text has lots of abbreviations or digits." Known Limitations table: "Romanised Indic input degrades quality ... Always use native script for Indic words (e.g., "आपका order confirm हो गया है")". Pronunciation dictionaries for "NEFT", "KYC", brand names.
- **Bolna** (bolna.ai/docs/customizations/multilingual-languages-support, via fetch summary): per-language prompt, voice and STT/TTS provider; "Write in native script rather than phonetic transliteration (Hindi example: नमस्ते, not "Namaste")"; "Match your TTS and transcription provider to the language".
- **Bolna community collections agent** (github.com/rajj28/bolna-collections-agent): "A prompt written for chat sounds wrong the instant it is spoken aloud — TTS reading 'Rs 4,200' is the giveaway."; design rules "25-word turns, no markdown, digit-by-digit reference numbers, amounts spoken as words." (i.e. normalisation pushed into the LLM prompt).
- **Pipecat** (`src/pipecat/utils/string.py`): sentence splitter for streaming TTS treats Devanagari danda `।` and `॥` as sentence ends (so Devanagari output streams correctly), and `_contains_letter` exists because "Some providers (notably Sarvam Bulbul) reject a per-token WebSocket frame that carries no allowed-language character, so such tokens must be merged into a neighbouring word" -- relevant for streaming digits/punctuation. No Hinglish script guidance found in Pipecat or LiveKit code (GitHub code search "hinglish": no hits in either repo).
- **LiveKit agents**: only Devanagari mention is in a third-party TTS plugin (`livekit-plugins-slng`); no transliteration utility [VERIFIED via gh code search].
- **Vapi**: Sarvam docs list "Run a Vapi agent on Saaras v3, Sarvam-105B, and Bulbul v3" (docs.sarvam.ai/llms.txt); no Vapi-side Hinglish script guidance found [not searched deeply].
- **Open-source Hinglish TTS doing pipeline (2)**: harrrshall/hinglish-tts (https://harrrshall.github.io/hinglish-tts/): "Accepts any script-mixed Hinglish input (Devanagari, Roman, mixed, or English with Indian names)"; converts Roman -> Devanagari with IndicXlit before IndicF5 ("If the model can't handle ASCII input, don't give it ASCII input"; `kal` -> `कल`, `office` -> `ऑफिस`), plus three hand lookup tables (4 Hindi function words, 36 English loanwords, 19 named entities); no retraining. Note this one Devanagari-izes English too (all-Devanagari convention), because IndicF5 was trained on Devanagari.
- **Using a transliteration pass in front of TTS is the documented pattern** in both the LiveKit/Sarvam repo above (proposed) and PhysicsWallah's muril-hinglish-lid card (built for it).

## Part 5 findings: architecture options (data + evidence)

### 5-data. What script do existing Hinglish speech corpora use? [VERIFIED via HF datasets-server first rows, 2026-09-25]
- **MUCS 2021 Hinglish** (mirror `dianavdavidson/MUCS-Hinglish`, CC-BY-4.0; Spoken-Tutorial lectures): mixed script, e.g. `दोस्तों bash में nested और multilevel if statement के spoken tutorial में आपका स्वागत है`. Same text appears in `agarwalayushi/hinglish` (CC-BY-4.0, tagged TTS+ASR, 100k-1M rows, with a `<hi-en>` tag prefix).
- **AI4Bharat IndicVoices (Hindi)**, as re-exported by `dianavdavidson/indic-voices-hinglish-nospeakeroverlap-spon`: the original "normalized" transcripts write English loanwords in Devanagari **with the English word in brackets**: `आज का समय बहुत ही डिजिटल [Digital] समय ... मोबाइल [Mobile] सबके हाथ में नहीं था`. The derived columns give three conventions of the **same audio for free**: all-Devanagari (`text`: `... डिजिटल ... मोबाइल ...`), mixed (`hinglish_mixed_scripts`: `... Digital समय ... Mobile सबके ...`), lowercase mixed. This is ready-made material for option (4) multi-convention augmentation. (IndicVoices licence: CC-BY-4.0 per AI4Bharat [UNVERIFIED this research pass].)
- **No sizeable public speech corpus with casual romanized-Hindi transcripts found** (HF search "romanized hindi": only text sets such as `sk-community/romanized_hindi` (MIT, text), `Abhishekcr448/Hinglish-Everyday-Conversations-1M` (MIT, text-generation)). So option (3) requires synthesising romanized transcripts from Devanagari: IndicXlit indic->en (tested: `आपका ऑर्डर कल डिलीवर हो जाएगा` -> `aapka order cull deliever hoe jaayega`, English-lookalike errors), Aksharamukha/sanscript (tested: pedantic `aapakaa ord'ara kala`), or an LLM (Gemini-based romanizer failure mode above). IndicXlit also released "Parallel native-roman train pairs" via IndicLID (`parallel_romanized_train_data.zip`) and Aksharantar sentence pairs (`transliteration-sentence-pairs.json`) which could train a better Devanagari->casual-roman model.
- Romanization is one-to-many (aapka/apka/aapaka; hai/h/he; nahi/nahin/nai) so a TTS trained on romanized text must see many spellings per word; a single deterministic romanizer gives one spelling per word and will not cover what the LLM emits.

### 1f. IndicTrans2 (translation, not transliteration)
https://github.com/AI4Bharat/IndicTrans2, MIT (code; model weights on HF under MIT per AI4Bharat [UNVERIFIED this research pass]), 475 stars, last push 2025-10-03. It **translates** meaning (en<->22 Indic, Indic<->Indic); it is not a script converter. Given romanized Hinglish it would treat it as (noisy) English and produce a formal Hindi translation (e.g. "order" -> आदेश/ऑर्डर unpredictably, "deliver" -> वितरित) -- changes the words the agent meant to say. Wrong tool for a TTS front-end; mentioned only to rule it out. ~200M (distilled) to 1B params, 100s of ms per sentence on CPU [UNVERIFIED].

### 5a. The four pipelines

**(1) LLM emits mixed script (Devanagari Hindi + Latin English); TTS trained on the same convention.**
- Who does it: Sarvam Bulbul v3 (docs: "Always use native script for Indic words (e.g., "आपका order confirm हो गया है")"); indus-pocket-tts ("Hindi words are expected in Devanagari; romanised Hindi ... is read as English"); public training data is already in this form (MUCS, IndicVoices mixed column).
- Pros: zero added latency; best pronunciation (Devanagari is phonemically unambiguous: vowel length, aspiration, nukta, schwa); English words keep English phonology; matches available corpora; danda `।` sentence splitting works in Pipecat.
- Cons: relies on the LLM obeying the script instruction on every token. Practitioners report Devanagari pulls the LLM toward formal "newsreader" Hindi (Multi-lingual-Voice-Agents README); drift mid-reply (switching to romanized after a romanized user turn) is common [practitioner reports, not measured]; costs ~2-3x more LLM tokens per Hindi word than Latin on most BPE tokenizers [UNVERIFIED for specific models], which adds TTFT/generation time. Still needs number normalisation.
- Latency added: 0 ms (+ normaliser <1 ms).

**(2) Accept any script; LID + transliteration + normaliser in front of TTS.**
- Who does it: PhysicsWallah (muril-hinglish-lid card: built for "Preprocessing for text-to-speech"); harrrshall/hinglish-tts (IndicXlit + lookup tables before IndicF5); proposed in manojkumar69work-bit/Multi-lingual-Voice-Agents ("the fix is a transliteration pass in front of the TTS call, not a change to what the LLM writes").
- Pros: LLM can write natural WhatsApp Hinglish (better register); robust to drift; TTS still sees one canonical convention; the same front-end also cleans user-facing text.
- Cons: added latency and a second model to serve; per-word errors are audible (card: "A mislabelled word is therefore **mispronounced**"); IndicXlit top-1 errors on frequent words (accha -> अच्छ, nahi -> नही) need an override lexicon; homographs (to/main/is/use) need context -- which works on full sentences but streaming TTS chunks are short (card: short fragments raise false-Hindi to 12.8%), so run the front-end on whole sentences/clauses, not tokens.
- Latency measured here (laptop CPU): LID 15-20 ms + xlit 30-60 ms per sentence; ~0.1 ms/word LID on GPU per card; with a word cache most words skip xlit. Realistic: 10-30 ms on a server GPU/CPU per sentence, added once per sentence (overlaps with LLM streaming of the next sentence).

**(3) Train the TTS directly on romanized Hinglish.**
- Who does it: no public TTS project found that trains on casual-romanized Hindi transcripts [searched HF datasets/models; none found]. Commercial English-first TTS (and indus/Sarvam when fed Latin) read romanized Hindi with English phonology.
- Data: none public at scale; must romanize Devanagari corpora. Tools: IndicXlit indic->en (casual-ish, errors like "cull", "hoe"), Aksharamukha/sanscript (pedantic "aapakaa"), LLM (hallucination risk), or the IndicLID parallel native-roman pairs to train a better romanizer.
- Pros: zero inference front-end; matches what LLMs naturally emit for "Hinglish".
- Cons: romanization is lossy and one-to-many (kal = कल "tomorrow/yesterday" fine, but "kam" = कम/काम, "bahar"/"baahar", "hai/h/he"); the model has to learn Hindi pronunciation from an ambiguous orthography, and English vs Hindi words are indistinguishable in script ("main", "to", "use") so it must learn LID implicitly; needs many spelling variants per word. Highest data/engineering cost, weakest pronunciation ceiling.
- Latency added: 0 ms.

**(4) Train on multiple conventions (same audio, 2-3 transcripts).**
- Transcript variants per clip: all-Devanagari (IndicVoices `text`), mixed (`hinglish_mixed_scripts`), and a romanized variant (generated with IndicXlit indic->en or an LLM, several spellings). IndicVoices' bracket annotation `मोबाइल [Mobile]` gives the first two for free.
- Who does it: no published TTS found that documents this explicitly [UNVERIFIED]; the IndicVoices-derived dataset above builds the columns, suggesting someone trains/evaluates across conventions. In ASR, Sarvam exposes transcribe/codemix/translit modes over the same audio (docs), i.e. same audio, three text conventions.
- Pros: TTS tolerates LLM drift (loanword in Devanagari or Latin both fine); cheap to add if the tokenizer covers both scripts (indus uses a 4k SentencePiece over Devanagari + Latin).
- Cons: romanized variant quality is only as good as the romanizer; risk of the model mixing phonologies (reading English words with Hindi phonology or vice versa); more tokenizer capacity needed; evaluation per convention.
- Latency added: 0 ms.

### 1g. LLM-based transliteration with small local LLMs [VERIFIED, run locally 2026-09-25, mlx-lm on Apple Silicon, 4-bit, greedy]
System prompt: "Rewrite the user's romanized Hinglish text for a Hindi text-to-speech engine. Write every Hindi word in Devanagari. Keep every English word, brand, acronym and number exactly as written in Latin script. Do not translate. Output only the rewritten sentence."
- **Qwen2.5-1.5B-Instruct-4bit** (Apache-2.0): S1 -> `आपका व्याख्या कल डैक्यूलेशन हो जायगेका` (1.8 s first call); S2 -> `मेरा निर्णय नहीं कराया, पLEASE डाकेकरी` (518 ms); S3 -> `क्या आप मैंने एप्ट डाउनलोड कर सकते हो?` (556 ms; OTP and 4821 lost, meaning changed); S4 -> `धीरे-धीरे आपका दिन अच्छा हो` (456 ms). Hallucinated/translated words in every sentence.
- **gemma-3-1b-it-4bit** (Gemma licence): S1 -> `अपाका आपka order kal deliver ho jayega.`; S2 -> `मेराPaymentfailho gaya, कृपयाजांचकरहो।` (translated "please check" to कृपया जांच); S3 unchanged romanized; S4 -> `धन्यवाद, आपका दिन अच्छा हो।` (translated "thank you so much"); plus runaway `<end_of_turn>` spam (stop-token handling in mlx-lm for this chat template). 600-1400 ms each.
Verdict: 1-2B LLMs are **unusable** for this task (semantic substitution, translation instead of transliteration, dropped OTP digits) and 0.5-1.8 s per sentence on a laptop is far too slow for a live TTS path. Matches the Gemini failure mode reported in clippings-vids #58. A frontier LLM can do it well but that is a second LLM call (100s of ms) -- better to make the *first* LLM emit the right script (pipeline 1).

## Recommendation (written on 2026-09-25 from the verified findings above, after the search part of this pass ended)

**Pipeline: option (1) as the default, option (2) as the safety net, TTS trained on mixed script (A), with option (4) augmentation where free.**

1. **LLM prompt:** ask for Hindi in Devanagari and English words in Latin, with a worked example exchange (practitioner guidance: examples anchor the register better than rules). Ask the LLM to write IDs/OTPs spaced ("4 8 2 1") and keep amounts as digits for the normaliser. Added latency: 0 ms.
2. **Front-end safety net (runs per sentence or clause, never per token):**
   - Regex-split tokens; pass ALL-CAPS acronyms and digits straight through (they go to the normaliser).
   - Word-level LID on remaining Latin-script words with **PhysicsWallahAI/muril-hinglish-lid** (Apache-2.0; 0.992 held-out accuracy; all four test sentences and the main/is/to homographs correct here; 15-20 ms per sentence on CPU).
   - HIN words: override lexicon for the top ~500 Hinglish words first (fixes IndicXlit top-1 errors such as accha to अच्छ, nahi to नही), then **IndicXlit** with a word cache; ENG words stay Latin.
   - Measured end-to-end here: 50-80 ms per sentence on a laptop CPU with unbatched IndicXlit; expected ~10-30 ms per sentence on a server with batching, cache and GPU (estimate, not measured). Runs once per sentence, overlapping with LLM generation of the next sentence.
3. **Normaliser:** start from the indus-pocket-tts `hi_normalizer.py` (MIT, regex, <0.1 ms): ID keyword + length rule for digit-by-digit reading, `ID_DIGITS=hi|en` switch, lakh/crore, dates, times, units, acronym spelling. Fix its two observed bugs first: ₹ word order ("रुपये दो हज़ार आठ सौ" should be "दो हज़ार आठ सौ रुपये") and AM/PM handling ("3:30 PM" came out as "रात ... PM"). Add OTP to the ID keywords if you use NeMo (its telephone contexts lack it). NeMo hi TN is the richer WFST option on Linux (pynini has no macOS wheels). Choose digit language per sentence: majority-ENG sentence to English digits, else Hindi (or follow the product's IVR convention).
4. **TTS:** trained on convention A text (see hinglish-practice.md), optionally with an extra transcript per clip in all-Devanagari (IndicVoices gives it for free) so loanwords in either script are read correctly.

**Do not use in the live path:** rule-based transliterators (sanscript, Aksharamukha: mangle casual spelling and English), Google Input Tools (unofficial, 170-480 ms network, breaks acronyms), small local LLMs as transliterators (hallucinate and translate, 0.5-1.8 s), IndicTrans2 (translates, changes words).

**Open risks to test before production:** chat shorthand (ur, u, h) if user text is ever spoken back; LID on short fragments (12.8% false-Hindi on the card); IndicXlit deployment (fairseq, Python 3.10 pin): consider retraining a small romanized-to-Devanagari model on Aksharantar or exporting IndicXlit to ONNX.
