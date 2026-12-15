// Layer: Unit — the story's chapter table from www/story.js (draft E, "그림자 친구들의 편지"), no DOM.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const St = require('../www/stages.js');
const Dex = require('../www/dex.js');
const Story = require('../www/story.js');

test('seven chapters cover every ladder region once, in map order', () => {
  assert.equal(Story.CHAPTERS.length, 7);
  assert.deepEqual(Story.CHAPTERS.flatMap(c => c.themes), St.REGIONS.map(r => r.theme));
  Story.CHAPTERS.forEach((c, k) => assert.equal(c.n, k + 1));
  for (const r of St.REGIONS) assert.ok(Story.chapterOf(r.theme), r.theme);
});

test('every chapter opens and closes with short panels whose pictures exist', () => {
  const www = path.join(__dirname, '..', 'www');
  for (const c of Story.CHAPTERS) {
    for (const part of [c.intro, c.outro]) {
      assert.ok(part.length >= 4 && part.length <= 6, `${c.n}: ${part.length} panels`); // 2026-12-15: chapters filled out (who, why, the guardian, what changed)
      for (const p of part) {
        const [k, v] = p.pic.split(':');
        const file = k === 'ghost' ? `img/art/ghost-${v}.webp` : k === 'map' ? `img/map/${v}.png` : `img/dex/${v}.png`;
        assert.ok(['ghost', 'map', 'dex'].includes(k) && fs.existsSync(path.join(www, file)), `${c.n}: ${p.pic}`);
        assert.ok(p.text.length > 0 && p.text.length <= 70, `${c.n}: a panel line fits the card (${p.text.length})`);
      }
    }
  }
});

test('the opening is a few full-screen paintings, each painted and under one subtitle line', () => {
  const www = path.join(__dirname, '..', 'www');
  assert.ok(Story.OPENING.length >= 3 && Story.OPENING.length <= 5);
  for (const p of Story.OPENING) {
    assert.ok(fs.existsSync(path.join(www, 'img', 'story', `${p.art}.webp`)), p.art);
    assert.ok(p.text.length > 0 && p.text.length <= 60, `a subtitle fits two lines (${p.text.length})`);
  }
});

test('every region has its picture-book line for the region page, none repeated', () => {
  const lines = St.REGIONS.map(r => Story.placeOf(r.theme));
  lines.forEach((v, k) => assert.ok(v.length >= 12 && v.length <= 40, `${St.REGIONS[k].theme}: fits the page (${v.length})`));
  assert.equal(new Set(lines).size, lines.length);
});

test('letters are book entries: the chapters share out every ladder entry, and the count follows the wallet', () => {
  const ladder = Dex.ENTRIES.filter(e => St.REGIONS.some(r => r.theme === e.theme)).map(e => e.id).sort();
  assert.deepEqual(Story.CHAPTERS.flatMap(c => Story.lettersOf(c)).sort(), ladder);
  const ch = Story.CHAPTERS[0], first = Story.lettersOf(ch)[0];
  assert.deepEqual(Story.letters({ dex: [] }, ch), { got: 0, all: Story.lettersOf(ch).length });
  assert.equal(Story.letters({ dex: [first] }, ch).got, 1);
});

test('every book entry has its letter: a short thank-you, none repeated', () => {
  const vals = Dex.ENTRIES.map(e => Story.letterOf(e.id));
  vals.forEach((v, k) => {
    const id = Dex.ENTRIES[k].id;
    assert.ok(v && v.includes('고마워'), `${id} has a thank-you`);
    assert.ok(v.length >= 18 && v.length <= 42 && !/[\n"]/.test(v), `${id}: fits the letter card (${v.length})`);
  });
  assert.equal(new Set(vals).size, vals.length);
});
