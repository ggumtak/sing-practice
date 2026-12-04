/* Offline stereo Yamaha C5 (Salamander Grand Piano V3, Alexander Holm, CC BY 3.0).
 * Load just the notes a round needs; a bounded cache is important when Android backgrounds the WebView.
 * Provides a studio master chain (EQ + intimate vocal-room ambience + gentle leveling),
 * expressive musical phrasing, rolled chords, midpoint-sampled glides, and an acoustic woodblock metronome.
 */
(function () {
'use strict';

const keys = Array.from({ length: 22 }, (_, i) => 33 + i * 3);
const nearest = midi => keys.reduce((a, k) => Math.abs(k - midi) < Math.abs(a - midi) ? k : a, keys[0]);
const layer = vol => vol >= 0.23 ? 12 : 8;
const id = (midi, vol) => `${nearest(midi)}v${layer(vol)}`;

/* Deterministic PRNG (Mulberry32) so the procedural room IR renders identically across runs and devices. */
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* Intimate 0.20s stereo vocal-room impulse response:
 * - Warm wood-damped early reflections around 7 / 13 / 21 / 31 ms with gentle L/R decorrelation
 * - Warm low-passed diffuse tail that keeps bass clean and pitch clarity razor-sharp
 * - Final 35 ms cosine-tapered to exact 0 so note releases finish cleanly well before 3.6 s
 */
function createRoomIR(ctx) {
  const sr = ctx.sampleRate || 48000;
  const dur = 0.20;
  const len = Math.max(2, Math.round(sr * dur));
  const ir = ctx.createBuffer(2, len, sr);
  const taperLen = Math.min(len, Math.max(2, Math.round(sr * 0.035)));
  const taperStart = len - taperLen;

  /* Early reflection clusters (~7, 13, 21, 31 ms) with subtle Haas-style L/R decorrelation */
  const taps = [
    [[0.0070, 0.54], [0.0134, -0.38], [0.0206, 0.28], [0.0316, -0.20]],
    [[0.0077, 0.50], [0.0126, 0.39],  [0.0217, -0.27], [0.0304, 0.21]]
  ];
  const seeds = [0x59414D41, 0x43354752]; /* 'YAMA', 'C5GR' */

  /* 1-pole filter coefficients for warm diffuse tail (~2.6 kHz LPF, ~110 Hz HPF) */
  const lpA = 1 - Math.exp(-2 * Math.PI * 2600 / sr);
  const hpA = Math.exp(-2 * Math.PI * 110 / sr);
  const tailStart = Math.round(sr * 0.010);
  const tailRise = Math.max(1, Math.round(sr * 0.016));

  let energySum = 0;
  const channels = [ir.getChannelData(0), ir.getChannelData(1)];

  for (let c = 0; c < 2; c++) {
    const ch = channels[c];
    const rng = mulberry32(seeds[c]);

    /* Soft wall-absorbed early reflections (3-tap smoothing kernel avoids metallic comb spikes) */
    for (const [sec, amp] of taps[c]) {
      const idx = Math.round(sec * sr);
      if (idx > 0 && idx < len - 1) {
        ch[idx - 1] += amp * 0.25;
        ch[idx]     += amp * 0.50;
        ch[idx + 1] += amp * 0.25;
      } else if (idx >= 0 && idx < len) {
        ch[idx] += amp;
      }
    }

    /* Warm low-passed damped diffuse tail */
    let lp = 0, hp = 0, prevIn = 0;
    for (let i = tailStart; i < len; i++) {
      const t = i / sr;
      const noise = rng() * 2 - 1;
      lp += lpA * (noise - lp);
      hp = hpA * (hp + lp - prevIn);
      prevIn = lp;
      const fadeIn = i < tailStart + tailRise ? (i - tailStart) / tailRise : 1;
      const decay = Math.exp(-t / 0.048);
      ch[i] += hp * fadeIn * decay * 0.18;
    }

    /* Final 35 ms cosine taper to exact 0 (applied after all filtering) */
    const denom = Math.max(1, taperLen - 1);
    for (let i = taperStart; i < len; i++) {
      const u = (i - taperStart) / denom;
      ch[i] *= 0.5 * (1 + Math.cos(Math.PI * u));
    }
    ch[len - 1] = 0;

    for (let i = 0; i < len; i++) energySum += ch[i] * ch[i];
  }

  /* Equal-channel L2 normalization (preserves stereo balance and predictable wet gain) */
  const norm = Math.sqrt(energySum * 0.5);
  if (norm > 0 && Number.isFinite(norm)) {
    const scale = 1 / norm;
    for (let c = 0; c < 2; c++) {
      const ch = channels[c];
      for (let i = 0; i < len; i++) ch[i] *= scale;
      ch[len - 1] = 0;
    }
  }
  return ir;
}

/* Studio master chain:
 * input (0.88) -> HPF (35Hz, Q0.7) -> Warmth LowShelf (160Hz, +1.5dB) -> Presence Peaking (2800Hz, -1.5dB, Q1.2)
 *   -> Dry (1.0) + Convolver (0.20s stereo room IR) -> Wet (0.14 ON / 0.0 OFF)
 *   -> DynamicsCompressor (-10dB, 1.8:1, knee 14, atk 12ms, rel 160ms) -> ctx.destination
 */
function createMaster(ctx, opts) {
  const o = opts || {};
  const wetLevel = typeof o.wet === 'number' && Number.isFinite(o.wet) ? Math.max(0, o.wet) : 0.14;
  let reverbOn = o.reverb !== false;
  let disposed = false;

  const input = ctx.createGain();
  input.gain.value = 0.88;

  const hpf = ctx.createBiquadFilter();
  hpf.type = 'highpass';
  hpf.frequency.value = 35;
  hpf.Q.value = 0.7;

  const warmth = ctx.createBiquadFilter();
  warmth.type = 'lowshelf';
  warmth.frequency.value = 160;
  warmth.gain.value = 1.5;

  const presence = ctx.createBiquadFilter();
  presence.type = 'peaking';
  presence.frequency.value = 2800;
  presence.gain.value = -1.5;
  presence.Q.value = 1.2;

  const dryGain = ctx.createGain();
  dryGain.gain.value = 1.0;

  const convolver = ctx.createConvolver();
  convolver.normalize = false;
  convolver.buffer = createRoomIR(ctx);

  const wetGain = ctx.createGain();
  wetGain.gain.value = reverbOn ? wetLevel : 0.0;

  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -10;
  comp.ratio.value = 1.8;
  comp.knee.value = 14;
  comp.attack.value = 0.012;
  comp.release.value = 0.16;

  input.connect(hpf);
  hpf.connect(warmth);
  warmth.connect(presence);

  presence.connect(dryGain);
  dryGain.connect(comp);

  presence.connect(convolver);
  convolver.connect(wetGain);
  wetGain.connect(comp);

  comp.connect(ctx.destination);

  let audioCtx = ctx;
  let nodes = { input, hpf, warmth, presence, dryGain, convolver, wetGain, comp };
  const isOffline = typeof OfflineAudioContext !== 'undefined' && ctx instanceof OfflineAudioContext;

  function setReverb(on) {
    reverbOn = !!on;
    if (disposed || !nodes || !audioCtx) return;
    const target = reverbOn ? wetLevel : 0.0;
    const now = audioCtx.currentTime;
    try {
      nodes.wetGain.gain.cancelScheduledValues(now);
      if (isOffline || (now === 0 && audioCtx.state !== 'running')) {
        nodes.wetGain.gain.setValueAtTime(target, now);
        nodes.wetGain.gain.value = target;
      } else {
        nodes.wetGain.gain.setValueAtTime(nodes.wetGain.gain.value, now);
        nodes.wetGain.gain.linearRampToValueAtTime(target, now + 0.025);
      }
    } catch (e) {
      nodes.wetGain.gain.value = target;
    }
  }

  function isReverbOn() { return reverbOn; }

  function dispose() {
    if (disposed) return;
    disposed = true;
    if (nodes) {
      const list = [nodes.input, nodes.hpf, nodes.warmth, nodes.presence, nodes.dryGain, nodes.convolver, nodes.wetGain, nodes.comp];
      for (const n of list) {
        try { n.disconnect(); } catch (e) { /* ignore */ }
      }
      try { nodes.convolver.buffer = null; } catch (e) { /* ignore */ }
      nodes = null;
    }
    audioCtx = null;
  }

  return { input, setReverb, isReverbOn, dispose };
}

/* Subtle musical phrasing for scale notes:
 * - Warm root anchor on i === 0
 * - Gentle emphasis on melodic peak (softer on repeated peak strikes)
 * - Slightly softer rapid 8th passing notes
 * - Always keeps melody notes >= 0.235 when baseVol >= 0.25 so they stay on the v12 velocity layer
 */
function phraseVol(baseVol, i, steps, d) {
  if (!Array.isArray(steps) || !steps.length || i < 0 || i >= steps.length) return baseVol;
  let hi = steps[0], lo = steps[0];
  for (let j = 1; j < steps.length; j++) {
    if (steps[j] > hi) hi = steps[j];
    if (steps[j] < lo) lo = steps[j];
  }
  const hasPeak = hi > lo;
  const isLast = i === steps.length - 1;
  const isFast = Array.isArray(d) && d[i] > 0 && d[i] <= 0.5;

  let m = 1.0;
  if (i === 0) {
    m = 1.04;
  } else if (hasPeak && steps[i] === hi) {
    m = steps[i - 1] === hi ? 1.01 : 1.05;
  } else if (isLast) {
    m = 0.97;
  } else if (isFast) {
    m = (i % 2 === 1) ? 0.91 : 0.95;
  }

  let v = baseVol * m;
  if (baseVol >= 0.25 && v < 0.235) v = 0.235;
  else if (baseVol >= 0.23 && v < 0.23) v = 0.23;
  else if (baseVol < 0.23 && v >= 0.23) v = 0.229;
  return v;
}

/* Register-adaptive damper release: fuller bass felt ring, crisp upper treble, exact 0.16s final damper */
function releaseFor(midi, isLast) {
  return isLast ? 0.16 : midi < 48 ? 0.21 : midi > 72 ? 0.14 : 0.17;
}

/* Midpoint sample pitch for vocal-inflection glides: cuts pitch-shift excursion in half */
function glideSampleMidi(midis) {
  if (!Array.isArray(midis) || !midis.length) return null;
  let lo = midis[0], hi = midis[0];
  for (let i = 1; i < midis.length; i++) {
    if (midis[i] < lo) lo = midis[i];
    if (midis[i] > hi) hi = midis[i];
  }
  return Math.round((lo + hi) / 2);
}

/* Acoustic woodblock / clave tap: two tuned partials (fundamental + x2.75 at -14 dB), 2ms attack, 38ms decay */
function scheduleWoodblock(ctx, dest, t, accent = false) {
  const f0 = accent ? 980 : 760;
  const vol = accent ? 0.055 : 0.042;
  const o1 = ctx.createOscillator();
  const o2 = ctx.createOscillator();
  const g2 = ctx.createGain();
  const g = ctx.createGain();

  o1.type = 'triangle';
  o1.frequency.value = f0;
  o2.type = 'sine';
  o2.frequency.value = f0 * 2.75;

  /* -14 dB overtone partial that damps slightly faster like real rosewood */
  const overtoneGain = Math.pow(10, -14 / 20);
  g2.gain.setValueAtTime(overtoneGain, t);
  g2.gain.exponentialRampToValueAtTime(overtoneGain * 0.25, t + 0.024);

  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.002);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.040);
  g.gain.linearRampToValueAtTime(0, t + 0.048);

  o1.connect(g);
  o2.connect(g2);
  g2.connect(g);
  g.connect(dest);

  const end = t + 0.05;
  o1.start(t); o1.stop(end);
  o2.start(t); o2.stop(end);
  return { g, os: [o1, o2], t, end };
}

/* Tracks active load epoch so background prefetch never evicts buffers needed by the active round */
let loadEpoch = 0;
let epochOpen = false;
const keyEpoch = new Map();
const requiredKeys = new Set();

function beginLoadEpoch() {
  if (!epochOpen) {
    loadEpoch++;
    epochOpen = true;
    Promise.resolve().then(() => { epochOpen = false; });
  }
  return loadEpoch;
}

const bank = {
  buf: new Map(),
  pending: new Map(),
  generation: 0,
  limit: 20,
  near: nearest,
  createRoomIR,
  createMaster,
  phraseVol,
  releaseFor,
  glideSampleMidi,
  scheduleWoodblock,

  _touch(k) {
    const b = this.buf.get(k);
    if (b) {
      this.buf.delete(k);
      this.buf.set(k, b);
    }
    return b;
  },

  _activeCount() {
    let n = 0;
    for (const k of this.buf.keys()) {
      if (keyEpoch.get(k) === loadEpoch) n++;
    }
    return n;
  },

  _evictOldest(allowActive) {
    for (const k of this.buf.keys()) {
      if (keyEpoch.get(k) !== loadEpoch) {
        this.buf.delete(k);
        keyEpoch.delete(k);
        return true;
      }
    }
    if (allowActive && this.buf.size > 0) {
      const oldest = this.buf.keys().next().value;
      this.buf.delete(oldest);
      keyEpoch.delete(oldest);
      return true;
    }
    return false;
  },

  _store(k, buffer, isPrefetch) {
    const mustStore = !isPrefetch || requiredKeys.has(k) || keyEpoch.get(k) === loadEpoch;
    requiredKeys.delete(k);
    if (this.buf.has(k)) {
      if (mustStore) this._touch(k);
      return;
    }
    while (this.buf.size >= this.limit) {
      if (!this._evictOldest(mustStore)) return;
    }
    if (this.limit > 0) this.buf.set(k, buffer);
  },

  _fetchDecode(ctx, k, isPrefetch) {
    if (!isPrefetch) requiredKeys.add(k);
    if (this.buf.has(k)) {
      requiredKeys.delete(k);
      if (!isPrefetch) this._touch(k);
      return Promise.resolve();
    }
    if (this.pending.has(k)) return this.pending.get(k);
    const generation = this.generation;
    const promise = (async () => {
      const r = await fetch(`piano/p${k}.flac`);
      if (!r.ok) throw new Error('piano ' + r.status);
      const buffer = await ctx.decodeAudioData(await r.arrayBuffer());
      if (generation !== this.generation) return;
      this._store(k, buffer, isPrefetch);
    })().finally(() => {
      requiredKeys.delete(k);
      if (this.pending.get(k) === promise) this.pending.delete(k);
    });
    this.pending.set(k, promise);
    return promise;
  },

  async load(ctx, notes = [48, 60, 64, 67], vol = 0.27) {
    const ep = beginLoadEpoch();
    const ids = [...new Set(notes.map(m => id(m, vol)))];
    for (const k of ids) keyEpoch.set(k, ep);
    await Promise.all(ids.map(k => this._fetchDecode(ctx, k, false)));
  },

  /* Pre-decodes upcoming round notes gently in the background without throwing or evicting active buffers */
  async prefetch(ctx, notes = [], vol = 0.27) {
    if (!ctx || ctx.state === 'closed' || !Array.isArray(notes) || !notes.length) return;
    const generation = this.generation;
    const ids = [...new Set(notes.map(m => id(m, vol)))];
    for (const k of ids) {
      if (generation !== this.generation || ctx.state === 'closed') return;
      if (this.buf.has(k)) continue;
      if (this.buf.size >= this.limit && this._activeCount() >= this.limit) return;
      try {
        await this._fetchDecode(ctx, k, true);
      } catch (e) {
        /* Silent best-effort prefetch: never fail or interrupt playback */
      }
    }
  },

  get(midi, vol) {
    const k = id(midi, vol);
    const b = this._touch(k);
    if (b && loadEpoch > 0) keyEpoch.set(k, loadEpoch);
    return b;
  },

  clear() {
    this.generation++;
    this.buf.clear();
    this.pending.clear();
    keyEpoch.clear();
    requiredKeys.clear();
  },

  /* Clickless sampled piano note with register-adaptive damper release */
  scheduleNote(ctx, dest, midi, t, dur, vol, isLast) {
    const buf = this.get(midi, vol);
    if (!buf) return null;
    const k = nearest(midi);
    const src = ctx.createBufferSource();
    const g = ctx.createGain();
    src.buffer = buf;
    src.playbackRate.value = Math.pow(2, (midi - k) / 12);
    src.connect(g);
    g.connect(dest);

    const v = Math.max(0.0002, vol * 2.8);
    const rel = releaseFor(midi, !!isLast);
    const atk = Math.min(0.003, Math.max(0.0005, dur * 0.5));
    const noteEnd = t + Math.max(atk, dur);
    const stopAt = noteEnd + rel + 0.02;

    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(v, t + atk);
    g.gain.setValueAtTime(v, noteEnd);
    g.gain.exponentialRampToValueAtTime(0.0001, noteEnd + rel);
    g.gain.linearRampToValueAtTime(0, noteEnd + rel + 0.015);

    src.start(t, 0);
    src.stop(stopAt);
    return { g, os: [src], t, end: stopAt };
  },

  /* Naturally rolled piano triad (18 ms stagger) with warm harmonic voicing in a consistent velocity layer */
  scheduleChord(ctx, dest, root, offsets, t, dur, vol) {
    if (!Array.isArray(offsets) || !offsets.length) return [];
    const weights = [1.06, 0.88, 0.96];
    const handles = [];
    for (let i = 0; i < offsets.length; i++) {
      const w = i < weights.length ? weights[i] : 0.92;
      let nv = vol * w;
      if (vol < 0.23 && nv >= 0.23) nv = 0.229;
      else if (vol >= 0.23 && nv < 0.23) nv = 0.23;
      const nt = t + i * 0.018;
      const ndur = Math.max(0.05, dur - i * 0.018);
      const h = this.scheduleNote(ctx, dest, root + offsets[i], nt, ndur, nv, false);
      if (h) handles.push(h);
    }
    return handles;
  },

  /* Midpoint-sampled continuous pitch glide with smooth S-curve inflection */
  scheduleGlide(ctx, dest, midis, times, end, vol) {
    if (!Array.isArray(midis) || !midis.length || !Array.isArray(times) || !times.length) return null;
    const midMidi = glideSampleMidi(midis);
    let pickMidi = midMidi;
    let buf = pickMidi != null ? this.get(pickMidi, vol) : null;
    if (!buf) {
      pickMidi = midis[0];
      buf = this.get(pickMidi, vol);
    }
    if (!buf) return null;

    const k = nearest(pickMidi);
    const rate = m => Math.pow(2, (m - k) / 12);
    const t0 = times[0];
    const src = ctx.createBufferSource();
    const g = ctx.createGain();
    src.buffer = buf;

    src.playbackRate.setValueAtTime(rate(midis[0]), t0);
    const stepsPerSlide = 8;
    for (let i = 1; i < midis.length && i < times.length; i++) {
      const prevT = times[i - 1], nextT = times[i];
      const prevM = midis[i - 1], nextM = midis[i];
      if (nextT <= prevT || nextM === prevM) {
        src.playbackRate.setValueAtTime(rate(nextM), Math.max(t0, nextT));
        continue;
      }
      const tSlide = prevT + (nextT - prevT) * 0.35;
      src.playbackRate.setValueAtTime(rate(prevM), tSlide);
      const span = nextT - tSlide;
      for (let s = 1; s <= stepsPerSlide; s++) {
        const u = s / stepsPerSlide;
        const eased = 0.5 * (1 - Math.cos(Math.PI * u));
        const m = prevM + (nextM - prevM) * eased;
        src.playbackRate.exponentialRampToValueAtTime(rate(m), tSlide + span * u);
      }
    }

    src.connect(g);
    g.connect(dest);

    const v = Math.max(0.0002, vol * 2.8);
    const safeEnd = Math.max(t0 + 0.008, end);
    const stopAt = safeEnd + 0.18;

    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(v, t0 + 0.004);
    g.gain.setValueAtTime(v, safeEnd);
    g.gain.exponentialRampToValueAtTime(0.0001, safeEnd + 0.16);
    g.gain.linearRampToValueAtTime(0, safeEnd + 0.175);

    src.start(t0, 0);
    src.stop(stopAt);
    return { g, os: [src], t: t0, end: stopAt };
  }
};

window.GrandPiano = bank;
})();

