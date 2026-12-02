// Musical effects played on real instrument samples (FluidR3_GM): each cue is a few notes, written as a tiny MIDI
// file in memory and rendered with the same synth as the background tracks.
// Needs `npm i spessasynth_core` beside it (not a project dependency) and FluidR3_GM.sf2 (MIT, Debian/Ubuntu package
// fluid-soundfont-gm); the WAV is levelled and AAC-encoded with ffmpeg afterwards (see www/audio/LICENSES.md).
// usage: node sfx.mjs <sf2> <outdir> [names...]  (no names: every cue)
import * as fs from 'node:fs/promises';
import { audioToWav, BasicMIDI, SoundBankLoader, SpessaSynthProcessor, SpessaSynthSequencer } from 'spessasynth_core';

const [sfPath, outDir] = process.argv.slice(2);
const SR = 44100, PPQ = 480, BPM = 120, sec = s => Math.round(s * PPQ * BPM / 60);
// GM programs (0-based): 8 celesta, 9 glockenspiel, 10 music box, 11 vibraphone, 12 marimba, 13 xylophone,
// 45 pizzicato strings, 46 harp, 115 woodblock. Channel 9 is drums (36 kick, 38 snare, 54 tambourine, 81 triangle).
// Each note: [time s, midi note, length s, velocity, channel]; `prog` gives each channel its instrument.
// Healing pass (tester: "힐링 스타일 ... 효과음으로 바꿔줘 전부"): no bells, mallets, woodblock or drums any more — a harp,
// a soft piano, nylon guitar, pizzicato and bowed strings, a flute (GM 0 piano, 24 nylon, 42 cello,
// 45 pizzicato, 46 harp, 48 strings, 73 flute; the warm pad, GM 89, is gone: "쉬익 쎄엥"), played softly and a little lower.
const CUES = {
  tap: { prog: { 0: 24 }, len: 0.3, notes: [[0, 76, 0.12, 62]] },
  tick: { prog: { 0: 45 }, len: 0.25, notes: [[0, 81, 0.08, 58]] },
  coin: { prog: { 0: 46 }, len: 0.7, notes: [[0, 84, 0.2, 78], [0.08, 91, 0.45, 82]] },
  combo: { prog: { 0: 46 }, len: 0.5, notes: [[0, 79, 0.3, 80]] },
  star: { prog: { 0: 46, 1: 73 }, len: 1.1, notes: [72, 76, 79, 84].map((n, i) => [i * 0.08, n, 0.5, 74 + i * 4]).concat([[0.32, 84, 0.6, 58, 1]]) },
  level_up: { prog: { 0: 46, 1: 24 }, // the chord under the run: a nylon guitar, not the warm pad (tester: "신시사이저 … 쉬익 쎄엥")
  len: 1.6, notes: [67, 72, 76, 79, 84].map((n, i) => [i * 0.1, n, 0.5, 80])
    .concat([60, 64, 67].map(n => [0.4, n, 1.0, 62, 1])) },
  win: { prog: { 0: 0, 1: 46 }, // the held chord on a harp instead of bowed strings
    len: 2.2, notes: [60, 64, 67, 72].map((n, i) => [i * 0.14, n, 0.5, 78])
    .concat([[0.56, 76, 1.3, 84], [0.56, 72, 1.3, 70], [0.56, 67, 1.3, 66], [0.56, 60, 1.4, 60, 1], [0.56, 64, 1.4, 56, 1], [0.56, 67, 1.4, 56, 1]]) },
  lose: { prog: { 0: 42, 1: 0 }, len: 1.6, notes: [[0, 55, 0.3, 74], [0.22, 51, 0.3, 70], [0.44, 48, 0.9, 74], [0.44, 60, 0.9, 52, 1], [0.44, 63, 0.9, 48, 1]] },
  night: { prog: { 0: 73, 1: 24 }, // shipped as a bubble now (tools/audio/bubbles.py); a guitar if re-rendered
    len: 2.2, notes: [79, 76, 72, 67, 64].map((n, i) => [i * 0.16, n, 0.7, 66])
    .concat([[0.7, 55, 1.4, 56, 1], [0.7, 62, 1.4, 52, 1]]) },
  parade: { prog: { 0: 73, 1: 45 }, len: 1.5, notes: [67, 71, 74, 79, 74, 79].map((n, i) => [i * 0.13, n, 0.12, 74])
    .concat([0, 0.26, 0.52, 0.65].map(t => [t, 43, 0.1, 64, 1])) },
  shard: { prog: { 0: 46 }, len: 0.7, notes: [[0, 84, 0.25, 68], [0.06, 88, 0.25, 64], [0.12, 91, 0.4, 60]] },
  hit: { prog: { 0: 42, 1: 45 }, len: 0.8, notes: [[0, 43, 0.25, 84], [0.1, 72, 0.15, 70, 1], [0.18, 79, 0.3, 72, 1]] },
  grow: { prog: { 0: 46, 1: 24 }, // shipped as a bubble now (tools/audio/bubbles.py); a guitar if re-rendered
    len: 1.2, notes: [60, 64, 67, 72, 76, 79, 84].map((n, i) => [i * 0.05, n, 0.5, 70])
    .concat([[0.3, 72, 0.8, 54, 1], [0.3, 76, 0.8, 50, 1]]) },
  eat_carousel: { prog: { 0: 73 }, len: 0.9, notes: [72, 76, 79, 84, 79].map((n, i) => [i * 0.11, n, 0.25, 70]) },
  eat_reindeer: { prog: { 0: 45 }, len: 0.6, notes: [[0, 84, 0.1, 64], [0.1, 88, 0.1, 60], [0.2, 91, 0.2, 56]] },
  // The swallow: a soft plucked note that slides up (뽁); the big one first sinks (꿀) then pops (꺽) on a low string.
  // bends: [time s, semitones, channel], joined in straight lines.
  gulp_small: { prog: { 0: 45, 1: 24 }, len: 0.3, notes: [[0, 72, 0.12, 84], [0, 60, 0.1, 56, 1]],
    bends: [[0, -5, 0], [0.07, 4, 0]] },
  gulp_big: { prog: { 0: 42, 1: 45 }, len: 0.6, notes: [[0, 55, 0.14, 84], [0.12, 67, 0.16, 88, 1]],
    bends: [[0, 0, 0], [0.1, -4, 0], [0.12, -6, 1], [0.22, 5, 1]] },
};
// Dusk's voice on recorded singers (GM 52 choir "aah", 53 voice "ooh"): the words of sound.js WORDS, three takes each
// a step apart in pitch, and two single syllables (blip_a, blip_o) that speak() repitches for every syllable of a line.
// A syllable is [vowel, seconds, start pitch, end pitch] (pitch a multiple of the take's base); 'n'/'m' is a hum.
const WORDS = {
  nyam: [['n', 0.035], ['a', 0.13, 1.1, 1.35], ['m', 0.06]], wow: [['u', 0.09, 0.95, 1.05], ['a', 0.26, 1.15, 1.55]],
  yay: [['i', 0.04, 1.2, 1.25], ['a', 0.12, 1.3, 1.45], ['o', 0.22, 1.55, 1.7]],
  hehe: [['e', 0.09, 1.2, 1.35], ['e', 0.07, 1.1, 1.25], ['e', 0.13, 1.3, 1.45]],
  hing: [['i', 0.11, 1.4, 1.3], ['i', 0.36, 1.35, 0.95]], ah: [['a', 0.1, 1.2, 1.65]], umm: [['m', 0.05], ['u', 0.12, 1.0, 1.15], ['m', 0.08]],
};
const AAH = new Set(['a', 'e']), st = p => 12 * Math.log2(p);
function sung(word, base, slow = 1.6) { // the synth's syllables were short for a voice that needs a moment to open: stretched
  const notes = [], bends = []; let t = 0, k = 0;
  for (const [v, d, p0 = 1, p1 = p0] of word) {
    const dur = d * slow, aah = AAH.has(v), ch = (aah ? 0 : 2) + (k++ % 2), n = Math.round(base + st(p0));
    notes.push([t, n, dur + 0.04, v === 'n' || v === 'm' ? 70 : 118, ch]);
    bends.push([t, base + st(p0) - n, ch], [t + dur, base + st(p1) - n, ch]);
    t += dur + 0.01;
  }
  return { prog: { 0: 52, 1: 52, 2: 53, 3: 53 }, len: t + 0.3, notes, bends };
}
for (const [w, word] of Object.entries(WORDS)) [73, 75, 71].forEach((b, i) => { CUES[`voice_${w}_${i + 1}`] = sung(word, b); });
CUES.voice_blip_a = { prog: { 0: 52 }, len: 0.35, notes: [[0, 72, 0.12, 118]] };
CUES.voice_blip_o = { prog: { 0: 53 }, len: 0.35, notes: [[0, 72, 0.12, 118]] };
const only = process.argv.slice(4);

const vlq = n => { const b = [n & 0x7f]; while ((n >>= 7)) b.unshift((n & 0x7f) | 0x80); return b; };
function smf({ prog, notes, bends = [] }) {
  const ev = [];
  for (const [ch, p] of Object.entries(prog)) ev.push([0, [0xc0 | +ch, p]], [0, [0xb0 | +ch, 101, 0]], [0, [0xb0 | +ch, 100, 0]], [0, [0xb0 | +ch, 6, 12]]); // bend range 12
  const bendAt = (ch, s) => { const v = Math.max(0, Math.min(16383, Math.round(8192 + s / 12 * 8191))); return [0xe0 | ch, v & 127, v >> 7]; };
  for (const ch of new Set(bends.map(b => b[2]))) { // straight lines between points, a step every 5 ms
    const pts = bends.filter(b => b[2] === ch);
    pts.forEach(([t, s], i) => {
      const [t1, s1] = pts[i + 1] || [t, s];
      for (let u = t; u < t1 || u === t; u += 0.005) { ev.push([sec(u), bendAt(ch, t1 > t ? s + (s1 - s) * (u - t) / (t1 - t) : s)]); if (t1 <= t) break; }
    });
  }
  for (const [t, n, l, v, ch = 0] of notes) { ev.push([sec(t), [0x90 | ch, n, v]]); ev.push([sec(t + l), [0x80 | ch, n, 0]]); }
  const order = { 0xc0: 0, 0xb0: 1, 0xe0: 2, 0x80: 3, 0x90: 4 }; // at one tick: program, controllers, bend, note-offs, note-ons
  ev.sort((a, b) => a[0] - b[0] || order[a[1][0] & 0xf0] - order[b[1][0] & 0xf0]);
  const tempo = [0, 0xff, 0x51, 3, 0x07, 0xa1, 0x20]; // 500000 us per beat = 120 BPM
  const body = [...tempo]; let last = 0;
  for (const [t, e] of ev) { body.push(...vlq(t - last), ...e); last = t; }
  body.push(0, 0xff, 0x2f, 0);
  const u32 = n => [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255];
  return new Uint8Array([...Buffer.from('MThd'), ...u32(6), 0, 0, 0, 1, PPQ >> 8, PPQ & 255, ...Buffer.from('MTrk'), ...u32(body.length), ...body]);
}

const sf = await fs.readFile(sfPath);
const bank = SoundBankLoader.fromArrayBuffer(sf.buffer.slice(sf.byteOffset, sf.byteOffset + sf.byteLength));
for (const [name, cue] of Object.entries(CUES)) {
  if (only.length && !only.includes(name)) continue;
  const synth = new SpessaSynthProcessor(SR, { eventsEnabled: false });
  synth.soundBankManager.addSoundBank(bank, 'main');
  await synth.ready;
  synth.setSystemParameter('autoAllocateVoices', true);
  const seq = new SpessaSynthSequencer(synth);
  seq.loadNewSongList([BasicMIDI.fromArrayBuffer(smf(cue).buffer)]);
  seq.loop = false;
  seq.play();
  const N = Math.round(cue.len * SR), L = new Float32Array(N), R = new Float32Array(N);
  for (let done = 0; done < N;) { seq.processTick(); const n = Math.min(128, N - done); synth.process(L, R, done, n); done += n; }
  const fade = Math.round(0.12 * SR); // the last moment fades so a ringing note does not click off
  for (let i = 0; i < fade; i++) { const g = 1 - i / fade; L[N - fade + i] *= g; R[N - fade + i] *= g; }
  await fs.writeFile(`${outDir}/${name}.wav`, new Uint8Array(audioToWav([L, R], SR)));
  console.log(name);
}
