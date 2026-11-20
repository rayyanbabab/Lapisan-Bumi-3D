/** Synthesized procedural ambient audio generator for Tour mode using standard Web Audio API. */

let ctx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let osc1: OscillatorNode | null = null;
let osc2: OscillatorNode | null = null;
let filter: BiquadFilterNode | null = null;
let isPlaying = false;
let isMuted = true;

function initAudio() {
  if (ctx) return;
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;
  ctx = new AudioCtx();

  masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(0, ctx.currentTime);
  masterGain.connect(ctx.destination);

  // Deep rumble oscillator (planetary interior)
  osc1 = ctx.createOscillator();
  osc1.type = 'sine';
  osc1.frequency.setValueAtTime(55, ctx.currentTime);

  // Overtone oscillator
  osc2 = ctx.createOscillator();
  osc2.type = 'triangle';
  osc2.frequency.setValueAtTime(110, ctx.currentTime);

  filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(200, ctx.currentTime);

  const subGain = ctx.createGain();
  subGain.gain.setValueAtTime(0.4, ctx.currentTime);

  osc1.connect(subGain);
  osc2.connect(subGain);
  subGain.connect(filter);
  filter.connect(masterGain);

  osc1.start();
  osc2.start();
}

/** Play a gentle acoustic transition tone when stepping through the tour. */
export function playChime(pitch = 440) {
  if (isMuted) return;
  try {
    initAudio();
    if (!ctx || !masterGain) return;
    if (ctx.state === 'suspended') ctx.resume();

    const chimeOsc = ctx.createOscillator();
    const chimeGain = ctx.createGain();

    chimeOsc.type = 'sine';
    chimeOsc.frequency.setValueAtTime(pitch, ctx.currentTime);
    chimeOsc.frequency.exponentialRampToValueAtTime(pitch * 1.5, ctx.currentTime + 0.3);

    chimeGain.gain.setValueAtTime(0.001, ctx.currentTime);
    chimeGain.gain.linearRampToValueAtTime(0.12, ctx.currentTime + 0.04);
    chimeGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);

    chimeOsc.connect(chimeGain);
    chimeGain.connect(masterGain);

    chimeOsc.start();
    chimeOsc.stop(ctx.currentTime + 0.65);
  } catch {
    /* audio unavailable */
  }
}

/** Update the procedural drone based on the current depth (altitude or subterranean). */
export function setTourAudioAtmosphere(depthKm: number) {
  if (!ctx || !filter || !osc1 || !osc2 || !masterGain) return;
  const now = ctx.currentTime;

  if (isMuted || !isPlaying) {
    masterGain.gain.setTargetAtTime(0, now, 0.2);
    return;
  }

  masterGain.gain.setTargetAtTime(0.15, now, 0.3);

  if (depthKm > 0) {
    // Atmosphere / space: higher frequency shimmer, open filter
    const freq = Math.max(120, Math.min(320, 220 + depthKm * 0.02));
    osc1.frequency.setTargetAtTime(freq, now, 0.4);
    osc2.frequency.setTargetAtTime(freq * 1.5, now, 0.4);
    filter.frequency.setTargetAtTime(800, now, 0.4);
  } else {
    // Interior / core: deep subsonic rumble, warm resonant lowpass
    const absD = Math.abs(depthKm);
    const subFreq = Math.max(35, 65 - (absD / 6371) * 25);
    osc1.frequency.setTargetAtTime(subFreq, now, 0.4);
    osc2.frequency.setTargetAtTime(subFreq * 2, now, 0.4);
    filter.frequency.setTargetAtTime(140 + (absD / 6371) * 100, now, 0.4);
  }
}

export function startTourAudio(depthKm: number) {
  initAudio();
  if (ctx && ctx.state === 'suspended') ctx.resume();
  isPlaying = true;
  setTourAudioAtmosphere(depthKm);
}

export function stopTourAudio() {
  isPlaying = false;
  if (masterGain && ctx) {
    masterGain.gain.setTargetAtTime(0, ctx.currentTime, 0.1);
  }
}

export function toggleTourMute(muted?: boolean): boolean {
  isMuted = muted !== undefined ? muted : !isMuted;
  if (masterGain && ctx) {
    masterGain.gain.setTargetAtTime(isMuted ? 0 : 0.15, ctx.currentTime, 0.1);
  }
  return isMuted;
}

export function getTourMute(): boolean {
  return isMuted;
}
