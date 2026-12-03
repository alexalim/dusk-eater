// Every background track, written out as notes: calm film-score pieces (tester: "잔잔하지만 임팩트 있는, 댕댕 쨍그랑 말고").
// No mallets or bells (music box, glockenspiel, celesta, marimba, steel drum): piano, strings, harp, woodwinds, and horn and
// timpani for the one big moment. Each loop is 32 bars: A piano alone over a soft pad, A2 the strings and a woodwind join,
// B the climax (the tune in octaves over full strings, horn, a timpani roll into it), A3 settling back, ending on the
// dominant so it falls into bar 1 again. Melodies are made by rules (stepwise, one peak per phrase, long chord-tone ends),
// seeded per track so a re-run writes the same notes. Original music; no existing theme is quoted.
// usage: node score.mjs <outDir> [name ...]   writes <outDir>/bgm_<name>.mid and prints "name loopSamples" lines
//   then: node render.mjs <sf2> <outDir>/bgm_<name>.mid <wav> <loopSamples>
import * as fs from 'node:fs/promises';

const PPQ = 480, SR = 44100;
// GM programs (0-based)
// Plucked and struck, not bowed or sung (tester: "신시사이저 … 쉬익 쎄엥 거려서 비호감"): the roles keep their names, but the
// sustained string pad is a nylon guitar, the violins pizzicato, the cello and double bass a plucked bass, the choir a
// harp and the shakuhachi (all breath) a recorder; the crescendo stays (expression on the guitar, the timpani roll).
const G = { piano: 0, nylon: 24, violins: 45, slowstr: 24, choir: 46, horn: 60, oboe: 68, bassoon: 70, clarinet: 71, flute: 73,
  shaku: 74, cello: 32, contra: 32, harp: 46, timp: 47, trem: 45 };
// Progressions as scale degrees, one chord per bar (two in a bar as [a, b]). Seventh chords are added by `ext`.
const PROG = {
  maj: { A: [4, 5, 3, 6, 2, 5, 1, 1], A2: [1, 3, 6, 4, 2, 5, 1, 1], B: [6, 4, 1, 5, 6, 4, [2, 4], 5], END: [4, 5, 3, 6, 2, 4, [2, 4], 5] },
  min: { A: [1, 6, 3, 7, 4, 6, 5, 1], A2: [1, 7, 6, 5, 4, 6, 5, 1], B: [6, 7, 3, 1, 6, 7, [4, 5], 5], END: [1, 6, 3, 7, 4, 6, [4, 5], 5] },
};
// Tracks: tempo (a whole number of samples per beat), beats per bar, tonic, mode, lead, countermelody, pad, ostinato drive (0-2).
const T = {
  title:        { bpm: 84, m: 3, key: 65, mode: 'maj', lead: 'piano', counter: 'flute', seed: 1 },
  town:         { bpm: 80, m: 4, key: 67, mode: 'maj', lead: 'piano', counter: 'flute', seed: 2 },
  city:         { bpm: 90, m: 4, key: 62, mode: 'maj', lead: 'piano', counter: 'clarinet', drive: 1, seed: 3 },
  oasis:        { bpm: 75, m: 4, key: 63, mode: 'maj', lead: 'piano', counter: 'flute', seed: 4 },
  hanok:        { bpm: 72, m: 3, key: 69, mode: 'min', lead: 'flute', counter: 'shaku', arp: 'harp', seed: 5 },
  campus:       { bpm: 84, m: 4, key: 58, mode: 'maj', lead: 'piano', counter: 'oboe', seed: 6 },
  snow:         { bpm: 70, m: 3, key: 62, mode: 'maj', lead: 'piano', counter: 'flute', choir: 1, seed: 7 },
  market:       { bpm: 90, m: 4, key: 69, mode: 'maj', lead: 'clarinet', counter: 'flute', arp: 'piano', drive: 1, seed: 8 },
  crossing:     { bpm: 90, m: 4, key: 64, mode: 'maj', lead: 'piano', counter: 'flute', drive: 1, seed: 9 },
  stadium:      { bpm: 98, m: 4, key: 60, mode: 'maj', lead: 'piano', counter: 'horn', drive: 2, seed: 10 },
  harbor:       { bpm: 75, m: 3, key: 62, mode: 'min', lead: 'oboe', counter: 'flute', arp: 'harp', seed: 11 },
  construction: { bpm: 90, m: 4, key: 65, mode: 'maj', lead: 'piano', counter: 'bassoon', drive: 1, seed: 12 },
  park:         { bpm: 84, m: 3, key: 67, mode: 'maj', lead: 'piano', counter: 'flute', seed: 13 },
  beach:        { bpm: 80, m: 4, key: 69, mode: 'maj', lead: 'nylon', counter: 'flute', arp: 'harp', seed: 14 },
  desert:       { bpm: 72, m: 4, key: 62, mode: 'min', lead: 'oboe', counter: 'flute', arp: 'harp', seed: 15 },
  farm:         { bpm: 84, m: 4, key: 65, mode: 'maj', lead: 'clarinet', counter: 'flute', arp: 'piano', seed: 16 },
  playground:   { bpm: 90, m: 3, key: 60, mode: 'maj', lead: 'piano', counter: 'flute', seed: 17 },
  aquarium:     { bpm: 70, m: 3, key: 63, mode: 'maj', lead: 'piano', counter: 'flute', arp: 'harp', choir: 1, seed: 18 },
  onsen:        { bpm: 70, m: 4, key: 67, mode: 'maj', lead: 'shaku', counter: 'flute', arp: 'harp', seed: 19 },
  nightmarket:  { bpm: 84, m: 4, key: 69, mode: 'min', lead: 'oboe', counter: 'flute', arp: 'piano', drive: 1, seed: 20 },
  airport:      { bpm: 90, m: 4, key: 58, mode: 'maj', lead: 'piano', counter: 'clarinet', drive: 1, seed: 21 },
  space:        { bpm: 72, m: 4, key: 60, mode: 'min', lead: 'piano', counter: 'flute', choir: 1, seed: 22 },
  // The Christmas map plays two carols in the public domain (tester: "캐롤 중에 저작권 문제없이 맘대로 써도 되는 거"):
  // "Jingle Bells" (James Lord Pierpont, 1857) as the A tune and "Deck the Halls" (a traditional Welsh air) as the
  // climax. Only the melodies are theirs; the harmony and the arrangement are this file's. Notes are [scale degree
  // (0 = do), beats, sharpen?] per bar, in the major key of the track.
  xmas:         { bpm: 84, m: 4, key: 65, mode: 'maj', lead: 'piano', counter: 'flute', choir: 1, seed: 23,
    prog: { A: [1, 1, 1, 1, 4, 1, 5, 1], A2: [1, 1, 1, 1, 4, 1, 5, 1], B: [5, 1, 5, 5, 1, 1, 5, [5, 1]], END: [1, 1, 1, 1, 4, 1, 4, 5] },
    melA: [ // Jingle Bells, the chorus
      [[2, 1], [2, 1], [2, 2]], [[2, 1], [2, 1], [2, 2]], [[2, 1], [4, 1], [0, 1.5], [1, 0.5]], [[2, 4]],
      [[3, 1], [3, 1], [3, 1.5], [3, 0.5]], [[3, 1], [2, 1], [2, 1], [2, 0.5], [2, 0.5]], [[4, 1], [4, 1], [3, 1], [1, 1]], [[0, 4]]],
    melB: [ // Deck the Halls: "Don we now our gay apparel", then "Deck the halls with boughs of holly … fa la la"
      [[1, 1.5], [2, 0.5], [3, 1], [1, 1]], [[2, 1.5], [3, 0.5], [4, 1], [1, 1]], [[2, 0.5], [3, 0.5, 1], [4, 1], [5, 0.5], [6, 0.5], [7, 1]], [[6, 1], [5, 1], [4, 2]],
      [[4, 1.5], [3, 0.5], [2, 1], [1, 1]], [[0, 1], [1, 1], [2, 1], [0, 1]], [[1, 0.5], [2, 0.5], [3, 0.5], [1, 0.5], [2, 1.5], [1, 0.5]], [[0, 1], [-1, 1], [0, 2]]] },
  arctic:       { bpm: 70, m: 3, key: 64, mode: 'min', lead: 'piano', counter: 'flute', arp: 'harp', choir: 1, seed: 26 },
  antarctic:    { bpm: 72, m: 4, key: 61, mode: 'maj', lead: 'clarinet', counter: 'flute', choir: 1, seed: 27 },
  savanna:      { bpm: 90, m: 4, key: 65, mode: 'maj', lead: 'flute', counter: 'oboe', arp: 'nylon', drive: 1, seed: 28 },
  seabed:       { bpm: 72, m: 3, key: 63, mode: 'maj', lead: 'flute', counter: 'clarinet', arp: 'harp', choir: 1, seed: 30 }, // the seabed: a slow waltz, the harp rippling like light through water
  lunar:        { bpm: 70, m: 3, key: 66, mode: 'maj', lead: 'piano', counter: 'flute', arp: 'harp', choir: 1, seed: 29 },
  // Public-domain tunes for a map's special stages (tester: "스테이지 중 몇 개만 저 음악으로, 기본은 원래 했던 거"):
  // <map>_pd plays on levels 3, 6 and 9 of that map (index.html); every other level keeps the map's own track. Only the
  // melodies are borrowed (folk songs, or composers dead well over seventy years); harmony and arrangement are new.
  // Notes are [scale degree (0 = do), beats, sharpen?] per bar; -1 is the ti below, 7 the do above.
  town_pd: { bpm: 75, m: 4, key: 61, mode: 'maj', lead: 'piano', counter: 'oboe', seed: 102, // Dvořák, "Going Home" (Symphony No. 9, Largo, 1893)
    prog: { A: [1, [4, 1], [5, 1], 5, 1, [4, 1], 5, 1], END: [1, [4, 1], [5, 1], 5, 1, [4, 1], 4, 5] },
    melA: [[[2, 1.5], [4, 0.5], [4, 2]], [[2, 1.5], [1, 0.5], [0, 2]], [[1, 1], [2, 1], [4, 1], [2, 1]], [[1, 4]],
      [[2, 1.5], [4, 0.5], [4, 2]], [[2, 1.5], [1, 0.5], [0, 2]], [[1, 1], [2, 1], [1, 1], [0, 1]], [[0, 4]]] },
  hanok_pd: { bpm: 72, m: 3, key: 67, mode: 'maj', lead: 'flute', counter: 'shaku', arp: 'harp', seed: 105, // 아리랑 (Korean folk song)
    prog: { A: [1, 1, [4, 6], [5, 1], 1, 1, [4, 6], [5, 1]], END: [1, 1, [4, 6], [5, 1], 1, 1, 4, 5] },
    melA: [[[-3, 1.5], [-2, 0.5], [-3, 0.5], [-2, 0.5]], [[0, 1.5], [1, 0.5], [0, 0.5], [1, 0.5]],
      [[2, 0.5], [1, 0.5], [0, 0.5], [-2, 0.5], [-3, 0.5], [-2, 0.5]], [[0, 1.5], [1, 0.5], [0, 1]],
      [[-3, 1.5], [-2, 0.5], [-3, 0.5], [-2, 0.5]], [[0, 1.5], [1, 0.5], [0, 0.5], [1, 0.5]],
      [[2, 0.5], [1, 0.5], [0, 0.5], [-2, 0.5], [-3, 0.5], [-2, 0.5]], [[0, 3]]] },
  harbor_pd: { bpm: 75, m: 4, key: 62, mode: 'min', lead: 'oboe', counter: 'flute', arp: 'harp', seed: 111, // "Drunken Sailor" (sea shanty)
    prog: { A: [1, 1, 7, 7, 1, 1, 7, [5, 1]], END: [1, 1, 7, 7, 1, 1, 5, 5] },
    melA: [[[4, 1], [4, 0.5], [4, 0.5], [4, 1], [4, 0.5], [4, 0.5]], [[4, 1], [0, 1], [2, 1], [4, 1]],
      [[3, 1], [3, 0.5], [3, 0.5], [3, 1], [3, 0.5], [3, 0.5]], [[3, 1], [-1, 1], [1, 1], [3, 1]],
      [[4, 1], [4, 0.5], [4, 0.5], [4, 1], [4, 0.5], [4, 0.5]], [[4, 1], [5, 1, 1], [6, 1], [7, 1]],
      [[6, 1], [4, 1], [3, 1], [1, 1]], [[0, 2], [0, 2]]] },
  park_pd: { bpm: 84, m: 4, key: 60, mode: 'maj', lead: 'piano', counter: 'clarinet', seed: 113, // Joplin, "The Entertainer" (1902)
    prog: { A: [1, 1, [1, 5], [5, 1], 1, 1, [1, 5], [5, 1]], END: [1, 1, [1, 5], [5, 1], 1, 1, 4, 5] },
    melA: [[[1, 0.5], [1, 0.5, 1], [2, 0.5], [7, 1], [2, 0.5], [7, 1]], [[2, 0.5], [7, 3.5]],
      [[7, 0.5], [8, 0.5], [8, 0.5, 1], [9, 0.5], [7, 0.5], [8, 0.5], [9, 1]], [[6, 0.5], [8, 1], [7, 2.5]],
      [[1, 0.5], [1, 0.5, 1], [2, 0.5], [7, 1], [2, 0.5], [7, 1]], [[2, 0.5], [7, 3.5]],
      [[7, 0.5], [8, 0.5], [8, 0.5, 1], [9, 0.5], [7, 0.5], [8, 0.5], [9, 1]], [[6, 0.5], [8, 1], [7, 2.5]]] },
  farm_pd: { bpm: 84, m: 4, key: 67, mode: 'maj', lead: 'clarinet', counter: 'flute', seed: 116, // "Old MacDonald Had a Farm" (folk song)
    prog: { A: [1, [4, 1], [1, 5], 1, 1, [4, 1], [1, 5], 1], END: [1, [4, 1], [1, 5], 1, 1, [4, 1], 4, 5] },
    melA: [[[0, 1], [0, 1], [0, 1], [-3, 1]], [[-2, 1], [-2, 1], [-3, 2]], [[2, 1], [2, 1], [1, 1], [1, 1]], [[0, 3], [-3, 1]],
      [[0, 1], [0, 1], [0, 1], [-3, 1]], [[-2, 1], [-2, 1], [-3, 2]], [[2, 1], [2, 1], [1, 1], [1, 1]], [[0, 4]]] },
  playground_pd: { bpm: 90, m: 4, key: 60, mode: 'maj', lead: 'piano', counter: 'flute', seed: 117, // "Twinkle, Twinkle, Little Star" (French folk tune)
    prog: { A: [1, [4, 1], [4, 1], [5, 1], [1, 4], [1, 5], [1, 4], [1, 5]], END: [1, [4, 1], [4, 1], [5, 1], [1, 4], [1, 5], 4, 5] },
    melA: [[[0, 1], [0, 1], [4, 1], [4, 1]], [[5, 1], [5, 1], [4, 2]], [[3, 1], [3, 1], [2, 1], [2, 1]], [[1, 1], [1, 1], [0, 2]],
      [[4, 1], [4, 1], [3, 1], [3, 1]], [[2, 1], [2, 1], [1, 2]], [[4, 1], [4, 1], [3, 1], [3, 1]], [[2, 1], [2, 1], [1, 2]]] },
  onsen_pd: { bpm: 70, m: 4, key: 69, mode: 'min', lead: 'shaku', counter: 'flute', arp: 'harp', seed: 119, // "Sakura Sakura" (Japanese folk song)
    prog: { A: [1, 1, 1, [1, 6], 4, [4, 5], 1, 1], END: [1, 1, 1, [1, 6], 4, [4, 5], 4, 5] },
    melA: [[[0, 1], [0, 1], [1, 2]], [[0, 1], [0, 1], [1, 2]], [[0, 1], [1, 1], [2, 1], [1, 1]], [[0, 1], [1, 0.5], [0, 0.5], [-2, 2]],
      [[-3, 1], [-5, 1], [-3, 1], [-2, 1]], [[-3, 1], [-3, 0.5], [-5, 0.5], [-6, 2]], [[0, 1], [1, 1], [2, 1], [1, 1]], [[0, 4]]] },
  stadium_pd: { bpm: 98, m: 3, key: 60, mode: 'maj', lead: 'piano', counter: 'horn', seed: 110, // "Take Me Out to the Ball Game" (1908)
    prog: { A: [1, 1, 1, 5, 1, 1, 1, 5], END: [1, 1, 1, 5, 1, 1, 4, 5] },
    melA: [[[7, 2], [7, 1]], [[5, 1], [4, 1], [2, 1]], [[4, 3]], [[1, 3]], [[7, 2], [7, 1]], [[5, 1], [4, 1], [2, 1]], [[4, 3]], [[4, 3]]] },
  space_pd: { bpm: 72, m: 4, key: 60, mode: 'maj', lead: 'piano', counter: 'flute', choir: 1, seed: 122, // Beethoven, "Ode to Joy" (Symphony No. 9, 1824)
    prog: { A: [1, [1, 5], 1, 5, 1, [1, 5], 1, [5, 1]], B: [5, 1, 5, [1, 5], 1, [1, 5], 1, [5, 1]], END: [1, [1, 5], 1, 5, 1, [1, 5], 4, 5] },
    melA: [[[2, 1], [2, 1], [3, 1], [4, 1]], [[4, 1], [3, 1], [2, 1], [1, 1]], [[0, 1], [0, 1], [1, 1], [2, 1]], [[2, 1.5], [1, 0.5], [1, 2]],
      [[2, 1], [2, 1], [3, 1], [4, 1]], [[4, 1], [3, 1], [2, 1], [1, 1]], [[0, 1], [0, 1], [1, 1], [2, 1]], [[1, 1.5], [0, 0.5], [0, 2]]],
    melB: [[[1, 1], [1, 1], [2, 1], [0, 1]], [[1, 1], [2, 0.5], [3, 0.5], [2, 1], [0, 1]], [[1, 1], [2, 0.5], [3, 0.5], [2, 1], [1, 1]], [[0, 1], [1, 1], [-3, 2]],
      [[2, 1], [2, 1], [3, 1], [4, 1]], [[4, 1], [3, 1], [2, 1], [1, 1]], [[0, 1], [0, 1], [1, 1], [2, 1]], [[1, 1.5], [0, 0.5], [0, 2]]] },
  night:        { bpm: 72, m: 4, key: 62, mode: 'min', lead: 'piano', counter: 'horn', drive: 1, seed: 24 },
  boss:         { bpm: 98, m: 4, key: 64, mode: 'min', lead: 'horn', counter: 'violins', drive: 2, seed: 25 },
};
const SCALE = { maj: [0, 2, 4, 5, 7, 9, 11], min: [0, 2, 3, 5, 7, 8, 10] };

// Healing pass (tester: "힐링 스타일 음악", "크레센도로 멋있게"): every track slower and gentler — no driving eighths, a harp
// instead of a piano under the tune, longer reverb — and built as one long crescendo: the first eight bars almost a
// whisper, the strings swelling for sixteen bars into a full climax (choir, horn, a two-bar timpani roll), then settling.
const HEAL_BPM = { 98: 75, 90: 72, 88: 70, 84: 70, 80: 70, 75: 63, 72: 63, 70: 60 };
function compose(name, t0) {
  const t = Object.assign({}, t0, { bpm: HEAL_BPM[t0.bpm] || t0.bpm, drive: 0, arp: t0.arp || 'harp', choir: 1 });
  let s = t.seed * 9301 + 49297; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const BAR = t.m * PPQ, sc = SCALE[t.mode];
  // scale step k (0 = tonic of the lead octave) -> MIDI note. Minor V borrows the raised 7th (a real dominant).
  const leadBase = 53 + ((t.key - 53) % 12 + 12) % 12; // the lead's tonic between F3 and E4, so its tune stays at or under C6
  const pitch = (k, base = leadBase) => base + 12 * Math.floor(k / 7) + sc[((k % 7) + 7) % 7];
  const chordSteps = (deg, seventh) => [0, 2, 4].concat(seventh ? [6] : []).map(i => deg - 1 + i);
  const chordNotes = (deg, base, seventh) => chordSteps(deg, seventh).map(k => {
    let n = pitch(k, base); if (t.mode === 'min' && deg === 5 && ((k % 7) + 7) % 7 === 6) n += 1; return n; });
  const ev = [];
  const CH = {}; let nextCh = 0;
  const chan = prog => { if (CH[prog] === undefined) { CH[prog] = nextCh++; if (nextCh === 9) nextCh++; } return CH[prog]; };
  const note = (prog, tick, n, len, v) => {
    const c = chan(prog); v = Math.max(1, Math.min(127, Math.round(v)));
    ev.push([tick, [0x90 | c, n, v]], [tick + Math.max(40, len - 10), [0x80 | c, n, 0]]);
  };
  const cc = (prog, tick, num, val) => ev.push([tick, [0xb0 | chan(prog), num, Math.round(val)]]);
  const swell = (prog, bar0, bars, from, to) => { for (let i = 0; i <= bars * 4; i++) cc(prog, bar0 * BAR + i * BAR / 4, 11, from + (to - from) * i / (bars * 4)); };
  const bars = list => list.map(c => Array.isArray(c) ? c : [c]);

  // A melody for 8 bars over a progression: rhythm per bar from a small set, the first note of each bar a chord tone,
  // stepwise in between, one leap now and then answered by a step back, the peak in bar 6, long notes closing bars 4 and 8.
  const RH = t.m === 4 ? [[2, 1, 1], [1, 1, 2], [1.5, 0.5, 2], [3, 1], [1, 1, 1, 1], [2, 2]] : [[2, 1], [1, 1, 1], [1.5, 0.5, 1], [2, 1]];
  const LONG = t.m === 4 ? [[3, 1], [4]] : [[3], [2, 1]];
  function melody(prog, lift) {
    const arch = [0, 1, 2, 1, 2, 3, 4, 1].map(x => Math.min(4, x + lift - 1));
    let k = 7 + arch[0], last = 0; const out = [];
    bars(prog).forEach((cs, b) => {
      const r = (b === 3 || b === 7) ? LONG[(rnd() * LONG.length) | 0] : RH[(rnd() * RH.length) | 0];
      const tones = chordSteps(cs[0]).flatMap(x => [x, x + 7, x + 14]);
      const target = 7 + arch[b];
      let pos = 0;
      r.forEach((len, i) => {
        if (i === 0) k = tones.reduce((a, x) => Math.abs(x - (k + target) / 2) < Math.abs(a - (k + target) / 2) ? x : a, tones[0]);
        else if (last && Math.abs(last) > 1) k += -Math.sign(last);
        else if (rnd() < 0.15) k += (rnd() < 0.5 ? -3 : 3);
        else k += k < target ? 1 : k > target + 1 ? -1 : (rnd() < 0.5 ? 1 : -1);
        if (i === r.length - 1 && (b === 3 || b === 7)) k = tones.reduce((a, x) => Math.abs(x - k) < Math.abs(a - k) ? x : a, tones[0]);
        k = Math.max(2, Math.min(12, k));
        last = out.length ? k - out[out.length - 1].k : 0;
        out.push({ k, at: b * BAR + pos * PPQ, len: len * PPQ }); pos += len;
      });
    });
    return out;
  }
  const play = (prog, bar0, mel, v, shift = 0, contour = true) => mel.forEach(n =>
    note(prog, bar0 * BAR + n.at, pitch(n.k) + (n.acc || 0) + shift, n.len, v + (contour ? 10 * Math.sin(Math.PI * n.at / (8 * BAR)) : 0)));

  const P = t.prog ? Object.assign({ A2: t.prog.A, B: t.prog.A }, t.prog) : PROG[t.mode], lead = G[t.lead], counter = G[t.counter], arpP = G[t.arp || 'piano'];
  const bassBase = t.key - 24 - (t.key > 64 ? 12 : 0), padBase = t.key - 12;
  // A bed for 8 bars: a sustained string pad (closed voicing around the lead's lower octave), bass on each bar,
  // and a broken chord in gentle eighths (harp or piano) at low velocity.
  function bed(bar0, prog, v, { pad = true, arp = true, bass = 'cello' } = {}) {
    bars(prog).forEach((cs, i) => {
      const t0 = (bar0 + i) * BAR, half = BAR / cs.length;
      cs.forEach((deg, j) => {
        const at = t0 + j * half;
        if (pad) chordNotes(deg, padBase, true).forEach(n => note(G.slowstr, at, n, half, v - 8));
        note(G[bass], at, chordNotes(deg, bassBase)[0], half, v + 4);
        if (arp) {
          const tones = chordNotes(deg, padBase, true), steps = half / (PPQ / 2);
          for (let q = 0; q < steps; q++) {
            // a low, flowing broken chord (root down an octave, nothing above the lead's own octave): a bed, not a chime
            let n = [tones[0] - 12, tones[2] - 12, tones[0], tones[1], tones[3], tones[1], tones[2], tones[0]][q % 8];
            while (n > 72) n -= 12;
            note(arpP, at + q * PPQ / 2, n, PPQ * 2, v - 24 - (q % 2) * 6);
          }
        }
      });
    });
  }
  // Repeated eighths in the low strings: the drive under busy maps, the night and the boss (no drums needed).
  function drive(bar0, prog, v) {
    bars(prog).forEach((cs, i) => cs.forEach((deg, j) => {
      const half = BAR / cs.length, at = (bar0 + i) * BAR + j * half, root = chordNotes(deg, bassBase + 12)[0];
      for (let q = 0; q < half / (PPQ / 2); q++) note(G.violins, at + q * PPQ / 2, q % 4 === 2 ? root + 7 : root, PPQ / 2, v - (q % 2 ? 12 : 0));
    }));
  }
  // A countermelody of long guide tones (each chord's third, an octave up), two per bar, rising with the phrase.
  function guide(prog, bar0, v) {
    bars(prog).forEach((cs, i) => cs.forEach((deg, j) => {
      const half = BAR / cs.length, n = chordNotes(deg, t.key, true)[1 + ((i + j) % 2)];
      note(counter, (bar0 + i) * BAR + j * half, n, half, v + 6 * Math.sin(Math.PI * i / 8));
    }));
  }

  // a written tune (melA/melB: bars of [degree, beats, sharpen]) or one made by the rules above
  const fixed = bars8 => bars8.flatMap((bar, b) => { let pos = 0; return bar.map(([d, len, acc]) => { const n = { k: 7 + d, at: b * BAR + pos * PPQ, len: len * PPQ, acc: acc || 0 }; pos += len; return n; }); });
  const mA = t.melA ? fixed(t.melA) : melody(P.A, 0), mB = t.melB ? fixed(t.melB) : t.melA ? mA : melody(P.B, 2); // a written tune with one part sings it again at the climax
  const leadShift = t.lead === 'horn' ? -12 : 0;
  // A (0-7): the lead alone over a soft bed
  play(lead, 0, mA, 56, leadShift); bed(0, P.A, 48, { arp: true, pad: true });
  if (t.choir) bars(P.A).forEach((cs, i) => chordNotes(cs[0], padBase).forEach(n => note(G.choir, i * BAR, n, BAR, 34)));
  // A2 (8-15): the tune again, a woodwind countermelody, the strings fuller; a swell into B over the last two bars
  play(lead, 8, mA, 68, leadShift); bed(8, P.A2, 60); guide(P.A2, 8, 56);
  if (t.drive) drive(8, P.A2, 44 + 6 * t.drive);
  swell(G.slowstr, 0, 16, 36, 124); // the long crescendo: from a whisper at bar 1 to full strings at the climax
  for (let q = 0; q < 48; q++) note(G.timp, 14 * BAR + q * (2 * BAR) / 48, chordNotes(5, bassBase)[0] + 12, PPQ / 4, 20 + q * 1.6); // a two-bar roll into B
  // B (16-23): the climax. Tune in octaves (lead plus violins), horn guide tones, timpani on the downbeats.
  cc(G.slowstr, 16 * BAR, 11, 124);
  play(lead, 16, mB, 92, leadShift); play(G.violins, 16, mB, 84, leadShift + (t.lead === 'horn' ? 12 : 0));
  play(G.cello, 16, mB, 70, -24, false);
  bed(16, P.B, 80, { bass: 'contra' }); guide(P.B, 16, 74);
  bars(P.B).forEach((cs, i) => { if (i % 4 === 0) note(G.timp, (16 + i) * BAR, chordNotes(cs[0], bassBase)[0] + 12, PPQ * 2, 92); });
  chordNotes(P.B[0], padBase + 12).forEach(n => note(G.horn, 16 * BAR, n, BAR * 2, 72));
  chordNotes(P.B[4], padBase + 12).forEach(n => note(G.horn, 20 * BAR, n, BAR * 2, 76));
  if (t.drive) drive(16, P.B, 56 + 8 * t.drive);
  if (t.choir) bars(P.B).forEach((cs, i) => chordNotes(cs[0], padBase + 12).forEach(n => note(G.choir, (16 + i) * BAR, n, BAR, 48)));
  swell(G.slowstr, 22, 2, 124, 60);
  // A3 (24-31): settle. The lead softer, the bed thinning out, the last bars turned to the dominant for the loop.
  cc(G.slowstr, 24 * BAR, 11, 60);
  play(lead, 24, mA.filter(n => n.at < 6 * BAR), 64, leadShift); bed(24, P.END, 54, { arp: true });
  if (t.drive === 2) drive(24, P.END, 44);
  note(lead, 30 * BAR, pitch(4) + leadShift, BAR * 2 - PPQ, 56); // the fifth, held: the loop leans back into bar 1

  const END = 32 * BAR, head = [];
  for (const [prog, c] of Object.entries(CH)) {
    const p = +prog;
    const vol = { [G.piano]: 104, [G.slowstr]: 92, [G.violins]: 84, [G.cello]: 88, [G.contra]: 84, [G.harp]: 80, [G.timp]: 92, [G.horn]: 76, [G.choir]: 70 }[p] ?? 92;
    const pan = { [G.violins]: 44, [G.harp]: 84, [G.cello]: 76, [G.contra]: 70, [counter]: 52, [G.horn]: 74 }[p] ?? 64;
    head.push([0, [0xc0 | c, p]], [0, [0xb0 | c, 7, vol]], [0, [0xb0 | c, 10, pan]], [0, [0xb0 | c, 91, 80]], [0, [0xb0 | c, 93, p === G.slowstr ? 40 : 10]],
      [0, [0xb0 | c, 11, p === G.slowstr ? 70 : 110]], [0, [0xb0 | c, 74, p === G.piano ? 50 : 64]]); // 74: brightness, a little darker on the piano
  }
  const all = [...head, ...ev.filter(e => e[0] < END)].sort((a, b) => a[0] - b[0] || ((a[1][0] & 0xf0) === 0x80 ? -1 : 0) - ((b[1][0] & 0xf0) === 0x80 ? -1 : 0));
  const vlq = n => { const b = [n & 0x7f]; while ((n >>= 7)) b.unshift((n & 0x7f) | 0x80); return b; };
  const tempo = Math.round(60e6 / t.bpm);
  const body = [0, 0xff, 0x51, 3, tempo >> 16, (tempo >> 8) & 255, tempo & 255, 0, 0xff, 0x58, 4, t.m, 2, 24, 8];
  let last = 0;
  for (const [tick, e] of all) { body.push(...vlq(tick - last), ...e); last = tick; }
  body.push(...vlq(END - last), 0xff, 0x2f, 0);
  const u32 = n => [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255];
  const spb = SR * 60 / t.bpm; if (!Number.isInteger(spb)) throw new Error(`${name}: ${t.bpm} bpm is not a whole number of samples per beat`);
  return { bytes: new Uint8Array([...Buffer.from('MThd'), ...u32(6), 0, 0, 0, 1, PPQ >> 8, PPQ & 255, ...Buffer.from('MTrk'), ...u32(body.length), ...body]),
    loop: 32 * t.m * spb, programs: Object.keys(CH).map(Number) };
}

const [outDir, ...only] = process.argv.slice(2);
for (const [name, t] of Object.entries(T)) {
  if (only.length && !only.includes(name)) continue;
  const { bytes, loop, programs } = compose(name, t);
  await fs.writeFile(`${outDir}/bgm_${name}.mid`, bytes);
  console.log(name, loop, t.bpm, `${t.m}/4`, programs.join(','));
}
