"""
LinguaMaster Open Data Importer
Converts legally reusable open-license datasets into JS data files for LinguaMaster.

Supported sources:
- CC-CEDICT (CC BY-SA 4.0): Chinese-English dictionary -> js/opendata-zh.js
  Official URL: https://www.mdbg.net/chinese/export/cedict/cedict_1_0_ts_utf-8_mdbg.txt.gz
- Tatoeba TSV exports (CC BY 2.0 FR): Bilingual sentence pairs -> JSON/JS
  Official URL: https://tatoeba.org/en/downloads

Usage:
  python tools/import_opendata.py --cedict --limit 600
  python tools/import_opendata.py --cedict-file path/to/cedict_ts.u8 --limit 1000
  python tools/import_opendata.py --tatoeba-tsv path/to/pairs.tsv --lang en --limit 300
"""

from __future__ import annotations

import argparse
import gzip
import json
import os
import re
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
JS_DIR = ROOT / "js"

CEDICT_URL = "https://www.mdbg.net/chinese/export/cedict/cedict_1_0_ts_utf-8_mdbg.txt.gz"

TONE_MARKS = {
    "a": "āáǎàa",
    "e": "ēéěèe",
    "i": "īíǐìi",
    "o": "ōóǒòo",
    "u": "ūúǔùu",
    "ü": "ǖǘǚǜü",
}


def tone_number_to_mark(syllable: str) -> str:
    """Convert a single numbered pinyin syllable (e.g. 'hao3') into tone-marked pinyin ('hǎo')."""
    s = syllable.replace("u:", "ü").replace("U:", "Ü").replace("v", "ü")
    m = re.match(r"^([a-zA-ZüÜ]+)([1-5])$", s)
    if not m:
        return s
    body, tone_str = m.group(1), m.group(2)
    tone = int(tone_str)
    if tone == 5:
        return body

    lower = body.lower()
    # Standard pinyin tone placement rule: a/e, else ou->o, else last vowel
    idx = -1
    if "a" in lower:
        idx = lower.index("a")
    elif "e" in lower:
        idx = lower.index("e")
    elif "ou" in lower:
        idx = lower.index("o")
    else:
        for i in range(len(lower) - 1, -1, -1):
            if lower[i] in TONE_MARKS:
                idx = i
                break

    if idx == -1:
        return body

    ch = lower[idx]
    marked = TONE_MARKS[ch][tone - 1]
    if body[idx].isupper():
        marked = marked.upper()
    return body[:idx] + marked + body[idx + 1 :]


def convert_pinyin(raw: str) -> str:
    return " ".join(tone_number_to_mark(part) for part in raw.strip().split())


COMMON_CORE_ZH = [
    "人", "大", "小", "好", "多", "少", "来", "去", "吃", "喝", "看", "听", "说", "读", "写", "买", "卖",
    "爱", "想", "要", "会", "能", "可以", "喜欢", "知道", "认识", "觉得", "希望", "应该", "需要", "开始",
    "结束", "完成", "帮助", "告诉", "问", "回答", "忘记", "记得", "理解", "相信", "担心", "满意", "决定",
    "选择", "改变", "提高", "发展", "工作", "学习", "生活", "公司", "学校", "医院", "商店", "饭店", "银行",
    "机场", "车站", "地铁", "飞机", "火车", "汽车", "时间", "今天", "明天", "昨天", "现在", "以前", "以后",
    "早上", "下午", "晚上", "星期", "小时", "分钟", "今年", "去年", "明年", "朋友", "老师", "学生", "医生",
    "家人", "父亲", "母亲", "哥哥", "姐姐", "弟弟", "妹妹", "孩子", "中国", "泰国", "语言", "中文", "英文",
    "问题", "方法", "意思", "声音", "新闻", "电影", "音乐", "运动", "跑步", "游泳", "旅游", "天气", "太阳",
    "下雨", "刮风", "冷", "热", "舒服", "健康", "开心", "高兴", "难过", "紧张", "容易", "难", "简单", "复杂",
    "重要", "特别", "一般", "正常", "安全", "危险", "干净", "安静", "热闹", "便宜", "贵", "漂亮", "聪明",
    "努力", "认真", "热情", "礼貌", "诚实", "勇敢", "耐心", "仔细", "清楚", "准确", "新鲜", "味道", "甜",
    "酸", "辣", "咸", "咖啡", "茶", "牛奶", "水", "米饭", "面条", "面包", "苹果", "香蕉", "西瓜", "水果",
    "蔬菜", "鸡蛋", "手机", "电脑", "网络", "照片", "书", "字典", "笔记本", "笔", "衣服", "鞋子", "房间",
    "窗户", "门", "桌子", "椅子", "价格", "钱", "信用卡", "合同", "计划", "目标", "经验", "机会", "能力",
    "成功", "失败", "原因", "结果", "情况", "环境", "文化", "历史", "经济", "社会", "科技", "教育", "交通",
    "方向", "左边", "右边", "前面", "后面", "里面", "外面", "上面", "下面", "旁边", "中间", "远", "近",
    "快", "慢", "早", "晚", "新", "旧", "长", "短", "高", "矮", "胖", "瘦", "年轻", "忙", "闲", "饿", "饱",
    "渴", "累", "困", "病", "药", "休息", "睡觉", "起床", "洗澡", "做饭", "打扫", "洗", "穿", "戴", "拿",
    "放", "给", "送", "借", "还", "找", "等", "见面", "聊天", "笑", "哭", "唱", "跳", "画", "玩", "检查",
    "修理", "保护", "节约", "浪费", "比较", "同意", "反对", "接受", "拒绝", "邀请", "参加", "举行", "提供",
    "满足", "适应", "坚持", "放弃", "注意", "遵守", "表扬", "批评", "解释", "翻译", "复习", "预习", "练习",
    "考试", "成绩", "分数", "毕业", "申请", "面试", "工资", "加班", "请假", "出差", "会议", "报告", "经理",
    "客户", "市场", "产品", "质量", "服务", "免费", "打折", "付款", "收据", "发票", "行李", "护照", "签证",
    "酒店", "预订", "地址", "电话", "邮件", "密码", "下载", "上传", "搜索", "信息", "安全", "当然", "已经",
    "正在", "刚才", "马上", "一直", "经常", "有时", "很少", "从来", "几乎", "大概", "其实", "本来", "终于",
    "忽然", "如果", "虽然", "但是", "因为", "所以", "不但", "而且", "或者", "还是", "除了", "无论", "即使",
]


def parse_cedict_lines(lines, limit: int = 250):
    pattern = re.compile(r"^(\S+)\s+(\S+)\s+\[([^\]]+)\]\s+/(.+)/\s*$")
    core_set = set(COMMON_CORE_ZH)
    core_map = {}
    extras = []
    seen = set()

    skip_terms = ["surname ", "variant of", "old variant", "abbr. for", "see also", "used in ", "chemistry", "archaic", "literary", "(dialect)", "(mythology)", "fish)", "bird)", "genus "]

    for line in lines:
        if not line or line.startswith("#"):
            continue
        m = pattern.match(line.strip())
        if not m:
            continue
        trad, simp, raw_py, gloss_raw = m.groups()
        if not re.fullmatch(r"[\u4e00-\u9fff]+", simp):
            continue
        if len(simp) > 3:
            continue
        g_low = gloss_raw.lower()
        if any(tag in g_low for tag in skip_terms):
            continue
        # Skip obscure characters outside basic BMP common range when not in core list
        if simp not in core_set and any(ord(ch) > 0x9FA0 for ch in simp):
            continue

        meanings = []
        for g in gloss_raw.split("/"):
            g = re.sub(r"\s*\(CL:[^)]*\)", "", g).strip()
            if not g or g.startswith("CL:") or g.lower().startswith("see "):
                continue
            meanings.append(g)
        if not meanings:
            continue
        short_mean = "; ".join(meanings[:2])
        if len(short_mean) > 64:
            continue

        entry = {
            "word": simp,
            "phonetic": convert_pinyin(raw_py),
            "pos": "CC-CEDICT",
            "meaning": short_mean,
            "category": "Open Data: CC-CEDICT",
            "level": "คำพื้นฐานใช้บ่อย" if simp in core_set else "คำศัพท์เพิ่มเติม",
            "example": f"ตัวเต็ม: {trad}" if trad != simp else "",
            "exampleTh": "ที่มา: CC-CEDICT (CC BY-SA 4.0)",
        }

        if simp in core_set and simp not in core_map:
            core_map[simp] = entry
        elif simp not in seen and len(simp) == 2 and all(ord(c) < 0x8000 for c in simp):
            seen.add(simp)
            extras.append(entry)

    # Order core words by our curated frequency list first, then clean extras
    ordered = [core_map[w] for w in COMMON_CORE_ZH if w in core_map]
    combined = (ordered + extras)[:limit]
    for i, item in enumerate(combined, start=1):
        item["id"] = f"cedict-{i}"
    return combined


def write_opendata_js(lang: str, entries: list[dict], source_note: str):
    JS_DIR.mkdir(parents=True, exist_ok=True)
    out_path = JS_DIR / f"opendata-{lang}.js"
    payload = json.dumps(entries, ensure_ascii=False, indent=2)
    content = (
        f"// Auto-generated by tools/import_opendata.py\n"
        f"// Source: {source_note}\n"
        f"window.LinguaOpenData = window.LinguaOpenData || {{}};\n"
        f"window.LinguaOpenData.{lang} = {payload};\n"
    )
    out_path.write_text(content, encoding="utf-8")
    print(f"Wrote {len(entries)} entries -> {out_path}")


def load_cedict_from_url() -> list[str]:
    print(f"Downloading CC-CEDICT from {CEDICT_URL} ...")
    req = urllib.request.Request(CEDICT_URL, headers={"User-Agent": "LinguaMaster-OpenDataImporter/1.0"})
    with urllib.request.urlopen(req, timeout=30) as resp:
        compressed = resp.read()
    text = gzip.decompress(compressed).decode("utf-8", errors="ignore")
    return text.splitlines()


def load_cedict_from_file(path: str) -> list[str]:
    p = Path(path)
    if p.suffix == ".gz":
        with gzip.open(p, "rt", encoding="utf-8", errors="ignore") as f:
            return f.read().splitlines()
    return p.read_text(encoding="utf-8", errors="ignore").splitlines()


def parse_tatoeba_tsv(path: str, lang: str, limit: int = 300):
    lines = Path(path).read_text(encoding="utf-8", errors="ignore").splitlines()
    entries = []
    for line in lines:
        parts = line.split("\t")
        if len(parts) < 4:
            continue
        # Tatoeba pair TSV format: id1, text1, id2, text2
        target_text, trans_text = parts[1].strip(), parts[3].strip()
        if not target_text or not trans_text:
            continue
        entries.append(
            {
                "id": f"tat-{lang}-{len(entries) + 1}",
                "word": target_text,
                "phonetic": "",
                "pos": "ประโยค",
                "meaning": trans_text,
                "category": "Open Data: Tatoeba",
                "level": "ประโยคจริง",
                "example": "",
                "exampleTh": "ที่มา: Tatoeba (CC BY 2.0 FR)",
            }
        )
        if len(entries) >= limit:
            break
    return entries


def main():
    parser = argparse.ArgumentParser(description="Import open-license language data into LinguaMaster.")
    parser.add_argument("--cedict", action="store_true", help="Download and convert CC-CEDICT to js/opendata-zh.js")
    parser.add_argument("--cedict-file", type=str, help="Use a local CC-CEDICT .txt/.u8/.gz file")
    parser.add_argument("--tatoeba-tsv", type=str, help="Convert a local Tatoeba bilingual TSV export")
    parser.add_argument("--lang", choices=["en", "zh"], default="en", help="Target language for --tatoeba-tsv")
    parser.add_argument("--limit", type=int, default=500, help="Maximum number of entries to export")
    args = parser.parse_args()

    if args.cedict or args.cedict_file:
        lines = load_cedict_from_file(args.cedict_file) if args.cedict_file else load_cedict_from_url()
        entries = parse_cedict_lines(lines, limit=args.limit)
        write_opendata_js("zh", entries, "CC-CEDICT (CC BY-SA 4.0) https://www.mdbg.net/chinese/dictionary?page=cc-cedict")
    elif args.tatoeba_tsv:
        entries = parse_tatoeba_tsv(args.tatoeba_tsv, lang=args.lang, limit=args.limit)
        write_opendata_js(args.lang, entries, "Tatoeba (CC BY 2.0 FR) https://tatoeba.org/")
    else:
        parser.print_help()


if __name__ == "__main__":
    main()
