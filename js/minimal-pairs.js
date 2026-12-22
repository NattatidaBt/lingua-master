/* LinguaMaster Minimal Pairs Lab — High-Accuracy Ear Training for Thai Learners (0 emojis) */
(function () {
  const DATA = {
    en: {
      groups: [
        {
          id: "en-i-iy",
          label: "สระสั้น /ɪ/ vs สระยาว /iː/",
          desc: "ฝึกแยกสระสั้นผ่อนคลายกับสระยาวยิ้มกว้าง (คนไทยมักออกเสียงเป็น อี ยาวเหมือนกัน)",
          pairs: [
            { a: "ship", ipaA: "/ʃɪp/", thA: "เรือ", b: "sheep", ipaB: "/ʃiːp/", thB: "แกะ", tip: "ship สระสั้น ɪ กึ่ง อิ-เอะ ไม่ตึงปาก; sheep สระยาว iː ดึงมุมปากออก" },
            { a: "sit", ipaA: "/sɪt/", thA: "นั่ง", b: "seat", ipaB: "/siːt/", thB: "ที่นั่ง", tip: "sit สั้นและผ่อนคลาย; seat ลากยาวกว่าชัดเจน" },
            { a: "fit", ipaA: "/fɪt/", thA: "พอดี / แข็งแรง", b: "feet", ipaB: "/fiːt/", thB: "เท้าทั้งสองข้าง", tip: "ลองวางมือหน้าคาง: fit ขากรรไกรหย่อนเล็กน้อยกว่า feet" },
            { a: "bit", ipaA: "/bɪt/", thA: "นิดหน่อย", b: "beat", ipaB: "/biːt/", thB: "จังหวะ / เอาชนะ", tip: "bit สระสั้นตัดเร็ว; beat ลากเสียง iː ชัดเจน" },
            { a: "live", ipaA: "/lɪv/", thA: "อาศัยอยู่", b: "leave", ipaB: "/liːv/", thB: "ออกจาก", tip: "ทั้งคู่จบด้วย /v/ ฟันบนแตะริมฝีปากล่างและสั่นเสียง ต่างกันที่ความยาวและความตึงสระ" }
          ]
        },
        {
          id: "en-l-r",
          label: "พยัญชนะ /l/ vs /r/",
          desc: "แยกเสียงปลายลิ้นแตะปุ่มเหงือก (/l/) กับม้วนลิ้นไม่แตะเพดาน (/r/)",
          pairs: [
            { a: "light", ipaA: "/laɪt/", thA: "แสง / เบา", b: "right", ipaB: "/raɪt/", thB: "ขวา / ถูกต้อง", tip: "/l/ ปลายลิ้นแตะหลังฟันบน; /r/ ยกปลายลิ้นม้วนเข้าในโดยไม่แตะเพดาน" },
            { a: "glass", ipaA: "/ɡlæs/", thA: "แก้ว / กระจก", b: "grass", ipaB: "/ɡræs/", thB: "หญ้า", tip: "หลัง /ɡ/ ฟังความนุ่มของ /l/ กับความก้องห่อปากเล็กน้อยของ /r/" },
            { a: "lead", ipaA: "/liːd/", thA: "นำทาง", b: "read", ipaB: "/riːd/", thB: "อ่าน", tip: "read ไม่กระดกลิ้นแบบ ร ไทย ให้ถอยลิ้นลงนิดหนึ่ง" },
            { a: "play", ipaA: "/pleɪ/", thA: "เล่น", b: "pray", ipaB: "/preɪ/", thB: "อธิษฐาน", tip: "ในควบกล้ำ /pl/ ลิ้นแตะเหงือก; /pr/ ม้วนลิ้นพร้อมห่อปากนิดหน่อย" }
          ]
        },
        {
          id: "en-th-s",
          label: "พยัญชนะ /θ/ vs /s/",
          desc: "ฝึกแยกเสียง th ไม่ก้อง (ไม่มีในภาษาไทย) จากเสียง s ปกติ",
          pairs: [
            { a: "thin", ipaA: "/θɪn/", thA: "ผอม / บาง", b: "sin", ipaB: "/sɪn/", thB: "บาป", tip: "thin แตะปลายลิ้นระหว่างฟันแล้วเป่าลมเบา ๆ; sin ลมผ่านซอกฟันปกติ" },
            { a: "think", ipaA: "/θɪŋk/", thA: "คิด", b: "sink", ipaB: "/sɪŋk/", thB: "จม / อ่างล้างจาน", tip: "think เริ่มด้วยลมแผ่วระหว่างลิ้นกับฟัน ไม่ใช่ ซ" },
            { a: "mouth", ipaA: "/maʊθ/", thA: "ปาก", b: "mouse", ipaB: "/maʊs/", thB: "หนู", tip: "mouth ปิดท้ายด้วยลิ้นแตะระหว่างฟัน; mouse เสียง ซ แหลมกว่า" },
            { a: "path", ipaA: "/pæθ/", thA: "เส้นทาง", b: "pass", ipaB: "/pæs/", thB: "ผ่าน", tip: "ฟังเสียงซ่าแหลมของ /s/ เทียบกับเสียงลมทุ้มแผ่วของ /θ/" }
          ]
        },
        {
          id: "en-v-w",
          label: "พยัญชนะ /v/ vs /w/ & /f/",
          desc: "แยกเสียงสั่นฟันแตะริมฝีปาก (/v/) จาก /w/ (ห่อปาก) และ /f/ (ไม่สั่น)",
          pairs: [
            { a: "vest", ipaA: "/vɛst/", thA: "เสื้อกั๊ก", b: "west", ipaB: "/wɛst/", thB: "ทิศตะวันตก", tip: "vest ฟันบนแตะริมฝีปากล่างและสั่นเสียง; west ห่อปากกลมแล้วเปิดออก" },
            { a: "vine", ipaA: "/vaɪn/", thA: "เถาวัลย์", b: "wine", ipaB: "/waɪn/", thB: "ไวน์", tip: "vine รู้สึกถึงการสั่นที่ริมฝีปากล่าง; wine ไม่แตะฟัน" },
            { a: "van", ipaA: "/væn/", thA: "รถตู้", b: "fan", ipaB: "/fæn/", thB: "พัดลม / แฟนคลับ", tip: "วางนิ้วแตะลูกกระเดือก: /v/ เส้นเสียงสั่น; /f/ มีแต่ลม ไม่สั่น" },
            { a: "save", ipaA: "/seɪv/", thA: "บันทึก / ช่วย", b: "safe", ipaB: "/seɪf/", thB: "ปลอดภัย", tip: "ก่อน /v/ สระ /eɪ/ จะยาวกว่าก่อน /f/ เล็กน้อยด้วย" }
          ]
        },
        {
          id: "en-ae-e",
          label: "สระ /æ/ vs /ɛ/",
          desc: "แยกเสียงแอกว้าง (/æ/) กับสระเอะสั้น (/ɛ/) ที่คนไทยฟังสลับบ่อย",
          pairs: [
            { a: "bat", ipaA: "/bæt/", thA: "ค้างคาว / ไม้ตี", b: "bet", ipaB: "/bɛt/", thB: "พนัน", tip: "bat อ้าขากรรไกรกว้างแบบ แอ; bet ปากแคบกว่าแบบ เอะ" },
            { a: "man", ipaA: "/mæn/", thA: "ผู้ชาย", b: "men", ipaB: "/mɛn/", thB: "ผู้ชายหลายคน", tip: "ฟังการเปลี่ยนรูปปากและพินิจว่า man เปิดกว้างกว่า men" },
            { a: "bad", ipaA: "/bæd/", thA: "แย่", b: "bed", ipaB: "/bɛd/", thB: "เตียง", tip: "bad ขากรรไกรลงต่ำสุด; bed กลาง ๆ สั้นกระชับ" },
            { a: "pan", ipaA: "/pæn/", thA: "กระทะ", b: "pen", ipaB: "/pɛn/", thB: "ปากกา", tip: "pan เสียง แอ กว้าง; pen เสียง เอะ สั้น" }
          ]
        }
      ]
    },
    zh: {
      groups: [
        {
          id: "zh-z-zh",
          label: "ลิ้นแบน (z/c/s) vs ม้วนลิ้น (zh/ch/sh)",
          desc: "คู่เสียงที่คนไทยพลาดมากที่สุดในการสอบ HSK และสื่อสารจริง",
          pairs: [
            { a: "四", ipaA: "sì", thA: "สี่ (4)", b: "十", ipaB: "shí", thB: "สิบ (10)", tip: "sì ลิ้นแบนหลังฟัน (เสียง 4 ลง); shí ม้วนลิ้นขึ้น (เสียง 2 ขึ้น)" },
            { a: "资", ipaA: "zī", thA: "ทุน / ทรัพย์สิน", b: "知", ipaB: "zhī", thB: "รู้", tip: "z ปลายลิ้นแตะหลังฟันล่าง; zh ปลายลิ้นยกถอยไปใกล้ปุ่มเหงือก" },
            { a: "次", ipaA: "cì", thA: "ครั้ง", b: "赤", ipaB: "chì", thB: "สีแดง / เปลือย", tip: "ทั้งคู่พ่นลมแรง ต่างกันที่ c ลิ้นแบน ส่วน ch ม้วนลิ้น" },
            { a: "散", ipaA: "sàn", thA: "กระจาย / แยก", b: "山", ipaB: "shān", thB: "ภูเขา", tip: "sàn ลมพุ่งตรงเสียงใส; shān ลมทุ้มกว่าจากลิ้นที่ถอยหลัง" }
          ]
        },
        {
          id: "zh-j-q-x",
          label: "เสียงเพดานแข็ง (j / q / x)",
          desc: "แยกเสียงไม่พ่นลม (j) พ่นลมแรง (q) และเสียงเสียดแทรก (x)",
          pairs: [
            { a: "几", ipaA: "jǐ", thA: "กี่", b: "七", ipaB: "qī", thB: "เจ็ด (7)", tip: "j ไม่พ่นลม (เสียงคล้าย จ); q พ่นลมแรงกว่า (เสียงคล้าย ช+ฮ)" },
            { a: "家", ipaA: "jiā", thA: "บ้าน", b: "恰", ipaB: "qià", thB: "พอดี / เหมาะเจาะ", tip: "ใช้กระดาษถือหน้าปาก: qià กระดาษต้องกระดิกมากกว่า jiā" },
            { a: "酒", ipaA: "jiǔ", thA: "เหล้า", b: "九", ipaB: "jiǔ", thB: "เก้า (9)", altSkip: true },
            { a: "期", ipaA: "qī", thA: "ระยะ / งวด", b: "西", ipaB: "xī", thB: "ทิศตะวันตก", tip: "q เริ่มด้วยการกักลมแล้วปล่อย; x ปล่อยลมต่อเนื่องแบบ ซี-ยิ้ม" },
            { a: "钱", ipaA: "qián", thA: "เงิน", b: "先", ipaB: "xiān", thB: "ก่อน", tip: "ฟังต้นเสียง: q มีแรงปะทุลมสั้น ๆ; x ลื่นไหลต่อเนื่อง" }
          ].filter((p) => !p.altSkip)
        },
        {
          id: "zh-b-p",
          label: "ไม่พ่นลม vs พ่นลม (b/p, d/t)",
          desc: "พินอิน b/d คือเสียงไม่พ่นลม (ป/ต) ส่วน p/t คือเสียงพ่นลมแรง (พ/ท)",
          pairs: [
            { a: "八", ipaA: "bā", thA: "แปด (8)", b: "趴", ipaB: "pā", thB: "หมอบ", tip: "b = ป (ไม่มีลมพุ่งแรง); p = พ (พ่นลมชัดเจน)" },
            { a: "杯", ipaA: "bēi", thA: "แก้ว", b: "陪", ipaB: "péi", thB: "เป็นเพื่อน", tip: "bēi ออกเสียง ป ไม่พ่นลม เสียง 1; péi ออกเสียง พ พ่นลม เสียง 2" },
            { a: "大", ipaA: "dà", thA: "ใหญ่", b: "他", ipaB: "tā", thB: "เขา", tip: "d = ต (ไม่พ่นลม); t = ท (พ่นลม)" },
            { a: "读", ipaA: "dú", thA: "อ่าน", b: "图", ipaB: "tú", thB: "ภาพ / แผนที่", tip: "ทั้งคู่วรรณยุกต์เสียง 2 เหมือนกัน ต่างกันที่แรงพ่นลมต้นพยางค์" }
          ]
        },
        {
          id: "zh-tone-pairs",
          label: "คู่วรรณยุกต์ 2 พยางค์ (Tone Pairs)",
          desc: "ในชีวิตจริงเสียงวรรณยุกต์จะมาเป็นคู่ ฝึกแยกเสียง 2 พยางค์ติดกันแบบ Native",
          pairs: [
            { a: "买菜", ipaA: "mǎi cài", thA: "ซื้อกับข้าว (3-4)", b: "卖菜", ipaB: "mài cài", thB: "ขายกับข้าว (4-4)", tip: "mǎi เสียง 3 ต่ำแล้วลงต่ำก่อนขึ้น cài; mài เสียง 4 ตกเร็วทั้งสองพยางค์" },
            { a: "睡觉", ipaA: "shuì jiào", thA: "นอนหลับ (4-4)", b: "水饺", ipaB: "shuǐ jiǎo", thB: "เกี๊ยวน้ำ (3-3)", tip: "水饺 พูดจริงเปลี่ยนเป็น shuí jiǎo (2-3) ต่างจาก睡觉 (4-4) ชัดเจน" },
            { a: "练习", ipaA: "liàn xí", thA: "ฝึกฝน (4-2)", b: "联系", ipaB: "lián xì", thB: "ติดต่อ (2-4)", tip: "ฟังพยางค์แรก: liàn ตกลง (4) ส่วน lián ไต่ขึ้น (2)" },
            { a: "眼镜", ipaA: "yǎn jìng", thA: "แว่นตา (3-4)", b: "眼睛", ipaB: "yǎn jing", thB: "ดวงตา (3-5)", tip: "眼镜 พยางค์ท้ายลงหนัก (เสียง 4); 眼睛 พยางค์ท้ายสั้นเบา (เสียงเบา)" }
          ]
        },
        {
          id: "zh-n-l",
          label: "นาสิก /n/ vs ข้างลิ้น /l/",
          desc: "แยกเสียงขึ้นจมูก n กับเสียงข้างลิ้น l ให้ชัดเจน",
          pairs: [
            { a: "你", ipaA: "nǐ", thA: "คุณ", b: "里", ipaB: "lǐ", thB: "ข้างใน", tip: "n ลมออกทางจมูก; l ลมออกข้างลิ้น ไม่มีเสียงสั่นในโพรงจมูก" },
            { a: "男", ipaA: "nán", thA: "ผู้ชาย", b: "蓝", ipaB: "lán", thB: "สีน้ำเงิน", tip: "เอานิ้วแตะข้างจมูก: nán จะสั่นชัดกว่า lán" },
            { a: "年", ipaA: "nián", thA: "ปี", b: "连", ipaB: "lián", thB: "เชื่อม / แม้แต่", tip: "ทั้งคู่เสียง 2 เหมือนกัน ต่างเฉพาะพยัญชนะต้น" }
          ]
        }
      ]
    }
  };

  function getGroups(lang) {
    return (DATA[lang] && DATA[lang].groups) || DATA.en.groups;
  }

  function pickQuestion(lang, groupFilter = "all", stats = {}) {
    const groups = getGroups(lang);
    let pool = [];
    if (groupFilter === "weak") {
      // Prioritize groups with lowest accuracy
      const ranked = groups
        .map((g) => {
          const st = stats[g.id] || { correct: 0, total: 0 };
          const acc = st.total > 0 ? st.correct / st.total : 0.99;
          return { g, acc, hasErr: st.total > st.correct };
        })
        .filter((x) => x.hasErr)
        .sort((a, b) => a.acc - b.acc);
      const targetGroups = ranked.length ? ranked.slice(0, 2).map((x) => x.g) : groups;
      targetGroups.forEach((g) => g.pairs.forEach((p) => pool.push({ group: g, pair: p })));
    } else if (groupFilter && groupFilter !== "all") {
      const found = groups.find((g) => g.id === groupFilter);
      if (found) found.pairs.forEach((p) => pool.push({ group: found, pair: p }));
    }
    if (!pool.length) {
      groups.forEach((g) => g.pairs.forEach((p) => pool.push({ group: g, pair: p })));
    }
    const pick = pool[Math.floor(Math.random() * pool.length)];
    const answerSide = Math.random() < 0.5 ? 0 : 1; // 0 = a, 1 = b
    return {
      groupId: pick.group.id,
      groupLabel: pick.group.label,
      pair: pick.pair,
      answerSide,
      targetText: answerSide === 0 ? pick.pair.a : pick.pair.b
    };
  }

  window.LinguaMinimalPairs = { getGroups, pickQuestion };
})();
