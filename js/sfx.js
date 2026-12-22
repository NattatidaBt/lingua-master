/* LinguaMaster Subtle Web Audio SFX — zero files, 100% free */
(function () {
  let ctx = null;

  function isEnabled() {
    try {
      const s = window.LinguaStore && window.LinguaStore.state;
      return s ? s.sfxEnabled !== false : true;
    } catch {
      return true;
    }
  }

  function getCtx() {
    if (!isEnabled()) return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) ctx = new AudioCtx();
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, dur, startOffset = 0, type = "sine", gainPeak = 0.09) {
    const c = getCtx();
    if (!c) return;
    const now = c.currentTime + startOffset;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  window.LinguaSFX = {
    isEnabled,
    playCorrect() {
      tone(523.25, 0.14, 0, "triangle", 0.08);   // C5
      tone(659.25, 0.22, 0.09, "triangle", 0.09); // E5
    },
    playWrong() {
      tone(220, 0.16, 0, "sine", 0.08);
      tone(196, 0.22, 0.08, "sine", 0.07);
    },
    playFlip() {
      tone(392, 0.055, 0, "sine", 0.035);
    },
    playComplete() {
      tone(523.25, 0.16, 0, "triangle", 0.08);    // C5
      tone(659.25, 0.16, 0.1, "triangle", 0.08);  // E5
      tone(783.99, 0.16, 0.2, "triangle", 0.09);  // G5
      tone(1046.5, 0.38, 0.3, "triangle", 0.09);  // C6
    }
  };
})();
