/* 黄昏聆听者专属考研英语复习 · 自助打分模块本地存储（含逐版历史） */
(function (global) {
  'use strict';

  var KEY = 'scoredesk_state_v1';

  function defaultState() {
    return {
      v: 1,
      createdAt: Date.now(),
      drafts: {},      // 当前作答草稿：itemId -> text
      results: {},     // 每道题最新一次评分结果：itemId -> result
      versions: {},    // 逐版提交历史：itemId -> [version, ...]
      reading: {},     // 阅读最近一次判分：setId -> { answers, submitted, score, ... }
      attempts: []     // 作答历史（最新在前）
    };
  }

  /* 旧数据迁移：以前只有 results，没有 versions 时，把已有结果补成第一版 */
  function migrate(s) {
    var base = defaultState();
    s.drafts = (s.drafts && typeof s.drafts === 'object') ? s.drafts : base.drafts;
    s.results = (s.results && typeof s.results === 'object') ? s.results : base.results;
    s.versions = (s.versions && typeof s.versions === 'object') ? s.versions : base.versions;
    s.reading = (s.reading && typeof s.reading === 'object') ? s.reading : base.reading;
    s.attempts = Array.isArray(s.attempts) ? s.attempts : [];
    s.createdAt = s.createdAt || base.createdAt;
    Object.keys(s.results).forEach(function (id) {
      var list = s.versions[id];
      if (Array.isArray(list) && list.length) return;
      var r = s.results[id] || {};
      s.versions[id] = [{
        n: 1,
        itemId: id,
        basedOn: 0,
        text: r.text || s.drafts[id] || '',
        score: r.score || 0,
        max: r.max || 0,
        rate: typeof r.rate === 'number' ? r.rate : 0,
        band: r.band || null,
        dims: r.dims || [],
        points: r.points || [],
        keywords: r.keywords || [],
        issues: r.issues || [],
        strengths: r.strengths || [],
        improvements: r.improvements || [],
        suggestions: r.suggestions || [],
        review: r.review || null,
        stats: r.stats || {},
        time: r.time || s.createdAt || Date.now()
      }];
    });
    return s;
  }

  function load() {
    try {
      var raw = global.localStorage.getItem(KEY);
      if (!raw) return defaultState();
      var s = JSON.parse(raw);
      if (!s || s.v !== 1) return defaultState();
      return migrate(s);
    } catch (e) {
      return defaultState();
    }
  }

  var state = load();

  function save() {
    try { global.localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* 存储不可用时静默降级 */ }
  }

  /* ---------- 草稿 ---------- */
  function draft(id) { return state.drafts[id] || ''; }
  function setDraft(id, text) {
    if (text) state.drafts[id] = text; else delete state.drafts[id];
    save();
  }
  function clearDraft(id) { delete state.drafts[id]; save(); }

  /* ---------- 作文 / 翻译评分结果与版本 ---------- */
  function result(id) { return state.results[id] || null; }

  function versions(id) { return (state.versions[id] || []).slice(); }
  function version(id, n) {
    var list = state.versions[id] || [];
    for (var i = 0; i < list.length; i++) {
      if (Number(list[i].n) === Number(n)) return list[i];
    }
    return null;
  }
  function latestVersion(id) {
    var list = state.versions[id] || [];
    return list.length ? list[list.length - 1] : null;
  }

  function saveResult(item, res, text, opts) {
    opts = opts || {};
    /* 兼容旧记录：先把 results 补成第一版，再追加新版本 */
    var list = state.versions[item.id] || [];
    if (!list.length) {
      var old = state.results[item.id];
      if (old) {
        list.push({
          n: 1, itemId: item.id, basedOn: 0, text: old.text || '',
          score: old.score, max: old.max, rate: old.rate, band: old.band,
          dims: old.dims, points: old.points, keywords: old.keywords || [],
          issues: old.issues || [], strengths: old.strengths || [],
          improvements: old.improvements || [], suggestions: old.suggestions || [],
          review: old.review || null, stats: old.stats || {}, time: old.time || Date.now()
        });
      }
    }
    var prev = list.length ? list[list.length - 1] : null;
    var basedOn = Number(opts.basedOn) || 0;
    if (!basedOn && prev) basedOn = prev.n;   // 默认视为在最新一版基础上修改
    var n = prev ? Number(prev.n) + 1 : 1;
    var time = Date.now();
    var rec = {
      id: item.id,
      module: item.module,          // 'write' | 'trans'
      kind: res.kind || (item.module === 'trans' ? 'trans' : 'write'),
      typeName: item.typeName,
      title: item.title,
      source: item.source,
      score: res.score,
      max: res.max,
      rate: res.rate,
      band: res.band,
      dims: res.dims,
      points: res.points,
      keywords: res.keywords || [],
      issues: res.issues || [],
      strengths: res.strengths || [],
      improvements: res.improvements || [],
      suggestions: res.suggestions || [],
      review: res.review || null,
      stats: res.stats || {},
      text: text,
      time: time,
      version: n
    };
    /* 独立版本：完整保存当次提交的文本、评分、评语与要点核对 */
    var v = {
      n: n,
      itemId: item.id,
      basedOn: basedOn,
      module: rec.module,
      text: text,
      score: rec.score,
      max: rec.max,
      rate: rec.rate,
      band: rec.band,
      dims: rec.dims,
      points: rec.points,
      keywords: rec.keywords,
      issues: rec.issues,
      strengths: rec.strengths,
      improvements: rec.improvements,
      suggestions: rec.suggestions,
      review: rec.review,
      stats: rec.stats,
      time: time
    };
    list.push(v);
    /* 单题最多保留 80 版，避免本地存储无限增长；版本号仍连续递增 */
    if (list.length > 80) list.splice(0, list.length - 80);
    state.versions[item.id] = list;
    state.results[item.id] = rec;
    if (text) state.drafts[item.id] = text;
    state.attempts.unshift({
      id: item.id, module: item.module, title: item.title,
      score: rec.score, max: rec.max, rate: rec.rate, time: time, version: n
    });
    if (state.attempts.length > 300) state.attempts.length = 300;
    save();
    return v;
  }

  /* 清空当前作答与结果，但保留全部历史版本 */
  function clearResult(id) {
    delete state.results[id];
    save();
  }

  /* ---------- 阅读判分 ---------- */
  function readingResult(setId) { return state.reading[setId] || null; }

  function saveReading(set, res) {
    var rec = {
      id: set.id,
      answers: res.answers.slice(),
      submitted: true,
      score: res.score,
      max: res.max,
      correct: res.correct,
      total: res.total,
      rate: res.rate,
      time: Date.now()
    };
    state.reading[set.id] = rec;
    state.attempts.unshift({ id: set.id, module: 'read', title: set.title, score: rec.score, max: rec.max, rate: rec.rate, time: rec.time });
    if (state.attempts.length > 300) state.attempts.length = 300;
    save();
    return rec;
  }

  function clearReading(setId) {
    delete state.reading[setId];
    save();
  }

  /* ---------- 统计辅助 ---------- */
  function attempts() { return state.attempts.slice(); }

  function resetAll() {
    state = defaultState();
    save();
  }

  function exportState() { return JSON.parse(JSON.stringify(state)); }

  global.SDStore = {
    KEY: KEY,
    state: function () { return state; },
    save: save,
    draft: draft,
    setDraft: setDraft,
    clearDraft: clearDraft,
    result: result,
    clearResult: clearResult,
    saveResult: saveResult,
    versions: versions,
    version: version,
    latestVersion: latestVersion,
    readingResult: readingResult,
    saveReading: saveReading,
    clearReading: clearReading,
    attempts: attempts,
    resetAll: resetAll,
    exportState: exportState
  };
})(window);
