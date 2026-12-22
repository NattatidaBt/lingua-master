import type {
  ExamQuestion,
  GrammarRule,
  RoleplayScenario,
  SentenceBuilderItem,
  WritingPromptItem,
} from "./legacy-course";
import type { Lang } from "@/types/linguamaster";

export interface ExtraCoursePack {
  roleplay: RoleplayScenario[];
  grammar: GrammarRule[];
  sentenceBuilder: SentenceBuilderItem[];
  writingPrompts: WritingPromptItem[];
  exam: ExamQuestion[];
}

export const EXTRA_COURSE_PACKS: Record<Lang, ExtraCoursePack> = {
  en: {
    roleplay: [
      {
        id: "en-rp-hotel",
        title: "เช็กอินโรงแรม (Hotel Check-in)",
        level: "A2",
        start: "s1",
        nodes: {
          s1: {
            bot: "Good afternoon! Welcome to Riverside Hotel. How may I help you?",
            botTh: "สวัสดีตอนบ่ายครับ ยินดีต้อนรับสู่โรงแรมริเวอร์ไซด์ มีอะไรให้ช่วยไหมครับ?",
            choices: [
              {
                text: "Hi, I have a reservation under the name Nattatida for two nights.",
                th: "สวัสดีค่ะ ฉันจองห้องไว้ในชื่อณัฐธิดา 2 คืนค่ะ",
                next: "s2",
                score: 10,
                feedback: "ประโยคเป็นธรรมชาติและสุภาพมาก ใช้ 'under the name ...' ได้ถูกต้อง",
              },
              {
                text: "I want room two night. My name Nattatida.",
                th: "ฉันอยากได้ห้องสองคืน ชื่อณัฐธิดา",
                next: "s2",
                score: 5,
                feedback: "สื่อสารเข้าใจ แต่ควรใช้ 'I have a reservation for two nights' จะสุภาพและถูกไวยากรณ์กว่า",
              },
            ],
          },
          s2: {
            bot: "Found it! May I see your passport, please? Also, would you prefer a high floor?",
            botTh: "เจอข้อมูลการจองแล้วครับ ขอดูพาสปอร์ตหน่อยนะครับ และต้องการชั้นสูงไหมครับ?",
            choices: [
              {
                text: "Here you go. Yes, a quiet room on a high floor would be great.",
                th: "นี่ค่ะ ใช่ค่ะ ขอห้องเงียบๆ ชั้นสูงจะดีมากเลยค่ะ",
                next: "s3",
                score: 10,
                feedback: "ยอดเยี่ยม! ใช้ 'would be great' แสดงความสุภาพได้ดีมาก",
              },
              {
                text: "Here. Give me high floor.",
                th: "นี่ เอาชั้นสูงให้ฉัน",
                next: "s3",
                score: 5,
                feedback: "ใช้ 'Could I have a high floor, please?' จะฟังนุ่มนวลกว่า 'Give me'",
              },
            ],
          },
          s3: {
            bot: "All set! You're in room 1208. Breakfast is served from 6:30 to 10:00 AM.",
            botTh: "เรียบร้อยครับ คุณพักห้อง 1208 อาหารเช้าเปิดบริการ 06:30–10:00 น. ครับ",
            end: true,
            summary: "ฝึกเช็กอินโรงแรมด้วยสำนวนสุภาพ 'under the name', 'Here you go', 'would be great'",
          },
        },
      },
      {
        id: "en-rp-interview",
        title: "สัมภาษณ์งานเบื้องต้น (Job Interview)",
        level: "B1",
        start: "s1",
        nodes: {
          s1: {
            bot: "Thanks for joining us today. Could you briefly introduce yourself and your background?",
            botTh: "ขอบคุณที่มาสัมภาษณ์วันนี้ครับ ช่วยแนะนำตัวและประสบการณ์สั้นๆ หน่อยได้ไหมครับ?",
            choices: [
              {
                text: "Sure! I'm a web developer focused on React and TypeScript, and I recently built a full-stack language platform.",
                th: "ได้ค่ะ ฉันเป็นนักพัฒนาเว็บที่ถนัด React และ TypeScript และเพิ่งสร้างแพลตฟอร์มเรียนภาษาแบบ full-stack ค่ะ",
                next: "s2",
                score: 10,
                feedback: "กระชับ ชัดเจน และเชื่อมเข้าผลงานจริงได้ทันที!",
              },
              {
                text: "My name is Nat. I like coding and I want to work here.",
                th: "ฉันชื่อแนท ชอบเขียนโค้ดและอยากทำงานที่นี่",
                next: "s2",
                score: 6,
                feedback: "โอเคแต่ยังกว้างไป ลองระบุทักษะหลักและผลงานเด่นสัก 1 อย่างจะน่าประทับใจกว่า",
              },
            ],
          },
          s2: {
            bot: "That sounds impressive. What was the hardest technical challenge you solved in that project?",
            botTh: "น่าสนใจมากครับ อะไรคือโจทย์เทคนิคที่ยากที่สุดที่คุณแก้ในโปรเจกต์นั้น?",
            choices: [
              {
                text: "I built a real-time pitch detector in the browser and fixed production font-loading issues while keeping automated tests passing.",
                th: "ฉันสร้างระบบจับระดับเสียงเรียลไทม์บนเบราว์เซอร์และแก้ปัญหา build บน production โดยยังคงชุดทดสอบอัตโนมัติผ่านครบค่ะ",
                next: "s3",
                score: 10,
                feedback: "เล่าปัญหา + วิธีแก้ + ผลลัพธ์ได้ครบตามหลัก STAR!",
              },
              {
                text: "Everything was a little hard, especially CSS.",
                th: "ทุกอย่างยากนิดหน่อย โดยเฉพาะ CSS",
                next: "s3",
                score: 5,
                feedback: "ในการสัมภาษณ์ควรยกตัวอย่างเฉพาะเจาะจงและเล่าวิธีที่คุณแก้ปัญหาสำเร็จ",
              },
            ],
          },
          s3: {
            bot: "Great answer! We'll follow up with you by Friday. Do you have any questions for us?",
            botTh: "คำตอบดีมากครับ เราจะติดต่อกลับภายในวันศุกร์ คุณมีคำถามอะไรอยากถามทีมเราไหมครับ?",
            end: true,
            summary: "ฝึกตอบคำถามสัมภาษณ์สาย Tech ด้วยโครงสร้างกระชับและเน้นผลงานจริง",
          },
        },
      },
    ],
    grammar: [
      {
        id: "en-g-cond",
        title: "Conditionals Type 1 & 2 (ประโยคเงื่อนไข)",
        level: "B1",
        formula: "Type 1: If + Present, will + V1  |  Type 2: If + Past, would + V1",
        explanation:
          "Type 1 ใช้กับเหตุการณ์ที่มีโอกาสเกิดขึ้นจริงในอนาคต ส่วน Type 2 ใช้กับเรื่องสมมติที่ไม่เป็นจริงในปัจจุบันหรือโอกาสเกิดน้อย",
        examples: [
          { en: "If it rains tomorrow, we will hold the meeting online.", th: "ถ้าพรุ่งนี้ฝนตก เราจะจัดประชุมออนไลน์ (เป็นไปได้จริง)" },
          { en: "If I had more free time, I would learn Japanese too.", th: "ถ้าฉันมีเวลาว่างมากกว่านี้ ฉันคงเรียนภาษาญี่ปุ่นด้วย (สมมติ)" },
        ],
        tip: "ใน Type 2 นิยมใช้ 'If I were you, I would...' แทน 'was' ในภาษาทางการและข้อสอบ TOEIC",
      },
      {
        id: "en-g-modal",
        title: "Modal Verbs: should / must / have to",
        level: "A2",
        formula: "Subject + modal (can / should / must / might) + V.inf (ไม่ผัน)",
        explanation:
          "ใช้ should เพื่อให้คำแนะนำ, must เพื่อความจำเป็นจากผู้พูดหรือกฎ, และ have to เพื่อภาระหน้าที่จากภายนอก กริยาตามหลังห้ามเติม -s หรือ -ed",
        examples: [
          { en: "You should review flashcards for five minutes every morning.", th: "คุณควรทบทวนแฟลชการ์ดวันละ 5 นาทีทุกเช้า" },
          { en: "All applicants must submit the form before 5 PM.", th: "ผู้สมัครทุกคนต้องส่งแบบฟอร์มก่อน 17:00 น." },
        ],
        tip: "รูปปฏิเสธต่างกันมาก: must not = ห้ามทำ, แต่ don't have to = ไม่จำเป็นต้องทำก็ได้",
      },
      {
        id: "en-g-relative",
        title: "Relative Clauses (who / which / that)",
        level: "B1",
        formula: "Noun + who (คน) / which (สิ่งของ) / that (ได้ทั้งคู่) + Clause",
        explanation:
          "ใช้ขยายคำนามให้ชัดเจนขึ้นโดยไม่ต้องขึ้นประโยคใหม่ ทำให้ภาษาเขียนและบทสนทนาลื่นไหลเป็นธรรมชาติขึ้นมาก",
        examples: [
          { en: "The engineer who designed this system works remotely.", th: "วิศวกรที่ออกแบบระบบนี้ทำงานจากระยะไกล" },
          { en: "This is the dictionary that includes American IPA.", th: "นี่คือพจนานุกรมที่มีสัญลักษณ์สัทอักษร IPA แบบอเมริกัน" },
        ],
        tip: "ถ้ามีเครื่องหมายจุลภาค (,) คั่นขยายความเสริม ห้ามใช้ that ให้ใช้ who หรือ which เท่านั้น",
      },
    ],
    sentenceBuilder: [
      {
        id: "en-sb-3",
        promptTh: "ถ้าคุณฝึกทุกวัน คุณจะพัฒนาเร็วมาก",
        tiles: ["If", "you", "practice", "every", "day,", "you", "will", "improve", "quickly."],
        answer: "If you practice every day, you will improve quickly.",
        explain: "ประโยคเงื่อนไข Type 1: If + Present Simple, will + V1",
      },
      {
        id: "en-sb-4",
        promptTh: "คุณช่วยพูดช้าลงหน่อยได้ไหมครับ",
        tiles: ["Could", "you", "please", "speak", "a", "little", "more", "slowly?"],
        answer: "Could you please speak a little more slowly?",
        explain: "ใช้ Could you please + V1 เพื่อขอร้องอย่างสุภาพ",
      },
      {
        id: "en-sb-5",
        promptTh: "รายงานฉบับนี้ถูกส่งให้ผู้จัดการเมื่อวานแล้ว",
        tiles: ["This", "report", "was", "sent", "to", "the", "manager", "yesterday."],
        answer: "This report was sent to the manager yesterday.",
        explain: "Passive Voice อดีต: was/were + V3 (sent)",
      },
      {
        id: "en-sb-6",
        promptTh: "ฉันทำงานอยู่ที่บริษัทนี้มาสามปีแล้ว",
        tiles: ["I", "have", "worked", "at", "this", "company", "for", "three", "years."],
        answer: "I have worked at this company for three years.",
        explain: "Present Perfect + for + ระยะเวลา แสดงเหตุการณ์ที่ต่อเนื่องจากอดีตถึงปัจจุบัน",
      },
    ],
    writingPrompts: [
      {
        id: "en-wr-3",
        title: "แนะนำตัวสำหรับโปรไฟล์สมัครงาน (Bio 50–80 คำ)",
        prompt: "เขียนย่อหน้าสั้นๆ แนะนำตัวเอง ทักษะเด่น 2 อย่าง และเป้าหมายการทำงานที่กำลังมองหา",
        checklist: [
          "ระบุบทบาทหรือสายงานที่สนใจชัดเจน",
          "ยกตัวอย่างทักษะหรือโปรเจกต์ที่เคยทำจริง",
          "ใช้ประโยคกระชับ หลีกเลี่ยงคำซ้ำ",
        ],
        sample:
          "I am a detail-oriented software developer specializing in TypeScript, React, and Python. Recently, I built LinguaMaster, an open-data English and Mandarin learning platform with automated tests and cloud deployment. I enjoy turning complex problems into clean, accessible interfaces and am looking for a team where I can contribute and grow.",
      },
      {
        id: "en-wr-4",
        title: "สรุปแผนการเรียนภาษาของตัวเอง (Daily Habit)",
        prompt: "เขียนอธิบายว่าคุณวางแผนฝึกภาษาอังกฤษวันละ 15 นาทีอย่างไร โดยใช้คำเชื่อม First, Next, Finally",
        checklist: [
          "ใช้คำเชื่อมลำดับเวลาอย่างน้อย 3 คำ",
          "ระบุกิจกรรมที่ทำจริง (ฟัง/อ่าน/คำศัพท์)",
          "ตรวจ tense ให้สอดคล้องกันทั้งย่อหน้า",
        ],
        sample:
          "First, I review ten flashcards every morning to keep vocabulary fresh. Next, I listen to a short dialogue and shadow each line aloud for five minutes. Finally, I read one short article before bed and save two useful expressions.",
      },
    ],
    exam: [
      {
        id: "en-ex-6",
        section: "Grammar (TOEIC)",
        q: "All employees _____ attend the safety briefing on Monday morning.",
        options: ["must", "must to", "musting", "are must"],
        answer: 0,
        explain: "Modal verb 'must' ตามด้วยกริยาช่อง 1 ไม่ผัน (attend) โดยไม่ใส่ 'to'",
      },
      {
        id: "en-ex-7",
        section: "Vocabulary (CEFR B1)",
        q: "We need to _____ our presentation before sending it to the client.",
        options: ["revise", "borrow", "forget", "arrive"],
        answer: 0,
        explain: "revise แปลว่า ตรวจแก้/ปรับปรุง ให้สมบูรณ์ก่อนส่งลูกค้า",
      },
      {
        id: "en-ex-8",
        section: "Grammar (TOEIC)",
        q: "If the train _____ late, we will take a taxi instead.",
        options: ["is", "will be", "was", "would be"],
        answer: 0,
        explain: "Conditionals Type 1: ในส่วน If-clause ใช้ Present Simple (is) ไม่ใช้ will",
      },
      {
        id: "en-ex-9",
        section: "Grammar (Relative Clause)",
        q: "The colleague _____ helped me debug the code just moved to Singapore.",
        options: ["who", "which", "where", "what"],
        answer: 0,
        explain: "ขยายคำนามที่เป็นบุคคล (The colleague) ใช้ 'who'",
      },
      {
        id: "en-ex-10",
        section: "Vocabulary (Workplace)",
        q: "The team completed the project ahead of _____.",
        options: ["schedule", "weather", "luggage", "receipt"],
        answer: 0,
        explain: "ahead of schedule เป็นสำนวนที่ใช้บ่อยมาก แปลว่า เสร็จก่อนกำหนด",
      },
    ],
  },

  zh: {
    roleplay: [
      {
        id: "zh-rp-subway",
        title: "ถามทางไปสถานีรถไฟใต้ดิน (问路)",
        level: "HSK 1–2",
        start: "s1",
        nodes: {
          s1: {
            bot: "你好！请问有什么可以帮你的吗？",
            botTh: "สวัสดีครับ มีอะไรให้ช่วยไหมครับ?",
            choices: [
              {
                text: "请问，最近的地铁站在哪里？",
                th: "ขอโทษนะครับ/คะ สถานีรถไฟใต้ดินที่ใกล้ที่สุดอยู่ที่ไหน?",
                next: "s2",
                score: 10,
                feedback: "ใช้ 请问 (ขอถามหน่อย) ขึ้นต้นสุภาพมาก และโครงสร้าง 在哪里 ถูกต้อง!",
              },
              {
                text: "地铁站哪里？",
                th: "สถานีรถไฟใต้ดินไหน?",
                next: "s2",
                score: 5,
                feedback: "เข้าใจได้แต่ห้วนไป ควรเติม 请问 และ 在 ให้ครบประโยคจะสุภาพกว่า",
              },
            ],
          },
          s2: {
            bot: "一直往前走，到路口往右拐，走五分钟就到了。",
            botTh: "เดินตรงไปเรื่อยๆ ถึงทางแยกเลี้ยวขวา เดิน 5 นาทีก็ถึงแล้วครับ",
            choices: [
              {
                text: "太感谢你了！请问往右拐以后要过马路吗？",
                th: "ขอบคุณมากเลยครับ! ขอถามเพิ่ม เลี้ยวขวาแล้วต้องข้ามถนนไหมครับ?",
                next: "s3",
                score: 10,
                feedback: "ยอดเยี่ยม! รู้จักขอบคุณและถามยืนยันรายละเอียดเพิ่มเติมอย่างเป็นธรรมชาติ",
              },
              {
                text: "好的，谢谢。",
                th: "โอเค ขอบคุณครับ",
                next: "s3",
                score: 8,
                feedback: "สุภาพและสั้นกระชับ ใช้งานจริงได้ดี",
              },
            ],
          },
          s3: {
            bot: "不用过马路，就在你的右边。祝你一路顺风！",
            botTh: "ไม่ต้องข้ามถนนครับ อยู่ทางขวามือของคุณเลย ขอให้เดินทางโดยสวัสดิภาพครับ!",
            end: true,
            summary: "ฝึกคำศัพท์บอกทิศทาง: 一直往前走 (เดินตรงไป), 往右拐 (เลี้ยวขวา), 过马路 (ข้ามถนน)",
          },
        },
      },
      {
        id: "zh-rp-work",
        title: "แนะนำตัวกับเพื่อนร่วมงานใหม่ (职场介绍)",
        level: "HSK 2–3",
        start: "s1",
        nodes: {
          s1: {
            bot: "欢迎加入我们的团队！请简单介绍一下你自己吧。",
            botTh: "ยินดีต้อนรับเข้าสู่ทีมของเราครับ! ช่วยแนะนำตัวเองสั้นๆ หน่อยครับ",
            choices: [
              {
                text: "大家好，我叫小娜，来自泰国，以后请多多关照！",
                th: "สวัสดีทุกคนค่ะ ฉันชื่อเสี่ยวนา มาจากประเทศไทย หลังจากนี้ขอฝากเนื้อฝากตัวด้วยนะคะ!",
                next: "s2",
                score: 10,
                feedback: "สำนวน 以后请多多关照 ใช้บ่อยมากเวลาเริ่มงานใหม่ในจีน!",
              },
              {
                text: "你好，我是泰国人。",
                th: "สวัสดี ฉันเป็นคนไทย",
                next: "s2",
                score: 6,
                feedback: "ถูกต้อง แต่เพิ่มชื่อและคำทักทายเพื่อนร่วมงาน (大家好) จะดูเป็นมิตรกว่ามาก",
              },
            ],
          },
          s2: {
            bot: "你的中文说得真不错！你学中文多长时间了？",
            botTh: "คุณพูดภาษาจีนเก่งมากเลย! เรียนภาษาจีนมานานแค่ไหนแล้วครับ?",
            choices: [
              {
                text: "哪里哪里，我学了大概一年，还在努力练习中。",
                th: "ไม่ขนาดนั้นหรอกค่ะ ฉันเรียนมาประมาณ 1 ปี ยังคงตั้งใจฝึกอยู่ค่ะ",
                next: "s3",
                score: 10,
                feedback: "การใช้ 哪里哪里 ตอบรับคำชมอย่างถ่อมตัวคือเสน่ห์ของภาษาจีนเลยครับ!",
              },
              {
                text: "我学了一年。",
                th: "ฉันเรียนมาหนึ่งปี",
                next: "s3",
                score: 7,
                feedback: "ตอบตรงประเด็นชัดเจน ใช้ 了 แสดงการกระทำที่ดำเนินมาถูกต้อง",
              },
            ],
          },
          s3: {
            bot: "太棒了！有什么不明白的地方随时问我。",
            botTh: "เยี่ยมมากครับ! มีตรงไหนไม่เข้าใจถามผมได้ตลอดเลยนะ",
            end: true,
            summary: "ฝึกแนะนำตัวในที่ทำงานจีน: 大家好, 请多多关照, 哪里哪里",
          },
        },
      },
      {
        id: "zh-rp-shop",
        title: "ซื้อของและถามราคา (购物砍价)",
        level: "HSK 2",
        start: "s1",
        nodes: {
          s1: {
            bot: "欢迎光临！您想看点儿什么？这件外套是新款。",
            botTh: "ยินดีต้อนรับครับ! สนใจดูอะไรดีครับ? เสื้อคลุมตัวนี้เป็นรุ่นใหม่เลยครับ",
            choices: [
              {
                text: "这件外套很好看，请问多少钱？可以试穿吗？",
                th: "เสื้อคลุมตัวนี้สวยมากเลยค่ะ ขอถามราคาเท่าไรคะ? ลองใส่ได้ไหมคะ?",
                next: "s2",
                score: 10,
                feedback: "ครบทั้งชม ถามราคา (多少钱) และขอลอง (可以试穿吗) ใช้ได้จริงทันที!",
              },
              {
                text: "多少钱？",
                th: "เท่าไร?",
                next: "s2",
                score: 6,
                feedback: "ใช้ได้ แต่เติม 请问 ข้างหน้าจะสุภาพขึ้นเยอะครับ",
              },
            ],
          },
          s2: {
            bot: "这件三百块，可以试穿。如果您喜欢，可以给您打九折。",
            botTh: "ตัวนี้ 300 หยวนครับ ลองใส่ได้ ถ้าคุณชอบลดให้ 10% (打九折) ได้เลยครับ",
            choices: [
              {
                text: "好呀，能便宜一点儿吗？两百五十块我就买。",
                th: "ดีเลยค่ะ ลดอีกนิดได้ไหมคะ? 250 หยวนฉันซื้อเลยค่ะ",
                next: "s3",
                score: 10,
                feedback: "จำไว้แม่นๆ: 打九折 = ลด 10% (จ่าย 90%) และ 能便宜一点儿吗 = ลดหน่อยได้ไหม",
              },
              {
                text: "太贵了，谢谢，我再看看。",
                th: "แพงไปค่ะ ขอบคุณค่ะ เดี๋ยวเดินดูก่อนนะคะ",
                next: "s3",
                score: 9,
                feedback: "สำนวน 我再看看 (เดี๋ยวดูก่อนนะ) สุภาพและใช้ได้ทุกร้านในจีนครับ",
              },
            ],
          },
          s3: {
            bot: "好吧，交个朋友，两百六卖给你！支持扫码支付。",
            botTh: "โอเคครับ ถือว่าผูกมิตรกัน ขายให้ 260 หยวนครับ! สแกนจ่ายได้เลย",
            end: true,
            summary: "ฝึกซื้อของในจีน: 多少钱, 试穿, 打九折 (ลด 10%), 便宜一点儿",
          },
        },
      },
    ],
    grammar: [
      {
        id: "zh-g-bi",
        title: "ประโยคเปรียบเทียบด้วย 比 (bǐ)",
        level: "HSK 2",
        formula: "A + 比 + B + คำคุณศัพท์ (+ 一点儿 / 得多)",
        explanation:
          "ใช้เปรียบเทียบว่า A มากกว่า B อย่างไร ข้อควรระวังสำคัญมากคือ ห้ามใส่ 很 (มาก) หน้าคุณศัพท์ในประโยค 比",
        examples: [
          { zh: "今天比昨天热得多。", py: "Jīntiān bǐ zuótiān rè de duō.", th: "วันนี้อากาศร้อนกว่าเมื่อวานมาก" },
          { zh: "他的发音比以前更标准了。", py: "Tā de fāyīn bǐ yǐqián gèng biāozhǔn le.", th: "การออกเสียงของเขามาตรฐานกว่าแต่ก่อนแล้ว" },
        ],
        tip: "ห้ามพูดว่า 今天比昨天很热 (ผิด!) ให้ใช้ 热得多 หรือ 热一点儿 แทนครับ",
      },
      {
        id: "zh-g-shide",
        title: "โครงสร้างเน้นจุดสำคัญ 是……的 (shì...de)",
        level: "HSK 2–3",
        formula: "ประธาน + 是 + [เวลา / สถานที่ / วิธีการ] + กริยา + 的",
        explanation:
          "ใช้เมื่อเหตุการณ์เกิดขึ้นแล้ว และต้องการเน้นว่าเกิดขึ้น 'เมื่อไร / ที่ไหน / ด้วยวิธีใด'",
        examples: [
          { zh: "我是去年开始学中文的。", py: "Wǒ shì qùnián kāishǐ xué Zhōngwén de.", th: "ฉันเริ่มเรียนภาษาจีนเมื่อปีที่แล้ว (เน้นเวลา)" },
          { zh: "我们是坐地铁来的。", py: "Wǒmen shì zuò dìtiě lái de.", th: "พวกเรานั่งรถไฟใต้ดินมา (เน้นวิธีเดินทาง)" },
        ],
        tip: "ในประโยคบอกเล่าสามารถละ 是 ได้ แต่ในประโยคปฏิเสธต้องใช้ 不是……的 เสมอ",
      },
      {
        id: "zh-g-suiran",
        title: "คำเชื่อมคู่ 虽然……但是…… และ 因为……所以……",
        level: "HSK 2–3",
        formula: "虽然 A，但是 B (ถึงแม้ A แต่ B)  |  因为 A，所以 B (เพราะ A ดังนั้น B)",
        explanation:
          "ต่างจากภาษาอังกฤษที่ห้ามใช้ although คู่กับ but — ในภาษาจีนนิยมใช้คู่กันทั้งสองคำเพื่อให้ความหมายชัดเจน",
        examples: [
          { zh: "虽然汉字有点儿难，但是非常有意思。", py: "Suīrán Hànzì yǒudiǎnr nán, dànshì fēicháng yǒuyìsi.", th: "ถึงแม้อักษรจีนจะยากนิดหน่อย แต่น่าสนใจมาก" },
          { zh: "因为每天练习，所以进步很快。", py: "Yīnwèi měitiān liànxí, suǒyǐ jìnbù hěn kuài.", th: "เพราะฝึกทุกวัน ดังนั้นจึงพัฒนาเร็วมาก" },
        ],
        tip: "จดจำไปใช้สอบ HSK 3 ได้คะแนนดีมาก เพราะออกข้อสอบเรียงประโยคแทบทุกชุด",
      },
    ],
    sentenceBuilder: [
      {
        id: "zh-sb-3",
        promptTh: "วันนี้อากาศร้อนกว่าเมื่อวานนิดหน่อย",
        tiles: ["今天", "比", "昨天", "热", "一点儿。"],
        answer: "今天比昨天热一点儿。",
        explain: "โครงสร้างเปรียบเทียบ: A + 比 + B + คุณศัพท์ + 一点儿",
      },
      {
        id: "zh-sb-4",
        promptTh: "ฉันนั่งรถไฟใต้ดินมาทำงาน",
        tiles: ["我", "是", "坐", "地铁", "来", "上班", "的。"],
        answer: "我是坐地铁来上班的。",
        explain: "ใช้โครงสร้าง 是……的 เพื่อเน้นวิธีการเดินทาง (坐地铁)",
      },
      {
        id: "zh-sb-5",
        promptTh: "ถึงแม้จะเหนื่อยมาก แต่ฉันก็มีความสุข",
        tiles: ["虽然", "很累，", "但是", "我", "很", "开心。"],
        answer: "虽然很累，但是我很开心。",
        explain: "ภาษาจีนใช้ 虽然……但是…… คู่กันได้และเป็นธรรมชาติ",
      },
      {
        id: "zh-sb-6",
        promptTh: "กรุณาวางหนังสือไว้บนโต๊ะ",
        tiles: ["请", "把", "书", "放", "在", "桌子上。"],
        answer: "请把书放在桌子上。",
        explain: "ประโยค 把 แสดงการจัดการกรรม (书) ไปยังตำแหน่งใหม่ (放在桌子上)",
      },
    ],
    writingPrompts: [
      {
        id: "zh-wr-2",
        title: "แนะนำกิจวัตรประจำวันของฉัน (HSK 2–3)",
        prompt: "เขียนเล่ากิจวัตรประจำวันสั้นๆ 3–5 ประโยค โดยใช้คำบอกเวลา (早上 / 中午 / 晚上) และคำว่า 然后 (จากนั้น)",
        checklist: [
          "ระบุเวลาอย่างน้อย 2 ช่วง (เช่น 早上七点, 晚上)",
          "ใช้คำเชื่อม 然后 หรือ 先……再……",
          "จบประโยคด้วยเครื่องหมาย 。",
        ],
        sample:
          "我每天早上七点起床，先喝一杯咖啡，然后去上班。中午我和同事一起吃午饭。晚上回家以后，我会花十五分钟练习中文。",
      },
      {
        id: "zh-wr-3",
        title: "เปรียบเทียบการเรียนออนไลน์กับเรียนในห้อง (HSK 3)",
        prompt: "เขียน 3–4 ประโยคโดยใช้โครงสร้าง 比 และ 虽然……但是…… เพื่อเปรียบเทียบข้อดีของการเรียนด้วยตัวเอง",
        checklist: [
          "มีประโยคเปรียบเทียบที่ใช้ 比 (ไม่ใส่ 很 หน้าคุณศัพท์)",
          "มีประโยคที่ใช้ 虽然……但是……",
          "เขียนชัดเจนอ่านเข้าใจง่าย",
        ],
        sample:
          "在网上学中文比去教室更方便，因为随时都可以练习。虽然有时候会觉得难，但是每天坚持十分钟就会慢慢进步。",
      },
      {
        id: "zh-wr-4",
        title: "ชวนเพื่อนไปกินข้าวสุดสัปดาห์ (แชตจริง)",
        prompt: "เขียนข้อความสั้นๆ ชวนเพื่อนชาวจีนไปกินอาหารไทยวันเสาร์นี้ พร้อมถามเวลาที่สะดวก",
        checklist: [
          "ถามว่าวันเสาร์ว่างไหม (这周六有空吗)",
          "ชวนไปกินข้าว (一起吃泰国菜)",
          "ถามเวลาที่สะดวก",
        ],
        sample:
          "你好！这周六你有空吗？我想请你一起去吃泰国菜。你觉得中午十二点怎么样？",
      },
    ],
    exam: [
      {
        id: "zh-ex-6",
        section: "ไวยากรณ์ (HSK 2)",
        q: "今天 _____ 昨天冷得多。",
        options: ["比", "很", "是", "在"],
        answer: 0,
        explain: "ใช้ 比 ในโครงสร้างเปรียบเทียบ A 比 B + คุณศัพท์ + 得多",
      },
      {
        id: "zh-ex-7",
        section: "ลักษณนาม (HSK 1–2)",
        q: "桌子上放着三 _____ 中文书。",
        options: ["本", "个", "杯", "辆"],
        answer: 0,
        explain: "本 (běn) เป็นลักษณนามของหนังสือ (书)",
      },
      {
        id: "zh-ex-8",
        section: "โครงสร้างประโยค (HSK 3)",
        q: "_____ 下雨了，但是大家还是准时到了。",
        options: ["虽然", "因为", "如果", "而且"],
        answer: 0,
        explain: "จับคู่คำเชื่อม 虽然……但是…… (ถึงแม้…แต่…)",
      },
      {
        id: "zh-ex-9",
        section: "กฎเปลี่ยนเสียง (Tone Sandhi)",
        q: "คำว่า 你好 (nǐ + hǎo) เวลาออกเสียงจริงควรออกเสียงพยางค์แรกเป็นเสียงใด?",
        options: ["เสียง 2 (ní hǎo)", "เสียง 1 (nī hǎo)", "เสียง 4 (nì hǎo)", "เสียงเบา (ni hǎo)"],
        answer: 0,
        explain: "กฎเสียง 3 ชนเสียง 3: พยางค์แรกเปลี่ยนเป็นเสียง 2 อ่านว่า ní hǎo",
      },
      {
        id: "zh-ex-10",
        section: "คำศัพท์ (HSK 2–3)",
        q: "请问，我可以 _____ 一下这件衣服吗？",
        options: ["试穿", "睡觉", "跑步", "开车"],
        answer: 0,
        explain: "试穿 (shì chuān) แปลว่า ลองสวม/ลองเสื้อผ้า",
      },
    ],
  },
};
