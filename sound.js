/* Sors sounds, made in code with Web Audio (no audio files yet).
   Off by default; managed in Profile > Settings > Sounds (on/off, volume, voices, shuffle), with a quick mute in the reading. Stays quiet when the phone is on silent (iOS 17+).
   Replace any of these with licensed recordings later by swapping the function body for a buffer play. */
(function () {
  let ctx = null; let bus = null;
  const KEY = 'sors-sound'; const PREFS = 'sors-sound-prefs';
  const VOL = { low: 0.4, medium: 0.7, high: 1 };
  const on = () => { try { return localStorage.getItem(KEY) === 'on'; } catch (e) { return false; } };
  // Sound settings: volume (low, medium, high) and which groups play (reader voices, card shuffle).
  function prefs() {
    let p = {}; try { p = JSON.parse(localStorage.getItem(PREFS) || '{}') || {}; } catch (e) { /* defaults */ }
    return { volume: VOL[p.volume] ? p.volume : 'medium', voices: p.voices !== false, shuffle: p.shuffle !== false };
  }
  function setPrefs(patch) {
    const p = Object.assign(prefs(), patch); try { localStorage.setItem(PREFS, JSON.stringify(p)); } catch (e) { /* this device only */ }
    if (bus) bus.gain.value = VOL[p.volume];
    return p;
  }
  const reduce = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function ac() {
    if (!ctx) {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
      try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; } catch (e) { /* older Safari */ }
      ctx = new C();
      bus = ctx.createGain(); bus.gain.value = VOL[prefs().volume]; bus.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  // Safari only starts audio after a tap, so wake it on the first one.
  document.addEventListener('pointerdown', () => { if (on()) ac(); }, { passive: true });

  function noise(c, secs) {
    const b = c.createBuffer(1, Math.ceil(c.sampleRate * secs), c.sampleRate); const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s = c.createBufferSource(); s.buffer = b; return s;
  }
  function out(c, vol) { const g = c.createGain(); g.gain.value = vol; g.connect(bus || c.destination); return g; }

  // A voiced sound: a buzzy source through moving vowel formants, with a pitch glide. Used for meow and woof.
  function voice(c, t0, dur, pitch, formants, vol) {
    const o = c.createOscillator(); o.type = 'sawtooth';
    pitch.forEach(([tt, f], i) => i ? o.frequency.linearRampToValueAtTime(f, t0 + tt * dur) : o.frequency.setValueAtTime(f, t0));
    const env = c.createGain(); env.gain.setValueAtTime(0, t0);
    env.gain.linearRampToValueAtTime(vol, t0 + 0.04); env.gain.setValueAtTime(vol, t0 + dur * 0.6); env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    const master = out(c, 2.4);
    formants.forEach(track => {
      const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 9;
      track.forEach(([tt, f], i) => i ? bp.frequency.linearRampToValueAtTime(f, t0 + tt * dur) : bp.frequency.setValueAtTime(f, t0));
      o.connect(bp); bp.connect(env);
    });
    env.connect(master); o.start(t0); o.stop(t0 + dur + 0.05);
  }

  const SFX = {
    // Tom: a soft "mrrp" chirp before he speaks
    chirp() { const c = ac(); if (!c) return; const t = c.currentTime;
      voice(c, t, 0.22, [[0, 420], [0.5, 620], [1, 520]], [[[0, 500], [1, 900]], [[0, 1700], [1, 1400]]], 0.18); },
    // Tom: "meow" (ee-ah-oo) for lines that end in "Meow."
    meow() { const c = ac(); if (!c) return; const t = c.currentTime;
      voice(c, t, 0.55, [[0, 480], [0.35, 720], [1, 460]], [[[0, 350], [0.4, 900], [1, 420]], [[0, 2300], [0.4, 1300], [1, 900]]], 0.2); },
    // Tom: purr for *leans in*
    purr() { const c = ac(); if (!c) return; const t = c.currentTime; const dur = 1.0;
      const n = noise(c, dur); const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 260;
      const am = c.createGain(); am.gain.value = 0; const lfo = c.createOscillator(); lfo.frequency.value = 26;
      const depth = c.createGain(); depth.gain.value = 0.5; lfo.connect(depth); depth.connect(am.gain);
      const env = out(c, 0); env.gain.linearRampToValueAtTime(0.9, t + 0.15); env.gain.setValueAtTime(0.9, t + dur - 0.3); env.gain.linearRampToValueAtTime(0, t + dur);
      n.connect(lp); lp.connect(am); am.connect(env); n.start(t); lfo.start(t); n.stop(t + dur); lfo.stop(t + dur); },
    // Jasper: a soft "boof"
    boof() { const c = ac(); if (!c) return; const t = c.currentTime;
      voice(c, t, 0.16, [[0, 210], [1, 150]], [[[0, 500], [1, 380]], [[0, 1100], [1, 900]]], 0.28); },
    // Jasper: "woof" for lines that end in "Woof!"
    woof() { const c = ac(); if (!c) return; const t = c.currentTime;
      voice(c, t, 0.2, [[0, 260], [0.3, 300], [1, 170]], [[[0, 650], [1, 420]], [[0, 1300], [1, 950]]], 0.3);
      voice(c, t + 0.26, 0.16, [[0, 250], [1, 170]], [[[0, 600], [1, 420]], [[0, 1250], [1, 950]]], 0.22); },
    // Tail swish or wag: a quick airy sweep
    swish() { const c = ac(); if (!c) return; const t = c.currentTime;
      [0, 0.22].forEach((d, i) => { const n = noise(c, 0.2); const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.2;
        bp.frequency.setValueAtTime(i ? 2600 : 900, t + d); bp.frequency.exponentialRampToValueAtTime(i ? 900 : 2600, t + d + 0.18);
        const g = out(c, 0); g.gain.setValueAtTime(0, t + d); g.gain.linearRampToValueAtTime(0.22, t + d + 0.06); g.gain.linearRampToValueAtTime(0, t + d + 0.19);
        n.connect(bp); bp.connect(g); n.start(t + d); n.stop(t + d + 0.2); }); },
    // Paws on the cloth: two soft taps
    paw() { const c = ac(); if (!c) return; const t = c.currentTime;
      [0, 0.16].forEach(d => { const n = noise(c, 0.05); const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 700;
        const g = out(c, 0); g.gain.setValueAtTime(0.5, t + d); g.gain.exponentialRampToValueAtTime(0.001, t + d + 0.05);
        n.connect(lp); lp.connect(g); n.start(t + d); n.stop(t + d + 0.05); }); },
    // One riffle of the deck: a quick run of paper flicks
    riffle() { const c = ac(); if (!c) return; const t = c.currentTime; const count = 16;
      for (let i = 0; i < count; i++) { const d = i * 0.011 + Math.random() * 0.004; const n = noise(c, 0.018);
        const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2800 + Math.random() * 1500; bp.Q.value = 1.5;
        const g = out(c, 0); g.gain.setValueAtTime(0.3, t + d); g.gain.exponentialRampToValueAtTime(0.001, t + d + 0.018);
        n.connect(bp); bp.connect(g); n.start(t + d); n.stop(t + d + 0.02); } }
  };

  // What to play when Tom or Jasper says something: their action if there is one, else a small voice;
  // a closing "Meow." or "Woof!" gets the full call.
  function reader(persona, text) {
    if (!on() || !prefs().voices) return;
    const s = String(text || '');
    const act = (/^\s*\*([^*]+)\*/.exec(s) || [])[1] || '';
    try {
      if (/lean|เอนตัว/i.test(act)) SFX.purr();
      else if (/tail|swish|wag|สะบัดหาง|กระดิกหาง/i.test(act)) SFX.swish();
      else if (/paw|เขี่ย|ตะปบ/i.test(act)) SFX.paw();
      else if (persona === 'jasper') SFX.boof(); else SFX.chirp();
      if (/(Meow\.|เมี้ยว~)\s*$/u.test(s)) setTimeout(SFX.meow, 450);
      if (/(Woof!|โฮ่ง!)\s*$/u.test(s)) setTimeout(SFX.woof, 450);
    } catch (e) { /* audio not available */ }
  }
  function play(name) { if (name === 'riffle' && !prefs().shuffle) return; if (on() && SFX[name]) { try { SFX[name](); } catch (e) { /* audio not available */ } } }
  function set(v) { try { localStorage.setItem(KEY, v ? 'on' : 'off'); } catch (e) { /* this device only */ } if (v) ac(); }

  window.SORS_SFX = { on, set, play, reader, prefs, setPrefs, sample(persona) { if (persona === 'jasper') SFX.woof(); else SFX.meow(); }, reduce };
})();
