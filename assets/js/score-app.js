/* 黄昏聆听者专属考研英语复习 · 自助打分模块（作文翻译 / 阅读） */
(function (global) {
  'use strict';

  var WRITING = global.WRITING_DATA || [];
  var TRANS = global.TRANSLATION_DATA || [];
  var READING = global.READING_DATA || [];
  var S = global.SDStore;
  var G = global.SDGrader;
  var doc = global.document;

  /* 统一题目索引 */
  var ITEMS = [];
  WRITING.forEach(function (it) { it.module = 'write'; ITEMS.push(it); });
  TRANS.forEach(function (it) { it.module = 'trans'; ITEMS.push(it); });
  var ITEM_MAP = {};
  ITEMS.forEach(function (it) { ITEM_MAP[it.id] = it; });
  var SET_MAP = {};
  READING.forEach(function (s) { SET_MAP[s.id] = s; });
  WRITING.forEach(function (it) { if (it.sample && !it.sampleWordCount) it.sampleWordCount = G.countWords(it.sample); });
  var TOTAL_QUESTIONS = READING.reduce(function (n, s) { return n + s.questions.length; }, 0);
  var ESSAYS = (global.ESSAY_DATA && global.ESSAY_DATA.items) || [];
  var ESSAY_MAP = {};
  ESSAYS.forEach(function (e) { ESSAY_MAP[e.id] = e; });
  function essayTypeName(t) { return t === 'cet6' ? '六级' : t === 'ky1' ? '考研英语一' : t === 'ky2' ? '考研英语二' : '翻译范文'; }
  function relatedEssays(item) {
    var ids = (global.ESSAY_LINKS && global.ESSAY_LINKS[item.id]) || [];
    return ids.map(function (id) { return ESSAY_MAP[id]; }).filter(Boolean);
  }

  var ui = {
    wKind: 'all', wSource: 'all', wStatus: 'all', wQuery: '',
    rPaper: 'all', rStatus: 'all', rQuery: '',
    readPicks: {},        // setId -> 作答中的选项数组
    readMissing: null,    // 提交时未答题号数组
    current: null,        // 当前渲染的打分页面 { name, id }
    reviseFrom: null      // { id, n } 当前基于哪一版修改
  };

  /* ================= 基础工具 ================= */

  function esc(s) {
    return String(s === undefined || s === null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function pct(v) { return Math.round((Number(v) || 0) * 100); }
  function pad2(n) { return String(n).padStart(2, '0'); }
  function fmtTime(t) {
    var d = new Date(t);
    return (d.getMonth() + 1) + '月' + d.getDate() + '日 ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }
  function toast(msg) {
    if (global.VocabApp && typeof global.VocabApp.toast === 'function') { global.VocabApp.toast(msg); return; }
    var t = doc.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.classList.remove('show'); }, 2200);
  }

  /* ================= 图标 ================= */
  var ICONS = {
    pen: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z"/>',
    chart: '<path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    left: '<path d="m15 18-6-6 6-6"/>',
    right: '<path d="m9 18 6-6-6-6"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    list: '<path d="M8 6h13"/><path d="M8 12h13"/><path d="M8 18h13"/><path d="M3 6h.01"/><path d="M3 12h.01"/><path d="M3 18h.01"/>',
    refresh: '<path d="M3 12a9 9 0 0 1 15-6.7L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15 6.7L3 16"/><path d="M3 21v-5h5"/>',
    bulb: '<path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.3h6c0-1 .4-1.8 1-2.3A7 7 0 0 0 12 2Z"/>',
    alert: '<path d="M12 9v4"/><path d="M12 17h.01"/><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/>',
    spark: '<path d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9Z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
    trash: '<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/>',
    doc: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6"/><path d="M8 13h8"/><path d="M8 17h6"/>',
    translate: '<path d="M4 5h8"/><path d="M7 3v2c0 4-2 7-5 8"/><path d="M5 9c1.5 2 3.5 3.5 6 4"/><path d="m13 21 4-9 4 9"/><path d="M14.5 18h5"/>',
    award: '<circle cx="12" cy="9" r="6"/><path d="m8.2 14-1.2 8 5-3 5 3-1.2-8"/>',
    flag: '<path d="M4 22V4"/><path d="M4 4h13l-2 4 2 4H4"/>',
    bookmark: '<path d="M6 3h12v18l-6-4-6 4Z"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 16v-4"/><path d="M12 8h.01"/>'
  };
  function icon(name, cls) {
    return '<svg class="icon' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';
  }

  /* ================= 路由（由主应用 hash 路由驱动） ================= */
  var ROUTES = { writing: 'grading', item: 'grading-item', reading: 'grading-reading', read: 'grading-read', stats: 'grading-stats' };
  function go(path) {
    var parts = String(path || '').split('/');
    var hash;
    if (parts[0] === 'versions') {
      hash = 'grading-versions?id=' + encodeURIComponent(parts[1] || '');
      if (parts[2]) hash += '&v=' + encodeURIComponent(parts[2]);
      if (parts[3]) hash += '&cmp=' + encodeURIComponent(parts[3]);
    } else {
      var name = parts[0] === 'writing' ? (parts[1] ? 'item' : 'writing')
        : parts[0] === 'reading' ? (parts[1] ? 'read' : 'reading') : 'stats';
      hash = ROUTES[name] + ((name === 'item' || name === 'read') ? '?id=' + encodeURIComponent(parts[1] || '') : '');
    }
    if (global.location.hash === '#/' + hash) refresh();
    else global.location.hash = '#/' + hash;
  }
  function hashParams() {
    var out = {};
    String(global.location.hash || '').split('?').slice(1).forEach(function (part) {
      part.split('&').forEach(function (kv) {
        var p = kv.indexOf('=');
        if (p < 0) return;
        try { out[decodeURIComponent(kv.slice(0, p))] = decodeURIComponent(kv.slice(p + 1)); } catch (e) {}
      });
    });
    return out;
  }
  function cnNum(n) {
    n = Number(n) || 0;
    var d = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
    if (n < 10) return d[n];
    if (n < 20) return '十' + (n % 10 ? d[n % 10] : '');
    if (n < 100) return d[Math.floor(n / 10)] + '十' + (n % 10 ? d[n % 10] : '');
    return String(n);
  }
  function versionLabel(n) { return '第' + cnNum(n) + '版'; }

  /* ================= 统计计算 ================= */
  function computeStats() {
    var st = S.state();
    var res = {
      write: { done: 0, score: 0, max: 0, count: WRITING.length },
      trans: { done: 0, score: 0, max: 0, count: TRANS.length },
      read: { done: 0, score: 0, max: 0, sets: READING.length, questions: 0, correct: 0, totalQ: TOTAL_QUESTIONS },
      attempts: st.attempts.length,
      writeDims: {}, transDims: {}
    };
    ITEMS.forEach(function (it) {
      var r = st.results[it.id];
      if (!r) return;
      var b = res[it.module];
      b.done += 1; b.score += r.score; b.max += r.max;
      (r.dims || []).forEach(function (d) {
        var bucket = it.module === 'write' ? res.writeDims : res.transDims;
        if (!bucket[d.key]) bucket[d.key] = { sum: 0, n: 0 };
        bucket[d.key].sum += d.rate; bucket[d.key].n += 1;
      });
    });
    READING.forEach(function (set) {
      var r = st.reading[set.id];
      if (!r) return;
      res.read.done += 1; res.read.score += r.score; res.read.max += r.max;
      res.read.questions += r.total; res.read.correct += r.correct;
    });
    res.totalScore = res.write.score + res.trans.score + res.read.score;
    res.totalMax = res.write.max + res.trans.max + res.read.max;
    res.totalRate = res.totalMax ? res.totalScore / res.totalMax : 0;
    res.doneSets = res.write.done + res.trans.done + res.read.done;
    res.totalSets = ITEMS.length + READING.length;
    res.readRate = res.read.max ? res.read.score / res.read.max : 0;
    return res;
  }

  /* ================= 模块一：列表 ================= */
  function sourceLabel(t) { return t === 'cet6' ? '六级' : t === 'ky1' ? '考研英语一' : '考研英语二'; }
  function kindText(item) { return item.module === 'write' ? '写作' : '翻译'; }
  function itemSub(item) {
    if (item.module === 'write') return item.titleEn || '';
    return (item.direction === 'zh2en' ? '汉译英' : '英译汉') + ' · ' + String(item.sourceText).replace(/\s+/g, ' ').slice(0, 46) + (String(item.sourceText).length > 46 ? '…' : '');
  }
  function itemMeta(item) {
    if (item.module === 'write') {
      return '<span>' + icon('edit') + '词数 ' + item.wordMin + '–' + item.wordMax + ' 词</span>' +
        '<span>' + icon('award') + '满分 ' + item.maxScore + ' 分</span>' +
        '<span>' + icon('clock') + '建议 ' + item.minutes + ' 分钟</span>' +
        '<span>' + icon('list') + '要点 ' + (item.points || []).length + ' 项</span>';
    }
    return '<span>' + icon('translate') + (item.direction === 'zh2en' ? '汉译英' : '英译汉') + '</span>' +
      '<span>' + icon('award') + '满分 ' + item.maxScore + ' 分</span>' +
      '<span>' + icon('clock') + '建议 ' + item.minutes + ' 分钟</span>' +
      '<span>' + icon('list') + '要点 ' + (item.points || []).length + ' 个</span>';
  }

  function viewWritingList() {
    var c = computeStats();
    var q = ui.wQuery.trim().toLowerCase();
    var list = ITEMS.filter(function (it) {
      if (ui.wKind !== 'all' && it.module !== ui.wKind) return false;
      if (ui.wSource !== 'all' && it.type !== ui.wSource) return false;
      var done = !!S.result(it.id);
      if (ui.wStatus === 'done' && !done) return false;
      if (ui.wStatus === 'todo' && done) return false;
      if (q) {
        var hay = (it.title + ' ' + (it.titleEn || '') + ' ' + it.source + ' ' + it.typeName + ' ' + (it.prompt || '') + ' ' + (it.sourceText || '')).toLowerCase();
        if (hay.indexOf(q) < 0) return false;
      }
      return true;
    });
    var kindChips = [['all', '全部', ITEMS.length], ['write', '写作', WRITING.length], ['trans', '翻译', TRANS.length]].map(function (x) {
      return '<button class="chip' + (ui.wKind === x[0] ? ' on' : '') + '" data-action="sd-w-kind" data-val="' + x[0] + '">' + x[1] + '<b>' + x[2] + '</b></button>';
    }).join('');
    var srcChips = [['all', '全部来源'], ['cet6', '六级'], ['ky1', '考研英语一'], ['ky2', '考研英语二']].map(function (x) {
      return '<button class="chip' + (ui.wSource === x[0] ? ' on' : '') + '" data-action="sd-w-source" data-val="' + x[0] + '">' + x[1] + '</button>';
    }).join('');
    var statusChips = [['all', '全部状态'], ['todo', '未练'], ['done', '已练']].map(function (x) {
      return '<button class="chip' + (ui.wStatus === x[0] ? ' on' : '') + '" data-action="sd-w-status" data-val="' + x[0] + '">' + x[1] + '</button>';
    }).join('');

    var cards = list.length ? list.map(function (it) {
      var no = ITEMS.indexOf(it) + 1;
      var r = S.result(it.id);
      var vCount = S.versions(it.id).length;
      var cls = r ? ' done' + (r.rate < 0.6 ? ' warn' : '') : '';
      return '<button class="q-card' + (r ? ' done' : '') + '" data-action="sd-open-item" data-id="' + esc(it.id) + '">' +
        '<div class="q-card-top"><span class="q-no">' + pad2(no) + '</span>' +
          '<span class="tags"><span class="tag ' + it.type + '">' + esc(it.typeName) + '</span><span class="tag ' + it.module + '">' + kindText(it) + '</span></span>' +
          '<span class="q-status' + cls + '">' + (r ? (r.score + ' / ' + r.max + ' 分') : '未练') + '</span></div>' +
        '<div class="q-title">' + esc(it.title) + '</div>' +
        '<div class="q-sub">' + esc(itemSub(it)) + '</div>' +
        '<div class="q-source">' + esc(it.source) + '</div>' +
        '<div class="q-meta">' + itemMeta(it) + '</div>' +
        '<div class="q-card-foot">' +
          (r ? '<span class="q-score"><b>' + r.score + '</b><span>/ ' + r.max + ' 分 · 得分率 ' + pct(r.rate) + '%</span></span>' : '<span class="q-go">开始练习 ' + icon('right') + '</span>') +
          (vCount ? '<span class="ver-link" data-action="sd-open-versions" data-id="' + esc(it.id) + '">' + icon('clock') + vCount + ' 版</span>' : '') +
          '<span class="q-go">' + (r ? '查看评分 ' : '') + icon('right') + '</span>' +
        '</div>' +
      '</button>';
    }).join('') : '<div class="empty">' + icon('search') + '<p>没有符合条件的题目</p><small>试试切换筛选条件或清空搜索关键词</small></div>';

    return '<header class="page-head">' +
        '<div class="eyebrow">MODULE 01 · WRITING &amp; TRANSLATION</div>' +
        '<h1>作文翻译练习</h1>' +
        '<p class="lead">收录 ' + ITEMS.length + ' 道英语真题：六级作文 ' + WRITING.filter(function (x) { return x.type === 'cet6'; }).length + ' 篇、考研英语一/二写作 ' + WRITING.filter(function (x) { return x.type !== 'cet6'; }).length + ' 篇，六级翻译、考研英一/英二翻译共 ' + TRANS.length + ' 篇。按评分标准自动给出分项得分、要点核对与修改建议。</p>' +
        '<div class="head-stats">' +
          '<div class="hstat"><span>题目总数</span><strong>' + ITEMS.length + '<em> 题</em></strong></div>' +
          '<div class="hstat"><span>已练</span><strong>' + (c.write.done + c.trans.done) + '<em> / ' + ITEMS.length + '</em></strong></div>' +
          '<div class="hstat accent"><span>作文翻译平均得分率</span><strong>' + ((c.write.max + c.trans.max) ? Math.round((c.write.score + c.trans.score) / (c.write.max + c.trans.max) * 100) + '<em>%</em>' : '—') + '</strong></div>' +
          '<div class="hstat"><span>作答次数</span><strong>' + S.attempts().filter(function (a) { return a.module !== 'read'; }).length + '<em> 次</em></strong></div>' +
        '</div>' +
      '</header>' +
      '<div class="toolbar">' +
        '<div class="chips">' + kindChips + '</div>' +
        '<div class="chips">' + srcChips + '</div>' +
        '<div class="chips">' + statusChips + '</div>' +
        '<span class="spacer"></span>' +
        '<label class="search-box">' + icon('search') + '<input id="writeSearch" value="' + esc(ui.wQuery) + '" placeholder="搜索题目、来源或关键词" autocomplete="off" /></label>' +
      '</div>' +
      '<div class="toolbar-note" style="margin:-8px 0 12px">共 ' + list.length + ' 道题' + (q ? '（搜索：' + esc(ui.wQuery) + '）' : '') + '</div>' +
      '<div class="q-grid">' + cards + '</div>';
  }

  /* ================= 模块一：详情 ================= */
  function rubricHtml(item) {
    if (item.module === 'write') {
      return '<table class="rubric-table"><thead><tr><th>维度</th><th>权重</th><th>评分关注点</th></tr></thead><tbody>' +
        '<tr><td>内容与任务</td><td>30%</td><td>是否切题、覆盖题目要求的要点' + (item.given ? '、是否使用给定开头句' : '') + '、主题词汇是否丰富</td></tr>' +
        '<tr><td>结构与连贯</td><td>20%</td><td>分段是否清晰（建议三段式）、衔接词使用、是否有总结收束</td></tr>' +
        '<tr><td>语言表达</td><td>25%</td><td>词数是否达标、词汇多样性、高级词汇与句式、句长是否适中</td></tr>' +
        '<tr><td>语法与规范</td><td>25%</td><td>拼写、主谓一致、冠词、单复数、标点与大小写等</td></tr>' +
        '</tbody></table>' +
        '<p style="margin-top:8px;font-size:11.5px;color:var(--muted)">档次：第五档 ≥90% · 第四档 78–89% · 第三档 62–77% · 第二档 45–61% · 第一档 &lt;45%。</p>';
    }
    return '<table class="rubric-table"><thead><tr><th>维度</th><th>权重</th><th>评分关注点</th></tr></thead><tbody>' +
      '<tr><td>忠实准确</td><td>45%</td><td>原文信息要点是否准确译出，有无错译、漏译</td></tr>' +
      '<tr><td>完整度</td><td>15%</td><td>译文长度与信息量是否完整（对照参考译文）</td></tr>' +
      '<tr><td>流畅表达</td><td>20%</td><td>语句是否通顺、断句与标点是否合理、是否符合目标语言习惯</td></tr>' +
      '<tr><td>语言规范</td><td>20%</td><td>拼写、语法、搭配、标点、是否残留源语言</td></tr>' +
      '</tbody></table>' +
      '<p style="margin-top:8px;font-size:11.5px;color:var(--muted)">档次：第五档 ≥90% · 第四档 78–89% · 第三档 62–77% · 第二档 45–61% · 第一档 &lt;45%。</p>';
  }

  function promptHtml(item) {
    if (item.module === 'write') {
      var h = '<div class="prompt-block"><span class="plabel">Directions</span><p>' + esc(item.prompt) + '</p></div>';
      if (item.material) h += '<div class="material-box"><span class="plabel">图画 / 图表说明</span><p>' + esc(item.material) + '</p></div>';
      if (item.given) h += '<div class="given-box"><span>题目给定开头句</span>' + esc(item.given) + '</div>';
      return h;
    }
    var dir = item.direction === 'zh2en' ? '请将下面的中文段落翻译成英文' : '请将下面的英文（划线句）翻译成中文';
    return '<div class="prompt-block"><span class="plabel">Directions</span><p>' + esc(item.prompt || dir) + '</p></div>' +
      '<div class="source-block"><span class="plabel">' + (item.direction === 'zh2en' ? '中文原文' : '英文原文') + '</span>' +
      '<div class="source-text' + (item.direction === 'en2zh' ? ' en' : '') + '">' + esc(item.sourceText) + '</div></div>';
  }

  function relatedEssayHtml(item) {
    var rel = relatedEssays(item);
    if (!rel.length) return '';
    return '<details class="rel-essays"><summary>' + icon('doc') + '查看相关范文（' + rel.length + ' 篇）</summary>' +
      '<div class="rel-list">' + rel.map(function (e) {
        return '<button data-action="sd-open-essay" data-id="' + esc(e.id) + '" data-from="' + esc(item.id) + '">' +
          '<b>' + esc(e.title) + '</b><small>' + esc(e.titleZh || '') + ' · ' + esc(essayTypeName(e.type)) + ' · ' + esc(e.topic || '') + '</small>' + icon('right') + '</button>';
      }).join('') + '</div>' +
      '<p class="rel-note">按话题或核心论点匹配，供对照结构与表达，不是这道题的官方范文。</p></details>';
  }

  function viewWritingDetail(id) {
    var item = ITEM_MAP[id];
    if (!item) {
      return '<div class="empty">' + icon('doc') + '<p>未找到这道题目</p><small>可能链接有误</small><div style="margin-top:12px"><button class="btn sm" data-action="sd-nav" data-route="writing">返回题目列表</button></div></div>';
    }
    var idx = ITEMS.indexOf(item);
    var prev = ITEMS[idx - 1], next = ITEMS[idx + 1];
    var res = S.result(id);
    var draft = S.draft(id);
    var versions = S.versions(id);
    var latest = versions[versions.length - 1];
    var verEntry = versions.length ? '<div class="ver-entry"><div class="ver-entry-top"><div class="ve-main">' + icon('clock') +
        '<div><b>版本记录 · ' + versions.length + ' 版</b><small>最近：' + versionLabel(latest.n) + ' · ' + latest.score + ' / ' + latest.max + ' 分 · ' + fmtTime(latest.time) + '</small></div></div>' +
        '<button class="btn sm" data-action="sd-open-versions" data-id="' + esc(id) + '">查看全部版本' + icon('right') + '</button></div>' +
        '<details class="ver-inline"><summary>展开版本列表（' + versions.length + ' 版）</summary><div class="ver-inline-list">' +
        versions.map(function (v) {
          return '<button data-action="sd-open-versions" data-id="' + esc(id) + '" data-v="' + v.n + '">' + versionLabel(v.n) +
            '<span>' + v.score + ' / ' + v.max + ' 分 · ' + fmtTime(v.time) + '</span></button>';
        }).join('') + '</div></details></div>' : '';

    var left = '<article class="paper-card">' +
      '<div class="tags-row"><span class="tag ' + item.type + '">' + esc(item.typeName) + '</span><span class="tag ' + item.module + '">' + kindText(item) + '</span><span class="q-source">' + esc(item.source) + '</span></div>' +
      '<h1 class="ptitle">' + esc(item.title) + '</h1>' +
      (item.titleEn ? '<div class="psub">' + esc(item.titleEn) + '</div>' : '') +
      '<div class="meta-chips">' + itemMeta(item) + '</div>' +
      promptHtml(item) +
      relatedEssayHtml(item) +
      (item.outline && item.outline.length ? '<details class="fold"><summary>' + icon('bulb') + '写作思路</summary><div class="fold-body"><ol>' + item.outline.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol></div></details>' : '') +
      (item.tips && item.tips.length ? '<details class="fold"><summary>' + icon('bulb') + '翻译提示与易错点</summary><div class="fold-body"><ul>' + item.tips.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div></details>' : '') +
      '<details class="fold"><summary>' + icon('target') + '评分标准（自动打分依据）</summary><div class="fold-body">' + rubricHtml(item) + '</div></details>' +
    '</article>';

    var right = verEntry + '<section class="answer-card">' +
        '<div class="ans-head"><h3>' + icon('edit') + '我的作答</h3><span class="ans-tools">' +
          ((ui.reviseFrom && ui.reviseFrom.id === id) ? '<em class="revise-hint">基于' + versionLabel(ui.reviseFrom.n) + '修改 · 提交后生成' + versionLabel(ui.reviseFrom.next || (ui.reviseFrom.n + 1)) + '</em>' : icon('check') + '草稿自动保存') + '</span></div>' +
        '<div class="textarea-wrap' + (item.module === 'trans' ? ' plain' : '') + '"><textarea id="answerInput" spellcheck="false" placeholder="' + (item.module === 'write' ? '在这里用英文写下你的作文……' : (item.direction === 'zh2en' ? '在这里写下你的英文译文……' : '在这里写下你的中文译文……')) + '">' + esc(draft) + '</textarea></div>' +
        '<div class="ans-foot"><span class="counter" id="answerCounter"></span><span>Ctrl + Enter 提交评分</span></div>' +
        '<div class="ans-actions">' +
          '<button class="btn primary" data-action="sd-submit-answer" data-id="' + esc(id) + '">' + icon('award') + '提交评分</button>' +
          '<button class="btn ghost" data-action="sd-clear-answer" data-id="' + esc(id) + '">' + icon('refresh') + '清空重写</button>' +
        '</div>' +
      '</section>' +
      '<div id="resultArea">' + (res ? resultHtml(item, res) : beforeResultHtml(item)) + '</div>';

    return '<div class="detail-top">' +
        '<button class="back-btn" data-action="sd-nav" data-route="writing">' + icon('left') + '返回列表</button>' +
        '<div class="crumbs">作文翻译练习 <span>/</span> <b>' + esc(item.typeName) + '</b> <span>/</span> ' + esc(item.source) + '</div>' +
        '<div class="pager">' +
          '<button data-action="sd-open-item" data-id="' + (prev ? esc(prev.id) : '') + '"' + (prev ? '' : ' disabled') + '>' + icon('left') + '上一题</button>' +
          '<button data-action="sd-open-item" data-id="' + (next ? esc(next.id) : '') + '"' + (next ? '' : ' disabled') + '>下一题' + icon('right') + '</button>' +
        '</div>' +
      '</div>' +
      '<div class="work-grid"><div class="col-q">' + left + '</div><div class="col-a">' + right + '</div></div>';
  }

  function beforeResultHtml(item) {
    var dims = item.module === 'write'
      ? '内容与任务 30% · 结构与连贯 20% · 语言表达 25% · 语法与规范 25%'
      : '忠实准确 45% · 完整度 15% · 流畅表达 20% · 语言规范 20%';
    return '<div class="before-result">' +
      '<h4>提交后生成评分报告</h4>' +
      '<p>评分维度：' + dims + '。系统会核对' + (item.module === 'write' ? '写作要点与主题词，统计词数、段落、衔接词与词汇多样性' : '原文信息要点，统计译文长度与句子情况') + '，并检查常见拼写、语法与标点问题，给出分项得分、档次、评语与提分建议。</p>' +
      '<p>自动评分依据评分标准与文本特征估算，用于自测与对照改进，不等同于阅卷老师的最终评分。</p>' +
    '</div>';
  }

  function reviewHtml(r) {
    var rv = r.review;
    if (!rv) return '';
    return '<div class="review-box">' +
      '<div class="review-title">' + icon('spark') + '评语评价 <small>基于本次作答内容自动生成</small></div>' +
      '<p class="review-summary">' + esc(rv.summary) + '</p>' +
      '<p class="review-detail">' + esc(rv.detail) + '</p>' +
      '<p class="review-detail">' + esc(rv.lang) + '</p>' +
      '<p class="review-action"><b>下一步</b>' + esc(rv.action) + '</p>' +
    '</div>';
  }

  function resultHtml(item, r, opts) {
    opts = opts || {};
    var isTrans = (r.kind || item.module) === 'trans';
    var dims = (r.dims || []).map(function (d) {
      var cls = d.rate >= 0.8 ? ' good' : d.rate >= 0.6 ? ' mid' : '';
      return '<div class="dim-row' + cls + '">' +
        '<div class="dim-name">' + esc(d.name) + '<small>权重 ' + d.weight + '%</small></div>' +
        '<div class="dim-bar"><i style="width:' + pct(d.rate) + '%"></i></div>' +
        '<div class="dim-val">' + d.score + ' <small>/ ' + d.max + ' 分</small></div>' +
        '<div class="dim-note">' + esc(d.note || '') + '</div>' +
      '</div>';
    }).join('');

    var checks = (r.points || []).map(function (p) {
      return '<div class="check-item ' + (p.ok ? 'ok' : 'no') + '">' + icon(p.ok ? 'check' : 'x') +
        '<div><b>' + esc(p.name) + '</b>' + (p.ref ? '<small>参考表达：' + esc(p.ref) + '</small>' : (p.hint ? '<small>' + esc(p.hint) + '</small>' : '')) + '</div></div>';
    }).join('');

    var kwHtml = '';
    if (r.keywords && r.keywords.length) {
      kwHtml = '<div class="sec-title">' + icon('spark') + '主题表达命中 <small>' + r.keywords.filter(function (k) { return k.ok; }).length + ' / ' + r.keywords.length + '</small></div>' +
        '<div class="kw-chips">' + r.keywords.map(function (k) {
          return '<span class="kw' + (k.ok ? ' on' : '') + '"><b>' + esc(k.w) + '</b>' + esc(k.m) + '</span>';
        }).join('') + '</div>';
    }

    var issuesHtml = '';
    if (r.issues && r.issues.length) {
      issuesHtml = '<div class="sec-title">' + icon('alert') + '语言检查 <small>共 ' + r.issues.length + ' 处</small></div>' +
        '<div class="issue-list">' + r.issues.map(function (it) {
          return '<div class="issue">' + icon('alert') + '<div><b>' + esc(it.title) + '</b>' +
            (it.snippet ? ' <code>' + esc(it.snippet) + '</code>' : '') +
            '<small>' + esc(it.hint || '') + '</small></div></div>';
        }).join('') + '</div>';
    }

    var fb = function (cls, ic, title, list) {
      if (!list || !list.length) return '';
      return '<div class="fb-block ' + cls + '"><h4>' + icon(ic) + title + '</h4><ul>' + list.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>';
    };

    var sampleHtml = '';
    if (item.module === 'write' && item.sample) {
      sampleHtml = '<details class="sample-box"><summary>' + icon('doc') + '参考范文（' + (item.sampleWordCount || '') + (item.sampleWordCount ? ' 词 · ' : '') + '供对照）</summary>' +
        '<div class="sample-body">' + String(item.sample).split(/\n+/).filter(Boolean).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') +
        '<p class="sample-note">参考范文供对照结构、衔接与表达，并非唯一答案。</p></div></details>';
    } else if (item.module === 'trans' && item.ref) {
      sampleHtml = '<details class="sample-box"><summary>' + icon('doc') + '参考译文（真题参考答案）</summary>' +
        '<div class="sample-body"><p>' + esc(item.ref) + '</p>' +
        (item.tips && item.tips.length ? '<p class="sample-note">提示：' + esc(item.tips[0]) + '</p>' : '') + '</div></details>';
    }

    var stats = r.stats || {};
    var metaBits = [];
    if (item.module === 'write') {
      metaBits.push('词数 <b>' + (stats.words || 0) + '</b>');
      metaBits.push('段落 <b>' + (stats.paragraphs || 0) + '</b>');
      metaBits.push('句子 <b>' + (stats.sentences || 0) + '</b>');
      metaBits.push('词汇多样性 <b>' + (stats.ttr !== undefined ? Number(stats.ttr).toFixed(2) : '—') + '</b>');
    } else {
      metaBits.push((item.direction === 'zh2en' ? '词数 ' : '字数 ') + '<b>' + (stats.length || 0) + '</b>');
      metaBits.push('参考长度 <b>' + (stats.refLen || 0) + '</b>');
    }
    if (r.version) metaBits.push('提交版本 <b>' + versionLabel(r.version) + '</b>');
    metaBits.push('作答时间 <b>' + fmtTime(r.time) + '</b>');

    return '<section class="result-card" id="resultCard">' +
      '<div class="result-head">' +
        '<div class="stamp ' + r.band.key + '"><b>' + r.score + '<small>/' + r.max + '</small></b><span>' + (isTrans ? '翻译得分' : '写作得分') + '</span></div>' +
        '<div class="result-info">' +
          '<div class="result-band"><h3>' + esc(r.band.name) + '</h3><span class="rate-pill">得分率 ' + pct(r.rate) + '%</span></div>' +
          '<p class="result-desc">' + esc(r.band.desc) + '</p>' +
          '<div class="result-meta">' + metaBits.map(function (x) { return '<span>' + x + '</span>'; }).join('') + '</div>' +
          '<p class="result-note">自动评分依据评分标准与文本特征估算，用于自测与对照改进，不等同于阅卷老师的最终评分。</p>' +
        '</div>' +
      '</div>' +
      reviewHtml(r) +
      '<div class="sec-title">' + icon('target') + '分项得分 <small>按评分标准加权</small></div>' +
      '<div class="dims">' + dims + '</div>' +
      '<div class="sec-title">' + icon('list') + (isTrans ? '要点核对 <small>原文信息是否译出</small>' : '要点核对 <small>写作任务是否完成</small>') + '</div>' +
      '<div class="check-list">' + checks + '</div>' +
      kwHtml +
      '<div class="sec-title">' + icon('bulb') + '评语与建议</div>' +
      '<div class="fb-grid">' +
        fb('good', 'check', '亮点', r.strengths) +
        fb('warn', 'alert', '待改进', r.improvements) +
        fb('tip', 'spark', '提分建议', r.suggestions) +
      '</div>' +
      issuesHtml +
      sampleHtml +
      '<div class="result-actions">' +
        (opts.versionView
          ? '<button class="btn dark sm" data-action="sd-revise" data-id="' + esc(item.id) + '" data-n="' + esc(r.version || r.n || '') + '">' + icon('edit') + '用这一版继续修改</button>' +
            '<button class="btn sm" data-action="sd-open-versions" data-id="' + esc(item.id) + '">' + icon('left') + '返回版本列表</button>' +
            '<button class="btn ghost sm" data-action="sd-open-item" data-id="' + esc(item.id) + '">返回题目</button>'
          : '<button class="btn dark sm" data-action="sd-revise" data-id="' + esc(item.id) + '">' + icon('edit') + '修改并重新提交</button>' +
            '<button class="btn sm" data-action="sd-open-versions" data-id="' + esc(item.id) + '">' + icon('clock') + '查看版本记录</button>' +
            '<button class="btn sm" data-action="sd-open-item" data-id="' + esc(item.id) + '" data-next="1">' + icon('right') + '下一题</button>' +
            '<button class="btn ghost sm" data-action="sd-nav" data-route="writing">返回列表</button>') +
      '</div>' +
    '</section>';
  }

  /* ================= 模块一：版本记录子界面 ================= */
  function versionTextHtml(v) {
    var txt = String(v.text || '').trim();
    if (!txt) return '<p class="muted">这一版没有保存作答文本。</p>';
    return txt.split(/\n\s*\n/).filter(Boolean).map(function (p) {
      return '<p>' + esc(p).replace(/\n/g, '<br>') + '</p>';
    }).join('');
  }

  function compareHtml(item, list, a, b) {
    function opts(sel) {
      return list.map(function (v) {
        return '<option value="' + v.n + '"' + (v.n === sel ? ' selected' : '') + '>' + versionLabel(v.n) + '（' + v.score + ' / ' + v.max + ' 分）</option>';
      }).join('');
    }
    function col(v, cls, label) {
      var dims = (v.dims || []).map(function (d) {
        return '<div class="mini-dim"><span>' + esc(d.name) + '</span><i><em style="width:' + pct(d.rate) + '%"></em></i><b>' + d.score + '</b></div>';
      }).join('');
      var okPts = (v.points || []).filter(function (pt) { return pt.ok; }).length;
      return '<div class="compare-col ' + cls + '">' +
        '<div class="compare-col-head"><span>' + label + '</span><b>' + v.score + ' <small>/ ' + v.max + ' 分</small></b></div>' +
        '<div class="compare-meta">' + fmtTime(v.time) + ' · ' + esc((v.band && v.band.name) || '') + ' · 要点 ' + okPts + '/' + (v.points || []).length + '</div>' +
        '<div class="mini-dims">' + dims + '</div>' +
        '<div class="ver-text-wrap"><pre class="ver-text">' + esc(v.text || '') + '</pre></div>' +
        (v.review ? '<p class="compare-review">' + esc(v.review.summary) + '</p>' : '') +
      '</div>';
    }
    var delta = Math.round((b.score - a.score) * 10) / 10;
    var dcls = delta > 0 ? 'up' : delta < 0 ? 'down' : 'same';
    var dtxt = delta > 0 ? '提高 ' + delta + ' 分' : delta < 0 ? '下降 ' + Math.abs(delta) + ' 分' : '分数持平';
    return '<div class="compare-bar">' +
        '<div class="compare-title">' + icon('chart') + '版本对比 <span class="delta ' + dcls + '">' + dtxt + '</span></div>' +
        '<div class="compare-pickers"><label>对比 <select id="cmpA">' + opts(a.n) + '</select></label>' + icon('right') + '<label>当前 <select id="cmpB">' + opts(b.n) + '</select></label>' +
        '<button class="btn ghost sm" data-action="sd-exit-compare" data-id="' + esc(item.id) + '">退出对比</button></div>' +
      '</div>' +
      '<div class="compare-grid">' + col(a, 'old', versionLabel(a.n)) + col(b, 'new', versionLabel(b.n)) + '</div>' +
      '<div class="compare-actions"><button class="btn dark sm" data-action="sd-revise" data-id="' + esc(item.id) + '" data-n="' + b.n + '">' + icon('edit') + '以' + versionLabel(b.n) + '为基础继续修改</button>' +
      '<button class="btn ghost sm" data-action="sd-open-versions" data-id="' + esc(item.id) + '">返回版本列表</button></div>';
  }

  function viewVersions(id) {
    var item = ITEM_MAP[id];
    if (!item) {
      return '<div class="empty">' + icon('doc') + '<p>未找到这道题目</p><div style="margin-top:12px"><button class="btn sm" data-action="sd-nav" data-route="writing">返回题目列表</button></div></div>';
    }
    var list = S.versions(id);
    var params = hashParams();
    var last = list[list.length - 1];
    var selN = Number(params.v);
    var sel = S.version(id, selN) || last;
    var cmp = S.version(id, Number(params.cmp));
    if (cmp && sel && cmp.n === sel.n) cmp = null;

    if (!sel) {
      return '<div class="detail-top"><button class="back-btn" data-action="sd-nav" data-route="writing">' + icon('left') + '返回题目列表</button></div>' +
        '<div class="empty">' + icon('clock') + '<p>这道题还没有提交过版本</p><small>每次提交评分后，系统会自动把这一版完整保存下来</small>' +
        '<div style="margin-top:14px"><button class="btn primary sm" data-action="sd-open-item" data-id="' + esc(id) + '">开始作答' + icon('right') + '</button></div></div>';
    }

    var prev = S.version(id, sel.n - 1);
    var next = S.version(id, sel.n + 1);
    var rows = list.map(function (v) {
      var active = v.n === sel.n;
      var comparing = cmp && cmp.n === v.n;
      return '<div class="ver-row' + (active ? ' active' : '') + (comparing ? ' comparing' : '') + '">' +
        '<button class="ver-main-btn" data-action="sd-view-version" data-id="' + esc(id) + '" data-n="' + v.n + '">' +
          '<span class="ver-no">' + versionLabel(v.n) + '</span>' +
          '<span class="ver-info"><b>' + v.score + ' / ' + v.max + ' 分</b><small>' + fmtTime(v.time) + (v.basedOn ? ' · 基于' + versionLabel(v.basedOn) : '') + '</small></span>' +
          (v.n === last.n ? '<span class="ver-badge">最新</span>' : '') +
        '</button>' +
        '<button class="ver-cmp-btn' + (comparing ? ' on' : '') + '" data-action="sd-compare-version" data-id="' + esc(id) + '" data-n="' + v.n + '">' + (comparing ? '对比中' : '对比') + '</button>' +
      '</div>';
    }).join('');

    var rr = Object.assign({}, sel, { version: sel.n });
    var main;
    if (cmp) {
      main = compareHtml(item, list, cmp, sel);
    } else {
      main = '<div class="ver-detail">' +
        '<div class="ver-detail-head"><div><span class="eyebrow">DRAFT ' + sel.n + '</span><h2>' + versionLabel(sel.n) + '</h2>' +
        '<p>' + fmtTime(sel.time) + ' 提交' + (sel.basedOn ? ' · 基于' + versionLabel(sel.basedOn) + '修改' : ' · 首次提交') + '</p></div>' +
        '<div class="ver-head-score"><b>' + sel.score + '<small> / ' + sel.max + '</small></b><span>' + esc((sel.band && sel.band.name) || '') + '</span></div></div>' +
        '<div class="ver-nav">' +
          '<button class="btn ghost sm" data-action="sd-view-version" data-id="' + esc(id) + '" data-n="' + (prev ? prev.n : sel.n) + '"' + (prev ? '' : ' disabled') + '>' + icon('left') + '上一版</button>' +
          '<span>' + sel.n + ' / ' + list.length + '</span>' +
          '<button class="btn ghost sm" data-action="sd-view-version" data-id="' + esc(id) + '" data-n="' + (next ? next.n : sel.n) + '"' + (next ? '' : ' disabled') + '>下一版' + icon('right') + '</button>' +
        '</div>' +
        '<div class="ver-paper"><div class="sec-title">' + icon('doc') + '这一版的作答原文 <small>提交时自动保存</small></div>' +
        '<div class="ver-text-wrap"><pre class="ver-text">' + esc(sel.text || '') + '</pre></div></div>' +
        resultHtml(item, rr, { versionView: true }) +
      '</div>';
    }

    return '<header class="page-head">' +
        '<div class="eyebrow">DRAFT ARCHIVE · 逐版记录</div>' +
        '<h1>' + esc(item.title) + '</h1>' +
        '<p class="lead">' + kindText(item) + ' · ' + esc(item.source) + '。每次提交都会独立保存为一个版本，可查看当版原文、评语与评分，也可任选两版对比，或以任意版本为基础继续修改。</p>' +
      '</header>' +
      '<div class="detail-top">' +
        '<button class="back-btn" data-action="sd-nav" data-route="writing">' + icon('left') + '返回题目列表</button>' +
        '<div class="crumbs">作文翻译练习 <span>/</span> ' + esc(item.typeName) + ' <span>/</span> <b>版本记录</b></div>' +
        '<button class="btn sm" data-action="sd-open-item" data-id="' + esc(id) + '">返回题目 / 继续作答' + icon('right') + '</button>' +
      '</div>' +
      '<div class="ver-layout">' +
        '<aside class="ver-list"><div class="ver-list-head">' + icon('clock') + '版本列表 <b>' + list.length + ' 版</b></div>' +
        rows +
        '<div class="ver-tip">' + icon('info') + '<span>点击版本查看原文；点“对比”再选另一版，即可并排查看分数与内容变化。</span></div>' +
        '<button class="btn primary wide sm" data-action="sd-revise" data-id="' + esc(id) + '">' + icon('edit') + '以最新版继续修改</button>' +
        '</aside>' +
        '<section class="ver-main">' + main + '</section>' +
      '</div>';
  }

  /* ================= 模块二：阅读列表 ================= */
  function paperClass(set) { return set.paper === '英语一' ? 'ky1' : 'ky2'; }
  function viewReadingList() {
    var c = computeStats();
    var q = ui.rQuery.trim().toLowerCase();
    var list = READING.filter(function (set) {
      if (ui.rPaper !== 'all' && paperClass(set) !== ui.rPaper) return false;
      var done = !!S.readingResult(set.id);
      if (ui.rStatus === 'done' && !done) return false;
      if (ui.rStatus === 'todo' && done) return false;
      if (q) {
        var hay = (set.title + ' ' + (set.titleEn || '') + ' ' + set.year + ' ' + set.paper + ' Text ' + set.textNo + ' ' + set.topic).toLowerCase();
        if (hay.indexOf(q) < 0) return false;
      }
      return true;
    });
    var paperChips = [['all', '全部卷别'], ['ky1', '英语一'], ['ky2', '英语二']].map(function (x) {
      return '<button class="chip' + (ui.rPaper === x[0] ? ' on' : '') + '" data-action="sd-r-paper" data-val="' + x[0] + '">' + x[1] + '</button>';
    }).join('');
    var statusChips = [['all', '全部状态'], ['todo', '未做'], ['done', '已做']].map(function (x) {
      return '<button class="chip' + (ui.rStatus === x[0] ? ' on' : '') + '" data-action="sd-r-status" data-val="' + x[0] + '">' + x[1] + '</button>';
    }).join('');
    var cards = list.length ? list.map(function (set) {
      var no = READING.indexOf(set) + 1;
      var r = S.readingResult(set.id);
      var cls = r ? ' done' + (r.rate < 0.6 ? ' warn' : '') : '';
      return '<button class="q-card' + (r ? ' done' : '') + '" data-action="sd-open-set" data-id="' + esc(set.id) + '">' +
        '<div class="q-card-top"><span class="q-no">R' + pad2(no) + '</span>' +
          '<span class="tags"><span class="tag ' + paperClass(set) + '">' + esc(set.paper) + ' · Text ' + set.textNo + '</span><span class="tag read">阅读理解</span></span>' +
          '<span class="q-status' + cls + '">' + (r ? (r.score + ' / ' + r.max + ' 分') : '未做') + '</span></div>' +
        '<div class="q-title">' + esc(set.title) + '</div>' +
        '<div class="q-sub">' + esc(set.titleEn || '') + '</div>' +
        '<div class="q-source">' + esc(set.year) + ' 考研' + esc(set.paper) + ' · 阅读理解 Text ' + set.textNo + ' · ' + esc(set.topic) + '</div>' +
        '<div class="q-meta"><span>' + icon('doc') + '约 ' + set.wordCount + ' 词</span><span>' + icon('list') + set.questions.length + ' 题</span><span>' + icon('award') + '每题 ' + set.perScore + ' 分 · 满分 ' + set.maxScore + ' 分</span><span>' + icon('clock') + '建议 ' + set.minutes + ' 分钟</span></div>' +
        '<div class="q-card-foot">' +
          (r ? '<span class="q-score"><b>' + r.score + '</b><span>/ ' + r.max + ' 分 · 答对 ' + r.correct + ' / ' + r.total + ' 题</span></span>' : '<span class="q-go">开始做题 ' + icon('right') + '</span>') +
          '<span class="q-go">' + (r ? '查看解析 ' : '') + icon('right') + '</span>' +
        '</div>' +
      '</button>';
    }).join('') : '<div class="empty">' + icon('search') + '<p>没有符合条件的阅读题</p><small>试试切换卷别或状态筛选</small></div>';

    return '<header class="page-head">' +
        '<div class="eyebrow">MODULE 02 · READING COMPREHENSION</div>' +
        '<h1>阅读练习</h1>' +
        '<p class="lead">收录 ' + READING.length + ' 套考研英语一/二阅读理解真题（Text 1 / Text 2），共 ' + TOTAL_QUESTIONS + ' 道单选题。按考研英语标准每题 ' + READING[0].perScore + ' 分，提交后对照标准答案自动判分并给出逐题解析。</p>' +
        '<div class="head-stats">' +
          '<div class="hstat"><span>套题</span><strong>' + READING.length + '<em> 套</em></strong></div>' +
          '<div class="hstat"><span>题目</span><strong>' + TOTAL_QUESTIONS + '<em> 题</em></strong></div>' +
          '<div class="hstat"><span>已做</span><strong>' + c.read.done + '<em> / ' + READING.length + ' 套</em></strong></div>' +
          '<div class="hstat accent"><span>阅读平均正确率</span><strong>' + (c.read.max ? pct(c.readRate) + '<em>%</em>' : '—') + '</strong></div>' +
        '</div>' +
      '</header>' +
      '<div class="toolbar">' +
        '<div class="chips">' + paperChips + '</div>' +
        '<div class="chips">' + statusChips + '</div>' +
        '<span class="spacer"></span>' +
        '<label class="search-box">' + icon('search') + '<input id="readSearch" value="' + esc(ui.rQuery) + '" placeholder="搜索主题、年份或卷别" autocomplete="off" /></label>' +
      '</div>' +
      '<div class="toolbar-note" style="margin:-8px 0 12px">共 ' + list.length + ' 套题</div>' +
      '<div class="q-grid">' + cards + '</div>';
  }

  /* ================= 模块二：阅读详情 ================= */
  function viewReadingDetail(id) {
    var set = SET_MAP[id];
    if (!set) {
      return '<div class="empty">' + icon('doc') + '<p>未找到这套阅读题</p><div style="margin-top:12px"><button class="btn sm" data-action="sd-nav" data-route="reading">返回阅读列表</button></div></div>';
    }
    var idx = READING.indexOf(set);
    var prev = READING[idx - 1], next = READING[idx + 1];
    var stored = S.readingResult(id);
    var submitted = !!stored;
    var picks = submitted ? stored.answers.slice() : (ui.readPicks[id] || []);
    var details = submitted ? G.gradeReading(set, picks).details : null;
    var answered = 0;
    picks.forEach(function (p) { if (p !== undefined && p !== null && p >= 0) answered++; });
    var missing = ui.readMissing || [];

    var passage = '<aside class="passage-card">' +
      '<div class="passage-head"><span class="tag ' + paperClass(set) + '">' + esc(set.paper) + ' · Text ' + set.textNo + '</span><span class="tag read">阅读理解</span><span class="tag">' + esc(set.topic) + '</span></div>' +
      '<h1 class="passage-title">' + esc(set.title) + '</h1>' +
      '<div class="passage-meta"><span>' + esc(set.year) + ' 考研' + esc(set.paper) + ' 真题</span><span>约 ' + set.wordCount + ' 词</span><span>' + set.questions.length + ' 题 · ' + set.maxScore + ' 分</span></div>' +
      '<div class="passage-body">' + set.passage.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + '</div>' +
    '</aside>';

    var qHtml = set.questions.map(function (q, qi) {
      var det = details ? details[qi] : null;
      var picked = picks[qi];
      var opts = q.options.map(function (opt, oi) {
        var cls = '';
        if (det) {
          if (det.answer === 'ABCD'.charAt(oi)) cls = ' correct';
          else if (picked === oi) cls = ' wrong';
        } else if (picked === oi) cls = ' selected';
        return '<button class="opt' + cls + '" data-action="sd-pick-option" data-set="' + esc(set.id) + '" data-q="' + qi + '" data-o="' + oi + '"' + (submitted ? ' disabled' : '') + '>' +
          '<span class="ol">' + 'ABCD'.charAt(oi) + '</span><span class="ot">' + esc(opt) + '</span></button>';
      }).join('');
      var resBadge = det ? '<span class="qi-result ' + (det.ok ? 'ok' : 'no') + '">' + (det.ok ? '回答正确 +' + set.perScore : '回答错误 0') + '</span>' : '';
      var explain = det ? '<div class="explain"><b class="' + (det.ok ? 'ok' : 'no') + '">' + (det.ok ? icon('check') : icon('x')) + '正确答案 ' + det.answer + (det.ok ? '' : '（你的选择：' + (det.pickedLetter || '未作答') + '）') + '</b>' + esc(q.explain) + '</div>' : '';
      return '<div class="q-item' + (missing.indexOf(qi) >= 0 ? ' unanswered' : '') + '" id="q-' + qi + '">' +
        '<div class="qi-head"><span class="qi-no">' + q.no + '</span><span class="qi-tag">第 ' + (qi + 1) + ' 题 · ' + set.perScore + ' 分</span>' + resBadge + '</div>' +
        '<div class="qi-stem">' + esc(q.q) + '</div>' +
        '<div class="opts">' + opts + '</div>' + explain +
      '</div>';
    }).join('');

    var headRight = submitted
      ? '<span class="quiz-score' + (stored.rate >= 0.8 ? '' : stored.rate >= 0.6 ? ' mid' : ' low') + '"><b>' + stored.score + '</b><span>/ ' + stored.max + ' 分 · 答对 ' + stored.correct + ' / ' + stored.total + '</span></span>' +
        '<button class="btn sm" data-action="sd-redo-reading" data-id="' + esc(set.id) + '">' + icon('refresh') + '重做本题</button>'
      : '<span class="quiz-progress">已答 <b id="quizAnswered">' + answered + '</b> / ' + set.questions.length + '</span>' +
        '<button class="btn primary" data-action="sd-submit-reading" data-id="' + esc(set.id) + '">' + icon('award') + '提交并核对答案</button>';

    var foot = submitted
      ? '<div class="quiz-foot"><span class="note">' + (stored.rate >= 0.8 ? '表现不错！可对照解析复盘干扰项设置。' : stored.rate >= 0.6 ? '基础尚可，建议逐题回原文定位错题依据。' : '错题较多，建议先精读原文再重做一遍。') + '</span>' +
        '<span class="pager">' + (next ? '<button data-action="sd-open-set" data-id="' + esc(next.id) + '">下一套' + icon('right') + '</button>' : '') + '</span></div>'
      : '<div class="quiz-foot"><span class="note">' + icon('info') + ' 全部作答后提交，系统按标准答案自动判分（每题 ' + set.perScore + ' 分）。</span>' +
        '<span class="pager"><button data-action="sd-open-set" data-id="' + (next ? esc(next.id) : '') + '"' + (next ? '' : ' disabled') + '>下一套' + icon('right') + '</button></span></div>';

    return '<div class="detail-top">' +
        '<button class="back-btn" data-action="sd-nav" data-route="reading">' + icon('left') + '返回列表</button>' +
        '<div class="crumbs">阅读练习 <span>/</span> <b>' + esc(set.year) + ' 考研' + esc(set.paper) + ' · Text ' + set.textNo + '</b></div>' +
        '<div class="pager">' +
          '<button data-action="sd-open-set" data-id="' + (prev ? esc(prev.id) : '') + '"' + (prev ? '' : ' disabled') + '>' + icon('left') + '上一套</button>' +
          '<button data-action="sd-open-set" data-id="' + (next ? esc(next.id) : '') + '"' + (next ? '' : ' disabled') + '>下一套' + icon('right') + '</button>' +
        '</div>' +
      '</div>' +
      '<div class="read-grid">' + passage +
        '<div class="quiz-col">' +
          '<div class="quiz-head"><div class="qh-left"><strong>' + set.questions.length + ' 道单选题 · 每题 ' + set.perScore + ' 分</strong><span>' + (submitted ? '已提交 · 可查看正确答案与解析' : '阅读左侧文章后作答，提交后自动判分') + '</span></div>' +
          '<div class="qh-right">' + headRight + '</div></div>' +
          qHtml + foot +
        '</div>' +
      '</div>';
  }

  /* ================= 成绩统计 ================= */
  function viewStats() {
    var c = computeStats();
    var st = S.state();
    var writeAvg = c.write.max ? Math.round(c.write.score / c.write.max * 100) : null;
    var transAvg = c.trans.max ? Math.round(c.trans.score / c.trans.max * 100) : null;

    var wDimNames = { content: '内容与任务', org: '结构与连贯', lang: '语言表达', gram: '语法与规范' };
    var tDimNames = { acc: '忠实准确', comp: '完整度', flu: '流畅表达', lang: '语言规范' };
    function dimBars(bucket, names) {
      var keys = Object.keys(names).filter(function (k) { return bucket[k] && bucket[k].n; });
      if (!keys.length) return '<p class="s-empty">还没有评分数据，完成一篇写作或翻译后这里会显示各维度平均得分率。</p>';
      return '<div class="bar-list">' + keys.map(function (k) {
        var v = bucket[k].sum / bucket[k].n;
        return '<div class="bar-row' + (v >= 0.8 ? ' good' : '') + '"><span class="bar-label">' + names[k] + '</span><span class="bar-track"><i style="width:' + pct(v) + '%"></i></span><span class="bar-val">' + pct(v) + '%</span></div>';
      }).join('') + '</div>';
    }

    var readBars = '<div class="bar-list">' + READING.map(function (set) {
      var r = st.reading[set.id];
      var v = r ? r.rate : 0;
      return '<div class="bar-row' + (r && v >= 0.8 ? ' good' : '') + '"><span class="bar-label">' + esc(set.year + ' ' + (set.paper === '英语一' ? '英一' : '英二') + ' T' + set.textNo) + '</span><span class="bar-track"><i style="width:' + pct(v) + '%"></i></span><span class="bar-val">' + (r ? r.score + '/' + r.max : '—') + '</span></div>';
    }).join('') + '</div>';

    var attempts = st.attempts.slice(0, 20);
    var recent = attempts.length ? '<div class="recent-list">' + attempts.map(function (a) {
      var ic = a.module === 'read' ? 'book' : a.module === 'trans' ? 'translate' : 'pen';
      var modName = a.module === 'read' ? '阅读' : a.module === 'trans' ? '翻译' : '写作';
      var rateCls = a.rate >= 0.8 ? '' : a.rate >= 0.6 ? ' warn' : ' low';
      return '<button class="recent-row" data-action="sd-open-recent" data-module="' + esc(a.module) + '" data-id="' + esc(a.id) + '">' +
        '<span class="r-ico ' + esc(a.module) + '">' + icon(ic) + '</span>' +
        '<span class="r-main"><b>' + esc(a.title) + '</b><small>' + modName + ' · ' + fmtTime(a.time) + '</small></span>' +
        '<span class="r-rate">' + pct(a.rate) + '%</span>' +
        '<span class="r-score"><b class="' + rateCls + '">' + a.score + '<small> / ' + a.max + '</small></b></span>' +
      '</button>';
    }).join('') + '</div>' : '<p class="s-empty">还没有作答记录。到「作文翻译练习」或「阅读练习」完成一套题后，成绩会自动汇总到这里。</p>';

    return '<header class="page-head">' +
        '<div class="eyebrow">OVERALL REPORT · 总分统计</div>' +
        '<h1>成绩统计</h1>' +
        '<p class="lead">汇总作文、翻译与阅读的练习进度与得分情况。总分按每道题的最新成绩累加，作答次数包含重复练习。</p>' +
      '</header>' +
      '<div class="stat-cards">' +
        '<div class="stat-card accent"><span>累计总分</span><strong>' + (Math.round(c.totalScore * 10) / 10) + '<small> / ' + (Math.round(c.totalMax * 10) / 10) + ' 分</small></strong><small>已完成 ' + c.doneSets + ' / ' + c.totalSets + ' 题（套）</small></div>' +
        '<div class="stat-card good"><span>平均得分率</span><strong>' + (c.totalMax ? pct(c.totalRate) + '<small>%</small>' : '—') + '</strong><small>按已完成题目计算</small></div>' +
        '<div class="stat-card"><span>作答次数</span><strong>' + c.attempts + '<small> 次</small></strong><small>写作 ' + attemptsCount('write') + ' · 翻译 ' + attemptsCount('trans') + ' · 阅读 ' + attemptsCount('read') + '</small></div>' +
        '<div class="stat-card"><span>阅读正确率</span><strong>' + (c.read.max ? pct(c.readRate) + '<small>%</small>' : '—') + '</strong><small>已答对 ' + c.read.correct + ' / ' + c.read.questions + ' 题</small></div>' +
      '</div>' +
      '<div class="stats-grid">' +
        '<section class="s-card">' +
          '<div class="s-card-head"><h3>' + icon('pen') + '作文翻译练习</h3><button class="link" data-action="sd-nav" data-route="writing">去练习' + icon('right') + '</button></div>' +
          '<div class="s-split">' +
            '<div class="s-cell"><span>写作 · 已练 ' + c.write.done + ' / ' + c.write.count + ' 篇</span><b>' + (writeAvg === null ? '—' : writeAvg + '<small>% 平均得分率</small>') + '</b></div>' +
            '<div class="s-cell"><span>翻译 · 已练 ' + c.trans.done + ' / ' + c.trans.count + ' 篇</span><b>' + (transAvg === null ? '—' : transAvg + '<small>% 平均得分率</small>') + '</b></div>' +
          '</div>' +
          '<div class="sec-title" style="margin-top:4px">' + icon('edit') + '写作四维平均</div>' + dimBars(c.writeDims, wDimNames) +
          '<div class="sec-title">' + icon('translate') + '翻译四维平均</div>' + dimBars(c.transDims, tDimNames) +
        '</section>' +
        '<section class="s-card">' +
          '<div class="s-card-head"><h3>' + icon('book') + '阅读练习</h3><button class="link" data-action="sd-nav" data-route="reading">去练习' + icon('right') + '</button></div>' +
          '<div class="s-split">' +
            '<div class="s-cell"><span>已完成套数</span><b>' + c.read.done + '<small> / ' + c.read.sets + ' 套</small></b></div>' +
            '<div class="s-cell"><span>累计阅读得分</span><b>' + c.read.score + '<small> / ' + c.read.max + ' 分</small></b></div>' +
          '</div>' +
          '<div class="sec-title" style="margin-top:4px">' + icon('chart') + '各套得分 <small>每题 2 分 · 满分 10 分</small></div>' + readBars +
        '</section>' +
      '</div>' +
      '<section class="s-card">' +
        '<div class="s-card-head"><h3>' + icon('clock') + '最近作答记录</h3><button class="btn ghost sm" data-action="sd-reset-all">' + icon('trash') + '清空全部记录</button></div>' +
        recent +
      '</section>';
  }
  function attemptsCount(mod) {
    return S.attempts().filter(function (a) { return a.module === mod; }).length;
  }

  /* ================= 主渲染（嵌入主应用 #view 内） ================= */
  function buildPage(name, id) {
    ui.current = { name: name || 'writing', id: id || '' };
    if (name === 'item') return viewWritingDetail(id);
    if (name === 'versions') return viewVersions(id);
    if (name === 'reading') return viewReadingList();
    if (name === 'read') return viewReadingDetail(id);
    if (name === 'stats') return viewStats();
    return viewWritingList();
  }
  function page(name, id) {
    return '<div class="sd-page">' + buildPage(name, id) + '</div>';
  }
  function afterRender(name, id) {
    if (name === 'item') { var ta = doc.getElementById('answerInput'); if (ta) updateCounter(); }
  }
  function refresh() {
    var root = doc.getElementById('scoreRoot');
    if (!root || !ui.current) return;
    root.innerHTML = page(ui.current.name, ui.current.id);
  }

  /* ================= 作答交互 ================= */
  function currentAnswerItem() {
    var c = ui.current || {};
    return c.name === 'item' && c.id ? ITEM_MAP[c.id] : null;
  }
  function updateCounter() {
    var item = currentAnswerItem();
    var ta = doc.getElementById('answerInput');
    var el = doc.getElementById('answerCounter');
    if (!item || !ta || !el) return;
    var val = ta.value;
    if (item.module === 'write') {
      var w = G.countWords(val);
      var cls = w === 0 ? '' : (w < item.wordMin ? ' low' : (w > item.wordMax ? ' high' : ' ok'));
      var tail = w === 0 ? '尚未输入' : (w < item.wordMin ? '还差 ' + (item.wordMin - w) + ' 词' : (w > item.wordMax ? '超出 ' + (w - item.wordMax) + ' 词' : '符合要求'));
      el.innerHTML = '词数 <b>' + w + '</b> / 要求 ' + item.wordMin + '–' + item.wordMax + ' 词 <span class="' + cls + '">' + tail + '</span>';
    } else if (item.direction === 'zh2en') {
      var w2 = G.countWords(val);
      el.innerHTML = '译文字数 <b>' + w2 + '</b> 词 · 参考约 ' + G.countWords(item.ref) + ' 词';
    } else {
      var c = G.countCjk(val);
      el.innerHTML = '译文汉字数 <b>' + c + '</b> 字 · 参考约 ' + G.countCjk(item.ref) + ' 字';
    }
  }
  function submitAnswer() {
    var item = currentAnswerItem();
    var ta = doc.getElementById('answerInput');
    if (!item || !ta) return;
    var text = ta.value.trim();
    if (!text) { toast('请先输入你的作答内容'); ta.focus(); return; }
    if (item.module === 'write' && G.countWords(text) < 15) {
      toast('内容过少，至少写几个完整句子再提交吧');
      ta.focus();
      return;
    }
    var res = item.module === 'write' ? G.gradeWriting(item, text) : G.gradeTranslation(item, text);
    var from = (ui.reviseFrom && ui.reviseFrom.id === item.id) ? ui.reviseFrom.n : 0;
    var v = S.saveResult(item, res, text, { basedOn: from });
    ui.reviseFrom = null;
    refresh();
    var card = doc.getElementById('resultCard');
    if (card && card.scrollIntoView) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
    toast('已保存' + versionLabel(v.n) + '：' + res.score + ' / ' + res.max + ' 分');
  }
  function clearAnswer() {
    var item = currentAnswerItem();
    if (!item) return;
    var has = !!S.draft(item.id) || !!S.result(item.id);
    if (has && !global.confirm('确定清空当前作答与评分结果吗？已提交的历史版本仍会保留，可在“版本记录”中查看。')) return;
    ui.reviseFrom = null;
    S.clearDraft(item.id);
    S.clearResult(item.id);
    refresh();
    var ta = doc.getElementById('answerInput');
    if (ta) ta.focus();
    toast('已清空，可以重新作答');
  }

  function reviseFromVersion(id, n) {
    var item = ITEM_MAP[id];
    if (!item) return;
    var list = S.versions(id);
    if (!list.length) { go('writing/' + id); return; }
    var v = n ? S.version(id, Number(n)) : list[list.length - 1];
    if (!v) return;
    var nextN = list[list.length - 1].n + 1;
    if (nextN <= v.n) nextN = v.n + 1;
    ui.reviseFrom = { id: id, n: v.n, next: nextN };
    S.setDraft(id, v.text || '');
    go('writing/' + id);
    toast('已载入' + versionLabel(v.n) + '原文，修改后提交会生成' + versionLabel(nextN));
  }

  /* ================= 阅读交互 ================= */
  function pickOption(setId, qi, oi) {
    var set = SET_MAP[setId];
    if (!set || S.readingResult(setId)) return;
    var picks = ui.readPicks[setId] || [];
    picks[qi] = oi;
    ui.readPicks[setId] = picks;
    if (ui.readMissing) ui.readMissing = ui.readMissing.filter(function (x) { return x !== qi; });
    // 局部更新，避免文章滚动位置被重置
    var qEl = doc.getElementById('q-' + qi);
    if (qEl) {
      qEl.classList.remove('unanswered');
      Array.prototype.forEach.call(qEl.querySelectorAll('.opt'), function (btn) {
        var o = Number(btn.getAttribute('data-o'));
        btn.classList.toggle('selected', o === oi);
      });
    }
    var counter = doc.getElementById('quizAnswered');
    if (counter) {
      var n = 0;
      picks.forEach(function (p) { if (p !== undefined && p !== null && p >= 0) n++; });
      counter.textContent = n;
    }
  }
  function submitReading(setId) {
    var set = SET_MAP[setId];
    if (!set) return;
    var picks = ui.readPicks[setId] || [];
    var missing = [];
    set.questions.forEach(function (q, i) { if (picks[i] === undefined || picks[i] === null || picks[i] < 0) missing.push(i); });
    if (missing.length) {
      ui.readMissing = missing;
      refresh();
      var first = doc.getElementById('q-' + missing[0]);
      if (first && first.scrollIntoView) first.scrollIntoView({ behavior: 'smooth', block: 'center' });
      toast('还有 ' + missing.length + ' 题未作答，请先完成再提交');
      return;
    }
    ui.readMissing = null;
    var res = G.gradeReading(set, picks);
    S.saveReading(set, res);
    refresh();
    toast('已判分：' + res.score + ' / ' + res.max + ' 分，答对 ' + res.correct + ' / ' + res.total + ' 题');
  }
  function redoReading(setId) {
    var set = SET_MAP[setId];
    if (!set) return;
    if (!global.confirm('确定重做这套阅读题吗？上次成绩会从“最新成绩”中移除（历史作答记录仍保留在成绩统计中）。')) return;
    S.clearReading(setId);
    delete ui.readPicks[setId];
    ui.readMissing = null;
    refresh();
    global.scrollTo(0, 0);
    toast('已重置，可以重新作答');
  }

  /* ================= 事件（仅处理打分模块内部，动作统一带 sd- 前缀） ================= */
  function inScore(target) {
    return !!(target && target.closest && target.closest('#scoreRoot'));
  }

  doc.addEventListener('click', function (e) {
    if (!inScore(e.target)) return;
    var t = e.target.closest('[data-action]');
    if (!t) return;
    var a = t.getAttribute('data-action') || '';
    if (a.indexOf('sd-') !== 0) return;
    a = a.slice(3);
    if (a === 'nav') { go(t.getAttribute('data-route') || 'writing'); return; }
    if (a === 'open-item') {
      var id = t.getAttribute('data-id');
      if (!id) return;
      if (t.getAttribute('data-next') === '1') {
        var cur = currentAnswerItem();
        var ni = cur ? ITEMS.indexOf(cur) + 1 : -1;
        if (ni >= 0 && ni < ITEMS.length) { go('writing/' + ITEMS[ni].id); return; }
        go('writing'); return;
      }
      go('writing/' + id); return;
    }
    if (a === 'open-essay') {
      var eid = t.getAttribute('data-id');
      var fid = t.getAttribute('data-from');
      if (!eid) return;
      global.location.hash = '#/essay?id=' + encodeURIComponent(eid) + (fid ? '&from=grading&src=' + encodeURIComponent(fid) : '');
      return;
    }
    if (a === 'open-versions') {
      var vid = t.getAttribute('data-id');
      var vnum = t.getAttribute('data-v');
      if (vid) go('versions/' + vid + (vnum ? '/' + vnum : ''));
      return;
    }
    if (a === 'view-version') {
      var vid2 = t.getAttribute('data-id');
      var vn = Number(t.getAttribute('data-n'));
      var cp = hashParams().cmp;
      if (vid2) go('versions/' + vid2 + '/' + vn + (cp ? '/' + cp : ''));
      return;
    }
    if (a === 'compare-version') {
      var cid = t.getAttribute('data-id');
      var cn = Number(t.getAttribute('data-n'));
      var all = S.versions(cid);
      if (all.length < 2) { toast('至少提交两个版本后才能对比'); return; }
      var params = hashParams();
      var base = Number(params.v) || all[all.length - 1].n;
      if (base === cn) base = S.version(cid, cn - 1) ? cn - 1 : cn + 1;
      if (!S.version(cid, base) || base === cn) { toast('请选择另一版本进行对比'); return; }
      go('versions/' + cid + '/' + base + '/' + cn);
      return;
    }
    if (a === 'exit-compare') {
      var eid = t.getAttribute('data-id') || hashParams().id;
      go('versions/' + eid + '/' + (Number(hashParams().v) || 1));
      return;
    }
    if (a === 'revise') {
      reviseFromVersion(t.getAttribute('data-id'), t.getAttribute('data-n'));
      return;
    }
    if (a === 'open-set') {
      var sid = t.getAttribute('data-id');
      if (!sid) return;
      go('reading/' + sid); return;
    }
    if (a === 'open-recent') {
      var mod = t.getAttribute('data-module');
      var rid = t.getAttribute('data-id');
      go((mod === 'read' ? 'reading/' : 'writing/') + rid);
      return;
    }
    if (a === 'w-kind') { ui.wKind = t.getAttribute('data-val'); refresh(); return; }
    if (a === 'w-source') { ui.wSource = t.getAttribute('data-val'); refresh(); return; }
    if (a === 'w-status') { ui.wStatus = t.getAttribute('data-val'); refresh(); return; }
    if (a === 'r-paper') { ui.rPaper = t.getAttribute('data-val'); refresh(); return; }
    if (a === 'r-status') { ui.rStatus = t.getAttribute('data-val'); refresh(); return; }
    if (a === 'submit-answer') { submitAnswer(); return; }
    if (a === 'clear-answer') { clearAnswer(); return; }
    if (a === 'focus-answer') {
      var ta = doc.getElementById('answerInput');
      if (ta) { ta.scrollIntoView({ behavior: 'smooth', block: 'center' }); ta.focus(); }
      return;
    }
    if (a === 'pick-option') {
      pickOption(t.getAttribute('data-set'), Number(t.getAttribute('data-q')), Number(t.getAttribute('data-o')));
      return;
    }
    if (a === 'submit-reading') { submitReading(t.getAttribute('data-id')); return; }
    if (a === 'redo-reading') { redoReading(t.getAttribute('data-id')); return; }
    if (a === 'reset-all') {
      if (global.confirm('确定清空全部打分记录、评分结果与草稿吗？此操作不可恢复。')) {
        S.resetAll();
        ui.readPicks = {}; ui.readMissing = null;
        refresh();
        toast('已清空全部打分记录');
      }
      return;
    }
  });

  doc.addEventListener('input', function (e) {
    var el = e.target;
    if (!el || !el.id) return;
    if (el.id === 'answerInput') {
      if (!inScore(el)) return;
      var item = currentAnswerItem();
      if (item) S.setDraft(item.id, el.value);
      updateCounter();
      return;
    }
    if (el.id === 'writeSearch') {
      ui.wQuery = el.value;
      var p = el.selectionStart;
      refresh();
      var n = doc.getElementById('writeSearch');
      if (n) { n.focus(); n.setSelectionRange(p, p); }
      return;
    }
    if (el.id === 'readSearch') {
      ui.rQuery = el.value;
      var p2 = el.selectionStart;
      refresh();
      var n2 = doc.getElementById('readSearch');
      if (n2) { n2.focus(); n2.setSelectionRange(p2, p2); }
    }
  });

  doc.addEventListener('change', function (e) {
    if (!inScore(e.target)) return;
    if (e.target.id === 'cmpA' || e.target.id === 'cmpB') {
      var selA = doc.getElementById('cmpA'), selB = doc.getElementById('cmpB');
      if (!selA || !selB) return;
      var va = Number(selA.value), vb = Number(selB.value);
      if (va === vb) { toast('请选择两个不同的版本'); return; }
      go('versions/' + (hashParams().id || '') + '/' + vb + '/' + va);
    }
  });

  doc.addEventListener('keydown', function (e) {
    if (e.target && e.target.id === 'answerInput' && (e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      submitAnswer();
    }
  });

  global.ScoreDesk = { page: page, afterRender: afterRender, refresh: refresh, go: go, ui: ui, ITEMS: ITEMS, READING: READING, versionLabel: versionLabel };
})(window);
