// ============================================================
// 合成音效引擎（Web Audio API）與 VOICEVOX 語音檔載入器
// ============================================================

// ============================================================
// 1. AUDIO SYNTHESIZER (Web Audio API)
// ============================================================
const AudioFX = (() => {
  let ctx = null;
  let enabled = true;

  function ensure() {
    if (!enabled) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, dur, type = 'square', gainVal = 0.08, delay = 0, slideTo = null) {
    const c = ensure();
    if (!c) return;
    const t = c.currentTime + delay;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gainVal, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  function noise(dur, gainVal = 0.08, delay = 0) {
    const c = ensure();
    if (!c) return;
    const t = c.currentTime + delay;
    const bufSize = Math.floor(c.sampleRate * dur);
    const buf = c.createBuffer(1, bufSize, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / bufSize);
    const src = c.createBufferSource();
    src.buffer = buf;
    const g = c.createGain();
    g.gain.setValueAtTime(gainVal, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(g);
    g.connect(c.destination);
    src.start(t);
  }

  return {
    get enabled() { return enabled; },
    toggle() { enabled = !enabled; return enabled; },
    cursor() { tone(660, 0.045, 'triangle', 0.05); },
    select() { tone(523, 0.06, 'square', 0.06); tone(784, 0.09, 'square', 0.06, 0.05); },
    cancel() { tone(392, 0.06, 'triangle', 0.06); tone(262, 0.09, 'triangle', 0.06, 0.05); },
    step() { tone(210, 0.04, 'triangle', 0.045, 0, 130); },
    charge() { tone(320, 0.2, 'sine', 0.06, 0, 740); },
    slash() { noise(0.15, 0.12); tone(620, 0.14, 'sawtooth', 0.08, 0, 150); },
    lance() { noise(0.12, 0.1); tone(820, 0.14, 'triangle', 0.09, 0, 260); },
    axe() { noise(0.18, 0.14); tone(180, 0.18, 'sawtooth', 0.12, 0, 55); },
    magic() { tone(440, 0.22, 'sine', 0.08, 0, 980); tone(660, 0.26, 'triangle', 0.07, 0.06, 1380); },
    arrow() { noise(0.09, 0.08); tone(1050, 0.14, 'triangle', 0.07, 0, 400); },
    hit() { noise(0.14, 0.14); tone(140, 0.15, 'sawtooth', 0.12, 0, 50); },
    crit() {
      tone(587, 0.07, 'square', 0.09, 0);
      tone(880, 0.07, 'square', 0.09, 0.06);
      tone(1174, 0.18, 'square', 0.11, 0.12);
      noise(0.22, 0.15, 0.12);
    },
    miss() { tone(340, 0.12, 'sine', 0.06, 0, 620); },
    heal() {
      [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.16, 'sine', 0.07, i * 0.06));
    },
    phase(isPlayer) {
      const notes = isPlayer ? [392, 523, 659] : [330, 294, 220];
      notes.forEach((f, i) => tone(f, 0.16, 'triangle', 0.09, i * 0.09));
    },
    levelUp() {
      [523, 587, 659, 784, 1046].forEach((f, i) => tone(f, 0.16, 'square', 0.07, i * 0.08));
    },
    victory() {
      [523, 659, 784, 659, 784, 1046].forEach((f, i) => tone(f, 0.2, 'square', 0.07, i * 0.11));
    },
    defeat() {
      [392, 349, 311, 262].forEach((f, i) => tone(f, 0.26, 'sawtooth', 0.06, i * 0.16));
    }
  };
})();


// ============================================================
// 1.5 VOICEVOX AUDIO PACK ENGINE (voices/*.wav / *.mp3 + Local Preview)
// ============================================================
const VoiceJP = (() => {
  let enabled = true;
  let currentAudio = null;
  const localBlobMap = new Map(); // stem (e.g. 'alwin_crit') -> objectURL
  const missingCache = new Set(); // avoid repeating 404 fetches

  const MANIFEST = VOICE_MANIFEST;

  function stopCurrent() {
    if (currentAudio) {
      try { currentAudio.pause(); currentAudio.currentTime = 0; } catch (_) {}
      currentAudio = null;
    }
  }

  function tryPlayUrl(url) {
    return new Promise((resolve) => {
      const audio = new Audio(url);
      audio.volume = 0.92;
      audio.oncanplaythrough = () => {
        stopCurrent();
        currentAudio = audio;
        audio.play().then(() => resolve(true)).catch(() => resolve(false));
      };
      audio.onerror = () => resolve(false);
    });
  }

  async function playStem(stem) {
    if (!enabled || !stem) return false;
    // 1. Check locally loaded VOICEVOX files first (instant preview!)
    if (localBlobMap.has(stem)) {
      return await tryPlayUrl(localBlobMap.get(stem));
    }
    // 2. Check hosted ./voices/<stem>.wav then .mp3 (for GitHub Pages deployment)
    if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
      for (const ext of ['wav', 'mp3', 'ogg']) {
        const path = `voices/${stem}.${ext}`;
        if (missingCache.has(path)) continue;
        const ok = await tryPlayUrl(path);
        if (ok) return true;
        missingCache.add(path);
      }
    }
    return false;
  }

  function play(u, category) {
    if (!u) return;
    const k = getUnitArtKey(u);
    playStem(`${k}_${category}`);
  }

  function getShowcase(artKey, idx) {
    const list = MANIFEST.filter((m) => m.stem.startsWith(`${artKey}_showcase_`));
    const pool = list.length ? list : MANIFEST.filter((m) => m.stem.startsWith('enemy_showcase_'));
    return pool[idx % pool.length];
  }

  function getDamaged(artKey) {
    return MANIFEST.find((m) => m.stem === `${artKey}_damaged`) || getShowcase(artKey, 0);
  }

  function loadLocalFiles(fileList) {
    let count = 0;
    for (const file of fileList) {
      const stem = file.name.replace(/\.[^.]+$/, '').toLowerCase();
      if (localBlobMap.has(stem)) URL.revokeObjectURL(localBlobMap.get(stem));
      localBlobMap.set(stem, URL.createObjectURL(file));
      count++;
    }
    return count;
  }

  return {
    MANIFEST,
    get enabled() { return enabled; },
    get localCount() { return localBlobMap.size; },
    hasLocal(stem) { return localBlobMap.has(stem); },
    toggle() {
      enabled = !enabled;
      if (!enabled) stopCurrent();
      return enabled;
    },
    play,
    playStem,
    getShowcase,
    getDamaged,
    loadLocalFiles
  };
})();

