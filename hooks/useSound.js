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
  street: "/sounds/nightstreet.mp3",
  rain: "/sounds/lightrain.mp3",
};

// Big files only night rides need, fetched the first time one is played
// instead of with the rest
const ON_DEMAND = ["street", "rain"];

// The part of an ambience file that loops, in seconds, where its ends match
// in loudness. The station's recording opens with a moment of silence and
// swells near its end, so only its steady middle repeats.
const AMBIENCE_LOOPS = { station: { start: 2, end: 30 } };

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

// Files asked for early (see preloadSound) before sound was unlocked
const wanted = new Set();

// Fetches and decodes a file once; later calls get the same promise
function load(name) {
  buffers[name] ??= fetch(FILES[name])
    .then((response) => response.arrayBuffer())
    .then((data) => context.decodeAudioData(data));
  return buffers[name];
}

// Starts loading a file that's played only sometimes, ahead of when it's
// needed. Before sound is unlocked, it's loaded with the rest at the unlock.
export function preloadSound(name) {
  if (unlocked) load(name);
  else wanted.add(name);
}

export function unlockSound() {
  prepareSound();
  if (!unlocked) {
    unlocked = true;
    for (const name in FILES) {
      if (!ON_DEMAND.includes(name) || wanted.has(name)) load(name);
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
    // Nothing plays before sound is unlocked
    if (!unlocked) return;
    // When it was meant to start. If its file was still loading then, it
    // starts at once and still ends on time, or doesn't play if its time
    // has passed.
    const due = context.currentTime + delay;
    const buffer = await load(name);
    if (stopped) return;
    const endless = loop && duration === undefined;
    const start = Math.max(due, context.currentTime);
    const length = (duration ?? buffer.duration - offset) - (start - due);
    if (length <= 0) return;
    const end = start + length;
    // Very short plays fade over half their length at most
    const fadeUp = Math.min(fadeIn, length / 2);
    const fadeDown = Math.min(fadeOut, length / 2);

    gain = context.createGain();
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(level, start + fadeUp);
    if (!endless) {
      gain.gain.setValueAtTime(level, end - fadeDown);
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
  const loop = AMBIENCE_LOOPS[ambience.name] ?? true;
  ambience.stop = playAt(ambience.name, 0, { channel: "ambience", loop, offset: loop.start ?? 0 });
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
