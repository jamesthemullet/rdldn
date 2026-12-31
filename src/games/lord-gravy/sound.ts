// Everything he can hear. It's all made here out of noise and beeps, so there is nothing to download.
// Off until somebody switches it on, because nobody wants a hen party going off on the night bus.
import type { QUIPS } from "./dialogue";

type Around = {
  /** How many people and vehicles are near enough to hear. */
  people: number;
  traffic: number;
  /** How loud the music is, from 0 to 100. */
  music: number;
};
/** How loud each part should be, from 0 to 1. */
export const levelsFor = ({ people, traffic, music }: Around) => ({
  murmur: Math.min(1, people / 14) * 0.16,
  rumble: Math.min(1, traffic / 5) * 0.22,
  music: (music / 100) ** 1.5 * 0.5,
  // Turning it down muffles it as well, as if somebody had shut a door.
  brightness: 300 + (music / 100) ** 2 * 7700,
});

const STEPS = 16;
const STEP_SECONDS = 60 / 122 / 4;
/** Two octaves below what the chords are playing, and never quite on the beat. */
const BASS = [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0];
/** Four bars, as semitones above A: the root, then the chord on top of it. */
const BARS = [
  { root: 0, chord: [0, 3, 7] },
  { root: 5, chord: [5, 8, 12] },
  { root: 3, chord: [3, 7, 10] },
  { root: 7, chord: [7, 11, 14] },
];
type Note = { sound: "kick" | "clap" | "hat" | "bass" | "chord"; semitones?: readonly number[] };
/** What to play on one step of the tune, counting from 0 and going round for ever. */
export const notesAt = (step: number): Note[] => {
  const beat = step % STEPS;
  const { root, chord } = BARS[Math.floor(step / STEPS) % BARS.length];
  return [
    ...(beat % 4 === 0 ? [{ sound: "kick" } as const] : []),
    ...(beat % 8 === 4 ? [{ sound: "clap" } as const] : []),
    ...(beat % 4 === 2 ? [{ sound: "hat" } as const] : []),
    ...(BASS[beat] ? [{ sound: "bass", semitones: [root + (beat === 13 ? 12 : 0)] } as const] : []),
    ...(beat === 2 || beat === 7 || beat === 10 ? [{ sound: "chord", semitones: chord } as const] : []),
  ];
};
const pitch = (base: number, semitones: number) => base * 2 ** (semitones / 12);

type Tone = { from: number; to?: number; seconds: number; loud: number; wave?: OscillatorType; after?: number };
type Hiss = { filter: BiquadFilterType; at: number; seconds: number; loud: number; after?: number };
type Effect = { tones?: Tone[]; hisses?: Hiss[] };
const SPLAT: Effect = {
  tones: [{ from: 220, to: 60, seconds: 0.16, loud: 0.3 }],
  hisses: [{ filter: "lowpass", at: 900, seconds: 0.18, loud: 0.5 }],
};
const BING_BONG_SECONDS = 0.9;
const KERCHING: Effect = {
  tones: [
    { from: 1320, seconds: 0.08, loud: 0.12, wave: "square" },
    { from: 1980, seconds: 0.3, loud: 0.12, wave: "square", after: 0.08 },
  ],
};
/** What goes with each of QUIPS, with a swing of the ladle, and before an announcement. Most of them say enough on their own. */
export const EFFECTS: Partial<Record<keyof typeof QUIPS | "swing" | "announced" | "castanets" | "ketchupSong", Effect>> = {
  swing: { hisses: [{ filter: "bandpass", at: 1400, seconds: 0.14, loud: 0.12 }] },
  yorkieClonk: { tones: [{ from: 410, to: 380, seconds: 0.25, loud: 0.25, wave: "triangle" }, { from: 1130, seconds: 0.12, loud: 0.08, wave: "square" }] },
  yorkieCharge: { hisses: [{ filter: "lowpass", at: 260, seconds: 0.9, loud: 0.6 }] },
  yorkieSoggy: SPLAT,
  yorkieFlattened: SPLAT,
  // Wings.
  scattered: { hisses: [0, 0.08, 0.15, 0.23, 0.32, 0.42].map((after) => ({ filter: "bandpass", at: 900, seconds: 0.06, loud: 0.3, after })) },
  potatoCaught: KERCHING,
  crownPinched: { hisses: [0, 0.08, 0.15, 0.23, 0.32, 0.42].map((after) => ({ filter: "bandpass", at: 900, seconds: 0.06, loud: 0.3, after })) },
  crownHopped: { hisses: [0, 0.08, 0.15].map((after) => ({ filter: "bandpass", at: 900, seconds: 0.06, loud: 0.3, after })) },
  crownBack: KERCHING,
  licked: { hisses: [{ filter: "lowpass", at: 700, seconds: 0.5, loud: 0.4 }] },
  // Ring ring. Ring ring.
  ringing: { tones: [0, 0.5].flatMap((after) => [400, 450].map((from) => ({ from, seconds: 0.35, loud: 0.12, after }))) },
  copied: { hisses: [{ filter: "bandpass", at: 700, seconds: 0.18, loud: 0.3 }] },
  catSwipe: { hisses: [{ filter: "highpass", at: 2500, seconds: 0.25, loud: 0.4 }] },
  sunk: { tones: [{ from: 300, to: 90, seconds: 0.2, loud: 0.2 }], hisses: [{ filter: "lowpass", at: 1500, seconds: 0.5, loud: 0.6 }] },
  splash: { tones: [{ from: 300, to: 90, seconds: 0.2, loud: 0.2 }], hisses: [{ filter: "lowpass", at: 1500, seconds: 0.5, loud: 0.6 }] },
  shoved: { tones: [{ from: 180, to: 90, seconds: 0.12, loud: 0.3 }] },
  peaSquashed: SPLAT,
  peasEaten: SPLAT,
  peaRunOver: SPLAT,
  gravyBeaten: SPLAT,
  gravied: SPLAT,
  elonHit: SPLAT,
  told: KERCHING,
  tarred: SPLAT,
  // Not that one. Nobody could prove it was that one.
  ketchupSong: {
    tones: [0, 5, 3, 7, 7, 10, 3, 0].map((semitones, i) => ({ from: pitch(392, semitones), seconds: 0.13, loud: 0.14, wave: "square" as const, after: i * 0.12 })),
    hisses: [0, 3, 6].map((beat) => ({ filter: "bandpass" as const, at: 1500, seconds: 0.08, loud: 0.3, after: beat * 0.12 })),
  },
  castanets: { hisses: [0, 0.12, 0.18, 0.24, 0.42, 0.54, 0.6, 0.66].map((after) => ({ filter: "bandpass", at: 2400, seconds: 0.05, loud: 0.5, after })) },
  // Bing bong.
  announced: { tones: [{ from: 660, seconds: 0.5, loud: 0.2 }, { from: 520, seconds: 0.6, loud: 0.2, after: 0.35 }] },
  tut: { hisses: [{ filter: "highpass", at: 2600, seconds: 0.07, loud: 0.5 }] },
  sold: KERCHING,
  delivered: KERCHING,
  boaSold: KERCHING,
  stamped: { tones: [{ from: 150, to: 50, seconds: 0.14, loud: 0.6 }], hisses: [{ filter: "lowpass", at: 500, seconds: 0.08, loud: 0.5 }] },
  beep: {
    tones: [0, 0.22].flatMap((after) => [410, 520].map((from) => ({ from, seconds: 0.16, loud: 0.1, wave: "sawtooth" as const, after }))),
  },
  bell: { tones: [0, 0.16].map((after) => ({ from: 2100, seconds: 0.35, loud: 0.12, after })) },
  shushed: { hisses: [{ filter: "highpass", at: 3500, seconds: 0.9, loud: 0.3 }] },
  turnedDown: { tones: [{ from: 900, to: 90, seconds: 0.5, loud: 0.2, wave: "sawtooth" }] },
  smashed: { hisses: [0, 0.05, 0.12].map((after, i) => ({ filter: "highpass", at: 4000 + i * 1500, seconds: 0.2, loud: 0.3, after })) },
  runOver: { tones: [{ from: 180, to: 40, seconds: 0.25, loud: 0.6 }] },
};

const makePlayer = () => {
  const context = new AudioContext();
  const out = context.createDynamicsCompressor();
  out.connect(context.destination);
  const noise = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
  const samples = noise.getChannelData(0);
  for (let i = 0; i < samples.length; i += 1) samples[i] = Math.random() * 2 - 1;

  const gainInto = (to: AudioNode | AudioParam, level = 0) => {
    const gain = context.createGain();
    gain.gain.value = level;
    // The types want to know which of the two it is.
    if (to instanceof AudioParam) gain.connect(to);
    else gain.connect(to);
    return gain;
  };
  const filterInto = (to: AudioNode, type: BiquadFilterType, frequency: number, q = 1) => {
    const filter = context.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = frequency;
    filter.Q.value = q;
    filter.connect(to);
    return filter;
  };
  const playNoise = (to: AudioNode, loop: boolean) => {
    const source = context.createBufferSource();
    source.buffer = noise;
    source.loop = loop;
    source.connect(to);
    return source;
  };
  const tone = (to: AudioNode, { from, to: end = from, seconds, loud, wave = "sine", after = 0 }: Tone, now = context.currentTime) => {
    const start = now + after;
    const gain = gainInto(to);
    gain.gain.setValueAtTime(loud, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + seconds);
    const source = context.createOscillator();
    source.type = wave;
    source.frequency.setValueAtTime(from, start);
    source.frequency.exponentialRampToValueAtTime(end, start + seconds);
    source.connect(gain);
    source.start(start);
    source.stop(start + seconds);
  };
  const hiss = (to: AudioNode, { filter, at, seconds, loud, after = 0 }: Hiss, now = context.currentTime) => {
    const start = now + after;
    const gain = gainInto(to);
    gain.gain.setValueAtTime(loud, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + seconds);
    const source = playNoise(filterInto(gain, filter, at), false);
    source.start(start, Math.random());
    source.stop(start + seconds);
  };

  // People talking, a street away: two bands of noise, one of which comes and goes.
  const murmur = gainInto(out);
  const voices = gainInto(murmur, 0.6);
  const sway = context.createOscillator();
  sway.frequency.value = 2.7;
  sway.connect(gainInto(voices.gain, 0.4));
  sway.start();
  playNoise(filterInto(voices, "bandpass", 850, 3), true).start();
  playNoise(filterInto(murmur, "bandpass", 380, 2), true).start(0, 1);
  const rumble = gainInto(out);
  playNoise(filterInto(rumble, "lowpass", 110), true).start();
  const music = gainInto(out);
  const door = filterInto(music, "lowpass", 8000);

  const play: Record<Note["sound"], (at: number, semitones: readonly number[]) => void> = {
    kick: (at) => tone(door, { from: 150, to: 45, seconds: 0.22, loud: 0.9 }, at),
    clap: (at) => hiss(door, { filter: "bandpass", at: 1500, seconds: 0.16, loud: 0.5 }, at),
    hat: (at) => hiss(door, { filter: "highpass", at: 7000, seconds: 0.06, loud: 0.22 }, at),
    bass: (at, [semitone]) => tone(door, { from: pitch(55, semitone), seconds: 0.2, loud: 0.45, wave: "sawtooth" }, at),
    chord: (at, semitones) => {
      for (const semitone of semitones) tone(door, { from: pitch(440, semitone), seconds: 0.18, loud: 0.09, wave: "square" }, at);
    },
  };

  let step = 0;
  let nextAt = 0;
  return {
    context,
    effect: ({ tones = [], hisses = [] }: Effect) => {
      for (const each of tones) tone(out, each);
      for (const each of hisses) hiss(out, each);
    },
    /** Call every frame. It works a little way ahead, so that a slow frame doesn't miss a beat. */
    update: (around: Around) => {
      const now = context.currentTime;
      const levels = levelsFor(around);
      murmur.gain.setTargetAtTime(levels.murmur, now, 0.5);
      rumble.gain.setTargetAtTime(levels.rumble, now, 0.5);
      music.gain.setTargetAtTime(levels.music, now, 0.1);
      door.frequency.setTargetAtTime(levels.brightness, now, 0.1);
      if (around.music === 0) {
        step = 0;
        nextAt = 0;
        return;
      }
      for (nextAt = Math.max(nextAt, now); nextAt < now + 0.25; nextAt += STEP_SECONDS) {
        for (const { sound, semitones = [] } of notesAt(step)) play[sound](nextAt, semitones);
        step += 1;
      }
    },
  };
};

/** Reads things out in whatever voice the browser has. If it hasn't got one, there's still the bing bong. */
const makeAnnouncer = () => {
  const voice = "speechSynthesis" in window ? window.speechSynthesis : null;
  let waiting = 0;
  const stop = () => {
    window.clearTimeout(waiting);
    voice?.cancel();
  };
  return {
    stop,
    /** iPhones only let a page talk once it has said something, even nothing, during a tap. */
    unlock: () => voice?.speak(new SpeechSynthesisUtterance("")),
    say: (words: string) => {
      stop();
      waiting = window.setTimeout(() => {
        const speech = new SpeechSynthesisUtterance(words);
        speech.lang = "en-GB";
        speech.volume = 0.8;
        voice?.speak(speech);
      }, BING_BONG_SECONDS * 1000);
    },
  };
};

type Storage = { read: () => string | null; write: (value: string) => void };
export const createSound = (button: HTMLButtonElement, storage: Storage) => {
  // Nearly everything can, but the game has to carry on without it.
  const canPlay = "AudioContext" in window;
  button.hidden = !canPlay;
  let isOn = canPlay && storage.read() === "on";
  let player: ReturnType<typeof makePlayer> | null = null;
  const announcer = makeAnnouncer();
  const show = () => {
    button.textContent = isOn ? "Sound: on" : "Sound: off";
  };
  const wake = () => {
    if (!isOn || document.hidden) {
      player?.context.suspend();
      announcer.stop();
      return;
    }
    if (!player) {
      player = makePlayer();
      announcer.unlock();
    }
    player.context.resume();
  };
  const toggle = () => {
    if (!canPlay) return;
    isOn = !isOn;
    storage.write(isOn ? "on" : "off");
    show();
    wake();
  };
  show();
  button.addEventListener("click", toggle);
  window.addEventListener("keydown", ({ key, repeat, ctrlKey, metaKey, altKey }) => {
    if (key.toLowerCase() === "m" && !repeat && !ctrlKey && !metaKey && !altKey) toggle();
  });
  // Browsers won't play anything until he has touched something, even if it was on last time.
  for (const touch of ["pointerup", "keydown"]) {
    window.addEventListener(touch, () => {
      if (isOn && player?.context.state !== "running") wake();
    });
  }
  document.addEventListener("visibilitychange", wake);
  const play = (name: keyof typeof EFFECTS) => {
    const effect = EFFECTS[name];
    if (isOn && effect && player?.context.state === "running") player.effect(effect);
  };
  return {
    play,
    announce: (words: string) => {
      play("announced");
      if (isOn && player?.context.state === "running") announcer.say(words);
    },
    update: (around: Around) => {
      if (isOn && player?.context.state === "running") player.update(around);
    },
  };
};
