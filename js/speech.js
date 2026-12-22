(function () {
  let cachedVoices = [];
  let activeUtterance = null;
  let activeAudio = null;
  let speakTimer = null;
  let playSeq = 0;

  function loadVoices() {
    if (!("speechSynthesis" in window)) return [];
    const list = window.speechSynthesis.getVoices() || [];
    if (list.length) cachedVoices = list;
    return cachedVoices;
  }

  if ("speechSynthesis" in window) {
    loadVoices();
    if ("onvoiceschanged" in window.speechSynthesis) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
  }

  function pickVoice(langCode) {
    const voices = loadVoices();
    if (!voices.length) return null;
    const lc = langCode.toLowerCase();
    const prefix = lc.split("-")[0];
    return (
      voices.find((v) => v.lang.toLowerCase() === lc) ||
      voices.find((v) => v.lang.toLowerCase().replace("_", "-") === lc) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(prefix)) ||
      null
    );
  }

  function hasVoiceFor(langCode) {
    const voices = loadVoices();
    if (!voices.length) return null; // Unknown (voices still loading)
    return Boolean(pickVoice(langCode));
  }

  function getVoiceSummary() {
    const voices = loadVoices();
    return {
      supported: "speechSynthesis" in window,
      total: voices.length,
      hasEn: Boolean(pickVoice("en-US")),
      hasZh: Boolean(pickVoice("zh-CN"))
    };
  }

  function emitSpeak(type, detail) {
    try {
      window.dispatchEvent(new CustomEvent(type, { detail: detail || {} }));
    } catch {
      // ignore
    }
  }

  function stopSpeaking() {
    playSeq += 1;
    if (speakTimer) {
      clearTimeout(speakTimer);
      speakTimer = null;
    }
    if (activeAudio) {
      const old = activeAudio;
      activeAudio = null;
      old.onplay = null;
      old.onended = null;
      old.onerror = null;
      try {
        old.pause();
      } catch {
        // ignore
      }
      emitSpeak("lm:speak-end");
    }
    if (activeUtterance) {
      activeUtterance = null;
      emitSpeak("lm:speak-end");
    }
    if ("speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore cancel errors
      }
    }
  }

  function speakViaBrowser(cleanText, langCode, rate, onEnd) {
    if (!("speechSynthesis" in window)) {
      if (onEnd) onEnd(false, "unsupported");
      return false;
    }
    const wasBusy = window.speechSynthesis.speaking || window.speechSynthesis.pending;
    const start = () => {
      try {
        if (window.speechSynthesis.paused) window.speechSynthesis.resume();
        const utter = new SpeechSynthesisUtterance(cleanText);
        utter.lang = langCode;
        utter.rate = Math.max(0.5, Math.min(2.0, Number(rate) || 1.0));
        const voice = pickVoice(langCode);
        if (voice) {
          utter.voice = voice;
          utter.lang = voice.lang;
        }
        activeUtterance = utter;
        utter.onstart = () => emitSpeak("lm:speak-start", { lang: langCode, text: cleanText });
        utter.onend = () => {
          if (activeUtterance === utter) {
            activeUtterance = null;
            emitSpeak("lm:speak-end");
          }
          if (onEnd) onEnd(true);
        };
        utter.onerror = (evt) => {
          if (activeUtterance === utter) {
            activeUtterance = null;
            emitSpeak("lm:speak-end");
          }
          const code = evt && evt.error ? evt.error : "error";
          if (code === "canceled" || code === "interrupted") return;
          if (onEnd) onEnd(false, code);
        };
        window.speechSynthesis.speak(utter);
      } catch (err) {
        activeUtterance = null;
        if (onEnd) onEnd(false, err && err.message ? err.message : "error");
      }
    };
    if (wasBusy) speakTimer = setTimeout(start, 60);
    else start();
    return true;
  }

  function speak(text, langCode = "en-US", rate = 1.0, onEnd) {
    const cleanText = String(text || "").trim();
    if (!cleanText) {
      if (onEnd) onEnd(false, "empty");
      return false;
    }
    stopSpeaking();
    const myId = playSeq;

    if (location.protocol.startsWith("http")) {
      const safeRate = Math.max(0.5, Math.min(1.8, Number(rate) || 1.0));
      const url = `/api/tts?lang=${encodeURIComponent(langCode)}&rate=${safeRate}&text=${encodeURIComponent(cleanText)}`;
      const audio = new Audio(url);
      audio.preload = "auto";
      activeAudio = audio;

      audio.onplay = () => {
        if (myId !== playSeq) return;
        emitSpeak("lm:speak-start", { lang: langCode, text: cleanText });
      };
      audio.onended = () => {
        if (myId !== playSeq) return;
        activeAudio = null;
        emitSpeak("lm:speak-end");
        if (onEnd) onEnd(true);
      };
      audio.onerror = () => {
        if (myId !== playSeq) return;
        activeAudio = null;
        emitSpeak("lm:speak-end");
        // Only fall back to browser TTS if the server itself is unreachable
        speakViaBrowser(cleanText, langCode, rate, onEnd);
      };
      audio.play().catch((err) => {
        if (myId !== playSeq) return;
        // Ignore intentional abort from rapid clicking or pause
        if (err && err.name === "AbortError") return;
        // Autoplay restriction or playback failure: surface cleanly without broken browser synth
        activeAudio = null;
        emitSpeak("lm:speak-end");
        if (err && err.name === "NotAllowedError") {
          if (onEnd) onEnd(false, "กรุณาคลิกปุ่มเสียงอีกครั้งเพื่อให้เบราว์เซอร์อนุญาตการเล่นเสียง");
          return;
        }
        speakViaBrowser(cleanText, langCode, rate, onEnd);
      });
      return true;
    }

    return speakViaBrowser(cleanText, langCode, rate, onEnd);
  }

  function speakSequence(lines, langCode = "en-US", rate = 1.0, onLine, onDone) {
    if (!("speechSynthesis" in window)) {
      if (onDone) onDone(false, "unsupported");
      return false;
    }
    const items = (lines || []).map((l) => String(l || "").trim()).filter(Boolean);
    if (!items.length) {
      if (onDone) onDone(false, "empty");
      return false;
    }
    stopSpeaking();
    let idx = 0;

    function next() {
      if (idx >= items.length) {
        if (onDone) onDone(true);
        return;
      }
      if (onLine) onLine(idx);
      const line = items[idx];
      idx += 1;
      speak(line, langCode, rate, (ok, reason) => {
        if (!ok) {
          if (onDone) onDone(false, reason);
          return;
        }
        speakTimer = setTimeout(next, 320);
      });
    }
    next();
    return true;
  }

  function hasRecognition() {
    return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
  }

  function listenOnce(langCode, callbacks) {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      if (callbacks.onError) callbacks.onError("เบราว์เซอร์นี้ไม่รองรับการรับเสียงผ่านไมโครโฟน แนะนำใช้ Chrome หรือ Edge");
      return null;
    }
    const rec = new SR();
    rec.lang = langCode;
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (event) => {
      const text = event.results[0][0].transcript;
      if (callbacks.onResult) callbacks.onResult(text);
    };
    rec.onerror = (event) => {
      if (callbacks.onError) callbacks.onError(event.error || "ไม่สามารถจับเสียงได้");
    };
    rec.onend = () => {
      if (callbacks.onEnd) callbacks.onEnd();
    };
    rec.start();
    return rec;
  }

  function normalizeText(str, langCode) {
    const cleaned = (str || "").toLowerCase().replace(/[.,!?;:"'()，。！？；：“”‘’、\s]+/g, langCode.startsWith("zh") ? "" : " ").trim();
    return cleaned;
  }

  function similarityScore(target, spoken, langCode) {
    const a = normalizeText(target, langCode);
    const b = normalizeText(spoken, langCode);
    if (!a || !b) return 0;
    if (a === b) return 100;

    if (langCode.startsWith("zh")) {
      const setA = a.split("");
      const remaining = b.split("");
      let hits = 0;
      setA.forEach((ch) => {
        const i = remaining.indexOf(ch);
        if (i !== -1) {
          hits += 1;
          remaining.splice(i, 1);
        }
      });
      return Math.round((hits / setA.length) * 100);
    } else {
      const wordsA = a.split(" ");
      const wordsB = b.split(" ");
      let hits = 0;
      const pool = [...wordsB];
      wordsA.forEach((w) => {
        const i = pool.indexOf(w);
        if (i !== -1) {
          hits += 1;
          pool.splice(i, 1);
        }
      });
      return Math.round((hits / wordsA.length) * 100);
    }
  }

  function diffTokens(target, attempt, langCode) {
    const isZh = langCode.startsWith("zh");
    const norm = (s) => (s || "").toLowerCase().replace(/[.,!?;:"'()，。！？；：“”‘’、]+/g, "").trim();
    const targetTokens = isZh ? norm(target).replace(/\s+/g, "").split("") : norm(target).split(/\s+/).filter(Boolean);
    const attemptTokens = isZh ? norm(attempt).replace(/\s+/g, "").split("") : norm(attempt).split(/\s+/).filter(Boolean);
    const pool = [...attemptTokens];
    const items = targetTokens.map((tok) => {
      const idx = pool.indexOf(tok);
      if (idx !== -1) {
        pool.splice(idx, 1);
        return { token: tok, ok: true };
      }
      return { token: tok, ok: false };
    });
    const hits = items.filter((x) => x.ok).length;
    const score = targetTokens.length ? Math.round((hits / targetTokens.length) * 100) : 0;
    return { items, score };
  }

  window.LinguaSpeech = {
    speak,
    speakSequence,
    stopSpeaking,
    hasVoiceFor,
    getVoiceSummary,
    hasRecognition,
    listenOnce,
    similarityScore,
    diffTokens
  };
})();
