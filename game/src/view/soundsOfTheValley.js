// Madderbeck's own small sounds, made in the browser (no sound files): a mallet knock when a
// building is pegged out, the guild bell, a soft whistle when a colonist is sent, a dull thud for no.
let ac = null;

function ear() {
  if (ac) return ac;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  try { ac = new AC(); } catch { ac = null; }
  return ac;
}

function tone(freq, start, dur, type = 'sine', gain = 0.08, slide = 0) {
  const a = ear(); if (!a) return;
  const t0 = a.currentTime + start;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t0);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(a.destination);
  o.start(t0); o.stop(t0 + dur + 0.02);
}

export function playSound(name) {
  if (!ear()) return;
  if (ac.state === 'suspended') ac.resume();
  if (name === 'place') { tone(180, 0, 0.09, 'triangle', 0.12, -60); tone(140, 0.1, 0.09, 'triangle', 0.1, -40); }
  else if (name === 'bell') { tone(660, 0, 1.2, 'sine', 0.07); tone(990, 0, 0.8, 'sine', 0.03); tone(1320, 0.02, 0.5, 'sine', 0.015); }
  else if (name === 'send') { tone(520, 0, 0.12, 'sine', 0.05, 220); }
  else if (name === 'choose') { tone(392, 0, 0.12, 'triangle', 0.06); tone(523, 0.1, 0.16, 'triangle', 0.06); }
  else if (name === 'no') { tone(110, 0, 0.18, 'square', 0.04, -30); }
}
