/* LinguaMaster Command Palette (Ctrl+K / Cmd+K) — Linear/Raycast style, 0 emojis */
(function () {
  let backdrop = null;
  let inputEl = null;
  let listEl = null;
  let items = [];
  let activeIdx = 0;
  let searchTimer = null;
  let lastFocus = null;

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function baseCommands() {
    const isZh = document.body.classList.contains("theme-zh");
    const cmds = [
      { group: "คำสั่งด่วน", label: "เริ่มรอบฝึกประจำวัน (5 นาที)", hint: "Daily Session", action: () => { const b = document.getElementById("startDailySessionBtn"); if (b) b.click(); else clickNav("dashboard"); } },
      { group: "คำสั่งด่วน", label: isZh ? "สลับเป็นภาษาอังกฤษ (English)" : "สลับเป็นภาษาจีน (中文)", hint: "Language", action: () => document.getElementById(isZh ? "langBtnEn" : "langBtnZh")?.click() },
      { group: "คำสั่งด่วน", label: "สลับโหมดสว่าง / มืด (Light / Dark)", hint: "Theme", action: () => document.getElementById("themeToggle")?.click() },
      { group: "คำสั่งด่วน", label: "เปิด / ปิดโหมดโฟกัส (Focus Mode)", hint: "Zen", action: () => document.getElementById("focusModeBtn")?.click() },
      { group: "คำสั่งด่วน", label: "เปิด / ปิดเสียงเอฟเฟกต์", hint: "Audio", action: () => document.getElementById("sfxToggle")?.click() },
      { group: "นำทาง", label: "หน้าหลัก (Dashboard)", hint: "View", action: () => clickNav("dashboard") },
      { group: "นำทาง", label: "เส้นทางบทเรียน (Unit 1–10)", hint: "Course", action: () => clickNav("course") },
      { group: "นำทาง", label: "อาร์เคด & ด่านไม่จำกัด (Speed Match / Ramp-Up)", hint: "Arcade", action: () => clickNav("arcade") },
      { group: "นำทาง", label: "คำศัพท์ & Flashcards (SRS)", hint: "Vocab", action: () => clickNav("vocab") },
      { group: "นำทาง", label: "การฟัง & Dictation", hint: "Listening", action: () => clickNav("listening") },
      { group: "นำทาง", label: "การพูด & ออกเสียง", hint: "Speaking", action: () => clickNav("speaking") },
      { group: "นำทาง", label: "บทสนทนาจำลอง (Roleplay)", hint: "Roleplay", action: () => clickNav("roleplay") },
      { group: "นำทาง", label: "การอ่าน & วางบทความเอง (Reader)", hint: "Reading", action: () => clickNav("reading") },
      { group: "นำทาง", label: "เขียน, ไวยากรณ์ & เติมคำ Cloze", hint: "Writing", action: () => clickNav("writing") },
      { group: "นำทาง", label: "จำลองสอบ & คลังข้อที่พลาด", hint: "Exam", action: () => clickNav("exam") }
    ];
    return cmds;
  }

  function clickNav(view) {
    const btn = document.querySelector(`.nav-item[data-view="${view}"]`) || document.querySelector(`.bnav-item[data-view="${view}"]`);
    if (btn) btn.click();
  }

  function ensureDom() {
    if (backdrop) return;
    backdrop = document.createElement("div");
    backdrop.id = "cmdPaletteBackdrop";
    backdrop.className = "cmd-backdrop";
    backdrop.hidden = true;
    backdrop.innerHTML = `
      <div class="cmd-dialog" role="dialog" aria-modal="true" aria-label="ค้นหาและคำสั่งด่วน">
        <div class="cmd-input-wrap">
          <svg class="cmd-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
          <input type="text" id="cmdInput" class="cmd-input" placeholder="พิมพ์คำศัพท์ (ไทย/จีน/พินอิน/อังกฤษ) หรือคำสั่ง..." autocomplete="off" />
          <kbd class="cmd-esc">ESC</kbd>
        </div>
        <div class="cmd-list" id="cmdList" role="listbox"></div>
        <div class="cmd-footer">
          <span><kbd>↑</kbd><kbd>↓</kbd> เลือก</span>
          <span><kbd>Enter</kbd> เปิด</span>
          <span><kbd>Esc</kbd> ปิด</span>
        </div>
      </div>
    `;
    document.body.appendChild(backdrop);
    inputEl = backdrop.querySelector("#cmdInput");
    listEl = backdrop.querySelector("#cmdList");

    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) close();
    });
    inputEl.addEventListener("input", () => onQuery(inputEl.value));
    inputEl.addEventListener("keydown", onKey);
  }

  function renderList(list) {
    items = list;
    activeIdx = Math.min(activeIdx, Math.max(0, items.length - 1));
    if (!items.length) {
      listEl.innerHTML = `<div class="cmd-empty">ไม่พบคำสั่งหรือคำศัพท์ที่ตรงกัน</div>`;
      return;
    }
    let lastGroup = "";
    listEl.innerHTML = items.map((it, i) => {
      const hdr = it.group !== lastGroup ? `<div class="cmd-group">${esc(it.group)}</div>` : "";
      lastGroup = it.group;
      return `${hdr}<button type="button" class="cmd-item ${i === activeIdx ? "is-active" : ""}" data-cmd-idx="${i}" role="option" aria-selected="${i === activeIdx}">
        <span class="cmd-item-main">
          <span class="${it.isZh ? "zh-serif" : ""}">${esc(it.label)}</span>
          ${it.sub ? `<small class="cmd-item-sub">${esc(it.sub)}</small>` : ""}
        </span>
        <span class="cmd-item-hint">${esc(it.hint || "")}</span>
      </button>`;
    }).join("");

    listEl.querySelectorAll("[data-cmd-idx]").forEach((btn) => {
      btn.addEventListener("mouseenter", () => {
        activeIdx = parseInt(btn.dataset.cmdIdx, 10);
        updateActiveHighlight();
      });
      btn.addEventListener("click", () => execute(parseInt(btn.dataset.cmdIdx, 10)));
    });
  }

  function updateActiveHighlight() {
    listEl.querySelectorAll(".cmd-item").forEach((el, i) => {
      const active = i === activeIdx;
      el.classList.toggle("is-active", active);
      el.setAttribute("aria-selected", active ? "true" : "false");
      if (active) el.scrollIntoView({ block: "nearest" });
    });
  }

  function onQuery(raw) {
    const q = (raw || "").trim().toLowerCase();
    const filtered = baseCommands().filter((c) => !q || c.label.toLowerCase().includes(q) || (c.hint || "").toLowerCase().includes(q));
    activeIdx = 0;
    renderList(filtered);

    clearTimeout(searchTimer);
    if (!q || q.length < 1 || !window.LinguaAPI || !window.LinguaAPI.online) return;

    searchTimer = setTimeout(async () => {
      const lang = document.body.classList.contains("theme-zh") ? "zh" : "en";
      try {
        const res = await window.LinguaAPI.searchDictionary(lang, raw.trim(), 1, 6);
        const dictItems = (res && res.items ? res.items : []).map((w) => {
          const dispPh = w.phonetic
            ? (lang === "en" && window.LinguaPhonetics ? window.LinguaPhonetics.toIpa(w.phonetic) : w.phonetic)
            : "";
          return {
            group: `พจนานุกรม (${lang === "zh" ? "จีน–ไทย" : "อังกฤษ"})`,
            label: `${w.word}${dispPh ? `  ${dispPh}` : ""}`,
            sub: w.meaning_th ? `${w.meaning_th} · ${w.meaning}` : w.meaning,
            hint: "วิเคราะห์เสียง",
            isZh: lang === "zh",
            action: () => {
              if (window.LinguaSpeech) window.LinguaSpeech.speak(w.word, lang === "zh" ? "zh-CN" : "en-US", 0.92);
              if (typeof window.LinguaInspectWord === "function") {
                window.LinguaInspectWord(lang, w.word, w);
              }
            }
          };
        });
        if (inputEl.value.trim().toLowerCase() === q) {
          renderList([...filtered.slice(0, 5), ...dictItems]);
        }
      } catch {
        // silent
      }
    }, 180);
  }

  function execute(idx) {
    const item = items[idx];
    if (!item) return;
    close();
    item.action();
  }

  function onKey(e) {
    if (e.key === "Escape") {
      e.preventDefault();
      close();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      activeIdx = (activeIdx + 1) % Math.max(1, items.length);
      updateActiveHighlight();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      activeIdx = (activeIdx - 1 + Math.max(1, items.length)) % Math.max(1, items.length);
      updateActiveHighlight();
    } else if (e.key === "Enter") {
      e.preventDefault();
      execute(activeIdx);
    }
  }

  function open() {
    ensureDom();
    lastFocus = document.activeElement;
    backdrop.hidden = false;
    inputEl.value = "";
    activeIdx = 0;
    renderList(baseCommands());
    setTimeout(() => inputEl.focus(), 10);
  }

  function close() {
    if (!backdrop || backdrop.hidden) return;
    backdrop.hidden = true;
    clearTimeout(searchTimer);
    if (lastFocus && typeof lastFocus.focus === "function") {
      try { lastFocus.focus(); } catch {}
    }
  }

  window.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (backdrop && !backdrop.hidden) close();
      else open();
    }
  });

  window.LinguaPalette = { open, close };
})();
