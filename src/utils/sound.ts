import { SoundMode } from "@/types/typing";

let audioCtx: AudioContext | null = null;
let crispImpulseBuffer: AudioBuffer | null = null;
let warmImpulseBuffer: AudioBuffer | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    audioCtx = new Ctor();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

// Fast-decay white transient for click-bars and crisp polycarbonate clacks
function getCrispBuffer(ctx: AudioContext): AudioBuffer {
  if (crispImpulseBuffer && crispImpulseBuffer.sampleRate === ctx.sampleRate) {
    return crispImpulseBuffer;
  }
  const len = Math.floor(ctx.sampleRate * 0.035);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    const env = Math.exp(-i / (ctx.sampleRate * 0.0038));
    data[i] = (Math.random() * 2 - 1) * env;
  }
  crispImpulseBuffer = buf;
  return buf;
}

// Integrated warm noise transient for thick PBT keycaps & PE-foam dampening
function getWarmBuffer(ctx: AudioContext): AudioBuffer {
  if (warmImpulseBuffer && warmImpulseBuffer.sampleRate === ctx.sampleRate) {
    return warmImpulseBuffer;
  }
  const len = Math.floor(ctx.sampleRate * 0.045);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    // One-pole low-pass integration for organic non-metallic texture
    last = (last + 0.32 * white) / 1.32;
    const env = Math.exp(-i / (ctx.sampleRate * 0.0065));
    data[i] = last * 2.4 * env;
  }
  warmImpulseBuffer = buf;
  return buf;
}

// Subtle sculpted keycap row/column cavity variation + human strike variance
function computeKeyPitch(keyLabel?: string): number {
  const jitter = 1 + (Math.random() - 0.5) * 0.035;
  if (!keyLabel) return jitter;
  let hash = 0;
  for (let i = 0; i < keyLabel.length; i++) {
    hash = (hash * 31 + keyLabel.charCodeAt(i)) | 0;
  }
  const keyOffset = ((Math.abs(hash) % 13) - 6) * 0.009; // +/- ~5.4%
  return (1 + keyOffset) * jitter;
}

export function playKeySound(
  mode: SoundMode,
  kind: "char" | "space" | "backspace" | "error",
  keyLabel?: string
) {
  if (mode === "off") return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const pitch = computeKeyPitch(keyLabel);
  const isSpace = kind === "space";
  const isMod = kind === "backspace";

  try {
    if (mode === "thocky") {
      // 1. Subtle pre-travel tactile leaf bump (3.5ms before stem bottom-out)
      if (!isSpace) {
        const bumpSrc = ctx.createBufferSource();
        bumpSrc.buffer = getWarmBuffer(ctx);
        const bumpFilter = ctx.createBiquadFilter();
        bumpFilter.type = "bandpass";
        bumpFilter.frequency.setValueAtTime(860 * pitch, now);
        bumpFilter.Q.setValueAtTime(1.5, now);
        const bumpGain = ctx.createGain();
        bumpGain.gain.setValueAtTime(0.035, now);
        bumpGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.009);
        bumpSrc.connect(bumpFilter);
        bumpFilter.connect(bumpGain);
        bumpGain.connect(ctx.destination);
        bumpSrc.start(now);
      }

      const bottomTime = isSpace ? now : now + 0.0035;

      // 2. Thick PBT cavity & gasket-dampened bottom-out transient
      const bodyNoise = ctx.createBufferSource();
      bodyNoise.buffer = getWarmBuffer(ctx);

      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime((isSpace ? 410 : isMod ? 470 : 560) * pitch, bottomTime);
      bp.Q.setValueAtTime(isSpace ? 2.1 : 1.65, bottomTime);

      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(1550, bottomTime);

      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(isSpace ? 0.22 : 0.17, bottomTime);
      noiseGain.gain.exponentialRampToValueAtTime(0.0008, bottomTime + (isSpace ? 0.038 : 0.028));

      bodyNoise.connect(bp);
      bp.connect(lp);
      lp.connect(noiseGain);
      noiseGain.connect(ctx.destination);
      bodyNoise.start(bottomTime);

      // 3. Deep case & POM stem low-end thud
      const thud = ctx.createOscillator();
      thud.type = "sine";
      const startHz = (isSpace ? 142 : isMod ? 168 : 192) * pitch;
      const endHz = (isSpace ? 50 : 66) * pitch;
      thud.frequency.setValueAtTime(startHz, bottomTime);
      thud.frequency.exponentialRampToValueAtTime(endHz, bottomTime + (isSpace ? 0.036 : 0.026));

      const thudGain = ctx.createGain();
      thudGain.gain.setValueAtTime(isSpace ? 0.13 : 0.095, bottomTime);
      thudGain.gain.exponentialRampToValueAtTime(0.0006, bottomTime + (isSpace ? 0.04 : 0.029));

      thud.connect(thudGain);
      thudGain.connect(ctx.destination);
      thud.start(bottomTime);
      thud.stop(bottomTime + 0.045);
    } else if (mode === "creamy") {
      // Lubed linear switch + PE foam marbly mid-range pop
      const popSrc = ctx.createBufferSource();
      popSrc.buffer = getWarmBuffer(ctx);

      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime((isSpace ? 730 : isMod ? 910 : 1080) * pitch, now);
      bp.Q.setValueAtTime(isSpace ? 2.6 : 2.85, now);

      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(2500, now);

      const popGain = ctx.createGain();
      popGain.gain.setValueAtTime(isSpace ? 0.2 : 0.165, now);
      popGain.gain.exponentialRampToValueAtTime(0.0008, now + (isSpace ? 0.03 : 0.022));

      popSrc.connect(bp);
      bp.connect(lp);
      lp.connect(popGain);
      popGain.connect(ctx.destination);
      popSrc.start(now);

      // Rounded polycarbonate plate marble body
      const marble = ctx.createOscillator();
      marble.type = "triangle";
      const startHz = (isSpace ? 175 : isMod ? 210 : 252) * pitch;
      const endHz = (isSpace ? 78 : 112) * pitch;
      marble.frequency.setValueAtTime(startHz, now);
      marble.frequency.exponentialRampToValueAtTime(endHz, now + 0.021);

      const marbleLp = ctx.createBiquadFilter();
      marbleLp.type = "lowpass";
      marbleLp.frequency.setValueAtTime(900, now);

      const marbleGain = ctx.createGain();
      marbleGain.gain.setValueAtTime(isSpace ? 0.095 : 0.075, now);
      marbleGain.gain.exponentialRampToValueAtTime(0.0006, now + 0.024);

      marble.connect(marbleLp);
      marbleLp.connect(marbleGain);
      marbleGain.connect(ctx.destination);
      marble.start(now);
      marble.stop(now + 0.028);
    } else if (mode === "clicky") {
      // 1. Sharp metallic click-bar snap at t = 0
      const snapSrc = ctx.createBufferSource();
      snapSrc.buffer = getCrispBuffer(ctx);

      const snapBp = ctx.createBiquadFilter();
      snapBp.type = "bandpass";
      snapBp.frequency.setValueAtTime((isSpace ? 2850 : 3500) * pitch, now);
      snapBp.Q.setValueAtTime(3.8, now);

      const snapGain = ctx.createGain();
      snapGain.gain.setValueAtTime(0.14, now);
      snapGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.008);

      snapSrc.connect(snapBp);
      snapBp.connect(snapGain);
      snapGain.connect(ctx.destination);
      snapSrc.start(now);

      // 2. Keycap bottom-out clack 5.5ms after click-bar actuation
      const clackTime = now + 0.0055;
      const clackSrc = ctx.createBufferSource();
      clackSrc.buffer = getCrispBuffer(ctx);

      const clackBp = ctx.createBiquadFilter();
      clackBp.type = "bandpass";
      clackBp.frequency.setValueAtTime((isSpace ? 980 : isMod ? 1380 : 1680) * pitch, clackTime);
      clackBp.Q.setValueAtTime(1.9, clackTime);

      const clackGain = ctx.createGain();
      clackGain.gain.setValueAtTime(isSpace ? 0.14 : 0.11, clackTime);
      clackGain.gain.exponentialRampToValueAtTime(0.0008, clackTime + 0.02);

      clackSrc.connect(clackBp);
      clackBp.connect(clackGain);
      clackGain.connect(ctx.destination);
      clackSrc.start(clackTime);

      // 3. Crisp switch housing body
      const body = ctx.createOscillator();
      body.type = "triangle";
      body.frequency.setValueAtTime((isSpace ? 165 : 235) * pitch, clackTime);
      body.frequency.exponentialRampToValueAtTime((isSpace ? 72 : 102) * pitch, clackTime + 0.018);

      const bodyGain = ctx.createGain();
      bodyGain.gain.setValueAtTime(isSpace ? 0.075 : 0.05, clackTime);
      bodyGain.gain.exponentialRampToValueAtTime(0.0006, clackTime + 0.02);

      body.connect(bodyGain);
      bodyGain.connect(ctx.destination);
      body.start(clackTime);
      body.stop(clackTime + 0.024);
    }
  } catch {
    // Ignore WebAudio scheduling edge cases cleanly
  }
}

export function playKeyReleaseSound(mode: SoundMode, keyLabel?: string) {
  if (mode === "off") return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const pitch = computeKeyPitch(keyLabel) * 1.08;
  const isSpace = keyLabel === " ";

  try {
    const src = ctx.createBufferSource();
    src.buffer = mode === "clicky" ? getCrispBuffer(ctx) : getWarmBuffer(ctx);

    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";

    if (mode === "thocky") {
      bp.frequency.setValueAtTime((isSpace ? 520 : 680) * pitch, now);
      bp.Q.setValueAtTime(1.7, now);
    } else if (mode === "creamy") {
      bp.frequency.setValueAtTime((isSpace ? 880 : 1220) * pitch, now);
      bp.Q.setValueAtTime(2.4, now);
    } else {
      // Click-bar return reset snap
      bp.frequency.setValueAtTime((isSpace ? 2350 : 2950) * pitch, now);
      bp.Q.setValueAtTime(3.2, now);
    }

    const gain = ctx.createGain();
    const peak = mode === "clicky" ? 0.048 : mode === "creamy" ? 0.042 : 0.045;
    gain.gain.setValueAtTime(peak, now);
    gain.gain.exponentialRampToValueAtTime(0.0006, now + 0.015);

    src.connect(bp);
    bp.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
  } catch {}
}
