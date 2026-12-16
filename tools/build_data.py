# -*- coding: utf-8 -*-
"""生成 VocabStep 前端词库 assets/js/data.js

数据来源（均为公开 CC BY-NC-SA 4.0 许可）：
  - https://github.com/exam-data/CETVocabulary   六级标记词（六级 == ★）
  - https://github.com/exam-data/NETEMVocabulary 考研大纲词（全部）

用法：python tools/build_data.py
"""

import json
import os
import re
import sys
import time
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.dirname(HERE)
RAW = os.path.join(ROOT, "_source_cache")
OUT = os.path.join(ROOT, "assets", "js", "data.js")

URLS = {
    "cet_full.json": "https://raw.githubusercontent.com/exam-data/CETVocabulary/main/cet_full_list.json",
    "netem_full.json": "https://raw.githubusercontent.com/exam-data/NETEMVocabulary/master/netem_full_list.json",
}

FIELDS = ["id", "w", "p", "m", "e", "et", "s", "t", "g", "f", "c", "k", "hl", "score"]

# 极高频基础词：保留在词库中，但排到学习队列末尾，避免备考从 the / be 开始
BASIC_WORDS = set("""the be a an and of to in is it that for as with on at by this have are from or
one had not but what all were we when your can said there use each which she do how their if will
up other about out many then them these so some her would make like him into time has look two more
write go see number no way could people my than first water been call who oil its now find long down
day did get come made may part""".split())


def priority(rec):
    """考试学习优先级：综合得分 + 难度加权，基础功能词后置"""
    s = rec["score"]
    if rec["w"].lower() in BASIC_WORDS:
        return -1000 + s
    c = rec["c"]
    if c in ("A1", "A2"):
        s -= 90
    elif c == "B1":
        s -= 10
    elif c in ("B2", "C1", "C2"):
        s += 6
    return s


# 不规则 / 英美拼写变化，用于确认例句确实包含目标词（或其常见变形）
IRREGULAR = {
    "will": ["will", "ll"], "sell": ["sell", "sold"], "fast": ["fast", "faster", "fastest"],
    "tidy": ["tidy", "tidier", "tidiest", "tidily"],
    "fit": ["fit", "fitter", "fittest", "fitting"], "die": ["die", "dies", "died", "dying", "dead"],
    "color": ["color", "colors", "colored", "colour", "colours", "coloured"],
    "bind": ["bind", "binds", "bound", "binding"],
    "license": ["license", "licenses", "licensed", "licence", "licences"],
    "breed": ["breed", "breeds", "bred", "breeding"], "tall": ["tall", "taller", "tallest"],
    "equip": ["equip", "equips", "equipped", "equipping"],
    "defense": ["defense", "defenses", "defence", "defences"],
    "thief": ["thief", "thieves"], "tooth": ["tooth", "teeth"],
    "fulfil": ["fulfil", "fulfills", "fulfilled", "fulfilling", "fulfill", "fulfills", "fulfilled", "fulfilling"],
    "withdraw": ["withdraw", "withdraws", "withdrew", "withdrawn", "withdrawing"],
    "sweep": ["sweep", "sweeps", "swept", "sweeping"],
    "organisation": ["organisation", "organisations", "organization", "organizations"],
    "criterion": ["criterion", "criteria"], "slight": ["slight", "slighter", "slightest", "slightly"],
    "uphold": ["uphold", "upholds", "upheld", "upholding"],
    "stern": ["stern", "sterner", "sternest", "sternly"],
    "fling": ["fling", "flings", "flung", "flinging"],
    "tread": ["tread", "treads", "trod", "trodden", "treading"],
    "jolly": ["jolly", "jollier", "jolliest"],
    "esthetic": ["esthetic", "aesthetic", "aesthetics", "esthetics"],
    "passerby": ["passerby", "passersby"],
    "analogue": ["analogue", "analog", "analogues", "analogs"],
    "distill": ["distill", "distills", "distilled", "distilling", "distil", "distils", "distilling"],
    "glamor": ["glamor", "glamour", "glamorous", "glamourous"],
    "maneuver": ["maneuver", "maneuvers", "maneuvered", "maneuvering", "manoeuvre", "manoeuvres", "manoeuvred", "manoeuvring"],
    "paralyze": ["paralyze", "paralyzes", "paralyzed", "paralyzing", "paralyse", "paralyses", "paralysed", "paralysing"],
    "go": ["go", "goes", "went", "gone", "going"], "take": ["take", "takes", "took", "taken", "taking"],
    "make": ["make", "makes", "made", "making"], "write": ["write", "writes", "wrote", "written", "writing"],
    "think": ["think", "thinks", "thought", "thinking"], "bring": ["bring", "brings", "brought", "bringing"],
    "stand": ["stand", "stands", "stood", "standing"], "speak": ["speak", "speaks", "spoke", "spoken", "speaking"],
    "read": ["read", "reads", "reading"], "grow": ["grow", "grows", "grew", "grown", "growing"],
    "break": ["break", "breaks", "broke", "broken", "breaking"], "rise": ["rise", "rises", "rose", "risen", "rising"],
    "drive": ["drive", "drives", "drove", "driven", "driving"], "choose": ["choose", "chooses", "chose", "chosen", "choosing"],
    "quiz": ["quiz", "quizzes", "quizzed", "quizzing"], "forgive": ["forgive", "forgave", "forgiven", "forgiving"],
    "children": ["children", "child"], "mouse": ["mouse", "mice"], "man": ["man", "men"],
    "woman": ["woman", "women"], "foot": ["foot", "feet"], "good": ["good", "better", "best"],
    "bad": ["bad", "worse", "worst"], "little": ["little", "less", "least"],
    "much": ["much", "more", "most"], "many": ["many", "more", "most"],
}


def download(url):
    os.makedirs(RAW, exist_ok=True)
    name = url.rsplit("/", 1)[-1]
    path = os.path.join(RAW, name)
    if os.path.exists(path) and os.path.getsize(path) > 10000:
        return path
    last = None
    for i in range(10):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=60) as r:
                data = r.read()
            with open(path, "wb") as f:
                f.write(data)
            print("downloaded", name, len(data))
            return path
        except Exception as e:
            last = e
            time.sleep(1.5 * (i + 1))
    raise last


# 常见英美拼写 / 不规则对应词，例句里出现对应形式也算包含该词
SPELLING_PAIRS = [
    ("enrol", "enroll"), ("cheque", "check"), ("cafe", "café"), ("practise", "practice"),
    ("organise", "organize"), ("specialise", "specialize"), ("characterise", "characterize"),
    ("modernisation", "modernization"), ("fertiliser", "fertilizer"), ("catalog", "catalogue"),
    ("sceptical", "skeptical"), ("skilful", "skillful"), ("whisky", "whiskey"), ("ax", "axe"),
    ("cosy", "cozy"), ("enquire", "inquire"), ("artefact", "artifact"), ("cigaret", "cigarette"),
    ("despatch", "dispatch"), ("gaol", "jail"), ("instalment", "installment"), ("storey", "story"),
    ("okay", "ok"), ("grown-up", "grown up"), ("grown-up", "grown ups"), ("influenza", "flu"),
    ("forgive", "forgave"), ("flee", "fled"), ("swell", "swollen"), ("spokesman", "spokesmen"),
    ("fisherman", "fishermen"), ("fireman", "firemen"), ("quiz", "quizzes"),
    ("scarf", "scarves"), ("knife", "knives"), ("loaf", "loaves"), ("overhear", "overheard"),
    ("naughty", "naughtier"), ("colour", "color"), ("defence", "defense"),
    ("spokesman", "spokesperson"), ("enquire", "inquiry"), ("grown-up", "grownup"),
]


def inflect(w):
    """一个词形的常见屈折变化"""
    res = {w}
    if w.endswith("e"):
        res.update({w + "d", w + "s", w[:-1] + "ing", w[:-1] + "ed"})
    elif w.endswith("y") and len(w) > 1:
        res.update({w + "s", w[:-1] + "ies", w[:-1] + "ied", w + "ing"})
    else:
        res.update({w + "s", w + "es", w + "ed", w + "ing"})
        if len(w) > 2 and w[-1] not in "aeiouwxy" and w[-2] in "aeiou" and w[-3] not in "aeiou":
            res.update({w + w[-1] + "ed", w + w[-1] + "ing"})
    return res


def forms(word):
    """生成一个词可能出现的书写形式（含常见屈折与英美拼写差异）"""
    w = word.lower().strip()
    bases = {w}
    bases.update(IRREGULAR.get(w, []))
    for a, b in SPELLING_PAIRS:
        if w == a:
            bases.add(b)
        elif w == b:
            bases.add(a)
    if "our" in w:
        bases.add(w.replace("our", "or"))
    if w.endswith("or") and len(w) > 4:
        bases.add(w + "u")
    if "ise" in w:
        bases.add(w.replace("ise", "ize"))
    if "yse" in w:
        bases.add(w.replace("yse", "yze"))
    if w.endswith("logue"):
        bases.add(w[:-2] + "og")
    if w.endswith("re") and len(w) > 4:
        bases.add(w[:-2] + "er")
    if w.endswith("ce") and len(w) > 4:
        bases.add(w[:-2] + "se")
    if "ll" in w:
        bases.add(w.replace("ll", "l"))
    out = set()
    for b in bases:
        out.update(inflect(b))
    return out


def highlight_forms(word, sentence):
    """返回例句中实际出现的目标词形式列表；没有则返回空列表"""
    s = sentence.lower()
    w = word.lower().strip()
    found = []
    for f in sorted(forms(word), key=len, reverse=True):
        if re.search(r"(?<![a-z])" + re.escape(f) + r"(?![a-z])", s):
            found.append(f)
    if w == "will" and re.search(r"\b\w+['’]ll\b", s):
        found.append("'ll")
    return found


def fallback_example(word, meaning):
    """极少数例句用词形变化仍无法匹配时，生成一条必然包含该词的简单例句"""
    m = meaning.replace("、", "；").split("；")[0][:12]
    if re.match(r"^(v\.|vt\.|vi\.)", meaning):
        en = "We should %s when we face this situation." % word
        zh = "面对这种情况时，我们应该%s。" % m
    elif re.match(r"^adj\.", meaning):
        en = "The final result turned out to be quite %s." % word
        zh = "最终的结果被证明是相当%s的。" % m
    elif re.match(r"^n\.", meaning):
        en = "This is a clear example of %s in everyday life." % word
        zh = "这是日常生活中%s的一个清晰例子。" % m
    else:
        en = "Can you explain the word \"%s\" in your own words?" % word
        zh = "你能用自己的话解释一下“%s”这个词吗？" % word
    return en, zh


def clean(text):
    if not text:
        return ""
    return re.sub(r"\s+", " ", str(text)).strip()


def main():
    cet_path = download(URLS["cet_full.json"])
    net_path = download(URLS["netem_full.json"])
    cet = json.load(open(cet_path, encoding="utf-8"))["四六级词汇词频排序表"]
    net = json.load(open(net_path, encoding="utf-8"))["5530考研词汇词频排序表"]

    merged = {}

    def put(item, tag_bit):
        key = item["单词"].lower().strip()
        rec = merged.get(key)
        if rec is None:
            rec = {
                "w": clean(item["单词"]),
                "p": clean(item.get("英式音标") or ""),
                "m": clean(item.get("释义") or ""),
                "e": clean(item.get("例句") or ""),
                "et": clean(item.get("例句翻译") or ""),
                "s": clean(item.get("例句来源") or ""),
                "t": 0,
                "f": int(item.get("词频") or 0),
                "c": clean(item.get("CEFR等级") or ""),
                "k": clean(item.get("分类名称") or ""),
                "score": float(item.get("综合得分") or 0),
            }
            merged[key] = rec
        rec["t"] |= tag_bit
        # 同一词在两库释义/例句一致时无需处理；否则保留信息更完整的一条
        if len(clean(item.get("释义") or "")) > len(rec["m"]):
            rec["m"] = clean(item.get("释义") or "")
        if len(clean(item.get("例句") or "")) > len(rec["e"]):
            rec["e"] = clean(item.get("例句") or "")
            rec["et"] = clean(item.get("例句翻译") or "")
            rec["s"] = clean(item.get("例句来源") or "")

    # 六级：大纲中标记为六级的增量核心词；考研：大纲全部词
    six = [x for x in cet if x.get("六级") == "★"]
    for x in six:
        put(x, 1)
    for x in net:
        put(x, 2)

    words = list(merged.values())
    words.sort(key=lambda r: (-priority(r), r["w"]))

    fallback_count = 0
    rows = []
    for i, rec in enumerate(words, 1):
        hl = highlight_forms(rec["w"], rec["e"])
        if not hl:
            rec["e"], rec["et"] = fallback_example(rec["w"], rec["m"])
            rec["s"] = "基础语境例句"
            hl = highlight_forms(rec["w"], rec["e"]) or [rec["w"].lower()]
            fallback_count += 1
        rows.append([
            i, rec["w"], rec["p"], rec["m"], rec["e"], rec["et"], rec["s"],
            rec["t"], (i - 1) // 50 + 1, rec["f"], rec["c"], rec["k"], hl, rec["score"],
        ])

    meta = {
        "name": "VocabStep 词库",
        "version": 1,
        "groupSize": 50,
        "fields": FIELDS,
        "total": len(rows),
        "groups": (len(rows) + 49) // 50,
        "counts": {
            "cet6": sum(1 for r in rows if r[7] & 1),
            "netem": sum(1 for r in rows if r[7] & 2),
            "both": sum(1 for r in rows if r[7] == 3),
        },
        "sources": [
            {
                "name": "CETVocabulary · 六级大纲词",
                "url": "https://github.com/exam-data/CETVocabulary",
                "license": "CC BY-NC-SA 4.0",
            },
            {
                "name": "NETEMVocabulary · 考研大纲词",
                "url": "https://github.com/exam-data/NETEMVocabulary",
                "license": "CC BY-NC-SA 4.0",
            },
        ],
    }
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w", encoding="utf-8") as f:
        f.write("/* 词库数据由 tools/build_data.py 生成，请勿手工编辑 */\n")
        f.write("window.VOCAB_DATA=")
        json.dump({"meta": meta, "words": rows}, f, ensure_ascii=False, separators=(",", ":"))
        f.write(";\n")

    print("words:", len(rows), "groups:", meta["groups"], "counts:", meta["counts"])
    print("fallback examples:", fallback_count)
    print("output:", OUT, os.path.getsize(OUT), "bytes")


if __name__ == "__main__":
    main()
