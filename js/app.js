(function () {
  const Store = window.LinguaStore;
  const Speech = window.LinguaSpeech;

  const ui = {
    view: "dashboard",
    vocabTab: "cards", // cards | list | dict | add | import
    vocabFilter: "all",
    vocabSearch: "",
    dictQuery: "",
    dictPage: 1,
    dictData: null,
    dictLoading: false,
    cardIndex: 0,
    cardFlipped: false,
    listeningTab: "dialogue", // dialogue | dictation
    listeningIdx: 0,
    listeningRate: 1.0,
    listeningShowTranscript: false,
    listeningShowPinyin: true,
    listeningAnswers: {},
    listeningChecked: false,
    dictationIdx: 0,
    dictationInput: "",
    dictationDiff: null,
    mpGroup: "all",
    mpQuestion: null,
    mpSelected: null,
    mpChecked: false,
    speakingTab: "shadow", // shadow | tonequiz
    speakingIdx: 0,
    speakingResult: null,
    speakingListening: false,
    activeRec: null,
    toneQuizTarget: null,
    toneQuizResult: null,
    toneQuizScore: 0,
    toneQuizTotal: 0,
    toneQuizCombo: 0,
    roleplayIdx: 0,
    roleplayNode: null,
    roleplayHistory: [],
    roleplayShowHelp: true,
    readingTab: "articles", // articles | reader
    readingIdx: 0,
    readingAnswers: {},
    readingChecked: false,
    readerInput: "",
    readerTokens: null,
    readerLoading: false,
    writingTab: "grammar", // grammar | builder | cloze | free | hanzi
    hanziChar: "好",
    hanziMode: "writer", // writer | canvas
    hanziWriterInst: null,
    clozeItem: null,
    clozeSelected: null,
    clozeChecked: false,
    clozeLoading: false,
    clozeScore: 0,
    clozeTotal: 0,
    courseActiveUnitId: null,
    courseAnswers: {},
    courseChecked: false,
    wotd: { en: null, zh: null },
    sessionSteps: [],
    sessionIdx: 0,
    sessionSelected: null,
    sessionChecked: false,
    sessionScore: 0,
    sessionCombo: 0,
    sessionMaxCombo: 0,
    sessionXp: 0,
    sessionDone: false,
    builderIdx: 0,
    builderSelected: [],
    builderFeedback: null,
    promptIdx: 0,
    examMode: "curated", // curated | dynamic | mistakes
    dynamicQuizMode: "meaning", // meaning | pinyin
    dynamicQuestions: [],
    mistakeAnswers: {},
    mistakeChecked: {},
    examActive: false,
    examSubmitted: false,
    examIdx: 0,
    examAnswers: {},
    examTimeLeft: 300,
    examTimerId: null,
    arcadeTab: "match", // match | ramp
    matchActive: false,
    matchOver: false,
    matchStage: 1,
    matchScore: 0,
    matchCombo: 0,
    matchTimeLeft: 60,
    matchTimerId: null,
    matchPairs: [],
    matchLeft: [],
    matchRight: [],
    matchSelLeft: null,
    matchSelRight: null,
    matchMatched: {},
    matchWrongPair: null,
    rampActive: false,
    rampOver: false,
    rampWave: 1,
    rampHearts: 3,
    rampScore: 0,
    rampCombo: 0,
    rampItem: null,
    rampSelected: null,
    rampChecked: false,
    rampLoading: false
  };

  const viewMeta = {
    dashboard: { title: "หน้าหลัก", sub: (d) => `ฝึก${d.name} เพื่อการสื่อสารและการสอบ` },
    session: { title: "รอบฝึกประจำวัน (5 นาที)", sub: (d) => `ทบทวนครบทั้งศัพท์ ฟัง และบริบทของ${d.name}` },
    course: { title: "เส้นทางบทเรียน (Unit 1–10)", sub: (d) => `เรียนตามลำดับขั้นของ${d.name} ทีละบท พร้อม Boss Review` },
    arcade: { title: "อาร์เคด & ด่านไม่จำกัด", sub: (d) => `เกมจับคู่ความเร็วและ XP Ramp-Up ของ${d.name} แบบไม่จำกัดด่าน` },
    vocab: { title: "คลังคำศัพท์ & Flashcards (SRS)", sub: () => "ทบทวนแบบเว้นระยะเพื่อจำได้นานขึ้น พร้อมเสียงอ่าน" },
    listening: { title: "ห้องฝึกการฟัง (Listening Lab)", sub: () => "ปรับความเร็วได้ ซ่อน/แสดงบทพูด และทำแบบฝึกหัดจับใจความ" },
    speaking: { title: "ฝึกพูดและออกเสียง (Speaking Studio)", sub: () => "ฟังต้นแบบ ฝึกพูดตาม และตรวจสอบความแม่นยำด้วยไมโครโฟน" },
    roleplay: { title: "บทสนทนาจำลอง (Roleplay)", sub: () => "ฝึกโต้ตอบสถานการณ์จริงพร้อมคำแนะนำ" },
    reading: { title: "การอ่านจับใจความ (Reading)", sub: () => "คลิกคำที่ขีดเส้นใต้เพื่อดูคำแปลและคำอ่านทันที" },
    writing: { title: "ไวยากรณ์และการเขียน (Grammar & Writing)", sub: () => "สรุปหลักไวยากรณ์ ฝึกเรียงประโยค และเขียนตามโจทย์" },
    exam: { title: "โหมดจำลองสอบ (Mock Exam)", sub: (d) => `${d.examName} พร้อมจับเวลาและเฉลยละเอียด` }
  };

  const UI_ICONS = {
    vol: '<svg class="ui-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>',
    slow: '<svg class="ui-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    mic: '<svg class="ui-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2" width="6" height="11" rx="3"/><path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v3"/></svg>',
    stop: '<svg class="ui-svg" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>',
    eye: '<svg class="ui-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
    eyeOff: '<svg class="ui-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.9 4.2A10.9 10.9 0 0 1 12 4c6 0 10 8 10 8a18.5 18.5 0 0 1-2.2 3.2M6.6 6.6A18.3 18.3 0 0 0 2 12s4 8 10 8a10.4 10.4 0 0 0 5.4-1.6M2 2l20 20"/></svg>',
    save: '<svg class="ui-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>',
    upload: '<svg class="ui-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>',
    pen: '<svg class="ui-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
    check: '<svg class="ui-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
    play: '<svg class="ui-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="6 4 20 12 6 20 6 4"/></svg>',
    erase: '<svg class="ui-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/></svg>',
    download: '<svg class="ui-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>'
  };
  function ic(name) { return UI_ICONS[name] || ""; }

  function renderPhoneticHtml(word, phonetic, lang, opts = {}) {
    const P = window.LinguaPhonetics;
    const raw = String(phonetic || "").trim();
    if (!raw) return "";
    if (lang === "zh" && P) {
      const colored = P.renderTonePinyin(raw);
      const sandhi = opts.showSandhi === false ? null : P.analyzeZhSandhi(word, raw);
      const badge = sandhi ? `<span class="sandhi-badge" title="ออกเสียงจริง: ${esc(sandhi.spokenPlain)}">เปลี่ยนเสียง</span>` : "";
      return `${colored}${badge}`;
    }
    const ipa = lang === "en" && P ? P.toIpa(raw) : raw;
    return `<span class="ipa-text">${esc(ipa)}</span>`;
  }

  function renderWordInspectorBody(lang, word, entry, alternates, examples, loading, decomp = []) {
    const P = window.LinguaPhonetics;
    const isZh = lang === "zh";
    const info = entry || { word, phonetic: "", meaning: "", meaning_th: "", source: "" };
    const phRaw = info.phonetic_raw || info.phonetic || "";
    const phIpa = !isZh && P ? P.toIpa(phRaw) : (info.phonetic || "");
    const sandhi = isZh && P && info.phonetic ? P.analyzeZhSandhi(word, info.phonetic) : null;
    const syllables = !isZh && P && P.isArpabet(phRaw) ? P.syllabifyArpabet(phRaw) : [];
    const trickyNotes = !isZh && P && P.isArpabet(phRaw) ? P.getTrickyEnNotes(phRaw) : [];
    const firstHanzi = isZh ? (String(word).match(/[\u4e00-\u9fff]/) || [""])[0] : "";

    return `
      <div class="stack" style="gap:14px;">
        <div class="wi-head">
          <div>
            <div class="wi-word ${isZh ? "zh-text" : ""}">${esc(word)}</div>
            ${info.trad && info.trad !== word ? `<div style="font-size:0.8rem;color:var(--text-muted);">อักษรตัวเต็ม: <span class="zh-text">${esc(info.trad)}</span></div>` : ""}
            ${phIpa ? `<div class="wi-ipa">${isZh && P ? P.renderTonePinyin(phIpa) : `<span class="ipa-text">${esc(phIpa)}</span>`}</div>` : ""}
          </div>
          <div class="row" style="gap:6px;">
            <button type="button" class="btn btn-sm btn-outline" data-wi-speak="${esc(word)}" data-rate="0.95">${ic("vol")} ปกติ</button>
            <button type="button" class="btn btn-sm btn-outline" data-wi-speak="${esc(word)}" data-rate="0.7">${ic("slow")} ช้า 0.7x</button>
          </div>
        </div>

        ${info.is_archaic ? `<div class="wi-warn">หมายเหตุความถูกต้อง: พจนานุกรมระบุว่าความหมายนี้เป็นคำโบราณหรือพบได้น้อยในภาษาอังกฤษยุคปัจจุบัน ([Obs.] / [Archaic])</div>` : ""}

        ${isZh && phIpa && P ? `
          <div class="wi-panel">
            <div class="wi-panel-title">วิเคราะห์วรรณยุกต์ภาษาจีน</div>
            ${P.renderToneLegend()}
            ${sandhi ? `
              <div style="margin-top:12px;padding-top:10px;border-top:1px solid var(--border);">
                <div class="wi-sandhi-row">
                  <span style="font-size:0.8rem;color:var(--text-muted);font-weight:700;">รูปเขียนมาตรฐาน:</span>
                  <span>${sandhi.citationHtml}</span>
                  <span style="color:var(--text-muted);">→</span>
                  <span style="font-size:0.8rem;color:var(--text-muted);font-weight:700;">เสียงพูดจริง:</span>
                  <strong>${sandhi.spokenHtml}</strong>
                </div>
                <ul class="wi-note-list">
                  ${sandhi.rules.map((r) => `<li>${esc(r)}</li>`).join("")}
                </ul>
              </div>
            ` : `<div style="font-size:0.82rem;color:var(--text-muted);margin-top:8px;">คำนี้ออกเสียงตามวรรณยุกต์ตรงตัว ไม่มีการเปลี่ยนเสียง (Tone Sandhi)</div>`}
          </div>
        ` : ""}

        ${!isZh && syllables.length ? `
          <div class="wi-panel">
            <div class="wi-panel-title">แผนผังการเน้นพยางค์ (American IPA — CMUdict)</div>
            <div class="wi-syllables">
              ${syllables.map((s) => `
                <div class="wi-syl ${s.stress === 1 ? "is-primary" : s.stress === 2 ? "is-secondary" : ""}">
                  <span class="wi-syl-bar" aria-hidden="true"></span>
                  <span class="wi-syl-text ipa-text">${s.stress === 1 && syllables.length > 1 ? "ˈ" : s.stress === 2 && syllables.length > 1 ? "ˌ" : ""}${esc(s.ipa)}</span>
                  <small>${s.stress === 1 ? "เน้นหนัก" : s.stress === 2 ? "เน้นรอง" : "เบา"}</small>
                </div>
              `).join("")}
            </div>
            ${trickyNotes.length ? `
              <ul class="wi-note-list">
                ${trickyNotes.map((n) => `<li><strong>${esc(n.sym)}</strong> — ${esc(n.note)}</li>`).join("")}
              </ul>
            ` : ""}
          </div>
        ` : ""}

        <div>
          <div class="wi-panel-title" style="margin-bottom:4px;">ความหมาย</div>
          ${info.meaning_th ? `<div style="font-size:1.08rem;font-weight:700;margin-bottom:2px;">${esc(info.meaning_th)}</div>` : ""}
          ${info.meaning ? `<div style="font-size:0.94rem;color:${info.meaning_th ? "var(--text-muted)" : "var(--text)"};line-height:1.55;">${esc(info.meaning)}</div>` : `<div style="font-size:0.88rem;color:var(--text-muted);">${loading ? "กำลังค้นหาข้อมูลจาก SQLite..." : "ไม่พบคำอธิบายในพจนานุกรม"}</div>`}
          ${info.source ? `<div style="font-size:0.74rem;color:var(--text-muted);margin-top:4px;">แหล่งข้อมูล: ${esc(info.source)}</div>` : ""}
        </div>

        ${alternates && alternates.length ? `
          <div class="wi-panel">
            <div class="wi-panel-title">คำอ่าน / ความหมายอื่นของคำนี้</div>
            <div class="stack" style="gap:6px;">
              ${alternates.map((a) => `
                <div style="font-size:0.85rem;">
                  <strong>${isZh && P ? P.renderTonePinyin(a.phonetic) : esc(a.phonetic)}</strong>
                  — ${esc(a.meaning_th || a.meaning)}
                </div>
              `).join("")}
            </div>
          </div>
        ` : ""}

        <div>
          <div class="wi-panel-title">ประโยคตัวอย่างจริงจากคลัง Tatoeba (CC BY 2.0)</div>
          ${loading ? `<div style="font-size:0.84rem;color:var(--text-muted);">กำลังค้นหาประโยคตัวอย่าง...</div>` : ""}
          ${!loading && examples && examples.length ? `
            <div class="stack" style="gap:8px;">
              ${examples.map((ex) => `
                <div class="wi-example">
                  <div style="min-width:0;">
                    <div class="${isZh ? "zh-text" : ""}" style="font-weight:700;font-size:0.95rem;line-height:1.5;">${esc(ex.text)}</div>
                    <div style="font-size:0.82rem;color:var(--text-muted);margin-top:2px;">${esc(ex.translation)}</div>
                  </div>
                  <button type="button" class="btn btn-sm btn-outline" data-wi-speak="${esc(ex.text)}" data-rate="0.92" aria-label="ฟังประโยคตัวอย่าง">${ic("vol")}</button>
                </div>
              `).join("")}
            </div>
          ` : (!loading ? `<div style="font-size:0.84rem;color:var(--text-muted);">ยังไม่พบประโยคตัวอย่างสำหรับคำนี้ในคลัง Tatoeba ปัจจุบัน</div>` : "")}
        </div>

        ${isZh && decomp && decomp.length ? `
          <div class="wi-panel decomp-box">
            <div class="wi-panel-title">โครงสร้างตัวอักษร &amp; รากศัพท์ (Make Me a Hanzi)</div>
            ${decomp.map((d) => `
              <div style="padding:8px 0;border-bottom:1px solid var(--border);">
                <div class="decomp-tree">
                  <span class="decomp-chip"><strong>${esc(d.char)}</strong></span>
                  <span style="color:var(--text-muted);">=</span>
                  ${d.components && d.components.length
                    ? d.components.map((c) => `<span class="decomp-chip"><strong>${esc(c.char)}</strong><small style="color:var(--text-muted);font-weight:500;">${esc(c.def)}</small></span>`).join('<span style="color:var(--text-muted);">+</span>')
                    : `<span style="font-size:0.84rem;color:var(--text-muted);">รากหลัก: <strong>${esc(d.radical)}</strong> ${esc(d.radical_def || "")}</span>`
                  }
                </div>
                ${d.radical ? `<div style="font-size:0.78rem;color:var(--text-muted);margin-top:6px;">หมวดนำ (Radical): <strong class="zh-text">${esc(d.radical)}</strong>${d.radical_def ? ` — ${esc(d.radical_def)}` : ""}${d.etym_hint ? ` · ที่มา: ${esc(d.etym_hint)}` : ""}</div>` : ""}
                ${d.related && d.related.length ? `
                  <div style="margin-top:7px;">
                    <div style="font-size:0.72rem;color:var(--text-muted);font-weight:700;margin-bottom:4px;">ตัวอักษรที่ใช้รากเดียวกัน (คลิกดูได้):</div>
                    <div class="decomp-related">
                      ${d.related.map((rr) => `<button type="button" class="decomp-rel-btn" data-wi-rel="${esc(rr.char)}" title="${esc(rr.meaning)}"><strong>${esc(rr.char)}</strong><span>${esc(rr.meaning)}</span></button>`).join("")}
                    </div>
                  </div>
                ` : ""}
              </div>
            `).join("")}
          </div>
        ` : ""}

        <div class="row" style="justify-content:space-between;">
          <div class="row" style="gap:6px;">
            <button type="button" class="btn btn-primary btn-sm" id="wiSaveSrsBtn">+ เก็บเข้า Flashcards (SRS)</button>
            ${firstHanzi ? `<button type="button" class="btn btn-outline btn-sm" id="wiHanziBtn">${ic("pen")} ฝึกเขียน "${esc(firstHanzi)}"</button>` : ""}
          </div>
        </div>
      </div>
    `;
  }

  function bindWordInspectorEvents(lang, word, entry, examples) {
    const body = document.getElementById("modalBody");
    if (!body) return;
    body.querySelectorAll("[data-wi-speak]").forEach((b) => {
      b.addEventListener("click", () => {
        Speech.speak(b.dataset.wiSpeak, lang === "zh" ? "zh-CN" : "en-US", parseFloat(b.dataset.rate || "0.95"));
      });
    });
    const saveBtn = body.querySelector("#wiSaveSrsBtn");
    if (saveBtn) {
      saveBtn.addEventListener("click", () => {
        const info = entry || { word, phonetic: "", meaning: "", meaning_th: "", source: "Open Data" };
        const ex = examples && examples[0] ? examples[0] : null;
        Store.addCustomWord(lang, {
          word,
          phonetic: info.phonetic || "",
          pos: info.pos || (lang === "zh" ? "จีน" : "EN"),
          meaning: info.meaning_th ? info.meaning_th : (info.meaning || word),
          meaningEn: info.meaning_th ? (info.meaning || "") : "",
          category: "วิเคราะห์คำศัพท์",
          level: "SRS",
          example: ex ? ex.text : (info.trad ? `ตัวเต็ม: ${info.trad}` : ""),
          exampleTh: ex ? `${ex.translation} · (Tatoeba CC BY 2.0)` : `ที่มา: ${info.source || "Open Data"}`
        });
        Store.addXp(3);
        if (window.LinguaSFX) window.LinguaSFX.playCorrect();
        toast(`เพิ่ม "${word}" เข้า Flashcards (SRS) แล้ว (+3 XP)`, "success");
        updateChrome();
      });
    }
    body.querySelectorAll("[data-wi-rel]").forEach((b) => {
      b.addEventListener("click", () => openWordInspector("zh", b.dataset.wiRel));
    });
    const hzBtn = body.querySelector("#wiHanziBtn");
    if (hzBtn) {
      hzBtn.addEventListener("click", () => {
        const ch = (String(word).match(/[\u4e00-\u9fff]/) || [""])[0];
        if (!ch) return;
        closeModal();
        ui.hanziChar = ch;
        ui.writingTab = "hanzi";
        switchView("writing");
      });
    }
  }

  function openWordInspector(lang, word, seedEntry = null) {
    const cleanWord = String(word || "").trim();
    if (!cleanWord) return;
    const api = window.LinguaAPI;
    openModal(`วิเคราะห์การออกเสียงและบริบท`, renderWordInspectorBody(lang, cleanWord, seedEntry, [], seedEntry && seedEntry.examples ? seedEntry.examples : [], Boolean(api && api.online), []));
    bindWordInspectorEvents(lang, cleanWord, seedEntry, seedEntry && seedEntry.examples ? seedEntry.examples : []);

    if (api && api.online && typeof api.fetchWordDetail === "function") {
      api.fetchWordDetail(lang, cleanWord)
        .then((res) => {
          const bd = document.getElementById("modalBackdrop");
          if (!bd || bd.hidden) return;
          const entry = res.entry || seedEntry;
          const examples = res.examples || [];
          const decomp = res.decomp || [];
          document.getElementById("modalBody").innerHTML = renderWordInspectorBody(lang, cleanWord, entry, res.alternates || [], examples, false, decomp);
          bindWordInspectorEvents(lang, cleanWord, entry, examples);
        })
        .catch(() => {
          const bd = document.getElementById("modalBackdrop");
          if (!bd || bd.hidden) return;
          document.getElementById("modalBody").innerHTML = renderWordInspectorBody(lang, cleanWord, seedEntry, [], [], false, []);
          bindWordInspectorEvents(lang, cleanWord, seedEntry, []);
        });
    }
  }
  window.LinguaInspectWord = openWordInspector;

  function data() {
    return window.LinguaData[Store.state.lang];
  }

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function toast(msg, type = "") {
    const c = document.getElementById("toastContainer");
    const el = document.createElement("div");
    el.className = `toast ${type}`;
    el.textContent = msg;
    c.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      setTimeout(() => el.remove(), 220);
    }, 2600);
  }

  let lastFocusedEl = null;

  function openModal(title, html) {
    lastFocusedEl = document.activeElement;
    document.getElementById("modalTitle").textContent = title;
    document.getElementById("modalBody").innerHTML = html;
    const bd = document.getElementById("modalBackdrop");
    bd.hidden = false;
    const closeBtn = document.getElementById("modalClose");
    if (closeBtn) closeBtn.focus();
  }

  function closeModal() {
    const bd = document.getElementById("modalBackdrop");
    if (bd.hidden) return;
    bd.hidden = true;
    if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
      try { lastFocusedEl.focus(); } catch {}
    }
    lastFocusedEl = null;
  }

  function openConfirmModal(title, message, confirmLabel, onConfirm, isDanger = true) {
    openModal(title, `
      <div class="stack" style="gap:16px;">
        <p style="margin:0;line-height:1.6;color:var(--text);">${esc(message)}</p>
        <div class="row" style="justify-content:flex-end;">
          <button type="button" class="btn btn-outline" id="confirmCancelBtn">ยกเลิก</button>
          <button type="button" class="btn ${isDanger ? "btn-danger" : "btn-primary"}" id="confirmOkBtn">${esc(confirmLabel)}</button>
        </div>
      </div>
    `);
    document.getElementById("confirmCancelBtn").addEventListener("click", closeModal);
    document.getElementById("confirmOkBtn").addEventListener("click", () => {
      closeModal();
      onConfirm();
    });
  }

  function clearExamTimer() {
    if (ui.examTimerId) {
      clearInterval(ui.examTimerId);
      ui.examTimerId = null;
    }
  }

  function clearMatchTimer() {
    if (ui.matchTimerId) {
      clearInterval(ui.matchTimerId);
      ui.matchTimerId = null;
    }
  }

  function updateChrome() {
    const d = data();
    const s = Store.state;
    document.body.classList.toggle("theme-zh", s.lang === "zh");
    document.body.classList.toggle("dark", Boolean(s.dark));
    const themeIcon = document.getElementById("themeIcon");
    if (themeIcon) {
      themeIcon.innerHTML = s.dark
        ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`
        : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79z"/></svg>`;
    }

    document.querySelectorAll(".lang-btn").forEach((btn) => {
      const active = btn.dataset.lang === s.lang;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });

    document.querySelectorAll(".nav-item, .bnav-item").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.view === ui.view);
    });

    const meta = viewMeta[ui.view];
    document.getElementById("pageTitle").textContent = meta.title;
    document.getElementById("pageSubtitle").textContent = meta.sub(d);

    document.getElementById("streakCount").textContent = s.streak;
    document.getElementById("xpCount").textContent = s.xp;
    document.getElementById("dailyGoalText").textContent = `${Math.min(s.dailyXp, s.dailyGoal)}/${s.dailyGoal}`;

    const dueCount = Store.getAllVocab(s.lang).filter((w) => Store.isWordDue(w.id)).length;
    const badge = document.getElementById("dueBadge");
    badge.textContent = dueCount > 99 ? "99+" : dueCount;
    badge.hidden = dueCount === 0;

    // Update backend/auth status dot
    const api = window.LinguaAPI;
    const authIcon = document.getElementById("authStatusIcon");
    const authLabel = document.getElementById("authStatusLabel");
    if (api && authIcon && authLabel) {
      if (api.loggedIn) {
        authIcon.dataset.state = "online";
        authLabel.textContent = api.user.display_name || api.user.username;
      } else if (api.online) {
        authIcon.dataset.state = "ready";
        authLabel.textContent = "เข้าสู่ระบบ / ซิงก์ DB";
      } else {
        authIcon.dataset.state = "offline";
        authLabel.textContent = "โหมดออฟไลน์";
      }
    }

    // Sync SFX toggle state
    const sfxLbl = document.getElementById("sfxLabel");
    if (sfxLbl) sfxLbl.textContent = s.sfxEnabled !== false ? "เสียงเอฟเฟกต์: เปิด" : "เสียงเอฟเฟกต์: ปิด";

    // Update sidebar track subtitle by active language
    const brandSub = document.getElementById("brandSub");
    if (brandSub) {
      brandSub.textContent = s.lang === "zh" ? "Chinese · HSK Track" : "English · CEFR Track";
    }
  }

  function switchView(view) {
    Speech.stopSpeaking();
    if (ui.activeRec) {
      try { ui.activeRec.stop(); } catch {}
      ui.activeRec = null;
      ui.speakingListening = false;
    }
    if (view !== "exam") clearExamTimer();
    if (view !== "arcade") clearMatchTimer();
    ui.view = view;
    closeMobileSidebar();
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function switchLang(lang) {
    if (Store.state.lang === lang) return;
    Speech.stopSpeaking();
    clearExamTimer();
    clearMatchTimer();
    ui.matchActive = false;
    ui.matchOver = false;
    ui.rampActive = false;
    ui.rampOver = false;
    Store.state.lang = lang;
    Store.save();
    // Reset per-language UI indices
    ui.cardIndex = 0;
    ui.cardFlipped = false;
    ui.vocabFilter = "all";
    ui.listeningTab = "dialogue";
    ui.listeningIdx = 0;
    ui.listeningAnswers = {};
    ui.listeningChecked = false;
    ui.listeningShowTranscript = false;
    ui.dictationIdx = 0;
    ui.dictationInput = "";
    ui.dictationDiff = null;
    ui.mpGroup = "all";
    ui.mpQuestion = null;
    ui.mpSelected = null;
    ui.mpChecked = false;
    ui.speakingTab = "shadow";
    ui.speakingIdx = 0;
    ui.speakingResult = null;
    ui.toneQuizTarget = null;
    ui.toneQuizResult = null;
    ui.roleplayIdx = 0;
    ui.roleplayNode = null;
    ui.roleplayHistory = [];
    ui.readingTab = "articles";
    ui.readingIdx = 0;
    ui.readingAnswers = {};
    ui.readingChecked = false;
    ui.readerTokens = null;
    ui.readerInput = "";
    ui.mistakeAnswers = {};
    ui.mistakeChecked = {};
    ui.clozeItem = null;
    ui.clozeSelected = null;
    ui.clozeChecked = false;
    ui.courseActiveUnitId = null;
    ui.courseAnswers = {};
    ui.courseChecked = false;
    ui.writingTab = "grammar";
    ui.builderIdx = 0;
    ui.builderSelected = [];
    ui.builderFeedback = null;
    ui.promptIdx = 0;
    ui.examMode = "curated";
    ui.dynamicQuestions = [];
    ui.examActive = false;
    ui.examSubmitted = false;
    ui.examAnswers = {};
    toast(`สลับเป็น ${data().name} แล้ว`);
    render();
  }

  function render() {
    updateChrome();
    const root = document.getElementById("viewRoot");
    switch (ui.view) {
      case "dashboard": root.innerHTML = renderDashboard(); break;
      case "session": root.innerHTML = renderDailySession(); break;
      case "course": root.innerHTML = renderCourse(); break;
      case "vocab": root.innerHTML = renderVocab(); break;
      case "listening": root.innerHTML = renderListening(); break;
      case "speaking": root.innerHTML = renderSpeaking(); break;
      case "roleplay": root.innerHTML = renderRoleplay(); break;
      case "reading": root.innerHTML = renderReading(); break;
      case "writing": root.innerHTML = renderWriting(); break;
      case "exam": root.innerHTML = renderExam(); break;
      case "arcade": root.innerHTML = renderArcade(); break;
    }
    bindViewEvents();
  }

  // ---------------- 1. DASHBOARD ----------------
  function getTimeGreeting() {
    const h = new Date().getHours();
    if (h >= 5 && h < 12) return "สวัสดีตอนเช้า — เริ่มวันด้วยภาษาสัก 5 นาที";
    if (h >= 12 && h < 17) return "สวัสดีตอนบ่าย — พักสมองมาทบทวนสักนิด";
    if (h >= 17 && h < 21) return "สวัสดีตอนเย็น — เก็บไฟต่อเนื่องวันนี้กัน";
    return "ก่อนนอน — ทบทวนสั้น ๆ ช่วยให้จำแม่นขึ้น";
  }

  function loadWordOfDay(lang) {
    const api = window.LinguaAPI;
    if (!api || !api.online) return;
    api.fetchWordOfDay(lang)
      .then((res) => {
        if (res && res.item) {
          ui.wotd[lang] = res.item;
          if (ui.view === "dashboard" && Store.state.lang === lang) render();
        }
      })
      .catch(() => {});
  }

  function renderDashboard() {
    const d = data();
    const s = Store.state;
    const allVocab = Store.getAllVocab(s.lang);
    const dueCount = allVocab.filter((w) => Store.isWordDue(w.id)).length;
    const masteredCount = allVocab.filter((w) => Store.isWordMastered(w.id)).length;
    const pct = Math.min(100, Math.round((s.dailyXp / s.dailyGoal) * 100));

    const lisDone = d.listening.filter((x) => s.completed.listening[x.id]).length;
    const spkDone = d.speaking.filter((x) => s.completed.speaking[x.id]).length;
    const rpDone = d.roleplay.filter((x) => s.completed.roleplay[x.id]).length;
    const rdDone = d.reading.filter((x) => s.completed.reading[x.id]).length;
    const sbDone = d.sentenceBuilder.filter((x) => s.completed.sentenceBuilder[x.id]).length;
    const langExams = s.examHistory.filter((e) => e.lang === s.lang);
    const bestExam = langExams.length ? Math.max(...langExams.map((e) => Math.round((e.score / e.total) * 100))) : 0;

    if (!ui.wotd[s.lang] && window.LinguaAPI && window.LinguaAPI.online) {
      loadWordOfDay(s.lang);
    }
    const wotd = ui.wotd[s.lang] || allVocab[new Date().getDate() % Math.max(1, allVocab.length)] || null;
    const days30 = Store.getLast30DaysXp();
    const badges = Store.getBadges();

    const greeting = s.dailyXp >= s.dailyGoal
      ? "ทำครบเป้าหมายรายวันแล้ว"
      : s.dailyXp > 0
        ? `เหลืออีก ${s.dailyGoal - s.dailyXp} XP จะครบเป้ารายวัน`
        : s.lang === "zh"
          ? "你好 พร้อมฝึกภาษาจีนวันละนิดไปด้วยกัน"
          : "Hi พร้อมฝึกภาษาอังกฤษวันละนิดไปด้วยกัน";

    return `
      <div class="stack">
        <section class="hero">
          <div class="hero-left">
            <div>
              <div class="hero-eyebrow">${esc(getTimeGreeting())}</div>
              <h2>${esc(greeting)}</h2>
              <p>${esc(d.heroDesc)}</p>
              <div class="row">
                <button class="btn btn-primary btn-lg" id="startDailySessionBtn">${ic("play")} เริ่มรอบฝึกวันนี้ (5 นาที)</button>
                <button class="btn btn-outline" data-goto="arcade">เล่นอาร์เคด &amp; ด่าน</button>
                <button class="btn btn-outline" data-goto="course">เส้นทางบทเรียน (10 บท)</button>
              </div>
            </div>
          </div>
          <div class="goal-ring-wrap">
            <div class="goal-ring" style="--pct:${pct}%">
              <div class="goal-ring-inner">
                <div class="goal-ring-val">${pct}%</div>
                <div class="goal-ring-lbl">เป้าหมายวันนี้</div>
              </div>
            </div>
            <div style="font-size:0.84rem;color:var(--text-muted);font-weight:700;">${s.dailyXp} / ${s.dailyGoal} XP</div>
          </div>
        </section>

        ${renderSmartInsights()}

        <section class="grid-2">
          ${wotd ? `
            <div class="card wotd-card">
              <div class="space-between">
                <span class="wotd-label">คำประจำวัน (${esc(d.shortName)})</span>
                <span class="chip chip-muted">${esc(new Date().toLocaleDateString("th-TH", { day: "numeric", month: "short" }))}</span>
              </div>
              <div>
                <div class="wotd-word ${s.lang === "zh" ? "zh-text" : ""}">${esc(wotd.word)}</div>
                <div class="wotd-phonetic">${renderPhoneticHtml(wotd.word, wotd.phonetic, s.lang)}</div>
              </div>
              <div>
                <div class="wotd-meaning">${esc(wotd.meaning_th || wotd.meaning)}</div>
                ${wotd.meaning_th ? `<div style="font-size:0.84rem;color:var(--text-muted);">${esc(wotd.meaning)}</div>` : ""}
              </div>
              ${wotd.examples && wotd.examples[0] ? `
                <div class="wotd-example">
                  <div class="${s.lang === "zh" ? "zh-text" : ""}" style="font-weight:700;">${esc(wotd.examples[0].text)}</div>
                  <div style="font-size:0.78rem;color:var(--text-muted);">${esc(wotd.examples[0].translation)}</div>
                </div>
              ` : ""}
              <div class="row">
                <button class="btn btn-sm btn-outline" data-speak="${esc(wotd.word)}" data-rate="0.9">${ic("vol")} ฟังเสียง</button>
                <button class="btn btn-sm btn-outline" id="inspectWotdBtn">วิเคราะห์เสียง</button>
                <button class="btn btn-sm btn-primary" id="saveWotdBtn">+ เก็บเข้า Flashcards</button>
              </div>
            </div>
          ` : ""}

          <div class="card stack" style="gap:10px;">
            <div class="space-between">
              <div>
                <h3 class="card-title" style="margin:0;">ปฏิทินความต่อเนื่อง 30 วัน</h3>
                <p class="card-desc" style="margin:2px 0 0;">ไฟต่อเนื่องปัจจุบัน: <strong>${s.streak} วัน</strong></p>
              </div>
              <div class="hm-legend">
                <span>น้อย</span>
                <span class="hm-swatch" style="background:var(--surface-2);border:1px solid var(--border);"></span>
                <span class="hm-swatch" style="background:color-mix(in srgb,var(--btn-primary-bg) 40%,var(--surface));"></span>
                <span class="hm-swatch" style="background:var(--btn-primary-bg);"></span>
                <span>มาก</span>
              </div>
            </div>
            <div class="heatmap-grid">
              ${days30.map((dy) => `<div class="hm-cell lv${dy.level} ${dy.isToday ? "today" : ""}" title="${esc(dy.label)}: ${dy.xp} XP"></div>`).join("")}
            </div>
          </div>
        </section>

        <section class="card">
          <div class="space-between" style="margin-bottom:10px;">
            <h3 class="card-title" style="margin:0;">เหรียญความสำเร็จ</h3>
            <span class="chip chip-warning">ปลดล็อก ${badges.filter((b) => b.unlocked).length}/${badges.length}</span>
          </div>
          <div class="badges-grid">
            ${badges.map((b) => `
              <div class="badge-tile ${b.unlocked ? "unlocked" : ""}">
                <div class="badge-icon">${ic(b.unlocked ? "check" : "slow")}</div>
                <div style="min-width:0;">
                  <div style="font-size:0.86rem;font-weight:700;line-height:1.25;">${esc(b.title)}</div>
                  <div style="font-size:0.74rem;color:var(--text-muted);">${esc(b.desc)}</div>
                </div>
              </div>
            `).join("")}
          </div>
        </section>

        <section class="card">
          <div class="space-between" style="margin-bottom:10px;">
            <h3 class="card-title" style="margin:0;">ภารกิจแนะนำวันนี้ (Daily Roadmap)</h3>
            <span class="chip chip-muted">ทำครบทุกวันเพื่อสร้างนิสัย</span>
          </div>
          <div class="grid-2" style="gap:10px;">
            ${missionRow("vocab", "ทบทวนคำศัพท์ SRS", s.dailyMissions.vocab || 0, 5, "vocab")}
            ${missionRow("listening", "ฝึกฟังหรือ Dictation", s.dailyMissions.listening || 0, 1, "listening")}
            ${missionRow("speaking", "ฝึกพูด / Tone Quiz", s.dailyMissions.speaking || 0, 1, "speaking")}
            ${missionRow("writing", "ฝึกเขียน / เรียงประโยค", s.dailyMissions.writing || 0, 1, "writing")}
          </div>
        </section>

        <section class="grid-4">
          <div class="card">
            <div class="card-desc" style="margin-bottom:4px;">คำศัพท์ที่จำแม่นแล้ว</div>
            <div style="font-size:1.6rem;font-weight:800;">${masteredCount} <span style="font-size:0.9rem;color:var(--text-muted);font-weight:500;">/ ${allVocab.length}</span></div>
          </div>
          <div class="card">
            <div class="card-desc" style="margin-bottom:4px;">คำรอทบทวนวันนี้</div>
            <div style="font-size:1.6rem;font-weight:800;color:var(--primary);">${dueCount}</div>
          </div>
          <div class="card">
            <div class="card-desc" style="margin-bottom:4px;">บทเรียนที่ผ่านแล้ว</div>
            <div style="font-size:1.6rem;font-weight:800;">${lisDone + spkDone + rpDone + rdDone + sbDone}</div>
          </div>
          <div class="card">
            <div class="card-desc" style="margin-bottom:4px;">คะแนนสอบสูงสุด</div>
            <div style="font-size:1.6rem;font-weight:800;color:var(--success);">${bestExam}%</div>
          </div>
        </section>

        <section>
          <div class="space-between" style="margin-bottom:12px;">
            <h2 style="margin:0;font-size:1.15rem;">ฝึกครบทุกทักษะ</h2>
            <span class="chip chip-muted">เลือกเริ่มได้ทันที</span>
          </div>
          <div class="grid-3">
            ${skillCard("vocab", "01", "คำศัพท์ (SRS)", "ทบทวนแบบเว้นระยะพร้อมเสียงอ่านและพจนานุกรม", allVocab.length ? Math.round((masteredCount / allVocab.length) * 100) : 0, `${masteredCount}/${allVocab.length}`)}
            ${skillCard("listening", "02", "การฟัง", "บทสนทนาปรับความเร็วได้และฝึก Dictation", Math.round((lisDone / d.listening.length) * 100), `${lisDone}/${d.listening.length}`)}
            ${skillCard("speaking", "03", "การพูด & ออกเสียง", "Shadowing และตรวจเสียงพูดผ่านไมโครโฟน", Math.round((spkDone / d.speaking.length) * 100), `${spkDone}/${d.speaking.length}`)}
            ${skillCard("roleplay", "04", "บทสนทนาจำลอง", "เลือกตอบในสถานการณ์จริงพร้อมคำแนะนำ", Math.round((rpDone / d.roleplay.length) * 100), `${rpDone}/${d.roleplay.length}`)}
            ${skillCard("reading", "05", "การอ่าน", "อ่านบทความและกดดูคำศัพท์ได้ทันที", Math.round((rdDone / d.reading.length) * 100), `${rdDone}/${d.reading.length}`)}
            ${skillCard("writing", "06", "ไวยากรณ์ & การเขียน", "สรุปโครงสร้าง เรียงประโยค และฝึกเขียน", Math.round((sbDone / d.sentenceBuilder.length) * 100), `${sbDone}/${d.sentenceBuilder.length}`)}
          </div>
        </section>

        ${s.lang === "zh" ? renderToneGuideCard() : ""}

        ${renderAnalyticsSection()}

        ${langExams.length ? `
          <section class="card">
            <h3 class="card-title">ประวัติการจำลองสอบล่าสุด (${d.examName})</h3>
            <div class="table-wrap">
              <table class="vocab-table">
                <thead><tr><th>วันที่</th><th>คะแนน</th><th>คิดเป็น</th><th>ระดับประเมิน</th></tr></thead>
                <tbody>
                  ${langExams.slice(0, 5).map((e) => `
                    <tr>
                      <td data-label="วันที่">${esc(e.date)}</td>
                      <td data-label="คะแนน"><strong>${e.score}/${e.total}</strong></td>
                      <td data-label="คิดเป็น">${Math.round((e.score / e.total) * 100)}%</td>
                      <td data-label="ระดับประเมิน"><span class="chip chip-success">${esc(e.level)}</span></td>
                    </tr>
                  `).join("")}
                </tbody>
              </table>
            </div>
          </section>
        ` : ""}
      </div>
    `;
  }

  function renderSmartInsights() {
    const lang = Store.state.lang;
    const mistakes = Store.getMistakes(lang);
    const leeches = Store.getLeechWords(lang, 3);
    const units = (window.LinguaCourse && window.LinguaCourse[lang]) || [];
    const nextUnit = units.find((u) => Store.getUnitStars(lang, u.id) === 0);

    let text = "";
    let ctaLabel = "";
    let targetView = "course";

    if (mistakes.length > 0) {
      text = `พบ ${mistakes.length} ข้อที่เคยตอบผิดในคลังข้อที่พลาด แนะนำทบทวนให้เข้าใจก่อนขึ้นด่านถัดไป`;
      ctaLabel = "ทวนข้อที่พลาด";
      targetView = "exam";
    } else if (leeches.length > 0) {
      text = `มีคำศัพท์ที่ลืมบ่อย ${leeches.length} คำ (เช่น ${leeches.map((w) => w.word).join(", ")}) ลองทวนผ่าน Flashcards อีกสักรอบ`;
      ctaLabel = "ไปทวนคำศัพท์";
      targetView = "vocab";
    } else if (nextUnit) {
      text = `จุดแนะนำวันนี้: ลุย Unit ${nextUnit.unit} — ${nextUnit.title} (${nextUnit.level}) เพื่อปลดล็อกด่านถัดไป`;
      ctaLabel = `ไปที่ Unit ${nextUnit.unit}`;
      targetView = "course";
    } else {
      text = "คุณผ่านบทเรียนหลักครบแล้ว ลองท้าทายตัวเองในโหมด Speed Match หรือวางบทความจริงอ่านเอง";
      ctaLabel = "ไปเล่นอาร์เคด";
      targetView = "arcade";
    }

    return `
      <section class="insights-bar">
        <div>
          <div class="insights-label">คำแนะนำเฉพาะคุณ</div>
          <div style="font-size:0.92rem;font-weight:600;">${esc(text)}</div>
        </div>
        <button class="btn btn-sm btn-outline" data-goto="${targetView}" style="white-space:nowrap;">${esc(ctaLabel)} →</button>
      </section>
    `;
  }

  function renderAnalyticsSection() {
    const days = Store.getLast7DaysXp();
    const maxXp = Math.max(50, ...days.map((d) => d.xp));
    const leeches = Store.getLeechWords(Store.state.lang, 5);
    return `
      <section class="grid-2">
        <div class="card stack" style="gap:10px;">
          <div class="space-between">
            <h3 class="card-title" style="margin:0;">กราฟความก้าวหน้า XP (7 วันล่าสุด)</h3>
            <span class="chip chip-muted">รวม ${days.reduce((a, b) => a + b.xp, 0)} XP</span>
          </div>
          <div class="xp-chart">
            ${days.map((d, i) => {
              const h = Math.round((d.xp / maxXp) * 100);
              return `
                <div class="xp-bar-col ${i === 6 ? "today" : ""}">
                  <span class="xp-bar-val">${d.xp > 0 ? d.xp : ""}</span>
                  <div class="xp-bar-track"><div class="xp-bar-fill" style="height:${d.xp > 0 ? Math.max(8, h) : 0}%"></div></div>
                  <span class="xp-bar-lbl">${esc(d.label)}</span>
                </div>
              `;
            }).join("")}
          </div>
        </div>

        <div class="card stack" style="gap:10px;">
          <div class="space-between">
            <h3 class="card-title" style="margin:0;">คำที่ควรทวนซ้ำด่วน (Leech Words)</h3>
            <span class="chip chip-warning">${leeches.length} คำ</span>
          </div>
          ${leeches.length ? `
            <div class="stack" style="gap:8px;">
              ${leeches.map((w) => `
                <div class="mission-item">
                  <div>
                    <strong class="${Store.state.lang === "zh" ? "zh-text" : ""}">${esc(w.word)}</strong>
                    <span style="color:var(--text-muted);font-size:0.84rem;margin-left:6px;">${esc(w.meaning)}</span>
                  </div>
                  <div class="row">
                    <span class="chip chip-warning">ลืม ${w.lapses} ครั้ง</span>
                    <button class="btn btn-sm btn-outline" data-speak="${esc(w.word)}" data-rate="0.9">${ic("vol")}</button>
                  </div>
                </div>
              `).join("")}
            </div>
          ` : `<div style="color:var(--text-muted);font-size:0.9rem;padding:18px 0;">ยังไม่มีคำที่กด "ลืม" — ทำได้เยี่ยมมากครับ! กดฝึก Flashcards เพื่อดูการวิเคราะห์จุดอ่อนอัตโนมัติ</div>`}
        </div>
      </section>
    `;
  }

  function missionRow(key, label, cur, goal, gotoView) {
    const done = cur >= goal;
    return `
      <div class="mission-item ${done ? "done" : ""}">
        <div class="mission-left">
          <span class="mission-check ${done ? "is-done" : ""}" aria-hidden="true">${done ? ic("check") : ""}</span>
          <span>${label}</span>
        </div>
        <div class="row" style="flex-wrap:nowrap;">
          <span class="chip ${done ? "chip-success" : "chip-muted"}">${Math.min(cur, goal)}/${goal}</span>
          ${!done ? `<button class="btn btn-sm btn-outline" data-goto="${gotoView}">เริ่ม</button>` : ""}
        </div>
      </div>
    `;
  }

  function skillCard(view, indexLabel, title, desc, pct, meta) {
    return `
      <button type="button" class="card skill-card" data-goto="${view}">
        <div class="space-between" style="width:100%;">
          <div class="skill-index">${indexLabel}</div>
          <span class="chip chip-muted">${meta}</span>
        </div>
        <h3 class="card-title" style="margin-top:4px;">${title}</h3>
        <p class="card-desc" style="margin-bottom:6px;flex:1;">${desc}</p>
        <div class="progress-bar" style="width:100%;"><div class="progress-fill" style="width:${pct}%"></div></div>
      </button>
    `;
  }

  function renderToneGuideCard() {
    return `
      <section class="card">
        <div class="space-between" style="margin-bottom:10px;">
          <div>
            <h3 class="card-title">คู่มือวรรณยุกต์ภาษาจีน 4 เสียง + เสียงเบา</h3>
            <p class="card-desc" style="margin-bottom:0;">หัวใจของการสื่อสารภาษาจีนกลาง — แยกเสียงให้ชัดความหมายไม่เพี้ยน</p>
          </div>
          <button class="btn btn-sm btn-outline" id="playToneSampleBtn">${ic("vol")} ฟังตัวอย่าง mā má mǎ mà</button>
        </div>
        <div class="tone-grid">
          ${window.LinguaData.zh.tones.map((t) => `
            <div class="tone-card">
              <div class="tone-mark zh-text">${t.mark}</div>
              <div style="font-weight:700;margin:2px 0;">${esc(t.name)}</div>
              <div style="color:var(--text-muted);font-size:0.78rem;">${esc(t.desc)}</div>
            </div>
          `).join("")}
        </div>
      </section>
    `;
  }

  // ---------------- GUIDED 5-MINUTE DAILY SESSION ----------------
  async function startDailySession() {
    const lang = Store.state.lang;
    const d = data();
    const vocabPool = Store.getAllVocab(lang).slice(0, 20);
    const steps = [];

    // Step 1-2: Quick vocab recall (2 words)
    const shuffledVocab = [...vocabPool].sort(() => Math.random() - 0.5);
    shuffledVocab.slice(0, 2).forEach((w) => {
      const dist = shuffledVocab.filter((x) => x.word !== w.word).slice(0, 3);
      const opts = [...dist.map((x) => x.meaning), w.meaning].sort(() => Math.random() - 0.5);
      steps.push({
        kind: "ศัพท์เร็ว",
        prompt: w.word,
        phonetic: w.phonetic || "",
        speakText: w.word,
        options: opts,
        answer: opts.indexOf(w.meaning),
        explain: `${w.word}${w.phonetic ? ` (${w.phonetic})` : ""} = ${w.meaning}`,
        mission: "vocab"
      });
    });

    // Step 3: Real-sentence Cloze from SQLite (fallback to grammar exam Q)
    if (window.LinguaAPI && window.LinguaAPI.online) {
      try {
        const res = await window.LinguaAPI.fetchCloze(lang);
        if (res && res.item) {
          steps.push({
            kind: "เติมคำในบริบท",
            prompt: res.item.masked,
            phonetic: res.item.translation,
            speakText: res.item.sentence,
            options: res.item.options,
            answer: res.item.answerIdx,
            explain: res.item.explain,
            mission: "writing"
          });
        }
      } catch {}
    }

    // Step 4: Listening quick check
    const lis = d.listening[0];
    if (lis && lis.lines && lis.questions && lis.questions[0]) {
      const lq = lis.questions[0];
      steps.push({
        kind: "ฟังจับใจความ",
        prompt: lq.q,
        phonetic: "กดปุ่มฟังเสียงบทสนทนาแล้วเลือกคำตอบ",
        speakText: lis.lines.map((l) => l.text).join(" "),
        options: lq.options,
        answer: lq.answer,
        explain: lq.explain,
        mission: "listening"
      });
    }

    // Step 5: Exam/Grammar checkpoint
    const eq = d.exam[Math.floor(Math.random() * d.exam.length)];
    if (eq) {
      steps.push({
        kind: "เตรียมสอบ",
        prompt: eq.q,
        phonetic: eq.section || "",
        speakText: "",
        options: eq.options,
        answer: eq.answer,
        explain: eq.explain,
        mission: "speaking"
      });
    }

    ui.sessionSteps = steps;
    ui.sessionIdx = 0;
    ui.sessionSelected = null;
    ui.sessionChecked = false;
    ui.sessionScore = 0;
    ui.sessionCombo = 0;
    ui.sessionMaxCombo = 0;
    ui.sessionXp = 0;
    ui.sessionDone = false;
    ui.view = "session";
    closeMobileSidebar();
    render();
  }

  function renderDailySession() {
    const steps = ui.sessionSteps;
    if (!steps.length) {
      return `<div class="card" style="text-align:center;padding:36px;"><button class="btn btn-primary" id="startDailySessionBtn">เริ่มรอบฝึก 5 นาที</button></div>`;
    }
    if (ui.sessionDone) {
      const acc = Math.round((ui.sessionScore / steps.length) * 100);
      return `
        <div class="session-shell">
          <div class="card stack" style="text-align:center;padding:36px 24px;align-items:center;">
            <div class="emblem-circle is-success" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
            </div>
            <span class="chip chip-success">จบรอบฝึกประจำวันแล้ว</span>
            <h2 style="margin:0;font-size:1.5rem;">เยี่ยมมาก รักษาไฟต่อเนื่องสำเร็จ</h2>
            <div class="grid-3" style="width:100%;max-width:440px;">
              <div class="card" style="padding:12px;"><div style="font-size:0.76rem;color:var(--text-muted);">ความแม่นยำ</div><strong style="font-size:1.35rem;">${acc}%</strong></div>
              <div class="card" style="padding:12px;"><div style="font-size:0.76rem;color:var(--text-muted);">XP ที่ได้</div><strong style="font-size:1.35rem;color:var(--primary);">+${ui.sessionXp}</strong></div>
              <div class="card" style="padding:12px;"><div style="font-size:0.76rem;color:var(--text-muted);">Combo สูงสุด</div><strong style="font-size:1.35rem;color:#b45309;">x${ui.sessionMaxCombo}</strong></div>
            </div>
            <div class="row">
              <button class="btn btn-primary" data-goto="dashboard">กลับหน้าหลัก</button>
              <button class="btn btn-outline" id="startDailySessionBtn">เล่นอีกรอบ</button>
            </div>
          </div>
        </div>
      `;
    }

    const st = steps[ui.sessionIdx];
    const pct = Math.round(((ui.sessionIdx + (ui.sessionChecked ? 1 : 0)) / steps.length) * 100);
    return `
      <div class="session-shell stack">
        <div class="session-head">
          <button class="btn btn-sm btn-outline" data-goto="dashboard">ออก</button>
          <div class="session-progress"><div class="session-progress-fill" style="width:${pct}%"></div></div>
          <span class="combo-pill">${ui.sessionCombo >= 2 ? `Combo x${ui.sessionCombo}` : `${ui.sessionIdx + 1}/${steps.length}`}</span>
        </div>

        <div class="card stack" style="padding:26px;">
          <span class="chip" style="align-self:flex-start;">${esc(st.kind)}</span>
          <div style="font-size:1.45rem;font-weight:800;line-height:1.4;" class="${Store.state.lang === "zh" ? "zh-text" : ""}">${esc(st.prompt)}</div>
          ${st.phonetic ? `<div style="font-size:0.94rem;color:var(--text-muted);">${esc(st.phonetic)}</div>` : ""}
          ${st.speakText ? `<div><button class="btn btn-sm btn-outline" data-speak="${esc(st.speakText)}" data-rate="0.92">${ic("vol")} ฟังเสียง</button></div>` : ""}

          <div class="quiz-options">
            ${st.options.map((opt, oi) => {
              let cls = "quiz-opt";
              if (ui.sessionChecked) {
                if (oi === st.answer) cls += " correct";
                else if (ui.sessionSelected === oi && oi !== st.answer) cls += " wrong";
              } else if (ui.sessionSelected === oi) cls += " selected";
              return `<button class="${cls}" data-sess-pick="${oi}" ${ui.sessionChecked ? "disabled" : ""}><strong style="min-width:22px;margin-right:4px;">${String.fromCharCode(65 + oi)}.</strong><span class="${Store.state.lang === "zh" ? "zh-text" : ""}">${esc(opt)}</span></button>`;
            }).join("")}
          </div>

          ${ui.sessionChecked ? `
            <div class="explain-box" style="margin:0;border-left-color:${ui.sessionSelected === st.answer ? "var(--success)" : "var(--danger)"};">
              <strong>${ui.sessionSelected === st.answer ? "ถูกต้อง" : "ยังไม่ตรง"}</strong> — ${esc(st.explain)}
            </div>
            <div class="row" style="justify-content:flex-end;">
              <button class="btn btn-primary" id="sessNextBtn">${ui.sessionIdx + 1 >= steps.length ? "ดูสรุปผล" : "ข้อถัดไป →"}</button>
            </div>
          ` : ""}
        </div>
      </div>
    `;
  }

  // ---------------- COURSE PATH (Unit 1-5) ----------------
  function renderCourse() {
    const lang = Store.state.lang;
    const units = (window.LinguaCourse && window.LinguaCourse[lang]) || [];
    if (ui.courseActiveUnitId) {
      const unit = units.find((u) => u.id === ui.courseActiveUnitId);
      if (unit) return renderUnitLesson(unit);
    }

    const doneCount = units.filter((u) => Store.getUnitStars(lang, u.id) > 0).length;
    return `
      <div class="stack">
        <div class="card space-between">
          <div>
            <h2 style="margin:0;font-size:1.2rem;">เส้นทางเรียน${data().shortName} (Unit 1–10)</h2>
            <p class="card-desc" style="margin:4px 0 0;">เรียนตามลำดับจากพื้นฐานสู่ระดับสูงและ Boss Review (Unit 10) ผ่านบทก่อนหน้าเพื่อปลดล็อกบทถัดไป</p>
          </div>
          <span class="chip chip-success">ผ่านแล้ว ${doneCount} / ${units.length} บท</span>
        </div>
        <div class="course-path">
          ${units.map((u, idx) => {
            const stars = Store.getUnitStars(lang, u.id);
            const prevDone = idx === 0 || Store.getUnitStars(lang, units[idx - 1].id) > 0;
            const statusCls = stars > 0 ? "done" : prevDone ? "unlocked" : "locked";
            return `
              <div class="unit-card ${statusCls}">
                <div class="row" style="flex-wrap:nowrap;gap:14px;">
                  <div class="unit-num">${stars > 0 ? ic("check") : u.unit}</div>
                  <div>
                    <div class="row" style="gap:6px;">
                      <strong style="font-size:1.02rem;">Unit ${u.unit}: ${esc(u.title)}</strong>
                      <span class="chip chip-muted">${esc(u.level)}</span>
                    </div>
                    <div style="font-size:0.86rem;color:var(--text-muted);margin-top:2px;">${esc(u.desc)}</div>
                  </div>
                </div>
                <div class="row">
                  ${stars > 0 ? `<span class="chip chip-success">${stars}/3 ดาว</span>` : ""}
                  <button class="btn btn-sm ${prevDone ? "btn-primary" : "btn-outline"}" data-open-unit="${esc(u.id)}" ${!prevDone ? "disabled" : ""}>
                    ${stars > 0 ? "ทบทวนบทนี้" : prevDone ? "เริ่มเรียน" : "ยังไม่ปลดล็อก"}
                  </button>
                </div>
              </div>
            `;
          }).join("")}
        </div>
      </div>
    `;
  }

  function renderUnitLesson(unit) {
    const isZh = Store.state.lang === "zh";
    return `
      <div class="stack" style="max-width:760px;margin:0 auto;width:100%;">
        <div class="row">
          <button class="btn btn-sm btn-outline" id="courseBackBtn">← กลับหน้าเส้นทางบทเรียน</button>
          <span class="chip">${esc(unit.level)}</span>
        </div>

        <div class="card stack">
          <div>
            <h2 style="margin:0;font-size:1.25rem;">Unit ${unit.unit}: ${esc(unit.title)}</h2>
            <p class="card-desc" style="margin:4px 0 0;">ขั้นตอนที่ 1: ฟังและทบทวนประโยคหลักของบทนี้</p>
          </div>
          <div class="stack" style="gap:8px;">
            ${unit.vocab.map((v) => `
              <div class="mission-item">
                <div>
                  <strong class="${isZh ? "zh-text" : ""}" style="font-size:1.04rem;">${esc(v.word)}</strong>
                  ${v.py ? `<div style="font-size:0.82rem;color:var(--primary);">${esc(v.py)}</div>` : ""}
                  <div style="font-size:0.86rem;color:var(--text-muted);">${esc(v.th)}</div>
                </div>
                <button class="btn btn-sm btn-outline" data-speak="${esc(v.word)}" data-rate="0.92">${ic("vol")}</button>
              </div>
            `).join("")}
          </div>
        </div>

        <div class="card stack">
          <h3 class="card-title" style="margin:0;">ขั้นตอนที่ 2: แบบทดสอบจบบท</h3>
          ${unit.quiz.map((q, qi) => renderQuizQuestion("unitq", qi, q, ui.courseAnswers[qi], ui.courseChecked)).join("")}
          <div class="row">
            ${!ui.courseChecked
              ? `<button class="btn btn-primary" id="checkUnitBtn">ส่งคำตอบและจบบท</button>`
              : `<button class="btn btn-primary" id="finishUnitBtn">กลับไปปลดล็อกบทถัดไป</button>`}
          </div>
        </div>
      </div>
    `;
  }

  // ---------------- ARCADE (SPEED MATCH & XP RAMP-UP) ----------------
  function renderArcade() {
    const stats = Store.getArcadeStats(Store.state.lang);
    return `
      <div class="stack">
        <div class="tabs">
          <button class="tab-btn ${ui.arcadeTab === "match" ? "active" : ""}" data-arctab="match">จับคู่ความเร็ว (Speed Match)</button>
          <button class="tab-btn ${ui.arcadeTab === "ramp" ? "active" : ""}" data-arctab="ramp">ด่านท้าทายไม่จำกัด (XP Ramp-Up)</button>
        </div>
        ${ui.arcadeTab === "match" ? renderSpeedMatch(stats) : renderXpRampUp(stats)}
      </div>
    `;
  }

  function renderSpeedMatch(stats) {
    if (!ui.matchActive && !ui.matchOver) {
      return `
        <div class="card stack" style="text-align:center;max-width:660px;margin:0 auto;padding:38px 24px;align-items:center;">
          <span class="chip chip-warning">แรงบันดาลใจจาก Match Madness · ไม่จำกัดด่าน</span>
          <h2 style="margin:0;">จับคู่คำความเร็ว (${esc(data().shortName)})</h2>
          <p class="card-desc" style="max-width:480px;margin:0;">
            จับคู่คำศัพท์กับความหมายให้เร็วที่สุดภายใน <strong>60 วินาที</strong> เคลียร์ครบกระดานขึ้นด่านใหม่พร้อมโบนัส <strong>+10 วินาที</strong> สุ่มจากฐานข้อมูลจริง 133,133 คำ
          </p>
          <div class="arcade-stat-strip" style="width:100%;max-width:420px;">
            <div class="arcade-stat-box"><small>คะแนนสูงสุด</small><strong>${stats.matchBest}</strong></div>
            <div class="arcade-stat-box"><small>ด่านสูงสุด</small><strong>${stats.matchStage}</strong></div>
            <div class="arcade-stat-box"><small>เวลาเริ่มต้น</small><strong>60s</strong></div>
            <div class="arcade-stat-box"><small>โบนัสด่าน</small><strong>+10s</strong></div>
          </div>
          <button class="btn btn-primary btn-lg" id="startMatchBtn">${ic("play")} เริ่มเกมจับคู่</button>
        </div>
      `;
    }

    if (ui.matchOver) {
      return `
        <div class="card stack" style="text-align:center;max-width:600px;margin:0 auto;padding:38px 24px;align-items:center;">
          <span class="chip chip-success">จบเกมจับคู่แล้ว</span>
          <h2 style="margin:0;font-size:1.75rem;">${ui.matchScore} คะแนน</h2>
          <p class="card-desc" style="margin:0;">ไปถึง <strong>Stage ${ui.matchStage}</strong> · คะแนนสูงสุด: <strong>${stats.matchBest}</strong></p>
          <div class="row">
            <button class="btn btn-primary" id="startMatchBtn">เล่นใหม่อีกครั้ง</button>
            <button class="btn btn-outline" data-arctab="ramp">ลอง XP Ramp-Up</button>
          </div>
        </div>
      `;
    }

    const isZh = Store.state.lang === "zh";
    return `
      <div class="card stack" style="max-width:740px;margin:0 auto;width:100%;">
        <div class="arcade-stat-strip">
          <div class="arcade-stat-box"><small>ด่าน</small><strong>Stage ${ui.matchStage}</strong></div>
          <div class="arcade-stat-box"><small>คะแนน</small><strong style="color:var(--primary);">${ui.matchScore}</strong></div>
          <div class="arcade-stat-box"><small>Combo</small><strong style="color:#b45309;">x${Math.max(1, ui.matchCombo)}</strong></div>
          <div class="arcade-stat-box"><small>เวลา</small><strong id="matchTimerEl">${ui.matchTimeLeft}s</strong></div>
        </div>
        <div class="match-grid">
          <div class="match-col">
            ${ui.matchLeft.map((p, i) => {
              const matched = Boolean(ui.matchMatched[p.word]);
              const sel = ui.matchSelLeft === i;
              const wrong = ui.matchWrongPair && ui.matchWrongPair.left === i;
              return `<button class="match-tile ${isZh ? "zh-text" : ""} ${matched ? "matched" : ""} ${sel ? "selected" : ""} ${wrong ? "wrong" : ""}" data-ml="${i}" ${matched ? "disabled" : ""}><span>${esc(p.word)}</span>${p.phonetic && isZh ? `<small>${esc(p.phonetic)}</small>` : ""}</button>`;
            }).join("")}
          </div>
          <div class="match-col">
            ${ui.matchRight.map((p, i) => {
              const matched = Boolean(ui.matchMatched[p.word]);
              const sel = ui.matchSelRight === i;
              const wrong = ui.matchWrongPair && ui.matchWrongPair.right === i;
              return `<button class="match-tile ${matched ? "matched" : ""} ${sel ? "selected" : ""} ${wrong ? "wrong" : ""}" data-mr="${i}" ${matched ? "disabled" : ""}><span>${esc(p.meaning)}</span></button>`;
            }).join("")}
          </div>
        </div>
      </div>
    `;
  }

  async function dealMatchStage() {
    let pairs = [];
    if (window.LinguaAPI && window.LinguaAPI.online) {
      try {
        const res = await window.LinguaAPI.fetchMatchStage(Store.state.lang, 5);
        pairs = res.pairs || [];
      } catch {}
    }
    if (pairs.length < 4) {
      const pool = Store.getAllVocab(Store.state.lang).slice(0, 40).sort(() => Math.random() - 0.5).slice(0, 5);
      pairs = pool.map((w) => ({ word: w.word, phonetic: w.phonetic || "", meaning: (w.meaning || "").split(";")[0].trim() }));
    }
    ui.matchPairs = pairs;
    ui.matchLeft = [...pairs].sort(() => Math.random() - 0.5);
    ui.matchRight = [...pairs].sort(() => Math.random() - 0.5);
    ui.matchMatched = {};
    ui.matchSelLeft = null;
    ui.matchSelRight = null;
    ui.matchWrongPair = null;
  }

  async function startMatchGame() {
    clearMatchTimer();
    ui.matchActive = true;
    ui.matchOver = false;
    ui.matchStage = 1;
    ui.matchScore = 0;
    ui.matchCombo = 0;
    ui.matchTimeLeft = 60;
    await dealMatchStage();
    ui.matchTimerId = setInterval(() => {
      ui.matchTimeLeft -= 1;
      const el = document.getElementById("matchTimerEl");
      if (el) el.textContent = `${Math.max(0, ui.matchTimeLeft)}s`;
      if (ui.matchTimeLeft <= 0) {
        clearMatchTimer();
        ui.matchActive = false;
        ui.matchOver = true;
        const cur = Store.getArcadeStats(Store.state.lang);
        Store.updateArcadeStats(Store.state.lang, {
          matchBest: Math.max(cur.matchBest, ui.matchScore),
          matchStage: Math.max(cur.matchStage, ui.matchStage)
        });
        if (window.LinguaSFX) window.LinguaSFX.playComplete();
        render();
      }
    }, 1000);
    render();
  }

  function renderXpRampUp(stats) {
    if (!ui.rampActive && !ui.rampOver) {
      return `
        <div class="card stack" style="text-align:center;max-width:660px;margin:0 auto;padding:38px 24px;align-items:center;">
          <span class="chip chip-warning">แรงบันดาลใจจาก XP Ramp-Up &amp; Clozemaster</span>
          <h2 style="margin:0;">ด่านท้าทายไม่จำกัด (${esc(data().shortName)})</h2>
          <p class="card-desc" style="max-width:480px;margin:0;">
            มี <strong>3 พลังชีวิต</strong> สลับโจทย์คำศัพท์และประโยคจริงจาก <strong>Tatoeba</strong> ต่อเนื่องไปเรื่อย ๆ ยิ่งผ่านหลาย Wave ยิ่งได้ XP และ Combo สูงขึ้น
          </p>
          <div class="arcade-stat-strip" style="width:100%;max-width:340px;grid-template-columns:1fr 1fr;">
            <div class="arcade-stat-box"><small>Wave สูงสุด</small><strong>${stats.rampBest}</strong></div>
            <div class="arcade-stat-box"><small>พลังชีวิต</small><strong>3</strong></div>
          </div>
          <button class="btn btn-primary btn-lg" id="startRampBtn">${ic("play")} เริ่มลุยด่าน</button>
        </div>
      `;
    }

    if (ui.rampOver) {
      return `
        <div class="card stack" style="text-align:center;max-width:600px;margin:0 auto;padding:38px 24px;align-items:center;">
          <span class="chip">จบรอบท้าทาย</span>
          <h2 style="margin:0;">ถึง Wave ${ui.rampWave}</h2>
          <p class="card-desc" style="margin:0;">คะแนนรวม: <strong>${ui.rampScore}</strong> · Wave สูงสุด: <strong>${stats.rampBest}</strong></p>
          <div class="row">
            <button class="btn btn-primary" id="startRampBtn">ท้าทายอีกรอบ</button>
            <button class="btn btn-outline" data-arctab="match">สลับไปจับคู่ความเร็ว</button>
          </div>
        </div>
      `;
    }

    const item = ui.rampItem;
    const isZh = Store.state.lang === "zh";
    return `
      <div class="card stack" style="max-width:700px;margin:0 auto;width:100%;">
        <div class="space-between">
          <div class="row">
            <span class="chip">Wave ${ui.rampWave}</span>
            <span class="combo-pill">Combo x${Math.max(1, ui.rampCombo)}</span>
          </div>
          <div class="hearts-row" aria-label="พลังชีวิต ${ui.rampHearts} จาก 3">
            ${[0, 1, 2].map((i) => `<span class="heart-dot ${i >= ui.rampHearts ? "lost" : ""}"></span>`).join("")}
          </div>
        </div>

        ${ui.rampLoading || !item ? `
          <div style="text-align:center;padding:28px;color:var(--text-muted);">กำลังสร้างโจทย์ Wave ${ui.rampWave}...</div>
        ` : `
          <div class="cloze-sentence ${isZh ? "zh-text" : ""}">${esc(item.q)}</div>
          ${item.sub ? `<div style="text-align:center;color:var(--text-muted);font-size:0.9rem;">${esc(item.sub)}</div>` : ""}
          ${item.speakText ? `<div style="text-align:center;"><button class="btn btn-sm btn-outline" data-speak="${esc(item.speakText)}" data-rate="0.92">${ic("vol")} ฟังเสียง</button></div>` : ""}
          <div class="grid-2" style="gap:10px;">
            ${item.options.map((opt, oi) => {
              let cls = "quiz-opt";
              if (ui.rampChecked) {
                if (oi === item.answer) cls += " correct";
                else if (ui.rampSelected === oi && oi !== item.answer) cls += " wrong";
              }
              return `<button class="${cls}" data-ramp-pick="${oi}" ${ui.rampChecked ? "disabled" : ""}><strong style="min-width:22px;margin-right:4px;">${String.fromCharCode(65 + oi)}.</strong><span class="${isZh ? "zh-text" : ""}">${esc(opt)}</span></button>`;
            }).join("")}
          </div>
          ${ui.rampChecked ? `
            <div class="explain-box" style="margin:0;border-left-color:${ui.rampSelected === item.answer ? "var(--success)" : "var(--danger)"};">
              <strong>${ui.rampSelected === item.answer ? "ถูกต้อง" : "เสีย 1 พลังชีวิต"}</strong> — ${esc(item.explain)}
            </div>
            <div class="row" style="justify-content:flex-end;">
              <button class="btn btn-primary" id="nextRampBtn">${ui.rampHearts <= 0 ? "ดูสรุปผล" : "Wave ถัดไป →"}</button>
            </div>
          ` : ""}
        `}
      </div>
    `;
  }

  async function loadNextRampQuestion() {
    ui.rampLoading = true;
    ui.rampSelected = null;
    ui.rampChecked = false;
    render();
    const lang = Store.state.lang;
    let built = null;
    if (window.LinguaAPI && window.LinguaAPI.online) {
      try {
        if (ui.rampWave % 2 === 0) {
          const r = await window.LinguaAPI.fetchCloze(lang);
          if (r && r.item) {
            built = { q: r.item.masked, sub: r.item.translation, speakText: r.item.sentence, options: r.item.options, answer: r.item.answerIdx, explain: r.item.explain };
          }
        } else {
          const mode = lang === "zh" && ui.rampWave % 3 === 0 ? "pinyin" : "meaning";
          const r = await window.LinguaAPI.fetchQuiz(lang, mode, 3);
          if (r && r.questions && r.questions[0]) {
            const q0 = r.questions[0];
            built = { q: q0.q, sub: "", speakText: q0.word || "", options: q0.options, answer: q0.answer, explain: q0.explain };
          }
        }
      } catch {}
    }
    if (!built) {
      const fb = data().exam[Math.floor(Math.random() * data().exam.length)];
      built = { q: fb.q, sub: fb.section, speakText: "", options: fb.options, answer: fb.answer, explain: fb.explain };
    }
    ui.rampItem = built;
    ui.rampLoading = false;
    render();
  }

  // ---------------- 2. VOCAB & SRS ----------------
  function getFilteredVocab() {
    let all = Store.getAllVocab(Store.state.lang);
    if (ui.vocabFilter === "due") all = all.filter((w) => Store.isWordDue(w.id));
    else if (ui.vocabFilter !== "all") all = all.filter((w) => w.category === ui.vocabFilter);
    const q = (ui.vocabSearch || "").trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    if (q) {
      const strip = (s) => (s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      all = all.filter((w) =>
        strip(w.word).includes(q) ||
        strip(w.phonetic).includes(q) ||
        strip(w.meaning).includes(q)
      );
    }
    return all;
  }

  function renderVocab() {
    const all = Store.getAllVocab(Store.state.lang);
    const categories = ["all", "due", ...new Set(all.map((w) => w.category))];
    const list = getFilteredVocab();

    return `
      <div class="stack">
        <div class="space-between">
          <div class="tabs">
            <button class="tab-btn ${ui.vocabTab === "cards" ? "active" : ""}" data-vtab="cards">Flashcards</button>
            <button class="tab-btn ${ui.vocabTab === "list" ? "active" : ""}" data-vtab="list">รายการคำศัพท์ (${all.length.toLocaleString()})</button>
            <button class="tab-btn ${ui.vocabTab === "dict" ? "active" : ""}" data-vtab="dict">พจนานุกรมฐานข้อมูล</button>
            <button class="tab-btn ${ui.vocabTab === "add" ? "active" : ""}" data-vtab="add">เพิ่มคำศัพท์</button>
            <button class="tab-btn ${ui.vocabTab === "import" ? "active" : ""}" data-vtab="import">นำเข้า CSV/JSON</button>
          </div>
          ${ui.vocabTab !== "dict" ? `
          <select class="select" id="vocabFilterSelect" style="width:auto;min-width:180px;">
            ${categories.map((c) => {
              const label = c === "all" ? "ทุกหมวด" : c === "due" ? "รอทบทวนวันนี้" : c;
              return `<option value="${esc(c)}" ${ui.vocabFilter === c ? "selected" : ""}>${esc(label)}</option>`;
            }).join("")}
          </select>
          ` : ""}
        </div>

        ${ui.vocabTab === "cards" ? renderFlashcards(list) : ""}
        ${ui.vocabTab === "list" ? renderVocabList(list) : ""}
        ${ui.vocabTab === "dict" ? renderDictionaryTab() : ""}
        ${ui.vocabTab === "add" ? renderAddVocabForm() : ""}
        ${ui.vocabTab === "import" ? renderImportVocab() : ""}
      </div>
    `;
  }

  function renderFlashcards(list) {
    if (!list.length) {
      return `
        <div class="card" style="text-align:center;padding:40px;">
          <h3>ไม่พบคำศัพท์ในตัวกรองนี้</h3>
          <p class="card-desc">ลองเปลี่ยนหมวดเป็น "ทุกหมวด" หรือเพิ่มคำศัพท์ใหม่ของคุณเอง</p>
          <button class="btn btn-primary" id="showAllVocabBtn">แสดงคำศัพท์ทั้งหมด</button>
        </div>
      `;
    }
    const idx = ui.cardIndex % list.length;
    const w = list[idx];
    const mastered = Store.isWordMastered(w.id);

    return `
      <div class="stack">
        <div class="space-between" style="max-width:620px;margin:0 auto;width:100%;">
          <span class="chip ${mastered ? "chip-success" : "chip-muted"}">${mastered ? "จำได้แล้ว" : "กำลังฝึก"} • ${esc(w.level)}</span>
          <span style="font-size:0.88rem;color:var(--text-muted);">ใบที่ ${idx + 1} / ${list.length}</span>
        </div>

        <div class="flashcard-stage">
          <div class="flashcard ${ui.cardFlipped ? "flipped" : ""}" id="flashcardEl" role="button" tabindex="0" aria-label="คลิกหรือกด Space เพื่อพลิกการ์ดคำศัพท์">
            <div class="flashcard-face flashcard-front">
              <span class="chip chip-muted">${esc(w.category)}</span>
              <div class="fc-word ${Store.state.lang === "zh" ? "zh-text" : ""}">${esc(w.word)}</div>
              <div class="fc-phonetic">${renderPhoneticHtml(w.word, w.phonetic, Store.state.lang)}</div>
              <div class="row" style="margin-top:8px;">
                <button class="btn btn-sm btn-outline" data-speak="${esc(w.word)}" data-rate="1">${ic("vol")} ฟังปกติ</button>
                <button class="btn btn-sm btn-outline" data-speak="${esc(w.word)}" data-rate="0.7">${ic("slow")} ช้าลง</button>
                <button class="btn btn-sm btn-outline" data-inspect-fc="${esc(w.word)}">วิเคราะห์เสียง</button>
              </div>
              <small style="color:var(--text-muted);margin-top:8px;">คลิกการ์ดเพื่อพลิกดูคำแปล</small>
            </div>
            <div class="flashcard-face flashcard-back">
              <span class="chip">${esc(w.pos || "คำศัพท์")}</span>
              <div class="fc-meaning">${esc(w.meaning)}</div>
              ${w.meaningEn ? `<div style="font-size:0.9rem;color:var(--text-muted);margin-top:-2px;"><strong>EN:</strong> ${esc(w.meaningEn)}</div>` : ""}
              <div class="fc-example">
                ${w.example ? `
                  <div style="font-size:0.74rem;color:var(--text-muted);font-weight:700;margin-bottom:3px;text-transform:uppercase;letter-spacing:0.04em;">ตัวอย่างประโยค</div>
                  <div style="font-weight:700;font-size:1.02rem;" class="${Store.state.lang === "zh" ? "zh-text" : ""}">${esc(w.example)}</div>
                  <div style="color:var(--text-muted);font-size:0.84rem;margin-top:4px;">${esc(w.exampleTh || "")}</div>
                  <button class="btn btn-sm btn-outline" style="margin-top:8px;" data-speak="${esc(w.example)}" data-rate="0.95">${ic("vol")} ฟังประโยคตัวอย่าง</button>
                ` : `<div style="color:var(--text-muted);font-size:0.84rem;">ยังไม่มีประโยคตัวอย่างสำหรับคำนี้</div>`}
              </div>
            </div>
          </div>
        </div>

        <div class="srs-actions">
          <button class="srs-btn srs-again" data-rate-srs="0" data-wid="${esc(w.id)}">ลืม<small>ทวนซ้ำอีก 5 นาที</small></button>
          <button class="srs-btn srs-hard" data-rate-srs="1" data-wid="${esc(w.id)}">ยาก<small>ทวนอีก 1 วัน</small></button>
          <button class="srs-btn srs-good" data-rate-srs="2" data-wid="${esc(w.id)}">พอได้<small>ทวนตามรอบ SRS</small></button>
          <button class="srs-btn srs-easy" data-rate-srs="3" data-wid="${esc(w.id)}">ง่ายมาก<small>เว้นระยะยาวขึ้น</small></button>
        </div>

        <div class="row" style="justify-content:center;">
          <button class="btn btn-outline btn-sm" id="prevCardBtn">← ก่อนหน้า</button>
          <button class="btn btn-outline btn-sm" id="flipCardBtn">พลิกการ์ด</button>
          <button class="btn btn-outline btn-sm" id="nextCardBtn">ถัดไป →</button>
        </div>
        <div class="kbd-hint">
          <span><kbd>Space</kbd> พลิกการ์ด</span>
          <span><kbd>1</kbd>–<kbd>4</kbd> ประเมินความจำ</span>
          <span><kbd>R</kbd> ฟังเสียง</span>
          <span><kbd>←</kbd><kbd>→</kbd> เปลี่ยนคำ</span>
        </div>
      </div>
    `;
  }

  function renderVocabList(list) {
    const shown = list.slice(0, 120);
    return `
      <div class="card stack" style="gap:12px;">
        <div class="space-between">
          <input class="input" id="vocabSearchInput" value="${esc(ui.vocabSearch)}" placeholder="ค้นหาคำศัพท์ พินอิน หรือความหมาย..." style="max-width:340px;" />
          <span class="chip chip-muted">แสดง ${shown.length} จาก ${list.length} คำ</span>
        </div>
        <div class="table-wrap">
          <table class="vocab-table">
            <thead>
              <tr>
                <th>คำศัพท์</th>
                <th>${Store.state.lang === "zh" ? "พินอิน" : "คำอ่าน"}</th>
                <th>ความหมาย</th>
                <th>หมวด / ระดับ</th>
                <th>สถานะ</th>
                <th>เสียง</th>
              </tr>
            </thead>
            <tbody>
              ${shown.map((w) => `
                <tr>
                  <td data-label="คำศัพท์"><strong class="${Store.state.lang === "zh" ? "zh-text" : ""}" style="font-size:1.05rem;">${esc(w.word)}</strong></td>
                  <td data-label="${Store.state.lang === "zh" ? "พินอิน" : "คำอ่าน"}" style="color:var(--primary);">${renderPhoneticHtml(w.word, w.phonetic, Store.state.lang) || "-"}</td>
                  <td data-label="ความหมาย">${esc(w.meaning)}</td>
                  <td data-label="ระดับ"><span class="chip chip-muted">${esc(w.level)}</span></td>
                  <td data-label="สถานะ">${Store.isWordMastered(w.id) ? '<span class="chip chip-success">แม่นแล้ว</span>' : '<span class="chip chip-warning">รอฝึก</span>'}</td>
                  <td data-label="เสียง">
                    <div class="row" style="gap:4px;flex-wrap:nowrap;">
                      <button class="btn btn-sm btn-outline" data-speak="${esc(w.word)}" data-rate="0.95" title="ฟังเสียง" aria-label="ฟังเสียง ${esc(w.word)}">${ic("vol")}</button>
                      ${Store.isCustomWord(Store.state.lang, w.id) ? `
                        <button class="btn btn-sm btn-outline" data-edit-custom="${esc(w.id)}" title="แก้ไข" aria-label="แก้ไข ${esc(w.word)}">${ic("pen")}</button>
                        <button class="btn btn-sm btn-outline" data-del-custom="${esc(w.id)}" title="ลบ" aria-label="ลบ ${esc(w.word)}">${ic("erase")}</button>
                      ` : ""}
                    </div>
                  </td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderDictionaryTab() {
    const api = window.LinguaAPI;
    if (!api || !api.online) {
      return `
        <div class="card" style="text-align:center;padding:34px;">
          <h3>พจนานุกรมขนาดใหญ่ต้องเชื่อมต่อฐานข้อมูล SQLite</h3>
          <p class="card-desc">รัน <code>python server.py</code> แล้วเปิด <strong>http://127.0.0.1:8765</strong> เพื่อค้นหาคำศัพท์ 15,000+ คำ</p>
        </div>
      `;
    }
    const res = ui.dictData;
    const total = res ? res.total : 0;
    const items = res ? res.items : [];
    const page = res ? res.page : 1;
    const totalPages = res ? res.totalPages : 1;

    return `
      <div class="card stack" style="gap:14px;">
        <div class="space-between">
          <div>
            <h3 class="card-title" style="margin:0;">พจนานุกรม Open Data จาก SQLite (${data().shortName})</h3>
            <p class="card-desc" style="margin:2px 0 0;">ค้นหาเร็วระดับมิลลิวินาทีจากฐานข้อมูล — กด <strong>+ เพิ่มเข้า Flashcards</strong> เพื่อนำไปทวนแบบ SRS ได้ทันที</p>
          </div>
          <span class="chip chip-success">${res ? `พบ ${total.toLocaleString()} คำ` : "กำลังโหลด..."}</span>
        </div>

        <form class="row" id="dictSearchForm" style="gap:8px;">
          <input class="input" id="dictSearchInput" value="${esc(ui.dictQuery)}" placeholder="${Store.state.lang === "zh" ? "ค้นหาอักษรจีน พินอิน คำแปลไทย หรืออังกฤษ..." : "ค้นหาคำศัพท์หรือความหมายภาษาอังกฤษ..."}" style="flex:1;min-width:220px;" />
          <button type="submit" class="btn btn-primary">ค้นหา</button>
          ${ui.dictQuery ? `<button type="button" class="btn btn-outline" id="dictClearBtn">ล้าง</button>` : ""}
        </form>

        ${ui.dictLoading ? `<div style="text-align:center;padding:24px;color:var(--text-muted);">กำลังค้นหาใน SQLite...</div>` : ""}

        ${!ui.dictLoading && res && items.length === 0 ? `
        <div style="text-align:center;padding:28px;color:var(--text-muted);">
          ไม่พบคำที่ตรงกับ "${esc(ui.dictQuery)}"
        </div>
        ` : ""}

        ${!ui.dictLoading && items.length ? `
          <div class="table-wrap">
            <table class="vocab-table">
              <thead>
                <tr>
                  <th>คำศัพท์</th>
                  <th>${Store.state.lang === "zh" ? "พินอิน" : "คำอ่าน"}</th>
                  <th>ความหมาย (Open Data)</th>
                  <th>จัดการ</th>
                </tr>
              </thead>
              <tbody>
                ${items.map((w, i) => `
                  <tr>
                    <td data-label="คำศัพท์">
                      <button type="button" class="wi-word-link" data-dict-inspect="${i}" title="คลิกเพื่อวิเคราะห์การออกเสียงและดูประโยคตัวอย่างจริง">
                        <strong class="${Store.state.lang === "zh" ? "zh-text" : ""}" style="font-size:1.1rem;">${esc(w.word)}</strong>
                      </button>
                      ${w.trad ? `<div style="font-size:0.76rem;color:var(--text-muted);">ตัวเต็ม: ${esc(w.trad)}</div>` : ""}
                      ${w.is_archaic ? `<div><span class="sandhi-badge">คำโบราณ</span></div>` : ""}
                    </td>
                    <td data-label="${Store.state.lang === "zh" ? "พินอิน" : "คำอ่าน"}" style="color:var(--primary);">${renderPhoneticHtml(w.word, w.phonetic, Store.state.lang) || "-"}</td>
                    <td data-label="ความหมาย">
                      ${w.meaning_th ? `<div style="font-weight:700;">${esc(w.meaning_th)}</div>` : ""}
                      <div style="font-size:${w.meaning_th ? "0.84rem;color:var(--text-muted);" : "0.92rem;"}">${esc(w.meaning)}</div>
                      <div style="font-size:0.72rem;color:var(--text-muted);opacity:0.85;">${esc(w.source)}</div>
                    </td>
                    <td data-label="จัดการ">
                      <div class="row" style="gap:6px;flex-wrap:nowrap;">
                        <button class="btn btn-sm btn-outline" data-speak="${esc(w.word)}" data-rate="0.95" title="ฟังเสียง" aria-label="ฟังเสียง ${esc(w.word)}">${ic("vol")}</button>
                        <button class="btn btn-sm btn-outline" data-dict-edit="${i}" title="แก้ไขคำแปลก่อนเพิ่มเข้า SRS" aria-label="แก้ไขคำแปล ${esc(w.word)}">${ic("pen")}</button>
                        <button class="btn btn-sm btn-primary" data-dict-add="${i}" style="white-space:nowrap;" title="เพิ่มเข้า Flashcards">+ SRS</button>
                      </div>
                    </td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>

          <div class="space-between">
            <span style="font-size:0.85rem;color:var(--text-muted);">หน้า ${page} / ${totalPages.toLocaleString()}</span>
            <div class="row">
              <button class="btn btn-sm btn-outline" id="dictPrevBtn" ${page <= 1 ? "disabled" : ""}>← ก่อนหน้า</button>
              <button class="btn btn-sm btn-outline" id="dictNextBtn" ${page >= totalPages ? "disabled" : ""}>ถัดไป →</button>
            </div>
          </div>
        ` : ""}
      </div>
    `;
  }

  function loadDictionaryPage(page = 1) {
    const api = window.LinguaAPI;
    if (!api || !api.online) return;
    ui.dictLoading = true;
    ui.dictPage = page;
    render();
    api.searchDictionary(Store.state.lang, ui.dictQuery, page, 30)
      .then((res) => {
        ui.dictData = res;
        ui.dictLoading = false;
        render();
      })
      .catch((err) => {
        ui.dictLoading = false;
        toast(err.message || "โหลดพจนานุกรมไม่สำเร็จ", "error");
        render();
      });
  }

  function renderAddVocabForm() {
    const isZh = Store.state.lang === "zh";
    return `
      <form class="card stack" id="addWordForm" style="max-width:600px;">
        <h3 class="card-title">เพิ่มคำศัพท์ใหม่ (${data().shortName})</h3>
        <div>
          <label for="addWordInput" style="font-size:0.86rem;font-weight:600;">คำศัพท์ *</label>
          <input class="input" id="addWordInput" name="word" required placeholder="${isZh ? "เช่น 学习" : "เช่น resilient"}" />
        </div>
        <div class="grid-2">
          <div>
            <label for="addPhoneticInput" style="font-size:0.86rem;font-weight:600;">${isZh ? "พินอิน (Pinyin)" : "คำอ่าน / IPA"}</label>
            <input class="input" id="addPhoneticInput" name="phonetic" placeholder="${isZh ? "เช่น xué xí" : "เช่น /rɪˈzɪl.jənt/"}" />
          </div>
          <div>
            <label for="addPosInput" style="font-size:0.86rem;font-weight:600;">ชนิดคำ</label>
            <input class="input" id="addPosInput" name="pos" placeholder="เช่น n. / v. / adj." />
          </div>
        </div>
        <div>
          <label for="addMeaningInput" style="font-size:0.86rem;font-weight:600;">ความหมายภาษาไทย *</label>
          <input class="input" id="addMeaningInput" name="meaning" required placeholder="เช่น เรียนรู้ / อดทนและฟื้นตัวได้เร็ว" />
        </div>
        <div>
          <label for="addExampleInput" style="font-size:0.86rem;font-weight:600;">ประโยคตัวอย่าง</label>
          <input class="input" id="addExampleInput" name="example" placeholder="ประโยคที่ใช้คำนี้" />
        </div>
        <div>
          <label for="addExampleThInput" style="font-size:0.86rem;font-weight:600;">คำแปลประโยคตัวอย่าง</label>
          <input class="input" id="addExampleThInput" name="exampleTh" placeholder="คำแปลภาษาไทย" />
        </div>
        <div class="row">
          <button type="submit" class="btn btn-primary">บันทึกเข้าคลังศัพท์</button>
        </div>
      </form>
    `;
  }

  function renderImportVocab() {
    const isZh = Store.state.lang === "zh";
    const sampleCsv = isZh
      ? "学习,xué xí,v.,เรียนรู้,我喜欢学习中文。,ฉันชอบเรียนภาษาจีน\n努力,nǔ lì,adj./v.,ขยัน / พยายาม,他学习很努力。,เขาตั้งใจเรียนมาก"
      : "adapt,/əˈdæpt/,v.,ปรับตัว,We must adapt quickly to change.,เราต้องปรับตัวอย่างรวดเร็วต่อการเปลี่ยนแปลง\nclarity,/ˈklær.ə.ti/,n.,ความชัดเจน,Speak with clarity during exams.,พูดให้ชัดเจนระหว่างการสอบ";
    return `
      <div class="card stack" style="max-width:720px;">
        <div>
          <h3 class="card-title">นำเข้าคำศัพท์จำนวนมาก (CSV / JSON)</h3>
          <p class="card-desc" style="margin-bottom:6px;">
            รองรับชุดข้อมูลสาธารณะที่ถูกกฎหมาย เช่น <strong>CC-CEDICT</strong>, <strong>Tatoeba (CC BY 2.0)</strong>, <strong>WordNet</strong> หรือไฟล์ที่ส่งออกจาก Anki ของคุณเอง
          </p>
          <span class="chip chip-muted">รูปแบบ CSV ต่อบรรทัด: คำศัพท์, คำอ่าน/พินอิน, ชนิดคำ, ความหมายไทย, ประโยคตัวอย่าง, คำแปล</span>
        </div>
        <textarea class="textarea" id="importVocabText" placeholder="${esc(sampleCsv)}"></textarea>
        <div class="row">
          <button class="btn btn-primary" id="doImportBtn">${ic("upload")} นำเข้าคำศัพท์ทั้งหมด</button>
          <button class="btn btn-outline" id="fillSampleCsvBtn">ใส่ตัวอย่าง CSV</button>
        </div>
      </div>
    `;
  }

  // ---------------- 3. LISTENING ----------------
  function renderListening() {
    const d = data();
    if (ui.listeningTab === "dictation") return renderDictation();
    if (ui.listeningTab === "minimal") return renderMinimalPairs();
    const item = d.listening[ui.listeningIdx];
    const done = Boolean(Store.state.completed.listening[item.id]);

    return `
      <div class="stack">
        <div class="tabs">
          <button class="tab-btn active" data-ltab="dialogue">บทสนทนาจับใจความ</button>
          <button class="tab-btn" data-ltab="dictation">Dictation (ฟังแล้วพิมพ์)</button>
          <button class="tab-btn" data-ltab="minimal">แยกเสียง (Minimal Pairs)</button>
        </div>
        <div class="tabs">
          ${d.listening.map((l, i) => `
            <button class="tab-btn ${i === ui.listeningIdx ? "active" : ""}" data-lis-idx="${i}">
              ${Store.state.completed.listening[l.id] ? "· " : ""}${esc(l.title)}
            </button>
          `).join("")}
        </div>

        <div class="card stack">
          <div class="space-between">
            <div>
              <span class="chip">${esc(item.level)} • ${esc(item.category)}</span>
              ${done ? '<span class="chip chip-success" style="margin-left:6px;">ผ่านแล้ว</span>' : ""}
              <h2 style="margin:8px 0 0;font-size:1.25rem;">${esc(item.title)}</h2>
            </div>
          </div>

          <div class="audio-box">
            <div class="row">
              <button class="btn btn-primary" id="playDialogueBtn">${ic("play")} เล่นบทสนทนา</button>
              <button class="btn btn-outline" id="stopAudioBtn">${ic("stop")} หยุด</button>
            </div>
            <div class="row">
              <span style="font-size:0.85rem;color:var(--text-muted);font-weight:600;">ความเร็ว:</span>
              ${[0.75, 1.0, 1.2].map((r) => `
                <button class="btn btn-sm ${ui.listeningRate === r ? "btn-primary" : "btn-outline"}" data-lis-rate="${r}">${r}x</button>
              `).join("")}
            </div>
          </div>

          <div class="row">
            <button class="btn btn-sm btn-outline" id="toggleTranscriptBtn">
              ${ui.listeningShowTranscript ? `${ic("eyeOff")} ซ่อนบทพูด` : `${ic("eye")} แสดงบทพูด (Transcript)`}
            </button>
            ${Store.state.lang === "zh" && ui.listeningShowTranscript ? `
              <button class="btn btn-sm btn-outline" id="togglePinyinBtn">
                ${ui.listeningShowPinyin ? "ซ่อนพินอิน" : "แสดงพินอิน"}
              </button>
            ` : ""}
          </div>

          ${ui.listeningShowTranscript ? `
            <div class="transcript-box">
              ${item.lines.map((line) => `
                <div class="dialogue-line">
                  <span class="speaker-tag">${esc(line.speaker)}:</span>
                  <span class="${Store.state.lang === "zh" ? "zh-text" : ""}">${esc(line.text)}</span>
                  <button class="btn btn-sm btn-outline" style="padding:2px 8px;margin-left:6px;" data-speak="${esc(line.text)}" data-rate="${ui.listeningRate}">${ic("vol")}</button>
                  ${line.pinyin && ui.listeningShowPinyin ? `<div style="font-size:0.84rem;color:var(--primary);margin-top:2px;">${esc(line.pinyin)}</div>` : ""}
                </div>
              `).join("")}
            </div>
          ` : ""}
        </div>

        <div class="stack">
          ${item.questions.map((q, qi) => renderQuizQuestion("lis", qi, q, ui.listeningAnswers[qi], ui.listeningChecked)).join("")}
          <div class="row">
            <button class="btn btn-primary" id="checkListeningBtn">ตรวจคำตอบ</button>
            ${ui.listeningChecked ? `<button class="btn btn-outline" id="resetListeningBtn">ทำใหม่อีกครั้ง</button>` : ""}
          </div>
        </div>
      </div>
    `;
  }

  function renderMinimalPairs() {
    const MP = window.LinguaMinimalPairs;
    const lang = Store.state.lang;
    const isZh = lang === "zh";
    if (!MP) return `<div class="card">กำลังโหลดชุดฝึกแยกเสียง...</div>`;
    const groups = MP.getGroups(lang);
    const stats = Store.getMinimalPairStats(lang);
    if (!ui.mpQuestion) {
      ui.mpQuestion = MP.pickQuestion(lang, ui.mpGroup, stats);
    }
    const q = ui.mpQuestion;
    const p = q.pair;
    const choices = [
      { idx: 0, word: p.a, ipa: p.ipaA, th: p.thA },
      { idx: 1, word: p.b, ipa: p.ipaB, th: p.thB }
    ];
    const totalAttempts = Object.values(stats).reduce((s, x) => s + (x.total || 0), 0);
    const totalCorrect = Object.values(stats).reduce((s, x) => s + (x.correct || 0), 0);
    const hasWeak = Object.values(stats).some((x) => (x.total || 0) > (x.correct || 0));

    return `
      <div class="stack">
        <div class="tabs">
          <button class="tab-btn" data-ltab="dialogue">บทสนทนาจับใจความ</button>
          <button class="tab-btn" data-ltab="dictation">Dictation (ฟังแล้วพิมพ์)</button>
          <button class="tab-btn active" data-ltab="minimal">แยกเสียง (Minimal Pairs)</button>
        </div>

        <div class="card stack" style="gap:14px;">
          <div class="space-between">
            <div>
              <h3 class="card-title" style="margin:0;">Minimal Pairs Lab (${isZh ? "จีนกลาง" : "อังกฤษ"})</h3>
              <p class="card-desc" style="margin:2px 0 0;">ฟังเสียงแล้วทายว่าได้ยินคำไหน — ฝึกแยกคู่เสียงที่คนไทยสับสนบ่อยที่สุด</p>
            </div>
            <span class="chip chip-muted">${totalAttempts ? `แม่นยำ ${Math.round((totalCorrect / totalAttempts) * 100)}% (${totalCorrect}/${totalAttempts})` : "ยังไม่เริ่มสถิติ"}</span>
          </div>

          <div class="tabs">
            <button class="tab-btn ${ui.mpGroup === "all" ? "active" : ""}" data-mp-group="all">ทุกคู่เสียง</button>
            ${hasWeak ? `<button class="tab-btn ${ui.mpGroup === "weak" ? "active" : ""}" data-mp-group="weak">จุดอ่อนของฉัน</button>` : ""}
            ${groups.map((g) => `<button class="tab-btn ${ui.mpGroup === g.id ? "active" : ""}" data-mp-group="${esc(g.id)}">${esc(g.label)}</button>`).join("")}
          </div>

          <div class="audio-box" style="justify-content:space-between;flex-wrap:wrap;">
            <div>
              <span class="chip chip-muted">${esc(q.groupLabel)}</span>
              <div style="font-size:0.84rem;color:var(--text-muted);margin-top:4px;">กดฟังเสียง แล้วเลือกคำที่ได้ยิน (คำอ่านและความหมายจะแสดงหลังตอบเพื่อฝึกหูจริง)</div>
            </div>
            <div class="row">
              <button type="button" class="btn btn-primary" data-speak="${esc(q.targetText)}" data-rate="0.95">${ic("vol")} ฟังเสียงปริศนา</button>
              <button type="button" class="btn btn-outline" data-speak="${esc(q.targetText)}" data-rate="0.72">${ic("slow")} ช้า 0.72x</button>
            </div>
          </div>

          <div class="mp-pair-grid">
            ${choices.map((c) => {
              let cls = "";
              if (ui.mpChecked) {
                if (c.idx === q.answerSide) cls = "is-correct";
                else if (c.idx === ui.mpSelected) cls = "is-wrong";
              }
              return `
                <button type="button" class="mp-choice ${cls}" data-mp-pick="${c.idx}" ${ui.mpChecked ? "disabled" : ""}>
                  <span class="mp-word ${isZh ? "zh-text" : ""}">${esc(c.word)}</span>
                  ${ui.mpChecked ? `
                    <span style="font-size:0.95rem;">${renderPhoneticHtml(c.word, c.ipa, lang)}</span>
                    <small style="color:var(--text-muted);font-weight:600;">${esc(c.th)}</small>
                  ` : `<small style="color:var(--text-muted);">คลิกเพื่อเลือก</small>`}
                </button>
              `;
            }).join("")}
          </div>

          ${ui.mpChecked ? `
            <div class="explain-box" style="margin-top:0;">
              <strong>${ui.mpSelected === q.answerSide ? "แยกเสียงได้ถูกต้อง" : `คำที่ได้ยินคือ "${esc(q.targetText)}"`}</strong>
              <div style="margin-top:4px;">${esc(p.tip)}</div>
              <div class="row" style="margin-top:10px;">
                <button type="button" class="btn btn-sm btn-outline" data-speak="${esc(p.a)}" data-rate="0.88">${ic("vol")} เทียบ "${esc(p.a)}"</button>
                <button type="button" class="btn btn-sm btn-outline" data-speak="${esc(p.b)}" data-rate="0.88">${ic("vol")} เทียบ "${esc(p.b)}"</button>
                <button type="button" class="btn btn-sm btn-primary" id="mpNextBtn">ข้อถัดไป →</button>
              </div>
            </div>
          ` : ""}
        </div>

        <div class="card stack" style="gap:8px;">
          <div class="space-between">
            <h3 class="card-title" style="margin:0;">Confusion Matrix — สถิติความแม่นยำรายคู่เสียง</h3>
            <span class="chip chip-muted">ช่วยหาคู่ที่หูยังแยกไม่ชัด</span>
          </div>
          <div>
            ${groups.map((g) => {
              const st = stats[g.id] || { correct: 0, total: 0 };
              const pct = st.total ? Math.round((st.correct / st.total) * 100) : 0;
              const barCls = !st.total ? "" : pct < 60 ? "low" : pct < 85 ? "mid" : "";
              return `
                <div class="mp-matrix-row">
                  <div>
                    <div style="font-weight:700;">${esc(g.label)}</div>
                    <div style="font-size:0.74rem;color:var(--text-muted);">${esc(g.desc)}</div>
                  </div>
                  <div class="mp-bar"><div class="mp-bar-fill ${barCls}" style="width:${st.total ? pct : 0}%"></div></div>
                  <div style="text-align:right;font-weight:700;font-variant-numeric:tabular-nums;">${st.total ? `${pct}% (${st.correct}/${st.total})` : "-"}</div>
                </div>
              `;
            }).join("")}
          </div>
        </div>
      </div>
    `;
  }

  function renderDictation() {
    const d = data();
    const pool = d.speaking;
    const item = pool[ui.dictationIdx % pool.length];
    return `
      <div class="stack">
        <div class="tabs">
          <button class="tab-btn" data-ltab="dialogue">บทสนทนาจับใจความ</button>
          <button class="tab-btn active" data-ltab="dictation">Dictation (ฟังแล้วพิมพ์)</button>
          <button class="tab-btn" data-ltab="minimal">แยกเสียง (Minimal Pairs)</button>
        </div>
        <div class="card stack">
          <div class="space-between">
            <div>
              <span class="chip">ข้อที่ ${(ui.dictationIdx % pool.length) + 1} / ${pool.length}</span>
              <h3 class="card-title" style="margin-top:8px;">ฟังเสียงแล้วพิมพ์ประโยคที่ได้ยิน</h3>
              <p class="card-desc" style="margin-bottom:0;">คำใบ้ความหมาย: ${esc(item.meaning)}</p>
            </div>
            <div class="row">
              <button class="btn btn-primary" data-speak="${esc(item.text)}" data-rate="0.95">${ic("vol")} ฟังปกติ</button>
              <button class="btn btn-outline" data-speak="${esc(item.text)}" data-rate="0.7">${ic("slow")} ฟังช้า</button>
            </div>
          </div>
          <input class="input ${Store.state.lang === "zh" ? "zh-text" : ""}" id="dictationInput" value="${esc(ui.dictationInput)}" placeholder="${Store.state.lang === "zh" ? "พิมพ์อักษรจีนที่ได้ยิน..." : "พิมพ์ประโยคภาษาอังกฤษที่ได้ยิน..."}" />
          <div class="row">
            <button class="btn btn-primary" id="checkDictationBtn">ตรวจคำตอบ</button>
            <button class="btn btn-outline" id="nextDictationBtn">ข้อถัดไป →</button>
          </div>
          ${ui.dictationDiff ? `
            <div class="stack" style="gap:8px;">
              <div class="space-between">
                <strong>ผลการเปรียบเทียบทีละ${Store.state.lang === "zh" ? "ตัวอักษร" : "คำ"}:</strong>
                <span class="chip ${ui.dictationDiff.score >= 80 ? "chip-success" : "chip-warning"}">แม่นยำ ${ui.dictationDiff.score}%</span>
              </div>
              <div class="diff-box ${Store.state.lang === "zh" ? "zh-text" : ""}">
                ${ui.dictationDiff.items.map((t) => `<span class="${t.ok ? "diff-ok" : "diff-miss"}">${esc(t.token)}</span>`).join("")}
              </div>
              <div class="explain-box" style="margin-top:0;">
                <strong>ประโยคที่ถูกต้อง:</strong> <span class="${Store.state.lang === "zh" ? "zh-text" : ""}">${esc(item.text)}</span>
                ${item.pinyin ? `<div style="color:var(--primary);font-size:0.86rem;">${esc(item.pinyin)}</div>` : ""}
              </div>
            </div>
          ` : ""}
        </div>
      </div>
    `;
  }

  function renderQuizQuestion(prefix, qi, q, selected, checked) {
    return `
      <div class="quiz-q">
        <div style="font-weight:700;">ข้อ ${qi + 1}. ${esc(q.q)}</div>
        <div class="quiz-options">
          ${q.options.map((opt, oi) => {
            let cls = "";
            if (checked) {
              if (oi === q.answer) cls = "correct";
              else if (selected === oi && oi !== q.answer) cls = "wrong";
            } else if (selected === oi) {
              cls = "selected";
            }
            return `
              <button class="quiz-opt ${cls}" data-quiz="${prefix}" data-qi="${qi}" data-oi="${oi}" ${checked ? "disabled" : ""}>
                <strong style="width:22px;">${String.fromCharCode(65 + oi)}.</strong>
                <span>${esc(opt)}</span>
              </button>
            `;
          }).join("")}
        </div>
        ${checked ? `<div class="explain-box"><strong>คำอธิบาย:</strong> ${esc(q.explain)}</div>` : ""}
      </div>
    `;
  }

  // ---------------- 4. SPEAKING ----------------
  function renderSpeaking() {
    const d = data();
    if (Store.state.lang === "zh" && ui.speakingTab === "tonequiz") return renderToneQuiz();
    const item = d.speaking[ui.speakingIdx];
    const done = Boolean(Store.state.completed.speaking[item.id]);
    const srSupported = Speech.hasRecognition();

    return `
      <div class="stack">
        ${Store.state.lang === "zh" ? `
          <div class="tabs">
            <button class="tab-btn active" data-stab="shadow">ฝึกพูด & ออกเสียง</button>
            <button class="tab-btn" data-stab="tonequiz">ฝึกแยกเสียงวรรณยุกต์</button>
          </div>
        ` : ""}
        ${Store.state.lang === "zh" ? renderToneGuideCard() : ""}

        <div class="tabs">
          ${d.speaking.map((p, i) => `
            <button class="tab-btn ${i === ui.speakingIdx ? "active" : ""}" data-spk-idx="${i}">
              ${Store.state.completed.speaking[p.id] ? "· " : ""}ประโยค ${i + 1}
            </button>
          `).join("")}
        </div>

        <div class="card stack" style="text-align:center;padding:30px;">
          <div class="row" style="justify-content:center;">
            <span class="chip">${esc(item.context)}</span>
            ${done ? '<span class="chip chip-success">ฝึกผ่านแล้ว</span>' : ""}
          </div>

          <div class="fc-word ${Store.state.lang === "zh" ? "zh-text" : ""}" style="font-size:1.7rem;">${esc(item.text)}</div>
          ${item.pinyin ? `<div class="fc-phonetic">${esc(item.pinyin)}</div>` : ""}
          <div style="font-size:1.05rem;color:var(--text-muted);">${esc(item.meaning)}</div>

          <div class="row" style="justify-content:center;">
            <button class="btn btn-outline" data-speak="${esc(item.text)}" data-rate="1.0">${ic("vol")} ฟังต้นแบบ</button>
            <button class="btn btn-outline" data-speak="${esc(item.text)}" data-rate="0.72">${ic("slow")} ฟังช้า ๆ เพื่อ Shadowing</button>
          </div>

          <div style="display:flex;flex-direction:column;align-items:center;gap:10px;margin-top:8px;">
            <button class="mic-btn ${ui.speakingListening ? "recording" : ""}" id="micRecordBtn" title="กดเพื่อเริ่มพูด">
              ${ui.speakingListening ? ic("stop") : ic("mic")}
            </button>
            <div style="font-size:0.88rem;color:var(--text-muted);">
              ${ui.speakingListening
                ? "กำลังฟัง... กรุณาพูดประโยคด้านบน"
                : srSupported
                  ? "กดไมโครโฟนแล้วพูดตามเพื่อตรวจความแม่นยำ"
                  : "เบราว์เซอร์นี้ไม่รองรับไมค์ตรวจเสียง (แนะนำ Chrome/Edge) — สามารถฝึกพูดตามและกดบันทึกผ่านเองได้"}
            </div>
          </div>

          ${ui.speakingResult ? `
            <div class="explain-box" style="text-align:left;max-width:560px;margin:0 auto;width:100%;border-left-color:${ui.speakingResult.score >= 75 ? "var(--success)" : "var(--warning)"};">
              <div class="space-between">
                <strong>สิ่งที่ระบบได้ยิน:</strong>
                <span class="chip ${ui.speakingResult.score >= 75 ? "chip-success" : "chip-warning"}">ความแม่นยำ ${ui.speakingResult.score}%</span>
              </div>
              <div style="font-size:1.05rem;margin:6px 0;" class="${Store.state.lang === "zh" ? "zh-text" : ""}">"${esc(ui.speakingResult.transcript)}"</div>
              ${ui.speakingResult.diff ? `
                <div class="diff-box ${Store.state.lang === "zh" ? "zh-text" : ""}" style="margin:8px 0;">
                  ${ui.speakingResult.diff.items.map((t) => `<span class="${t.ok ? "diff-ok" : "diff-miss"}">${esc(t.token)}</span>`).join("")}
                </div>
              ` : ""}
              <div style="font-size:0.85rem;color:var(--text-muted);">
                ${ui.speakingResult.score >= 80 ? "ยอดเยี่ยมมากครับ! ออกเสียงชัดเจนและตรงประโยค" : ui.speakingResult.score >= 55 ? "ดีมากครับ ลองฟังต้นแบบช้า ๆ แล้วเน้นคำที่พลาดอีกครั้ง" : "ลองพูดใกล้ไมค์และออกเสียงช้าลงอีกนิดนะครับ"}
              </div>
            </div>
          ` : ""}

          <div class="explain-box" style="text-align:left;max-width:560px;margin:0 auto;width:100%;">
            <strong>เคล็ดลับการออกเสียง:</strong> ${esc(item.tip)}
          </div>

          <div class="row" style="justify-content:center;">
            <button class="btn btn-sm btn-success" id="markSpkDoneBtn">${ic("check")} บันทึกว่าฝึกประโยคนี้แล้ว</button>
          </div>
        </div>
      </div>
    `;
  }

  const tonePool = [
    { char: "妈", pinyin: "mā", tone: 1, mean: "แม่" },
    { char: "麻", pinyin: "má", tone: 2, mean: "ป่าน / ชา" },
    { char: "马", pinyin: "mǎ", tone: 3, mean: "ม้า" },
    { char: "骂", pinyin: "mà", tone: 4, mean: "ดุ / ว่า" },
    { char: "汤", pinyin: "tāng", tone: 1, mean: "ซุป" },
    { char: "糖", pinyin: "táng", tone: 2, mean: "น้ำตาล" },
    { char: "躺", pinyin: "tǎng", tone: 3, mean: "นอนราบ" },
    { char: "烫", pinyin: "tàng", tone: 4, mean: "ร้อนลวก" },
    { char: "诗", pinyin: "shī", tone: 1, mean: "บทกวี" },
    { char: "十", pinyin: "shí", tone: 2, mean: "สิบ" },
    { char: "史", pinyin: "shǐ", tone: 3, mean: "ประวัติศาสตร์" },
    { char: "是", pinyin: "shì", tone: 4, mean: "ใช่ / เป็น" }
  ];

  function ensureToneQuestion() {
    if (!ui.toneQuizTarget) {
      ui.toneQuizTarget = tonePool[Math.floor(Math.random() * tonePool.length)];
      ui.toneQuizResult = null;
    }
  }

  function renderToneQuiz() {
    ensureToneQuestion();
    const t = ui.toneQuizTarget;
    return `
      <div class="stack">
        <div class="tabs">
          <button class="tab-btn" data-stab="shadow">ฝึกพูด & ออกเสียง</button>
          <button class="tab-btn active" data-stab="tonequiz">ฝึกแยกเสียงวรรณยุกต์</button>
        </div>
        <div class="card stack" style="text-align:center;max-width:640px;margin:0 auto;width:100%;">
          <div class="space-between">
            <span class="chip">ฝึกแยก 4 เสียงภาษาจีนกลาง</span>
            <span class="chip chip-success">คะแนน: ${ui.toneQuizScore}/${ui.toneQuizTotal}</span>
          </div>
          <h3 style="margin:6px 0;">กดฟังเสียง แล้วทายว่าเป็นวรรณยุกต์เสียงที่เท่าไหร่?</h3>
          <div class="row" style="justify-content:center;">
            <button class="btn btn-primary btn-lg" data-speak="${esc(t.char)}" data-rate="0.9">${ic("vol")} ฟังเสียง</button>
            <button class="btn btn-outline btn-lg" data-speak="${esc(t.char)}" data-rate="0.65">${ic("slow")} ฟังช้าลง</button>
          </div>
          <div class="grid-4" style="margin-top:8px;">
            ${[1, 2, 3, 4].map((num) => {
              const marks = { 1: "ˉ เสียง 1", 2: "ˊ เสียง 2", 3: "ˇ เสียง 3", 4: "ˋ เสียง 4" };
              const desc = { 1: "สูงเรียบ", 2: "ไต่ขึ้น", 3: "ลง-ขึ้น", 4: "ตกสั้น" };
              let cls = "btn-outline";
              if (ui.toneQuizResult) {
                if (num === t.tone) cls = "btn-success";
                else if (ui.toneQuizResult.pick === num) cls = "btn-danger";
              }
              return `<button class="btn ${cls}" style="flex-direction:column;padding:14px 8px;" data-tone-pick="${num}" ${ui.toneQuizResult ? "disabled" : ""}><strong>${marks[num]}</strong><small style="font-weight:400;opacity:0.85;">${desc[num]}</small></button>`;
            }).join("")}
          </div>
          ${ui.toneQuizResult ? `
            <div class="explain-box" style="border-left-color:${ui.toneQuizResult.ok ? "var(--success)" : "var(--danger)"};text-align:left;">
              <strong>${ui.toneQuizResult.ok ? "ถูกต้อง" : "ยังไม่ถูก ลองฟังใหม่อีกครั้ง"}</strong>
              — คำที่ได้ยินคือ <strong class="zh-text" style="font-size:1.15rem;">${esc(t.char)} (${esc(t.pinyin)})</strong> แปลว่า <strong>${esc(t.mean)}</strong> (เสียง ${t.tone})
            </div>
            <div><button class="btn btn-primary" id="nextToneBtn">ข้อถัดไป →</button></div>
          ` : ""}
        </div>
      </div>
    `;
  }

  // ---------------- 5. ROLEPLAY ----------------
  function initRoleplay() {
    const rp = data().roleplay[ui.roleplayIdx];
    if (!ui.roleplayNode || !rp.nodes[ui.roleplayNode]) {
      ui.roleplayNode = rp.start;
      const first = rp.nodes[rp.start];
      ui.roleplayHistory = [{ role: "bot", text: first.bot, pinyin: first.botPinyin, th: first.botTh }];
    }
  }

  function renderRoleplay() {
    const d = data();
    const rp = d.roleplay[ui.roleplayIdx];
    initRoleplay();
    const curNode = rp.nodes[ui.roleplayNode];

    return `
      <div class="stack">
        <div class="space-between">
          <div class="tabs">
            ${d.roleplay.map((r, i) => `
              <button class="tab-btn ${i === ui.roleplayIdx ? "active" : ""}" data-rp-idx="${i}">
                ${Store.state.completed.roleplay[r.id] ? "· " : ""}${esc(r.title)}
              </button>
            `).join("")}
          </div>
          <div class="row">
            <button class="btn btn-sm btn-outline" id="rpToggleHelp">${ui.roleplayShowHelp ? "ซ่อนคำแปล/พินอิน" : "แสดงคำแปล/พินอิน"}</button>
            <button class="btn btn-sm btn-outline" id="rpRestartBtn">เริ่มใหม่</button>
          </div>
        </div>

        <div class="card stack">
          <div class="space-between">
            <h3 class="card-title" style="margin:0;">${esc(rp.title)}</h3>
            <span class="chip">${esc(rp.level)}</span>
          </div>

          <div class="chat-window" id="chatWindow">
            ${ui.roleplayHistory.map((m) => `
              <div class="bubble ${m.role === "bot" ? "bubble-bot" : "bubble-user"}">
                <div class="${Store.state.lang === "zh" ? "zh-text" : ""}" style="font-weight:600;">
                  ${esc(m.text)}
                  <button class="btn btn-sm" style="padding:2px 6px;margin-left:6px;background:rgba(128,128,128,0.18);color:inherit;" data-speak="${esc(m.text)}" data-rate="0.95">${ic("vol")}</button>
                </div>
                ${ui.roleplayShowHelp && m.pinyin ? `<div class="bubble-sub">${esc(m.pinyin)}</div>` : ""}
                ${ui.roleplayShowHelp && m.th ? `<div class="bubble-sub">${esc(m.th)}</div>` : ""}
                ${m.tip ? `<div class="bubble-sub" style="margin-top:6px;padding-top:6px;border-top:1px solid rgba(255,255,255,0.28);">คำแนะนำ: ${esc(m.tip)}</div>` : ""}
              </div>
            `).join("")}
          </div>

          ${curNode.done ? `
            <div class="explain-box" style="border-left-color:var(--success);">
              <strong>จบบทสนทนานี้แล้ว</strong> คุณได้รับ +15 XP ลองเริ่มใหม่เพื่อลองตัวเลือกอื่นได้นะครับ
            </div>
          ` : `
            <div>
              <div style="font-size:0.86rem;font-weight:700;margin-bottom:8px;color:var(--text-muted);">เลือกประโยคที่ต้องการตอบกลับ:</div>
              <div class="stack" style="gap:8px;">
                ${curNode.choices.map((ch, ci) => `
                  <button class="quiz-opt" data-rp-choice="${ci}" style="flex-direction:column;align-items:flex-start;gap:2px;">
                    <span class="${Store.state.lang === "zh" ? "zh-text" : ""}" style="font-weight:700;">${esc(ch.text)}</span>
                    ${ui.roleplayShowHelp && ch.pinyin ? `<span style="font-size:0.82rem;color:var(--primary);">${esc(ch.pinyin)}</span>` : ""}
                    ${ui.roleplayShowHelp ? `<span style="font-size:0.82rem;color:var(--text-muted);">${esc(ch.th)}</span>` : ""}
                  </button>
                `).join("")}
              </div>
            </div>
          `}
        </div>
      </div>
    `;
  }

  // ---------------- 6. READING ----------------
  function renderReading() {
    const d = data();
    if (ui.readingTab === "reader") return renderCustomReader();
    const item = d.reading[ui.readingIdx];
    const plainText = item.textParts.map((p) => p.text || p.gloss).join("");

    return `
      <div class="stack">
        <div class="tabs">
          <button class="tab-btn active" data-rdtab="articles">บทความแนะนำ</button>
          <button class="tab-btn" data-rdtab="reader">วางบทความอ่านเอง (Reader)</button>
        </div>
        <div class="tabs">
          ${d.reading.map((r, i) => `
            <button class="tab-btn ${i === ui.readingIdx ? "active" : ""}" data-rd-idx="${i}">
              ${Store.state.completed.reading[r.id] ? "· " : ""}${esc(r.title)}
            </button>
          `).join("")}
        </div>

        <div class="card stack">
          <div class="space-between">
            <div>
              <span class="chip">${esc(item.level)}</span>
              <h2 style="margin:8px 0 0;font-size:1.28rem;" class="${Store.state.lang === "zh" ? "zh-text" : ""}">${esc(item.title)}</h2>
            </div>
            <button class="btn btn-sm btn-outline" data-speak="${esc(plainText)}" data-rate="0.92">${ic("vol")} ฟังเสียงอ่านบทความ</button>
          </div>
          <p class="card-desc" style="margin-bottom:0;">คลิกคำที่ขีดเส้นใต้เพื่อดูคำแปล คำอ่าน และตัวอย่างประโยค</p>
          <div class="reading-text ${Store.state.lang === "zh" ? "zh-text" : ""}">
            ${item.textParts.map((p) =>
              p.gloss
                ? `<button type="button" class="gloss-word" data-gloss="${esc(p.gloss)}" data-mean="${esc(p.mean)}" data-ph="${esc(p.ph || "")}" data-ex="${esc(p.ex || "")}">${esc(p.gloss)}</button>`
                : esc(p.text)
            ).join("")}
          </div>
        </div>

        <div class="stack">
          ${item.questions.map((q, qi) => renderQuizQuestion("rd", qi, q, ui.readingAnswers[qi], ui.readingChecked)).join("")}
          <div class="row">
            <button class="btn btn-primary" id="checkReadingBtn">ตรวจคำตอบ</button>
            ${ui.readingChecked ? `<button class="btn btn-outline" id="resetReadingBtn">ทำใหม่</button>` : ""}
          </div>
        </div>
      </div>
    `;
  }

  function renderCustomReader() {
    const isZh = Store.state.lang === "zh";
    const api = window.LinguaAPI;
    const savedWords = new Set(Store.getAllVocab(Store.state.lang).map((w) => w.word.toLowerCase()));
    const sampleText = isZh
      ? "今天天气很好，我和朋友去咖啡店学习中文。虽然有一些生词很难，但是每天坚持阅读就会越来越进步！"
      : "Learning a language becomes much easier when you read short articles you genuinely enjoy every day. Even ten minutes of focused practice builds lasting vocabulary.";

    return `
      <div class="stack">
        <div class="tabs">
          <button class="tab-btn" data-rdtab="articles">บทความแนะนำ</button>
          <button class="tab-btn active" data-rdtab="reader">วางบทความอ่านเอง (Reader)</button>
        </div>

        <div class="card stack">
          <div class="space-between">
            <div>
              <h3 class="card-title" style="margin:0;">ตัวช่วยอ่านคลิกดูคำศัพท์ (LingQ / Pleco Reader)</h3>
              <p class="card-desc" style="margin:2px 0 0;">วางข่าว นิยาย หรือบทความที่สนใจ แล้วคลิกคำไหนก็ได้เพื่อดึงคำแปลจากฐานข้อมูล SQLite (${isZh ? "108,133 คำ พร้อมแปลไทย" : "25,000 คำ"})</p>
            </div>
            <button class="btn btn-sm btn-outline" id="fillReaderSampleBtn">ใส่ตัวอย่าง</button>
          </div>
          <textarea class="textarea ${isZh ? "zh-text" : ""}" id="readerTextarea" placeholder="วางข้อความภาษา${isZh ? "จีน" : "อังกฤษ"}ที่นี่...">${esc(ui.readerInput)}</textarea>
          <div class="row">
            <button class="btn btn-primary" id="analyzeReaderBtn" ${!api || !api.online ? "disabled" : ""}>${ui.readerLoading ? "กำลังวิเคราะห์..." : "วิเคราะห์คำศัพท์"}</button>
            ${ui.readerInput ? `<button class="btn btn-outline" data-speak="${esc(ui.readerInput.slice(0, 350))}" data-rate="0.92">${ic("vol")} ฟังทั้งบทความ</button>` : ""}
          </div>

          ${!api || !api.online ? `<div class="explain-box" style="margin:0;">กรุณารัน <code>python server.py</code> เพื่อใช้งานระบบตัดคำและค้นหาจากฐานข้อมูล SQLite</div>` : ""}

          ${Array.isArray(ui.readerTokens) ? `
            <div>
              <div style="font-size:0.82rem;color:var(--text-muted);margin-bottom:8px;">คลิกคำที่ขีดเส้นใต้เพื่อดูคำแปล ฟังเสียง หรือบันทึกเข้า Flashcards (สีเขียว = อยู่ในคลังแล้ว)</div>
              <div class="reader-output ${isZh ? "zh-text" : ""}">
                ${ui.readerTokens.map((tok, ti) => {
                  if (!tok.info) return esc(tok.t);
                  const isSaved = savedWords.has((tok.info.word || "").toLowerCase());
                  return `<button type="button" class="reader-tok ${isSaved ? "saved" : ""}" data-rtok="${ti}">${esc(tok.t)}</button>`;
                }).join("")}
              </div>
            </div>
          ` : ""}
        </div>
      </div>
    `;
  }

  // ---------------- 7. GRAMMAR & WRITING ----------------
  function renderWriting() {
    return `
      <div class="stack">
        <div class="tabs">
          <button class="tab-btn ${ui.writingTab === "grammar" ? "active" : ""}" data-wtab="grammar">สรุปไวยากรณ์</button>
          <button class="tab-btn ${ui.writingTab === "builder" ? "active" : ""}" data-wtab="builder">เรียงประโยค</button>
          <button class="tab-btn ${ui.writingTab === "cloze" ? "active" : ""}" data-wtab="cloze">เติมคำในบริบท (Cloze)</button>
          <button class="tab-btn ${ui.writingTab === "free" ? "active" : ""}" data-wtab="free">ฝึกเขียน</button>
          ${Store.state.lang === "zh" ? `<button class="tab-btn ${ui.writingTab === "hanzi" ? "active" : ""}" data-wtab="hanzi">ลำดับขีดอักษรจีน</button>` : ""}
        </div>

        ${ui.writingTab === "grammar" ? renderGrammar() : ""}
        ${ui.writingTab === "builder" ? renderSentenceBuilder() : ""}
        ${ui.writingTab === "cloze" ? renderCloze() : ""}
        ${ui.writingTab === "free" ? renderFreeWriting() : ""}
        ${ui.writingTab === "hanzi" && Store.state.lang === "zh" ? renderHanziCanvas() : ""}
      </div>
    `;
  }

  function renderGrammar() {
    const d = data();
    return `
      <div class="stack">
        ${d.grammar.map((g) => `
          <div class="card stack" style="gap:10px;">
            <div class="space-between">
              <h3 class="card-title" style="margin:0;">${esc(g.title)}</h3>
              <span class="chip">${esc(g.level)}</span>
            </div>
            <div style="background:var(--primary-soft);color:var(--primary);padding:10px 14px;border-radius:10px;font-weight:700;">
              โครงสร้าง: ${esc(g.formula)}
            </div>
            <p style="margin:0;">${esc(g.explanation)}</p>
            <div class="transcript-box" style="padding:12px 14px;">
              ${g.examples.map((ex) => `
                <div style="margin-bottom:6px;">
                  <strong class="${Store.state.lang === "zh" ? "zh-text" : ""}">${esc(ex.target)}</strong>
                  <button class="btn btn-sm btn-outline" style="padding:1px 7px;margin-left:6px;" data-speak="${esc(ex.target.split("(")[0].trim())}" data-rate="0.95">${ic("vol")}</button>
                  <div style="font-size:0.86rem;color:var(--text-muted);">${esc(ex.th)}</div>
                </div>
              `).join("")}
            </div>
            <div class="explain-box" style="margin-top:0;"><strong>ทริกข้อสอบ:</strong> ${esc(g.tip)}</div>
          </div>
        `).join("")}
      </div>
    `;
  }

  function renderSentenceBuilder() {
    const d = data();
    const item = d.sentenceBuilder[ui.builderIdx];
    const selectedSet = new Set(ui.builderSelected);
    const chosenText = ui.builderSelected.map((i) => item.tiles[i]).join(item.joinNoSpace ? "" : " ");

    return `
      <div class="stack">
        <div class="tabs">
          ${d.sentenceBuilder.map((s, i) => `
            <button class="tab-btn ${i === ui.builderIdx ? "active" : ""}" data-sb-idx="${i}">
              ${Store.state.completed.sentenceBuilder[s.id] ? "· " : ""}โจทย์ ${i + 1}
            </button>
          `).join("")}
        </div>

        <div class="card stack">
          <div>
            <span class="chip chip-muted">เรียงคำให้เป็นประโยคที่ถูกต้อง</span>
            <h3 style="margin:8px 0 0;font-size:1.2rem;">"${esc(item.promptTh)}"</h3>
          </div>

          <div class="tile-area" id="builderOutput">
            ${ui.builderSelected.length
              ? ui.builderSelected.map((ti, pos) => `<button class="word-tile ${Store.state.lang === "zh" ? "zh-text" : ""}" data-sb-remove="${pos}">${esc(item.tiles[ti])}</button>`).join("")
              : `<span style="color:var(--text-muted);font-size:0.9rem;">คลิกคำด้านล่างเพื่อนำมาเรียงที่นี่...</span>`}
          </div>

          <div class="row">
            ${item.tiles.map((word, ti) => `
              <button class="word-tile ${Store.state.lang === "zh" ? "zh-text" : ""} ${selectedSet.has(ti) ? "used" : ""}" data-sb-pick="${ti}">${esc(word)}</button>
            `).join("")}
          </div>

          <div class="row">
            <button class="btn btn-primary" id="sbCheckBtn">ตรวจประโยค</button>
            <button class="btn btn-outline" id="sbClearBtn">ล้างใหม่</button>
            ${chosenText ? `<button class="btn btn-outline" data-speak="${esc(chosenText)}" data-rate="0.95">${ic("vol")} ฟังที่เรียงไว้</button>` : ""}
          </div>

          ${ui.builderFeedback ? `
            <div class="explain-box" style="border-left-color:${ui.builderFeedback.ok ? "var(--success)" : "var(--danger)"};">
              <strong>${ui.builderFeedback.ok ? "เรียงประโยคถูกต้อง" : "ยังไม่ตรง ลองสลับลำดับอีกครั้ง"}</strong>
              <div style="margin-top:4px;">เฉลย: <strong class="${Store.state.lang === "zh" ? "zh-text" : ""}">${esc(item.answer)}</strong></div>
              <div style="font-size:0.86rem;color:var(--text-muted);margin-top:4px;">${esc(item.explain)}</div>
            </div>
          ` : ""}
        </div>
      </div>
    `;
  }

  function renderCloze() {
    const api = window.LinguaAPI;
    const isZh = Store.state.lang === "zh";
    if (!api || !api.online) {
      return `<div class="card" style="text-align:center;padding:34px;"><h3>โหมดเติมคำในบริบทต้องเชื่อมต่อ SQLite</h3><p class="card-desc">รัน <code>python server.py</code> เพื่อฝึกจากประโยคจริง Tatoeba 5,000 ประโยค</p></div>`;
    }
    const item = ui.clozeItem;
    return `
      <div class="card stack" style="max-width:720px;margin:0 auto;width:100%;">
        <div class="space-between">
          <div>
            <h3 class="card-title" style="margin:0;">เติมคำในบริบทจริง (Clozemaster Style)</h3>
            <p class="card-desc" style="margin:2px 0 0;">สุ่มจากคลังประโยคเปิดเสรี Tatoeba (5,000 ประโยค)</p>
          </div>
          <span class="chip chip-success">คะแนน ${ui.clozeScore}/${ui.clozeTotal}</span>
        </div>

        ${ui.clozeLoading || !item ? `
          <div style="text-align:center;padding:30px;color:var(--text-muted);">กำลังสุ่มประโยคจริงจากฐานข้อมูล...</div>
        ` : `
          <div class="cloze-sentence ${isZh ? "zh-text" : ""}">${esc(item.masked)}</div>
          <div style="text-align:center;color:var(--text-muted);font-size:0.94rem;">${esc(item.translation)}</div>
          <div style="text-align:center;font-size:0.84rem;color:var(--primary);">${esc(item.hint || "")}</div>
          <div class="row" style="justify-content:center;">
            <button class="btn btn-sm btn-outline" data-speak="${esc(item.sentence)}" data-rate="0.92">${ic("vol")} ฟังประโยคเต็ม</button>
          </div>

          <div class="grid-2" style="gap:10px;">
            ${item.options.map((opt, oi) => {
              let cls = "quiz-opt";
              if (ui.clozeChecked) {
                if (oi === item.answerIdx) cls += " correct";
                else if (ui.clozeSelected === oi && oi !== item.answerIdx) cls += " wrong";
              } else if (ui.clozeSelected === oi) {
                cls += " selected";
              }
              return `<button class="${cls}" data-cloze-pick="${oi}" ${ui.clozeChecked ? "disabled" : ""}><strong style="min-width:22px;margin-right:4px;">${String.fromCharCode(65 + oi)}.</strong><span class="${isZh ? "zh-text" : ""}">${esc(opt)}</span></button>`;
            }).join("")}
          </div>

          ${ui.clozeChecked ? `
            <div class="explain-box" style="margin:0;border-left-color:${ui.clozeSelected === item.answerIdx ? "var(--success)" : "var(--danger)"};">
              <strong>${ui.clozeSelected === item.answerIdx ? "ถูกต้อง" : "ยังไม่ตรง"}</strong> — ${esc(item.explain)}
              <div style="font-size:0.74rem;color:var(--text-muted);margin-top:4px;">${esc(item.source)}</div>
            </div>
          ` : ""}

          <div class="row" style="justify-content:center;">
            <button class="btn btn-primary" id="nextClozeBtn">สุ่มประโยคถัดไป →</button>
          </div>
        `}
      </div>
    `;
  }

  function loadNextCloze() {
    const api = window.LinguaAPI;
    if (!api || !api.online) return;
    ui.clozeLoading = true;
    ui.clozeSelected = null;
    ui.clozeChecked = false;
    render();
    api.fetchCloze(Store.state.lang)
      .then((res) => {
        ui.clozeItem = res.item;
        ui.clozeLoading = false;
        render();
      })
      .catch((err) => {
        ui.clozeLoading = false;
        toast(err.message || "โหลดประโยคไม่สำเร็จ", "error");
        render();
      });
  }

  function renderFreeWriting() {
    const d = data();
    const p = d.writingPrompts[ui.promptIdx];
    const draft = Store.state.writingDrafts[p.id] || "";
    const countLabel = Store.state.lang === "zh"
      ? `${draft.replace(/\s+/g, "").length} ตัวอักษร`
      : `${draft.trim() ? draft.trim().split(/\s+/).length : 0} คำ`;

    return `
      <div class="stack">
        <div class="tabs">
          ${d.writingPrompts.map((w, i) => `
            <button class="tab-btn ${i === ui.promptIdx ? "active" : ""}" data-wr-idx="${i}">${esc(w.title)}</button>
          `).join("")}
        </div>

        <div class="card stack">
          <div>
            <h3 class="card-title">${esc(p.title)}</h3>
            <p class="card-desc" style="margin-bottom:8px;">${esc(p.prompt)}</p>
            <div class="row">
              <span style="font-size:0.82rem;color:var(--text-muted);">สำนวนแนะนำ:</span>
              ${p.checklist.map((c) => `<span class="chip chip-muted">${esc(c)}</span>`).join("")}
            </div>
          </div>

          <textarea class="textarea ${Store.state.lang === "zh" ? "zh-text" : ""}" id="writingTextarea" placeholder="เริ่มเขียนคำตอบของคุณที่นี่... ระบบจะบันทึกฉบับร่างอัตโนมัติ">${esc(draft)}</textarea>

          <div class="space-between">
            <span style="font-size:0.86rem;color:var(--text-muted);" id="writingCounter">จำนวน: ${countLabel}</span>
            <div class="row">
              <button class="btn btn-outline btn-sm" id="showSampleBtn">${ic("eye")} ดูตัวอย่างคำตอบ</button>
              <button class="btn btn-primary btn-sm" id="saveWritingBtn">${ic("save")} บันทึก & รับ +10 XP</button>
            </div>
          </div>

          <div id="sampleAnswerBox" class="explain-box" hidden>
            <strong>ตัวอย่างคำตอบที่ดี:</strong>
            <div style="white-space:pre-wrap;margin-top:6px;" class="${Store.state.lang === "zh" ? "zh-text" : ""}">${esc(p.sample)}</div>
          </div>
        </div>
      </div>
    `;
  }

  function renderHanziCanvas() {
    const sampleChars = ["你", "好", "谢", "学", "习", "中", "国", "人", "爱", "吃", "喝", "快"];
    const hasHW = typeof window.HanziWriter !== "undefined";
    return `
      <div class="card stack">
        <div class="space-between">
          <div>
            <h3 class="card-title" style="margin:0;">กระดานฝึกเขียนอักษรจีน (ลำดับขีดจริง • 田字格)</h3>
            <p class="card-desc" style="margin:2px 0 0;">ใช้ <strong>Hanzi Writer (MIT License)</strong> แสดงแอนิเมชันและตรวจการลากขีดตามลำดับจริง หรือสลับเป็นกระดานวาดอิสระ</p>
          </div>
          <div class="row">
            <button class="btn btn-sm ${ui.hanziMode === "writer" ? "btn-primary" : "btn-outline"}" data-hanzi-mode="writer">${ic("play")} ลำดับขีดจริง</button>
            <button class="btn btn-sm ${ui.hanziMode === "canvas" ? "btn-primary" : "btn-outline"}" data-hanzi-mode="canvas">${ic("pen")} วาดอิสระ</button>
            <button class="btn btn-sm btn-outline" data-speak="${esc(ui.hanziChar)}" data-rate="0.85">${ic("vol")} ฟังเสียง</button>
          </div>
        </div>
        <div class="row" style="justify-content:center;">
          ${sampleChars.map((ch) => `
            <button class="btn btn-sm ${ui.hanziChar === ch ? "btn-primary" : "btn-outline"} zh-text" style="font-size:1.15rem;" data-hanzi-pick="${ch}">${ch}</button>
          `).join("")}
        </div>
        <div class="hanzi-wrap">
          ${ui.hanziMode === "writer" && hasHW ? `
            <div class="hanzi-writer-target" id="hanziWriterTarget"></div>
            <div class="row">
              <button class="btn btn-primary btn-sm" id="hwAnimateBtn">${ic("play")} ดูลำดับขีด</button>
              <button class="btn btn-success btn-sm" id="hwQuizBtn">${ic("pen")} ทดสอบลากขีดตามลำดับ</button>
              <button class="btn btn-outline btn-sm" id="hanziNextBtn">ตัวถัดไป →</button>
            </div>
            <small id="hwQuizStatus" style="color:var(--text-muted);">กด "ดูลำดับขีด" เพื่อเรียนวิธีเขียน หรือ "ทดสอบลากขีด" เพื่อฝึกเขียนจริง</small>
          ` : `
            <div class="hanzi-board">
              <svg class="hanzi-grid-svg" viewBox="0 0 100 100" aria-hidden="true">
                <line x1="50" y1="0" x2="50" y2="100" stroke="#c81e3a" stroke-width="0.6" stroke-dasharray="3,3" opacity="0.5"/>
                <line x1="0" y1="50" x2="100" y2="50" stroke="#c81e3a" stroke-width="0.6" stroke-dasharray="3,3" opacity="0.5"/>
                <line x1="0" y1="0" x2="100" y2="100" stroke="#c81e3a" stroke-width="0.4" stroke-dasharray="2,3" opacity="0.28"/>
                <line x1="100" y1="0" x2="0" y2="100" stroke="#c81e3a" stroke-width="0.4" stroke-dasharray="2,3" opacity="0.28"/>
              </svg>
              <div class="hanzi-guide-char">${esc(ui.hanziChar)}</div>
              <canvas id="hanziCanvas" width="280" height="280"></canvas>
            </div>
            <div class="row">
              <button class="btn btn-outline btn-sm" id="hanziClearBtn">${ic("erase")} ล้างกระดาน</button>
              <button class="btn btn-primary btn-sm" id="hanziNextBtn">ตัวถัดไป →</button>
            </div>
          `}
        </div>
      </div>
    `;
  }

  // ---------------- 8. MOCK EXAM ----------------
  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function estimateLevel(pct, lang) {
    if (lang === "zh") {
      if (pct >= 90) return "HSK 4 Ready";
      if (pct >= 70) return "HSK 3 Solid";
      if (pct >= 50) return "HSK 2 Developing";
      return "HSK 1 Foundation";
    }
    if (pct >= 90) return "C1 / TOEIC 850+";
    if (pct >= 75) return "B2 / TOEIC 700+";
    if (pct >= 55) return "B1 / TOEIC 550+";
    return "A2 Foundation";
  }

  function getActiveExamQuestions() {
    return ui.examMode === "dynamic" && ui.dynamicQuestions.length ? ui.dynamicQuestions : data().exam;
  }

  function renderExam() {
    const d = data();
    const qs = getActiveExamQuestions();
    const api = window.LinguaAPI;
    const mistakes = Store.getMistakes(Store.state.lang);

    if (ui.examMode === "mistakes" && !ui.examActive && !ui.examSubmitted) {
      return renderMistakeBank(mistakes);
    }

    if (!ui.examActive && !ui.examSubmitted) {
      return `
        <div class="stack">
          <div class="tabs" style="justify-content:center;">
            <button class="tab-btn ${ui.examMode === "curated" ? "active" : ""}" data-exmode="curated">ข้อสอบจำลอง (${d.examName})</button>
            <button class="tab-btn ${ui.examMode === "dynamic" ? "active" : ""}" data-exmode="dynamic">ควิซสุ่มไม่จำกัด (SQLite)</button>
            <button class="tab-btn ${ui.examMode === "mistakes" ? "active" : ""}" data-exmode="mistakes">คลังข้อที่พลาด (${mistakes.length})</button>
          </div>
          <div class="card stack" style="text-align:center;padding:38px 24px;max-width:680px;margin:0 auto;align-items:center;">
            <div class="emblem-circle" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 1.5M9 2h6M12 2v3"/></svg>
            </div>
            <h2 style="margin:0;">${ui.examMode === "dynamic" ? `ควิซสุ่มไม่จำกัด (${d.shortName})` : esc(d.examName)}</h2>
            <p class="card-desc" style="max-width:480px;margin:0 auto;">
              ${ui.examMode === "dynamic"
                ? `สุ่มโจทย์สดใหม่ทุกครั้งจากคลังคำศัพท์เปิดเสรีในฐานข้อมูล SQLite (จีน 108,133 คำ / อังกฤษ 25,000 คำ) ไม่มีซ้ำแน่นอน!`
                : `ข้อสอบจำลอง ${d.exam.length} ข้อ ครอบคลุมทั้งคำศัพท์ ไวยากรณ์ และการอ่าน เวลาสอบ 5 นาที พร้อมตรวจคะแนน ประเมินระดับ และเฉลยละเอียดเป็นภาษาไทย`}
            </p>
            ${ui.examMode === "dynamic" && Store.state.lang === "zh" ? `
              <div class="row" style="justify-content:center;">
                <button class="btn btn-sm ${ui.dynamicQuizMode === "meaning" ? "btn-primary" : "btn-outline"}" data-dqmode="meaning">ทายความหมาย</button>
                <button class="btn btn-sm ${ui.dynamicQuizMode === "pinyin" ? "btn-primary" : "btn-outline"}" data-dqmode="pinyin">ทายพินอิน</button>
              </div>
            ` : ""}
            <div class="row" style="justify-content:center;">
              <span class="chip">${ui.examMode === "dynamic" ? "สุ่มใหม่ 8 ข้อ" : `จำนวน ${d.exam.length} ข้อ`}</span>
              <span class="chip">จับเวลา 05:00</span>
              <span class="chip">เฉลยละเอียดทุกข้อ</span>
            </div>
            <div>
              <button class="btn btn-primary btn-lg" id="startExamBtn" ${ui.examMode === "dynamic" && (!api || !api.online) ? "disabled" : ""}>เริ่มทำข้อสอบ</button>
            </div>
          </div>
        </div>
      `;
    }

    if (ui.examSubmitted) {
      const score = qs.reduce((acc, q, i) => acc + (ui.examAnswers[i] === q.answer ? 1 : 0), 0);
      const pct = Math.round((score / qs.length) * 100);
      const lvl = estimateLevel(pct, Store.state.lang);

      return `
        <div class="stack">
          <div class="card" style="text-align:center;padding:30px;">
            <span class="chip chip-success">ประเมินระดับเบื้องต้น: ${esc(lvl)}</span>
            <div style="font-size:2.8rem;font-weight:800;margin:8px 0;">${score} / ${qs.length} <span style="font-size:1.3rem;color:var(--text-muted);">(${pct}%)</span></div>
            <p class="card-desc" style="margin-bottom:16px;">บันทึกผลสอบไว้ในหน้าหลักเรียบร้อยแล้ว • คุณได้รับ +${score * 8 + 10} XP</p>
            <button class="btn btn-primary" id="retakeExamBtn">↺ ทำข้อสอบใหม่อีกครั้ง</button>
          </div>
          <div class="stack">
            ${qs.map((q, qi) => renderQuizQuestion("exrev", qi, q, ui.examAnswers[qi], true)).join("")}
          </div>
        </div>
      `;
    }

    const q = qs[ui.examIdx];
    const answeredCount = Object.keys(ui.examAnswers).length;

    return `
      <div class="stack">
        <div class="card space-between">
          <div class="exam-nav">
            ${qs.map((_, i) => `
              <button class="exam-dot ${i === ui.examIdx ? "current" : ""} ${ui.examAnswers[i] !== undefined ? "answered" : ""}" data-ex-jump="${i}">${i + 1}</button>
            `).join("")}
          </div>
          <div class="row">
            <span style="font-size:0.86rem;color:var(--text-muted);">ตอบแล้ว ${answeredCount}/${qs.length}</span>
            <span class="timer-pill" id="examTimerEl">${formatTime(ui.examTimeLeft)}</span>
          </div>
        </div>

        <div class="card stack">
          <span class="chip">${esc(q.section)}</span>
          ${renderQuizQuestion("ex", ui.examIdx, q, ui.examAnswers[ui.examIdx], false)}
          <div class="space-between">
            <button class="btn btn-outline" id="exPrevBtn" ${ui.examIdx === 0 ? "disabled" : ""}>← ข้อก่อนหน้า</button>
            <div class="row">
              ${ui.examIdx < qs.length - 1
                ? `<button class="btn btn-primary" id="exNextBtn">ข้อถัดไป →</button>`
                : `<button class="btn btn-success" id="submitExamBtn">ส่งข้อสอบและดูเฉลย</button>`}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderMistakeBank(mistakes) {
    const d = data();
    return `
      <div class="stack">
        <div class="tabs" style="justify-content:center;">
          <button class="tab-btn" data-exmode="curated">ข้อสอบจำลอง (${d.examName})</button>
          <button class="tab-btn" data-exmode="dynamic">ควิซสุ่มไม่จำกัด (SQLite)</button>
          <button class="tab-btn active" data-exmode="mistakes">คลังข้อที่พลาด (${mistakes.length})</button>
        </div>

        ${mistakes.length === 0 ? `
          <div class="card" style="text-align:center;padding:40px;">
            <h3>ยังไม่มีข้อที่ตอบผิด</h3>
            <p class="card-desc">เมื่อตอบผิดใน Listening, Reading, Mock Exam หรือควิซสุ่ม ระบบจะเก็บข้อเหล่านั้นไว้ที่นี่เพื่อให้กลับมาทวนซ้ำได้</p>
          </div>
        ` : `
          <div class="stack">
            ${mistakes.map((m, mi) => {
              const checked = Boolean(ui.mistakeChecked[m.id]);
              const sel = ui.mistakeAnswers[m.id];
              return `
                <div class="card stack" style="gap:10px;">
                  <div class="space-between">
                    <span class="chip chip-warning">${esc(m.source)} · พลาด ${m.wrongCount || 1} ครั้ง</span>
                    <button class="btn btn-sm btn-outline" data-mistake-del="${esc(m.id)}">ลบออก</button>
                  </div>
                  <div style="font-weight:700;">${esc(m.q)}</div>
                  <div class="quiz-options">
                    ${m.options.map((opt, oi) => {
                      let cls = "";
                      if (checked) {
                        if (oi === m.answer) cls = "correct";
                        else if (sel === oi && oi !== m.answer) cls = "wrong";
                      } else if (sel === oi) cls = "selected";
                      return `<button class="quiz-opt ${cls}" data-mk-pick="${esc(m.id)}" data-oi="${oi}" ${checked ? "disabled" : ""}><strong style="width:22px;">${String.fromCharCode(65 + oi)}.</strong><span>${esc(opt)}</span></button>`;
                    }).join("")}
                  </div>
                  ${checked ? `<div class="explain-box" style="margin:0;"><strong>คำอธิบาย:</strong> ${esc(m.explain)}</div>` : ""}
                  <div class="row">
                    ${!checked
                      ? `<button class="btn btn-sm btn-primary" data-mk-check="${esc(m.id)}" ${sel === undefined ? "disabled" : ""}>ตรวจคำตอบ</button>`
                      : sel === m.answer
                        ? `<button class="btn btn-sm btn-success" data-mistake-del="${esc(m.id)}">เข้าใจแล้ว นำออกจากคลัง (+5 XP)</button>`
                        : `<button class="btn btn-sm btn-outline" data-mk-retry="${esc(m.id)}">ลองใหม่อีกครั้ง</button>`}
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        `}
      </div>
    `;
  }

  function submitExam() {
    clearExamTimer();
    const qs = getActiveExamQuestions();
    const score = qs.reduce((acc, q, i) => {
      if (ui.examAnswers[i] === q.answer) return acc + 1;
      Store.recordMistake(Store.state.lang, ui.examMode === "dynamic" ? "ควิซสุ่ม (DB)" : data().examName, q);
      return acc;
    }, 0);
    const pct = Math.round((score / qs.length) * 100);
    const level = estimateLevel(pct, Store.state.lang);
    Store.recordExam({ lang: Store.state.lang, score, total: qs.length, level });
    if (ui.examMode === "curated") Store.setPlacementLevel(Store.state.lang, level);
    Store.addXp(score * 8 + 10);
    if (window.LinguaSFX) window.LinguaSFX.playComplete();
    ui.examActive = false;
    ui.examSubmitted = true;
    toast(`ส่งข้อสอบแล้ว! ได้ ${score}/${qs.length} คะแนน`, "success");
    render();
  }

  function startExamTimer() {
    clearExamTimer();
    ui.examTimerId = setInterval(() => {
      ui.examTimeLeft -= 1;
      const el = document.getElementById("examTimerEl");
      if (el) el.textContent = formatTime(Math.max(0, ui.examTimeLeft));
      if (ui.examTimeLeft <= 0) {
        submitExam();
      }
    }, 1000);
  }

  // ---------------- EVENT BINDINGS ----------------
  function bindViewEvents() {
    // Quick navigation cards/buttons
    document.querySelectorAll("[data-goto]").forEach((el) => {
      el.addEventListener("click", () => switchView(el.dataset.goto));
    });

    // Daily 5-minute Session trigger & controls
    document.querySelectorAll("#startDailySessionBtn").forEach((b) => {
      b.addEventListener("click", () => startDailySession());
    });
    const inspectWotdBtn = document.getElementById("inspectWotdBtn");
    if (inspectWotdBtn) {
      inspectWotdBtn.addEventListener("click", () => {
        const list = Store.getAllVocab(Store.state.lang);
        const w = ui.wotd[Store.state.lang] || list[new Date().getDate() % Math.max(1, list.length)];
        if (w) openWordInspector(Store.state.lang, w.word, w);
      });
    }
    const saveWotdBtn = document.getElementById("saveWotdBtn");
    if (saveWotdBtn) {
      saveWotdBtn.addEventListener("click", () => {
        const w = ui.wotd[Store.state.lang];
        if (!w) return toast("คำนี้อยู่ในคลังของคุณแล้ว");
        Store.addCustomWord(Store.state.lang, {
          word: w.word,
          phonetic: w.phonetic || "",
          pos: "คำประจำวัน",
          meaning: w.meaning_th ? `${w.meaning_th} (${w.meaning})` : w.meaning,
          category: "คำประจำวัน",
          level: "SRS",
          example: w.trad ? `ตัวเต็ม: ${w.trad}` : "",
          exampleTh: `ที่มา: ${w.source || "Open Data"}`
        });
        Store.addXp(4);
        if (window.LinguaSFX) window.LinguaSFX.playCorrect();
        toast(`เก็บ "${w.word}" เข้า Flashcards แล้ว (+4 XP)`, "success");
        updateChrome();
      });
    }
    document.querySelectorAll("[data-sess-pick]").forEach((b) => {
      b.addEventListener("click", () => {
        const pick = parseInt(b.dataset.sessPick, 10);
        const st = ui.sessionSteps[ui.sessionIdx];
        ui.sessionSelected = pick;
        ui.sessionChecked = true;
        if (st.mission) Store.bumpMission(st.mission, 1);
        if (pick === st.answer) {
          ui.sessionScore += 1;
          ui.sessionCombo += 1;
          ui.sessionMaxCombo = Math.max(ui.sessionMaxCombo, ui.sessionCombo);
          const gain = 6 + (ui.sessionCombo >= 3 ? 2 : 0);
          ui.sessionXp += gain;
          Store.addXp(gain);
          if (window.LinguaSFX) window.LinguaSFX.playCorrect();
        } else {
          ui.sessionCombo = 0;
          Store.recordMistake(Store.state.lang, `รอบฝึกประจำวัน (${st.kind})`, {
            q: st.prompt,
            options: st.options,
            answer: st.answer,
            explain: st.explain
          });
          if (window.LinguaSFX) window.LinguaSFX.playWrong();
        }
        render();
      });
    });
    const sessNextBtn = document.getElementById("sessNextBtn");
    if (sessNextBtn) {
      sessNextBtn.addEventListener("click", () => {
        if (ui.sessionIdx + 1 >= ui.sessionSteps.length) {
          ui.sessionDone = true;
          const bonus = 15;
          ui.sessionXp += bonus;
          Store.addXp(bonus);
          if (window.LinguaSFX) window.LinguaSFX.playComplete();
        } else {
          ui.sessionIdx += 1;
          ui.sessionSelected = null;
          ui.sessionChecked = false;
        }
        render();
      });
    }

    // Speak buttons
    document.querySelectorAll("[data-speak]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const lang = data().speechLang;
        const ok = Speech.speak(btn.dataset.speak, lang, parseFloat(btn.dataset.rate || "1"), (done, reason) => {
          if (!done && reason) {
            toast(`เล่นเสียงไม่สำเร็จ (${reason}) — ลองเปิดใน Chrome หรือ Edge และตรวจสอบเสียงภาษาในระบบ`, "error");
          }
        });
        if (!ok) {
          toast("ไม่สามารถเล่นเสียงได้ในเบราว์เซอร์นี้", "error");
          return;
        }
      });
    });

    // Tone sample button (Chinese)
    const toneBtn = document.getElementById("playToneSampleBtn");
    if (toneBtn) {
      toneBtn.addEventListener("click", () => {
        Speech.speakSequence(["妈", "麻", "马", "骂"], "zh-CN", 0.85);
      });
    }

    // Vocab
    document.querySelectorAll("[data-vtab]").forEach((b) => {
      b.addEventListener("click", () => {
        ui.vocabTab = b.dataset.vtab;
        if (ui.vocabTab === "dict" && !ui.dictLoading && (!ui.dictData || ui.dictData.lang !== Store.state.lang)) {
          loadDictionaryPage(1);
          return;
        }
        render();
      });
    });
    const dictForm = document.getElementById("dictSearchForm");
    if (dictForm) {
      dictForm.addEventListener("submit", (e) => {
        e.preventDefault();
        ui.dictQuery = (document.getElementById("dictSearchInput").value || "").trim();
        loadDictionaryPage(1);
      });
    }
    const dictClear = document.getElementById("dictClearBtn");
    if (dictClear) {
      dictClear.addEventListener("click", () => { ui.dictQuery = ""; loadDictionaryPage(1); });
    }
    const dictPrev = document.getElementById("dictPrevBtn");
    if (dictPrev) dictPrev.addEventListener("click", () => loadDictionaryPage(Math.max(1, ui.dictPage - 1)));
    const dictNext = document.getElementById("dictNextBtn");
    if (dictNext) dictNext.addEventListener("click", () => loadDictionaryPage(ui.dictPage + 1));
    document.querySelectorAll("[data-inspect-fc]").forEach((b) => {
      b.addEventListener("click", (e) => {
        e.stopPropagation();
        const w = getFilteredVocab()[ui.cardIndex % Math.max(1, getFilteredVocab().length)];
        openWordInspector(Store.state.lang, b.dataset.inspectFc, w || null);
      });
    });
    document.querySelectorAll("[data-dict-inspect]").forEach((b) => {
      b.addEventListener("click", () => {
        const w = ui.dictData && ui.dictData.items[parseInt(b.dataset.dictInspect, 10)];
        if (w) openWordInspector(Store.state.lang, w.word, w);
      });
    });
    document.querySelectorAll("[data-dict-edit]").forEach((b) => {
      b.addEventListener("click", () => {
        const w = ui.dictData && ui.dictData.items[parseInt(b.dataset.dictEdit, 10)];
        if (!w) return;
        const defaultMean = w.meaning_th ? `${w.meaning_th} (${w.meaning})` : w.meaning;
        openModal(`แก้ไขคำแปลก่อนเพิ่มเข้า SRS`, `
          <form class="stack" id="dictEditForm" style="gap:10px;">
            <div>
              <div class="${Store.state.lang === "zh" ? "zh-text" : ""}" style="font-size:1.5rem;font-weight:800;">${esc(w.word)}</div>
              <div style="color:var(--primary);font-size:0.9rem;">${esc(w.phonetic || "")}</div>
            </div>
            <div>
              <label for="dictEditMeaning" style="font-size:0.84rem;font-weight:600;">คำแปลที่จะบันทึกลง Flashcards</label>
              <input class="input" id="dictEditMeaning" name="meaning" value="${esc(defaultMean)}" required />
            </div>
            <div>
              <label for="dictEditExample" style="font-size:0.84rem;font-weight:600;">ประโยคตัวอย่าง (ไม่บังคับ)</label>
              <input class="input" id="dictEditExample" name="example" value="${esc(w.trad ? `ตัวเต็ม: ${w.trad}` : "")}" />
            </div>
            <button type="submit" class="btn btn-primary">บันทึกเข้า Flashcards (SRS)</button>
          </form>
        `);
        document.getElementById("dictEditForm").addEventListener("submit", (e) => {
          e.preventDefault();
          const fd = new FormData(e.target);
          Store.addCustomWord(Store.state.lang, {
            word: w.word,
            phonetic: w.phonetic || "",
            pos: w.pos || "",
            meaning: fd.get("meaning").trim(),
            category: "คำศัพท์จากพจนานุกรม",
            level: "SRS",
            example: fd.get("example").trim(),
            exampleTh: `ที่มา: ${w.source}`
          });
          Store.addXp(3);
          closeModal();
          toast(`เพิ่ม "${w.word}" เข้า Flashcards แล้ว (+3 XP)`, "success");
          const listTab = document.querySelector('[data-vtab="list"]');
          if (listTab) listTab.textContent = `รายการคำศัพท์ (${Store.getAllVocab(Store.state.lang).length.toLocaleString()})`;
          updateChrome();
        });
      });
    });
    document.querySelectorAll("[data-dict-add]").forEach((b) => {
      b.addEventListener("click", () => {
        const w = ui.dictData && ui.dictData.items[parseInt(b.dataset.dictAdd, 10)];
        if (!w) return;
        Store.addCustomWord(Store.state.lang, {
          word: w.word,
          phonetic: w.phonetic || "",
          pos: w.pos || "",
          meaning: w.meaning_th ? `${w.meaning_th} (${w.meaning})` : w.meaning,
          category: "คำศัพท์จากพจนานุกรม",
          level: "SRS",
          example: w.trad ? `ตัวเต็ม: ${w.trad}` : "",
          exampleTh: `ที่มา: ${w.source}`
        });
        Store.addXp(3);
        toast(`เพิ่ม "${w.word}" เข้า Flashcards (SRS) แล้ว! (+3 XP)`, "success");
        const listTab = document.querySelector('[data-vtab="list"]');
        if (listTab) listTab.textContent = `รายการคำศัพท์ (${Store.getAllVocab(Store.state.lang).length.toLocaleString()})`;
        updateChrome();
      });
    });
    // Custom word Edit & Delete inside Vocab List
    document.querySelectorAll("[data-edit-custom]").forEach((b) => {
      b.addEventListener("click", () => {
        const id = b.dataset.editCustom;
        const w = (Store.state.customVocab[Store.state.lang] || []).find((x) => x.id === id);
        if (!w) return;
        openModal("แก้ไขคำศัพท์", `
          <form class="stack" id="editCustomForm" style="gap:10px;">
            <div>
              <label for="editCustomWord" style="font-size:0.84rem;font-weight:600;">คำศัพท์</label>
              <input class="input" id="editCustomWord" name="word" value="${esc(w.word)}" required />
            </div>
            <div>
              <label for="editCustomPhonetic" style="font-size:0.84rem;font-weight:600;">คำอ่าน / พินอิน</label>
              <input class="input" id="editCustomPhonetic" name="phonetic" value="${esc(w.phonetic || "")}" />
            </div>
            <div>
              <label for="editCustomMeaning" style="font-size:0.84rem;font-weight:600;">ความหมาย</label>
              <input class="input" id="editCustomMeaning" name="meaning" value="${esc(w.meaning)}" required />
            </div>
            <div>
              <label for="editCustomExample" style="font-size:0.84rem;font-weight:600;">ประโยคตัวอย่าง</label>
              <input class="input" id="editCustomExample" name="example" value="${esc(w.example || "")}" />
            </div>
            <button type="submit" class="btn btn-primary">บันทึกการแก้ไข</button>
          </form>
        `);
        document.getElementById("editCustomForm").addEventListener("submit", (e) => {
          e.preventDefault();
          const fd = new FormData(e.target);
          Store.updateCustomWord(Store.state.lang, id, {
            word: fd.get("word").trim(),
            phonetic: fd.get("phonetic").trim(),
            meaning: fd.get("meaning").trim(),
            example: fd.get("example").trim()
          });
          closeModal();
          toast("บันทึกการแก้ไขคำศัพท์แล้ว", "success");
          render();
        });
      });
    });
    document.querySelectorAll("[data-del-custom]").forEach((b) => {
      b.addEventListener("click", () => {
        const id = b.dataset.delCustom;
        openConfirmModal("ยืนยันการลบคำศัพท์", "ต้องการลบคำศัพท์นี้ออกจากคลังส่วนตัวใช่ไหม?", "ลบคำศัพท์", () => {
          Store.deleteCustomWord(Store.state.lang, id);
          toast("ลบคำศัพท์แล้ว");
          render();
        });
      });
    });

    const vf = document.getElementById("vocabFilterSelect");
    if (vf) {
      vf.addEventListener("change", () => { ui.vocabFilter = vf.value; ui.cardIndex = 0; ui.cardFlipped = false; render(); });
    }
    const vs = document.getElementById("vocabSearchInput");
    if (vs) {
      vs.addEventListener("input", () => {
        ui.vocabSearch = vs.value;
        const pos = vs.selectionStart;
        render();
        const nextVs = document.getElementById("vocabSearchInput");
        if (nextVs) {
          nextVs.focus();
          nextVs.setSelectionRange(pos, pos);
        }
      });
    }
    const showAllBtn = document.getElementById("showAllVocabBtn");
    if (showAllBtn) {
      showAllBtn.addEventListener("click", () => { ui.vocabFilter = "all"; ui.cardIndex = 0; render(); });
    }
    const cardEl = document.getElementById("flashcardEl");
    if (cardEl) {
      cardEl.addEventListener("click", () => {
        ui.cardFlipped = !ui.cardFlipped;
        cardEl.classList.toggle("flipped", ui.cardFlipped);
        if (window.LinguaSFX) window.LinguaSFX.playFlip();
      });
    }
    const flipBtn = document.getElementById("flipCardBtn");
    if (flipBtn && cardEl) {
      flipBtn.addEventListener("click", () => { ui.cardFlipped = !ui.cardFlipped; cardEl.classList.toggle("flipped", ui.cardFlipped); });
    }
    const prevCard = document.getElementById("prevCardBtn");
    if (prevCard) {
      prevCard.addEventListener("click", () => {
        const len = getFilteredVocab().length;
        ui.cardIndex = (ui.cardIndex - 1 + len) % len;
        ui.cardFlipped = false;
        render();
      });
    }
    const nextCard = document.getElementById("nextCardBtn");
    if (nextCard) {
      nextCard.addEventListener("click", () => {
        const len = getFilteredVocab().length;
        ui.cardIndex = (ui.cardIndex + 1) % len;
        ui.cardFlipped = false;
        render();
      });
    }
    document.querySelectorAll("[data-rate-srs]").forEach((b) => {
      b.addEventListener("click", () => {
        const q = parseInt(b.dataset.rateSrs, 10);
        Store.rateWord(b.dataset.wid, q);
        Store.bumpMission("vocab", 1);
        const len = getFilteredVocab().length;
        ui.cardIndex = len ? (ui.cardIndex + 1) % len : 0;
        ui.cardFlipped = false;
        toast(q === 0 ? "บันทึกไว้ทบทวนซ้ำ (+2 XP)" : "บันทึกความจำแล้ว (+5 XP)", "success");
        render();
      });
    });
    const addForm = document.getElementById("addWordForm");
    if (addForm) {
      addForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const fd = new FormData(addForm);
        Store.addCustomWord(Store.state.lang, {
          word: fd.get("word").trim(),
          phonetic: fd.get("phonetic").trim(),
          pos: fd.get("pos").trim(),
          meaning: fd.get("meaning").trim(),
          example: fd.get("example").trim(),
          exampleTh: fd.get("exampleTh").trim()
        });
        Store.addXp(5);
        ui.vocabTab = "cards";
        ui.vocabFilter = "all";
        ui.cardIndex = 0;
        toast("เพิ่มคำศัพท์ใหม่เรียบร้อย! (+5 XP)", "success");
        render();
      });
    }
    // Bulk CSV / JSON Import
    const fillSampleBtn = document.getElementById("fillSampleCsvBtn");
    if (fillSampleBtn) {
      fillSampleBtn.addEventListener("click", () => {
        const ta = document.getElementById("importVocabText");
        ta.value = Store.state.lang === "zh"
          ? "学习,xué xí,v.,เรียนรู้,我喜欢学习中文。,ฉันชอบเรียนภาษาจีน\n努力,nǔ lì,adj./v.,ขยัน / พยายาม,他学习很努力。,เขาตั้งใจเรียนมาก"
          : "adapt,/əˈdæpt/,v.,ปรับตัว,We must adapt quickly to change.,เราต้องปรับตัวอย่างรวดเร็วต่อการเปลี่ยนแปลง\nclarity,/ˈklær.ə.ti/,n.,ความชัดเจน,Speak with clarity during exams.,พูดให้ชัดเจนระหว่างการสอบ";
      });
    }
    const doImportBtn = document.getElementById("doImportBtn");
    if (doImportBtn) {
      doImportBtn.addEventListener("click", () => {
        const raw = (document.getElementById("importVocabText").value || "").trim();
        if (!raw) return toast("กรุณาวางข้อมูล CSV หรือ JSON ก่อนนำเข้า", "error");
        let entries = [];
        try {
          if (raw.startsWith("[")) {
            entries = JSON.parse(raw);
          } else {
            entries = raw.split(/\r?\n/).map((line) => {
              const parts = line.split(",").map((p) => p.trim());
              if (parts.length < 2) return null;
              if (parts.length === 2) return { word: parts[0], meaning: parts[1], phonetic: "", pos: "", example: "", exampleTh: "" };
              return {
                word: parts[0],
                phonetic: parts[1] || "",
                pos: parts[2] || "",
                meaning: parts[3] || parts[1] || "",
                example: parts[4] || "",
                exampleTh: parts[5] || ""
              };
            }).filter(Boolean);
          }
          const count = Store.addCustomWordsBulk(Store.state.lang, entries);
          if (!count) return toast("ไม่พบคำศัพท์ที่นำเข้าได้ ตรวจสอบรูปแบบข้อมูล", "error");
          Store.addXp(Math.min(30, count * 2));
          ui.vocabTab = "list";
          ui.vocabFilter = "all";
          toast(`นำเข้าสำเร็จ ${count} คำ!`, "success");
          render();
        } catch {
          toast("รูปแบบข้อมูลไม่ถูกต้อง (ตรวจสอบเครื่องหมายจุลภาคหรือ JSON)", "error");
        }
      });
    }

    // Listening tabs & Dictation
    document.querySelectorAll("[data-ltab]").forEach((b) => {
      b.addEventListener("click", () => { Speech.stopSpeaking(); ui.listeningTab = b.dataset.ltab; render(); });
    });
    document.querySelectorAll("[data-mp-group]").forEach((b) => {
      b.addEventListener("click", () => {
        ui.mpGroup = b.dataset.mpGroup;
        ui.mpQuestion = window.LinguaMinimalPairs.pickQuestion(Store.state.lang, ui.mpGroup, Store.getMinimalPairStats(Store.state.lang));
        ui.mpSelected = null;
        ui.mpChecked = false;
        render();
      });
    });
    document.querySelectorAll("[data-mp-pick]").forEach((b) => {
      b.addEventListener("click", () => {
        if (ui.mpChecked || !ui.mpQuestion) return;
        const pick = parseInt(b.dataset.mpPick, 10);
        ui.mpSelected = pick;
        ui.mpChecked = true;
        const ok = pick === ui.mpQuestion.answerSide;
        Store.recordMinimalPair(Store.state.lang, ui.mpQuestion.groupId, ok);
        Store.bumpMission("listening", 1);
        if (ok) {
          Store.addXp(5);
          if (window.LinguaSFX) window.LinguaSFX.playCorrect();
          toast("แยกเสียงถูกต้อง (+5 XP)", "success");
        } else {
          if (window.LinguaSFX) window.LinguaSFX.playWrong();
        }
        render();
      });
    });
    const mpNext = document.getElementById("mpNextBtn");
    if (mpNext) {
      mpNext.addEventListener("click", () => {
        ui.mpQuestion = window.LinguaMinimalPairs.pickQuestion(Store.state.lang, ui.mpGroup, Store.getMinimalPairStats(Store.state.lang));
        ui.mpSelected = null;
        ui.mpChecked = false;
        render();
      });
    }
    const dictInp = document.getElementById("dictationInput");
    if (dictInp) {
      dictInp.addEventListener("input", () => { ui.dictationInput = dictInp.value; });
    }
    const checkDict = document.getElementById("checkDictationBtn");
    if (checkDict) {
      checkDict.addEventListener("click", () => {
        const item = data().speaking[ui.dictationIdx % data().speaking.length];
        ui.dictationDiff = Speech.diffTokens(item.text, ui.dictationInput, data().speechLang);
        Store.bumpMission("listening", 1);
        if (ui.dictationDiff.score >= 80) {
          Store.addXp(10);
          toast(`พิมพ์ได้แม่นยำ ${ui.dictationDiff.score}% (+10 XP)`, "success");
        }
        render();
      });
    }
    const nextDict = document.getElementById("nextDictationBtn");
    if (nextDict) {
      nextDict.addEventListener("click", () => {
        ui.dictationIdx += 1;
        ui.dictationInput = "";
        ui.dictationDiff = null;
        render();
      });
    }

    // Listening
    document.querySelectorAll("[data-lis-idx]").forEach((b) => {
      b.addEventListener("click", () => {
        Speech.stopSpeaking();
        ui.listeningIdx = parseInt(b.dataset.lisIdx, 10);
        ui.listeningAnswers = {};
        ui.listeningChecked = false;
        ui.listeningShowTranscript = false;
        render();
      });
    });
    document.querySelectorAll("[data-lis-rate]").forEach((b) => {
      b.addEventListener("click", () => { ui.listeningRate = parseFloat(b.dataset.lisRate); render(); });
    });
    const playDia = document.getElementById("playDialogueBtn");
    if (playDia) {
      playDia.addEventListener("click", () => {
        const item = data().listening[ui.listeningIdx];
        Speech.speakSequence(item.lines.map((l) => l.text), data().speechLang, ui.listeningRate);
      });
    }
    const stopBtn = document.getElementById("stopAudioBtn");
    if (stopBtn) stopBtn.addEventListener("click", () => Speech.stopSpeaking());
    const togTr = document.getElementById("toggleTranscriptBtn");
    if (togTr) togTr.addEventListener("click", () => { ui.listeningShowTranscript = !ui.listeningShowTranscript; render(); });
    const togPy = document.getElementById("togglePinyinBtn");
    if (togPy) togPy.addEventListener("click", () => { ui.listeningShowPinyin = !ui.listeningShowPinyin; render(); });
    const checkLis = document.getElementById("checkListeningBtn");
    if (checkLis) {
      checkLis.addEventListener("click", () => {
        ui.listeningChecked = true;
        const item = data().listening[ui.listeningIdx];
        let correct = 0;
        item.questions.forEach((q, i) => {
          if (ui.listeningAnswers[i] === q.answer) correct += 1;
          else Store.recordMistake(Store.state.lang, "การฟัง", q);
        });
        if (correct === item.questions.length && Store.markCompleted("listening", item.id)) {
          Store.addXp(15);
          Store.bumpMission("listening", 1);
          toast("ตอบถูกทั้งหมด! (+15 XP)", "success");
        } else {
          Store.bumpMission("listening", 1);
          toast(`ตอบถูก ${correct}/${item.questions.length} ข้อ`);
        }
        render();
      });
    }
    const resetLis = document.getElementById("resetListeningBtn");
    if (resetLis) resetLis.addEventListener("click", () => { ui.listeningAnswers = {}; ui.listeningChecked = false; render(); });

    // Speaking tabs & Tone Quiz
    document.querySelectorAll("[data-stab]").forEach((b) => {
      b.addEventListener("click", () => { Speech.stopSpeaking(); ui.speakingTab = b.dataset.stab; render(); });
    });
    document.querySelectorAll("[data-tone-pick]").forEach((b) => {
      b.addEventListener("click", () => {
        const pick = parseInt(b.dataset.tonePick, 10);
        const ok = pick === ui.toneQuizTarget.tone;
        ui.toneQuizResult = { pick, ok };
        ui.toneQuizTotal += 1;
        if (ok) {
          ui.toneQuizScore += 1;
          ui.toneQuizCombo += 1;
          Store.addXp(5);
          Store.bumpMission("speaking", 1);
          if (window.LinguaSFX) window.LinguaSFX.playCorrect();
          toast(`ฟังแยกเสียงถูก! (+5 XP${ui.toneQuizCombo >= 2 ? ` • Combo x${ui.toneQuizCombo}` : ""})`, "success");
        } else {
          ui.toneQuizCombo = 0;
          if (window.LinguaSFX) window.LinguaSFX.playWrong();
        }
        render();
      });
    });
    const nextTone = document.getElementById("nextToneBtn");
    if (nextTone) {
      nextTone.addEventListener("click", () => {
        ui.toneQuizTarget = null;
        ui.toneQuizResult = null;
        render();
      });
    }

    // Speaking
    document.querySelectorAll("[data-spk-idx]").forEach((b) => {
      b.addEventListener("click", () => { ui.speakingIdx = parseInt(b.dataset.spkIdx, 10); ui.speakingResult = null; render(); });
    });
    const micBtn = document.getElementById("micRecordBtn");
    if (micBtn) {
      micBtn.addEventListener("click", () => {
        if (ui.speakingListening && ui.activeRec) {
          ui.activeRec.stop();
          return;
        }
        const item = data().speaking[ui.speakingIdx];
        ui.speakingListening = true;
        render();
        ui.activeRec = Speech.listenOnce(data().speechLang, {
          onResult: (transcript) => {
            const diff = Speech.diffTokens(item.text, transcript, data().speechLang);
            const score = diff.score;
            ui.speakingResult = { transcript, score, diff };
            Store.bumpMission("speaking", 1);
            if (score >= 70 && Store.markCompleted("speaking", item.id)) {
              Store.addXp(12);
              toast("ออกเสียงเยี่ยมมาก! (+12 XP)", "success");
            }
          },
          onError: (err) => {
            toast(typeof err === "string" ? err : "ไม่สามารถใช้ไมค์ได้ ลองอนุญาตสิทธิ์ไมโครโฟน", "error");
          },
          onEnd: () => {
            ui.speakingListening = false;
            ui.activeRec = null;
            render();
          }
        });
      });
    }
    const markSpk = document.getElementById("markSpkDoneBtn");
    if (markSpk) {
      markSpk.addEventListener("click", () => {
        const item = data().speaking[ui.speakingIdx];
        if (Store.markCompleted("speaking", item.id)) {
          Store.addXp(8);
          Store.bumpMission("speaking", 1);
          toast("บันทึกการฝึกพูดแล้ว (+8 XP)", "success");
        } else {
          Store.bumpMission("speaking", 1);
          toast("ฝึกซ้ำได้เยี่ยมมาก!");
        }
        render();
      });
    }

    // Roleplay
    document.querySelectorAll("[data-rp-idx]").forEach((b) => {
      b.addEventListener("click", () => {
        ui.roleplayIdx = parseInt(b.dataset.rpIdx, 10);
        ui.roleplayNode = null;
        ui.roleplayHistory = [];
        render();
      });
    });
    const rpHelp = document.getElementById("rpToggleHelp");
    if (rpHelp) rpHelp.addEventListener("click", () => { ui.roleplayShowHelp = !ui.roleplayShowHelp; render(); });
    const rpRestart = document.getElementById("rpRestartBtn");
    if (rpRestart) rpRestart.addEventListener("click", () => { ui.roleplayNode = null; ui.roleplayHistory = []; render(); });
    document.querySelectorAll("[data-rp-choice]").forEach((b) => {
      b.addEventListener("click", () => {
        const rp = data().roleplay[ui.roleplayIdx];
        const node = rp.nodes[ui.roleplayNode];
        const ch = node.choices[parseInt(b.dataset.rpChoice, 10)];
        ui.roleplayHistory.push({ role: "user", text: ch.text, pinyin: ch.pinyin, th: ch.th, tip: ch.tip });
        const next = rp.nodes[ch.next];
        ui.roleplayNode = ch.next;
        ui.roleplayHistory.push({ role: "bot", text: next.bot, pinyin: next.botPinyin, th: next.botTh });
        if (next.done && Store.markCompleted("roleplay", rp.id)) {
          Store.addXp(15);
          toast("จบบทสนทนาจำลองแล้ว! (+15 XP)", "success");
        }
        render();
        const cw = document.getElementById("chatWindow");
        if (cw) cw.scrollTop = cw.scrollHeight;
      });
    });

    // Reading tabs & Custom LingQ/Pleco Reader
    document.querySelectorAll("[data-rdtab]").forEach((b) => {
      b.addEventListener("click", () => { ui.readingTab = b.dataset.rdtab; render(); });
    });
    const rTa = document.getElementById("readerTextarea");
    if (rTa) rTa.addEventListener("input", () => { ui.readerInput = rTa.value; });
    const rSample = document.getElementById("fillReaderSampleBtn");
    if (rSample) {
      rSample.addEventListener("click", () => {
        ui.readerInput = Store.state.lang === "zh"
          ? "今天天气很好，我和朋友去咖啡店学习中文。虽然有一些生词很难，但是每天坚持阅读就会越来越进步！"
          : "Learning a language becomes much easier when you read short articles you genuinely enjoy every day. Even ten minutes of focused practice builds lasting vocabulary.";
        render();
      });
    }
    const rAnalyze = document.getElementById("analyzeReaderBtn");
    if (rAnalyze) {
      rAnalyze.addEventListener("click", async () => {
        const text = (ui.readerInput || "").trim();
        if (!text) return toast("กรุณาวางข้อความก่อนวิเคราะห์", "error");
        ui.readerLoading = true;
        render();
        try {
          const res = await window.LinguaAPI.lookupText(Store.state.lang, text);
          ui.readerTokens = res.tokens || [];
          ui.readerLoading = false;
          toast("วิเคราะห์คำศัพท์เรียบร้อย คลิกคำที่ขีดเส้นใต้ได้เลย", "success");
          render();
        } catch (err) {
          ui.readerLoading = false;
          toast(err.message || "วิเคราะห์ไม่สำเร็จ", "error");
          render();
        }
      });
    }
    document.querySelectorAll("[data-rtok]").forEach((el) => {
      el.addEventListener("click", () => {
        const tok = ui.readerTokens && ui.readerTokens[parseInt(el.dataset.rtok, 10)];
        if (!tok || !tok.info) return;
        const info = tok.info;
        const meanPrimary = info.meaning_th || info.meaning;
        openModal(`คำศัพท์: ${info.word}`, `
          <div class="stack" style="gap:10px;">
            <div>
              <div class="${Store.state.lang === "zh" ? "zh-text" : ""}" style="font-size:1.8rem;font-weight:800;">${esc(info.word)}</div>
              ${info.trad ? `<div style="font-size:0.82rem;color:var(--text-muted);">ตัวเต็ม: ${esc(info.trad)}</div>` : ""}
              <div style="color:var(--primary);font-weight:600;margin-top:2px;">${esc(info.phonetic || "")}</div>
            </div>
            <div style="font-size:1.15rem;font-weight:700;color:var(--success);">${esc(meanPrimary)}</div>
            ${info.meaning_th ? `<div style="font-size:0.9rem;color:var(--text-muted);">${esc(info.meaning)}</div>` : ""}
            <div style="font-size:0.76rem;color:var(--text-muted);">${esc(info.source || "")}</div>
            <div class="row">
              <button class="btn btn-outline btn-sm" id="readerSpeakBtn">${ic("vol")} ฟังเสียง</button>
              <button class="btn btn-primary btn-sm" id="readerSaveSrsBtn">+ เพิ่มเข้า Flashcards (SRS)</button>
            </div>
          </div>
        `);
        document.getElementById("readerSpeakBtn").addEventListener("click", () => {
          Speech.speak(info.word, data().speechLang, 0.92);
        });
        document.getElementById("readerSaveSrsBtn").addEventListener("click", () => {
          Store.addCustomWord(Store.state.lang, {
            word: info.word,
            phonetic: info.phonetic || "",
            pos: info.pos || "Reader",
            meaning: info.meaning_th ? `${info.meaning_th} (${info.meaning})` : info.meaning,
            category: "คำศัพท์จากการอ่าน",
            level: "SRS",
            example: info.trad ? `ตัวเต็ม: ${info.trad}` : "",
            exampleTh: `ที่มา: ${info.source || "Open Data"}`
          });
          Store.addXp(3);
          closeModal();
          toast(`เพิ่ม "${info.word}" เข้า Flashcards แล้ว (+3 XP)`, "success");
          render();
        });
      });
    });

    // Reading
    document.querySelectorAll("[data-rd-idx]").forEach((b) => {
      b.addEventListener("click", () => { ui.readingIdx = parseInt(b.dataset.rdIdx, 10); ui.readingAnswers = {}; ui.readingChecked = false; render(); });
    });
    document.querySelectorAll(".gloss-word").forEach((el) => {
      el.addEventListener("click", () => {
        const word = el.dataset.gloss;
        openModal(`คำศัพท์: ${word}`, `
          <div class="stack" style="gap:10px;">
            <div>
              <div class="${Store.state.lang === "zh" ? "zh-text" : ""}" style="font-size:1.7rem;font-weight:800;">${esc(word)}</div>
              <div style="color:var(--primary);font-weight:600;">${esc(el.dataset.ph)}</div>
            </div>
            <div style="font-size:1.15rem;font-weight:700;color:var(--success);">${esc(el.dataset.mean)}</div>
            ${el.dataset.ex ? `<div class="transcript-box" style="padding:10px 12px;">ตัวอย่าง: <strong>${esc(el.dataset.ex)}</strong></div>` : ""}
            <button class="btn btn-primary btn-sm" id="modalSpeakBtn">${ic("vol")} ฟังเสียงอ่าน</button>
          </div>
        `);
        document.getElementById("modalSpeakBtn").addEventListener("click", () => {
          Speech.speak(word, data().speechLang, 0.9);
        });
      });
    });
    const checkRd = document.getElementById("checkReadingBtn");
    if (checkRd) {
      checkRd.addEventListener("click", () => {
        ui.readingChecked = true;
        const item = data().reading[ui.readingIdx];
        let correct = 0;
        item.questions.forEach((q, i) => {
          if (ui.readingAnswers[i] === q.answer) correct += 1;
          else Store.recordMistake(Store.state.lang, "การอ่าน", q);
        });
        if (correct === item.questions.length && Store.markCompleted("reading", item.id)) {
          Store.addXp(15);
          toast("อ่านจับใจความแม่นมาก! (+15 XP)", "success");
        }
        render();
      });
    }
    const resetRd = document.getElementById("resetReadingBtn");
    if (resetRd) resetRd.addEventListener("click", () => { ui.readingAnswers = {}; ui.readingChecked = false; render(); });

    // Arcade handlers (Speed Match & XP Ramp-Up)
    document.querySelectorAll("[data-arctab]").forEach((b) => {
      b.addEventListener("click", () => {
        clearMatchTimer();
        ui.arcadeTab = b.dataset.arctab;
        ui.matchActive = false;
        ui.matchOver = false;
        ui.rampActive = false;
        ui.rampOver = false;
        render();
      });
    });
    const startMatch = document.getElementById("startMatchBtn");
    if (startMatch) startMatch.addEventListener("click", startMatchGame);

    function checkMatchPair() {
      if (ui.matchSelLeft === null || ui.matchSelRight === null) return;
      const leftItem = ui.matchLeft[ui.matchSelLeft];
      const rightItem = ui.matchRight[ui.matchSelRight];
      if (!leftItem || !rightItem) return;
      if (leftItem.word === rightItem.word) {
        ui.matchMatched[leftItem.word] = true;
        ui.matchCombo += 1;
        const pts = 10 + (ui.matchCombo >= 3 ? 5 : 0);
        ui.matchScore += pts;
        Store.addXp(2);
        ui.matchSelLeft = null;
        ui.matchSelRight = null;
        ui.matchWrongPair = null;
        if (window.LinguaSFX) window.LinguaSFX.playCorrect();
        // Check if board cleared -> advance to next infinite stage!
        if (Object.keys(ui.matchMatched).length >= ui.matchPairs.length) {
          ui.matchStage += 1;
          ui.matchTimeLeft += 10;
          Store.addXp(10);
          toast(`เคลียร์ด่านสำเร็จ ขึ้น Stage ${ui.matchStage} (+10s, +10 XP)`, "success");
          dealMatchStage().then(() => render());
          return;
        }
        render();
      } else {
        ui.matchCombo = 0;
        ui.matchWrongPair = { left: ui.matchSelLeft, right: ui.matchSelRight };
        if (window.LinguaSFX) window.LinguaSFX.playWrong();
        render();
        setTimeout(() => {
          ui.matchWrongPair = null;
          ui.matchSelLeft = null;
          ui.matchSelRight = null;
          if (ui.view === "arcade" && ui.matchActive) render();
        }, 320);
      }
    }

    document.querySelectorAll("[data-ml]").forEach((b) => {
      b.addEventListener("click", () => {
        const idx = parseInt(b.dataset.ml, 10);
        ui.matchSelLeft = ui.matchSelLeft === idx ? null : idx;
        const w = ui.matchLeft[idx];
        if (w && ui.matchSelLeft !== null) {
          Speech.speak(w.word, data().speechLang, 0.95);
        }
        if (ui.matchSelLeft !== null && ui.matchSelRight !== null) checkMatchPair();
        else render();
      });
    });
    document.querySelectorAll("[data-mr]").forEach((b) => {
      b.addEventListener("click", () => {
        const idx = parseInt(b.dataset.mr, 10);
        ui.matchSelRight = ui.matchSelRight === idx ? null : idx;
        if (ui.matchSelLeft !== null && ui.matchSelRight !== null) checkMatchPair();
        else render();
      });
    });

    const startRamp = document.getElementById("startRampBtn");
    if (startRamp) {
      startRamp.addEventListener("click", () => {
        ui.rampActive = true;
        ui.rampOver = false;
        ui.rampWave = 1;
        ui.rampHearts = 3;
        ui.rampScore = 0;
        ui.rampCombo = 0;
        loadNextRampQuestion();
      });
    }
    document.querySelectorAll("[data-ramp-pick]").forEach((b) => {
      b.addEventListener("click", () => {
        const pick = parseInt(b.dataset.rampPick, 10);
        ui.rampSelected = pick;
        ui.rampChecked = true;
        const item = ui.rampItem;
        if (pick === item.answer) {
          ui.rampCombo += 1;
          const pts = 15 + ui.rampCombo * 3;
          ui.rampScore += pts;
          Store.addXp(5);
          if (window.LinguaSFX) window.LinguaSFX.playCorrect();
        } else {
          ui.rampCombo = 0;
          ui.rampHearts -= 1;
          Store.recordMistake(Store.state.lang, `XP Ramp-Up Wave ${ui.rampWave}`, {
            q: item.q, options: item.options, answer: item.answer, explain: item.explain
          });
          if (window.LinguaSFX) window.LinguaSFX.playWrong();
        }
        render();
      });
    });
    const nextRamp = document.getElementById("nextRampBtn");
    if (nextRamp) {
      nextRamp.addEventListener("click", () => {
        if (ui.rampHearts <= 0) {
          ui.rampActive = false;
          ui.rampOver = true;
          const cur = Store.getArcadeStats(Store.state.lang);
          Store.updateArcadeStats(Store.state.lang, { rampBest: Math.max(cur.rampBest, ui.rampWave) });
          if (window.LinguaSFX) window.LinguaSFX.playComplete();
          render();
          return;
        }
        ui.rampWave += 1;
        loadNextRampQuestion();
      });
    }

    // Course Path handlers
    document.querySelectorAll("[data-open-unit]").forEach((b) => {
      b.addEventListener("click", () => {
        ui.courseActiveUnitId = b.dataset.openUnit;
        ui.courseAnswers = {};
        ui.courseChecked = false;
        render();
      });
    });
    const cBack = document.getElementById("courseBackBtn");
    if (cBack) {
      cBack.addEventListener("click", () => { ui.courseActiveUnitId = null; render(); });
    }
    const cCheck = document.getElementById("checkUnitBtn");
    if (cCheck) {
      cCheck.addEventListener("click", () => {
        const units = (window.LinguaCourse && window.LinguaCourse[Store.state.lang]) || [];
        const unit = units.find((u) => u.id === ui.courseActiveUnitId);
        if (!unit) return;
        ui.courseChecked = true;
        let correct = 0;
        unit.quiz.forEach((q, i) => {
          if (ui.courseAnswers[i] === q.answer) correct += 1;
          else Store.recordMistake(Store.state.lang, `Unit ${unit.unit}`, q);
        });
        const stars = correct === unit.quiz.length ? 3 : correct >= 1 ? 2 : 1;
        const isFirst = Store.completeUnit(Store.state.lang, unit.id, stars);
        if (isFirst) Store.addXp(20);
        if (window.LinguaSFX) window.LinguaSFX.playComplete();
        toast(`จบ Unit ${unit.unit} แล้ว ได้ ${stars}/3 ดาว${isFirst ? " (+20 XP)" : ""}`, "success");
        render();
      });
    }
    const cFin = document.getElementById("finishUnitBtn");
    if (cFin) {
      cFin.addEventListener("click", () => { ui.courseActiveUnitId = null; render(); });
    }

    // Cloze handlers
    document.querySelectorAll("[data-cloze-pick]").forEach((b) => {
      b.addEventListener("click", () => {
        const pick = parseInt(b.dataset.clozePick, 10);
        ui.clozeSelected = pick;
        ui.clozeChecked = true;
        ui.clozeTotal += 1;
        const item = ui.clozeItem;
        if (pick === item.answerIdx) {
          ui.clozeScore += 1;
          Store.addXp(6);
          Store.bumpMission("writing", 1);
          if (window.LinguaSFX) window.LinguaSFX.playCorrect();
          toast("เติมคำถูกต้อง (+6 XP)", "success");
        } else {
          if (window.LinguaSFX) window.LinguaSFX.playWrong();
          Store.recordMistake(Store.state.lang, "Cloze Sentences", {
            q: `${item.masked} (${item.translation})`,
            options: item.options,
            answer: item.answerIdx,
            explain: item.explain
          });
        }
        render();
      });
    });
    const nextClz = document.getElementById("nextClozeBtn");
    if (nextClz) nextClz.addEventListener("click", loadNextCloze);

    // Writing & Grammar
    document.querySelectorAll("[data-wtab]").forEach((b) => {
      b.addEventListener("click", () => {
        ui.writingTab = b.dataset.wtab;
        if (ui.writingTab === "cloze" && (!ui.clozeItem || ui.clozeItem.lang !== Store.state.lang)) {
          loadNextCloze();
          return;
        }
        render();
      });
    });
    document.querySelectorAll("[data-sb-idx]").forEach((b) => {
      b.addEventListener("click", () => { ui.builderIdx = parseInt(b.dataset.sbIdx, 10); ui.builderSelected = []; ui.builderFeedback = null; render(); });
    });
    document.querySelectorAll("[data-sb-pick]").forEach((b) => {
      b.addEventListener("click", () => { ui.builderSelected.push(parseInt(b.dataset.sbPick, 10)); ui.builderFeedback = null; render(); });
    });
    document.querySelectorAll("[data-sb-remove]").forEach((b) => {
      b.addEventListener("click", () => { ui.builderSelected.splice(parseInt(b.dataset.sbRemove, 10), 1); ui.builderFeedback = null; render(); });
    });
    const sbClear = document.getElementById("sbClearBtn");
    if (sbClear) sbClear.addEventListener("click", () => { ui.builderSelected = []; ui.builderFeedback = null; render(); });
    const sbCheck = document.getElementById("sbCheckBtn");
    if (sbCheck) {
      sbCheck.addEventListener("click", () => {
        const item = data().sentenceBuilder[ui.builderIdx];
        const built = ui.builderSelected.map((i) => item.tiles[i]).join(item.joinNoSpace ? "" : " ").trim();
        const ok = built === item.answer.trim();
        ui.builderFeedback = { ok };
        if (ok && Store.markCompleted("sentenceBuilder", item.id)) {
          Store.addXp(12);
          Store.bumpMission("writing", 1);
          toast("เรียงประโยคถูกต้อง! (+12 XP)", "success");
        }
        render();
      });
    }
    document.querySelectorAll("[data-wr-idx]").forEach((b) => {
      b.addEventListener("click", () => { ui.promptIdx = parseInt(b.dataset.wrIdx, 10); render(); });
    });
    const wrArea = document.getElementById("writingTextarea");
    if (wrArea) {
      const p = data().writingPrompts[ui.promptIdx];
      wrArea.addEventListener("input", () => {
        Store.saveDraft(p.id, wrArea.value);
        const cnt = document.getElementById("writingCounter");
        if (cnt) {
          cnt.textContent = Store.state.lang === "zh"
            ? `จำนวน: ${wrArea.value.replace(/\s+/g, "").length} ตัวอักษร`
            : `จำนวน: ${wrArea.value.trim() ? wrArea.value.trim().split(/\s+/).length : 0} คำ`;
        }
      });
    }
    const sampleBtn = document.getElementById("showSampleBtn");
    if (sampleBtn) {
      sampleBtn.addEventListener("click", () => {
        const box = document.getElementById("sampleAnswerBox");
        box.hidden = !box.hidden;
      });
    }
    const saveWrBtn = document.getElementById("saveWritingBtn");
    if (saveWrBtn) {
      saveWrBtn.addEventListener("click", () => {
        const p = data().writingPrompts[ui.promptIdx];
        const val = (document.getElementById("writingTextarea").value || "").trim();
        if (!val) return toast("กรุณาพิมพ์ข้อความก่อนบันทึก", "error");
        Store.saveDraft(p.id, val);
        Store.addXp(10);
        Store.bumpMission("writing", 1);
        toast("บันทึกงานเขียนแล้ว (+10 XP)", "success");
        updateChrome();
      });
    }

    // Hanzi Writing (Hanzi Writer + fallback Canvas)
    const hanziSample = ["你", "好", "谢", "学", "习", "中", "国", "人", "爱", "吃", "喝", "快"];
    document.querySelectorAll("[data-hanzi-pick]").forEach((b) => {
      b.addEventListener("click", () => { ui.hanziChar = b.dataset.hanziPick; render(); });
    });
    document.querySelectorAll("[data-hanzi-mode]").forEach((b) => {
      b.addEventListener("click", () => { ui.hanziMode = b.dataset.hanziMode; render(); });
    });
    const hwTarget = document.getElementById("hanziWriterTarget");
    if (hwTarget && typeof window.HanziWriter !== "undefined") {
      hwTarget.innerHTML = "";
      try {
        ui.hanziWriterInst = window.HanziWriter.create(hwTarget, ui.hanziChar, {
          width: 260,
          height: 260,
          padding: 16,
          showOutline: true,
          strokeAnimationSpeed: 1,
          delayBetweenStrokes: 200,
          strokeColor: Store.state.dark ? "#f8fafc" : "#2a2421",
          radicalColor: "#e04638",
          outlineColor: Store.state.dark ? "#4b413d" : "#dfd4c6"
        });
      } catch {
        ui.hanziWriterInst = null;
      }
      const hwAnim = document.getElementById("hwAnimateBtn");
      if (hwAnim && ui.hanziWriterInst) {
        hwAnim.addEventListener("click", () => ui.hanziWriterInst.animateCharacter());
      }
      const hwQuiz = document.getElementById("hwQuizBtn");
      if (hwQuiz && ui.hanziWriterInst) {
        hwQuiz.addEventListener("click", () => {
          const st = document.getElementById("hwQuizStatus");
          if (st) st.textContent = "เริ่มลากเส้นตามลำดับได้เลยครับ!";
          ui.hanziWriterInst.quiz({
            onMistake: () => {
              if (st) st.textContent = "ขีดนี้ยังไม่ตรง ลองดูลำดับขีดใหม่อีกนิดนะครับ";
            },
            onComplete: () => {
              Store.bumpMission("writing", 1);
              Store.addXp(8);
              toast(`เขียน "${ui.hanziChar}" ครบทุกขีดถูกต้อง! (+8 XP)`, "success");
              if (st) st.textContent = "เขียนครบถูกลำดับขีดแล้ว";
              updateChrome();
            }
          });
        });
      }
      const hwNext = document.getElementById("hanziNextBtn");
      if (hwNext) {
        hwNext.addEventListener("click", () => {
          const i = hanziSample.indexOf(ui.hanziChar);
          ui.hanziChar = hanziSample[(i + 1) % hanziSample.length];
          render();
        });
      }
    }
    const hCanvas = document.getElementById("hanziCanvas");
    if (hCanvas) {
      const ctx = hCanvas.getContext("2d");
      ctx.lineWidth = 10;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.strokeStyle = Store.state.dark ? "#f8fafc" : "#162032";
      let drawing = false;
      function getPos(e) {
        const rect = hCanvas.getBoundingClientRect();
        return {
          x: (e.clientX - rect.left) * (hCanvas.width / rect.width),
          y: (e.clientY - rect.top) * (hCanvas.height / rect.height)
        };
      }
      function startDraw(e) {
        e.preventDefault();
        drawing = true;
        try { hCanvas.setPointerCapture(e.pointerId); } catch {}
        const p = getPos(e);
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
      }
      function moveDraw(e) {
        if (!drawing) return;
        e.preventDefault();
        const p = getPos(e);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
      }
      function endDraw(e) {
        drawing = false;
        try { if (e && e.pointerId !== undefined) hCanvas.releasePointerCapture(e.pointerId); } catch {}
      }
      hCanvas.addEventListener("pointerdown", startDraw);
      hCanvas.addEventListener("pointermove", moveDraw);
      hCanvas.addEventListener("pointerup", endDraw);
      hCanvas.addEventListener("pointercancel", endDraw);

      const hClear = document.getElementById("hanziClearBtn");
      if (hClear) hClear.addEventListener("click", () => ctx.clearRect(0, 0, hCanvas.width, hCanvas.height));
      const hNext = document.getElementById("hanziNextBtn");
      if (hNext) {
        hNext.addEventListener("click", () => {
          const i = hanziSample.indexOf(ui.hanziChar);
          ui.hanziChar = hanziSample[(i + 1) % hanziSample.length];
          Store.bumpMission("writing", 1);
          Store.addXp(3);
          toast("เยี่ยมมาก! (+3 XP)", "success");
          render();
        });
      }
    }

    // Exam
    document.querySelectorAll("[data-exmode]").forEach((b) => {
      b.addEventListener("click", () => {
        ui.examMode = b.dataset.exmode;
        ui.examActive = false;
        ui.examSubmitted = false;
        ui.examAnswers = {};
        render();
      });
    });
    document.querySelectorAll("[data-dqmode]").forEach((b) => {
      b.addEventListener("click", () => { ui.dynamicQuizMode = b.dataset.dqmode; render(); });
    });
    async function launchExam() {
      if (ui.examMode === "dynamic") {
        try {
          toast("กำลังสุ่มข้อสอบสดใหม่จากฐานข้อมูล SQLite...");
          const res = await window.LinguaAPI.fetchQuiz(Store.state.lang, ui.dynamicQuizMode, 8);
          ui.dynamicQuestions = res.questions || [];
          if (!ui.dynamicQuestions.length) {
            toast("ไม่พบข้อสอบที่สุ่มได้", "error");
            return;
          }
        } catch (err) {
          toast(err.message || "สุ่มข้อสอบไม่สำเร็จ", "error");
          return;
        }
      }
      ui.examActive = true;
      ui.examSubmitted = false;
      ui.examIdx = 0;
      ui.examAnswers = {};
      ui.examTimeLeft = 300;
      startExamTimer();
      render();
    }
    const startEx = document.getElementById("startExamBtn");
    if (startEx) startEx.addEventListener("click", launchExam);
    const retakeEx = document.getElementById("retakeExamBtn");
    if (retakeEx) retakeEx.addEventListener("click", launchExam);
    document.querySelectorAll("[data-ex-jump]").forEach((b) => {
      b.addEventListener("click", () => { ui.examIdx = parseInt(b.dataset.exJump, 10); render(); });
    });
    const exPrev = document.getElementById("exPrevBtn");
    if (exPrev) exPrev.addEventListener("click", () => { ui.examIdx -= 1; render(); });
    const exNext = document.getElementById("exNextBtn");
    if (exNext) exNext.addEventListener("click", () => { ui.examIdx += 1; render(); });
    const submitEx = document.getElementById("submitExamBtn");
    if (submitEx) submitEx.addEventListener("click", submitExam);

    // Mistake Bank handlers
    document.querySelectorAll("[data-mk-pick]").forEach((b) => {
      b.addEventListener("click", () => {
        ui.mistakeAnswers[b.dataset.mkPick] = parseInt(b.dataset.oi, 10);
        render();
      });
    });
    document.querySelectorAll("[data-mk-check]").forEach((b) => {
      b.addEventListener("click", () => {
        ui.mistakeChecked[b.dataset.mkCheck] = true;
        render();
      });
    });
    document.querySelectorAll("[data-mk-retry]").forEach((b) => {
      b.addEventListener("click", () => {
        const id = b.dataset.mkRetry;
        delete ui.mistakeAnswers[id];
        delete ui.mistakeChecked[id];
        render();
      });
    });
    document.querySelectorAll("[data-mistake-del]").forEach((b) => {
      b.addEventListener("click", () => {
        const id = b.dataset.mistakeDel;
        const wasMastered = Boolean(ui.mistakeChecked[id]);
        Store.resolveMistake(id);
        delete ui.mistakeAnswers[id];
        delete ui.mistakeChecked[id];
        if (wasMastered) {
          Store.addXp(5);
          toast("นำข้อที่เข้าใจแล้วออกจากคลัง (+5 XP)", "success");
        } else {
          toast("ลบข้อที่พลาดแล้ว");
        }
        render();
      });
    });

    // Shared Quiz Options
    document.querySelectorAll("[data-quiz]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const prefix = btn.dataset.quiz;
        const qi = parseInt(btn.dataset.qi, 10);
        const oi = parseInt(btn.dataset.oi, 10);
        if (prefix === "lis") ui.listeningAnswers[qi] = oi;
        else if (prefix === "rd") ui.readingAnswers[qi] = oi;
        else if (prefix === "ex") ui.examAnswers[qi] = oi;
        else if (prefix === "unitq") ui.courseAnswers[qi] = oi;
        render();
      });
    });
  }

  function closeMobileSidebar() {
    document.getElementById("sidebar").classList.remove("open");
    document.getElementById("sidebarBackdrop").classList.remove("open");
  }

  // Global bindings
  document.querySelectorAll(".nav-item, .bnav-item").forEach((btn) => {
    btn.addEventListener("click", () => switchView(btn.dataset.view));
  });
  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.addEventListener("click", () => switchLang(btn.dataset.lang));
  });
  function exportBackupJson() {
    const blob = new Blob([JSON.stringify(Store.state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `linguamaster-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast("ดาวน์โหลดไฟล์สำรองข้อมูลเรียบร้อย", "success");
  }

  function openAuthModal(mode = "login") {
    closeMobileSidebar();
    const api = window.LinguaAPI;
    if (!api || !api.online) {
      openModal("ระบบบัญชี & ฐานข้อมูล", `
        <div class="stack" style="gap:10px;">
          <p style="margin:0;font-size:0.92rem;">ตอนนี้เว็บทำงานใน <strong>โหมดออฟไลน์ (LocalStorage)</strong> เนื่องจากไม่ได้รันเซิร์ฟเวอร์หลังบ้าน</p>
          <div class="explain-box" style="margin:0;">
            เปิดใช้งาน Backend + SQLite ได้โดยรันคำสั่ง:<br/>
            <code>python server.py</code> แล้วเปิด <strong>http://127.0.0.1:8765</strong>
          </div>
          <div><button class="btn btn-outline btn-sm" id="backupJsonBtn">${ic("download")} สำรองข้อมูล (JSON)</button></div>
        </div>
      `);
      document.getElementById("backupJsonBtn").addEventListener("click", exportBackupJson);
      return;
    }

    if (api.loggedIn) {
      openModal("บัญชีผู้ใช้ & ซิงก์ฐานข้อมูล SQLite", `
        <div class="stack" style="gap:12px;">
          <div class="credit-row">
            <div><strong>${esc(api.user.display_name || api.user.username)}</strong> (@${esc(api.user.username)})</div>
            <div style="font-size:0.82rem;color:var(--success);margin-top:4px;">เชื่อมต่อฐานข้อมูล SQLite และซิงก์อัตโนมัติแล้ว</div>
          </div>
          <div class="row">
            <button class="btn btn-primary btn-sm" id="syncNowBtn">ซิงก์ขึ้นฐานข้อมูลทันที</button>
            <button class="btn btn-outline btn-sm" id="backupJsonBtn">${ic("download")} สำรองข้อมูล (JSON)</button>
            <button class="btn btn-outline btn-sm" id="logoutBtn">ออกจากระบบ</button>
          </div>
        </div>
      `);
      document.getElementById("backupJsonBtn").addEventListener("click", exportBackupJson);
      document.getElementById("syncNowBtn").addEventListener("click", async () => {
        try {
          await api.pushState(Store.state);
          toast("ซิงก์ข้อมูลลงฐานข้อมูล SQLite สำเร็จ!", "success");
        } catch (err) {
          toast(err.message, "error");
        }
      });
      document.getElementById("logoutBtn").addEventListener("click", async () => {
        await api.logout();
        closeModal();
        toast("ออกจากระบบแล้ว");
        updateChrome();
      });
      return;
    }

    const isReg = mode === "register";
    openModal(isReg ? "สมัครสมาชิกใหม่" : "เข้าสู่ระบบ (ซิงก์ SQLite)", `
      <form class="stack" id="authForm" style="gap:12px;">
        <div class="tabs">
          <button type="button" class="tab-btn ${!isReg ? "active" : ""}" id="switchLoginTab">เข้าสู่ระบบ</button>
          <button type="button" class="tab-btn ${isReg ? "active" : ""}" id="switchRegTab">สมัครสมาชิก</button>
        </div>
        <div>
          <label for="authUsernameInput" style="font-size:0.85rem;font-weight:600;">ชื่อผู้ใช้ (Username)</label>
          <input class="input" id="authUsernameInput" name="username" required placeholder="เช่น student01" />
        </div>
        ${isReg ? `
          <div>
            <label for="authDisplayNameInput" style="font-size:0.85rem;font-weight:600;">ชื่อที่แสดง (Display Name)</label>
            <input class="input" id="authDisplayNameInput" name="displayName" placeholder="เช่น น้องมายด์" />
          </div>
        ` : ""}
        <div>
          <label for="authPasswordInput" style="font-size:0.85rem;font-weight:600;">รหัสผ่าน</label>
          <input class="input" id="authPasswordInput" name="password" type="password" required placeholder="อย่างน้อย 4 ตัวอักษร" />
        </div>
        <button type="submit" class="btn btn-primary">${isReg ? "สมัครสมาชิก & เริ่มซิงก์" : "เข้าสู่ระบบ"}</button>
        <button type="button" class="btn btn-outline btn-sm" id="backupJsonBtn">${ic("download")} สำรองข้อมูลในเครื่อง (JSON)</button>
        <small style="color:var(--text-muted);">รหัสผ่านถูกเข้ารหัสแบบ PBKDF2-HMAC-SHA256 และเก็บข้อมูลลงฐานข้อมูล SQLite ในเครื่องของคุณ</small>
      </form>
    `);

    document.getElementById("backupJsonBtn").addEventListener("click", exportBackupJson);

    document.getElementById("switchLoginTab").addEventListener("click", () => openAuthModal("login"));
    document.getElementById("switchRegTab").addEventListener("click", () => openAuthModal("register"));
    document.getElementById("authForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const username = fd.get("username").trim();
      const password = fd.get("password");
      const displayName = (fd.get("displayName") || "").trim();
      try {
        if (isReg) {
          await api.register(username, password, displayName);
          await api.pushState(Store.state);
          toast("สมัครสมาชิกและซิงก์ข้อมูลปัจจุบันเรียบร้อย!", "success");
        } else {
          await api.login(username, password);
          const remote = await api.fetchState();
          if (remote && (remote.state || remote.relational)) {
            Store.applyRemoteState(remote.state, remote.relational);
          } else {
            await api.pushState(Store.state);
          }
          toast("เข้าสู่ระบบและโหลดข้อมูลจากฐานข้อมูลแล้ว!", "success");
        }
        closeModal();
        render();
      } catch (err) {
        toast(err.message || "เกิดข้อผิดพลาด", "error");
      }
    });
  }

  document.getElementById("openAuthBtn").addEventListener("click", () => openAuthModal("login"));
  document.getElementById("openCreditsBtn").addEventListener("click", () => {
    closeMobileSidebar();
    openModal("ลิขสิทธิ์ & แหล่งข้อมูล Open Data", `
      <div class="stack" style="gap:10px;">
        <p style="margin:0;font-size:0.9rem;">
          บทเรียน ประโยคตัวอย่าง และข้อสอบจำลองทั้งหมดในเวอร์ชันนี้เป็น <strong>เนื้อหาที่แต่งขึ้นใหม่ (Original Content)</strong> ไม่มีการคัดลอกข้อสอบลิขสิทธิ์ของ TOEIC, IELTS หรือ HSK จึงใช้งานและต่อยอดได้ฟรีอย่างปลอดภัย
        </p>
        <div style="font-weight:700;font-size:0.9rem;">แหล่งข้อมูลเปิดเสรีที่รองรับการนำเข้า (ผ่านแท็บนำเข้า CSV/JSON):</div>
        <div class="credit-row"><strong>CC-CEDICT</strong> — พจนานุกรมจีน-อังกฤษ 108,133 คำ (<code>CC BY-SA 4.0</code>)</div>
        <div class="credit-row"><strong>CC-CPLUSDICT (Thai)</strong> — คำแปลภาษาไทยสำหรับ CC-CEDICT 106,882 คำ โดย R8VEN LLC (<code>CC BY-SA 4.0</code>, ดัดแปลงจาก CC-CEDICT ด้วยการแปลอัตโนมัติ)</div>
        <div class="credit-row"><strong>Webster's 1913 + CMUdict</strong> — พจนานุกรมและคำอ่านอังกฤษ 25,000 คำ (<code>Public Domain / BSD-like</code>)</div>
        <div class="credit-row"><strong>Tatoeba / ManyThings</strong> — ประโยคตัวอย่างสำหรับฝึก Cloze 5,000 ประโยค (อังกฤษ-ไทย 2,500 / จีน-อังกฤษ 2,500, <code>CC BY 2.0 FR</code>)</div>
        <div class="credit-row"><strong>Hanzi Writer / Make Me a Hanzi</strong> — แอนิเมชันและลำดับขีดอักษรจีน (<code>MIT / Arphic PL</code>)</div>
        <p style="margin:0;font-size:0.8rem;color:var(--text-muted);">
          หมายเหตุ: หากนำข้อมูลแบบ <code>CC BY</code> หรือ <code>CC BY-SA</code> มาใช้งานต่อในเว็บสาธารณะ กรุณาใส่ชื่อแหล่งที่มาและสัญญาอนุญาตให้ครบถ้วน
        </p>
      </div>
    `);
  });
  const sfxToggleBtn = document.getElementById("sfxToggle");
  if (sfxToggleBtn) {
    sfxToggleBtn.addEventListener("click", () => {
      Store.state.sfxEnabled = Store.state.sfxEnabled === false ? true : false;
      Store.save();
      if (Store.state.sfxEnabled && window.LinguaSFX) window.LinguaSFX.playFlip();
      toast(Store.state.sfxEnabled ? "เปิดเสียงเอฟเฟกต์แล้ว" : "ปิดเสียงเอฟเฟกต์แล้ว");
      updateChrome();
    });
  }
  document.getElementById("themeToggle").addEventListener("click", () => {
    Store.state.dark = !Store.state.dark;
    Store.save();
    updateChrome();
  });
  document.getElementById("resetBtn").addEventListener("click", () => {
    openConfirmModal(
      "ยืนยันการรีเซ็ตข้อมูล",
      "ต้องการรีเซ็ตคะแนน XP คำศัพท์ที่เพิ่มเอง และประวัติการฝึกทั้งหมดใช่ไหม? การกระทำนี้ไม่สามารถย้อนกลับได้",
      "รีเซ็ตทั้งหมด",
      () => {
        clearExamTimer();
        Store.resetAll();
        toast("รีเซ็ตข้อมูลเรียบร้อยแล้ว");
        render();
      }
    );
  });
  document.getElementById("mobileMenuBtn").addEventListener("click", () => {
    document.getElementById("sidebar").classList.add("open");
    document.getElementById("sidebarBackdrop").classList.add("open");
  });
  document.getElementById("sidebarBackdrop").addEventListener("click", closeMobileSidebar);
  document.getElementById("modalClose").addEventListener("click", closeModal);
  document.getElementById("modalBackdrop").addEventListener("click", (e) => {
    if (e.target.id === "modalBackdrop") closeModal();
  });
  const cmdTriggerBtn = document.getElementById("cmdTriggerBtn");
  if (cmdTriggerBtn) {
    cmdTriggerBtn.addEventListener("click", () => {
      if (window.LinguaPalette) window.LinguaPalette.open();
    });
  }
  const focusModeBtn = document.getElementById("focusModeBtn");
  if (focusModeBtn) {
    focusModeBtn.addEventListener("click", () => {
      const on = document.body.classList.toggle("focus-mode");
      toast(on ? "เปิดโหมดโฟกัส (ซ่อนเมนูรบกวน)" : "ออกจากโหมดโฟกัสแล้ว");
    });
  }
  window.addEventListener("lm:speak-start", () => {
    const pill = document.getElementById("audioWavePill");
    if (pill) pill.hidden = false;
  });
  window.addEventListener("lm:speak-end", () => {
    const pill = document.getElementById("audioWavePill");
    if (pill) pill.hidden = true;
  });
  window.addEventListener("resize", () => {
    closeMobileSidebar();
  });

  // Global Modal Escape close & Focus Trap (FE-003)
  window.addEventListener("keydown", (e) => {
    const bd = document.getElementById("modalBackdrop");
    if (!bd || bd.hidden) return;
    if (e.key === "Escape") {
      e.preventDefault();
      closeModal();
      return;
    }
    if (e.key === "Tab") {
      const card = document.getElementById("modalCard");
      if (!card) return;
      const focusable = Array.from(
        card.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')
      ).filter((el) => !el.disabled && el.offsetParent !== null);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  // Anki-style Keyboard Shortcuts for Flashcards
  window.addEventListener("keydown", (e) => {
    if (ui.view !== "vocab" || ui.vocabTab !== "cards") return;
    const tag = (e.target && e.target.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    if (!document.getElementById("modalBackdrop").hidden) return;
    const list = getFilteredVocab();
    if (!list.length) return;
    const idx = ui.cardIndex % list.length;
    const w = list[idx];

    if (e.code === "Space" || e.key === "Enter") {
      e.preventDefault();
      ui.cardFlipped = !ui.cardFlipped;
      const cardEl = document.getElementById("flashcardEl");
      if (cardEl) cardEl.classList.toggle("flipped", ui.cardFlipped);
    } else if (["1", "2", "3", "4"].includes(e.key)) {
      const q = parseInt(e.key, 10) - 1;
      Store.rateWord(w.id, q);
      Store.bumpMission("vocab", 1);
      ui.cardIndex = (ui.cardIndex + 1) % list.length;
      ui.cardFlipped = false;
      toast(q === 0 ? "บันทึกไว้ทบทวนซ้ำ (+2 XP)" : "บันทึกความจำแล้ว (+5 XP)", "success");
      render();
    } else if (e.key === "r" || e.key === "R") {
      Speech.speak(w.word, data().speechLang, 0.95);
    } else if (e.key === "ArrowRight") {
      ui.cardIndex = (ui.cardIndex + 1) % list.length;
      ui.cardFlipped = false;
      render();
    } else if (e.key === "ArrowLeft") {
      ui.cardIndex = (ui.cardIndex - 1 + list.length) % list.length;
      ui.cardFlipped = false;
      render();
    }
  });

  // Boot
  render();
  if (window.LinguaAPI) {
    window.LinguaAPI.checkHealth().then(async (health) => {
      if (health && window.LinguaAPI.loggedIn) {
        try {
          const remote = await window.LinguaAPI.fetchState();
          if (remote && (remote.state || remote.relational)) {
            Store.applyRemoteState(remote.state, remote.relational);
          }
        } catch {
          // ignore
        }
      }
      render();
    });
  }
})();
