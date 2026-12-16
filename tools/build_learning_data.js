/* 生成词根串记数据 roots.js 与主题词群数据 word-topics.js
 * 用法：node tools/build_learning_data.js
 * 纯本地脚本，仅依赖项目内的 data.js / essays.js */
'use strict';

var fs = require('fs');
var path = require('path');

var ROOT = path.resolve(__dirname, '..');
global.window = global;
require(path.join(ROOT, 'assets/js/data.js'));
require(path.join(ROOT, 'assets/js/essays.js'));

var RAW = global.VOCAB_DATA || window.VOCAB_DATA;
var E = global.ESSAY_DATA || window.ESSAY_DATA;
var FIELDS = RAW.meta.fields;
var WORDS = RAW.words.map(function (row, i) {
  var o = { index: i };
  FIELDS.forEach(function (k, j) { o[k] = row[j]; });
  return o;
});

function byWord(w) { return String(w || '').toLowerCase(); }

/* ---------- 1. 词根串记 ---------- */
/* 每条：root=匹配串，name=词根含义，regex=可选自定义匹配；使用包含匹配并对常见短根做边界约束 */
var ROOT_DEFS = [
  { root: 'spect', name: '看（look）' },
  { root: 'port', name: '搬运、携带（carry）' },
  { root: 'dict', name: '说（say）' },
  { root: 'duce', name: '引导（lead）' },
  { root: 'duct', name: '引导（lead）' },
  { root: 'ject', name: '投掷（throw）' },
  { root: 'tain', name: '保持、持有（hold）' },
  { root: 'ceive', name: '拿取、接受（take）' },
  { root: 'cept', name: '拿取（take）' },
  { root: 'form', name: '形状、形成（form）' },
  { root: 'scrib', name: '写（write）' },
  { root: 'script', name: '写（write）' },
  { root: 'struct', name: '建造（build）' },
  { root: 'tract', name: '拉、拖（draw）' },
  { root: 'vers', name: '转（turn）' },
  { root: 'vert', name: '转（turn）' },
  { root: 'mit', name: '送、放（send）' },
  { root: 'miss', name: '送（send）' },
  { root: 'pos', name: '放置（place）' },
  { root: 'pon', name: '放置（place）' },
  { root: 'fer', name: '带来、携带（carry）' },
  { root: 'gress', name: '走、前进（step/go）' },
  { root: 'rupt', name: '断裂（break）' },
  { root: 'sect', name: '切（cut）' },
  { root: 'cred', name: '相信（believe）' },
  { root: 'fid', name: '信任（trust）' },
  { root: 'log', name: '说、学问（study）' },
  { root: 'graph', name: '写、图（write）' },
  { root: 'phon', name: '声音（sound）' },
  { root: 'chron', name: '时间（time）' },
  { root: 'ann', name: '年（year）' },
  { root: 'manu', name: '手（hand）' },
  { root: 'ped', name: '脚（foot）' },
  { root: 'corp', name: '身体（body）' },
  { root: 'uni', name: '一、单一（one）' },
  { root: 'bi', name: '二、双（two）' },
  { root: 'tri', name: '三（three）' },
  { root: 'multi', name: '多（many）' },
  { root: 'micro', name: '小（small）' },
  { root: 'mega', name: '大（large）' },
  { root: 'auto', name: '自我、自动（self）' },
  { root: 'bio', name: '生命（life）' },
  { root: 'geo', name: '地球、土地（earth）' },
  { root: 'astro', name: '星（star）' },
  { root: 'hydro', name: '水（water）' },
  { root: 'therm', name: '热（heat）' },
  { root: 'tele', name: '远（far）' },
  { root: 'inter', name: '在…之间（between）' },
  { root: 'trans', name: '跨越、转变（across）' },
  { root: 'circum', name: '围绕（around）' },
  { root: 'pre', name: '在…之前（before）' },
  { root: 'post', name: '在…之后（after）' },
  { root: 're', name: '再、重新（again）' },
  { root: 'sub', name: '在…下面（under）' },
  { root: 'super', name: '在…上面、超（over）' },
  { root: 'con', name: '共同、一起（together）' },
  { root: 'com', name: '共同、一起（together）' },
  { root: 'syn', name: '共同（together）' },
  { root: 'anti', name: '反对、抵抗（against）' },
  { root: 'pro', name: '向前、赞同（forward）' },
  { root: 'retro', name: '向后、回顾（backward）' },
  { root: 'in', name: '不、向内（in/not）' },
  { root: 'im', name: '不、向内（in/not）' },
  { root: 'dis', name: '分开、否定（apart/not）' },
  { root: 'mis', name: '错误（wrong）' },
  { root: 'non', name: '不、非（not）' },
  { root: 'un', name: '不、非（not）' },
  { root: 'fore', name: '在…前面（before）' },
  { root: 'vis', name: '看（see）' },
  { root: 'vid', name: '看（see）' },
  { root: 'aud', name: '听（hear）' },
  { root: 'nov', name: '新（new）' },
  { root: 'prim', name: '第一、最初（first）' },
  { root: 'terr', name: '地、陆地（earth）' },
  { root: 'vac', name: '空（empty）' },
  { root: 'ver', name: '真实（true）' },
  { root: 'jud', name: '判断（judge）' },
  { root: 'leg', name: '法律（law）' },
  { root: 'reg', name: '规则、统治（rule）' },
  { root: 'potent', name: '力量（power）' },
  { root: 'fort', name: '强（strong）' },
  { root: 'val', name: '力量、价值（strength/value）' },
  { root: 'labor', name: '劳动（work）' },
  { root: 'oper', name: '工作（work）' },
  { root: 'act', name: '做、行动（do）' },
  { root: 'fect', name: '做、造成（make）' },
  { root: 'pend', name: '挂、称量（hang/weigh）' },
  { root: 'solv', name: '松开、解决（loosen）' },
  { root: 'volv', name: '滚动（roll）' },
  { root: 'voc', name: '声音、叫（voice）' },
  { root: 'sist', name: '站立（stand）' },
  { root: 'sta', name: '站立、停止（stand）' },
  { root: 'cur', name: '跑、流动（run）' },
  { root: 'ven', name: '来（come）' },
  { root: 'fus', name: '倾倒（pour）' },
  { root: 'gen', name: '产生、种族（produce/race）' },
  { root: 'morph', name: '形态（form）' },
  { root: 'anthrop', name: '人类（human）' },
  { root: 'vit', name: '生命（life）' },
  { root: 'viv', name: '活着（alive）' },
  { root: 'mort', name: '死亡（death）' },
  { root: 'nat', name: '出生（born）' },
  { root: 'cogn', name: '知道（know）' },
  { root: 'mem', name: '记忆（memory）' },
  { root: 'path', name: '感受、疾病（feeling/disease）' },
  { root: 'phil', name: '爱（love）' },
  { root: 'soph', name: '智慧（wisdom）' },
  { root: 'tact', name: '接触（touch）' },
  { root: 'equ', name: '相等（equal）' },
  { root: 'magn', name: '大（great）' },
  { root: 'anim', name: '生命、心灵（life/mind）' },
  { root: 'man', name: '手、管理（hand/manage）' },
  { root: 'plic', name: '折叠（fold）' },
  { root: 'plex', name: '折叠（fold）' },
  { root: 'cid', name: '落下、切（fall/cut）' },
  { root: 'cis', name: '切（cut）' },
  { root: 'flu', name: '流动（flow）' },
  { root: 'ject', name: '投掷（throw）' },
  { root: 'lect', name: '选择、收集（choose/gather）' },
  { root: 'leg', name: '读、选（read/choose）' },
  { root: 'sequ', name: '跟随（follow）' },
  { root: 'secut', name: '跟随（follow）' },
  { root: 'voc', name: '叫（call）' }
];

/* 短根需要词内边界，避免 in/un/re 等前缀过度匹配 */
var SHORT_ROOTS = { re: 1, in: 1, im: 1, un: 1, non: 1, bi: 1, tri: 1, dis: 1, mis: 1, pre: 1, pro: 1, con: 1, com: 1, sub: 1, fore: 1, man: 1, act: 1, val: 1, log: 1, leg: 1, cur: 1, gen: 1, mem: 1, vit: 1, cid: 1, ver: 1, pos: 1, fer: 1, mit: 1, pos: 1, pon: 1, fid: 1, nov: 1, equ: 1, tac: 1, vis: 1, vid: 1, aud: 1, terr: 1, vac: 1, flu: 1, lect: 1 };

function matchRoot(w, root) {
  var lw = byWord(w);
  if (lw.indexOf(root) < 0) return false;
  if (SHORT_ROOTS[root]) {
    // 短根要求出现在词中且不是随意片段：长度>=5，且根在词首或前面是非元音辅音组合处
    if (lw.length < 5) return false;
    var idx = lw.indexOf(root);
    if (idx === 0) return true;
    // 允许出现在辅音后（spect 之类长根不在此分支）
    return /[^aeiou]$/.test(lw.slice(0, idx));
  }
  return true;
}

var rootGroups = [];
var seenRootNames = {};
ROOT_DEFS.forEach(function (def) {
  var key = def.root;
  if (seenRootNames[key]) return;
  seenRootNames[key] = 1;
  var ids = [];
  WORDS.forEach(function (w) {
    if (matchRoot(w.w, key)) ids.push(w.id);
  });
  // 过滤：至少 4 词，最多保留 24 词（按词频 f 排序，优先高频）
  if (ids.length < 4) return;
  ids.sort(function (a, b) {
    var wa = WORDS.filter(function (x) { return x.id === a; })[0];
    var wb = WORDS.filter(function (x) { return x.id === b; })[0];
    return (Number(wb.f) || 0) - (Number(wa.f) || 0);
  });
  if (ids.length > 24) ids.length = 24;
  rootGroups.push({ root: key, name: def.name, words: ids });
});

var rootsOut = {
  meta: { name: '词根串记', count: rootGroups.length, note: '基于词库词形按常见词根规则匹配生成；同一词可归入多个词根。' },
  roots: rootGroups
};

fs.writeFileSync(path.join(ROOT, 'assets/js/roots.js'),
  '/* 词根串记数据 · 由 tools/build_learning_data.js 自动生成，请勿手动编辑 */\n' +
  'window.ROOT_DATA = ' + JSON.stringify(rootsOut) + ';\n', 'utf8');

/* ---------- 2. 主题词群 + 作文关联词 ---------- */
/* 每个主题：用一批英文种子词匹配词库；essayTopics 用于关联同话题范文 */
var TOPIC_DEFS = [
  { key: 'education', name: '教育学习', desc: '学校、课程、学习方式与教育政策', seeds: ['educat', 'school', 'student', 'teacher', 'learn', 'study', 'course', 'class', 'academic', 'university', 'college', 'exam', 'knowledge', 'skill', 'training', 'teach', 'research', 'discipline', 'curriculum', 'degree', 'literacy'] },
  { key: 'tech', name: '科技互联网', desc: '技术、网络、人工智能与信息', seeds: ['technolog', 'computer', 'internet', 'online', 'digital', 'Artificial', 'intelligence', 'machine', 'data', 'software', 'network', 'robot', 'automat', 'innovation', 'invent', 'electronic', 'virtual', 'cyber', 'algorithm', 'device', 'smartphone', 'mobile'] },
  { key: 'environment', name: '环境环保', desc: '生态、污染、资源与可持续', seeds: ['environment', 'ecolog', 'pollut', 'carbon', 'emission', 'climate', 'global warming', 'sustainab', 'recycl', 'waste', 'resource', 'conserv', 'energy', 'green', 'species', 'habitat', 'biodiversity', 'renewable', 'emission', 'disaster'] },
  { key: 'culture', name: '文化传统', desc: '文化、传统、艺术与价值观', seeds: ['culture', 'cultural', 'tradition', 'heritage', 'custom', 'art', 'music', 'literature', 'museum', 'history', 'historical', 'civilization', 'value', 'belief', 'religion', 'festival', 'language', 'identity', 'diversity', 'folklore'] },
  { key: 'health', name: '健康生活', desc: '身体、运动、饮食与医疗', seeds: ['health', 'healthy', 'exercise', 'physical', 'sport', 'fitness', 'diet', 'nutrition', 'medical', 'medicine', 'disease', 'illness', 'doctor', 'hospital', 'sleep', 'stress', 'wellbeing', 'hygiene', 'therapy', 'mental'] },
  { key: 'society', name: '社会问题', desc: '社会结构、公平、贫富与治理', seeds: ['society', 'social', 'community', 'equality', 'inequality', 'poverty', 'wealth', 'justice', 'fair', 'law', 'policy', 'government', 'citizen', 'public', 'welfare', 'crime', 'violence', 'harmony', 'generation', 'population'] },
  { key: 'career', name: '职业发展', desc: '工作、职业、技能与成功', seeds: ['career', 'job', 'work', 'employ', 'profession', 'occupation', 'skill', 'opportunity', 'salary', 'promotion', 'management', 'leadership', 'teamwork', 'cooperat', 'competition', 'ambition', 'achievement', 'success', 'efficiency', 'productivity', 'business', 'company', 'market', 'customer', 'service', 'industry', 'finance', 'economic', 'money'] },
  { key: 'growth', name: '个人成长', desc: '品格、心态、习惯与自我提升', seeds: ['character', 'virtue', 'morality', 'honest', 'responsib', 'persever', 'determin', 'confidence', 'optimis', 'attitude', 'habit', 'self', 'discipline', 'maturity', 'wisdom', 'courage', 'patience', 'humility', 'integrity', 'goal'] },
  { key: 'emotion', name: '情感人际', desc: '情绪、家庭、友谊与沟通', seeds: ['emotion', 'feeling', 'happy', 'sad', 'anger', 'fear', 'love', 'friend', 'family', 'parent', 'child', 'relationship', 'communicat', 'empathy', 'sympathy', 'gratitude', 'loneliness', 'affection', 'respect', 'trust'] },
  { key: 'reading', name: '阅读思考', desc: '读书、写作、思维与创作', seeds: ['read', 'book', 'writing', 'write', 'think', 'thought', 'critical', 'logic', 'reason', 'imagination', 'creative', 'article', 'essay', 'author', 'novel', 'poem', 'language', 'expression', 'analyze', 'reflect'] }
];

function wordMatchesSeeds(w, seeds) {
  var lw = byWord(w.w);
  var meaning = String(w.m || '');
  return seeds.some(function (s) {
    var sl = s.toLowerCase();
    return lw.indexOf(sl) >= 0 || meaning.indexOf(s) >= 0;
  });
}

var topics = TOPIC_DEFS.map(function (def) {
  var ids = [];
  WORDS.forEach(function (w) { if (wordMatchesSeeds(w, def.seeds)) ids.push(w.id); });
  ids.sort(function (a, b) {
    var wa = WORDS.filter(function (x) { return x.id === a; })[0];
    var wb = WORDS.filter(function (x) { return x.id === b; })[0];
    return (Number(wb.f) || 0) - (Number(wa.f) || 0);
  });
  if (ids.length > 120) ids.length = 120;
  return { key: def.key, name: def.name, desc: def.desc, words: ids };
});

/* 作文关联范文：按 ESSAY_DATA 的 topic 字段把范文挂到主题关键词上 */
function essayTopicToKeys(topic) {
  var t = String(topic || '');
  var map = [
    [/教育|学习|读书|校园|效率|思维|成长|励志|规划|坚持|选择/, 'education'],
    [/科技|网络|未来|安全/, 'tech'],
    [/环保|环境|资源|出行|垃圾/, 'environment'],
    [/文化|传统|传承|自信|阅读/, 'culture'],
    [/健康|运动|心理|生活|体验/, 'health'],
    [/社会|责任|公益|孝道|亲情/, 'society'],
    [/成长|成功|人生|心态|乐观|悲观|选择|放弃|坚持/, 'growth'],
    [/人际|情感|沟通|合作|共赢/, 'emotion'],
    [/读书|阅读/, 'reading'],
    [/书信/, 'culture']
  ];
  var out = [];
  map.forEach(function (pair) { if (pair[0].test(t) && out.indexOf(pair[1]) < 0) out.push(pair[1]); });
  return out;
}

var essayByTopic = {};
(E.items || []).forEach(function (item) {
  var keys = essayTopicToKeys(item.topic);
  keys.forEach(function (k) {
    if (!essayByTopic[k]) essayByTopic[k] = [];
    essayByTopic[k].push(item.id);
  });
});
topics.forEach(function (t) { t.essays = essayByTopic[t.key] || []; });

/* 作文关联词：对每篇范文，用词库单词在英文正文/标题中做词形匹配，
 * 挑出范文中实际用到的考研/六级词，作为「这篇作文能用到的词」。 */
function essayText(item) {
  return [item.title, item.en, (item.tips || []).map(function (t) {
    return typeof t === 'string' ? t : (t.p || '');
  }).join(' ')].join(' ').toLowerCase();
}

var wordList = WORDS.filter(function (w) {
  return byWord(w.w).length >= 3 && !(w.t & 4); // 至少3字母，排除个人词
});

var writingWords = {};
(E.items || []).forEach(function (item) {
  var text = essayText(item);
  var hits = [];
  wordList.forEach(function (w) {
    var lw = byWord(w.w);
    var re = new RegExp('\\b' + lw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\w*\\b', 'i');
    if (re.test(text)) hits.push({ id: w.id, f: Number(w.f) || 0, w: w.w });
  });
  hits.sort(function (a, b) { return b.f - a.f; });
  if (hits.length > 20) hits.length = 20;
  writingWords[item.id] = hits.map(function (h) { return h.id; });
});

var topicsOut = {
  meta: { name: '主题词群 + 作文关联词', count: topics.length, note: '按主题聚合词库单词，并关联同话题范文；用于写作素材积累。' },
  topics: topics,
  writingWords: writingWords
};

fs.writeFileSync(path.join(ROOT, 'assets/js/word-topics.js'),
  '/* 主题词群数据 · 由 tools/build_learning_data.js 自动生成，请勿手动编辑 */\n' +
  'window.TOPIC_DATA = ' + JSON.stringify(topicsOut) + ';\n', 'utf8');

console.log('roots:', rootGroups.length, 'groups');
rootGroups.slice(0, 8).forEach(function (g) { console.log('  ' + g.root + '(' + g.name + '): ' + g.words.length); });
console.log('topics:', topics.length);
topics.forEach(function (t) { console.log('  ' + t.name + ': ' + t.words.length + ' words, ' + t.essays.length + ' essays'); });
console.log('writingWords essays:', Object.keys(writingWords).length, 'sample:', JSON.stringify(writingWords['cet6-01']));
