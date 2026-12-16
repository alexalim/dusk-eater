// Layer: Unit — www/sound.js tables (track per map, voice words, file names), no audio context.
const test = require('node:test');
const assert = require('node:assert/strict');
const { DuskSound } = require('../www/sound.js');
const St = require('../www/stages.js');

test('every map theme has its own background track (a season map plays the track of the map it is made of)', () => {
  const { BGM_LUFS } = DuskSound.files;
  for (const [theme, t] of Object.entries(St.THEMES)) assert.ok(BGM_LUFS[t.base || theme] !== undefined, theme);
});

test('a special-stage tune (<map>_pd) belongs to a ladder map, which also keeps its own track', () => {
  const { BGM_LUFS } = DuskSound.files;
  const pd = Object.keys(BGM_LUFS).filter(n => n.endsWith('_pd'));
  assert.ok(pd.length >= 9);
  for (const n of pd) { const map = n.slice(0, -3); assert.ok(St.REGIONS.some(r => r.theme === map), n); assert.ok(BGM_LUFS[map] !== undefined, map); }
});

test('the character voice: every word is syllables of a known vowel (or a short nasal hum), each a short, rising or falling pitch', () => {
  const { VOWELS, WORDS } = DuskSound.voice;
  for (const [name, w] of Object.entries(WORDS)) {
    assert.ok(w.length >= 1 && w.some(s => VOWELS[s[0]]), `${name} says a vowel`);
    for (const s of w) {
      if (s[0] === 'n' || s[0] === 'm') { assert.ok(s[1] > 0 && s[1] < 0.15, `${name}: hum ${s}`); continue; }
      assert.ok(VOWELS[s[0]], `${name}: vowel ${s[0]}`);
      assert.ok(s[1] > 0 && s[1] <= 0.4 && s[2] > 0.5 && s[2] < 2 && s[3] > 0.5 && s[3] < 2, `${name}: ${s}`);
    }
    assert.ok(w.reduce((a, s) => a + s[1], 0) < 0.6, `${name} stays a quick word`);
  }
});

test('say() remembers what was said even with no audio context (the game calls it the same way either way)', () => {
  DuskSound.sfx.say('wow'); DuskSound.sfx.say('nope');
  assert.equal(DuskSound.sfx.lastSaid.at(-1), 'wow');
});

test('recorded sounds: every effect and background track the code names has its file, and every map has a track', () => {
  const fs = require('node:fs'), path = require('node:path'), www = path.join(__dirname, '../www');
  const { SFX_FILES, BGM_LUFS, EAT_FILE } = DuskSound.files;
  for (const n of SFX_FILES) assert.ok(fs.existsSync(path.join(www, `audio/sfx/${n}.m4a`)), `sfx ${n}`);
  for (const n of Object.keys(BGM_LUFS)) assert.ok(fs.existsSync(path.join(www, `audio/bgm/bgm_${n}.m4a`)), `bgm ${n}`);
  for (const [theme, t] of Object.entries(St.THEMES)) assert.ok(BGM_LUFS[t.base || theme] !== undefined, `track for ${theme}`);
  for (const k of ['car', 'bus', 'tree', 'bench', 'building', 'cat', 'cow', 'gull', 'zombie']) assert.ok(SFX_FILES.includes(EAT_FILE(k)), `eat sound for ${k}`);
  for (const k of ['person', 'grandma', 'guard', 'boss']) assert.equal(EAT_FILE(k), 'eat_person', `a person's file for ${k}`);
  for (const w of Object.keys(DuskSound.voice.WORDS)) assert.ok(SFX_FILES.includes(`voice_${w}_1`), `voice file for ${w}`);
});

test('every effect still runs with no audio context (falls back quietly)', () => {
  const sfx = DuskSound.sfx;
  for (const k of ['tap', 'star', 'coin', 'level', 'lit', 'night', 'grow', 'hit', 'tick', 'spit', 'yuck', 'dash', 'parade', 'win', 'lose']) sfx[k]();
  sfx.gulp(0.8, 4); sfx.combo(3); sfx.shard('bolt'); sfx.rain(2); sfx.wind(2); sfx.chime(); sfx.voice('car'); sfx.voice('person');
});

test("Dusk's lines are babbled one syllable per Hangul syllable, on its own vowel, lifting at a ! or ?", () => {
  const { syllables, VOWELS } = DuskSound.voice;
  const s = syllables('퉤! 좀비가 날아갔어요');
  assert.equal(s.length, 9);
  assert.deepEqual(s.map(x => x.v).join(''), 'eoiaaaaoo'); // 퉤 좀 비 가 날 아 갔 어 요
  assert.ok(s[0].lift && !s[1].lift, 'the ! lifts the syllable before it');
  assert.ok(s[1].nasal && s[4].stop && !s[3].stop, 'ㅁ hums, ㄹ closes, an open 가 does neither');
  for (const x of syllables('가갸거겨고교구규그기개게괘궤귀긔')) assert.ok(VOWELS[x.v], x.v);
  DuskSound.sfx.speak('안녕?'); DuskSound.sfx.speak('abc');
  assert.equal(DuskSound.sfx.lastSpoken.at(-1), '안녕?'); // no Hangul, nothing to say
});

// Layer: Unit — bus levels (tester: "효과음 볼륨이 너무 커"): effects sit at half the old 0.6, and the on/off switch
// restores the same level start-up uses (it once brought music back at 0.22 instead of 0.3).
test('effects bus is halved and switches restore the start-up levels', () => {
  const fs = require('node:fs'), path = require('node:path');
  const src = fs.readFileSync(path.join(__dirname, '../www/sound.js'), 'utf8');
  assert.ok(DuskSound.BUS.sfx <= 0.3, `effects bus ${DuskSound.BUS.sfx}`);
  assert.ok(!/level = kind === 'sfx' \? 0\.6/.test(src) && /BUS\[kind\]/.test(src), 'setOn uses the shared levels');
});

// Layer: Unit — cute sounds only (tester: "훼액 휘잉 … 뿅뿅만", "기계음 … 제거하고 귀엽게"): the sung voice is off, the
// wind and rain loops are gone and a ride answers with pops; the instrument effects heard in play are bubbles now.
test('in play only bubbles: no voice, no wind or rain loop, rides pop', () => {
  const fs = require('node:fs'), path = require('node:path');
  const src = fs.readFileSync(path.join(__dirname, '../www/sound.js'), 'utf8');
  assert.match(src, /const VOICE_ON = false;/);
  assert.match(src, /rain\(\) \{\}, wind\(\) \{\}/);
  assert.match(src, /scream\(n = 3\) \{[^}]*'eat_pop'/);
  const bub = fs.readFileSync(path.join(__dirname, '../tools/audio/bubbles.py'), 'utf8');
  for (const n of ['tick', 'hit', 'shard', 'spit', 'grow', 'night', 'eat_reindeer']) assert.match(bub, new RegExp(`'${n}':\\s+\\(`), `${n} is a bubble`);
});

// Layer: Unit — no synth pad in any effect (tester: "신시사이저 … 쉬익 쎄엥"): GM 88-103 (pads, synth effects) are out.
test('effect cues use acoustic instruments only, no synth pads', () => {
  const fs = require('node:fs'), path = require('node:path');
  const src = fs.readFileSync(path.join(__dirname, '../tools/audio/sfx.mjs'), 'utf8');
  const progs = [...src.matchAll(/prog: \{([^}]*)\}/g)].flatMap(m => [...m[1].matchAll(/\d+:\s*(\d+)/g)].map(x => Number(x[1])));
  assert.ok(progs.length > 10, 'cues found');
  assert.deepEqual(progs.filter(p => p >= 88 && p <= 103), [], 'no pad or synth-effect programs');
});

// Layer: Unit — music plucked and struck (tester: "신시사이저 … 쉬익 쎄엥"): no bowed strings (GM 40-44, 48-51), choir
// or voice (52-54), breathy pipes (75-79) or synth pads and effects (88-103) in the score's instrument table.
test('background music uses no bowed, sung, breathy or synth instruments', () => {
  const fs = require('node:fs'), path = require('node:path');
  const src = fs.readFileSync(path.join(__dirname, '../tools/audio/score.mjs'), 'utf8');
  const table = src.match(/const G = \{([^}]*)\}/)[1];
  const progs = [...table.matchAll(/(\w+):\s*(\d+)/g)].map(m => [m[1], Number(m[2])]);
  const bad = progs.filter(([, p]) => (p >= 40 && p <= 44) || (p >= 48 && p <= 54) || (p >= 75 && p <= 79) || (p >= 88 && p <= 103));
  assert.deepEqual(bad, []);
  assert.match(src, /\[0, \[0xb0 \| c, 91, 80\]\]/, 'reverb send eased to 80');
});

// Layer: Unit — sound comes back after a payment sheet (tester, 2026-12-16: "구매 후 갈아끼고 게임 하니까 소리가 꺼짐"): iOS
// can leave the context 'running' with its clock standing still. The next tap must swap it; a healthy one stays.
test('a context that says running but stands still is replaced at the next tap, and so is one after a store sheet', () => {
  const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
  const src = fs.readFileSync(path.join(__dirname, '../www/sound.js'), 'utf8');
  const param = () => ({ value: 0, setTargetAtTime() {}, setValueAtTime() {} }), taps = [], made = [];
  const node = () => ({ gain: param(), connect: x => x, start() {}, stop() {} });
  let now = 0, tick = null;
  class FakeContext {
    constructor() { made.push(this); this.state = 'running'; this.currentTime = 0; this.destination = {}; }
    createGain() { return node(); } createBufferSource() { return node(); } createBuffer() { return {}; }
    close() { this.state = 'closed'; return Promise.resolve(); } resume() { return Promise.resolve(); }
  }
  const root = { AudioContext: FakeContext, addEventListener: (ev, f) => { if (ev === 'pointerdown') taps.push(f); } };
  vm.runInNewContext(src.replace('})(this);', '})(root);'), { root, setInterval: f => { tick = f; return 1; }, clearInterval() {}, Date: { now: () => now }, console });
  const run = (ms, moving) => { for (let t = 0; t < ms; t += 100) { now += 100; if (moving) made.at(-1).currentTime += 0.1; tick(); } };
  const tap = () => taps.forEach(f => f());
  root.DuskSound.music.start(); tap(); run(3000, true); tap();
  assert.equal(made.length, 1, 'a healthy context is left alone');
  run(1500, false); tap();
  assert.equal(made.length, 2, 'the standing clock was noticed');
  assert.equal(made[0].state, 'closed');
  run(3000, true); tap(); assert.equal(made.length, 2);
  root.DuskSound.renew(); tap(); assert.equal(made.length, 3, 'after a store sheet a new one is made');
});
