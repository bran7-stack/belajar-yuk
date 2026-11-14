import { Capacitor } from "@capacitor/core";
import { TextToSpeech } from "@capacitor-community/text-to-speech";
import type { AnimalSoundStyle } from "../types";

let muted = false;
let audioCtx: AudioContext | null = null;
const isNative = Capacitor.isNativePlatform();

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
  volume = 0.1,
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
  volume = 0.07,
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
    tone({ freq: 620, to: 780, duration: 0.07, type: "triangle", volume: 0.05 });
  },
  pop() {
    tone({ freq: 300, to: 640, duration: 0.1, type: "sine", volume: 0.07 });
  },
  flip() {
    tone({ freq: 440, to: 660, duration: 0.08, type: "triangle", volume: 0.05 });
  },
  match() {
    tone({ freq: 660, to: 990, duration: 0.12, type: "sine", volume: 0.07 });
  },
  correct() {
    [523.25, 659.25, 783.99].forEach((freq, index) => {
      tone({
        freq,
        duration: 0.14,
        delay: index * 0.09,
        type: "triangle",
        volume: 0.09,
      });
    });
  },
  wrong() {
    tone({ freq: 190, to: 120, duration: 0.25, type: "square", volume: 0.05 });
  },
  star() {
    tone({ freq: 880, to: 1760, duration: 0.16, type: "sine", volume: 0.06 });
    tone({ freq: 1320, duration: 0.12, delay: 0.1, type: "sine", volume: 0.05 });
  },
  win() {
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, index) => {
      tone({
        freq,
        duration: 0.22,
        delay: index * 0.12,
        type: "triangle",
        volume: 0.09,
      });
    });
    noise(0.35, 0.35, 0.035, { type: "highpass", frequency: 3000 });
  },
  swoosh() {
    noise(0.18, 0, 0.04, { type: "bandpass", frequency: 900, q: 0.8 });
  },
};

/* ------------------------------ animal voices ----------------------------- */

export function playAnimalSound(style: AnimalSoundStyle | null) {
  if (!style) return;
  switch (style) {
    case "moo":
      tone({ freq: 130, to: 92, duration: 0.55, type: "sawtooth", volume: 0.06 });
      break;
    case "meow":
      tone({ freq: 480, to: 760, duration: 0.18, type: "sine", volume: 0.07 });
      tone({ freq: 760, to: 430, duration: 0.26, delay: 0.16, type: "sine", volume: 0.07 });
      break;
    case "bark":
      tone({ freq: 240, to: 150, duration: 0.11, type: "square", volume: 0.05 });
      tone({ freq: 230, to: 150, duration: 0.11, delay: 0.17, type: "square", volume: 0.05 });
      break;
    case "bleat":
      tone({ freq: 300, to: 380, duration: 0.3, type: "sawtooth", volume: 0.045 });
      tone({ freq: 380, to: 300, duration: 0.3, delay: 0.28, type: "sawtooth", volume: 0.045 });
      break;
    case "cluck":
      [0, 0.09, 0.18].forEach((delay) => {
        tone({ freq: 720, to: 480, duration: 0.07, delay, type: "square", volume: 0.045 });
      });
      tone({ freq: 900, to: 1400, duration: 0.18, delay: 0.3, type: "sawtooth", volume: 0.05 });
      break;
    case "quack":
      tone({ freq: 380, to: 300, duration: 0.16, type: "sawtooth", volume: 0.05 });
      tone({ freq: 380, to: 300, duration: 0.16, delay: 0.22, type: "sawtooth", volume: 0.05 });
      break;
    case "neigh":
      tone({ freq: 300, to: 620, duration: 0.22, type: "sawtooth", volume: 0.045 });
      tone({ freq: 620, to: 260, duration: 0.28, delay: 0.16, type: "sawtooth", volume: 0.045 });
      tone({ freq: 260, to: 200, duration: 0.2, delay: 0.4, type: "sawtooth", volume: 0.04 });
      break;
    case "trumpet":
      tone({ freq: 180, to: 300, duration: 0.5, type: "square", volume: 0.045 });
      break;
    case "roar":
      tone({ freq: 110, to: 68, duration: 0.55, type: "sawtooth", volume: 0.06 });
      noise(0.45, 0.05, 0.03, { type: "lowpass", frequency: 420 });
      break;
    case "growl":
      tone({ freq: 90, to: 70, duration: 0.4, type: "sawtooth", volume: 0.055 });
      noise(0.35, 0, 0.025, { type: "lowpass", frequency: 300 });
      break;
    case "squeak":
      tone({ freq: 950, to: 1450, duration: 0.1, type: "sine", volume: 0.05 });
      tone({ freq: 950, to: 1450, duration: 0.1, delay: 0.16, type: "sine", volume: 0.05 });
      break;
    case "chirp":
      [0, 0.12, 0.24].forEach((delay) => {
        tone({ freq: 1400, to: 1900, duration: 0.06, delay, type: "sine", volume: 0.045 });
      });
      break;
    case "buzz":
      tone({ freq: 140, to: 155, duration: 0.5, type: "sawtooth", volume: 0.04 });
      tone({ freq: 155, to: 130, duration: 0.4, delay: 0.5, type: "sawtooth", volume: 0.035 });
      break;
    case "splash":
      noise(0.4, 0, 0.06, { type: "lowpass", frequency: 900 });
      tone({ freq: 300, to: 500, duration: 0.15, delay: 0.05, type: "sine", volume: 0.03 });
      break;
    case "hiss":
      noise(0.4, 0, 0.045, { type: "highpass", frequency: 3200 });
      break;
    case "croak":
      [0, 0.18, 0.36].forEach((delay) => {
        tone({ freq: 210, to: 145, duration: 0.12, delay, type: "square", volume: 0.045 });
      });
      break;
    case "hoot":
      tone({ freq: 420, to: 330, duration: 0.2, type: "sine", volume: 0.05 });
      tone({ freq: 420, to: 330, duration: 0.24, delay: 0.3, type: "sine", volume: 0.05 });
      break;
    case "crunch":
      [0, 0.12, 0.24].forEach((delay) => {
        noise(0.08, delay, 0.04, { type: "lowpass", frequency: 1800 });
      });
      break;
    case "whoosh":
      noise(0.55, 0, 0.05, { type: "bandpass", frequency: 500, q: 0.6 });
      tone({ freq: 180, to: 90, duration: 0.55, type: "sine", volume: 0.03 });
      break;
  }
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

export function speak(text: string, options: SpeakOptions = {}) {
  if (muted) return;
  const { interrupt = true, rate = 0.95, pitch = 1.1 } = options;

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

export function stopSpeaking() {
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
