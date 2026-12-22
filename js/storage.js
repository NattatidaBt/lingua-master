(function () {
  const STORAGE_KEY = "linguamaster_state_v1";

  function todayStr() {
    const d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  function defaultState() {
    return {
      lang: "en",
      dark: false,
      sfxEnabled: true,
      xp: 0,
      dailyGoal: 100,
      dailyXp: 0,
      dailyXpHistory: {}, // { "YYYY-MM-DD": xp }
      dailyMissions: { vocab: 0, listening: 0, speaking: 0, writing: 0 },
      placementLevel: { en: null, zh: null },
      lastDate: todayStr(),
      streak: 1,
      streakFreezes: 1,
      arcadeStats: {
        en: { matchBest: 0, matchStage: 1, rampBest: 0 },
        zh: { matchBest: 0, matchStage: 1, rampBest: 0 }
      },
      minimalPairStats: { en: {}, zh: {} },
      srs: {}, // { [wordId]: { reps, interval, ease, due } }
      customVocab: { en: [], zh: [] },
      completed: {
        listening: {},
        speaking: {},
        roleplay: {},
        reading: {},
        sentenceBuilder: {}
      },
      writingDrafts: {},
      examHistory: [], // [{ lang, score, total, date, level }]
      mistakes: [], // [{ id, lang, source, q, options, answer, explain, wrongCount }]
      completedUnits: { en: {}, zh: {} } // { en: { "en-u1": stars }, zh: { ... } }
    };
  }

  let state = load();

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      const base = defaultState();
      const merged = Object.assign(base, parsed);
      merged.customVocab = Object.assign({ en: [], zh: [] }, parsed.customVocab || {});
      merged.completed = Object.assign(
        { listening: {}, speaking: {}, roleplay: {}, reading: {}, sentenceBuilder: {} },
        parsed.completed || {}
      );
      merged.dailyMissions = Object.assign(
        { vocab: 0, listening: 0, speaking: 0, writing: 0 },
        parsed.dailyMissions || {}
      );
      merged.dailyXpHistory = Object.assign({}, parsed.dailyXpHistory || {});
      merged.placementLevel = Object.assign({ en: null, zh: null }, parsed.placementLevel || {});
      merged.arcadeStats = Object.assign(
        { en: { matchBest: 0, matchStage: 1, rampBest: 0 }, zh: { matchBest: 0, matchStage: 1, rampBest: 0 } },
        parsed.arcadeStats || {}
      );
      merged.minimalPairStats = Object.assign({ en: {}, zh: {} }, parsed.minimalPairStats || {});
      if (typeof merged.streakFreezes !== "number") merged.streakFreezes = 1;
      merged.mistakes = Array.isArray(parsed.mistakes) ? parsed.mistakes : [];
      merged.completedUnits = Object.assign({ en: {}, zh: {} }, parsed.completedUnits || {});
      // Roll over daily XP & streak
      const today = todayStr();
      if (merged.lastDate !== today) {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yStr = yesterday.getFullYear() + "-" + String(yesterday.getMonth() + 1).padStart(2, "0") + "-" + String(yesterday.getDate()).padStart(2, "0");
        merged.streak = merged.lastDate === yStr ? (merged.streak || 1) + 1 : 1;
        merged.dailyXp = 0;
        merged.dailyMissions = { vocab: 0, listening: 0, speaking: 0, writing: 0 };
        merged.lastDate = today;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
      }
      return merged;
    } catch {
      return defaultState();
    }
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
    if (window.LinguaAPI && window.LinguaAPI.loggedIn) {
      window.LinguaAPI.scheduleSync(state);
    }
  }

  function applyRemoteState(remoteState, relational) {
    const base = defaultState();
    if (remoteState && typeof remoteState === "object") {
      state = Object.assign(base, remoteState);
    }
    state.customVocab = Object.assign({ en: [], zh: [] }, state.customVocab || {});
    state.completed = Object.assign(
      { listening: {}, speaking: {}, roleplay: {}, reading: {}, sentenceBuilder: {} },
      state.completed || {}
    );
    state.dailyMissions = Object.assign(
      { vocab: 0, listening: 0, speaking: 0, writing: 0 },
      state.dailyMissions || {}
    );
    state.placementLevel = Object.assign({ en: null, zh: null }, state.placementLevel || {});
    state.mistakes = Array.isArray(state.mistakes) ? state.mistakes : [];
    state.completedUnits = Object.assign({ en: {}, zh: {} }, state.completedUnits || {});
    if (relational) {
      if (relational.writingDrafts) {
        state.writingDrafts = Object.assign({}, state.writingDrafts || {}, relational.writingDrafts);
      }
      if (relational.examHistory && relational.examHistory.length) {
        state.examHistory = relational.examHistory;
      }
      if (relational.customVocab) {
        ["en", "zh"].forEach((lg) => {
          const list = relational.customVocab[lg] || [];
          if (list.length) state.customVocab[lg] = list;
        });
      }
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
    return state;
  }

  function addXp(amount) {
    const today = todayStr();
    state.xp += amount;
    state.dailyXp += amount;
    state.dailyXpHistory = state.dailyXpHistory || {};
    state.dailyXpHistory[today] = (state.dailyXpHistory[today] || 0) + amount;
    state.lastDate = today;
    save();
  }

  function getLast30DaysXp() {
    const out = [];
    for (let i = 29; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
      const xp = (state.dailyXpHistory && state.dailyXpHistory[key]) || (i === 0 ? state.dailyXp : 0);
      const level = xp >= 100 ? 4 : xp >= 60 ? 3 : xp >= 30 ? 2 : xp > 0 ? 1 : 0;
      out.push({ key, label: `${d.getDate()}/${d.getMonth() + 1}`, xp, level, isToday: i === 0 });
    }
    return out;
  }

  function getBadges() {
    const enUnits = Object.keys((state.completedUnits && state.completedUnits.en) || {}).length;
    const zhUnits = Object.keys((state.completedUnits && state.completedUnits.zh) || {}).length;
    const masteredTotal = Object.values(state.srs || {}).filter((v) => v && v.reps >= 2).length;
    const customTotal = ((state.customVocab && state.customVocab.en) || []).length + ((state.customVocab && state.customVocab.zh) || []).length;
    return [
      { id: "first", title: "ก้าวแรก", desc: "เก็บ XP อย่างน้อย 10", unlocked: state.xp >= 10 },
      { id: "goal", title: "ครบเป้าวัน", desc: "ทำถึงเป้า 100 XP/วัน", unlocked: state.dailyXp >= state.dailyGoal },
      { id: "streak3", title: "ต่อเนื่อง 3 วัน", desc: "ฝึกติดต่อกัน 3 วัน", unlocked: state.streak >= 3 },
      { id: "unit", title: "พิชิตบทเรียน", desc: "ผ่านอย่างน้อย 1 Unit", unlocked: (enUnits + zhUnits) >= 1 },
      { id: "collector", title: "นักสะสมศัพท์", desc: "จำแม่นหรือเพิ่มคำ 10 คำ", unlocked: (masteredTotal + customTotal) >= 10 },
      { id: "xp250", title: "สายสม่ำเสมอ", desc: "สะสมครบ 250 XP", unlocked: state.xp >= 250 }
    ];
  }

  function getLast7DaysXp() {
    const out = [];
    const dayNames = ["อา", "จ", "อ", "พ", "พฤ", "ศ", "ส"];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
      out.push({
        key,
        label: i === 0 ? "วันนี้" : dayNames[d.getDay()],
        xp: (state.dailyXpHistory && state.dailyXpHistory[key]) || (i === 0 ? state.dailyXp : 0)
      });
    }
    return out;
  }

  // Simple SM-2 inspired spaced repetition + lapse tracking
  function rateWord(wordId, quality) {
    // quality: 0 = again, 1 = hard, 2 = good, 3 = easy
    const now = Date.now();
    const cur = state.srs[wordId] || { reps: 0, interval: 0, ease: 2.5, due: 0, lapses: 0 };
    let { reps, interval, ease, lapses = 0 } = cur;

    if (quality === 0) {
      reps = 0;
      interval = 0;
      lapses += 1;
      ease = Math.max(1.3, ease - 0.2);
      state.srs[wordId] = { reps, interval, ease, lapses, due: now + 5 * 60 * 1000 };
    } else if (quality === 1) {
      reps = Math.max(1, reps);
      interval = interval ? Math.max(1, Math.round(interval * 1.2)) : 1;
      ease = Math.max(1.3, ease - 0.12);
      state.srs[wordId] = { reps, interval, ease, lapses, due: now + interval * 86400000 };
    } else if (quality === 2) {
      reps += 1;
      interval = reps === 1 ? 1 : reps === 2 ? 3 : Math.round(interval * ease);
      state.srs[wordId] = { reps, interval, ease, lapses, due: now + interval * 86400000 };
    } else {
      reps += 1;
      ease += 0.15;
      interval = reps === 1 ? 4 : Math.round((interval || 2) * ease * 1.3);
      state.srs[wordId] = { reps, interval, ease, lapses, due: now + interval * 86400000 };
    }
    addXp(quality === 0 ? 2 : 5);
    return state.srs[wordId];
  }

  function getLeechWords(lang, limit = 6) {
    const all = getAllVocab(lang);
    return all
      .filter((w) => state.srs[w.id] && (state.srs[w.id].lapses || 0) > 0)
      .sort((a, b) => (state.srs[b.id].lapses || 0) - (state.srs[a.id].lapses || 0))
      .slice(0, limit)
      .map((w) => Object.assign({}, w, { lapses: state.srs[w.id].lapses }));
  }

  function isWordDue(wordId) {
    const entry = state.srs[wordId];
    if (!entry) return true;
    return entry.due <= Date.now();
  }

  function isWordMastered(wordId) {
    const entry = state.srs[wordId];
    return Boolean(entry && entry.reps >= 2);
  }

  function getAllVocab(lang) {
    const base = (window.LinguaData && window.LinguaData[lang] && window.LinguaData[lang].vocab) || [];
    const openData = (window.LinguaOpenData && window.LinguaOpenData[lang]) || [];
    const custom = state.customVocab[lang] || [];
    const seen = new Set();
    const out = [];
    for (const w of [...custom, ...base, ...openData]) {
      if (!seen.has(w.word)) {
        seen.add(w.word);
        out.push(w);
      }
    }
    return out;
  }

  function addCustomWord(lang, wordObj) {
    const id = `${lang}-custom-${Date.now()}`;
    const entry = Object.assign({ id, level: "กำหนดเอง", category: "คำศัพท์ของฉัน" }, wordObj);
    state.customVocab[lang] = state.customVocab[lang] || [];
    state.customVocab[lang].unshift(entry);
    save();
    if (window.LinguaAPI && window.LinguaAPI.loggedIn) {
      window.LinguaAPI.saveVocab(lang, entry);
    }
    return entry;
  }

  function markCompleted(section, id) {
    state.completed[section] = state.completed[section] || {};
    const isNew = !state.completed[section][id];
    state.completed[section][id] = Date.now();
    save();
    return isNew;
  }

  function saveDraft(promptId, text) {
    state.writingDrafts[promptId] = text;
    save();
  }

  function recordExam(entry) {
    state.examHistory.unshift(Object.assign({ date: new Date().toLocaleString("th-TH") }, entry));
    if (state.examHistory.length > 15) state.examHistory.pop();
    save();
    if (window.LinguaAPI && window.LinguaAPI.loggedIn) {
      window.LinguaAPI.recordExam(entry);
    }
  }

  function resetAll() {
    state = defaultState();
    save();
    return state;
  }

  function bumpMission(key, amount = 1) {
    state.dailyMissions = state.dailyMissions || { vocab: 0, listening: 0, speaking: 0, writing: 0 };
    state.dailyMissions[key] = (state.dailyMissions[key] || 0) + amount;
    save();
  }

  function setPlacementLevel(lang, level) {
    state.placementLevel = state.placementLevel || { en: null, zh: null };
    state.placementLevel[lang] = level;
    save();
  }

  function addCustomWordsBulk(lang, entries) {
    state.customVocab[lang] = state.customVocab[lang] || [];
    const now = Date.now();
    const added = [];
    entries.forEach((w, i) => {
      if (!w.word || !w.meaning) return;
      const item = Object.assign(
        { id: `${lang}-imp-${now}-${i}`, level: w.level || "นำเข้า", category: w.category || "ชุดคำศัพท์นำเข้า" },
        w
      );
      state.customVocab[lang].unshift(item);
      added.push(item);
    });
    save();
    if (added.length && window.LinguaAPI && window.LinguaAPI.loggedIn) {
      window.LinguaAPI.saveVocab(lang, added);
    }
    return added.length;
  }

  function updateCustomWord(lang, id, updates) {
    const list = state.customVocab[lang] || [];
    const idx = list.findIndex((w) => w.id === id);
    if (idx === -1) return false;
    list[idx] = Object.assign({}, list[idx], updates);
    save();
    if (window.LinguaAPI && window.LinguaAPI.loggedIn) {
      window.LinguaAPI.saveVocab(lang, list[idx]);
    }
    return true;
  }

  function deleteCustomWord(lang, id) {
    const list = state.customVocab[lang] || [];
    const next = list.filter((w) => w.id !== id);
    if (next.length === list.length) return false;
    state.customVocab[lang] = next;
    delete state.srs[id];
    save();
    if (window.LinguaAPI && window.LinguaAPI.loggedIn) {
      window.LinguaAPI.deleteVocab(id);
    }
    return true;
  }

  function isCustomWord(lang, id) {
    return (state.customVocab[lang] || []).some((w) => w.id === id);
  }

  function recordMistake(lang, source, qObj) {
    if (!qObj || !qObj.q || !Array.isArray(qObj.options)) return;
    state.mistakes = Array.isArray(state.mistakes) ? state.mistakes : [];
    state.completedUnits = Object.assign({ en: {}, zh: {} }, state.completedUnits || {});
    const key = `${lang}:${qObj.q}`;
    const existing = state.mistakes.find((m) => m.id === key);
    if (existing) {
      existing.wrongCount = (existing.wrongCount || 1) + 1;
      existing.updatedAt = Date.now();
    } else {
      state.mistakes.unshift({
        id: key,
        lang,
        source: source || "Quiz",
        q: qObj.q,
        options: qObj.options,
        answer: qObj.answer,
        explain: qObj.explain || "",
        wrongCount: 1,
        updatedAt: Date.now()
      });
      if (state.mistakes.length > 80) state.mistakes.pop();
    }
    save();
  }

  function resolveMistake(id) {
    state.mistakes = (state.mistakes || []).filter((m) => m.id !== id);
    save();
  }

  function getMistakes(lang) {
    return (state.mistakes || []).filter((m) => m.lang === lang);
  }

  function completeUnit(lang, unitId, stars = 3) {
    state.completedUnits = state.completedUnits || { en: {}, zh: {} };
    state.completedUnits[lang] = state.completedUnits[lang] || {};
    const prev = state.completedUnits[lang][unitId] || 0;
    state.completedUnits[lang][unitId] = Math.max(prev, stars);
    save();
    return prev === 0;
  }

  function getUnitStars(lang, unitId) {
    return (state.completedUnits && state.completedUnits[lang] && state.completedUnits[lang][unitId]) || 0;
  }

  function getArcadeStats(lang) {
    state.arcadeStats = state.arcadeStats || { en: { matchBest: 0, matchStage: 1, rampBest: 0 }, zh: { matchBest: 0, matchStage: 1, rampBest: 0 } };
    state.arcadeStats[lang] = Object.assign({ matchBest: 0, matchStage: 1, rampBest: 0 }, state.arcadeStats[lang] || {});
    return state.arcadeStats[lang];
  }

  function updateArcadeStats(lang, patch) {
    const s = getArcadeStats(lang);
    Object.assign(s, patch);
    save();
    return s;
  }

  function getMinimalPairStats(lang) {
    state.minimalPairStats = state.minimalPairStats || { en: {}, zh: {} };
    state.minimalPairStats[lang] = state.minimalPairStats[lang] || {};
    return state.minimalPairStats[lang];
  }

  function recordMinimalPair(lang, groupId, isCorrect) {
    const stats = getMinimalPairStats(lang);
    const cur = stats[groupId] || { correct: 0, total: 0 };
    cur.total += 1;
    if (isCorrect) cur.correct += 1;
    stats[groupId] = cur;
    save();
    return cur;
  }

  window.LinguaStore = {
    get state() { return state; },
    save,
    applyRemoteState,
    addXp,
    getLast7DaysXp,
    getLast30DaysXp,
    getBadges,
    getLeechWords,
    getArcadeStats,
    updateArcadeStats,
    getMinimalPairStats,
    recordMinimalPair,
    rateWord,
    isWordDue,
    isWordMastered,
    getAllVocab,
    addCustomWord,
    addCustomWordsBulk,
    updateCustomWord,
    deleteCustomWord,
    isCustomWord,
    recordMistake,
    resolveMistake,
    getMistakes,
    completeUnit,
    getUnitStars,
    markCompleted,
    bumpMission,
    setPlacementLevel,
    saveDraft,
    recordExam,
    resetAll
  };
})();
