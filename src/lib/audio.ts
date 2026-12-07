import { Capacitor } from "@capacitor/core";
import { TextToSpeech } from "@capacitor-community/text-to-speech";
import type { AnimalSoundStyle } from "../types";
import { VOICE_FILES } from "../data/voice-lines";

let muted = false;
let audioCtx: AudioContext | null = null;
const isNative = Capacitor.isNativePlatform();

export type NarrationVoice = "gadis" | "ardi";

let narrationVoice: NarrationVoice = "gadis";
let speakToken = 0;
let activeSource: AudioBufferSourceNode | null = null;
const clipCache = new Map<string, Promise<AudioBuffer | null>>();

export function setNarrationVoice(value: NarrationVoice) {
  narrationVoice = value;
}

/* ---------------------------------- mute --------------------------------- */

export function setAudioMuted(value: boolean) {
  muted = value;
  if (value) stopSpeaking();
}

export function isAudioMuted() {
  return muted;
}

/* ------------------------------ sound effects ----------------------------- */

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const w = window as typeof window & { webkitAudioContext?: typeof AudioContext };
  const Ctor = window.AudioContext ?? w.webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) audioCtx = new Ctor();
  if (audioCtx.state === "suspended") void audioCtx.resume();
  return audioCtx;
}

/* AudioContext terkunci sampai ada gesture. Buka pada sentuhan pertama. */
if (typeof window !== "undefined") {
  const unlock = () => {
    const ctx = getAudioContext();
    if (ctx && ctx.state !== "running") void ctx.resume();
  };
  window.addEventListener("pointerdown", unlock, { capture: true, passive: true });
  window.addEventListener("keydown", unlock, { capture: true });
}

function stopActiveSource() {
  if (!activeSource) return;
  try {
    activeSource.stop();
  } catch {
    /* sumber sudah berhenti */
  }
  activeSource = null;
}

function loadClip(path: string): Promise<AudioBuffer | null> {
  const cached = clipCache.get(path);
  if (cached) return cached;

  const task = (async () => {
    const ctx = getAudioContext();
    if (!ctx) return null;
    try {
      const response = await fetch(path);
      if (!response.ok) return null;
      const data = await response.arrayBuffer();
      return await ctx.decodeAudioData(data);
    } catch {
      return null;
    }
  })();
  clipCache.set(path, task);
  /* Jangan simpan kegagalan: coba lagi pada pemutaran berikutnya. */
  void task.then((buffer) => {
    if (!buffer) clipCache.delete(path);
  });
  return task;
}

async function playClip(path: string, volume = 1, token?: number): Promise<boolean> {
  const ctx = getAudioContext();
  if (!ctx || muted) return false;

  const buffer = await loadClip(path);
  if (!buffer || muted) return false;
  if (token !== undefined && token !== speakToken) return true;

  await ctx.resume().catch(() => undefined);
  const source = ctx.createBufferSource();
  const gain = ctx.createGain();
  source.buffer = buffer;
  gain.gain.value = volume;
  source.connect(gain).connect(ctx.destination);
  stopActiveSource();
  activeSource = source;
  source.onended = () => {
    if (activeSource === source) activeSource = null;
  };
  source.start();
  return true;
}

interface ToneOptions {
  freq: number;
  to?: number;
  duration?: number;
  delay?: number;
  type?: OscillatorType;
  volume?: number;
}

function tone({
  freq,
  to,
  duration = 0.15,
  delay = 0,
  type = "sine",
  volume = 0.18,
}: ToneOptions) {
  const ctx = getAudioContext();
  if (!ctx || muted) return;
  const start = ctx.currentTime + delay;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(Math.max(20, freq), start);
  if (to) oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, to), start + duration);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume), start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain).connect(ctx.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.03);
}

function noise(
  duration = 0.2,
  delay = 0,
  volume = 0.12,
  filter: { type: BiquadFilterType; frequency: number; q?: number } = {
    type: "lowpass",
    frequency: 1200,
  },
) {
  const ctx = getAudioContext();
  if (!ctx || muted) return;
  const frames = Math.floor(ctx.sampleRate * duration);
  const buffer = ctx.createBuffer(1, frames, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < frames; i += 1) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / frames);
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const biquad = ctx.createBiquadFilter();
  biquad.type = filter.type;
  biquad.frequency.value = filter.frequency;
  if (filter.q) biquad.Q.value = filter.q;
  const gain = ctx.createGain();
  gain.gain.value = volume;
  source.connect(biquad).connect(gain).connect(ctx.destination);
  source.start(ctx.currentTime + delay);
}

export const sfx = {
  tap() {
    tone({ freq: 620, to: 780, duration: 0.07, type: "triangle", volume: 0.16 });
  },
  pop() {
    tone({ freq: 300, to: 640, duration: 0.1, type: "sine", volume: 0.2 });
  },
  flip() {
    tone({ freq: 440, to: 660, duration: 0.08, type: "triangle", volume: 0.14 });
  },
  match() {
    tone({ freq: 660, to: 990, duration: 0.12, type: "sine", volume: 0.2 });
  },
  correct() {
    [523.25, 659.25, 783.99].forEach((freq, index) => {
      tone({
        freq,
        duration: 0.14,
        delay: index * 0.09,
        type: "triangle",
        volume: 0.22,
      });
    });
  },
  wrong() {
    tone({ freq: 190, to: 120, duration: 0.25, type: "square", volume: 0.16 });
  },
  star() {
    tone({ freq: 880, to: 1760, duration: 0.16, type: "sine", volume: 0.18 });
    tone({ freq: 1320, duration: 0.12, delay: 0.1, type: "sine", volume: 0.14 });
  },
  win() {
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, index) => {
      tone({
        freq,
        duration: 0.22,
        delay: index * 0.12,
        type: "triangle",
        volume: 0.22,
      });
    });
    noise(0.35, 0.35, 0.08, { type: "highpass", frequency: 3000 });
  },
  swoosh() {
    noise(0.18, 0, 0.1, { type: "bandpass", frequency: 900, q: 0.8 });
  },
};

/* ------------------------------ animal voices ----------------------------- */

export function playAnimalSound(style: AnimalSoundStyle | null) {
  if (!style || muted) return;
  void playClip(`audio/animals/${style}.mp3`, 0.95);
}

/* --------------------------------- speech -------------------------------- */

const speech =
  !isNative && typeof window !== "undefined" ? window.speechSynthesis : null;
let indonesianVoice: SpeechSynthesisVoice | null = null;

function refreshVoice() {
  if (!speech) return;
  const voices = speech.getVoices();
  indonesianVoice = voices.find((voice) => voice.lang?.toLowerCase().startsWith("id")) ?? null;
}

if (speech) {
  refreshVoice();
  speech.addEventListener?.("voiceschanged", refreshVoice);
  window.setTimeout(refreshVoice, 600);
}

export interface SpeakOptions {
  interrupt?: boolean;
  rate?: number;
  pitch?: number;
}

async function nativeSpeak(text: string, rate: number, pitch: number) {
  try {
    await TextToSpeech.speak({
      text,
      lang: "id-ID",
      rate,
      pitch,
      volume: 1,
      category: "ambient",
    });
  } catch {
    try {
      await TextToSpeech.speak({ text, rate, pitch, volume: 1 });
    } catch {
      /* TTS perangkat tidak tersedia — abaikan */
    }
  }
}

function fallbackSpeak(text: string, interrupt: boolean, rate: number, pitch: number) {
  if (muted) return;
  if (isNative) {
    void (async () => {
      if (interrupt) {
        try {
          await TextToSpeech.stop();
        } catch {
          /* belum ada ucapan yang berjalan */
        }
      }
      await nativeSpeak(text, rate, pitch);
    })();
    return;
  }

  if (!speech) return;
  try {
    if (interrupt) speech.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "id-ID";
    utterance.rate = rate;
    utterance.pitch = pitch;
    if (indonesianVoice) utterance.voice = indonesianVoice;
    speech.speak(utterance);
  } catch {
    /* suara tidak tersedia — abaikan */
  }
}

export function speak(text: string, options: SpeakOptions = {}) {
  if (muted) return;
  const { interrupt = true, rate = 0.95, pitch = 1.1 } = options;
  const token = ++speakToken;
  const file = VOICE_FILES[text];

  if (file) {
    if (interrupt) stopActiveSource();
    void playClip(`audio/voice/${narrationVoice}/${file}`, 0.95, token).then((played) => {
      if (!played && token === speakToken) fallbackSpeak(text, interrupt, rate, pitch);
    });
    return;
  }

  if (interrupt) stopActiveSource();
  fallbackSpeak(text, interrupt, rate, pitch);
}

export function stopSpeaking() {
  speakToken += 1;
  stopActiveSource();

  if (isNative) {
    void TextToSpeech.stop().catch(() => undefined);
    return;
  }
  try {
    speech?.cancel();
  } catch {
    /* abaikan */
  }
}
