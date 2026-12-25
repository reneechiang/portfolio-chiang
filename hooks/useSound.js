import { useContext } from "react";
import { PreferencesContext } from "@/components/PreferencesProvider";

const FILES = {
  beep: "/sounds/cardbeep.mp3",
  swoosh: "/sounds/swoosh.mp3",
  arrival: "/sounds/trainarrival.mp3",
  mindTheGap: "/sounds/mindthegap.mp3",
  chime: "/sounds/doorchime.mp3",
  doorOpen: "/sounds/dooropen.mp3",
};

// Seconds each sound fades in and out over, so nothing clicks
const FADE = 0.15;

// One audio context and one decoded copy of each file, shared by the whole
// page. Making the context takes the browser a moment, so prepareSound()
// makes it early, while nothing is happening; it starts paused, because
// browsers only let audio play after a click or tap. The first press on the
// card calls unlockSound(), which loads the files and lets it play.
let context = null;
const buffers = {};

export function prepareSound() {
  if (!context) context = new AudioContext();
}

export function unlockSound() {
  prepareSound();
  if (!buffers.beep) {
    for (const [name, file] of Object.entries(FILES)) {
      buffers[name] = fetch(file)
        .then((response) => response.arrayBuffer())
        .then((data) => context.decodeAudioData(data));
    }
  }
  if (context.state === "suspended") context.resume();
}

// Plays a sound `delay` seconds from now at `volume` (0 to 1), fading in at
// the start and out at the end. Options play part of the file: from
// `offset` seconds in, for `duration` seconds, at `level` (0 to 1) of the
// volume, fading in over the first `fadeIn` seconds and out over the last
// `fadeOut`. Returns a function that stops it early, with a short fade.
function playAt(name, volume, delay, { offset = 0, duration, level = 1, fadeIn = FADE, fadeOut = FADE } = {}) {
  let source = null;
  let gain = null;
  let stopped = false;

  (async () => {
    if (!context || volume === 0) return;
    const buffer = await buffers[name];
    if (stopped) return;
    const length = duration ?? buffer.duration - offset;
    const start = context.currentTime + delay;
    const end = start + length;
    const peak = volume * level;

    gain = context.createGain();
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(peak, start + fadeIn);
    gain.gain.setValueAtTime(peak, end - fadeOut);
    gain.gain.linearRampToValueAtTime(0, end);
    gain.connect(context.destination);

    source = context.createBufferSource();
    source.buffer = buffer;
    source.connect(gain);
    source.start(start, offset, length);
  })();

  return () => {
    stopped = true;
    if (!source) return;
    const now = context.currentTime;
    gain.gain.cancelScheduledValues(now);
    gain.gain.setValueAtTime(gain.gain.value, now);
    gain.gain.linearRampToValueAtTime(0, now + FADE);
    source.stop(now + FADE);
  };
}

// The sound settings, plus play(name, delay, options) for effects, which
// returns a function that stops the sound.
// Effects play at master × effects volume, and never when muted or in
// recruiter view.
export function useSound() {
  const { sound, setSound, recruiter } = useContext(PreferencesContext);
  const volume = sound.muted || recruiter ? 0 : (sound.master / 100) * (sound.effects / 100);

  return {
    sound,
    setSound,
    play: (name, delay = 0, options) => playAt(name, volume, delay, options),
  };
}
