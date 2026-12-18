// Three.js renderer. Game logic hands over plain state; this file owns everything visual.
// World (x, y) maps to three.js (x, height, y), so screen-up is world -y as in the 2D version.
(function (root) {
  'use strict';
  const T = root.THREE;
  const TILT = 50 * Math.PI / 180; // tilted further (redesign guide): walls, awnings and faces show, not just rooftops

  const col = c => new T.Color(c);
  // A unit box with rounded edges (tester: "everything looks like blocks"): a rounded square extruded with a bevel, centred
  // and scaled back to 1 x 1 x 1 so it drops in wherever a box part was.
  function roundedBox(curve, bevel) {
    const h = 0.32, k = 0.1, sh = new T.Shape();
    sh.moveTo(-h + k, -h); sh.lineTo(h - k, -h); sh.quadraticCurveTo(h, -h, h, -h + k); sh.lineTo(h, h - k); sh.quadraticCurveTo(h, h, h - k, h);
    sh.lineTo(-h + k, h); sh.quadraticCurveTo(-h, h, -h, h - k); sh.lineTo(-h, -h + k); sh.quadraticCurveTo(-h, -h, -h + k, -h);
    const g = new T.ExtrudeGeometry(sh, { depth: 0.64, curveSegments: curve, bevelEnabled: true, bevelThickness: 0.18, bevelSize: 0.18, bevelSegments: bevel });
    g.center(); g.computeBoundingBox();
    const z = g.boundingBox.getSize(new T.Vector3());
    g.scale(1 / z.x, 1 / z.y, 1 / z.z);
    return g;
  }
  const unit = {
    rbox: roundedBox(4, 3),
    box: new T.BoxGeometry(1, 1, 1),
    cyl: new T.CylinderGeometry(1, 1, 1, 14),
    disc: new T.CylinderGeometry(1, 1, 1, 30), // big flat ground decals (ponds, plazas): round at any size
    sphere: new T.SphereGeometry(1, 14, 10),
    blob: new T.SphereGeometry(1, 10, 8),
    cone: new T.ConeGeometry(1, 1, 12),
    capsule: new T.CapsuleGeometry(1, 2, 4, 10), // radius 1, 4 tall
  };
  // Low-poly versions for the hundreds of small instanced props: an InstancedMesh draws every
  // instance, on screen or not, so these segment counts dominate the triangle budget.
  const low = {
    box: unit.box,
    rbox: roundedBox(1, 1),
    cyl: new T.CylinderGeometry(1, 1, 1, 7),
    sphere: new T.SphereGeometry(1, 7, 5),
    blob: new T.SphereGeometry(1, 8, 5),
    cone: new T.ConeGeometry(1, 1, 6),
    capsule: new T.CapsuleGeometry(1, 2, 2, 6),
  };
  // A part is a unit geometry scaled by [sx, sy, sz] * object radius, lifted by y * r and
  // shifted by o = [forward, side] * r in the object's own frame. color 'inst' takes the object's
  // own color; glow parts ignore lighting (headlights).
  const P = (geo, s, y, color, o, glow, tex) => ({ geo, s, y, color, o, glow, tex });
  // A painted sign board (tex = the words), unlit so it reads at night too: drawn once per word.
  const signTextures = {};
  function signTex(text) {
    if (signTextures[text]) return signTextures[text];
    // The box's top face maps the canvas's width along the part's forward (long) side, so the words run along the board.
    const c = document.createElement('canvas'); c.width = 256; c.height = 128;
    const g = c.getContext('2d');
    g.fillStyle = '#fff5d6'; g.fillRect(0, 0, 256, 128);
    g.strokeStyle = '#7a1f1f'; g.lineWidth = 12; g.strokeRect(6, 6, 244, 116);
    g.fillStyle = '#c8102e'; g.font = 'bold 92px -apple-system, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 128, 68);
    const t = new T.CanvasTexture(c); t.anisotropy = 4;
    return (signTextures[text] = t);
  }
  const HAIR = '#4a3426', SKIN = '#f6d2b0';
  // Prop parts drawn into the shadow map: the crown, canopy or body only (no trunks, poles, fruit or ornaments), the same
  // shapes the game's shade rule models (index.html SHADE, core propShadow). type -> part indices.
  const CASTERS = { tree: [1, 2], persimmon: [1], ginkgo: [1, 2, 3, 4], pine: [1, 2], xtree: [1, 2, 3], palm: [1, 2, 3, 4, 5, 6],
    parasol: [1], tent: [0], haystack: [0, 1], stall: [0, 1], container: [0, 1], acacia: [1, 2], igloo: [0], supplybox: [0], gyesu: [1, 2], kelp: [4], clam: [0, 1] };
  // Big things of each place (index.html giants): the same shapes scaled up, so they shade the same way, plus the rides,
  // whose only shade is a solid part (a station box, a canopy): rims, tracks and chains are open, so they cast nothing.
  Object.assign(CASTERS, { bigtree: CASTERS.tree, bigpine: CASTERS.pine, bighay: CASTERS.haystack, bigparasol: CASTERS.parasol,
    bigpersimmon: CASTERS.persimmon, bigstall: CASTERS.stall, bigpalm: CASTERS.palm, bigtent: CASTERS.tent, bigbox: CASTERS.container, bigacacia: CASTERS.acacia, bigigloo: CASTERS.igloo, bigsupply: CASTERS.supplybox, biggyesu: CASTERS.gyesu, bigclam: CASTERS.clam,
    biggift: [0, 1, 2], wheel: [0], coaster: [0], swing: [0] });
  // A person: body in the instance color, head, hair or hat, plus any extra parts.
  const human = (hat = HAIR, extra = []) => [P('capsule', [0.55, 0.5, 0.55], 1.0, 'inst'), P('sphere', [0.55, 0.55, 0.55], 2.45, SKIN),
    P('sphere', [0.58, 0.32, 0.58], 2.7, hat)].concat(extra);
  // A part that circles (spin): round a vertical wheel's hub at height c, or (flat) round the pole; w = turns in radians/s.
  const spin = (p, sp) => Object.assign(p, { spin: sp });
  // A part turned in place (rot): yaw round the pole, then pitch, so a frond points outward and droops.
  const tilt = (p, yaw, pitch) => Object.assign(p, { rot: [yaw, pitch] });
  const frond = a => tilt(P('sphere', [0.5, 0.06, 0.2], 2.56, 'inst', [Math.cos(a) * 0.44, Math.sin(a) * 0.44]), -a, -0.42);
  const COASTER_Y = a => 0.7 + 1.6 * ((1 + Math.cos(a)) / 2) ** 2; // track height round the loop: one big hill at the +x end
  const PARTS = {
    person:    [P('capsule', [0.55, 0.5, 0.55], 1.0, 'inst'), P('sphere', [0.55, 0.55, 0.55], 2.45, SKIN), P('sphere', [0.58, 0.32, 0.58], 2.7, HAIR)],
    worker:    [P('capsule', [0.55, 0.5, 0.55], 1.0, 'inst'), P('sphere', [0.55, 0.55, 0.55], 2.45, SKIN), P('sphere', [0.62, 0.36, 0.62], 2.72, '#f2c14e')],
    // a zombie: green skin, dark hair, torn clothes in the instance color, both arms out in front (forward is +x)
    // (TestFlight: "hard to tell apart in a crowd") so the skin is a louder green, the eyes glow and never dim at night
    zombie:    [P('capsule', [0.55, 0.5, 0.55], 1.0, 'inst'), P('sphere', [0.55, 0.55, 0.55], 2.45, '#8fe07a'), P('sphere', [0.3, 0.2, 0.34], 2.88, '#2a3a1e', [-0.12, 0]), // a bald green head with a tuft, so it reads green from above
                P('box', [0.9, 0.22, 0.22], 1.9, '#8fe07a', [0.6, 0.35]), P('box', [0.9, 0.22, 0.22], 1.9, '#8fe07a', [0.6, -0.35]),
                P('sphere', [0.13, 0.13, 0.13], 2.5, '#eaff5c', [0.48, 0.2], true), P('sphere', [0.13, 0.13, 0.13], 2.5, '#eaff5c', [0.48, -0.2], true),
                P('cyl', [1.0, 0.07, 1.0], 3.45, '#d94fff', undefined, true), P('cyl', [0.72, 0.09, 0.72], 3.45, '#f3c6ff', undefined, true), // a violet halo over the head: flat, so it shows from above
                // a "좀비" sign on a post above the halo (TestFlight ask): the board lies flat so the word reads from the camera
                P('cyl', [0.1, 1.3, 0.1], 4.0, '#6b4a2b', [-0.25, 0]), P('box', [3.0, 0.06, 1.6], 4.65, '#fff5d6', [-0.25, 0], true, '좀비')],
    cat:       [P('blob', [1.1, 0.6, 0.6], 0.6, 'inst'), P('sphere', [0.5, 0.48, 0.5], 1.05, 'inst', [1.0, 0]),
                P('cone', [0.17, 0.4, 0.17], 1.55, 'inst', [1.05, 0.26]), P('cone', [0.17, 0.4, 0.17], 1.55, 'inst', [1.05, -0.26]),
                P('cyl', [0.12, 1.0, 0.12], 1.0, 'inst', [-1.1, 0])],
    gull:      [P('blob', [0.8, 0.6, 0.6], 0.9, 'inst'), P('box', [0.5, 0.12, 2.6], 1.0, '#e6e6e0'), P('cone', [0.12, 0.35, 0.12], 0.9, '#f2a33a', [0.85, 0])],
    trash:     [P('cyl', [0.8, 1.8, 0.8], 0.9, 'inst'), P('cyl', [0.9, 0.22, 0.9], 1.9, '#4d6449')],
    crate:     [P('box', [1.8, 1.8, 1.8], 0.9, 'inst'), P('box', [1.86, 0.3, 1.86], 0.9, '#8a6238')],
    buoy:      [P('cyl', [0.9, 1.0, 0.9], 0.5, 'inst'), P('cone', [0.55, 1.2, 0.55], 1.6, '#ffffff')],
    bench:     [P('box', [2.2, 0.25, 0.8], 0.6, 'inst'), P('box', [2.2, 0.6, 0.15], 1.0, 'inst', [0, -0.35])],
    container: [P('box', [2.6, 1.2, 1.2], 0.6, 'inst'), P('box', [2.64, 0.08, 1.24], 1.2, '#e8e4dc')],
    // a lumpy crown (redesign guide): three smaller balls poke out of the big one. They cast nothing (CASTERS), so the
    // drawn shade stays the two balls the rule models.
    tree:      [P('cyl', [0.25, 1.4, 0.25], 0.7, '#7a5233'), P('blob', [1.0, 0.85, 1.0], 1.8, 'inst'), P('blob', [0.68, 0.6, 0.68], 2.5, '#5fb86a'),
                P('blob', [0.5, 0.46, 0.5], 2.05, 'inst', [0.62, 0.3]), P('blob', [0.46, 0.42, 0.46], 2.0, '#74c97c', [-0.56, -0.42]),
                P('blob', [0.42, 0.4, 0.42], 2.2, 'inst', [-0.18, 0.66])],
    car:       [P('box', [1.6, 0.32, 1.16], 0.18, '#26262e'), P('box', [2.0, 0.5, 1.1], 0.5, 'inst'), P('box', [1.1, 0.42, 0.96], 0.96, '#9fc3e6', [-0.1, 0]),
                P('box', [0.95, 0.08, 0.9], 1.2, 'inst', [-0.1, 0]), P('box', [0.06, 0.16, 0.8], 0.55, '#fff3c4', [1.0, 0], true)],
    boat:      [P('box', [2.0, 0.5, 0.9], 0.25, 'inst'), P('box', [0.7, 0.6, 0.6], 0.8, '#3d5a80'), P('cyl', [0.06, 1.8, 0.06], 1.3, '#dddddd', [0.5, 0])],
    // the six later maps
    astronaut: [P('capsule', [0.62, 0.55, 0.62], 1.0, 'inst'), P('sphere', [0.68, 0.68, 0.68], 2.5, '#f4f6fa'), P('sphere', [0.5, 0.42, 0.3], 2.5, '#3a4a7a', [0.3, 0])],
    rocket:    [P('cyl', [0.9, 3.2, 0.9], 1.9, 'inst'), P('sphere', [0.9, 1.2, 0.9], 3.6, '#e2674f'), P('box', [2.6, 0.9, 0.25], 0.6, '#e2674f'), P('box', [0.25, 0.9, 2.6], 0.6, '#e2674f')],
    tank:      [P('box', [2.4, 1.6, 1.6], 0.9, 'inst'), P('box', [2.5, 0.25, 1.7], 1.8, '#f4f1ea'), P('box', [2.5, 0.25, 1.7], 0.12, '#f4f1ea')],
    penguin:   [P('capsule', [0.5, 0.5, 0.5], 0.8, 'inst'), P('sphere', [0.36, 0.6, 0.2], 0.85, '#f4f6fa', [0.3, 0]), P('sphere', [0.16, 0.1, 0.16], 1.5, '#f2a03a', [0.42, 0])],
    // a bather in a hot spring (index.html springs): no tub of their own, shoulders at the water, a towel on the head
    soaker:    [P('capsule', [0.62, 0.32, 0.5], 0.08, SKIN), P('sphere', [0.5, 0.5, 0.5], 0.62, SKIN), P('box', [0.6, 0.12, 0.5], 0.98, '#f4f6fa')],
    bather:    [P('cyl', [1.3, 0.7, 1.3], 0.35, 'inst'), P('cyl', [1.15, 0.06, 1.15], 0.72, '#9fd8e8'), P('sphere', [0.5, 0.5, 0.5], 1.05, SKIN), P('box', [0.6, 0.12, 0.5], 1.4, '#f4f6fa')],
    bucket:    [P('cyl', [0.7, 0.8, 0.7], 0.4, 'inst'), P('cyl', [0.6, 0.05, 0.6], 0.82, '#9fd8e8')],
    lantern:   [P('cyl', [0.05, 2.2, 0.05], 1.1, '#5a4030'), P('sphere', [0.7, 0.85, 0.7], 2.4, 'inst'), P('cyl', [0.4, 0.12, 0.4], 3.2, '#3a2a2a')],
    suitcase:  [P('box', [1.0, 1.3, 0.5], 0.75, 'inst'), P('box', [0.5, 0.5, 0.08], 1.65, '#3a3a44')],
    pilot:     human(HAIR, [P('cyl', [0.62, 0.2, 0.62], 2.95, '#1f2a50')]),
    kid:       [P('capsule', [0.45, 0.4, 0.45], 0.75, 'inst'), P('sphere', [0.5, 0.5, 0.5], 1.85, SKIN), P('sphere', [0.52, 0.3, 0.52], 2.05, HAIR)],
    slide:     [P('box', [0.9, 2.4, 0.9], 1.2, '#8fd3e8'), P('box', [3.2, 0.25, 0.9], 1.3, 'inst', [1.6, 0]), P('box', [0.9, 0.2, 0.9], 2.5, '#ffd25c')],
    // three more of their own for each of the six later maps (tester: "why is the book so short?")
    satellite: [P('box', [0.9, 0.9, 0.9], 1.2, 'inst'), P('box', [2.8, 0.06, 0.8], 1.2, '#3a5aa8'), P('cyl', [0.05, 0.8, 0.05], 2.0, '#dddddd'),
                P('sphere', [0.18, 0.18, 0.18], 2.45, '#ffd25c', [0, 0], true)],
    alien:     [P('capsule', [0.5, 0.45, 0.5], 0.8, 'inst'), P('sphere', [0.62, 0.55, 0.62], 1.85, 'inst'), P('sphere', [0.16, 0.2, 0.12], 1.95, '#1a1a2a', [0.5, 0.18]),
                P('sphere', [0.16, 0.2, 0.12], 1.95, '#1a1a2a', [0.5, -0.18]), P('cyl', [0.04, 0.5, 0.04], 2.55, '#5a6a7a'), P('sphere', [0.14, 0.14, 0.14], 2.85, '#ffd25c', [0, 0], true)],
    moonrock:  [P('blob', [1.0, 0.7, 1.0], 0.5, 'inst'), P('blob', [0.5, 0.4, 0.5], 0.3, 'inst', [0.7, 0.4]), P('cone', [0.38, 1.2, 0.38], 1.2, '#9fe8ff', [-0.2, 0.1], true), P('cone', [0.24, 0.8, 0.24], 0.95, '#c8f4ff', [0.15, -0.35], true)],
    jellyfish: [P('sphere', [0.8, 0.55, 0.8], 2.0, 'inst'), P('cyl', [0.05, 1.3, 0.05], 1.2, '#ffd6f0', [0.3, 0]), P('cyl', [0.05, 1.1, 0.05], 1.3, '#ffd6f0', [-0.2, 0.25]),
                P('cyl', [0.05, 1.2, 0.05], 1.25, '#ffd6f0', [-0.15, -0.28])],
    turtle:    [P('sphere', [0.9, 0.45, 1.0], 0.45, 'inst'), P('sphere', [0.3, 0.3, 0.3], 0.4, '#c8d89a', [0.95, 0]), P('box', [0.4, 0.08, 1.7], 0.22, '#c8d89a', [0.35, 0]),
                P('box', [0.3, 0.08, 1.2], 0.22, '#c8d89a', [-0.5, 0])],
    seal:      [P('sphere', [1.1, 0.55, 0.6], 0.55, 'inst'), P('sphere', [0.45, 0.45, 0.45], 1.0, 'inst', [0.75, 0]), P('sphere', [0.1, 0.1, 0.1], 1.0, '#2a2a2a', [1.18, 0]),
                P('sphere', [0.3, 0.3, 0.3], 1.65, '#ff5d73', [0.85, 0])],
    monkey:    [P('capsule', [0.5, 0.45, 0.5], 0.8, 'inst'), P('sphere', [0.5, 0.5, 0.5], 1.8, 'inst'), P('sphere', [0.32, 0.3, 0.2], 1.75, '#ff9e9e', [0.32, 0]),
                P('box', [0.45, 0.1, 0.35], 2.25, '#f4f6fa')],
    eggbasket: [P('cyl', [0.9, 0.4, 0.9], 0.2, 'inst'), P('sphere', [0.3, 0.38, 0.3], 0.55, '#f4ead8', [0.25, 0.2]), P('sphere', [0.3, 0.38, 0.3], 0.55, '#f4ead8', [-0.25, 0.2]),
                P('sphere', [0.3, 0.38, 0.3], 0.55, '#efe0c8', [0.05, -0.28]), P('sphere', [0.3, 0.38, 0.3], 0.75, '#f4ead8', [0, 0])],
    geta:      [P('box', [1.2, 0.16, 0.48], 0.3, 'inst', [0, 0.36]), P('box', [1.2, 0.16, 0.48], 0.3, 'inst', [0, -0.36]),
                P('box', [0.12, 0.2, 0.44], 0.1, '#5a3a24', [0.35, 0.36]), P('box', [0.12, 0.2, 0.44], 0.1, '#5a3a24', [-0.35, 0.36]),
                P('box', [0.12, 0.2, 0.44], 0.1, '#5a3a24', [0.35, -0.36]), P('box', [0.12, 0.2, 0.44], 0.1, '#5a3a24', [-0.35, -0.36]),
                P('box', [0.12, 0.16, 0.36], 0.45, '#c0392b', [0.25, 0.36]), P('box', [0.12, 0.16, 0.36], 0.45, '#c0392b', [0.25, -0.36])],
    skewer:    [P('cyl', [0.06, 2.4, 0.06], 1.2, '#d9b98a'), P('sphere', [0.36, 0.34, 0.36], 1.2, 'inst'), P('sphere', [0.36, 0.34, 0.36], 1.6, 'inst'),
                P('sphere', [0.36, 0.34, 0.36], 2.0, 'inst')],
    fishbread: [P('sphere', [1.0, 0.35, 0.55], 0.35, 'inst'), P('box', [0.32, 0.3, 0.55], 0.35, 'inst', [-0.95, 0]), P('sphere', [0.08, 0.08, 0.08], 0.55, '#5a3a1a', [0.55, 0.18])],
    hotteok:   [P('cyl', [1.15, 0.05, 1.15], 0.03, '#f4f1ea'), P('cyl', [0.9, 0.2, 0.9], 0.17, 'inst'), P('cyl', [0.5, 0.04, 0.5], 0.29, '#8a4a1a')],
    passenger: human(HAIR, [P('box', [0.5, 0.75, 0.32], 1.2, '#5bc0eb', [-0.42, 0]), P('box', [0.55, 0.7, 0.3], 0.35, '#ff5d73', [0.6, 0.35])]),
    bagcart:   [P('box', [1.7, 0.1, 0.9], 0.4, '#8a8f9a'), P('box', [0.08, 1.2, 0.9], 0.95, '#8a8f9a', [-0.85, 0]), P('box', [0.75, 0.55, 0.65], 0.75, 'inst', [0.15, 0]),
                P('box', [0.55, 0.42, 0.5], 1.22, '#ff5d73', [0.25, 0]), P('cyl', [0.15, 0.1, 0.15], 0.12, '#26262e', [0.6, 0.35]), P('cyl', [0.15, 0.1, 0.15], 0.12, '#26262e', [-0.6, -0.35])],
    dutybag:   [P('box', [0.8, 0.9, 0.35], 0.45, 'inst'), P('box', [0.42, 0.28, 0.04], 1.02, '#c8a060')],
    seesaw:    [P('box', [0.45, 0.7, 0.6], 0.35, '#8fd3e8'), P('box', [3.4, 0.15, 0.5], 0.8, 'inst'), P('box', [0.32, 0.42, 0.5], 1.05, '#ffd25c', [1.5, 0]),
                P('box', [0.32, 0.42, 0.5], 1.05, '#ffd25c', [-1.5, 0])],
    sandpail:  [P('cyl', [0.6, 0.7, 0.6], 0.35, 'inst'), P('cyl', [0.05, 0.9, 0.05], 0.85, '#ffd25c', [0.45, 0]), P('box', [0.28, 0.06, 0.36], 0.4, '#ffd25c', [0.45, 0])],
    junglegym: [P('cyl', [0.1, 2.4, 0.1], 1.2, 'inst', [1.1, 1.1]), P('cyl', [0.1, 2.4, 0.1], 1.2, 'inst', [-1.1, 1.1]), P('cyl', [0.1, 2.4, 0.1], 1.2, 'inst', [1.1, -1.1]),
                P('cyl', [0.1, 2.4, 0.1], 1.2, 'inst', [-1.1, -1.1]), P('box', [2.3, 0.1, 2.3], 2.4, '#ffd25c'), P('box', [2.3, 0.1, 0.1], 1.2, '#ff9ec4', [0, 1.1]),
                P('box', [2.3, 0.1, 0.1], 1.2, '#ff9ec4', [0, -1.1]), P('box', [0.1, 0.1, 2.3], 1.2, '#8fd3e8', [1.1, 0]), P('box', [0.1, 0.1, 2.3], 1.2, '#8fd3e8', [-1.1, 0])],
    kiosk:     [P('box', [2.0, 1.4, 2.0], 0.7, 'inst'), P('box', [2.3, 0.2, 2.3], 1.5, '#f4f1ea'), P('box', [2.32, 0.3, 0.3], 1.3, '#d9534f', [0, 1.0])],
    // city
    officer:   [P('capsule', [0.55, 0.5, 0.55], 1.0, 'inst'), P('sphere', [0.55, 0.55, 0.55], 2.45, SKIN), P('sphere', [0.58, 0.3, 0.58], 2.72, '#2a2420'),
                P('box', [0.5, 0.4, 0.15], 0.8, '#5a3d2b', [0, 0.7])],
    vending:   [P('box', [1.0, 2.2, 0.8], 1.1, 'inst'), P('box', [0.06, 1.2, 0.6], 1.4, '#cfe8ff', [0.52, 0], true)],
    taxi:      [P('box', [1.6, 0.32, 1.16], 0.18, '#26262e'), P('box', [2.0, 0.5, 1.1], 0.5, 'inst'), P('box', [1.1, 0.42, 0.96], 0.96, '#9fc3e6', [-0.1, 0]),
                P('box', [0.95, 0.08, 0.9], 1.2, 'inst', [-0.1, 0]), P('box', [0.3, 0.2, 0.5], 1.34, '#fff3c4', [-0.1, 0], true),
                P('box', [0.06, 0.16, 0.8], 0.55, '#fff3c4', [1.0, 0], true)],
    bus:       [P('box', [2.2, 0.3, 0.95], 0.15, '#26262e'), P('box', [2.4, 0.9, 1.0], 0.65, 'inst'), P('box', [2.42, 0.28, 1.02], 0.85, '#9fc3e6'),
                P('box', [0.06, 0.14, 0.7], 0.45, '#fff3c4', [1.2, 0], true)],
    // amusement park
    visitor:   [P('capsule', [0.55, 0.5, 0.55], 1.0, 'inst'), P('sphere', [0.55, 0.55, 0.55], 2.45, SKIN), P('sphere', [0.58, 0.32, 0.58], 2.7, HAIR)],
    balloon:   [P('cyl', [0.04, 2.4, 0.04], 1.2, '#dddddd'), P('sphere', [0.9, 1.1, 0.9], 3.2, 'inst')],
    candy:     [P('box', [1.6, 1.0, 1.0], 0.5, '#f4f1ea'), P('sphere', [0.45, 0.45, 0.45], 1.4, 'inst', [0.4, 0]), P('sphere', [0.45, 0.45, 0.45], 1.4, '#c9f0ff', [-0.4, 0]),
                P('cone', [1.3, 0.5, 1.3], 2.3, '#ffd25c'), P('cyl', [0.06, 1.0, 0.06], 1.6, '#dddddd')],
    carousel:  [P('cyl', [1.0, 0.25, 1.0], 0.12, '#f4f1ea'), P('cyl', [0.15, 1.5, 0.15], 0.9, '#ffd27a'), P('cone', [1.1, 0.6, 1.1], 1.9, 'inst'),
                P('box', [0.5, 0.35, 0.18], 0.7, '#fff3c4', [0.65, 0]), P('box', [0.5, 0.35, 0.18], 0.7, '#7fd1e8', [-0.65, 0]),
                P('box', [0.18, 0.35, 0.5], 0.7, '#ffd25c', [0, 0.65]), P('box', [0.18, 0.35, 0.5], 0.7, '#c9a0ff', [0, -0.65])],
    // snow village
    skier:     [P('box', [0.2, 0.08, 2.4], 0.05, '#2b3550'), P('capsule', [0.55, 0.5, 0.55], 1.0, 'inst'), P('sphere', [0.55, 0.55, 0.55], 2.45, SKIN),
                P('sphere', [0.6, 0.36, 0.6], 2.72, '#f7f9fc')],
    // a snowman is white on white snow, so what makes it read is the dark bits: hat, coal eyes and buttons, a red scarf
    snowman:   [P('sphere', [0.8, 0.8, 0.8], 0.8, 'inst'), P('sphere', [0.55, 0.55, 0.55], 1.9, 'inst'), P('cyl', [0.35, 0.4, 0.35], 2.55, '#222222'),
                P('cone', [0.08, 0.3, 0.08], 1.95, '#f28c28', [0.55, 0]), P('cyl', [0.5, 0.08, 0.5], 2.33, '#222222'),
                P('sphere', [0.08, 0.08, 0.08], 2.05, '#222222', [0.5, 0.18]), P('sphere', [0.08, 0.08, 0.08], 2.05, '#222222', [0.5, -0.18]),
                P('sphere', [0.08, 0.08, 0.08], 0.65, '#222222', [0.78, 0]), P('sphere', [0.08, 0.08, 0.08], 0.95, '#222222', [0.78, 0]), P('sphere', [0.08, 0.08, 0.08], 1.22, '#222222', [0.68, 0]),
                P('cyl', [0.56, 0.16, 0.56], 1.42, '#d3473d'), P('box', [0.16, 0.5, 0.14], 1.1, '#d3473d', [0.5, 0.2])],
    sled:      [P('box', [1.8, 0.2, 0.9], 0.35, 'inst'), P('box', [1.9, 0.08, 0.1], 0.08, '#555555', [0, 0.38]), P('box', [1.9, 0.08, 0.1], 0.08, '#555555', [0, -0.38])],
    fence:     [P('box', [2.0, 0.85, 0.42], 0.42, 'inst'), P('box', [2.12, 0.18, 0.62], 0.93, '#5a5e6a')], // a 16-unit span of courtyard wall with a tile cap
    // (winter maps only) snow sits on the branch tips: a white skirt around the foot of each tier, and the cap
    pine:      [P('cyl', [0.2, 0.9, 0.2], 0.45, '#7a5233'), P('cone', [1.0, 1.8, 1.0], 1.7, 'inst'), P('cone', [0.72, 1.3, 0.72], 2.6, 'inst'),
                P('cone', [0.4, 0.55, 0.4], 3.3, '#f7f9fc'), P('cone', [1.04, 0.5, 1.04], 1.06, '#f7f9fc'), P('cone', [0.76, 0.4, 0.76], 2.16, '#f7f9fc')],
    // oasis, hanok, campus
    parasol:   [P('cyl', [0.05, 1.8, 0.05], 0.9, '#dddddd'), P('cone', [1.1, 0.4, 1.1], 1.9, 'inst'), P('cyl', [0.5, 0.06, 0.5], 0.75, '#f4f1ea')],
    planter:   [P('box', [1.4, 0.8, 1.4], 0.4, 'inst'), P('blob', [0.8, 0.5, 0.8], 1.0, '#4f9b4f'), P('sphere', [0.25, 0.25, 0.25], 1.3, '#ff7aa8', [0.35, 0.2]),
                P('sphere', [0.25, 0.25, 0.25], 1.3, '#ffd25c', [-0.3, -0.25])],
    fountain:  [P('cyl', [1.0, 0.3, 1.0], 0.15, 'inst'), P('cyl', [0.88, 0.05, 0.88], 0.3, '#7fd1e8'), P('cyl', [0.12, 0.8, 0.12], 0.6, 'inst'),
                P('sphere', [0.3, 0.45, 0.3], 1.15, '#e9f7ff')],
    hanbok:    human('#2a2420', [P('cone', [0.75, 0.9, 0.75], 0.45, 'inst')]),
    jangdok:   [P('blob', [0.85, 0.9, 0.85], 0.85, 'inst'), P('cyl', [0.5, 0.15, 0.5], 1.75, '#3a2618')],
    persimmon: [P('cyl', [0.22, 1.4, 0.22], 0.7, '#6b4228'), P('blob', [1.0, 0.8, 1.0], 1.8, 'inst'),
                P('sphere', [0.14, 0.14, 0.14], 2.2, '#ff8a2a', [0.6, 0.3]), P('sphere', [0.14, 0.14, 0.14], 2.0, '#ff8a2a', [-0.4, -0.5]),
                P('sphere', [0.14, 0.14, 0.14], 2.4, '#ff8a2a', [0.1, 0.65])],
    ginkgo:    [P('cyl', [0.3, 1.3, 0.3], 0.65, '#6b4a2e'), P('blob', [1.0, 0.8, 1.0], 2.0, 'inst'), P('blob', [0.7, 0.6, 0.7], 2.5, '#f7d24a'),
                P('blob', [0.45, 0.4, 0.45], 1.75, '#e8b422', [0.7, 0.3]), P('blob', [0.45, 0.4, 0.45], 1.8, '#e8b422', [-0.6, -0.4])],
    pagoda:    [P('box', [1.0, 0.4, 1.0], 0.2, 'inst'), P('box', [0.8, 0.5, 0.8], 0.65, 'inst'), P('box', [1.1, 0.12, 1.1], 0.95, 'inst'),
                P('box', [0.6, 0.45, 0.6], 1.25, 'inst'), P('box', [0.85, 0.12, 0.85], 1.5, 'inst'), P('cone', [0.2, 0.5, 0.2], 1.85, 'inst')],
    student:   human(HAIR, [P('box', [0.5, 0.65, 0.3], 1.3, '#5a3d2b', [-0.55, 0])]),
    bicycle:   [P('box', [1.6, 0.6, 0.1], 0.4, '#26262e'), P('box', [1.2, 0.12, 0.12], 0.75, 'inst'), P('box', [0.3, 0.1, 0.25], 0.95, '#2a2a2a', [-0.3, 0])],
    statue:    [P('box', [1.0, 0.6, 1.0], 0.3, '#c9c2b8'), P('capsule', [0.35, 0.4, 0.35], 1.4, 'inst'), P('sphere', [0.32, 0.32, 0.32], 2.4, 'inst')],
    // more of their own for the thinnest book pages (tester: "도감 너무 적어"): city, oasis, campus, crossing, stadium, construction, night market
    mailbox:   [P('box', [1.0, 0.15, 1.0], 0.08, '#333333'), P('box', [0.9, 1.3, 0.9], 0.8, 'inst'), P('sphere', [0.46, 0.3, 0.46], 1.45, 'inst'),
                P('box', [0.06, 0.08, 0.5], 1.2, '#222222', [0.46, 0])],
    kickboard: [P('box', [1.4, 0.12, 0.4], 0.22, 'inst'), P('cyl', [0.05, 1.6, 0.05], 1.0, '#333333', [0.6, 0]), P('box', [0.08, 0.08, 0.9], 1.8, '#333333', [0.6, 0]),
                P('sphere', [0.2, 0.2, 0.1], 0.18, '#26262e', [0.62, 0]), P('sphere', [0.2, 0.2, 0.1], 0.18, '#26262e', [-0.62, 0])],
    pigeon:    [P('blob', [0.7, 0.5, 0.5], 0.6, 'inst'), P('sphere', [0.3, 0.3, 0.3], 1.05, 'inst', [0.5, 0]), P('sphere', [0.32, 0.15, 0.32], 0.85, '#5fa88a', [0.45, 0]),
                P('cone', [0.08, 0.2, 0.08], 1.05, '#f2a33a', [0.78, 0]), P('box', [0.4, 0.08, 0.3], 0.65, '#6a7280', [-0.65, 0])],
    books:     [P('box', [1.2, 0.3, 0.9], 0.15, 'inst'), P('box', [1.1, 0.28, 0.85], 0.44, '#2f6fd6'), P('box', [1.0, 0.28, 0.8], 0.72, '#f2c14e'),
                P('box', [0.9, 0.26, 0.75], 0.99, '#3f9b4f')],
    professor: human('#c9c2b8', [P('box', [0.1, 0.1, 0.7], 2.5, '#222222', [0.5, 0]), P('box', [0.4, 0.5, 0.15], 1.2, '#c0392b', [0.3, 0.55])]),
    stroller:  [P('box', [1.2, 0.6, 0.8], 0.7, 'inst'), P('sphere', [0.55, 0.5, 0.45], 1.1, 'inst', [-0.4, 0]), P('cyl', [0.05, 0.8, 0.05], 1.0, '#333333', [0.65, 0.3]), P('cyl', [0.05, 0.8, 0.05], 1.0, '#333333', [0.65, -0.3]), P('box', [0.1, 0.1, 0.7], 1.4, '#333333', [0.65, 0]),
                P('cyl', [0.2, 0.1, 0.2], 0.2, '#26262e', [0.45, 0.35]), P('cyl', [0.2, 0.1, 0.2], 0.2, '#26262e', [0.45, -0.35]),
                P('cyl', [0.2, 0.1, 0.2], 0.2, '#26262e', [-0.45, 0.35]), P('cyl', [0.2, 0.1, 0.2], 0.2, '#26262e', [-0.45, -0.35])],
    dog:       [P('blob', [0.85, 0.5, 0.45], 0.7, 'inst'), P('sphere', [0.42, 0.4, 0.4], 1.15, 'inst', [0.8, 0]), P('sphere', [0.15, 0.25, 0.12], 1.2, '#5a3a2a', [0.75, 0.3]),
                P('sphere', [0.15, 0.25, 0.12], 1.2, '#5a3a2a', [0.75, -0.3]), P('sphere', [0.08, 0.08, 0.08], 1.15, '#222222', [1.2, 0]),
                P('cyl', [0.08, 0.5, 0.08], 1.0, 'inst', [-0.85, 0]), P('cyl', [0.1, 0.5, 0.1], 0.25, 'inst', [0.45, 0.2]), P('cyl', [0.1, 0.5, 0.1], 0.25, 'inst', [0.45, -0.2]),
                P('cyl', [0.1, 0.5, 0.1], 0.25, 'inst', [-0.45, 0.2]), P('cyl', [0.1, 0.5, 0.1], 0.25, 'inst', [-0.45, -0.2])],
    hydrant:   [P('cyl', [0.5, 1.2, 0.5], 0.6, 'inst'), P('sphere', [0.5, 0.4, 0.5], 1.25, 'inst'), P('box', [1.3, 0.22, 0.22], 0.8, 'inst'),
                P('cyl', [0.2, 0.2, 0.2], 1.6, '#f4f1ea')],
    mascot:    [P('capsule', [0.75, 0.6, 0.75], 1.0, 'inst'), P('sphere', [0.85, 0.8, 0.85], 2.6, 'inst'), P('sphere', [0.28, 0.28, 0.28], 3.35, 'inst', [0, 0.55]),
                P('sphere', [0.28, 0.28, 0.28], 3.35, 'inst', [0, -0.55]), P('sphere', [0.14, 0.14, 0.14], 2.75, '#222222', [0.78, 0.25]),
                P('sphere', [0.14, 0.14, 0.14], 2.75, '#222222', [0.78, -0.25]), P('sphere', [0.2, 0.12, 0.2], 2.45, '#ff8fb1', [0.8, 0])],
    drum:      [P('cyl', [0.8, 0.8, 0.8], 0.4, 'inst'), P('cyl', [0.82, 0.06, 0.82], 0.82, '#f4f1ea'), P('cyl', [0.04, 0.8, 0.04], 1.2, '#d9b98a', [0.3, 0.2]),
                P('cyl', [0.04, 0.8, 0.04], 1.2, '#d9b98a', [-0.2, -0.3])],
    wheelbarrow: [P('box', [1.2, 0.45, 0.85], 0.6, 'inst'), P('blob', [0.5, 0.2, 0.38], 0.88, '#c9a66b'), P('sphere', [0.28, 0.28, 0.1], 0.28, '#26262e', [0.75, 0]),
                P('box', [0.9, 0.08, 0.08], 0.75, '#8a6238', [-0.85, 0.3]), P('box', [0.9, 0.08, 0.08], 0.75, '#8a6238', [-0.85, -0.3])],
    tteokbokki: [P('cyl', [1.0, 0.3, 1.0], 0.15, '#3a3a44'), P('cyl', [0.9, 0.06, 0.9], 0.3, 'inst'), P('box', [0.5, 0.14, 0.16], 0.36, '#f4ead8', [0.3, 0.2]),
                P('box', [0.5, 0.14, 0.16], 0.36, '#f4ead8', [-0.25, 0.35]), P('box', [0.16, 0.14, 0.5], 0.36, '#f4ead8', [-0.3, -0.2]),
                P('box', [0.5, 0.14, 0.16], 0.36, '#f4ead8', [0.25, -0.35]), P('box', [0.4, 0.06, 0.3], 0.38, '#e8c07a', [0, 0])],
    // a third round for the book (tester: "아직도 도감 부족해"): every map's page gets to ten or more
    briefcase:  [P('box', [1.0, 0.7, 0.3], 0.4, 'inst'), P('box', [0.4, 0.15, 0.08], 0.85, '#2a2a2a')],
    phonebooth: [P('box', [1.0, 2.4, 1.0], 1.2, 'inst'), P('box', [0.06, 1.4, 0.8], 1.4, '#cfe8ff', [0.52, 0], true), P('box', [1.1, 0.2, 1.1], 2.5, '#f4f1ea')],
    busstop:    [P('box', [0.1, 2.0, 0.1], 1.0, '#555555', [0, 0.9]), P('box', [0.1, 2.0, 0.1], 1.0, '#555555', [0, -0.9]), P('box', [0.9, 0.12, 2.2], 2.05, 'inst'),
                P('box', [0.06, 1.2, 1.8], 1.2, '#cfe8ff', [-0.4, 0]), P('box', [0.5, 0.12, 1.6], 0.6, '#8a6238', [0.1, 0])],
    busker:     human(HAIR, [P('box', [0.9, 0.35, 0.15], 1.3, '#c98a3a', [0.4, 0.3]), P('box', [0.5, 0.08, 0.08], 1.4, '#5a3a1a', [0.9, 0.3])]),
    icecream:   [P('cyl', [0.5, 0.6, 0.5], 0.3, '#e8b46a'), P('sphere', [0.55, 0.5, 0.55], 0.9, 'inst'), P('sphere', [0.4, 0.38, 0.4], 1.4, '#f4f1ea'),
                P('sphere', [0.12, 0.12, 0.12], 1.8, '#d9342b')],
    cafetable:  [P('cyl', [0.9, 0.08, 0.9], 1.2, 'inst'), P('cyl', [0.08, 1.2, 0.08], 0.6, '#555555'), P('cyl', [0.4, 0.05, 0.4], 0.03, '#555555'),
                P('box', [0.4, 0.5, 0.4], 0.6, '#8a6238', [0, 0.95]), P('box', [0.4, 0.5, 0.4], 0.6, '#8a6238', [0, -0.95]), P('cyl', [0.15, 0.2, 0.15], 1.35, '#f4f1ea', [0.2, 0.2])],
    magpie:     [P('blob', [0.65, 0.45, 0.45], 0.7, 'inst'), P('sphere', [0.3, 0.3, 0.3], 1.1, '#1a1a22', [0.5, 0]), P('sphere', [0.36, 0.2, 0.4], 0.6, '#f4f1ea', [0.05, 0]),
                P('box', [0.9, 0.08, 0.22], 0.8, '#1a1a22', [-0.85, 0]), P('cone', [0.07, 0.2, 0.07], 1.1, '#333333', [0.78, 0])],
    backpack:   [P('box', [0.9, 1.1, 0.6], 0.55, 'inst'), P('box', [0.6, 0.45, 0.2], 0.45, 'inst', [0, 0.38]), P('cyl', [0.35, 0.12, 0.35], 1.15, '#333333')],
    laptop:     [P('box', [1.2, 0.08, 0.85], 0.05, '#9aa0a8'), P('box', [0.08, 0.8, 0.85], 0.45, 'inst', [-0.6, 0]), P('box', [0.03, 0.65, 0.72], 0.45, '#9fe0ff', [-0.55, 0], true)],
    globe:      [P('cyl', [0.4, 0.1, 0.4], 0.05, '#8a6238'), P('cyl', [0.06, 0.5, 0.06], 0.3, '#c9a66b'), P('sphere', [0.75, 0.75, 0.75], 1.3, 'inst'),
                P('blob', [0.35, 0.3, 0.2], 1.4, '#4fb06a', [0.55, 0.2]), P('blob', [0.3, 0.25, 0.25], 1.0, '#4fb06a', [0.2, -0.55])],
    snowboard:  [P('box', [2.2, 0.08, 0.6], 0.05, 'inst'), P('box', [0.3, 0.12, 0.5], 0.14, '#222222', [0.45, 0]), P('box', [0.3, 0.12, 0.5], 0.14, '#222222', [-0.45, 0])],
    igloo:      [P('sphere', [1.0, 0.8, 1.0], 0, 'inst'), P('cyl', [1.01, 0.04, 1.01], 0.4, '#b8d4ea'), P('cyl', [0.4, 0.5, 0.4], 0.25, 'inst', [0.85, 0]),
                P('box', [0.1, 0.4, 0.4], 0.25, '#2a3550', [1.1, 0])],
    snowball:   [P('sphere', [0.5, 0.2, 0.5], 0.12, '#c9dcee', [0.3, 0.3]), P('sphere', [0.9, 0.85, 0.9], 0.85, 'inst'), P('sphere', [0.3, 0.28, 0.3], 0.3, 'inst', [0.9, 0.3])],
    cabbage:    [P('sphere', [0.85, 0.75, 0.85], 0.75, 'inst'), P('blob', [0.7, 0.5, 0.75], 1.0, '#d8efb0', [0.1, 0]), P('sphere', [0.35, 0.5, 0.9], 0.8, '#6fae4a', [0.5, 0])],
    mackerel:   [P('box', [1.6, 0.15, 1.0], 0.08, '#7a5233'), P('sphere', [1.0, 0.25, 0.3], 0.35, 'inst', [0, 0.25]), P('sphere', [1.0, 0.25, 0.3], 0.35, 'inst', [0, -0.25]),
                P('box', [0.2, 0.2, 0.3], 0.35, 'inst', [-0.95, 0.25]), P('box', [0.2, 0.2, 0.3], 0.35, 'inst', [-0.95, -0.25])],
    ricesack:   [P('blob', [0.8, 0.9, 0.7], 0.8, 'inst'), P('cyl', [0.35, 0.2, 0.3], 1.7, 'inst'), P('box', [0.04, 0.5, 0.5], 0.8, '#c0392b', [0.8, 0])],
    trafficlight: [P('cyl', [0.1, 2.6, 0.1], 1.3, '#333333'), P('box', [0.4, 1.1, 0.4], 2.9, 'inst'), P('sphere', [0.14, 0.14, 0.14], 3.2, '#ff4a3a', [0.22, 0], true),
                P('sphere', [0.14, 0.14, 0.14], 2.9, '#ffd25c', [0.22, 0], true), P('sphere', [0.14, 0.14, 0.14], 2.6, '#4fe07a', [0.22, 0], true)],
    coffee:     [P('cyl', [0.5, 1.2, 0.5], 0.6, 'inst'), P('cyl', [0.52, 0.4, 0.52], 0.7, '#8a5a3a'), P('cyl', [0.55, 0.12, 0.55], 1.25, '#f4f1ea')],
    courier:    human('#e5533d', [P('box', [0.7, 0.6, 0.6], 1.3, '#c9a66b', [0.5, 0])]),
    cheerleader: human('#f2c14e', [P('sphere', [0.3, 0.3, 0.3], 2.0, '#ff8fb1', [0.1, 0.7]), P('sphere', [0.3, 0.3, 0.3], 2.0, '#ff8fb1', [0.1, -0.7]), P('cone', [0.7, 0.6, 0.7], 0.6, 'inst')]),
    popcorn:    [P('cyl', [0.55, 1.1, 0.55], 0.55, 'inst'), P('box', [0.57, 1.1, 0.15], 0.55, '#f4f1ea'), P('blob', [0.6, 0.4, 0.6], 1.25, '#fff3c4')],
    trophy:     [P('box', [0.7, 0.4, 0.7], 0.2, '#5a3a1a'), P('cyl', [0.12, 0.5, 0.12], 0.65, 'inst'), P('cyl', [0.5, 0.8, 0.5], 1.3, 'inst'), P('box', [1.3, 0.1, 0.1], 1.4, 'inst')],
    helmet:     [P('sphere', [0.8, 0.6, 0.8], 0.3, 'inst'), P('cyl', [0.95, 0.06, 0.95], 0.1, 'inst'), P('box', [0.9, 0.12, 0.15], 0.75, '#3a3a44')],
    bricks:     [P('box', [1.4, 0.4, 1.0], 0.2, 'inst'), P('box', [1.4, 0.4, 1.0], 0.62, '#b5553a'), P('box', [1.0, 0.4, 0.9], 1.04, 'inst', [0.15, 0])],
    toolbox:    [P('box', [1.3, 0.7, 0.65], 0.35, 'inst'), P('box', [0.6, 0.1, 0.1], 0.85, '#333333'), P('box', [0.08, 0.15, 0.08], 0.75, '#333333', [0.3, 0]),
                P('box', [0.08, 0.15, 0.08], 0.75, '#333333', [-0.3, 0])],
    // a churro you can tell from above (tester: "솜사탕, 츄러스"): a star of ridges, sugar, a red-striped paper sleeve
    churro:     [P('cyl', [0.2, 2.0, 0.2], 1.25, 'inst'), P('box', [0.09, 2.0, 0.09], 1.25, 'inst', [0.200, 0.000]), P('box', [0.09, 2.0, 0.09], 1.25, 'inst', [0.062, 0.190]), P('box', [0.09, 2.0, 0.09], 1.25, 'inst', [-0.162, 0.118]), P('box', [0.09, 2.0, 0.09], 1.25, 'inst', [-0.162, -0.118]), P('box', [0.09, 2.0, 0.09], 1.25, 'inst', [0.062, -0.190]), P('sphere', [0.07, 0.07, 0.07], 1.6, '#fff3d6', [0.24, 0]), P('sphere', [0.07, 0.07, 0.07], 1.9, '#fff3d6', [-0.2, 0.12]), P('sphere', [0.07, 0.07, 0.07], 1.3, '#fff3d6', [0, -0.24]),
      P('cyl', [0.34, 0.65, 0.34], 0.33, '#f4f1ea'), P('cyl', [0.35, 0.12, 0.35], 0.25, '#d9342b'), P('cyl', [0.35, 0.12, 0.35], 0.5, '#d9342b')],
    anchor:     [P('cyl', [0.12, 1.8, 0.12], 1.0, 'inst'), P('cyl', [0.35, 0.08, 0.35], 1.95, 'inst'), P('box', [1.6, 0.15, 0.15], 0.3, 'inst'),
                P('cone', [0.2, 0.4, 0.2], 0.45, 'inst', [0.8, 0]), P('cone', [0.2, 0.4, 0.2], 0.45, 'inst', [-0.8, 0]), P('box', [0.8, 0.1, 0.1], 1.6, 'inst')],
    cactus:     [P('capsule', [0.35, 0.6, 0.35], 1.2, 'inst'), P('capsule', [0.2, 0.25, 0.2], 1.5, 'inst', [0, 0.55]), P('capsule', [0.2, 0.25, 0.2], 1.2, 'inst', [0, -0.55]),
                P('sphere', [0.15, 0.15, 0.15], 2.5, '#ff7aa8')],
    carpet:     [P('box', [2.0, 0.08, 1.3], 0.05, 'inst'), P('box', [1.6, 0.09, 0.9], 0.06, '#f2c14e'), P('box', [1.1, 0.1, 0.5], 0.07, 'inst')],
    pig:        [P('blob', [0.95, 0.6, 0.6], 0.7, 'inst'), P('sphere', [0.5, 0.48, 0.48], 0.9, 'inst', [0.85, 0]), P('sphere', [0.1, 0.2, 0.22], 0.85, '#e87a9a', [1.32, 0]),
                P('cone', [0.15, 0.25, 0.15], 1.4, '#e87a9a', [0.8, 0.28]), P('cone', [0.15, 0.25, 0.15], 1.4, '#e87a9a', [0.8, -0.28]),
                P('sphere', [0.06, 0.06, 0.06], 1.05, '#222222', [1.25, 0.18]), P('sphere', [0.06, 0.06, 0.06], 1.05, '#222222', [1.25, -0.18])],
    scarecrow:  [P('cyl', [0.08, 2.6, 0.08], 1.3, '#7a5233'), P('box', [0.1, 0.1, 2.2], 2.0, '#7a5233'), P('capsule', [0.5, 0.3, 0.5], 1.9, 'inst'),
                P('sphere', [0.45, 0.45, 0.45], 2.9, '#e8d6a0'), P('cone', [0.75, 0.5, 0.75], 3.4, '#c9a66b')],
    tricycle:   [P('box', [1.2, 0.12, 0.15], 0.5, 'inst'), P('sphere', [0.4, 0.4, 0.1], 0.4, '#26262e', [0.6, 0]), P('sphere', [0.3, 0.3, 0.1], 0.3, '#26262e', [-0.5, 0.4]),
                P('sphere', [0.3, 0.3, 0.1], 0.3, '#26262e', [-0.5, -0.4]), P('box', [0.35, 0.12, 0.35], 0.75, '#333333', [-0.2, 0]), P('cyl', [0.05, 0.6, 0.05], 0.9, 'inst', [0.55, 0]),
                P('box', [0.08, 0.08, 0.7], 1.2, '#333333', [0.55, 0])],
    paperkite:  [P('cyl', [0.03, 2.6, 0.03], 1.3, '#dddddd'), tilt(P('box', [0.9, 0.06, 0.9], 2.9, 'inst'), Math.PI / 4, 0), P('box', [1.0, 0.04, 0.08], 2.85, '#ff5d73', [-1.0, 0])],
    teddy:      [P('sphere', [0.6, 0.65, 0.55], 0.65, 'inst'), P('sphere', [0.48, 0.46, 0.46], 1.55, 'inst'), P('sphere', [0.18, 0.18, 0.12], 1.95, 'inst', [0, 0.35]),
                P('sphere', [0.18, 0.18, 0.12], 1.95, 'inst', [0, -0.35]), P('sphere', [0.2, 0.15, 0.2], 1.45, '#f4e1c0', [0.4, 0]),
                P('sphere', [0.06, 0.06, 0.06], 1.65, '#222222', [0.42, 0.16]), P('sphere', [0.06, 0.06, 0.06], 1.65, '#222222', [0.42, -0.16])],
    starfish:   [P('sphere', [0.3, 0.15, 0.3], 0.1, 'inst'), ...[0, 1, 2, 3, 4].map(k => { const a = k * 1.2566; return tilt(P('box', [0.9, 0.15, 0.28], 0.1, 'inst', [Math.cos(a) * 0.45, Math.sin(a) * 0.45]), -a, 0); })],
    clownfish:  [P('sphere', [0.9, 0.5, 0.4], 0.8, 'inst'), P('box', [0.1, 0.52, 0.42], 0.8, '#f4f1ea', [0.35, 0]), P('box', [0.1, 0.48, 0.38], 0.8, '#f4f1ea', [-0.3, 0]),
                P('box', [0.25, 0.4, 0.08], 0.8, 'inst', [-0.95, 0]), P('sphere', [0.07, 0.07, 0.07], 0.95, '#222222', [0.7, 0.15])],
    diver:      human('#222222', [P('box', [0.4, 0.7, 0.35], 1.3, '#f2c14e', [-0.5, 0]), P('box', [0.2, 0.25, 0.65], 2.5, '#9fe0ff', [0.45, 0])]),
    milk:       [P('cyl', [0.4, 1.0, 0.4], 0.5, '#f4f1ea'), P('cyl', [0.42, 0.4, 0.42], 0.6, 'inst'), P('cyl', [0.25, 0.3, 0.25], 1.15, '#f4f1ea'), P('cyl', [0.27, 0.06, 0.27], 1.32, '#c0392b')],
    stonelamp:  [P('box', [0.7, 0.3, 0.7], 0.15, 'inst'), P('cyl', [0.18, 1.0, 0.18], 0.8, 'inst'), P('box', [0.6, 0.5, 0.6], 1.55, 'inst'),
                P('box', [0.35, 0.3, 0.62], 1.55, '#ffd27a', [0, 0], true), P('cone', [0.75, 0.45, 0.75], 2.0, 'inst')],
    capybara:   [P('blob', [1.0, 0.65, 0.7], 0.75, 'inst'), P('box', [0.55, 0.5, 0.5], 1.0, 'inst', [0.85, 0]), P('sphere', [0.1, 0.1, 0.1], 1.3, '#222222', [0.95, 0.2]),
                P('sphere', [0.1, 0.1, 0.1], 1.3, '#222222', [0.95, -0.2]), P('sphere', [0.12, 0.1, 0.1], 1.42, 'inst', [0.6, 0.25]), P('sphere', [0.12, 0.1, 0.1], 1.42, 'inst', [0.6, -0.25]),
                P('sphere', [0.3, 0.25, 0.3], 1.5, '#ffb347', [0.1, 0])],
    odeng:      [P('cyl', [0.05, 2.4, 0.05], 1.2, '#d9b98a'), P('box', [0.6, 0.25, 0.12], 0.9, 'inst'), P('box', [0.55, 0.25, 0.12], 1.25, 'inst', [0.05, 0]), P('box', [0.6, 0.25, 0.12], 1.6, 'inst')],
    gimbap:     [P('box', [1.6, 0.06, 0.8], 0.03, '#f4f1ea'), P('cyl', [0.3, 0.3, 0.3], 0.3, 'inst', [-0.55, 0]), P('cyl', [0.22, 0.02, 0.22], 0.61, '#f4f1ea', [-0.55, 0]), P('sphere', [0.07, 0.03, 0.07], 0.63, '#f2a33a', [-0.55, 0]), P('cyl', [0.3, 0.3, 0.3], 0.3, 'inst', [0, 0]), P('cyl', [0.22, 0.02, 0.22], 0.61, '#f4f1ea', [0, 0]), P('sphere', [0.07, 0.03, 0.07], 0.63, '#f2a33a', [0, 0]), P('cyl', [0.3, 0.3, 0.3], 0.3, 'inst', [0.55, 0]), P('cyl', [0.22, 0.02, 0.22], 0.61, '#f4f1ea', [0.55, 0]), P('sphere', [0.07, 0.03, 0.07], 0.63, '#f2a33a', [0.55, 0])],
    dalgona:    [P('cyl', [0.9, 0.08, 0.9], 0.06, 'inst'), P('cyl', [0.04, 1.0, 0.04], 0.6, '#d9b98a', [0.6, 0]), ...[0, 1, 2, 3, 4].map(k => { const a = k * 1.2566; return tilt(P('box', [0.6, 0.15, 0.28], 0.12, '#8a4a1a', [Math.cos(a) * 0.30, Math.sin(a) * 0.30]), -a, 0); })],
    neckpillow: [-2.2, -1.1, 0, 1.1, 2.2].map(a => P('sphere', [0.38, 0.32, 0.38], 0.35, 'inst', [Math.cos(a) * 0.6, Math.sin(a) * 0.6])),
    attendant:  human('#2a2420', [P('cyl', [0.4, 0.15, 0.4], 3.0, 'inst'), P('box', [0.4, 0.15, 0.6], 1.7, '#f2c14e', [0.45, 0])]),
    toyplane:   [P('sphere', [1.2, 0.3, 0.3], 0.7, 'inst'), P('box', [0.4, 0.06, 2.0], 0.75, '#f4f1ea'), P('box', [0.25, 0.4, 0.06], 1.0, 'inst', [-1.0, 0]),
                P('box', [0.2, 0.05, 0.7], 0.8, '#f4f1ea', [-1.0, 0])],
    rover:      [P('box', [1.5, 0.4, 1.0], 0.7, 'inst'), P('sphere', [0.25, 0.25, 0.12], 0.25, '#3a3a44', [-0.55, 0.55]), P('sphere', [0.25, 0.25, 0.12], 0.25, '#3a3a44', [-0.55, -0.55]), P('sphere', [0.25, 0.25, 0.12], 0.25, '#3a3a44', [0, 0.55]), P('sphere', [0.25, 0.25, 0.12], 0.25, '#3a3a44', [0, -0.55]), P('sphere', [0.25, 0.25, 0.12], 0.25, '#3a3a44', [0.55, 0.55]), P('sphere', [0.25, 0.25, 0.12], 0.25, '#3a3a44', [0.55, -0.55]),
                P('box', [1.2, 0.05, 1.4], 1.0, '#2f4fd6'), P('cyl', [0.05, 0.7, 0.05], 1.3, '#cccccc', [0.5, 0]), P('box', [0.25, 0.2, 0.3], 1.7, '#cccccc', [0.5, 0])],
    saucer:     [P('sphere', [1.2, 0.3, 1.2], 1.2, 'inst'), P('sphere', [0.5, 0.45, 0.5], 1.45, '#9fe8ff', undefined, true), P('sphere', [0.12, 0.12, 0.12], 1.12, '#eaff5c', [1.0, 0], true), P('sphere', [0.12, 0.12, 0.12], 1.12, '#eaff5c', [-1.0, 0], true), P('sphere', [0.12, 0.12, 0.12], 1.12, '#eaff5c', [0, 1.0], true), P('sphere', [0.12, 0.12, 0.12], 1.12, '#eaff5c', [0, -1.0], true)],
    spacefood:  [P('box', [0.8, 1.0, 0.25], 0.5, '#cfd6e0'), P('box', [0.6, 0.4, 0.26], 0.55, 'inst')],
    gingerbread: [P('cyl', [0.4, 0.12, 0.4], 0.1, 'inst', [0.65, 0]), P('box', [0.7, 0.12, 0.6], 0.1, 'inst'), P('box', [0.25, 0.12, 1.3], 0.1, 'inst', [0.2, 0]),
                P('box', [0.6, 0.12, 0.22], 0.1, 'inst', [-0.55, 0.2]), P('box', [0.6, 0.12, 0.22], 0.1, 'inst', [-0.55, -0.2]),
                P('sphere', [0.08, 0.06, 0.08], 0.18, '#f4f1ea', [0.15, 0]), P('sphere', [0.08, 0.06, 0.08], 0.18, '#f4f1ea', [-0.15, 0]), P('sphere', [0.08, 0.06, 0.08], 0.18, '#d9342b', [0.7, 0])],
    candycane:  [P('cyl', [0.15, 2.2, 0.15], 1.1, '#f4f1ea'), P('cyl', [0.16, 0.15, 0.16], 0.4, 'inst'), P('cyl', [0.16, 0.15, 0.16], 0.9, 'inst'), P('cyl', [0.16, 0.15, 0.16], 1.4, 'inst'), P('cyl', [0.16, 0.15, 0.16], 1.9, 'inst'),
                P('sphere', [0.35, 0.15, 0.15], 2.25, '#f4f1ea', [0.25, 0]), P('cyl', [0.15, 0.4, 0.15], 2.0, 'inst', [0.5, 0])],
    newspaper:  [P('box', [1.2, 0.5, 0.9], 0.25, 'inst'), P('box', [0.04, 0.52, 0.92], 0.25, '#c0392b', [0.3, 0]), P('box', [0.04, 0.52, 0.92], 0.25, '#c0392b', [-0.3, 0]), P('box', [0.8, 0.02, 0.6], 0.52, '#3a3a44')],
    shoppingbag: [P('box', [0.9, 1.0, 0.45], 0.5, 'inst'), P('box', [0.06, 0.4, 0.06], 1.15, '#3a3a44', [0, 0.2]), P('box', [0.06, 0.4, 0.06], 1.15, '#3a3a44', [0, -0.2]), P('box', [0.06, 0.06, 0.46], 1.35, '#3a3a44')],
    lemonade:   [P('cyl', [0.45, 1.1, 0.45], 0.55, 'inst'), P('cyl', [0.3, 0.05, 0.3], 1.12, '#fff7c4'), P('cyl', [0.05, 0.9, 0.05], 1.3, '#ff5d73', [0.15, 0]), P('cyl', [0.32, 0.05, 0.32], 1.2, '#9bd16a', [-0.35, 0])],
    sunhat:     [P('cyl', [1.0, 0.06, 1.0], 0.05, 'inst'), P('cyl', [0.5, 0.45, 0.5], 0.3, 'inst'), P('cyl', [0.52, 0.12, 0.52], 0.15, '#e5533d')],
    gat:        [P('cyl', [1.0, 0.04, 1.0], 0.05, 'inst'), P('cyl', [0.42, 0.7, 0.42], 0.4, 'inst'), P('cyl', [0.04, 0.5, 0.04], 0.2, '#6b4a2e', [0.4, 0.4])],
    songpyeon:  [P('cyl', [1.0, 0.1, 1.0], 0.05, '#2a6a4a'), P('sphere', [0.32, 0.22, 0.2], 0.25, '#f4f1ea', [0.35, 0.3]), P('sphere', [0.32, 0.22, 0.2], 0.25, '#ff9ec4', [-0.35, 0.3]), P('sphere', [0.32, 0.22, 0.2], 0.25, '#a8d68a', [0, -0.4]), P('sphere', [0.32, 0.22, 0.2], 0.25, '#f4f1ea', [0.1, 0.05]), P('sphere', [0.32, 0.22, 0.2], 0.25, '#c9a0ff', [-0.45, -0.15])],
    graduate:   human(HAIR, [P('box', [0.9, 0.08, 0.9], 3.05, '#22222a'), P('cyl', [0.03, 0.4, 0.03], 2.85, '#f2c14e', [0.4, 0.4]), P('cyl', [0.08, 0.5, 0.08], 1.4, '#f4f1ea', [0.55, 0.3])]),
    pizza:      [P('box', [1.4, 0.2, 1.4], 0.1, 'inst'), P('box', [0.6, 0.02, 0.6], 0.21, '#d9342b')],
    mittens:    [P('blob', [0.5, 0.25, 0.7], 0.15, 'inst', [0, 0.4]), P('blob', [0.5, 0.25, 0.7], 0.15, 'inst', [0, -0.4]), P('sphere', [0.2, 0.2, 0.25], 0.15, 'inst', [0.4, 0.75]),
                P('sphere', [0.2, 0.2, 0.25], 0.15, 'inst', [0.4, -0.75]), P('box', [0.2, 0.28, 0.72], 0.15, '#f4f1ea', [-0.5, 0.4]), P('box', [0.2, 0.28, 0.72], 0.15, '#f4f1ea', [-0.5, -0.4])],
    fox:        [P('blob', [0.85, 0.5, 0.45], 0.7, 'inst'), P('sphere', [0.42, 0.4, 0.4], 1.1, 'inst', [0.8, 0]), P('cone', [0.15, 0.35, 0.15], 1.6, 'inst', [0.75, 0.25]), P('cone', [0.15, 0.35, 0.15], 1.6, 'inst', [0.75, -0.25]),
                P('sphere', [0.08, 0.08, 0.08], 1.1, '#222222', [1.2, 0]), P('sphere', [0.06, 0.06, 0.06], 1.25, '#222222', [1.05, 0.18]), P('sphere', [0.06, 0.06, 0.06], 1.25, '#222222', [1.05, -0.18]),
                P('blob', [0.6, 0.3, 0.3], 0.8, 'inst', [-1.0, 0]), P('sphere', [0.5, 0.15, 0.5], 0.08, '#c9dcee')],
    radish:     [P('capsule', [0.4, 0.4, 0.4], 0.4, 'inst', [0, 0]), P('cyl', [0.38, 0.3, 0.38], 0.9, '#c8e6a0'), P('blob', [0.35, 0.6, 0.25], 1.5, '#5fae4a', [0, 0.15]), P('blob', [0.3, 0.55, 0.25], 1.45, '#4f9b3f', [0, -0.15])],
    shopcart:   [P('box', [0.9, 0.7, 0.7], 0.75, 'inst'), P('cyl', [0.05, 1.2, 0.05], 0.8, '#555555', [-0.5, 0]), P('box', [0.08, 0.08, 0.6], 1.45, '#555555', [-0.5, 0]),
                P('sphere', [0.2, 0.2, 0.1], 0.2, '#26262e', [0.2, 0.3]), P('sphere', [0.2, 0.2, 0.1], 0.2, '#26262e', [0.2, -0.3]), P('sphere', [0.3, 0.25, 0.3], 1.15, '#9bd16a', [0.1, 0.1])],
    jogger:     human(HAIR, [P('box', [0.6, 0.12, 0.62], 2.65, '#f4f1ea'), P('box', [0.2, 0.2, 0.25], 1.4, '#f4f1ea', [0, 0.6])]),
    manhole:    [P('cyl', [1.0, 0.06, 1.0], 0.03, 'inst'), P('box', [1.6, 0.02, 0.08], 0.07, '#33363e'), P('box', [0.08, 0.02, 1.6], 0.07, '#33363e'), P('cyl', [0.6, 0.02, 0.6], 0.08, '#5a5e68')],
    referee:    human('#22222a', [P('box', [0.58, 0.2, 0.58], 0.6, '#22222a'), P('box', [0.58, 0.2, 0.58], 1.1, '#22222a'), P('box', [0.3, 0.4, 0.1], 1.5, '#f2c14e', [0.5, 0.35])]),
    megaphone:  [tilt(P('cone', [0.6, 1.4, 0.6], 0.5, 'inst'), 0, 1.5708), P('box', [0.2, 0.4, 0.2], 0.3, '#3a3a44', [-0.5, 0])],
    ladder:     [P('box', [2.6, 0.1, 0.1], 0.1, 'inst', [0, 0.45]), P('box', [2.6, 0.1, 0.1], 0.1, 'inst', [0, -0.45]), P('box', [0.08, 0.08, 0.9], 0.1, 'inst', [-1.0, 0]), P('box', [0.08, 0.08, 0.9], 0.1, 'inst', [-0.5, 0]), P('box', [0.08, 0.08, 0.9], 0.1, 'inst', [0, 0]), P('box', [0.08, 0.08, 0.9], 0.1, 'inst', [0.5, 0]), P('box', [0.08, 0.08, 0.9], 0.1, 'inst', [1.0, 0])],
    cementbag:  [P('box', [1.2, 0.35, 0.8], 0.18, 'inst'), P('box', [1.2, 0.35, 0.8], 0.53, '#b0a898', [0.08, 0.05]), P('box', [0.5, 0.02, 0.4], 0.72, '#2f6fd6', [0.08, 0.05])],
    hotdog:     [P('cyl', [0.05, 1.0, 0.05], 0.5, '#d9b98a'), P('capsule', [0.32, 0.35, 0.32], 1.6, 'inst'), P('sphere', [0.1, 0.5, 0.33], 1.7, '#d9342b', [0.25, 0])],
    magician:   human(HAIR, [P('cyl', [0.62, 0.05, 0.62], 2.8, '#22222a'), P('cyl', [0.4, 0.6, 0.4], 3.1, '#22222a'), P('cyl', [0.42, 0.1, 0.42], 2.9, '#d9342b'), P('cyl', [0.04, 0.8, 0.04], 1.6, '#22222a', [0.6, 0.35]), P('cyl', [0.05, 0.1, 0.05], 2.05, '#f4f1ea', [0.6, 0.35])]),
    fishnet:    [P('blob', [1.0, 0.25, 0.9], 0.12, '#6a8a9a'), P('sphere', [0.18, 0.14, 0.18], 0.2, 'inst', [0.80, 0.00]), P('sphere', [0.18, 0.14, 0.18], 0.2, 'inst', [0.57, 0.57]), P('sphere', [0.18, 0.14, 0.18], 0.2, 'inst', [-0.00, 0.80]), P('sphere', [0.18, 0.14, 0.18], 0.2, 'inst', [-0.57, 0.57]), P('sphere', [0.18, 0.14, 0.18], 0.2, 'inst', [-0.80, -0.00]), P('sphere', [0.18, 0.14, 0.18], 0.2, 'inst', [-0.57, -0.57]), P('sphere', [0.18, 0.14, 0.18], 0.2, 'inst', [0.00, -0.80]), P('sphere', [0.18, 0.14, 0.18], 0.2, 'inst', [0.57, -0.57]), P('cyl', [0.03, 0.1, 1.6], 0.24, '#3a4a5a'), P('cyl', [1.6, 0.1, 0.03], 0.24, '#3a4a5a')],
    sailor:     human('#f4f1ea', [P('cyl', [0.62, 0.06, 0.62], 2.75, '#22336a'), P('box', [0.5, 0.15, 0.6], 1.75, '#f4f1ea', [0.3, 0])]),
    scorpion:   [P('blob', [0.7, 0.3, 0.45], 0.3, 'inst'), P('sphere', [0.25, 0.25, 0.25], 0.5, 'inst', [-0.75, 0]), P('sphere', [0.22, 0.22, 0.22], 0.85, 'inst', [-0.85, 0]),
                P('cone', [0.1, 0.25, 0.1], 1.1, '#3a2a1a', [-0.7, 0]), P('sphere', [0.25, 0.15, 0.18], 0.3, 'inst', [0.85, 0.35]), P('sphere', [0.25, 0.15, 0.18], 0.3, 'inst', [0.85, -0.35])],
    magiclamp:  [P('blob', [0.8, 0.35, 0.5], 0.35, 'inst'), P('cyl', [0.25, 0.25, 0.25], 0.7, 'inst'), tilt(P('cone', [0.12, 0.6, 0.12], 0.5, 'inst', [0.85, 0]), 0, -1.2), P('sphere', [0.2, 0.25, 0.12], 0.45, 'inst', [-0.8, 0]),
                P('sphere', [0.2, 0.3, 0.2], 1.1, '#c9a0ff', undefined, true)],
    duck:       [P('blob', [0.75, 0.5, 0.5], 0.55, 'inst'), P('sphere', [0.35, 0.35, 0.35], 1.1, 'inst', [0.5, 0]), P('box', [0.3, 0.08, 0.22], 1.05, '#f2a33a', [0.85, 0]), P('cone', [0.2, 0.3, 0.2], 0.75, 'inst', [-0.7, 0]),
                P('sphere', [0.06, 0.06, 0.06], 1.2, '#222222', [0.75, 0.15]), P('sphere', [0.06, 0.06, 0.06], 1.2, '#222222', [0.75, -0.15])],
    milkcan:    [P('cyl', [0.6, 1.2, 0.6], 0.6, 'inst'), P('cyl', [0.35, 0.4, 0.35], 1.35, 'inst'), P('cyl', [0.42, 0.1, 0.42], 1.6, '#9aa0a8'), P('cyl', [0.62, 0.3, 0.62], 0.7, '#3f8fd6')],
    skateboard: [P('box', [2.0, 0.1, 0.6], 0.3, 'inst'), P('sphere', [0.15, 0.15, 0.1], 0.15, '#f2c14e', [0.65, 0.28]), P('sphere', [0.15, 0.15, 0.1], 0.15, '#f2c14e', [0.65, -0.28]), P('sphere', [0.15, 0.15, 0.1], 0.15, '#f2c14e', [-0.65, 0.28]), P('sphere', [0.15, 0.15, 0.1], 0.15, '#f2c14e', [-0.65, -0.28])],
    hulahoop:   [P('sphere', [0.16, 0.13, 0.16], 0.1, 'inst', [0.90, 0.00]), P('sphere', [0.16, 0.13, 0.16], 0.1, 'inst', [0.78, 0.45]), P('sphere', [0.16, 0.13, 0.16], 0.1, 'inst', [0.45, 0.78]), P('sphere', [0.16, 0.13, 0.16], 0.1, 'inst', [-0.00, 0.90]), P('sphere', [0.16, 0.13, 0.16], 0.1, 'inst', [-0.45, 0.78]), P('sphere', [0.16, 0.13, 0.16], 0.1, 'inst', [-0.78, 0.45]), P('sphere', [0.16, 0.13, 0.16], 0.1, 'inst', [-0.90, -0.00]), P('sphere', [0.16, 0.13, 0.16], 0.1, 'inst', [-0.78, -0.45]), P('sphere', [0.16, 0.13, 0.16], 0.1, 'inst', [-0.45, -0.78]), P('sphere', [0.16, 0.13, 0.16], 0.1, 'inst', [0.00, -0.90]), P('sphere', [0.16, 0.13, 0.16], 0.1, 'inst', [0.45, -0.78]), P('sphere', [0.16, 0.13, 0.16], 0.1, 'inst', [0.78, -0.45])],
    seahorse:   [P('capsule', [0.3, 0.35, 0.3], 1.0, 'inst'), P('sphere', [0.3, 0.3, 0.3], 2.0, 'inst', [0.1, 0]), P('box', [0.35, 0.12, 0.12], 2.0, 'inst', [0.45, 0]),
                P('sphere', [0.2, 0.2, 0.2], 0.2, 'inst', [-0.15, 0]), P('sphere', [0.05, 0.05, 0.05], 2.1, '#222222', [0.25, 0.2]), P('box', [0.1, 0.5, 0.05], 1.3, '#fff3c4', [-0.3, 0])],
    coral:      [P('blob', [0.8, 0.3, 0.8], 0.15, '#c8b89a'), P('cyl', [0.15, 1.0, 0.15], 0.8, 'inst'), P('cyl', [0.12, 0.7, 0.12], 0.9, 'inst', [0.4, 0.2]), P('cyl', [0.12, 0.8, 0.12], 0.8, 'inst', [-0.3, 0.3]),
                P('cyl', [0.12, 0.6, 0.12], 0.7, 'inst', [0.1, -0.4]), P('sphere', [0.18, 0.18, 0.18], 1.35, 'inst'), P('sphere', [0.15, 0.15, 0.15], 1.3, 'inst', [0.4, 0.2]),
                P('sphere', [0.15, 0.15, 0.15], 1.25, 'inst', [-0.3, 0.3])],
    raccoon:    [P('blob', [0.8, 0.55, 0.55], 0.7, 'inst'), P('sphere', [0.45, 0.42, 0.42], 1.15, 'inst', [0.75, 0]), P('sphere', [0.28, 0.18, 0.4], 1.2, '#3a2a22', [0.98, 0]),
                P('sphere', [0.07, 0.07, 0.07], 1.25, '#f4f1ea', [1.18, 0.15]), P('sphere', [0.07, 0.07, 0.07], 1.25, '#f4f1ea', [1.18, -0.15]), P('sphere', [0.14, 0.14, 0.1], 1.6, 'inst', [0.7, 0.28]),
                P('sphere', [0.14, 0.14, 0.1], 1.6, 'inst', [0.7, -0.28]), P('blob', [0.45, 0.3, 0.3], 0.6, '#5a4838', [-0.85, 0]), P('cyl', [0.3, 0.06, 0.3], 1.62, '#f4f1ea', [0.6, 0])],
    pingpong:   [P('box', [2.0, 0.08, 1.2], 1.0, 'inst'), P('box', [0.04, 0.25, 1.25], 1.15, '#f4f1ea'), P('box', [2.0, 0.02, 0.04], 1.05, '#f4f1ea'),
                P('box', [0.1, 1.0, 0.1], 0.5, '#555555', [0.85, 0.5]), P('box', [0.1, 1.0, 0.1], 0.5, '#555555', [-0.85, 0.5]), P('box', [0.1, 1.0, 0.1], 0.5, '#555555', [0.85, -0.5]),
                P('box', [0.1, 1.0, 0.1], 0.5, '#555555', [-0.85, -0.5]), P('sphere', [0.07, 0.07, 0.07], 1.2, '#f2a33a', [0.5, 0.2])],
    sundae:     [P('cyl', [1.0, 0.1, 1.0], 0.05, '#f4f1ea'), P('cyl', [0.25, 0.2, 0.25], 0.2, 'inst', [0.4, 0.2]), P('cyl', [0.18, 0.02, 0.18], 0.31, '#8a5a5a', [0.4, 0.2]), P('cyl', [0.25, 0.2, 0.25], 0.2, 'inst', [0, 0.4]), P('cyl', [0.18, 0.02, 0.18], 0.31, '#8a5a5a', [0, 0.4]), P('cyl', [0.25, 0.2, 0.25], 0.2, 'inst', [-0.4, 0.2]), P('cyl', [0.18, 0.02, 0.18], 0.31, '#8a5a5a', [-0.4, 0.2]), P('cyl', [0.25, 0.2, 0.25], 0.2, 'inst', [0.2, -0.35]), P('cyl', [0.18, 0.02, 0.18], 0.31, '#8a5a5a', [0.2, -0.35]), P('cyl', [0.25, 0.2, 0.25], 0.2, 'inst', [-0.25, -0.3]), P('cyl', [0.18, 0.02, 0.18], 0.31, '#8a5a5a', [-0.25, -0.3]), P('blob', [0.3, 0.15, 0.25], 0.2, '#f4d8a8', [0.05, 0])],
    goldfish:   [P('sphere', [0.75, 0.8, 0.75], 0.75, 'inst'), P('cyl', [0.2, 0.4, 0.2], 1.6, 'inst'), P('cyl', [0.22, 0.06, 0.22], 1.55, '#e5533d'),
                P('sphere', [0.3, 0.2, 0.15], 0.7, '#ff7a2a', [0.62, 0], true), P('box', [0.05, 0.2, 0.15], 0.7, '#ff7a2a', [0.42, 0], true)],
    photocam:   [P('box', [1.1, 0.7, 0.55], 0.4, 'inst'), P('cyl', [0.3, 0.2, 0.3], 0.45, '#5a5e68', [0.3, 0]), P('box', [0.3, 0.2, 0.3], 0.85, 'inst', [-0.2, 0]), P('box', [0.15, 0.1, 0.15], 0.82, '#e5533d', [0.35, 0.15])],
    backpacker: human('#c98a3a', [P('box', [0.55, 1.0, 0.5], 1.5, '#a0522d', [-0.55, 0]), P('cyl', [0.25, 0.5, 0.25], 2.3, '#3f9b4f', [-0.55, 0])]),
    spaceflag:  [P('cyl', [0.05, 3.0, 0.05], 1.5, '#cccccc'), P('box', [1.1, 0.7, 0.04], 2.6, 'inst', [0.55, 0]), ...[0, 1, 2, 3].map(k => tilt(P('box', [0.5, 0.08, 0.06], 2.6, '#ffd25c', [0.55, 0], true), 0, k * 0.7854)), P('blob', [0.4, 0.15, 0.4], 0.05, '#9a9aa4')],
    spacebot:   [P('box', [0.8, 0.8, 0.7], 0.7, 'inst'), P('box', [0.6, 0.5, 0.55], 1.45, 'inst'), P('sphere', [0.1, 0.1, 0.1], 1.5, '#5bf0ff', [0.3, 0.15], true), P('sphere', [0.1, 0.1, 0.1], 1.5, '#5bf0ff', [0.3, -0.15], true),
                P('cyl', [0.03, 0.4, 0.03], 1.9, '#888888'), P('sphere', [0.08, 0.08, 0.08], 2.12, '#ff5d73', undefined, true), P('box', [0.5, 0.2, 0.2], 0.15, '#5a5e68', [0, 0.3]), P('box', [0.5, 0.2, 0.2], 0.15, '#5a5e68', [0, -0.3])],
    elf:        human('#3f9b4f', [P('cone', [0.45, 0.8, 0.45], 3.2, '#3f9b4f'), P('sphere', [0.12, 0.12, 0.12], 3.6, '#f4f1ea'), P('cone', [0.15, 0.25, 0.1], 2.5, '#f6d2b0', [0, 0.55]), P('cone', [0.15, 0.25, 0.1], 2.5, '#f6d2b0', [0, -0.55]), P('box', [0.6, 0.12, 0.6], 1.3, '#d9342b')]),
    wreath:     [P('sphere', [0.3, 0.24, 0.3], 0.2, 'inst', [0.75, 0.00]), P('sphere', [0.3, 0.24, 0.3], 0.2, 'inst', [0.61, 0.44]), P('sphere', [0.3, 0.24, 0.3], 0.2, 'inst', [0.23, 0.71]), P('sphere', [0.3, 0.24, 0.3], 0.2, 'inst', [-0.23, 0.71]), P('sphere', [0.3, 0.24, 0.3], 0.2, 'inst', [-0.61, 0.44]), P('sphere', [0.3, 0.24, 0.3], 0.2, 'inst', [-0.75, -0.00]), P('sphere', [0.3, 0.24, 0.3], 0.2, 'inst', [-0.61, -0.44]), P('sphere', [0.3, 0.24, 0.3], 0.2, 'inst', [-0.23, -0.71]), P('sphere', [0.3, 0.24, 0.3], 0.2, 'inst', [0.23, -0.71]), P('sphere', [0.3, 0.24, 0.3], 0.2, 'inst', [0.61, -0.44]), P('sphere', [0.25, 0.2, 0.25], 0.35, '#d9342b', [0.75, 0]), P('sphere', [0.1, 0.1, 0.1], 0.4, '#d9342b', [0, 0.75]), P('sphere', [0.1, 0.1, 0.1], 0.4, '#f2c14e', [-0.75, 0]), P('sphere', [0.1, 0.1, 0.1], 0.4, '#d9342b', [0, -0.75])],
    // Joseon village (tester: "고증" — 양반, 노비(머슴), 가마, 장승): the hanok map is set in the Joseon era
    yangban: human('#1a1a22', [P('cone', [0.8, 1.0, 0.8], 0.5, 'inst'), P('cyl', [1.0, 0.04, 1.0], 2.95, '#1a1a22'), P('cyl', [0.36, 0.42, 0.36], 3.17, '#1a1a22'), P('box', [0.08, 0.45, 0.42], 1.5, '#e8d9b0', [0.55, 0.45])]),
    meosum: human('#2a2420', [P('cyl', [0.6, 0.08, 0.6], 2.6, '#f4f1ea'), P('cyl', [0.06, 1.7, 0.06], 1.5, '#6b4a2b', [-0.55, 0.25]), P('cyl', [0.06, 1.7, 0.06], 1.5, '#6b4a2b', [-0.55, -0.25]), P('box', [0.4, 0.8, 0.8], 2.1, '#c9a86a', [-0.65, 0])]),
    anak: human('#2a2420', [P('cone', [0.75, 0.9, 0.75], 0.45, 'inst'), P('cyl', [0.4, 0.06, 0.4], 3.0, '#c9a86a'), P('blob', [0.45, 0.4, 0.45], 3.38, '#8a5a3a')]),
    yeotjang: human('#2a2420', [P('cyl', [0.95, 0.05, 0.95], 2.95, '#d9c08a'), P('box', [0.9, 0.12, 0.6], 1.5, '#e8c070', [0.6, 0]), P('box', [0.7, 0.07, 0.09], 1.6, '#fff3e0', [0.6, 0.15]), P('box', [0.7, 0.07, 0.09], 1.6, '#fff3e0', [0.6, -0.15]), tilt(P('box', [0.06, 0.75, 0.1], 2.0, '#9a9aa2', [0.35, 0.55]), 0, 0.5), tilt(P('box', [0.06, 0.75, 0.1], 2.0, '#9a9aa2', [0.35, 0.55]), 0, -0.5)]),
    memilmuk: [P('cyl', [0.35, 0.5, 0.35], 0.25, '#6b4a2b'), P('cyl', [1.0, 0.12, 1.0], 0.56, '#6b4a2b'), P('box', [0.78, 0.46, 0.78], 0.85, 'inst'), P('box', [0.8, 0.02, 0.02], 1.09, '#6f6252', [0, 0.18]), P('box', [0.8, 0.02, 0.02], 1.09, '#6f6252', [0, -0.18])],
    sotdae: [P('cyl', [0.05, 3.2, 0.05], 1.6, '#8a6a4a'), P('blob', [0.42, 0.2, 0.16], 3.25, 'inst'), tilt(P('cone', [0.07, 0.22, 0.07], 3.27, '#b08850', [0.48, 0]), 0, -Math.PI / 2), P('cyl', [0.05, 2.6, 0.05], 1.3, '#8a6a4a', [0.2, 0.55]), P('blob', [0.42, 0.2, 0.16], 2.65, 'inst', [0.2, 0.55]), tilt(P('cone', [0.07, 0.22, 0.07], 2.67, '#b08850', [0.68, 0.55]), 0, -Math.PI / 2)],
    jangseungpole: [P('cyl', [0.36, 2.6, 0.36], 1.3, '#9a6a3a', [0, 0.45]), P('cyl', [0.38, 0.75, 0.38], 2.2, '#c0392b', [0, 0.45]), P('cyl', [0.42, 0.35, 0.42], 2.78, '#1a1a22', [0, 0.45]), P('box', [0.12, 0.14, 1.05], 2.8, '#1a1a22', [0, 0.45]), P('sphere', [0.12, 0.12, 0.12], 2.36, '#ffffff', [0.34, 0.32]), P('sphere', [0.12, 0.12, 0.12], 2.36, '#ffffff', [0.34, 0.58]), P('box', [0.06, 0.1, 0.3], 1.98, '#ffffff', [0.37, 0.45]),
      P('cyl', [0.36, 2.4, 0.36], 1.2, '#9a6a3a', [0, -0.45]), P('cyl', [0.38, 0.7, 0.38], 2.05, '#f2e6d8', [0, -0.45]), P('sphere', [0.37, 0.22, 0.37], 2.42, '#9a6a3a', [0, -0.45]), P('sphere', [0.11, 0.11, 0.11], 2.2, '#2a2420', [0.34, -0.32]), P('sphere', [0.11, 0.11, 0.11], 2.2, '#2a2420', [0.34, -0.58]), P('sphere', [0.1, 0.1, 0.1], 1.9, '#e2674f', [0.36, -0.36]), P('sphere', [0.1, 0.1, 0.1], 1.9, '#e2674f', [0.36, -0.54])],
    gama: [P('box', [1.0, 0.9, 0.8], 1.0, 'inst'), P('box', [1.2, 0.15, 1.0], 1.52, '#3a2a22'), P('box', [0.8, 0.12, 0.6], 1.66, '#3a2a22'), P('box', [0.04, 0.5, 0.4], 1.05, '#f2c14e', [0.51, 0]), P('box', [2.9, 0.08, 0.08], 0.9, '#6b4a2b', [0, 0.3]), P('box', [2.9, 0.08, 0.08], 0.9, '#6b4a2b', [0, -0.3]),
      P('capsule', [0.2, 0.22, 0.2], 0.45, '#cbb994', [1.3, 0.3]), P('capsule', [0.2, 0.22, 0.2], 0.45, '#cbb994', [1.3, -0.3]), P('capsule', [0.2, 0.22, 0.2], 0.45, '#cbb994', [-1.3, 0.3]), P('capsule', [0.2, 0.22, 0.2], 0.45, '#cbb994', [-1.3, -0.3]),
      P('sphere', [0.18, 0.18, 0.18], 1.05, SKIN, [1.3, 0.3]), P('sphere', [0.18, 0.18, 0.18], 1.05, SKIN, [1.3, -0.3]), P('sphere', [0.18, 0.18, 0.18], 1.05, SKIN, [-1.3, 0.3]), P('sphere', [0.18, 0.18, 0.18], 1.05, SKIN, [-1.3, -0.3])],
    // amusement park (tester: "솜사탕, 츄러스 이런거"): snacks and goods you can tell at a glance, and a bumper car
    cottoncandy: [P('cyl', [0.05, 1.4, 0.05], 0.7, '#f4f1ea'), P('blob', [0.95, 0.85, 0.95], 1.9, 'inst'), P('sphere', [0.55, 0.5, 0.55], 2.45, 'inst', [0.2, 0.15]), P('sphere', [0.5, 0.45, 0.5], 1.75, 'inst', [-0.35, -0.3])],
    churrocart: [P('cyl', [0.32, 0.08, 0.32], 0.32, '#26262e', [0.5, 0.55]), P('cyl', [0.32, 0.08, 0.32], 0.32, '#26262e', [-0.5, 0.55]), P('box', [1.6, 0.8, 1.0], 0.85, '#f2c14e'), P('box', [1.62, 0.12, 1.02], 1.0, '#d9342b'),
      P('cyl', [0.04, 1.0, 0.04], 1.75, '#d9d9d9', [0.7, 0.45]), P('cyl', [0.04, 1.0, 0.04], 1.75, '#d9d9d9', [-0.7, -0.45]), P('box', [1.9, 0.1, 1.3], 2.3, 'inst'),
      tilt(P('cyl', [0.09, 1.0, 0.09], 1.6, '#c98a3a', [0.2, 0.1]), 0, 0.2), tilt(P('cyl', [0.09, 1.0, 0.09], 1.6, '#c98a3a', [0.3, -0.1]), 0, -0.15), tilt(P('cyl', [0.09, 1.0, 0.09], 1.6, '#c98a3a', [0.1, 0]), 0, 0.05)],
    earband: [P('box', [0.62, 0.09, 0.12], 1.0, '#26262e'), tilt(P('box', [0.09, 0.62, 0.12], 0.62, '#26262e', [0.4, 0]), 0, 0.35), tilt(P('box', [0.09, 0.62, 0.12], 0.62, '#26262e', [-0.4, 0]), 0, -0.35),
      P('cone', [0.17, 0.34, 0.1], 1.2, 'inst', [0.3, 0]), P('cone', [0.17, 0.34, 0.1], 1.2, 'inst', [-0.3, 0]), P('cone', [0.09, 0.2, 0.05], 1.17, '#ffd1e0', [0.3, 0.05]), P('cone', [0.09, 0.2, 0.05], 1.17, '#ffd1e0', [-0.3, 0.05])],
    bumpercar: [P('cyl', [1.15, 0.28, 1.0], 0.2, '#26262e'), P('blob', [1.0, 0.45, 0.85], 0.55, 'inst'), P('box', [0.35, 0.4, 0.6], 0.85, 'inst', [-0.35, 0]), P('cyl', [0.03, 1.6, 0.03], 1.6, '#9a9aa2', [-0.55, 0]), P('sphere', [0.1, 0.1, 0.1], 2.45, '#ffe08a', [-0.55, 0], true),
      P('sphere', [0.18, 0.18, 0.18], 1.0, SKIN, [-0.05, 0]), P('cyl', [0.2, 0.04, 0.2], 0.95, '#26262e', [0.25, 0])],
    // accuracy pass (tester: "고증"): a city garden, a Saharan/Arabian oasis (no American cactus), an aquarium, a Japanese onsen town
    sprinkler: [P('cyl', [0.18, 0.4, 0.18], 0.2, '#3f8f4f'), P('cone', [0.9, 0.9, 0.9], 0.85, 'inst'), P('sphere', [0.08, 0.08, 0.08], 1.35, '#e6f8ff', [0.5, 0], true), P('sphere', [0.08, 0.08, 0.08], 1.3, '#e6f8ff', [-0.4, 0.3], true)],
    gardener: human('#4a3426', [P('cyl', [0.95, 0.05, 0.95], 2.95, '#d9c08a'), P('box', [0.5, 0.6, 0.62], 1.15, '#7a9a4a', [0.18, 0]), tilt(P('cyl', [0.06, 1.0, 0.06], 1.3, '#3f9b4f', [0.6, 0.4]), 0, -1.2)]),
    topiary: [P('cyl', [0.5, 0.45, 0.5], 0.22, '#c8643a'), P('sphere', [0.6, 0.6, 0.6], 1.0, 'inst'), P('sphere', [0.42, 0.42, 0.42], 1.85, 'inst'), P('sphere', [0.25, 0.25, 0.25], 2.4, 'inst')],
    bubbleman: human('#2a2420', [tilt(P('cyl', [0.04, 1.2, 0.04], 1.9, '#9a9aa2', [0.4, 0.3]), 0, -0.6), P('sphere', [0.4, 0.4, 0.4], 3.1, '#cdeeff', [0.9, 0.5], true), P('sphere', [0.28, 0.28, 0.28], 3.6, '#ffe0f4', [0.6, -0.2], true), P('sphere', [0.22, 0.22, 0.22], 2.6, '#e8f8d8', [1.2, -0.1], true)]),
    picnicmat: [P('box', [1.4, 0.04, 1.0], 0.03, 'inst'), P('box', [1.4, 0.05, 0.25], 0.05, '#f4f1ea', [0, 0.25]), P('box', [0.35, 0.05, 1.0], 0.06, '#f4f1ea', [0.4, 0]), P('box', [0.4, 0.2, 0.3], 0.15, '#c9a86a', [-0.3, -0.1]), P('box', [0.42, 0.04, 0.32], 0.27, '#d9342b', [-0.3, -0.1])],
    dates: [P('cyl', [0.7, 0.45, 0.7], 0.22, '#c9a86a'), P('sphere', [0.18, 0.12, 0.12], 0.55, 'inst', [0.2, 0.1]), P('sphere', [0.18, 0.12, 0.12], 0.57, 'inst', [-0.15, 0.2]), P('sphere', [0.18, 0.12, 0.12], 0.6, 'inst', [0, -0.15]), P('sphere', [0.18, 0.12, 0.12], 0.68, 'inst', [0.05, 0.05]), P('sphere', [0.18, 0.12, 0.12], 0.55, 'inst', [-0.25, -0.15])],
    spicesack: [P('blob', [0.5, 0.55, 0.5], 0.5, '#c9a86a', [0.3, 0.3]), P('cone', [0.38, 0.35, 0.38], 1.05, '#e2674f', [0.3, 0.3]), P('blob', [0.5, 0.55, 0.5], 0.5, '#c9a86a', [-0.35, 0.2]), P('cone', [0.38, 0.35, 0.38], 1.05, '#f2c14e', [-0.35, 0.2]), P('blob', [0.5, 0.55, 0.5], 0.5, '#c9a86a', [0, -0.35]), P('cone', [0.38, 0.35, 0.38], 1.05, '#a0522d', [0, -0.35])],
    oasiswell: [P('cyl', [0.9, 0.55, 0.9], 0.28, 'inst'), P('cyl', [0.72, 0.05, 0.72], 0.56, '#4fa8d8'), P('cyl', [0.06, 1.6, 0.06], 1.1, '#6b4a2b', [0, 0.75]), P('cyl', [0.06, 1.6, 0.06], 1.1, '#6b4a2b', [0, -0.75]), P('box', [0.08, 0.08, 1.6], 1.9, '#6b4a2b'), P('cyl', [0.18, 0.25, 0.18], 1.4, '#8a5a3a')],
    fennec: [P('blob', [0.6, 0.45, 0.4], 0.5, 'inst'), P('sphere', [0.3, 0.3, 0.3], 0.95, 'inst', [0.5, 0]), P('cone', [0.2, 0.7, 0.08], 1.5, 'inst', [0.45, 0.18]), P('cone', [0.2, 0.7, 0.08], 1.5, 'inst', [0.45, -0.18]), P('cone', [0.1, 0.45, 0.04], 1.45, '#f6d2b0', [0.47, 0.18]), P('cone', [0.1, 0.45, 0.04], 1.45, '#f6d2b0', [0.47, -0.18]), P('sphere', [0.06, 0.06, 0.06], 0.95, '#2a1a50', [0.8, 0]), tilt(P('blob', [0.4, 0.15, 0.15], 0.55, 'inst', [-0.65, 0]), 0, 0.4)],
    falcon: [P('blob', [0.35, 0.3, 0.3], 0.9, 'inst'), P('sphere', [0.22, 0.22, 0.22], 1.25, 'inst', [0.25, 0]), P('cone', [0.07, 0.15, 0.07], 1.2, '#f2c14e', [0.45, 0]), P('box', [0.35, 0.05, 1.5], 1.0, 'inst'), P('box', [0.4, 0.05, 0.3], 0.85, 'inst', [-0.4, 0]), P('cyl', [0.03, 0.6, 0.03], 0.3, '#6b4a2b')],
    brasslamp: [P('cyl', [0.03, 0.8, 0.03], 0.4, '#b08d3a'), P('cyl', [0.45, 0.9, 0.45], 1.1, 'inst'), P('cyl', [0.32, 0.6, 0.32], 1.1, '#ffd88a', undefined, true), P('cone', [0.45, 0.5, 0.45], 1.8, 'inst'), P('sphere', [0.1, 0.1, 0.1], 2.1, 'inst')],
    tagine: [P('cyl', [0.9, 0.12, 0.9], 0.06, 'inst'), P('cone', [0.7, 1.0, 0.7], 0.65, 'inst'), P('sphere', [0.12, 0.12, 0.12], 1.18, 'inst'), P('box', [0.5, 0.03, 0.06], 0.13, '#f4f1ea', [0.4, 0])],
    beluga: [P('blob', [1.0, 0.5, 0.55], 0.55, 'inst'), P('sphere', [0.42, 0.42, 0.42], 0.75, 'inst', [0.75, 0]), P('sphere', [0.07, 0.07, 0.07], 0.82, '#26262e', [0.9, 0.25]), P('sphere', [0.07, 0.07, 0.07], 0.82, '#26262e', [0.9, -0.25]), P('box', [0.3, 0.05, 0.7], 0.45, 'inst', [-1.0, 0]), P('box', [0.3, 0.05, 0.3], 0.4, 'inst', [0.2, 0.55])],
    stingray: [tilt(P('box', [1.0, 0.1, 1.0], 0.35, 'inst'), Math.PI / 4, 0), P('sphere', [0.25, 0.12, 0.25], 0.42, 'inst', [0.3, 0]), tilt(P('cyl', [0.03, 1.2, 0.03], 0.3, 'inst', [-1.05, 0]), 0, Math.PI / 2), P('sphere', [0.06, 0.06, 0.06], 0.45, '#26262e', [0.45, 0.12]), P('sphere', [0.06, 0.06, 0.06], 0.45, '#26262e', [0.45, -0.12])],
    otter: [tilt(P('capsule', [0.3, 0.3, 0.3], 0.32, 'inst'), 0, Math.PI / 2), P('sphere', [0.3, 0.3, 0.3], 0.4, '#d9c0a0', [0.75, 0]), P('sphere', [0.08, 0.08, 0.08], 0.62, '#26262e', [0.9, 0.12]), P('sphere', [0.08, 0.08, 0.08], 0.62, '#26262e', [0.9, -0.12]), P('sphere', [0.2, 0.08, 0.2], 0.62, '#e8d9c0', [0.1, 0])],
    aquakeeper: human('#4a3426', [P('box', [0.42, 0.5, 0.6], 0.25, '#26262e'), P('cyl', [0.25, 0.35, 0.25], 1.0, '#9a9aa2', [0.5, 0.45]), P('capsule', [0.06, 0.1, 0.06], 1.35, '#c9d4dc', [0.5, 0.45])]),
    touchpool: [P('cyl', [1.0, 0.35, 1.0], 0.18, '#d9e2e8'), P('cyl', [0.88, 0.05, 0.88], 0.36, '#6fc8e8'), P('box', [0.25, 0.03, 0.06], 0.4, '#ff8a3a', [0.3, 0.2]), P('box', [0.06, 0.03, 0.25], 0.4, '#ff8a3a', [0.3, 0.2]), P('cone', [0.12, 0.2, 0.12], 0.45, '#e8c8a0', [-0.3, -0.2]), P('sphere', [0.1, 0.08, 0.1], 0.4, '#7a4fd0', [-0.1, 0.4])],
    yukata: human('#2a2420', [P('cone', [0.7, 0.95, 0.7], 0.48, 'inst'), P('cyl', [0.57, 0.18, 0.57], 1.2, '#2f3e66'), P('cyl', [0.6, 0.04, 0.6], 2.95, '#f4f1ea')]),
    ashiyu: [P('box', [1.4, 0.3, 0.8], 0.15, '#8a6a4a'), P('box', [1.25, 0.05, 0.65], 0.3, '#8fd8e8'), P('capsule', [0.06, 0.12, 0.06], 0.4, SKIN, [0.3, 0.2]), P('capsule', [0.06, 0.12, 0.06], 0.4, SKIN, [0.45, 0.2]), P('capsule', [0.06, 0.12, 0.06], 0.4, SKIN, [-0.3, -0.2]), P('capsule', [0.06, 0.12, 0.06], 0.4, SKIN, [-0.45, -0.2]), P('sphere', [0.2, 0.2, 0.2], 0.75, '#f4f1ea', [0, 0], true)],
    manju: [P('box', [0.9, 0.2, 0.9], 0.1, '#f4f1ea'), P('sphere', [0.22, 0.14, 0.22], 0.28, 'inst', [0.22, 0.22]), P('sphere', [0.22, 0.14, 0.22], 0.28, 'inst', [-0.22, 0.22]), P('sphere', [0.22, 0.14, 0.22], 0.28, 'inst', [0.22, -0.22]), P('sphere', [0.22, 0.14, 0.22], 0.28, 'inst', [-0.22, -0.22])],
    // the Arctic, the Antarctic station and the savanna (tester: "초원, 남극, 북극"), and a mountain village's cocoa and firewood
    parka: human('#c84a3a', [P('sphere', [0.62, 0.5, 0.62], 2.55, '#f4f1ea'), P('sphere', [0.4, 0.36, 0.4], 2.5, SKIN, [0.2, 0]), P('box', [0.3, 0.3, 0.6], 0.15, '#2a2420')]),
    husky: [P('blob', [0.8, 0.45, 0.42], 0.7, 'inst'), P('blob', [0.6, 0.22, 0.38], 0.55, '#f4f6fa'), P('sphere', [0.38, 0.36, 0.36], 1.15, 'inst', [0.75, 0]), P('sphere', [0.24, 0.18, 0.2], 1.02, '#f4f6fa', [1.0, 0]), P('cone', [0.12, 0.3, 0.1], 1.55, 'inst', [0.7, 0.18]), P('cone', [0.12, 0.3, 0.1], 1.55, 'inst', [0.7, -0.18]), P('sphere', [0.06, 0.06, 0.06], 1.25, '#7fc8ff', [1.0, 0.13]), P('sphere', [0.06, 0.06, 0.06], 1.25, '#7fc8ff', [1.0, -0.13]), tilt(P('blob', [0.35, 0.15, 0.15], 1.05, 'inst', [-0.85, 0]), 0, 0.8)],
    iceblock: [P('box', [1.0, 0.8, 0.9], 0.4, 'inst'), P('box', [0.6, 0.5, 0.55], 1.05, 'inst', [0.15, 0.1]), P('box', [0.9, 0.04, 0.8], 0.82, '#ffffff', undefined, true)],
    arcticfox: [P('blob', [0.8, 0.5, 0.45], 0.7, 'inst'), P('sphere', [0.42, 0.4, 0.4], 1.1, 'inst', [0.8, 0]), P('cone', [0.13, 0.28, 0.13], 1.5, 'inst', [0.75, 0.22]), P('cone', [0.13, 0.28, 0.13], 1.5, 'inst', [0.75, -0.22]), P('sphere', [0.07, 0.07, 0.07], 1.15, '#26262e', [1.18, 0]), P('sphere', [0.06, 0.06, 0.06], 1.25, '#26262e', [1.05, 0.15]), P('sphere', [0.06, 0.06, 0.06], 1.25, '#26262e', [1.05, -0.15]), tilt(P('blob', [0.55, 0.25, 0.25], 0.75, 'inst', [-0.9, 0]), 0, 0.4)],
    snowowl: [P('blob', [0.5, 0.6, 0.5], 0.65, 'inst'), P('sphere', [0.42, 0.38, 0.42], 1.35, 'inst'), P('sphere', [0.12, 0.12, 0.08], 1.4, '#f2c14e', [0.36, 0.15], true), P('sphere', [0.12, 0.12, 0.08], 1.4, '#f2c14e', [0.36, -0.15], true), P('sphere', [0.05, 0.05, 0.05], 1.4, '#26262e', [0.44, 0.15]), P('sphere', [0.05, 0.05, 0.05], 1.4, '#26262e', [0.44, -0.15]), P('sphere', [0.06, 0.04, 0.04], 0.9, '#3a3a44', [0.42, 0.1]), P('sphere', [0.06, 0.04, 0.04], 0.6, '#3a3a44', [0.45, -0.1])],
    harpseal: [P('blob', [0.85, 0.42, 0.5], 0.42, 'inst'), P('sphere', [0.42, 0.38, 0.4], 0.62, 'inst', [0.65, 0]), P('sphere', [0.1, 0.1, 0.1], 0.72, '#26262e', [0.98, 0.15]), P('sphere', [0.1, 0.1, 0.1], 0.72, '#26262e', [0.98, -0.15]), P('sphere', [0.06, 0.05, 0.05], 0.6, '#26262e', [1.05, 0]), P('box', [0.25, 0.04, 0.6], 0.15, 'inst', [-0.85, 0])],
    walrus: [P('blob', [1.0, 0.6, 0.75], 0.6, 'inst'), P('sphere', [0.5, 0.48, 0.5], 1.05, 'inst', [0.8, 0]), P('sphere', [0.3, 0.2, 0.36], 0.88, '#c9a080', [1.15, 0]), P('cone', [0.06, 0.55, 0.06], 0.45, '#f6f0dc', [1.2, 0.12]), P('cone', [0.06, 0.55, 0.06], 0.45, '#f6f0dc', [1.2, -0.12]), P('sphere', [0.06, 0.06, 0.06], 1.3, '#26262e', [1.15, 0.2]), P('sphere', [0.06, 0.06, 0.06], 1.3, '#26262e', [1.15, -0.2]), P('box', [0.3, 0.05, 0.9], 0.08, 'inst', [-1.0, 0])],
    polarbear: [P('blob', [1.1, 0.7, 0.7], 1.0, 'inst'), P('sphere', [0.5, 0.48, 0.48], 1.35, 'inst', [1.1, 0]), P('sphere', [0.24, 0.2, 0.22], 1.25, 'inst', [1.5, 0]), P('sphere', [0.08, 0.07, 0.08], 1.3, '#26262e', [1.72, 0]), P('sphere', [0.14, 0.14, 0.1], 1.75, 'inst', [1.0, 0.33]), P('sphere', [0.14, 0.14, 0.1], 1.75, 'inst', [1.0, -0.33]), P('sphere', [0.06, 0.06, 0.06], 1.5, '#26262e', [1.42, 0.2]), P('sphere', [0.06, 0.06, 0.06], 1.5, '#26262e', [1.42, -0.2]),
      P('cyl', [0.24, 0.6, 0.24], 0.3, 'inst', [0.6, 0.4]), P('cyl', [0.24, 0.6, 0.24], 0.3, 'inst', [0.6, -0.4]), P('cyl', [0.24, 0.6, 0.24], 0.3, 'inst', [-0.6, 0.4]), P('cyl', [0.24, 0.6, 0.24], 0.3, 'inst', [-0.6, -0.4])],
    kayak: [tilt(P('capsule', [0.3, 0.42, 0.3], 0.25, 'inst'), 0, Math.PI / 2), P('cyl', [0.25, 0.08, 0.25], 0.5, '#26262e'), P('box', [0.06, 0.06, 2.0], 0.75, '#e8a03a', [0.1, 0]), P('box', [0.06, 0.22, 0.3], 0.75, '#e8a03a', [0.1, 1.0]), P('box', [0.06, 0.22, 0.3], 0.75, '#e8a03a', [0.1, -1.0])],
    icefishing: [P('cyl', [0.9, 0.04, 0.9], 0.02, '#cfe4f2'), P('cyl', [0.45, 0.05, 0.45], 0.05, '#1f4a6a'), P('box', [0.4, 0.3, 0.35], 0.15, '#6b4a2b', [-0.75, 0]), tilt(P('cyl', [0.03, 1.4, 0.03], 0.9, '#3a3a44', [-0.3, 0]), 0, -0.8), P('sphere', [0.08, 0.08, 0.08], 0.08, '#e2674f', [0.1, 0])],
    dogsled: [P('box', [1.2, 0.2, 0.7], 0.4, 'inst'), P('box', [1.5, 0.06, 0.06], 0.12, '#3a3a44', [0, 0.35]), P('box', [1.5, 0.06, 0.06], 0.12, '#3a3a44', [0, -0.35]), P('box', [0.06, 0.6, 0.6], 0.8, 'inst', [-0.6, 0]),
      P('blob', [0.4, 0.25, 0.2], 0.35, '#6a7280', [1.1, 0.22]), P('blob', [0.4, 0.25, 0.2], 0.35, '#6a7280', [1.1, -0.22]), P('blob', [0.4, 0.25, 0.2], 0.35, '#6a7280', [1.65, 0.22]), P('blob', [0.4, 0.25, 0.2], 0.35, '#6a7280', [1.65, -0.22]), P('sphere', [0.2, 0.2, 0.2], 0.5, '#6a7280', [2.05, 0.22]), P('sphere', [0.2, 0.2, 0.2], 0.5, '#6a7280', [2.05, -0.22])],
    researcher: human('#d9472f', [P('sphere', [0.62, 0.5, 0.62], 2.55, '#d9472f'), P('sphere', [0.4, 0.36, 0.4], 2.5, SKIN, [0.2, 0]), P('box', [0.1, 0.12, 0.5], 2.55, '#26262e', [0.42, 0]), P('box', [0.3, 0.3, 0.6], 0.15, '#26262e')]),
    emperor: [P('blob', [0.5, 0.95, 0.5], 0.95, '#26262e'), P('blob', [0.4, 0.85, 0.3], 0.95, '#f6f2e6', [0.18, 0]), P('sphere', [0.34, 0.32, 0.32], 1.95, '#26262e'), P('sphere', [0.14, 0.18, 0.08], 1.75, '#f2b33a', [0.15, 0.24]), P('sphere', [0.14, 0.18, 0.08], 1.75, '#f2b33a', [0.15, -0.24]), tilt(P('cone', [0.06, 0.3, 0.06], 1.95, '#e8732a', [0.4, 0]), 0, -1.4), P('box', [0.3, 0.06, 0.3], 0.03, '#26262e', [0.1, 0])],
    penguinchick: [P('blob', [0.55, 0.6, 0.55], 0.6, 'inst'), P('sphere', [0.4, 0.38, 0.38], 1.25, '#26262e'), P('sphere', [0.3, 0.26, 0.1], 1.2, '#f4f6fa', [0.25, 0]), P('sphere', [0.05, 0.05, 0.05], 1.3, '#26262e', [0.36, 0.1]), P('sphere', [0.05, 0.05, 0.05], 1.3, '#26262e', [0.36, -0.1])],
    supplybox: [P('box', [1.2, 0.9, 0.9], 0.45, 'inst'), P('box', [1.22, 0.1, 0.92], 0.6, '#3a3a44'), P('box', [0.1, 0.92, 0.92], 0.45, '#3a3a44')],
    skua: [P('blob', [0.5, 0.3, 0.3], 0.45, 'inst'), P('sphere', [0.24, 0.24, 0.24], 0.75, 'inst', [0.4, 0]), tilt(P('cone', [0.06, 0.2, 0.06], 0.72, '#26262e', [0.65, 0]), 0, -1.4), P('box', [0.3, 0.05, 1.3], 0.55, '#5a4a3a'), P('cyl', [0.03, 0.3, 0.03], 0.15, '#26262e')],
    leopardseal: [P('blob', [1.2, 0.42, 0.5], 0.42, 'inst'), P('sphere', [0.42, 0.36, 0.4], 0.55, 'inst', [1.05, 0]), P('sphere', [0.1, 0.08, 0.08], 0.75, '#3a3a44', [0.3, 0.32]), P('sphere', [0.1, 0.08, 0.08], 0.75, '#3a3a44', [-0.2, -0.3]), P('sphere', [0.1, 0.08, 0.08], 0.8, '#3a3a44', [-0.6, 0.1]), P('sphere', [0.06, 0.06, 0.06], 0.7, '#26262e', [1.3, 0.15]), P('sphere', [0.06, 0.06, 0.06], 0.7, '#26262e', [1.3, -0.15]), P('box', [0.3, 0.05, 0.8], 0.1, 'inst', [-1.25, 0])],
    icecore: [P('box', [0.9, 0.3, 0.9], 0.15, '#3a3a44'), P('cyl', [0.06, 2.2, 0.06], 1.4, '#9a9aa2', [0, 0.35]), P('cyl', [0.06, 2.2, 0.06], 1.4, '#9a9aa2', [0, -0.35]), P('box', [0.2, 0.1, 0.8], 2.5, '#9a9aa2'), P('cyl', [0.12, 1.6, 0.12], 1.1, 'inst'), P('box', [0.4, 0.4, 0.4], 0.5, '#e8a03a', [0.45, 0])],
    weatherballoon: [P('sphere', [0.8, 0.9, 0.8], 2.6, 'inst'), P('cyl', [0.02, 1.5, 0.02], 1.2, '#d9d9d9'), P('box', [0.25, 0.25, 0.25], 0.45, '#f2c14e'), P('box', [0.5, 0.06, 0.5], 0.03, '#3a3a44')],
    meteorite: [P('blob', [0.75, 0.55, 0.65], 0.45, 'inst'), P('sphere', [0.18, 0.1, 0.18], 0.85, '#3a3a44', [0.2, 0.15]), P('sphere', [0.14, 0.08, 0.14], 0.8, '#3a3a44', [-0.25, -0.1]), P('sphere', [0.05, 0.05, 0.05], 0.95, '#9fe8ff', [0, 0], true)],
    snowcat: [P('box', [1.7, 0.35, 0.35], 0.2, '#26262e', [0, 0.45]), P('box', [1.7, 0.35, 0.35], 0.2, '#26262e', [0, -0.45]), P('box', [1.4, 0.6, 1.0], 0.65, 'inst'), P('box', [0.8, 0.5, 0.9], 1.2, 'inst', [0.15, 0]), P('box', [0.05, 0.3, 0.8], 1.25, '#9fc3e6', [0.56, 0]), P('box', [0.1, 0.1, 0.25], 0.75, '#ffe08a', [0.72, 0.35], true), P('box', [0.1, 0.1, 0.25], 0.75, '#ffe08a', [0.72, -0.35], true)],
    ranger: human('#4a3426', [P('cyl', [0.85, 0.05, 0.85], 2.92, '#c9a86a'), P('cyl', [0.42, 0.3, 0.42], 3.05, '#c9a86a'), P('box', [0.2, 0.25, 0.4], 1.6, '#26262e', [0.45, 0]), P('cyl', [0.07, 0.12, 0.07], 1.6, '#26262e', [0.58, 0.1]), P('cyl', [0.07, 0.12, 0.07], 1.6, '#26262e', [0.58, -0.1])]),
    zebra: [P('blob', [0.85, 0.45, 0.42], 1.15, 'inst'), P('cyl', [0.12, 0.8, 0.12], 0.4, 'inst', [0.55, 0.22]), P('cyl', [0.12, 0.8, 0.12], 0.4, 'inst', [0.55, -0.22]), P('cyl', [0.12, 0.8, 0.12], 0.4, 'inst', [-0.55, 0.22]), P('cyl', [0.12, 0.8, 0.12], 0.4, 'inst', [-0.55, -0.22]),
      tilt(P('capsule', [0.15, 0.25, 0.15], 1.7, 'inst', [0.85, 0]), 0, -0.6), P('blob', [0.4, 0.2, 0.18], 2.05, 'inst', [1.15, 0]), P('box', [0.06, 0.5, 0.9], 1.2, '#26262e', [0.3, 0]), P('box', [0.06, 0.5, 0.9], 1.2, '#26262e', [0, 0]), P('box', [0.06, 0.5, 0.9], 1.2, '#26262e', [-0.3, 0]), P('box', [0.6, 0.12, 0.06], 2.0, '#26262e', [0.85, 0])],
    giraffe: [P('blob', [0.75, 0.45, 0.4], 1.6, 'inst'), P('cyl', [0.1, 1.2, 0.1], 0.6, 'inst', [0.45, 0.2]), P('cyl', [0.1, 1.2, 0.1], 0.6, 'inst', [0.45, -0.2]), P('cyl', [0.1, 1.2, 0.1], 0.6, 'inst', [-0.45, 0.2]), P('cyl', [0.1, 1.2, 0.1], 0.6, 'inst', [-0.45, -0.2]),
      tilt(P('cyl', [0.12, 1.6, 0.12], 2.5, 'inst', [0.75, 0]), 0, -0.35), P('blob', [0.35, 0.18, 0.18], 3.3, 'inst', [1.15, 0]), P('cyl', [0.03, 0.2, 0.03], 3.5, '#6b4a2b', [1.0, 0.08]), P('cyl', [0.03, 0.2, 0.03], 3.5, '#6b4a2b', [1.0, -0.08]),
      P('sphere', [0.18, 0.1, 0.16], 1.85, '#8a5a2a', [0.2, 0.25]), P('sphere', [0.18, 0.1, 0.16], 1.85, '#8a5a2a', [-0.3, -0.25]), P('sphere', [0.16, 0.1, 0.14], 2.0, '#8a5a2a', [-0.1, 0.05]), P('sphere', [0.1, 0.12, 0.08], 2.6, '#8a5a2a', [0.85, 0])],
    elephant: [P('blob', [1.1, 0.75, 0.8], 1.3, 'inst'), P('cyl', [0.26, 0.9, 0.26], 0.45, 'inst', [0.6, 0.4]), P('cyl', [0.26, 0.9, 0.26], 0.45, 'inst', [0.6, -0.4]), P('cyl', [0.26, 0.9, 0.26], 0.45, 'inst', [-0.6, 0.4]), P('cyl', [0.26, 0.9, 0.26], 0.45, 'inst', [-0.6, -0.4]),
      P('sphere', [0.55, 0.55, 0.55], 1.75, 'inst', [1.05, 0]), P('box', [0.1, 0.7, 0.55], 1.75, 'inst', [0.95, 0.6]), P('box', [0.1, 0.7, 0.55], 1.75, 'inst', [0.95, -0.6]), tilt(P('capsule', [0.12, 0.3, 0.12], 1.0, 'inst', [1.5, 0]), 0, 0.3), P('cone', [0.06, 0.45, 0.06], 1.3, '#f6f0dc', [1.4, 0.2]), P('cone', [0.06, 0.45, 0.06], 1.3, '#f6f0dc', [1.4, -0.2])],
    lion: [P('blob', [0.9, 0.5, 0.45], 0.85, 'inst'), P('cyl', [0.12, 0.6, 0.12], 0.3, 'inst', [0.5, 0.22]), P('cyl', [0.12, 0.6, 0.12], 0.3, 'inst', [0.5, -0.22]), P('cyl', [0.12, 0.6, 0.12], 0.3, 'inst', [-0.5, 0.22]), P('cyl', [0.12, 0.6, 0.12], 0.3, 'inst', [-0.5, -0.22]),
      P('sphere', [0.6, 0.6, 0.6], 1.3, '#a0602a', [0.85, 0]), P('sphere', [0.38, 0.36, 0.36], 1.32, 'inst', [1.1, 0]), P('sphere', [0.06, 0.06, 0.06], 1.45, '#26262e', [1.42, 0.13]), P('sphere', [0.06, 0.06, 0.06], 1.45, '#26262e', [1.42, -0.13]), P('sphere', [0.08, 0.06, 0.08], 1.25, '#5a3a2a', [1.47, 0]), tilt(P('cyl', [0.05, 0.8, 0.05], 0.9, 'inst', [-1.05, 0]), 0, 0.9)],
    meerkat: [P('capsule', [0.22, 0.4, 0.22], 0.85, 'inst'), P('sphere', [0.22, 0.2, 0.2], 1.75, 'inst', [0.05, 0]), P('sphere', [0.08, 0.06, 0.06], 1.75, '#26262e', [0.24, 0.08]), P('sphere', [0.08, 0.06, 0.06], 1.75, '#26262e', [0.24, -0.08]), P('sphere', [0.06, 0.05, 0.05], 1.68, '#26262e', [0.28, 0]), tilt(P('cyl', [0.05, 0.6, 0.05], 0.2, 'inst', [-0.35, 0]), 0, 1.2)],
    wildebeest: [P('blob', [0.85, 0.5, 0.45], 1.1, 'inst'), P('cyl', [0.12, 0.75, 0.12], 0.38, 'inst', [0.5, 0.22]), P('cyl', [0.12, 0.75, 0.12], 0.38, 'inst', [0.5, -0.22]), P('cyl', [0.12, 0.75, 0.12], 0.38, 'inst', [-0.5, 0.22]), P('cyl', [0.12, 0.75, 0.12], 0.38, 'inst', [-0.5, -0.22]),
      tilt(P('blob', [0.42, 0.22, 0.22], 1.2, 'inst', [1.0, 0]), 0, 0.5), tilt(P('cone', [0.06, 0.35, 0.06], 1.55, '#d9d0c0', [0.85, 0.2]), 0.4, 0.6), tilt(P('cone', [0.06, 0.35, 0.06], 1.55, '#d9d0c0', [0.85, -0.2]), -0.4, 0.6), P('box', [0.5, 0.3, 0.06], 1.5, '#26262e', [0.4, 0])],
    ostrich: [P('blob', [0.6, 0.45, 0.5], 1.45, 'inst'), P('blob', [0.35, 0.2, 0.4], 1.4, '#f4f1ea', [-0.5, 0]), P('cyl', [0.06, 1.1, 0.06], 0.55, '#e8b8a0', [0, 0.15]), P('cyl', [0.06, 1.1, 0.06], 0.55, '#e8b8a0', [0, -0.15]), P('cyl', [0.06, 1.0, 0.06], 2.2, '#e8b8a0', [0.45, 0]), P('sphere', [0.15, 0.14, 0.14], 2.75, '#e8b8a0', [0.5, 0]), tilt(P('cone', [0.05, 0.15, 0.05], 2.72, '#e8a03a', [0.67, 0]), 0, -1.5)],
    acacia: [tilt(P('cyl', [0.18, 2.2, 0.18], 1.1, '#7a5233'), 0, 0.12), P('blob', [1.45, 0.28, 1.35], 2.35, 'inst'), P('blob', [1.0, 0.22, 0.95], 2.62, '#8fb050')],
    baobab: [P('cyl', [0.7, 2.0, 0.7], 1.0, '#a08068'), P('cyl', [0.55, 0.4, 0.55], 2.15, '#a08068'), tilt(P('cyl', [0.1, 0.8, 0.1], 2.5, '#a08068', [0.3, 0]), 0, -0.7), tilt(P('cyl', [0.1, 0.8, 0.1], 2.5, '#a08068', [-0.3, 0]), 0, 0.7), tilt(P('cyl', [0.1, 0.8, 0.1], 2.5, '#a08068', [0, 0.3]), Math.PI / 2, -0.7), P('blob', [0.4, 0.2, 0.4], 2.85, 'inst', [0.55, 0]), P('blob', [0.4, 0.2, 0.4], 2.85, 'inst', [-0.55, 0]), P('blob', [0.4, 0.2, 0.4], 2.85, 'inst', [0, 0.55])],
    termite: [P('cone', [0.7, 2.0, 0.7], 1.0, 'inst'), P('cone', [0.35, 1.2, 0.35], 0.8, 'inst', [0.45, 0.25]), P('cone', [0.3, 0.9, 0.3], 0.55, 'inst', [-0.4, -0.3])],
    safarijeep: [P('box', [1.6, 0.32, 1.0], 0.2, '#26262e'), P('box', [1.9, 0.55, 1.0], 0.55, 'inst'), P('box', [0.04, 0.45, 0.9], 1.05, '#9fc3e6', [0.45, 0]), P('cyl', [0.03, 0.7, 0.03], 1.2, '#3a3a44', [-0.8, 0.45]), P('cyl', [0.03, 0.7, 0.03], 1.2, '#3a3a44', [-0.8, -0.45]), P('cyl', [0.03, 0.7, 0.03], 1.2, '#3a3a44', [0.4, 0.45]), P('cyl', [0.03, 0.7, 0.03], 1.2, '#3a3a44', [0.4, -0.45]),
      P('box', [1.3, 0.05, 1.0], 1.55, '#c9a86a', [-0.2, 0]), P('cyl', [0.3, 0.12, 0.3], 0.6, '#26262e', [-1.0, 0])],
    cocoa: [P('cyl', [0.5, 0.75, 0.5], 0.38, 'inst'), P('cyl', [0.44, 0.04, 0.44], 0.76, '#6b3a1e'), P('sphere', [0.14, 0.1, 0.14], 0.8, '#f4f1ea', [0.1, 0.1]), tilt(P('cyl', [0.18, 0.06, 0.18], 0.4, 'inst', [0.5, 0]), 0, Math.PI / 2), P('sphere', [0.2, 0.25, 0.2], 1.2, '#ffffff', [0, 0], true)],
    firewood: [tilt(P('cyl', [0.18, 1.5, 0.18], 0.20, 'inst', [0, -0.38]), 0, Math.PI / 2), tilt(P('cyl', [0.18, 1.5, 0.18], 0.20, 'inst', [0, 0.00]), 0, Math.PI / 2), tilt(P('cyl', [0.18, 1.5, 0.18], 0.20, 'inst', [0, 0.38]), 0, Math.PI / 2), tilt(P('cyl', [0.18, 1.5, 0.18], 0.52, 'inst', [0, -0.19]), 0, Math.PI / 2), tilt(P('cyl', [0.18, 1.5, 0.18], 0.52, 'inst', [0, 0.19]), 0, Math.PI / 2), tilt(P('cyl', [0.18, 1.5, 0.18], 0.84, 'inst', [0, -0.38]), 0, Math.PI / 2)],
    // the moon (tester: "맵에 달 추가"): a lunar base, and the Korean moon story — 계수나무, 달토끼 and its 떡방아
    moonrabbit: [P('blob', [0.5, 0.55, 0.45], 0.6, 'inst'), P('sphere', [0.38, 0.36, 0.36], 1.3, 'inst', [0.15, 0]), P('capsule', [0.1, 0.32, 0.07], 2.15, 'inst', [0.05, 0.14]), P('capsule', [0.1, 0.32, 0.07], 2.15, 'inst', [0.05, -0.14]), P('capsule', [0.05, 0.25, 0.03], 2.15, '#ffc8d8', [0.1, 0.14]), P('capsule', [0.05, 0.25, 0.03], 2.15, '#ffc8d8', [0.1, -0.14]),
      P('sphere', [0.06, 0.06, 0.06], 1.4, '#26262e', [0.45, 0.13]), P('sphere', [0.06, 0.06, 0.06], 1.4, '#26262e', [0.45, -0.13]), P('sphere', [0.05, 0.04, 0.05], 1.25, '#ff8fb1', [0.5, 0]), P('sphere', [0.14, 0.14, 0.14], 0.45, '#ffffff', [-0.48, 0])],
    jeolgu: [P('cyl', [0.55, 0.7, 0.55], 0.35, 'inst'), P('cyl', [0.42, 0.05, 0.42], 0.71, '#f4f1ea'), tilt(P('cyl', [0.08, 1.4, 0.08], 1.2, '#a0784a', [0.15, 0]), 0, 0.3), P('cyl', [0.16, 0.4, 0.16], 1.85, '#a0784a', [0.4, 0])],
    gyesu: [P('cyl', [0.22, 1.5, 0.22], 0.75, '#6b4a2b'), P('blob', [0.95, 0.75, 0.95], 1.85, 'inst'), P('blob', [0.6, 0.5, 0.6], 2.5, '#d8e8a8'), P('sphere', [0.12, 0.12, 0.12], 2.1, '#fff3c0', [0.7, 0.3], true), P('sphere', [0.1, 0.1, 0.1], 2.4, '#fff3c0', [-0.5, -0.5], true)],
    lunarmodule: [P('box', [1.1, 0.6, 1.1], 0.75, '#e8c060'), P('cyl', [0.6, 0.6, 0.6], 1.4, 'inst'), P('box', [0.3, 0.25, 0.04], 1.45, '#26262e', [0.6, 0]), tilt(P('cyl', [0.05, 0.9, 0.05], 0.4, '#9a9aa2', [0.55, 0.55]), 0.785, 0.4), tilt(P('cyl', [0.05, 0.9, 0.05], 0.4, '#9a9aa2', [-0.55, -0.55]), 0.785, -0.4), tilt(P('cyl', [0.05, 0.9, 0.05], 0.4, '#9a9aa2', [0.55, -0.55]), -0.785, 0.4), tilt(P('cyl', [0.05, 0.9, 0.05], 0.4, '#9a9aa2', [-0.55, 0.55]), -0.785, -0.4), P('cyl', [0.03, 0.5, 0.03], 1.95, '#9a9aa2', [0, 0.3])],
    moonhab: [P('sphere', [1.0, 0.75, 1.0], 0, 'inst'), P('cyl', [1.02, 0.08, 1.02], 0.05, '#9aa4c0'), P('box', [0.5, 0.45, 0.5], 0.22, '#9aa4c0', [0.95, 0]), P('box', [0.05, 0.2, 0.3], 0.3, '#ffe08a', [1.21, 0], true), P('sphere', [0.18, 0.12, 0.18], 0.55, '#9fe8ff', [0.3, 0.3], true)],
    regolith: [P('box', [0.9, 0.5, 0.65], 0.25, 'inst'), P('box', [0.92, 0.06, 0.67], 0.52, '#9aa4c0'), P('blob', [0.25, 0.18, 0.22], 0.62, '#8e8e9a', [0.15, 0.1]), P('blob', [0.2, 0.15, 0.18], 0.6, '#6e6e7a', [-0.2, -0.1])],
    radiodish: [P('cyl', [0.12, 1.4, 0.12], 0.7, '#c8ccd4'), tilt(P('cone', [1.0, 0.4, 1.0], 1.6, 'inst'), 0, Math.PI - 0.6), P('cyl', [0.03, 0.6, 0.03], 1.85, '#9a9aa2', [0.25, 0]), P('box', [0.5, 0.3, 0.5], 0.15, '#9aa4c0')],
    oxytank: [P('capsule', [0.25, 0.4, 0.25], 0.65, 'inst', [0, 0.17]), P('capsule', [0.25, 0.4, 0.25], 0.65, 'inst', [0, -0.17]), P('cyl', [0.08, 0.15, 0.08], 1.4, '#9a9aa2', [0, 0.17]), P('cyl', [0.08, 0.15, 0.08], 1.4, '#9a9aa2', [0, -0.17]), P('box', [0.08, 0.1, 0.62], 0.85, '#26262e')],
    ricecake: [P('cyl', [0.9, 0.08, 0.9], 0.04, '#f4f1ea'), P('sphere', [0.25, 0.18, 0.25], 0.2, 'inst', [0.25, 0.2]), P('sphere', [0.25, 0.18, 0.25], 0.2, 'inst', [-0.25, 0.2]), P('sphere', [0.25, 0.18, 0.25], 0.2, 'inst', [0.25, -0.2]), P('sphere', [0.25, 0.18, 0.25], 0.2, '#ffc8d8', [-0.25, -0.2]), P('sphere', [0.25, 0.18, 0.25], 0.36, '#b8d890', [0, 0])],
    moonbuggy: [P('cyl', [0.32, 0.18, 0.32], 0.32, '#3a3a44', [0.6, 0.55]), P('cyl', [0.32, 0.18, 0.32], 0.32, '#3a3a44', [0.6, -0.55]), P('cyl', [0.32, 0.18, 0.32], 0.32, '#3a3a44', [-0.6, 0.55]), P('cyl', [0.32, 0.18, 0.32], 0.32, '#3a3a44', [-0.6, -0.55]),
      P('box', [1.6, 0.12, 0.9], 0.5, 'inst'), P('box', [0.35, 0.35, 0.35], 0.75, '#e8c060', [-0.5, 0]), P('box', [0.3, 0.3, 0.4], 0.75, '#3a3a44', [0.2, 0.2]), P('cyl', [0.02, 0.7, 0.02], 1.0, '#9a9aa2', [-0.7, 0.3]), tilt(P('cone', [0.25, 0.1, 0.25], 1.35, '#c8ccd4', [-0.7, 0.3]), 0, Math.PI)],
    // the seabed village (tester: "해저 마을도 있으면 좋겠다"): 해녀 diving for 전복·성게·소라, kelp forests and coral reefs
    haenyeo: human('#26262e', [P('sphere', [0.45, 0.45, 0.45], 0.9, '#ff7a3d', [-0.55, 0.35]), P('box', [0.12, 0.16, 0.5], 2.5, '#9fe8ff', [0.5, 0]), P('box', [0.06, 0.06, 0.62], 2.5, '#26262e', [0.47, 0])]),
    abalone: [P('sphere', [0.7, 0.28, 0.5], 0.14, 'inst'), P('sphere', [0.5, 0.18, 0.35], 0.3, '#9fd8c8'), P('sphere', [0.08, 0.06, 0.08], 0.38, '#f4f1ea', [0.2, 0.1]), P('sphere', [0.08, 0.06, 0.08], 0.38, '#f4f1ea', [0.05, 0.15])],
    seaurchin: [P('sphere', [0.45, 0.35, 0.45], 0.3, 'inst')].concat([0, 1, 2, 3, 4, 5, 6, 7].map(k => tilt(P('cone', [0.07, 0.4, 0.07], 0.45, 'inst', [Math.cos(k * 0.785) * 0.3, Math.sin(k * 0.785) * 0.3]), Math.sin(k * 0.785) * 0.9, -Math.cos(k * 0.785) * 0.9))),
    conch: [tilt(P('cone', [0.45, 0.9, 0.45], 0.45, 'inst'), 0, 1.35), P('sphere', [0.4, 0.35, 0.4], 0.35, 'inst', [-0.3, 0]), P('sphere', [0.25, 0.2, 0.15], 0.35, '#ffd6c8', [-0.55, 0])],
    kelp: [P('cyl', [0.12, 2.6, 0.12], 1.3, '#5a7a3a'), tilt(P('box', [0.5, 1.6, 0.06], 1.2, 'inst', [0.2, 0]), 0, 0.25), tilt(P('box', [0.5, 1.4, 0.06], 1.9, 'inst', [-0.2, 0.05]), 0, -0.3), tilt(P('box', [0.45, 1.2, 0.06], 2.5, 'inst', [0.15, -0.05]), 0, 0.2), P('blob', [0.9, 0.5, 0.9], 2.9, 'inst')],
    clam: [P('sphere', [0.9, 0.3, 0.7], 0.15, 'inst'), tilt(P('sphere', [0.9, 0.3, 0.7], 0.45, 'inst', [-0.15, 0]), 0, 0.5), P('sphere', [0.18, 0.18, 0.18], 0.35, '#fff6f0', [0.15, 0], true)],
    seacucumber: [P('capsule', [0.32, 0.7, 0.3], 0.3, 'inst'), P('sphere', [0.07, 0.07, 0.07], 0.55, '#f4e8c0', [0.2, 0.1]), P('sphere', [0.07, 0.07, 0.07], 0.55, '#f4e8c0', [-0.15, -0.1]), P('sphere', [0.07, 0.07, 0.07], 0.55, '#f4e8c0', [0.45, -0.05]), P('sphere', [0.07, 0.07, 0.07], 0.55, '#f4e8c0', [-0.4, 0.08])],
    pufferfish: [P('sphere', [0.55, 0.5, 0.5], 0.6, 'inst')].concat([0, 1, 2, 3, 4, 5].map(k => tilt(P('cone', [0.05, 0.18, 0.05], 0.6, '#f4e8c0', [Math.cos(k * 1.05) * 0.5, Math.sin(k * 1.05) * 0.5]), Math.sin(k * 1.05) * 1.5, -Math.cos(k * 1.05) * 1.5))).concat([P('sphere', [0.08, 0.08, 0.08], 0.75, '#26262e', [0.45, 0.15]), P('sphere', [0.08, 0.08, 0.08], 0.75, '#26262e', [0.45, -0.15]), tilt(P('cone', [0.2, 0.25, 0.08], 0.6, '#e8c060', [-0.6, 0]), 0, 1.57)]),
    anglerfish: [P('sphere', [0.7, 0.5, 0.5], 0.5, 'inst'), tilt(P('cone', [0.35, 0.35, 0.12], 0.5, 'inst', [-0.75, 0]), 0, 1.57), P('box', [0.5, 0.06, 0.45], 0.42, '#f4f1ea', [0.55, 0]), tilt(P('cyl', [0.03, 0.6, 0.03], 1.1, '#5a4a6a', [0.35, 0]), 0, -0.6), P('sphere', [0.12, 0.12, 0.12], 1.4, '#ffe08a', [0.6, 0], true)],
    treasure: [P('box', [1.0, 0.55, 0.65], 0.28, 'inst'), tilt(P('box', [1.0, 0.3, 0.65], 0.75, 'inst', [-0.2, 0]), 0, 0.6), P('box', [1.02, 0.08, 0.67], 0.56, '#e8c060'), P('sphere', [0.12, 0.1, 0.12], 0.7, '#ffe08a', [0.1, 0.1], true), P('sphere', [0.1, 0.08, 0.1], 0.7, '#9fe8ff', [-0.1, -0.1], true)],
    submarine: [tilt(P('capsule', [0.5, 0.9, 0.5], 0.6, 'inst'), 0, 1.57), P('cyl', [0.25, 0.4, 0.25], 1.1, 'inst', [0.2, 0]), P('sphere', [0.22, 0.22, 0.22], 0.65, '#9fe8ff', [1.05, 0], true), tilt(P('cone', [0.3, 0.3, 0.06], 0.6, '#3a3a44', [-1.1, 0]), 0, 1.57), P('box', [0.5, 0.05, 0.9], 0.6, '#3a3a44', [-0.8, 0])],
    // Models only for the rule casters' pictures (tools/casters/render.py draws them into design/art/casters): nothing spawns these
    cast_cloud: [P('sphere', [1.0, 0.75, 0.85], 1.0, '#ffffff'), P('sphere', [0.8, 0.65, 0.7], 1.0, '#ffffff', [0.9, 0.1]), P('sphere', [0.75, 0.6, 0.7], 0.95, '#f4f6ff', [-0.9, -0.1]),
      P('sphere', [0.65, 0.55, 0.6], 1.55, '#ffffff', [0.35, 0]), P('sphere', [0.55, 0.45, 0.5], 1.45, '#ffffff', [-0.4, 0.05]), P('sphere', [1.6, 0.25, 0.9], 0.55, '#e6ecfa')],
    // market, crossing, stadium, construction
    grandma:   human('#c9c2d6', [P('box', [0.45, 0.35, 0.3], 0.8, '#d6608a', [0, 0.7])]),
    fruit:     [P('box', [1.4, 0.6, 1.0], 0.3, '#a0703c'), P('sphere', [0.3, 0.3, 0.3], 0.75, '#e5533d', [0.35, 0.2]),
                P('sphere', [0.3, 0.3, 0.3], 0.75, '#f2c14e', [-0.3, -0.2]), P('sphere', [0.3, 0.3, 0.3], 0.75, '#9bc53d', [0, 0.25])],
    stall:     [P('box', [1.6, 0.7, 1.0], 0.35, '#a0703c'), P('box', [1.8, 0.1, 1.3], 1.4, 'inst'), P('cyl', [0.05, 1.0, 0.05], 0.9, '#dddddd', [0.8, 0.55]),
                P('cyl', [0.05, 1.0, 0.05], 0.9, '#dddddd', [-0.8, 0.55]), P('sphere', [0.25, 0.25, 0.25], 0.85, '#ff8a2a', [0.3, 0])],
    scooter:   [P('box', [1.4, 0.35, 0.4], 0.35, 'inst'), P('box', [0.1, 0.6, 0.5], 0.8, '#2a2a2a', [0.6, 0]), P('capsule', [0.3, 0.25, 0.3], 1.0, '#3b3f52', [-0.2, 0]),
                P('sphere', [0.3, 0.3, 0.3], 1.45, '#f2c14e', [-0.2, 0])],
    commuter:  human(),
    umbrella:  human(HAIR, [P('cyl', [0.04, 1.4, 0.04], 2.6, '#333333'), P('cone', [1.1, 0.45, 1.1], 3.4, 'inst')]),
    fan:       human('#f4f1ea', [P('box', [0.12, 0.6, 0.6], 2.2, '#f4f1ea', [0, 0.65])]),
    ball:      [P('sphere', [1.0, 1.0, 1.0], 1.0, 'inst'), P('box', [1.02, 0.15, 0.4], 1.0, '#222222')],
    foodtruck: [P('box', [2.0, 0.3, 1.0], 0.15, '#26262e'), P('box', [2.0, 1.1, 1.0], 0.85, 'inst'), P('box', [0.9, 0.35, 0.05], 0.95, '#f4f1ea', [0, 0.53]),
                P('box', [1.1, 0.1, 0.4], 1.25, '#e05a4f', [0, 0.7]), P('box', [0.06, 0.16, 0.7], 0.55, '#fff3c4', [1.0, 0], true)],
    cone:      [P('box', [1.2, 0.15, 1.2], 0.08, '#222222'), P('cone', [0.6, 1.8, 0.6], 1.0, 'inst'), P('cyl', [0.42, 0.3, 0.42], 1.0, '#f4f1ea')],
    beam:      [P('box', [2.2, 0.25, 0.25], 0.15, 'inst'), P('box', [2.2, 0.25, 0.25], 0.45, 'inst', [0, 0.25]), P('box', [2.2, 0.25, 0.25], 0.45, 'inst', [0, -0.25])],
    pipe:      [P('box', [1.8, 0.8, 0.8], 0.45, 'inst'), P('box', [1.82, 0.5, 0.5], 0.45, '#5a5f69')],
    excavator: [P('box', [1.4, 0.4, 1.1], 0.25, '#26262e'), P('box', [1.1, 0.8, 0.9], 0.8, 'inst'), P('box', [0.5, 0.6, 0.6], 1.4, '#9fc3e6', [-0.2, 0]),
                P('box', [1.2, 0.2, 0.2], 1.2, 'inst', [0.95, 0]), P('box', [0.35, 0.35, 0.5], 0.7, '#555555', [1.5, 0])],
    // beach, desert
    sunbather: [P('box', [1.8, 0.2, 0.8], 0.15, '#f4f1ea'), P('capsule', [0.4, 0.25, 0.4], 0.45, 'inst'), P('sphere', [0.38, 0.38, 0.38], 0.5, SKIN, [0.75, 0])],
    sandcastle:[P('box', [1.2, 0.6, 1.2], 0.3, 'inst'), P('box', [0.8, 0.5, 0.8], 0.85, 'inst'), P('cyl', [0.18, 0.5, 0.18], 1.0, 'inst', [0.5, 0.5]),
                P('cyl', [0.18, 0.5, 0.18], 1.0, 'inst', [-0.5, -0.5]), P('box', [0.04, 0.4, 0.2], 1.35, '#e5533d')],
    towel:     [P('box', [2.0, 0.05, 1.0], 0.03, 'inst'), P('box', [2.02, 0.06, 0.2], 0.04, '#f4f1ea')],
    tube:      [P('cyl', [1.0, 0.35, 1.0], 0.2, 'inst'), P('cyl', [0.5, 0.37, 0.5], 0.2, '#5ec4d6')],
    surfer:    [P('box', [2.2, 0.08, 0.6], 0.1, '#ffd25c'), P('capsule', [0.45, 0.35, 0.45], 0.8, 'inst'), P('sphere', [0.42, 0.42, 0.42], 1.6, SKIN)],
    traveler:  human('#f4f1ea', [P('box', [0.55, 0.7, 0.35], 1.3, '#7d5a3a', [-0.55, 0])]),
    pot:       [P('blob', [0.8, 0.9, 0.8], 0.8, 'inst'), P('cyl', [0.35, 0.35, 0.35], 1.7, 'inst')],
    camel:     [P('blob', [0.85, 0.36, 0.38], 1.3, 'inst'), P('sphere', [0.45, 0.4, 0.45], 1.75, 'inst', [-0.2, 0]),
                P('cyl', [0.12, 0.8, 0.12], 1.8, 'inst', [0.85, 0]), P('blob', [0.28, 0.16, 0.18], 2.2, 'inst', [1.0, 0]),
                P('cyl', [0.11, 1.0, 0.11], 0.5, 'inst', [0.5, 0.2]), P('cyl', [0.11, 1.0, 0.11], 0.5, 'inst', [0.5, -0.2]), P('cyl', [0.11, 1.0, 0.11], 0.5, 'inst', [-0.5, 0.2]), P('cyl', [0.11, 1.0, 0.11], 0.5, 'inst', [-0.5, -0.2])],
    // six drooping fronds round the crown (redesign guide: a palm, not a plus sign), and the coconuts under them
    palm:      [P('cyl', [0.2, 2.6, 0.2], 1.3, '#8a6a46'), ...[0, 1, 2, 3, 4, 5].map(k => frond(k * Math.PI / 3 + 0.3)),
                P('sphere', [0.3, 0.3, 0.3], 2.5, '#6b4a2a')],
    tent:      [P('cone', [1.1, 1.3, 1.1], 0.65, 'inst'), P('box', [0.5, 0.6, 0.06], 0.3, '#3a2a20', [0, 0.9])],
    // Christmas event
    gift:      [P('box', [1.4, 1.2, 1.4], 0.6, 'inst'), P('box', [1.46, 1.26, 0.26], 0.6, '#ffd25c'), P('box', [0.26, 1.26, 1.46], 0.6, '#ffd25c'),
                P('sphere', [0.35, 0.25, 0.35], 1.3, '#ffd25c')],
    caroler:   [P('capsule', [0.55, 0.5, 0.55], 1.0, 'inst'), P('sphere', [0.55, 0.55, 0.55], 2.45, SKIN), P('cone', [0.5, 0.75, 0.5], 3.1, '#d62c3a'),
                P('sphere', [0.18, 0.18, 0.18], 3.5, '#f7f9fc'), P('box', [0.6, 0.15, 0.62], 1.85, '#f7f9fc')],
    reindeer:  [P('blob', [0.85, 0.42, 0.38], 1.3, 'inst'), P('sphere', [0.28, 0.28, 0.24], 1.8, 'inst', [0.9, 0]),
                P('box', [0.1, 0.5, 0.7], 2.25, '#d9c09a', [0.9, 0]), P('sphere', [0.13, 0.13, 0.13], 1.8, '#ff3b3b', [1.17, 0], true),
                P('cyl', [0.11, 0.9, 0.11], 0.45, '#6b4228', [0.5, 0.2]), P('cyl', [0.11, 0.9, 0.11], 0.45, '#6b4228', [0.5, -0.2]), P('cyl', [0.11, 0.9, 0.11], 0.45, '#6b4228', [-0.5, 0.2]), P('cyl', [0.11, 0.9, 0.11], 0.45, '#6b4228', [-0.5, -0.2])],
    xtree:     [P('cyl', [0.15, 0.6, 0.15], 0.3, '#7a5233'), P('cone', [1.0, 1.4, 1.0], 1.2, 'inst'), P('cone', [0.75, 1.1, 0.75], 2.0, 'inst'),
                P('cone', [0.5, 0.8, 0.5], 2.7, 'inst'), P('sphere', [0.14, 0.14, 0.14], 3.15, '#ffe27a', [0, 0], true),
                P('sphere', [0.09, 0.09, 0.09], 1.3, '#ff5d73', [0.8, 0.3], true), P('sphere', [0.09, 0.09, 0.09], 1.6, '#7fd1e8', [-0.5, 0.55], true),
                P('sphere', [0.09, 0.09, 0.09], 2.1, '#ffd25c', [0.3, -0.55], true), P('sphere', [0.09, 0.09, 0.09], 2.4, '#b5e48c', [-0.45, -0.2], true)],
    sleigh:    [P('box', [1.8, 0.7, 1.0], 0.55, 'inst'), P('box', [1.9, 0.08, 0.1], 0.08, '#ffd25c', [0, 0.42]), P('box', [1.9, 0.08, 0.1], 0.08, '#ffd25c', [0, -0.42]),
                P('box', [0.7, 0.5, 0.7], 1.1, '#2f9e5a', [-0.4, 0]), P('box', [0.5, 0.4, 0.5], 1.05, '#ffd25c', [0.3, 0])],
    // farm
    chicken:   [P('blob', [0.8, 0.7, 0.6], 0.7, 'inst'), P('sphere', [0.35, 0.35, 0.35], 1.3, 'inst', [0.5, 0]), P('box', [0.1, 0.25, 0.08], 1.65, '#e5533d', [0.5, 0]),
                P('cone', [0.08, 0.2, 0.08], 1.3, '#f2a33a', [0.85, 0])],
    sheep:     [P('blob', [1.1, 0.75, 0.85], 0.95, 'inst'), P('sphere', [0.38, 0.38, 0.38], 1.15, '#3a3330', [1.0, 0]), P('box', [0.9, 0.5, 0.6], 0.25, '#3a3330')],
    cow:       [P('blob', [0.95, 0.45, 0.45], 1.0, 'inst'), P('blob', [0.24, 0.455, 0.455], 1.0, '#2a2420', [-0.3, 0]), P('sphere', [0.3, 0.28, 0.28], 1.25, 'inst', [1.05, 0]),
                P('cyl', [0.11, 0.6, 0.11], 0.3, '#2a2420', [0.5, 0.2]), P('cyl', [0.11, 0.6, 0.11], 0.3, '#2a2420', [0.5, -0.2]), P('cyl', [0.11, 0.6, 0.11], 0.3, '#2a2420', [-0.5, 0.2]), P('cyl', [0.11, 0.6, 0.11], 0.3, '#2a2420', [-0.5, -0.2])],
    tractor:   [P('box', [1.4, 0.8, 1.0], 0.7, 'inst'), P('box', [0.7, 0.7, 0.8], 1.45, '#9fc3e6', [-0.3, 0]), P('box', [0.8, 0.9, 1.25], 0.45, '#26262e', [-0.45, 0]),
                P('box', [0.5, 0.5, 1.15], 0.25, '#26262e', [0.55, 0]), P('box', [0.06, 0.16, 0.6], 0.8, '#fff3c4', [0.72, 0], true)],
    haystack:  [P('cyl', [1.0, 1.1, 1.0], 0.55, 'inst'), P('cone', [1.02, 0.4, 1.02], 1.3, '#d9b55a')],
    // beach sea life (forward is +x)
    shell:     [P('blob', [1.0, 0.35, 0.9], 0.3, 'inst'), P('box', [0.1, 0.12, 1.4], 0.6, '#fff3e2', [0.15, 0]), P('box', [0.1, 0.12, 1.3], 0.58, '#fff3e2', [-0.25, 0]),
                P('sphere', [0.175, 0.15, 0.175], 0.4, '#ffffff', [-0.75, 0])],
    crab:      [P('sphere', [0.9, 0.4, 0.7], 0.55, 'inst'), P('sphere', [0.38, 0.28, 0.32], 0.55, 'inst', [0.85, 0.55]), P('sphere', [0.38, 0.28, 0.32], 0.55, 'inst', [0.85, -0.55]),
                P('box', [0.12, 0.1, 2.4], 0.3, 'inst', [0.2, 0]), P('box', [0.12, 0.1, 2.4], 0.3, 'inst', [-0.2, 0]), P('box', [0.12, 0.1, 2.2], 0.3, 'inst', [-0.55, 0]),
                P('cyl', [0.06, 0.35, 0.06], 1.0, '#3a2020', [0.55, 0.25]), P('cyl', [0.06, 0.35, 0.06], 1.0, '#3a2020', [0.55, -0.25]),
                P('sphere', [0.15, 0.15, 0.15], 1.2, '#ffffff', [0.55, 0.25]), P('sphere', [0.15, 0.15, 0.15], 1.2, '#ffffff', [0.55, -0.25])],
    fish:      [P('sphere', [1, 0.5, 0.4], 0.6, 'inst'), P('box', [0.5, 0.8, 0.12], 0.6, 'inst', [-1.1, 0]), P('box', [0.5, 0.3, 0.1], 1.1, 'inst', [-0.1, 0]),
                P('sphere', [0.16, 0.16, 0.16], 0.75, '#ffffff', [0.6, 0.3]), P('sphere', [0.16, 0.16, 0.16], 0.75, '#ffffff', [0.6, -0.3]),
                P('sphere', [0.08, 0.08, 0.08], 0.78, '#222222', [0.68, 0.36]), P('sphere', [0.08, 0.08, 0.08], 0.78, '#222222', [0.68, -0.36])],
    jelly:     [P('sphere', [0.9, 0.6, 0.9], 1.3, 'inst')].concat([0, 1, 2, 3, 4, 5].map(i =>
                P('cyl', [0.07, 1.0, 0.07], 0.55, '#ffd6f0', [Math.cos(i * Math.PI / 3) * 0.5, Math.sin(i * Math.PI / 3) * 0.5]))),
    octopus:   [P('sphere', [0.8, 0.9, 0.8], 1.35, 'inst')].concat([0, 1, 2, 3, 4, 5, 6, 7].flatMap(i => {
                  const a = (i + 0.5) * Math.PI / 4;
                  return [P('sphere', [0.275, 0.2, 0.275], 0.3, 'inst', [Math.cos(a) * 0.8, Math.sin(a) * 0.8]), P('sphere', [0.19, 0.15, 0.19], 0.2, 'inst', [Math.cos(a) * 1.25, Math.sin(a) * 1.25])];
                }), [P('sphere', [0.21, 0.21, 0.21], 1.5, '#ffffff', [0.72, 0.3]), P('sphere', [0.21, 0.21, 0.21], 1.5, '#ffffff', [0.72, -0.3]),
                P('sphere', [0.1, 0.1, 0.1], 1.52, '#222222', [0.85, 0.32]), P('sphere', [0.1, 0.1, 0.1], 1.52, '#222222', [0.85, -0.32])]),
    dolphin:   [P('sphere', [1.2, 0.375, 0.4], 0.6, 'inst'), P('sphere', [1, 0.25, 0.3], 0.45, '#e8f1f5'), P('sphere', [0.3, 0.15, 0.15], 0.55, 'inst', [1.25, 0]),
                P('box', [0.45, 0.5, 0.1], 1.05, 'inst', [-0.1, 0]), P('box', [0.3, 0.1, 0.9], 0.6, 'inst', [-1.25, 0]),
                P('sphere', [0.07, 0.07, 0.07], 0.75, '#222222', [0.85, 0.32]), P('sphere', [0.07, 0.07, 0.07], 0.75, '#222222', [0.85, -0.32])],
    shark:     [P('sphere', [1.3, 0.425, 0.45], 0.6, 'inst'), P('sphere', [1.1, 0.275, 0.35], 0.45, '#f4f6fa'), P('cone', [0.35, 0.8, 0.1], 1.3, 'inst', [-0.1, 0]),
                P('box', [0.25, 1.0, 0.12], 0.8, 'inst', [-1.35, 0]), P('box', [0.5, 0.08, 0.4], 0.45, '#5a2a2a', [1.0, 0]), P('box', [0.5, 0.05, 0.42], 0.5, '#ffffff', [1.0, 0]),
                P('sphere', [0.07, 0.07, 0.07], 0.8, '#222222', [0.85, 0.36]), P('sphere', [0.07, 0.07, 0.07], 0.8, '#222222', [0.85, -0.36])],
    // the big things of each place: the small kind's parts, drawn at the big kind's size
    biggift:   [P('box', [1.4, 1.2, 1.4], 0.6, 'inst'), P('box', [1.46, 1.26, 0.26], 0.6, '#ffd25c'), P('box', [0.26, 1.26, 1.46], 0.6, '#ffd25c'),
                P('sphere', [0.6, 0.4, 0.6], 1.4, '#ffd25c', [0.2, 0]), P('sphere', [0.6, 0.4, 0.6], 1.4, '#ffd25c', [-0.2, 0])],
    // amusement rides. A ferris wheel: the boarding hut shades; the legs, rim and cabins are open, so they cast nothing.
    wheel:     [P('box', [1.4, 0.5, 0.8], 0.25, 'inst'), P('box', [0.12, 1.9, 0.12], 1.45, '#f4f1ea', [0, 0.38]), P('box', [0.12, 1.9, 0.12], 1.45, '#f4f1ea', [0, -0.38]),
                P('sphere', [0.18, 0.18, 0.45], 2.2, '#ffd25c')].concat(Array.from({ length: 24 }, (_, i) => {
                  const a = i * Math.PI / 12; return spin(P('box', [0.3, 0.3, 0.12], 2.2 + Math.sin(a) * 1.25, '#f4f1ea', [Math.cos(a) * 1.25, 0]), { a, R: 1.25, c: 2.2, w: 0.25 });
                }), Array.from({ length: 8 }, (_, i) => {
                  const a = i * Math.PI / 4; return spin(P('box', [0.34, 0.3, 0.34], 2.0 + Math.sin(a) * 1.25, ['#ff7aa8', '#7fd1e8', '#ffd25c', '#b5e48c'][i % 4], [Math.cos(a) * 1.25, 0]), { a, R: 1.25, c: 2.0, w: 0.25 });
                })),
    // a roller coaster: a station hut that shades, then a loop of track on posts with one big hill and a train on top
    coaster:   [P('box', [1.0, 0.6, 0.8], 0.3, 'inst')].concat(Array.from({ length: 40 }, (_, i) => {
                  const a = i * Math.PI / 20; return P('box', [0.36, 0.1, 0.36], COASTER_Y(a), '#ff5d73', [Math.cos(a) * 1.9, Math.sin(a) * 1.2]);
                }), Array.from({ length: 10 }, (_, i) => {
                  const a = i * Math.PI / 5, h = COASTER_Y(a); return P('cyl', [0.05, h / 2, 0.05], h / 2, '#f4f1ea', [Math.cos(a) * 1.9, Math.sin(a) * 1.2]);
                }), [10, 11, 12].map((i, k) => {
                  const a = i * Math.PI / 20; return P('box', [0.34, 0.22, 0.28], COASTER_Y(a) + 0.15, ['#ffd25c', '#7fd1e8', '#b5e48c'][k], [Math.cos(a) * 1.9, Math.sin(a) * 1.2]);
                })),
    // a swing ride: a striped canopy that shades, on a pole, with seats hanging out past its edge
    swing:     [P('cone', [1.4, 0.6, 1.4], 2.3, 'inst'), P('cyl', [0.15, 2.0, 0.15], 1.0, '#f4f1ea'), P('sphere', [0.4, 0.4, 0.4], 2.7, '#ffd25c')].concat(
                Array.from({ length: 8 }, (_, i) => {
                  const a = i * Math.PI / 4; return spin(P('cyl', [0.03, 0.8, 0.03], 1.55, '#dddddd', [Math.cos(a) * 1.55, Math.sin(a) * 1.55]), { a, R: 1.55, w: 1.1, flat: true });
                }), Array.from({ length: 8 }, (_, i) => {
                  const a = i * Math.PI / 4; return spin(P('box', [0.28, 0.12, 0.28], 1.1, ['#7fd1e8', '#ffd25c', '#b5e48c', '#c9a0ff'][i % 4], [Math.cos(a) * 1.55, Math.sin(a) * 1.55]), { a, R: 1.55, w: 1.1, flat: true });
                })),
  };
  Object.assign(PARTS, { bigtree: PARTS.tree, bigpine: PARTS.pine, bighay: PARTS.haystack, bigparasol: PARTS.parasol, bigpersimmon: PARTS.persimmon,
    bigstall: PARTS.stall, bigpalm: PARTS.palm, bigtent: PARTS.tent, bigbox: PARTS.container, bigacacia: PARTS.acacia, bigigloo: PARTS.igloo, bigsupply: PARTS.supplybox, biggyesu: PARTS.gyesu, bigclam: PARTS.clam });
  // Every other chunky box part (a car body, a kiosk, a crate) gets rounded edges. Thin trims, rails and lamps stay boxes, and so
  // do the kinds that cast gameplay shade (CASTERS), whose parts the shade rule models.
  for (const [type, parts] of Object.entries(PARTS)) {
    if (CASTERS[type]) continue;
    for (const p of parts) if (p.geo === 'box' && !p.tex && Math.min(...p.s) >= 0.2) p.geo = 'rbox';
  }

  // Building walls and roofs, painted (img/bld, tools/buildings/pack.py), near white: the building's color is multiplied in.
  // A wall has 4×4 window cells and a lit_ twin with the same panes for the night. Each is read the first time a map uses it;
  // until then it is blank (the night twin: dark).
  const BLANK_WALL = '#121212';
  function makeTextures() {
    const mk = (size, fill, src) => {
      const c = document.createElement('canvas'); c.width = c.height = size;
      const g = c.getContext('2d'); g.fillStyle = fill; g.fillRect(0, 0, size, size);
      const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; // seen at a slant: less blur, no crawl
      if (src) { const img = new Image(); img.onload = () => { g.clearRect(0, 0, size, size); g.drawImage(img, 0, 0, size, size); t.needsUpdate = true; }; img.src = `img/bld/${src}.webp`; }
      return t;
    };
    const made = {};
    return {
      dark: mk(4, BLANK_WALL),
      paint: name => made[name] || (made[name] = mk(512, name.startsWith('lit_') ? BLANK_WALL : '#ffffff', name)),
    };
  }
  const WIN_W = 14, WIN_H = 12; // world units per window cell

  // Roof shapes in unit space: footprint ±0.5 at y 0, apex at y 1. Faces wound outward; UVs planar.
  function roofGeometry(kind) {
    const pos = [], nor = [], uv = [], ctr = [0, 0.35, 0];
    const tri = (a, b, c) => {
      // tile ribs run down the slope: faces that look along x take their stripes from z
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      const m = Math.hypot(...n) || 1; n = n.map(x => x / m);
      const out = (a[0] + b[0] + c[0]) / 3 - ctr[0], outy = (a[1] + b[1] + c[1]) / 3 - ctr[1], outz = (a[2] + b[2] + c[2]) / 3 - ctr[2];
      const pts = n[0] * out + n[1] * outy + n[2] * outz < 0 ? [a, c, b] : [a, b, c];
      if (n[0] * out + n[1] * outy + n[2] * outz < 0) n = n.map(x => -x);
      const sideways = Math.abs(n[0]) > Math.abs(n[2]), upright = Math.abs(n[1]) < 0.1; // upright: a gable's end
      for (const p of pts) { pos.push(...p); nor.push(...n); uv.push(((sideways ? p[2] : p[0]) + 0.5) * 1.5, (upright ? p[1] : 0.5 - Math.abs(sideways ? p[0] : p[2])) * 1.5); } // v 0 at the eave, so each tile's thick edge points down
    };
    const quad = (a, b, c, d) => { tri(a, b, c); tri(a, c, d); };
    const A = [-.5, 0, -.5], B = [.5, 0, -.5], C = [.5, 0, .5], D = [-.5, 0, .5];
    if (kind === 'gable') { // ridge along x
      const E = [-.5, 1, 0], F = [.5, 1, 0];
      quad(A, B, F, E); quad(D, C, F, E); tri(A, E, D); tri(B, F, C);
    } else if (kind === 'hip') { // hip: a flattened pyramid with a small flat top
      const k = 0.22, a = [-k, 1, -k], b = [k, 1, -k], c = [k, 1, k], d = [-k, 1, k];
      quad(A, B, b, a); quad(B, C, c, b); quad(C, D, d, c); quad(D, A, a, d); quad(a, b, c, d);
    } else { // hanok: eave corners lifted (the curve of 처마), a long ridge, and a pale ridge cap (용마루) in its own group
      const up = 0.14, Au = [-.5, up, -.5], Bu = [.5, up, -.5], Cu = [.5, up, .5], Du = [-.5, up, .5];
      const M1 = [0, 0, -.5], M2 = [.5, 0, 0], M3 = [0, 0, .5], M4 = [-.5, 0, 0], E = [-.36, 1, 0], F = [.36, 1, 0];
      tri(Au, M1, E); tri(M1, F, E); tri(M1, Bu, F); // front slope
      tri(Du, M3, E); tri(M3, F, E); tri(M3, Cu, F); // back slope
      tri(Au, E, M4); tri(M4, E, Du); tri(Bu, M2, F); tri(M2, Cu, F); // ends
      const n0 = pos.length / 3, cx = 0.42, cz = 0.06, y0 = 0.96, y1 = 1.12;
      quad([-cx, y1, -cz], [cx, y1, -cz], [cx, y1, cz], [-cx, y1, cz]);
      quad([-cx, y0, -cz], [cx, y0, -cz], [cx, y1, -cz], [-cx, y1, -cz]); quad([-cx, y0, cz], [cx, y0, cz], [cx, y1, cz], [-cx, y1, cz]);
      quad([-cx, y0, -cz], [-cx, y0, cz], [-cx, y1, cz], [-cx, y1, -cz]); quad([cx, y0, -cz], [cx, y0, cz], [cx, y1, cz], [cx, y1, -cz]);
      // pale lines along the four hips (추녀마루) and the eave edges (처마 끝), laid just above the slopes
      const strip = (p, q, w) => { const dx = q[2] - p[2], dz = -(q[0] - p[0]), m = Math.hypot(dx, dz) || 1, ox = dx / m * w, oz = dz / m * w, lift = 0.02;
        quad([p[0] - ox, p[1] + lift, p[2] - oz], [p[0] + ox, p[1] + lift, p[2] + oz], [q[0] + ox, q[1] + lift, q[2] + oz], [q[0] - ox, q[1] + lift, q[2] - oz]); };
      for (const [r, c] of [[E, Au], [E, Du], [F, Bu], [F, Cu]]) strip(r, c, 0.018);
      for (const [a, b] of [[Au, M1], [M1, Bu], [Bu, M2], [M2, Cu], [Cu, M3], [M3, Du], [Du, M4], [M4, Au]]) strip(a, b, 0.016);
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      g.addGroup(0, n0, 0); g.addGroup(n0, pos.length / 3 - n0, 1);
      return g;
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    return g;
  }
  const ROOFS = { gable: roofGeometry('gable'), hip: roofGeometry('hip'), hanok: roofGeometry('hanok') };

  // A unit box whose wall UVs count windows in world units, so every building gets the same window size.
  // A natural mass in a building's place (stages look.mass: savanna rock, Arctic/Antarctic ice, moon rock, desert sand;
  // tester: "사바나·남극 같은 맵에 블록이 어색해"). The game's shade and swallowing use the building's box, and so does the
  // shadow you see, so the mass keeps the box's footprint and height and near-vertical sides; only the top rounds off
  // and every vertex is nudged a little (per building), so it reads as a rock or a drift and its shadow stays the box's.
  function massGeometry(seed) {
    const g = new T.BoxGeometry(1, 1, 1, 4, 3, 4); g.userData.own = true;
    const p = g.attributes.position, rnd = k => { const x = Math.sin(seed * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), top = (y + 0.5); // 0 at the foot, 1 at the top
      const edge = Math.max(Math.abs(x), Math.abs(z)) * 2; // 0 at the middle of the top, 1 on the sides
      const round = top > 0.35 ? 1 - 0.3 * Math.pow((top - 0.35) / 0.65, 1.4) * edge : 1; // the upper part leans in: a shoulder, no top edge
      const sink = y > 0.49 ? 0.3 * edge * edge + 0.1 * rnd(i) : 0; // a domed, lumpy top
      const j = y > -0.49 ? 0.08 * (rnd(i + 7) - 0.5) : 0; // the sides bulge and dent; the foot stays on its line
      p.setXYZ(i, x * round + j, y - sink, z * round + j);
    }
    g.computeVertexNormals();
    return g;
  }
  const SHADOW_ONLY = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false }); // drawn into the shadow map only
  const MASS_COLORS = { rock: ['#b3906a', '#a07f5c', '#c2a27a'], ice: ['#e8f3fb', '#d6eaf7', '#f4f9fd'], moonrock: ['#9c9ca6', '#8a8a96', '#b0b0ba'],
    sand: ['#d9b47e', '#cfa66c', '#e3c18e'], coral: ['#ff8a80', '#f7a072', '#c58fd8', '#ffb3c8'] };

  // The ground a grove stands on: the footprint with round corners, lying flat, in the unit space of its box.
  function bedGeometry(w, d) {
    const r = 12, x = 0.5, rx = r / w, rz = r / d, sh = new T.Shape();
    sh.moveTo(-x + rx, -x); sh.lineTo(x - rx, -x); sh.quadraticCurveTo(x, -x, x, -x + rz); sh.lineTo(x, x - rz); sh.quadraticCurveTo(x, x, x - rx, x);
    sh.lineTo(-x + rx, x); sh.quadraticCurveTo(-x, x, -x, x - rz); sh.lineTo(-x, -x + rz); sh.quadraticCurveTo(-x, -x, -x + rx, -x);
    const g = new T.ShapeGeometry(sh, 5); g.rotateX(-Math.PI / 2); g.userData.own = true; return g;
  }

  function buildingGeometry(b, shift) {
    const g = unit.box.clone(); g.userData.own = true;
    const uv = g.attributes.uv;
    for (let f = 0; f < 6; f++) {
      if (f === 2 || f === 3) continue; // roof and floor keep 0..1
      const width = f < 2 ? b.d : b.w;
      for (let k = f * 4; k < f * 4 + 4; k++) uv.setXY(k, uv.getX(k) * width / (WIN_W * 4) + shift, uv.getY(k) * b.h / (WIN_H * 4));
    }
    // Two draw groups instead of six: the four walls together (material 0), then the roof (1).
    // The floor (face 3) is never seen, so it is dropped.
    const idx = g.index.array, face = f => Array.from(idx.slice(f * 6, f * 6 + 6));
    g.setIndex([0, 1, 4, 5, 2].flatMap(face));
    g.clearGroups(); g.addGroup(0, 24, 0); g.addGroup(24, 6, 1);
    return g;
  }

  // A low wall around the edge of a flat roof, in world units: w by d outside, 2 thick, 3 tall, standing on y = 0.
  function parapetGeometry(w, d) {
    const t = 2, s = new T.Shape([[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]].map(([x, y]) => new T.Vector2(x, y)));
    s.holes.push(new T.Path([[-w / 2 + t, -d / 2 + t], [-w / 2 + t, d / 2 - t], [w / 2 - t, d / 2 - t], [w / 2 - t, -d / 2 + t]].map(([x, y]) => new T.Vector2(x, y))));
    const g = new T.ExtrudeGeometry(s, { depth: 3, bevelEnabled: false });
    g.rotateX(-Math.PI / 2); g.userData.own = true;
    return g;
  }

  // Summoning circle art (shop.js CIRCLES), drawn in `color` on a clear square `n` wide. The ground decal draws it in
  // white and tints it with the material; the shop draws a preview with the real color.
  function drawCircle(g, n, id, color) {
    const c = n / 2, R = n * 0.46;
    g.clearRect(0, 0, n, n); g.strokeStyle = g.fillStyle = color; g.lineCap = g.lineJoin = 'round';
    g.shadowColor = color; g.shadowBlur = n * 0.04; // every line carries a soft halo of its own color
    const ring = (r, w) => { g.lineWidth = w; g.beginPath(); g.arc(c, c, r, 0, Math.PI * 2); g.stroke(); };
    const at = (a, r) => [c + Math.cos(a) * r, c + Math.sin(a) * r];
    const star = (x, y, r) => { g.beginPath(); for (let k = 0; k < 8; k++) { const [px, py] = [x + Math.cos(k * Math.PI / 4) * (k % 2 ? r * 0.35 : r), y + Math.sin(k * Math.PI / 4) * (k % 2 ? r * 0.35 : r)]; k ? g.lineTo(px, py) : g.moveTo(px, py); } g.closePath(); g.fill(); };
    ring(R, n * 0.03);
    if (id === 'moon') { // double ring with rune ticks between, a six-point star inside
      ring(R * 0.82, n * 0.018);
      g.lineWidth = n * 0.016;
      for (let k = 0; k < 24; k++) { const a = k * Math.PI / 12, [x1, y1] = at(a, R * 0.86), [x2, y2] = at(a, k % 2 ? R * 0.9 : R * 0.95); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }
      g.lineWidth = n * 0.022;
      for (const off of [0, Math.PI / 3]) { g.beginPath(); for (let k = 0; k < 3; k++) { const [x, y] = at(off - Math.PI / 2 + k * Math.PI * 2 / 3, R * 0.78); k ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); g.stroke(); }
      ring(R * 0.36, n * 0.018);
    } else if (id === 'stars') { // eight stars on the ring, joined inside like a constellation
      const pts = [];
      for (let k = 0; k < 8; k++) pts.push(at(k * Math.PI / 4 - Math.PI / 2, R * 0.72));
      g.lineWidth = n * 0.018; g.globalAlpha = 0.75; g.beginPath(); // an eight-point star line, every third point joined
      for (let k = 0; k <= 8; k++) { const [x, y] = pts[(k * 3) % 8]; k ? g.lineTo(x, y) : g.moveTo(x, y); }
      g.stroke(); g.globalAlpha = 1;
      pts.forEach(([x, y], k) => star(x, y, n * (k % 2 ? 0.035 : 0.055)));
      for (let k = 0; k < 16; k++) { const [x, y] = at(k * Math.PI / 8, R); g.beginPath(); g.arc(x, y, n * 0.012, 0, Math.PI * 2); g.fill(); }
    } else { // petal: eight petals around a small middle
      g.lineWidth = n * 0.022;
      for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, [x, y] = at(a, R * 0.58); g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.ellipse(0, 0, R * 0.3, R * 0.14, 0, 0, Math.PI * 2); g.stroke(); g.restore(); }
      ring(R * 0.16, n * 0.022);
    }
    g.shadowBlur = 0;
  }
  // The circle's outer band: rune ticks and dots on a thin ring, turned the other way from the circle.
  function drawRunes(g, n) {
    const c = n / 2, R = n * 0.47;
    g.clearRect(0, 0, n, n); g.strokeStyle = g.fillStyle = '#ffffff'; g.lineCap = 'round';
    g.shadowColor = '#ffffff'; g.shadowBlur = n * 0.03;
    g.lineWidth = n * 0.01; g.beginPath(); g.arc(c, c, R, 0, Math.PI * 2); g.stroke();
    for (let k = 0; k < 36; k++) {
      const a = k * Math.PI / 18, r0 = R * 0.9, r1 = k % 3 ? R * 0.94 : R * 0.86;
      if (k % 6 === 3) { g.beginPath(); g.arc(c + Math.cos(a) * R * 0.92, c + Math.sin(a) * R * 0.92, n * 0.012, 0, Math.PI * 2); g.fill(); continue; }
      g.lineWidth = n * 0.008; g.beginPath(); g.moveTo(c + Math.cos(a) * r0, c + Math.sin(a) * r0); g.lineTo(c + Math.cos(a) * r1, c + Math.sin(a) * r1); g.stroke();
    }
    g.shadowBlur = 0;
  }

  function create(canvas) {
    const renderer = new T.WebGLRenderer({ canvas, antialias: true });
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;

    const scene = new T.Scene();
    const camera = new T.OrthographicCamera(-1, 1, 1, -1, 1, 6000);
    // First person (experimental): a perspective camera at the shadow's eye height. Fog is always on so
    // switching views never recompiles shaders; top-down pushes it far out of sight.
    const fpCamera = new T.PerspectiveCamera(72, 1, 1, 2000);
    const FAR_FOG = 1e5;
    scene.fog = new T.Fog(0xbcd9f0, FAR_FOG, FAR_FOG * 2);
    const SKY = { day: col('#bcd9f0'), dusk: col('#f0a46e'), night: col('#1b1830') };
    const skyCol = new T.Color();
    const SHADE_SKY = 0xb7a6f2; // lavender sky fill: what the shade is lit by
    const hemi = new T.HemisphereLight(SHADE_SKY, 0x6f6494, 0.55);
    scene.add(hemi);
    const sunLight = new T.DirectionalLight(0xfff4dd, 0.9);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    // Small biases: larger ones detach shadows from wall bases at low sun ("peter-panning"),
    // leaving a lit strip where the rule says shade. Ground never casts, so it cannot acne.
    sunLight.shadow.bias = -0.0001;
    sunLight.shadow.normalBias = 0.15;
    sunLight.shadow.camera.near = 10;
    sunLight.shadow.camera.far = 7000;
    scene.add(sunLight, sunLight.target);

    // Felt (tester, build 67: "every piece with depth, like wool felt and yarn"): a fibre pattern laid on in world space
    // from three sides (so a bench and a tower show the same fibre size), and a soft brighter fuzz where a surface turns
    // away from the camera. Colour only: shapes, and with them every shadow and the shade rule, stay as they are. The
    // gameplay signals (red lit rim, orange rings, gold, shards, beams) keep their flat materials.
    const feltTex = (() => {
      const c = document.createElement('canvas'); c.width = c.height = 256;
      const g = c.getContext('2d'); g.fillStyle = '#808080'; g.fillRect(0, 0, 256, 256);
      let seed = 7; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      g.lineCap = 'round';
      for (let i = 0; i < 3600; i++) { // short curly fibres, light and dark, drawn wrapped so the tile repeats seamlessly
        const x = rand() * 256, y = rand() * 256, a = rand() * Math.PI * 2, len = 4 + rand() * 10, bend = (rand() - 0.5) * 8;
        g.strokeStyle = rand() < 0.5 ? `rgba(255,255,255,${0.15 + rand() * 0.2})` : `rgba(0,0,0,${0.12 + rand() * 0.2})`;
        g.lineWidth = 0.8 + rand() * 1.4;
        for (const ox of [-256, 0, 256]) for (const oy of [-256, 0, 256]) {
          g.beginPath(); g.moveTo(x + ox, y + oy);
          g.quadraticCurveTo(x + ox + Math.cos(a) * len / 2 - Math.sin(a) * bend, y + oy + Math.sin(a) * len / 2 + Math.cos(a) * bend, x + ox + Math.cos(a) * len, y + oy + Math.sin(a) * len);
          g.stroke();
        }
      }
      const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4;
      return t;
    })();
    // Knitting (the reference's beanies and bobbed hair): rows of V stitches, each a pair of slanted loops lit in the
    // middle and dark where they tuck under, on a dark gap. Laid on rounded yarn-ball shapes (tree crowns), not on roofs.
    const knitTex = (() => {
      const c = document.createElement('canvas'); c.width = c.height = 256;
      const g = c.getContext('2d'); g.fillStyle = '#3a3a3a'; g.fillRect(0, 0, 256, 256);
      const N = 8, cw = 256 / N;
      for (let row = 0; row < N; row++) for (let col = 0; col < N; col++) for (const side of [-1, 1]) {
        const cx = col * cw + cw / 2 + side * cw * 0.2, cy = row * cw + cw / 2;
        g.save(); g.translate(cx, cy); g.rotate(side * 0.5);
        const grd = g.createRadialGradient(0, -cw * 0.08, 0, 0, 0, cw * 0.42);
        grd.addColorStop(0, '#f2f2f2'); grd.addColorStop(0.6, '#bdbdbd'); grd.addColorStop(1, '#5a5a5a');
        g.fillStyle = grd; g.beginPath(); g.ellipse(0, 0, cw * 0.22, cw * 0.46, 0, 0, Math.PI * 2); g.fill();
        g.restore();
      }
      const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4;
      return t;
    })();
    const FELT_TILE = 14, KNIT_TILE = 30; // world units per fibre tile, per eight stitches
    // mode: undefined (felt), true (knit), 'body' (the player and what it wears: smooth and glossy like the painted
    // character, see gloss below).
    // 'clay' (redesign guide: fibre noise on roads and walls read as low-res concrete): matte and smooth, no fibres; walls
    // darken toward their base like soft ambient occlusion, so blocks sit on the ground like toys on a diorama.
    function felt(mat, mode) {
      if (mat.userData.felt) return mat;
      mat.userData.felt = true;
      if (mode === 'clay') return clay(mat);
      if (mode === 'body') return gloss(mat);
      const knit = mode === true;
      const TILE = knit ? KNIT_TILE : FELT_TILE, lo = knit ? 0.5 : 0.4, amp = knit ? 0.85 : 1.2;
      mat.customProgramCacheKey = () => knit ? 'knit' : 'felt';
      mat.onBeforeCompile = sh => {
        sh.uniforms.feltMap = { value: knit ? knitTex : feltTex };
        sh.vertexShader = sh.vertexShader
          .replace('#include <common>', '#include <common>\nvarying vec3 vFeltP;\nvarying vec3 vFeltN;\nvarying vec3 vFeltVN;')
          .replace('#include <project_vertex>', `#include <project_vertex>
            vec4 feltW = vec4(transformed, 1.0); vec3 feltN = normal;
            #ifdef USE_INSTANCING
              feltW = instanceMatrix * feltW; feltN = mat3(instanceMatrix) * feltN;
            #endif
            vFeltP = (modelMatrix * feltW).xyz; vFeltN = normalize(mat3(modelMatrix) * feltN); vFeltVN = normalize(normalMatrix * feltN);`);
        sh.fragmentShader = sh.fragmentShader
          .replace('#include <common>', '#include <common>\nuniform sampler2D feltMap;\nvarying vec3 vFeltP;\nvarying vec3 vFeltN;\nvarying vec3 vFeltVN;')
          .replace('#include <color_fragment>', `#include <color_fragment>
            vec3 feltB = abs(vFeltN); feltB /= (feltB.x + feltB.y + feltB.z + 1e-4);
            vec3 feltQ = vFeltP / ${TILE.toFixed(1)};
            float feltF = texture2D(feltMap, feltQ.zy).r * feltB.x + texture2D(feltMap, feltQ.xz).r * feltB.y + texture2D(feltMap, feltQ.xy).r * feltB.z;
            diffuseColor.rgb *= ${lo.toFixed(2)} + feltF * ${amp.toFixed(2)}; // felt about ±20%: never enough to make sunlit ground read as shade`)
          .replace('#include <output_fragment>', `float feltFz = pow(1.0 - abs(dot(normalize(vFeltVN), vec3(0.0, 0.0, 1.0))), 2.0);
            outgoingLight += diffuseColor.rgb * feltFz * 0.35;
            #include <output_fragment>`);
      };
      return mat;
    }

    // The player (tester, build 75: "why isn't the main character in the game?"): smooth like the painted art, no fibres.
    // Shape comes from the view, not from the sun, so it looks the same by day and night: a little darker away from an
    // upper-left light, a soft light along the outline, and a small sheen where the top catches it.
    function gloss(mat) {
      mat.customProgramCacheKey = () => 'gloss';
      mat.onBeforeCompile = sh => {
        sh.vertexShader = sh.vertexShader
          .replace('#include <common>', '#include <common>\nvarying vec3 vGlossN;')
          .replace('#include <project_vertex>', '#include <project_vertex>\nvGlossN = normalize(normalMatrix * normal);');
        sh.fragmentShader = sh.fragmentShader
          .replace('#include <common>', '#include <common>\nvarying vec3 vGlossN;')
          .replace('#include <output_fragment>', `vec3 glossN = normalize(vGlossN); float glossL = dot(glossN, normalize(vec3(-0.4, 0.6, 0.7)));
            outgoingLight *= 0.84 + 0.16 * smoothstep(-0.3, 0.8, glossL);
            outgoingLight += diffuseColor.rgb * pow(1.0 - abs(glossN.z), 2.5) * 0.2 + vec3(smoothstep(0.9, 0.99, glossL) * 0.22);
            #include <output_fragment>`);
      };
      return mat;
    }

    function clay(mat) {
      mat.customProgramCacheKey = () => 'clay';
      mat.onBeforeCompile = sh => {
        sh.vertexShader = sh.vertexShader
          .replace('#include <common>', '#include <common>\nvarying vec3 vClayP;\nvarying vec3 vClayN;\nvarying vec3 vClayVN;')
          .replace('#include <project_vertex>', `#include <project_vertex>
            vec4 clayW = vec4(transformed, 1.0); vec3 clayN = normal;
            #ifdef USE_INSTANCING
              clayW = instanceMatrix * clayW; clayN = mat3(instanceMatrix) * clayN;
            #endif
            vClayP = (modelMatrix * clayW).xyz; vClayN = normalize(mat3(modelMatrix) * clayN); vClayVN = normalize(normalMatrix * clayN);`);
        sh.fragmentShader = sh.fragmentShader
          .replace('#include <common>', '#include <common>\nvarying vec3 vClayP;\nvarying vec3 vClayN;\nvarying vec3 vClayVN;')
          .replace('#include <color_fragment>', `#include <color_fragment>
            float claySide = 1.0 - abs(normalize(vClayN).y); // walls only: the ground and roofs keep their exact color
            diffuseColor.rgb *= mix(1.0, 0.78 + 0.22 * smoothstep(0.0, 22.0, vClayP.y), claySide);`)
          .replace('#include <output_fragment>', `float clayFz = pow(1.0 - abs(dot(normalize(vClayVN), vec3(0.0, 0.0, 1.0))), 3.0);
            outgoingLight += diffuseColor.rgb * clayFz * 0.12; // a soft lighter edge, like a rounded corner catching light
            #include <output_fragment>`);
      };
      return mat;
    }

    // Painted objects (2026-12-15): a kind with a painting (img/obj/<kind>.png, tools/objects/pack.py, listed with how much
    // of its square the figure fills in root.DuskObjArt) is drawn as one upright picture turned to the camera instead of
    // its 3D parts, as tall as the parts were, standing where the object stands. Kinds without a painting keep their parts.
    const OBJ_ART = root.DuskObjArt || {};
    const PART_HALF = { box: 0.5, rbox: 0.5, cyl: 0.5, disc: 0.5, cone: 0.5, sphere: 1, blob: 1, capsule: 2 };
    const EAT_RATIO = root.DuskCore.EAT_RATIO;
    const objGeo = new T.PlaneGeometry(1, 1); objGeo.translate(0, 0.5, 0);
    const groveGeo = objGeo.clone(); groveGeo.boundingSphere = new T.Sphere(new T.Vector3(0, 0.5, 0), 1.6); // turned to the camera in the shader: a roomy sphere, so one off screen is skipped
    // Who is alive: they hop, pause and take fright. Named here because nobody in town ever walks (a check on speed, as
    // build 184 had it, never found anyone).
    const LIVING = new Set(('person commuter officer student grandma kid worker visitor sunbather zombie busker gardener bubbleman hanbok yangban meosum anak yeotjang professor graduate '
      + 'skier parka researcher umbrella courier jogger fan mascot cheerleader referee sailor magician surfer haenyeo traveler ranger aquakeeper yukata pilot passenger attendant backpacker '
      + 'astronaut alien spacebot caroler elf cat chicken pigeon magpie fox husky arcticfox snowowl harpseal walrus polarbear emperor penguinchick skua leopardseal dog gull crab octopus '
      + 'pufferfish anglerfish fish jelly shark camel scorpion fennec falcon zebra giraffe elephant lion meerkat wildebeest ostrich sheep cow pig duck penguin jellyfish turtle seal clownfish '
      + 'seahorse beluga stingray otter diver monkey capybara raccoon moonrabbit reindeer').split(' '));
    const OBJ_SWAY = /tree|pine|palm|acacia|baobab|gyesu|ginkgo|persimmon|topiary|kelp|anemone|planter|lantern|balloon|paperkite|spaceflag/, objT = { value: 0 }; // what the wind moves, and its clock
    const objParts = {}, objMats = {}, objTint = new T.Color(1, 1, 1);
    const OBJ_FULL = 248 / 256; // how much of its square a painting's longer side fills (tools/objects/pack.py)
    const OBJ_GROW = 1.35, OBJ_GROW_BY = { tree: 0.85, stall: 1.0 }, OBJ_TREES = /tree|pine|palm|acacia|baobab|gyesu|ginkgo|persimmon|topiary|kelp|coral|cactus/; // a painted figure stands a little taller than its parts did, so a person reads at a glance; a tree's painting is all crown, so it keeps nearer its old size
    // A car stands along its road, so its painting has a view for each way (img/obj/<kind>-views.webp, tools/cars/pack.py).
    const CAR_VIEWS = new Set(['car', 'taxi']);
    const GIANTS = new Set(['anemone', 'anemone2', 'mesa', 'arch']); // stand only in groves, never eaten on their own (img/bld/big_<kind>.webp, tools/cars/pack.py)
    function objPart(type) {
      const views = CAR_VIEWS.has(type);
      if (objParts[type] || !(OBJ_ART[type] || views) || !PARTS[type]) return objParts[type];
      // The painting's longer side is the model's: its height (grown a little), or its width when it lies flat. Going by
      // height alone (until 2026-12-16) drew a towel or a ladder a quarter of its size and a diver twice as big.
      let top = 0, wide = 0;
      for (const p of PARTS[type]) {
        const half = p.geo === 'box' || p.geo === 'rbox' ? 0.5 : 1, at = p.o || [0, 0];
        top = Math.max(top, p.y + p.s[1] * (PART_HALF[p.geo] || 0.5));
        wide = Math.max(wide, 2 * (Math.abs(at[0]) + p.s[0] * half), 2 * (Math.abs(at[1]) + p.s[2] * half));
      }
      const side = Math.max(top * (OBJ_GROW_BY[type] || (OBJ_TREES.test(type) ? 0.85 : /^big/.test(type) ? 1 : OBJ_GROW)), wide); // trees are all crown, and the big kinds were already built large
      const tall = side * (views ? 1 : OBJ_ART[type]) / OBJ_FULL; // the height that gives it (a wide painting is shorter than it is long)
      return (objParts[type] = { geo: 'sprite', s: [tall, tall, tall], y: 0, color: views ? 'inst' : '#ffffff', sprite: true });
    }
    function objMat(type, src) {
      if (objMats[type]) return objMats[type];
      const views = CAR_VIEWS.has(type), c = document.createElement('canvas'); c.width = views ? 768 : GIANTS.has(type) ? 384 : 256; c.height = views ? 512 : c.width;
      const tex = new T.CanvasTexture(c), img = new Image();
      img.onload = () => { c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); tex.needsUpdate = true; };
      img.src = src || `img/obj/${type}${views ? '-views.webp' : '.png'}`;
      const fill = { value: OBJ_ART[type] || 1 }, sway = { value: OBJ_SWAY.test(type) && !/cart|stall/.test(type) ? (/kelp/.test(type) ? 0.2 : 0.1) : 0 };
      const mat = new T.MeshBasicMaterial({ map: tex, alphaTest: 0.5, color: objTint }); // its own colors, dimmed with the light (objTint)
      mat.customProgramCacheKey = () => views ? 'objviews' : 'objsprite';
      mat.onBeforeCompile = sh => {
        sh.uniforms.objFill = fill; sh.uniforms.objSway = sway; sh.uniforms.objT = objT;
        sh.vertexShader = sh.vertexShader
          .replace('#include <common>', '#include <common>\nuniform float objFill, objSway, objT;')
          .replace('#include <project_vertex>', `vec3 objC = vec3(0.0); vec2 objS = vec2(1.0);
            #ifdef USE_INSTANCING
              objC = instanceMatrix[3].xyz; objS = vec2(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz));
            #else
              objS = vec2(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz)); // a single figure (a guard, a boss): its own mesh
            #endif
            vec4 mvPosition = modelViewMatrix * vec4(objC, 1.0);
            mvPosition.xy += position.xy * objS / objFill; // x: width, y: height (a squash or a stretch)
            if (objSway > 0.0) { // wind (2026-12-16; the gust is core.js gustAt, change both): a gust crosses the map now and then, and leaves flutter in it; the foot stays put
              float at = objC.x * 0.011 + objC.z * 0.007, own = fract(sin(dot(objC.xz, vec2(12.99, 78.23))) * 437.5) * 6.28;
              float gust = smoothstep(-0.2, 1.0, sin(objT * 0.43 - at) * sin(objT * 0.27 - at * 0.6 + 1.7));
              float lean = gust * (0.75 + 0.25 * sin(objT * 2.3 + own)) + 0.22 * sin(objT * 0.9 + own) * sin(objT * 0.37 + own * 1.9);
              mvPosition.x += position.y * objS.y / objFill * objSway * lean;
            }
            gl_Position = projectionMatrix * mvPosition;`);
        if (!views) return;
        // The instance's own x axis says where the car points: right, left (the right view mirrored), toward us, away.
        // It stands around its middle, not behind it, so the foot comes toward us by half its length.
        sh.vertexShader = sh.vertexShader
          .replace('#include <uv_vertex>', `vec2 carTo = normalize(instanceMatrix[0].xz); bool carSide = abs(carTo.x) > abs(carTo.y);
            float carCell = carSide ? 0.0 : carTo.y > 0.0 ? 1.0 : 2.0;
            vUv = vec2((carCell + (carSide && carTo.x < 0.0 ? 1.0 - uv.x : uv.x)) / 3.0, 0.5 + uv.y * 0.5);`)
          .replace('vec4 mvPosition = modelViewMatrix * vec4(objC, 1.0);', 'objC.z += objS.y * (carSide ? 0.15 : 0.35);\nvec4 mvPosition = modelViewMatrix * vec4(objC, 1.0);');
        sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', // the paint takes the car's color; glass, tires and lamps keep theirs
          'diffuseColor.rgb *= mix(vec3(1.0), vColor, texture2D(map, vUv - vec2(0.0, 0.5)).r);');
      };
      return (objMats[type] = mat);
    }

    // Ink outline for the things to eat (2026-12-14, testers: the clay figures looked machine-made next to the painted
    // pictures): each part is drawn a second time from the back, pushed out along its normal by a fixed width on screen,
    // in a dark warm ink, so every figure gets the hand-drawn line the story pictures and skins have. It shares the part's
    // instance matrices, so it follows every walk, swallow and hide with no work of its own.
    const inkUniform = { value: 0.0045 }; // outline half-width in clip space (about 2 px on a phone)
    const inkMat = new T.MeshBasicMaterial({ color: 0x3b2a36, side: T.BackSide });
    inkMat.customProgramCacheKey = () => 'ink';
    inkMat.onBeforeCompile = sh => {
      sh.uniforms.inkW = inkUniform;
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float inkW;')
        .replace('#include <project_vertex>', `#include <project_vertex>
          vec3 inkN = normal;
          #ifdef USE_INSTANCING
            inkN = mat3(instanceMatrix) * inkN;
          #endif
          vec4 inkC = projectionMatrix * vec4(normalMatrix * inkN, 0.0);
          float inkL = dot(inkC.xy, inkC.xy);
          if (inkL > 1e-12) gl_Position.xy += inkC.xy * inversesqrt(inkL) * inkW * gl_Position.w;`);
    };

    // Player: a soft dome standing on its wobbling ground shadow, with eyes and a mouth that opens to eat.
    // The footprint stays the r-disc the game collides with; the dome only adds height.
    const BLOB_N = 40;
    const blobGeo = new T.CircleGeometry(1, BLOB_N);
    blobGeo.rotateX(-Math.PI / 2);
    const blobBase = Float32Array.from(blobGeo.attributes.position.array);
    const blobMat = new T.MeshBasicMaterial({ color: 0x0b0620, transparent: true, opacity: 0.55, depthWrite: false });
    const blob = new T.Mesh(blobGeo, blobMat);
    blob.renderOrder = 5;
    const footWash = washRing(1.12, 5), ringGeo = footWash.geo; // Dusk's own ring: the same painted wash as the hint rings
    // Rim: the skin's color in the dark so the blob stays visible at night, always red while lit.
    const LIT_RIM = 0xff6b6b;
    let rimColor = 0xb78cff, bodyColor = col(0xfff7f8), glowColor = col(0xb78cff);
    const rimMat = new T.MeshBasicMaterial({ color: rimColor, map: footWash.tex, transparent: true, opacity: 0.85, depthWrite: false });
    const litRing = new T.Mesh(ringGeo, rimMat);
    litRing.renderOrder = 6;
    // Body: a round bean (sphere squashed to BODY_SY, centered BODY_Y·r up, its bottom under the ground)
    // with the face on its front. Its colors are baked into the vertices (lavender-white top, lavender underside,
    // warm where the belly star glows through, as in the painted art), so it needs no lights.
    // Mochi shape: the lower half spreads out and the top stays round, like a soft rice cake sitting down.
    const BODY_Y = 0.5, BODY_SY = 0.86;
    const bodyGeo = new T.SphereGeometry(1, 32, 20);
    const bodyCols = [], under = col(0xcbb6f3), top = col(0xf6eeff), warm = col(0xffe2b0), bp = bodyGeo.attributes.position;
    for (let i = 0; i < bp.count; i++) {
      const y = bp.getY(i), hem = Math.max(0, Math.min(1, (-y - 0.3) / 0.3)); // the hem ripples in soft scallops (painted art)
      const spread = (1 + Math.max(0, -y) * 0.14 - Math.max(0, y) * 0.04) * (1 + hem * 0.11 * Math.cos(6 * Math.atan2(bp.getZ(i), bp.getX(i))));
      const glow = Math.max(0, 1 - Math.hypot(bp.getX(i) - 0.95, y + 0.15, bp.getZ(i)) / 1.05); // how near the belly star (+x is the face)
      bp.setXYZ(i, bp.getX(i) * spread, y, bp.getZ(i) * spread);
      const c = under.clone().lerp(top, Math.pow((y + 1) / 2, 0.6)).lerp(warm, glow * glow * 0.7);
      bodyCols.push(c.r, c.g, c.b);
    }
    bodyGeo.computeBoundingSphere();
    bodyGeo.setAttribute('color', new T.Float32BufferAttribute(bodyCols, 3));
    const bodyMat = felt(new T.MeshBasicMaterial({ color: bodyColor, vertexColors: true }), 'body');
    const body = new T.Mesh(bodyGeo, bodyMat);
    const armMat = felt(new T.MeshBasicMaterial({ color: 0xe3d5fa }), 'body'), ARM_TINT = col(0xe3d5fa); // the shared sphere has no vertex colors: the body's tone at arm height
    const arms = [0, 1].map(() => new T.Mesh(unit.sphere, armMat));
    // Mouth: an open smile onto a dark void (deep violet rim, near-black throat: it eats darkness) with a pink tongue.
    const mouth = new T.Mesh(unit.sphere, new T.MeshBasicMaterial({ color: 0x2a0b55 }));
    const throat = new T.Mesh(unit.sphere, new T.MeshBasicMaterial({ color: 0x06030f }));
    const tongue = new T.Mesh(unit.sphere, new T.MeshBasicMaterial({ color: 0xff7fa6 }));
    const eyeMat = new T.MeshBasicMaterial({ color: 0x1b1240 });
    const pupilMat = new T.MeshBasicMaterial({ color: 0xffffff });
    const planeGeo0 = new T.PlaneGeometry(1, 1), sparkMat0 = new T.MeshBasicMaterial({ color: 0xfff1b8, transparent: true, depthWrite: false }); // map set below
    // Eyes: big round glossy eyes set close together, a big glint up top and a small one below — a wide-eyed,
    // hungry look. Kept round (not tall ovals) and the mouth stays a dark void, so it never reads as Kirby.
    const eyes = [0, 1].map(() => {
      const e = new T.Mesh(unit.sphere, eyeMat), p = new T.Mesh(planeGeo0, sparkMat0), p2 = new T.Mesh(unit.sphere, pupilMat); p2.visible = false; // a sparkle star in each eye
      scene.add(e, p, p2);
      return { e, p, p2 };
    });
    // Growth glow: a swirl of violet darkness shows through the body as it grows (a translucent shell over it).
    const swirl = (() => {
      const c = document.createElement('canvas'); c.width = c.height = 128;
      const g = c.getContext('2d'), grd = g.createRadialGradient(64, 64, 4, 64, 64, 64);
      grd.addColorStop(0, 'rgba(201,77,255,1)'); grd.addColorStop(1, 'rgba(58,14,106,0)');
      g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
      g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath();
      for (let a = 0; a < Math.PI * 5; a += 0.1) { const r = 6 + a * 3.4; g.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); }
      g.stroke();
      const tex = new T.CanvasTexture(c); tex.wrapS = tex.wrapT = T.RepeatWrapping; return tex;
    })();
    const auraMat = new T.MeshBasicMaterial({ map: swirl, color: 0xb78cff, transparent: true, opacity: 0, depthWrite: false });
    const aura = new T.Mesh(bodyGeo, auraMat);
    aura.renderOrder = 7;
    const cheekMat = new T.MeshBasicMaterial({ color: 0xff9fb0, transparent: true, opacity: 0.5, depthWrite: false }); // pink blush, as in the painted art
    const cheeks = [0, 1].map(() => new T.Mesh(unit.sphere, cheekMat));
    // The painted character (design/art): the head runs up into a curl, a gold crescent on the brow, sparkle-star eyes,
    // a star glowing in the belly and gold swirls around it. Looks only: the footprint and every rule stay the r-disc.
    const flat = (draw, n = 128) => { const c = document.createElement('canvas'); c.width = c.height = n; draw(c.getContext('2d'), n); return new T.CanvasTexture(c); };
    const starPath = (g, cx, cy, R, r, k) => { g.beginPath(); for (let i = 0; i < k * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / k, q = i % 2 ? r : R; g.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); } g.closePath(); };
    const planeGeo = new T.PlaneGeometry(1, 1);
    // A tapering tube swept along a spine [x, y, z, radius] in body-local units (+x is the face, y up). `ref` is any
    // direction the spine never runs along. u runs along the spine, v around it.
    const sweep = (SPINE, ref, RINGS = 33, SIDES = 14) => {
      const spine = new T.CatmullRomCurve3(SPINE.map(([x, y, z]) => new T.Vector3(x, y, z)));
      const pos = [], nor = [], uv = [], idx = [], p = new T.Vector3(), d = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3();
      for (let i = 0; i < RINGS; i++) {
        const u = i / (RINGS - 1), at = u * (SPINE.length - 1), k = Math.min(SPINE.length - 2, Math.floor(at)), r = SPINE[k][3] + (SPINE[k + 1][3] - SPINE[k][3]) * (at - k);
        spine.getPoint(u, p); spine.getTangent(u, d); a.crossVectors(d, ref).normalize(); b.crossVectors(a, d);
        for (let j = 0; j <= SIDES; j++) { // the seam is doubled so a texture can wrap round
          const w = j / SIDES * Math.PI * 2, c = Math.cos(w), sn = Math.sin(w), nx = a.x * c + b.x * sn, ny = a.y * c + b.y * sn, nz = a.z * c + b.z * sn;
          pos.push(p.x + nx * r, p.y + ny * r, p.z + nz * r); nor.push(nx, ny, nz); uv.push(u, j / SIDES);
          if (i && j) { const q = (i - 1) * (SIDES + 1) + j - 1; idx.push(q, q + SIDES + 1, q + 1, q + 1, q + SIDES + 1, q + SIDES + 2); }
        }
      }
      const g = new T.BufferGeometry(); g.setIndex(idx);
      for (const [name, v, n] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2]]) g.setAttribute(name, new T.Float32BufferAttribute(v, n));
      return g;
    };
    // The tuft: a broad cone that starts inside the head and leaves it at a shallow angle, so the two read as one
    // teardrop; it leans back and thins to a tip hooking over to the side away from the crescent.
    // Its foot sits a little behind the crown of the head, which keeps the brow clear for the face.
    const tuftGeo = sweep([[-0.08, 0.55, 0, 0.72], [-0.1, 0.75, 0, 0.57], [-0.13, 0.92, -0.01, 0.44], [-0.17, 1.08, -0.04, 0.34], [-0.21, 1.24, -0.1, 0.25], [-0.24, 1.38, -0.2, 0.18],
      [-0.24, 1.48, -0.33, 0.12], [-0.21, 1.5, -0.46, 0.075], [-0.18, 1.44, -0.55, 0.04], [-0.17, 1.36, -0.56, 0.012]], new T.Vector3(1, 0, 0), 49, 24);
    tuftGeo.setAttribute('color', new T.Float32BufferAttribute(Array.from({ length: tuftGeo.attributes.position.count }, () => [top.r, top.g, top.b]).flat(), 3));
    const tuft = new T.Mesh(tuftGeo, bodyMat); // the body's own material: the head's color carries on up
    // The darkness it eats (title art): a purple, star-flecked stream curling round into the mouth while it sucks
    // something in. It thins and fades out at both ends (vertex alpha); the stars drift toward the mouth.
    const wispTex = flat((g, n) => {
      g.fillStyle = '#5a25b8'; g.fillRect(0, 0, n, n);
      for (const [x, y, r, c] of [[0.15, 0.25, 0.3, 'rgba(160,110,255,.55)'], [0.6, 0.7, 0.34, 'rgba(160,110,255,.5)'], [0.85, 0.2, 0.26, 'rgba(46,16,110,.6)'], [0.35, 0.85, 0.24, 'rgba(46,16,110,.55)']]) {
        for (const dx of [-1, 0, 1]) for (const dy of [-1, 0, 1]) { // soft puffs, drawn across the edges too so it tiles
          const grd = g.createRadialGradient(n * (x + dx), n * (y + dy), 0, n * (x + dx), n * (y + dy), n * r); grd.addColorStop(0, c); grd.addColorStop(1, c.replace(/[\d.]+\)$/, '0)'));
          g.fillStyle = grd; g.fillRect(0, 0, n, n);
        }
      }
      for (const [x, y, r, c] of [[0.2, 0.3, 0.06, '#ffe9a8'], [0.62, 0.14, 0.04, '#ffffff'], [0.45, 0.6, 0.075, '#ffd36b'], [0.85, 0.72, 0.045, '#ffe9a8'], [0.1, 0.82, 0.035, '#ffffff'], [0.78, 0.4, 0.03, '#ffd36b'], [0.36, 0.1, 0.025, '#ffffff'], [0.6, 0.9, 0.03, '#ffe9a8']]) {
        g.fillStyle = c; starPath(g, n * x, n * y, n * r, n * r * 0.28, 4); g.fill();
      }
    }, 256);
    wispTex.wrapS = wispTex.wrapT = T.RepeatWrapping; wispTex.repeat.set(3, 2);
    const wispGeo = sweep([[0.92, 0.28, 0, 0.09], [1.2, 0.25, -0.08, 0.17], [1.48, 0.2, -0.3, 0.24], [1.6, 0.14, -0.64, 0.27], [1.5, 0.2, -1, 0.25],
      [1.24, 0.36, -1.26, 0.18], [0.98, 0.56, -1.34, 0.08]], new T.Vector3(0, 1, 0), 41, 16);
    wispGeo.setAttribute('color', new T.Float32BufferAttribute(Array.from({ length: wispGeo.attributes.uv.count }, (_, i) => { const u = wispGeo.attributes.uv.getX(i); return [1, 1, 1, Math.min(1, u * 8, (1 - u) * 1.6)]; }).flat(), 4));
    const wispMat = new T.MeshBasicMaterial({ map: wispTex, vertexColors: true, transparent: true, depthWrite: false });
    const wisp = new T.Mesh(wispGeo, wispMat);
    // Skin accessories (shop `wear`): one small thing on the head, so a skin is more than a color. Body-local units like
    // the tuft; the side pieces sit on the brow the crescent leaves free, a hat or beret takes the tuft's place. Looks only.
    const wearMat = felt(new T.MeshBasicMaterial({ color: 0xffffff }), 'body'), wearMat2 = felt(new T.MeshBasicMaterial({ color: 0xffffff }), 'body'); // the piece, its accent
    const pinMat = new T.MeshBasicMaterial({ transparent: true, depthWrite: false, map: flat((g, n) => { g.fillStyle = '#fff'; starPath(g, n / 2, n / 2, n * 0.48, n * 0.22, 5); g.fill(); }) });
    const rimGeo = new T.TorusGeometry(1, 0.1, 6, 24), trimGeo = new T.TorusGeometry(1, 0.17, 8, 20);
    const wear = new T.Group(), WEAR = {}, facing = new T.Matrix4(), CENTRE = new T.Vector3();
    let wearBare = false; // a hat or beret is on: no tuft
    const faceOut = o => o.quaternion.setFromRotationMatrix(facing.lookAt(o.position, CENTRE, o.up)); // +z along the body's normal, +y up the slope
    const wearKind = (name, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); g.visible = false; wear.add(g); return WEAR[name] = g; };
    const wearPart = (g, geo, mat, s, p = [0, 0, 0], r = [0, 0, 0]) => { const m = new T.Mesh(unit[geo] || geo, mat); m.scale.set(...s); m.position.set(...p); m.rotation.set(...r); g.add(m); return m; };
    const BROW = [0.254, 0.841, -0.476]; // on the unit body: 1.08 rad round from the face, 1.0 rad up, mirroring the crescent
    {
      const bow = wearKind('bow', ...BROW.map(v => v * 1.06)); faceOut(bow); bow.rotateZ(0.3); // two wings meeting at a knot
      wearPart(bow, 'cone', wearMat, [0.17, 0.27, 0.06], [-0.15, 0, 0], [0, 0, -Math.PI / 2]); wearPart(bow, 'cone', wearMat, [0.17, 0.27, 0.06], [0.15, 0, 0], [0, 0, Math.PI / 2]);
      wearPart(bow, 'sphere', wearMat2, [0.085, 0.085, 0.07]);
      const pin = wearKind('pin', ...BROW.map(v => v * 1.03)); faceOut(pin); pin.rotateZ(0.2); // a flat star hairpin, like the crescent
      wearPart(pin, planeGeo, pinMat, [0.58, 0.58, 1]);
      const flower = wearKind('flower', ...BROW.map(v => v * 1.05)); faceOut(flower); // five petals round a centre
      for (let i = 0; i < 5; i++) wearPart(flower, 'sphere', wearMat, [0.11, 0.11, 0.05], [Math.cos(i * Math.PI * 0.4) * 0.15, Math.sin(i * Math.PI * 0.4) * 0.15, 0]);
      wearPart(flower, 'sphere', wearMat2, [0.08, 0.08, 0.06], [0, 0, 0.03]);
      const glasses = wearKind('glasses'); // a ring round each eye (the eyes sit 0.86 rad up, 0.4 rad to each side) and a bridge
      for (const z of [0.277, -0.277]) faceOut(wearPart(glasses, rimGeo, wearMat, [0.245, 0.3, 0.245], [0.655, 0.826, z]));
      wearPart(glasses, 'cyl', wearMat, [0.018, 0.09, 0.018], [0.711, 0.826, 0], [Math.PI / 2, 0, 0]);
      const hat = wearKind('hat', -0.2, 0.84, -0.02); hat.rotation.set(-0.12, 0, 0.26); // a pointed hat set back off the brow and leaning back: trim, cone, pompom
      wearPart(hat, trimGeo, wearMat2, [0.5, 0.5, 0.5], [0, 0.02, 0], [Math.PI / 2, 0, 0]);
      wearPart(hat, 'cone', wearMat, [0.46, 0.85, 0.46], [0, 0.47, 0]); wearPart(hat, 'sphere', wearMat2, [0.13, 0.13, 0.13], [0, 0.92, 0]);
      const beret = wearKind('beret', -0.2, 0.88, -0.1); beret.rotation.set(-0.3, 0, 0.28); // a soft disc set back off the brow and tipped to one side, with its stalk
      wearPart(beret, 'sphere', wearMat, [0.58, 0.17, 0.58], [0, 0.05, 0]); wearPart(beret, 'sphere', wearMat, [0.045, 0.07, 0.045], [0, 0.24, 0]);
      const crown = wearKind('crown', -0.05, 0.93, 0); crown.rotation.set(0, 0, 0.1); // a band round the tuft's foot, five points with a gem each
      wearPart(crown, 'cyl', wearMat, [0.42, 0.14, 0.42], [0, 0.05, 0]);
      for (let i = 0; i < 5; i++) {
        const cx = Math.cos(i * Math.PI * 0.4) * 0.34, cz = Math.sin(i * Math.PI * 0.4) * 0.34;
        wearPart(crown, 'cone', wearMat, [0.12, 0.28, 0.12], [cx, 0.25, cz]); wearPart(crown, 'sphere', wearMat2, [0.06, 0.06, 0.06], [cx, 0.4, cz]);
      }
    }
    const moon = new T.Mesh(planeGeo, new T.MeshBasicMaterial({ transparent: true, depthWrite: false, map: flat((g, n) => {
      const grd = g.createLinearGradient(0, n * 0.1, n * 0.5, n * 0.9); grd.addColorStop(0, '#ffe07a'); grd.addColorStop(1, '#f0a630'); // lit from the upper left, like the body
      g.fillStyle = grd; g.beginPath(); g.arc(n / 2, n / 2, n * 0.44, 0, Math.PI * 2); g.fill();
      g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(n * 0.7, n * 0.36, n * 0.36, 0, Math.PI * 2); g.fill();
    }) }));
    const sparkleTex = flat((g, n) => { g.fillStyle = '#fff'; starPath(g, n / 2, n / 2, n * 0.48, n * 0.12, 4); g.fill(); });
    const sparkMat = sparkMat0; sparkMat.map = sparkleTex;
    const glowTex = flat((g, n) => { const grd = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); grd.addColorStop(0, 'rgba(255,214,110,.7)'); grd.addColorStop(0.4, 'rgba(255,190,90,.3)'); grd.addColorStop(1, 'rgba(255,170,70,0)'); g.fillStyle = grd; g.fillRect(0, 0, n, n); });
    const bellyGlow = new T.Mesh(planeGeo, new T.MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending }));
    const bellyStar = new T.Mesh(planeGeo, new T.MeshBasicMaterial({ transparent: true, depthWrite: false, map: flat((g, n) => {
      g.shadowColor = '#ffd25c'; g.shadowBlur = n * 0.08; g.fillStyle = '#fff3b0'; starPath(g, n / 2, n * 0.53, n * 0.4, n * 0.2, 5); g.fill();
      g.shadowBlur = 0; g.fillStyle = '#ffffff'; starPath(g, n / 2, n * 0.53, n * 0.2, n * 0.1, 5); g.fill();
    }) }));
    // two gold swirls crossing round the belly: [radius, tube, opacity, tilt, turns per second]
    const SWIRLS = [[1.24, 0.026, 0.9, 0.3, 0.6], [1.36, 0.016, 0.6, -0.22, -0.45]];
    const swirlRings = SWIRLS.map(([, tube, opacity]) => new T.Mesh(new T.TorusGeometry(1, tube, 6, 72), new T.MeshBasicMaterial({ color: 0xffd36b, transparent: true, opacity, depthWrite: false })));
    scene.add(body, aura, mouth, throat, tongue, ...arms, ...cheeks, tuft, wear, moon, bellyGlow, bellyStar, ...swirlRings, wisp);
    const lookV = new T.Vector3(), outward = (m, player) => m.lookAt(lookV.set(m.position.x * 2 - player.x, m.position.y * 2 - player.r * (BODY_Y + bodyLift), m.position.z * 2 - player.y));
    // A point on the body's surface: horizontal angle a, elevation el (radians), pushed out by `out`·r.
    let bodyLift = 0; // share of r the body sits up (the car skin's seat)
    const onBody = (player, a, el, out, v) => {
      const r = player.r, c = Math.cos(el);
      return v.set(player.x + Math.cos(a) * c * r * (1 + out), r * (BODY_Y + bodyLift) + Math.sin(el) * r * BODY_SY * (1 + out),
        player.y + Math.sin(a) * c * r * (1 + out));
    };
    scene.add(blob, litRing);
    // A painted skin (setSkin, skin.art): the character is its picture, a card that always faces the camera, standing
    // where the 3D body stands; the body and its face step aside. It hops along while moving, breathes at rest,
    // swells with each gulp and wobbles green while poisoned, as the body does. Looks only.
    const artMat = new T.SpriteMaterial({ transparent: true, depthWrite: false, alphaTest: 0.02 });
    const artSprite = new T.Sprite(artMat); artSprite.center.set(0.5, 0.11); // pinned at its feet (the pictures stand on y 171 of 192), so it stands on the ground:
    // the card faces the camera, which looks down, so whatever hangs below the pin tips under the ground and is hidden by
    // it; at 0.2 a big body lost its legs (tester, build 94: "the legs get cut off")
    artSprite.visible = false; artSprite.renderOrder = 7; scene.add(artSprite);
    const artTex = {}; let artOn = false, artLean = 0, artHid = false, artNow = null, artFlip = false, artView = 'front', artWarm = false;
    // The picture's face moves: over the painted smile the mouth opens into a tall dark O with its tongue while it
    // sucks something in, the eyes squeeze shut happily (^^) after a gulp and during a combo, and the blush deepens
    // with the combo. Drawn on the card's own canvas at the spots tools/skins/pack.py found (DuskSkinFace), and only
    // when one of the three steps changes (`step` remembers the last one drawn).
    // `view`: 'side' or 'back' draws that picture instead (a skin with a three-view sheet, DuskSkinTurn); the face is
    // only drawn on the front.
    function artDraw(a, gulp, happy, cheer, view) {
      const turned = view && a.views && a.views[view] && a.views[view].complete && a.views[view].naturalWidth ? a.views[view] : null;
      const step = turned ? (view === 'side' ? 1000 : 2000) : Math.round(gulp * 6) + (happy ? 10 : 0) + Math.round(cheer * 3) * 100;
      if (!a.ready || step === a.step) return;
      a.step = step;
      const g = a.canvas.getContext('2d'), n = a.canvas.width, u = n / 192, f = a.face;
      g.clearRect(0, 0, n, n); g.drawImage(turned || a.img, 0, 0, n, n);
      if (!f || turned) { a.tex.needsUpdate = true; return; }
      const [mx, my, lx, ly, rx, ry, skin] = f, hexOf = c => '#' + c.toString(16).padStart(6, '0');
      const soft = (x, y, r, color, alpha) => { // a round patch that fades out at its edge
        const grd = g.createRadialGradient(x * u, y * u, 0, x * u, y * u, r * u);
        grd.addColorStop(0, color); grd.addColorStop(0.65, color); grd.addColorStop(1, color + '00');
        g.globalAlpha = alpha; g.fillStyle = grd; g.beginPath(); g.arc(x * u, y * u, r * u, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1;
      };
      const c3 = Math.round(cheer * 3) / 3;
      const there = ([x]) => x >= 0; // a covered eye (the pirate's patch) is written as -1 and left alone
      if (c3 > 0) for (const [x, y] of [[lx, ly, -7], [rx, ry, 6]].filter(there).map(([x, y, dx]) => [x + dx, y + 12])) soft(x, y, 8.5, '#ff6f96', 0.55 * c3);
      if (happy) for (const [x, y] of [[lx, ly], [rx, ry]].filter(there)) {
        soft(x, y, 14, hexOf(skin), 1); // wide enough for the repainted, bigger eyes (tester, build 181: a ring of the open eye was left round the closed one and read as bags under the eyes)
        g.strokeStyle = '#2a1640'; g.lineWidth = 2.4 * u; g.lineCap = 'round';
        g.beginPath(); g.moveTo((x - 5.5) * u, (y + 2.5) * u); g.quadraticCurveTo(x * u, (y - 5.5) * u, (x + 5.5) * u, (y + 2.5) * u); g.stroke();
      }
      const o = Math.round(gulp * 6) / 6;
      if (o > 0) {
        const cy = my + o * 5, w = 7 + o * 4.5, h = 5 + o * 11;
        soft(mx, my, 10, hexOf(skin), 1); // the painted smile goes under
        g.fillStyle = '#6a2a6a'; g.beginPath(); g.ellipse(mx * u, cy * u, (w + 1.4) * u, (h + 1.4) * u, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#1c0a24'; g.beginPath(); g.ellipse(mx * u, cy * u, w * u, h * u, 0, 0, Math.PI * 2); g.fill();
        g.save(); g.clip(); g.fillStyle = '#ff7fa6'; g.beginPath(); g.ellipse(mx * u, (cy + h * 0.72) * u, w * 0.75 * u, h * 0.45 * u, 0, 0, Math.PI * 2); g.fill(); g.restore();
      }
      a.tex.needsUpdate = true;
    }
    const artAlways = [body, mouth, throat, ...arms, bellyGlow, bellyStar, ...swirlRings]; // parts nothing else shows again each frame
    const artStandIns = [body, mouth, throat, tongue, ...arms, ...cheeks, tuft, wear, moon, bellyGlow, bellyStar, ...swirlRings, ...eyes.flatMap(o => [o.e, o.p, o.p2].filter(Boolean))];
    // Car skin (shop `car`): the bean sits on a little felt car that drives where it goes, wheels turning with the speed.
    // Looks only: the body's footprint (r) and every rule stay the same. Unlit like the body, so day and night match.
    const carMat = felt(new T.MeshBasicMaterial({ color: 0x8fd3e8 })), tyreMat = felt(new T.MeshBasicMaterial({ color: 0x2a2d3a }));
    const trimMat = new T.MeshBasicMaterial({ color: 0xf4f1ea }), lampMat = new T.MeshBasicMaterial({ color: 0xfff3b0 });
    const car = new T.Group(), wheels = [];
    const carPart = (geo, mat, sx, sy, sz, x, y, z) => { const m = new T.Mesh(unit[geo], mat); m.scale.set(sx, sy, sz); m.position.set(x, y, z); car.add(m); return m; };
    carPart('rbox', carMat, 2.6, 0.42, 1.7, 0, 0.36, 0);                                   // the chassis, forward is +x
    carPart('rbox', trimMat, 0.16, 0.18, 1.5, 1.3, 0.24, 0); carPart('rbox', trimMat, 0.16, 0.18, 1.5, -1.3, 0.24, 0); // bumpers
    for (const z of [0.5, -0.5]) carPart('sphere', lampMat, 0.1, 0.1, 0.1, 1.3, 0.42, z);  // headlights
    for (const [x, z] of [[0.85, 0.86], [0.85, -0.86], [-0.85, 0.86], [-0.85, -0.86]]) {
      const hub = new T.Group(); hub.position.set(x, 0.3, z); hub.rotation.x = Math.PI / 2; car.add(hub); // axle across the car
      const spin = new T.Group(); hub.add(spin); wheels.push(spin);
      const tyre = new T.Mesh(unit.cyl, tyreMat); tyre.scale.set(0.3, 0.2, 0.3); spin.add(tyre);
      const cap = new T.Mesh(unit.box, trimMat); cap.scale.set(0.34, 0.22, 0.07); spin.add(cap); // a bar on the hubcap shows it turning
    }
    car.visible = false; scene.add(car);
    let carOn = false, carHead = 0, wheelTurn = 0, carT = 0;

    // Twists: cloud shade drifting on the ground and gold rings under golden friends, instanced; counts set per frame.
    const MAX_CLOUDS = 28, MAX_GOLD = 6;
    // Each patch of shade is shaped like what casts it (core SHAPES, the very parts the game tests points against):
    // one mask per shape (white on black, so overlapping parts never darken twice), on a flat square
    // that reaches as far as the shape does. All are built here, so no shader is compiled mid-run.
    const Core = root.DuskCore, shadeMat = { color: 0x120a2a, transparent: true, opacity: 0.45, depthWrite: false };
    const shadeOf = {};
    for (const [name, { parts, ext }] of Object.entries(Core.SHAPES)) {
      const n = 256, cv = document.createElement('canvas'); cv.width = cv.height = n; const g = cv.getContext('2d');
      g.fillStyle = '#000'; g.fillRect(0, 0, n, n); g.fillStyle = '#fff';
      g.setTransform(n / 2 / ext, 0, 0, n / 2 / ext, n / 2, n / 2); // shape units, +y down: the plane below lays canvas-down along +z
      for (const q of parts) { // each part filled on its own: on a mask the union is just white, never a hole where parts cross
        g.beginPath();
        if (q[0] === 'c') g.arc(q[1], q[2], q[3], 0, Math.PI * 2);
        else if (q[0] === 'e') g.ellipse(q[1], q[2], q[3], q[4], 0, 0, Math.PI * 2);
        else if (q[0] === 'b') g.rect(q[1] - q[3], q[2] - q[4], q[3] * 2, q[4] * 2);
        else { q[1].forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); }
        g.fill();
      }
      const geo = new T.PlaneGeometry(ext * 2, ext * 2); geo.rotateX(-Math.PI / 2);
      const m = new T.InstancedMesh(geo, new T.MeshBasicMaterial(Object.assign({ alphaMap: new T.CanvasTexture(cv) }, shadeMat)), MAX_CLOUDS);
      m.renderOrder = 4; m.count = 0; m.frustumCulled = false; scene.add(m); shadeOf[name] = m;
    }
    const goldGeo = new T.RingGeometry(0.75, 1.15, 28); goldGeo.rotateX(-Math.PI / 2);
    const goldMat = new T.MeshBasicMaterial({ color: 0xfff1a0, transparent: true, opacity: 0.9, depthWrite: false });
    const goldRings = new T.InstancedMesh(goldGeo, goldMat, MAX_GOLD);
    goldRings.renderOrder = 4; goldRings.count = 0; goldRings.frustumCulled = false;
    // A gold pillar of light rises over each golden friend so it can't be mistaken for an orange hint ring.
    const goldBeam = new T.InstancedMesh(new T.CylinderGeometry(1, 1, 1, 12, 1, true),
      new T.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: 0.25, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide }), MAX_GOLD);
    goldBeam.renderOrder = 8; goldBeam.count = 0; goldBeam.frustumCulled = false;
    scene.add(goldRings, goldBeam);
    // What casts a map rule's shade (index.html ruleStart gives each patch an `icon`): a little picture standing on
    // the patch, or flying high above it (`sky`), facing the camera like the character's card. Drawn once per kind on a
    // canvas, in flat cheerful shapes. Looks only: the shade is the patch itself.
    const CASTER_ART = {
      blimp(g) { g.fillStyle = '#f4f1ea'; g.beginPath(); g.ellipse(64, 54, 54, 26, 0, 0, 7); g.fill(); g.fillStyle = '#e2674f'; g.beginPath(); g.ellipse(64, 54, 54, 26, 0, -0.5, 0.5); g.lineTo(64, 54); g.fill();
        g.beginPath(); g.moveTo(14, 54); g.lineTo(2, 34); g.lineTo(2, 74); g.fill(); g.fillStyle = '#5b4290'; g.fillRect(48, 80, 32, 12); },
      copter(g) { g.fillStyle = '#7fc8ff'; g.beginPath(); g.ellipse(58, 68, 30, 22, 0, 0, 7); g.fill(); g.fillRect(80, 62, 40, 8); g.fillStyle = '#e6f8ff'; g.beginPath(); g.ellipse(48, 64, 13, 11, 0, 0, 7); g.fill();
        g.fillStyle = '#3a2860'; g.fillRect(8, 38, 100, 6); g.fillRect(55, 40, 6, 12); g.fillRect(112, 52, 6, 26); g.fillRect(36, 94, 46, 5); },
      earth(g) { g.fillStyle = '#4f8fd8'; g.beginPath(); g.arc(64, 64, 52, 0, 7); g.fill(); g.fillStyle = '#6fbf5a';
        g.beginPath(); g.ellipse(46, 50, 18, 24, 0.4, 0, 7); g.fill(); g.beginPath(); g.ellipse(84, 82, 16, 12, -0.3, 0, 7); g.fill(); g.beginPath(); g.ellipse(80, 36, 8, 6, 0, 0, 7); g.fill();
        g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.ellipse(64, 20, 30, 6, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(60, 104, 26, 5, 0, 0, 7); g.fill(); },
      penguin(g) { g.fillStyle = '#26262e'; g.beginPath(); g.ellipse(64, 74, 28, 44, 0, 0, 7); g.fill(); g.fillStyle = '#f6f2e6'; g.beginPath(); g.ellipse(68, 80, 18, 34, 0, 0, 7); g.fill();
        g.fillStyle = '#f2b33a'; g.beginPath(); g.ellipse(58, 44, 8, 6, 0, 0, 7); g.fill(); g.fillStyle = '#e8732a'; g.beginPath(); g.moveTo(74, 40); g.lineTo(90, 44); g.lineTo(74, 48); g.fill();
        g.fillStyle = '#ffffff'; g.beginPath(); g.arc(68, 38, 4, 0, 7); g.fill(); g.fillStyle = '#26262e'; g.beginPath(); g.arc(69, 38, 2, 0, 7); g.fill(); g.fillStyle = '#e8732a'; g.fillRect(48, 114, 14, 6); g.fillRect(68, 114, 14, 6); },
      hotair(g) { const c = ['#e2674f', '#f2c14e', '#5bc0eb', '#9bc53d']; for (let k = 0; k < 4; k++) { g.fillStyle = c[k]; g.beginPath(); g.ellipse(64, 50, 40 - k * 10, 44, 0, 0, 7); g.fill(); }
        g.strokeStyle = '#6b4a2b'; g.lineWidth = 3; g.beginPath(); g.moveTo(36, 80); g.lineTo(52, 104); g.moveTo(92, 80); g.lineTo(76, 104); g.stroke(); g.fillStyle = '#9a6a3a'; g.fillRect(50, 102, 28, 18); },
      kite(g) { g.fillStyle = '#ff8fc8'; g.beginPath(); g.moveTo(64, 8); g.lineTo(104, 54); g.lineTo(64, 96); g.lineTo(24, 54); g.fill(); g.fillStyle = '#ffd45e'; g.beginPath(); g.moveTo(64, 8); g.lineTo(64, 96); g.lineTo(24, 54); g.fill();
        g.strokeStyle = '#f4f1ea'; g.lineWidth = 4; g.beginPath(); g.moveTo(64, 96); g.quadraticCurveTo(84, 108, 66, 122); g.stroke(); },
      camel(g) { g.fillStyle = '#d9a760'; g.beginPath(); g.ellipse(60, 70, 38, 18, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(46, 54, 13, 15, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(74, 54, 13, 15, 0, 0, 7); g.fill();
        g.fillRect(96, 38, 9, 36); g.beginPath(); g.ellipse(106, 36, 13, 8, 0, 0, 7); g.fill(); for (const x of [32, 48, 72, 88]) g.fillRect(x, 82, 7, 32); g.fillStyle = '#e2674f'; g.fillRect(50, 60, 22, 14); },
      cart(g) { g.fillStyle = '#f0cf6a'; g.beginPath(); g.ellipse(64, 60, 44, 30, 0, Math.PI, 0); g.fill(); g.fillStyle = '#9a6a3a'; g.fillRect(16, 60, 96, 26);
        g.fillStyle = '#3a2860'; for (const x of [36, 92]) { g.beginPath(); g.arc(x, 96, 16, 0, 7); g.fill(); } g.fillStyle = '#d9c6a0'; for (const x of [36, 92]) { g.beginPath(); g.arc(x, 96, 6, 0, 7); g.fill(); } },
      bus(g) { g.fillStyle = '#5fc98a'; g.beginPath(); g.roundRect(8, 34, 112, 56, 12); g.fill(); g.fillStyle = '#e6f8ff'; for (const x of [18, 44, 70, 96]) g.fillRect(x, 44, 18, 20); g.fillStyle = '#f4f1ea'; g.fillRect(8, 72, 112, 6);
        g.fillStyle = '#3a2860'; for (const x of [34, 94]) { g.beginPath(); g.arc(x, 94, 12, 0, 7); g.fill(); } },
      awning(g) { for (let k = 0; k < 6; k++) { g.fillStyle = k % 2 ? '#f4f1ea' : '#e2674f'; g.beginPath(); g.moveTo(10 + k * 18, 30); g.lineTo(28 + k * 18, 30); g.lineTo(24 + k * 18 + (k - 2.5) * 3, 66); g.lineTo(6 + k * 18 + (k - 2.5) * 3, 66); g.fill(); }
        g.fillStyle = '#9a6a3a'; g.fillRect(14, 64, 6, 54); g.fillRect(108, 64, 6, 54); },
      parasol(g) { g.fillStyle = '#7fd6ff'; g.beginPath(); g.ellipse(64, 54, 54, 40, 0, Math.PI, 0); g.fill(); g.fillStyle = '#f4f1ea'; for (const x of [28, 64, 100]) { g.beginPath(); g.ellipse(x, 54, 9, 38, 0, Math.PI, 0); g.fill(); }
        g.fillStyle = '#9a6a3a'; g.fillRect(61, 52, 6, 66); },
      ufo(g) { g.fillStyle = '#b8c8f0'; g.beginPath(); g.ellipse(64, 70, 56, 18, 0, 0, 7); g.fill(); g.fillStyle = '#7fd6ff'; g.beginPath(); g.ellipse(64, 60, 26, 24, 0, Math.PI, 0); g.fill();
        g.fillStyle = '#ffd45e'; for (const x of [24, 44, 64, 84, 104]) { g.beginPath(); g.arc(x, 72, 5, 0, 7); g.fill(); } },
      whale(g) { g.fillStyle = '#5f8fd8'; g.beginPath(); g.ellipse(58, 62, 48, 28, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(98, 62); g.lineTo(124, 36); g.lineTo(124, 88); g.fill();
        g.fillStyle = '#e6f8ff'; g.beginPath(); g.ellipse(52, 76, 34, 12, 0, 0, Math.PI); g.fill(); g.fillStyle = '#1f2a50'; g.beginPath(); g.arc(30, 56, 5, 0, 7); g.fill(); },
      plane(g) { g.fillStyle = '#f4f6fa'; g.beginPath(); g.ellipse(64, 64, 56, 13, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(54, 64); g.lineTo(82, 18); g.lineTo(96, 18); g.lineTo(80, 64); g.fill();
        g.beginPath(); g.moveTo(54, 64); g.lineTo(82, 110); g.lineTo(96, 110); g.lineTo(80, 64); g.fill(); g.fillStyle = '#e2674f'; g.beginPath(); g.moveTo(104, 64); g.lineTo(122, 40); g.lineTo(122, 64); g.fill();
        g.fillStyle = '#7fd6ff'; g.fillRect(16, 58, 14, 8); },
      lantern(g) { g.fillStyle = '#3a2a2a'; g.fillRect(58, 4, 12, 16); g.fillStyle = '#e8523a'; g.beginPath(); g.ellipse(64, 62, 40, 46, 0, 0, 7); g.fill(); g.fillStyle = '#ffd45e'; g.beginPath(); g.ellipse(64, 62, 14, 46, 0, 0, 7); g.fill();
        g.fillStyle = '#3a2a2a'; g.fillRect(48, 104, 32, 10); },
      cloud(g) { g.fillStyle = 'rgba(255,255,255,.92)'; for (const [x, y, r] of [[40, 74, 26], [64, 62, 32], [90, 72, 26], [62, 82, 24]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } },
      steam(g) { g.fillStyle = 'rgba(255,255,255,.85)'; for (const [x, y, r] of [[44, 82, 26], [78, 78, 30], [60, 52, 26], [86, 44, 18], [38, 40, 14]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } },
      hook(g) { g.strokeStyle = '#f2c14e'; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(64, 6); g.lineTo(64, 60); g.stroke();
        g.beginPath(); g.arc(64, 84, 24, -Math.PI / 2, Math.PI * 0.9); g.stroke(); g.fillStyle = '#3a2860'; g.fillRect(48, 2, 32, 12); },
      clock(g) { g.fillStyle = '#f4f1ea'; g.beginPath(); g.arc(64, 64, 52, 0, 7); g.fill(); g.strokeStyle = '#5b4290'; g.lineWidth = 8; g.beginPath(); g.arc(64, 64, 52, 0, 7); g.stroke();
        g.lineCap = 'round'; g.beginPath(); g.moveTo(64, 64); g.lineTo(64, 28); g.moveTo(64, 64); g.lineTo(90, 74); g.stroke(); },
      swing(g) { g.strokeStyle = '#8fd3e8'; g.lineWidth = 6; g.beginPath(); g.moveTo(40, 4); g.lineTo(34, 88); g.moveTo(88, 4); g.lineTo(94, 88); g.stroke();
        g.fillStyle = '#e2674f'; g.beginPath(); g.roundRect(24, 86, 80, 16, 8); g.fill(); },
      car(g) { g.fillStyle = '#ffa6ec'; g.beginPath(); g.roundRect(26, 46, 76, 60, 18); g.fill(); g.fillStyle = '#e6f8ff'; g.fillRect(38, 58, 52, 22); g.fillStyle = '#5b4290'; g.fillRect(60, 14, 8, 34); g.beginPath(); g.arc(64, 14, 9, 0, 7); g.fill(); },
    };
    // Each kind has a painted picture too (img/casters, tools/casters/pack.py), in the characters' own style (tester: the
    // flat shapes, the map and the characters "each go their own way"): the flat shape shows until it has loaded.
    const casterTex = {}, casterBase = icon => casterTex[icon] || (casterTex[icon] = (() => {
      const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
      g.save(); g.scale(2, 2); g.shadowColor = 'rgba(30,12,60,.35)'; g.shadowBlur = 4; g.shadowOffsetY = 3; CASTER_ART[icon](g); g.restore();
      const tex = new T.CanvasTexture(c), img = new Image();
      img.onload = () => { g.clearRect(0, 0, 256, 256); g.drawImage(img, 0, 0, 256, 256); tex.needsUpdate = true; };
      img.src = `img/casters/${icon}.png`; // every caster has its painting (the penguin, the balloon and the earth came last)
      return tex;
    })());
    // A caster that travels faces where it goes: the picture is mirrored when its heading and the way it was painted
    // disagree (FACING: true = painted facing left), as the shade under it is turned. The others never flip.
    // true: the picture faces left (-x). Set from the 2026-12-15 paintings (tester: the plane flew backwards).
    const FACING = { plane: false, whale: false, camel: true, blimp: true, cart: true, bus: false, copter: true, penguin: false };
    const casterFlip = {}, casterOf = (icon, flip) => {
      const tex = casterBase(icon); if (!flip) return tex;
      return casterFlip[icon] || (casterFlip[icon] = (() => {
        const m = tex.clone(); m.repeat.x = -1; m.offset.x = 1;
        const up = tex.onUpdate; tex.onUpdate = () => { m.needsUpdate = true; if (up) up(); }; // the painted picture arriving updates both
        return m;
      })());
    };
    const casters = Array.from({ length: MAX_CLOUDS }, () => {
      const sp = new T.Sprite(new T.SpriteMaterial({ transparent: true, depthWrite: false, alphaTest: 0.02 }));
      sp.visible = false; sp.renderOrder = 6; sp.userData.icon = null; scene.add(sp); return sp;
    });

    // Edible hint rings, instanced; count is set per frame.
    const MAX_HINTS = 400;
    // The rings are painted (2026-12-14, testers: the flat neon rings looked machine-made): a flat square carries a
    // canvas brush ring drawn in three uneven strokes with a small gap, at the same radii as the old ring geometry.
    function brushRing(inner, outer, strokes, seed) {
      const R = outer + 0.08, N = 256, px = N / 2 / R, cv = document.createElement('canvas'); cv.width = cv.height = N;
      const g = cv.getContext('2d'), mid = (inner + outer) / 2 * px, wide = (outer - inner) * px;
      let s = seed; const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
      g.lineCap = 'round'; g.strokeStyle = '#ffffff';
      for (let k = 0; k < strokes; k++) {
        const a0 = rnd() * Math.PI * 2, span = Math.PI * 2 * (k ? 0.5 + rnd() * 0.3 : 0.87), steps = 48;
        for (let i = 0; i < steps; i++) { // short segments: the width swells and tapers like a brush, the radius wanders a little
          const u0 = i / steps, u1 = (i + 1) / steps, a = a0 + span * u0, b = a0 + span * u1;
          const taper = Math.sin(Math.PI * Math.min(1, Math.max(0, (u0 + u1) / 2))) ** 0.6;
          const r = mid + Math.sin(a * 3 + k) * wide * 0.14 + (k ? (rnd() - 0.5) * wide * 0.2 : 0);
          g.globalAlpha = k ? 0.55 : 0.95; g.lineWidth = wide * (k ? 0.5 : 0.95) * (0.35 + 0.65 * taper);
          g.beginPath(); g.arc(N / 2, N / 2, r, a, b); g.stroke();
        }
      }
      const tex = new T.CanvasTexture(cv); tex.anisotropy = 4;
      const geo = new T.PlaneGeometry(R * 2, R * 2); geo.rotateX(-Math.PI / 2);
      return { geo, tex };
    }
    // A watercolor wash (2026-12-15, "바닥 동그라미 테두리 개선"): a pale tinted puddle under the thing, its edge a little
    // darker and uneven where the paint pooled, and a thin wobbly pencil line round it. Overlapping washes blend
    // instead of piling up thick strokes.
    function washRing(outer, seed) {
      const R = outer + 0.1, N = 256, px = N / 2 / R, cv = document.createElement('canvas'); cv.width = cv.height = N;
      const g = cv.getContext('2d'), c = N / 2, rr = outer * px;
      let s = seed; const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
      const edge = a => rr * (1 + Math.sin(a * 3 + seed) * 0.03 + Math.sin(a * 7 + seed * 2) * 0.015);
      const path = (k, d) => { g.beginPath(); for (let i = 0; i <= 96; i++) { const a = i / 96 * Math.PI * 2, r = edge(a) * k + d; const x = c + Math.cos(a) * r, y = c + Math.sin(a) * r; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); };
      g.fillStyle = '#ffffff';
      for (let k = 0; k < 2; k++) { g.globalAlpha = 0.07; path(1 - k * 0.08, (rnd() - 0.5) * 2); g.fill(); } // a faint wash, a little denser toward the middle
      const grd = g.createRadialGradient(c, c, rr * 0.72, c, c, rr); grd.addColorStop(0, 'rgba(255,255,255,0)'); grd.addColorStop(1, 'rgba(255,255,255,0.28)');
      g.globalAlpha = 1; g.fillStyle = grd; path(1, 0); g.fill(); // the paint pools at the rim
      g.strokeStyle = '#ffffff'; g.lineCap = 'round';
      for (let k = 0; k < 2; k++) { g.globalAlpha = k ? 0.45 : 0.85; g.lineWidth = px * (k ? 0.035 : 0.05); path(1, (rnd() - 0.5) * 2.5); g.stroke(); } // a pencil line, gone over twice
      const tex = new T.CanvasTexture(cv); tex.anisotropy = 4;
      const geo = new T.PlaneGeometry(R * 2, R * 2); geo.rotateX(-Math.PI / 2);
      return { geo, tex };
    }
    const hintBrush = washRing(1.3, 7), calmBrush = brushRing(1.08, 1.18, 1, 11), badBrush = washRing(1.35, 13);
    const hintGeo = hintBrush.geo;
    const hintMat = new T.MeshBasicMaterial({ color: 0xffc47a, map: hintBrush.tex, transparent: true, opacity: 0.9, depthWrite: false });
    const hints = new T.InstancedMesh(hintGeo, hintMat, MAX_HINTS);
    // Buildings get a calm ring: thin, faint and still. A building-sized ring that pulses reads as the building
    // blinking (TestFlight: "the buildings on map 1 flicker") once a big body may eat most of the map.
    const calmGeo = calmBrush.geo;
    const calmMat = new T.MeshBasicMaterial({ color: 0xffa64d, map: calmBrush.tex, transparent: true, opacity: 0.4, depthWrite: false });
    const calmHints = new T.InstancedMesh(calmGeo, calmMat, MAX_HINTS);
    calmHints.renderOrder = 4; calmHints.count = 0; calmHints.frustumCulled = false; scene.add(calmHints);
    hints.renderOrder = 4;
    // the same ring in violet under things that are edible but bad for you (zombies): a warning, not an invitation
    const badMat = new T.MeshBasicMaterial({ color: 0xb45cf0, map: badBrush.tex, transparent: true, opacity: 0.9, depthWrite: false });
    const badGeo = badBrush.geo; // wider than the orange ring: a warning you cannot miss
    const badHints = new T.InstancedMesh(badGeo, badMat, 64);
    badHints.renderOrder = 4;
    scene.add(hints, badHints);
    // Light shards (pickups): a spinning crystal over a pale ring with a thin pillar, colored by kind, instanced.
    const MAX_SHARDS = 4, SHARD_COL = { bolt: 0x7debff, cloud: 0xe3d7ff, magnet: 0xff7ad9 };
    // Each kind is shaped like what it is called (tester: "떠다니는 것 이미지 개선"): a wrapped candy for 번개 사탕, a puffy
    // cloud for 구름 조각, a five-point star for 자석 별 (it used to be one crystal for all three, only the color told them apart).
    const candyGeo = new T.LatheGeometry([[0.05, -1.25], [0.5, -1.05], [0.12, -0.72], [0.55, -0.5], [0.62, 0], [0.55, 0.5], [0.12, 0.72], [0.5, 1.05], [0.05, 1.25]]
      .map(([x, y]) => new T.Vector2(x, y)), 18); candyGeo.rotateZ(Math.PI / 2);
    const cloudGeo = new T.SphereGeometry(1, 24, 14); {
      const q = cloudGeo.attributes.position;
      for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i), z = q.getZ(i), a = Math.atan2(z, x);
        const k = 1 + 0.22 * Math.max(0, Math.cos(a * 3)) + 0.08 * Math.cos(a * 7); q.setXYZ(i, x * 1.25 * k, y * 0.7 * (y > 0 ? k : 0.8), z * 0.9 * k); }
      cloudGeo.computeVertexNormals();
    }
    const starShape = new T.Shape(Array.from({ length: 10 }, (_, k) => { const r = k % 2 ? 0.45 : 1, a = Math.PI / 2 + k * Math.PI / 5; return new T.Vector2(Math.cos(a) * r, Math.sin(a) * r); }));
    const starGeo = new T.ExtrudeGeometry(starShape, { depth: 0.35, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.1, bevelSegments: 2 }); starGeo.center();
    const shardMat = new T.MeshLambertMaterial({ color: 0xffffff, emissive: 0x222222 });
    const shardKinds = { bolt: new T.InstancedMesh(candyGeo, shardMat, MAX_SHARDS), cloud: new T.InstancedMesh(cloudGeo, shardMat, MAX_SHARDS), magnet: new T.InstancedMesh(starGeo, shardMat, MAX_SHARDS) };
    // Spat darkness: small deep-violet blobs with a pale rim, flying low (f.spits).
    const MAX_SPITS = 8;
    const spitBlob = new T.InstancedMesh(unit.sphere, new T.MeshBasicMaterial({ color: 0x2a0b55 }), MAX_SPITS);
    const spitRim = new T.InstancedMesh(unit.sphere, new T.MeshBasicMaterial({ color: 0xb78cff, transparent: true, opacity: 0.45, depthWrite: false }), MAX_SPITS);
    spitBlob.count = spitRim.count = 0; spitBlob.frustumCulled = spitRim.frustumCulled = false; scene.add(spitBlob, spitRim);
    // The tutorial's trail (f.guide): gold chevrons on the ground flowing from the body to where it should go, and a
    // bobbing pin over the spot, like a navigation app's route (tester: "lead the moves like a navigation app").
    const MAX_CHEV = 24, CHEV_GAP = 28;
    const chevShape = new T.Shape([[-0.5, 0.8], [0, 0.8], [0.6, 0], [0, -0.8], [-0.5, -0.8], [0.1, 0]].map(([x, y]) => new T.Vector2(x, y)));
    const chevGeo = new T.ShapeGeometry(chevShape); chevGeo.rotateX(-Math.PI / 2);
    const guideMat = new T.MeshBasicMaterial({ color: 0xffd25c, transparent: true, opacity: 0.9, depthWrite: false, depthTest: false, side: T.DoubleSide }); // drawn over trees and roofs
    const chevrons = new T.InstancedMesh(chevGeo, guideMat, MAX_CHEV);
    chevrons.count = 0; chevrons.frustumCulled = false; chevrons.renderOrder = 9;
    const pinRing = new T.Mesh(hintGeo, guideMat), pinGeo = new T.ConeGeometry(1, 2.2, 14); pinGeo.rotateX(Math.PI); // points down at the spot
    const pin = new T.Mesh(pinGeo, new T.MeshBasicMaterial({ color: 0xffb32c, depthTest: false }));
    pinRing.renderOrder = pin.renderOrder = 9; pinRing.visible = pin.visible = false;
    scene.add(chevrons, pinRing, pin);
    const shardRing = new T.InstancedMesh(goldGeo, new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, depthWrite: false }), MAX_SHARDS);
    const shardBeam = new T.InstancedMesh(new T.CylinderGeometry(1, 1, 1, 10, 1, true),
      new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.2, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide }), MAX_SHARDS);
    for (const m of [...Object.values(shardKinds), shardRing, shardBeam]) { // instance colors exist up front, so the shader is built with them (as the props do)
      for (let i = 0; i < MAX_SHARDS; i++) m.setColorAt(i, new T.Color(0xffffff));
      m.instanceColor.needsUpdate = true; m.count = 0; m.frustumCulled = false; m.renderOrder = 8; scene.add(m);
    }
    // the cloud shard's bubble of shade and the magnet's closing ring, both around the player
    const bubble = new T.Mesh(unit.sphere, new T.MeshBasicMaterial({ color: 0xcfc2ff, transparent: true, opacity: 0.16, depthWrite: false, blending: T.AdditiveBlending }));
    bubble.visible = false; bubble.renderOrder = 7;
    const magnetRing = new T.Mesh(hintGeo, new T.MeshBasicMaterial({ color: 0xff7ad9, transparent: true, opacity: 0.5, depthWrite: false }));
    magnetRing.visible = false; magnetRing.renderOrder = 4;
    scene.add(bubble, magnetRing);
    // The worn summoning circle (setCircle): looks only, casts nothing. Three flat layers under the blob — a
    // violet shadow pool with the pattern pressed into it (normal blending, so it darkens the ground like a cast
    // shadow, but tinted so it never reads as real shade), the glowing pattern turning one way, a rune band turning
    // the other — plus motes of its color rising from the rim.
    const decal = (size, blending, order) => {
      const cv = document.createElement('canvas'); cv.width = cv.height = size;
      const tex = new T.CanvasTexture(cv), geo = new T.PlaneGeometry(2, 2); geo.rotateX(-Math.PI / 2);
      const m = new T.Mesh(geo, new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, blending }));
      m.renderOrder = order; m.userData.canvas = cv; scene.add(m); return m;
    };
    const circleShade = decal(256, T.NormalBlending, 3), circleMesh = decal(256, T.AdditiveBlending, 4), circleRunes = decal(256, T.AdditiveBlending, 4);
    {
      const g = circleRunes.userData.canvas.getContext('2d'); drawRunes(g, 256); circleRunes.material.map.needsUpdate = true;
    }
    const MOTES = 14, moteGeo = new T.BufferGeometry();
    moteGeo.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(MOTES * 3), 3));
    const moteTex = (() => {
      const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'), grd = g.createRadialGradient(16, 16, 0, 16, 16, 16);
      grd.addColorStop(0, 'rgba(255,255,255,1)'); grd.addColorStop(0.35, 'rgba(255,255,255,.6)'); grd.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = grd; g.fillRect(0, 0, 32, 32); return new T.CanvasTexture(c);
    })();
    const circleMotes = new T.Points(moteGeo, new T.PointsMaterial({ map: moteTex, size: 9, transparent: true, depthWrite: false, blending: T.AdditiveBlending }));
    circleMotes.renderOrder = 8; circleMotes.frustumCulled = false; scene.add(circleMotes);
    // The circle's tail: a string of little stars that trail after the blob like ducklings, each one a fixed step
    // behind the one before it (a rope, so no frame time is needed), shrinking and fading toward the end. Looks only.
    const TRAIL = 6, starTex = (() => {
      const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
      g.fillStyle = '#ffffff'; g.shadowColor = '#ffffff'; g.shadowBlur = 8; g.beginPath();
      for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 10 : 22; k ? g.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r) : g.moveTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r); }
      g.closePath(); g.fill(); return new T.CanvasTexture(c);
    })();
    const circleTrail = Array.from({ length: TRAIL }, () => {
      const sp = new T.Sprite(new T.SpriteMaterial({ map: starTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending }));
      sp.renderOrder = 8; sp.userData.at = null; scene.add(sp); return sp;
    });
    const circleParts = [circleShade, circleMesh, circleRunes, circleMotes, ...circleTrail];
    circleParts.forEach(m => { m.visible = false; });

    const TEX = makeTextures();
    const NIGHT_WINDOWS = col('#ffc46b');
    const dummy = new T.Object3D();
    const tmpCol = new T.Color(), tmpAxis = new T.Vector3();
    const tmpDir = new T.Vector3(), tmpRight = new T.Vector3(), tmpUp = new T.Vector3(), tmpFocus = new T.Vector3(); // shadow-camera snapping
    let world = null, group = null, vw = 1, vh = 1;

    function disposeGroup() {
      if (!group) return;
      group.traverse(o => {
        if (o.isInstancedMesh) o.dispose();
        if (o.material) [].concat(o.material).forEach(m => m.dispose());
        if (o.geometry && o.geometry.userData.own) o.geometry.dispose();
      });
      scene.remove(group);
    }

    // Hard things (ground, roads, buildings, roofs) are matte clay; soft things (props, people, animals, guards) stay felt.
    function lambert(color, extra, mode = 'clay') { return felt(new T.MeshLambertMaterial(Object.assign({ color: col(color) }, extra)), mode); }

    // A painted wall's windows and beams (alpha 0.5, tools/buildings/pack.py) keep their own colors; the rest takes the
    // building's. Without this a red house had red glass. The walls we see are always on the shade side, where wood and glass
    // turned the same violet gray: by day (ownGlow) they carry some light of their own.
    const ownGlow = { value: 0 };
    function ownColors(mat) {
      const base = mat.onBeforeCompile, key = mat.customProgramCacheKey();
      mat.customProgramCacheKey = () => key + '-own';
      mat.onBeforeCompile = (sh, gl) => {
        base(sh, gl);
        sh.uniforms.ownGlow = ownGlow;
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float ownGlow;')
          .replace('#include <map_fragment>', `vec4 paintT = texture2D(map, vUv); float paintK = clamp(paintT.a * 2.0 - 1.0, 0.0, 1.0);
          diffuseColor.rgb = paintT.rgb * mix(vec3(1.0), diffuseColor.rgb, paintK);`)
          .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
          if (ownGlow > 0.0) totalEmissiveRadiance = mix(paintT.rgb * ownGlow, totalEmissiveRadiance, paintK);`);
      };
      return mat;
    }

    function build(w) {
      artWarm = false; // a new world: its lights may differ, so the hidden body is compiled again (draw)
      disposeGroup();
      world = w;
      group = new T.Group();
      scene.add(group);
      const { WORLD, CELL, ROAD, waterY, stage } = w;

      const groundGeo = new T.PlaneGeometry(WORLD, waterY); groundGeo.rotateX(-Math.PI / 2); groundGeo.userData.own = true;
      w.groundMat = lambert(stage.ground[0], stage.look && stage.look.deck ? { map: TEX.paint('deck') } : undefined);
      if (w.groundMat.map) for (let i = 0, uv = groundGeo.attributes.uv; i < uv.count; i++) uv.setXY(i, uv.getX(i) * WORLD / 150, uv.getY(i) * waterY / 150); // hull plates, 150 units a tile
      const ground = new T.Mesh(groundGeo, w.groundMat);
      ground.position.set(WORLD / 2, 0, waterY / 2);
      ground.receiveShadow = true;
      ground.userData.ground = true;
      group.add(ground);

      w.waterMat = null;
      if (waterY < WORLD) {
        const wg = new T.PlaneGeometry(WORLD, WORLD - waterY, 1, 1); wg.rotateX(-Math.PI / 2); wg.userData.own = true;
        w.waterMat = felt(new T.MeshPhongMaterial({ color: col(stage.water[0]), shininess: 60, specular: 0x334455 }), 'clay');
        const water = new T.Mesh(wg, w.waterMat);
        water.position.set(WORLD / 2, -1.5, waterY + (WORLD - waterY) / 2);
        water.receiveShadow = true;
        group.add(water);
        const quay = new T.Mesh(unit.box, lambert(stage.theme === 'beach' ? '#ecd9aa' : '#7d7a76')); // sand runs into the sea on the beach
        quay.scale.set(WORLD, 4, 8); quay.position.set(WORLD / 2, -0.5, waterY - 3);
        quay.receiveShadow = true;
        group.add(quay);
      }

      // earthen lanes: no lane paint, no crosswalks, low stone edges. `street` gives a map its own path surface
      // (TestFlight: the later maps all looked like the same gray grid) and drops the city paint with it.
      const street = stage.street || null, alley = !!stage.alley || !!street, snowy = !!(stage.look && stage.look.snow);
      // Day colors of the street (the frame loop restores them after night): a cool mid gray so paint and curbs pop.
      // on a snow map the streets are packed snow, not bare asphalt (TestFlight: "too little snow")
      w.roadDay = street ? street.road : alley ? '#cdb892' : snowy ? '#d9e0e9' : '#9a96a4';
      w.curbDay = street ? street.curb : alley ? '#b8aa90' : snowy ? '#f6f8fb' : '#e6e0d4';
      w.roadMat = lambert(w.roadDay);
      for (let k = 0; k <= WORLD / CELL; k++) {
        const v = new T.Mesh(unit.box, w.roadMat);
        v.scale.set(ROAD, 0.4, waterY - 6); v.position.set(k * CELL, 0.2, (waterY - 6) / 2);
        v.receiveShadow = true; v.userData.ground = true; group.add(v);
        if (k * CELL < waterY - 6) {
          const h = new T.Mesh(unit.box, w.roadMat);
          h.scale.set(WORLD, 0.4, ROAD); h.position.set(WORLD / 2, 0.21, k * CELL);
          h.receiveShadow = true; h.userData.ground = true; group.add(h);
        }
      }

      // Street dressing: lane dashes, crosswalks, curbs and lamps. Not marked as ground and never
      // casting shadows, so the shadow rule (and the QA pixel check) only sees buildings.
      const cells = WORLD / CELL, land = waterY - 40;
      const dashes = [], stripes = [], curbs = [], lamps = [];
      const nearCross = v => Math.abs(v - Math.round(v / CELL) * CELL) < ROAD / 2 + 10;
      for (let k = 0; k <= cells; k++) {
        const c = k * CELL;
        for (let a = 15; a < WORLD; a += 30) {
          if (alley || nearCross(a)) continue;
          if (a < waterY - 12) dashes.push([c, a, 1.6, 12]);
          if (c < waterY - 12) dashes.push([a, c, 12, 1.6]);
        }
        for (let m = 0; m <= cells; m++) {
          const r = m * CELL;
          if (r > land && c > land) continue;
          for (let i = -2; i <= 2 && !alley; i++) {
            const off = ROAD / 2 + 7;
            if (r <= land) { stripes.push([c - off, r + i * 8, 10, 4.5]); stripes.push([c + off, r + i * 8, 10, 4.5]); }
            if (c <= land && r < waterY - 6) { stripes.push([c + i * 8, r - off, 4.5, 10]); stripes.push([c + i * 8, r + off, 4.5, 10]); } // only where a cross street exists: never out on the water
          }
          if (r <= land && c <= land && (k + m) % 2 === 0 && !alley) lamps.push([c + ROAD / 2 + 4, r + ROAD / 2 + 4]); // a Joseon lane has no street lamps
        }
      }
      for (let gy = 0; gy < cells; gy++) for (let gx = 0; gx < cells; gx++) {
        const x0 = gx * CELL + ROAD / 2, y0 = gy * CELL + ROAD / 2, inner = CELL - ROAD;
        if (y0 + inner > land) continue;
        curbs.push([x0 + inner / 2, y0 + 3, inner, 6], [x0 + inner / 2, y0 + inner - 3, inner, 6],
                   [x0 + 3, y0 + inner / 2, 6, inner - 12], [x0 + inner - 3, y0 + inner / 2, 6, inner - 12]);
      }
      const slabs = (list, mat, y, h) => {
        const im = new T.InstancedMesh(unit.box, mat, list.length);
        list.forEach(([x, z, sx, sz], i) => {
          dummy.position.set(x, y, z); dummy.rotation.set(0, 0, 0); dummy.scale.set(sx, h, sz); dummy.updateMatrix();
          im.setMatrixAt(i, dummy.matrix);
        });
        im.receiveShadow = true; group.add(im);
        return im;
      };
      w.paintMat = lambert('#f4efe2');
      w.curbMat = lambert(w.curbDay);
      slabs(dashes, w.paintMat, 0.55, 0.3);
      slabs(stripes, w.paintMat, 0.55, 0.3);
      slabs(curbs, w.curbMat, 0.45, 0.9);
      // Lawns on open lots (inside the curbs) for maps that have them; drawn above the ground, not part of it.
      w.lawnMat = null;
      if (stage.lawn && w.lots.length) {
        w.lawnMat = lambert(stage.lawn);
        slabs(w.lots.filter(([, y0, inner]) => y0 + inner <= land).map(([x0, y0, inner]) => [x0 + inner / 2, y0 + inner / 2, inner - 12, inner - 12]),
          w.lawnMat, 0.35, 0.5);
      }
      // Natural ground for the open-air maps (redesign guide: a place, not a gray grid): flat decals on the open lots
      // and along the shore. Like the lawns they lie above the ground, are not part of it and cast nothing, so the
      // shade rule and the QA pixel check still see buildings only. Each keeps a day and a night color (frame loop).
      w.terrain = [];
      const decal = (day, night) => { const mat = lambert(day); w.terrain.push({ mat, day, night }); return mat; };
      const discs = (list, mat, y, h, geo = unit.disc) => {
        const im = new T.InstancedMesh(geo, mat, list.length);
        list.forEach(([x, z, rx, rz], i) => {
          dummy.position.set(x, y, z); dummy.rotation.set(0, 0, 0); dummy.scale.set(rx, h, rz); dummy.updateMatrix();
          im.setMatrixAt(i, dummy.matrix);
        });
        im.receiveShadow = true; group.add(im);
      };
      const open = w.lots.filter(([, y0, inner]) => y0 + inner <= land), theme = stage.theme;
      const pick = ([x0, y0]) => Math.abs(Math.round(x0 * 7 + y0 * 13)); // a steady number per lot, as for buildings
      const corner = (lot, n, far) => { // a spot in one quarter of the lot (far: the opposite quarter), clear of the centrepiece
        const [x0, y0, inner] = lot, fx = (n % 4 < 2) !== !!far ? 0.28 : 0.72, fy = (n % 3 === 0) !== !!far ? 0.28 : 0.72;
        return [x0 + inner * fx, y0 + inner * fy];
      };
      if (theme === 'farm') { // ploughed fields: soil with rows of greens or wheat; every third lot stays pasture
        const soil = [], greens = [], wheat = [];
        for (const lot of open) {
          const [x0, y0, inner] = lot, n = pick(lot);
          if (n % 3 === 0) continue;
          soil.push([x0 + inner / 2, y0 + inner / 2, inner - 16, inner - 16]);
          for (let a = 15; a <= inner - 15; a += 10)
            (n % 3 === 1 ? greens : wheat).push(n % 2 ? [x0 + inner / 2, y0 + a, inner - 26, 4.6] : [x0 + a, y0 + inner / 2, 4.6, inner - 26]);
        }
        if (soil.length) slabs(soil, decal('#c39a6b', '#3a3350'), 0.3, 0.3);
        if (greens.length) slabs(greens, decal('#7fbb5c', '#2c4a40'), 0.5, 0.5);
        if (wheat.length) slabs(wheat, decal('#ecc95e', '#4c4762'), 0.5, 0.5);
      }
      if (theme === 'desert' || theme === 'beach') { // wind ripples on the sand; in the desert some lots hold a green-rimmed pool
        const ripple = [], rim = [], pool = [];
        for (const lot of open) {
          const [x0, y0, inner] = lot, n = pick(lot);
          for (let i = 0; i < 4; i++) ripple.push([x0 + inner * (0.2 + 0.2 * i), y0 + inner * (0.2 + 0.2 * ((n >> (i * 2)) % 4)), inner * 0.15, 2.6]);
          if (theme === 'desert' && n % 2) {
            const [px, py] = corner(lot, n), r = inner * 0.15;
            rim.push([px, py, r + 5, r * 0.78 + 5]); pool.push([px, py, r, r * 0.78]);
          }
        }
        if (ripple.length) discs(ripple, decal(theme === 'beach' ? '#fbefd0' : '#f8e7c2', '#3a3454'), 0.22, 0.3);
        if (rim.length) { discs(rim, decal('#a9cf78', '#2c4a40'), 0.24, 0.36); discs(pool, decal('#6fcbd8', '#243a5c'), 0.26, 0.44); }
      }
      if (w.springs && w.springs.length) { // hot springs: a ring of grey stones round milky blue-green water
        const rim = w.springs.map(s => [s.x, s.y, s.r + 6, s.r + 6]), pool = w.springs.map(s => [s.x, s.y, s.r, s.r]);
        discs(rim, decal('#b9b2a6', '#4b4868'), 0.66, 0.5); discs(pool, decal('#a8e0d8', '#2d4a5c'), 0.72, 0.5);
      }
      if (theme === 'oasis') { // on each lawn: a pond in a pale stone ring, and a flower bed across from it
        const rim = [], pool = [], pink = [], gold = [];
        for (const lot of open) {
          const n = pick(lot), [px, py] = corner(lot, n), [bx, by] = corner(lot, n, true), r = lot[2] * 0.14;
          rim.push([px, py, r + 4, r * 0.75 + 4]); pool.push([px, py, r, r * 0.75]);
          (n % 2 ? pink : gold).push([bx, by, 10, 10]);
        }
        if (rim.length) { discs(rim, decal('#ece5d6', '#4b4868'), 0.66, 0.4); discs(pool, decal('#7fd1e8', '#243a5c'), 0.7, 0.44); }
        if (pink.length) discs(pink, decal('#ffa3c6', '#5a4672'), 0.66, 0.4);
        if (gold.length) discs(gold, decal('#ffd76a', '#5c5470'), 0.66, 0.4);
      }
      if (theme === 'park' && open.length) { // a round paved plaza in each lot: cream, a pink band, cream again
        const ring = k => open.map(([x0, y0, inner]) => [x0 + inner / 2, y0 + inner / 2, inner * k, inner * k]);
        const cream = decal('#fff6e6', '#4b4868');
        discs(ring(0.37), cream, 0.22, 0.3); discs(ring(0.31), decal('#f6bccb', '#5a4672'), 0.24, 0.34); discs(ring(0.2), cream, 0.26, 0.38);
      }
      if (waterY < WORLD && theme === 'beach') { // the waterline: a band of wet sand, and foam lapping at it
        slabs([[WORLD / 2, waterY - 13, WORLD, 12]], decal('#e2c88f', '#34304e'), 0.17, 0.3);
        const foam = [];
        for (let x = 0, i = 0; x <= WORLD; x += 20, i++) foam.push([x, waterY + 2.5 + (i % 2) * 2.5, 12 + (i % 3) * 3, 5 + (i % 2) * 1.5]);
        discs(foam, decal('#ffffff', '#6a78a8'), -1.3, 0.3);
      }
      if (waterY < WORLD && theme === 'harbor') { // the quay's edge: a yellow safety line and mooring bollards
        slabs([[WORLD / 2, waterY - 0.8, WORLD, 2.4]], decal('#f2c14e', '#5c5470'), 1.6, 0.3);
        const posts = [];
        for (let x = 18; x < WORLD; x += 36) posts.push([x, waterY - 3.4, 2.1, 2.1]);
        const iron = decal('#3d3b4a', '#23223c');
        discs(posts, iron, 3.6, 4.2, unit.cyl); discs(posts.map(([x, z]) => [x, z, 3, 3]), iron, 6.1, 1.2, unit.cyl);
      }
      const poleMat = lambert('#3d3b4a');
      w.lampMat = new T.MeshBasicMaterial({ color: col('#d8d4c8') });
      w.haloMat = new T.MeshBasicMaterial({ color: col('#ffb84d'), transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending });
      const lampParts = [[unit.cyl, poleMat, 13, [1.2, 26, 1.2]], [unit.sphere, w.lampMat, 27, [3.2, 3.2, 3.2]], [unit.sphere, w.haloMat, 27, [12, 12, 12]]];
      for (const [geo, mat, y, sc] of lampParts) {
        const im = new T.InstancedMesh(geo, mat, lamps.length);
        lamps.forEach(([x, z], i) => {
          dummy.position.set(x, y, z); dummy.rotation.set(0, 0, 0); dummy.scale.set(...sc); dummy.updateMatrix();
          im.setMatrixAt(i, dummy.matrix);
        });
        if (mat === w.haloMat) im.renderOrder = 2;
        group.add(im);
      }

      // Buildings cast the only shadows in the scene, matching the game rule.
      // Walls get a lighter, self-lit tone so a camera-facing wall never reads as a ground shadow.
      // Windows come from a texture; at night the emissive map swaps to lit windows (no shader change).
      const mats = {};
      w.wallMats = []; w.rideCars = [];
      const AWNINGS = ['#ff7575', '#ffd166', '#7fd1e8', '#8fd694'], awnMats = {}, awnTrim = lambert('#fff6e6');
      // The theme's look: which wall texture, and what color the walls take (default: the roof color lightened).
      const look = w.stage.look || {};
      const WALL_BASE = { glass: '#cfe3f5', brick: '#b86a4e', adobe: '#e9d3a8', hanok: '#f3e7cf', concrete: '#b9b7b0', module: '#f1f3fa' };
      const wallKindOf = b => b.ride ? 'corrugated' : b.plain && !look.wall ? 'planks' : look.wall === 'windows' && look.roof === 'gable' && b.h < 60 ? 'shop' : look.wall || 'windows'; // a town's low houses are shops
      const massMats = {}; let groveBed = null;
      for (const b of w.buildings) {
        if (b.wall) continue; // courtyard walls are instanced below
        const hash0 = Math.abs(Math.round(b.x * 7 + b.y * 13));
        // A grove in place of the building (tester, 2026-12-17: houses on every map, even a beach, felt wrong): giants of the place
        // stand close together on a low bed the size of the footprint. The unseen box is still the shade, as the rule has it.
        if (look.grove && !b.crane && !b.ride && !(look.huts && (hash0 % 100) / 100 < look.huts)) {
          const mesh = new T.Mesh(unit.box, SHADOW_ONLY); mesh.castShadow = true;
          const bed = new T.Mesh(bedGeometry(b.w, b.d), groveBed || (groveBed = lambert(look.bed))); // takes no shadow: the unseen box over it would blacken it
          bed.position.y = -0.5 + 1.2 / b.h; mesh.add(bed);
          const size = Math.min(b.w * 1.12, Math.max(62, b.h * 1.15)), cols = Math.max(1, Math.round(b.w / size)), rows = Math.max(1, Math.round(b.d / (size * 0.55)));
          for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) {
            const n = hash0 + i * 7 + j * 13, kind = look.grove[(i + j + hash0) % look.grove.length], tall = size * (0.9 + (n * 37 % 21) / 100);
            const fig = new T.Mesh(groveGeo, objMat(kind, GIANTS.has(kind) ? `img/bld/big_${kind}.webp` : undefined)), full = tall * (GIANTS.has(kind) ? 1 : OBJ_ART[kind]) / OBJ_FULL;
            fig.scale.set(full / b.w, full / b.h, 1 / b.d);
            fig.position.set((j + 0.5) / cols - 0.5 + ((n * 53 % 17) / 17 - 0.5) * 0.12, -0.5 + 2 / b.h, 0.46 - (rows === 1 ? 0.3 : i / rows * 0.92));
            mesh.add(fig);
          }
          group.add(mesh); b.mesh = mesh; b.mass = true;
          placeBuilding(b, b.x + b.w / 2, b.y + b.d / 2, 1, 0);
          continue;
        }
        // a mass in place of the building (see massGeometry); `huts` keeps that share as buildings (an Antarctic station's huts)
        if (look.mass && !b.crane && !b.ride && !(look.huts && (hash0 % 100) / 100 < look.huts)) {
          const cols = MASS_COLORS[look.mass] || MASS_COLORS.rock, c = cols[hash0 % cols.length];
          const m = massMats[c] || (massMats[c] = lambert(c, { flatShading: true }));
          const mesh = new T.Mesh(massGeometry(hash0 % 997), m);
          // The shadow on the ground is cast by an unseen box the building's size, not by the mound: the rule's shade is that
          // box, and a mound's lower, rounder top threw a shorter shadow under a low sun (rings showed on sunlit ground).
          mesh.castShadow = false; mesh.receiveShadow = true;
          const caster = new T.Mesh(unit.box, SHADOW_ONLY); caster.castShadow = true; mesh.add(caster);
          // two or three loose rocks (or chunks of ice) at the foot break the outline; drawn only, they cast nothing
          for (let k = 0; k < 2 + hash0 % 2; k++) {
            const sz = 6 + (hash0 >> (k + 1)) % 7, a = (hash0 % 360) * 0.0174 + k * 2.3;
            const rock = new T.Mesh(unit.sphere, m);
            rock.scale.set(sz / b.w, sz * 0.7 / b.h, sz / b.d);
            rock.position.set(Math.cos(a) * 0.52, -0.5 + sz * 0.25 / b.h, Math.sin(a) * 0.52);
            rock.receiveShadow = true; mesh.add(rock);
          }
          group.add(mesh); b.mesh = mesh; b.mass = true;
          placeBuilding(b, b.x + b.w / 2, b.y + b.d / 2, 1, 0);
          continue;
        }
        const kind = wallKindOf(b);
        const key = b.crane ? 'crane' : b.roof + '/' + kind;
        if (!mats[key]) {
          // walls take more of the roof's color than before: saturated blocks, each building its own hue
          const wallCol = WALL_BASE[kind] ? col(WALL_BASE[kind]).lerp(col(b.roof), kind === 'glass' ? 0.3 : 0.3)
            : col(b.roof).lerp(col('#ffffff'), kind === 'pastel' ? 0.4 : 0.25);
          const glow = wallCol.clone().multiplyScalar(0.42);
          const map = b.crane ? null : TEX.paint(kind);
          const wall = b.crane ? lambert(wallCol, { emissive: glow }) : lambert(wallCol, { map, emissive: glow, emissiveMap: map });
          if (map) ownColors(wall);
          wall.userData.day = glow; wall.userData.night = b.crane || kind === 'corrugated' ? TEX.dark : TEX.paint('lit_' + kind); // sheet metal has no windows
          if (!b.crane) w.wallMats.push(wall);
          // clay, never knit: knit stitches over the roof's own lines made a fine checker that crawled as the camera moved
          // (tester, build 69: "every map's roofs flicker")
          const roof = lambert(b.roof, b.crane ? {} : { map: TEX.paint(look.deck ? 'hull' : 'roof') });
          // Cranes use the shared six-face box (+x -x +y -y +z -z); other buildings their own two-group box.
          mats[key] = { roof, faces: b.crane ? [wall, wall, roof, wall, wall, wall] : [wall, roof] };
        }
        const hash = Math.abs(Math.round(b.x * 7 + b.y * 13));
        const mesh = new T.Mesh(b.crane ? unit.box : buildingGeometry(b, (hash % 4) / 4), mats[key].faces);
        mesh.castShadow = true; mesh.receiveShadow = true;
        group.add(mesh);
        b.mesh = mesh;
        if (b.crane) { // boom over the water; drawn but casts no gameplay shadow
          const boom = new T.Mesh(unit.box, lambert('#e0a92e'));
          boom.scale.set(6 / 18, 6 / b.h, 90 / 18);
          boom.position.set(0, 0.5 - 3 / b.h, 0.5 + 45 / 18);
          mesh.add(boom);
        } else if (b.ride === 'drop') { // a drop tower (park): a ring of seats that rises and drops along the box, and a lit crown
          // The box is the shade, as for every tower; the ring and crown are wider than it but cast nothing, like a crane's boom.
          const ring = new T.Mesh(unit.cyl, lambert('#ffd25c', { emissive: col('#ffd25c').multiplyScalar(0.3) }));
          ring.scale.set(17 / b.w, 7 / b.h, 17 / b.d);
          const crown = new T.Mesh(unit.cone, lambert('#ff7aa8'));
          crown.scale.set(14 / b.w, 16 / b.h, 14 / b.d); crown.position.y = 0.5 + 8 / b.h;
          mesh.add(ring, crown);
          w.rideCars.push({ ring, b, phase: (hash % 17) / 17 });
        } else { // one or two rooftop units; they cast no shadow, so the rule stays buildings-only
          // A flat top gets a raised rim and a round water tank too, so it reads as a roof, not the top of a block
          // (tester, build 53: everything looks like blocks). The wall box itself is the shade rule and stays as it is.
          const flat = !ROOFS[look.roof] || (look.roof === 'gable' && b.h > (look.gableMax || 80));
          if (flat) {
            if (!mats[key].rim) mats[key].rim = lambert(col(b.roof).lerp(col('#ffffff'), 0.35));
            const rim = new T.Mesh(parapetGeometry(b.w, b.d), mats[key].rim);
            rim.scale.set(1 / b.w, 1 / b.h, 1 / b.d); rim.position.y = 0.5;
            rim.receiveShadow = true;
            mesh.add(rim);
          }
          // Painted (tools/cars/pack.py), facing us like everything else; a sloped roof carries none.
          for (let k = 0; flat && k <= hash % 2; k++) {
            const units = look.units || ['fan', 'garden', 'solar'], kind = k === 0 && hash % 3 === 0 && !look.units ? 'tank' : units[((hash >> 5) + k) % units.length], wide = Math.min(b.w * 0.36, 20 + (hash >> (k + 2)) % 7);
            const prop = new T.Mesh(objGeo, objMat('up_' + kind, kind === 'radiodish' ? 'img/obj/radiodish.png' : `img/bld/up_${kind}.webp`));
            prop.scale.set(wide / b.w, wide / b.h, 1 / b.d); prop.frustumCulled = false;
            prop.position.set(hash % 2 ? (k ? 0.2 : -0.2) : (((hash >> 3) % 5) - 2) * 0.1, 0.5, 0.1 + ((hash >> (k * 3 + 4)) % 4) * 0.08);
            mesh.add(prop);
          }
        }
        if (look.awning && !b.crane && b.h >= 18) { // a shop awning over the wall that faces the camera, with a pale valance; drawn, casting nothing
          const c = AWNINGS[hash % AWNINGS.length], am = awnMats[c] || (awnMats[c] = lambert(c));
          const top = new T.Mesh(unit.box, am), val = new T.Mesh(unit.box, awnTrim);
          top.scale.set(0.86, 1.4 / b.h, 6 / b.d); top.position.set(0, -0.5 + 12.5 / b.h, 0.5 + 3 / b.d);
          val.scale.set(0.86, 2.6 / b.h, 0.8 / b.d); val.position.set(0, -0.5 + 11.2 / b.h, 0.5 + 6 / b.d);
          top.receiveShadow = val.receiveShadow = true;
          mesh.add(top, val);
        }
        placeBuilding(b, b.x + b.w / 2, b.y + b.d / 2, 1, 0);
      }
      w.roofMats = Object.values(mats).map(m => m.roof);

      // Courtyard walls (hanok): thin 'buildings' drawn as one instanced mud wall plus a tile cap. The wall casts
      // real shadows, so the rule, the shadow map, the bounce and the swallow all see the same thing.
      w.wallIM = w.capIM = null;
      const walls = w.buildings.filter(b => b.wall);
      if (walls.length) {
        const im = new T.InstancedMesh(unit.box, lambert('#e3d5b8'), walls.length), cim = new T.InstancedMesh(unit.box, lambert('#5a5e6a'), walls.length);
        im.castShadow = im.receiveShadow = cim.receiveShadow = true; im.frustumCulled = cim.frustumCulled = false;
        walls.forEach((b, i) => { b.wallIM = im; b.capIM = cim; b.wallIdx = i; placeBuilding(b, b.x + b.w / 2, b.y + b.d / 2, 1, 0); });
        group.add(im, cim); w.wallIM = im; w.capIM = cim;
      }

      // Shaped roofs (gable / hip): one instanced mesh for the whole map, colored per building, no gameplay shadow
      // (the rule and the shadow map use the wall box only). placeBuilding keeps each instance over its building.
      w.roofIM = null;
      const roofed = w.buildings.filter(b => !b.crane && !b.wall && !b.mass); // a mass has no roof
      if (ROOFS[look.roof] && roofed.length) {
        const list = roofed;
        const roofMat = lambert('#ffffff', { map: TEX.paint(look.snow ? 'snowroof' : look.roof === 'gable' ? 'shingles' : 'tiles') }); // clay, as above
        const capMat = lambert('#e6e4e0'); // pale ridge cap, hip lines and eave edges of a hanok roof; the second geometry group
        const im = new T.InstancedMesh(ROOFS[look.roof], look.roof === 'hanok' ? [roofMat, capMat] : roofMat, list.length);
        im.receiveShadow = true; im.frustumCulled = false;
        list.forEach((b, i) => { b.roofIM = im; b.roofIdx = i; im.setColorAt(i, look.snow ? col('#dde4ee').lerp(col(b.roof), 0.12) : col(b.roof)); });
        im.instanceColor.needsUpdate = true;
        group.add(im); w.roofIM = im; w.roofMats.push(roofMat);
        if (look.base) { // a stone platform under each building (기단), a shade lighter than the ground
          const bim = new T.InstancedMesh(unit.box, lambert('#cfc6b6'), list.length);
          bim.receiveShadow = true; bim.frustumCulled = false;
          list.forEach((b, i) => { b.baseIM = bim; b.baseIdx = i; });
          group.add(bim);
        }
        for (const b of list) placeBuilding(b, b.x + b.w / 2, b.y + b.d / 2, 1, 0);
      }

      // Small objects: one InstancedMesh per (look, part); `look` draws an object as another kind (a bather in a spring).
      const byType = {};
      for (const o of w.objects) (byType[o.look || o.type] = byType[o.look || o.type] || []).push(o);
      w.instanced = [];
      for (const [type, list] of Object.entries(byType)) {
        const painted = objPart(type);
        for (const part of painted ? [painted] : PARTS[type]) {
          const c = part.color === 'inst' ? '#ffffff' : part.color;
          const mat = part.sprite ? objMat(type) : part.tex ? new T.MeshBasicMaterial({ map: signTex(part.tex) }) : part.glow ? new T.MeshBasicMaterial({ color: col(c) }) : lambert(c, undefined, part.geo === 'blob' || undefined); // round crowns are yarn balls, the rest felt
          const im = new T.InstancedMesh(part.sprite ? objGeo : low[part.geo], mat, list.length);
          im.receiveShadow = !part.sprite; if (part.sprite) im.frustumCulled = false;
          if (CASTERS[type] && CASTERS[type].includes(PARTS[type].indexOf(part))) im.castShadow = true; // shades the ground, as the rule says
          // Every part gets an instance color up front (white = the material's own color), so turning an object
          // golden later is just a color write, never a shader recompile.
          list.forEach((o, i) => im.setColorAt(i, tmpCol.set(part.color === 'inst' ? o.color : '#ffffff')));
          im.instanceColor.needsUpdate = true;
          group.add(im);
          if (!part.tex && !part.glow && !part.sprite && quality < 2) { // the ink line, except on signs, lamps, paintings and the lowest quality
            const ink = new T.InstancedMesh(low[part.geo], inkMat, list.length);
            ink.instanceMatrix = im.instanceMatrix; ink.frustumCulled = false; ink.renderOrder = -1; im.userData.ink = ink;
            group.add(ink);
          }
          w.instanced.push({ im, part, list, hidden: new Uint8Array(list.length) });
        }
      }
      for (const o of w.objects) o.dirty = true;

    // Region bosses (stages.js BOSSES), one figure per map, about 26 tall like a guard and facing +x (the beam side).
    // M(geo, color, scale, position, glow?, rotation?) adds a part; glow parts ignore lighting (lamps, eyes).
    function bossMesh(kind, color) {
      const g = new T.Group();
      const M = (geo, c, sc, pos, glow, rot) => {
        const m = new T.Mesh(unit[geo], glow ? new T.MeshBasicMaterial({ color: c }) : lambert(c, undefined, undefined));
        m.scale.set(sc[0], sc[1], sc[2]); m.position.set(pos[0], pos[1], pos[2]); if (rot) m.rotation.set(rot[0], rot[1], rot[2]);
        m.receiveShadow = !glow; g.add(m); return m;
      };
      const eyes = (c, x, y, z, r = 1.2) => { M('sphere', c, [r, r, r], [x, y, z], true); M('sphere', c, [r, r, r], [x, y, -z], true); };
      const DARK = '#1b1b24', SKIN = '#f6d2b0';
      switch (kind) {
        case 'robot': // boxy patrol robot: headlight chest, antenna, cyan eyes
          M('box', '#2b3444', [3, 6, 3], [0, 3, 2.6]); M('box', '#2b3444', [3, 6, 3], [0, 3, -2.6]);
          M('box', color, [9, 13, 8], [0, 12.5, 0]); M('box', '#55688c', [7, 6, 7], [0, 22, 0]);
          M('box', '#ffd23f', [1.5, 2.4, 4], [4.7, 12.5, 0], true); M('cyl', '#9aa7bd', [0.5, 4, 0.5], [0, 27, 0]); M('sphere', '#ff5e3a', [1, 1, 1], [0, 29.2, 0], true);
          M('box', '#2b3444', [2.4, 8, 2.4], [1, 12, 5.6]); M('box', '#2b3444', [2.4, 8, 2.4], [1, 12, -5.6]);
          eyes('#7debff', 3.6, 23, 1.9); break;
        case 'gardenking': // the city garden's giant gardener (was a lamp genie: a desert idea, and too like a film's): straw hat,
          // green apron over a work shirt, a big watering can held out front whose spray of mist is the lamp
          M('cyl', '#5a4a3a', [2.4, 6, 2.4], [0, 4, 2.4]); M('cyl', '#5a4a3a', [2.4, 6, 2.4], [0, 4, -2.4]); // trousers
          M('capsule', '#d9c9a0', [4.6, 2.6, 4.6], [0, 15, 0]); M('box', color, [1, 9, 7], [4.4, 13, 0]); // shirt, apron
          M('sphere', SKIN, [4.4, 4.4, 4.4], [0, 25, 0]); M('cyl', '#d9c08a', [8.5, 0.6, 8.5], [0, 28.6, 0]); M('cyl', '#d9c08a', [3.6, 2.6, 3.6], [0, 30.2, 0]); M('cyl', '#c0392b', [3.7, 0.7, 3.7], [0, 29.3, 0]);
          M('capsule', '#d9c9a0', [1.3, 1.8, 1.3], [3.5, 16, -5], false, [0, 0, -1.1]);
          M('cyl', '#3f8f4f', [2.6, 4, 2.6], [9.5, 15, -5]); M('cyl', '#3f8f4f', [0.6, 6, 0.6], [13, 17, -5], false, [0, 0, -1.0]); M('cyl', '#bfe8ff', [1.4, 0.6, 1.4], [15.6, 18.8, -5], true, [0, 0, -1.0]); // watering can and rose
          eyes('#2a1a50', 3.9, 25.5, 1.6, 0.8); break;
        case 'dokkaebi': // a Korean dokkaebi, not a Japanese oni (tester: "고증"): no red skin, tusks or tiger-skin loincloth, and one
          // stubby horn at most. Shaggy hair and beard, a hemp shirt and short 잠방이 tied with a straw rope, a smooth wooden
          // 방망이 raised for "금 나와라 뚝딱", a wide toothy grin, and blue 도깨비불 floating round him.
          M('cyl', '#cbb994', [2.4, 5, 2.4], [0, 4, 2.6]); M('cyl', '#cbb994', [2.4, 5, 2.4], [0, 4, -2.6]); // 잠방이 legs
          M('capsule', '#3f5a7a', [5.2, 2.4, 5.2], [0, 13.5, 0]); M('cyl', '#b08d3a', [5.6, 0.9, 5.6], [0, 9.6, 0]); // shirt, straw-rope belt
          M('sphere', color, [5.2, 5, 5.2], [0, 24.5, 0]); // head
          M('sphere', '#2a2420', [4.4, 2.2, 4.6], [-0.8, 28.6, 0]); M('sphere', '#2a2420', [2.2, 2.6, 2], [-0.6, 25.5, 4.6]); M('sphere', '#2a2420', [2.2, 2.6, 2], [-0.6, 25.5, -4.6]); // shaggy hair
          M('sphere', '#2a2420', [2.6, 2.6, 3.8], [3.4, 20.2, 0]); // beard
          M('cone', '#d9c9a0', [1, 2.2, 1], [0.4, 31.6, 0]); // one blunt horn
          M('box', '#ffffff', [0.8, 1, 4.2], [4.9, 22.6, 0]); M('box', '#2a2420', [0.9, 0.25, 4.2], [4.95, 22.6, 0]); // grin and teeth
          eyes('#ffffff', 4.3, 26, 1.9, 1.3); eyes('#1b1b24', 5.4, 26, 1.9, 0.6);
          M('capsule', '#3f5a7a', [1.3, 1.8, 1.3], [1, 19, -5.6], false, [0.9, 0, 0]); // raised arm
          M('cyl', '#8a5a2a', [0.9, 5, 0.9], [1, 26, -7.6], false, [0.35, 0, 0]); M('sphere', '#8a5a2a', [2.3, 3.6, 2.3], [1, 30.5, -9], false, [0.35, 0, 0]); // 방망이
          M('sphere', '#7fd6ff', [1.5, 1.5, 1.5], [6, 31, 7], true); M('sphere', '#a8f0ff', [1.1, 1.1, 1.1], [-4, 34, 6], true); M('sphere', '#7fd6ff', [1.3, 1.3, 1.3], [5, 16, 8.5], true); // 도깨비불
          break;
        case 'tiger': // orange teacher with stripes, round glasses and a flashlight
          M('capsule', color, [4.5, 2.6, 4.5], [0, 15, 0]); M('box', DARK, [4.6, 1, 9.4], [0.3, 17.5, 0]); M('box', DARK, [4.6, 1, 9.4], [0.3, 13.5, 0]);
          M('sphere', color, [4.8, 4.8, 4.8], [0, 25, 0]); M('sphere', '#ffffff', [2.2, 1.8, 2.6], [3.6, 23.6, 0]);
          M('cone', color, [1.4, 2.4, 1.4], [0, 30, 3]); M('cone', color, [1.4, 2.4, 1.4], [0, 30, -3]);
          M('cyl', DARK, [1.9, 0.5, 1.9], [4.4, 26, 1.9], false, [0, 0, Math.PI / 2]); M('cyl', DARK, [1.9, 0.5, 1.9], [4.4, 26, -1.9], false, [0, 0, Math.PI / 2]);
          M('cyl', DARK, [1.2, 7, 1.2], [8, 14, -5], false, [0, 0, Math.PI / 2]); M('cyl', '#fff3b0', [1.8, 1.5, 1.8], [12, 14, -5], true, [0, 0, Math.PI / 2]);
          eyes('#ffffff', 4.2, 26, 1.9, 0.9); break;
        case 'snowman': // three snowballs, top hat, red glowing eyes, a jagged coal grin, stick arms, a lantern
          M('sphere', color, [7, 7, 7], [0, 6.5, 0]); M('sphere', color, [5.2, 5.2, 5.2], [0, 16.5, 0]); M('sphere', color, [4, 4, 4], [0, 24.5, 0]);
          M('cyl', DARK, [3, 5, 3], [0, 30, 0]); M('cyl', DARK, [5, 0.6, 5], [0, 27.8, 0]);
          M('cone', '#f28c28', [0.8, 3.5, 0.8], [5, 24, 0], false, [0, 0, -Math.PI / 2]);
          for (const [z, y] of [[-2.2, 22.6], [-1.1, 22], [0, 22.4], [1.1, 22], [2.2, 22.6]]) M('box', DARK, [0.8, 1, 0.8], [3.7, y, z]);
          M('box', '#6b4a2b', [10, 0.8, 0.8], [5, 18, 4], false, [0, 0.5, 0]); M('box', '#6b4a2b', [10, 0.8, 0.8], [5, 18, -4], false, [0, -0.5, 0]);
          M('box', '#ffd23f', [2.4, 3, 2.4], [9.4, 16, 6.5], true);
          eyes('#ff3b3b', 3.5, 25.5, 1.5, 1.1); break;
        case 'jangseung': // a carved wooden post: bulging glowing eyes, big nose, grinning teeth, a hat band
          M('cyl', color, [5.5, 26, 5.5], [0, 13, 0]); M('cyl', '#5a3a1a', [6.2, 3, 6.2], [0, 27.5, 0]); M('cyl', '#2b1a0a', [5.7, 1.2, 5.7], [0, 20.5, 0]);
          M('box', '#6b4a2b', [2.6, 3.5, 2], [5.5, 17, 0]);
          for (const z of [-2.4, -0.8, 0.8, 2.4]) M('box', '#fff3d6', [1, 2.2, 1.2], [5.2, 13, z]);
          M('box', '#6b4a2b', [2, 0.8, 7], [5, 15, 0]); M('box', '#6b4a2b', [2, 0.8, 7], [5, 11.6, 0]);
          eyes('#ffd23f', 5.2, 23, 2.4, 1.6); break;
        case 'signal': // a walking traffic light: housing on a pole, three lamps (red lit), arms and legs
          M('box', '#444c55', [3, 7, 3], [0, 3.5, 2.6]); M('box', '#444c55', [3, 7, 3], [0, 3.5, -2.6]);
          M('cyl', '#444c55', [1.6, 8, 1.6], [0, 11, 0]); M('box', color, [6, 15, 6], [0, 22.5, 0]);
          M('sphere', '#ff3b3b', [1.9, 1.9, 1.9], [3.2, 27, 0], true); M('sphere', '#5a4a1a', [1.9, 1.9, 1.9], [3.2, 22.5, 0]); M('sphere', '#1f4a2a', [1.9, 1.9, 1.9], [3.2, 18, 0]);
          M('box', '#444c55', [2, 9, 2], [1, 18, 5]); M('box', '#444c55', [2, 9, 2], [1, 18, -5]); break;
        case 'mascot': // a foam-headed plush mascot with a jersey number, holding a stadium light
          M('sphere', color, [7, 7, 7], [0, 8, 0]); M('box', '#ffffff', [1.2, 5, 4], [6.2, 9, 0]);
          M('sphere', '#ffd23f', [6, 6, 6], [0, 21, 0]); M('sphere', '#ffd23f', [2.4, 2.4, 2.4], [0, 27, 4.5]); M('sphere', '#ffd23f', [2.4, 2.4, 2.4], [0, 27, -4.5]);
          M('sphere', '#ffffff', [3, 2.4, 3.6], [4.5, 19.5, 0]); M('sphere', DARK, [1.2, 1.2, 1.2], [6.8, 19.8, 0]);
          M('cyl', '#444c55', [1, 8, 1], [7, 12, -7], false, [0, 0, Math.PI / 2]); M('box', '#fff3b0', [2, 4, 4], [11.5, 12, -7], true);
          eyes('#ffffff', 5, 22.5, 2.2, 1.3); eyes(DARK, 6, 22.5, 2.2, 0.6); break;
        case 'lighthouse': // a small lighthouse on legs: white tower, red band, lamp head, cross arms
          M('cyl', '#ddd6c8', [2.2, 6, 2.2], [0, 3, 3]); M('cyl', '#ddd6c8', [2.2, 6, 2.2], [0, 3, -3]);
          M('cyl', color, [6, 20, 6], [0, 16, 0]); M('cyl', '#d9534f', [6.3, 4, 6.3], [0, 14, 0]); M('cyl', '#d9534f', [6.3, 1.5, 6.3], [0, 24, 0]);
          M('cyl', '#444c55', [5, 1.2, 5], [0, 26.5, 0]); M('sphere', '#fff3b0', [4, 4, 4], [0, 29.5, 0], true); M('cone', '#d9534f', [4.6, 3, 4.6], [0, 33.5, 0]);
          M('box', DARK, [1, 1.2, 2.4], [5.6, 20, 1.8], false, [0.4, 0, 0]); M('box', DARK, [1, 1.2, 2.4], [5.6, 20, -1.8], false, [-0.4, 0, 0]);
          M('box', '#ddd6c8', [2, 9, 2], [1, 15, 7]); M('box', '#ddd6c8', [2, 9, 2], [1, 15, -7]); break;
        case 'crane': // a crane on tracks: yellow body, dark cab with lit glass, a long boom with a hook, a warning light
          M('box', '#2b2b2b', [12, 4, 3.5], [0, 2, 5]); M('box', '#2b2b2b', [12, 4, 3.5], [0, 2, -5]);
          M('box', color, [9, 10, 9], [0, 9, 0]); M('box', '#2c3e50', [7, 7, 7], [1, 17.5, 0]); M('box', '#9fd0ff', [0.6, 4, 5], [4.6, 18, 0], true);
          M('box', color, [20, 2, 2], [8, 24, -2], false, [0, 0, 0.35]); M('cyl', '#444c55', [0.4, 6, 0.4], [16.5, 24, -2]); M('box', '#444c55', [1.6, 1.6, 1.6], [16.5, 20.5, -2]);
          M('sphere', '#ff5e3a', [1.3, 1.3, 1.3], [0, 22, 0], true); break;
        case 'clown': // white suit, red nose, orange hair, cone hat, big shoes, a balloon on a string, a flashlight
          M('box', '#ff3b3b', [6, 2, 3.5], [1.5, 1, 3]); M('box', '#ff3b3b', [6, 2, 3.5], [1.5, 1, -3]);
          M('capsule', color, [4.6, 2.6, 4.6], [0, 15, 0]); M('sphere', '#ff3b3b', [1.3, 1.3, 1.3], [0, 18, 0]); M('sphere', '#2a7fff', [1.3, 1.3, 1.3], [0, 14, 0]);
          M('sphere', SKIN, [4.6, 4.6, 4.6], [0, 25, 0]); M('sphere', '#ff3b3b', [1.6, 1.6, 1.6], [4.4, 25, 0], true);
          M('sphere', '#ff7a00', [2.4, 2.4, 2.4], [0, 26, 4.6]); M('sphere', '#ff7a00', [2.4, 2.4, 2.4], [0, 26, -4.6]);
          M('cone', '#2a7fff', [2.6, 5, 2.6], [0, 31.5, 0]); M('sphere', '#ffd23f', [1, 1, 1], [0, 34.3, 0]);
          M('cyl', '#ffffff', [0.15, 14, 0.15], [-3, 25, 6]); M('sphere', '#ff4fd8', [3.2, 3.8, 3.2], [-3, 35, 6]);
          M('cyl', DARK, [1.2, 7, 1.2], [8, 14, -5], false, [0, 0, Math.PI / 2]); M('cyl', '#fff3b0', [1.8, 1.5, 1.8], [12, 14, -5], true, [0, 0, Math.PI / 2]);
          eyes(DARK, 4, 26.2, 1.8, 0.8); break;
        case 'crab': // a wide flat crab: eye stalks with glowing eyes, two claws out front, six legs
          M('sphere', color, [9, 5, 7.5], [0, 6, 0]);
          M('cyl', color, [0.7, 6, 0.7], [4, 12, 2.5]); M('cyl', color, [0.7, 6, 0.7], [4, 12, -2.5]); eyes('#ff3b3b', 4, 15.5, 2.5, 1.4);
          M('sphere', color, [3.5, 3, 3], [9, 6, 6]); M('box', color, [5, 1.6, 2], [12.5, 7, 6], false, [0, 0, 0.3]); M('box', color, [5, 1.6, 2], [12.5, 5, 6], false, [0, 0, -0.3]);
          M('sphere', color, [3.5, 3, 3], [9, 6, -6]); M('box', color, [5, 1.6, 2], [12.5, 7, -6], false, [0, 0, 0.3]); M('box', color, [5, 1.6, 2], [12.5, 5, -6], false, [0, 0, -0.3]);
          for (const x of [-4, 0, 4]) for (const sgn of [1, -1]) M('box', color, [1.2, 1.2, 8], [x, 3, sgn * 9], false, [sgn * 0.5, 0, 0]);
          break;
        case 'mummy': // bandaged walker: stripes of darker wrap, one burning eye, arms out, a torch
          M('capsule', color, [4.4, 2.6, 4.4], [0, 15, 0]); M('sphere', color, [4.6, 4.6, 4.6], [0, 25, 0]);
          for (const y of [11, 14.5, 18, 23.5, 26.8]) M('box', '#cbbf9f', [4.8, 0.9, 9.4], [0.2, y, 0], false, [0, 0, 0.12]);
          M('sphere', '#ff5e3a', [1.4, 1.4, 1.4], [3.9, 25.5, 1.6], true); M('box', DARK, [1.5, 1.2, 1.2], [4, 25.5, -1.6]);
          M('capsule', color, [1.3, 1.8, 1.3], [5, 17, 3.6], false, [0, 0, -1.4]); M('capsule', color, [1.3, 1.8, 1.3], [5, 17, -3.6], false, [0, 0, -1.4]);
          M('cyl', '#6b4a2b', [0.7, 7, 0.7], [9, 20, -3.6]); M('sphere', '#ffb020', [2, 2.6, 2], [9, 24.5, -3.6], true); break;
        case 'scarecrow': // a straw man off its pole: crossbar arms, burlap head, button eyes, a straw hat, a lantern
          M('cyl', '#6b4a2b', [1.2, 9, 1.2], [0, 4.5, 0]); M('box', color, [6, 12, 5], [0, 15, 0]); M('box', '#7a4a8f', [6.4, 5, 5.4], [0, 13, 0]);
          M('box', '#6b4a2b', [1.4, 1.4, 22], [0, 19, 0]); M('box', color, [2.4, 2.4, 5], [0, 19, 9]); M('box', color, [2.4, 2.4, 5], [0, 19, -9]);
          M('sphere', '#c9a86a', [4.2, 4.6, 4.2], [0, 25, 0]); M('box', DARK, [0.8, 0.8, 4], [3.9, 23.2, 0]);
          M('cyl', '#b08d3a', [7, 0.6, 7], [0, 28.8, 0]); M('cone', '#b08d3a', [4, 4, 4], [0, 31, 0]);
          M('box', '#ffd23f', [2, 2.6, 2], [3, 15.5, 11], true); eyes('#ffd23f', 3.8, 26, 1.6, 0.9); break;
        case 'polarking': // the Arctic's giant polar bear, a miner's lamp strapped to its head
          M('cyl', color, [2.6, 7, 2.6], [3, 3.5, 3]); M('cyl', color, [2.6, 7, 2.6], [3, 3.5, -3]); M('cyl', color, [2.6, 7, 2.6], [-4, 3.5, 3]); M('cyl', color, [2.6, 7, 2.6], [-4, 3.5, -3]);
          M('sphere', color, [9, 6, 6], [0, 10, 0]); M('sphere', color, [4.4, 4.2, 4.2], [8, 14, 0]); M('sphere', color, [2.2, 1.8, 2], [11.5, 13, 0]); M('sphere', DARK, [0.8, 0.7, 0.8], [13.5, 13.4, 0]);
          M('sphere', color, [1.3, 1.3, 1], [7, 18, 2.8]); M('sphere', color, [1.3, 1.3, 1], [7, 18, -2.8]);
          M('cyl', '#3a3a44', [4.5, 0.8, 4.5], [8, 17.3, 0]); M('cyl', '#ffe08a', [1, 0.6, 1], [11.6, 17.4, 0], true, [0, 0, Math.PI / 2]);
          eyes(DARK, 11, 15.5, 1.7, 0.6); break;
        case 'emperorking': // the Antarctic station's giant emperor penguin with a head torch
          M('sphere', color, [6.5, 12, 6.5], [0, 12, 0]); M('sphere', '#f6f2e6', [4.6, 10, 4], [2.6, 11.5, 0]); M('sphere', color, [4.6, 4.4, 4.4], [0, 26, 0]);
          M('sphere', '#f2b33a', [2, 2.6, 1.2], [1.8, 23.5, 3.6]); M('sphere', '#f2b33a', [2, 2.6, 1.2], [1.8, 23.5, -3.6]);
          M('cone', '#e8732a', [0.8, 3.6, 0.8], [6, 25.5, 0], false, [0, 0, -Math.PI / 2 + 0.2]);
          M('box', color, [3, 8, 1], [0, 13, 6.4], false, [0.25, 0, 0]); M('box', color, [3, 8, 1], [0, 13, -6.4], false, [-0.25, 0, 0]);
          M('box', '#26262e', [3.2, 1, 3.2], [1.5, 0.5, 2.4]); M('box', '#26262e', [3.2, 1, 3.2], [1.5, 0.5, -2.4]);
          M('cyl', '#d9472f', [4.7, 0.8, 4.7], [0, 28, 0]); M('cyl', '#ffe08a', [1, 0.6, 1], [4.6, 28, 0], true, [0, 0, Math.PI / 2]);
          eyes('#ffffff', 3.9, 27, 1.6, 0.7); eyes(DARK, 4.3, 27, 1.6, 0.35); break;
        case 'bigtusk': // the savanna's lead elephant, a lantern held in its curled trunk
          M('cyl', color, [2.8, 8, 2.8], [3.5, 4, 3.4]); M('cyl', color, [2.8, 8, 2.8], [3.5, 4, -3.4]); M('cyl', color, [2.8, 8, 2.8], [-4, 4, 3.4]); M('cyl', color, [2.8, 8, 2.8], [-4, 4, -3.4]);
          M('sphere', color, [9, 7, 7], [0, 12, 0]); M('sphere', color, [5, 5, 5], [8, 16, 0]);
          M('box', color, [0.8, 7, 6], [7, 16.5, 5.5], false, [0.2, 0, 0]); M('box', color, [0.8, 7, 6], [7, 16.5, -5.5], false, [-0.2, 0, 0]);
          M('capsule', color, [1.2, 2.2, 1.2], [12.5, 11, 0], false, [0, 0, 0.5]); M('capsule', color, [1, 1.2, 1], [14.8, 7.5, 0], false, [0, 0, -0.9]);
          M('cone', '#f6f0dc', [0.6, 4, 0.6], [12, 12.5, 2], false, [0, 0, -1.9]); M('cone', '#f6f0dc', [0.6, 4, 0.6], [12, 12.5, -2], false, [0, 0, -1.9]);
          M('cyl', '#3a3a44', [0.2, 2, 0.2], [17, 7, 0]); M('sphere', '#ffe08a', [1.4, 1.6, 1.4], [17, 5.2, 0], true);
          eyes(DARK, 11.8, 18, 2.6, 0.7); break;
        case 'yongwang': // 용왕님 (별주부전's Dragon King): a blue robe, a gold crown, a long white beard and a glowing 여의주 held up
          M('cone', color, [7, 16, 7], [0, 8, 0]); M('sphere', '#f2c9a0', [4, 4.2, 4], [0, 19, 0]);
          M('cyl', '#e8c060', [3.4, 3, 3.4], [0, 23.2, 0]); M('cone', '#e8c060', [1.2, 2.4, 1.2], [0, 25.6, 0]);
          M('cone', '#f4f1ea', [2, 6, 1.2], [3.2, 14.5, 0], false, [0, 0, Math.PI]); M('cyl', '#e8c060', [7.4, 1, 7.4], [0, 11, 0]);
          M('cyl', color, [1.1, 7, 1.1], [3, 15, -5], false, [0.9, 0, 0]); M('sphere', '#9fe8ff', [2, 2, 2], [4.5, 19.5, -8.5], true);
          eyes('#26262e', 3.6, 19.8, 1.5, 0.6); break;
        case 'okto': // the moon's giant jade rabbit: long ears with a lamp hung on one, a rice-cake pestle held up
          M('sphere', color, [6, 7, 5.5], [0, 8, 0]); M('sphere', color, [4.6, 4.4, 4.4], [1.5, 18.5, 0]); M('sphere', '#ffffff', [2.4, 2.4, 2.4], [-5.5, 6, 0]);
          M('capsule', color, [1.3, 4, 0.8], [0.5, 27.5, 2], false, [0.15, 0, 0]); M('capsule', color, [1.3, 4, 0.8], [0.5, 27.5, -2], false, [-0.15, 0, 0]);
          M('capsule', '#ffc8d8', [0.7, 3.2, 0.3], [1.2, 27.5, 2], false, [0.15, 0, 0]); M('capsule', '#ffc8d8', [0.7, 3.2, 0.3], [1.2, 27.5, -2], false, [-0.15, 0, 0]);
          M('sphere', '#ff8fb1', [0.6, 0.5, 0.6], [5.9, 18, 0]); M('cyl', '#a0784a', [0.8, 12, 0.8], [5, 14, -5], false, [0.3, 0, 0.2]); M('cyl', '#a0784a', [1.6, 3, 1.6], [6.2, 20, -6.8], false, [0.3, 0, 0.2]);
          M('cyl', '#3a3a44', [0.2, 2, 0.2], [0.5, 32, 3]); M('sphere', '#ffe08a', [1.2, 1.4, 1.2], [0.5, 30.4, 3.6], true);
          eyes('#ff5e8a', 5.2, 19.5, 1.7, 0.7); break;
        case 'captain': // the playground's boss kid: a cap with its brim forward, a striped shirt, a flashlight
          M('cyl', color, [5, 14, 5], [0, 7, 0]); M('cyl', '#f4f1ea', [5.2, 2, 5.2], [0, 9, 0]); M('sphere', SKIN, [5, 5, 5], [0, 19, 0]);
          M('cyl', '#e2674f', [5.3, 1.8, 5.3], [0, 22.6, 0]); M('box', '#e2674f', [4.5, 0.6, 5], [4.5, 22, 0]);
          M('box', '#ffd23f', [6, 2.4, 2.4], [7, 12, 0], true); eyes('#ffffff', 4.4, 19.6, 1.7, 0.9); break;
        case 'squid': // a giant squid: a tall mantle with a pointed top, four arms, big pale eyes, a glowing lure
          M('sphere', color, [6, 9, 6], [0, 19, 0]); M('cone', color, [5, 7, 5], [0, 29, 0]);
          for (const [x, z] of [[2.6, 2.6], [2.6, -2.6], [-2.6, 2.6], [-2.6, -2.6]]) M('cyl', color, [1.3, 11, 1.3], [x, 5.5, z]);
          M('sphere', '#ffd23f', [2.2, 2.2, 2.2], [7.5, 14, 0], true); eyes('#fff3b0', 5.3, 19, 2.5, 1.5); break;
        case 'tanuki': // a round raccoon dog: pale belly, dark ears, a straw hat, a paper lantern
          M('sphere', color, [7, 8, 7], [0, 8, 0]); M('sphere', '#e8d8b8', [3, 6, 5], [4.6, 8, 0]); M('sphere', color, [5.5, 5, 5.5], [0, 19, 0]);
          M('sphere', DARK, [1.7, 1.7, 1.7], [0, 23.4, 3.3]); M('sphere', DARK, [1.7, 1.7, 1.7], [0, 23.4, -3.3]); M('cone', '#d9b24c', [7.5, 3, 7.5], [0, 25, 0]);
          M('box', '#ffd23f', [2.4, 3.2, 2.4], [7, 12, 6], true); eyes('#ffffff', 5, 19.6, 2, 1); break;
        case 'hawker': // the night market's big vendor: a white apron and headband, a round paper lantern on a pole
          M('cyl', color, [6.5, 16, 6.5], [0, 8, 0]); M('box', '#f4f1ea', [1, 10, 8], [6.3, 8, 0]); M('sphere', SKIN, [5, 5, 5], [0, 21, 0]);
          M('cyl', '#f4f1ea', [5.2, 1.3, 5.2], [0, 23.2, 0]); M('cyl', '#6b4a2b', [0.6, 12, 0.6], [8, 10, 0]);
          M('sphere', '#ff7a3a', [3.2, 3.8, 3.2], [8, 17.5, 0], true); eyes(DARK, 4.4, 21.4, 1.7, 0.8); break;
        case 'marshal': // the airport's ground marshal: a vest with a pale band, a white helmet, a glowing wand in each hand
          M('cyl', color, [5, 16, 5], [0, 8, 0]); M('cyl', '#f4f1ea', [5.2, 1.5, 5.2], [0, 10.5, 0]); M('sphere', SKIN, [4.6, 4.6, 4.6], [0, 21, 0]);
          M('sphere', '#f4f1ea', [5, 3, 5], [0, 23.6, 0]); M('box', '#ff5d3a', [1.3, 1.3, 7], [2, 16, 8.5], true); M('box', '#ff5d3a', [1.3, 1.3, 7], [2, 16, -8.5], true);
          eyes(DARK, 4.1, 21.2, 1.6, 0.8); break;
        case 'rover': // the station's rover: a body on four wheels, a solar panel, a mast with a camera head and a searchlight
          M('box', color, [10, 5, 8], [0, 5.5, 0]); for (const [x, z] of [[4, 4.8], [4, -4.8], [-4, 4.8], [-4, -4.8]]) M('sphere', DARK, [2.6, 2.6, 1.6], [x, 2.6, z]);
          M('box', '#3a4a8a', [8, 0.5, 6.5], [-3, 9, 0]); M('cyl', '#c8d0e8', [0.8, 10, 0.8], [1, 13, 0]); M('box', '#e8ecf5', [4, 3, 5.4], [1, 19, 0]);
          M('box', '#7fe8ff', [1, 2, 3.6], [3.4, 19, 0], true); eyes('#7fe8ff', 3.1, 19.6, 1.7, 0.8); break;
        default: // keeper (the original): tall violet coat, a head, a hand lamp
          M('cyl', color, [5, 18, 5], [0, 9, 0]); M('sphere', SKIN, [4.5, 4.5, 4.5], [0, 22, 0]); M('box', '#ffd23f', [6, 3, 3], [7, 14, 0], true);
      }
      return g;
    }

      // Guards: few, so plain meshes. A boss is the map's own figure (bossMesh), built at guard size and scaled up to its radius.
      const guardMat = lambert('#2f3e66', undefined, undefined), skinMat = lambert('#f6d2b0', undefined, undefined), lampMat = new T.MeshBasicMaterial({ color: 0xffd23f });
      for (const g of w.guards) {
        g.k = g.boss ? g.r / 9 : 1;
        let gg;
        const art = g.boss ? 'boss-' + g.kind : 'guard';
        if (OBJ_ART[art]) { // a painting stands in for the figure (tools/objects/pack.py), a boss as big as its figure was (26 before its own scale), a guard grown like the townspeople
          gg = new T.Group();
          const pic = new T.Mesh(objGeo, objMat(art)); pic.userData.tall = 26 * (g.boss ? 1 : OBJ_GROW) * OBJ_ART[art] / OBJ_FULL; pic.scale.set(pic.userData.tall, pic.userData.tall, 1); pic.frustumCulled = false;
          gg.add(pic);
        } else if (g.boss) gg = bossMesh(g.kind, g.color);
        else {
          gg = new T.Group();
          const body = new T.Mesh(unit.cyl, guardMat); body.scale.set(5, 18, 5); body.position.y = 9;
          const head = new T.Mesh(unit.sphere, skinMat); head.scale.setScalar(4.5); head.position.y = 22;
          const lamp = new T.Mesh(unit.box, lampMat); lamp.scale.set(6, 3, 3); lamp.position.set(7, 14, 0);
          body.receiveShadow = head.receiveShadow = true;
          gg.add(body, head, lamp);
        }
        group.add(gg);
        g.mesh = gg;
      }

      // Beams: flat translucent fans on the ground.
      w.beamMeshes = [];
      const beamMat = new T.MeshBasicMaterial({ color: 0xfff1a8, transparent: true, opacity: 0.32, depthWrite: false });
      const beamsOf = w.guards.concat(w.lighthouse ? [w.lighthouse] : []);
      for (const b of beamsOf) {
        const geo = new T.CircleGeometry(b.range, 28, -b.half, b.half * 2); geo.rotateX(-Math.PI / 2); geo.userData.own = true;
        const m = new T.Mesh(geo, beamMat);
        m.renderOrder = 3;
        group.add(m);
        w.beamMeshes.push({ src: b, mesh: m });
      }

      if (w.lighthouse) {
        const L = w.lighthouse, tower = new T.Group();
        const shaft = new T.Mesh(unit.cyl, lambert('#f4f1ea')); shaft.scale.set(14, 110, 14); shaft.position.y = 55;
        const band = new T.Mesh(unit.cyl, lambert('#d9534f')); band.scale.set(14.5, 22, 14.5); band.position.y = 70;
        const lamp = new T.Mesh(unit.sphere, new T.MeshBasicMaterial({ color: 0xfff3b0 })); lamp.scale.setScalar(9); lamp.position.y = 118;
        tower.add(shaft, band, lamp);
        tower.position.set(L.x, 0, L.y);
        group.add(tower);
      }
    }

    // While swallowed, `lift` raises it toward the player's mouth.
    function placeBuilding(b, cx, cy, s, lift) {
      if (b.wall) { // instanced wall body, and its tile cap a little wider than the wall
        const across = b.w > b.d;
        dummy.position.set(cx, b.h * s / 2 + lift, cy); dummy.rotation.set(0, 0, 0);
        dummy.scale.set(b.w * s || 1e-6, b.h * s || 1e-6, b.d * s || 1e-6);
        dummy.updateMatrix(); b.wallIM.setMatrixAt(b.wallIdx, dummy.matrix); b.wallIM.instanceMatrix.needsUpdate = true;
        dummy.position.set(cx, (b.h + 0.6) * s + lift, cy);
        dummy.scale.set((b.w + (across ? 0 : 2)) * s || 1e-6, 1.2 * s || 1e-6, (b.d + (across ? 2 : 0)) * s || 1e-6);
        dummy.updateMatrix(); b.capIM.setMatrixAt(b.wallIdx, dummy.matrix); b.capIM.instanceMatrix.needsUpdate = true;
        return;
      }
      b.mesh.visible = s > 0.01;
      b.mesh.scale.set(b.w * s, b.h * s, b.d * s);
      b.mesh.position.set(cx, b.h * s / 2 + lift, cy);
      if (b.roofIM) { // the shaped roof sits on the wall box, ridge along the longer side, overhanging by `eave`
        const look = world.stage.look, e = 1 + (look.eave || 0.1), along = b.w >= b.d;
        // houses get the shaped roof; a tall block (over gableMax) keeps its flat top, like an apartment building
        const tall = look.roof === 'gable' && b.h > (look.gableMax || 80);
        // A tall block draws no roof instance at all: a roof squashed flat lay exactly on the box's top and the two
        // fought over every pixel, the flat roof and its parapet blinking with the shingles (tester: the map blinks)
        const rise = tall ? 0 : Math.min((look.rise || 0.35) * b.h, 0.6 * Math.min(b.w, b.d)), k = tall ? 0 : s;
        dummy.position.set(cx, b.h * s + lift, cy); dummy.rotation.set(0, along ? 0 : Math.PI / 2, 0);
        dummy.scale.set((along ? b.w : b.d) * k * e || 1e-6, rise * k || 1e-6, (along ? b.d : b.w) * k * e || 1e-6);
        dummy.updateMatrix(); b.roofIM.setMatrixAt(b.roofIdx, dummy.matrix); b.roofIM.instanceMatrix.needsUpdate = true;
        if (b.baseIM) {
          dummy.position.set(cx, 1.5 * s + lift, cy); dummy.rotation.set(0, 0, 0);
          dummy.scale.set(b.w * s * 1.14 || 1e-6, 3 * s || 1e-6, b.d * s * 1.14 || 1e-6);
          dummy.updateMatrix(); b.baseIM.setMatrixAt(b.baseIdx, dummy.matrix); b.baseIM.instanceMatrix.needsUpdate = true;
        }
      }
    }

    // Quality steps, lowered by the game when frames run slow: 0 full, 1 lower resolution,
    // 2 lowest resolution and a smaller, hard-edged shadow map. Shader programs stay the same.
    let quality = 0, lastDpr = 1;
    const PIXEL_CAP = [2, 1.5, 1];
    function resize(w, h, dpr) {
      vw = w; vh = h; lastDpr = dpr || 1;
      renderer.setPixelRatio(Math.min(lastDpr, PIXEL_CAP[quality]));
      renderer.setSize(w, h, false);
    }
    function setQuality(q) {
      quality = Math.max(0, Math.min(2, q));
      resize(vw, vh, lastDpr);
      const size = quality === 2 ? 1024 : 2048;
      if (sunLight.shadow.mapSize.x !== size) {
        sunLight.shadow.mapSize.set(size, size);
        if (sunLight.shadow.map) { sunLight.shadow.map.dispose(); sunLight.shadow.map = null; }
      }
      return quality;
    }

    function dayColor(trio, night, phase) {
      if (phase.night) return tmpCol.set(night);
      const t = phase.dayT;
      return t < 0.5 ? tmpCol.set(trio[0]).lerp(col(trio[1]), t / 0.5) : tmpCol.set(trio[1]).lerp(col(trio[2]), (t - 0.5) / 0.5);
    }

    function draw(f) {
      if (!world) return;
      const { phase, sun, player, t } = f;
      for (const c of world.rideCars) { // drop towers: the seats climb slowly, hang at the top, drop fast, rest at the bottom
        const u = (t * 0.1 + c.phase) % 1, up = u < 0.6 ? u / 0.6 : u < 0.72 ? 1 : u < 0.8 ? 1 - ((u - 0.72) / 0.08) ** 2 : 0;
        c.ring.position.y = -0.5 + (8 + (c.b.h - 26) * up) / c.b.h;
      }

      // Camera: orthographic, tilted 55°, `view` world units across the shorter screen side.
      // In first person the light/shadow box centers ahead of the player instead of under the camera.
      const aspect = vw / vh;
      const halfW = aspect < 1 ? f.view / 2 : f.view / 2 * aspect;
      const halfH = halfW / aspect;
      // f.fp (0..1) blends the top-down view into first person: a perspective camera swoops from a
      // narrow-angle copy of the top-down shot down to the shadow's eye height, easing in and out.
      const k = Math.max(0, Math.min(1, f.fp || 0)), e = k * k * (3 - 2 * k), fp = k > 0;
      const eye = Math.max(10, player.r * (BODY_Y + BODY_SY) * 1.4);
      const lookX = player.x + Math.cos(player.face) * 300, lookY = player.y + Math.sin(player.face) * 300;
      const focusX = f.camX + (player.x + Math.cos(player.face) * 260 - f.camX) * e;
      const focusY = f.camY + (player.y + Math.sin(player.face) * 260 - f.camY) * e;
      camera.left = -halfW; camera.right = halfW; camera.top = halfH; camera.bottom = -halfH;
      camera.updateProjectionMatrix();
      const D = 2500;
      camera.position.set(f.camX, D * Math.sin(TILT), f.camY + D * Math.cos(TILT));
      camera.lookAt(f.camX, 0, f.camY);
      if (fp) {
        const fov0 = 20, fov1 = 72, d0 = halfH / Math.tan(fov0 * Math.PI / 360);
        const lerp = (a, b) => a + (b - a) * e;
        fpCamera.fov = lerp(fov0, fov1);
        fpCamera.aspect = aspect; fpCamera.far = Math.max(2000, d0 * 1.6);
        fpCamera.updateProjectionMatrix();
        const ex = player.x - Math.cos(player.face) * player.r * 0.3, ey = player.y - Math.sin(player.face) * player.r * 0.3;
        // Height drops late (e²) so the swoop flies over the rooftops before diving to eye level.
        const h0 = d0 * Math.sin(TILT);
        fpCamera.position.set(lerp(f.camX, ex), h0 + (eye - h0) * e * e, lerp(f.camY + d0 * Math.cos(TILT), ey));
        fpCamera.lookAt(lerp(f.camX, lookX), lerp(0, eye * 0.45), lerp(f.camY, lookY));
        skyCol.copy(phase.night ? SKY.night : SKY.day.clone().lerp(SKY.dusk, Math.max(0, phase.dayT - 0.6) / 0.4));
        const fe = e * e; // fog only closes in near the end of the swoop
        scene.fog.color.copy(skyCol); scene.fog.near = FAR_FOG + (350 - FAR_FOG) * fe; scene.fog.far = FAR_FOG * 2 + (1300 - FAR_FOG * 2) * fe;
        renderer.setClearColor(tmpCol.set(0x000000).lerp(skyCol, e));
      } else {
        scene.fog.near = FAR_FOG; scene.fog.far = FAR_FOG * 2;
        renderer.setClearColor(0x000000);
      }

      // Sun: same vector the game rule uses, so rendered shadows match the eat polygons.
      world.groundMat.color.copy(dayColor(world.stage.ground, world.stage.groundNight, phase));
      if (world.waterMat) world.waterMat.color.copy(dayColor(world.stage.water, world.stage.waterNight, phase));
      for (const d of world.terrain) d.mat.color.set(phase.night ? d.night : d.day);
      const lowSun = 1 - Math.min(1, sun.elev / (40 * Math.PI / 180));
      // castShadow stays on at night: toggling it recompiles every shader right as the climax starts.
      if (phase.night) {
        sunLight.intensity = 0;
        hemi.color.set(0x7d86d8); hemi.groundColor.set(0x23203a); hemi.intensity = 0.55;
        world.roadMat.color.set('#3b3958');
        world.paintMat.color.set('#6f6c92'); world.curbMat.color.set('#4b4868');
        if (world.lawnMat) world.lawnMat.color.set('#2c4a40');
        for (const m of world.roofMats) m.emissive.set(0x1c1606);
        ownGlow.value = 0;
        for (const m of world.wallMats) { m.emissiveMap = m.userData.night; m.emissive.copy(NIGHT_WINDOWS); }
        world.lampMat.color.set('#ffe2a0'); world.haloMat.opacity = 0.28;
        objTint.set(0x8d8ab8); // painted figures dim into the night with everything else
      } else {
        // Sunlit ground lands at exactly its palette color (hemi + sun·sin(elev) = 1) instead of
        // washing out at noon or going dull at dawn; shade gets the hemisphere term only (~36%).
        // The cap keeps sun-facing walls from blowing out when the sun is very low.
        // Shade is dusk-violet, not gray (redesign guide): the sky fill is lavender, and the sun makes up the rest so
        // sunlit ground still lands near its palette color. The shade stays as dark as before, so its edge reads the same.
        const HEMI = 0.36;
        sunLight.intensity = Math.min(1.8, (1 - HEMI * 0.82) / Math.sin(sun.elev));
        sunLight.color.set(0xfff4dd).lerp(col('#ff9a5a'), lowSun); // deeper orange toward dusk
        hemi.color.set(SHADE_SKY); hemi.groundColor.set(0x6f6494); hemi.intensity = HEMI;
        world.roadMat.color.set(world.roadDay);
        world.paintMat.color.set('#faf6ee'); world.curbMat.color.set(world.curbDay);
        if (world.lawnMat) world.lawnMat.color.set(world.stage.lawn);
        for (const m of world.roofMats) m.emissive.set(0x000000);
        ownGlow.value = 0.45;
        for (const m of world.wallMats) { m.emissiveMap = m.map; m.emissive.copy(m.userData.day); }
        world.lampMat.color.set('#d8d4c8'); world.haloMat.opacity = 0;
        objTint.set(0xffffff).lerp(col('#ffd2b0'), lowSun * 0.5); // a painting keeps its own colors, warmer as the sun sinks
        // Stable shadows (TestFlight: "buildings flicker" on a big, wide view): the shadow box grows in 10% steps
        // instead of every frame, and its center snaps to whole shadow-map texels across the light's view, so
        // following the player slides the texel grid by whole cells and shadow edges stop shimmering.
        const ce = Math.cos(sun.elev), sc = sunLight.shadow.camera;
        const S = Math.pow(1.1, Math.ceil(Math.log(f.view * 1.5 + 60 + (520 - f.view * 1.5 - 60) * e) / Math.log(1.1)));
        const texel = 2 * S / sunLight.shadow.mapSize.x;
        tmpDir.set(sun.sx * ce, -Math.sin(sun.elev), sun.sy * ce).normalize(); // toward the ground, along the light
        tmpRight.crossVectors(tmpDir, tmpUp.set(0, 1, 0)).normalize(); tmpUp.crossVectors(tmpRight, tmpDir);
        tmpFocus.set(focusX, 0, focusY);
        const da = Math.round(tmpFocus.dot(tmpRight) / texel) * texel - tmpFocus.dot(tmpRight);
        const db = Math.round(tmpFocus.dot(tmpUp) / texel) * texel - tmpFocus.dot(tmpUp);
        tmpFocus.addScaledVector(tmpRight, da).addScaledVector(tmpUp, db);
        sunLight.target.position.copy(tmpFocus);
        sunLight.position.copy(tmpFocus).addScaledVector(tmpDir, -3000);
        sc.left = -S; sc.right = S; sc.top = S; sc.bottom = -S;
        sc.updateProjectionMatrix();
      }

      // Buildings (including ones mid-swallow).
      for (const b of world.buildings) {
        if (b.state === 0) continue;
        if (b.state === 2) { if (!b.gone) { b.gone = true; if (b.wall) placeBuilding(b, 0, 0, 0, 0); else b.mesh.visible = false; } continue; }
        const p = f.swallowPos(b);
        placeBuilding(b, p.x, p.y, p.s, p.lift);
        if (!b.wall) { // it keels over toward the mouth as it goes down
          const dx = f.player.x - p.x, dy = f.player.y - p.y, d = Math.hypot(dx, dy) || 1;
          b.mesh.rotation.set(0, 0, 0);
          b.mesh.rotateOnWorldAxis(tmpAxis.set(dy / d, 0, -dx / d), Math.min(1, b.ft) * 0.9);
        }
      }

      // Instanced objects: rewrite matrices only for objects that changed this frame. A golden friend (o.glow)
      // is painted gold, a little bigger, and bobs, so it is redrawn every frame while it shines.
      objT.value = t;
      for (const { im, part, list, hidden } of world.instanced) {
        let changed = false, recolor = false;
        for (let i = 0; i < list.length; i++) {
          const o = list[i];
          if (!!o.glow !== !!o.glowShown) {
            im.setColorAt(i, tmpCol.set(o.glow ? (part.color === 'inst' ? '#ffd23f' : '#ffe27a') : (part.color === 'inst' ? o.color : '#ffffff')));
            recolor = true;
          }
          if ((o.state === 0 && !o.dirty && !o.glow && !o.glowShown && !part.spin && !(part.sprite && LIVING.has(o.look || o.type))) || (o.state === 2 && hidden[i])) continue; // ride parts turn every frame; the living never hold quite still
          if (o.state === 2) hidden[i] = 1;
          let x = o.x, y = o.y, s = 1, lift = 0;
          if (o.state === 1) { const p = f.swallowPos(o); x = p.x; y = p.y; s = p.s; lift = p.lift; }
          if (o.state === 2) s = 0;
          if (o.glow) { s *= 1.2; lift += o.r * (0.6 + Math.sin(t * 6 + o.x) * 0.4); }
          let sx = 1, sy = 1; // a painting's width and height: squash and stretch (2026-12-15, "움직임 살려")
          // Everyone keeps their own time (2026-12-16): pauses and hop heights are drawn per figure, never one beat.
          const alive = part.sprite && o.state === 0 && LIVING.has(o.look || o.type);
          if (alive && !o.beat) o.beat = { at: t + Math.random() * 5, len: 0.4, up: 0.2, near: 0 };
          if (alive) { // standing about: a little hop on the spot when it feels like it, sometimes two in a row
            const b = o.beat, u = (t - b.at) / b.len;
            if (u >= 1 || u < -20) Object.assign(b, { at: t + (Math.random() < 0.22 ? 0.05 : 2 + Math.random() * 7), len: 0.34 + Math.random() * 0.18, up: 0.1 + Math.random() * 0.26 });
            else if (u >= 0) { // crouch, spring up, land soft
              const pre = u < 0.25 ? Math.sin(u / 0.25 * Math.PI) : 0, air = u > 0.2 ? Math.sin((u - 0.2) / 0.8 * Math.PI) : 0;
              lift += air * o.r * b.up; sy = 1 - pre * 0.12 + air * 0.06; sx = 1 + pre * 0.09 - air * 0.03;
            }
          }
          if (alive) { // Dusk is close and big enough to swallow it: a start, then it shrinks down and trembles
            const b = o.beat, near = o.r < player.r * EAT_RATIO && Math.hypot(o.x - player.x, o.y - player.y) < player.r + o.r * 2.2 + 6;
            if (near && !b.near) b.near = t; else if (!near && b.near && t - b.near > 0.6) b.near = 0;
            if (b.near) {
              const u = (t - b.near) / 0.28;
              if (u < 1) { const j = Math.sin(Math.max(0, u) * Math.PI); lift += j * o.r * 0.45; sy *= 1 + j * 0.14; sx *= 1 - j * 0.08; }
              else { sy *= 0.9; sx *= 1.05; x += Math.sin(t * 47 + o.y) * o.r * 0.035; }
            }
          }
          if (o.state === 1 && part.sprite) { const k = 1 - s; sy = 1 + k * 0.6; sx = 1 - k * 0.45; } // pulled thin and tall into the mouth
          if (o.type === 'dolphin' && o.state === 0) lift += Math.max(0, Math.sin(t * 1.3 + o.x * 0.05)) ** 4 * o.r * 1.2; // a leap now and then
          const r = o.r * s;
          let py = part.y, po = part.o;
          if (part.spin && o.state === 0) {
            const sp = part.spin, a = sp.a + t * sp.w;
            if (sp.flat) po = [Math.cos(a) * sp.R, Math.sin(a) * sp.R]; else { po = [Math.cos(a) * sp.R, 0]; py = sp.c + Math.sin(a) * sp.R; }
          }
          dummy.position.set(x, py * r + lift + (o.zf || 0), y); // zf: per-object height hair against z-fighting
          dummy.rotation.set(0, -o.rot, 0);
          if (po) { dummy.translateX(po[0] * r); dummy.translateZ(po[1] * r); }
          if (part.rot) { dummy.rotateY(part.rot[0]); dummy.rotateZ(part.rot[1]); }
          dummy.scale.set(part.s[0] * r * sx || 1e-6, part.s[1] * r * sy || 1e-6, part.s[2] * r || 1e-6);
          dummy.updateMatrix();
          im.setMatrixAt(i, dummy.matrix);
          changed = true;
        }
        if (changed) im.instanceMatrix.needsUpdate = true;
        if (recolor) im.instanceColor.needsUpdate = true;
      }
      for (const o of world.objects) { if (o.state !== 1) o.dirty = false; o.glowShown = o.glow; }

      for (const g of world.guards) {
        if (g.state === 2) { g.mesh.visible = false; continue; }
        let x = g.x, y = g.y, s = 1, lift = 0;
        if (g.state === 1) { const p = f.swallowPos(g); x = p.x; y = p.y; s = p.s; lift = p.lift; }
        g.mesh.position.set(x, lift, y);
        g.mesh.rotation.y = -g.dir;
        g.mesh.scale.setScalar(s * (g.k || 1));
        const pic = g.mesh.children[0];
        if (pic && pic.geometry === objGeo) { // a painted guard or boss: stomps along, and is pulled thin into the mouth
          const h = g.state === 1 ? 0 : Math.abs(Math.sin(t * 5 + g.x * 0.02)), land = (1 - h) ** 6, k = 1 - s;
          pic.position.y = h * 1.6;
          // a big one in front of Dusk turns see-through, so you never lose yourself behind it
          const front = g.boss && g.state === 0 && y > player.y && y - player.y < g.r * 3.5 && Math.abs(x - player.x) < g.r * 1.5 + player.r;
          pic.material.transparent = true; pic.material.opacity += ((front ? 0.55 : 1) - pic.material.opacity) * 0.15; pic.material.depthWrite = !front; // or Dusk's picture, drawn later, would still lose to it
          pic.scale.set(pic.userData.tall * (1 + land * 0.08 - k * 0.45), pic.userData.tall * (1 - land * 0.08 + h * 0.03 + k * 0.6), 1);
        }
      }
      for (const { src, mesh } of world.beamMeshes) {
        const alive = (src.state === undefined || src.state === 0) && !(f.dark && f.dark.includes(src)); // a doused lamp shows no beam
        mesh.visible = alive;
        if (!alive) continue;
        mesh.position.set(src.x, 0.9, src.y);
        mesh.rotation.y = -src.dir;
        mesh.material.opacity = phase.night ? 0.42 : 0.3;
      }

      // Player blob with wobble.
      const pos = blobGeo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const bx = blobBase[i * 3], bz = blobBase[i * 3 + 2];
        const a = Math.atan2(bz, bx);
        const wob = (bx === 0 && bz === 0) ? 0 : 1 + Math.sin(a * 5 + t * 4) * 0.05 + Math.sin(a * 3 - t * 3) * 0.04;
        pos.setXYZ(i, bx * wob, 0, bz * wob);
      }
      pos.needsUpdate = true;
      blob.position.set(player.x, 1.2, player.y);
      blob.scale.setScalar(player.r);
      blobMat.opacity = player.lit ? 0.35 + Math.sin(t * 30) * 0.2 : 0.55;
      rimMat.color.set(player.lit ? LIT_RIM : player.slow ? 0x9bd38a : rimColor); // red for sunlight always wins; green while poisoned
      rimMat.opacity = player.lit ? 0.85 : 0.55;
      litRing.position.copy(blob.position).setY(1.3);
      litRing.scale.setScalar(player.r);
      if (circleMesh.visible) {
        const cr = player.r * 2.5; // steady light, slow turn: the breathing pulse and quick spin read as machine-made (testers)
        circleShade.position.set(player.x, 0.9, player.y); circleShade.scale.setScalar(cr * 1.08); circleShade.rotation.y = t * 0.15;
        circleMesh.position.set(player.x, 1.0, player.y); circleMesh.scale.setScalar(cr); circleMesh.rotation.y = t * 0.15;
        circleMesh.material.opacity = 0.62; // see-through
        circleRunes.position.set(player.x, 1.05, player.y); circleRunes.scale.setScalar(cr * 1.14); circleRunes.rotation.y = -t * 0.1;
        circleRunes.material.opacity = 0.45;
        const mp = moteGeo.attributes.position;
        for (let i = 0; i < MOTES; i++) { // each mote rises from the rim, drifting round, and starts over
          const life = (t * 0.22 + i / MOTES) % 1, a = i * 2.39996 + t * 0.12, rr = cr * (0.75 + 0.2 * Math.sin(i * 7.1));
          mp.setXYZ(i, player.x + Math.cos(a) * rr, 2 + life * player.r * 1.6, player.y + Math.sin(a) * rr);
        }
        mp.needsUpdate = true; circleMotes.material.size = Math.max(6, player.r * 0.5); circleMotes.material.opacity = 0.6;
        let lx = player.x, ly = player.y;
        circleTrail.forEach((sp, i) => { // follow the leader: pulled along only once the one ahead is a full step away
          const gap = player.r * (i ? 0.95 : 1.9), at = sp.userData.at || (sp.userData.at = { x: lx, y: ly + gap });
          let dx = at.x - lx, dy = at.y - ly, d = Math.hypot(dx, dy);
          if (d > gap * 12 || d < 1e-6) { dx = 0; dy = gap; d = gap; at.x = lx; at.y = ly + gap; } // a new run or a jump: line up afresh
          if (d > gap) { at.x = lx + dx / d * gap; at.y = ly + dy / d * gap; }
          const k = 1 - i / TRAIL; // no twinkle or bobbing: the stars just follow
          sp.position.set(at.x, 2 + player.r * 0.5, at.y);
          sp.scale.setScalar(player.r * (0.45 + 0.5 * k)); sp.material.rotation = 0;
          sp.material.opacity = 0.45 + 0.4 * k;
          lx = at.x; ly = at.y;
        });
      }
      bubble.visible = !!player.bubble;
      if (player.bubble) { bubble.position.set(player.x, 2, player.y); bubble.scale.set(player.bubble, player.bubble * 0.35, player.bubble); }
      magnetRing.visible = player.magnet >= 0;
      if (player.magnet >= 0) { const s = 220 - (220 - player.r) * player.magnet; magnetRing.position.set(player.x, 1.4, player.y); magnetRing.scale.setScalar(s); magnetRing.material.opacity = 0.5 * (1 - player.magnet); }
      // Face toward `look` (the game keeps it turned to the camera); the mouth opens wide and the arms
      // reach in while something is being sucked in, and the body bulges once when it goes down.
      const gulp = player.gulp || 0, bulge = player.bulge || 0, L = player.look === undefined ? player.face : player.look;
      const breathe = 1 + Math.sin(t * (player.fast ? 9 : 1.8)) * 0.025, R = player.r; // quick, excited breath while fast
      bodyLift = carOn ? 0.32 : 0;
      car.visible = carOn && k < 0.6;
      if (car.visible) {
        const sp = Math.hypot(player.vx || 0, player.vy || 0), dt = Math.max(0, Math.min(0.1, t - carT));
        if (sp > 2) carHead = Math.atan2(player.vy, player.vx);
        wheelTurn -= sp * dt / (0.3 * R); wheels.forEach(w => { w.rotation.y = wheelTurn; });
        car.position.set(player.x, 0, player.y); car.scale.setScalar(R); car.rotation.set(0, -carHead, 0);
      }
      carT = t;
      body.position.set(player.x, R * (BODY_Y + bodyLift), player.y);
      const bounce = bulge > 0 ? Math.min(1, bulge) * Math.cos((1 - Math.min(1, bulge)) * 9) : 0; // a bite: squash wide, spring tall, settle
      body.scale.set(R * (1 + bounce * 0.16), R * BODY_SY * breathe * (1 - bounce * 0.12), R * (1 + bounce * 0.16));
      if (player.slow) { const w = Math.sin(t * 14); body.scale.x *= 1 + w * 0.08; body.scale.z *= 1 - w * 0.08; body.scale.y *= 1 + Math.sin(t * 14 + 1) * 0.06; } // poisoned: a wobbling jelly
      body.rotation.set(0, -L, Math.sin(t * 1.7) * 0.035); // a slow idle sway, like humming to itself
      const grown = Math.min(1, Math.max(0, (player.r / (player.r0 || player.r) - 1) / 4));
      bodyMat.color.copy(bodyColor).lerp(glowColor, grown * 0.08);
      if (player.slow) bodyMat.color.lerp(tmpCol.set(0x9bd38a), 0.45); // queasy green while a zombie bite slows it
      // Growth stages: the darkness it has eaten swirls faintly inside, and the belly star glows brighter the bigger it gets.
      aura.position.copy(body.position); aura.scale.copy(body.scale).multiplyScalar(1.01); aura.rotation.copy(body.rotation);
      auraMat.opacity = grown * 0.28; auraMat.color.copy(glowColor);
      swirl.offset.set(t * 0.05, 0); swirl.rotation = t * 0.4;
      armMat.color.copy(bodyMat.color).multiply(ARM_TINT);
      // First person looks over the top of the head; the eyes high on its front would peek over it.
      eyes.forEach(o => { o.e.visible = o.p.visible = k < 0.6; });
      wear.visible = moon.visible = k < 0.6; tuft.visible = wear.visible && !wearBare;
      for (const o of [tuft, wear, wisp]) { o.position.copy(body.position); o.scale.copy(body.scale); o.rotation.copy(body.rotation); }
      wisp.visible = gulp > 0.04 && k < 0.6; wispMat.opacity = Math.min(1, gulp * 1.8) * 0.82; wispTex.offset.set(t * 0.9, t * 0.15);
      // gold crescent high on the brow, off to one side; belly star low in front, glowing brighter as it grows
      onBody(player, L + 1.08, 1.0, 0.09, moon.position); outward(moon, player); moon.scale.setScalar(R * 0.46); // out: clear of the tuft's foot
      onBody(player, L, 0.1, 0.03, bellyStar.position); outward(bellyStar, player);
      const starBeat = 1; // the belly star no longer throbs
      bellyStar.scale.setScalar(R * 0.68 * starBeat);
      bellyGlow.position.copy(bellyStar.position); bellyGlow.quaternion.copy(bellyStar.quaternion); bellyGlow.scale.setScalar(R * (1.15 + grown * 0.45) * starBeat);
      bellyGlow.material.opacity = 0.5 + grown * 0.4; bellyStar.renderOrder = 9; bellyGlow.renderOrder = 8;
      swirlRings.forEach((m, i) => {
        const [size, , , tilt, turn] = SWIRLS[i];
        m.position.set(player.x, R * (BODY_Y + bodyLift - 0.2), player.y);
        m.rotation.set(Math.PI / 2 - tilt, Math.sin(t * 0.7 + i * 2) * 0.15, t * turn); m.scale.setScalar(R * size);
      });
      arms.forEach((m, k) => {
        onBody(player, L + (k ? 1 : -1) * (1.12 - gulp * 0.45), -0.24, 0.03, m.position);
        m.scale.set(R * 0.22, R * 0.19, R * 0.22);
      });
      // Mouth: a small open smile at rest (wider than tall, the tongue showing) that stretches into a big tall O while
      // it sucks something in. The whole face sits high on the body: the camera looks down on it.
      const MOUTH_EL = 0.5 - gulp * 0.2; // the big O drops clear of the eyes
      onBody(player, L, MOUTH_EL, 0.02, mouth.position);
      mouth.rotation.set(0, -L, MOUTH_EL); // lying on the surface, like every piece of the face
      mouth.scale.set(R * 0.1, R * (0.16 + gulp * 0.3), R * (0.22 + gulp * 0.17));
      onBody(player, L, MOUTH_EL, 0.08, throat.position);
      throat.rotation.copy(mouth.rotation);
      throat.scale.set(R * 0.06, mouth.scale.y * (0.6 + gulp * 0.2), mouth.scale.z * (0.66 + gulp * 0.14));
      onBody(player, L, MOUTH_EL - 0.07 - gulp * 0.12, 0.115, tongue.position);
      tongue.rotation.copy(mouth.rotation); tongue.visible = k < 0.6;
      tongue.scale.set(R * 0.05, mouth.scale.y * 0.45, mouth.scale.z * 0.55);
      // Eyes: big round glossy eyes; they squeeze shut happily (^^) for a moment after each gulp, and stay a little
      // squinted while a combo is going (player.cheer 0..1). A blink every few seconds keeps it alive.
      const cheer = player.cheer || 0, blink = (t + 1.3) % 4.1 < 0.11 ? 1 : 0;
      const happy = Math.max(Math.min(1, bulge * 1.6), cheer * 0.55), wide = player.fast ? 1 : 0; // fast: the eyes open even bigger
      const EYE_EL = 0.86 + gulp * 0.05;
      eyes.forEach(({ e, p, p2 }, k) => {
        const a = L + (k ? 1 : -1) * 0.4, shut = (1 - happy) * (1 - blink);
        onBody(player, a, EYE_EL, 0.0, e.position);
        e.rotation.set(0, -a, EYE_EL);
        e.scale.set(R * 0.09, R * (0.25 + wide * 0.04) * Math.max(0.15, shut), R * (0.2 + wide * 0.03));
        onBody(player, a + (k ? 1 : -1) * 0.02, EYE_EL + 0.03, 0.11, p.position); outward(p, player); // just in front of the eye's bulge
        p.scale.setScalar(R * (0.3 + wide * 0.03) * Math.max(0.001, shut)); p.renderOrder = 9;
      });
      // Cheeks: a pink blush that deepens and grows while a combo is going.
      cheekMat.color.set(0xff9fb0).lerp(tmpCol.set(0xff7f9e), cheer); cheekMat.opacity = 0.62 + cheer * 0.25;
      cheeks.forEach((m, i) => {
        onBody(player, L + (i ? 1 : -1) * 0.82, 0.58, 0.0, m.position);
        m.rotation.set(0, -L - (i ? 1 : -1) * 0.82, 0.58);
        m.scale.set(R * 0.05, R * (0.08 + cheer * 0.02), R * (0.15 + cheer * 0.04));
        m.visible = k < 0.6;
      });

      artSprite.visible = artOn && !!artMat.map && k < 0.6;
      // The 3D body stays hidden behind a picture, so its shaders would only compile the first time first person shows
      // it (a hitch mid-swoop): once per world, compile them while the stand-ins are briefly visible.
      if (artSprite.visible && !artWarm) {
        artWarm = true; const was = artStandIns.map(o => o.visible);
        for (const o of artStandIns) o.visible = true;
        renderer.compile(scene, camera);
        artStandIns.forEach((o, i) => { o.visible = was[i]; });
      }
      if (artSprite.visible) {
        for (const o of artStandIns) o.visible = false;
        artHid = true;
        const sp = Math.hypot(player.vx || 0, player.vy || 0), go = Math.min(1, sp / 40);
        const hop = go * Math.abs(Math.sin(t * 9)) * 0.14 + (1 - go) * Math.sin(t * 3) * 0.02;
        const squash = go * Math.sin(t * 18) * 0.04, swell = bulge * 0.14 + gulp * 0.08;
        artLean += ((Math.abs(player.vx || 0) > 2 ? -Math.sign(player.vx) * 0.12 * go : 0) - artLean) * 0.15; // leans into its run, eased
        artSprite.position.set(player.x, R * (0.05 + hop + bodyLift), player.y);
        artSprite.scale.set(R * 3.3 * (1 + swell - squash), R * 3.3 * (breathe + swell * 0.6 + squash), 1);
        artMat.rotation = artLean + Math.sin(t * 1.7) * 0.03 + (player.slow ? Math.sin(t * 14) * 0.08 : 0);
        artMat.color.setHex(0xffffff); if (player.slow) artMat.color.lerp(tmpCol.set(0x9bd38a), 0.45);
        // Which way it looks follows where it is going: the picture looks to the right, so it is mirrored when heading
        // left. A dead band, and standing still keeps the last way, so it does not flicker. A skin with a three-view
        // sheet also turns: its back when heading up the screen (away from the camera), its side when heading across,
        // its front when coming down, standing still or eating. The others have the front only.
        const vx = player.vx || 0, vy = player.vy || 0;
        if (sp > 6 && Math.abs(vx) > sp * 0.25) artFlip = vx < 0;
        if (sp <= 6 || gulp > 0.05) artView = 'front';
        else if (vy < -sp * (artView === 'back' ? 0.55 : 0.8)) artView = 'back';
        else if (Math.abs(vx) > sp * (artView === 'side' ? 0.45 : 0.7)) artView = 'side';
        else if (vy > sp * 0.6) artView = 'front';
        if (artNow) {
          artDraw(artNow, Math.min(1, gulp), happy > 0.5, cheer, artView);
          artNow.tex.repeat.x = artFlip ? -1 : 1; artNow.tex.offset.x = artFlip ? 1 : 0;
        }
      } else if (artHid) { artHid = false; for (const o of artAlways) o.visible = true; } // back to the 3D body (the car, first person)

      const clouds = f.clouds || [], golden = f.golden || [];
      const shown = Math.min(MAX_CLOUDS, clouds.length);
      for (const m of Object.values(shadeOf)) m.count = 0;
      for (let i = 0; i < shown; i++) { // turned by the patch's heading: a shape's nose (+x) points along h
        const c = clouds[i], m = shadeOf[Core.patchShape(c)];
        dummy.position.set(c.x, 1.1, c.y); dummy.rotation.set(0, -(c.h || 0), 0); dummy.scale.setScalar(c.r); dummy.updateMatrix();
        m.setMatrixAt(m.count++, dummy.matrix);
      }
      for (const m of Object.values(shadeOf)) m.instanceMatrix.needsUpdate = true;
      casters.forEach((sp, i) => { // one picture per rule patch that has one: standing on it, or bobbing in the sky above it
        const c = i < shown ? clouds[i] : null;
        sp.visible = !!(c && c.icon && CASTER_ART[c.icon]);
        if (!sp.visible) return;
        const flip = c.icon in FACING && (Math.cos(c.h || 0) < 0) !== FACING[c.icon]; // turned to face where it goes
        if (sp.userData.icon !== c.icon || sp.userData.flip !== flip) { sp.userData.icon = c.icon; sp.userData.flip = flip; sp.material.map = casterOf(c.icon, flip); sp.material.needsUpdate = true; }
        const size = c.r * (!c.sky ? 1.25 : c.r > 120 ? 0.85 : 1.4); // the blimp's patch is huge: the blimp itself stays a sane size
        // A flier is drawn right over its own shadow (tester, build 184: a plane drawn 75 up showed on screen well above its
        // shadow, so when it crossed Dusk, Dusk was still in sun and its red ring looked like the plane's): it stands on
        // the patch, lifted a little on screen and bobbing, and is drawn over everything as things in the sky are.
        sp.center.set(0.5, c.sky ? -0.12 + Math.sin(t * 1.3 + i) * 0.05 : 0.08);
        sp.position.set(c.x, c.sky ? 2 : 1.5, c.y); sp.scale.set(size, size, 1);
        if (sp.material.depthTest !== !c.sky) { sp.material.depthTest = !c.sky; sp.material.depthWrite = !c.sky; sp.renderOrder = c.sky ? 6 : 0; sp.material.needsUpdate = true; } // over the town, under Dusk (7)
        const over = !c.sky && c.y > player.y - c.r && Math.hypot(c.x - player.x, c.y - player.y) < c.r * 1.2; // an awning or steam over Dusk lets it show
        sp.material.opacity = over ? 0.5 : c.icon === 'cloud' ? 0.55 : 1; // a drifting cloud lets the ground under it show through
        if (!c.sky) sp.material.depthWrite = !over;
      });
      goldRings.count = Math.min(MAX_GOLD, golden.length);
      for (let i = 0; i < goldRings.count; i++) {
        dummy.position.set(golden[i].x, 1.3, golden[i].y); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(Math.max(golden[i].r * 1.6, 16) * (1 + Math.sin(t * 8) * 0.12)); // never smaller than a person-sized ring
        dummy.updateMatrix(); // (it sat inside the comment above, so the ring took the last sky patch's place and size: testers, builds 101 and 202, "a yellow ring under the floating thing")
        goldRings.setMatrixAt(i, dummy.matrix);
      }
      goldRings.instanceMatrix.needsUpdate = true;
      const shardsL = f.shards || [];
      shardRing.count = shardBeam.count = Math.min(MAX_SHARDS, shardsL.length);
      for (const m of Object.values(shardKinds)) m.count = 0;
      shardsL.slice(0, MAX_SHARDS).forEach((h, i) => {
        const c = tmpCol.set(SHARD_COL[h.kind] || 0xffffff), vis = h.blink ? (Math.sin(t * 14) > 0 ? 1 : 0.25) : 1;
        dummy.position.set(h.x, 15 + Math.sin(t * 3 + i) * 3, h.y); dummy.rotation.set(0.6, t * 2, 0.3); dummy.scale.set(10 * vis, 10 * vis, 10 * vis); dummy.updateMatrix(); { const gm = shardKinds[h.kind] || shardKinds.bolt, j = gm.count++; gm.setMatrixAt(j, dummy.matrix); gm.setColorAt(j, c); }
        dummy.position.set(h.x, 1.3, h.y); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(14 * (1 + Math.sin(t * 5) * 0.1)); dummy.updateMatrix(); shardRing.setMatrixAt(i, dummy.matrix); shardRing.setColorAt(i, c);
        dummy.position.set(h.x, 45, h.y); dummy.rotation.set(0, t, 0); dummy.scale.set(6, 90, 6); dummy.updateMatrix(); shardBeam.setMatrixAt(i, dummy.matrix); shardBeam.setColorAt(i, c);
      });
      for (const m of [...Object.values(shardKinds), shardRing, shardBeam]) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
      const spitsL = f.spits || [];
      spitBlob.count = spitRim.count = Math.min(MAX_SPITS, spitsL.length);
      spitsL.slice(0, MAX_SPITS).forEach((s, i) => {
        dummy.position.set(s.x, s.r * 0.9, s.y); dummy.rotation.set(t * 7, t * 5, 0); dummy.scale.set(s.r * 1.1, s.r * 0.8, s.r * 0.9); dummy.updateMatrix(); spitBlob.setMatrixAt(i, dummy.matrix);
        dummy.scale.multiplyScalar(1.25); dummy.updateMatrix(); spitRim.setMatrixAt(i, dummy.matrix);
      });
      spitBlob.instanceMatrix.needsUpdate = spitRim.instanceMatrix.needsUpdate = true;
      const g = f.guide;
      chevrons.count = 0; pinRing.visible = pin.visible = !!g;
      if (g) {
        const px = f.player.x, py = f.player.y, dx = g.x - px, dy = g.y - py, d = Math.hypot(dx, dy), dir = Math.atan2(dy, dx);
        const from = f.player.r + 10, to = d - 14, flow = (t * 45) % CHEV_GAP;
        for (let s = from + flow; s < to && chevrons.count < MAX_CHEV; s += CHEV_GAP) {
          dummy.position.set(px + dx / d * s, 1.4, py + dy / d * s); dummy.rotation.set(0, -dir, 0); dummy.scale.setScalar(8); dummy.updateMatrix();
          chevrons.setMatrixAt(chevrons.count++, dummy.matrix);
        }
        chevrons.instanceMatrix.needsUpdate = true;
        const bob = Math.sin(t * 4);
        pinRing.position.set(g.x, 1.2, g.y); pinRing.scale.setScalar(12 + bob * 1.5);
        pin.position.set(g.x, 26 + bob * 5, g.y); pin.scale.setScalar(6); pin.rotation.y = t * 2;
      }
      goldBeam.count = goldRings.count;
      for (let i = 0; i < goldBeam.count; i++) {
        const w = Math.max(golden[i].r * 0.9, 8);
        dummy.position.set(golden[i].x, 50, golden[i].y); dummy.rotation.set(0, t * 2, 0); dummy.scale.set(w * 0.6, 100, w * 0.6); dummy.updateMatrix();
        goldBeam.setMatrixAt(i, dummy.matrix);
      }
      goldBeam.instanceMatrix.needsUpdate = true;

      // Hints: painted rings under things the player could eat right now.
      let n = 0, nb = 0, nc = 0;
      for (const item of f.hints) {
        const im = item.bad ? badHints : item.steady ? calmHints : hints, k = item.bad ? nb : item.steady ? nc : n;
        if (k >= (item.bad ? 64 : MAX_HINTS)) continue;
        dummy.position.set(item.x, 1.0, item.y);
        dummy.rotation.set(0, (item.x * 0.37 + item.y * 0.61) % (Math.PI * 2), 0); // each ring's brush gap faces its own way
        dummy.scale.setScalar(item.r);
        dummy.updateMatrix();
        im.setMatrixAt(k, dummy.matrix);
        if (item.bad) nb++; else if (item.steady) nc++; else n++;
      }
      hints.count = n; badHints.count = nb; calmHints.count = nc;
      hints.instanceMatrix.needsUpdate = badHints.instanceMatrix.needsUpdate = calmHints.instanceMatrix.needsUpdate = true;
      // painted rings hold still: no pulse (2026-12-14)

      renderer.render(scene, fp ? fpCamera : camera);
    }

    // `debug` is read by the QA scripts (pixel checks, memory counters); the game never uses it.
    // Cosmetic skin: body, unlit rim (also the growth glow), eye colors and what it wears. The lit warning stays red regardless.
    function setSkin(skin) {
      carOn = !!skin.car && !skin.art; // the 3D car only for a car skin without its painted picture (tester: 붕붕 looked apart)
      bodyColor.setHex(skin.body);
      glowColor.setHex(skin.rim);
      rimColor = skin.rim;
      eyeMat.color.setHex(skin.eye);
      pupilMat.color.setHex(skin.pupil !== undefined ? skin.pupil : 0x16122a); // the eye sparkle stays warm gold-white on every skin, like the painted art
      const [kind, color, accent = 0xffffff] = skin.wear || [];
      for (const name in WEAR) WEAR[name].visible = name === kind;
      wearBare = kind === 'hat' || kind === 'beret';
      if (kind) { wearMat.color.setHex(color); pinMat.color.setHex(color); wearMat2.color.setHex(accent); }
      // its painted picture, if it has one (skin-art.js); each is loaded once and kept
      const src = skin.art && root.DuskSkinArt && root.DuskSkinArt[skin.art];
      artOn = !!src; artMat.map = null; artNow = null;
      if (src) {
        let a = artTex[skin.art];
        if (!a) { // its own canvas (twice the picture, so the drawn face stays crisp), filled once the picture has loaded
          const canvas = document.createElement('canvas'); canvas.width = canvas.height = 384;
          a = artTex[skin.art] = { canvas, tex: new T.CanvasTexture(canvas), img: new Image(), face: (root.DuskSkinFace || {})[skin.art], ready: false, step: -1 };
          const turn = (root.DuskSkinTurn || {})[skin.art]; // its side and back, if it has them
          if (turn) { a.views = {}; for (const v of ['side', 'back']) { a.views[v] = new Image(); a.views[v].src = turn[v]; } }
          a.img.onload = () => { a.ready = true; artDraw(a, 0, false, 0); };
          a.img.src = src;
        }
        artNow = a; artMat.map = a.tex;
      }
      artMat.needsUpdate = true;
    }
    // Summoning circle: a CIRCLES entry, or null for none.
    function setCircle(c) {
      circleParts.forEach(m => { m.visible = !!c; });
      if (!c) return;
      drawCircle(circleMesh.userData.canvas.getContext('2d'), 256, c.id, '#ffffff');
      circleMesh.material.map.needsUpdate = true;
      // the shadow: a soft violet-black pool, darkest in the middle, with the pattern pressed in darker still
      const g = circleShade.userData.canvas.getContext('2d');
      drawCircle(g, 256, c.id, '#ffffff'); // drawn white; the material tints it violet-black
      g.globalCompositeOperation = 'destination-over';
      const grd = g.createRadialGradient(128, 128, 0, 128, 128, 128);
      grd.addColorStop(0, 'rgba(255,255,255,.75)'); grd.addColorStop(0.75, 'rgba(255,255,255,.5)'); grd.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = grd; g.fillRect(0, 0, 256, 256); g.globalCompositeOperation = 'source-over';
      circleShade.material.map.needsUpdate = true;
      circleShade.material.color.set(0x1a0b3a); circleShade.material.opacity = 0.55;
      for (const m of [circleMesh, circleRunes, circleMotes, ...circleTrail]) m.material.color.setHex(c.color);
    }

    return { build, resize, draw, setSkin, setCircle, setQuality, artDraw, get quality() { return quality; }, debug: { renderer, camera, scene, rimMat, fpCamera, circleMesh, circleTrail, artSprite, body, artDraw, casters, get art() { return artNow; }, get artFlip() { return artFlip; }, get artView() { return artView; } } };
  }

  root.DuskRender = { create, drawCircle, PARTS, GEO: unit }; // PARTS and the unit shapes also feed tools/icons (collection-book pictures)
})(this);
