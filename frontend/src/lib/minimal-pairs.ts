import type { Lang, MinimalPairGroup, MinimalPairItem } from "@/types/linguamaster";

export const MINIMAL_PAIR_GROUPS: Record<Lang, MinimalPairGroup[]> = {
  en: [
    {
      id: "en-i-iy",
      label: "สระสั้น /ɪ/ vs สระยาว /iː/",
      desc: "ฝึกแยกสระสั้นผ่อนคลายกับสระยาวยิ้มกว้าง",
      pairs: [
        { a: "ship", ipaA: "/ʃɪp/", thA: "เรือ", b: "sheep", ipaB: "/ʃiːp/", thB: "แกะ", tip: "ship สระสั้น ɪ ผ่อนคลาย; sheep สระยาว iː ดึงมุมปากออก" },
        { a: "sit", ipaA: "/sɪt/", thA: "นั่ง", b: "seat", ipaB: "/siːt/", thB: "ที่นั่ง", tip: "sit สั้นและผ่อนคลาย; seat ลากยาวกว่าชัดเจน" },
        { a: "live", ipaA: "/lɪv/", thA: "อาศัยอยู่", b: "leave", ipaB: "/liːv/", thB: "ออกจาก", tip: "ทั้งคู่จบด้วย /v/ ต่างกันที่ความยาวและความตึงสระ" },
        { a: "bit", ipaA: "/bɪt/", thA: "นิดหน่อย", b: "beat", ipaB: "/biːt/", thB: "จังหวะ / เอาชนะ", tip: "bit ตัดสั้นเร็ว; beat ลาก iː ชัดเจน" },
      ],
    },
    {
      id: "en-l-r",
      label: "พยัญชนะ /l/ vs /r/",
      desc: "แยกปลายลิ้นแตะปุ่มเหงือก (/l/) กับม้วนลิ้นไม่แตะเพดาน (/r/)",
      pairs: [
        { a: "light", ipaA: "/laɪt/", thA: "แสง / เบา", b: "right", ipaB: "/raɪt/", thB: "ขวา / ถูกต้อง", tip: "/l/ ปลายลิ้นแตะหลังฟันบน; /r/ ม้วนลิ้นเข้าในไม่แตะเพดาน" },
        { a: "glass", ipaA: "/ɡlæs/", thA: "แก้ว / กระจก", b: "grass", ipaB: "/ɡræs/", thB: "หญ้า", tip: "หลัง /ɡ/ ฟังความนุ่มของ /l/ กับความทุ้มของ /r/" },
        { a: "play", ipaA: "/pleɪ/", thA: "เล่น", b: "pray", ipaB: "/preɪ/", thB: "อธิษฐาน", tip: "/pl/ ลิ้นแตะเหงือก; /pr/ ม้วนลิ้นพร้อมห่อปากนิดหน่อย" },
      ],
    },
    {
      id: "en-th-s",
      label: "พยัญชนะ /θ/ vs /s/",
      desc: "แยกเสียง th ไม่ก้อง (ไม่มีในภาษาไทย) จากเสียง s ปกติ",
      pairs: [
        { a: "thin", ipaA: "/θɪn/", thA: "ผอม / บาง", b: "sin", ipaB: "/sɪn/", thB: "บาป", tip: "thin แตะปลายลิ้นระหว่างฟันแล้วเป่าลมเบา ๆ" },
        { a: "think", ipaA: "/θɪŋk/", thA: "คิด", b: "sink", ipaB: "/sɪŋk/", thB: "จม / อ่างล้างจาน", tip: "think เริ่มด้วยลมแผ่วระหว่างลิ้นกับฟัน ไม่ใช่ ซ" },
        { a: "mouth", ipaA: "/maʊθ/", thA: "ปาก", b: "mouse", ipaB: "/maʊs/", thB: "หนู", tip: "mouth ปิดท้ายด้วยลิ้นแตะระหว่างฟัน; mouse เสียง ซ แหลมกว่า" },
      ],
    },
    {
      id: "en-v-w",
      label: "พยัญชนะ /v/ vs /w/ & /f/",
      desc: "แยกเสียงฟันแตะริมฝีปากและสั่น (/v/) จาก /w/ และ /f/",
      pairs: [
        { a: "vest", ipaA: "/vɛst/", thA: "เสื้อกั๊ก", b: "west", ipaB: "/wɛst/", thB: "ทิศตะวันตก", tip: "vest ฟันบนแตะริมฝีปากล่างและสั่นเสียง; west ห่อปากกลม" },
        { a: "van", ipaA: "/væn/", thA: "รถตู้", b: "fan", ipaB: "/fæn/", thB: "พัดลม / แฟนคลับ", tip: "/v/ เส้นเสียงสั่น; /f/ มีแต่ลม ไม่สั่น" },
        { a: "save", ipaA: "/seɪv/", thA: "บันทึก / ช่วย", b: "safe", ipaB: "/seɪf/", thB: "ปลอดภัย", tip: "ก่อน /v/ สระ /eɪ/ จะยาวกว่าก่อน /f/ เล็กน้อย" },
      ],
    },
    {
      id: "en-ae-e",
      label: "สระ /æ/ vs /ɛ/",
      desc: "แยกสระแอกว้าง (/æ/) กับสระเอะสั้น (/ɛ/)",
      pairs: [
        { a: "bat", ipaA: "/bæt/", thA: "ค้างคาว / ไม้ตี", b: "bet", ipaB: "/bɛt/", thB: "พนัน", tip: "bat อ้าขากรรไกรกว้างแบบ แอ; bet ปากแคบกว่าแบบ เอะ" },
        { a: "bad", ipaA: "/bæd/", thA: "แย่", b: "bed", ipaB: "/bɛd/", thB: "เตียง", tip: "bad ขากรรไกรลงต่ำสุด; bed กลาง ๆ สั้นกระชับ" },
        { a: "pan", ipaA: "/pæn/", thA: "กระทะ", b: "pen", ipaB: "/pɛn/", thB: "ปากกา", tip: "pan เสียง แอ กว้าง; pen เสียง เอะ สั้น" },
      ],
    },
  ],
  zh: [
    {
      id: "zh-z-zh",
      label: "ลิ้นแบน (z/c/s) vs ม้วนลิ้น (zh/ch/sh)",
      desc: "คู่เสียงที่คนไทยพลาดมากที่สุดในการสอบ HSK",
      pairs: [
        { a: "四", ipaA: "sì", thA: "สี่ (4)", b: "十", ipaB: "shí", thB: "สิบ (10)", tip: "sì ลิ้นแบนหลังฟัน (เสียง 4); shí ม้วนลิ้นขึ้น (เสียง 2)" },
        { a: "资", ipaA: "zī", thA: "ทุน / ทรัพย์สิน", b: "知", ipaB: "zhī", thB: "รู้", tip: "z ปลายลิ้นแตะหลังฟันล่าง; zh ปลายลิ้นยกถอยไปใกล้ปุ่มเหงือก" },
        { a: "散", ipaA: "sàn", thA: "กระจาย", b: "山", ipaB: "shān", thB: "ภูเขา", tip: "sàn ลมพุ่งตรงเสียงใส; shān ลมทุ้มกว่าจากลิ้นถอยหลัง" },
      ],
    },
    {
      id: "zh-j-q-x",
      label: "เสียงเพดานแข็ง (j / q / x)",
      desc: "แยกเสียงไม่พ่นลม (j) พ่นลมแรง (q) และเสียดแทรก (x)",
      pairs: [
        { a: "几", ipaA: "jǐ", thA: "กี่", b: "七", ipaB: "qī", thB: "เจ็ด (7)", tip: "j ไม่พ่นลม; q พ่นลมแรงกว่าชัดเจน" },
        { a: "期", ipaA: "qī", thA: "ระยะ / งวด", b: "西", ipaB: "xī", thB: "ทิศตะวันตก", tip: "q กักลมแล้วปล่อย; x ปล่อยลมต่อเนื่องแบบ ซี-ยิ้ม" },
        { a: "钱", ipaA: "qián", thA: "เงิน", b: "先", ipaB: "xiān", thB: "ก่อน", tip: "q มีแรงปะทุลมสั้น ๆ; x ลื่นไหลต่อเนื่อง" },
      ],
    },
    {
      id: "zh-b-p",
      label: "ไม่พ่นลม vs พ่นลม (b/p, d/t)",
      desc: "b/d คือไม่พ่นลม (ป/ต) ส่วน p/t คือพ่นลมแรง (พ/ท)",
      pairs: [
        { a: "八", ipaA: "bā", thA: "แปด (8)", b: "趴", ipaB: "pā", thB: "หมอบ", tip: "b = ป (ไม่พ่นลม); p = พ (พ่นลมชัดเจน)" },
        { a: "大", ipaA: "dà", thA: "ใหญ่", b: "他", ipaB: "tā", thB: "เขา", tip: "d = ต (ไม่พ่นลม); t = ท (พ่นลม)" },
        { a: "读", ipaA: "dú", thA: "อ่าน", b: "图", ipaB: "tú", thB: "ภาพ / แผนที่", tip: "ทั้งคู่เสียง 2 เหมือนกัน ต่างกันที่แรงพ่นลมต้นพยางค์" },
      ],
    },
    {
      id: "zh-tone-pairs",
      label: "คู่วรรณยุกต์ 2 พยางค์ (Tone Pairs)",
      desc: "ฝึกแยกเสียงวรรณยุกต์ 2 พยางค์ติดกันแบบ Native",
      pairs: [
        { a: "买菜", ipaA: "mǎi cài", thA: "ซื้อกับข้าว (3-4)", b: "卖菜", ipaB: "mài cài", thB: "ขายกับข้าว (4-4)", tip: "mǎi ลงต่ำก่อนขึ้น cài; mài ตกเร็วทั้งคู่" },
        { a: "睡觉", ipaA: "shuì jiào", thA: "นอนหลับ (4-4)", b: "水饺", ipaB: "shuǐ jiǎo", thB: "เกี๊ยวน้ำ (3-3 → 2-3)", tip: "水饺 พูดจริงเปลี่ยนเป็น shuí jiǎo ต่างจาก睡觉 ชัดเจน" },
        { a: "眼镜", ipaA: "yǎn jìng", thA: "แว่นตา (3-4)", b: "眼睛", ipaB: "yǎn jing", thB: "ดวงตา (3-5)", tip: "眼镜 พยางค์ท้ายลงหนัก (เสียง 4); 眼睛 ท้ายสั้นเบา" },
      ],
    },
    {
      id: "zh-n-l",
      label: "นาสิก /n/ vs ข้างลิ้น /l/",
      desc: "แยกเสียงขึ้นจมูก n กับข้างลิ้น l",
      pairs: [
        { a: "你", ipaA: "nǐ", thA: "คุณ", b: "里", ipaB: "lǐ", thB: "ข้างใน", tip: "n ลมออกจมูก; l ลมออกข้างลิ้น" },
        { a: "男", ipaA: "nán", thA: "ผู้ชาย", b: "蓝", ipaB: "lán", thB: "สีน้ำเงิน", tip: "แตะข้างจมูก: nán สั่นชัดกว่า lán" },
      ],
    },
  ],
};

export interface MinimalPairQuestion {
  groupId: string;
  groupLabel: string;
  pair: MinimalPairItem;
  answerSide: 0 | 1;
  targetText: string;
}

export type MinimalPairStats = Record<string, { correct: number; total: number }>;

export function pickMinimalPairQuestion(
  lang: Lang,
  groupFilter: string,
  stats: MinimalPairStats
): MinimalPairQuestion {
  const groups = MINIMAL_PAIR_GROUPS[lang];
  let pool: { group: MinimalPairGroup; pair: MinimalPairItem }[] = [];

  if (groupFilter === "weak") {
    const weak = groups
      .map((g) => {
        const s = stats[g.id] ?? { correct: 0, total: 0 };
        const acc = s.total > 0 ? s.correct / s.total : 1;
        return { g, acc, hasErr: s.total > s.correct };
      })
      .filter((x) => x.hasErr)
      .sort((a, b) => a.acc - b.acc);
    const chosen = weak.length ? weak.slice(0, 2).map((x) => x.g) : groups;
    chosen.forEach((g) => g.pairs.forEach((p) => pool.push({ group: g, pair: p })));
  } else if (groupFilter !== "all") {
    const found = groups.find((g) => g.id === groupFilter);
    if (found) found.pairs.forEach((p) => pool.push({ group: found, pair: p }));
  }

  if (pool.length === 0) {
    groups.forEach((g) => g.pairs.forEach((p) => pool.push({ group: g, pair: p })));
  }

  const pick = pool[Math.floor(Math.random() * pool.length)];
  const answerSide: 0 | 1 = Math.random() < 0.5 ? 0 : 1;
  return {
    groupId: pick.group.id,
    groupLabel: pick.group.label,
    pair: pick.pair,
    answerSide,
    targetText: answerSide === 0 ? pick.pair.a : pick.pair.b,
  };
}
