/* VocabStep · 界面与交互 */
(function (global) {
  'use strict';

  var S = global.VocabStore;
  var W = S.WORDS;
  var doc = document;

  /* ---------------- 基础工具 ---------------- */

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function escRe(s) { return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

  function pct(a, b) { return b ? Math.round(a / b * 100) : 0; }

  function icon(name, cls) {
    var p = {
      home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9 21v-6h6v6"/>',
      study: '<rect x="3" y="5" width="14" height="16" rx="2"/><path d="M7 3h11a3 3 0 0 1 3 3v13"/>',
      review: '<path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 3v6h-6"/>',
      quiz: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="m8 12 3 3 5-6"/>',
      grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
      book: '<path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v18H6.5A2.5 2.5 0 0 0 4 22z"/><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>',
      chart: '<path d="M4 20V11"/><path d="M10 20V4"/><path d="M16 20v-7"/><path d="M22 20H2"/>',
      calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/>',
      settings: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
      speaker: '<path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15 9a4 4 0 0 1 0 6M18 6a8 8 0 0 1 0 12"/>',
      star: '<path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.4l6.1-.9z"/>',
      flame: '<path d="M12 22c4 0 7-2.7 7-6.5 0-4-3-5.5-3-9.5-2 1-3 3-3 5-1.5-1-2-3-2-5-3 2.5-6 5.5-6 9.5C5 19.3 8 22 12 22z"/>',
      close: '<path d="M6 6l12 12M18 6 6 18"/>',
      search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
      right: '<path d="M5 12h14M13 6l6 6-6 6"/>',
      left: '<path d="M19 12H5M11 18l-6-6 6-6"/>',
      check: '<path d="m5 12 5 5L20 7"/>',
      download: '<path d="M12 3v12M7 11l5 5 5-5M4 21h16"/>',
      upload: '<path d="M12 21V9M7 13l5-5 5 5M4 3h16"/>',
      moon: '<path d="M20 15.5A8.5 8.5 0 0 1 8.5 4 8.5 8.5 0 1 0 20 15.5z"/>',
      sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
      reset: '<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 3v6h6"/>',
      target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
      clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
      info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
      layers: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
      spark: '<path d="M12 2v20M2 12h20M5 5l14 14M19 5 5 19"/>',
      pen: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
      root: '<path d="M12 21v-8"/><path d="M12 13c0-3-3-4-6-4M12 13c0-3 3-4 6-4"/><path d="M6 9c0-2-2-3-4-3M18 9c0-2 2-3 4-3"/><circle cx="12" cy="22" r="1"/>',
      topic: '<path d="M4 6h16M4 12h16M4 18h10"/><circle cx="18" cy="18" r="2"/>',
      note: '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 12h7M9 16h7"/>',
      headphones: '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="2" y="14" width="4" height="6" rx="1.5"/><rect x="18" y="14" width="4" height="6" rx="1.5"/>',
      flag: '<path d="M5 21V4M5 4h11l-2 3 2 3H5"/>'
    };
    return '<svg class="icon ' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (p[name] || '') + '</svg>';
  }

  function speak(word) {
    if (!('speechSynthesis' in global)) { toast('当前浏览器不支持朗读'); return; }
    global.speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(word);
    u.lang = S.settings().accent || 'en-US';
    u.rate = 0.9;
    global.speechSynthesis.speak(u);
  }

  var toastTimer;
  function toast(msg) {
    var t = doc.getElementById('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2200);
  }

  function highlight(word) {
    var forms = word.hl && word.hl.length ? word.hl.slice() : [word.w];
    forms.sort(function (a, b) { return b.length - a.length; });
    if (!forms.length) return esc(word.e);
    var re = new RegExp('\\b(' + forms.map(escRe).join('|') + ')\\b', 'gi');
    return esc(word.e).replace(re, '<mark>$1</mark>');
  }

  function intervalText(min) {
    if (!min) return '—';
    if (min < 60) return min + ' 分钟后';
    if (min < 1440) return Math.round(min / 60) + ' 小时后';
    var d = Math.round(min / 1440);
    return d >= 30 ? Math.round(d / 30) + ' 个月后' : d + ' 天后';
  }

  function ring(percent, size, width, color, center, sub) {
    var r = (size - width) / 2;
    var c = 2 * Math.PI * r;
    var off = c * (1 - Math.max(0, Math.min(100, percent)) / 100);
    return '<div class="ring" style="width:' + size + 'px;height:' + size + 'px">' +
      '<svg viewBox="0 0 ' + size + ' ' + size + '">' +
      '<circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" class="ring-bg" stroke-width="' + width + '"/>' +
      '<circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" stroke="' + color + '" stroke-width="' + width + '" stroke-linecap="round" stroke-dasharray="' + c + '" stroke-dashoffset="' + off + '" transform="rotate(-90 ' + size / 2 + ' ' + size / 2 + ')"/>' +
      '</svg><div class="ring-label"><strong>' + center + '</strong><span>' + sub + '</span></div></div>';
  }

  function barChart(data, opts) {
    opts = opts || {};
    var w = 620, h = 190, pad = 30;
    var max = Math.max(1, data.reduce(function (m, d) { return Math.max(m, d.a || 0, d.b || 0); }, 0));
    var n = data.length || 1;
    var slot = (w - pad * 2) / n;
    var bw = Math.min(18, slot * 0.5);
    var html = '<svg class="chart" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none">';
    [0, 0.5, 1].forEach(function (f) {
      var y = pad + (h - pad * 2) * f;
      html += '<line x1="' + pad + '" y1="' + y + '" x2="' + (w - pad) + '" y2="' + y + '" class="grid-line"/>';
    });
    data.forEach(function (d, i) {
      var x = pad + i * slot + slot / 2 - bw;
      var ah = (h - pad * 2) * ((d.a || 0) / max);
      var bh = (h - pad * 2) * ((d.b || 0) / max);
      var base = h - pad;
      if (d.a) html += '<rect x="' + x + '" y="' + (base - ah) + '" width="' + bw + '" height="' + ah + '" rx="3" class="bar-a"/>';
      if (d.b) html += '<rect x="' + (x + bw + 2) + '" y="' + (base - bh) + '" width="' + bw + '" height="' + bh + '" rx="3" class="bar-b"/>';
      if (i % Math.ceil(n / 7) === 0 || n <= 7) html += '<text x="' + (pad + i * slot + slot / 2) + '" y="' + (h - 8) + '" class="bar-label">' + esc(d.label || i) + '</text>';
    });
    html += '</svg>';
    if (opts.legend) html += '<div class="legend"><span><i class="dot a"></i>新学</span><span><i class="dot b"></i>复习</span></div>';
    return html;
  }

  function donut(parts, colors, center, sub) {
    var size = 180, r = 68, c = 2 * Math.PI * r, acc = 0;
    var html = '<div class="donut-wrap"><svg viewBox="0 0 ' + size + ' ' + size + '">';
    parts.forEach(function (v, i) {
      if (!v) return;
      var frac = v / parts.reduce(function (a, b) { return a + b; }, 0);
      var len = c * frac;
      html += '<circle cx="90" cy="90" r="' + r + '" fill="none" stroke="' + colors[i] + '" stroke-width="22" stroke-dasharray="' + len + ' ' + (c - len) + '" stroke-dashoffset="' + (-acc) + '" transform="rotate(-90 90 90)"/>';
      acc += len;
    });
    html += '</svg><div class="ring-label"><strong>' + center + '</strong><span>' + sub + '</span></div></div>';
    return html;
  }

  /* ---------------- 应用状态 ---------------- */

  var ui = {
    bookTab: 'unfamiliar',
    bookQuery: '',
    starQuery: '',
    dictLevel: 'all',
    personalQuery: '',
    personalForm: { w: '', p: '', m: '', e: '', et: '' },
    personalError: '',
    personalLoading: false,
    lookupSource: '',
    dictQuery: '',
    cet6Query: '',
    netemQuery: '',
    slangCat: '全部',
    slangQuery: '',
    slangTab: 'idiom',
    transCat: '全部',
    transQuery: '',
    essayQuery: '',
    essayType: 'all',
    essayId: '',
    pendingSel: null,
    groupFilter: 'all',
    groupPage: 1,
    quizTypes: ['meaning', 'word'],
    quizScope: 'due',
    quizCount: 10,
    rootQuery: '',
    rootOpen: null,
    topicKey: null,
    reviewFlip: {},
    reviewFilter: 'all',
    reviewAddOpen: false,
    clozeRevealed: false,
    session: null,
    quiz: null
  };

  var NAV = [
    { route: 'home', name: '首页', icon: 'home', group: '单词学习' },
    { route: 'study', name: '学习新词', icon: 'study' },
    { route: 'review', name: '间隔复习', icon: 'review' },
    { route: 'quiz', name: '练习测试', icon: 'quiz' },
    { route: 'groups', name: '分组学习', icon: 'grid' },
    { route: 'book', name: '我的词单', icon: 'book' },
    { route: 'stars', name: '星标单词', icon: 'star' },
    { route: 'personal', name: '个人词库', icon: 'layers' },
    { route: 'slang', name: '地道表达', icon: 'spark' },
    { route: 'roots', name: '词根串记', icon: 'root' },
    { route: 'topics', name: '主题词群', icon: 'topic' },
    { route: 'essays', name: '作文范文', icon: 'pen' },
    { route: 'reviewbook', name: '复盘本', icon: 'note' },
    { route: 'plan', name: '复习计划', icon: 'calendar' },
    { route: 'stats', name: '学习统计', icon: 'chart' },
    { route: 'grading', name: '作文翻译练习', icon: 'pen', group: '自助打分' },
    { route: 'grading-reading', name: '阅读练习', icon: 'book' },
    { route: 'grading-stats', name: '打分统计', icon: 'target' },
    { route: 'settings', name: '设置', icon: 'settings' }
  ];

  function navActive(n) {
    var r = route();
    if (r === n.route) return true;
    if (n.route === 'grading' && (r === 'grading-item' || r === 'grading-versions')) return true;
    if (n.route === 'grading-reading' && r === 'grading-read') return true;
    return false;
  }

  function hashParam(name) {
    var m = (location.hash || '').match(new RegExp('[?&]' + name + '=([^&]+)'));
    if (!m) return '';
    try { return decodeURIComponent(m[1]); } catch (e) { return m[1]; }
  }

  /* ---------------- 首页励志标语 ---------------- */
  var SLOGANS = global.SLOGAN_DATA || [];
  var SLOGAN_KEY = 'hesh_slogan_last_v1';
  var lastSloganIdx = -1;
  var currentSloganIdx = -1;
  try {
    var savedSlogan = parseInt(global.localStorage.getItem(SLOGAN_KEY), 10);
    if (!isNaN(savedSlogan) && savedSlogan >= 0) lastSloganIdx = savedSlogan;
  } catch (e) {}
  function pickSlogan() {
    if (!SLOGANS.length) return;
    var n = SLOGANS.length, idx = 0;
    if (n > 1) {
      do { idx = Math.floor(Math.random() * n); } while (idx === lastSloganIdx);
    }
    lastSloganIdx = idx;
    currentSloganIdx = idx;
    try { global.localStorage.setItem(SLOGAN_KEY, String(idx)); } catch (e2) {}
  }
  function currentSlogan() {
    if (currentSloganIdx < 0) pickSlogan();
    return SLOGANS[currentSloganIdx] || null;
  }

  function route() {
    var h = (location.hash || '#/home').replace(/^#\/?/, '');
    return h.split('?')[0] || 'home';
  }

  function go(r) {
    if (location.hash === '#/' + r) render();
    else location.hash = '#/' + r;
  }

  function setTheme(t) {
    doc.documentElement.setAttribute('data-theme', t);
  }

  function shell() {
    var c = S.counts();
    var navHtml = NAV.map(function (n) {
      return (n.group ? '<div class="nav-group">' + n.group + '</div>' : '') +
        '<button class="nav-item' + (navActive(n) ? ' active' : '') + '" data-action="nav" data-route="' + n.route + '">' + icon(n.icon) + '<span>' + n.name + '</span>' +
        (n.route === 'review' && c.due ? '<b class="nav-badge">' + c.due + '</b>' : '') +
        (n.route === 'stars' && c.star ? '<b class="nav-badge">' + c.star + '</b>' : '') + '</button>';
    }).join('');
    doc.getElementById('sidebar').innerHTML =
      '<div class="brand"><div class="brand-mark">' + icon('moon') + '</div><div class="brand-text"><strong>黄昏聆听者</strong><span>专属考研英语复习</span></div></div>' +
      '<div class="nav-list">' + navHtml + '</div>' +
      '<div class="sidebar-foot"><button class="nav-item" data-action="theme">' + icon(S.settings().theme === 'dark' ? 'sun' : 'moon') + '<span>' + (S.settings().theme === 'dark' ? '浅色模式' : '深色模式') + '</span></button>' +
      '<div class="side-tip">' + icon('info') + '<span>进度保存在本机浏览器中</span></div></div>';

    doc.getElementById('mobileNav').innerHTML = [
      { route: 'home', name: '首页', icon: 'home' },
      { route: 'study', name: '学习', icon: 'study' },
      { route: 'review', name: '复习', icon: 'review' },
      { route: 'book', name: '词单', icon: 'book' },
      { route: 'personal', name: '词库', icon: 'layers' },
      { route: 'grading', name: '打分', icon: 'pen' },
      { route: 'stats', name: '统计', icon: 'chart' }
    ].map(function (n) {
      var act = navActive(n) || (n.route === 'grading' && route().indexOf('grading') === 0);
      return '<button class="tab' + (act ? ' active' : '') + '" data-action="nav" data-route="' + n.route + '">' + icon(n.icon) + '<span>' + n.name + '</span>' +
        (n.route === 'review' && c.due ? '<i class="tab-dot"></i>' : '') + '</button>';
    }).join('');
  }

  function header(title, sub) {
    var c = S.counts();
    return '<header class="topbar"><div><h2>' + esc(title) + '</h2>' + (sub ? '<p>' + esc(sub) + '</p>' : '') + '</div>' +
      '<div class="top-actions"><span class="streak-pill">' + icon('flame') + '连续 ' + S.state().streak.current + ' 天</span>' +
      '<span class="count-pill">已掌握 ' + c.mastered + '</span></div></header>';
  }

  var lastHash = null;
  var lastRoute = null;
  function render() {
    setTheme(S.settings().theme === 'dark' ? 'dark' : 'light');
    shell();
    var r = route();
    if (r === 'home' && lastRoute !== 'home') pickSlogan();
    lastRoute = r;
    ui.pendingSel = null;
    var curHash = location.hash || '';
    if (r === 'essay' && curHash !== lastHash) {
      var qm = curHash.match(/[?&]id=([^&]+)/);
      if (qm) {
        try { ui.essayId = decodeURIComponent(qm[1]); } catch (e) { ui.essayId = qm[1]; }
      }
    }
    lastHash = curHash;
    var v = doc.getElementById('view');
    var views = {
      home: viewHome, study: viewStudy, review: viewReview, quiz: viewQuiz,
      groups: viewGroups, book: viewBook, stars: viewStars, personal: viewPersonal, dictionary: viewDictionary,
      dictCet6: viewDictCet6, dictNetem: viewDictNetem, slang: viewSlang,
      essays: viewEssays, essay: viewEssay,
      roots: viewRoots, topics: viewTopics, reviewbook: viewReviewBook,
      plan: viewPlan, stats: viewStats, settings: viewSettings,
      grading: viewGrading, 'grading-item': viewGradingItem, 'grading-versions': viewGradingVersions,
      'grading-reading': viewGradingReading, 'grading-read': viewGradingRead, 'grading-stats': viewGradingStats
    };
    v.innerHTML = (views[r] || viewHome)();
    v.scrollTop = 0;
    doc.documentElement.scrollTop = 0;
    if (r === 'study' || r === 'stars') bindSessionAutoSpeak();
    if (global.ScoreDesk && r.indexOf('grading') === 0) {
      var sName = r === 'grading' ? 'writing' : r === 'grading-item' ? 'item' : r === 'grading-versions' ? 'versions' : r === 'grading-reading' ? 'reading' : r === 'grading-read' ? 'read' : 'stats';
      global.ScoreDesk.afterRender(sName, (r === 'grading-item' || r === 'grading-read') ? hashParam('id') : '');
    }
  }

  /* ---------------- 自助打分（作文翻译 / 阅读） ---------------- */
  function scoreHtml(name, id) {
    var SD = global.ScoreDesk;
    if (!SD) return '<div class="card"><div class="empty"><p>打分模块未加载</p></div></div>';
    return '<div id="scoreRoot" class="sd-root">' + SD.page(name, id || '') + '</div>';
  }
  function viewGrading() { return scoreHtml('writing'); }
  function viewGradingItem() { return scoreHtml('item', hashParam('id')); }
  function viewGradingVersions() { return scoreHtml('versions', hashParam('id')); }
  function viewGradingReading() { return scoreHtml('reading'); }
  function viewGradingRead() { return scoreHtml('read', hashParam('id')); }
  function viewGradingStats() { return scoreHtml('stats'); }

  /* ---------------- 首页 ---------------- */

  function viewHome() {
    var c = S.counts(), p = S.plan(), d = S.dayStats(S.dateKey());
    var learnedPct = pct(c.learned, c.total);
    var days = S.lastDays(7).map(function (x) { return { label: x.label, a: x.stats.newWords, b: x.stats.reviews }; });
    var slog = currentSlogan();
    var SD = global.ScoreDesk;
    var scoreItems = SD && SD.ITEMS ? SD.ITEMS.length : 0;
    var readSets = SD && SD.READING ? SD.READING.length : 0;
    var readQs = SD && SD.READING ? SD.READING.reduce(function (n, st) { return n + st.questions.length; }, 0) : 0;
    var groupsHtml = [];
    for (var g = 1; g <= 8; g++) {
      var gs = S.groupStats(g);
      groupsHtml.push('<button class="mini-group" data-action="group" data-group="' + g + '"><span>第 ' + g + ' 组</span><div class="progress"><i style="width:' + gs.percent + '%"></i></div><small>' + gs.learned + '/' + gs.total + '</small></button>');
    }
    var cdHtml = countdownHtml();
    var stageInfoHome = S.syncStageCursor();
    var hasResume = !!(ui.session && !ui.session.finished && ui.session.scope === 'new');
    return header('学习总览', '黄昏聆听者专属考研英语复习 · 六级 + 考研词汇与真题打分') +
      cdHtml +
      stageProgressHtml() +
      '<section class="hero card">' +
        '<div class="hero-copy"><span class="eyebrow">今日目标</span>' +
        (slog ? '<blockquote class="hero-slogan" id="heroSlogan"><p class="slogan-en">“' + esc(slog.en) + '”</p><span class="slogan-zh">' + esc(slog.zh) + '</span></blockquote>' : '') +
        '<h1>把每一个词，变成你的词。</h1>' +
        '<p>词库共 ' + c.total + ' 词 · 已学习 ' + c.learned + ' 词 · 连续打卡 ' + S.state().streak.current + ' 天</p>' +
        '<div class="hero-actions">' +
          '<button class="btn primary" data-action="start" data-scope="new"' + (stageInfoHome.remaining ? '' : ' disabled') + '>' + icon('study') + '开始新学<span class="btn-count">' + stageInfoHome.remaining + '</span></button>' +
          '<button class="btn secondary" data-action="review-start">' + icon('review') + '复习待办<span class="btn-count">' + p.reviewDue + '</span></button>' +
          (hasResume ? '<button class="btn ghost" data-action="resume-stage">' + icon('right') + '继续上次（第 ' + (Number(ui.session.idx) + 1) + ' 词）</button>' : '') +
        '</div></div>' +
        ring(learnedPct, 148, 13, 'var(--primary)', learnedPct + '%', '总进度') +
      '</section>' +
      '<section class="stat-row">' +
        statCard('今日新学', d.newWords + ' / ' + p.newTarget, '已完成的每日目标', 'study') +
        statCard('今日复习', d.reviews + ' 词', '待复习 ' + p.reviewDue + ' 词', 'review') +
        statCard('累计掌握', c.mastered + ' 词', '熟悉度达到掌握级', 'target') +
        statCard('正确率', c.accuracy + '%', '累计答题正确率', 'chart') +
      '</section>' +
      '<div class="two-col">' +
        '<section class="card"><div class="card-head"><h3>近 7 天学习</h3><button class="link" data-action="nav" data-route="stats">查看统计' + icon('right') + '</button></div>' + barChart(days, { legend: true }) + '</section>' +
        '<section class="card"><div class="card-head"><h3>今日任务</h3><span class="muted">' + S.dateKey() + '</span></div>' +
          dailyChecklistHtml() +
          taskRow('新学 ' + p.newDone + '/' + p.newTarget, pct(p.newDone, p.newTarget)) +
          taskRow('复习 ' + p.reviewDone + '/' + (p.reviewDone + p.reviewDue), pct(p.reviewDone, p.reviewDone + p.reviewDue)) +
          '<button class="btn wide ghost" data-action="nav" data-route="plan">查看复习计划' + icon('right') + '</button>' +
          '<button class="btn wide ghost" data-action="nav" data-route="reviewbook">' + icon('note') + '打开复盘本' + (S.reviewStats().due ? '<span class="btn-count">' + S.reviewStats().due + '</span>' : '') + '</button>' +
        '</section>' +
      '</div>' +
      '<section class="card"><div class="card-head"><h3>分组进度</h3><button class="link" data-action="nav" data-route="groups">全部分组' + icon('right') + '</button></div>' +
      '<div class="mini-groups">' + groupsHtml.join('') + '</div></section>' +
      '<section class="card"><div class="card-head"><h3>自助打分</h3><button class="link" data-action="nav" data-route="grading">进入作文翻译练习' + icon('right') + '</button></div>' +
      '<p class="muted">收录真题作文与翻译 ' + scoreItems + ' 题：按评分标准给出分项得分、要点核对与提分建议；考研阅读 ' + readSets + ' 套 ' + readQs + ' 题：对照标准答案自动判分并附逐题解析。</p>' +
      '<div class="score-entries">' +
        '<button class="btn ghost" data-action="nav" data-route="grading">' + icon('pen') + '作文翻译练习</button>' +
        '<button class="btn ghost" data-action="nav" data-route="grading-reading">' + icon('book') + '阅读练习</button>' +
        '<button class="btn ghost" data-action="nav" data-route="grading-stats">' + icon('target') + '打分统计</button>' +
      '</div></section>' +
      '<section class="card"><div class="card-head"><h3>作文与翻译范文</h3><button class="link" data-action="nav" data-route="essays">进入范文栏目' + icon('right') + '</button></div>' +
      '<p class="muted">六级作文、考研英语一/二范文与翻译范文共 ' + ((global.ESSAY_DATA && global.ESSAY_DATA.items) ? global.ESSAY_DATA.items.length : 0) + ' 篇，中英对照，可标黄、可一键加入个人词库。</p></section>' +
      '<section class="card"><div class="card-head"><h3>更多学习工具</h3></div>' +
      '<p class="muted small">按主题与词根高效串记，把背过的词用进写作；错题统一收进复盘本反复巩固。</p>' +
      '<div class="score-entries">' +
        '<button class="btn ghost" data-action="nav" data-route="roots">' + icon('root') + '词根串记</button>' +
        '<button class="btn ghost" data-action="nav" data-route="topics">' + icon('topic') + '主题词群 · 作文关联词</button>' +
        '<button class="btn ghost" data-action="nav" data-route="reviewbook">' + icon('note') + '复盘本' + (S.reviewStats().due ? '<span class="btn-count">' + S.reviewStats().due + '</span>' : '') + '</button>' +
        '<button class="btn ghost" data-action="nav" data-route="quiz">' + icon('headphones') + '听音拼写</button>' +
      '</div></section>';
  }

  /* ---------------- 倒计时 / 每日任务 ---------------- */

  function countdownHtml() {
    var list = S.countdown();
    if (!list.length) return '';
    return '<section class="countdown-row">' + list.map(function (it, i) {
      var days = it.days;
      var label, cls;
      if (days > 0) { label = days; cls = days <= 30 ? 'urgent' : days <= 100 ? 'soon' : ''; }
      else if (days === 0) { label = '今天'; cls = 'urgent'; }
      else { label = '已过'; cls = 'past'; }
      return '<div class="countdown-card' + (i === 0 ? ' primary-cd' : '') + '">' +
        '<div class="cd-info"><span class="cd-name">' + icon(i === 0 ? 'flag' : 'calendar') + esc(it.name) + '</span>' +
        '<span class="cd-date">' + esc(it.date) + '</span></div>' +
        '<div class="cd-days ' + cls + '"><strong>' + esc(label) + '</strong>' + (days > 0 ? '<small>天</small>' : '') + '</div>' +
        '</div>';
    }).join('') + '</section>';
  }

  var DAILY_LABELS = {
    newDone: '完成今日新词目标',
    reviewDone: '清完到期复习',
    wrongClear: '清空生词 / 错词本'
  };

  function dailyChecklistHtml() {
    var row = S.dailyTasks();
    var keys = S.DAILY_TASK_KEYS;
    var done = keys.filter(function (k) { return row[k]; }).length;
    return '<div class="daily-check-list">' +
      keys.map(function (k) {
        return '<button class="daily-check' + (row[k] ? ' done' : '') + '" data-action="daily-task" data-task="' + k + '">' +
          '<span class="dc-box">' + (row[k] ? icon('check') : '') + '</span>' +
          '<span>' + DAILY_LABELS[k] + '</span></button>';
      }).join('') +
      '<div class="dc-progress"><i style="width:' + pct(done, keys.length) + '%"></i></div>' +
      '<small class="dc-hint">今日已完成 ' + done + '/' + keys.length + ' 项 · 勾选状态每天自动重置</small>' +
      '</div>';
  }

  function statCard(title, value, sub, ic) {
    return '<div class="card stat-card"><div class="stat-ic">' + icon(ic) + '</div><div><span>' + esc(title) + '</span><strong>' + esc(value) + '</strong><small>' + esc(sub) + '</small></div></div>';
  }

  function taskRow(label, percent) {
    return '<div class="task-row"><div><span>' + esc(label) + '</span><b>' + percent + '%</b></div><div class="progress"><i style="width:' + percent + '%"></i></div></div>';
  }

  /* ---------------- 学习 / 复习卡片 ---------------- */

  /* 考试出现频率分级（依据词库中的词频字段 f；个人词库不参与分级） */
  var FREQ_BANDS = [
    { key: 'high', name: '高频', min: 80, desc: '考试中经常出现' },
    { key: 'mid', name: '中频', min: 20, desc: '考试中较为常见' },
    { key: 'low', name: '低频', min: 5, desc: '考试中偶尔出现' },
    { key: 'rare', name: '几乎没有', min: 0, desc: '考试中极少出现' }
  ];

  function freqInfo(w) {
    if (!w || (w.t & 4)) return null;
    var f = Number(w.f) || 0;
    for (var i = 0; i < FREQ_BANDS.length; i++) {
      if (f >= FREQ_BANDS[i].min) return FREQ_BANDS[i];
    }
    return FREQ_BANDS[FREQ_BANDS.length - 1];
  }

  function freqBadgeHtml(w) {
    var b = freqInfo(w);
    if (!b) return '';
    return '<span class="freq-badge freq-' + b.key + '" title="考试出现频率：' + b.name + '（' + b.desc + '）">' + b.name + '</span>';
  }

  function freqLegendHtml() {
    return '<div class="freq-legend"><span class="freq-legend-title">考试出现频率</span>' +
      FREQ_BANDS.map(function (b) {
        return '<span class="freq-legend-item"><span class="freq-badge freq-' + b.key + '">' + b.name + '</span>' + b.desc + '</span>';
      }).join('') + '</div>';
  }

  function starBtnHtml(w, rec) {
    var on = !!(rec && rec.star);
    return '<button class="card-star-btn' + (on ? ' starred' : '') + '" data-action="star" data-id="' + w.id + '" title="' + (on ? '取消收藏' : '收藏到星标单词') + '">' +
      icon('star') + '<span>' + (on ? '已收藏' : '收藏') + '</span></button>';
  }

  /* 阶段进度条：显示第 N 阶段、本阶段已学/总数、累计已跳过 */
  function stageProgressHtml() {
    var info = S.syncStageCursor();
    var st = S.stageStats();
    var percent = pct(info.done, info.total);
    var saved = S.getNewSession();
    var resume = saved && saved.queue && saved.idx < saved.queue.length;
    return '<section class="stage-card">' +
      '<div class="stage-head"><span class="stage-badge">' + icon('layers') + '第 ' + info.stage + ' 阶段</span>' +
      '<span class="stage-meta">本阶段 ' + info.done + '/' + info.total + ' 词 · 每阶段 ' + info.size + ' 词</span></div>' +
      '<div class="progress"><i style="width:' + percent + '%"></i></div>' +
      '<div class="stage-foot"><span class="muted">进度自动保存，随时从中断处继续。阶段大小由「每日新词目标」决定。</span>' +
      '<span class="stage-actions">' +
        (resume ? '<button class="btn tiny primary" data-action="resume-stage">' + icon('right') + '继续上次（第 ' + (Number(saved.idx) + 1) + ' 词）</button>' : '') +
        '<button class="btn tiny ghost" data-action="stage-next">' + icon('flag') + '提前进入下一阶段</button>' +
      '</span></div>' +
      (st.skipped ? '<div class="stage-skipped">已跳过 ' + st.skipped + ' 词，可 <button class="link" data-action="stage-rejoin">重新放回新学队列</button></div>' : '') +
      '</section>';
  }

  function sessionView(mode) {
    var s = ui.session;
    if (!s || s.mode !== mode) {
      var isNew = mode === 'new';
      var isStar = mode === 'star';
      var p = S.plan();
      var num = isNew ? Math.min(p.newLeft, p.newTarget) : isStar ? S.counts().star : p.reviewDue;
      var title = isNew ? '学习新词' : isStar ? '星标单词' : '间隔复习';
      var sub = isNew ? '按阶段推进，进度自动保存，下次从中断处继续' : isStar ? '集中学习你在词卡上收藏的单词' : '到期单词按记忆紧迫度排序';
      var info = isNew ? S.syncStageCursor() : null;
      var lead = isNew ? '第 ' + info.stage + ' 阶段 · 本阶段还有 ' + info.remaining + ' 词' : isStar ? (num ? '有 ' + num + ' 个星标单词可以学习' : '还没有星标单词') : '有 ' + num + ' 个单词等待复习';
      var desc = isNew ? '看词 → 回想 → 翻面 → 按熟悉度评分。每个词评完都会自动保存，刷新或关闭后再进来可从中断的那张卡继续；想多背可提前进入下一阶段。'
        : isStar ? '词卡会显示每个单词在考试中的出现频率，评分后仍按间隔重复安排复习。'
        : '先自行回忆释义，再翻面核对，评分会重新计算记忆间隔。';
      return header(title, sub) +
        (isNew ? stageProgressHtml() : '') +
        '<section class="card launch">' + icon(isNew ? 'study' : isStar ? 'star' : 'review', 'big') +
        '<h3>' + lead + '</h3>' +
        '<p>' + desc + '</p>' +
        freqLegendHtml() +
        '<div class="launch-actions">' +
          '<button class="btn primary" data-action="start" data-scope="' + (isNew ? 'new' : isStar ? 'star' : 'due') + '"' + ((isStar && !num) || (isNew && !info.remaining) ? ' disabled' : '') + '>' + icon('right') + (isNew ? '开始本阶段' : isStar ? '开始学习星标词' : '开始复习') + '</button>' +
          (isNew ? '<button class="btn ghost" data-action="stage-next">' + icon('flag') + '提前进入下一阶段</button>' : '') +
          (isNew ? '<button class="btn ghost" data-action="nav" data-route="groups">按分组学习</button>' : '') +
          (isStar ? '<button class="btn ghost" data-action="nav" data-route="stars">管理星标单词</button>' : '') +
        '</div></section>';
    }
    if (s.finished) return sessionSummary(mode);
    return sessionCard(mode);
  }

  function viewStudy() { return sessionView('new'); }

  /* ---------------- 复习总览：主要复习模式 ---------------- */
  /* 进入复习先生成/读取本次待复习词总览，按可调整的组大小切分，
   * 再用现有练习测试题型逐组测试。 */

  function ensureReviewPlan() {
    var plan = S.getReviewPlan();
    if (plan) return plan;
    var ids = S.dueQueue(0);
    if (!ids.length) return null;
    return S.buildReviewPlan({ ids: ids });
  }

  function reviewTypeGrid(plan) {
    var types = plan ? plan.types : ui.quizTypes;
    return '<div class="type-grid review-type-grid">' + QUIZ_TYPES.map(function (t) {
      var on = types.indexOf(t.key) >= 0;
      return '<button class="type-card' + (on ? ' on' : '') + '" data-action="review-type" data-type="' + t.key + '">' +
        '<span class="type-check">' + (on ? icon('check') : '') + '</span><strong>' + t.name + '</strong><small>' + t.desc + '</small></button>';
    }).join('') + '</div>';
  }

  function viewReview() {
    var plan = ensureReviewPlan();
    if (!plan || !plan.ids.length) {
      return header('间隔复习', '先生成总览，再按组用练习测试复习') +
        '<section class="card empty-review">' + icon('review') +
        '<h3>当前没有到期单词</h3>' +
        '<p>到期词已全部复习完。也可以直接用其他范围生成一份复习总览。</p>' +
        freqLegendHtml() +
        '<div class="launch-actions">' +
        '<button class="btn secondary" data-action="review-build" data-scope="all">' + icon('quiz') + '用全部词库生成总览</button>' +
        '<button class="btn ghost" data-action="review-build" data-scope="wrong">用错词本生成总览</button>' +
        '<button class="btn ghost" data-action="nav" data-route="study">去学习新词</button>' +
        '</div></section>';
    }
    var st = S.reviewPlanStats();
    var size = S.reviewGroupSize();
    return header('间隔复习', '本次共 ' + st.total + ' 个待复习词 · 按组用练习测试逐个完成') +
      '<section class="card review-summary">' +
        '<div class="review-stat"><strong>' + st.total + '</strong><span>待复习词</span></div>' +
        '<div class="review-stat"><strong>' + st.groups + '</strong><span>分组数</span></div>' +
        '<div class="review-stat"><strong>' + st.doneGroups + '/' + st.groups + '</strong><span>已完成组</span></div>' +
        '<div class="review-stat"><strong>' + st.accuracy + '%</strong><span>本轮正确率</span></div>' +
      '</section>' +
      '<section class="card review-settings">' +
        '<div class="card-head"><h3>复习设置</h3><span class="muted">调整后立即重新分组，已测结果会保留</span></div>' +
        '<div class="review-size-row"><strong>每组词数</strong><div class="chip-row">' +
        [5, 10, 15, 20, 30, 50].map(function (n) {
          return '<button class="filter-chip' + (size === n ? ' on' : '') + '" data-action="review-group-size" data-size="' + n + '">' + n + ' 词/组</button>';
        }).join('') + '</div></div>' +
        '<div class="review-size-custom"><span>自定义</span>' +
          '<input id="reviewGroupSizeInput" type="number" min="1" max="200" value="' + size + '" aria-label="每组词数" />' +
          '<button class="btn tiny secondary" data-action="review-size-custom">' + icon('check') + '应用</button>' +
        '</div>' +
        '<div class="card-head spaced"><h3>题型（可多选，轮流出题）</h3></div>' +
        reviewTypeGrid(plan) +
        '<div class="review-settings-actions">' +
          '<button class="btn tiny ghost" data-action="review-build" data-scope="due">' + icon('reset') + '按当前到期词重新生成</button>' +
          '<button class="btn tiny ghost" data-action="review-clear">清空总览</button>' +
        '</div>' +
      '</section>' +
      freqLegendHtml() +
      '<div class="review-groups">' + plan.groups.map(function (g, i) {
        var status = g.done
          ? '<span class="review-group-status done">' + icon('check') + '已完成 · ' + pct(g.correct, g.total) + '%</span>'
          : (g.tested ? '<span class="review-group-status">部分完成 ' + g.tested + '/' + g.total + '</span>'
                      : '<span class="review-group-status">未开始</span>');
        return '<section class="card review-group-card' + (g.done ? ' done' : '') + '">' +
          '<div class="review-group-head"><div><strong>第 ' + (i + 1) + ' 组</strong><span class="review-group-count">' + g.total + ' 词</span></div>' + status + '</div>' +
          '<div class="progress"><i style="width:' + pct(g.tested, g.total) + '%"></i></div>' +
          '<div class="review-group-words">' + g.ids.map(function (id) {
            var w = S.wordById(id);
            if (!w) return '';
            return '<button class="review-word-chip" data-action="open-word" data-id="' + id + '" title="点开查看词卡">' +
              '<span class="review-word">' + esc(w.w) + '</span><span class="review-meaning">' + esc(w.short) + '</span>' + freqBadgeHtml(w) + '</button>';
          }).join('') + '</div>' +
          '<div class="review-group-foot"><span class="muted">' +
            (g.done ? '答对 ' + g.correct + '/' + g.total + ' · 已测 ' + g.attempts + ' 次' : '用练习测试逐词检验，答错自动进生词本') +
            '</span><button class="btn tiny ' + (g.done ? 'secondary' : 'primary') + '" data-action="review-group-start" data-index="' + i + '">' +
            icon('quiz') + (g.done ? '重新测试' : '开始测试') + '</button></div>' +
          '</section>';
      }).join('') + '</div>';
  }

  function buildReviewPlanByScope(scope) {
    var ids = scope === 'all' ? S.WORDS.map(function (w) { return w.id; }) : S.queueForScope(scope, 0);
    if (!ids.length) { toast('该范围内暂无单词'); return; }
    S.buildReviewPlan({ ids: ids });
    ui.quiz = null;
    go('review');
  }

  function startReviewGroup(index) {
    var plan = S.getReviewPlan();
    if (!plan || !plan.groups[index]) { toast('复习总览已清空'); go('review'); return; }
    var group = plan.groups[index];
    var ids = group.ids.filter(function (id) { return !!S.wordById(id); });
    if (!ids.length) { toast('这一组没有可用单词'); return; }
    for (var i = ids.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), tmp = ids[i];
      ids[i] = ids[j]; ids[j] = tmp;
    }
    var types = plan.types.length ? plan.types : ['meaning'];
    ui.quiz = {
      questions: ids.map(function (id, i) { return buildQuestion(id, types[i % types.length]); }),
      idx: 0, picked: -1, answerState: null, results: [], finished: false, startedAt: Date.now(),
      source: 'review', groupIndex: index
    };
    go('quiz');
  }

  function startSession(scope, group) {
    var queue, stage = 0, stageStart = 0;
    if (scope === 'new') {
      // 阶段化新学：优先续接已保存的未完成会话，否则从当前阶段起点开始
      var saved = S.getNewSession();
      if (saved && saved.queue && saved.idx < saved.queue.length) {
        ui.session = {
          mode: 'new', scope: 'new', group: null,
          stage: Number(saved.stage) || 0, stageStart: Number(saved.stageStart) || 0,
          queue: saved.queue.slice(), idx: Number(saved.idx) || 0,
          flipped: !!saved.flipped, startedAt: Number(saved.startedAt) || Date.now(),
          results: (saved.results || []).slice(), finished: false
        };
        ui.clozeRevealed = false;
        if (route() !== 'study') go('study'); else render();
        return;
      }
      var info = S.syncStageCursor();
      queue = info.ids.slice();
      if (S.settings().freqFirst) {
        queue.sort(function (a, b) {
          var fa = Number(S.wordById(a).f) || 0, fb = Number(S.wordById(b).f) || 0;
          return fb - fa;
        });
      }
      stage = info.stage; stageStart = info.start;
    } else {
      var limit = 0;
      queue = S.queueForScope(scope, limit, group || null);
    }
    if (!queue.length) {
      toast(scope === 'new' ? '当前阶段的新词已学完，点「提前进入下一阶段」继续往下背' : scope === 'star' ? '还没有星标单词，先在词卡上点「收藏」吧' : '暂时没有到期单词');
      return;
    }
    ui.session = {
      mode: scope, scope: scope, stage: stage, stageStart: stageStart,
      group: group || null, queue: queue, idx: 0,
      flipped: false, startedAt: Date.now(), results: [], finished: false
    };
    if (scope === 'new') S.saveNewSession(ui.session);
    var target = scope === 'new' ? 'study' : scope === 'star' ? 'stars' : 'review';
    if (route() !== target) go(target);
    else render();
  }

  /* 从一组指定词 id 开始学习（词根串记 / 主题词群用） */
  function startSessionWithIds(ids, label, onlyNew) {
    var list = (ids || []).filter(function (id) { return !!S.wordById(id); });
    if (onlyNew) {
      list = list.filter(function (id) {
        var r = S.record(id);
        return !r || r.seen === 0;
      });
    }
    if (!list.length) { toast(onlyNew ? '这组没有未学的新词了' : '这组暂时没有单词'); return; }
    ui.session = {
      mode: 'due', scope: 'custom-list', label: label || '', queue: list, idx: 0,
      flipped: false, startedAt: Date.now(), results: [], finished: false
    };
    go('review');
  }

  function sourceTagsHtml(w) {
    var parts = [];
    (w.tags || []).forEach(function (tag) {
      if (tag === 'cet6') parts.push('<span class="chip src-cet6">六级</span>');
      else if (tag === 'netem') parts.push('<span class="chip src-netem">考研</span>');
      else if (tag === 'custom') parts.push('<span class="chip src-custom">个人词库</span>');
    });
    if (!parts.length) parts.push('<span class="chip">' + esc(w.label || '系统词库') + '</span>');
    return parts.join('');
  }

  /* 例句遮译：开启后先隐藏例句翻译，回想后再点开核对 */
  function exampleZhHtml(w) {
    var zh = esc(w.et || '');
    if (!S.settings().clozeMode) return '<div class="example-zh">' + zh + '</div>';
    if (ui.clozeRevealed) {
      return '<div class="example-zh">' + zh + '</div>';
    }
    return '<div class="example-zh cloze-hidden">' +
      '<button class="cloze-reveal" data-action="cloze-reveal">' + icon('spark') + '先自己回想例句意思，再点此显示翻译</button>' +
      '<span class="cloze-placeholder">' + zh.replace(/[^\s，。！？、]/g, '＿') + '</span></div>';
  }

  function sessionCard(mode) {
    var s = ui.session;
    var w = S.wordById(s.queue[s.idx]);
    if (!w) { s.finished = true; return sessionSummary(mode); }
    var rec = S.record(w.id) || { level: 0 };
    var total = s.queue.length;
    var label = s.scope === 'custom-list' ? (s.label || '专题学习') : s.group === 'custom' ? '个人词库' : (s.group ? '第 ' + s.group + ' 组' : (s.scope === 'new' && s.stage ? '第 ' + s.stage + ' 阶段' : mode === 'new' ? '新词' : mode === 'star' ? '星标词' : '复习'));
    return header(mode === 'new' ? '学习新词' : mode === 'star' ? '星标单词' : '间隔复习', label + ' · 进度已自动保存 · ' + (S.settings().autoSpeak ? '自动朗读' : '点击喇叭朗读')) +
      '<div class="session-bar"><button class="icon-btn" data-action="nav" data-route="' + (mode === 'new' ? 'study' : mode === 'star' ? 'stars' : 'review') + '">' + icon('left') + '</button>' +
      '<div class="progress grow"><i style="width:' + pct(s.idx, total) + '%"></i></div><span>' + (s.idx + 1) + ' / ' + total + '</span>' +
      (s.scope === 'new' ? '<button class="icon-btn" data-action="stage-next" title="提前进入下一阶段">' + icon('flag') + '</button>' : '') + '</div>' +
      '<div class="card-stage">' +
        '<div class="flashcard' + (s.flipped ? ' flipped' : '') + '" data-action="flip">' +
          '<div class="flashcard-inner">' +
            '<div class="face front">' +
              '<div class="card-top"><div class="src-tags">' + sourceTagsHtml(w) + freqBadgeHtml(w) + '</div>' +
                starBtnHtml(w, rec) + '</div>' +
              '<div class="big-word">' + esc(w.w) + '</div>' +
              '<div class="phonetic">' + esc(w.p) + ' <button class="speak-btn" data-action="speak" data-word="' + esc(w.w) + '">' + icon('speaker') + '</button></div>' +
              '<div class="flip-hint">' + icon('spark') + ' 点击卡片查看释义与例句</div>' +
            '</div>' +
            '<div class="face back">' +
              '<div class="card-top"><div class="src-tags">' + sourceTagsHtml(w) + freqBadgeHtml(w) + '</div>' +
                '<div class="card-top-right"><span class="level-tag">熟悉度 ' + rec.level + ' · ' + S.LEVEL_NAMES[rec.level] + '</span>' + starBtnHtml(w, rec) + '</div></div>' +
              '<div class="back-word">' + esc(w.w) + ' <button class="speak-btn" data-action="speak" data-word="' + esc(w.w) + '">' + icon('speaker') + '</button></div>' +
              '<div class="meaning">' + esc(w.m) + '</div>' +
              '<div class="example-box"><div class="example-en">' + highlight(w) + '</div>' +
                exampleZhHtml(w) + '</div>' +
              '<div class="source">' + esc(w.s) + '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="rating-bar">' + S.RATINGS.map(function (r, i) {
        return '<button class="rate ' + r.cls + (s.flipped ? '' : ' dim') + '" data-action="rate" data-r="' + i + '"><strong>' + r.label + '</strong><small>' + r.hint + '</small><kbd>' + (i + 1) + '</kbd></button>';
      }).join('') + '</div>' +
      '<div class="session-foot"><button class="link" data-action="flip">' + (s.flipped ? '收起释义' : '翻面查看') + ' <kbd>空格</kbd></button>' +
      '<button class="link" data-action="mark-unfamiliar" data-id="' + w.id + '">' + (rec.unfamiliar ? '已标记生词' : '标记为生词') + '</button></div>';
  }

  function sessionSummary(mode) {
    var s = ui.session;
    var total = s.results.length;
    var good = s.results.filter(function (r) { return r >= 2; }).length;
    var acc = pct(good, total);
    var isStage = s.scope === 'new' && s.stage;
    var nextStage = isStage ? (s.stage + 1) : 0;
    return header(isStage ? '阶段完成' : '学习完成', isStage ? ('第 ' + s.stage + ' 阶段 · 已达标') : mode === 'new' ? '新词学习小结' : mode === 'star' ? '星标词复习小结' : '复习小结') +
      '<section class="card summary">' + ring(acc, 150, 13, 'var(--primary)', acc + '%', '掌握率') +
        '<div><h3>本次共 ' + total + ' 词</h3><p>认识 / 简单 ' + good + ' 词，需再巩固 ' + (total - good) + ' 词</p>' +
        (isStage ? '<p class="muted small">今日目标已达成。想多背可以直接进入下一阶段，进度同样会自动保存。</p>' : '') +
        '<div class="summary-actions">' +
          (isStage ? '<button class="btn primary" data-action="stage-continue">' + icon('right') + '继续第 ' + nextStage + ' 阶段（多背）</button>' : '') +
          (mode === 'star' ? '<button class="btn primary" data-action="clear-session">返回星标单词</button>' : '<button class="btn ghost" data-action="review-start">复习错词与到期词</button>') +
          '<button class="btn ghost" data-action="nav" data-route="home">返回首页</button>' +
        '</div></div></section>';
  }

  function doRate(r) {
    var s = ui.session;
    if (!s || s.finished) return;
    if (!s.flipped) { s.flipped = true; render(); return; }
    var id = s.queue[s.idx];
    S.rate(id, r, s.mode === 'new' || s.scope === 'custom-list');
    s.results.push(r);
    if (S.settings().autoSpeak && r >= 2 && r < 4) speak(S.wordById(id).w);
    toast(r === 4 ? '已标记为完全认识，不再复习' : '下次复习：' + intervalText(S.record(id).interval));
    s.idx += 1;
    s.flipped = false;
    ui.clozeRevealed = false;
    if (s.idx >= s.queue.length) {
      s.finished = true;
      S.finishSession({ mode: s.mode, count: s.queue.length, accuracy: pct(s.results.filter(function (x) { return x >= 2; }).length, s.results.length), minutes: Math.max(1, Math.round((Date.now() - s.startedAt) / 60000)), scope: s.group === 'custom' ? '个人词库' : (s.group ? '第' + s.group + '组' : '阶段 ' + (s.stage || 1)) });
      // 阶段完成：推进游标；保留已完成的会话快照用于结算页
      if (s.scope === 'new' && s.stage) S.completeStage(s.stage, s.stageStart);
    }
    if (s.scope === 'new') S.saveNewSession(s);
    render();
  }

  function bindSessionAutoSpeak() {
    var s = ui.session;
    if (s && !s.finished && S.settings().autoSpeak) speak(S.wordById(s.queue[s.idx]).w);
  }

  /* ---------------- 测试 ---------------- */

  var QUIZ_TYPES = [
    { key: 'meaning', name: '英译中', desc: '看英文单词，选中文释义' },
    { key: 'word', name: '中译英', desc: '看中文释义，选英文单词' },
    { key: 'cloze', name: '例句填空', desc: '在语境中补全目标词' },
    { key: 'spell', name: '拼写练习', desc: '根据释义拼出单词' },
    { key: 'listen', name: '听音拼写', desc: '盲听发音，拼出你听到的单词' }
  ];

  function viewQuiz() {
    var q = ui.quiz;
    if (!q) return quizSetup();
    if (q.idx >= q.questions.length) return quizResult();
    if (q.finished) return quizSetup();
    return quizQuestion();
  }

  function quizSetup() {
    var c = S.counts();
    return header('练习测试', '多种题型检验真实掌握程度') +
      '<section class="card"><div class="card-head"><h3>选择题型</h3><span class="muted">可多选</span></div>' +
      '<div class="type-grid">' + QUIZ_TYPES.map(function (t) {
        var on = ui.quizTypes.indexOf(t.key) >= 0;
        return '<button class="type-card' + (on ? ' on' : '') + '" data-action="quiz-type" data-type="' + t.key + '">' +
          '<span class="type-check">' + (on ? icon('check') : '') + '</span><strong>' + t.name + '</strong><small>' + t.desc + '</small></button>';
      }).join('') + '</div></section>' +
      '<section class="card"><div class="card-head"><h3>出题范围</h3></div><div class="chip-row">' +
      [['due', '待复习 ' + c.due], ['unfamiliar', '生词本 ' + c.unfamiliar], ['wrong', '错词本 ' + c.wrong], ['star', '星标单词 ' + c.star], ['custom', '个人词库 ' + c.custom], ['all', '全部词库 ' + c.total]].map(function (x) {
        return '<button class="filter-chip' + (ui.quizScope === x[0] ? ' on' : '') + '" data-action="quiz-scope" data-scope="' + x[0] + '">' + x[1] + '</button>';
      }).join('') + '</div>' +
      '<div class="card-head spaced"><h3>题目数量</h3></div><div class="chip-row">' +
      [10, 20, 30, 50].map(function (n) { return '<button class="filter-chip' + (ui.quizCount === n ? ' on' : '') + '" data-action="quiz-count" data-count="' + n + '">' + n + ' 题</button>'; }).join('') +
      '</div><button class="btn primary wide" data-action="quiz-start">' + icon('quiz') + '开始测试</button></section>';
  }

  function pickDistractors(word, key, n) {
    var pool = [];
    for (var i = 0; i < 10 && pool.length < n * 3; i++) {
      var idx = Math.floor(Math.random() * W.length);
      var w = W[idx];
      if (w.id === word.id || pool.indexOf(w[key]) >= 0 || w[key] === word[key]) continue;
      if (w.g === word.g || w.t === word.t) pool.push(w[key]);
      else pool.push(w[key]);
    }
    var out = [];
    for (var j = 0; j < pool.length && out.length < n; j++) if (out.indexOf(pool[j]) < 0) out.push(pool[j]);
    while (out.length < n) {
      var w2 = W[Math.floor(Math.random() * W.length)];
      if (w2[key] !== word[key] && out.indexOf(w2[key]) < 0) out.push(w2[key]);
    }
    return out;
  }

  function buildQuestion(id, type) {
    var w = S.wordById(id);
    var q = { id: id, type: type, word: w, options: [], answer: '', prompt: '', sub: '' };
    if (type === 'meaning') {
      q.prompt = w.w; q.sub = w.p;
      q.options = pickDistractors(w, 'short', 3).concat([w.short]);
      q.answer = w.short;
    } else if (type === 'word') {
      q.prompt = w.short; q.sub = '选择对应的英文单词';
      q.options = pickDistractors(w, 'w', 3).concat([w.w]);
      q.answer = w.w;
    } else if (type === 'cloze') {
      var forms = (w.hl || [w.w]).slice().sort(function (a, b) { return b.length - a.length; });
      var re = new RegExp('\\b(' + forms.map(escRe).join('|') + ')\\b', 'i');
      q.promptHtml = esc(w.e).replace(re, '<span class="blank">______</span>');
      q.sub = esc(w.et);
      q.options = pickDistractors(w, 'w', 3).concat([w.w]);
      q.answer = w.w;
    } else if (type === 'listen') {
      q.prompt = '听发音，拼单词';
      q.sub = '点击喇叭重复播放 · ' + w.w.length + ' 个字母';
      q.hint = w.w.charAt(0) + '_'.repeat(Math.max(1, w.w.length - 1));
      q.answer = w.w;
    } else {
      q.prompt = w.short; q.sub = w.p + ' · ' + w.w.length + ' 个字母';
      q.hint = w.w.charAt(0) + '_'.repeat(Math.max(1, w.w.length - 1));
      q.answer = w.w;
    }
    q.options.sort(function () { return Math.random() - 0.5; });
    return q;
  }

  function quizQuestion() {
    var q = ui.quiz, item = q.questions[q.idx], w = item.word;
    var progress = '<div class="session-bar"><button class="icon-btn" data-action="quiz-quit">' + icon('left') + '</button><div class="progress grow"><i style="width:' + pct(q.idx, q.questions.length) + '%"></i></div><span>' + (q.idx + 1) + ' / ' + q.questions.length + '</span></div>';
    var body = '';
    if (item.type === 'cloze') {
      body = '<div class="quiz-prompt sentence">' + item.promptHtml + '</div><div class="quiz-sub">' + item.sub + '</div>';
    } else if (item.type === 'spell' || item.type === 'listen') {
      var listen = item.type === 'listen';
      body = '<div class="quiz-prompt">' + esc(item.prompt) + '</div><div class="quiz-sub">' + esc(item.sub) + '</div>' +
        (listen ? '<div class="listen-box"><button class="listen-play" data-action="listen-play" data-word="' + esc(w.w) + '">' + icon('headphones') + '播放发音</button><small>只听声音，不看单词</small></div>' : '') +
        '<div class="spell-hint">' + esc(item.hint) + '</div>' +
        '<input id="spellInput" class="spell-input" autocomplete="off" spellcheck="false" placeholder="输入英文单词，回车提交" />';
    } else {
      body = '<div class="quiz-prompt' + (item.type === 'meaning' ? ' english' : '') + '">' + esc(item.prompt) + '</div><div class="quiz-sub">' + esc(item.sub) + '</div>';
    }
    var opts = '';
    if (item.type !== 'spell') {
      opts = '<div class="options">' + item.options.map(function (o, i) {
        var cls = '';
        if (q.answerState) {
          if (o === item.answer) cls = ' correct';
          else if (q.picked === i) cls = ' wrong';
        }
        return '<button class="option' + cls + '" data-action="quiz-option" data-i="' + i + '"' + (q.answerState ? ' disabled' : '') + '><span class="opt-key">' + String.fromCharCode(65 + i) + '</span>' + esc(o) + '</button>';
      }).join('') + '</div>';
    }
    var feedback = '';
    if (q.answerState) {
      var ok = q.answerState === 'correct';
      feedback = '<div class="feedback ' + (ok ? 'ok' : 'bad') + '"><strong>' + (ok ? '回答正确' : '回答错误') + '</strong>' +
        '<span>' + esc(w.w) + ' · ' + esc(w.m) + '</span>' +
        '<div class="fb-example">' + highlight(w) + '<br><small>' + esc(w.et) + '</small></div>' +
        '<button class="btn primary" data-action="quiz-next">' + (q.idx + 1 >= q.questions.length ? '查看结果' : '下一题') + icon('right') + '</button></div>';
    }
    return header('练习测试', item.type === 'listen' ? '听音拼写 · 盲听' : item.type === 'spell' ? '拼写练习' : '选择正确答案') + progress +
      '<section class="card quiz-card">' + body + opts + feedback + '</section>';
  }

  function startQuiz() {
    if (!ui.quizTypes.length) { toast('请至少选择一种题型'); return; }
    var ids = [];
    if (ui.quizScope === 'all') ids = W.map(function (w) { return w.id; });
    else ids = S.queueForScope(ui.quizScope, 0);
    if (!ids.length) { toast('该范围内暂无单词，请先学习或换一个范围'); return; }
    for (var i = ids.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = ids[i]; ids[i] = ids[j]; ids[j] = t; }
    var pool = ids.slice(0, ui.quizCount);
    var questions = pool.map(function (id, i) {
      var type = ui.quizTypes[i % ui.quizTypes.length];
      return buildQuestion(id, type);
    });
    ui.quiz = { questions: questions, idx: 0, picked: -1, answerState: null, results: [], finished: false, startedAt: Date.now() };
    render();
    if (questions[0] && questions[0].type === 'listen') {
      setTimeout(function () { speak(questions[0].word.w); }, 220);
    }
  }

  function answerQuiz(value, isIndex) {
    var q = ui.quiz;
    if (!q || q.answerState) return;
    var item = q.questions[q.idx];
    var ok;
    if (item.type === 'spell' || item.type === 'listen') {
      ok = String(value || '').trim().toLowerCase() === item.answer.toLowerCase();
      q.picked = -1;
    } else {
      var picked = Number(value);
      q.picked = picked;
      ok = item.options[picked] === item.answer;
    }
    q.answerState = ok ? 'correct' : 'wrong';
    S.rate(item.id, ok ? ((item.type === 'spell' || item.type === 'listen') ? 1 : 2) : 0, false);
    q.results.push({ id: item.id, ok: ok });
    render();
    setTimeout(function () { var el = doc.querySelector('.feedback .btn'); if (el) el.focus(); }, 0);
  }

  function nextQuiz() {
    var q = ui.quiz;
    q.idx += 1;
    q.picked = -1;
    q.answerState = null;
    if (q.idx >= q.questions.length) {
      q.finished = true;
      if (q.source === 'review' && q.groupIndex !== undefined) {
        S.recordReviewGroupResult(q.groupIndex, q.results);
      }
      S.finishSession({ mode: 'quiz', count: q.results.length, accuracy: pct(q.results.filter(function (r) { return r.ok; }).length, q.results.length), minutes: Math.max(1, Math.round((Date.now() - q.startedAt) / 60000)), scope: q.source === 'review' ? '复习第 ' + (q.groupIndex + 1) + ' 组' : '测试' });
    }
    render();
    if (q.idx < q.questions.length) {
      setTimeout(function () {
        var el = doc.getElementById('spellInput'); if (el) el.focus();
        var item = q.questions[q.idx];
        if (item && item.type === 'listen') speak(item.word.w);
      }, 220);
    }
  }

  function quizResult() {
    var q = ui.quiz;
    var right = q.results.filter(function (r) { return r.ok; }).length;
    var wrong = q.results.filter(function (r) { return !r.ok; });
    var isReview = q.source === 'review';
    var nextIndex = -1;
    if (isReview) {
      var plan = S.getReviewPlan();
      if (plan) {
        for (var i = 0; i < plan.groups.length; i++) {
          if (!plan.groups[i].done && i !== q.groupIndex) { nextIndex = i; break; }
        }
      }
    }
    var actions = isReview
      ? '<button class="btn primary" data-action="nav" data-route="review">返回复习总览</button>' +
        '<button class="btn secondary" data-action="review-group-start" data-index="' + q.groupIndex + '">重测本组</button>' +
        (nextIndex >= 0 ? '<button class="btn ghost" data-action="review-group-start" data-index="' + nextIndex + '">直接开始下一组</button>' : '')
      : '<button class="btn primary" data-action="quiz-again">再来一组</button><button class="btn ghost" data-action="nav" data-route="home">返回首页</button>';
    return header(isReview ? '第 ' + (q.groupIndex + 1) + ' 组复习完成' : '测试完成',
      isReview ? '本组成绩已记录到复习总览' : '答错的词已自动加入生词本与错词本') +
      '<section class="card summary">' + ring(pct(right, q.results.length), 150, 13, 'var(--primary)', right + '/' + q.results.length, '答对题数') +
      '<div><h3>' + (right === q.results.length ? '全部正确，继续保持！' : '再巩固 ' + wrong.length + ' 个词就完美了') + '</h3>' +
      '<p>正确率 ' + pct(right, q.results.length) + '% · 用时约 ' + Math.max(1, Math.round((Date.now() - q.startedAt) / 60000)) + ' 分钟</p>' +
      '<div class="summary-actions">' + actions + '</div></div></section>' +
      (wrong.length ? '<section class="card"><div class="card-head"><h3>错题回顾</h3></div><div class="word-list">' + wrong.slice(0, 20).map(function (r) {
        var w = S.wordById(r.id);
        return '<button class="word-row" data-action="open-word" data-id="' + w.id + '"><div><strong>' + esc(w.w) + '</strong><span>' + esc(w.short) + '</span></div>' + icon('right') + '</button>';
      }).join('') + '</div></section>' : '');
  }

  /* ---------------- 分组 ---------------- */

  function viewGroups() {
    var all = [];
    for (var g = 1; g <= S.meta.groups; g++) all.push(S.groupStats(g));
    var filtered = all.filter(function (x) {
      if (ui.groupFilter === 'learning') return x.learned > 0 && x.learned < x.total;
      if (ui.groupFilter === 'done') return x.learned === x.total;
      if (ui.groupFilter === 'new') return x.learned === 0;
      return true;
    });
    var per = 24;
    var pages = Math.max(1, Math.ceil(filtered.length / per));
    ui.groupPage = Math.min(ui.groupPage, pages);
    var shown = filtered.slice(0, ui.groupPage * per);
    return header('分组学习', '每 50 词自动成组，共 ' + S.meta.groups + ' 组') +
      '<section class="card"><div class="card-head"><h3>筛选分组</h3></div><div class="chip-row">' +
      [['all', '全部 ' + all.length], ['new', '未开始'], ['learning', '学习中'], ['done', '已完成']].map(function (x) {
        return '<button class="filter-chip' + (ui.groupFilter === x[0] ? ' on' : '') + '" data-action="group-filter" data-filter="' + x[0] + '">' + x[1] + '</button>';
      }).join('') + '</div></section>' +
      '<div class="group-grid">' + shown.map(function (gs) {
        return '<div class="card group-card"><div class="group-head"><strong>第 ' + gs.number + ' 组</strong><span>' + gs.total + ' 词</span></div>' +
          '<div class="progress"><i style="width:' + gs.percent + '%"></i></div>' +
          '<div class="group-meta"><span>已学 ' + gs.learned + '</span><span>掌握 ' + gs.mastered + '</span><span>待复习 ' + gs.due + '</span></div>' +
          '<div class="group-actions"><button class="btn tiny primary" data-action="group-study" data-group="' + gs.number + '">学习</button>' +
          '<button class="btn tiny secondary" data-action="group-review" data-group="' + gs.number + '">复习</button>' +
          '<button class="btn tiny ghost" data-action="group-quiz" data-group="' + gs.number + '">测试</button></div></div>';
      }).join('') + '</div>' +
      (ui.groupPage < pages ? '<button class="btn wide ghost load-more" data-action="group-more">加载更多分组（' + (filtered.length - shown.length) + '）</button>' : '');
  }

  function groupQuiz(group) {
    var ids = S.idsInGroup(group);
    var pool = ids.filter(function (id) { var r = S.record(id); return r && r.seen > 0; });
    if (!pool.length) pool = ids;
    for (var i = pool.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = pool[i]; pool[i] = pool[j]; pool[j] = t; }
    var types = ui.quizTypes.length ? ui.quizTypes : ['meaning'];
    ui.quiz = {
      questions: pool.slice(0, 10).map(function (id, i) { return buildQuestion(id, types[i % types.length]); }),
      idx: 0, picked: -1, answerState: null, results: [], finished: false, startedAt: Date.now()
    };
    go('quiz');
  }

  /* ---------------- 词单 ---------------- */

  var BOOK_TABS = [
    { key: 'unfamiliar', name: '生词本' }, { key: 'wrong', name: '错词本' },
    { key: 'star', name: '星标单词' }, { key: 'mastered', name: '已掌握' }
  ];

  function viewBook() {
    var c = S.counts();
    var nums = { unfamiliar: c.unfamiliar, wrong: c.wrong, star: c.star, mastered: c.mastered };
    var ids;
    if (ui.bookTab === 'mastered') {
      ids = W.filter(function (w) { var r = S.record(w.id); return r && r.level >= 5; }).map(function (w) { return w.id; });
    } else {
      ids = S.queueForScope(ui.bookTab, 0);
    }
    var q = ui.bookQuery.trim().toLowerCase();
    if (q) ids = ids.filter(function (id) {
      var w = S.wordById(id);
      return w.w.toLowerCase().indexOf(q) >= 0 || w.m.toLowerCase().indexOf(q) >= 0;
    });
    return header('我的词单', '生词、错词与星标单词集中管理') +
      '<section class="card"><div class="tabs">' + BOOK_TABS.map(function (t) {
        return '<button class="tab-btn' + (ui.bookTab === t.key ? ' on' : '') + '" data-action="book-tab" data-tab="' + t.key + '">' + t.name + '<b>' + nums[t.key] + '</b></button>';
      }).join('') + '</div>' +
      '<div class="book-tools"><button class="btn tiny ghost" data-action="nav" data-route="stars">' + icon('star') + '打开星标单词页（' + c.star + '）</button></div>' +
      '<div class="search-row">' + icon('search') + '<input id="bookSearch" value="' + esc(ui.bookQuery) + '" placeholder="搜索单词或中文释义" autocomplete="off" /></div>' +
      '<div class="word-list">' + (ids.length ? ids.slice(0, 300).map(function (id) {
        var w = S.wordById(id), r = S.record(id);
        return '<div class="word-row"><button class="word-main" data-action="open-word" data-id="' + w.id + '">' +
          '<div class="word-left"><strong>' + esc(w.w) + '</strong><span class="phonetic-inline">' + esc(w.p) + '</span><span class="mean-inline">' + esc(w.short) + '</span></div>' +
          '<span class="level-badge l' + r.level + '">' + S.LEVEL_NAMES[r.level] + '</span></button>' +
          '<button class="icon-btn' + (r.star ? ' starred' : '') + '" data-action="star" data-id="' + w.id + '">' + icon('star') + '</button>' +
          '<button class="speak-btn" data-action="speak" data-word="' + esc(w.w) + '">' + icon('speaker') + '</button></div>';
      }).join('') : '<div class="empty">' + icon('book') + '<p>这里还没有单词</p><small>学习或标记后会自动出现在这里</small></div>') + '</div>' +
      (ids.length > 300 ? '<p class="muted center">仅显示前 300 条，可使用搜索缩小范围</p>' : '') + '</section>';
  }

  /* ---------------- 星标单词 ---------------- */

  function viewStars() {
    var s = ui.session;
    if (s && s.mode === 'star') {
      if (!s.finished) return sessionCard('star');
      return sessionSummary('star');
    }
    var c = S.counts();
    var ids = S.queueForScope('star', 0);
    var q = ui.starQuery.trim().toLowerCase();
    var list = ids.map(function (id) { return S.wordById(id); }).filter(Boolean);
    if (q) list = list.filter(function (w) {
      return w.w.toLowerCase().indexOf(q) >= 0 || String(w.m).toLowerCase().indexOf(q) >= 0;
    });
    var rows = list.length ? list.slice(0, 400).map(function (w) {
      var r = S.record(w.id) || { level: 0 };
      return '<div class="word-row"><button class="word-main" data-action="open-word" data-id="' + w.id + '">' +
        '<div class="word-left"><strong>' + esc(w.w) + '</strong><span class="phonetic-inline">' + esc(w.p) + '</span><span class="mean-inline">' + esc(w.short) + '</span></div>' +
        '<span class="level-badge l' + r.level + '">' + S.LEVEL_NAMES[r.level] + '</span></button>' +
        '<button class="icon-btn starred" data-action="star" data-id="' + w.id + '" title="取消收藏">' + icon('star') + '</button>' +
        '<button class="speak-btn" data-action="speak" data-word="' + esc(w.w) + '">' + icon('speaker') + '</button></div>';
    }).join('') : '<div class="empty">' + icon('star') + '<p>' + (q ? '没有匹配的星标单词' : '还没有星标单词') + '</p><small>' +
      (q ? '换个关键词试试' : '学习或复习时点击词卡上的「收藏」即可加入') + '</small></div>';
    return header('星标单词', '学习时收藏的单词集中在这里，可单独学习或测试') +
      '<section class="card"><div class="card-head"><h3>我的星标（' + c.star + '）</h3>' +
      '<div class="personal-tools">' +
        '<button class="btn tiny primary" data-action="start" data-scope="star"' + (c.star ? '' : ' disabled') + '>' + icon('study') + '学习星标词</button>' +
        '<button class="btn tiny secondary" data-action="star-quiz"' + (c.star ? '' : ' disabled') + '>' + icon('quiz') + '测试星标词</button>' +
      '</div></div>' +
      '<div class="search-row">' + icon('search') + '<input id="starSearch" value="' + esc(ui.starQuery) + '" placeholder="搜索星标单词或释义" autocomplete="off" /></div>' +
      '<div class="word-list">' + rows + '</div>' +
      (list.length > 400 ? '<p class="muted center">仅显示前 400 条，可使用搜索缩小范围</p>' : '') +
      '</section>';
  }

  function openWord(id) {
    var w = S.wordById(id), r = S.record(id) || S.ensure(id);
    var html = '<div class="modal-card"><div class="modal-head"><div><span class="chip">' + esc(w.label) + '</span><h3>' + esc(w.w) + '</h3><span class="phonetic">' + esc(w.p) + '</span></div>' +
      '<button class="icon-btn" data-action="close-modal">' + icon('close') + '</button></div>' +
      '<div class="modal-meaning">' + esc(w.m) + '</div>' +
      '<div class="example-box"><div class="example-en">' + highlight(w) + '</div><div class="example-zh">' + esc(w.et) + '</div></div>' +
      '<div class="source">' + esc(w.s) + ' · 第 ' + w.g + ' 组</div>' +
      '<div class="detail-grid"><div><span>熟悉度</span><strong>' + r.level + ' · ' + S.LEVEL_NAMES[r.level] + '</strong></div>' +
      '<div><span>答对 / 答错</span><strong>' + r.correct + ' / ' + r.wrong + '</strong></div>' +
      '<div><span>下次复习</span><strong>' + (r.due ? new Date(r.due).toLocaleDateString('zh-CN') : '未安排') + '</strong></div></div>' +
      '<div class="modal-actions"><button class="btn secondary" data-action="speak" data-word="' + esc(w.w) + '">' + icon('speaker') + '朗读</button>' +
      '<button class="btn' + (r.star ? ' primary' : ' ghost') + '" data-action="star" data-id="' + w.id + '">' + icon('star') + (r.star ? '已收藏' : '收藏') + '</button>' +
      '<button class="btn' + (r.unfamiliar ? ' primary' : ' ghost') + '" data-action="mark-unfamiliar" data-id="' + w.id + '">生词</button>' +
      '<button class="btn' + (r.wrongMarked ? ' primary' : ' ghost') + '" data-action="mark-wrong" data-id="' + w.id + '">错词</button>' +
      '<button class="btn ghost" data-action="reset-word" data-id="' + w.id + '">' + icon('reset') + '重置</button></div></div>';
    doc.getElementById('modalRoot').innerHTML = '<div class="modal-backdrop" data-action="close-modal">' + html + '</div>';
  }

  /* ---------------- 个人词库 ---------------- */

  function formField(label, id, value, placeholder, textarea) {
    var input = textarea
      ? '<textarea id="' + id + '" rows="2" placeholder="' + esc(placeholder) + '">' + esc(value) + '</textarea>'
      : '<input id="' + id + '" value="' + esc(value) + '" placeholder="' + esc(placeholder) + '" autocomplete="off" />';
    return '<label class="form-field"><span>' + esc(label) + '</span>' + input + '</label>';
  }

  function viewPersonal() {
    var f = ui.personalForm;
    var all = S.customWords();
    var q = ui.personalQuery.trim().toLowerCase();
    var list = q ? all.filter(function (w) {
      return w.w.toLowerCase().indexOf(q) >= 0 || String(w.m).toLowerCase().indexOf(q) >= 0;
    }) : all;
    return header('个人词库', '输入英文自动查词，或手动添加，保存在本机') +
      '<section class="card"><div class="card-head"><h3>添加单词</h3><span class="muted">只需输入英文，点「自动查词」即可补全释义和例句</span></div>' +
      '<div class="personal-form">' +
        '<div class="lookup-row">' +
          '<div class="lookup-input"><input id="personalWord" value="' + esc(f.w) + '" placeholder="输入英文单词，例如：serendipity" autocomplete="off" /></div>' +
          '<button class="btn primary" data-action="personal-lookup"' + (ui.personalLoading ? ' disabled' : '') + '>' +
            (ui.personalLoading ? '<span class="spinner"></span>查询中…' : icon('spark') + '自动查词') + '</button>' +
        '</div>' +
        '<div id="lookupTip" class="lookup-tip' + (ui.lookupSource ? ' show' : '') + '">' + esc(ui.lookupSource) + '</div>' +
        formField('音标（选填）', 'personalPhonetic', f.p, '/ˌserənˈdɪpɪti/') +
        formField('中文释义 *', 'personalMeaning', f.m, 'n. 意外发现美好事物的能力') +
        formField('英文例句（选填，需包含该单词）', 'personalExample', f.e, 'The discovery was pure serendipity.', true) +
        formField('例句翻译（选填）', 'personalExampleZh', f.et, '这个发现完全是意外之喜。') +
      '</div>' +
      '<div id="personalError" class="form-error' + (ui.personalError ? ' show' : '') + '">' + esc(ui.personalError) + '</div>' +
      '<div class="form-actions"><button class="btn primary" data-action="personal-save">' + icon('check') + '保存单词</button>' +
      '<button class="btn ghost" data-action="personal-clear">清空表单</button>' +
      '<span class="muted">自动查词需联网；系统词库内的单词离线也能补全。结果可手动修改后再保存。</span></div></section>' +
      '<section class="card"><div class="card-head"><h3>已添加单词（' + all.length + '）</h3>' +
      '<div class="personal-tools">' +
        '<button class="btn tiny" data-action="open-dictionary">' + icon('book') + '我的字典</button>' +
        '<button class="btn tiny" data-action="open-dict-cet6">六级词典</button>' +
        '<button class="btn tiny" data-action="open-dict-netem">考研词典</button>' +
        '<button class="btn tiny" data-action="open-slang">' + icon('spark') + '地道表达</button>' +
        '<button class="btn tiny" data-action="open-essays">' + icon('pen') + '作文范文</button>' +
        '<button class="btn tiny primary" data-action="personal-study"' + (all.length ? '' : ' disabled') + '>学习</button>' +
        '<button class="btn tiny secondary" data-action="personal-review"' + (all.length ? '' : ' disabled') + '>复习</button>' +
        '<button class="btn tiny ghost" data-action="personal-quiz"' + (all.length ? '' : ' disabled') + '>测试</button>' +
      '</div></div>' +
      '<div class="search-row">' + icon('search') + '<input id="personalSearch" value="' + esc(ui.personalQuery) + '" placeholder="搜索个人词库" autocomplete="off" /></div>' +
      '<div class="word-list">' + (list.length ? list.map(function (w) {
        var r = S.record(w.id);
        var lv = r ? r.level : 0;
        return '<div class="word-row"><button class="word-main" data-action="open-word" data-id="' + w.id + '">' +
          '<div class="word-left"><strong>' + esc(w.w) + '</strong><span class="phonetic-inline">' + esc(w.p) + '</span><span class="mean-inline">' + esc(w.short) + '</span></div>' +
          '<span class="level-badge l' + lv + '">' + S.LEVEL_NAMES[lv] + '</span></button>' +
          '<button class="icon-btn' + (r && r.star ? ' starred' : '') + '" data-action="star" data-id="' + w.id + '">' + icon('star') + '</button>' +
          '<button class="speak-btn" data-action="speak" data-word="' + esc(w.w) + '">' + icon('speaker') + '</button>' +
          '<button class="icon-btn delete-btn" data-action="personal-delete" data-id="' + w.id + '" title="删除">' + icon('close') + '</button></div>';
      }).join('') : '<div class="empty">' + icon('layers') + '<p>' + (q ? '没有匹配的单词' : '个人词库还是空的') + '</p><small>在上方表单输入单词即可添加</small></div>') + '</div></section>';
  }

  var LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

  function dictInitial(w) {
    var m = String(w || '').trim().match(/^[A-Za-z]/);
    return m ? m[0].toUpperCase() : '#';
  }

  function dictView(opts) {
    var all = opts.words();
    var q = ui[opts.queryKey].trim().toLowerCase();
    var lv = ui.dictLevel || 'all';
    var levelOf = function (w) { var r = S.record(w.id); return r ? r.level : 0; };
    var list = all.filter(function (w) {
      if (q && String(w.w).toLowerCase().indexOf(q) < 0 && String(w.m).toLowerCase().indexOf(q) < 0) return false;
      if (lv !== 'all' && String(levelOf(w)) !== lv) return false;
      return true;
    });
    var levelChips = [['all', '全部']].concat(S.LEVEL_NAMES.map(function (n, i) { return [String(i), n]; })).map(function (x) {
      var n = x[0] === 'all' ? all.length : all.filter(function (w) { return String(levelOf(w)) === x[0]; }).length;
      return '<button class="filter-chip' + (lv === x[0] ? ' on' : '') + '" data-action="dict-level" data-level="' + x[0] + '">' + esc(x[1]) + ' ' + n + '</button>';
    }).join('');

    var groups = {};
    LETTERS.forEach(function (L) { groups[L] = []; });
    groups['#'] = [];
    list.forEach(function (w) {
      var L = dictInitial(w.w);
      if (!groups[L]) groups[L] = [];
      groups[L].push(w);
    });
    Object.keys(groups).forEach(function (L) {
      groups[L].sort(function (a, b) {
        return String(a.w).toLowerCase().localeCompare(String(b.w).toLowerCase());
      });
    });

    var keys = LETTERS.concat(['#']);
    var used = keys.filter(function (L) { return groups[L] && groups[L].length; });
    var indexHtml = '<div class="dict-index">' + keys.map(function (L) {
      var on = groups[L] && groups[L].length;
      return '<button class="dict-letter' + (on ? '' : ' off') + '"' + (on ? ' data-action="dict-jump" data-letter="' + L + '"' : ' disabled') + '>' + L + '</button>';
    }).join('') + '</div>';

    var body = used.length ? used.map(function (L) {
      return '<section class="dict-section" id="dict-' + L + '">' +
        '<div class="dict-section-head"><h3>' + L + '</h3><span>' + groups[L].length + ' 词</span></div>' +
        '<div class="dict-grid">' + groups[L].map(function (w) {
          var rec = S.record(w.id);
          var lvNum = rec ? rec.level : 0;
          return '<div class="dict-entry" data-action="open-word" data-id="' + w.id + '" role="button" tabindex="0">' +
            '<div class="dict-entry-top"><div class="dict-entry-name"><strong>' + esc(w.w) + '</strong>' +
            '<span class="level-badge l' + lvNum + '" title="我的熟悉度：' + S.LEVEL_NAMES[lvNum] + '">' + S.LEVEL_NAMES[lvNum] + '</span></div>' +
            '<button class="dict-speak" data-action="speak" data-word="' + esc(w.w) + '" title="朗读">' + icon('speaker') + '</button></div>' +
            (w.p ? '<span class="dict-phonetic">' + esc(w.p) + '</span>' : '') +
            '<p class="dict-meaning">' + esc(w.m || w.short || '') + '</p>' +
          '</div>';
        }).join('') + '</div></section>';
    }).join('') : '<div class="empty">' + icon('book') + '<p>' + ((q || lv !== 'all') ? '没有匹配的单词' : opts.emptyTitle) + '</p>' +
      '<small>' + ((q || lv !== 'all') ? '换个关键词或筛选条件试试' : opts.emptySub) + '</small></div>';

    var nav = '<div class="dict-nav">' +
      '<button class="dict-nav-btn' + (opts.key === 'personal' ? ' on' : '') + '" data-action="open-dictionary">我的字典</button>' +
      '<button class="dict-nav-btn' + (opts.key === 'cet6' ? ' on' : '') + '" data-action="open-dict-cet6">六级词典</button>' +
      '<button class="dict-nav-btn' + (opts.key === 'netem' ? ' on' : '') + '" data-action="open-dict-netem">考研词典</button>' +
      '</div>';
    return header(opts.title, opts.subtitle) +
      '<div class="dict-toolbar"><button class="btn ghost" data-action="dict-back">' + icon('left') + '返回个人词库</button>' +
      '<div class="search-row dict-search">' + icon('search') + '<input id="' + opts.searchId + '" value="' + esc(ui[opts.queryKey]) + '" placeholder="搜索单词或释义" autocomplete="off" /></div>' +
      '<span class="muted">' + ((q || lv !== 'all') ? list.length + ' / ' : '') + all.length + ' 词</span></div>' +
      nav +
      '<div class="chip-row small dict-levels"><span class="muted dict-levels-label">我的熟悉度：</span>' + levelChips + '</div>' +
      '<section class="card dict-card">' + indexHtml + '<div class="dict-body">' + body + '</div></section>';
  }

  function viewDictionary() {
    return dictView({
      key: 'personal', title: '我的字典', subtitle: '个人词库词汇按 A–Z 排列，点击词条查看详情',
      words: function () { return S.customWords(); },
      queryKey: 'dictQuery', searchId: 'dictSearch',
      emptyTitle: '个人词库还是空的', emptySub: '先到个人词库添加单词，再来这里浏览'
    });
  }

  function viewDictCet6() {
    return dictView({
      key: 'cet6', title: '六级词典', subtitle: '六级大纲词汇按 A–Z 排列，点击词条查看详情',
      words: function () { return S.WORDS.filter(function (w) { return (w.t & 1) === 1; }); },
      queryKey: 'cet6Query', searchId: 'cet6Search',
      emptyTitle: '暂无六级词汇', emptySub: '词库中暂无六级词条'
    });
  }

  function viewDictNetem() {
    return dictView({
      key: 'netem', title: '考研词典', subtitle: '考研大纲词汇按 A–Z 排列，点击词条查看详情',
      words: function () { return S.WORDS.filter(function (w) { return (w.t & 2) === 2; }); },
      queryKey: 'netemQuery', searchId: 'netemSearch',
      emptyTitle: '暂无考研词汇', emptySub: '词库中暂无考研词条'
    });
  }

  var SLANG = global.SLANG_DATA || { categories: [], items: [], meta: { sources: [] } };
  var TRANS = global.TRANS_DATA || { categories: [], items: [], meta: { sources: [] } };

  function exprHighlight(text, target) {
    if (!target) return esc(text);
    if (String(text).toLowerCase().indexOf(String(target).toLowerCase()) < 0) return esc(text);
    var re = new RegExp('(' + escRe(target) + ')', 'i');
    return esc(text).replace(re, '<mark>$1</mark>');
  }

  function slangHighlight(item) {
    return exprHighlight(item.e, item.hl || item.p);
  }

  function exprView(opts) {
    var all = opts.items || [];
    var q = String(ui[opts.queryKey] || '').trim().toLowerCase();
    var curCat = ui[opts.catKey] || '全部';
    var list = all.filter(function (it) {
      if (curCat !== '全部' && it.c !== curCat) return false;
      if (!q) return true;
      return [it.p, it.m, it.e, it.et].some(function (v) { return String(v).toLowerCase().indexOf(q) >= 0; });
    });

    var tabs = opts.tabs.map(function (t) {
      return '<button class="dict-nav-btn' + (t.key === opts.key ? ' on' : '') + '" data-action="slang-tab" data-tab="' + t.key + '">' +
        esc(t.label) + '<span class="tab-count">' + t.count + '</span></button>';
    }).join('');

    var cats = ['全部'].concat(opts.categories || []);
    var catHtml = cats.map(function (c) {
      return '<button class="filter-chip' + (curCat === c ? ' on' : '') + '" data-action="' + opts.catAction + '" data-cat="' + esc(c) + '">' +
        esc(c) + (c === '全部' ? ' ' + all.length : '') + '</button>';
    }).join('');

    var srcHtml = ((opts.meta && opts.meta.sources) || []).map(function (s) {
      return '<li><a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.name) + '</a></li>';
    }).join('');

    var rows = list.length ? list.map(function (it, i) {
      return '<div class="slang-row">' +
        '<div class="slang-cell slang-en">' +
          '<div class="slang-en-top"><strong>' + esc(it.p) + '</strong>' +
            '<button class="speak-btn" data-action="speak" data-word="' + esc(it.e) + '" title="朗读例句">' + icon('speaker') + '</button></div>' +
          '<p class="slang-sentence">' + exprHighlight(it.e, it.hl || it.p) + '</p>' +
        '</div>' +
        '<div class="slang-cell slang-zh">' +
          '<div class="slang-meaning">' + esc(it.m) + '</div>' +
          '<p class="slang-translation">' + esc(it.et) + '</p>' +
        '</div>' +
        '<div class="slang-meta"><span class="slang-index">' + String(i + 1).padStart(2, '0') + '</span>' +
          '<span class="slang-tag">' + esc(it.c) + '</span><span class="slang-src">' + esc(it.s || '') + '</span></div>' +
      '</div>';
    }).join('') : '<div class="empty">' + icon('spark') + '<p>' + (q ? '没有匹配的内容' : '暂无内容') + '</p>' +
      '<small>' + (q ? '换个关键词试试' : '稍后再来看看') + '</small></div>';

    return header('地道表达', '真实常用的口语俚语 + 六级/考研翻译高分表达 · 左英文，右中文') +
      '<div class="dict-nav expr-tabs">' + tabs + '</div>' +
      '<div class="slang-intro">' + icon('spark') + '<span>' + opts.intro + '</span></div>' +
      '<div class="slang-toolbar">' +
        '<div class="search-row slang-search">' + icon('search') + '<input id="' + opts.searchId + '" value="' + esc(ui[opts.queryKey]) + '" placeholder="' + opts.placeholder + '" autocomplete="off" /></div>' +
        '<span class="muted">' + (q ? list.length + ' / ' : '') + all.length + ' 条</span>' +
      '</div>' +
      '<div class="chip-row small slang-cats">' + catHtml + '</div>' +
      '<section class="card slang-card">' +
        '<div class="slang-thead"><span>' + opts.headEn + '</span><span>' + opts.headZh + '</span></div>' +
        '<div class="slang-list">' + rows + '</div>' +
      '</section>' +
      '<section class="card slang-sources"><div class="card-head"><h3>内容来源</h3></div>' +
        '<ul>' + srcHtml + '</ul><p class="muted">' + opts.sourceNote + '</p></section>';
  }

  function viewSlang() {
    var tab = ui.slangTab === 'trans' ? 'trans' : 'idiom';
    var tabs = [
      { key: 'idiom', label: '俚语俗语', count: SLANG.items.length },
      { key: 'trans', label: '翻译经典词汇', count: TRANS.items.length }
    ];
    if (tab === 'trans') {
      return exprView({
        key: 'trans', tabs: tabs, items: TRANS.items, categories: TRANS.categories, meta: TRANS.meta,
        queryKey: 'transQuery', catKey: 'transCat', catAction: 'trans-cat', searchId: 'transSearch',
        placeholder: '搜索英文表达、释义或例句',
        intro: '六级 / 考研翻译高频主题表达：左侧是可套用的英文，右侧是中文释义与例句，按主题筛选。',
        headEn: '英文高分表达 · English', headZh: '中文释义与例句 · 中文',
        sourceNote: '表达按六级、考研翻译常考主题整理，供翻译备考积累使用。'
      });
    }
    return exprView({
      key: 'idiom', tabs: tabs, items: SLANG.items, categories: SLANG.categories, meta: SLANG.meta,
      queryKey: 'slangQuery', catKey: 'slangCat', catAction: 'slang-cat', searchId: 'slangSearch',
      placeholder: '搜索词组、例句或释义',
      intro: '下列俚语与例句均整理自公开词典与英语教学资料，中文采用自然意译而非逐字直译。点击喇叭可朗读整句。',
      headEn: '英文原句 / 词组 · English', headZh: '中文自然翻译 · 中文',
      sourceNote: '例句版权归原来源所有，仅用于个人学习；中文翻译为自然意译。'
    });
  }

  /* ---------------- 作文与翻译范文 ---------------- */

  var ESSAYS = global.ESSAY_DATA || { types: [], items: [], meta: {} };

  function essayTypeName(key) {
    var t = (ESSAYS.types || []).filter(function (x) { return x.key === key; })[0];
    return t ? t.name : key;
  }

  function essayById(id) {
    return (ESSAYS.items || []).filter(function (x) { return x.id === id; })[0] || null;
  }

  function essayWordCount(text) {
    return (String(text || '').match(/[A-Za-z][A-Za-z'-]*/g) || []).length;
  }

  function essaySentenceFor(essay, phrase) {
    if (!essay || !phrase) return '';
    var sents = String(essay.en || '').replace(/\n+/g, ' ').match(/[^.!?]+[.!?]+/g) || [];
    var re = new RegExp('(^|[^A-Za-z])' + escRe(phrase) + '([^A-Za-z]|$)', 'i');
    for (var i = 0; i < sents.length; i++) {
      if (re.test(sents[i])) return sents[i].trim();
    }
    return '';
  }

  function essayParagraphs(text) {
    return String(text || '').split(/\n+/).map(function (s) { return s.trim(); }).filter(Boolean);
  }

  function renderMarked(text, side, p, essayId) {
    var marks = (S.essayMarks(essayId) || {})[side + ':' + p] || [];
    if (!marks.length) return esc(text);
    var out = '', pos = 0;
    marks.forEach(function (m) {
      var s = Math.max(0, Math.min(text.length, m[0]));
      var e = Math.max(0, Math.min(text.length, m[1]));
      if (e <= s) return;
      if (s > pos) out += esc(text.slice(pos, s));
      out += '<mark class="essay-hl">' + esc(text.slice(s, e)) + '</mark>';
      pos = Math.max(pos, e);
    });
    if (pos < text.length) out += esc(text.slice(pos));
    return out;
  }

  function essayBlock(side, label, text, essayId) {
    var paras = essayParagraphs(text);
    return '<section class="card essay-block"><div class="card-head"><h3>' + esc(label) + '</h3>' +
      '<span class="muted">选中文字即可标黄或加入词库</span></div>' +
      '<div class="essay-text" data-side="' + side + '">' + paras.map(function (p, i) {
        return '<p class="essay-para" data-side="' + side + '" data-p="' + i + '">' + renderMarked(p, side, i, essayId) + '</p>';
      }).join('') + '</div></section>';
  }

  function viewEssays() {
    var all = ESSAYS.items || [];
    var types = ESSAYS.types || [];
    var q = String(ui.essayQuery || '').trim().toLowerCase();
    var curType = ui.essayType || 'all';
    var list = all.filter(function (e) {
      if (curType !== 'all' && e.type !== curType) return false;
      if (!q) return true;
      return [e.title, e.titleZh, e.topic, e.en, e.zh].some(function (v) {
        return String(v).toLowerCase().indexOf(q) >= 0;
      });
    });

    var chipData = [{ key: 'all', name: '全部' }].concat(types);
    var typeChips = chipData.map(function (t) {
      var n = t.key === 'all' ? all.length : all.filter(function (e) { return e.type === t.key; }).length;
      return '<button class="filter-chip' + (curType === t.key ? ' on' : '') + '" data-action="essay-type" data-type="' + esc(t.key) + '">' +
        esc(t.name) + ' ' + n + '</button>';
    }).join('');

    var cards = list.length ? list.map(function (e) {
      var marks = S.essayMarkCount(e.id);
      var snippet = String(e.en).replace(/\s+/g, ' ').slice(0, 108) + '…';
      return '<button class="essay-card' + (marks ? ' marked' : '') + '" data-action="essay-open" data-id="' + esc(e.id) + '">' +
        '<div class="essay-card-top"><span class="essay-type-chip t-' + esc(e.type) + '">' + esc(essayTypeName(e.type)) + '</span>' +
          (marks ? '<span class="essay-marked-flag">' + icon('check') + '已标注 ' + marks + '</span>' : '') + '</div>' +
        '<strong class="essay-card-title">' + esc(e.title) + '</strong>' +
        '<span class="essay-card-zh">' + esc(e.titleZh) + '</span>' +
        '<p class="essay-card-snippet">' + esc(snippet) + '</p>' +
        '<div class="essay-card-meta"><span>' + esc(e.topic) + '</span><span>约 ' + essayWordCount(e.en) + ' 词</span></div>' +
      '</button>';
    }).join('') : '<div class="empty">' + icon('pen') + '<p>' + (q ? '没有匹配的范文' : '暂无范文') + '</p>' +
      '<small>' + (q ? '换个关键词试试' : '稍后再来看看') + '</small></div>';

    return header('作文范文', '六级与考研范文 · 中英对照，可标黄、可加词') +
      '<div class="essay-intro">' + icon('pen') +
        '<span>共 ' + all.length + ' 篇范文（六级优秀作文、考研英语一/二范文与翻译范文）。进入文章后，选中任意文字可<b>标黄</b>，选中英文词或点击「亮点表达」可<b>一键加入个人词库</b>；标注自动保存在本机。</span></div>' +
      '<div class="slang-toolbar">' +
        '<div class="search-row slang-search">' + icon('search') + '<input id="essaySearch" value="' + esc(ui.essayQuery || '') + '" placeholder="搜索标题、话题或正文" autocomplete="off" /></div>' +
        '<span class="muted">' + (q ? list.length + ' / ' : '') + all.length + ' 篇</span>' +
      '</div>' +
      '<div class="chip-row small slang-cats">' + typeChips + '</div>' +
      '<div class="essay-grid">' + cards + '</div>';
  }

  function viewEssay() {
    var essay = essayById(ui.essayId);
    if (!essay) return viewEssays();
    var items = ESSAYS.items || [];
    var idx = items.indexOf(essay);
    var prev = idx > 0 ? items[idx - 1] : null;
    var next = idx < items.length - 1 ? items[idx + 1] : null;
    var isTrans = essay.type === 'translate';
    var marks = S.essayMarkCount(essay.id);
    var fromGrading = hashParam('from') === 'grading' && !!hashParam('src');

    var enBlock = essayBlock('en', isTrans ? '英文参考译文' : '英文范文', essay.en, essay.id);
    var zhBlock = essayBlock('zh', isTrans ? '中文原文' : '中文参考译文', essay.zh, essay.id);
    var tipsHtml = (essay.tips && essay.tips.length) ? '<section class="card essay-tips-card"><div class="card-head"><h3>亮点表达</h3>' +
      '<span class="muted">点击即可加入个人词库</span></div><div class="essay-tips">' +
      essay.tips.map(function (tp) {
        var ph = typeof tp === 'string' ? tp : tp.p;
        var mn = typeof tp === 'string' ? '' : (tp.m || '');
        return '<button class="tip-chip" data-action="essay-add-tip" data-text="' + esc(ph) + '" title="' + esc(mn ? '点击加入词库：' + mn : '点击加入词库') + '">' +
          esc(ph) + (mn ? '<small>' + esc(mn) + '</small>' : '') + '<span class="tip-plus">+</span></button>';
      }).join('') + '</div></section>' : '';

    return header(essay.title, essay.titleZh) +
      '<div class="essay-toolbar">' +
        '<button class="btn ghost" data-action="essay-back">' + icon('left') + (fromGrading ? '返回打分题目' : '返回范文列表') + '</button>' +
        '<span class="essay-type-chip t-' + esc(essay.type) + '">' + esc(essayTypeName(essay.type)) + '</span>' +
        '<span class="muted">' + (essay.topic ? esc(essay.topic) + ' · ' : '') + '约 ' + essayWordCount(essay.en) + ' 词</span>' +
        '<span class="essay-mark-info">' + icon('check') + '已标注 ' + marks + ' 处</span>' +
        (marks ? '<button class="btn tiny ghost" data-action="essay-clear-marks">清除标注</button>' : '') +
        '<span class="essay-nav-btns">' +
          (prev ? '<button class="btn tiny ghost" data-action="essay-open" data-id="' + esc(prev.id) + '">' + icon('left') + '上一篇</button>' : '') +
          (next ? '<button class="btn tiny ghost" data-action="essay-open" data-id="' + esc(next.id) + '">下一篇' + icon('right') + '</button>' : '') +
        '</span>' +
      '</div>' +
      (essay.note ? '<div class="essay-note">' + esc(essay.note) + '</div>' : '') +
      (isTrans ? zhBlock + enBlock : enBlock + zhBlock) +
      tipsHtml +
      '<div id="selBar" class="sel-bar">' +
        '<div class="sel-preview" id="selPreview"></div>' +
        '<div class="sel-actions">' +
          '<button class="btn tiny primary" data-action="sel-mark" id="selMarkBtn">标黄</button>' +
          '<button class="btn tiny ghost" data-action="sel-unmark" id="selUnmarkBtn">取消标黄</button>' +
          '<button class="btn tiny secondary" data-action="sel-addword" id="selAddBtn">加入词库</button>' +
          '<button class="btn tiny ghost" data-action="sel-close">关闭</button>' +
        '</div>' +
      '</div>';
  }

  function getEssaySelection() {
    if (typeof global.getSelection !== 'function') return null;
    var sel = global.getSelection();
    if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return null;
    var range = sel.getRangeAt(0);
    var startEl = range.startContainer.nodeType === 1 ? range.startContainer : range.startContainer.parentElement;
    var endEl = range.endContainer.nodeType === 1 ? range.endContainer : range.endContainer.parentElement;
    if (!startEl || !endEl) return null;
    var pEl = startEl.closest ? startEl.closest('.essay-para') : null;
    var endP = endEl.closest ? endEl.closest('.essay-para') : null;
    if (!pEl || endP !== pEl) return null;
    var view = doc.getElementById('view');
    if (!view || !view.contains(pEl)) return null;
    var pre = doc.createRange();
    pre.selectNodeContents(pEl);
    try { pre.setEnd(range.startContainer, range.startOffset); } catch (e) { return null; }
    var start = pre.toString().length;
    var raw = range.toString();
    if (!raw || !raw.trim()) return null;
    var lead = raw.length - raw.replace(/^\s+/, '').length;
    var trail = raw.length - raw.replace(/\s+$/, '').length;
    var s = start + lead;
    var e = start + raw.length - trail;
    if (e <= s) return null;
    return {
      id: ui.essayId, side: pEl.getAttribute('data-side'), p: Number(pEl.getAttribute('data-p')),
      start: s, end: e, text: raw.trim()
    };
  }

  function updateSelBar() {
    var bar = doc.getElementById('selBar');
    if (!bar) return;
    if (route() !== 'essay') { bar.classList.remove('show'); return; }
    var sel = getEssaySelection();
    if (!sel) { bar.classList.remove('show'); return; }
    ui.pendingSel = sel;
    var preview = doc.getElementById('selPreview');
    if (preview) {
      preview.textContent = '已选中：' + (sel.text.length > 46 ? sel.text.slice(0, 46) + '…' : sel.text);
    }
    var marks = (S.essayMarks(sel.id) || {})[sel.side + ':' + sel.p] || [];
    var covered = marks.some(function (m) { return m[0] <= sel.start && m[1] >= sel.end; });
    var overlaps = marks.some(function (m) { return m[1] > sel.start && m[0] < sel.end; });
    var markBtn = doc.getElementById('selMarkBtn');
    var unmarkBtn = doc.getElementById('selUnmarkBtn');
    var addBtn = doc.getElementById('selAddBtn');
    if (markBtn) markBtn.style.display = covered ? 'none' : '';
    if (unmarkBtn) unmarkBtn.style.display = overlaps ? '' : 'none';
    if (addBtn) addBtn.style.display = /[A-Za-z]/.test(sel.text) ? '' : 'none';
    bar.classList.add('show');
  }

  function hideSelBar() {
    var bar = doc.getElementById('selBar');
    if (bar) bar.classList.remove('show');
  }

  function cleanSelectedWord(raw) {
    var t = String(raw || '').replace(/\s+/g, ' ').trim();
    t = t.replace(/^[^A-Za-z]+/, '').replace(/[^A-Za-z' -]+$/, '').trim();
    return t;
  }

  function findTransMeaning(phrase) {
    var k = String(phrase || '').toLowerCase().trim();
    if (!k) return null;
    var pool = (TRANS.items || []).concat(SLANG.items || []);
    for (var i = 0; i < pool.length; i++) {
      if (String(pool[i].p).toLowerCase() === k) return pool[i];
    }
    return null;
  }

  function addWordToVocab(rawText, fallback) {
    var w = cleanSelectedWord(rawText);
    if (!w) { toast('请选择英文单词或短语'); return; }
    if (!/^[A-Za-z][A-Za-z\s'-]{0,59}$/.test(w)) {
      toast('只能加入英文单词或短语（60 字符以内）');
      return;
    }
    var custom = S.customWords().filter(function (x) { return x.w.toLowerCase() === w.toLowerCase(); })[0];
    if (custom) { toast('“' + w + '”已在个人词库中'); return; }
    var local = S.findWord(w);
    if (local && local.source === 'builtin' && local.word && local.word.e) {
      S.addCustomWord({ w: local.word.w, p: local.word.p || '', m: local.word.m, e: local.word.e, et: local.word.et || '' });
      toast('已将“' + local.word.w + '”加入个人词库');
      return;
    }
    var fb = fallback || findTransMeaning(w);
    if (fb && fb.m) {
      S.addCustomWord({ w: w, p: fb.p || '', m: fb.m, e: fb.e || '', et: fb.et || '' });
      toast('已将“' + w + '”加入个人词库');
      return;
    }
    toast('正在查询“' + w + '”…');
    S.lookupWord(w).then(function (r) {
      S.addCustomWord({ w: w, p: r.p || '', m: r.m || '（待补充）', e: r.e || '', et: r.et || '' });
      toast('已将“' + w + '”加入个人词库');
    }).catch(function () {
      ui.personalForm.w = w;
      ui.personalError = '';
      ui.lookupSource = '';
      toast('未自动查到释义，请到个人词库补充');
      go('personal');
    });
  }

  function showPersonalError(msg) {
    ui.personalError = msg;
    var el = doc.getElementById('personalError');
    if (el) { el.textContent = msg; el.classList.add('show'); }
    else toast(msg);
  }

  function readPersonalForm() {
    var map = { Word: 'w', Phonetic: 'p', Meaning: 'm', Example: 'e', ExampleZh: 'et' };
    Object.keys(map).forEach(function (suffix) {
      var el = doc.getElementById('personal' + suffix);
      if (el) ui.personalForm[map[suffix]] = el.value;
    });
  }

  function lookupPersonal() {
    readPersonalForm();
    var w = ui.personalForm.w.trim();
    if (!w) { showPersonalError('请先输入英文单词'); return; }
    if (!/^[A-Za-z][A-Za-z\s'-]{0,59}$/.test(w)) {
      showPersonalError('单词只能包含英文字母、空格、连字符和撇号，且不超过 60 个字符');
      return;
    }
    ui.personalError = '';
    ui.personalLoading = true;
    ui.lookupSource = '';
    render();
    var tip = doc.getElementById('lookupTip');
    if (tip) { tip.textContent = '正在查询“' + w + '”的释义和例句…'; tip.classList.add('show'); }

    S.lookupWord(w).then(function (r) {
      ui.personalLoading = false;
      ui.personalForm.p = r.p || '';
      ui.personalForm.m = r.m || '';
      ui.personalForm.e = r.e || '';
      ui.personalForm.et = r.et || '';
      ui.lookupSource = r.source === 'local'
        ? '已从内置词库补全（含真题例句），可直接保存或继续修改。'
        : '已联网补全（来源：Wiktionary / MyMemory），请核对后保存。' +
          (r.e ? '' : '未找到合适的例句，可手动添加。');
      render();
      toast('已自动填好释义与例句');
    }).catch(function (err) {
      ui.personalLoading = false;
      ui.lookupSource = '';
      render();
      showPersonalError(err && err.message ? err.message : '查询失败，请检查网络或手动填写');
    });
  }

  function savePersonal() {
    readPersonalForm();
    var f = ui.personalForm;
    var w = f.w.trim(), p = f.p.trim(), m = f.m.trim(), e = f.e.trim(), et = f.et.trim();
    var err = '';
    if (!w) err = '请输入英文单词';
    else if (!/^[A-Za-z][A-Za-z\s'-]{0,59}$/.test(w)) err = '单词只能包含英文字母、空格、连字符和撇号，且不超过 60 个字符';
    else if (!m) err = '请填写中文释义';
    else if (m.length > 200) err = '中文释义请控制在 200 字以内';
    else if (e.length > 500) err = '英文例句请控制在 500 字符以内';
    else if (e && !S.exampleContains(w, e)) err = '英文例句中需要包含该单词（或其常见变形）';
    if (err) { showPersonalError(err); return; }

    var found = S.findWord(w);
    if (found) {
      if (found.source === 'custom') { showPersonalError('“' + w + '”已在个人词库中，请勿重复添加'); return; }
      if (!global.confirm('“' + w + '”已在系统词库中，仍要添加到个人词库吗？')) return;
    }

    S.addCustomWord({ w: w, p: p, m: m, e: e, et: et });
    ui.personalForm = { w: '', p: '', m: '', e: '', et: '' };
    ui.personalError = '';
    ui.lookupSource = '';
    render();
    toast('已添加到个人词库');
  }

  /* ---------------- 词根串记 ---------------- */

  var ROOTS = global.ROOT_DATA || { roots: [] };

  function viewRoots() {
    var q = ui.rootQuery.trim().toLowerCase();
    var list = ROOTS.roots.filter(function (g) {
      if (!q) return true;
      if (g.root.toLowerCase().indexOf(q) >= 0 || g.name.toLowerCase().indexOf(q) >= 0) return true;
      return (g.words || []).some(function (id) {
        var w = S.wordById(id);
        return w && w.w.toLowerCase().indexOf(q) >= 0;
      });
    });
    var cards = list.map(function (g, i) {
      var open = ui.rootOpen === g.root;
      var words = (g.words || []).map(function (id) { return S.wordById(id); }).filter(Boolean);
      var learned = words.filter(function (w) { var r = S.record(w.id); return r && r.seen > 0; }).length;
      var body = '';
      if (open) {
        body = '<div class="root-words">' + words.map(function (w) {
          var r = S.record(w.id) || {};
          return '<button class="root-word' + (r.seen ? ' learned' : '') + '" data-action="open-word" data-id="' + w.id + '">' +
            '<strong>' + esc(w.w) + '</strong><span>' + esc(w.short || w.m || '') + '</span>' + freqBadgeHtml(w) + '</button>';
        }).join('') + '</div>' +
          '<div class="root-actions"><button class="btn tiny primary" data-action="root-study" data-root="' + esc(g.root) + '">' + icon('study') + '串记学习（' + words.length + ' 词）</button>' +
          '<button class="btn tiny ghost" data-action="root-study-all" data-root="' + esc(g.root) + '">' + icon('spark') + '只学生词</button></div>';
      }
      return '<div class="root-card' + (open ? ' open' : '') + '">' +
        '<button class="root-head" data-action="root-toggle" data-root="' + esc(g.root) + '">' +
          '<span class="root-badge">' + esc(g.root) + '</span>' +
          '<span class="root-meta"><strong>' + esc(g.name) + '</strong><small>' + words.length + ' 个同根词 · 已学 ' + learned + '</small></span>' +
          '<span class="root-chevron">' + icon(open ? 'close' : 'right') + '</span>' +
        '</button>' + body + '</div>';
    }).join('');
    return header('词根串记', '同根词成组记忆，比孤立背词更快（共 ' + ROOTS.roots.length + ' 组常见词根）') +
      '<section class="card"><div class="card-head"><h3>按词根浏览</h3><span class="muted">' + list.length + ' 组</span></div>' +
      '<input id="rootSearch" class="search-input" type="search" placeholder="搜索词根 / 含义 / 单词，如 spect、看、inspect" value="' + esc(ui.rootQuery) + '" />' +
      '<p class="muted small">点击词根展开同根词，可整组串记，也可只挑还没学过的词。</p>' +
      (cards || '<div class="empty"><p>没有匹配的词根</p></div>') + '</section>';
  }

  /* ---------------- 主题词群 + 作文关联词 ---------------- */

  var TOPICS = global.TOPIC_DATA || { topics: [], writingWords: {} };

  function viewTopics() {
    var topics = TOPICS.topics || [];
    var cur = ui.topicKey || (topics[0] && topics[0].key);
    var topic = topics.filter(function (t) { return t.key === cur; })[0] || topics[0];
    if (!topic) return header('主题词群', '暂无主题数据') + '<section class="card"><div class="empty"><p>主题数据未加载</p></div></section>';
    var words = (topic.words || []).map(function (id) { return S.wordById(id); }).filter(Boolean);
    var essays = (topic.essays || []).map(function (id) {
      return (global.ESSAY_DATA && global.ESSAY_DATA.items || []).filter(function (e) { return e.id === id; })[0];
    }).filter(Boolean);
    var tabs = topics.map(function (t) {
      return '<button class="filter-chip' + (t.key === topic.key ? ' on' : '') + '" data-action="topic-tab" data-key="' + esc(t.key) + '">' + esc(t.name) + '</button>';
    }).join('');
    var wordRows = words.map(function (w) {
      var r = S.record(w.id) || {};
      return '<button class="topic-word' + (r.seen ? ' learned' : '') + '" data-action="open-word" data-id="' + w.id + '">' +
        '<strong>' + esc(w.w) + '</strong><span>' + esc(w.p || '') + '</span>' +
        '<span class="tw-meaning">' + esc(w.short || w.m || '') + '</span>' + freqBadgeHtml(w) + '</button>';
    }).join('');
    var essayRows = essays.map(function (e) {
      return '<button class="topic-essay" data-action="essay-open" data-id="' + esc(e.id) + '">' +
        '<span class="chip src-' + (e.type === 'cet6' ? 'cet6' : 'netem') + '">' + esc(e.titleZh || e.title || '') + '</span>' +
        '<small>' + esc(e.title || '') + '</small>' + icon('right') + '</button>';
    }).join('');

    /* 作文关联词：该主题下范文里实际用到的词 */
    var relIds = {};
    essays.forEach(function (e) {
      ((TOPICS.writingWords || {})[e.id] || []).forEach(function (id) { relIds[id] = 1; });
    });
    var relWords = Object.keys(relIds).map(function (id) { return S.wordById(Number(id)); }).filter(Boolean);
    relWords.sort(function (a, b) { return (Number(b.f) || 0) - (Number(a.f) || 0); });
    if (relWords.length > 30) relWords.length = 30;
    var relHtml = relWords.length
      ? '<div class="writing-words">' + relWords.map(function (w) {
          return '<button class="ww-word" data-action="open-word" data-id="' + w.id + '">' + esc(w.w) + '<small>' + esc(w.short || '') + '</small></button>';
        }).join('') + '</div>'
      : '<p class="muted">该主题范文暂未匹配到词库词。</p>';

    return header('主题词群', '按教育、科技、环保、文化等主题归类，并关联可写进作文的词与范文') +
      '<section class="card"><div class="card-head"><h3>选择主题</h3><span class="muted">' + topics.length + ' 个主题</span></div>' +
      '<div class="chip-row">' + tabs + '</div></section>' +
      '<section class="card"><div class="card-head"><h3>' + esc(topic.name) + ' · 主题词群</h3>' +
        '<button class="btn tiny primary" data-action="topic-study" data-key="' + esc(topic.key) + '">' + icon('study') + '学习这些词</button></div>' +
        '<p class="muted">' + esc(topic.desc || '') + ' · 共 ' + words.length + ' 词</p>' +
        '<div class="topic-words">' + (wordRows || '<p class="muted">暂无词条</p>') + '</div></section>' +
      '<section class="card"><div class="card-head"><h3>作文相关关联词</h3><span class="muted">范文中实际用到的词</span></div>' +
      '<p class="muted small">从本主题的 ' + essays.length + ' 篇范文里提取出的高阶词，背了就能用到写作里。</p>' +
      relHtml + '</section>' +
      '<section class="card"><div class="card-head"><h3>相关范文</h3><button class="link" data-action="nav" data-route="essays">全部范文' + icon('right') + '</button></div>' +
      '<div class="topic-essays">' + (essayRows || '<p class="muted">该主题暂无对应范文</p>') + '</div></section>';
  }

  /* ---------------- 复盘本 ---------------- */

  function reviewCardHtml(c) {
    var flipped = !!ui.reviewFlip[c.id];
    var levelLabel = c.level >= 5 ? '已掌握' : (c.level ? '复习中 ' + c.level + '/5' : '待巩固');
    var typeName = { word: '单词', essay: '作文', reading: '阅读', note: '笔记' }[c.type] || '笔记';
    return '<div class="review-card' + (flipped ? ' flipped' : '') + '">' +
      '<div class="rc-top"><span class="chip">' + esc(typeName) + '</span><span class="rc-level">' + esc(levelLabel) + '</span>' +
      '<button class="icon-btn" data-action="review-remove" data-id="' + c.id + '" title="删除">' + icon('close') + '</button></div>' +
      (flipped
        ? '<div class="rc-face back"><div class="rc-label">答案 / 复盘要点</div><div class="rc-body">' + esc(c.back || '（无背面内容）').replace(/\n/g, '<br/>') + '</div></div>'
        : '<div class="rc-face front"><div class="rc-label">' + esc(c.title || '复盘卡片') + '</div><div class="rc-body">' + esc(c.front || '').replace(/\n/g, '<br/>') + '</div>' +
          (c.source ? '<div class="rc-source">来源：' + esc(c.source) + '</div>' : '') + '</div>') +
      '<div class="rc-actions">' +
        '<button class="btn tiny ghost" data-action="review-flip" data-id="' + c.id + '">' + (flipped ? '看题目' : '看答案') + '</button>' +
        '<button class="btn tiny secondary" data-action="review-grade" data-id="' + c.id + '" data-known="0">' + icon('close') + '还没掌握</button>' +
        '<button class="btn tiny primary" data-action="review-grade" data-id="' + c.id + '" data-known="1">' + icon('check') + '已掌握</button>' +
      '</div></div>';
  }

  function viewReviewBook() {
    var all = S.reviewCards();
    var st = S.reviewStats();
    var filter = ui.reviewFilter;
    var list = all.filter(function (c) {
      if (filter === 'due') return !c.due || c.due <= Date.now();
      if (filter === 'word' || filter === 'essay' || filter === 'reading' || filter === 'note') return c.type === filter;
      return true;
    });
    list.sort(function (a, b) {
      var ad = a.due || 0, bd = b.due || 0;
      if (ad !== bd) return ad - bd;
      return b.createdAt - a.createdAt;
    });
    var filterHtml = [['all', '全部 ' + st.total], ['due', '待复习 ' + st.due], ['word', '单词'], ['essay', '作文'], ['reading', '阅读'], ['note', '笔记']]
      .map(function (x) {
        return '<button class="filter-chip' + (filter === x[0] ? ' on' : '') + '" data-action="review-filter" data-filter="' + x[0] + '">' + x[1] + '</button>';
      }).join('');
    return header('复盘本', '把出错的单词、作文与阅读变成可反复复习的卡片') +
      '<section class="card"><div class="card-head"><h3>我的复盘卡片</h3><span class="muted">已掌握 ' + st.mastered + ' / ' + st.total + '</span></div>' +
      '<div class="chip-row">' + filterHtml + '</div>' +
      '<div class="review-actions"><button class="btn tiny ghost" data-action="review-add-open">' + icon('note') + '新建卡片</button></div>' +
      (list.length ? '<div class="review-grid">' + list.map(reviewCardHtml).join('') + '</div>'
        : '<div class="empty"><p>' + (all.length ? '这个分类下暂无卡片' : '还没有复盘卡片。答错的单词会自动进这里，也可以手动新建。') + '</p></div>') +
      '</section>' +
      reviewAddFormHtml();
  }

  function reviewAddFormHtml() {
    if (!ui.reviewAddOpen) return '';
    return '<section class="card review-add"><div class="card-head"><h3>新建复盘卡片</h3>' +
      '<button class="icon-btn" data-action="review-add-close">' + icon('close') + '</button></div>' +
      '<div class="form-row"><label>类型<select id="reviewType"><option value="note">笔记</option><option value="word">单词</option><option value="essay">作文</option><option value="reading">阅读</option></select></label></div>' +
      '<div class="form-row"><label>标题<input id="reviewTitle" type="text" placeholder="如：虚拟语气常见错误" /></label></div>' +
      '<div class="form-row"><label>正面（题目 / 提问）<textarea id="reviewFront" rows="3" placeholder="写下你要复盘的问题"></textarea></label></div>' +
      '<div class="form-row"><label>背面（答案 / 要点）<textarea id="reviewBack" rows="3" placeholder="写下正确答案或要点"></textarea></label></div>' +
      '<button class="btn primary" data-action="review-add-save">' + icon('check') + '保存卡片</button></section>';
  }

  /* ---------------- 复习计划 ---------------- */

  function viewPlan() {
    var p = S.plan();
    var future = S.futureDue(7);
    var days = future.map(function (d, i) { return { label: i === 0 ? '今天' : (i + 1) + '天后', a: d.count, b: 0 }; });
    return header('复习计划', '根据遗忘曲线自动安排每日任务') +
      '<section class="card plan-hero"><div><span class="eyebrow">今日计划</span><h3>' + (p.newLeft > 0 ? '新学 ' + p.newLeft + ' 词' : '新学任务已完成') + ' · 复习 ' + p.reviewDue + ' 词</h3>' +
      '<p>设置中的每日新词目标为 ' + p.newTarget + ' 词；到期单词会自动进入复习队列。</p>' +
      '<div class="hero-actions"><button class="btn primary" data-action="start" data-scope="new">开始新学</button><button class="btn secondary" data-action="review-start">开始复习</button></div></div>' +
      ring(pct(p.newDone, p.newTarget), 130, 12, 'var(--primary)', p.newDone + '/' + p.newTarget, '今日新学') + '</section>' +
      '<div class="two-col">' +
        '<section class="card"><div class="card-head"><h3>未来 7 天到期量</h3></div>' + barChart(days) + '</section>' +
        '<section class="card"><div class="card-head"><h3>熟悉度分级</h3></div><div class="level-table">' +
          S.LEVEL_NAMES.map(function (n, i) {
            var iv = [0, '10 分钟', '1 天', '约 3 天', '约 7 天', '15 天以上'][i];
            return '<div><span class="level-badge l' + i + '">' + i + ' · ' + n + '</span><b>' + (i === 0 ? '未安排' : '间隔 ' + iv) + '</b></div>';
          }).join('') + '</div><p class="muted">评分“不认识 / 模糊 / 认识 / 简单”会调整熟悉度与难易系数，逐步拉长复习间隔。</p></section>' +
      '</div>' +
      '<section class="card"><div class="card-head"><h3>学习建议</h3></div><div class="tips">' +
      '<div><span>01</span><p><b>先新学，后复习</b><br>复习任务优先于新词，避免到期单词堆积。</p></div>' +
      '<div><span>02</span><p><b>翻面前先回忆</b><br>主动回忆比反复看更能形成长期记忆。</p></div>' +
      '<div><span>03</span><p><b>善用生词与错词本</b><br>这些词会持续出现在复习队列中，直到评分转好。</p></div>' +
      '</div></section>';
  }

  /* ---------------- 统计 ---------------- */

  function viewStats() {
    var c = S.counts();
    var days = S.lastDays(14).map(function (x) { return { label: x.label, a: x.stats.newWords, b: x.stats.reviews }; });
    var colors = ['#d9dce6', '#ff7a59', '#f2b544', '#6c8cf5', '#3aa981', '#5b62f5'];
    var levelText = c.levels.map(function (n, i) { return S.LEVEL_NAMES[i] + ' ' + n; });
    return header('学习统计', '用数据看见每一次进步') +
      '<section class="stat-row">' + statCard('词库总量', c.total + ' 词', '六级 + 考研 + 个人词库', 'book') +
      statCard('已学习', c.learned + ' 词', '完成过至少一次评分', 'study') +
      statCard('已掌握', c.mastered + ' 词', '熟悉度达到掌握级', 'target') +
      statCard('累计正确率', c.accuracy + '%', '答对 ' + c.correct + ' / 总 ' + (c.correct + c.wrongAns), 'chart') + '</section>' +
      '<div class="two-col">' +
        '<section class="card"><div class="card-head"><h3>近 14 天学习量</h3></div>' + barChart(days, { legend: true }) + '</section>' +
        '<section class="card"><div class="card-head"><h3>熟悉度分布</h3></div>' +
        donut(c.levels, colors, c.learned + '', '已学习') +
        '<div class="legend wrap">' + c.levels.map(function (n, i) { return '<span><i class="dot" style="background:' + colors[i] + '"></i>' + levelText[i] + '</span>'; }).join('') + '</div></section>' +
      '</div>' +
      '<div class="two-col">' +
        '<section class="card"><div class="card-head"><h3>词库构成</h3></div><div class="source-list">' +
          sourceRow('六级大纲词', S.meta.counts.cet6, 'primary') +
          sourceRow('考研大纲词', S.meta.counts.netem, 'secondary') +
          sourceRow('两类重合词', S.meta.counts.both, 'accent') +
          sourceRow('手动添加词', c.custom, 'custom') +
        '</div><p class="muted">重合词只保留一张卡片，个人词库独立保存，不参与系统分组。</p></section>' +
        '<section class="card"><div class="card-head"><h3>最近学习记录</h3></div>' +
        (S.state().sessions.length ? '<div class="session-list">' + S.state().sessions.slice(0, 6).map(function (x) {
          return '<div><span>' + new Date(x.t).toLocaleString('zh-CN', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }) + '</span><b>' + esc(x.mode === 'quiz' ? '测试' : x.mode === 'new' ? '新学' : '复习') + ' ' + x.count + ' 词</b><em>' + x.accuracy + '%</em></div>';
        }).join('') + '</div>' : '<div class="empty"><p>还没有学习记录</p></div>') + '</section>' +
      '</div>';
  }

  function sourceRow(label, n, cls) {
    return '<div class="source-row"><span>' + label + '</span><div class="progress"><i class="' + cls + '" style="width:' + pct(n, S.WORDS.length) + '%"></i></div><b>' + n + '</b></div>';
  }

  /* ---------------- 设置 ---------------- */

  function viewSettings() {
    var s = S.settings();
    return header('设置', '学习参数与本地数据管理') +
      '<section class="card"><div class="card-head"><h3>学习参数</h3></div>' +
      '<div class="setting-row"><div><strong>每日新词目标</strong><small>首页与复习计划会按此目标统计</small></div><div class="chip-row small">' +
      [10, 15, 20, 30, 50, 100].map(function (n) { return '<button class="filter-chip' + (Number(s.dailyNew) === n ? ' on' : '') + '" data-action="setting" data-key="dailyNew" data-value="' + n + '">' + n + '</button>'; }).join('') + '</div></div>' +
      '<div class="setting-row"><div><strong>高频优先</strong><small>新词先按考试出现频率从高到低排序</small></div><button class="switch' + (s.freqFirst ? ' on' : '') + '" data-action="toggle" data-key="freqFirst"><i></i></button></div>' +
      '<div class="setting-row"><div><strong>例句遮译回想</strong><small>词卡背面先隐藏例句翻译，点「显示翻译」再核对</small></div><button class="switch' + (s.clozeMode ? ' on' : '') + '" data-action="toggle" data-key="clozeMode"><i></i></button></div>' +
      '<div class="setting-row"><div><strong>自动朗读</strong><small>翻到新卡片时自动播放发音</small></div><button class="switch' + (s.autoSpeak ? ' on' : '') + '" data-action="toggle" data-key="autoSpeak"><i></i></button></div>' +
      '<div class="setting-row"><div><strong>发音口音</strong><small>使用浏览器内置语音引擎</small></div><div class="chip-row small">' +
      [['en-US', '美音'], ['en-GB', '英音']].map(function (x) { return '<button class="filter-chip' + (s.accent === x[0] ? ' on' : '') + '" data-action="setting" data-key="accent" data-value="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div></div>' +
      '<div class="setting-row"><div><strong>外观主题</strong><small>切换浅色 / 深色界面</small></div><div class="chip-row small">' +
      [['light', '浅色'], ['dark', '深色']].map(function (x) { return '<button class="filter-chip' + (s.theme === x[0] ? ' on' : '') + '" data-action="setting" data-key="theme" data-value="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div></div></section>' +
      '<section class="card"><div class="card-head"><h3>考试倒计时</h3><span class="muted">日期公布后可直接修改</span></div>' +
      '<p class="muted small">已记住你是「明年考研」。当前为预设日期：考研初试按 2027 年 12 月中旬（2028 级入学）、六级按 2027 年上半年估计；官方公布后请在下方改成准确日期。</p>' +
      '<div class="form-row"><label>考研初试名称<input id="examName" type="text" value="' + esc(s.examName || '考研初试') + '" /></label>' +
      '<label>考研初试日期<input id="examDate" type="date" value="' + esc(s.examDate || S.defaults.examDate) + '" /></label></div>' +
      '<div class="form-row"><label>六级考试名称<input id="cetName" type="text" value="' + esc(s.cetName || '英语六级') + '" /></label>' +
      '<label>六级考试日期<input id="cetDate" type="date" value="' + esc(s.cetDate || S.defaults.cetDate) + '" /></label></div>' +
      '<button class="btn primary" data-action="exam-save">' + icon('check') + '保存考试日期</button>' +
      '<div class="cd-preview">' + countdownHtml() + '</div></section>' +
      '<section class="card"><div class="card-head"><h3>数据管理</h3><span class="muted">所有数据仅保存在本机浏览器</span></div>' +
      '<div class="data-actions"><button class="btn secondary" data-action="export">' + icon('download') + '导出学习进度</button>' +
      '<label class="btn ghost file-btn">' + icon('upload') + '导入学习进度<input type="file" id="importFile" accept="application/json,.json" /></label>' +
      '<button class="btn danger" data-action="reset">' + icon('reset') + '重置全部进度</button></div></section>' +
      '<section class="card"><div class="card-head"><h3>词库来源</h3></div><div class="credit">' +
      '<p><b>六级词汇</b> · CETVocabulary（ exam-data / GitHub，CC BY-NC-SA 4.0 ）— 大纲中标记为六级的 1253 词。</p>' +
      '<p><b>考研词汇</b> · NETEMVocabulary（ exam-data / GitHub，CC BY-NC-SA 4.0 ）— 2024 考研英语（一）大纲 5530 词。</p>' +
      '<p>每个词条包含中文释义、音标、英文例句及例句翻译；例句来自历年真题、新闻与公版语料，中文翻译为机器翻译。重合词已合并去重。</p>' +
      '<p><b>个人词库</b> · 通过「个人词库」页面手动添加，独立保存在本机浏览器中，可随学习进度一并导出/导入。</p>' +
      '<p><b>设计参考</b> · LingoLoom（SM-2 与测验流程）、eng_cards（3D 翻卡）、vue-vocabulary（艾宾浩斯周期）、WordGap（分级间隔与每日目标）。</p>' +
      '</div></section>';
  }

  /* ---------------- 事件 ---------------- */

  doc.addEventListener('click', function (e) {
    var t = e.target.closest('[data-action]');
    if (!t) return;
    var a = t.getAttribute('data-action');
    var id = t.getAttribute('data-id');
    var scope = t.getAttribute('data-scope');
    if (a === 'nav') { if (t.getAttribute('data-route') === 'home' && route() === 'home') pickSlogan(); go(t.getAttribute('data-route')); return; }
    if (a === 'start') { startSession(scope, t.getAttribute('data-group') ? Number(t.getAttribute('data-group')) : null); return; }
    if (a === 'resume' || a === 'resume-stage') {
      if (ui.session && !ui.session.finished) go(ui.session.mode === 'new' ? 'study' : 'review');
      else if (a === 'resume-stage') startSession('new');
      return;
    }
    /* 阶段化新学：提前进入下一阶段 */
    if (a === 'stage-next') {
      var inSession = ui.session && !ui.session.finished && ui.session.scope === 'new';
      var msg = inSession
        ? '提前进入下一阶段？本阶段剩余的词会被跳过（之后可在阶段卡片里重新放回），当前这张卡不会计入本阶段。继续吗？'
        : '提前进入下一阶段？当前阶段剩余未学的词会被跳过，继续吗？';
      if (!global.confirm(msg)) return;
      S.skipToNextStage();
      ui.session = null;
      ui.clozeRevealed = false;
      S.clearNewSession();
      S.syncStageCursor();
      if (route() !== 'study') go('study');
      else render();
      toast('已进入下一阶段，进度已保存');
      return;
    }
    if (a === 'stage-rejoin') { var rn = S.rejoinSkipped(); render(); toast(rn ? '已把 ' + rn + ' 个词重新放回新学队列' : '没有可恢复的跳过词'); return; }
    if (a === 'flip') { if (ui.session && !ui.session.finished) { ui.session.flipped = !ui.session.flipped; ui.clozeRevealed = false; render(); } return; }
    if (a === 'rate') { doRate(Number(t.getAttribute('data-r'))); return; }
    if (a === 'cloze-reveal') { e.stopPropagation(); ui.clozeRevealed = true; render(); return; }
    if (a === 'speak' || a === 'listen-play') { e.stopPropagation(); e.preventDefault(); speak(t.getAttribute('data-word')); return; }
    if (a === 'daily-task') { S.toggleDailyTask(t.getAttribute('data-task')); render(); return; }
    if (a === 'star') {
      e.stopPropagation();
      var starred = S.mark(id, 'star');
      toast(starred ? '已加入星标单词' : '已取消收藏');
      render();
      if (doc.getElementById('modalRoot').innerHTML) { openWord(id); }
      return;
    }
    if (a === 'mark-unfamiliar' || a === 'mark-wrong') {
      e.stopPropagation();
      var field = a === 'mark-unfamiliar' ? 'unfamiliar' : 'wrongMarked';
      var val = S.mark(id, field);
      toast(val ? '已标记' : '已取消标记');
      render();
      if (doc.getElementById('modalRoot').innerHTML) openWord(id);
      return;
    }
    if (a === 'reset-word') { S.resetWord(id); doc.getElementById('modalRoot').innerHTML = ''; render(); toast('该词进度已重置'); return; }
    if (a === 'open-word') { openWord(Number(id)); return; }
    if (a === 'close-modal') { if (e.target === t || t.classList.contains('icon-btn')) doc.getElementById('modalRoot').innerHTML = ''; return; }
    if (a === 'theme') { var nt = S.settings().theme === 'dark' ? 'light' : 'dark'; S.setSetting('theme', nt); render(); return; }
    if (a === 'quiz-type') { var ty = t.getAttribute('data-type'); var ix = ui.quizTypes.indexOf(ty); if (ix >= 0) ui.quizTypes.splice(ix, 1); else ui.quizTypes.push(ty); render(); return; }
    if (a === 'quiz-scope') { ui.quizScope = scope; render(); return; }
    if (a === 'quiz-count') { ui.quizCount = Number(t.getAttribute('data-count')); render(); return; }
    if (a === 'quiz-start') { startQuiz(); return; }
    if (a === 'quiz-again') { ui.quiz = null; render(); return; }
    if (a === 'quiz-quit') {
      var fromReview = ui.quiz && ui.quiz.source === 'review';
      ui.quiz = null;
      go(fromReview ? 'review' : 'quiz');
      return;
    }
    if (a === 'quiz-option') { answerQuiz(Number(t.getAttribute('data-i')), true); return; }
    if (a === 'quiz-next') { nextQuiz(); return; }
    /* 复习总览：所有「开始复习」入口先进入总览，再按组测试 */
    if (a === 'review-start') { ui.quiz = null; go('review'); return; }
    if (a === 'review-build') { buildReviewPlanByScope(scope || 'due'); return; }
    if (a === 'review-clear') { S.clearReviewPlan(); ui.quiz = null; go('review'); toast('复习总览已清空'); return; }
    if (a === 'review-group-size') { S.setReviewGroupSize(Number(t.getAttribute('data-size'))); render(); return; }
    if (a === 'review-size-custom') {
      var input = doc.getElementById('reviewGroupSizeInput');
      var val = input ? Number(input.value) : 0;
      if (!val || val < 1) { toast('请输入 1–200 之间的组大小'); return; }
      S.setReviewGroupSize(val);
      render();
      toast('已设为每组 ' + S.reviewGroupSize() + ' 词');
      return;
    }
    if (a === 'review-type') {
      var rty = t.getAttribute('data-type');
      var plan = S.getReviewPlan();
      if (!plan) { toast('请先生成复习总览'); return; }
      var rix = plan.types.indexOf(rty);
      var nextTypes = plan.types.slice();
      if (rix >= 0) nextTypes.splice(rix, 1); else nextTypes.push(rty);
      S.setReviewPlanTypes(nextTypes);
      render();
      return;
    }
    if (a === 'review-group-start') { startReviewGroup(Number(t.getAttribute('data-index'))); return; }
    if (a === 'group-filter') { ui.groupFilter = t.getAttribute('data-filter'); ui.groupPage = 1; render(); return; }
    if (a === 'group-more') { ui.groupPage += 1; render(); return; }
    if (a === 'group') { var g = Number(t.getAttribute('data-group')); ui.session = null; ui.groupFilter = 'all'; go('groups'); return; }
    if (a === 'group-study') { startSession('new', Number(t.getAttribute('data-group'))); return; }
    if (a === 'group-review') {
      var rg = Number(t.getAttribute('data-group'));
      var rids = S.queueForScope('due', 0, rg);
      if (!rids.length) { toast('本组没有到期单词'); return; }
      S.buildReviewPlan({ ids: rids });
      ui.quiz = null;
      go('review');
      return;
    }
    if (a === 'group-quiz') { groupQuiz(Number(t.getAttribute('data-group'))); return; }
    if (a === 'book-tab') { ui.bookTab = t.getAttribute('data-tab'); render(); setTimeout(function () { var el = doc.getElementById('bookSearch'); if (el && ui.bookQuery) el.focus(); }, 0); return; }
    if (a === 'open-dictionary') { go('dictionary'); return; }
    if (a === 'open-dict-cet6') { go('dictCet6'); return; }
    if (a === 'open-dict-netem') { go('dictNetem'); return; }
    if (a === 'open-slang') { go('slang'); return; }
    if (a === 'open-essays') { go('essays'); return; }
    if (a === 'slang-cat') { ui.slangCat = t.getAttribute('data-cat'); render(); return; }
    if (a === 'slang-tab') { ui.slangTab = t.getAttribute('data-tab'); render(); return; }
    if (a === 'trans-cat') { ui.transCat = t.getAttribute('data-cat'); render(); return; }
    if (a === 'essay-open') {
      var prevRoute = route();
      ui.essayId = t.getAttribute('data-id');
      ui.pendingSel = null;
      if (prevRoute === 'essay') {
        var targetHash = '#/essay?id=' + encodeURIComponent(ui.essayId);
        if (location.hash === targetHash) render();
        else location.hash = targetHash;
      } else {
        go('essay?id=' + encodeURIComponent(ui.essayId));
      }
      return;
    }
    if (a === 'essay-back') {
      ui.pendingSel = null;
      if (hashParam('from') === 'grading' && hashParam('src')) { go('grading-item?id=' + encodeURIComponent(hashParam('src'))); return; }
      go('essays'); return;
    }
    if (a === 'essay-type') { ui.essayType = t.getAttribute('data-type'); render(); return; }
    if (a === 'essay-clear-marks') {
      if (global.confirm('清除这篇范文的全部标注？')) {
        S.clearEssayMarks(ui.essayId); ui.pendingSel = null; render(); toast('已清除标注');
      }
      return;
    }
    if (a === 'essay-add-tip') {
      var tipText = t.getAttribute('data-text');
      var tipEssay = essayById(ui.essayId);
      var tipObj = null;
      if (tipEssay && tipEssay.tips) {
        tipEssay.tips.forEach(function (x) {
          if ((typeof x === 'string' ? x : x.p) === tipText) tipObj = x;
        });
      }
      var tipFb = tipObj && typeof tipObj === 'object'
        ? { p: tipObj.p || '', m: tipObj.m || '', e: essaySentenceFor(tipEssay, tipText), et: '' }
        : null;
      addWordToVocab(tipText, tipFb);
      return;
    }
    if (a === 'sel-mark') {
      var psel = ui.pendingSel;
      if (psel) {
        S.addEssayMark(psel.id, psel.side, psel.p, psel.start, psel.end);
        ui.pendingSel = null;
        try { global.getSelection().removeAllRanges(); } catch (err) {}
        render(); toast('已标黄');
      }
      return;
    }
    if (a === 'sel-unmark') {
      var usel = ui.pendingSel;
      if (usel) {
        S.removeEssayMark(usel.id, usel.side, usel.p, usel.start, usel.end);
        ui.pendingSel = null;
        try { global.getSelection().removeAllRanges(); } catch (err2) {}
        render(); toast('已取消标黄');
      }
      return;
    }
    if (a === 'sel-addword') { if (ui.pendingSel) addWordToVocab(ui.pendingSel.text); return; }
    if (a === 'sel-close') { ui.pendingSel = null; hideSelBar(); return; }
    if (a === 'dict-back') { go('personal'); return; }
    if (a === 'dict-jump') {
      var target = doc.getElementById('dict-' + t.getAttribute('data-letter'));
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    if (a === 'personal-lookup') { lookupPersonal(); return; }
    if (a === 'personal-save') { savePersonal(); return; }
    if (a === 'personal-clear') { ui.personalForm = { w: '', p: '', m: '', e: '', et: '' }; ui.personalError = ''; ui.lookupSource = ''; render(); return; }
    if (a === 'personal-delete') {
      var cw = S.customWords().filter(function (w) { return Number(w.id) === Number(id); })[0];
      if (cw && global.confirm('确定从个人词库删除“' + cw.w + '”吗？其学习记录也会一并删除。')) {
        S.removeCustomWord(id); render(); toast('已从个人词库删除');
      }
      return;
    }
    if (a === 'personal-study') { startSession('new', 'custom'); return; }
    if (a === 'personal-review') {
      var prIds = S.queueForScope('due', 0, 'custom');
      if (!prIds.length) { toast('个人词库暂无到期单词'); return; }
      S.buildReviewPlan({ ids: prIds });
      ui.quiz = null;
      go('review');
      return;
    }
    if (a === 'personal-quiz') { ui.quiz = null; ui.quizScope = 'custom'; go('quiz'); return; }
    if (a === 'star-quiz') { ui.quiz = null; ui.quizScope = 'star'; go('quiz'); return; }
    if (a === 'clear-session') { ui.session = null; render(); return; }
    if (a === 'stage-continue') {
      ui.session = null; ui.clozeRevealed = false;
      S.syncStageCursor();
      startSession('new');
      return;
    }
    if (a === 'dict-level') { ui.dictLevel = t.getAttribute('data-level') || 'all'; render(); return; }

    /* 词根串记 */
    if (a === 'root-toggle') { ui.rootOpen = ui.rootOpen === t.getAttribute('data-root') ? null : t.getAttribute('data-root'); render(); return; }
    if (a === 'root-study' || a === 'root-study-all') {
      var rg = ROOTS.roots.filter(function (g) { return g.root === t.getAttribute('data-root'); })[0];
      if (rg) startSessionWithIds(rg.words, '词根 ' + rg.root + ' · ' + rg.name, a === 'root-study-all');
      return;
    }
    /* 主题词群 */
    if (a === 'topic-tab') { ui.topicKey = t.getAttribute('data-key'); render(); return; }
    if (a === 'topic-study') {
      var tp = TOPICS.topics.filter(function (x) { return x.key === t.getAttribute('data-key'); })[0];
      if (tp) startSessionWithIds(tp.words, '主题 · ' + tp.name, true);
      return;
    }
    /* 复盘本 */
    if (a === 'review-filter') { ui.reviewFilter = t.getAttribute('data-filter'); render(); return; }
    if (a === 'review-add-open') { ui.reviewAddOpen = true; render(); setTimeout(function () { var el = doc.getElementById('reviewTitle'); if (el) el.focus(); }, 0); return; }
    if (a === 'review-add-close') { ui.reviewAddOpen = false; render(); return; }
    if (a === 'review-add-save') {
      var title = (doc.getElementById('reviewTitle') || {}).value || '';
      var front = (doc.getElementById('reviewFront') || {}).value || '';
      var back = (doc.getElementById('reviewBack') || {}).value || '';
      var rtype = (doc.getElementById('reviewType') || {}).value || 'note';
      if (!title.trim() && !front.trim()) { toast('请至少填写标题或正面内容'); return; }
      S.addReviewCard({ type: rtype, title: title.trim() || front.trim().slice(0, 20), front: front.trim(), back: back.trim(), source: '手动新建' });
      ui.reviewAddOpen = false; render(); toast('已加入复盘本'); return;
    }
    if (a === 'review-flip') { var rid = Number(t.getAttribute('data-id')); ui.reviewFlip[rid] = !ui.reviewFlip[rid]; render(); return; }
    if (a === 'review-grade') {
      var gid = Number(t.getAttribute('data-id'));
      var known = t.getAttribute('data-known') === '1';
      S.gradeReviewCard(gid, known);
      ui.reviewFlip[gid] = false;
      render(); toast(known ? '已标记为掌握，稍后再复习' : '已重置，稍后继续巩固'); return;
    }
    if (a === 'review-remove') {
      var delId = Number(t.getAttribute('data-id'));
      if (global.confirm('删除这张复盘卡片？')) { S.removeReviewCard(delId); render(); toast('已删除'); }
      return;
    }
    /* 考试日期 */
    if (a === 'exam-save') {
      var en = (doc.getElementById('examName') || {}).value || '考研初试';
      var ed = (doc.getElementById('examDate') || {}).value;
      var cn = (doc.getElementById('cetName') || {}).value || '英语六级';
      var cd = (doc.getElementById('cetDate') || {}).value;
      if (!ed || !cd) { toast('请填写两个考试日期'); return; }
      S.setSetting('examName', en); S.setSetting('examDate', ed);
      S.setSetting('cetName', cn); S.setSetting('cetDate', cd);
      render(); toast('考试日期已保存'); return;
    }
    if (a === 'setting') { S.setSetting(t.getAttribute('data-key'), t.getAttribute('data-value')); render(); return; }
    if (a === 'toggle') { var k = t.getAttribute('data-key'); S.setSetting(k, !S.settings()[k]); render(); return; }
    if (a === 'export') {
      var blob = new Blob([S.exportData()], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var link = doc.createElement('a'); link.href = url; link.download = 'vocabstep-progress-' + S.dateKey() + '.json'; link.click();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      toast('进度已导出');
      return;
    }
    if (a === 'reset') {
      if (global.confirm('确定要清空全部学习进度吗？此操作不可恢复。')) { S.resetAll(); ui.session = null; ui.quiz = null; render(); toast('已重置全部进度'); }
      return;
    }
  });

  /* 范文标注：监听选区变化，更新底部浮动操作条 */
  var selTimer = null;
  doc.addEventListener('mousedown', function (e) {
    if (e.target && e.target.closest && e.target.closest('#selBar')) e.preventDefault();
  });
  function scheduleSelBar(delay) {
    if (route() !== 'essay') return;
    if (selTimer) clearTimeout(selTimer);
    selTimer = setTimeout(function () {
      selTimer = null;
      if (route() === 'essay') updateSelBar();
    }, delay || 0);
  }
  doc.addEventListener('mouseup', function (e) {
    if (e.target && e.target.closest && e.target.closest('#selBar')) return;
    scheduleSelBar(0);
  });
  doc.addEventListener('selectionchange', function () { scheduleSelBar(140); });
  doc.addEventListener('touchend', function (e) {
    if (e.target && e.target.closest && e.target.closest('#selBar')) return;
    scheduleSelBar(120);
  });

  doc.addEventListener('input', function (e) {
    var formFields = { personalWord: 'w', personalPhonetic: 'p', personalMeaning: 'm', personalExample: 'e', personalExampleZh: 'et' };
    if (formFields[e.target.id]) {
      ui.personalForm[formFields[e.target.id]] = e.target.value;
      if (ui.personalError) { ui.personalError = ''; var pe = doc.getElementById('personalError'); if (pe) { pe.textContent = ''; pe.classList.remove('show'); } }
      return;
    }
    var dictInputs = { dictSearch: 'dictQuery', cet6Search: 'cet6Query', netemSearch: 'netemQuery', slangSearch: 'slangQuery', transSearch: 'transQuery', essaySearch: 'essayQuery', starSearch: 'starQuery', rootSearch: 'rootQuery' };
    if (dictInputs[e.target.id]) {
      ui[dictInputs[e.target.id]] = e.target.value;
      var dpos = e.target.selectionStart;
      render();
      var del = doc.getElementById(e.target.id);
      if (del) { del.focus(); del.setSelectionRange(dpos, dpos); }
      return;
    }
    if (e.target.id === 'personalSearch') {
      ui.personalQuery = e.target.value;
      var pos2 = e.target.selectionStart;
      render();
      var el2 = doc.getElementById('personalSearch');
      if (el2) { el2.focus(); el2.setSelectionRange(pos2, pos2); }
      return;
    }
    if (e.target.id === 'bookSearch') {
      ui.bookQuery = e.target.value;
      var pos = e.target.selectionStart;
      render();
      var el = doc.getElementById('bookSearch');
      if (el) { el.focus(); el.setSelectionRange(pos, pos); }
    }
  });

  doc.addEventListener('change', function (e) {
    if (e.target.id === 'importFile') {
      var f = e.target.files && e.target.files[0];
      if (!f) return;
      var reader = new FileReader();
      reader.onload = function () {
        try { S.importData(String(reader.result)); ui.session = null; ui.quiz = null; render(); toast('导入成功'); }
        catch (err) { toast('导入失败：' + err.message); }
      };
      reader.readAsText(f, 'utf-8');
      e.target.value = '';
    }
  });

  doc.addEventListener('keydown', function (e) {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
      if (e.key === 'Enter' && e.target.id === 'personalWord') { e.preventDefault(); lookupPersonal(); }
      else if (e.key === 'Enter' && e.target.id === 'spellInput') { e.preventDefault(); answerQuiz(e.target.value, false); }
      return;
    }
    var r = route();
    var s = ui.session;
    if (r === 'essay' && e.key === 'Escape') { ui.pendingSel = null; hideSelBar(); try { global.getSelection().removeAllRanges(); } catch (err3) {} return; }
    if ((r === 'study' || r === 'review' || r === 'stars') && s && !s.finished) {
      if (e.code === 'Space') { e.preventDefault(); s.flipped = !s.flipped; render(); }
      else if (['1', '2', '3', '4', '5'].indexOf(e.key) >= 0) { e.preventDefault(); doRate(Number(e.key) - 1); }
      return;
    }
    if (r === 'quiz' && ui.quiz && !ui.quiz.finished) {
      if (ui.quiz.answerState && (e.code === 'Space' || e.key === 'Enter')) { e.preventDefault(); nextQuiz(); return; }
      if (!ui.quiz.answerState && ['1', '2', '3', '4'].indexOf(e.key) >= 0) { e.preventDefault(); answerQuiz(Number(e.key) - 1, true); }
    }
  });

  global.addEventListener('hashchange', render);

  /* 启动：恢复上次中断的新学会话（含当前卡片位置与翻面状态） */
  function restoreSession() {
    var saved = S.getNewSession();
    if (!saved) { ui.session = null; return; }
    ui.session = {
      mode: saved.mode || 'new', scope: saved.scope || 'new',
      stage: Number(saved.stage) || 0, stageStart: Number(saved.stageStart) || 0,
      group: saved.group || null, label: saved.label || '',
      queue: saved.queue.slice(), idx: Number(saved.idx) || 0,
      flipped: !!saved.flipped, startedAt: Number(saved.startedAt) || Date.now(),
      results: (saved.results || []).slice(), finished: false
    };
    ui.clozeRevealed = false;
  }
  restoreSession();
  setTheme(S.settings().theme === 'dark' ? 'dark' : 'light');
  render();

  global.VocabApp = { render: render, toast: toast, startSession: startSession, currentSlogan: currentSlogan, pickSlogan: pickSlogan };
})(window);
