// Lumen Isle sound: a tiny WebAudio synth, a step sequencer for the music and one-shot sound effects.
// Everything is generated in code, so there are no audio files to load.

const NOTE = {C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11};
const freq = n => { const m = /^([A-G])([#b]?)(\d)$/.exec(n); if (!m) return 0; const semi = NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (+m[3] + 1) * 12; return 440 * 2 ** ((semi - 69) / 12); };

// ---------- songs ----------
// chords: one per bar (8 eighth-note steps). melody: tokens per eighth, '-' holds, '.' rests, bars split by '|'.
const ARP = [0, 1, 2, 3, 2, 1, 2, 1];
const SONGS = {
  title: {bpm: 84, lead: 'bell', chords: [['C3', 'E3', 'G3'], ['A2', 'C3', 'E3'], ['F2', 'A2', 'C3'], ['G2', 'B2', 'D3']],
    melody: 'E5 - G5 - C6 - B5 A5 | A5 - E5 - C5 - - - | F5 - A5 - C6 - B5 A5 | G5 - - - D5 - - -', drums: 0},
  village: {bpm: 96, lead: 'soft', chords: [['F2', 'A2', 'C3'], ['D2', 'F2', 'A2'], ['Bb1', 'D2', 'F2'], ['C2', 'E2', 'G2']],
    melody: 'A5 - G5 F5 - - C5 - | D5 - F5 - A5 - G5 - | F5 - D5 - Bb4 - C5 D5 | E5 - - - C5 - . . | A5 - C6 - A5 G5 F5 - | D5 - F5 G5 A5 - - - | Bb5 - A5 G5 F5 - D5 - | C5 - E5 - F5 - - -', drums: 1},
  route: {bpm: 116, lead: 'lead', chords: [['G2', 'B2', 'D3'], ['E2', 'G2', 'B2'], ['C2', 'E2', 'G2'], ['D2', 'F#2', 'A2']],
    melody: 'B4 - D5 G5 - F#5 E5 D5 | E5 - - B4 - D5 E5 - | C5 E5 G5 - E5 - C5 - | D5 - F#5 - A5 - - - | B5 - A5 G5 - D5 E5 G5 | E5 - D5 B4 - - G4 A4 | C5 - E5 - G5 - E5 C5 | D5 - - - - - . .', drums: 2},
  grove: {bpm: 72, lead: 'bell', chords: [['A2', 'C3', 'E3'], ['F2', 'A2', 'C3'], ['C3', 'E3', 'G3'], ['E2', 'G#2', 'B2']],
    melody: 'A5 - - E5 - - C6 - | - - A5 - - - . . | G5 - - E5 - - C5 - | B4 - - - G#5 - - -', drums: 0, airy: true},
  cliffs: {bpm: 100, lead: 'soft', chords: [['D2', 'F#2', 'A2'], ['B1', 'D2', 'F#2'], ['G2', 'B2', 'D3'], ['A2', 'C#3', 'E3']],
    melody: 'F#5 - - A5 - - D6 - | C#6 - B5 - - - F#5 - | G5 - - B5 - A5 G5 - | E5 - - - - - . . | F#5 - A5 - B5 - A5 F#5 | D5 - - - B4 - D5 - | G5 - F#5 - E5 - D5 - | C#5 - E5 - A5 - - -', drums: 1},
  meadow: {bpm: 108, lead: 'soft', chords: [['C3', 'E3', 'G3'], ['F2', 'A2', 'C3'], ['A2', 'C3', 'E3'], ['G2', 'B2', 'D3']],
    melody: 'G5 - E5 - G5 A5 G5 - | F5 - A5 - C6 - A5 - | E5 - C5 - E5 - A5 G5 | D5 - - - G5 - - - | E5 G5 C6 - B5 - G5 - | A5 - F5 - C5 - F5 A5 | C6 - B5 A5 E5 - G5 - | D5 - B4 - G5 - - -', drums: 1},
  shore: {bpm: 98, lead: 'bell', chords: [['D2', 'F#2', 'A2'], ['A1', 'C#2', 'E2'], ['B1', 'D2', 'F#2'], ['G1', 'B1', 'D2']],
    melody: 'A5 - - F#5 - D5 - F#5 | E5 - - - C#5 - E5 - | F#5 - D5 - B4 - D5 - | G5 - - - B5 - A5 G5 | F#5 - A5 - D6 - - - | C#6 - A5 - E5 - - - | D5 - F#5 - B5 - A5 F#5 | G5 - - - - - . .', drums: 1, airy: true},
  marsh: {bpm: 78, lead: 'soft', chords: [['D2', 'F2', 'A2'], ['Bb1', 'D2', 'F2'], ['C2', 'E2', 'G2'], ['A1', 'C#2', 'E2']],
    melody: 'A4 - - D5 - - F5 - | E5 - D5 - - - . . | F5 - - D5 - Bb4 - D5 | C5 - - - E5 - - - | D5 - F5 - A5 - G5 F5 | E5 - - C5 - - E5 - | F5 - E5 - D5 - C#5 - | A4 - - - - - . .', drums: 0, airy: true, quiet: true},
  hollow: {bpm: 124, lead: 'lead', chords: [['E2', 'G2', 'B2'], ['C2', 'E2', 'G2'], ['D2', 'F#2', 'A2'], ['B1', 'D#2', 'F#2']],
    melody: 'E5 - - G5 - - B5 - | C6 - B5 - G5 - E5 - | F#5 - - A5 - - D6 - | D#6 - - - B5 - - - | E6 - D6 - B5 - G5 - | C6 - - G5 - E5 C5 - | D5 - F#5 - A5 - C6 - | B5 - - - D#5 - - -', drums: 2},
  ridge: {bpm: 90, lead: 'bell', chords: [['A2', 'C#3', 'E3'], ['F#2', 'A2', 'C#3'], ['D2', 'F#2', 'A2'], ['E2', 'G#2', 'B2']],
    melody: 'E5 - A5 - C#6 - B5 A5 | F#5 - - - A5 - - - | D5 - F#5 - A5 - D6 - | B5 - - - G#5 - E5 - | A5 - C#6 - E6 - D6 C#6 | B5 - - F#5 - - A5 - | F#5 - A5 - D6 - C#6 B5 | E6 - - - - - . .', drums: 1, airy: true},
  indoor: {bpm: 88, lead: 'bell', chords: [['F2', 'A2', 'C3'], ['D2', 'F2', 'A2'], ['Bb1', 'D2', 'F2'], ['C2', 'E2', 'G2']],
    melody: 'C6 - A5 - F5 - A5 - | D6 - - - A5 - - - | Bb5 - F5 - D5 - F5 - | G5 - - - E5 - - -', drums: 0, quiet: true},
  battle: {bpm: 144, lead: 'lead', chords: [['E2', 'G2', 'B2'], ['C2', 'E2', 'G2'], ['D2', 'F#2', 'A2'], ['B1', 'D#2', 'F#2']],
    melody: 'E5 - G5 - B5 - A5 G5 | E5 - - - G5 - A5 - | F#5 - A5 - D6 - C6 B5 | A5 - F#5 - D#5 - - - | B5 - G5 E5 - G5 A5 B5 | C6 - B5 A5 G5 - E5 - | D6 - C6 B5 A5 - F#5 A5 | B5 - - - F#5 - D#5 -', drums: 3, drive: true},
  sanctum: {bpm: 70, lead: 'bell', chords: [['D2', 'F2', 'A2'], ['A#1', 'D2', 'F2'], ['F2', 'A2', 'C3'], ['C2', 'E2', 'G2']],
    melody: 'D5 - - - A5 - - - | A#5 - A5 - G5 - F5 - | F5 - - - C6 - - - | C6 - A#5 - A5 - G5 - | D6 - - - A5 - F5 - | G5 - A#5 - D6 - C6 A#5 | A5 - - - F5 - A5 - | C6 - - - - - . .', drums: 2, airy: true},
  moon: {bpm: 76, lead: 'bell', chords: [['E2', 'G#2', 'B2'], ['C#2', 'E2', 'G#2'], ['A1', 'C#2', 'E2'], ['B1', 'D#2', 'F#2']],
    melody: 'B5 - - E6 - - G#5 - | C#6 - B5 - - - . . | A5 - C#6 - E6 - - - | D#6 - - B5 - - . . | G#5 - B5 - E6 - F#6 - | E6 - C#6 - - - . . | A5 - - C#6 - B5 - A5 | B5 - - - - - . .', drums: 0, airy: true, quiet: true},
  boss: {bpm: 156, lead: 'lead', chords: [['A1', 'C2', 'E2'], ['F1', 'A1', 'C2'], ['G1', 'B1', 'D2'], ['E1', 'G#1', 'B1']],
    melody: 'A5 - C6 - E6 - D6 C6 | A5 - - - F5 - G5 A5 | G5 - B5 - D6 - C6 B5 | G#5 - - - E5 - - - | A5 C6 E6 - D6 C6 B5 A5 | F5 - A5 - C6 - A5 F5 | G5 - D6 - B5 - G5 B5 | E6 - D6 - B5 - G#5 -', drums: 3, drive: true},
  credits: {bpm: 76, lead: 'soft', chords: [['C3', 'E3', 'G3'], ['A2', 'C3', 'E3'], ['F2', 'A2', 'C3'], ['G2', 'B2', 'D3']],
    melody: 'E5 - G5 - C6 - B5 A5 | A5 - E5 - C5 - - - | F5 - A5 - C6 - B5 A5 | G5 - - - D5 - - - | C6 - - B5 A5 - G5 - | A5 - - - E5 - - - | F5 - G5 - A5 - C6 - | B5 - - - G5 - - -', drums: 0}
};

function parse(str) {
  const toks = str.replace(/\|/g, ' ').trim().split(/\s+/), ev = [];
  toks.forEach((t, i) => {
    if (t === '-' || t === '.') return;
    let d = 1; while (toks[i + d] === '-') d++;
    ev[i] = {notes: t.split('+'), dur: d};
  });
  return {ev, len: toks.length};
}
const songCache = {};
function song(id) {
  if (songCache[id]) return songCache[id];
  const s = SONGS[id], m = parse(s.melody), bars = Math.max(s.chords.length, Math.ceil(m.len / 8)), len = bars * 8;
  songCache[id] = {...s, mel: m, len};
  return songCache[id];
}

// ---------- engine ----------
let ctx = null, master, musicBus, sfxBus, verb, noiseBuf;
const settings = (() => { try { return {music: true, sfx: true, fastText: false, minimap: true, tips: true, guide: true, ...JSON.parse(localStorage.getItem('lumen-audio') || '{}')}; } catch (e) { return {music: true, sfx: true, fastText: false, minimap: true, tips: true, guide: true}; } })();
let want = null, playing = null, step = 0, nextT = 0, timer = null, fadeG = null;

function init() {
  if (ctx) return true;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return false;
  ctx = new AC();
  master = ctx.createGain(); master.gain.value = .9;
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 3;
  master.connect(comp); comp.connect(ctx.destination);
  musicBus = ctx.createGain(); musicBus.gain.value = settings.music ? .32 : 0; musicBus.connect(master);
  sfxBus = ctx.createGain(); sfxBus.gain.value = settings.sfx ? .5 : 0; sfxBus.connect(master);
  verb = ctx.createConvolver();
  const len = ctx.sampleRate * 2.2, ir = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2.6; }
  verb.buffer = ir; const vg = ctx.createGain(); vg.gain.value = .35; verb.connect(vg); vg.connect(master);
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const nd = noiseBuf.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) ctx.suspend(); else ctx.resume(); });
  return true;
}

function voice(bus, f, t, dur, {type = 'triangle', vol = .2, a = .01, rel = .12, cut = 0, send = .2, detune = 0, slide = 0} = {}) {
  if (!f) return;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (detune) o.detune.value = detune;
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f * slide), t + dur);
  let node = o;
  if (cut) { const fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = cut; o.connect(fl); node = fl; }
  node.connect(g); g.connect(bus);
  if (send) { const s = ctx.createGain(); s.gain.value = send; g.connect(s); s.connect(verb); }
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + a);
  g.gain.setValueAtTime(vol, t + Math.max(a, dur - rel)); g.gain.exponentialRampToValueAtTime(.0001, t + dur + rel);
  o.start(t); o.stop(t + dur + rel + .05);
}
function bell(bus, f, t, vol = .12, decay = 1.4) {
  for (const [m, v] of [[1, 1], [2.01, .35], [3.98, .12]]) {
    const o = ctx.createOscillator(), g = ctx.createGain(), s = ctx.createGain();
    o.type = 'sine'; o.frequency.value = f * m; o.connect(g); g.connect(bus); s.gain.value = .45; g.connect(s); s.connect(verb);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * v, t + .005); g.gain.exponentialRampToValueAtTime(.0001, t + decay / m);
    o.start(t); o.stop(t + decay + .05);
  }
}
function noise(bus, t, dur, {vol = .1, hp = 0, lp = 0, send = 0} = {}) {
  const src = ctx.createBufferSource(), g = ctx.createGain(); src.buffer = noiseBuf;
  let node = src;
  if (hp) { const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp; node.connect(f); node = f; }
  if (lp) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; node.connect(f); node = f; }
  node.connect(g); g.connect(bus);
  if (send) { const s = ctx.createGain(); s.gain.value = send; g.connect(s); s.connect(verb); }
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  src.start(t); src.stop(t + dur + .02);
}

function playStep(s, i, t, bus) {
  const spb = 60 / s.bpm / 2, bar = Math.floor(i / 8) % s.chords.length, pos = i % 8, ch = s.chords[bar];
  const q = s.quiet ? .6 : 1;
  if (pos === 0) for (const n of ch) voice(bus, freq(n) * 2, t, spb * 8, {type: 'sawtooth', vol: .028 * q, a: .25, rel: .4, cut: s.drive ? 1400 : 900, send: .5, detune: 6});
  const arpN = [ch[0], ch[1], ch[2], ch[0].replace(/\d/, d => +d + 1)][ARP[pos]];
  if (!s.airy || pos % 2 === 0) voice(bus, freq(arpN) * 2, t, spb * .9, {type: s.drive ? 'square' : 'triangle', vol: (s.drive ? .03 : .045) * q, a: .005, rel: .08, cut: 2400, send: .25});
  if (!s.quiet && (pos === 0 || pos === 4 || (s.drive && pos % 2 === 0))) voice(bus, freq(ch[0]), t, spb * (s.drive ? .9 : 1.8), {type: 'triangle', vol: .16, a: .005, rel: .06, send: 0});
  const m = s.mel.ev[i % s.mel.len];
  if (m) for (const n of m.notes) {
    const f = freq(n), d = spb * m.dur;
    if (s.lead === 'bell') bell(bus, f, t, .1 * q, Math.max(1, d * 2));
    else if (s.lead === 'lead') voice(bus, f, t, d * .95, {type: 'square', vol: .045, a: .01, rel: .1, cut: 2600, send: .3});
    else voice(bus, f, t, d * .95, {type: 'triangle', vol: .11, a: .03, rel: .18, send: .35});
  }
  if (s.drums >= 1 && pos % 2 === 1) noise(bus, t, .04, {vol: .025, hp: 7000});
  if (s.drums >= 2 && (pos === 0 || pos === 4)) voice(bus, 120, t, .12, {type: 'sine', vol: .25, a: .002, rel: .05, slide: .35, send: 0});
  if (s.drums >= 3 && (pos === 2 || pos === 6)) noise(bus, t, .12, {vol: .09, hp: 1200, lp: 6000, send: .15});
}

function tick() {
  if (!ctx || !playing) return;
  const s = song(playing.id), spb = 60 / s.bpm / 2;
  while (nextT < ctx.currentTime + .2) {
    playStep(s, step, nextT, playing.bus);
    step = (step + 1) % s.len; nextT += spb;
  }
}
function startSong(id) {
  if (!ctx || !SONGS[id]) return;
  const old = playing;
  if (old) { old.bus.gain.setTargetAtTime(0, ctx.currentTime, .25); setTimeout(() => old.bus.disconnect(), 1500); }
  const bus = ctx.createGain(); bus.gain.value = 0; bus.connect(musicBus); bus.gain.setTargetAtTime(1, ctx.currentTime + .15, .3);
  playing = {id, bus}; step = 0; nextT = ctx.currentTime + .12;
  if (!timer) timer = setInterval(tick, 30);
}

// ---------- sound effects ----------
const FX = {
  blip(t) { voice(sfxBus, 660 + Math.random() * 40, t, .025, {type: 'square', vol: .03, a: .002, rel: .02, cut: 2000, send: 0}); },
  move(t) { voice(sfxBus, 880, t, .03, {type: 'triangle', vol: .12, a: .002, rel: .03, send: 0}); },
  select(t) { voice(sfxBus, 990, t, .05, {type: 'triangle', vol: .14, rel: .04, send: .1}); voice(sfxBus, 1480, t + .05, .07, {type: 'triangle', vol: .12, rel: .06, send: .1}); },
  back(t) { voice(sfxBus, 660, t, .05, {type: 'triangle', vol: .12, rel: .04, send: 0}); voice(sfxBus, 440, t + .05, .07, {type: 'triangle', vol: .1, rel: .05, send: 0}); },
  bump(t) { voice(sfxBus, 140, t, .08, {type: 'sine', vol: .25, a: .002, rel: .04, slide: .6, send: 0}); },
  door(t) { noise(sfxBus, t, .35, {vol: .12, lp: 900, send: .2}); voice(sfxBus, 220, t, .2, {type: 'triangle', vol: .08, slide: 1.5, send: .2}); },
  item(t) { ['C6', 'E6', 'G6', 'C7'].forEach((n, i) => bell(sfxBus, freq(n), t + i * .08, .16, 1.2)); },
  heal(t) { ['G5', 'B5', 'D6', 'G6', 'B6'].forEach((n, i) => bell(sfxBus, freq(n), t + i * .07, .12, 1)); },
  encounter(t) { [0, 1, 2, 3].forEach(i => voice(sfxBus, 330 * 2 ** (i / 4), t + i * .06, .09, {type: 'square', vol: .07, cut: 3000, send: .1})); },
  hit(t) { noise(sfxBus, t, .16, {vol: .3, lp: 2400}); voice(sfxBus, 180, t, .14, {type: 'sine', vol: .35, slide: .4, send: 0}); },
  super(t) { FX.hit(t); voice(sfxBus, 880, t + .05, .12, {type: 'square', vol: .06, slide: 1.6, cut: 3000, send: .2}); },
  weak(t) { noise(sfxBus, t, .1, {vol: .15, lp: 900}); },
  faint(t) { voice(sfxBus, 520, t, .6, {type: 'triangle', vol: .16, slide: .3, send: .3}); },
  throw(t) { noise(sfxBus, t, .3, {vol: .12, hp: 1500, send: .1}); voice(sfxBus, 400, t, .3, {type: 'sine', vol: .08, slide: 2.5, send: .1}); },
  wobble(t) { voice(sfxBus, 300, t, .05, {type: 'square', vol: .06, cut: 1500, send: 0}); voice(sfxBus, 260, t + .12, .05, {type: 'square', vol: .06, cut: 1500, send: 0}); },
  caught(t) { ['G5', 'C6', 'E6', 'G6'].forEach((n, i) => voice(sfxBus, freq(n), t + i * .1, .12, {type: 'square', vol: .06, cut: 3000, send: .3})); bell(sfxBus, freq('C7'), t + .45, .18, 1.6); },
  levelup(t) { ['C5', 'E5', 'G5', 'C6', 'E6'].forEach((n, i) => voice(sfxBus, freq(n), t + i * .07, .1, {type: 'square', vol: .06, cut: 3200, send: .3})); },
  victory(t) { [['C5', 0], ['E5', .12], ['G5', .24], ['C6', .36], ['G5', .6], ['C6', .72]].forEach(([n, d]) => voice(sfxBus, freq(n), t + d, d > .5 ? .5 : .1, {type: 'square', vol: .06, cut: 3000, send: .35})); },
  ignite(t) { noise(sfxBus, t, .45, {vol: .22, lp: 1800, send: .2}); voice(sfxBus, 180, t, .35, {type: 'sawtooth', vol: .08, slide: 2.2, cut: 900, send: .3}); },
  rumble(t) { for (let i = 0; i < 6; i++) noise(sfxBus, t + i * .2, .5, {vol: .35, lp: 180, send: .2}); voice(sfxBus, 48, t, 1.3, {type: 'sawtooth', vol: .2, cut: 160, a: .3, rel: .3, send: .2}); },
  roar(t) { voice(sfxBus, 260, t, .9, {type: 'sawtooth', vol: .16, slide: .35, cut: 1400, a: .05, send: .4}); voice(sfxBus, 196, t + .05, .9, {type: 'square', vol: .08, slide: .4, cut: 900, send: .4}); noise(sfxBus, t, 1, {vol: .25, lp: 600, send: .3}); },
  evolve(t) { for (let i = 0; i < 12; i++) bell(sfxBus, freq('C5') * 2 ** (i / 6), t + i * .1, .08, .8); },
  swap(t) { voice(sfxBus, 500, t, .15, {type: 'triangle', vol: .1, slide: 1.8, send: .2}); },
  status(t) { voice(sfxBus, 300, t, .25, {type: 'triangle', vol: .1, slide: .7, send: .2}); voice(sfxBus, 360, t + .08, .2, {type: 'triangle', vol: .08, slide: .7, send: .2}); },
  gust(t) { noise(sfxBus, t, .7, {vol: .22, hp: 700, send: .3}); voice(sfxBus, 300, t, .6, {type: 'sine', vol: .06, slide: 2.2, send: .3}); },
  chime(t) { bell(sfxBus, freq('E6'), t, .1, 1.4); bell(sfxBus, freq('B6'), t + .12, .08, 1.4); }
};

let lastBlip = 0;
export const Sound = {
  settings,
  get current() { return playing ? playing.id : null; },
  get state() { return ctx ? ctx.state : 'none'; },
  unlock() {
    if (!init()) return;
    if (ctx.state === 'suspended') ctx.resume();
    if (want && (!playing || playing.id !== want)) startSong(want);
  },
  stop() { want = null; if (playing && ctx) { const old = playing; old.bus.gain.setTargetAtTime(0, ctx.currentTime, .2); setTimeout(() => old.bus.disconnect(), 1200); playing = null; } },
  music(id) { want = id; if (ctx && ctx.state !== 'closed' && (!playing || playing.id !== id)) startSong(id); },
  sfx(name) { if (!ctx || !settings.sfx || !FX[name]) return; FX[name](ctx.currentTime + .01); },
  blip() { if (!ctx || !settings.sfx) return; const n = ctx.currentTime; if (n - lastBlip < .07) return; lastBlip = n; FX.blip(n); },
  set(key, on) {
    settings[key] = on;
    try { localStorage.setItem('lumen-audio', JSON.stringify(settings)); } catch (e) {}
    if (ctx) { musicBus.gain.setTargetAtTime(settings.music ? .32 : 0, ctx.currentTime, .1); sfxBus.gain.setTargetAtTime(settings.sfx ? .5 : 0, ctx.currentTime, .05); }
  }
};
