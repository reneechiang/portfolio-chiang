import { useContext } from "react";
import { PreferencesContext } from "@/components/PreferencesProvider";

const FILES = {
  beep: "/sounds/cardbeep.mp3",
  swoosh: "/sounds/swoosh.mp3",
};

// Seconds each sound fades in and out over, so nothing clicks
const FADE = 0.15;

// One audio context and one decoded copy of each file, shared by the whole
// page. Browsers only let audio start during a click or tap, so the context
// is made in unlockSound(), which the first press on the card calls.
let context = null;
const buffers = {};

export function unlockSound() {
  if (!context) {
    context = new AudioContext();
    for (const [name, file] of Object.entries(FILES)) {
      buffers[name] = fetch(file)
        .then((response) => response.arrayBuffer())
        .then((data) => context.decodeAudioData(data));
    }
  }
  if (context.state === "suspended") context.resume();
}

// Plays a sound `delay` seconds from now at `volume` (0 to 1), fading in at
// the start and out at the end
async function playAt(name, volume, delay) {
  if (!context || volume === 0) return;
  const buffer = await buffers[name];
  const start = context.currentTime + delay;
  const end = start + buffer.duration;

  const gain = context.createGain();
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(volume, start + FADE);
  gain.gain.setValueAtTime(volume, end - FADE);
  gain.gain.linearRampToValueAtTime(0, end);
  gain.connect(context.destination);

  const source = context.createBufferSource();
  source.buffer = buffer;
  source.connect(gain);
  source.start(start);
}

// The sound settings, plus play(name, delay) for effects.
// Effects play at master × effects volume, and never when muted or in
// recruiter view.
export function useSound() {
  const { sound, setSound, recruiter } = useContext(PreferencesContext);
  const volume = sound.muted || recruiter ? 0 : (sound.master / 100) * (sound.effects / 100);

  return {
    sound,
    setSound,
    play: (name, delay = 0) => playAt(name, volume, delay),
  };
}
