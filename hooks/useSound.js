import { useContext, useEffect } from "react";
import { PreferencesContext } from "@/components/PreferencesProvider";

const FILES = {
  beep: "/sounds/cardbeep.mp3",
  swoosh: "/sounds/swoosh.mp3",
  arrival: "/sounds/trainarrival.mp3",
  mindTheGap: "/sounds/mindthegap.mp3",
  chime: "/sounds/doorchime.mp3",
  doorOpen: "/sounds/dooropen.mp3",
  hum: "/sounds/carriagehum.mp3",
  tunnel: "/sounds/tunnelwhoosh.mp3",
  station: "/sounds/stationambience.mp3",
};

// Seconds each sound fades in and out over, so nothing clicks
const FADE = 0.15;

// One audio context and one decoded copy of each file, shared by the whole
// page. Making the context takes the browser a moment, so prepareSound()
// makes it early, while nothing is happening; it starts paused, because
// browsers only let audio play after a click or tap. The first press on the
// card, or on a stop for a visitor who starts on the train, calls
// unlockSound(), which loads the files and lets it play.
let context = null;
let unlocked = false;
const buffers = {};

// Every sound plays into its channel (effects or ambience), and both
// channels play into master, which goes to the speakers. Changing a
// channel's volume changes every sound on it, even ones already playing.
let channels = null;
let levels = { master: 0, ambience: 0, effects: 0 };

export function prepareSound() {
  if (context) return;
  context = new AudioContext();
  const master = context.createGain();
  master.connect(context.destination);
  channels = { master };
  for (const name of ["ambience", "effects"]) {
    channels[name] = context.createGain();
    channels[name].connect(master);
  }
  for (const name in channels) channels[name].gain.value = levels[name];
}

export function unlockSound() {
  prepareSound();
  if (!unlocked) {
    unlocked = true;
    for (const [name, file] of Object.entries(FILES)) {
      buffers[name] = fetch(file)
        .then((response) => response.arrayBuffer())
        .then((data) => context.decodeAudioData(data));
    }
    startAmbience();
  }
  if (context.state === "suspended") context.resume();
}

// Sets each channel's volume (0 to 1). The change glides over about a fade,
// so moving a slider never clicks.
export function setLevels(next) {
  levels = next;
  if (!context) return;
  for (const name in channels) {
    channels[name].gain.setTargetAtTime(levels[name], context.currentTime, FADE / 3);
  }
}

// Plays a sound `delay` seconds from now on its `channel` (effects unless
// "ambience"), fading in at the start and out at the end. Options play part
// of the file: from `offset` seconds in, for `duration` seconds, at `level`
// (0 to 1) of the channel's volume, fading in over the first `fadeIn`
// seconds and out over the last `fadeOut`. With `loop` ({ start, end } in
// seconds), that part of the file repeats until `duration` is up; with
// `loop: true` and no duration, the whole file repeats until stopped.
// Returns a function that stops it early, with a short fade.
function playAt(name, delay, { channel, offset = 0, duration, level = 1, fadeIn = FADE, fadeOut = FADE, loop } = {}) {
  let source = null;
  let gain = null;
  let stopped = false;

  (async () => {
    if (!context) return;
    const buffer = await buffers[name];
    // Nothing to play if the files were never fetched (sound not unlocked yet)
    if (stopped || !buffer) return;
    const endless = loop && duration === undefined;
    const length = duration ?? buffer.duration - offset;
    const start = context.currentTime + delay;
    const end = start + length;

    gain = context.createGain();
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(level, start + fadeIn);
    if (!endless) {
      gain.gain.setValueAtTime(level, end - fadeOut);
      gain.gain.linearRampToValueAtTime(0, end);
    }
    gain.connect(channel === "ambience" ? channels.ambience : channels.effects);

    source = context.createBufferSource();
    source.buffer = buffer;
    if (loop) {
      source.loop = true;
      if (loop.end) {
        source.loopStart = loop.start;
        source.loopEnd = loop.end;
      }
    }
    source.connect(gain);
    source.start(start, offset, endless ? undefined : length);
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

// The one looping ambience: which sound it is, and how to stop it
let ambience = { name: null, stop: null };

function startAmbience() {
  if (!unlocked || !ambience.name || ambience.stop) return;
  ambience.stop = playAt(ambience.name, 0, { channel: "ambience", loop: true });
}

// Loops the sound called `name` on the ambience channel while a page wants
// it, or none with null. A new name fades the old one out and the new one
// in. Before sound is unlocked it waits, and starts with the unlock.
export function useAmbience(name) {
  useEffect(() => {
    if (ambience.name === name) return;
    ambience.stop?.();
    ambience = { name, stop: null };
    startAmbience();
  }, [name]);
}

// The sound settings, plus play(name, delay, options), which returns a
// function that stops the sound.
export function useSound() {
  const { sound, setSound } = useContext(PreferencesContext);
  return { sound, setSound, play: (name, delay = 0, options = {}) => playAt(name, delay, options) };
}
