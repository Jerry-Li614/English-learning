# -*- coding: utf-8 -*-
"""
把 tools/data_src/essays_*.txt 的范文语料编译为 assets/js/essays.js。

语料格式（每条以 @@ 开头，字段行以 KEY: 开头，EN/ZH 可多行表示多段）：
@@ cet6-01 | cet6
TITLE: ...
TITLEZH: ...
TOPIC: ...
EN: 第一段
EN: 第二段
ZH: 第一段译文
ZH: 第二段译文
TIP: phrase || 中文释义
NOTE: 可选的写作提示
用法：python tools/build_essays.py <项目根目录>
"""
import sys, os, json, glob, re

ROLES = {
    'cet6': {'name': '六级作文', 'min_words': 130},
    'kaoyan1': {'name': '考研英语一', 'min_words': 150},
    'kaoyan2': {'name': '考研英语二', 'min_words': 130},
    'translate': {'name': '翻译范文', 'min_words': 90},
}
TYPE_ORDER = ['cet6', 'kaoyan1', 'kaoyan2', 'translate']
META = {
    'name': '六级与考研英语范文',
    'note': '范文与参考译文为原创编写的备考范文，覆盖六级作文、考研英语一图画作文、英语二图表作文及翻译常考主题；中文译文供理解与对照，不代表官方答案。',
    'sources': [
        {'name': '全国大学英语四、六级考试（CET）写作题型说明', 'url': 'https://cet.neea.edu.cn/'},
        {'name': '全国硕士研究生招生考试英语（一）（二）考试大纲', 'url': 'https://yz.chsi.com.cn/'},
    ],
}
ALLOWED = set('TITLE TITLEZH TOPIC EN ZH TIP NOTE'.split())
CJK = re.compile(r'[\u4e00-\u9fff]')


def parse_file(path):
    items, cur = [], None
    with open(path, encoding='utf-8') as f:
        for ln, line in enumerate(f, 1):
            line = line.rstrip('\n').rstrip('\r').strip()
            if not line or line.startswith('#'):
                continue
            if line.startswith('@@'):
                parts = [p.strip() for p in line[2:].split('|')]
                if len(parts) != 2:
                    raise SystemExit('%s:%d  @@ 行应为 @@ id | type' % (path, ln))
                cur = {'id': parts[0], 'type': parts[1], 'en': [], 'zh': [], 'tips': [], 'src': '%s:%d' % (os.path.basename(path), ln)}
                items.append(cur)
                continue
            if cur is None:
                raise SystemExit('%s:%d  字段出现在第一条 @@ 之前' % (path, ln))
            if ':' not in line:
                raise SystemExit('%s:%d  无法识别的行：%s' % (path, ln, line[:40]))
            key, val = line.split(':', 1)
            key, val = key.strip().upper(), val.strip()
            if key not in ALLOWED:
                raise SystemExit('%s:%d  未知字段 %s' % (path, ln, key))
            if key in ('EN', 'ZH'):
                if val:
                    cur[key.lower()].append(val)
            elif key == 'TIP':
                if '||' not in val:
                    raise SystemExit('%s:%d  TIP 需写成 "phrase || 中文释义"' % (path, ln))
                p, m = [x.strip() for x in val.split('||', 1)]
                if not p or not m:
                    raise SystemExit('%s:%d  TIP 短语或释义为空' % (path, ln))
                cur['tips'].append({'p': p, 'm': m})
            elif key == 'TITLE':
                cur['title'] = val
            elif key == 'TITLEZH':
                cur['titleZh'] = val
            elif key == 'TOPIC':
                cur['topic'] = val
            elif key == 'NOTE':
                cur['note'] = val
    return items


def main():
    root = sys.argv[1] if len(sys.argv) > 1 else '.'
    src_dir = os.path.join(root, 'tools', 'data_src')
    files = sorted(glob.glob(os.path.join(src_dir, 'essays_*.txt')))
    if not files:
        raise SystemExit('未找到 tools/data_src/essays_*.txt')
    raw = []
    for p in files:
        raw.extend(parse_file(p))

    out, errs, warns = [], [], []
    seen = set()
    for it in raw:
        src = it['src']
        if it['id'] in seen:
            errs.append('%s 重复 id: %s' % (src, it['id']))
        seen.add(it['id'])
        if it['type'] not in ROLES:
            errs.append('%s 未知 type: %s' % (src, it['type']))
            continue
        for k in ('title', 'titleZh', 'topic'):
            if not it.get(k):
                errs.append('%s 缺少 %s' % (src, k))
        en = '\n'.join(it['en']).strip()
        zh = '\n'.join(it['zh']).strip()
        if not en or not zh:
            errs.append('%s 缺少 EN 或 ZH' % src)
        if CJK.search(en):
            errs.append('%s 英文正文含中文' % src)
        if en and not CJK.search(zh):
            errs.append('%s 中文译文缺少中文' % src)
        if len(it['tips']) < 3:
            errs.append('%s 亮点表达少于 3 条' % src)
        low = en.lower()
        for tp in it['tips']:
            if tp['p'].lower() not in low:
                errs.append('%s 亮点表达未在正文出现: %s' % (src, tp['p']))
        words = len(re.findall(r"[A-Za-z][A-Za-z'-]*", en))
        if words < ROLES[it['type']]['min_words']:
            warns.append('%s 词数偏少: %d（%s 建议 >= %d）' % (src, words, it['type'], ROLES[it['type']]['min_words']))
        rec = {
            'id': it['id'], 'type': it['type'], 'title': it['title'], 'titleZh': it['titleZh'],
            'topic': it['topic'], 'en': en, 'zh': zh, 'tips': it['tips'],
        }
        if it.get('note'):
            rec['note'] = it['note']
        rec['_words'] = words
        out.append(rec)

    if errs:
        print('校验失败 %d 项：' % len(errs))
        for e in errs:
            print('  - ' + e)
        raise SystemExit(1)

    for rec in out:
        rec.pop('_words', None)

    payload = {
        'meta': dict(META, types=len(TYPE_ORDER), total=len(out)),
        'types': [{'key': k, 'name': ROLES[k]['name']} for k in TYPE_ORDER],
        'items': out,
    }
    js_path = os.path.join(root, 'assets', 'js', 'essays.js')
    with open(js_path, 'w', encoding='utf-8') as f:
        f.write('/* 自动生成，请勿手改：python tools/build_essays.py <项目根目录>；语料位于 tools/data_src/essays_*.txt */\n')
        f.write('window.ESSAY_DATA = ' + json.dumps(payload, ensure_ascii=False, separators=(',', ':')) + ';\n')

    print('essays total: %d' % len(out))
    for k in TYPE_ORDER:
        ws = [len(re.findall(r"[A-Za-z][A-Za-z'-]*", x['en'])) for x in out if x['type'] == k]
        if not ws:
            continue
        tips = sum(len(x['tips']) for x in out if x['type'] == k)
        print('  %-10s %3d 篇  词数 min %d / avg %d / max %d  亮点表达 %d 条' % (
            k, len(ws), min(ws), round(sum(ws) / len(ws)), max(ws), tips))
    if warns:
        print('提示 %d 项：' % len(warns))
        for w in warns:
            print('  - ' + w)


if __name__ == '__main__':
    main()
