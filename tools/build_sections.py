# -*- coding: utf-8 -*-
"""把 tools/data_src 下的文本语料生成前端可直接加载的 JS 数据文件。

用法：python tools/build_sections.py <项目根目录>
文本格式：每行一条，字段以 " || " 分隔
  俚语：p || m || e || et || c [|| hl]
  翻译词汇：p || m || e || et || c
"""
import glob
import json
import os
import sys


def parse_file(path, allow_hl):
    rows = []
    with open(path, encoding="utf-8") as f:
        for line in f:
            line = line.rstrip("\n").strip()
            if not line:
                continue
            parts = [p.strip() for p in line.split("||")]
            if len(parts) < 5:
                raise ValueError("字段不足: %s :: %s" % (path, line[:60]))
            item = {"p": parts[0], "m": parts[1], "e": parts[2], "et": parts[3], "c": parts[4]}
            if allow_hl and len(parts) >= 6 and parts[5]:
                item["hl"] = parts[5]
            rows.append(item)
    return rows


def write_js(path, var_name, payload):
    data = json.dumps(payload, ensure_ascii=False, separators=(",", ":"))
    content = "/* 由 tools/build_sections.py 从 tools/data_src 生成，请勿手工编辑 */\n"
    content += "window.%s = %s;\n" % (var_name, data)
    with open(path, "w", encoding="utf-8") as f:
        f.write(content)


def main():
    root = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    src = os.path.join(root, "tools", "data_src")
    js_dir = os.path.join(root, "assets", "js")

    idioms = []
    for path in sorted(glob.glob(os.path.join(src, "idioms_*.txt"))):
        idioms.extend(parse_file(path, True))

    cats = []
    for it in idioms:
        if it["c"] not in cats:
            cats.append(it["c"])

    slang = {
        "meta": {
            "name": "地道俚语俗语",
            "version": 2,
            "sources": [
                {"name": "Cambridge Dictionary Blog（剑桥词典博客）", "url": "https://dictionaryblog.cambridge.org/2019/08/28/pieces-of-cake-and-sour-grapes-food-idioms"},
                {"name": "中国日报网英语点津 · 地道习语", "url": "https://language.chinadaily.com.cn/a/201603/11/WS5b20c861a31001b82572124d_4.html"},
                {"name": "Meaning Match · American Idioms and Slang", "url": "https://meaning-match.com/american-idioms-and-slang"},
                {"name": "Columbia West College · 20 个必备日常习语", "url": "https://www.columbiawestcollege.edu/zh/blog/everyday-english-idioms"},
                {"name": "iSpeakSpoken · 30 Very Common Idioms", "url": "https://cdn.ispeakspokespoken.com/channel-en/30-Very-Common-Idioms-in-English.pdf"},
                {"name": "IdiomKB · 开源英语习语知识库（AAAI 2024）", "url": "https://github.com/lishuang-w/IdiomKB"},
                {"name": "MIDAS · 多语言习语数据集（EMNLP 2025）", "url": "https://github.com/HYU-NLP/MIDAS"},
            ],
        },
        "categories": cats,
        "items": idioms,
    }
    write_js(os.path.join(js_dir, "slang.js"), "SLANG_DATA", slang)

    trans = []
    for path in sorted(glob.glob(os.path.join(src, "trans_*.txt"))):
        trans.extend(parse_file(path, False))
    for it in trans:
        it["s"] = "六级 / 考研翻译高频表达"

    tcats = []
    for it in trans:
        if it["c"] not in tcats:
            tcats.append(it["c"])

    translation = {
        "meta": {
            "name": "翻译经典词汇",
            "version": 1,
            "sources": [
                {"name": "新东方 · 四六级翻译高频考点与中国特色词汇", "url": "https://www.xdf.cn/1020/202607/15292879.html"},
                {"name": "新东方 · 六级翻译常考主题梳理", "url": "https://cet4-6.xdf.cn/202607/15305831.html"},
                {"name": "新东方 · 六级翻译中国文化类高频话题", "url": "https://mtoutiao.xdf.cn/cet4-6/202604/15154117.html"},
            ],
        },
        "categories": tcats,
        "items": trans,
    }
    write_js(os.path.join(js_dir, "translation.js"), "TRANS_DATA", translation)

    print("idioms:", len(idioms), "categories:", len(cats))
    print("trans:", len(trans), "categories:", len(tcats))
    print("wrote:", os.path.join(js_dir, "slang.js"), os.path.join(js_dir, "translation.js"))


if __name__ == "__main__":
    main()
