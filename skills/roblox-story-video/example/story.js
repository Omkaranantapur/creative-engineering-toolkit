// Example: "The Well That Gives Two". Shows every part of the kit in about 22 seconds.
import * as K from 'kit';
const { fx, item, animal, at } = K;
// One function per place, so every shot in that place matches.
function village(S, o = {}) {
  S.add(K.ground('grass'), K.patch('paving', 26, 60, 0, 0), at(K.well(), 0, 0, 0));
  S.add(at(K.house({ wall: '#ffe3bd', roof: '#d9502e' }), -13, 0, -15, .35), at(K.house({ wall: '#cfeaf2', roof: '#2f69c9' }), 0, 0, -24), at(K.house({ wall: '#ffd3d8', roof: '#7d3fd0' }), 13, 0, -16, -.35), at(K.house({ wall: '#e8f2c4', roof: '#e59a1f' }), 24, 0, -6, -1), at(K.house({ wall: '#fff', roof: '#c8372d' }), -24, 0, -5, 1));
  S.add(at(K.tree('round'), -8, 0, -20), at(K.tree('round', 1.2), 8, 0, -22), at(K.tree('pine', 1.2), 18, 0, -22), at(K.tree('pine'), -20, 0, -18), at(K.hill(50), -40, -2, -110), at(K.hill(60, '#46b23c'), 45, -2, -130), at(K.cloud(3, 2), -26, 36, -90), at(K.cloud(4, 5), 34, 46, -110));
  const b = K.bunting(24, 18); b.position.set(0, 9, -9); S.add(b);
  if (!o.noBits) S.add(fx.drift({ n: 36, color: '#ffffff', size: [.16, .1, .02], area: [-9, 0, -7, 9, 10, 9] }));
}
const dropIn = (o, t, t0, from, h = 3.4) => { const q = K.clamp((t - t0) / .55); o.position.set(K.lerp(from[0], 0, q), K.lerp(from[1], 1, q) + h * Math.sin(Math.PI * q), K.lerp(from[2], 0, q)); o.rotation.x = q * 9; o.visible = q < 1; };
const popOut = (o, t, t0, to, h = 5) => { const q = K.clamp((t - t0) / .6); o.visible = t > t0; o.position.set(K.lerp(0, to[0], q), K.lerp(1, to[1], q) + h * Math.sin(Math.PI * q), K.lerp(0, to[2], q)); if (q < 1) o.rotation.x = q * 6.28; else o.rotation.x = 0; };

export default {
  title: 'The Well That Gives Two', size: [720, 1280], fps: 30, time: 'day',
  cast: {
    pip: { shirt: '#ff7a1f', accent: '#ffffff', print: 'bolt', pants: '#27406f', hair: 'curly', hairColor: '#7a2f16', freckles: true, skin: '#f3c39b' },
    bro: { shirt: '#39b86b', accent: '#ffe14a', print: 'stripes', pants: '#41506b', hair: 'beanie', hat: 'beanie', hatColor: '#ffc928', hairColor: '#7a2f16', skin: '#f3c39b', size: .72 },
    baker: { shirt: '#f6f1e6', accent: '#e9b0b8', print: 'apron', pants: '#5a3a26', hair: 'short', hairColor: '#2a1c18', hat: 'chef', hatColor: '#ffffff', mustache: '#2a1c18', skin: '#c98a5c' },
    grandpa: { shirt: '#8a4fd0', accent: '#3d2c6b', print: 'overalls', pants: '#3d2c6b', hair: 'short', hairColor: '#eceae4', beard: '#eceae4', glasses: true, skin: '#e9b48c' },
  },
  shots: [
    { cue: 'In our village', music: 'playful', sfx: [['whoosh', 0, .5], ['ding', 'well', .5]], cam: { from: [1.6, 2.8, 11.5], to: [1.2, 6.8, 20], look: [1, 3, 0], lookTo: [0, 4, 0], fov: 70, ease: 'inout' },
      stage(S) { village(S); const p = S.cast('pip').at(3.3, 0, 3.2, .25), twin = S.cast('pip').at(-3.6, 0, -5.5, .5); // the clue: a second Pip in the background
        const f = K.crowd(S, 5, (i) => [[-6, 0, -3, 1], [7, 0, -5, -.8], [10, 0, 1, -1.2], [-9, 0, 3, 1.2], [5, 0, -9, 0]][i]);
        return (t, p1, T, v) => { p.blink = false; p.pose([[0, 'wave'], [1.1, 'point', { rz: -.5 }]], t).face('happy').mouth(v); twin.pose('idle', T); f.forEach((c, i) => c.pose(i % 2 ? 'walk' : 'talk', T)); }; } },
    { cue: 'Drop anything in', time: 'gold', sfx: [['sparkle', .1, .7], ['pop', 'two', 1]], cam: { from: [0, 6.6, 8.4], to: [0, 5.2, 6], look: [0, 2.2, 0], fov: 68, ease: 'inout' },
      stage(S) { S.add(K.ground('dirt'), K.well(), fx.rays([0, 3.4, 0], { size: 9 }), fx.drift({ n: 60, color: '#ffe28a' })); const one = item('coin'), a = item('coin'), b = item('coin'); S.add(one, a, b); const z = S.word('two');
        return t => { dropIn(one, t, .25, [2.6, 3.5, 2.5], 1.4); for (const [o, s] of [[a, -1], [b, 1]]) { o.visible = t > z; o.position.set(s * K.ease.back(K.clamp((t - z) * 4)) * .95, 1.4 + 2.1 * K.ease.back(K.clamp((t - z) * 4)), 1.4); o.rotation.y = t * 5; o.scale.setScalar(1.5); } }; } },
    { cue: 'The baker dropped', sfx: [['pop', .15], ['splash', 'one', .8]], cam: { from: [1.8, 3.2, 10.6], to: [.9, 3.2, 9], look: [-1.2, 2.9, .4], fov: 70 },
      stage(S) { village(S); const c = S.cast('baker').at(-3.1, 0, 1.6, .9), b = item('bread'); S.add(b); const d = S.word('one') - .35; S.add(fx.splash(d + .55, [0, 1.6, 0]));
        return (t, p, T) => { c.pose([[0, 'hold'], [d, 'raise'], [d + .5, 'idle']], t).face(t > d ? 'smug' : 'happy'); dropIn(b, t, d, [-2.5, 3, 2.4]); if (t < d) b.rotation.set(0, 1, 0); }; } },
    { cue: 'Two breads', lead: .1, sfx: [['pop', 0], ['tada', .1, .55]], cam: { from: [-1.6, 2.6, 10.5], to: [-1.9, 3, 8.6], look: [-2.3, 4.1, 1.8], fov: 70, ease: 'snap' },
      stage(S) { village(S); const c = S.cast('baker').at(-2.3, 0, 1.8, .12), a = item('bread'), b = item('bread'); c.hold(a, 'l').hold(b, 'r'); a.position.set(0, -.6, .3); b.position.set(0, -.6, .3); S.add(fx.confetti(.05, [-2.2, 3, 1.4], { n: 60 })); return (t, p, T) => c.pose('cheer', T).face('happy').mouth(.8); } },
    { cue: 'Grandpa dropped', sfx: [['slide_down', 'one', .5], ['splash', 'chicken', .8]], cam: { from: [-1.8, 2.4, 10.6], to: [-1, 2.6, 9], look: [1.2, 2.9, .4], fov: 70 },
      stage(S) { village(S); const c = S.cast('grandpa').at(3.2, 0, 1.4, -.9), h = animal('chicken'); S.add(h); const d = S.word('one') - .1; S.add(fx.splash(d + .55, [0, 1.6, 0]), fx.burst(d + .5, [0, 2, 0], { colors: ['#ffffff'], n: 26, size: [.3, .1, .02] }));
        return (t, p, T) => { c.pose([[0, 'hold'], [d, 'raise'], [d + .5, 'think']], t).face('neutral'); dropIn(h.root, t, d, [2.4, 2.5, 2.2]); if (t < d) h.root.rotation.set(0, -.7 + Math.sin(T * 20) * .15, 0); }; } },
    { cue: 'Two chickens', lead: .1, sfx: [['pop', 0], ['boing', .1, .6]], cam: { from: [.6, 1.5, 9], to: [.9, 1.9, 7.6], look: [1.5, 3.2, 1], fov: 70, ease: 'out' },
      stage(S) { village(S); const c = S.cast('grandpa').at(2.7, 0, .4, -.45), a = animal('chicken'), b = animal('chicken'); c.wear(a.root); S.add(b); a.at(0, 1.35, 0, .3, .85); S.add(fx.burst(0, [1.5, 3, 1.5], { colors: ['#ffffff'], n: 40, size: [.3, .1, .02] })); return (t, p, T) => { c.pose('shock', T).face('shock'); a.idle(T * 3); b.at(-.9 + t * .8, Math.abs(Math.sin(t * 12)) * .35, 2.6, 1.2, 1.1).idle(T * 3); }; } },
    { cue: 'I dropped in my', music: 'tense', sfx: [['rustle', .1, .6], ['splash', 'homework', .7]], cam: { from: [.2, 3.2, 10], to: [-.2, 3.3, 8.2], look: [-1.1, 3, .4], fov: 70, ease: 'inout' },
      stage(S) { village(S); const c = S.cast('pip').at(-2.7, 0, 1.7, .75), h = item('paper'); S.add(h); const d = S.word('homework') - .3; S.add(fx.splash(d + .55, [0, 1.6, 0])); return (t, p, T, v) => { c.pose([[0, 'hold'], [d, 'raise'], [d + .4, 'idle']], t).face(t > d ? 'smug' : 'worried').mouth(v); dropIn(h, t, d, [-1.5, 3.2, 2.6], 2.6); if (t < d) h.rotation.set(-.2, .5, 0); }; } },
    { cue: 'Two homeworks', music: 'none', sfx: [['pop', 0], ['scratch', 0, .9]], cam: { from: [0, 3.6, 11], to: [0, 3.8, 9], look: [0, 3.5, 2], fov: 66, ease: 'snap' },
      stage(S) { village(S); const c = S.cast('pip').at(0, 0, 2.2, 0), a = item('paper'), b = item('paper'); S.add(at(a, 1.4, 3.1, 3.9, -.12), at(b, -1.4, 3.1, 3.9, .12));
        return (t, p, T) => { c.pose('hold', T, { lz: .1, rz: .1 }).face('sad'); a.rotation.z = .05 * Math.sin(T * 9); b.rotation.z = -.05 * Math.sin(T * 9); }; } },
    { cue: "That's worse", sfx: [['fail', 0, .8]], cam: { from: [0, 4.4, 7.4], to: [0, 4.6, 6.2], look: [0, 4.2, 2], fov: 58 },
      stage(S) { village(S); const c = S.cast('pip').at(0, 0, 2.2, 0); return (t, p, T, v) => c.pose([[0, 'idle'], [.35, 'shrug']], t).face('angry').mouth(v); } },
    { cue: 'Then my little', sfx: [['footstep', .1], ['footstep', .3], ['footstep', .5], ['slide_down', 'fell', .8], ['splash', 'in', 1]], cam: { from: [1.8, 2.4, 11.4], to: [1.2, 2.9, 10], look: [-.6, 2.9, 0], fov: 72, shake: .4 },
      stage(S) { village(S); const c = S.cast('pip').at(-3.6, 0, 1.4, .9), b = S.cast('bro'), d = S.word('fell') - .1; S.add(fx.splash(d + .5, [0, 1.6, 0], { n: 90, up: 13 }));
        return (t, p, T) => { const q = K.clamp(t / d), j = K.clamp((t - d) / .5); b.at(K.lerp(8, 2.3, q) - 2.3 * j, j ? 3.0 * Math.sin(Math.PI * j) - 2 * j : 0, 1.2 - 1.2 * j, -1.57).pose(j ? 'flail' : 'run', T).face(j ? 'shock' : 'happy'); b.root.visible = j < 1; c.pose(t > d ? 'shock' : 'idle', T).face(t > d ? 'shock' : 'neutral'); }; } },
    { cue: 'Now I have', music: 'party', lead: .5, sfx: [['pop', .1], ['pop', .28], ['cheer', .5, .5]], cam: { from: [0, 2.8, 14], to: [0, 3, 11.4], look: [0, 3, 2], fov: 66, ease: 'inout' },
      stage(S) { village(S); const c = S.cast('pip').at(0, 0, 3.0, 0), a = S.cast('bro'), b = S.cast('bro'); S.add(fx.splash(.08, [0, 1.6, 0]), fx.confetti(.5, [0, 4, 1]));
        return (t, p, T, v) => { [[a, -2.7, .1], [b, 2.7, .28]].forEach(([k, x, z]) => { const q = K.clamp((t - z) / .55); k.root.visible = q > 0; k.at(x * q, 5 * Math.sin(Math.PI * q), 3.6 * q, 0).pose(q < 1 ? 'flail' : 'dance', T).face('happy').mouth(.7); }); c.pose([[0, 'idle'], [.8, 'facepalm']], t).face(t > .8 ? 'closed' : 'shock').mouth(t > .8 ? 0 : v); }; } },
    { cue: 'But watch the', music: 'warm', sfx: [['suspense', 0, .6]], cam: { from: [0, 4.2, 9.2], to: [0, 4.6, 6.6], look: [0, 4.2, 2], fov: 58 },
      stage(S) { village(S); const c = S.cast('pip').at(0, 0, 2.4, 0); return (t, p, T, v) => c.pose([[0, 'talk'], [.9, 'point']], t).face('smug').mouth(v); } },
    { cue: 'There were already', sfx: [['ding', 'two', .8], ['sparkle', 'me', .5]], cam: { from: [0, 3.4, 13], to: [0, 3.6, 11.8], look: [0, 3.4, 2], fov: 66, ease: 'inout' },
      stage(S) { village(S); const a = S.cast('pip').at(0, 0, 2.6, 0), b = S.cast('pip'), d = S.word('two'); S.add(fx.glint([1.2, 5.6, 3.4], { at: d }));
        return (t, p, T, v) => { const q = K.ease.back(K.clamp((t - d + .25) * 3.4)); a.at(-2.0 * q, 0, 2.6, .12 * q).pose('idle', T).face('smug').mouth(v); b.at(2.0 * q, 0, 2.4, -.12).pose([[0, 'idle'], [d + .2, 'wave']], t).face('smug'); }; } },
  ],
};
