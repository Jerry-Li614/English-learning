/* 评分台 ScoreDesk · 评分引擎（作文 / 翻译 主观评分，阅读 客观判分） */
(function (global) {
  'use strict';

  /* ================= 通用工具 ================= */

  var STOPWORDS = ('a an the and or but so of to in on at by for with from as is are was were be been being am do does did have has had ' +
    'this that these those it its they them their we us our you your he she his her i my me not no nor if then than too very can could ' +
    'will would shall should may might must there here what which who whom whose when where why how all any both each few more most other ' +
    'some such only own same just also into over under again further once about up out off during before after above below between').split(' ');

  var TRANSITIONS = ['firstly', 'first of all', 'to begin with', 'to start with', 'secondly', 'thirdly', 'finally', 'last but not least',
    'moreover', 'furthermore', 'in addition', 'besides', 'what is more', 'however', 'nevertheless', 'on the other hand', 'on the one hand',
    'in contrast', 'for example', 'for instance', 'as a result', 'therefore', 'thus', 'consequently', 'in conclusion', 'in short',
    'in summary', 'to sum up', 'all in all', 'in a word', 'in my view', 'from my perspective', 'as far as i am concerned', 'in other words'];

  var ADVANCED = ['crucial', 'vital', 'essential', 'significant', 'profound', 'furthermore', 'moreover', 'nevertheless', 'consequently',
    'undoubtedly', 'considerable', 'beneficial', 'inevitable', 'sustainable', 'facilitate', 'enhance', 'cultivate', 'foster', 'promote',
    'contribute', 'demonstrate', 'illustrate', 'emphasize', 'prioritize', 'eliminate', 'alleviate', 'implement', 'advocate', 'perspective',
    'phenomenon', 'tendency', 'awareness', 'responsibility', 'cooperation', 'collaboration', 'innovation', 'efficiency', 'discipline',
    'perseverance', 'dedication', 'opportunity', 'foundation', 'fundamental', 'comprehensive', 'practical', 'indispensable', 'valuable',
    'meaningful', 'constructive', 'mutual', 'diverse', 'various', 'whereas', 'despite', 'in terms of', 'play a role', 'play an important role',
    'make a difference', 'shed light', 'keep pace with', 'take measures', 'take action', 'it is widely accepted', 'there is no doubt',
    'not only', 'rather than', 'in the long run', 'long-term', 'short-term', 'self-discipline', 'critical thinking', 'lifelong learning'];

  var MISSPELL = {
    enviroment: 'environment', goverment: 'government', studing: 'studying', peopel: 'people', becuase: 'because',
    recieve: 'receive', seperate: 'separate', occured: 'occurred', definately: 'definitely', thier: 'their', wich: 'which',
    alot: 'a lot', ofcourse: 'of course', untill: 'until', writting: 'writing', begining: 'beginning', neccessary: 'necessary',
    accomodate: 'accommodate', acheive: 'achieve', beleive: 'believe', calender: 'calendar', concious: 'conscious',
    existance: 'existence', foriegn: 'foreign', happend: 'happened', immediatly: 'immediately', knowlege: 'knowledge',
    langauge: 'language', maintainance: 'maintenance', occurance: 'occurrence', persue: 'pursue', prefered: 'preferred',
    realy: 'really', sucess: 'success', tommorow: 'tomorrow', truely: 'truly', wierd: 'weird', writen: 'written',
    develope: 'develop', oppurtunity: 'opportunity', responsibilty: 'responsibility', techonology: 'technology',
    benifit: 'benefit', comon: 'common', diffrent: 'different', eventhough: 'even though', infomation: 'information'
  };

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function round1(v) { return Math.round(v * 10) / 10; }
  function escapeRe(s) { return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

  function countWords(text) {
    var t = String(text || '').trim();
    return t ? t.split(/\s+/).filter(function (x) { return /[A-Za-z0-9]/.test(x); }).length : 0;
  }
  function countCjk(text) { return (String(text || '').match(/[\u4e00-\u9fff]/g) || []).length; }
  function countSentences(text) {
    var parts = String(text || '').split(/[.!?]+(?:\s+|$)|\n+/).map(function (s) { return s.trim(); }).filter(function (s) { return /[A-Za-z]/.test(s); });
    return parts.length;
  }
  function splitSentences(text) {
    return String(text || '').replace(/\n+/g, ' ').split(/(?<=[.!?])\s+/).map(function (s) { return s.trim(); }).filter(function (s) { return /[A-Za-z]/.test(s); });
  }
  function containsPhrase(lowerText, phrase) {
    return new RegExp('\\b' + escapeRe(phrase).replace(/\s+/g, '\\s+') + '\\b', 'i').test(lowerText);
  }

  /* 英文关键词匹配：支持常见词形变化（复数、过去式、进行时、去 e 等） */
  var keyCache = {};
  function enKeyRegex(key) {
    var k = String(key || '').toLowerCase().trim();
    if (keyCache[k]) return keyCache[k];
    var words = k.split(/\s+/);
    var last = words.pop() || '';
    var variants = [escapeRe(last) + '(?:s|es|ed|d|ing)?'];
    if (/e$/.test(last)) variants.push(escapeRe(last.slice(0, -1)) + '(?:ing|ion|ions|ation|ive|er|ers)');
    if (/y$/.test(last)) variants.push(escapeRe(last.slice(0, -1)) + '(?:ies|ied|ying|ier|iest)');
    if (/[^aeiou][aeiou][^aeiouwxy]$/.test(last)) variants.push(escapeRe(last + last.slice(-1)) + '(?:ed|ing)');
    var prefix = words.map(escapeRe).join('\\s+');
    var re = new RegExp('\\b' + (prefix ? prefix + '\\s+' : '') + '(?:' + variants.join('|') + ')\\b', 'i');
    keyCache[k] = re;
    return re;
  }
  function matchEn(text, key) {
    if (!key) return false;
    return enKeyRegex(key).test(String(text || ''));
  }
  function matchZh(text, key) {
    if (!key) return false;
    return String(text || '').indexOf(key) >= 0;
  }

  /* ================= 英文语言检查 ================= */

  function snippetAround(text, re) {
    var m = re.exec(text);
    if (!m) return '';
    var start = Math.max(0, m.index - 18);
    var end = Math.min(text.length, m.index + m[0].length + 18);
    return (start > 0 ? '…' : '') + text.slice(start, end).replace(/\s+/g, ' ') + (end < text.length ? '…' : '');
  }

  function checkEnglish(text) {
    var issues = [];
    var src = String(text || '');
    if (!src.trim()) return issues;
    var lower = src.toLowerCase();

    // 中文字符
    var cjkRe = /[\u4e00-\u9fff]{2,}/;
    if (cjkRe.test(src)) {
      issues.push({ kind: 'lang', title: '出现中文字符', snippet: snippetAround(src, cjkRe), hint: '英文作答中请使用英文表达，不要夹杂中文。', weight: 0.15 });
    }

    // 常见拼写错误
    Object.keys(MISSPELL).forEach(function (bad) {
      var re = new RegExp('\\b' + bad + '\\b', 'i');
      if (re.test(src)) {
        issues.push({ kind: 'spell', title: '拼写错误：' + bad, snippet: snippetAround(src, re), hint: '应写作 “' + MISSPELL[bad] + '”。', weight: 0.1 });
      }
    });

    // 连续重复单词
    var repRe = /\b([A-Za-z]{2,})\s+\1\b/i;
    var rep = src.match(repRe);
    if (rep && !/^(that|had|is|was)$/i.test(rep[1])) {
      issues.push({ kind: 'grammar', title: '单词重复', snippet: snippetAround(src, repRe), hint: '“' + rep[1] + '” 连续出现两次，删除多余的一个。', weight: 0.07 });
    }

    // 冠词 a / an
    var artA = /\ba\s+([aeiou][a-z]+)\b/i.exec(src);
    if (artA && !/^(university|universal|unique|useful|user|usual|usually|european|one|once|unit|united|uniform|union|utility|urban|used|using|euro)/i.test(artA[1])) {
      issues.push({ kind: 'grammar', title: '冠词误用：a ' + artA[1], snippet: snippetAround(src, /\ba\s+[aeiou][a-z]+\b/i), hint: '元音音素开头的单词前一般用 an，如 an ' + artA[1] + '。', weight: 0.08 });
    }
    var artAn = /\ban\s+([bcdfghjklmnpqrstvwxyz][a-z]+)\b/i.exec(src);
    if (artAn && !/^(hour|honest|honor|honour|heir|herb)/i.test(artAn[1])) {
      issues.push({ kind: 'grammar', title: '冠词误用：an ' + artAn[1], snippet: snippetAround(src, /\ban\s+[bcdfghjklmnpqrstvwxyz][a-z]+\b/i), hint: '辅音音素开头的单词前一般用 a，如 a ' + artAn[1] + '。', weight: 0.08 });
    }

    // 主谓一致（常见模式）
    var svPatterns = [
      { re: /\b(people|students|children|teachers|parents|teenagers|youngsters|they|we)\s+(is|was|has|does|goes|likes|thinks|wants|needs|makes|knows|plays|helps|seems)\b/i, hint: '主语为复数，谓语动词应使用复数形式（如 are / were / have / do / like）。' },
      { re: /\b(he|she|it|everyone|everybody|nobody|somebody|someone|each)\s+(are|were|have|do|go|like|think|want|need|make|know|play|help|seem|become)\b/i, hint: '主语为第三人称单数，谓语动词应使用单数形式（如 is / has / does / likes）。' },
      { re: /\bthere\s+(is|was)\s+(many|several|numerous|a lot of|lots of|two|three|four|five|six|seven|eight|nine|ten)\b/i, hint: 'there be 句型中，后接复数主语时应用 there are / there were。' },
      { re: /\bthere\s+(are|were)\s+(much|a great deal of|little)\b/i, hint: 'there be 句型中，后接不可数名词时应用 there is / there was。' }
    ];
    svPatterns.forEach(function (p, pi) {
      var re = new RegExp(p.re.source, 'gi');
      var m;
      while ((m = re.exec(src))) {
        // 复数主语 + 单数谓语：若同一分句前面出现动名词（如 Helping young people is…），真正的主语是动名词短语，不判错
        if (pi === 0) {
          var start = 0;
          for (var k = m.index - 1; k >= 0; k--) {
            if (/[.!?;\n]/.test(src.charAt(k))) { start = k + 1; break; }
          }
          var clause = src.slice(start, m.index + m[0].length);
          if (/(?:^|[,;:]\s*|\b(?:and|or)\s+)[A-Za-z]{3,}ing\b/i.test(clause)) continue;
        }
        issues.push({ kind: 'grammar', title: '主谓不一致', snippet: snippetAround(src, p.re), hint: p.hint, weight: 0.12 });
        break;
      }
    });

    // 比较级重复
    var compRe = /\b(more\s+(?:better|easier|faster|bigger|worse|harder|cheaper|higher|lower|greater|smaller)|most\s+(?:best|easiest|fastest|biggest|worst|highest|lowest))\b/i;
    if (compRe.test(src)) {
      issues.push({ kind: 'grammar', title: '比较级重复', snippet: snippetAround(src, compRe), hint: 'better / easier 等本身已是比较级，前面不再加 more；最高级同理。', weight: 0.08 });
    }

    // 不可数名词误加复数
    var uncRe = /\b(advices|informations|knowledges|equipments|furnitures|homeworks)\b/i;
    if (uncRe.test(src)) {
      issues.push({ kind: 'grammar', title: '不可数名词误加复数', snippet: snippetAround(src, uncRe), hint: 'advice / information / knowledge 等为不可数名词，一般不加 -s。', weight: 0.1 });
    }

    // because…so / although…but
    var bsRe = /\bbecause\b[^.!?]{0,90}?,\s*so\b/i;
    if (bsRe.test(src)) {
      issues.push({ kind: 'grammar', title: 'because 与 so 连用', snippet: snippetAround(src, bsRe), hint: 'because 引导原因状语从句后，主句不再加 so；二者保留其一即可。', weight: 0.08 });
    }
    var abRe = /\b(although|though)\b[^.!?]{0,90}?,\s*but\b/i;
    if (abRe.test(src)) {
      issues.push({ kind: 'grammar', title: 'although 与 but 连用', snippet: snippetAround(src, abRe), hint: 'although / though 与 but 不同时使用，保留其一即可。', weight: 0.08 });
    }

    // 搭配错误
    var collRe = /\b(discuss about|in nowadays|in the nowadays|emphasize on|pay attention on|contact with sb)\b/i;
    if (collRe.test(src)) {
      issues.push({ kind: 'grammar', title: '常见搭配错误', snippet: snippetAround(src, collRe), hint: 'discuss 后直接接宾语（不加 about）；表示“如今”用 nowadays 即可，不加 in。', weight: 0.08 });
    }

    // 标点后缺空格（逗号后直接跟字母）
    var spRe = /[a-z],[A-Za-z]/;
    if (spRe.test(src)) {
      issues.push({ kind: 'format', title: '逗号后缺少空格', snippet: snippetAround(src, spRe), hint: '英文逗号后应加一个空格，如 “However, we…”。', weight: 0.04 });
    }

    // 句首大写 / 句末标点 / 过长句
    var sentences = splitSentences(src);
    var lowerStart = null, noEnd = null, longSent = null;
    sentences.forEach(function (s) {
      var first = s.match(/[A-Za-z]/);
      if (first && /[a-z]/.test(first[0]) && !lowerStart) lowerStart = s.slice(0, 46);
      if (!/[.!?]["”’)]?$/.test(s) && !noEnd) noEnd = s.slice(0, 46);
      var wc = countWords(s);
      if (wc > 45 && !longSent) longSent = { wc: wc, text: s.slice(0, 52) + '…' };
    });
    if (lowerStart) issues.push({ kind: 'format', title: '句首字母未大写', snippet: lowerStart + '…', hint: '每个句子的第一个字母应大写。', weight: 0.05 });
    if (noEnd) issues.push({ kind: 'format', title: '句末缺少标点', snippet: noEnd + '…', hint: '完整句子应以句号、问号或感叹号结尾。', weight: 0.04 });
    if (longSent) issues.push({ kind: 'style', title: '句子过长（' + longSent.wc + ' 词）', snippet: longSent.text, hint: '一句话超过 45 词容易造成结构混乱，建议拆成两到三个句子。', weight: 0.05 });

    return issues;
  }

  /* 中文译文检查（英译汉） */
  function checkChinese(text, sourceText) {
    var issues = [];
    var src = String(text || '');
    if (!src.trim()) return issues;
    var cjk = countCjk(src);
    var visible = src.replace(/\s/g, '').length || 1;
    if (cjk < 4) {
      issues.push({ kind: 'lang', title: '译文缺少中文', snippet: src.slice(0, 40), hint: '英译汉请用中文完整译出原文内容。', weight: 0.25 });
      return issues;
    }
    if (cjk / visible < 0.45) {
      issues.push({ kind: 'lang', title: '中文占比偏低', snippet: src.slice(0, 40) + '…', hint: '译文中非中文字符较多，可能有未翻译的内容或过多保留英文。', weight: 0.1 });
    }
    // 残留英文单词
    var latin = src.match(/[A-Za-z]{3,}/g) || [];
    if (latin.length > 3) {
      var uniq = [];
      latin.forEach(function (w) { if (uniq.indexOf(w.toLowerCase()) < 0) uniq.push(w.toLowerCase()); });
      issues.push({ kind: 'lang', title: '残留英文单词 ' + latin.length + ' 个', snippet: uniq.slice(0, 6).join(', '), hint: '除专有名词外，原文中的英文应译成中文，检查是否有漏译。', weight: 0.1 });
    }
    // 英文标点混用
    var asciiPunct = /[\u4e00-\u9fff]\s*[,;:!?]\s*[\u4e00-\u9fff]/.test(src) || /[\u4e00-\u9fff]\.(?:\s|$)/.test(src);
    if (asciiPunct) {
      issues.push({ kind: 'format', title: '中文中混用英文标点', snippet: (src.match(/[\u4e00-\u9fff]\s*[,;:!?]\s*[\u4e00-\u9fff]|[\u4e00-\u9fff]\.(?:\s|$)/) || [''])[0], hint: '中文句子请使用全角标点（，。；：！？）。', weight: 0.05 });
    }
    // 重复字
    var dupRe = /([\u4e00-\u9fff])\1{2,}/;
    if (dupRe.test(src)) {
      issues.push({ kind: 'format', title: '疑似重复字', snippet: (src.match(dupRe) || [''])[0], hint: '检查是否误输入了重复的字。', weight: 0.05 });
    }
    // 长句无标点
    var segs = src.split(/[。！？；\n]+/).map(function (s) { return s.trim(); }).filter(Boolean);
    var tooLong = null;
    segs.forEach(function (s) {
      var n = countCjk(s);
      if (n > 75 && !tooLong) tooLong = s.slice(0, 36) + '…';
    });
    if (tooLong) issues.push({ kind: 'style', title: '句子过长未断句', snippet: tooLong, hint: '中文长句超过 75 字建议用逗号、分号或句号断开，读起来更通顺。', weight: 0.05 });
    // 末尾标点
    if (!/[。！？…”」』）)]$/.test(src.trim())) {
      issues.push({ kind: 'format', title: '译文末尾缺少标点', snippet: src.trim().slice(-24), hint: '中文译文末尾应使用句号等标点收束。', weight: 0.03 });
    }
    return issues;
  }

  /* ================= 档次 ================= */

  function bandOf(rate, kind) {
    if (kind === 'trans') {
      if (rate >= 0.9) return { key: 'good', name: '第五档 · 优秀', desc: '忠实原文、表达通顺，要点完整，几乎无语言错误。' };
      if (rate >= 0.78) return { key: 'good', name: '第四档 · 良好', desc: '基本忠实原文，要点较完整，表达通顺，有个别用词或语法不当。' };
      if (rate >= 0.62) return { key: 'mid', name: '第三档 · 及格', desc: '大意基本译出，但有要点遗漏或表达欠通顺之处。' };
      if (rate >= 0.45) return { key: 'low', name: '第二档 · 待提高', desc: '漏译较多或表达生硬，部分语句难以理解。' };
      return { key: 'low', name: '第一档 · 需重写', desc: '严重漏译或偏离原文，未能传达原文主要信息。' };
    }
    if (rate >= 0.9) return { key: 'good', name: '第五档 · 优秀', desc: '切题，结构完整，语言丰富，几乎无语言错误。' };
    if (rate >= 0.78) return { key: 'good', name: '第四档 · 良好', desc: '切题，结构较完整，语言较丰富，有少量语言错误但不影响理解。' };
    if (rate >= 0.62) return { key: 'mid', name: '第三档 · 及格', desc: '基本切题，结构尚可，语言表达一般，存在一些语言错误。' };
    if (rate >= 0.45) return { key: 'low', name: '第二档 · 待提高', desc: '部分偏离要点，结构不够清晰，语言错误较多。' };
    return { key: 'low', name: '第一档 · 需重写', desc: '偏离主题或内容过少，结构松散，语言错误多。' };
  }

  function dimMax(max, weight) { return round1(max * weight / 100); }

  /* ================= 作文评分 ================= */

  function gradeWriting(item, text) {
    var raw = String(text || '').trim();
    var max = Number(item.maxScore) || 15;
    var words = raw ? raw.split(/\s+/).filter(function (x) { return /[A-Za-z0-9]/.test(x); }) : [];
    var wordCount = words.length;
    var lower = raw.toLowerCase();
    var sentences = splitSentences(raw);
    var paragraphs = raw.split(/\n+/).map(function (s) { return s.trim(); }).filter(Boolean);
    var issues = checkEnglish(raw);

    /* --- 内容与任务完成 --- */
    var points = (item.points || []).map(function (p) {
      var hit = (p.keys || []).some(function (k) { return matchEn(raw, k); });
      return { name: p.name, ok: hit, hint: p.hint || '' };
    });
    var covered = points.filter(function (p) { return p.ok; }).length;
    var pointRate = points.length ? covered / points.length : 1;

    var givenOk = true;
    if (item.given) {
      var gWords = item.given.replace(/[^A-Za-z' -]/g, ' ').trim().split(/\s+/).slice(0, 7).join(' ').toLowerCase().replace(/\s+/g, ' ');
      var flat = lower.replace(/[^a-z' -]/g, ' ').replace(/\s+/g, ' ');
      givenOk = !!gWords && flat.indexOf(gWords) >= 0;
    }
    var kw = (item.keyWords || []).map(function (k) {
      return { w: k.w, m: k.m, ok: matchEn(raw, k.w) };
    });
    var kwHit = kw.filter(function (k) { return k.ok; }).length;
    var kwNeed = Math.min(4, Math.max(1, kw.length));
    var contentRate = 0.72 * pointRate + 0.28 * Math.min(1, kwHit / kwNeed);
    if (!givenOk) contentRate *= 0.7;
    if (wordCount === 0) contentRate = 0;

    /* --- 结构与连贯 --- */
    var paraScore = paragraphs.length >= 3 ? 1 : paragraphs.length === 2 ? 0.72 : (paragraphs.length === 1 && wordCount > 0 ? 0.42 : 0);
    var transFound = TRANSITIONS.filter(function (t) { return containsPhrase(lower, t); });
    var transScore = Math.min(1, transFound.length / 4);
    var closingRe = /\b(in conclusion|in short|in summary|to sum up|to conclude|all in all|in a word|overall|therefore|thus|in my view|from my perspective|i believe|i firmly believe|only in this way|only by)\b/i;
    var closingOk = closingRe.test(raw);
    var closingScore = closingOk ? 1 : 0.3;
    var orgRate = wordCount === 0 ? 0 : 0.45 * paraScore + 0.35 * transScore + 0.2 * closingScore;

    /* --- 语言表达 --- */
    var lengthRate;
    if (wordCount === 0) lengthRate = 0;
    else {
      var ratio = wordCount / Math.max(1, item.wordMin);
      if (ratio < 0.5) lengthRate = 0.2;
      else if (ratio < 1) lengthRate = 0.2 + 0.8 * (ratio - 0.5) / 0.5;
      else if (wordCount <= item.wordMax) lengthRate = 1;
      else if (wordCount <= item.wordMax * 1.25) lengthRate = 0.88;
      else lengthRate = 0.75;
    }
    var contentWords = words.map(function (w) { return w.toLowerCase().replace(/[^a-z']/g, ''); }).filter(function (w) { return w.length > 2 && STOPWORDS.indexOf(w) < 0; });
    var uniqSet = {};
    contentWords.forEach(function (w) { uniqSet[w] = 1; });
    var uniqCount = Object.keys(uniqSet).length;
    var ttr = contentWords.length ? uniqCount / contentWords.length : 0;
    var ttrRate = clamp((ttr - 0.38) / 0.28, 0, 1);
    var advSet = [];
    ADVANCED.concat((item.keyWords || []).map(function (k) { return k.w; })).forEach(function (a) {
      if (containsPhrase(lower, a) && advSet.indexOf(a) < 0) advSet.push(a);
    });
    var advRate = Math.min(1, advSet.length / 6);
    var avgSent = sentences.length ? wordCount / sentences.length : 0;
    var sentRate = (avgSent >= 10 && avgSent <= 26) ? 1 : (avgSent >= 7 && avgSent < 10) ? 0.65 : (avgSent > 26 && avgSent <= 34) ? 0.65 : 0.35;
    var complexOk = /\b(which|that|because|although|though|while|when|if|since|unless|whereas|who|whose|not only|so that|in order to)\b/i.test(raw);
    if (complexOk) sentRate = Math.min(1, sentRate + 0.1);
    var languageRate = wordCount === 0 ? 0 : 0.32 * lengthRate + 0.26 * ttrRate + 0.2 * advRate + 0.22 * sentRate;

    /* --- 语法与规范 --- */
    var penalty = 0;
    issues.forEach(function (i) { penalty += i.weight || 0.08; });
    var grammarRate = wordCount === 0 ? 0 : Math.max(0.2, 1 - Math.min(0.72, penalty));

    var overall = 0.3 * contentRate + 0.2 * orgRate + 0.25 * languageRate + 0.25 * grammarRate;
    var dims = [
      { key: 'content', name: '内容与任务', weight: 30, rate: contentRate, max: dimMax(max, 30), note: '要点覆盖 ' + covered + '/' + points.length + ' · 主题词命中 ' + kwHit + '/' + kw.length + (item.given ? (givenOk ? ' · 已使用给定首句' : ' · 未使用给定首句') : '') },
      { key: 'org', name: '结构与连贯', weight: 20, rate: orgRate, max: dimMax(max, 20), note: '段落 ' + paragraphs.length + ' 段 · 衔接词 ' + transFound.length + ' 个' + (closingOk ? ' · 有总结收束' : ' · 缺少总结句') },
      { key: 'lang', name: '语言表达', weight: 25, rate: languageRate, max: dimMax(max, 25), note: '词数 ' + wordCount + '（要求 ' + item.wordMin + '–' + item.wordMax + '）· 词汇多样性 ' + ttr.toFixed(2) + ' · 高级表达 ' + advSet.length + ' 个' },
      { key: 'gram', name: '语法与规范', weight: 25, rate: grammarRate, max: dimMax(max, 25), note: issues.length ? '发现 ' + issues.length + ' 处语言问题' : '未发现明显拼写与语法错误' }
    ];
    dims.forEach(function (d) {
      d.score = round1(d.rate * d.max);
      d.rate = clamp(d.rate, 0, 1);
    });
    var total = Math.round(dims.reduce(function (s, d) { return s + d.score; }, 0) * 2) / 2;
    total = clamp(total, 0, max);
    var rate = total / max;
    var band = bandOf(rate, 'write');

    /* --- 反馈：亮点 --- */
    var strengths = [];
    if (wordCount > 0 && covered === points.length && points.length) strengths.push('内容覆盖完整：审题准确，' + points.map(function (p) { return p.name; }).join('、') + ' 等要点均有体现。');
    if (item.given && givenOk && wordCount > 0) strengths.push('按题目要求以给定的开头句开篇，格式规范。');
    if (wordCount >= item.wordMin && wordCount <= item.wordMax) strengths.push('词数（' + wordCount + ' 词）符合题目要求（' + item.wordMin + '–' + item.wordMax + ' 词）。');
    if (paragraphs.length >= 3) strengths.push('分段清晰（' + paragraphs.length + ' 段），层次分明，便于阅读。');
    if (transFound.length >= 4) strengths.push('善用衔接词（' + transFound.slice(0, 3).map(function (t) { return '“' + t + '”'; }).join('、') + ' 等），行文连贯。');
    if (wordCount > 0 && ttr >= 0.55) strengths.push('词汇较丰富（实词多样性 ' + ttr.toFixed(2) + '），用词重复较少。');
    if (advSet.length >= 4) strengths.push('使用了较丰富的书面表达，如 ' + advSet.slice(0, 3).map(function (a) { return '“' + a + '”'; }).join('、') + '。');
    if (wordCount > 0 && issues.length === 0) strengths.push('未发现明显拼写与语法错误，语言基本功扎实。');
    if (!strengths.length) strengths.push('已完成作答，下一步可按“待改进”逐项打磨内容与语言。');

    /* --- 反馈：待改进 --- */
    var improvements = [];
    if (wordCount === 0) improvements.push('尚未输入作答内容。');
    if (item.given && !givenOk && wordCount > 0) improvements.push('未按题目要求使用给定的开头句：应以 “' + item.given + '” 开篇。');
    points.forEach(function (p) {
      if (!p.ok) improvements.push('要点「' + p.name + '」体现不足' + (p.hint ? '：' + p.hint : '。'));
    });
    if (wordCount > 0 && wordCount < item.wordMin) improvements.push('词数偏少：当前 ' + wordCount + ' 词，题目要求 ' + item.wordMin + '–' + item.wordMax + ' 词，建议补充例证或展开论证。');
    if (wordCount > item.wordMax) improvements.push('词数超出上限：当前 ' + wordCount + ' 词，题目要求不超过 ' + item.wordMax + ' 词，注意删减冗余表达。');
    if (wordCount > 0 && paragraphs.length < 3) improvements.push('段落偏少（' + paragraphs.length + ' 段）：建议采用“开头点题—主体论证—结尾总结”的三段式结构。');
    if (wordCount > 0 && transFound.length < 3) improvements.push('衔接词较少：可适当使用 Firstly / Moreover / However / In conclusion 等提升连贯性。');
    if (wordCount > 0 && ttr < 0.45 && contentWords.length >= 12) improvements.push('用词重复偏多：可尝试用同义表达替换高频词，提升词汇丰富度。');
    if (wordCount > 0 && !closingOk) improvements.push('缺少总结句：结尾可用 In conclusion / Therefore 等收束观点。');
    issues.slice(0, 5).forEach(function (it) {
      improvements.push(it.title + '：' + it.hint);
    });
    if (issues.length > 5) improvements.push('另有 ' + (issues.length - 5) + ' 处语言问题，详见下方“语言检查”。');
    if (!improvements.length) improvements.push('整体完成度很高，可对照参考范文打磨句式与用词，争取更高档次。');

    /* --- 反馈：提分建议 --- */
    var suggestions = [];
    var missingKw = kw.filter(function (k) { return !k.ok; });
    if (missingKw.length) suggestions.push('可在文中自然融入这些主题表达：' + missingKw.slice(0, 4).map(function (k) { return k.w + '（' + k.m + '）'; }).join('、') + '。');
    if (item.outline && item.outline.length) suggestions.push('对照写作思路检查结构：' + item.outline[0] + '；主体段用 1–2 个理由或例子支撑；结尾回扣主题。');
    if (wordCount > 0 && wordCount < item.wordMin) suggestions.push('主体段可补充一个具体例子（如校园生活、个人经历或社会现象），把观点落到实处。');
    if (issues.some(function (i) { return i.kind === 'grammar' || i.kind === 'spell'; })) suggestions.push('交卷前重点检查主谓一致、冠词、单复数与拼写，把下方“语言检查”中的问题逐一改正。');
    if (languageRate < 0.7 && wordCount > 0) suggestions.push('尝试把简单句合并为复合句（定语从句、状语从句、非谓语结构），并加入 2–3 个高级词汇或固定搭配。');
    if (item.sample) suggestions.push('对照参考范文，摘录 2–3 个可迁移的句式或表达，下次写作时主动使用。');
    if (!suggestions.length) suggestions.push('保持当前写作状态，可尝试限时重写并对比两次评分。');

    /* --- 评语评价：根据具体命中情况生成可执行的反馈 --- */
    var missedNames = points.filter(function (p) { return !p.ok; }).map(function (p) { return p.name; });
    var reviewSummary = '本篇得分 ' + total + ' / ' + max + ' 分（得分率 ' + Math.round(rate * 100) + '%），评定为' + band.name + '。';
    var reviewDetail = '内容方面，' + (points.length
      ? '任务要点命中 ' + covered + '/' + points.length + (missedNames.length ? '，其中「' + missedNames.slice(0, 2).join('」「') + '」体现不足' : '，要点齐全')
      : '未设置具体要点') + '；词数 ' + wordCount + ' 词，' +
      (wordCount < item.wordMin ? '低于要求的 ' + item.wordMin + ' 词，论证展开不足' :
       wordCount > item.wordMax ? '超出要求上限 ' + item.wordMax + ' 词，需删减冗余' : '符合 ' + item.wordMin + '–' + item.wordMax + ' 词要求') +
      '；全文 ' + paragraphs.length + ' 段、衔接词 ' + transFound.length + ' 处' + (closingOk ? '，结尾有总结收束' : '，结尾缺少总结句') + '。';
    if (item.given) reviewDetail += (givenOk ? '已按题目要求使用给定开头句。' : '未使用题目给定开头句，会影响任务完成度评分。');
    var reviewLang = '语言方面，' + (issues.length
      ? '检出 ' + issues.length + ' 处可改进项，首要问题是「' + issues[0].title + '」' + (issues[0].hint ? '（' + issues[0].hint + '）' : '') + '。'
      : '未检出明显拼写、语法或标点问题，表达较规范。') +
      (ttr >= 0.55 ? ' 实词多样性 ' + ttr.toFixed(2) + '，用词较丰富。' :
       ttr < 0.45 && contentWords.length >= 12 ? ' 实词多样性仅 ' + ttr.toFixed(2) + '，建议用同义表达替换反复出现的词。' : '');
    var reviewNext = '下一步优先：' +
      (missedNames.length ? '补写「' + missedNames[0] + '」相关内容，' : '保持要点完整，') +
      (issues.length ? '修改「' + issues[0].title + '」，' : '') +
      (suggestions[0] ? suggestions[0] : '对照参考范文打磨句式') +
      ' 修改后在原页面重新提交，即可生成下一版并对比提升。';
    var review = { summary: reviewSummary, detail: reviewDetail, lang: reviewLang, action: reviewNext };

    return {
      kind: 'write',
      score: total, max: max, rate: clamp(rate, 0, 1), band: band,
      dims: dims,
      points: points.map(function (p) { return { name: p.name, ok: p.ok, hint: p.hint }; }),
      keywords: kw,
      issues: issues,
      strengths: strengths.slice(0, 5),
      improvements: improvements.slice(0, 8),
      suggestions: suggestions.slice(0, 4),
      review: review,
      stats: { words: wordCount, sentences: sentences.length, paragraphs: paragraphs.length, ttr: round1(ttr * 100) / 100, transitions: transFound.length, advanced: advSet.length, givenOk: givenOk }
    };
  }

  /* ================= 翻译评分 ================= */

  function gradeTranslation(item, text) {
    var raw = String(text || '').trim();
    var max = Number(item.maxScore) || 15;
    var toEn = item.direction === 'zh2en';
    var targetLang = toEn ? 'en' : 'zh';
    var len = toEn ? countWords(raw) : countCjk(raw);
    var refLen = toEn ? countWords(item.ref) : countCjk(item.ref);
    var issues = toEn ? checkEnglish(raw) : checkChinese(raw, item.sourceText);

    /* --- 准确性（要点覆盖） --- */
    var points = (item.points || []).map(function (p) {
      var hit = (p.keys || []).some(function (k) { return targetLang === 'en' ? matchEn(raw, k) : matchZh(raw, k); });
      return { name: p.name, ok: hit, ref: p.ref || '', hint: p.hint || '' };
    });
    var covered = points.filter(function (p) { return p.ok; }).length;
    var accRate = points.length ? covered / points.length : 0;

    /* --- 完整度 --- */
    var ratio = refLen ? len / refLen : 0;
    var compRate;
    if (len === 0) compRate = 0;
    else if (ratio >= 0.65) compRate = 1;
    else if (ratio >= 0.45) compRate = 0.72;
    else if (ratio >= 0.28) compRate = 0.45;
    else compRate = 0.2;

    /* --- 流畅表达 --- */
    var fluencyRate, fluencyNote;
    if (toEn) {
      var enSentences = splitSentences(raw);
      var avgEn = enSentences.length ? len / enSentences.length : 0;
      var sentRate = (avgEn >= 8 && avgEn <= 28) ? 1 : (avgEn < 8 ? 0.7 : 0.6);
      var hasLink = TRANSITIONS.some(function (t) { return containsPhrase(raw.toLowerCase(), t); }) || /\b(which|that|because|although|while|when|if|and|but|so)\b/i.test(raw);
      fluencyRate = len === 0 ? 0 : 0.55 * sentRate + 0.25 * (enSentences.length >= 2 ? 1 : 0.6) + 0.2 * (hasLink ? 1 : 0.6);
      fluencyNote = '共 ' + enSentences.length + ' 句 · 平均句长 ' + (avgEn ? avgEn.toFixed(1) : '0') + ' 词';
    } else {
      var cjk = countCjk(raw);
      var zhSegs = raw.split(/[。！？；\n]+/).map(function (s) { return s.trim(); }).filter(Boolean);
      var avgZh = zhSegs.length ? cjk / zhSegs.length : cjk;
      var punctOk = /[。！？]/.test(raw) ? 1 : 0.4;
      var segRate = (avgZh >= 8 && avgZh <= 60) ? 1 : (avgZh < 8 ? 0.75 : 0.55);
      var latinWords = (raw.match(/[A-Za-z]{3,}/g) || []).length;
      var leftoverRate = latinWords <= 2 ? 1 : (latinWords <= 5 ? 0.72 : 0.42);
      fluencyRate = len === 0 ? 0 : 0.4 * punctOk + 0.35 * segRate + 0.25 * leftoverRate;
      fluencyNote = '共 ' + zhSegs.length + ' 句 · 平均每句 ' + Math.round(avgZh) + ' 字' + (latinWords ? ' · 残留英文词 ' + latinWords + ' 个' : '');
    }

    /* --- 语言规范 --- */
    var penalty = 0;
    issues.forEach(function (i) { penalty += i.weight || 0.08; });
    var langRate = len === 0 ? 0 : Math.max(0.2, 1 - Math.min(0.72, penalty));

    var overall = 0.45 * accRate + 0.15 * compRate + 0.2 * fluencyRate + 0.2 * langRate;
    var dims = [
      { key: 'acc', name: '忠实准确', weight: 45, rate: accRate, max: dimMax(max, 45), note: '要点命中 ' + covered + '/' + points.length },
      { key: 'comp', name: '完整度', weight: 15, rate: compRate, max: dimMax(max, 15), note: '长度 ' + len + (toEn ? ' 词' : ' 字') + ' / 参考 ' + refLen + (toEn ? ' 词' : ' 字') + '（' + Math.round(ratio * 100) + '%）' },
      { key: 'flu', name: '流畅表达', weight: 20, rate: fluencyRate, max: dimMax(max, 20), note: fluencyNote },
      { key: 'lang', name: '语言规范', weight: 20, rate: langRate, max: dimMax(max, 20), note: issues.length ? '发现 ' + issues.length + ' 处问题' : '未发现明显语言问题' }
    ];
    dims.forEach(function (d) { d.score = round1(d.rate * d.max); d.rate = clamp(d.rate, 0, 1); });
    var total = Math.round(dims.reduce(function (s, d) { return s + d.score; }, 0) * 2) / 2;
    total = clamp(total, 0, max);
    var rate = total / max;
    var band = bandOf(rate, 'trans');

    /* --- 反馈 --- */
    var strengths = [];
    if (len > 0 && covered === points.length && points.length) strengths.push('要点覆盖完整（' + covered + '/' + points.length + '）：原文信息基本无遗漏。');
    if (len > 0 && compRate >= 1) strengths.push('信息完整：译文长度与参考译文相当（' + Math.round(ratio * 100) + '%）。');
    if (len > 0 && fluencyRate >= 0.85) strengths.push(toEn ? '句子结构较完整，句长适中，表达连贯。' : '中文表达通顺，断句与标点使用较规范。');
    if (len > 0 && issues.length === 0) strengths.push(toEn ? '未发现明显拼写、语法与搭配错误。' : '未发现标点混用、残留英文或重复字等问题。');
    if (!strengths.length) strengths.push('已完成作答，下一步可对照要点核对表逐项补全信息。');

    var improvements = [];
    if (len === 0) improvements.push('尚未输入译文。');
    points.forEach(function (p) {
      if (!p.ok) improvements.push('要点「' + p.name + '」未体现' + (p.ref ? '（参考表达：' + p.ref + '）' : '') + '。');
    });
    if (len > 0 && ratio < 0.45) improvements.push('译文偏短：长度约为参考译文的 ' + Math.round(ratio * 100) + '%，可能存在漏译，建议逐句核对原文。');
    if (len > 0 && ratio > 1.6) improvements.push('译文明显长于参考译文，可能加入了不必要的解释或重复表达，注意简洁。');
    issues.slice(0, 5).forEach(function (it) { improvements.push(it.title + '：' + it.hint); });
    if (issues.length > 5) improvements.push('另有 ' + (issues.length - 5) + ' 处问题，详见下方“语言检查”。');
    if (!improvements.length) improvements.push('整体质量较高，可对照参考译文积累更地道的表达。');

    var suggestions = [];
    var missing = points.filter(function (p) { return !p.ok; });
    if (missing.length) suggestions.push('对照参考译文，重点记诵未命中要点的表达：' + missing.slice(0, 5).map(function (p) { return p.ref || p.name; }).join('；') + '。');
    if (toEn) {
      suggestions.push('汉译英注意先抓主干（谁—做了什么—对谁），再处理定语、状语；时态、主谓一致、单复数是最常见的失分点。');
      if (issues.some(function (i) { return i.kind === 'grammar' || i.kind === 'spell'; })) suggestions.push('交卷前通读一遍，重点检查主谓一致、冠词、名词单复数与拼写。');
      if (item.tips && item.tips.length) suggestions.push(item.tips[0]);
    } else {
      suggestions.push('英译汉先理清长句主干，再把定语、状语拆成符合中文习惯的短句，避免逐词硬译。');
      if (item.tips && item.tips.length) suggestions.push(item.tips[0]);
    }
    if (item.ref) suggestions.push('对照参考译文，比较语序与用词差异，整理 2–3 条可复用的翻译技巧。');

    /* --- 评语评价：根据具体要点与语言问题生成反馈 --- */
    var missedPoints = points.filter(function (p) { return !p.ok; }).map(function (p) { return p.name; });
    var reviewSummary = '本篇得分 ' + total + ' / ' + max + ' 分（得分率 ' + Math.round(rate * 100) + '%），评定为' + band.name + '。';
    var reviewDetail = '忠实度方面，原文要点命中 ' + covered + '/' + points.length +
      (missedPoints.length ? '，其中「' + missedPoints.slice(0, 2).join('」「') + '」尚未译出或有偏差' : '，原文信息覆盖较完整') +
      '；译文长度 ' + len + (toEn ? ' 词' : ' 字') + '，约为参考译文的 ' + Math.round(ratio * 100) + '%' +
      (ratio < 0.45 ? '，明显偏短，需逐句核对原文' : ratio > 1.6 ? '，明显偏长，注意删去多余解释' : '，信息量适中') + '。';
    var reviewLang = '表达方面，' + fluencyNote + '；' + (issues.length
      ? '检出 ' + issues.length + ' 处可改进项，首要问题是「' + issues[0].title + '」' + (issues[0].hint ? '（' + issues[0].hint + '）' : '') + '。'
      : '未检出明显语言规范问题，译文较通顺。');
    var reviewNext = '下一步优先：' +
      (missedPoints.length ? '对照原文补译「' + missedPoints[0] + '」，' : '保持要点完整，') +
      (issues.length ? '修正「' + issues[0].title + '」，' : '') +
      (suggestions[0] ? suggestions[0] : '对照参考译文整理可复用表达') +
      ' 修改后重新提交，系统会生成下一版供对比。';
    var review = { summary: reviewSummary, detail: reviewDetail, lang: reviewLang, action: reviewNext };

    return {
      kind: 'trans',
      score: total, max: max, rate: clamp(rate, 0, 1), band: band,
      dims: dims,
      points: points,
      keywords: [],
      issues: issues,
      strengths: strengths.slice(0, 5),
      improvements: improvements.slice(0, 8),
      suggestions: suggestions.slice(0, 4),
      review: review,
      stats: { length: len, refLen: refLen, ratio: round1(ratio * 100) / 100 }
    };
  }

  /* ================= 阅读判分 ================= */

  function gradeReading(set, answers) {
    var per = set.perScore || 2;
    var details = [];
    var correct = 0;
    (set.questions || []).forEach(function (q, i) {
      var picked = answers[i] === undefined || answers[i] === null ? -1 : answers[i];
      var pickedLetter = picked >= 0 ? 'ABCD'.charAt(picked) : '';
      var ok = pickedLetter === q.answer;
      if (ok) correct++;
      details.push({ no: q.no, picked: picked, pickedLetter: pickedLetter, answer: q.answer, ok: ok });
    });
    var total = (set.questions || []).length;
    var score = correct * per;
    var max = total * per;
    return { answers: answers.slice(), details: details, correct: correct, total: total, score: score, max: max, rate: max ? score / max : 0 };
  }

  global.SDGrader = {
    gradeWriting: gradeWriting,
    gradeTranslation: gradeTranslation,
    gradeReading: gradeReading,
    checkEnglish: checkEnglish,
    checkChinese: checkChinese,
    matchEn: matchEn,
    countWords: countWords,
    countCjk: countCjk
  };
})(window);
