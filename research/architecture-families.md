# Architecture families -> streaming capability (verified from papers, 2026-09-24)

## Why architecture decides streaming
The binding question is: does the model know the TOTAL OUTPUT DURATION before it emits
the first frame? If yes, it cannot stream natively. If it emits frame-by-frame or
chunk-by-chunk conditioned only on the past, it can.

## (A) Autoregressive neural-codec LM  -> STREAMS NATURALLY
Text -> discrete audio tokens, left-to-right, then a (often causal) decoder to waveform.
Latency floor = tokens-per-chunk x frame period + vocoder lookahead.
- Qwen3-TTS: dual-track hybrid; 12Hz multi-codebook + 25Hz single-codebook tokenizers;
  first packet after ONE character. 97 ms. arXiv 2601.15621
- Orpheus: Llama-3.2-3B over SNAC codec. ~200 ms / ~100 ms w/ input streaming.
- MOSS-TTS: MossTTSDelay (delay-pattern) and MossTTSLocal (local transformer).
  180 ms TTFB, RTF 0.51. Tokenizer: MOSS-Audio-Tokenizer-v2, 1.6B causal, 48 kHz stereo.
- OpenAudio S2-Pro: DualAR = 4B slow AR + 400M fast AR. RTF 0.195, TTFA <100 ms.
  arXiv 2603.08823 (abstract confirms RTF/TTFA; slow/fast split detail is in the PDF)
- Higgs TTS 3: ~4B AR decoder + audio dual-FFN. SSE chunked streaming.
- Dia, Llasa, Spark-TTS (Qwen2.5 + BiCodec), Chatterbox (Llama-3 backbone + S3Tokenizer
  + HiFT-GAN; Turbo distilled the token->mel decoder 10 steps -> 1 step).
  NOTE Chatterbox ships no streaming API despite an architecture that permits it.

## (B) AR semantic LM + CHUNK-AWARE CAUSAL flow matching -> STREAMS (engineered)
The flow-matching decoder is made causal and chunked so it can run on partial token
streams. This is the specific trick that makes CosyVoice stream.
- CosyVoice 2 / Fun-CosyVoice 3: LLM backbone + FSQ speech tokenizer +
  chunk-aware causal flow matching; ONE model serves streaming and non-streaming.
  Bidirectional (text-in AND audio-out streaming), 150 ms. arXiv 2412.10117
- FireRedTTS-2: dual-transformer over interleaved text-speech, 12.5 Hz streaming
  tokenizer, 140 ms first packet (L20). arXiv 2509.02020

## (C) Delayed streams modeling -> STREAMS BY CONSTRUCTION
Decoder-only LM over TIME-ALIGNED multimodal streams; alignment moved to preprocessing,
then a fixed delay is inserted between streams. Delay direction picks the task:
audio delayed behind text = TTS; text delayed behind audio = ASR. Same architecture.
- Kyutai TTS: 16-step (1.28 s) audio shift, acoustic/semantic delay 2, Mimi codec.
  arXiv 2509.08753

## (D) LLM + next-token DIFFUSION over CONTINUOUS latents -> STREAMS (windowed)
Autoregressive over latent vectors, each produced by a diffusion head. Continuous
tokenizer, no discrete codebook.
- VibeVoice: continuous speech tokenizer at ~80x the compression of EnCodec;
  next-token diffusion; 64K context, up to 90 min / 4 speakers. arXiv 2508.19205
  Realtime-0.5B adds interleaved windowed design: incrementally encodes incoming text
  while diffusion continues from prior context -> ~300 ms first audio.

## (E) Tokenizer-FREE hierarchical local diffusion -> STREAMS (chunked)
- VoxCPM2: Text-Semantic LM (TSLM) -> Residual Acoustic Model (RALM) -> local
  diffusion decoder over speech latents. Semi-discrete residual representations with a
  differentiable quantization bottleneck. Trained end-to-end under ONE diffusion
  objective, NO external speech tokenizer. arXiv 2509.24650
  Ships generate_streaming(). RTF ~0.3 (4090) / ~0.13 (Nano-vLLM).
  >> CORRECTION vs earlier note: this is NOT a codec LM.

## (F) Non-autoregressive FLOW MATCHING (duration fixed up front) -> CANNOT STREAM
F5-TTS abstract, verbatim: "the text input is simply padded with filler tokens to the
same length as input speech, and then the denoising is performed for speech generation."
Total length is a precondition of the forward pass. Structural, not an implementation gap.
- F5-TTS (DiT + ConvNeXt text refinement + Sway Sampling, RTF 0.15), E2-TTS,
  IndicF5 (F5 finetune, 11 Indian langs), ZipVoice, MegaTTS3 (latent DiT + WaveVAE).

## (G) NAR discrete diffusion LM over multi-codebook tokens -> CANNOT STREAM
- OmniVoice: diffusion-LM-style discrete NAR, text -> multi-codebook acoustic tokens
  directly, full-codebook random masking, init from pretrained LLM. 581k h open data,
  600+ languages. RTF 0.025. arXiv 2604.00688. No streaming in docs. 
- MaskGCT: masked generative transformer, same family.

## (H) Rectified-flow / MMDiT -> NOT STREAMING AS SHIPPED
- Tencent AuK: multimodal LLM for semantics + VAE (speech/audio/music) for acoustics
  + hybrid rectified-flow Transformer, dual-stream MMDiT blocks then unified single-stream
  DiT. AuK-Flash = 4-step distillation, no CFG, 4.5x wall-clock speedup.
  arXiv 2609.08936. Streaming not addressed.

## (I) AR T2S + NAR semantic-to-mel -> NOT STREAMING AS SHIPPED
- IndexTTS 2.5: T2S transformer + S2M non-autoregressive (U-DiT -> Zipformer backbone).
  Semantic codec frame rate cut 50 Hz -> 25 Hz, RTF improved 2.28x. arXiv 2601.03888
  Long text is split into segments joined by silence = SIMULATED streaming.

## (J) VITS line: end-to-end VAE + normalizing flow + adversarial -> parallel, not streaming
- VITS, Piper (VITS + espeak-ng G2P), MeloTTS (VITS/Bert-VITS2), MMS-TTS (VITS x1100 langs).

## (K) StyleTTS2 line: style diffusion + SLM adversarial -> parallel, not streaming
- StyleTTS 2: styles as a latent random variable via diffusion; WavLM as discriminator;
  differentiable duration modeling. arXiv 2306.07691
- Kokoro-82M: StyleTTS2 + ISTFTNet lineage, "decoder only: no diffusion, no encoder
  release". 82M params, 8 langs / 54 voices.

## Takeaway for the reader
Families A-E can stream. Families F-K cannot, and for F/G that is a property of the
objective, not a missing feature. So "will this model ever support streaming?" is
answerable from the architecture alone, before testing anything.
