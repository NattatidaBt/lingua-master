/* LinguaMaster Phonetics & Tone Sandhi Engine — zero deps, 0 emojis, textbook-accurate */
(function () {
  const ARPABET_TO_IPA = {
    AA: "ɑː", AE: "æ", AH: "ʌ", AO: "ɔː", AW: "aʊ", AY: "aɪ",
    EH: "ɛ", ER: "ɝ", EY: "eɪ", IH: "ɪ", IY: "iː", OW: "oʊ",
    OY: "ɔɪ", UH: "ʊ", UW: "uː",
    B: "b", CH: "tʃ", D: "d", DH: "ð", F: "f", G: "ɡ",
    HH: "h", JH: "dʒ", K: "k", L: "l", M: "m", N: "n",
    NG: "ŋ", P: "p", R: "r", S: "s", SH: "ʃ", T: "t",
    TH: "θ", V: "v", W: "w", Y: "j", Z: "z", ZH: "ʒ"
  };

  const VALID_ONSETS = new Set([
    "p", "t", "k", "b", "d", "g", "f", "v", "th", "dh", "s", "z", "sh", "zh",
    "hh", "m", "n", "l", "r", "w", "y", "ch", "jh",
    "pl", "pr", "bl", "br", "tr", "dr", "kl", "kr", "gl", "gr", "fl", "fr",
    "thr", "shr", "sp", "st", "sk", "sm", "sn", "sl", "sw",
    "spl", "spr", "str", "skr", "kw", "tw", "dw", "gw", "skw"
  ]);

  // Sounds that do not exist natively in Central Thai (flag honestly to prevent bad habits)
  const NON_THAI_SOUNDS = {
    TH: { sym: "/θ/", note: "เสียง th ไม่ก้อง — แตะปลายลิ้นระหว่างฟันแล้วเป่าลมเบา ๆ (ไม่มีในภาษาไทย)" },
    DH: { sym: "/ð/", note: "เสียง th ก้อง — แตะปลายลิ้นระหว่างฟันแล้วสั่นเส้นเสียง" },
    V: { sym: "/v/", note: "เสียง v — ฟันบนแตะริมฝีปากล่างแล้วสั่นเส้นเสียง (ต่างจาก ว หรือ ฟ)" },
    Z: { sym: "/z/", note: "เสียง z — เหมือน ซ แต่ต้องสั่นเส้นเสียงร่วมด้วย" },
    SH: { sym: "/ʃ/", note: "เสียง sh — ห่อปากเล็กน้อย ลิ้นถอยหลังกว่า ซ" },
    ZH: { sym: "/ʒ/", note: "เสียง zh — เหมือน sh แต่สั่นเส้นเสียง (เช่น vision)" },
    JH: { sym: "/dʒ/", note: "เสียง j/dg — กักลมสั้น ๆ แบบ ด+จ แล้วปล่อยเสียงก้อง" },
    R: { sym: "/r/", note: "เสียง r อังกฤษ — ม้วนลิ้นขึ้นไม่แตะเพดานปาก (ไม่กระดกเหมือน ร ไทย)" }
  };

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function isArpabet(raw) {
    const clean = String(raw || "").trim();
    if (!clean || (clean.startsWith("/") && clean.endsWith("/"))) return false;
    const toks = clean.split(/\s+/);
    return toks.length > 0 && toks.every((t) => /^[A-Z]{1,2}[012]?$/.test(t) && Boolean(ARPABET_TO_IPA[t.replace(/[012]$/, "")]));
  }

  function tokToIpa(base, stress) {
    if (base === "AH") return stress === 0 ? "ə" : "ʌ";
    if (base === "ER") return stress === 0 ? "ɚ" : "ɝ";
    return ARPABET_TO_IPA[base] || base.toLowerCase();
  }

  function syllabifyArpabet(raw) {
    if (!isArpabet(raw)) return [];
    const parsed = String(raw).trim().toUpperCase().split(/\s+/).map((t) => {
      const m = t.match(/^([A-Z]+)([012]?)$/);
      return { base: m[1], stress: m[2] === "" ? null : Number(m[2]), raw: t };
    });
    const vowels = [];
    parsed.forEach((p, i) => { if (p.stress !== null) vowels.push(i); });
    if (!vowels.length) {
      return [{ ipa: parsed.map((p) => tokToIpa(p.base, p.stress)).join(""), stress: 0, bases: parsed.map((p) => p.base) }];
    }
    const cuts = [0];
    for (let vi = 0; vi < vowels.length - 1; vi++) {
      const v1 = vowels[vi];
      const v2 = vowels[vi + 1];
      const cluster = [];
      for (let k = v1 + 1; k < v2; k++) cluster.push(parsed[k].base.toLowerCase());
      let splitAt = v2;
      for (let len = Math.min(3, cluster.length); len >= 1; len--) {
        if (VALID_ONSETS.has(cluster.slice(cluster.length - len).join(""))) {
          splitAt = v2 - len;
          break;
        }
      }
      cuts.push(splitAt);
    }
    cuts.push(parsed.length);
    const out = [];
    for (let i = 0; i < cuts.length - 1; i++) {
      const chunk = parsed.slice(cuts[i], cuts[i + 1]);
      const v = chunk.find((p) => p.stress !== null);
      out.push({
        ipa: chunk.map((p) => tokToIpa(p.base, p.stress)).join(""),
        stress: v ? v.stress : 0,
        bases: chunk.map((p) => p.base)
      });
    }
    return out;
  }

  function toIpa(raw) {
    const clean = String(raw || "").trim();
    if (!clean) return "";
    if (!isArpabet(clean)) return clean;
    const sylls = syllabifyArpabet(clean);
    if (!sylls.length) return clean;
    const multi = sylls.length > 1;
    return "/" + sylls.map((s) => (multi && s.stress === 1 ? "ˈ" : multi && s.stress === 2 ? "ˌ" : "") + s.ipa).join("") + "/";
  }

  function getTrickyEnNotes(raw) {
    if (!isArpabet(raw)) return [];
    const seen = new Set();
    const notes = [];
    String(raw).trim().toUpperCase().split(/\s+/).forEach((t) => {
      const base = t.replace(/[012]$/, "");
      if (NON_THAI_SOUNDS[base] && !seen.has(base)) {
        seen.add(base);
        notes.push(NON_THAI_SOUNDS[base]);
      }
    });
    return notes.slice(0, 4);
  }

  // ---------------- Mandarin Chinese Tone Coloring & Sandhi Coach ----------------
  const TONE_MAP = {
    "ā": 1, "ē": 1, "ī": 1, "ō": 1, "ū": 1, "ǖ": 1, "Ā": 1, "Ē": 1, "Ī": 1, "Ō": 1, "Ū": 1, "Ǖ": 1,
    "á": 2, "é": 2, "í": 2, "ó": 2, "ú": 2, "ǘ": 2, "Á": 2, "É": 2, "Í": 2, "Ó": 2, "Ú": 2, "Ǘ": 2,
    "ǎ": 3, "ě": 3, "ǐ": 3, "ǒ": 3, "ǔ": 3, "ǚ": 3, "Ǎ": 3, "Ě": 3, "Ǐ": 3, "Ǒ": 3, "Ǔ": 3, "Ǚ": 3,
    "à": 4, "è": 4, "ì": 4, "ò": 4, "ù": 4, "ǜ": 4, "À": 4, "È": 4, "Ì": 4, "Ò": 4, "Ù": 4, "Ǜ": 4
  };

  const TONE_VARIANTS = {
    a: ["a", "ā", "á", "ǎ", "à", "a"],
    e: ["e", "ē", "é", "ě", "è", "e"],
    i: ["i", "ī", "í", "ǐ", "ì", "i"],
    o: ["o", "ō", "ó", "ǒ", "ò", "o"],
    u: ["u", "ū", "ú", "ǔ", "ù", "u"],
    ü: ["ü", "ǖ", "ǘ", "ǚ", "ǜ", "ü"]
  };

  function stripToneChar(ch) {
    for (const [plain, list] of Object.entries(TONE_VARIANTS)) {
      if (list.includes(ch.toLowerCase())) return plain;
    }
    return ch;
  }

  function detectTone(syl) {
    for (const ch of syl) {
      if (TONE_MAP[ch]) return TONE_MAP[ch];
    }
    return 5;
  }

  function applyTone(syl, targetTone) {
    let base = "";
    for (const ch of syl) {
      base += stripToneChar(ch);
    }
    // Standard pinyin tone placement rule: a/e > o in ou > final vowel
    const low = base.toLowerCase();
    let idx = -1;
    if (low.includes("a")) idx = low.indexOf("a");
    else if (low.includes("e")) idx = low.indexOf("e");
    else if (low.includes("ou")) idx = low.indexOf("o");
    else {
      for (let i = low.length - 1; i >= 0; i--) {
        if ("iuoü".includes(low[i])) { idx = i; break; }
      }
    }
    if (idx === -1) return syl;
    const ch = low[idx];
    const rep = (TONE_VARIANTS[ch] && TONE_VARIANTS[ch][targetTone]) || ch;
    return base.slice(0, idx) + rep + base.slice(idx + 1);
  }

  function splitPinyinSyllables(pinyin) {
    const clean = String(pinyin || "").trim();
    if (!clean) return [];
    // Keep spaces if already space-separated; otherwise split softly on boundaries
    return clean.split(/\s+/).filter(Boolean).map((syl) => ({
      syl,
      tone: detectTone(syl)
    }));
  }

  function renderTonePinyin(pinyin) {
    const parts = splitPinyinSyllables(pinyin);
    if (!parts.length) return "";
    return parts
      .map((p) => `<span class="py-syl tone-${p.tone}" title="เสียง ${p.tone === 5 ? "เบา" : p.tone}">${esc(p.syl)}</span>`)
      .join(" ");
  }

  function analyzeZhSandhi(word, pinyin) {
    const chars = Array.from(String(word || "").replace(/[^\u4e00-\u9fff]/g, ""));
    const parts = splitPinyinSyllables(pinyin);
    if (parts.length < 2 || chars.length !== parts.length) {
      return null;
    }

    const spoken = parts.map((p) => ({ syl: p.syl, tone: p.tone }));
    const rules = [];

    // 1. 不 (bù) before Tone 4 -> bú (Tone 2), including lexicalized 不是 (bú shi / bú shì)
    for (let i = 0; i < chars.length - 1; i++) {
      const nextIsShi = chars[i + 1] === "是" && parts[i + 1].syl.toLowerCase() === "shi";
      if (chars[i] === "不" && parts[i].tone === 4 && (parts[i + 1].tone === 4 || nextIsShi)) {
        spoken[i] = { syl: applyTone(parts[i].syl, 2), tone: 2 };
        rules.push(
          nextIsShi
            ? "กฎ ไม่ (不): ในคำว่า 不是 (แม้พยางค์ 是 จะลดเป็นเสียงเบา) คำว่า 不 ยังคงออกเสียงเป็นเสียง 2 (bú)"
            : "กฎ ไม่ (不): อยู่หน้าเสียง 4 เปลี่ยนจาก bù เป็นเสียง 2 (bú)"
        );
      }
    }

    // 2. 一 (yī) before Tone 4 -> yí (Tone 2); before Tone 1/2/3 -> yì (Tone 4)
    for (let i = 0; i < chars.length - 1; i++) {
      if (chars[i] === "一" && parts[i].tone === 1) {
        const nextTone = parts[i + 1].tone;
        if (nextTone === 4) {
          spoken[i] = { syl: applyTone(parts[i].syl, 2), tone: 2 };
          rules.push("กฎ หนึ่ง (一): อยู่หน้าเสียง 4 เปลี่ยนจาก yī เป็นเสียง 2 (yí)");
        } else if (nextTone >= 1 && nextTone <= 3) {
          spoken[i] = { syl: applyTone(parts[i].syl, 4), tone: 4 };
          rules.push(`กฎ หนึ่ง (一): อยู่หน้าเสียง ${nextTone} เปลี่ยนจาก yī เป็นเสียง 4 (yì)`);
        }
      }
    }

    // 3. Consecutive 3rd tones (3+3 -> 2+3)
    for (let i = 0; i < spoken.length - 1; i++) {
      if (spoken[i].tone === 3 && spoken[i + 1].tone === 3) {
        spoken[i] = { syl: applyTone(spoken[i].syl, 2), tone: 2 };
        if (!rules.some((r) => r.startsWith("กฎเสียง 3"))) {
          rules.push("กฎเสียง 3 ชนเสียง 3: พยางค์หน้ายกเป็นเสียง 2 ในการพูดจริง (รูปเขียนยังคงเสียง 3)");
        }
      }
    }

    if (!rules.length) return null;
    return {
      citationHtml: parts.map((p) => `<span class="py-syl tone-${p.tone}">${esc(p.syl)}</span>`).join(" "),
      spokenHtml: spoken.map((p) => `<span class="py-syl tone-${p.tone}">${esc(p.syl)}</span>`).join(" "),
      spokenPlain: spoken.map((p) => p.syl).join(" "),
      rules
    };
  }

  function renderToneLegend() {
    return `
      <div class="tone-legend" aria-label="รหัสสีวรรณยุกต์">
        <span class="tone-dot tone-1">1 สูง</span>
        <span class="tone-dot tone-2">2 ขึ้น</span>
        <span class="tone-dot tone-3">3 ลง-ขึ้น</span>
        <span class="tone-dot tone-4">4 ลง</span>
        <span class="tone-dot tone-5">5 เบา</span>
      </div>
    `;
  }

  window.LinguaPhonetics = {
    isArpabet,
    toIpa,
    syllabifyArpabet,
    getTrickyEnNotes,
    renderTonePinyin,
    analyzeZhSandhi,
    renderToneLegend
  };
})();
