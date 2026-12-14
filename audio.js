// Procedural Comic Arcade Web Audio Synthesizer
window.GAME_AUDIO = (() => {
  let ctx = null;
  let muted = false;

  function ensureCtx() {
    if (muted) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, type, duration, gainVal = 0.14, slideTo = null, delay = 0) {
    const c = ensureCtx();
    if (!c) return;
    const t = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + duration);
    }
    gain.gain.setValueAtTime(gainVal, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(t);
    osc.stop(t + duration + 0.02);
  }

  function playReport() {
    tone(980, 'triangle', 0.06, 0.16, 420, 0);
    tone(784, 'sine', 0.11, 0.15, null, 0.06);
    tone(1175, 'sine', 0.18, 0.16, null, 0.13);
  }

  function playHiss() {
    const c = ensureCtx();
    if (!c) return;
    const bufSize = Math.floor(c.sampleRate * 0.18);
    const buf = c.createBuffer(1, bufSize, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufSize);
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 3400;
    const gain = c.createGain();
    gain.gain.setValueAtTime(0.14, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.18);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start();
  }

  function playBite() {
    tone(220, 'sawtooth', 0.18, 0.22, 65, 0);
    tone(540, 'square', 0.12, 0.14, 140, 0.03);
  }

  function playDrink() {
    tone(440, 'triangle', 0.09, 0.15, 587, 0);
    tone(587, 'triangle', 0.09, 0.15, 784, 0.07);
    tone(784, 'sine', 0.22, 0.18, 1046, 0.14);
  }

  function playMeow() {
    tone(660, 'triangle', 0.11, 0.15, 920, 0);
    tone(920, 'triangle', 0.14, 0.14, 580, 0.1);
  }

  function playCatKill() {
    tone(740, 'triangle', 0.07, 0.15, 1120, 0);
    tone(1046, 'sine', 0.15, 0.16, 1320, 0.07);
  }

  function playScanTick() {
    tone(880, 'sine', 0.05, 0.07, 940, 0);
  }

  function playGateOpen() {
    tone(523, 'triangle', 0.1, 0.15, 659, 0);
    tone(784, 'sine', 0.18, 0.16, 1046, 0.09);
  }

  function playDodge() {
    tone(520, 'sine', 0.09, 0.1, 780, 0);
  }

  function playLowEnergy() {
    tone(310, 'square', 0.08, 0.07, 260, 0);
  }

  function playGameOver() {
    tone(392, 'sawtooth', 0.22, 0.15, 311, 0);
    tone(311, 'sawtooth', 0.25, 0.15, 220, 0.2);
    tone(220, 'triangle', 0.45, 0.18, 130, 0.42);
  }

  function setMuted(val) {
    muted = !!val;
    return muted;
  }

  function isMuted() {
    return muted;
  }

  return {
    playReport,
    playHiss,
    playBite,
    playDrink,
    playMeow,
    playCatKill,
    playScanTick,
    playGateOpen,
    playDodge,
    playLowEnergy,
    playGameOver,
    setMuted,
    isMuted
  };
})();
