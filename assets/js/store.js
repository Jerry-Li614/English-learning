/* VocabStep · 学习状态与记忆系统
 * 熟悉度分级 + SM-2 风格间隔重复 + 生词/错词标记 + 每日计划 + 本地持久化
 */
(function (global) {
  'use strict';

  var RAW = global.VOCAB_DATA;
  if (!RAW) throw new Error('词库数据 data.js 未加载');

  var FIELDS = RAW.meta.fields;
  var KEY = 'vocabstep_state_v1';
  var DAY = 86400000;
  var MAX_INTERVAL = 180 * 1440; // 分钟

  var WORDS = [];
  var BY_ID = {};

  function firstMeaning(m) {
    if (!m) return '';
    var s = String(m).replace(/\s*\[[^\]]*\]/g, '').replace(/^(n|v|vt|vi|adj|adv|prep|conj|num|art|pron|int)\.\s*/i, '');
    var parts = s.split(/[；;、，,]/).filter(Boolean);
    var out = (parts[0] || s).trim();
    return out.length > 16 ? out.slice(0, 15) + '…' : out;
  }

  var LEVEL_NAMES = ['未学习', '生疏', '模糊', '熟悉', '熟练', '掌握'];
  var RATINGS = [
    { key: 'again', label: '不认识', hint: '10 分钟后', cls: 'again' },
    { key: 'hard', label: '模糊', hint: '约 1 天', cls: 'hard' },
    { key: 'good', label: '认识', hint: '按记忆曲线', cls: 'good' },
    { key: 'easy', label: '简单', hint: '更长间隔', cls: 'easy' },
    { key: 'known', label: '完全认识', hint: '不用再复习', cls: 'known' }
  ];

  function dateKey(d) {
    d = d || new Date();
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function shiftDate(key, deltaDays) {
    var p = key.split('-');
    var d = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
    d.setDate(d.getDate() + deltaDays);
    return dateKey(d);
  }

  function emptyDay() {
    return { newWords: 0, reviews: 0, correct: 0, wrong: 0, minutes: 0, sessions: 0 };
  }

  /* 默认考试日期：用户为“明年考研”（按 2027 年 12 月初试理解），
   * 六级按 2027 年上半年估计。两者官方日期公布前均可在设置页修改。 */
  var DEFAULT_EXAM_DATE = '2027-12-18'; // 2027 考研初试首日（周六，预计）
  var DEFAULT_CET_DATE = '2027-06-12';  // 2027 上半年六级笔试（周六，预计）

  function defaultState() {
    return {
      v: 1,
      createdAt: dateKey(),
      settings: {
        dailyNew: 20, autoSpeak: false, accent: 'en-US', theme: 'light',
        examDate: DEFAULT_EXAM_DATE, examName: '考研初试',
        cetDate: DEFAULT_CET_DATE, cetName: '英语六级',
        freqFirst: false, clozeMode: false, reviewGroupSize: 20
      },
      records: {},
      days: {},
      sessions: [],
      customWords: [],
      nextCustomId: 900000,
      essayMarks: {},
      dailyTasks: {},   // { 'YYYY-MM-DD': { newDone, reviewDone, wrongClear } }
      reviewCards: [],  // 复盘本卡片
      nextReviewId: 1,
      /* 阶段化新学：阶段游标 + 进行中的会话（均持久化，刷新/关闭后能续接）
       * cursor = 当前阶段起始的词库索引；阶段号 = floor(cursor / dailyNew) + 1 */
      newProgress: { cursor: 0, lastDate: '' },
      newSession: null,   // 进行中/最近一次的新学会话快照
      newSkipped: {},     // { [wordId]: true } 跳阶段时跳过的词（供展示，不再作为新词出现）
      /* 复习计划：待复习词快照 + 按组拆分 + 每组练习结果 */
      reviewPlan: null,   // { ids, groupSize, types, groups:[{ids,done,correct,total}], createdAt, updatedAt }
      streak: { current: 0, best: 0, last: '', total: 0 }
    };
  }

  function load() {
    try {
      var raw = global.localStorage.getItem(KEY);
      if (!raw) return defaultState();
      var s = JSON.parse(raw);
      if (!s || s.v !== 1) return defaultState();
      var base = defaultState();
      s.settings = Object.assign(base.settings, s.settings || {});
      s.records = s.records || {};
      s.days = s.days || {};
      s.sessions = s.sessions || [];
      s.customWords = Array.isArray(s.customWords) ? s.customWords : [];
      s.nextCustomId = Number(s.nextCustomId) || 900000;
      s.essayMarks = (s.essayMarks && typeof s.essayMarks === 'object') ? s.essayMarks : {};
      s.dailyTasks = (s.dailyTasks && typeof s.dailyTasks === 'object') ? s.dailyTasks : {};
      s.reviewCards = Array.isArray(s.reviewCards) ? s.reviewCards : [];
      s.nextReviewId = Number(s.nextReviewId) || (s.reviewCards.reduce(function (m, c) { return Math.max(m, Number(c.id) || 0); }, 0) + 1);
      s.newProgress = Object.assign(base.newProgress, s.newProgress || {});
      s.newProgress.cursor = Number(s.newProgress.cursor) || 0;
      s.newSession = (s.newSession && typeof s.newSession === 'object' && Array.isArray(s.newSession.queue)) ? s.newSession : null;
      s.newSkipped = (s.newSkipped && typeof s.newSkipped === 'object') ? s.newSkipped : {};
      s.settings.reviewGroupSize = sanitizeGroupSize(s.settings.reviewGroupSize);
      s.reviewPlan = normalizeReviewPlan(s.reviewPlan);
      s.streak = Object.assign(base.streak, s.streak || {});
      s.createdAt = s.createdAt || base.createdAt;
      return s;
    } catch (e) {
      return defaultState();
    }
  }

  var state = load();
  var listeners = [];

  /* ---------- 词库索引：系统词库 + 个人词库 ---------- */

  function isCustom(w) { return !!(w && (w.t & 4)); }

  function normalizeCustom(c) {
    var o = Object.assign({}, c);
    o.tags = ['custom'];
    o.label = '个人词库';
    o.short = firstMeaning(o.m);
    o.hl = Array.isArray(o.hl) && o.hl.length ? o.hl : [o.w];
    o.p = o.p || '';
    o.e = o.e || '';
    o.et = o.et || '';
    o.s = o.s || '手动添加';
    o.f = o.f || 0;
    o.g = 0;
    o.c = o.c || '';
    o.k = o.k || '个人词库';
    return o;
  }

  function rebuildIndex() {
    WORDS.length = 0;
    RAW.words.forEach(function (row, i) {
      var o = { index: i };
      FIELDS.forEach(function (k, j) { o[k] = row[j]; });
      o.tags = [];
      if (o.t & 1) o.tags.push('cet6');
      if (o.t & 2) o.tags.push('netem');
      o.label = o.tags.length === 2 ? '六级 · 考研' : (o.tags[0] === 'cet6' ? '六级' : '考研');
      o.short = firstMeaning(o.m);
      WORDS.push(o);
    });
    state.customWords.forEach(function (c) { WORDS.push(normalizeCustom(c)); });
    BY_ID = {};
    WORDS.forEach(function (w) { BY_ID[w.id] = w; });
  }
  rebuildIndex();

  function wordForms(word) {
    var w = String(word || '').toLowerCase().trim();
    var out = [w];
    if (w.endsWith('e')) out.push(w + 'd', w + 's', w.slice(0, -1) + 'ing');
    else if (/y$/.test(w) && w.length > 1) out.push(w + 's', w.slice(0, -1) + 'ies', w.slice(0, -1) + 'ied', w + 'ing');
    else {
      out.push(w + 's', w + 'es', w + 'ed', w + 'ing');
      if (w.length > 2 && /[^aeiou]$/.test(w) && /[aeiou][^aeiou]$/.test(w)) {
        out.push(w + w.charAt(w.length - 1) + 'ed', w + w.charAt(w.length - 1) + 'ing');
      }
    }
    if (w.endsWith('ise')) out.push(w.replace(/ise$/, 'ize'));
    if (w.endsWith('yse')) out.push(w.replace(/yse$/, 'yze'));
    return out.filter(Boolean);
  }

  function exampleContains(word, sentence) {
    var s = String(sentence || '').toLowerCase();
    return wordForms(word).some(function (f) {
      return new RegExp('\\b' + f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b').test(s);
    });
  }

  function findWord(text) {
    var key = String(text || '').trim().toLowerCase();
    if (!key) return null;
    for (var i = 0; i < WORDS.length; i++) {
      if (WORDS[i].w.toLowerCase() === key) {
        return { word: WORDS[i], source: isCustom(WORDS[i]) ? 'custom' : 'builtin' };
      }
    }
    return null;
  }

  function customWords() { return state.customWords.slice(); }

  function addCustomWord(data) {
    var id = Number(state.nextCustomId) || 900000;
    state.nextCustomId = id + 1;
    var word = String(data.w).trim();
    var example = data.e || 'Can you explain the word "' + word + '" in your own words?';
    var exampleZh = data.et || '你能用自己的话解释一下“' + word + '”这个词吗？';
    var rec = {
      id: id, w: word, p: data.p || '', m: data.m, e: example, et: exampleZh,
      s: '手动添加', t: 4, g: 0, f: 0, c: '', k: '个人词库',
      hl: wordForms(word).filter(function (f) { return example.toLowerCase().indexOf(f) >= 0; }),
      score: 200, createdAt: Date.now()
    };
    state.customWords.push(rec);
    rebuildIndex();
    save();
    return rec;
  }

  function removeCustomWord(id) {
    id = Number(id);
    var idx = -1;
    state.customWords.forEach(function (c, i) { if (Number(c.id) === id) idx = i; });
    if (idx < 0) return false;
    state.customWords.splice(idx, 1);
    delete state.records[id];
    rebuildIndex();
    save();
    return true;
  }

  function save() {
    try {
      global.localStorage.setItem(KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('VocabStep: 无法保存进度', e);
    }
    listeners.forEach(function (fn) { fn(state); });
  }

  function today() {
    var k = dateKey();
    if (!state.days[k]) state.days[k] = emptyDay();
    return state.days[k];
  }

  function newRecord(id) {
    return {
      id: id, level: 0, reps: 0, lapses: 0, ef: 2.5, interval: 0, due: 0,
      seen: 0, correct: 0, wrong: 0, star: false, unfamiliar: false,
      wrongMarked: false, retired: false, last: 0, history: []
    };
  }

  function record(id) {
    id = Number(id);
    return state.records[id] || null;
  }

  function ensure(id) {
    id = Number(id);
    if (!state.records[id]) state.records[id] = newRecord(id);
    return state.records[id];
  }

  /* 评分：r = 0 不认识 / 1 模糊 / 2 认识 / 3 简单
   * isNew 表示本次属于“新学”而非“复习”，用于每日进度统计 */
  function rate(id, r, isNew) {
    var now = Date.now();
    var rec = ensure(id);
    var first = rec.seen === 0;
    rec.seen += 1;
    rec.last = now;
    rec.history.push({ t: now, r: r });
    if (rec.history.length > 12) rec.history.shift();

    var d = today();
    if (isNew) d.newWords += 1; else d.reviews += 1;

    if (r === 4) {
      // 完全认识：标记为已掌握并从后续复习队列移除
      rec.retired = true;
      rec.level = 5;
      rec.unfamiliar = false;
      rec.wrongMarked = false;
      rec.correct += 1;
      rec.reps += 1;
      rec.interval = 0;
      rec.due = 0;
      d.correct += 1;
    } else if (r === 0) {
      rec.wrong += 1;
      rec.lapses += 1;
      rec.unfamiliar = true;
      rec.wrongMarked = true;
      rec.reps = 0;
      rec.level = Math.max(1, rec.level - 1);
      rec.ef = Math.max(1.3, rec.ef - 0.2);
      rec.interval = 10;
      rec.due = now + 10 * 60000;
      d.wrong += 1;
      // 出错的单词自动进入复盘本
      addWordReviewCard(id);
    } else {
      rec.correct += 1;
      rec.reps += 1;
      if (r === 1) {
        rec.level = first ? 2 : Math.max(2, rec.level);
        rec.ef = Math.max(1.3, rec.ef - 0.12);
        rec.interval = rec.interval <= 10 ? 1440 : Math.max(1440, Math.round(rec.interval * 1.2));
        rec.unfamiliar = true;
        rec.wrongMarked = false;
      } else if (r === 2) {
        rec.level = first ? 3 : Math.min(5, rec.level + 1);
        rec.interval = rec.interval <= 10 ? 1440 : Math.round(rec.interval * rec.ef);
        rec.unfamiliar = false;
        rec.wrongMarked = false;
      } else {
        rec.level = first ? 4 : Math.min(5, rec.level + 1);
        rec.ef = Math.min(3.2, rec.ef + 0.1);
        rec.interval = rec.interval <= 10 ? 4320 : Math.round(rec.interval * rec.ef * 1.25);
        rec.unfamiliar = false;
        rec.wrongMarked = false;
      }
      rec.interval = Math.min(rec.interval, MAX_INTERVAL);
      rec.due = now + rec.interval * 60000;
      d.correct += 1;
    }

    touchStreak();
    save();
    return rec;
  }

  function mark(id, field, value) {
    var rec = ensure(id);
    rec[field] = value === undefined ? !rec[field] : !!value;
    touchStreak();
    save();
    return rec[field];
  }

  function resetWord(id) {
    delete state.records[Number(id)];
    save();
  }

  function touchStreak() {
    var k = dateKey();
    var st = state.streak;
    if (st.last === k) return;
    if (st.last === shiftDate(k, -1)) st.current += 1;
    else if (st.last !== k) st.current = 1;
    st.last = k;
    st.best = Math.max(st.best, st.current);
    st.total += 1;
  }

  function finishSession(info) {
    var d = today();
    d.sessions += 1;
    d.minutes += info.minutes || 0;
    state.sessions.unshift({
      t: Date.now(), mode: info.mode || '', count: info.count || 0,
      accuracy: info.accuracy || 0, scope: info.scope || ''
    });
    if (state.sessions.length > 100) state.sessions.length = 100;
    save();
  }

  /* ---------- 队列 ---------- */

  function wordById(id) { return BY_ID[Number(id)] || null; }

  function idsInGroup(n) {
    var out = [];
    WORDS.forEach(function (w) { if (w.g === n) out.push(w.id); });
    return out;
  }

  function isNewWord(w) {
    var r = record(w.id);
    return !r || r.seen === 0;
  }

  function inGroup(w, group) {
    if (!group) return true;
    if (group === 'custom') return isCustom(w);
    return w.g === group;
  }

  function newQueue(limit, group) {
    var out = [];
    for (var i = 0; i < WORDS.length && out.length < limit; i++) {
      var w = WORDS[i];
      if (!inGroup(w, group)) continue;
      if (isNewWord(w)) out.push(w.id);
    }
    return out;
  }

  function dueQueue(limit, group) {
    var now = Date.now();
    var list = [];
    WORDS.forEach(function (w) {
      if (!inGroup(w, group)) return;
      var r = record(w.id);
      if (r && r.seen > 0 && !r.retired && r.due > 0 && r.due <= now) list.push(w.id);
    });
    list.sort(function (a, b) { return record(a).due - record(b).due; });
    return limit ? list.slice(0, limit) : list;
  }

  function filteredQueue(field, group) {
    var list = [];
    WORDS.forEach(function (w) {
      if (!inGroup(w, group)) return;
      var r = record(w.id);
      if (r && r[field]) list.push(w.id);
    });
    return list;
  }

  function queueForScope(scope, limit, group) {
    var n = limit || 99999;
    if (scope === 'new') {
      var q = newQueue(n, group);
      if (state.settings.freqFirst) {
        q.sort(function (a, b) {
          var fa = Number(wordById(a).f) || 0, fb = Number(wordById(b).f) || 0;
          return fb - fa;
        });
      }
      return q;
    }
    if (scope === 'due') return dueQueue(n, group);
    if (scope === 'custom') return WORDS.filter(isCustom).map(function (w) { return w.id; }).slice(0, n);
    var field = scope === 'unfamiliar' ? 'unfamiliar' : scope === 'wrong' ? 'wrongMarked' : scope === 'star' ? 'star' : null;
    if (!field) return [];
    return filteredQueue(field, group).slice(0, n);
  }

  /* ---------- 阶段化新学 ---------- */
  /* 阶段 = 词库中连续 dailyNew 个词的一个切片；阶段游标 cursor 指向当前阶段起始索引。
   * 进度（游标、会话）持久化在 localStorage，刷新/关闭后从中断处续接。 */

  function stageSize() { return Math.max(1, Number(state.settings.dailyNew) || 20); }

  /* 当前阶段信息；start 是阶段在 WORDS 中的起始索引，end 是结束索引（不含） */
  function stageInfo() {
    var size = stageSize();
    var raw = Number(state.newProgress.cursor) || 0;
    if (raw < 0) raw = 0;
    if (raw > WORDS.length) raw = WORDS.length;
    var stage = Math.floor(raw / size) + 1;
    var start = Math.min(WORDS.length, Math.floor(raw / size) * size);
    var end = Math.min(WORDS.length, start + size);
    var remainingIds = [];
    var done = 0;
    for (var i = start; i < end; i++) {
      var w = WORDS[i];
      if (isNewWord(w) && !state.newSkipped[w.id]) remainingIds.push(w.id);
      else done++;
    }
    return {
      size: size, stage: stage, start: start, end: end,
      total: end - start, done: done, remaining: remainingIds.length,
      ids: remainingIds, cursor: start
    };
  }

  /* 兼容旧数据：若当前阶段已全部学过/跳过，则把游标顺延到还有新词的阶段。
   * 幂等；在启动与开始新学时调用，避免阶段号停在已完成的旧阶段。 */
  function syncStageCursor() {
    var size = stageSize();
    var moved = false;
    for (var guard = 0; guard < Math.ceil(WORDS.length / size) + 1; guard++) {
      var info = stageInfo();
      if (info.remaining > 0 || info.start >= WORDS.length) break;
      state.newProgress.cursor = Math.min(WORDS.length, info.start + size);
      moved = true;
    }
    if (moved) save();
    return stageInfo();
  }

  /* 当前阶段尚未学过、且未被跳过的词 id 队列（可高频优先） */
  function stageQueue() {
    var info = syncStageCursor();
    var ids = info.ids.slice();
    if (state.settings.freqFirst) {
      ids.sort(function (a, b) {
        var fa = Number(wordById(a).f) || 0, fb = Number(wordById(b).f) || 0;
        return fb - fa;
      });
    }
    return ids;
  }

  /* 完成当前阶段：游标推进到本阶段末尾（下一阶段起点，仍是 size 的整数倍） */
  function completeStage(stage, stageStart) {
    var info = stageInfo();
    // 会话所属阶段已过期时不推进（阶段大小 dailyNew 改变可能导致边界变化）
    if (stage && stageStart !== undefined && Number(stageStart) !== info.start) return info;
    if (stage && stageStart === undefined && info.stage !== stage) return info;
    var next = Math.min(WORDS.length, info.start + info.size);
    state.newProgress.cursor = next;
    state.newProgress.lastDate = dateKey();
    save();
    return stageInfo();
  }

  /* 提前跳到下一阶段：把本阶段剩余未学的词记为「已跳过」，游标推进到下一阶段 */
  function skipToNextStage() {
    var info = stageInfo();
    info.ids.forEach(function (id) { state.newSkipped[id] = true; });
    state.newProgress.cursor = Math.min(WORDS.length, info.start + info.size);
    state.newProgress.lastDate = dateKey();
    save();
    return stageInfo();
  }

  /* 把跳过的词重新放回新学队列（清空跳过标记） */
  function rejoinSkipped() {
    var n = Object.keys(state.newSkipped).length;
    state.newSkipped = {};
    save();
    return n;
  }

  function skippedCount() { return Object.keys(state.newSkipped).length; }

  /* 会话快照：进行中的新学会话完整保存在 state.newSession */
  function saveNewSession(session) {
    if (!session) state.newSession = null;
    else {
      state.newSession = {
        mode: session.mode || 'new',
        stage: session.stage || 0,
        stageStart: session.stageStart || 0,
        queue: (session.queue || []).slice(),
        idx: Number(session.idx) || 0,
        flipped: !!session.flipped,
        results: (session.results || []).slice(),
        startedAt: Number(session.startedAt) || Date.now(),
        finished: !!session.finished,
        scope: session.scope || 'new'
      };
      state.newProgress.lastDate = dateKey();
    }
    save();
  }

  function getNewSession() {
    var s = state.newSession;
    if (!s || !Array.isArray(s.queue) || s.finished) return null;
    return s;
  }

  function clearNewSession() { state.newSession = null; save(); }

  function stageStats() {
    var info = stageInfo();
    return {
      stage: info.stage, size: info.size,
      done: info.done, remaining: info.remaining, total: info.total,
      skipped: skippedCount(),
      lastDate: state.newProgress.lastDate,
      hasSession: !!getNewSession()
    };
  }

  /* ---------- 复习计划：总览 + 按组练习测试 ---------- */
  /* reviewPlan 是本次复习的待复习词快照，按 reviewGroupSize 切成若干组。
   * 每组用「练习测试」题型逐组测，结果按词记录，因此调整组大小后可保留已测结果。 */

  var VALID_REVIEW_TYPES = ['meaning', 'word', 'cloze', 'spell', 'listen'];

  function sanitizeGroupSize(n) {
    n = Number(n);
    if (!isFinite(n) || n < 1) n = 20;
    return Math.max(1, Math.min(200, Math.round(n)));
  }

  function normalizeTypes(types) {
    if (!Array.isArray(types)) return ['meaning', 'word'];
    var out = [];
    types.forEach(function (t) {
      if (VALID_REVIEW_TYPES.indexOf(t) >= 0 && out.indexOf(t) < 0) out.push(t);
    });
    return out.length ? out : ['meaning', 'word'];
  }

  /* 按新组大小重新切分，并沿用旧组里按词保存的作答结果 */
  function chunkGroups(ids, size, oldGroups) {
    var outcomes = {};
    var attempts = {};
    var finished = {};
    (oldGroups || []).forEach(function (g) {
      if (!g || !Array.isArray(g.ids)) return;
      var o = g.outcomes || {};
      var att = Number(g.attempts) || 0;
      g.ids.forEach(function (id) {
        if (Object.prototype.hasOwnProperty.call(o, id)) outcomes[id] = !!o[id];
        if (att) attempts[id] = Math.max(attempts[id] || 0, att);
        if (g.done && g.finishedAt) finished[id] = Number(g.finishedAt) || 0;
      });
    });
    var out = [];
    for (var i = 0; i < ids.length; i += size) {
      var chunk = ids.slice(i, i + size);
      var groupOutcomes = {};
      var correct = 0, tested = 0, maxAttempts = 0, lastFinished = 0;
      chunk.forEach(function (id) {
        if (Object.prototype.hasOwnProperty.call(outcomes, id)) {
          groupOutcomes[id] = outcomes[id];
          tested++;
          if (outcomes[id]) correct++;
        }
        maxAttempts = Math.max(maxAttempts, attempts[id] || 0);
        lastFinished = Math.max(lastFinished, finished[id] || 0);
      });
      var done = tested === chunk.length;
      out.push({
        ids: chunk,
        outcomes: groupOutcomes,
        tested: tested,
        correct: correct,
        total: chunk.length,
        done: done,
        attempts: maxAttempts,
        finishedAt: done ? lastFinished : 0
      });
    }
    return out;
  }

  function normalizeReviewPlan(p) {
    if (!p || typeof p !== 'object' || !Array.isArray(p.ids)) return null;
    var ids = [], seen = {};
    p.ids.forEach(function (id) {
      id = Number(id);
      if (id && !seen[id]) { seen[id] = 1; ids.push(id); }
    });
    var size = sanitizeGroupSize(p.groupSize);
    return {
      ids: ids,
      groupSize: size,
      types: normalizeTypes(p.types),
      groups: chunkGroups(ids, size, Array.isArray(p.groups) ? p.groups : []),
      createdAt: Number(p.createdAt) || Date.now(),
      updatedAt: Number(p.updatedAt) || Date.now()
    };
  }

  function reviewGroupSize() { return sanitizeGroupSize(state.settings.reviewGroupSize); }

  function setReviewGroupSize(n) {
    var size = sanitizeGroupSize(n);
    state.settings.reviewGroupSize = size;
    if (state.reviewPlan) {
      state.reviewPlan.groupSize = size;
      state.reviewPlan.groups = chunkGroups(state.reviewPlan.ids, size, state.reviewPlan.groups);
      state.reviewPlan.updatedAt = Date.now();
    }
    save();
    return size;
  }

  /* 生成/重新生成本次复习总览：默认取全部到期词，可显式传 ids */
  function buildReviewPlan(opts) {
    opts = opts || {};
    var ids = Array.isArray(opts.ids) ? opts.ids.slice() : dueQueue(0);
    var seen = {}, clean = [];
    ids.forEach(function (id) {
      id = Number(id);
      if (id && !seen[id]) { seen[id] = 1; clean.push(id); }
    });
    var size = sanitizeGroupSize(opts.groupSize === undefined ? reviewGroupSize() : opts.groupSize);
    state.settings.reviewGroupSize = size;
    state.reviewPlan = {
      ids: clean,
      groupSize: size,
      types: normalizeTypes(opts.types),
      groups: chunkGroups(clean, size, []),
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
    save();
    return state.reviewPlan;
  }

  function getReviewPlan() {
    var plan = state.reviewPlan;
    if (!plan) return null;
    // 自定义词被删除后，清理失效 id 并重新切组
    var valid = plan.ids.filter(function (id) { return !!BY_ID[id]; });
    if (valid.length !== plan.ids.length) {
      plan.ids = valid;
      plan.groups = chunkGroups(valid, plan.groupSize, plan.groups);
      plan.updatedAt = Date.now();
      save();
    }
    return plan;
  }

  function setReviewPlanTypes(types) {
    var plan = state.reviewPlan;
    if (!plan) return null;
    plan.types = normalizeTypes(types);
    plan.updatedAt = Date.now();
    save();
    return plan;
  }

  /* 记录一组的测试结果：results = [{ id, ok }] */
  function recordReviewGroupResult(index, results) {
    var plan = state.reviewPlan;
    if (!plan || !plan.groups[index]) return null;
    var g = plan.groups[index];
    var answered = {};
    (results || []).forEach(function (r) {
      if (r && r.id !== undefined) answered[Number(r.id)] = !!r.ok;
    });
    var outcomes = {};
    var correct = 0;
    g.ids.forEach(function (id) {
      // 未作答（中途退出）按错误计入，避免整组被误标为完成
      outcomes[id] = !!answered[id];
      if (outcomes[id]) correct++;
    });
    g.outcomes = outcomes;
    g.tested = g.ids.length;
    g.correct = correct;
    g.total = g.ids.length;
    g.done = true;
    g.attempts = (Number(g.attempts) || 0) + 1;
    g.finishedAt = Date.now();
    plan.updatedAt = Date.now();
    save();
    return g;
  }

  function clearReviewPlan() { state.reviewPlan = null; save(); }

  function reviewPlanStats() {
    var plan = getReviewPlan();
    if (!plan) return { total: 0, groups: 0, doneGroups: 0, tested: 0, correct: 0, accuracy: 0 };
    var tested = 0, correct = 0, doneGroups = 0;
    plan.groups.forEach(function (g) {
      if (g.done) doneGroups++;
      tested += Number(g.tested) || 0;
      correct += Number(g.correct) || 0;
    });
    return {
      total: plan.ids.length,
      groups: plan.groups.length,
      doneGroups: doneGroups,
      tested: tested,
      correct: correct,
      accuracy: tested ? Math.round(correct / tested * 100) : 0
    };
  }

  /* ---------- 统计 ---------- */

  function counts() {
    var learned = 0, mastered = 0, familiar = 0, unfamiliar = 0, wrong = 0, star = 0;
    var levels = [0, 0, 0, 0, 0, 0];
    var correct = 0, wrongAns = 0;
    Object.keys(state.records).forEach(function (k) {
      var r = state.records[k];
      // 星标可在评分之前就收藏（词卡上的收藏按钮），因此独立于是否已学习来统计
      if (r.star) star++;
      if (!state.records[k].seen) return;
      learned++;
      levels[Math.max(0, Math.min(5, r.level))]++;
      if (r.level >= 5) mastered++;
      if (r.level >= 3 && !r.unfamiliar) familiar++; else unfamiliar++;
      if (r.wrongMarked) wrong++;
      correct += r.correct;
      wrongAns += r.wrong;
    });
    return {
      total: WORDS.length, custom: state.customWords.length,
      learned: learned, mastered: mastered,
      familiar: familiar, unfamiliar: unfamiliar, wrong: wrong, star: star,
      levels: levels, correct: correct, wrongAns: wrongAns,
      accuracy: correct + wrongAns ? Math.round(correct / (correct + wrongAns) * 100) : 0,
      due: dueQueue(0).length,
      newAvailable: WORDS.length - learned
    };
  }

  function groupStats(n) {
    var ids = idsInGroup(n);
    var learned = 0, mastered = 0, due = 0;
    ids.forEach(function (id) {
      var r = record(id);
      if (r && r.seen > 0) learned++;
      if (r && r.level >= 5) mastered++;
      if (r && r.seen > 0 && r.due > 0 && r.due <= Date.now()) due++;
    });
    return { number: n, total: ids.length, learned: learned, mastered: mastered, due: due, percent: ids.length ? Math.round(learned / ids.length * 100) : 0 };
  }

  function dayStats(key) { return state.days[key] || emptyDay(); }

  function lastDays(n) {
    var out = [];
    for (var i = n - 1; i >= 0; i--) {
      var k = shiftDate(dateKey(), -i);
      out.push({ key: k, label: k.slice(5), stats: dayStats(k) });
    }
    return out;
  }

  function futureDue(days) {
    var out = [];
    var now = Date.now();
    for (var i = 0; i < days; i++) {
      var start = i === 0 ? now : new Date().setHours(0, 0, 0, 0) + i * DAY;
      var end = i === 0 ? new Date().setHours(23, 59, 59, 999) : start + DAY;
      var n = 0;
      Object.keys(state.records).forEach(function (k) {
        var r = state.records[k];
        if (r.seen > 0 && r.due > start && r.due <= end) n++;
      });
      out.push({ day: i, count: n });
    }
    return out;
  }

  function plan() {
    var d = today();
    var limit = Number(state.settings.dailyNew) || 20;
    return {
      newDone: d.newWords,
      newTarget: limit,
      newLeft: Math.max(0, limit - d.newWords),
      reviewDue: dueQueue(0).length,
      reviewDone: d.reviews,
      unfamiliar: filteredQueue('unfamiliar').length,
      wrong: filteredQueue('wrongMarked').length,
      star: filteredQueue('star').length,
      future: futureDue(7)
    };
  }

  /* ---------- 考试倒计时 ---------- */

  function parseDateKey(key) {
    var p = String(key || '').split('-');
    if (p.length !== 3) return null;
    var d = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
    return isNaN(d.getTime()) ? null : d;
  }

  /* 距目标日期还有几天（按自然日计算，0=今天，负数=已过） */
  function daysUntil(key) {
    var target = parseDateKey(key);
    if (!target) return null;
    var now = new Date();
    var todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return Math.round((target.getTime() - todayStart.getTime()) / DAY);
  }

  function countdown() {
    var st = state.settings;
    var examDays = daysUntil(st.examDate);
    var cetDays = daysUntil(st.cetDate);
    var items = [];
    if (examDays !== null) items.push({ key: 'exam', name: st.examName || '考研初试', date: st.examDate, days: examDays });
    if (cetDays !== null) items.push({ key: 'cet', name: st.cetName || '英语六级', date: st.cetDate, days: cetDays });
    items.sort(function (a, b) { return a.days - b.days; });
    return items;
  }

  /* ---------- 每日任务勾选 ---------- */

  var DAILY_TASK_KEYS = ['newDone', 'reviewDone', 'wrongClear'];

  function dailyTasks(key) {
    key = key || dateKey();
    var row = state.dailyTasks[key];
    if (!row) {
      row = {};
      DAILY_TASK_KEYS.forEach(function (k) { row[k] = false; });
    }
    return row;
  }

  function toggleDailyTask(name, key) {
    if (DAILY_TASK_KEYS.indexOf(name) < 0) return dailyTasks(key);
    key = key || dateKey();
    if (!state.dailyTasks[key]) {
      state.dailyTasks[key] = {};
      DAILY_TASK_KEYS.forEach(function (k) { state.dailyTasks[key][k] = false; });
    }
    state.dailyTasks[key][name] = !state.dailyTasks[key][name];
    save();
    return state.dailyTasks[key];
  }

  /* ---------- 复盘本：把错误变成可复习卡片 ---------- */

  /* data: { type:'word'|'essay'|'reading', refId, title, front, back, source } */
  function addReviewCard(data) {
    if (!data) return null;
    var id = Number(state.nextReviewId) || 1;
    state.nextReviewId = id + 1;
    var card = {
      id: id,
      type: data.type || 'note',
      refId: data.refId || '',
      title: String(data.title || '复盘卡片'),
      front: String(data.front || ''),
      back: String(data.back || ''),
      source: String(data.source || ''),
      createdAt: Date.now(),
      due: 0,          // 0 表示随时可复习
      level: 0,
      reps: 0,
      known: 0,
      unknown: 0,
      last: 0,
      archived: false
    };
    state.reviewCards.unshift(card);
    save();
    return card;
  }

  /* 从出错的单词生成复盘卡片（同一词只保留一张，已存在的则更新来源时间） */
  function addWordReviewCard(id) {
    var w = wordById(Number(id));
    if (!w) return null;
    var existing = state.reviewCards.filter(function (c) {
      return c.type === 'word' && String(c.refId) === String(w.id);
    })[0];
    if (existing) {
      existing.level = 0;
      existing.due = 0;
      existing.last = 0;
      save();
      return existing;
    }
    return addReviewCard({
      type: 'word',
      refId: w.id,
      title: w.w + ' · ' + (w.short || ''),
      front: w.w + (w.p ? ' ' + w.p : ''),
      back: (w.m || '') + (w.e ? '\n例：' + w.e : ''),
      source: '单词复习出错'
    });
  }

  function reviewCards() { return state.reviewCards.slice(); }

  function reviewCardById(id) {
    id = Number(id);
    return state.reviewCards.filter(function (c) { return c.id === id; })[0] || null;
  }

  function removeReviewCard(id) {
    id = Number(id);
    var before = state.reviewCards.length;
    state.reviewCards = state.reviewCards.filter(function (c) { return c.id !== id; });
    if (state.reviewCards.length !== before) { save(); return true; }
    return false;
  }

  function gradeReviewCard(id, known) {
    var card = reviewCardById(id);
    if (!card) return null;
    card.last = Date.now();
    card.reps += 1;
    if (known) {
      card.known += 1;
      card.level = Math.min(5, card.level + 1);
      var gaps = [0, 1440, 4320, 10080, 20160, 43200]; // 分钟：1天/3天/7天/14天/30天
      card.due = card.level >= 5 ? 0 : card.last + gaps[card.level] * 60000;
      if (card.level >= 5) card.due = 0;
    } else {
      card.unknown += 1;
      card.level = 0;
      card.due = 0; // 立即再复习
    }
    save();
    return card;
  }

  function reviewCardsDue() {
    var now = Date.now();
    return state.reviewCards.filter(function (c) {
      return !c.archived && (!c.due || c.due <= now);
    });
  }

  function reviewStats() {
    var list = state.reviewCards;
    var typeCount = { word: 0, essay: 0, reading: 0, note: 0 };
    list.forEach(function (c) { typeCount[c.type] = (typeCount[c.type] || 0) + 1; });
    return {
      total: list.length,
      due: reviewCardsDue().length,
      mastered: list.filter(function (c) { return c.level >= 5; }).length,
      typeCount: typeCount
    };
  }

  function exportData() {
    return JSON.stringify({ exportedAt: new Date().toISOString(), state: state }, null, 2);
  }

  function importData(text) {
    var obj = JSON.parse(text);
    var s = obj && obj.state ? obj.state : obj;
    if (!s || s.v !== 1 || typeof s.records !== 'object') throw new Error('文件格式不正确');
    state = s;
    var base = defaultState();
    state.settings = Object.assign(base.settings, state.settings || {});
    state.customWords = Array.isArray(state.customWords) ? state.customWords : [];
    state.nextCustomId = Number(state.nextCustomId) || 900000;
    state.essayMarks = (state.essayMarks && typeof state.essayMarks === 'object') ? state.essayMarks : {};
    state.dailyTasks = (state.dailyTasks && typeof state.dailyTasks === 'object') ? state.dailyTasks : {};
    state.reviewCards = Array.isArray(state.reviewCards) ? state.reviewCards : [];
    state.nextReviewId = Number(state.nextReviewId) || (state.reviewCards.reduce(function (m, c) { return Math.max(m, Number(c.id) || 0); }, 0) + 1);
    state.newProgress = Object.assign(base.newProgress, state.newProgress || {});
    state.newProgress.cursor = Number(state.newProgress.cursor) || 0;
    state.newSession = (state.newSession && typeof state.newSession === 'object' && Array.isArray(state.newSession.queue)) ? state.newSession : null;
    state.newSkipped = (state.newSkipped && typeof state.newSkipped === 'object') ? state.newSkipped : {};
    state.settings.reviewGroupSize = sanitizeGroupSize(state.settings.reviewGroupSize);
    state.reviewPlan = normalizeReviewPlan(state.reviewPlan);
    state.streak = Object.assign(base.streak, state.streak || {});
    rebuildIndex();
    save();
    return true;
  }

  function resetAll() {
    state = defaultState();
    rebuildIndex();
    save();
  }

  /* ---------- 范文标注（高亮区间） ---------- */

  function mergeIntervals(list) {
    list.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
    var out = [];
    list.forEach(function (m) {
      if (!m || m[1] <= m[0]) return;
      if (out.length && m[0] <= out[out.length - 1][1]) {
        out[out.length - 1][1] = Math.max(out[out.length - 1][1], m[1]);
      } else {
        out.push([m[0], m[1]]);
      }
    });
    return out;
  }

  function essayMarks(id) {
    return state.essayMarks[id] || {};
  }

  function addEssayMark(id, side, p, start, end) {
    start = Number(start); end = Number(end);
    if (!(end > start)) return essayMarks(id);
    if (!state.essayMarks[id]) state.essayMarks[id] = {};
    var key = side + ':' + p;
    var list = (state.essayMarks[id][key] || []).slice();
    list.push([start, end]);
    state.essayMarks[id][key] = mergeIntervals(list);
    save();
    return state.essayMarks[id];
  }

  function removeEssayMark(id, side, p, start, end) {
    start = Number(start); end = Number(end);
    var essay = state.essayMarks[id];
    if (!essay) return {};
    var key = side + ':' + p;
    var list = essay[key] || [];
    var out = [];
    list.forEach(function (m) {
      if (m[1] <= start || m[0] >= end) { out.push(m); return; }
      if (m[0] < start) out.push([m[0], start]);
      if (m[1] > end) out.push([end, m[1]]);
    });
    if (out.length) essay[key] = mergeIntervals(out);
    else delete essay[key];
    if (!Object.keys(essay).length) delete state.essayMarks[id];
    save();
    return state.essayMarks[id] || {};
  }

  function clearEssayMarks(id) {
    if (state.essayMarks[id]) {
      delete state.essayMarks[id];
      save();
    }
  }

  function essayMarkCount(id) {
    var essay = state.essayMarks[id];
    if (!essay) return 0;
    var n = 0;
    Object.keys(essay).forEach(function (k) { n += essay[k].length; });
    return n;
  }

  /* ---------- 联网自动查词（可选，离线时本地词库仍可用） ---------- */

  var POS_MAP = {
    noun: 'n.', verb: 'v.', adjective: 'adj.', adverb: 'adv.',
    pronoun: 'pron.', preposition: 'prep.', conjunction: 'conj.',
    interjection: 'int.', article: 'art.', numeral: 'num.'
  };

  function fetchJSON(url, timeout) {
    return new Promise(function (resolve, reject) {
      var done = false;
      var timer = setTimeout(function () { if (!done) { done = true; reject(new Error('请求超时')); } }, timeout || 12000);
      fetch(url, { headers: { Accept: 'application/json' } }).then(function (r) {
        if (!r.ok) throw new Error('查询服务暂不可用（' + r.status + '）');
        return r.json();
      }).then(function (data) {
        if (!done) { done = true; clearTimeout(timer); resolve(data); }
      }).catch(function (err) {
        if (!done) { done = true; clearTimeout(timer); reject(err); }
      });
    });
  }

  function translate(text) {
    if (!text) return Promise.resolve('');
    var url = 'https://api.mymemory.translated.net/get?q=' + encodeURIComponent(text) + '&langpair=en|zh-CN';
    return fetchJSON(url, 12000).then(function (d) {
      var out = d && d.responseData && d.responseData.translatedText;
      if (!out || /^MYMEMORY WARNING/i.test(out)) return '';
      return out.replace(/<\/?[^>]+>/g, '').trim();
    }).catch(function () { return ''; });
  }

  function cleanDefinition(text) {
    return String(text || '').replace(/\s*\(.*?\)\s*/g, ' ').replace(/\s+/g, ' ').trim();
  }

  /* 从一段文本中切出包含目标词的自然语言句子 */
  function extractSentences(raw, word) {
    var parts = String(raw || '').split(/(?<=[.!?])\s+|\n+/).map(function (s) { return s.trim(); });
    var out = [];
    parts.forEach(function (p) {
      if (p.length < 12 || p.length > 240) return;
      if (/^\d{4}[,\s]/.test(p) || /^[\d,\s]+$/.test(p)) return; // 去掉引用年份/纯数字行
      if (p.indexOf('://') >= 0 || /\b(?:speech|etymology|from|cf)\b/i.test(p.slice(0, 12))) return;
      if (/^[A-Z][a-z]+ [A-Z]/.test(p) && !exampleContains(word, p)) return; // 人名/书名开头且无目标词
      if (exampleContains(word, p)) out.push(p);
    });
    return out;
  }

  /* 从词典条目中挑出包含目标词、长度适中的英文例句 */
  function pickExample(entry, word) {
    var candidates = [];
    (entry.entries || []).forEach(function (en) {
      (en.senses || []).forEach(function (sense) {
        (sense.examples || []).forEach(function (ex) {
          if (typeof ex !== 'string') return;
          extractSentences(ex, word).forEach(function (s) {
            candidates.push({ text: s, preferred: true });
          });
        });
      });
    });
    candidates.sort(function (a, b) { return Math.abs(a.text.length - 75) - Math.abs(b.text.length - 75); });
    if (!candidates.length) return '';
    var sentence = candidates[0].text.replace(/\s+/g, ' ').trim();
    if (/[.!?]$/.test(sentence)) return sentence;
    return sentence + '.';
  }

  /* 输入英文单词，返回 { p, m, e, et, source }；优先命中本地词库 */
  function lookupWord(text) {
    var w = String(text || '').trim();
    var key = w.toLowerCase();
    if (!w) return Promise.reject(new Error('请输入英文单词'));

    // 1) 本地系统词库：释义与真题例句质量最高，且完全离线
    var local = null;
    for (var i = 0; i < WORDS.length; i++) {
      if (!isCustom(WORDS[i]) && WORDS[i].w.toLowerCase() === key) { local = WORDS[i]; break; }
    }
    if (local && local.e) {
      return Promise.resolve({ p: local.p || '', m: local.m || '', e: local.e, et: local.et || '', source: 'local' });
    }

    // 2) 联网查询：freedictionaryapi 提供音标/释义/例句，翻译服务提供中文
    var entryPromise = fetchJSON('https://freedictionaryapi.com/api/v1/entries/en/' + encodeURIComponent(key), 12000);
    var wordZhPromise = translate(w);
    return Promise.all([entryPromise.catch(function () { return null; }), wordZhPromise]).then(function (res) {
      var entry = res[0], wordZh = res[1];
      if (!entry || !entry.entries || !entry.entries.length) {
        throw new Error('没有找到“' + w + '”的释义，请检查拼写或手动填写');
      }
      var first = entry.entries[0];
      var phonetic = '';
      for (var i = 0; i < entry.entries.length && !phonetic; i++) {
        var ps = entry.entries[i].pronunciations || [];
        if (ps.length && ps[0].text) phonetic = ps[0].text;
      }
      if (phonetic && !/^[/[]/.test(phonetic)) phonetic = '/' + phonetic + '/';

      var pos = POS_MAP[first.partOfSpeech] || '';
      var sense = (first.senses || []).filter(function (s) { return s.definition; })[0] || {};
      var defZh = cleanDefinition(sense.definition);
      var meaning = wordZh || (defZh ? defZh : '');
      if (meaning && pos && meaning.indexOf(pos) !== 0) meaning = pos + ' ' + meaning;

      var example = pickExample(entry, w);
      // 例句优先选包含目标词的；没有则尝试 dictionaryapi.dev 的 example
      if (!example || !exampleContains(w, example)) {
        return fetchJSON('https://api.dictionaryapi.dev/api/v2/entries/en/' + encodeURIComponent(key), 10000).catch(function () { return null; }).then(function (alt) {
          var altEx = '';
          if (alt && alt[0] && alt[0].meanings) {
            alt[0].meanings.some(function (m) {
              return (m.definitions || []).some(function (d) {
                if (d.example && exampleContains(w, d.example)) { altEx = d.example; return true; }
                return false;
              });
            });
          }
          var text2 = exampleContains(w, example) ? example : (altEx || example);
          if (!text2) return { p: phonetic, m: meaning, e: '', et: '', source: 'online' };
          if (!/[.!?]$/.test(text2)) text2 += '.';
          return translate(text2).then(function (et) {
            return { p: phonetic, m: meaning, e: text2, et: et || '', source: 'online' };
          });
        });
      }
      return translate(example).then(function (et) {
        return { p: phonetic, m: meaning, e: example, et: et || '', source: 'online' };
      });
    });
  }

  global.VocabStore = {
    WORDS: WORDS,
    meta: RAW.meta,
    isCustom: isCustom,
    customWords: customWords,
    findWord: findWord,
    exampleContains: exampleContains,
    addCustomWord: addCustomWord,
    removeCustomWord: removeCustomWord,
    lookupWord: lookupWord,
    LEVEL_NAMES: LEVEL_NAMES,
    RATINGS: RATINGS,
    settings: function () { return state.settings; },
    setSetting: function (k, v) { state.settings[k] = v; save(); },
    defaults: { examDate: DEFAULT_EXAM_DATE, cetDate: DEFAULT_CET_DATE },
    countdown: countdown,
    daysUntil: daysUntil,
    dailyTasks: dailyTasks,
    toggleDailyTask: toggleDailyTask,
    DAILY_TASK_KEYS: DAILY_TASK_KEYS,
    addReviewCard: addReviewCard,
    addWordReviewCard: addWordReviewCard,
    reviewCards: reviewCards,
    reviewCardById: reviewCardById,
    removeReviewCard: removeReviewCard,
    gradeReviewCard: gradeReviewCard,
    reviewCardsDue: reviewCardsDue,
    reviewStats: reviewStats,
    state: function () { return state; },
    subscribe: function (fn) { listeners.push(fn); },
    record: record,
    ensure: ensure,
    rate: rate,
    mark: mark,
    resetWord: resetWord,
    finishSession: finishSession,
    wordById: wordById,
    idsInGroup: idsInGroup,
    newQueue: newQueue,
    dueQueue: dueQueue,
    filteredQueue: filteredQueue,
    queueForScope: queueForScope,
    stageSize: stageSize,
    stageInfo: stageInfo,
    syncStageCursor: syncStageCursor,
    stageQueue: stageQueue,
    completeStage: completeStage,
    skipToNextStage: skipToNextStage,
    rejoinSkipped: rejoinSkipped,
    skippedCount: skippedCount,
    saveNewSession: saveNewSession,
    getNewSession: getNewSession,
    clearNewSession: clearNewSession,
    stageStats: stageStats,
    reviewGroupSize: reviewGroupSize,
    setReviewGroupSize: setReviewGroupSize,
    buildReviewPlan: buildReviewPlan,
    getReviewPlan: getReviewPlan,
    setReviewPlanTypes: setReviewPlanTypes,
    recordReviewGroupResult: recordReviewGroupResult,
    clearReviewPlan: clearReviewPlan,
    reviewPlanStats: reviewPlanStats,
    counts: counts,
    groupStats: groupStats,
    dayStats: dayStats,
    lastDays: lastDays,
    futureDue: futureDue,
    plan: plan,
    dateKey: dateKey,
    exportData: exportData,
    importData: importData,
    resetAll: resetAll,
    essayMarks: essayMarks,
    addEssayMark: addEssayMark,
    removeEssayMark: removeEssayMark,
    clearEssayMarks: clearEssayMarks,
    essayMarkCount: essayMarkCount,
    save: save
  };
})(window);
