// sound.js — tiny sounds, synthesised with WebAudio, no audio files.
//
// Short blips for planting, watering, harvesting and ending the day. There
// are no sound assets to load, so the game stays fully offline. Sound starts
// only after the player's first click or key press (browsers block audio
// before a gesture); until then every call is a silent no-op.

let audioContext = null;
let muted = false;

/** Unlock audio from the player's first gesture. Safe to call any time. */
export function unlockSound() {
  if (audioContext) {
    if (audioContext.state === 'suspended') audioContext.resume();
    return;
  }
  try {
    const Ctor = window.AudioContext ?? window.webkitAudioContext;
    if (!Ctor) return;
    audioContext = new Ctor();
  } catch {
    audioContext = null;
  }
}

/** Toggle sound on/off; returns the new muted state. */
export function toggleMute() {
  muted = !muted;
  return muted;
}

/** Play one named blip: plant, water, harvest, error, day or coin. */
export function playBlip(kind) {
  if (muted || !audioContext || audioContext.state !== 'running') return;
  const notes = {
    plant: [392, 523],
    water: [330, 262],
    harvest: [523, 659, 784],
    error: [196],
    day: [262, 392, 523],
    coin: [880, 1175],
  }[kind] ?? [440];
  const start = audioContext.currentTime;
  notes.forEach((frequency, i) => {
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    osc.type = 'sine';
    osc.frequency.value = frequency;
    const at = start + i * 0.09;
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(0.12, at + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.22);
    osc.connect(gain).connect(audioContext.destination);
    osc.start(at);
    osc.stop(at + 0.25);
  });
}
