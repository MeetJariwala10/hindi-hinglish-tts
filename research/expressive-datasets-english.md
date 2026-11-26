# Expressive TTS datasets: English (global, Indian English, Indian-accented English)

Research pass started 2026-11-19. Records: `expressive-datasets-english.jsonl` (format: `expressive-datasets-SCHEMA.md`).
Scope: datasets to train or fine-tune a highly expressive, high-quality English TTS (global English, Indian English,
Indian-accented English); Hinglish and Indian-English data recorded when met. Hindi-only data is out of scope.
Method: every record checked against its own card, paper or official page on 2026-11-19 (HF API + raw README via curl
without token; WebFetch/WebSearch for papers, LDC, ELRA, OpenSLR, GitHub, vendor pages). No audio downloaded.

## Query log
(Format: `where | query | what it found`.)

- HF API | search `expressive`, `podcast`, `conversational`, `spontaneous` (audio-modality filter) | 25/371/393/32 ids; mostly small personal uploads. Leads kept: FreedomIntelligence/ExpressiveSpeech, AbstractTTS/PODCAST, ylacombe/podcast_fillers_processed, YuKuanFu/Podcast_Dialogue, SALT-NLP/spotify_podcast_ASR, InfoBayAI English podcast sample, laion NotebookLM podcasts (synthetic), AdoCleanCode/msp-podcast_mfa (gated mirror of MSP-Podcast).
- Web (Edinburgh DataShare 10283/3443) | VCTK 0.92 | 110 speakers, 48 kHz, DPA+MKH 800. Indian speaker ids not listed on page (speaker-info.txt not fetched).
- OpenSLR 109 / 60 / 141 / 94 | Hi-Fi TTS, LibriTTS, LibriTTS-R, MLS | stats verified; MLS page defers stats to paper.
- keithito.com | LJ Speech 1.1 | 13,100 clips, 23:55:17, 22.05 kHz, public domain.
- HF API + WebFetch gated page | amphion/Emilia-Dataset | README raw is 401 (gated); WebFetch of page gave hours table (Emilia 101.7k / Emilia-YODAS 113.9k / English 46.8k + 92.2k).
- GitHub Amphion preprocessors/Emilia | Emilia-Pipe | 24 kHz MP3 output, DNSMOS P.835 score per segment.
- arXiv API id_list | LibriTTS, LibriTTS-R, Expresso, Emilia x2, Libriheavy, MLS, YODAS, Libri-Light, GigaSpeech, VoxPopuli, People's Speech | abstracts read.
- GitHub k2-fsa/libriheavy | subset table (large 50,794 h / 6,736 spk), 16 kHz manifests.
- HF espnet/yodas (WebFetch) | per-shard hours; English 29.2k h manual + 140.7k h auto (my sums).
- GitHub SpeechColab/GigaSpeech + HF gated page | access = HF accept + Google Form; non-commercial terms.
- HF kensho/spgispeech gated page | 5,000 h, ~50k speakers, Kensho terms (non-commercial). datasets.kensho.com now redirects to kensho.com (dead end for direct page).
- HF search `sidon` | sarulab-speech yodas2_sidon / mls_sidon / commonvoice22_sidon (+ community derivatives, e.g. MoonquakeMedia/hifitts2-sidon-hybrid, Scicom-intl *-Sidon-HQ: not recorded, derivative re-uploads).
- HF search `LEMAS` + arXiv 2601.04233 HTML | English 25,347.9 h from GigaSpeech+Emilia+MLS; no enhancement.
- WebSearch `Mozilla Common Voice English Data Collective 2026 ... India and South Asia` | Data Collective pages are JS-only (WebFetch gets "Loading dataset..."). DEAD END for page; used GitHub common-voice/cv-dataset release JSONs instead (cv-corpus-27.0-2026-09-11, sps-corpus-5.0-2026-09-11). Code-switching modality: alpha, no release yet.
- HF mozilla-foundation/common_voice_17_0 | README: since Oct 2025 CV only on Mozilla Data Collective (HF copies emptied). DEAD END on HF.
- HF search `VoxBox`, `WorldSpeech`, `svarah`, `GLOBE`; author:parler-tts, ylacombe, MushanW, ai4b-hf | VoxBox (GitHub lists 22 English sub-corpora), WorldSpeech (no en_in config; en_pk 8.5 h), Svarah, GLOBE V1/V2/V3, GLOBE-annotated, ESLTTS (new: Hindi-L1 speakers), Parler annotated sets; leads: ylacombe/english_dialects, ylacombe/emns, ylacombe/jenny-tts-6h.
- GitHub line/LibriTTS-P | human speaker prompts + synthetic style prompts, CC BY 4.0.
- WebFetch GitHub CREMA-D, Zenodo 1188976 (RAVDESS), GitHub HLTSingapore ESD, GitHub numediart EmoV-DB (+LICENSE.md), OpenSLR 115/136, Borealis TESS, GitHub uniBruce/Mead, Kaggle API tli725/jl-corpus | verified. DEAD ENDS: MEAD project page wywu.github.io returns 404; SAVEE host kahlan.eps.surrey.ac.uk has a TLS certificate mismatch (used WebSearch summary of cvssp.org/savee instead); sail.usc.edu (IEMOCAP) certificate rejected by fetcher (used WebSearch summary of SAIL pages).
- WebSearch `MSP-Podcast corpus release ... licence` + arXiv 2509.09791 HTML | MSP-Podcast 2.0 final release: 409 h, 267,905 turns, 3,641 speakers, 16 kHz. ecs.utdallas.edu MSP pages redirect to engineering.utdallas.edu (dead link).
- WebSearch `MSP-IMPROV ... academic license` | 12 actors, academic licence, hours disputed between sources.
- GitHub declare-lab/MELD + arXiv | MELD verified.
- HF search `NaturalVoices`, `open yap`, `seamless-interaction`, author:betterup, author:otoearth, `full-duplex`, `call center` | NaturalVoices (JHU-SmileLab), Open Yap 1K, Seamless Interaction, CANDOR v1.1 (betterup gated manual), otoSpeech family, AppTek. `full-duplex`/`call center` also surface many Nexdata / InfoBayAI / AxonData / UniDataPro vendor samples (vendor list handled separately).
- WebFetch EARS GitHub, DailyTalk GitHub + paper PDF (pdftotext), NaturalVoices GitHub, BetterUp blog (2026-11-12: CANDOR v1.1 licence now allows commercial use).
- LDC catalog pages LDC2004S13, LDC2005S13, LDC97S62, LDC97S42, LDC2013S03, LDC2007S08, LDC2008S05, LDC2022S03 | verified. WebSearch `LDC catalog "Indian English" speech corpus telephone conversational` | no dedicated LDC Indian-English conversational corpus; found NIST LRE 2005 (Indian English dev set), LDC2018S06 (LRE 2011 incl. English (Indian), not opened), ELRA-S0456 (Indian English mobile, vendor), Shaip Indian English.
- UCSB SBCSAE page, AMI corpus page, Buckeye page | verified.
- HF search `nptel`, `indian english`, `indian accent`, `indian-english`, `indian_english`, `hinglish`, `code-switch`, `mucs` | ai4bharat/NPTEL (gated), many cardless personal uploads (skbose/indian-english-nptel-v0, krishan23/indian_english, theothertom/indian_english_*, ar17to/orpheus_tts_english_indian_*, En1gma02/indian_accent_english, commonvoice-indian_accent copies): NOT recorded (no card, no provenance or licence). warisqr007/GAPS-nptel (accent-conversion triplets, stats TBD): not recorded. auraCodes/indian-english-hindi-tts-60min (37.7 min Indian English, assignment set): not recorded, too small. HumynLabs/*-customersupport-hinglish-audio: one fixed sentence spoken by all participants, not recorded.
- GitHub AI4Bharat/NPTEL2020 | 15,700 h, 6.25M chunks, subtitles from NPTEL-HRD YouTube.
- IITM IndicTTS database + statistics pages | TIMEOUT twice (WebFetch 60 s and curl). Used WebSearch summary + SPRINGLab HF mirrors (IndicTTS-English 151,640 utt; IndicTTS-Hindi card states 13 languages, 48 kHz, IITM licence) + arXiv 2410.14197 (IndicTTS23, 22 langs, 10 h English per speaker, 'available soon').
- WebSearch `aikosh.indiaai.gov.in indictts English` | AIKosh (IndiaAI) hosts IndicTTS Phase 3 native-language sets (CC BY 4.0) and a tiny Indian-English dysarthric set; no English IndicTTS set found.
- festvox.org/cmu_indic | ECONNREFUSED (DEAD END); WebSearch found only Lhotse recipe listing; CMU Indic Indian-English voice not verified, not recorded.
- TAMU L2-ARCTIC page | Hindi L1 speakers ASI, RRBI, SVBI, TNI confirmed.
- accentdb.org, accent.gmu.edu, GitHub iiscleap/NISP-Dataset (Shareef-Ahmed path 404) | verified.
- WebSearch `Indic TIMIT Indian English speech corpus SPIRE` | Indic TIMIT (paper PDF), SPIRE-SIES (arXiv 2312.00698: 170.83 h spontaneous Indian English, request form). New finds.
- HF search `edacc`, `earnings22` | EdAcc (Indian English accent label present, Hindi-L1 speakers), Earnings-22 (India not confirmed).
- HF API file listing ai4bharat/Rasa, ai4bharat/indicvoices_r, ai4bharat/IndicVoices | no English folder in any: DEAD END for English.
- OpenSLR 104 (MUCS 2021 subtask 2) | Hindi-English 89.86 h train + 5.18 h test, spoken tutorials, CC BY-SA 4.0.
- HF API amphion/Emilia-NV, xunyi/SMIIP-NV, maimai11/MNV_17, shawnpi/SynParaSpeech | all tagged zh only: Chinese nonverbal sets, DEAD END for English (not recorded).
- HF search `speechcraft`, `textrolspeech` (0 hits) -> WebSearch + arXiv HTML + GitHub thuhcsi/SpeechCraft, jishengpeng/TextrolSpeech, sall-e.github.io | verified.
- HF ai4bharat/SpeechArenaBench (no English), ai4bharat/MANGO (English MUSHRA splits) | verified.
- HF yhaha/EmoVoice-DB (GPT-4o-audio synthetic), yfyeung/FCaps (47k h captions), FreedomIntelligence/ExpressiveSpeech, walkerhyf/NCSSD (gated, WebFetch), yhytoto12/behavior-sd (TTS-rendered dialogues) | verified. y-ren16/OVSpeech built on Insects/ContextSpeech (language not stated on card): not recorded.
- HF search `spokenwoz` | only community mirrors (ssz1111, pirxus); original SpokenWOZ to be checked on its site.
- HF author:laion (705 ids) | Emolia (Emilia + emotion annotations; CC BY tag over NC source), LAION TTS Annotated v1 (283,681 h), LAION's Got Talent (GPT-4o voices), voice-acting-data (synthetic). Many 'Humaneness' demo/eval repos skipped (model listening sets).
- HF author:sesame, kyutai, nari-labs, collabora, amphion, mythicinfinity, blabble-io | no new English speech corpora beyond those recorded (orgs publish models/eval sets).
- CSTR Blizzard pages (2011 Lessac, 2013 Lessac, 2017 Usborne, index) | verified; 2016 page returns 403; data index lists 2008-2010 'roger'/'rjs' as no longer downloadable.
- festvox.org/cmu_arctic | ECONNREFUSED (DEAD END); CMU ARCTIC not recorded.
- GitHub dioco-group/jenny-tts-dataset | verified (commercial with attribution).
- OpenSLR resources.php scan | leads: SLR70 Nigerian English, SLR83 UK/Ireland dialects, SLR144 SlideSpeech, SLR150 CHiME-6, SLR152 Pragmatic Similarity, SLR45 Free ST American English. No Indian-English set on OpenSLR (Google crowdsourced Indian sets are native-language only).
- OpenSLR 51 (TED-LIUM 3) | 'Resource not found' on 2026-11-19 and absent from resources list; HF LIUM/tedlium API returns nothing; LIUM page 403. Facts from TFDS catalog. Marked unavailable.
- VGG VoxCeleb page | verified; audio by request, URLs+timestamps public.
- arXiv API search_query `all:"expressive speech dataset"`, `all:"conversational speech dataset"`, `all:"podcast" AND all:"speech dataset"`, `all:"spontaneous speech" AND all:"text-to-speech" AND all:dataset`, `all:"Indian English" AND all:speech AND all:corpus`, nonverbal synthesis | new: OleSpeech-IV (2509.04702), MLC-SLM challenge (2509.13785; 100 h Indian-English conversation, participants only), open full-duplex dual-track sets (2509.04093 -> MagicHub English 5 h), PAREDA (2605.17860; Indian-English accent NLP discussions, no data link on abs page: not recorded), IIITH-TISA (stammer corpus: not recorded).
- HF search `olespeech`, `mlc-slm`, `pareda` (0) | OleSpeech-IV-2025-EN-AR-100 (gated, DUA), bsmu/MLC-SLM-Eval (labels only), Nexdata MLC-SLM sample (vendor).
- MagicHub dataset listing | JS-rendered, no entries visible; WebSearch found only Mandarin RAMC and surfaced CASPER (JHU, HF manual gate, includes 6 Indian-English speakers).
- HF AbstractTTS/PODCAST, YuKuanFu/Podcast_Dialogue, SALT-NLP/spotify_podcast_ASR | no card / gated without card: NOT recorded.
- WebSearch `Spotify Podcast Dataset ... no longer available` + DNS | podcastsdataset.byspotify.com ENOTFOUND; recorded as unavailable. SPoRC (blitt/SPoRC) found as the live alternative (mp3 URL link list).
- HF MLCommons/unsupervised_peoples_speech, nvidia/Granary | recorded.
- HF author:nvidia, google, facebook, speechcolab, OpenSound, sarulab-speech, TTS-AGI | speechcolab/gigaspeech3 is Arabic only (not English: dead end); google/svq (short spoken questions, 26 locales; Indian-English locale not confirmable via datasets-server: not recorded); OpenSound CapSpeech audio repos (covered by CapSpeech record); TTS-AGI re-encodings (emilia-yodas, commonvoice22-sidon-dacvae, mls-enhanced-dacvae) are derivatives, not recorded separately.
- Vendor pass: WebSearch `Nexdata Indian English speech dataset hours conversational mobile phone`, `site:nexdata.ai "Indian English"`, `Appen data catalog English India ...`, `Speechocean (Dataocean AI) Indian English ...`, `defined.ai datasets Indian English call center ...`; pages opened: nexdata.ai/datasets/1175, ELRA-S0456, shaip.com Indian English catalogue, appen ENI_ASR001/002/003, dataoceanai King-ASR-071, HF DataoceanAI King-ASR-631 card, defined.ai Indian English Podcasts. Nexdata's old HF org (Nexdata/...) no longer resolves (API: not found); Nexdata-AI / Nexdata-kr orgs hold other-language samples only. Macgence also sells Indian English call-centre sets (200 h, 150 h): not recorded (vendor cap / low relevance).
- Side finds from vendor searches: Mendeley 'Indian English Speech Emotion Dataset' (CC BY 4.0) recorded; Zenodo NPTEL2020 records (CC BY 4.0) used to fix NPTEL2020 licence.
- HF ARTPARK-IISc/Vaani (gated, WebFetch) | ~31,278 h image-prompted speech; English is a labelled language inside district subsets; recorded.
- GitHub YuanGongND/vocalsound, spokenwoz.github.io, Zenodo API 4660670 (DAPS), arXiv 2106.08468 (RyanSpeech; Kaggle API returned nothing), LDC96S46 (CALLFRIEND), LDC2004S02 (ICSI), AVSpeech page | recorded.
- WebSearch `Laughterscape laughter dataset ...` -> Takamichi lab page | Laughterscape is a 6.04 h JAPANESE laughter corpus: DEAD END for English (not recorded).
- arXiv `ti:StoryTTS` | StoryTTS is Mandarin storytelling (61 h): DEAD END for English. arXiv whisper search -> WhispEar 'wEar' corpus: real part Chinese only, English part synthetic pseudo-whisper: not recorded.
- Model cards / pages for training data: kyutai/tts-1.6b-en_fr, bosonai/higgs-audio-v2, HKUSTAudio/Llasa-3B, SWivid/F5-TTS (dataset tag amphion/Emilia-Dataset), parler-tts-large-v1, sesame.com research post, canopyai/Orpheus-TTS GitHub, resemble-ai/chatterbox GitHub, microsoft/VibeVoice-1.5B, fnlp/MOSS-TTSD-v0.5, nari-labs/Dia-1.6B, FunAudioLLM/CosyVoice2-0.5B | see 'Training data behind expressive English TTS models' below.

## Training data behind expressive English TTS models (checked 2026-11-19)
| Model | What its card/page says about data | Usable open equivalent |
|---|---|---|
| Sesame CSM | "approximately one million hours of predominantly English audio", publicly available, transcribed/diarized/segmented by Sesame; sources not named (sesame.com research post) | Emilia-YODAS, YODAS2-Sidon, Unsupervised People's Speech, SPoRC links |
| Kyutai TTS 1.6B en/fr | pretraining on "2.5 million hours of publicly available audio content", whisper-timestamped synthetic transcripts (HF card) | same as above |
| Higgs Audio v2 (Boson AI) | "over 10 million hours of audio data" (HF card); sources not named | - |
| Orpheus 3B (Canopy Labs) | pretrained on "100k+ hours of English speech data" (GitHub); sources not named | - |
| Llasa (HKUST) | "250,000 hours of Chinese-English speech data" (HF card) | Libriheavy, Emilia, MLS |
| F5-TTS | HF card dataset tag: amphion/Emilia-Dataset | Emilia (NC) |
| Parler-TTS Large v1 | "45K hours" = MLS English + LibriTTS-R with Data-Speech captions (HF card) | parler-tts annotated sets |
| Chatterbox, VibeVoice, MOSS-TTSD, Dia, CosyVoice 2 | no training-data statement found on the cards/README checked | - |

## Summary (2026-11-20)

`expressive-datasets-english.jsonl` holds **143 records**: 142 contain English and 1 is a non-English item from the project list (SpeechArenaBench, kept so the list is complete). Every record names its source in `verified`. Where a fact came only from a search-engine summary because the page itself could not be reached, `verified` says so (IEMOCAP, SAVEE, MSP-IMPROV licence, IndicTTS database page, RyanSpeech licence).

### Counts (142 English records)
| Access | n |  | Quality | n |  | English kind | n |
|---|---|---|---|---|---|---|---|
| open | 70 | | A (studio, TTS-grade) | 16 | | global | 86 |
| gated-click | 16 | | B (clean read / clean) | 42 | | mixed (multi-accent, incl. some Indian) | 30 |
| request | 14 | | C (in-the-wild, needs filtering) | 66 | | indian | 18 |
| licence-sign (LDC, CSTR, MSP) | 15 | | D (ASR-grade, phone) | 18 | | indian-accented | 8 |
| link-list | 12 | | | | | | |
| paid (vendors, max 5 each) | 11 | | | | | | |
| unavailable | 4 | | | | | | |

Expressiveness: high 65, medium 50, low 27. Commercial use: yes 66, no 42, unclear 34.
The 'mixed' group holds Indian slices in EdAcc (Indian English + Hindi-L1), AppTek (en-IN ~8-11 h), ESLTTS and L2-ARCTIC (Hindi-L1 voices), CASPER, MLC-SLM (100 h Indian, restricted), Common Voice/GLOBE (accent tags), VoxCeleb.

### 10 best for expressive global English TTS
1. **Expresso** (Meta): 40 h, 4 voices, 48 kHz studio, 26 improvised styles plus read styles. A / high. CC BY-NC.
2. **EARS** (Meta/UHH): 100 h, 107 speakers, anechoic 48 kHz, whisper to yell, 22 emotions, freeform monologues. A / high. CC BY-NC.
3. **Open Yap 1K**: 1,000 h of 48 kHz dual-channel friends-and-family conversation with laughter and overlap. Free for commercial use under a data use agreement (request). B / high.
4. **CANDOR v1.1** (BetterUp): 850+ h of natural dyadic video calls. Since Nov 2026 the licence allows commercial use (request). C / high.
5. **Seamless Interaction** (Meta): 4,000+ h of face-to-face dyads, 48 kHz with separate channels, improvised and naturalistic. B / high. CC BY-NC.
6. **Emilia-YODAS / YODAS2-Sidon**: 92.2k h of English in-the-wild spontaneous speech, CC BY. The Sidon-restored 24 kHz copy is the cleanest open commercial-safe pool. Original Emilia (46.8k h English) is NC. C/B / high.
7. **NaturalVoices**: 5,049 h of spontaneous podcast speech with emotion and quality annotations (870 h curated VC subset). C / high. Per-episode audio licences need checking.
8. **otoSpeech full-duplex (processed 141 h + raw 280 h)**: channel-separated natural conversation, CC BY 4.0 (gated-click). B/C / high.
9. **MSP-Podcast 2.0**: 409 h of natural podcast turns with the best emotion labels (primary/secondary + valence/arousal/dominance). 16 kHz; signed academic licence. C / high.
10. **DailyTalk**: 20 h of studio two-speaker dialogue built for conversational TTS. A / high. CC BY-SA.
Close runners-up: DisfluencySpeech (10 h studio paralanguage, Apache-2.0), MultiDialog (340 h acted dialogues, NC), OpenDialog (5,074 h English dialogue, NC), Jenny (30 h, commercial with attribution), and EMNS (Apache, storytelling). Caption and annotation layers to put on top: ParaSpeechCaps, FCaps (47k h), CapSpeech, LAION TTS Annotated v1 / Emolia, Parler annotated MLS/LibriTTS-R. Clean read base: LibriTTS-R, HiFiTTS-2, Hi-Fi TTS.

### 5 best for Indian / Indian-accented English
1. **NPTEL2020** (AI4Bharat): 15,700 h of Indian lecturers speaking English, CC BY 4.0 (Zenodo). Scale; semi-spontaneous lecture style. C / medium.
2. **Indic TTS English recordings (IIT Madras)**: 48 kHz studio, one male and one female Indian L1 speaker per language (13 languages; HF mirror has 151,640 utterances). Request plus IITM licence. A / low. IndicTTS23 adds 22 languages and 1 h per speaker of expressive story reading, but is not released yet.
3. **SPIRE-SIES** (IISc): 170.83 h of image-prompted spontaneous Indian English from 1,607 speakers across 12 nativities; request form. C / medium.
4. **Defined.ai Indian English Podcasts** (paid): 250 h of real Indian podcasts at 44.1-48 kHz. The only wideband, highly expressive Indian-English source found. B / high. Paid alternatives: Nexdata 501 h conversations, Dataocean King-ASR-631 (200 h conversations), Appen ENI_ASR003 (143 h smartphone conversations), Shaip 1,700 h general conversation (24 kHz+).
5. **Svarah + EdAcc** (open evaluation): Svarah has 9.6 h, 117 speakers, read and spontaneous (CC BY 4.0, gated). EdAcc has Indian-English and Hindi-L1 friends' conversations (CC BY-SA). Use both for testing Indian-accent naturalness. Voice prompts with a Hindi L1: ESLTTS (8 Hindi-L1 speakers, CC0) and L2-ARCTIC (4 Hindi-L1, NC).
Hinglish found along the way: MUCS 2021 (95 h Hindi-English tutorials, CC BY-SA), shiprocket-ai 776 h Hindi/English/Hinglish (provenance unclear, gated), naradatum Hinglish conversations (small, NC), Vaani (mixed-language turns, CC BY).

### Gaps
- **No open, studio-grade, expressive Indian-English corpus exists.** The open Indian sets are read (IndicTTS, Indic TIMIT, NISP, ESLTTS), lecture (NPTEL), phone-quality spontaneous (SPIRE-SIES, Vaani) or eval-sized (Svarah, EdAcc). The one 100 h natural Indian-English dialogue set (MLC-SLM) was released to challenge participants only. Wideband Indian-English conversation or podcast data is available only from vendors.
- **Hinglish expressive data is almost absent.** MUCS is flat tutorial speech; the rest are small or of unclear provenance.
- **Licences:** most top expressive global sets are non-commercial (Expresso, EARS, Emilia, Seamless Interaction, MultiDialog, OpenDialog, MSP, IEMOCAP, ParaSpeechCaps/FCaps/CapSpeech captions). Commercial-safe expressive options: Open Yap 1K, CANDOR v1.1, otoSpeech, Emilia-YODAS/YODAS2-Sidon, DisfluencySpeech, Jenny, EMNS, AMI, Unsupervised People's Speech, Behavior-SD (synthetic).
- **Classic conversation corpora are telephone-band** (Fisher, Switchboard, CALLHOME, CALLFRIEND, SpokenWOZ). They help turn-taking models, not voice quality.
- **Several sources are gone or unreachable:** Spotify Podcast Dataset (domain gone), TED-LIUM 3 (OpenSLR 51 removed, HF repo gone), Common Voice on HF (moved to Mozilla Data Collective), CMU ARCTIC/CMU Indic (festvox refused connection), Nexdata's old HF org.
- **Undisclosed data:** the large expressive models (Sesame CSM ~1M h, Kyutai 2.5M h, Higgs 10M h, Orpheus 100k+ h) do not name their sources, so the open equivalents are Emilia-YODAS/YODAS2 plus podcast link lists (SPoRC).

### Problems met
- Unreachable pages: IITM IndicTTS database and statistics pages (timeout), festvox.org (connection refused), sail.usc.edu (certificate rejected), Surrey SAVEE host (certificate mismatch; a `curl -k` workaround was blocked by the permission classifier and not pursued), MEAD project page (404), CSTR Blizzard 2016 and LIUM (403), Mozilla Data Collective and MagicHub listings (JS-only). For these I used the paper PDF, GitHub mirrors or search-engine summaries, and noted it in `verified`.
- Licence conflicts flagged in records: Emolia (CC BY tag over NC Emilia audio), NonverbalTTS (Apache tag over NC sources), LEMAS (CC BY over GigaSpeech/Emilia), Earnings-22 (CC BY vs CC BY-SA), RyanSpeech (CC BY-NC-ND vs CC BY-NC), MagicHub English duplex (CC BY in paper vs MagicData licence and CC BY-NC-ND badge on site).
- Many cardless Indian-English HF uploads (personal NPTEL slices, Orpheus fine-tune sets, Common Voice India copies) were skipped because their provenance and licence cannot be verified.
