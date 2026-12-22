window.LinguaData = window.LinguaData || {};

window.LinguaData.zh = {
  code: "zh",
  name: "ภาษาจีนกลาง (中文)",
  shortName: "จีน",
  speechLang: "zh-CN",
  examName: "Mini HSK Prep",
  levelSystem: "HSK",
  heroTitle: "ฝึกภาษาจีนครบทั้งพินอิน วรรณยุกต์ การสื่อสาร และเตรียมสอบ HSK",
  heroDesc: "เน้นออกเสียงถูก 4 เสียง + เสียงเบา ฟัง-พูดบทสนทนาจริง จำคำศัพท์จีนกลางด้วย Flashcards SRS อ่านคลิกดูความหมาย และจำลองสอบ HSK",

  tones: [
    { mark: "ā", name: "เสียง 1 (สูงเรียบ)", desc: "โทนสูงสม่ำเสมอ เช่น mā (แม่)", ex: "妈 mā" },
    { mark: "á", name: "เสียง 2 (ไต่ขึ้น)", desc: "เหมือนเสียงถาม เช่น má (ป่าน)", ex: "麻 má" },
    { mark: "ǎ", name: "เสียง 3 (ลง-ขึ้น)", desc: "ต่ำแล้วตวัดขึ้น เช่น mǎ (ม้า)", ex: "马 mǎ" },
    { mark: "à", name: "เสียง 4 (ตกสั้น)", desc: "ลงเร็วหนักแน่น เช่น mà (ดุ)", ex: "骂 mà" },
    { mark: "a", name: "เสียงเบา (轻声)", desc: "สั้นและเบา เช่น ma (ไหม)", ex: "吗 ma" }
  ],

  vocab: [
    { id: "zh-1", word: "你好", phonetic: "nǐ hǎo", pos: "ทักทาย", meaning: "สวัสดี", meaningEn: "hello; hi", category: "HSK 1 พื้นฐาน", level: "HSK 1", example: "你好！很高兴认识你。", exampleTh: "สวัสดี! ยินดีที่ได้รู้จักคุณ (Nǐ hǎo! Hěn gāoxìng rènshi nǐ.)" },
    { id: "zh-2", word: "谢谢", phonetic: "xiè xie", pos: "กริยา", meaning: "ขอบคุณ", meaningEn: "to thank; thanks", category: "HSK 1 พื้นฐาน", level: "HSK 1", example: "谢谢你的帮助！", exampleTh: "ขอบคุณสำหรับความช่วยเหลือของคุณ (Xièxie nǐ de bāngzhù!)" },
    { id: "zh-3", word: "准备", phonetic: "zhǔn bèi", pos: "กริยา", meaning: "เตรียมตัว / เตรียมพร้อม", meaningEn: "to prepare; to get ready", category: "HSK 2–3 สื่อสาร", level: "HSK 2", example: "我正在准备明天的会议。", exampleTh: "ฉันกำลังเตรียมตัวสำหรับการประชุมพรุ่งนี้" },
    { id: "zh-4", word: "方便", phonetic: "fāng biàn", pos: "คุณศัพท์", meaning: "สะดวก", meaningEn: "convenient", category: "HSK 2–3 สื่อสาร", level: "HSK 3", example: "你下午方便打电话吗？", exampleTh: "บ่ายนี้คุณสะดวกคุยโทรศัพท์ไหม?" },
    { id: "zh-5", word: "推荐", phonetic: "tuī jiàn", pos: "กริยา", meaning: "แนะนำ", meaningEn: "to recommend", category: "HSK 2–3 สื่อสาร", level: "HSK 4", example: "你能推荐一家好吃的餐厅吗？", exampleTh: "คุณช่วยแนะนำร้านอาหารอร่อย ๆ สักร้านได้ไหม?" },
    { id: "zh-6", word: "习惯", phonetic: "xí guàn", pos: "นาม/กริยา", meaning: "ความเคยชิน / คุ้นเคย", meaningEn: "habit; to be used to", category: "HSK 2–3 สื่อสาร", level: "HSK 3", example: "我已经习惯早起了。", exampleTh: "ฉันชินกับการตื่นเช้าแล้ว" },
    { id: "zh-7", word: "影响", phonetic: "yǐng xiǎng", pos: "นาม/กริยา", meaning: "ผลกระทบ / ส่งผลต่อ", meaningEn: "influence; effect; to affect", category: "HSK 3–4 เตรียมสอบ", level: "HSK 3", example: "睡眠对健康有很大的影响。", exampleTh: "การนอนหลับมีผลกระทบอย่างมากต่อสุขภาพ" },
    { id: "zh-8", word: "解决", phonetic: "jiě jué", pos: "กริยา", meaning: "แก้ไข (ปัญหา)", meaningEn: "to solve; to resolve", category: "HSK 3–4 เตรียมสอบ", level: "HSK 3", example: "我们一定能解决这个问题。", exampleTh: "พวกเราต้องแก้ไขปัญหานี้ได้แน่นอน" },
    { id: "zh-9", word: "安排", phonetic: "ān pái", pos: "กริยา/นาม", meaning: "จัดแจง / วางตาราง", meaningEn: "to arrange; plan; schedule", category: "HSK 3–4 เตรียมสอบ", level: "HSK 4", example: "请安排一下下周的行程。", exampleTh: "กรุณาจัดตารางการเดินทางสัปดาห์หน้าให้หน่อย" },
    { id: "zh-10", word: "效率", phonetic: "xiào lǜ", pos: "นาม", meaning: "ประสิทธิภาพ", meaningEn: "efficiency", category: "HSK 3–4 เตรียมสอบ", level: "HSK 4", example: "合理安排时间能提高学习效率。", exampleTh: "การจัดสรรเวลาอย่างเหมาะสมช่วยเพิ่มประสิทธิภาพการเรียน" },
    { id: "zh-11", word: "菜单", phonetic: "cài dān", pos: "นาม", meaning: "เมนูอาหาร", meaningEn: "menu", category: "HSK 1 พื้นฐาน", level: "HSK 2", example: "服务员，请给我菜单。", exampleTh: "พนักงานครับ ขอเมนูหน่อยครับ" },
    { id: "zh-12", word: "多少钱", phonetic: "duō shao qián", pos: "คำถาม", meaning: "ราคาเท่าไหร่", meaningEn: "how much (money)?", category: "HSK 1 พื้นฐาน", level: "HSK 1", example: "这杯咖啡多少钱？", exampleTh: "กาแฟแก้วนี้ราคาเท่าไหร่?" }
  ],

  listening: [
    {
      id: "zh-lis-1",
      title: "สั่งอาหารและเครื่องดื่ม (HSK 2–3)",
      level: "HSK 2",
      category: "ชีวิตประจำวัน",
      lines: [
        { speaker: "服务员", text: "你好，请问你想喝点儿什么？", pinyin: "Nǐ hǎo, qǐngwèn nǐ xiǎng hē diǎnr shénme?" },
        { speaker: "客人", text: "我要一杯冰拿铁，少糖，谢谢。", pinyin: "Wǒ yào yì bēi bīng nátiě, shǎo táng, xièxie." },
        { speaker: "服务员", text: "好的，一共二十五块钱，请稍等。", pinyin: "Hǎo de, yígòng èrshíwǔ kuài qián, qǐng shāo děng." }
      ],
      questions: [
        {
          q: "ลูกค้าสั่งเครื่องดื่มอะไร?",
          options: ["ชาร้อน", "ลาเต้เย็นหวานน้อย", "น้ำส้ม", "กาแฟดำไม่ใส่น้ำตาล"],
          answer: 1,
          explain: "客人 พูดว่า 一杯冰拿铁，少糖 (ลาเต้เย็น 1 แก้ว หวานน้อย)"
        },
        {
          q: "ราคารวมทั้งหมดกี่หยวน?",
          options: ["15 หยวน", "20 หยวน", "25 หยวน", "35 หยวน"],
          answer: 2,
          explain: "服务员 บอกว่า 一共二十五块钱 (ทั้งหมด 25 หยวน)"
        }
      ]
    },
    {
      id: "zh-lis-2",
      title: "นัดเวลาประชุม (HSK 3)",
      level: "HSK 3",
      category: "ทำงาน & HSK",
      lines: [
        { speaker: "小王", text: "小李，明天的会议改到下午三点了。", pinyin: "Xiǎo Lǐ, míngtiān de huìyì gǎi dào xiàwǔ sān diǎn le." },
        { speaker: "小李", text: "知道了。那我需要提前准备什么材料吗？", pinyin: "Zhīdào le. Nà wǒ xūyào tíqián zhǔnbèi shénme cáiliào ma?" },
        { speaker: "小王", text: "请把上周的报告打印十份带过去。", pinyin: "Qǐng bǎ shàngzhōu de bàogào dǎyìn shí fèn dài guòqù." }
      ],
      questions: [
        {
          q: "การประชุมวันพรุ่งนี้เปลี่ยนไปเป็นเวลากี่โมง?",
          options: ["เช้า 9 โมง", "เที่ยง", "บ่าย 3 โมง", "เย็น 5 โมง"],
          answer: 2,
          explain: "改到下午三点了 = เปลี่ยนเป็นบ่าย 3 โมงแล้ว"
        },
        {
          q: "小李 ต้องเตรียมรายงานกี่ชุด?",
          options: ["5 ชุด", "10 ชุด", "15 ชุด", "20 ชุด"],
          answer: 1,
          explain: "打印十份 = พิมพ์ 10 ชุด"
        }
      ]
    }
  ],

  speaking: [
    { id: "zh-spk-1", text: "请说慢一点儿，谢谢。", pinyin: "Qǐng shuō màn yìdiǎnr, xièxie.", meaning: "กรุณาพูดช้าลงหน่อยครับ/ค่ะ ขอบคุณ", context: "ใช้เมื่อฟังไม่ทัน", tip: "慢 (màn) เสียง 4 ลงชัดเจน และ 一点儿 ออกเสียงรัวท้ายเบา ๆ" },
    { id: "zh-spk-2", text: "这个多少钱？可以便宜一点儿吗？", pinyin: "Zhège duōshao qián? Kěyǐ piányi yìdiǎnr ma?", meaning: "อันนี้ราคาเท่าไหร่? ลดหน่อยได้ไหม?", context: "ช้อปปิ้ง", tip: "便宜 อ่านว่า piányi (เสียง 2 + เสียงเบา)" },
    { id: "zh-spk-3", text: "不好意思，我来晚了。", pinyin: "Bù hǎoyìsi, wǒ lái wǎn le.", meaning: "ขอโทษด้วย ฉันมาสายแล้ว", context: "สื่อสารทั่วไป", tip: "ไม่ (不) เมื่ออยู่หน้าเสียง 3 จะอ่านเสียง 4 (bù)" },
    { id: "zh-spk-4", text: "我每天都在练习说中文。", pinyin: "Wǒ měitiān dōu zài liànxí shuō Zhōngwén.", meaning: "ฉันฝึกพูดภาษาจีนทุกวัน", context: "แนะนำตัว / HSK", tip: "每天 (měitiān) เสียง 3 + เสียง 1" },
    { id: "zh-spk-5", text: "我认为学习语言需要坚持。", pinyin: "Wǒ rènwéi xuéxí yǔyán xūyào jiānchí.", meaning: "ฉันคิดว่าการเรียนภาษาต้องมีความสม่ำเสมอ", context: "HSK Speaking", tip: "语言 (yǔyán) เสียง 3 + เสียง 2 ต้องแยกให้ชัด" }
  ],

  roleplay: [
    {
      id: "zh-rp-1",
      title: "ซื้อของที่ตลาดจีน (Shopping)",
      level: "HSK 1–2",
      start: "step1",
      nodes: {
        step1: {
          bot: "你好！欢迎光临，想买点儿什么？",
          botPinyin: "Nǐ hǎo! Huānyíng guānglín, xiǎng mǎi diǎnr shénme?",
          botTh: "สวัสดีครับ ยินดีต้อนรับ อยากซื้ออะไรดีครับ?",
          choices: [
            { text: "你好，我想买一些苹果。多少钱一斤？", pinyin: "Nǐ hǎo, wǒ xiǎng mǎi yìxiē píngguǒ. Duōshao qián yì jīn?", th: "สวัสดี อยากซื้อแอปเปิ้ล กิโลละ/ชั่งละเท่าไหร่?", next: "step2", tip: "ถามราคาเป็นจิน (1 จิน = 500 กรัม) ได้ตรงวัฒนธรรมจีน!" },
            { text: "苹果？", pinyin: "Píngguǒ?", th: "แอปเปิ้ล?", next: "step2Alt", tip: "ลองพูดเป็นประโยคเต็มจะสื่อสารได้ชัดเจนขึ้นครับ" }
          ]
        },
        step2: {
          bot: "很新鲜的！十块钱一斤。你要几斤？",
          botPinyin: "Hěn xīnxiān de! Shí kuài qián yì jīn. Nǐ yào jǐ jīn?",
          botTh: "สดมากเลยครับ! 10 หยวนต่อจิน รับกี่จินดีครับ?",
          choices: [
            { text: "我要两斤，谢谢！", pinyin: "Wǒ yào liǎng jīn, xièxie!", th: "เอา 2 จิน ขอบคุณครับ!", next: "endGood", tip: "เยี่ยมมาก! ใช้ 两 (liǎng) กับลักษณนามถูกต้อง" }
          ]
        },
        step2Alt: {
          bot: "有啊！十块钱一斤，很甜的。",
          botPinyin: "Yǒu a! Shí kuài qián yì jīn, hěn tián de.",
          botTh: "มีครับ! 10 หยวนต่อจิน หวานมากเลย",
          choices: [
            { text: "好的，那我要两斤。", pinyin: "Hǎo de, nà wǒ yào liǎng jīn.", th: "โอเค งั้นเอา 2 จินครับ", next: "endGood", tip: "ดีมากครับ! ตอบจบชัดเจน" }
          ]
        },
        endGood: {
          bot: "一共二十块，可以用手机支付。慢走，欢迎下次再来！",
          botPinyin: "Yígòng èrshí kuài, kěyǐ yòng shǒujī zhīfù. Màn zǒu, huānyíng xià cì zài lái!",
          botTh: "ทั้งหมด 20 หยวน สแกนจ่ายด้วยมือถือได้เลยครับ เดินทางปลอดภัย โอกาสหน้าเชิญใหม่ครับ!",
          done: true
        }
      }
    }
  ],

  reading: [
    {
      id: "zh-read-1",
      title: "我的一天 (หนึ่งวันของฉัน)",
      level: "HSK 2–3",
      textParts: [
        { text: "每天早上七点我 " },
        { gloss: "起床", mean: "ตื่นนอน", ph: "qǐchuáng", ex: "我七点起床。" },
        { text: "，吃完早饭就坐地铁去公司。上午的工作很忙，所以我常常在 " },
        { gloss: "办公室", mean: "ออฟฟิศ / สำนักงาน", ph: "bàngōngshì", ex: "他在办公室里。" },
        { text: " 喝一杯咖啡。下班以后，我会花三十分钟 " },
        { gloss: "练习", mean: "ฝึกฝน", ph: "liànxí", ex: "每天练习中文。" },
        { text: " 说中文。虽然一开始觉得很难，但是现在我觉得越来越 " },
        { gloss: "有趣", mean: "น่าสนใจ / สนุก", ph: "yǒuqù", ex: "这本书很有趣。" },
        { text: " 了。" }
      ],
      questions: [
        {
          q: "ผู้เขียนเดินทางไปบริษัทอย่างไร?",
          options: ["เดินไป", "นั่งรถไฟฟ้าใต้ดิน (地铁)", "ขับรถไป", "นั่งแท็กซี่"],
          answer: 1,
          explain: "坐地铁去公司 = นั่งรถไฟฟ้าใต้ดินไปบริษัท"
        },
        {
          q: "หลังเลิกงานผู้เขียนใช้เวลา 30 นาทีทำอะไร?",
          options: ["ดูหนัง", "ทำอาหาร", "ฝึกพูดภาษาจีน", "วิ่งออกกำลังกาย"],
          answer: 2,
          explain: "花三十分钟练习说中文 = ใช้เวลา 30 นาทีฝึกพูดภาษาจีน"
        }
      ]
    }
  ],

  grammar: [
    {
      id: "zh-g-1",
      title: "โครงสร้าง 是 ... 的 (เน้นเวลา / สถานที่ / วิธีการ)",
      level: "HSK 2",
      formula: "ประธาน + 是 + (เวลา/สถานที่/วิธี) + กริยา + 的",
      explanation: "ใช้เมื่อเหตุการณ์เกิดขึ้นแล้ว และต้องการเน้นรายละเอียดว่าเกิด 'เมื่อไหร่' 'ที่ไหน' หรือ 'อย่างไร'",
      examples: [
        { target: "我是坐飞机来的。 (Wǒ shì zuò fēijī lái de.)", th: "ฉันนั่งเครื่องบินมา (เน้นวิธีการ)" },
        { target: "他昨天是在北京买的。 (Tā zuótiān shì zài Běijīng mǎi de.)", th: "เขาซื้อที่ปักกิ่งเมื่อวาน (เน้นสถานที่)" }
      ],
      tip: "สามารถละคำว่า 是 ในประโยคบอกเล่าได้ แต่ห้ามละในประโยคปฏิเสธ (不是...的)"
    },
    {
      id: "zh-g-2",
      title: "โครงสร้าง 虽然 ... 但是 ... (แม้ว่า ... แต่ว่า ...)",
      level: "HSK 3",
      formula: "虽然 + ประโยคที่ 1 ， 但是 + ประโยคที่ 2",
      explanation: "ในภาษาจีนต้องใช้คำเชื่อมเป็นคู่ (虽然 คู่กับ 但是) ต่างจากภาษาอังกฤษที่ใช้ although และ but พร้อมกันไม่ได้!",
      examples: [
        { target: "虽然中文有点儿难，但是很有意思。", th: "แม้ว่าภาษาจีนจะยากนิดหน่อย แต่น่าสนใจมาก" }
      ],
      tip: "ออกสอบ HSK 3 และ 4 บ่อยมาก จำคู่ 虽然...但是... และ 因为...所以... ให้แม่น"
    }
  ],

  sentenceBuilder: [
    {
      id: "zh-sb-1",
      promptTh: "ฉันกำลังเตรียมตัวสำหรับสอบ HSK",
      tiles: ["我", "正在", "准备", "HSK", "考试。"],
      answer: "我正在准备HSK考试。",
      joinNoSpace: true,
      explain: "โครงสร้างกำลังกระทำ: 主语 (ประธาน) + 正在 + กริยา + กรรม"
    },
    {
      id: "zh-sb-2",
      promptTh: "แม้ว่าวันนี้ฝนจะตก แต่เขาก็ยังมาทำงาน",
      tiles: ["虽然", "今天", "下雨，", "但是", "他", "还是", "来", "上班了。"],
      answer: "虽然今天下雨，但是他还是来上班了。",
      joinNoSpace: true,
      explain: "ใช้คู่คำเชื่อม 虽然 ... 但是 ... และ 还是 (ยังคง)"
    }
  ],

  writingPrompts: [
    {
      id: "zh-wr-1",
      title: "แนะนำตัวเองสั้น ๆ (HSK 2–3)",
      prompt: "เขียนแนะนำตัวเองเป็นภาษาจีน (30–60 ตัวอักษร) บอกชื่อ อาชีพหรือสถานะ และเหตุผลที่เรียนภาษาจีน",
      checklist: ["你好，我叫...", "我现在...", "因为...所以..."],
      sample: "你好！我叫小艾，是泰国人。我现在在曼谷工作。因为我很喜欢中国文化，也想用中文和朋友交流，所以我每天都在学习中文。"
    }
  ],

  exam: [
    {
      id: "zh-ex-1",
      section: "Vocabulary (HSK 2)",
      q: "“请问，洗手间在_____？” คำใดเติมได้ถูกต้อง?",
      options: ["什么", "哪儿", "多少", "几"],
      answer: 1,
      explain: "哪儿 (nǎr) แปลว่า ที่ไหน ใช้ถามสถานที่"
    },
    {
      id: "zh-ex-2",
      section: "Grammar (HSK 3)",
      q: "_____ 下雨了，但是我们还是去公园散步。",
      options: ["因为", "所以", "虽然", "如果"],
      answer: 2,
      explain: "ประโยคหลังมี 但是 จึงต้องจับคู่กับ 虽然 (แม้ว่า)"
    },
    {
      id: "zh-ex-3",
      section: "Meaning (HSK 3)",
      q: "คำว่า “习惯 (xíguàn)” มีความหมายว่าอย่างไร?",
      options: ["เตรียมตัว", "แก้ไข", "ความเคยชิน / คุ้นเคย", "แนะนำ"],
      answer: 2,
      explain: "习惯 แปลว่า ความเคยชิน หรือ คุ้นเคย"
    },
    {
      id: "zh-ex-4",
      section: "Reading (HSK 3)",
      q: "ประโยค “我坐地铁去公司。” หมายความว่าอย่างไร?",
      options: ["ฉันขับรถไปบริษัท", "ฉันนั่งรถไฟฟ้าใต้ดินไปบริษัท", "ฉันเดินไปบริษัท", "ฉันนั่งรถเมล์ไปบริษัท"],
      answer: 1,
      explain: "坐地铁 = นั่งรถไฟฟ้าใต้ดิน (subway/metro)"
    },
    {
      id: "zh-ex-5",
      section: "Pinyin & Tones",
      q: "พินอินของคำว่า “谢谢 (ขอบคุณ)” ที่ถูกต้องคือข้อใด?",
      options: ["xīe xīe", "xiè xie", "xié xiě", "xiē xiè"],
      answer: 1,
      explain: "谢谢 อ่านว่า xièxie (เสียง 4 ตามด้วยเสียงเบา)"
    }
  ]
};
