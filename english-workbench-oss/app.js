/* ================= English Atelier · 听说工作台 =================
   数据全部存 localStorage，键 englishAtelier。
   档案格式：GPT 每日英语学习记录 Markdown（见 Day1-学习档案原文.md）
   ================================================================= */

const KEY = 'englishAtelier';
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const br = s => esc(s).replace(/\n/g, '<br>');

/* ---------- 日期工具（UTC 锚点，避免时区差一天） ---------- */
function todayStr() {
  const d = new Date();
  return new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())).toISOString().slice(0, 10);
}
const TODAY = todayStr();
const dateAdd = (n, from = TODAY) => new Date(new Date(from + 'T00:00:00Z').getTime() + n * 864e5).toISOString().slice(0, 10);
const dayDiff = (a, b) => Math.round((new Date(a + 'T00:00:00Z') - new Date(b + 'T00:00:00Z')) / 864e5);

/* ---------- 今日内容库（来源真实可核实，见 README / Obsidian 笔记） ----------
   B2 听力：British Council LearnEnglish 官方 B2 listening 单集 + BBC 6 Minute English（官方 Intermediate）
   雅思话题：IELTS Speaking Part 1 / 2 / 3 常见话题范围                                   */
const B2_LISTENING = [
  { title: 'A business interview', source: 'British Council LearnEnglish · B2 listening', url: 'https://learnenglish.britishcouncil.org/free-resources/listening/b2/business-interview', level: 'B2', type: '职场 · 面试', points: ['听懂面试官的提问与候选人的回答', '关注候选人如何举例说明过往经历', '积累职场面试高频表达'] },
  { title: 'A design presentation', source: 'British Council LearnEnglish · B2 listening', url: 'https://learnenglish.britishcouncil.org/free-resources/listening/b2/design-presentation', level: 'B2', type: '职场 · 产品演示', points: ['抓住产品介绍的结构：问题—方案—优势', '记录 presenter 说服听众用的措辞', '试着用英语复述这个设计 solves what problem'] },
  { title: 'A digital detox podcast', source: 'British Council LearnEnglish · B2 listening', url: 'https://learnenglish.britishcouncil.org/free-resources/listening/b2/digital-detox-podcast', level: 'B2', type: '生活 · 播客', points: ['听懂播客对 digital detox 的观点', '记录支持/反对的两类理由', '和 GPT 聊聊你的屏幕时间'] },
  { title: 'A lecture about an experiment', source: 'British Council LearnEnglish · B2 listening', url: 'https://learnenglish.britishcouncil.org/free-resources/listening/b2/lecture-about-experiment', level: 'B2', type: '学术 · 讲座', points: ['听懂实验目的、步骤与结论', '关注表示因果和对比的连接词', '用英语说清这个实验说明了什么'] },
  { title: 'A talk about motivation', source: 'British Council LearnEnglish · B2 listening', url: 'https://learnenglish.britishcouncil.org/free-resources/listening/b2/talk-about-motivation', level: 'B2', type: '职场 · 演讲', points: ['抓住演讲者关于动力的核心论点', '记录他/她用的例子', '复述一次你被激励的经历'] },
  { title: 'Business news', source: 'British Council LearnEnglish · B2 listening', url: 'https://learnenglish.britishcouncil.org/free-resources/listening/b2/business-news', level: 'B2', type: '新闻 · 商业', points: ['听懂新闻的 5W：谁、什么事、何时、何地、为何', '记录关键数字与趋势词', '用一句话概括这则新闻'] },
  { title: 'Creating a study group', source: 'British Council LearnEnglish · B2 listening', url: 'https://learnenglish.britishcouncil.org/free-resources/listening/b2/creating-study-group', level: 'B2', type: '日常 · 对话', points: ['听懂几个人如何商量安排', '关注提建议的句型：Why don’t we… / Let’s…', '和 GPT 组一个英语学习小组对话'] },
  { title: 'Film reviews', source: 'British Council LearnEnglish · B2 listening', url: 'https://learnenglish.britishcouncil.org/free-resources/listening/b2/film-reviews', level: 'B2', type: '生活 · 影评', points: ['听懂评论者的态度：推荐还是不推荐', '记录评价类形容词', '用英语推荐一部你最近看的片子'] },
  { title: 'Getting advice', source: 'British Council LearnEnglish · B2 listening', url: 'https://learnenglish.britishcouncil.org/free-resources/listening/b2/getting-advice', level: 'B2', type: '日常 · 对话', points: ['听懂问题与对方给的建议', '记录 should / might want to 等建议句型', '用英语给 GPT 提一个建议'] },
  { title: 'Joining a gym', source: 'British Council LearnEnglish · B2 listening', url: 'https://learnenglish.britishcouncil.org/free-resources/listening/b2/joining-gym', level: 'B2', type: '生活 · 服务对话', points: ['听懂会员方案与价格的比较', '记录询问与比较的句型', '模拟一次办卡咨询'] },
  { title: 'Office party planning', source: 'British Council LearnEnglish · B2 listening', url: 'https://learnenglish.britishcouncil.org/free-resources/listening/b2/office-party-planning', level: 'B2', type: '职场 · 筹备', points: ['听懂聚会筹备的分工与时间安排', '记录表示打算的句型', '用英语说你怎么筹备一次活动'] },
  { title: 'Talking about rumours', source: 'British Council LearnEnglish · B2 listening', url: 'https://learnenglish.britishcouncil.org/free-resources/listening/b2/talking-about-rumours', level: 'B2', type: '职场 · 人际', points: ['听懂两个人如何谈论同事传闻', '记录表达不确定性的说法', '复述时试着保持客观语气'] },
  { title: '6 Minute English · 最新一期', source: 'BBC Learning English · Intermediate（B1–B2）', url: 'https://www.bbc.co.uk/learningenglish/english/features/6-minute-english', level: 'B2', type: '新闻 · 话题讨论', points: ['每周围绕一个真实话题，6 分钟音频+文字稿', '先看 Questions 猜答案，再听', '记录本期 Vocabulary 并用在复述里'] }
];
function daySeed(str) { let h = 0; for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0; return Math.abs(h); }
function todayListening() { const off = Number(sessionStorage.getItem('listenOff') || 0); return B2_LISTENING[(daySeed(TODAY + '|L') + off) % B2_LISTENING.length]; }
function todayIelts() { const off = Number(sessionStorage.getItem('topicIdx') || 0); return IELTS_TOPICS[(daySeed(TODAY + '|T') + off) % IELTS_TOPICS.length]; }

/* ---------- 数据层 ---------- */
let db;
function blank() { return { sessions: [], wrong: [], reviewLog: [], retells: {}, favs: {}, growthEvents: [], settings: { gptUrl: '', level: 'B2' }, topicsDone: {}, reinforce: [] }; }
try { db = JSON.parse(localStorage[KEY] || 'null') || blank(); } catch (e) { db = blank(); }
db.sessions ||= []; db.wrong ||= []; db.reviewLog ||= []; db.retells ||= {}; db.settings ||= { gptUrl: '', level: 'B2' };
db.skills ||= {};   /* 成长技能树：按技能累计点亮分值 */
db.warmupLog ||= [];  /* 今日口语预热完成记录：只记真实点击，不计入成长树分值 */
db.grammarNotes ||= [];   /* 英语语法学习：按天一条轻量概要（主题 + 包含点 + 练习形式） */
db.moduleLog ||= [];      /* 日历模块补记：{date, id}，手动标记当天学了哪几个今日任务模块 */
db.taskFold ||= {};       /* 今日任务卡折叠状态：{模块id: true=收起}，用户自己控制、刷新后仍保留 */
db.noteMarks ||= {};      /* 学习笔记马克笔高亮：{记录key: 颜色id}，用户自己涂、刷新后仍保留，随导出导入带走 */
db.favs ||= {}; /* 我的收藏：{收藏key: 快照}，复习卡右上角收藏，收藏页集中查看；快照避免原句变动后收藏丢失 */
db.growthEvents ||= [];   /* 成长树新芽：每日学习报告导入时自动识别的「新学的东西」{date, skill, text, from}，只增不减、可追溯 */
db.__dailyInjected ||= [];/* 已注入过「次日复习」的日期，防重复 */
db.topicsDone ||= {};    /* 书本话题完成：{ '1-1-1': {date, label}, ... }，学完一个话题点亮成长树叶子 */
db.reinforce ||= [];     /* 补强点池：AI 发现的语法/框架弱点 {id, date, title, detail, practice, done}，自动排入后续每日练习 */
db.paperMemos ||= {};    /* 章节便签自由随手记：{ topicKey: { text, updatedAt } }，用户随时编辑并保存 */
db.deletedSceneNotes ||= []; /* 用户手动删除的场景便签 ID，防止刷新时 injectDaily 重新注入 */
db.stickyDocs ||= {};        /* 章节整体便签文本：{ topicKey: { text, updatedAt } } */
db.stickyColors ||= {};      /* 章节便签配色：{ topicKey: 'yellow'|'blue'|'green'|'pink'|'purple' } */

/* 注入 2026-12-05 中译英专项：9 道错题，due=次日（12-06）才出现在复习区。
   用标记保证只注入一次，不覆盖用户之后的评分/复盘。 */
function injectDay2() {
  if (!window.__DAY2__ || db.__day2_1205) return;
  const d = window.__DAY2__;
  (d.wrong || []).forEach(x => {
    const key = 'd1205|' + (x.title || '').replace(/\s+/g, '');
    if (db.wrong.some(w => w.key === key)) return;
    db.wrong.push({
      key, title: x.title || '', hint: x.hint || '', mine: x.mine || '',
      corrected: x.corrected || '', explain: x.explain || '', type: x.type || '',
      skill: x.skill || '', count: 1, first: d.date, last: d.date,
      due: d.due, step: 0, source: 'd1205'
    });
  });
  db.__day2_1205 = true;
  save();
}
/* 注入 2026-12-05 第二批「口语复述 8 句 × 两轮」：due=12-06 才进复习区。
   skill 留空——Obsidian 笔记 8.5 明示技能映射只是未核验的候选、不作为已掌握结论，
   因此本批不点亮成长树；用户确认映射后再决定是否补。独立标记，不覆盖已有评分。 */
function injectDay2Oral() {
  if (!window.__DAY2_ORAL__ || db.__day2_oral_1205) return;
  const d = window.__DAY2_ORAL__;
  (d.oral || []).forEach(o => {
    const key = 'd1205oral|' + o.id;
    if (db.wrong.some(w => w.key === key)) return;
    db.wrong.push({
      key, title: o.title || '', hint: o.hint || '', mine: o.mine || '',
      corrected: o.source || '', explain: o.fixes || '',
      type: '口语复述 · 第 ' + o.id + ' 题', skill: '',
      count: 1, first: d.date, last: d.date, due: d.due, step: 0,
      source: 'd1205oral', oralId: o.id
    });
  });
  db.__day2_oral_1205 = true;
  save();
}
/* 注入「每日语法学习概要」+「线下练习 → 第二天进复习」（数据来自 dailyGrammar.js）。
   - notes 按 date 去重合并，不覆盖用户手动改过的概要。
   - reviews 每个日期只注入一次，due 自动算成 date + 1 天；复习卡沿用主动回忆口径
     （中文常显、英文答案默认折叠），不覆盖用户之后的评分。 */
function injectDaily() {
  const D = window.__DAILY__;
  if (!D) return;
  /* 2026-12-21 重置：用户要求从《英语会话8000句》第 1 个话题（1-1-1 该起床了）从头开始学，
     不再保留侧场对话对应点亮的旧叶子，并让 SIDE-1221-SKINCARE 重新注入完整全量复习清单（单词+句型+易错点）。 */
  if (!db.__resetTopics20261221) {
    db.topicsDone = {};
    db.__dailyInjected = (db.__dailyInjected || []).filter(k => !String(k).startsWith('topic|') && k !== 'SIDE-1221-SKINCARE');
    db.wrong = (db.wrong || []).filter(w => !String(w.key || '').startsWith('daily|SIDE-1221-SKINCARE|'));
    try { sessionStorage.removeItem('topicManualKey'); } catch (e) {}
    db.__resetTopics20261221 = true;
  }
  (D.notes || []).forEach(n => {
    if (!n || !n.date || db.grammarNotes.some(x => x.date === n.date)) return;
    db.grammarNotes.push({
      date: n.date, topic: n.topic || '', points: n.points || [],
      practice: n.practice || '', source: n.source || '', from: 'file'
    });
  });
  (D.reviews || []).forEach(r => {
    /* 去重令牌：同一天可能有多批线下内容，有 key 的按 key 去重，没有的仍按日期（兼容旧数据） */
    if (!r || !r.date) return;
    const tok = r.key || r.date;
    if (db.__dailyInjected.includes(tok)) return;
    const due = dateAdd(1, r.date);
    (r.items || []).forEach((it, i) => {
      if (!it || !it.title) return;
      const key = 'daily|' + tok + '|' + i;
      if (db.wrong.some(w => w.key === key)) return;
      db.wrong.push({
        key, title: it.title,
        hint: it.hint || '看中文先在心里翻一遍，再点答案核对',
        mine: it.mine || '', corrected: it.corrected || '', explain: it.explain || '',
        type: it.type || '线下练习 · 中译英', skill: it.skill || '',
        count: 1, first: r.date, last: r.date, due, step: 0, source: 'daily'
      });
    });
    db.__dailyInjected.push(tok);
  });
  /* 书本话题点亮（数据来自 dailyGrammar.js 的 topics）：线下真实学过的话题，按日期补记到 db.topicsDone，
     让成长树叶子点亮。只认明确写了 date + key 的条目；已存在的 key 不覆盖（用户自己点过的不动）。 */
  (D.topics || []).forEach(t => {
    if (!t || !t.date || !t.key) return;
    const tok = 'topic|' + t.key;
    if (db.__dailyInjected.includes(tok)) return;
    db.topicsDone ||= {};
    if (!db.topicsDone[t.key]) {
      db.topicsDone[t.key] = { date: t.date, label: t.label || '', note: t.note || '', from: 'file' };
    }
    db.__dailyInjected.push(tok);
  });
  /* 场景便签（来自 dailyGrammar.js 的 sceneNotes）：贴在学习笔记对应章节右侧便利贴上 */
  (D.sceneNotes || []).forEach(n => {
    if (!n || !n.id || !n.topicKey) return;
    db.sceneNotes ||= [];
    db.deletedSceneNotes ||= [];
    if (db.deletedSceneNotes.includes(n.id)) return;
    if (db.sceneNotes.some(x => x.id === n.id)) return;
    db.sceneNotes.push({
      id: n.id, topicKey: n.topicKey, date: n.date || TODAY,
      title: n.title || '', type: n.type || '',
      mine: n.mine || '', corrected: n.corrected || '', explain: n.explain || ''
    });
  });
  save();
}

/* 今日任务模块清单 —— 日历按「今天学了哪几个模块」汇总，与首页卡片一一对应。
   2026-12-05 起下线「 雅思口语话题」：与「今日口语预热 · 按主题」重复。
   2026-12-08 起「今日听力材料」与「听力复述」合并为一块「今日听力」（材料 + 复述两段），
   打卡与日历都按 listen 一块计；旧的 retell 记录由 migrateModules() 归并。 */
/* short：日历格子里直接展示用的短名，鼠标悬停 title 仍给全称 */
const TASK_MODULES = [
  { id: 'study', emoji: '', color: '#dcefd8', short: '场景训练', name: '每日英语 · 场景训练', how: '完成当日话题或导入学习报告自动记上'},
  { id: 'listen', emoji: '', color: '#fbeabd', short: '听力', name: '今日听力 · 材料与复述', how: '当天有听力档案或复述记录自动记上'},
  { id: 'review', emoji: '', color: '#f9e1dd', short: '复习', name: '错误复习 · 错句本', how: '当天有复习评分自动记上'}
];
/* 2026-12-10：语法学习与句子生成合并为一块 study——两份资料拼成同一份提示词，
   一次发给同一个 AI 连着练。旧的 grammar / sentence 打卡归属迁移到 study，历史不丢。 */
/* 旧数据迁移：上一版「听力复述」是独立模块 retell，现并入 listen。
   - 手动打卡记录 retell → listen（同一块，合并去重）
   - 折叠状态 taskFold.retell → taskFold.listen
   只改归属，不删任何学习数据。 */
function migrateModules() {
  let changed = false;
  if ((db.moduleLog || []).some(m => m.id === 'retell')) {
    const seen = new Set();
    db.moduleLog = db.moduleLog.filter(m => {
      if (m.id !== 'retell') { seen.add(m.date + '|' + m.id); return true; }
      const k = m.date + '|listen';
      if (seen.has(k)) { changed = true; return false; }   /* 与已有 listen 重复，丢弃这条 */
      seen.add(k); m.id = 'listen'; changed = true; return true;
    });
  }
  if (db.taskFold && db.taskFold.retell !== undefined) {
    db.taskFold.listen = !!(db.taskFold.listen || db.taskFold.retell);
    delete db.taskFold.retell;
    changed = true;
  }
  /* 2026-12-10：grammar / sentence 两块合并为 study。
     同日若两条都打卡，合并成一条即可（同日去重）；折叠状态任一收起则整块收起。 */
  if ((db.moduleLog || []).some(m => m.id === 'grammar' || m.id === 'sentence')) {
    const seen = new Set();
    db.moduleLog = db.moduleLog.filter(m => {
      if (m.id !== 'grammar' && m.id !== 'sentence') { seen.add(m.date + '|' + m.id); return true; }
      const k = m.date + '|study';
      if (seen.has(k)) { changed = true; return false; }
      seen.add(k); m.id = 'study'; changed = true; return true;
    });
  }
  if (db.taskFold && (db.taskFold.grammar !== undefined || db.taskFold.sentence !== undefined)) {
    db.taskFold.study = !!(db.taskFold.study || db.taskFold.grammar || db.taskFold.sentence);
    delete db.taskFold.grammar; delete db.taskFold.sentence;
    changed = true;
  }
  if (changed) save();
}
/* 自动判定：只认本机真实记录，不虚报「学过」 */
function dayModulesAuto(ds) {
  const set = new Set();
  if ((db.warmupLog || []).some(r => r.date === ds)) set.add('study');
  /* 联合学习块：语法概要 / 当天错句 / 句子营当天报告，任一真实记录都算这块已学 */
  if ((db.grammarNotes || []).some(n => n.date === ds) ||
      (db.wrong || []).some(w => w.first === ds) ||
      (window.__SENTENCE_CAMP__ && (window.__SENTENCE_CAMP__.reports || []).some(r => r && (r.date === ds || r.planDate === ds)))) set.add('study');
  /* 今日听力 = 有听力档案 或 当天填了复述（同一块，两个来源都算） */
  if ((db.sessions || []).some(s => s.date === ds)) set.add('listen');
  const R = (db.retells || {})[ds];
  if (R && (R.mine || (R.corrections || []).length || R.reSaid || (R.patterns || []).length)) set.add('listen');
  if ((db.reviewLog || []).some(r => r.date === ds)) set.add('review');
  return TASK_MODULES.filter(m => set.has(m.id));
}
/* 当天模块 = 自动判定 ∪ 手动补记 */
function dayModules(ds) {
  const ids = new Set(dayModulesAuto(ds).map(m => m.id));
  (db.moduleLog || []).filter(m => m.date === ds).forEach(m => {
    if (TASK_MODULES.some(x => x.id === m.id)) ids.add(m.id);
  });
  return TASK_MODULES.filter(m => ids.has(m.id));
}
function toggleModule(ds, id) {
  if (!TASK_MODULES.some(m => m.id === id)) return;
  if (dayModulesAuto(ds).some(m =>m.id === id)) { toast('这块当天已有真实记录，自动记上了 '); return; }
  const i = db.moduleLog.findIndex(m => m.date === ds && m.id === id);
  if (i >= 0) db.moduleLog.splice(i, 1); else db.moduleLog.push({ date: ds, id: id, at: new Date().toISOString() });
  /* 模块现在直接画在格子上，补记后必须重渲染日历，格子才会即时更新 */
  save(); calendarPage(); dayDetail(ds); toast(i >= 0 ? '已取消补记': '已记上这一块 ');
}

/* ==================================================================
   今日任务卡手动「已完成」打卡（用户 2026-12-07 要求）
   - 每张任务卡标题栏放一个可点、可取消的勾选按钮：没上传数据也能自己打勾证明今天做了。
   - 与日历共用 db.moduleLog（当天模块的手动补记），一处打卡，首页卡片与日历格子同步。
   - 已有本机真实记录的模块自动算完成，不提供取消（真实数据不删）。
   ================================================================== */
function taskDoneAuto(id) { return dayModulesAuto(TODAY).some(m => m.id === id); }
function isTaskDone(id) { return dayModules(TODAY).some(m => m.id === id); }
function toggleTaskDone(id) {
  if (!TASK_MODULES.some(m => m.id === id)) return;
  if (taskDoneAuto(id)) { toast('这块已有真实记录，自动算完成 '); return; }
  const i = db.moduleLog.findIndex(m => m.date === TODAY && m.id === id);
  if (i >= 0) db.moduleLog.splice(i, 1);
  else db.moduleLog.push({ date: TODAY, id: id, at: new Date().toISOString(), manual: true });
  save(); applyTaskDone(); refreshDayBadges();
  toast(i >= 0 ? '已取消完成打卡': '今日已完成 ');
}
/* 打卡后即时刷新首页的天数数字，不整页重渲染（保留折叠状态与滚动位置） */
function refreshDayBadges() {
  const n = learnDaySet().size, s = calcStreak();
  const set = (id, txt) => { const el = document.getElementById(id); if (el) el.textContent = txt; };
  set('heroDayNo', String(n));
  set('statStreak', s + ' 天');
  set('heroStreak', '连续 ' + s + ' 天');
  set('topStreak', String(s));
  set('topDays', String(n));
  const eb = document.getElementById('heroEyebrow');
  if (eb) eb.textContent = 'DAY ' + n + ' · ' + (db.settings.level || 'A2') + ' · 目标 C1';
}
/* render() 首页生成后调用；幂等，重复调用不会重复插入按钮 */
function applyTaskDone() {
  document.querySelectorAll('#content .task[data-task]').forEach(card => {
    const id = card.getAttribute('data-task');
    if (!TASK_MODULES.some(m => m.id === id)) return;
    const th = card.querySelector('.th');
    if (!th) return;
    let btn = th.querySelector('.tk-done');
    if (!btn) {
      btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tk-done';
      btn.onclick = e => { e.stopPropagation(); toggleTaskDone(id); };
      th.insertBefore(btn, th.querySelector('.tk-fold') || null);  /* 放在折叠箭头前 */
    }
    const done = isTaskDone(id);
    btn.classList.toggle('done', done);
    btn.textContent = done ? '已完成' : '完成';
    btn.title = done ? '点一下取消完成打卡' : '点一下打卡：今天完成了';
    btn.setAttribute('aria-pressed', done ? 'true' : 'false');
  });
  updateTaskTools();
}

/* ==================================================================
   今日任务卡折叠（用户 2026-12-05 要求：每个任务都可以折叠）
   - 5 张卡的 data-task 与 TASK_MODULES 的 id 一一对应，不另立一套编号。
   - 点标题栏任意处或右侧小箭头都能收起 / 展开；小箭头阻止冒泡，避免一次点击切两下。
   - 只切换 DOM class、不整页重渲染，页面滚动位置不会跳。
   - 折叠状态存 db.taskFold，刷新 / 切页后仍保留；另给「全部展开 / 全部折叠」
     一键恢复，避免全部收起后找不到内容。状态只影响显示，不删任何学习数据。
   ================================================================== */
function isTaskFolded(id) { return !!(db.taskFold || {})[id]; }
function toggleTaskFold(id) {
  if (!TASK_MODULES.some(m => m.id === id)) return;
  db.taskFold ||= {};
  db.taskFold[id] = !db.taskFold[id];
  save();
  applyTaskFolds();       /* 只改 class / 文案，不重渲染 */
  updateTaskTools();
}
function setAllTaskFolds(folded) {
  db.taskFold ||= {};
  TASK_MODULES.forEach(m => { db.taskFold[m.id] = !!folded; });
  save(); applyTaskFolds(); updateTaskTools();
  toast(folded ? '已收起全部任务 · 点「全部展开」可恢复': '已展开全部任务 ');
}
function updateTaskTools() {
  const el = document.querySelector('#taskToolsCnt');
  if (el) {
    const n = TASK_MODULES.filter(m => isTaskFolded(m.id)).length;
    el.textContent = n ? `已收起 ${n} / ${TASK_MODULES.length} 块` : `全部 ${TASK_MODULES.length} 块已展开`;
  }
  const d = document.querySelector('#taskDoneCnt');
  if (d) d.textContent = `${TASK_MODULES.filter(m => isTaskDone(m.id)).length} / ${TASK_MODULES.length} 已完成`;
}
/* 由 render() 在页面生成后调用；重复调用不会重复插入按钮 */
function applyTaskFolds() {
  document.querySelectorAll('#content .task[data-task]').forEach(card => {
    const id = card.getAttribute('data-task');
    if (id === 'listen' || !TASK_MODULES.some(m => m.id === id)) return;
    const th = card.querySelector('.th');
    if (!th) return;
    const folded = isTaskFolded(id);
    card.classList.toggle('folded', folded);
    th.classList.add('clickable');
    th.setAttribute('role', 'button');
    th.setAttribute('tabindex', '0');
    th.setAttribute('aria-expanded', folded ? 'false' : 'true');
    th.setAttribute('title', folded ? '点一下展开这一块' : '点一下收起这一块');
    th.onclick = () => toggleTaskFold(id);
    th.onkeydown = e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleTaskFold(id); }
    };
    let btn = th.querySelector('.tk-fold');
    if (!btn) {
      btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tk-fold';
      btn.onclick = e => { e.stopPropagation(); toggleTaskFold(id); };
      th.appendChild(btn);
    }
    btn.textContent = folded ? '▸' : '▾';
    btn.setAttribute('aria-label', (folded ? '展开' : '收起') + '这个任务');
    btn.title = folded ? '展开这一块' : '收起这一块';
  });
}
function taskToolsHtml() {
  const doneN = TASK_MODULES.filter(m => isTaskDone(m.id)).length;
  return `<div class="task-tools">
    <span class="tt-done" id="taskDoneCnt">${doneN} / ${TASK_MODULES.length} 已完成</span>
    <span class="tt-cnt" id="taskToolsCnt"></span>
    <button class="btn ghost sm" onclick="setAllTaskFolds(false)">⤢ 全部展开</button>
    <button class="btn ghost sm" onclick="setAllTaskFolds(true)">⤡ 全部折叠</button>
  </div>`;
}
if (db.settings.level === 'A2') db.settings.level = 'B2';  /* 旧数据迁移：听力材料已全面升到 B2 */
function save() { localStorage[KEY] = JSON.stringify(db); }
function hash(s) { let h = 0; for (let i = 0; i < s.length; i++) { h = ((h << 5) - h + s.charCodeAt(i)) | 0; } return String(h); }

/* ---------- Markdown 解析 ---------- */
function sections(md) {
  const out = {};
  let cur = null, buf = [];
  /* 只按二级标题分节；三级标题（错误 N / 练习 N / 重点 N）留在节内自行切分 */
  md.split('\n').forEach(line => {
    const m = line.match(/^##\s+(?!#)(.+?)\s*$/);
    if (m) {
      if (cur) out[cur] = buf.join('\n');
      cur = m[1].trim(); buf = [];
    } else if (cur) buf.push(line);
  });
  if (cur) out[cur] = buf.join('\n');
  return out;
}
/* 取「- 键：值」或「**键：** 值」——冒号可在星号内，值可在同一行或下一非空行 */
function keyValue(sec, keys, mode) {
  if (!sec) return '';
  const lines = sec.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i].trim();
    const isBold = /^\*\*[^*]+\*{2}/.test(raw);
    if (mode === 'bold' && !isBold) continue;
    if (mode === null && isBold) continue; /* findKey 只取非加粗的元数据行 */
    /* 去掉列表符号与星号，再按冒号切开 */
    const clean = raw.replace(/^[-*]\s*/, '').replace(/\*\*/g, '').trim();
    const ci = clean.indexOf('：') >= 0 ? clean.indexOf('：') : clean.indexOf(':');
    if (ci < 0) continue;
    const k = clean.slice(0, ci).trim();
    if (!keys.some(x => k.includes(x))) continue;
    const inline = clean.slice(ci + 1).trim();
    if (inline) return inline.replace(/\*\*/g, '').trim();
    /* 值在下一行：先跳过空行，再取连续非空行（支持键值间有空行） */
    const vals = [];
    let started = false;
    for (let j = i + 1; j < lines.length; j++) {
      const t = lines[j].trim();
      if (!t) { if (started) break; continue; }  /* 前导空行跳过 */
      if (/^#{2,4}\s/.test(t)) break;
      if (/^\*\*[^*]+\*{2}/.test(t)) break;      /* 遇到下一个加粗键停止 */
      if (/^-\s*[^*]/.test(t) && started) break; /* 遇到新列表项停止 */
      vals.push(lines[j]); started = true;
    }
    return vals.join('\n').trim().replace(/\*\*/g, '');
  }
  return '';
}
function findKey(sec, ...keys) { return keyValue(sec, keys, null); }
function labeled(sec, ...keys) { return keyValue(sec, keys, 'bold'); }
function quotes(sec) {
  if (!sec) return '';
  return sec.split('\n').filter(l => /^>\s?/.test(l)).map(l => l.replace(/^>\s?/, '')).filter(l => l.trim()).join('\n');
}
function tableRows(sec) {
  if (!sec) return [];
  const rows = [];
  sec.split('\n').forEach(line => {
    if (!/^\|/.test(line)) return;
    const cells = line.split('|').slice(1, -1).map(c => c.trim());
    if (cells.every(c => /^[-:]+$/.test(c))) return;
    rows.push(cells);
  });
  return rows;
}
function numbered(sec) {
  if (!sec) return [];
  return sec.split('\n').map(l => l.replace(/^\s*\d+[.、)]\s*/, '')).filter(l => l.trim() && !/^[-*|>]/.test(l));
}

function parse(md) {
  const S = sections(md);
  const pick = (...names) => {
    for (const n of Object.keys(S)) if (names.some(x => n.includes(x))) return S[n];
    return '';
  };
  const basic = pick('基本信息');
  const listenSec = pick('听力材料');
  const retellSec = pick('听后复述', '复述');
  const errSec = pick('语法纠错', '语法错误');
  const redoSec = pick('我的重新表达', '重新表达');
  const talkSec = pick('自由对话', '随机话题', '口语');
  const expSec = pick('实用表达');
  const grammarSec = pick('需要复习的语法');
  const summarySec = pick('表现总结');
  const nextSec = pick('下一次学习建议');

  const date = findKey(basic, '日期') || (md.match(/20\d{2}-\d{2}-\d{2}/) || [])[0] || TODAY;
  const retellRaw = labeled(retellSec, '第一次复述') || quotes(retellSec);

  /* 逐条纠错：### 错误 N：中文标题 */
  const corrections = [];
  const errBlocks = errSec.split(/^#{3,4}\s+(?:错误|Error)\s*\d+/m).slice(1);
  errBlocks.forEach(block => {
    const head = (block.match(/^[：:]\s*(.+)/m) || [])[1] || '';
    const mine = labeled(block, '我的原句', '原句') || quotes(block);
    const corrected = labeled(block, 'Corrected', '正确', '纠正');
    const explain = labeled(block, '中文解释', '解释');
    const type = labeled(block, '错误类型', '类型');
    if (mine || corrected) corrections.push({ title: head.trim(), mine, corrected, explain, type });
  });

  /* 重新表达：练习一/二 */
  const redos = [];
  redoSec.split(/^#{3,4}\s+(?:练习|Practice)/m).slice(1).forEach(block => {
    const title = (block.match(/^[一二三四五六七八九十\d]+[：:.、]?\s*(.+)/m) || [])[1] || '';
    redos.push({
      title: title.trim(),
      first: labeled(block, '第一次重新表达'),
      second: labeled(block, '第二次重新表达'),
      target: labeled(block, '目标表达'),
      progress: numbered(labeled(block, '进步记录')).map(s => s.replace(/^[-*]\s*/, ''))
    });
  });

  /* 实用表达表格 */
  const expRows = tableRows(expSec).map(r => ({ en: r[0] || '', zh: r[1] || '', scene: r[2] || '' }))
    .filter(r => r.en && !/英文表达/.test(r.en));

  /* 复习语法：### 重点 N */
  const reviewGrammar = [];
  grammarSec.split(/^#{3,4}\s+/m).slice(1).forEach(block => {
    const title = (block.match(/^([^\n]+)/) || [])[1] || '';
    const lines = block.split('\n').slice(1).map(l => l.replace(/^\s*[-*]\s*/, '')).filter(l => l.trim());
    if (title) reviewGrammar.push({ title: title.replace(/^重点[一二三四五六七八九十\d]+[：:]\s*/, ''), lines });
  });

  /* 重复错误表与表现总结：都在「表现总结」节内的三级标题下 */
  const subSection = (sec, name) => {
    if (!sec) return '';
    const parts = sec.split(/^#{3,4}\s+/m);
    const hit = parts.find(p => p.startsWith(name));
    return hit ? hit.slice(name.length) : '';
  };
  const repeatRows = tableRows(subSection(summarySec, '重复错误追踪')).map(r => ({ issue: r[0], now: r[1], status: r[2] }))
    .filter(r => r.issue && !/语法问题/.test(r.issue));
  const good = numbered(subSection(summarySec, '做得好的地方')).map(s => s.replace(/^\d+[.、)]\s*/, ''));
  const improve = numbered(subSection(summarySec, '最需要改进的地方')).map(s => s.replace(/^\d+[.、)]\s*/, ''));

  /* 自由对话 / 随机话题 */
  const freeTalk = talkSec.trim();

  return {
    date,
    stage: findKey(basic, '学习阶段') || '',
    topic: findKey(basic, '今日主题', '主题') || '',
    level: findKey(basic, '材料标注难度', '难度') || db.settings.level,
    focus: findKey(basic, '学习重点'),
    goal: findKey(basic, '训练目标'),
    listening: {
      title: findKey(listenSec, '材料标题', '标题'),
      source: findKey(listenSec, '来源'),
      url: findKey(listenSec, '原始链接', '链接'),
      level: findKey(listenSec, '难度'),
      points: numbered(findKey(listenSec, '主要内容')).map(s => s.replace(/^\d+\.\s*/, ''))
    },
    retell: retellRaw,
    corrections,
    redos,
    expressions: expRows.map(r => r.en),
    expressionRows: expRows,
    reviewGrammar,
    repeatRows,
    freeTalk,
    good,
    improve,
    next: nextSec.trim(),
    raw: md
  };
}

/* ---------- 错句库（记忆曲线） ---------- */
const STEPS = [1, 3, 7, 14, 30];
function upsertWrong(x) {
  const key = (x.mine || x.title || '').toLowerCase().replace(/\s+/g, '').slice(0, 60);
  if (!key) return;
  const old = db.wrong.find(w => w.key === key);
  if (old) {
    old.count++;
    old.last = x.date;
    old.corrected = x.corrected || old.corrected;
    old.explain = x.explain || old.explain;
    old.type = x.type || old.type;
    old.title = x.title || old.title;
  } else {
    db.wrong.push({ key, title: x.title || '', mine: x.mine || '', corrected: x.corrected || '', explain: x.explain || '', type: x.type || '', count: 1, first: x.date, last: x.date, due: x.date, step: 0 });
  }
}
function rebuildWrong() {
  const old = {};
  db.wrong.forEach(w => old[w.key] = w);
  const next = [];
  db.sessions.forEach(s => (s.corrections || []).forEach(c => {
    const key = (c.mine || c.title || '').toLowerCase().replace(/\s+/g, '').slice(0, 60);
    if (!key || next.some(w => w.key === key)) return;
    const o = old[key];
    next.push(o ? { ...o, title: c.title || o.title, mine: c.mine || o.mine, corrected: c.corrected || o.corrected, explain: c.explain || o.explain, type: c.type || o.type } :
      { key, title: c.title || '', mine: c.mine || '', corrected: c.corrected || '', explain: c.explain || '', type: c.type || '', count: 1, first: s.date, last: s.date, due: s.date, step: 0 });
  }));
  db.wrong = next;
}
function dueWrong() { return db.wrong.filter(w => w.due <= TODAY); }
function grade(key, g) {
  try { key = decodeURIComponent(key); } catch (e) { /* 兼容直接传原始 key */ }
  const w = db.wrong.find(x => x.key === key);
  if (!w) return;
  if (g === 'again') w.step = 0;
  else if (g === 'hard') w.step = Math.max(0, w.step - 1);
  else w.step = Math.min(STEPS.length - 1, w.step + 1);
  w.due = dateAdd(STEPS[w.step]);
  w.lastGrade = g;
  db.reviewLog.push({ date: TODAY, key, grade: g, next: w.due });
  save();
  toast(g === 'again' ? '已记为「忘了」，明天再见' : g === 'hard' ? '已记为「模糊」，降一档' : `记住了，${w.due} 再复习`);
  render();
}

/* ---------- 当日复述（按日期隔离，只显示今天） ---------- */
const uniqArr = a => [...new Map(a.filter(Boolean).map(x => [JSON.stringify(x), x])).values()];
const asList = v => Array.isArray(v) ? v : (v ? [v] : []);   /* 防止字符串被展开成单字符 */
function putRetell(date, obj) {
  if (!date) return;
  const old = db.retells[date] || {};
  db.retells[date] = {
    date,
    source: obj.source || old.source || 'manual',
    mine: obj.mine || old.mine || '',
    corrections: uniqArr([...asList(old.corrections), ...asList(obj.corrections)]),
    reSaid: uniqArr([...asList(old.reSaid), ...asList(obj.reSaid)]).join('\n'),
    patterns: uniqArr([...asList(old.patterns), ...asList(obj.patterns)]),
    listening: obj.listening || old.listening || '',
    savedAt: new Date().toISOString()
  };
}
function retellFromSession(x, dateOverride) {
  putRetell(dateOverride || x.date, {
    source: 'gpt',
    mine: x.retell || '',
    listening: x.listening && x.listening.title || '',
    corrections: (x.corrections || []).map(c => ({ mine: c.mine, corrected: c.corrected, explain: c.explain, type: c.type })),
    reSaid: (x.redos || []).map(r => r.second || r.first).filter(Boolean),
    patterns: (x.corrections || []).map(c => c.corrected).filter(Boolean).slice(0, 5)
  });
}
function saveManualRetell() {
  const mine = ($('#retellInput') || {}).value || '';
  const corr = ($('#corrInput') || {}).value || '';
  const reSaid = ($('#resaidInput') || {}).value || '';
  if (!mine.trim() && !corr.trim() && !reSaid.trim()) { toast('至少填一项再保存'); return; }
  const corrections = corr.split('\n').map(l => l.trim()).filter(Boolean).map(l => {
    const p = l.split(/\s*(?:->|→|＝|=)\s*/);
    return p.length > 1 ? { mine: p[0], corrected: p.slice(1).join(' → ') } : { mine: '', corrected: p[0] };
  });
  putRetell(TODAY, {
    source: 'manual',
    listening: todayListening().title,
    mine: mine.trim(),
    corrections,
    reSaid: reSaid.trim(),
    patterns: corrections.map(c => c.corrected).filter(Boolean).slice(0, 5)
  });
  closeModal(); render(); toast('今日复述已保存');
}
function manualRetellModal() {
  const r = db.retells[TODAY] || {};
  modal('手动记今天的复述', `
    <div style="font-size:13px;font-weight:650;margin:12px 0 5px">我的复述（原始表达，可保留口语错误）</div>
    <textarea id="retellInput" rows="4" placeholder="先用英语把今天听到的内容说一遍…" style="width:100%;padding:11px 13px;border:1px solid var(--line);border-radius:12px;font-size:14px;resize:vertical">${esc(r.mine || '')}</textarea>
    <div style="font-size:13px;font-weight:650;margin:12px 0 5px">AI / GPT 纠正（一行一条，格式：原句 → 正确句）</div>
    <textarea id="corrInput" rows="3" placeholder="There are two points to inform… → The manager mentioned two changes." style="width:100%;padding:11px 13px;border:1px solid var(--line);border-radius:12px;font-size:14px;resize:vertical">${esc((r.corrections || []).map(c => c.mine ? `${c.mine} → ${c.corrected}` : c.corrected).join('\n'))}</textarea>
    <div style="font-size:13px;font-weight:650;margin:12px 0 5px">我再说一遍（正确复述，可选）</div>
    <textarea id="resaidInput" rows="3" placeholder="用改好的说法再复述一次…" style="width:100%;padding:11px 13px;border:1px solid var(--line);border-radius:12px;font-size:14px;resize:vertical">${esc(typeof r.reSaid === 'string' ? r.reSaid : (r.reSaid || []).join('\n'))}</textarea>
    <div class="srcbar" style="margin-top:16px"><button class="btn" onclick="saveManualRetell()">保存今日复述</button><button class="btn ghost" onclick="closeModal()">取消</button></div>`);
}

/* ---------- 成长树新芽：从每日学习报告自动识别新学的东西 ----------
   用户 2026-12-12 要求：每天上传的学习报告里自动识别新学的东西，加到成长树上、让树更茂盛。
   口径：① 只从报告真实字段抽取（expressions / reviewGrammar / corrections / good / focus），绝不编造；
        ② 按 SKILLS 的关键词把新学内容归到某颗技能，映射不到就不归（不硬凑）；
        ③ 事件带 date + 原文 + 来源文件名，可追溯；按 {date|skill|text} 去重，重复导入不重复计；
        ④ 只增不减，事件存在 db.growthEvents（随导出/导入带走），刷新后仍在。 */
const GROWTH_KW = {
  tense:  ['时态','一般过去','过去式','一般现在','现在进行','was ','were ','didn\'t','过去时'],
  third:  ['第三人称','三单','加 s','he ','she ','it ','doesn\'t'],
  prep:   ['介词','in the morning','on the weekend','on weekends','at night','时间介词','地点介词'],
  aux:    ['助动词','do you','does he','did they','didn\'t','don\'t'],
  like:   ['like ','enjoy ','搭配','be responsible','need to','want to','decide to'],
  freq:   ['频率','once a week','usually','often','every day','always','sometimes'],
  noun:   ['冠词','复数','单数','可数名词','不可数','a little','a cup','the ','movie','story'],
  listen: ['听力','听懂','listening','音频','材料'],
  retell: ['复述','retell','再说一遍','重新表达'],
  speak:  ['口语','开口','对话','话题','自由对话','角色扮演'],
  review: ['复习','记忆曲线','再复习','巩固']
};
/* 把一段新学文本归到一棵技能（取命中关键词最多的那棵；并列时取先出现的），归不到返回 null */
function matchSkill(text) {
  const s = String(text || '').toLowerCase();
  let best = null, bestN = 0;
  Object.keys(GROWTH_KW).forEach(id => {
    const n = GROWTH_KW[id].filter(k => s.indexOf(String(k).toLowerCase()) >= 0).length;
    if (n > bestN) { bestN = n; best = id; }
  });
  return bestN ? best : null;
}
/* 从解析后的报告会话里抽取新学事件。只加不存在的事件，返回本次新增条数 */
function harvestGrowth(x) {
  if (!x || !x.date) return 0;
  const cands = [];   /* {text, kind}：全部来自报告真实字段 */
  (x.expressions || []).forEach(en => cands.push({ text: en, kind: '实用表达' }));
  (x.reviewGrammar || []).forEach(g => {
    const t = [g.title, ...(g.lines || [])].filter(Boolean).join('：');
    if (t) cands.push({ text: t, kind: '语法重点' });
  });
  (x.corrections || []).forEach(c => {
    if (c.corrected) cands.push({ text: c.corrected, kind: '纠错改法' });
  });
  (x.good || []).forEach(g => { if (g) cands.push({ text: g, kind: '做得好' }); });
  if (x.focus) cands.push({ text: x.focus, kind: '学习重点' });

  let added = 0;
  cands.forEach(c => {
    const skill = matchSkill(c.text);
    if (!skill) return;                       /* 映射不到就不进树，不硬凑 */
    const text = String(c.text).trim().slice(0, 160);
    if (!text) return;
    const key = [x.date, skill, text].join('|');
    if ((db.growthEvents || []).some(e => e.key === key)) return;
    db.growthEvents.push({ key, date: x.date, skill, text, kind: c.kind, source: x.name || '学习报告' });
    added++;
  });
  return added;
}

/* ---------- 导入 / 导出 ---------- */
/* GPT 汇总导入：档案进 sessions；复述归到「导入当天」的复述卡（不是档案里的旧日期） */
function importMd(text, name, forToday) {
  const x = parse(text);
  const sceneKey = labeled(sections(text)['基本信息'] || '', '场景编号');
  if (/^\d+-\d+-\d+$/.test(sceneKey) && book8Flat().some(f => f.key === sceneKey)) {
    db.sceneNotes ||= [];
    (x.corrections || []).forEach(c => {
      if (!c.mine || !c.corrected) return;
      const id = sceneKey + '|' + c.mine + '|' + c.corrected;
      if (!db.sceneNotes.some(n => n.id === id)) db.sceneNotes.push({ ...c, id, topicKey: sceneKey, date: x.date });
      const title = c.type || c.title;
      if (title) {
        db.reinforce ||= [];
        const rid = 'scene-' + hash(sceneKey + '|' + title + '|' + x.date);
        if (!db.reinforce.some(r => r.id === rid)) db.reinforce.push({
          id: rid, date: x.date, title, detail: c.explain || c.corrected,
          practice: c.mine + ' → ' + c.corrected, done: false, topicKey: sceneKey
        });
      }
    });
  }
  /* 2026-12-21：报告里「## 实用表达」列出的全部单词/词块与句型，不管会不会都全量排入次日复习 */
  let fullAdded = 0;
  const reviewDue = dateAdd(1, x.date || TODAY);
  (x.expressionRows || []).forEach((r) => {
    const en = String(r.en || '').trim();
    const zh = String(r.zh || '').trim();
    if (!en) return;
    const key = 'expr|' + (sceneKey || x.date) + '|' + en.toLowerCase().replace(/\s+/g, '').slice(0, 60);
    if (db.wrong.some(w => w.key === key)) return;
    db.wrong.push({
      key, title: zh || en, hint: '看中文先在心里说出英文，再点答案核对',
      mine: '', corrected: en, explain: r.scene ? ('场景：' + r.scene) : '当日学习全量复习（单词/句型）',
      type: '全量复习 · 单词与句型', skill: '', count: 1, first: x.date || TODAY, last: x.date || TODAY,
      due: reviewDue, step: 0, source: 'expr'
    });
    fullAdded++;
  });
  const h = hash(text);
  const exist = db.sessions.find(s => s.hash === h || s.date === x.date);
  if (exist) {
    Object.assign(exist, x, { name: name || exist.name, hash: h });
    retellFromSession(exist, forToday ? TODAY : undefined);
    const sprouts = harvestGrowth(Object.assign({}, exist, { name: name || exist.name }));
    rebuildWrong(); save();
    return `${x.date} 已更新：纠错 ${x.corrections.length} 项 · 实用表达 ${x.expressions.length} 条（次日全量复习 +${fullAdded}）${sprouts ? ` · 成长树新芽 +${sprouts}` : ''}`;
  }
  const session = { ...x, name: name || '学习档案.md', hash: h };
  db.sessions.unshift(session);
  retellFromSession(x, forToday ? TODAY : undefined);
  const sprouts = harvestGrowth(session);
  rebuildWrong(); save();
  return `${x.date} 导入成功：纠错 ${x.corrections.length} 项 · 实用表达 ${x.expressions.length} 条（次日全量复习 +${fullAdded}）${sprouts ? ` · 成长树新芽 +${sprouts}` : ''}`;
}
function exportData() {
  const blob = new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `english-atelier-${TODAY}.json`;
  a.click();
  toast('数据已导出');
}
function importData(file) {
  const r = new FileReader();
  r.onload = () => {
    try {
      const o = JSON.parse(r.result);
      if (!o.sessions) throw Error('格式不对');
      db = o; db.sessions ||= []; db.wrong ||= []; db.reviewLog ||= []; db.retells ||= {}; db.settings ||= { gptUrl: '', level: 'B2' };
      db.noteMarks ||= {};  /* 兼容旧备份：没有马克笔字段时补空对象 */
      db.favs ||= {};       /* 兼容旧备份：没有收藏字段时补空对象 */
      db.growthEvents ||= [];/* 兼容旧备份：没有成长新芽字段时补空数组 */
      db.paperMemos ||= {};
      db.deletedSceneNotes ||= [];
      db.sceneNotes ||= [];
      db.stickyDocs ||= {};
      db.stickyColors ||= {};
      rebuildWrong(); save(); render(); toast('数据已导入');
    } catch (e) { toast('导入失败：' + e.message); }
  };
  r.readAsText(file);
}

/* ---------- 小组件 ---------- */
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('show'), 2600);
}
function modal(title, html) {
  $('#modalbody').innerHTML = `<h2>${esc(title)}</h2><div id="modalbody-inner">${html}</div>`;
  $('#modal').classList.add('show');
}
function closeModal() { $('#modal').classList.remove('show'); }
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });

/* ---------- 我的收藏（复习卡右上角⭐ → 收藏页集中查看） ----------
   收藏时留快照，原错句之后被评分改期甚至移除也不影响收藏内容；
   key 沿用错句本的稳定 key，编码方式与 grade() 完全一致（单引号等残留字符也编码）。 */
const encKey = s => encodeURIComponent(s).replace(/['()!*~]/g, c => '%' + c.charCodeAt(0).toString(16).toUpperCase());
function favDecode(k) { try { return decodeURIComponent(k); } catch (e) { return k; } }
function favBtnHtml(k) {
  const on = !!(db.favs && db.favs[favDecode(k)]);
  return `<button class="fav-btn ${on ? 'on' : ''}" title="${on ? '取消收藏' : '收藏这句 / 知识点'}" aria-label="${on ? '取消收藏' : '收藏'}" onclick="favToggle('${k}')">${on ? '⭐' : '☆'}</button>`;
}
function favToggle(k) {
  const fk = favDecode(k);
  db.favs ||= {};
  if (db.favs[fk]) { delete db.favs[fk]; toast('已取消收藏'); }
  else {
    const w = db.wrong.find(x => x.key === fk);
    db.favs[fk] = {
      title: w ? (w.title || '') : '', hint: w ? (w.hint || '') : '',
      mine: w ? (w.mine || '') : '', corrected: w ? (w.corrected || '') : '',
      explain: w ? (w.explain || '') : '', type: w ? (w.type || '') : '',
      favAt: TODAY
    };
    toast('已收藏');
  }
  save(); render();
}
function favRemove(k) { delete db.favs[favDecode(k)]; save(); render(); toast('已从收藏移除'); }
function favClearAll() {
  const n = Object.keys(db.favs || {}).length;
  if (!n) { toast('收藏夹还是空的'); return; }
  if (!confirm('清空全部 ' + n + ' 条收藏？')) return;
  db.favs = {}; save(); render(); toast('已清空收藏夹');
}

function wrongRow(w, withGrade = true) {
  /* 主动回忆：只给中文（句子 + 中文提示），英文答案折叠。
     用户看着中文在心里默默翻译，再点开折叠核对对错。 */
  const title = w.title || '';
  const hint = w.hint || '';
  const explain = w.explain || '';
  const zhTitle = title ? `<div class="zh">${esc(title)}</div>` : '';
  const zhNote = hint ? `<div class="zh-note">${esc(hint)}</div>` : '';
  const zh = (zhTitle || zhNote) ? zhTitle + zhNote : '<div class="zh">（无中文提示）</div>';
  /* encodeURIComponent 不编码 ' ( ) ! * ~，其中单引号会截断 onclick 里的 JS 字符串
     （如 I don't → grade('i%20don't...') 语法错误、按钮点不动）。把这些残留字符也编码，
     grade() 里的 decodeURIComponent 会还原，兼顾安全与正确。 */
  const k = encodeURIComponent(w.key).replace(/['()!*~]/g, c => '%' + c.charCodeAt(0).toString(16).toUpperCase());
  const grades = withGrade ? `<div class="grades">
    <button class="g-again" onclick="grade('${k}','again')">忘了</button>
    <button class="g-hard" onclick="grade('${k}','hard')">模糊</button>
    <button class="g-good" onclick="grade('${k}','good')">记得</button></div>` : '';
  /* 第二批口语复述：折叠区补上两轮作答说明、重点句型与 ⚠️ 口径差异（原文照录） */
  let oralExtra = '';
  if (w.source === 'd1205oral' && window.__DAY2_ORAL__) {
    const o = (window.__DAY2_ORAL__.oral || []).find(x => x.id === w.oralId);
    if (o) {
      oralExtra = `<div class="oral-extra">
        ${o.round2 && o.round2.mineSame ? '<div class="o-line"><b>两轮作答</b>：第 2 轮复述与第 1 轮逐字相同（本批共 16 条真实作答）</div>' : ''}
        ${o.pattern ? `<div class="o-line"><b>重点句型</b>：${esc(o.pattern)}</div>` : ''}
        ${o.round2 && o.round2.conflict ? `<div class="o-warn">两轮修正口径不同，按原文并列保留、等待裁定：<br>第 1 轮：${esc(o.fixes)}<br>第 2 轮：${esc(o.round2.fixes)}</div>`: ''}
        ${o.round2 && !o.round2.conflict && o.round2.note ? `<div class="o-line">${esc(o.round2.note)}</div>` : ''}
        <div class="o-line">候选技能映射 ${esc((o.candidate || []).join('/ '))} 未核验，本批不计入成长树分值</div>
      </div>`;
    }
  }
  /* 英文答案：默认折叠，点小按钮才显示；中文解释一并放入折叠区，避免提前泄露。
     没有「我说的」原句的条目（今日必背 / 学习内容类）只显示目标句，不画「—」。 */
  const pairHtml = w.mine
    ? `<span class="tagline">我说的</span> <span class="was">${esc(w.mine)}</span><span class="arrow"> → </span><span class="tagline ok">正确</span> <b>${esc(w.corrected || '—')}</b>`
    : `<span class="tagline ok">目标句</span> <b>${esc(w.corrected || '—')}</b>`;
  const answer = `<details class="fold answer-fold"><summary><span class="ans-mini">答案</span></summary><div class="fc">
      <div class="en pair">${pairHtml}</div>
      ${explain ? `<div class="zh-note" style="margin-top:8px">${esc(explain)}</div>` : ''}
      ${oralExtra}
    </div></details>`;
  return `<div class="rev">
    <div class="fix">${zh}
      <div class="review-actions">${answer}${grades}${favBtnHtml(k)}</div>
      <div class="faint" style="margin-top:8px">${esc(w.type || '')} · 出现 ${w.count} 次 · 下次 ${esc(w.due)}</div>
    </div></div>`;
}

/* ==================================================================
   今日口语预热（按 kouyu 的 lesson-design.md 预习卡规范）
   - 词库在 warmup.js：10 个日常场景主题，每个 40 词 / 12 短语 / 8 句型。
   - 每天按 8 周路线顺序推进一个主题；用户当天手动选定后覆盖，次日回到顺序推进。
   - 只把「预热完成」这一真实点击记进日历，不点亮成长树（不虚报掌握）。
   - 静态网页不能启动角色扮演，只提供可复制的 kouyu 陪练口令。
   ================================================================== */
const WU = window.__WARMUP__ || null;
function wuTopics() { return WU ? WU.topics : []; }
/* 默认按《英语口语提升计划》8 周路线顺序推进：先第 1–2 周基础表达，
   再第 3–4 周生活场景。起点 2026-12-05 落在「描述工作日常」，正好对上
   Obsidian 12-05 §六 明日计划（描述职业日常 / 谈论爱好），避免一上来就跳到
   超出当前水平的生活场景。用户仍可随时手动选任意主题。 */
const WU_ORDER = ['work', 'hobby', 'intro', 'routine', 'weekend', 'cafe', 'restaurant', 'grocery', 'directions', 'appointment'];
function wuAutoId() {
  const n = dayDiff(TODAY, '2026-12-05');
  const i = ((n % WU_ORDER.length) + WU_ORDER.length) % WU_ORDER.length;
  return WU_ORDER[i];
}
function wuPick() {
  const list = wuTopics();
  if (!list.length) return null;
  const p = db.warmupPick;
  if (p && p.date === TODAY) {
    const hit = list.find(t => t.id === p.id);
    if (hit) return hit;
  }
  return list.find(t => t.id === wuAutoId()) || list[0];
}
function setWarmup(id) {
  const t = wuTopics().find(x => x.id === id);
  if (!t) return;
  db.warmupPick = { date: TODAY, id: id };
  save();
  if (cur === 'home') homePage(); else page('home');
  toast('今日主题已切换：' + t.zh);
}
function wuDoneToday(id) { return (db.warmupLog || []).some(r => r.date === TODAY && r.id === id); }
function markWarmup(id) {
  db.warmupLog ||= [];
  if (wuDoneToday(id)) { toast('今天的预热已经记过了 '); return; }
  db.warmupLog.push({ date: TODAY, id: id, at: new Date().toISOString() });
  save(); toast('预热完成已记录 · 去 WorkBuddy 开始角色扮演 '); render();
}
function wuPromptText(t) {
  const p = WU.protocol;
  return '用 ' + p.skill + ' 陪我练 ' + (t.minutes || 20) + ' 分钟「' + t.zh + '（' + t.en + '）」的角色扮演，难度按我当前实际水平（' + WU.basis.label + '，别高估我），' + p.modes.guided + '中文意图提示。我刚在工作台预热过今天这份词表（40 关键词 / 12 短语 / 8 句型），请先给场景、角色和任务，等我发「' + p.start + '」再开始；我说「' + p.end + '」后请出报告，并分开记「自己说对 / 提示后说对 / 模仿」。';
}
function copyWarmup(id) {
  const t = wuTopics().find(x => x.id === id);
  if (!t || !WU) return;
  const text = wuPromptText(t);
  const fallback = () => modal('复制陪练口令', '<p class="muted">浏览器不允许自动复制，请手动全选下面这段，粘贴到 WorkBuddy 对话框发送。</p>' +
    '<textarea id="wuCopy" readonly style="width:100%;height:180px;padding:11px;border:1px solid var(--line);border-radius:12px;font:13px/1.7 inherit;margin:10px 0">' + esc(text) + '</textarea>' +
    '<button class="btn sm" onclick="var e=document.getElementById(\'wuCopy\');e.select();document.execCommand(\'copy\');toast(\'已复制\')">全选并复制</button>');
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => toast('口令已复制 · 到 WorkBuddy 对话框粘贴发送')).catch(fallback);
  } else fallback();
}
function wuItems(arr) {
  return arr.map(x => '<div class="wu-item"><span class="en">' + esc(x[0]) + '</span><span class="zh">' + esc(x[1]) + '</span></div>').join('');
}
function wuLines(arr) {
  return arr.map(x => '<div class="wu-line"><span class="en">' + esc(x[0]) + '</span><span class="zh">' + esc(x[1]) + '</span></div>').join('');
}
function warmupCard() {
  const t = wuPick();
  if (!t || !WU) return '';
  const p = WU.protocol;
  const chips = wuTopics().map(x => '<button class="wu-chip ' + (x.id === t.id ? 'on' : '') +
    '" onclick="setWarmup(\'' + x.id + '\')">' + x.emoji + ' ' + esc(x.zh) +
    (x.focus ? '' : '') + '</button>').join('');
  const total = t.words.length + t.phrases.length + t.patterns.length;
  const body = [
    '<div class="wu-sec"><div class="wu-sec-h"><span class="t">① 关键词</span><span class="n">' + t.words.length + ' 个</span></div><div class="wu-grid">' + wuItems(t.words) + '</div></div>',
    '<div class="wu-sec"><div class="wu-sec-h"><span class="t">② 高频短语</span><span class="n">' + t.phrases.length + ' 条</span></div><div class="wu-grid">' + wuItems(t.phrases) + '</div></div>',
    '<div class="wu-sec"><div class="wu-sec-h"><span class="t">③ 完整句型</span><span class="n">' + t.patterns.length + ' 句</span></div><div class="wu-lines">' + wuLines(t.patterns) + '</div></div>',
    '<div class="wu-sec"><div class="wu-sec-h"><span class="t">④ 常见提问</span><span class="n">' + t.questions.length + ' 句</span></div>' + t.questions.map(q => '<div class="wu-q">' + esc(q) + '</div>').join('') + '</div>',
    '<div class="wu-sec"><div class="wu-note">易错与语域提示：'+ esc(t.note) + '</div></div>',
    '<div class="wu-sec"><div class="wu-challenge">今日挑战：'+ esc(t.challenge) + '</div></div>',
    bookTodayBlock(t)
  ].join('');
  return '<div class="task warmup" id="wuCard" data-task="warmup">' +
    '<div class="th"><div class="t">今日口语预热 · 按主题</div>' +
      '<span class="pill '+ (wuDoneToday(t.id) ? 'green': '') + '">'+ (wuDoneToday(t.id) ? '已预热': esc(t.week)) + '</span></div>'+
    '<div class="tb">' +
      '<div class="wu-head"><div style="flex:1;min-width:230px">' +
        '<div class="wu-title">' + esc(t.zh) + ' <span class="faint" style="font-size:12px;font-weight:500">' + esc(t.en) + '</span></div>' +
        '<div class="wu-scene">场景：' + esc(t.scene) + '</div>' +
        '<div class="wu-mission">任务：' + esc(t.mission) + '</div></div>' +
        '<div class="wu-count"><span class="pill">' + t.words.length + ' 词 · ' + t.phrases.length + ' 短语 · ' + t.patterns.length + ' 句型</span></div></div>' +
      '<div class="wu-basis"><b>难度依据：' + esc(WU.basis.label) + '</b> · ' + esc(WU.basis.note) + '</div>' +
      '<div class="wu-pick"><span class="faint" style="align-self:center;margin-right:4px">话题：</span>' + chips + '</div>' +
      '<details class="fold wu-fold"open><summary>今天要学的预热内容 · '+ total + '条</summary><div class="fc">'+ body + '</div></details>'+
      '<div class="wu-role"><div class="rt">学完这一步 → 去角色扮演（日常口语交流）</div>'+
        '<div class="rp">' + esc(p.note) + '</div>' +
        '<div class="wu-prompt">' + esc(wuPromptText(t)) + '</div>' +
        '<div class="rp" style="margin-top:9px">开始 <span class="wu-kbd">' + esc(p.start) + '</span> · 结束 <span class="wu-kbd">' + esc(p.end) + '</span> · 建议 ' + (t.minutes || 20) + ' 分钟 · ' + esc(p.modes.guided) + '</div>' +
      '</div>' +
      wuReports(t.id).map((r, i) => reportHtml(r, i, t.id)).join('') +
    '</div>' +
    '<div class="tf">' +
      '<button class="btn sm"onclick="copyWarmup(\''+ t.id + '\')">复制陪练口令</button>'+
      '<button class="btn ghost sm"onclick="markWarmup(\''+ t.id + '\')">'+ (wuDoneToday(t.id) ? '今日已预热': '预热完成') + '</button>'+
      '<button class="btn ghost sm"onclick="markSpeak()">完成一次开口</button>'+
      '<button class="btn ghost sm"onclick="page(\'warmup\')">全部 '+ wuTopics().length + '个主题 →</button>'+
    '</div></div>';
}
/* 独立页：按阶段浏览全部主题，点卡片设为今日主题 */
function warmupPage() {
  if (!WU) { $('#content').innerHTML = '<section class="card"><div class="empty">预热词库 warmup.js 未加载。</div></section>'; return; }
  const curT = wuPick();
  const stages = WU.stages.map(s => {
    const cards = wuTopics().filter(t => t.stage === s.id).map(t =>
      '<div class="wu-card ' + (curT && t.id === curT.id ? 'today' : '') + '" onclick="setWarmup(\'' + t.id + '\')">' +
        '<div class="e">' + t.emoji + '</div>' +
        '<div class="n">' + esc(t.zh) + (curT && t.id === curT.id ? '<span class="wu-badge">今日</span>' : '') + '</div>' +
        '<div class="en">' + esc(t.en) + ' · ' + esc(t.week) + '</div>' +
        '<div class="c">' + esc(t.scene) + '</div>' +
        '<div class="c">' + t.words.length + ' 词 / ' + t.phrases.length + ' 短语 / ' + t.patterns.length + ' 句型 / ' + t.questions.length + ' 追问</div>' +
        '<div class="go">设为今日主题 →</div></div>').join('');
    return '<div class="wu-stage"><div class="wu-stage-h">' + esc(s.name) + '</div>' +
      '<div class="faint">' + esc(s.desc) + '</div><div class="wu-cards">' + cards + '</div></div>';
  }).join('');
  $('#content').innerHTML = '<section class="card"><h2>主题预热库</h2>'+
    '<div class="muted">按《英语口语提升计划》8 周路线分成两个阶段，共 ' + wuTopics().length +
    ' 个具体日常场景。每个主题只讲同一件事：40 关键词 + 12 高频短语 + 8 完整句型 + 5 个对方可能问的问题。点卡片设为今日主题，回首页就能学。</div>' +
    '<details class="fold"><summary>难度依据与素材来源（不虚定等级）</summary><div class="fc">' +
      '<div class="note-box"><b>' + esc(WU.basis.label) + '</b><br>' + esc(WU.basis.note) + '</div>' +
      WU.basis.sources.map(s => '<div class="al"><span class="achk">·</span><span>' + esc(s) + '</span></div>').join('') +
          '</div></details>' + stages +
    '<div class="wu-role"><div class="rt">预热 → 角色扮演</div><div class="rp">'+ esc(WU.protocol.note) + '</div></div>'+
    '</section>';
}

/* ==================================================================
   英语语法学习 —— 轻量记录（用户 2026-12-05 要求）
   大标题固定为「英语语法学习」，下面每天只写一句概要：今天学了什么主题、
   包含哪些东西、练习形式。不逐条列题，只是记录；详细内容留给「今日档案」。
   每天和 AI 做的中译英 / 短句复述属于线下内容，句子会在第二天自动进复习。
   ================================================================== */
/* ==================================================================
   26 天英语口语训练关键词计划（2026-12-06 ~ 12-31）
   数据来自 plan26.js；只读展示 + 复制专属 AI 提示词，不写学习数据、不点亮成长树。
   关键词独立于任何 AI 历史记录，可跨 AI 接力。
   ================================================================== */
const PLAN = window.__PLAN26__ || null;
let p26Sel = null;   /* 当前查看第几天；null = 默认落在今天（若在计划期内） */
function p26Days() { return PLAN ? PLAN.days : []; }
function p26TodayDay() { return p26Days().find(d => d.date === TODAY) || null; }
function p26Selected() {
  const days = p26Days();
  if (!days.length) return null;
  if (p26Sel != null) { const hit = days.find(d => d.d === p26Sel); if (hit) return hit; }
  return p26TodayDay() || days[0];
}
function p26Stage(id) { return PLAN ? PLAN.stages.find(s => s.id === id) : null; }
function p26Prompt(d) {
  if (!d || !PLAN) return '';
  const st = p26Stage(d.stage);
  const S = [];
  S.push('【英语口语训练 · 每日交接提示词】');
  S.push('今天是第 ' + d.d + ' / 26 天 · ' + d.date + ' ' + d.dow + ' · ' + (st ? st.name : ''));
  S.push('（话题代号 ' + d.key + ' 仅供你确认主题，不需要查任何历史记录；下面的话题内容就是今天的全部任务。）');
  S.push('');
  S.push('【今日话题内容】');
  S.push('主题：' + (d.abbr || '') + '　｜　学习目标：' + (d.goal || ''));
  S.push('');
  S.push('1）重点语法和句型：');
  (d.grammar || []).forEach((g, i) => S.push('   ' + (i + 1) + '. ' + g));
  S.push('');
  S.push('2）中译英练习（先让我自己说，再对参考答案；参考答案非唯一正确）：');
  (d.tran || []).forEach((t, i) => S.push('   ' + (i + 1) + '. ' + t.zh + ' → ' + t.en));
  S.push('');
  S.push('3）场景对话主题：' + (d.scene || ''));
  S.push('4）听力训练要求：' + (d.listen || ''));
  S.push('5）英语复述任务：' + (d.retell || ''));
  S.push('');
  S.push('6）自测标准（结束时逐条帮我核对）：');
  (d.check || []).forEach(c => S.push('   - ' + c));
  S.push('');
  S.push('【通用协作规则】');
  PLAN.meta.collab.forEach((c, i) => S.push((i + 1) + '. ' + c));
  S.push('');
  S.push('【今天的专属任务】');
  S.push(d.ai || '');
  return S.join('\n');
}
function copyPlan26(d) {
  const text = p26Prompt(d);
  if (!text) return;
  const fallback = () => modal('复制今日专属提示词',
    '<p class="muted">浏览器不允许自动复制，请手动全选下面这段，粘贴到新 AI 对话框发送。</p>' +
    '<textarea id="p26Copy" readonly style="width:100%;height:230px;padding:11px;border:1px solid var(--line);border-radius:12px;font:13px/1.7 inherit;margin:10px 0">' + esc(text) + '</textarea>' +
    '<button class="btn sm" onclick="var e=document.getElementById(\'p26Copy\');e.select();document.execCommand(\'copy\');toast(\'已复制\')">全选并复制</button>');
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => toast(d.key + ' 提示词已复制 · 粘贴到新 AI 即可接续')).catch(fallback);
  } else fallback();
}
function p26Go(dNo) {
  const d = p26Days().find(x => x.d === Number(dNo));
  if (!d) { toast('没有第 ' + dNo + ' 天'); return; }
  p26Sel = d.d; page('plan26');
}
function p26Search() {
  const q = ($('#p26Q').value || '').trim().toUpperCase();
  if (!q) { toast('输入日期、关键词或天数，如 12-08 / EN-D03 / D3'); return; }
  const days = p26Days();
  let hit = null;
  if (/^D\d{1,2}$/.test(q)) hit = days.find(d => d.d === Number(q.slice(1)));
  if (!hit && /^EN-D\d{1,2}/.test(q)) { const n = Number((q.match(/EN-D(\d{1,2})/) || [])[1]); hit = days.find(d => d.d === n); }
  if (!hit) hit = days.find(d => d.date.slice(5) === q.replace('/', '-'));
  if (!hit && q.length >= 2) hit = days.find(d => d.abbr.toUpperCase().indexOf(q) >= 0 || d.key.indexOf(q) >= 0 ||
    d.tran.some(t => t.zh.indexOf(q) >= 0));
  if (!hit) { toast('没找到，试试 D03 / 12-08 / PRESENT'); return; }
  p26Sel = hit.d; render();
  const card = document.querySelector('.p26-day');
  if (card) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
function p26DayHtml(d) {
  if (!d) return '<div class="empty">暂无计划数据。</div>';
  const st = p26Stage(d.stage);
  const tran = d.tran.map((t, i) => '<tr><td class="zh">' + (i + 1) + '. ' + esc(t.zh) + '</td><td class="en">' + esc(t.en) + '</td></tr>').join('');
  return '<div class="p26-day">' +
    '<div class="dh"><div><div class="num">DAY ' + d.d + ' / 26 · ' + esc(d.date) + ' ' + esc(d.dow) + ' · ' + esc(st ? st.name : '') + '</div>' +
    '<div class="v" style="font-size:16px;font-weight:700;color:var(--terra-deep);margin-top:4px">当天主题 · ' + esc(d.abbr) + '</div></div>' +
    '<span class="key">' + esc(d.key) + '</span></div>' +
    '<div class="goal"><b>学习目标：</b>'+ esc(d.goal) + '</div>'+
    '<div class="p26-sec"><div class="h">重点语法和句型</div><ul class="p26-grammar">' +
      d.grammar.map(g => '<li>' + esc(g) + '</li>').join('') + '</ul></div>' +
    '<div class="p26-sec"><div class="h">中译英练习（' + d.tran.length + ' 题）</div>' +
      '<table class="p26-tran"><tbody>' + tran + '</tbody></table></div>' +
    '<div class="p26-sec"><div class="h">日常生活 / 工作场景对话主题</div><div class="body">' + esc(d.scene) + '</div></div>' +
    '<div class="p26-sec"><div class="h">听力训练要求（30 分钟内的听力部分）</div><div class="body">' + esc(d.listen) + '</div></div>' +
    '<div class="p26-sec"><div class="h">英语复述任务</div><div class="body">' + esc(d.retell) + '</div></div>' +
    '<div class="p26-sec"><div class="h">当天结束时的自测标准</div><ul class="p26-check">' +
      d.check.map(c => '<li>' + esc(c) + '</li>').join('') + '</ul></div>' +
    '<div class="p26-sec"><div class="h">AI 练习指令</div>' +
      '<div class="p26-ai"><ol class="rules">' + PLAN.meta.collab.map(c => '<li>' + esc(c) + '</li>').join('') + '</ol>' +
      '<div class="own"><b>当天专属：</b>' + esc(d.ai) + '</div></div></div>' +
    '<div class="p26-nav">' +
      '<button class="btn ghost sm" onclick="p26Go(' + Math.max(1, d.d - 1) + ')" ' + (d.d === 1 ? 'disabled' : '') + '>← 前一天</button>' +
      '<button class="btn sm"onclick="copyPlan26(p26Selected())">复制今日专属提示词</button>'+
      '<button class="btn ghost sm" onclick="p26Go(' + Math.min(26, d.d + 1) + ')" ' + (d.d === 26 ? 'disabled' : '') + '>后一天 →</button>' +
    '</div></div>';
}
/* ==================================================================
   30 天英语句子生成训练营（2026-12-09 ~ 2027-01-07）
   数据来自 sentenceCamp.js；只读展示 + 复制「自带当天资料 + 通用指令」的完整提示词。
   与 26 天口语关键词计划并行、互不覆盖；不写学习数据、不点亮成长树。
   ================================================================== */
const SC = window.__SENTENCE_CAMP__ || null;
let scSel = null;   /* 当前查看第几天；null = 默认落在今天（若在计划期内） */
function scDays() { return SC ? SC.days : []; }
function scDateOf(d) { return SC ? dateAdd(d.d - 1, SC.meta.start) : ''; }
function scTodayDay() {
  if (!SC) return null;
  const n = dayDiff(TODAY, SC.meta.start) + 1;
  return (n >= 1 && n <= SC.meta.days) ? n : null;
}
function scSelected() {
  const days = scDays();
  if (!days.length) return null;
  if (scSel != null) { const hit = days.find(d => d.d === scSel); if (hit) return hit; }
  const t = scTodayDay();
  return days.find(d => d.d === (t || 1)) || days[0];
}
function scStageOf(d) { return SC ? SC.stages.find(s => d.d >= s.from && d.d <= s.to) : null; }
/* 拼装当天完整提示词：通用指令模板 + 当天资料（主题/5词块/句型/练法），发任意 AI 直接可练 */
function scPrompt(d) {
  if (!d || !SC) return '';
  const chunks = (d.chunks || []).map((c, i) => (i + 1) + '. ' + c).join('\n');
  const repl = {
    '{{DAY}}': String(d.d).padStart(2, '0'),
    '{{THEME}}': d.theme || '',
    '{{CHUNKS}}': chunks,
    '{{FRAME}}': d.frame || '',
    '{{DRILL}}': d.drill || ''
  };
  let text = SC.prompt.join('\n');
  Object.keys(repl).forEach(k => { text = text.split(k).join(repl[k]); });
  return '【英语句子生成训练营 · 第 ' + String(d.d).padStart(2, '0') + ' / 30 天 · ' + (d.theme || '') + '】\n' +
    '训练日期参考：' + scDateOf(d) + '　｜　水平：' + SC.meta.level + '\n' +
    '（本提示词已自带今天的关键词、句型与练法，无需查任何历史记录，直接照下面流程带我练。）\n\n' + text;
}
function copyScPrompt(d) {
  if (typeof d === 'number') d = scDays().find(x => x.d === d) || null;   /* 按钮传的是天号 */
  d = d || scSelected();
  if (!d) return;
  const text = scPrompt(d);
  const fallback = () => modal('复制第 ' + d.d + ' 天训练指令',
    '<p class="muted">浏览器不允许自动复制，请手动全选下面这段，粘贴到 AI 对话框发送。</p>' +
    '<textarea readonly style="width:100%;height:300px;padding:11px;border:1px solid var(--line);border-radius:12px;font:13px/1.7 inherit;margin:10px 0">' + esc(text) + '</textarea>' +
    '<button class="btn sm" onclick="var e=this.previousElementSibling;e.select();document.execCommand(\'copy\');toast(\'已复制\')">全选并复制</button>');
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => toast('第 ' + d.d + ' 天训练指令已复制 · 发给 AI 直接开练')).catch(fallback);
  } else fallback();
}
function scGo(d) { scSel = d; render(); }
function scDayHtml(d) {
  if (!d) return '<div class="empty">暂无这一天的数据。</div>';
  const st = scStageOf(d);
  const chunks = (d.chunks || []).map(c => `<span class="gm-pt">${esc(c)}</span>`).join('');
  const isToday = scTodayDay() === d.d;
  const done = (SC.flow || []).map(f => `<div class="sc-flow"><span class="sf-n">${esc(f.name)}</span><span class="sf-m">${esc(f.min)}</span><span class="sf-h">${esc(f.how)}</span></div>`).join('');
  return `<div class="sc-day">
    <div class="sc-day-h">
      <div><div class="sc-dn">D${String(d.d).padStart(2, '0')}<span class="sc-of">/ 30</span>${isToday ? '<span class="pill sc-today">今天</span>' : ''}</div>
      <div class="sc-th">${esc(d.theme)}</div></div>
      <div class="sc-meta">${st ? `<span class="pill">${esc(st.name)}</span>` : ''}<span class="faint">${esc(scDateOf(d))}</span></div>
    </div>
    <div class="sc-sec">今天的 5 个词块（chunks）</div><div class="gm-pts">${chunks}</div>
    <div class="sc-sec">句型框架</div><div class="sc-frame">${esc(d.frame)}</div>
    <div class="sc-sec">今天怎么练</div><div class="sc-drill">${esc(d.drill)}</div>
    <div class="sc-sec">每天 5 环节</div><div class="sc-flows">${done}</div>
    <div class="sc-actions">
      <button class="btn"onclick="copyScPrompt(${d.d})">复制今日 AI 训练指令</button>
      <button class="btn ghost sm" onclick="scTogglePrompt(${d.d})">查看提示词全文</button>
    </div>
    <div class="sc-promptbox" id="scPromptBox" style="display:none"><div class="pt-pre">${esc(scPrompt(d))}</div></div>
  </div>`;
}
function scTogglePrompt(d) {
  const box = document.getElementById('scPromptBox');
  if (!box) return;
  const show = box.style.display === 'none';
  if (show) { const hit = scDays().find(x => x.d === d); box.querySelector('.pt-pre').textContent = scPrompt(hit); }
  box.style.display = show ? 'block' : 'none';
}
/* ==================================================================
   句子生成训练 · 当天真实学习报告（2026-12-08 用户要求）
   - 数据来自 sentenceCamp.js 的 reports，按「天号 + 报告日」挂；只在报告日当天显示，过期不常驻。
   - 报告里的易错点与必背句同时写进 dailyGrammar.js 的 reviews，次日自动进「每日复习」。
   - 纯展示 + 一键复制：不写学习分值、不点亮成长树。
   ================================================================== */
function scReportOf(d) {
  if (!SC || !Array.isArray(SC.reports) || !d) return null;
  return SC.reports.find(r => r && r.d === d.d && r.date === TODAY) || null;
}
function scReportText(R) {
  if (!R) return '';
  const L = [(R.title || '') + '（' + R.date + (R.level ? ' · ' + R.level : '') + '）'];
  if (R.planDate) L.push('计划排期：D' + String(R.d).padStart(2, '0') + ' = ' + R.planDate + '（本次提前一天开练）');
  if (R.summary) L.push('', R.summary);
  const block = (name, arr, fmt) => {
    if (!arr || !arr.length) return;
    L.push('', '【' + name + '】');
    arr.forEach((x, i) => L.push((i + 1) + '. ' + fmt(x)));
  };
  block('今天完成的环节', R.done, x => x);
  block('说对的句子', R.good, x => x);
  block('易错点', R.errors, e => (e.mine || '') + ' → ' + (e.better || '') + '（' + (e.type || '') + '）' + (e.note ? '：' + e.note : ''));
  block('今日必背', R.remember, x => x);
  block('下一次重点', R.next, x => x);
  if (R.reviewDue) L.push('', '复习：' + R.reviewDue.count + ' 条已进 ' + R.reviewDue.date + ' 复习队列');
  if (R.source) L.push('', '出处：' + R.source);
  return L.join('\n');
}
function copyScReport(day) {
  const d = scDays().find(x => x.d === day) || scSelected();
  const R = scReportOf(d);
  if (!R) return;
  const text = scReportText(R);
  const fallback = () => modal('复制 D' + String(R.d).padStart(2, '0') + ' 学习报告',
    '<p class="muted">浏览器不允许自动复制，请手动全选下面这段。</p>' +
    '<textarea readonly style="width:100%;height:300px;padding:11px;border:1px solid var(--line);border-radius:12px;font:13px/1.7 inherit;margin:10px 0">' + esc(text) + '</textarea>' +
    '<button class="btn sm" onclick="var e=this.previousElementSibling;e.select();document.execCommand(\'copy\');toast(\'已复制\')">全选并复制</button>');
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => toast('D' + String(R.d).padStart(2, '0') + ' 学习报告已复制')).catch(fallback);
  } else fallback();
}
function scReportHtml(R) {
  if (!R) return '';
  const done = (R.done || []).map(x => `<li>${esc(x)}</li>`).join('');
  const good = (R.good || []).map(x => `<span class="gm-pt">${esc(x)}</span>`).join('');
  const errs = (R.errors || []).map(e =>
    `<div class="hf-corr"><span class="was">${esc(e.mine || '')}</span><span class="hf-arrow"> → </span><b>${esc(e.better || '')}</b>` +
    `<div class="faint" style="margin-top:3px">${esc(e.type || '')}${e.note ? ' · ' + esc(e.note) : ''}</div></div>`).join('');
  const rem = (R.remember || []).map((x, i) => `<div class="hf-note">${i + 1}. ${esc(x)}</div>`).join('');
  const next = (R.next || []).map(x => `<span class="gm-pt">${esc(x)}</span>`).join('');
  const due = R.reviewDue
    ? `<div class="hf-note">今天 ${R.reviewDue.count} 条（易错点 + 必背句）已进 <b>${esc(R.reviewDue.date)}</b>复习队列，明天打开「每日复习」就会看到。</div>`
    : '';
  return `<div class="handoff rp" style="margin-top:12px">
    <div class="hf-head"><span class="hf-key">${esc(R.key || '')}</span><span class="hf-topic">${esc(R.title || '')}</span><span class="pill">${esc(R.date)}</span></div>
    ${R.summary ? `<div class="rp-sum">${esc(R.summary)}</div>` : ''}
    ${due}
    <details class="fold hf-fold" open><summary>今日报告：完成环节 ${(R.done || []).length} 项 / 说对 ${(R.good || []).length} 句 / 易错点 ${(R.errors || []).length} 条 / 必背 ${(R.remember || []).length} 句</summary><div class="fc">
      ${done ? `<div class="hf-sec">今天完成的环节</div><ol class="rp-list">${done}</ol>` : ''}
      ${good ? `<div class="hf-sec">说对的句子 · ${(R.good || []).length} 句</div><div class="gm-pts">${good}</div>` : ''}
      ${errs ? `<div class="hf-sec">易错点 · ${(R.errors || []).length} 条</div>${errs}` : ''}
      ${rem ? `<div class="hf-sec">今日必背 · ${(R.remember || []).length} 句</div>${rem}` : ''}
      ${next ? `<div class="hf-sec">下一次重点</div><div class="gm-pts">${next}</div>` : ''}
      ${R.source ? `<div class="faint" style="margin-top:10px">出处：${esc(R.source)}</div>` : ''}
    </div></details>
    <div class="hf-actions">
      <button class="btn sm"onclick="copyScReport(${R.d})">复制这份学习报告</button>
      <button class="btn ghost sm"onclick="gotoReview()">去错句本看这几条</button>
    </div>
  </div>`;
}

function sentenceCampPage() {
  if (!SC) { $('#content').innerHTML = '<section class="card"><div class="empty">未找到 sentenceCamp.js 数据。</div></section>'; return; }
  const d = scSelected();
  const t = scTodayDay();
  const banner = t
    ? `<div class="p26-banner"><div class="tx"><div class="k">今天 · 第 ${t} / 30 天</div><div class="v">${esc(SC.meta.level)} · 每天 ${esc(SC.meta.minutes)} 分钟 · 5 词块 + 1 句型</div></div><button class="btn sm" onclick="scGo(${t})">回到今天 →</button></div>`
    : `<div class="p26-banner"><div class="tx"><div class="k">30 天句子生成训练营 · ${esc(SC.meta.start)} → ${esc(SC.meta.end)}</div><div class="v">${dayDiff(TODAY, SC.meta.start) < 0 ? '计划尚未开始，可先预览任意一天' : '计划已结束，可回看任意一天'}</div></div></div>`;
  /* 选天：按阶段分组的紧凑按钮 */
  const picker = SC.stages.map(s => {
    const btns = SC.days.filter(x => x.d >= s.from && x.d <= s.to).map(x =>
      `<button class="sc-pick ${x.d === d.d ? 'on' : ''}" onclick="scGo(${x.d})" title="${esc(x.theme)}">${String(x.d).padStart(2, '0')}</button>`).join('');
    return `<div class="sc-pick-g"><div class="sc-pick-l">第 ${s.n} 周 · ${esc(s.name)}</div><div class="sc-pick-row">${btns}</div></div>`;
  }).join('');
  /* 30 天大纲表 */
  const outline = SC.days.map(x => `<tr><td>D${String(x.d).padStart(2, '0')}</td><td>${esc(x.theme)}</td><td>${esc((x.chunks || []).join(' / '))}</td><td class="pt-code">${esc(x.frame)}</td></tr>`).join('');
  const flow = SC.flow.map(f => `<tr><td>${esc(f.name)}</td><td>${esc(f.min)}</td><td>${esc(f.how)}</td></tr>`).join('');
  const check = `<table class="hf-table"><thead><tr>${SC.check.heads.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${SC.check.rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  const principles = SC.principles.map(p => `<div class="hf-prob"><b>${p.n}. ${esc(p.title)}</b>：${esc(p.body)}${p.examples.length ? '<div class="gm-pts" style="margin-top:6px">' + p.examples.map(e => `<span class="gm-pt">${esc(e)}</span>`).join('') + '</div>' : ''}</div>`).join('');
  const schedule = SC.schedule.map(s => `<div class="hf-corr"><span class="sf-n">${esc(s.part)}</span><b>${esc(s.min)}</b></div>`).join('');
  $('#content').innerHTML = `<section class="card">
    <h2>${esc(SC.meta.title)}</h2>
    <p class="muted" style="margin:6px 0 14px;line-height:1.8">${esc(SC.meta.problem)} ${esc(SC.meta.core)} ${esc(SC.meta.path)}</p>
    ${banner}
    <details class="fold"><summary>选一天（30 课，按 4 周分组）</summary><div class="fc">${picker}</div></details>
    ${scDayHtml(d)}
    ${scReportHtml(scReportOf(d))}
    <details class="fold" style="margin-top:16px"><summary>30 天大纲 · 主题 / 词块 / 句型</summary><div class="fc"><table class="hf-table"><thead><tr><th>天</th><th>主题</th><th>词块</th><th>句型</th></tr></thead><tbody>${outline}</tbody></table></div></details>
    <details class="fold"><summary>四阶段目标与重点</summary><div class="fc">${SC.stages.map(s => `<div class="hf-prob"><b>第 ${s.n} 周 · ${esc(s.name)}（${esc(s.range)}）</b><br>目标：${esc(s.goal)}<br>重点：${esc(s.focus)}</div>`).join('')}</div></details>
    <details class="fold"><summary>每天 5 环节 + 整体学习安排</summary><div class="fc">
      <table class="hf-table"><thead><tr><th>环节</th><th>时间</th><th>怎么做</th></tr></thead><tbody>${flow}</tbody></table>
      <div class="hf-sec">每日整体安排</div>${schedule}
      <div class="hf-note">${esc(SC.scheduleNote)}</div></div></details>
    <details class="fold"><summary>每周怎么判断有没有进步</summary><div class="fc"><div class="hf-note">${esc(SC.check.note)}</div>${check}</div></details>
    <details class="fold"><summary>三原则 · 不要让训练变成背答案</summary><div class="fc">${principles}</div></details>
    <details class="fold"><summary>通用 AI 陪练指令全文</summary><div class="fc pt-pre">${esc(SC.prompt.join('\n'))}</div></details>
    <div class="hf-note" style="margin-top:14px">${esc(SC.meta.rule)} ${esc(SC.advice)}</div>
  </section>`;
}

/* 首页「句子生成训练」卡（2026-12-08 用户要求并入每日任务，不再单列功能栏）。
   复用句子训练营的只读数据 + 复制提示词函数；默认显示当天课，可折叠选课与看全文。
   仍是只读展示：不写学习分值、不点亮成长树，完成情况由手动打卡自证。 */
function sentenceCard() {
  if (!SC) return '';
  const d = scSelected();
  const t = scTodayDay();
  const st = scStageOf(d);
  const chunks = (d.chunks || []).map(c => `<span class="gm-pt">${esc(c)}</span>`).join('');
  /* 标题栏右侧只保留「第几天」这一必要信息；计划开始日、回看等解释性文字已按用户要求去掉 */
  const head = t ? `今天 · 第 ${t} / 30 天` : `第 ${d.d} / 30 天`;
  return `<div class="task" data-task="sentence">
    <div class="th"><div class="t">句子生成训练</div><span class="pill ${t ? 'green' : ''}">${head}</span></div>
    <div class="tb">
      <div class="sc-day" style="margin-top:0">
        <div class="sc-day-h">
          <div><div class="sc-dn">D${String(d.d).padStart(2, '0')}<span class="sc-of">/ 30</span>${d.d === t ? '<span class="pill sc-today">今天</span>' : ''}</div>
          <div class="sc-th">${esc(d.theme)}</div></div>
          <div class="sc-meta">${st ? `<span class="pill">${esc(st.name)}</span>` : ''}</div>
        </div>
        <div class="sc-sec">今天的 5 个词块</div><div class="gm-pts">${chunks}</div>
        <div class="sc-sec">句型框架</div><div class="sc-frame">${esc(d.frame)}</div>
        <div class="sc-sec">今天怎么练</div><div class="sc-drill">${esc(d.drill)}</div>
        <div class="sc-actions">
          <button class="btn"onclick="copyScPrompt(${d.d})">复制今日 AI 训练指令</button>
          <button class="btn ghost sm" onclick="scCardToggle(${d.d})">查看提示词全文</button>
        </div>
        <div class="sc-promptbox" id="scCardBox" style="display:none"><div class="pt-pre"></div></div>
      </div>
      ${scReportHtml(scReportOf(d))}
      <details class="fold" style="margin-top:12px"><summary>选一天</summary><div class="fc">
        ${SC.stages.map(s => {
          const btns = SC.days.filter(x => x.d >= s.from && x.d <= s.to).map(x =>
            `<button class="sc-pick ${x.d === d.d ? 'on' : ''}" onclick="scCardGo(${x.d})" title="${esc(x.theme)}">${String(x.d).padStart(2, '0')}</button>`).join('');
          return `<div class="sc-pick-g"><div class="sc-pick-l">第 ${s.n} 周 · ${esc(s.name)}</div><div class="sc-pick-row">${btns}</div></div>`;
        }).join('')}
      </div></details>
    </div>
    <div class="tf"><button class="btn ghost sm"onclick="page('notes')">易错点记到学习笔记 →</button></div>
  </div>`;
}
function scCardToggle(day) {
  const box = document.getElementById('scCardBox');
  if (!box) return;
  const d = scDays().find(x => x.d === day) || scSelected();
  const show = box.style.display === 'none';
  if (show) box.querySelector('.pt-pre').textContent = scPrompt(d);
  box.style.display = show ? 'block' : 'none';
}
function scCardGo(day) { scSel = day; render(); }

/* ==================================================================
   我的学习笔记（用户 2026-12-08 要求）
   - 把本机「所有真实学习报告」按易错知识点自动归类，做成右侧便利贴，可折叠。
   - 归类规则 NOTE_RULES 只是「筛子」+ 通用知识点提示（会明确标注，非用户记录）；
     便利贴里列出的每一条句子 / 易错点都来自真实记录，绝不编造。
   - 数据源：错句本 db.wrong（已聚合 DAY2 中译英 / DAY2_ORAL 口语复述 / 线下中译英）
            + warmup.reports 的高频易错点 + EN-D02 handoff 的反复问题。
   ================================================================== */
const NOTE_RULES = [
  { id:'third', emoji: '', name:'第三人称单数 · 主谓一致',
    tip:'主语是 he / she / it / someone / 单数先行词时，一般现在时动词加 s/es；否定和疑问用 doesn\'t / does + 动词原形。',
    kw:['第三人称单数','三单','主谓一致','第三人称','doesn\'t','listens','meets','runs','she listen','he dont','she meet','someone','who likes','who get'] },
  { id:'tense', emoji: '', name:'时态混淆 · 现在 / 过去 / 进行',
    tip:'已经发生的事用一般过去时（动词过去式）；习惯动作用一般现在时；正在发生用现在进行时。',
    kw:['时态','过去式','一般过去','过去','got up','went','ate','cooked','drank','yesterday','现在进行时','was','现在时','今天我八点半','slept'] },
  { id:'prep', emoji: '', name:'介词 · 时间与固定用法',
    tip:'in + 上午/下午/晚上/月/年；on + 具体某天或周末；at + 具体时间点；询问餐食提供内容用 for。',
    kw:['介词','in the evening','in the morning','in the afternoon','on the weekend','on weekends','at weekend','at eight','in the kitchen','on my phone','for dessert','for breakfast','in its place'] },
  { id:'noun', emoji: '', name:'名词单复数 · 冠词',
    tip:'泛指一类用复数；a/an 后接单数可数名词；不可数名词、复数泛指和三餐前通常不加 a/the。',
    kw:['名词','复数','单数','冠词','零冠词','不可数','不加 the','a little','a cup','story','movies','stories','with a towel','wring out the towel','milk and eggs'] },
  { id:'colloc', emoji: '', name:'固定搭配 · 动词形式',
    tip:'need to + 动词原形；be responsible for + doing；like / enjoy + doing；情态动词后接动词原形。',
    kw:['搭配','need to','responsible for','like 后','like doing','be able to','情态动词','may not can','listen to','a lot of','fold up','have seconds','have breakfast','set the table'] },
  { id:'pronoun', emoji: '', name:'代词指代 · it / them / 反身 / 物主',
    tip:'指代单数东西用 it、复数用 them；「为自己」用反身代词 myself；物品归位用 its place。',
    kw:['代词','反身','myself','it → them','指代','用 it','them very much','in its place'] },
  { id:'aux', emoji: '', name:'助动词一致 · Do / Does / Be',
    tip:'复数主语用 Do / don\'t，第三人称单数用 Does / doesn\'t，后面接动词原形；形容词前用 be 动词，不与 do 混用。',
    kw:['助动词','does they','dont','didn\'t','do they','doesn\'t','i don\'t sure','i\'m not fully understand','be not sure'] },
  { id:'pos', emoji: '', name:'词性 · 比较级',
    tip:'形容词修饰状态（soft / messy），名词用 such a + 名词；单音节形容词比较级直接加 -er，不再叠 more。',
    kw:['词性','比较级','more cleaner','softy','such a mess','gets messy','mess'] },
  { id:'freq', emoji: '', name:'频率表达 · 冗余',
    tip:'once a week 每周一次；usually / often 已含频率，不必再叠 every day。',
    kw:['频率','once a week','every day','usually','冗余','重复','every weekend'] },
  { id:'word', emoji: '', name:'选词与拼写',
    tip:'注意形近 / 义近词：go to bed 不是 bite；避免中式直译，系统学一门语言用 study 更自然。',
    kw:['拼写','选词','bite','study','wonderful','very','worry','中式直译','have pee','sleepy','asleep','cleanser','cleaner'] }
];
/* 固定搭配短语清单（用户 2026-12-09 要求：先列搭配本身、不要只列整句）。
   只从两个真实源取短语，绝不凭空生成：
   ① 主题预热 topics[].phrases —— 每个话题的英中对照短语表；
   ② 学习交接记录 handoffs[].patterns 里 grammar 含「搭配」的 pattern + example。
   按英文短语去重，保留中文释义与来源话题，供 colloc 便利贴优先展示。 */
function collocPhrases() {
  const seen = new Map();
  const add = (en, zh, src) => {
    en = String(en || '').trim();
    if (!en) return;
    const k = en.toLowerCase();
    if (!seen.has(k)) seen.set(k, { en, zh: String(zh || '').trim(), src });
  };
  /* ① 主题预热：各话题的英中短语表 */
  ((window.__WARMUP__ || {}).topics || []).forEach(t => {
    (t.phrases || []).forEach(p => {
      if (Array.isArray(p)) add(p[0], p[1], t.zh || t.en || '主题预热');
    });
  });
  /* ② 交接记录：grammar 明确标为「固定搭配」的句型 */
  dailyHandoffs().forEach(H => {
    (H.patterns || []).forEach(p => {
      if (/搭配/.test(p.grammar || '')) add(p.pattern, p.example, (H.key || '学习记录') + ' · 固定搭配');
    });
  });
  return Array.from(seen.values());
}

/* 固定搭配按「生活场景」分组（用户 2026-12-09 要求）。
   场景名取自主题预热的真实话题；只是把已去重的真实短语按来源话题重新归类，零编造。
   交接记录里标注「固定搭配」的短语（如 go for a walk）归入「学习记录里的高频搭配」。 */
const COLLOC_SCENES = [
  { match: '自我介绍与寒暄', name: '自我介绍与寒暄', emoji: ''},
  { match: '描述工作日常', name: '工作日常', emoji: ''},
  { match: '谈论爱好与兴趣', name: '爱好与兴趣', emoji: ''},
  { match: '日常生活与作息', name: '日常作息', emoji: ''},
  { match: '周末与最近发生的事', name: '周末与近况', emoji: ''},
  { match: '咖啡馆点单', name: '咖啡馆点单', emoji: ''},
  { match: '餐厅点餐与用餐', name: '餐厅用餐', emoji: ''},
  { match: '超市购物与结账', name: '超市购物', emoji: ''},
  { match: '问路与公共交通', name: '问路与交通', emoji: ''},
  { match: '预约与到店服务', name: '预约与到店', emoji: ''}
];
function collocScenes() {
  const all = collocPhrases();
  const groups = COLLOC_SCENES.map(s => ({ name: s.name, emoji: s.emoji, items: [] }));
  const extra = { name: '学习记录里的高频搭配', emoji: '', items: [] };
  all.forEach(p => {
    const idx = COLLOC_SCENES.findIndex(s => (p.src || '').indexOf(s.match) >= 0);
    (idx >= 0 ? groups[idx] : extra).items.push(p);
  });
  return groups.filter(g => g.items.length).concat(extra.items.length ? [extra] : []);
}

/* ===== 书名词块库（bookCollocations.js，2026-12-09 新增）=====
   数据来自《English Collocations in Use Intermediate》，逐字照录、每条带 unit + 印刷页码。
   用户诉求：词块按场景学，场景跟当天口语话题一致——今天口语话题是什么场景，
   就重点学那个场景的书名词块。scene 字段与 warmup.js 话题 id 对齐。 */
function bookCollocAll() { return (window.__BOOKCOLLOC__ || {}).items || []; }
/* 取与某个口语话题 id 对齐的词块；没有精确命中时返回空数组（不编造、不硬凑） */
function bookCollocByScene(sceneId) {
  if (!sceneId) return [];
  return bookCollocAll().filter(x => x.scene === sceneId);
}
/* 当天话题场景的书名词块：跟随 wuPick() 选中的口语话题 */
function bookCollocToday() {
  const t = typeof wuPick === 'function' ? wuPick() : null;
  return t ? { topic: t, items: bookCollocByScene(t.id) } : { topic: null, items: [] };
}
/* 按 bookScene（书的主题场景）分组，供笔记本分场景展示 */
function bookCollocGroups() {
  const map = new Map();
  bookCollocAll().forEach(x => {
    const k = x.bookScene || '其它';
    if (!map.has(k)) map.set(k, []);
    map.get(k).push(x);
  });
  return Array.from(map, ([name, items]) => ({ name, items }));
}
/* 词块条目 HTML（带 unit/页码来源角标）。
   withMark=true 时带涂色按钮（笔记页用）；false 时纯展示（首页用，避免首页误触切页）。
   keyPrefix 区分不同位置的标记 key，首页与笔记页互不干扰。 */
function bookCollocChipHtml(x, keyPrefix, withMark) {
  const k = (keyPrefix || 'bk') + '|' + x.en.toLowerCase();
  const mk = (db.noteMarks || {})[k];
  const src = 'Unit ' + x.unit + ' · 书 p.' + x.page;
  const mark = withMark ? markWidgetHtml(k) : '';
  return `<span class="ns-chip bk-chip" ${withMark ? `data-mk="${esc(k)}"` : ''} style="--mk:${(MARK_COLORS.find(c => c.id === mk) || {}).color || 'transparent'}" title="${esc(src)}"><b>${esc(x.en)}</b>${x.zh ? `<em>${esc(x.zh)}</em>` : ''}<sup class="bk-src">U${x.unit}/p${x.page}</sup>${mark}</span>`;
}
/* 首页预热卡里的「今日场景词块」：跟当天口语话题走，话题场景变、词块场景就变。
   首页只展示当天场景的几条（纯展示、不涂色）；完整分类与涂色在 我的学习笔记 → 固定搭配 → 书名词块。
   话题无对应词块时如实说明，不拿别的场景凑数。 */
function bookTodayBlock(t) {
  if (!t) return '';
  const items = bookCollocByScene(t.id);
  const head = `<div class="wu-sec-h"><span class="t">今日场景词块 · ${esc(t.zh)}</span></div>`;
  if (!items.length) {
    return `<div class="wu-sec book-today">${head}<div class="faint" style="padding:8px 2px">暂无该场景词条。</div></div>`;
  }
  const chips = items.map(x => bookCollocChipHtml(x, 'bk', false)).join('');
  return `<div class="wu-sec book-today">${head}<div class="ns-scene-chips">${chips}</div>
    <div class="faint"style="margin-top:8px">共 ${items.length} 条 · 右上 <b>U单元/页码</b>可在原书核对 · 涂色与全部场景见「 我的学习笔记 → 固定搭配」</div>
  </div>`;
}
/* 书的全部词块：按 bookScene 分组（供首页折叠区复用） */
function bookGroupsHtml() {
  return bookCollocGroups().map(g => `<div class="ns-scene">
    <div class="ns-scene-h"><b>${esc(g.name)}</b><span class="ns-scene-n">${g.items.length} 条</span></div>
    <div class="ns-scene-chips">${g.items.map(x => bookCollocChipHtml(x, 'bk', true)).join('')}</div>
  </div>`).join('');
}

/* ==================================================================
   《说出美国人的每一天 · 英语会话 8000 句》book8000.js 访问层
   （用户 2026-12-17 要求：以后每天从这个书里按顺序学一个话题）
   结构：chapters[idx] → sections[idx] → topics[seq,no,zh,en,lines,vocab]
   只读展示 + 生成提示词 + 点亮成长树，不写学习数据（完成记录存 db.topicsDone）。 */
function book8() {
  try {
    if (window.__BOOK_CUSTOM__) return window.__BOOK_CUSTOM__;
    const saved = localStorage.getItem('englishAtelierBook');
    if (saved) { window.__BOOK_CUSTOM__ = JSON.parse(saved); return window.__BOOK_CUSTOM__; }
  } catch (e) {}
  return window.__BOOK8000__ || null;
}
function pickBookFile() {
  const inp = document.createElement('input');
  inp.type = 'file';
  inp.accept = '.json,.js';
  inp.onchange = e => {
    const f = e.target.files[0]; if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        let raw = String(r.result || '').trim();
        let data = null;
        if (/\.json$/i.test(f.name) || raw.startsWith('{')) {
          data = JSON.parse(raw);
        } else {
          const m = raw.match(/window\.__BOOK8000__\s*=\s*([\s\S]*?);?\s*$/);
          if (m) data = (new Function('return (' + m[1] + ')'))();
          else throw new Error('未识别到 window.__BOOK8000__ = {...} 格式');
        }
        if (!data || !Array.isArray(data.chapters)) throw new Error('缺少 chapters 数组');
        localStorage.setItem('englishAtelierBook', JSON.stringify(data));
        window.__BOOK_CUSTOM__ = data;
        selectedPaperKey = '';
        render();
        toast('词库已导入：' + data.chapters.length + ' 章');
      } catch (err) { toast('词库导入失败：' + err.message); }
    };
    r.readAsText(f);
  };
  inp.click();
}
/* 拍平：所有话题单元，带所属章/节定位 */
function book8Flat() {
  const B = book8(); if (!B) return [];
  const out = [];
  (B.chapters || []).forEach(ch => (ch.sections || []).forEach(sec =>
    (sec.topics || []).forEach(t => out.push({ ch: ch, sec: sec, topic: t, key: `${ch.idx}-${sec.idx}-${t.no}` }))));
  return out;
}
function book8Chapter(idx) { const B = book8(); return B && (B.chapters || []).find(c => String(c.idx) === String(idx)); }
/* 话题完成 key 约定：`章-节-话题no` */
function topicKey(chIdx, secIdx, tNo) { return `${chIdx}-${secIdx}-${tNo}`; }
function topicDone(key) { return !!(db.topicsDone || {})[key]; }
function markTopicDone(key, label) {
  db.topicsDone ||= {};
  if (topicDone(key)) return;
  db.topicsDone[key] = { date: TODAY, label: label || '' };
  save();
}
/* 每日话题：按书顺序自动推进。已完成的话题跳过，取第一个未完成的。
   完成进度 = 已完成话题数 / 总话题数（447），据此算今天是全书第几个话题。
   若用户手动「设为今日话题」，优先用该话题（存 sessionStorage，刷新失效、回到自动推进）。 */
function topicToday() {
  const flat = book8Flat();
  if (!flat.length) return null;
  const manual = sessionStorage.getItem('topicManualKey');
  if (manual) {
    const m = flat.find(f => f.key === manual);
    if (m) return m;
  }
  const first = flat.find(f => !topicDone(f.key));
  return first || flat[flat.length - 1];
}
function setTodayTopic(key) {
  sessionStorage.setItem('topicManualKey', key);
  page('home');
}
function clearManualTopic() {
  sessionStorage.removeItem('topicManualKey');
  render();
}
function topicProgress() {
  const flat = book8Flat();
  const done = flat.filter(f => topicDone(f.key)).length;
  return { done, total: flat.length, pct: flat.length ? Math.round(done / flat.length * 100) : 0 };
}
/* 当天话题的全部词块：节首主题词表 + 话题内嵌词块注解，合并去重 */
function topicVocab(flat) {
  const seen = new Set(); const out = [];
  const add = (en, zh) => {
    en = String(en || '').trim(); zh = String(zh || '').trim();
    if (!en || seen.has(en.toLowerCase())) return;
    seen.add(en.toLowerCase()); out.push({ en, zh });
  };
  (flat.sec.vocab || []).forEach(v => add(v.en, v.zh));
  (flat.topic.vocab || []).forEach(v => add(v.en, v.zh));
  return out;
}
/* 当天话题的完整提示词（自包含，发给任意 AI 可直接开练）。
   含：话题定位 → 词块 → 会话句子（中译英 + 模拟对话）→ 最近补强点 → 教学规则 → 出报告要求。 */
function topicPrompt(flat) {
  if (!flat) return '';
  const t = flat.topic;
  const vocab = topicVocab(flat);
  const rein = activeReinforce();
  const lines = t.lines || [];
  const L = [
    '请担任我的英语场景口语教练，带我完成今天的「主动句子生成 + 场景迁移训练」（总时长 30–40 分钟）。',
    '今日场景：' + t.zh + ' · ' + t.en,
    '来源：《英语会话8000句》' + flat.key,
    '我的水平 A2–B1，目标是日常自然沟通，从「认识表达」过渡到「能主动造句并在真实交流中说出」。',
    '',
    '【严禁跑偏 · 锁定今日子话题】',
    '今天只学习上面「' + t.zh + '（' + t.en + '）」这一节里的全部词块和全部会话句子。',
    '1. 严禁延伸到其他话题、生活闲聊或书外无关场景。',
    '2. 如果我回答跑偏了，简短回应一句后立刻拉回当前子话题的下一个词块、造句题或原书句子。',
    '3. 不要替换成书外生词或新话题；所有例句、中文造句提示和场景对话都必须围绕下面列出的原书词块和句型。',
    '4. 下面列出的每一个词块和每一句原书会话句子都必须覆盖到，不要跳过。',
    '',
    '【今日必学全部材料 · 必须全部覆盖】',
    ...vocab.map(v => '词块 ' + v.en + ' = ' + v.zh),
    ...lines.map(l => '原句 ' + l.en + ' = ' + l.zh),
    '',
    '【严格按以下四个阶段带我学习，不要跳步】',
    '【第一阶段：用英语解释单词（重点规则）】',
    '1. 每次只给我一个今天的单词/词块，让我用英语来解释它（先不要直接给中文或英文释义）。',
    '2. 等我说完后，你必须先直接指出我回答中的语法错误点（说明错在哪里，为什么错）。',
    '3. 然后基于我原本的表达进行适当修改，给出一个更地道、语法正确的解释版本（不要完全重写成我陌生的复杂句子）。',
    '4. 给我正确版本后，要求我跟读/复述 2～3 遍。',
    '5. 只有在我读完并明确表示“我会了”，或者你确认我已经掌握之后，才能进入下一个单词的学习，绝对不要直接跳到下一个词。',
    '【第二阶段：核心句型跟读与造句】',
    '逐句带我练习今天的核心句型，每句同样要求我重复 2～3 遍确认熟练后再继续；并穿插简短的中文提示让我主动造句输出。',
    '【第三阶段：场景对话】',
    '根据今天「' + t.zh + '」的主题设定真实生活场景，引导我自然运用今天学到的表达进行多轮对话（聊偏时立刻拉回）。',
    '【第四阶段：复述与总结】',
    '让我不看提示用自己的话复述今天的内容，结束后生成包含“基本信息、语法纠错、实用表达表格、需要复习的语法、表现总结、下次学习建议”的 Markdown 学习报告。',
    '',
    '【陪练规则】',
    '1. 不要全程只用英语提问：造句练习阶段用「中文提示 → 我用英语造句」；对话阶段根据场景需要给中文情境提示。',
    '2. 每次只发一个任务并等我回答，不要一次展示全部答案，不要自行替我回答，不要提前宣布完成。',
    '3. 我卡住时不要立刻给完整英文答案：先让我自己尝试组织英语，必要时只给一点中文拆解或关键词提示。',
    '4. 纠错时不要只给正确句子，要简短说明为什么原来的表达不自然或有语法问题，并让我用正确说法重说一遍。',
    '5. 口语模式下等我说 It is over 再统一反馈；文字模式下每题等待我的回复。每阶段结束简短告知进度。',
    '',
    '【中途中断 / 语音限额 · 滚雪球累计交接规则】',
    '如果训练中途你的语音功能没有额度/限额了，或者我说“暂停 / 换下一个 AI / 生成当前学习报告”，请立刻按以下规则生成「累计学习报告」：',
    '1. 严格区分：只记录目前为止真实完成的内容，未学完的部分绝不虚标为完成。',
    '2. **累计汇总（核心铁律）**：如果你收到的指令里已经带有前面 AI（第 1 个、第 2 个……）的学习报告或记录，你必须把**前面所有 AI 的记录 + 你这一轮自己的记录**完整合并、原样保留（尤其是每一轮真实暴露的语法错误：原句、改法、中文解释、错误类型，一条都不能丢），形成「到目前为止的累计报告」。',
    '3. 在累计报告末尾单独附上一块「## 给下一个 AI 的接续指令」，写成一段**可直接复制粘贴给下一个 AI 的完整自包含指令**，必须完整包含以下 4 项：',
    '   - 今日场景与来源：' + t.zh + ' · ' + t.en + '（《英语会话8000句》' + flat.key + '），目标水平 A2–B1，严禁跑偏到其他话题。',
    '   - **嵌入累计报告全文**：把到目前为止**前面所有 AI + 你本轮**的累计学习报告原样附在指令里（写明已完成第几阶段、已掌握哪些词块/原句不要重复练、以及累计全部真实语法错误清单）。',
    '   - 剩余未完成任务：把剩下还没学的词块、原句和剩余阶段逐条原样列出来（不要漏掉任何一条）。',
    '   - 接续与再次交接要求：明确要求下一个 AI 从「下一个未完成的词块/原句/阶段」直接继续，沿用同样的陪练规则（词块阶段先让我用英语解释 → 指出语法错误并适当修改 → 跟读 2～3 遍确认掌握再换下一个；造句阶段中文提示逐句造句；一次只发一个任务并等待回复）；如果下一个 AI 也中途限额，**继续按本规则把前面所有 AI + 它自己的记录滚雪球合并**并生成下一份交接指令。',
    '4. **最后一个 AI 的总报告要求**：当你带我完成今天全部剩余内容时，必须把**前面所有 AI 交接过来的累计记录 + 你这一轮自己的记录**全部合并在一起，只输出**唯一一份**当天完整的最终 Markdown 学习报告：其中「## 语法纠错」汇总今天所有 AI 里的全部真实错误（按错误 1、错误 2……顺延编号，去重但不遗漏），「## 实用表达」全量列出今天学习的全部单词/词块和全部句型/句子，「## 表现总结」反映今天整场跨 AI 的总进度和总表现，方便我一次导入工作台。',
    '',
    '最后输出一份可复制的学习报告。**重要要求**：报告里的「## 实用表达」必须把今天学习的**全部单词/词块和全部句型/句子**原原本本全量列出来，不管我会不会、答对还是答错，全部列出（不要只挑错题或难点），方便工作台第二天全部排入复习！',
    '报告严格使用以下 Markdown 格式（语法纠错只记录真实错误，没有就写无）：',
    '## 基本信息',
    '**场景编号**：' + flat.key,
    '日期：填写今天日期（YYYY-MM-DD）',
    '今日主题：' + t.zh + ' · ' + t.en,
    '## 语法纠错',
    '### 错误 1：简短标题',
    '**我的原句**：原话',
    '**Corrected**：修改后的句子',
    '**中文解释**：原因',
    '**错误类型**：类别',
    '## 实用表达',
    '（全量列出今天学习的全部单词/词块与全部句型/句子，无论是否答对，逐条一行）',
    '| 英文表达 | 中文 | 场景 |',
    '| --- | --- | --- |',
    '## 需要复习的语法',
    '列出需要复习的知识点及练习建议。',
    '## 表现总结',
    '记录真实完成的阶段、哪些表达已能主动使用、哪些仍需提示、哪些错误反复出现。',
    '## 下一次学习建议',
    '列出明天需要重点强化的内容（明天从下一子话题继续）。',
    '## 给下一个 AI 的接续指令（仅中途中断 / 语音限额时填写）',
    '用代码块输出一段可直接复制的完整交接指令，必须包含：① 今日场景与来源；② **前面所有 AI + 本轮的累计学习报告全文**（已完成阶段、已掌握词块/原句、累计全部真实语法错误）；③ 剩余未完成的词块/原句/阶段清单；④ 指令下一个 AI 从下一未完成项无缝接续，沿用同样陪练规则，若再限额则继续滚雪球合并，全部练完后合并输出唯一一份当天完整总报告。',
    '',
    '现在只开始第一阶段的第 1 个词块：先列出英文单词/词块，不要给中文或英文释义，等我先用简单英语解释它。'
  ];
  if (rein.length) L.splice(6, 0, '最近待补强：', ...rein.map(r => r.title + '：' + r.detail + '；原句与改法 ' + (r.practice || '') + '。请结合今日话题加入针对性练习。'));
  return L.join('\n');
}

/* ==================================================================
   补强点机制（用户 2026-12-17 要求）
   AI 在陪练中发现的语法 / 句型框架弱点，生成对应练习；
   工作台把「待补强点」存入 db.reinforce，接下来几天自动排入每日练习，
   并在成长树里显示为可点亮的补强点。练完可标记 done。 */
function activeReinforce() { return (db.reinforce || []).filter(r => !r.done); }
function addReinforce(title, detail, practice) {
  db.reinforce ||= [];
  const id = 'rf' + Date.now();
  db.reinforce.push({ id, date: TODAY, title: title || '', detail: detail || '', practice: practice || '', done: false });
  save();
  return id;
}
function toggleReinforce(id) {
  const r = (db.reinforce || []).find(x => x.id === id);
  if (r) { r.done = !r.done; save(); }
  render();
}
function removeReinforce(id) {
  db.reinforce = (db.reinforce || []).filter(x => x.id !== id);
  save(); render();
}
/* 手动加补强点弹窗 */
function addReinforceModal() {
  modal('加一个补强点', `
    <label class="fl">弱点标题（例：时态一致性 / when 从句时态）</label>
    <input id="rfTitle" class="fi" placeholder="例：过去时态不一致">
    <label class="fl">具体表现（AI 发现的错误）</label>
    <textarea id="rfDetail" class="ft" placeholder="例：说过去的事时，动词还停在原形，如 I leave → I went"></textarea>
    <label class="fl">对应练习（可选）</label>
    <textarea id="rfPractice" class="ft" placeholder="例：用 go/went、eat/ate 各造 3 句讲昨天"></textarea>
    <button class="btn" onclick="saveReinforce()">保存补强点</button>
  `);
}
function saveReinforce() {
  const title = $('#rfTitle').value.trim();
  const detail = $('#rfDetail').value.trim();
  const practice = $('#rfPractice').value.trim();
  if (!title) { toast('标题不能为空'); return; }
  addReinforce(title, detail, practice);
  closeModal(); render();
}

/* 精选知识点（用户 2026-12-12 要求：把「词块中间 a/the/复数/不加」答疑整理进学习笔记）。
   注意口径：这是「通用知识点整理」，不是用户的真实错题记录，卡片上明确标注来源，
   与 NOTE_RULES 的「通用知识点提示」同一性质，绝不冒充用户学过的实证。 */
const FEATURED_KNOWLEDGE = [{
  id: 'article-a-the', emoji: '', name: '精选知识点 · 词块中间带不带 the / a',
  tip: '通用语法知识整理（非你的真实错句记录），2026-12-12 答疑沉淀。词块里的 a/the 是词块自带的一部分，整块背，不要临场推理。',
  markKey: ' featured|article-a-the',
  html: `<div class="fk-card">
    <div class="fk-h">一句话：先问「是固定说法吗」，再按 a / the / 复数 / 不加 四选一</div>
    <div class="fk-rule"><b>没定就 a</b> · 做「一次」动作、随便一个、第一次提 → go for <b>a</b> walk / take <b>a</b> shower / watch <b>a</b> movie</div>
    <div class="fk-rule"><b>定了就 the</b> · 你我都知道的那一个、或固定场所搭配 → watch <b>the</b> movie（昨天聊的那部）/ go to <b>the</b> gym / in <b>the</b> morning</div>
    <div class="fk-rule"><b>说一类用复数</b> · 泛指一类事、一种习惯 → watch <b>movies</b> / read <b>books</b> / on <b>weekends</b></div>
    <div class="fk-rule"><b>固定场合直接裸</b> · 三餐、球类、go home 等 → have breakfast / play basketball / go home</div>
    <div class="fk-scene"><b>同一个 movie，三种画面</b>（别当填空题做）：
      <div>watch <b>a</b> movie = 今晚随便找部片，还没定哪部</div>
      <div>watch <b>the</b> movie = 就看昨天聊过、你我都知道的那部</div>
      <div>watch <b>movies</b> = 说「看电影」这个爱好，不指哪一部</div>
    </div>
    <div class="fk-note">纠偏：watch movie 站不住（可数名词不能裸奔）；go for <b>a</b> walk 才是地道说法，不是 the。口诀：没定就 a，定了就 the，说一类用复数，固定场合直接裸。</div>
  </div>`
}];

/* 汇总本机真实记录：错句本 + 口语报告高频易错点 + EN-D02 反复问题 */
function noteRecords() {
  const out = [];
  (db.wrong || []).forEach(w => out.push({
    key: w.key || ('w|' + w.title), zh: w.title || '', mine: w.mine || '', correct: w.corrected || '',
    explain: w.explain || '', type: w.type || '', source: '错句本', date: w.first || ''
  }));
  ((window.__WARMUP__ || {}).reports || []).forEach(r => {
    (r.sections || []).filter(s => s.kind === 'warn').forEach(s =>
      (s.items || []).forEach((x, i) => out.push({
        key: 'rp|' + r.date + '|' + i, zh: '', mine: '', correct: '', explain: x,
        type: s.name || '高频易错点', source: r.title || '口语练习报告', date: r.date || ''
      })));
  });
  /* 交接记录（可多份：EN-D02 / EN-D03…），每份的「反复出现的问题」都进便利贴 */
  dailyHandoffs().forEach(H => (H.problems || []).forEach((p, i) => out.push({
    key: 'hf|' + (H.key || H.date) + '|' + i, zh: '', mine: '', correct: '', explain: p.detail || '',
    type: p.name || '反复出现的问题', source: (H.key || '学习交接记录') + ' 学习交接记录', date: H.date || ''
  })));
  return out;
}
/* 按知识点归类：一条真实记录可同时命中多个知识点（如三单 + 介词），便于集中复习 */
function noteInsights() {
  const recs = noteRecords();
  const groups = NOTE_RULES.map(r => Object.assign({}, r, { items: [], hit: 0 }));
  const other = { id:'other', emoji: '', name:'其它 · 待归类', tip:'这些记录暂未匹配到上面的知识点，点开逐条看。', items:[], hit:0 };
  recs.forEach(rec => {
    const hay = [rec.zh, rec.mine, rec.correct, rec.explain, rec.type].join(' ').toLowerCase();
    let placed = false;
    groups.forEach(g => {
      if (g.kw.some(k => hay.indexOf(String(k).toLowerCase()) >= 0)) { g.items.push(rec); g.hit++; placed = true; }
    });
    if (!placed) { other.items.push(rec); other.hit++; }
  });
  const list = groups.filter(g => g.hit > 0);
  if (other.hit) list.push(other);
  return { total: recs.length, groups: list };
}
let noteFilter = 'all';   /* 'all' | 分类id | 'fav'（只看我的收藏，与笔记取交集） */
let noteOpenState = {};   /* {分类id: true=展开}：涂色/调色板操作重渲染前记住展开状态，避免整章折回 */
let bookFoldOpen = false; /* 书名词块折叠区的展开态，涂色重渲染后恢复 */
let noteMarkedOnly = false; /* 只列有标记：仅显示被涂色过的条目 / 短语 */
function setNoteFilter(id) { noteFilter = id; notesPage(); }
function toggleMarkedOnly() {
  noteMarkedOnly = !noteMarkedOnly;
  notesPage();
  toast(noteMarkedOnly ? '只列有标记的条目 ': '显示全部条目');
}
function noteMarked(k) { return !!(db.noteMarks || {})[k]; }
function isFavKey(k) { return !!(db.favs || {})[k]; }
function favCount() { return Object.keys(db.favs || {}).length; }
function isFavFilter() { return noteFilter === 'fav'; }
/* 书名词块在「只列有标记 / 我的收藏」下过滤：只留被涂色的 chip，空场景不显示。
   收藏目前只作用于错句条目，书名词块无独立收藏入口，故收藏筛选下不展示词块。 */
function filteredBookGroupsHtml() {
  if (isFavFilter()) return '';
  const groups = bookCollocGroups().map(g => Object.assign({}, g, {
    items: g.items.filter(x => noteMarked('bk|' + x.en.toLowerCase()))
  })).filter(g => g.items.length);
  return groups.map(g => `<div class="ns-scene"><div class="ns-scene-h"><b>${esc(g.name)}</b><span class="ns-scene-n">${g.items.length} 条</span></div>
    <div class="ns-scene-chips">${g.items.map(x => bookCollocChipHtml(x, 'bk', true)).join('')}</div></div>`).join('');
}

/* ---------- 学习笔记 · 马克笔高亮（用户 2026-12-09 要求：笔记可编辑、可上色） ----------
   只改「标注颜色」这一层，绝不动真实记录内容（数据真实性纪律）。
   颜色存在 db.noteMarks = {记录key: 颜色id}，存 localStorage，随导出/导入带走。
   记录 key 用 noteRecords() 自带的 it.key；固定搭配短语没有 key，用 'ph|'+英文 作稳定 key。 */
const MARK_COLORS = [
  { id: 'yellow', name: '黄', color: '#F7E36B' },
  { id: 'green',  name: '绿', color: '#8FD6A0' },
  { id: 'pink',   name: '粉', color: '#F6A8C0' },
  { id: 'blue',   name: '蓝', color: '#8FC7E8' },
  { id: 'purple', name: '紫', color: '#C3A6E6' }
];
let markOpenKey = null;   /* 当前展开调色板的条目 key，点别的会收起 */
function noteMarkKey(it) { return it.key || ('auto|' + String(it.mine || it.correct || it.explain || '').slice(0, 60)); }
function markTogglePanel(key) { markOpenKey = (markOpenKey === key ? null : key); notesPage(); }
function markSet(key, color) {
  db.noteMarks ||= {};
  if (color) db.noteMarks[key] = color; else delete db.noteMarks[key];
  markOpenKey = null; save(); notesPage();
  toast(color ? '已标记' : '已擦除');
}
function markClearAll() {
  const n = Object.keys(db.noteMarks || {}).length;
  if (!n) { toast('还没有任何标记'); return; }
  if (!confirm('擦除全部 ' + n + ' 处马克笔标记？真实笔记内容不会变。')) return;
  db.noteMarks = {}; markOpenKey = null; save(); notesPage(); toast('已擦除全部标记');
}
/* 单条记录的马克笔按钮 + 调色板；高亮作为 ns-item 的 data-mark 属性由 CSS 上色 */
function markWidgetHtml(key) {
  const cur = (db.noteMarks || {})[key];
  const open = markOpenKey === key;
  const dots = MARK_COLORS.map(c =>
    `<button class="mk-dot ${cur === c.id ? 'on' : ''}" style="--mk:${c.color}" title="${c.name}" aria-label="标记${c.name}色" onclick="markSet('${esc(key)}','${c.id}')"></button>`
  ).join('');
  const panel = open ? `<div class="mk-panel">${dots}<button class="mk-erase" title="擦除标记" onclick="markSet('${esc(key)}','')">×</button></div>` : '';
  return `<span class="mk-wrap"><button class="mk-btn ${cur ? 'has' : ''}" style="--mk:${(MARK_COLORS.find(c => c.id === cur) || {}).color || 'transparent'}" title="标记" onclick="markTogglePanel('${esc(key)}')">标记</button>${panel}</span>`;
}
function notesToggleAll(open) {
  document.querySelectorAll('#notesWall details.note-stk').forEach(d => { d.open = !!open; });
  toast(open ? '便利贴已全部展开' : '便利贴已全部折叠');
}
function noteJumpTo(id) {
  const el = document.getElementById('note-' + id);
  if (el) { el.open = true; try { el.scrollIntoView({ behavior:'smooth', block:'center' }); } catch (e) {} }
}
/* 笔记页顶部的书本主题单元浏览区：章 → 节 → 话题，点开话题看词块+句子 */
let selectedPaperKey = '';
function book8NoteHtml() {
  const B = book8();
  if (!B) return '<div class="empty">书本数据未加载。</div>';
  if (!selectedPaperKey) selectedPaperKey = (topicToday() || {}).key || '';
  return `<section class="paper-notebook"><div class="paper-label">ENGLISH / FIELD NOTES</div>
    <h2>全书学习笔记</h2><p>左侧选择章节话题，右侧查看知识与个人便签。</p>
    <div class="paper-layout"><nav class="paper-nav">
      ${(B.chapters || []).map(ch => `<details class="book-ch" ${selectedPaperKey.startsWith(ch.idx + '-') ? 'open' : ''}><summary>${esc(ch.title)}</summary>
        ${(ch.sections || []).map(sec => `<details class="book-sec" ${selectedPaperKey.startsWith(ch.idx + '-' + sec.idx + '-') ? 'open' : ''}><summary>${esc(sec.title)}</summary>
          ${(sec.topics || []).map(t => {
            const key = topicKey(ch.idx, sec.idx, t.no);
            return `<button class="paper-nav-item ${key === selectedPaperKey ? 'selected': ''}"data-paper-key="${key}"onclick="selectPaperTopic('${key}')">${topicDone(key) ? '<span class="paper-done-check" title="已学">✓</span> ' : ''}${t.no}. ${esc(t.zh)}</button>`;
          }).join('')}</details>`).join('')}</details>`).join('')}
    </nav><article id="paperDetail" class="paper-detail"></article></div></section>`;
}
function selectPaperTopic(key) {
  selectedPaperKey = key;
  stickyEditing = false;
  document.querySelectorAll('[data-paper-key]').forEach(b => b.classList.toggle('selected', b.dataset.paperKey === key));
  showPaperDetail(key);
}
let stickyEditing = false;
const STICKY_COLORS = [
  { id: 'yellow', name: '淡黄' },
  { id: 'blue',   name: '雾蓝' },
  { id: 'green',  name: '薄荷' },
  { id: 'pink',   name: '浅粉' },
  { id: 'purple', name: '浅紫' }
];
function stickyColorOf(key) {
  const saved = (db.stickyColors || {})[key] || (db.settings && db.settings.stickyColor) || 'yellow';
  return STICKY_COLORS.some(c => c.id === saved) ? saved : 'yellow';
}
function setStickyColor(encTopicKey, colorId) {
  if (!STICKY_COLORS.some(c => c.id === colorId)) return;
  const key = favDecode(encTopicKey);
  db.stickyColors ||= {};
  db.stickyColors[key] = colorId;
  db.settings ||= {};
  db.settings.stickyColor = colorId;
  save();
  const aside = document.querySelector('.paper-sticky');
  if (aside) {
    STICKY_COLORS.forEach(c => aside.classList.remove('sticky-' + c.id));
    aside.classList.add('sticky-' + colorId);
    aside.querySelectorAll('.sticky-color-dot').forEach(dot => {
      dot.classList.toggle('on', dot.dataset.color === colorId);
    });
  } else {
    showPaperDetail(key);
  }
}
function nowShortStr() {
  const d = new Date();
  const p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}
function stickyDocFromSceneNotes(key) {
  const notes = (db.sceneNotes || []).filter(n => n.topicKey === key);
  return notes.map(n => {
    const t = String(n.title || n.type || '').trim();
    const ex = String(n.explain || '').trim();
    return [t, ex].filter(Boolean).join('\n');
  }).filter(Boolean).join('\n\n');
}
function stickyDocText(key) {
  const saved = (db.stickyDocs || {})[key];
  if (saved && typeof saved.text === 'string') return saved.text;
  return stickyDocFromSceneNotes(key);
}
function renderStickyUnified(text) {
  const trimmed = String(text || '').trim();
  if (!trimmed) return '<p class="paper-sticky-empty">还没有便签内容，点右上「编辑」即可写下结论和复习要点。</p>';
  const blocks = trimmed.split(/\n{2,}/);
  return `<div class="paper-sticky-doc">${blocks.map(b => {
    const lines = b.split('\n');
    if (lines.length === 1) return `<p>${esc(lines[0])}</p>`;
    return `<p><b>${esc(lines[0])}</b><br>${lines.slice(1).map(esc).join('<br>')}</p>`;
  }).join('')}</div>`;
}
function startStickyEdit() {
  stickyEditing = true;
  showPaperDetail(selectedPaperKey);
  const ta = document.getElementById('stickyDocInput');
  if (ta) { ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); }
}
function cancelStickyEdit() {
  stickyEditing = false;
  showPaperDetail(selectedPaperKey);
}
function saveStickyDoc(encTopicKey) {
  const key = favDecode(encTopicKey);
  const ta = document.getElementById('stickyDocInput');
  if (!ta) return;
  db.stickyDocs ||= {};
  db.stickyDocs[key] = { text: ta.value, updatedAt: nowShortStr() };
  stickyEditing = false;
  save();
  showPaperDetail(key);
  toast('便签已保存');
}
function stickyColorPickerHtml(ek, activeColor) {
  return `<div class="sticky-colors" role="group" aria-label="选择便签颜色">${STICKY_COLORS.map(c =>
    `<button type="button" class="sticky-color-dot swatch-${c.id} ${activeColor === c.id ? 'on' : ''}" data-color="${c.id}" title="${c.name}" aria-label="切换为${c.name}便签" onclick="setStickyColor('${ek}','${c.id}')"></button>`
  ).join('')}</div>`;
}
/* ---------- 统一「语法内容」章节：合并各章节便利贴 + 个人整理历史笔记 ---------- */
function grammarSceneGroups() {
  const flatMap = new Map(book8Flat().map(f => [f.key, f]));
  const grouped = new Map();
  const addItem = (topicKey, item) => {
    if (!topicKey) return;
    if (!grouped.has(topicKey)) grouped.set(topicKey, { topicKey, flat: flatMap.get(topicKey) || null, items: [] });
    grouped.get(topicKey).items.push(item);
  };
  (db.sceneNotes || []).forEach(n => {
    if (!n || !n.topicKey) return;
    addItem(n.topicKey, {
      id: n.id || '',
      title: n.title || n.type || '便签知识点',
      type: n.type || '诊断建议',
      date: n.date || '',
      mine: n.mine || '',
      corrected: n.corrected || '',
      explain: n.explain || ''
    });
  });
  Object.entries(db.stickyDocs || {}).forEach(([tk, doc]) => {
    const txt = doc && typeof doc.text === 'string' ? doc.text.trim() : '';
    if (!txt || grouped.has(tk)) return;
    addItem(tk, {
      id: 'sticky|' + tk,
      title: '自定义便签',
      type: '便签',
      date: (doc.updatedAt || '').slice(0, 10),
      mine: '',
      corrected: '',
      explain: txt
    });
  });
  return Array.from(grouped.values()).sort((a, b) => a.topicKey.localeCompare(b.topicKey));
}
function grammarSceneNoteRecords() {
  const out = [];
  grammarSceneGroups().forEach(g => {
    const label = g.flat ? (g.flat.topic.no + '. ' + g.flat.topic.zh) : g.topicKey;
    const srcLabel = '章节便签 · ' + label;
    g.items.forEach((it, idx) => {
      if (/复习行动|识别干扰/.test(it.type || '') || /转写误差/.test(it.mine || '')) return;
      out.push({
        key: it.id || ('sn|' + g.topicKey + '|' + idx),
        topicKey: g.topicKey,
        zh: it.title || '',
        mine: it.mine || '',
        correct: it.corrected || '',
        explain: it.explain || '',
        type: it.type || '章节便签',
        source: srcLabel,
        date: it.date || ''
      });
    });
  });
  return out;
}
function mergedGrammarGroups() {
  const recs = [...noteRecords(), ...grammarSceneNoteRecords()];
  const seen = new Set();
  const uniq = [];
  recs.forEach(r => {
    const sig = [r.mine || '', r.correct || r.corrected || '', r.zh || ''].join('|').toLowerCase().trim();
    if (sig && sig !== '||' && seen.has(sig)) return;
    if (sig && sig !== '||') seen.add(sig);
    uniq.push(r);
  });
  const groups = NOTE_RULES.map(r => Object.assign({}, r, { items: [], hit: 0 }));
  const other = { id: 'other', emoji: '', name: '其它 · 待归类', tip: '暂未匹配到上述语法分类的历史或章节知识点。', items: [], hit: 0 };
  uniq.forEach(rec => {
    const hay = [rec.zh, rec.mine, rec.correct, rec.explain, rec.type].join(' ').toLowerCase();
    let placed = false;
    groups.forEach(g => {
      if (g.kw.some(k => hay.indexOf(String(k).toLowerCase()) >= 0)) { g.items.push(rec); g.hit++; placed = true; }
    });
    if (!placed) { other.items.push(rec); other.hit++; }
  });
  const list = groups.filter(g => g.hit > 0);
  if (other.hit) list.push(other);
  return { total: uniq.length, groups: list };
}
function renderGrammarDetail(el, key) {
  const sceneGroups = grammarSceneGroups();
  const merged = mergedGrammarGroups();
  if (key === 'grammar-scenes') {
    const body = sceneGroups.length ? sceneGroups.map(sg => {
      const chTitle = sg.flat ? (sg.flat.sec.title + ' · ' + sg.flat.topic.no + '. ' + sg.flat.topic.zh) : sg.topicKey;
      const rows = sg.items.map(it => {
        const primary = it.mine || it.corrected || it.title;
        const subParts = [it.title && primary !== it.title ? it.title : '', it.mine && it.corrected ? '→ ' + it.corrected : '', it.explain, it.date].filter(Boolean);
        return paperMark(primary, subParts.join(' · '));
      }).join('');
      return `<div class="grammar-scene-block">
        <div class="grammar-source-head">
          <h4>${esc(chTitle)}</h4>
          <button type="button" class="paper-sticky-link" onclick="selectPaperTopic('${encKey(sg.topicKey)}')">回到该章节 →</button>
        </div>
        ${rows}
      </div>`;
    }).join('') : '<p class="muted">目前各章节还没有便签知识点。</p>';
    el.innerHTML = `<div class="paper-label">GRAMMAR / 各章节便签汇总</div>
      <h3>语法内容 · 各章节便利贴</h3>
      <p class="muted">自动汇总每一章节右侧便签里的语法、纠错与诊断要点（共 ${sceneGroups.length} 个章节）。</p>
      ${body}`;
    return true;
  }
  if (key === 'grammar-featured') {
    const fk = FEATURED_KNOWLEDGE[0];
    if (!fk) return true;
    el.innerHTML = `<div class="paper-label">GRAMMAR / 精选知识点</div>
      <h3>${esc(fk.name)}</h3>
      <p class="muted">${esc(fk.tip)}</p>
      ${fk.html}`;
    return true;
  }
  if (key.startsWith('grammar-')) {
    const gid = key.slice(8);
    const g = merged.groups.find(x => x.id === gid);
    if (!g) return false;
    el.innerHTML = `<div class="paper-label">GRAMMAR / 合并语法库</div>
      <h3>${esc(g.name)}</h3>
      <p class="muted">${esc(g.tip || '')}</p>
      ${g.items.map(it => {
        const head = it.mine || it.correct || it.zh || it.explain || '';
        const meta = [it.zh && head !== it.zh ? it.zh : '', it.mine && it.correct ? '→ ' + it.correct : '', it.explain, it.source, it.date].filter(Boolean).join(' · ');
        return `<div class="grammar-merged-row">${paperMark(head, meta)}${it.topicKey ? `<button type="button" class="paper-sticky-link grammar-jump" onclick="selectPaperTopic('${encKey(it.topicKey)}')">原章节</button>` : ''}</div>`;
      }).join('')}`;
    return true;
  }
  return false;
}
/* ---------- 新章节：错题词块（动态同步自 db.wrong，方便集中复习记不住的词块） ---------- */
function wrongChunkBuckets() {
  const list = db.wrong || [];
  const hard = list
    .filter(w => w.lastGrade === 'again' || w.lastGrade === 'hard')
    .slice()
    .sort((a, b) => {
      const rank = g => g === 'again' ? 0 : g === 'hard' ? 1 : 2;
      const d = rank(a.lastGrade) - rank(b.lastGrade);
      return d !== 0 ? d : (a.due || '').localeCompare(b.due || '');
    });
  const isChunk = w => {
    const t = String(w.type || '');
    return w.source === 'expr' || !w.mine || /词块|单词|搭配|短语|词汇|句型|表达|全量复习/.test(t);
  };
  const all = list.filter(isChunk).slice().sort((a, b) => {
    const rank = g => g === 'again' ? 0 : g === 'hard' ? 1 : g === 'good' ? 3 : 2;
    const d = rank(a.lastGrade) - rank(b.lastGrade);
    return d !== 0 ? d : (a.due || '').localeCompare(b.due || '');
  });
  return { hard, all };
}
function renderWrongChunksDetail(el, key) {
  const { hard, all } = wrongChunkBuckets();
  const gradeLabel = g => g === 'again' ? '忘了' : g === 'hard' ? '模糊' : g === 'good' ? '记得' : '待评';
  const renderRows = (items, emptyMsg) => {
    if (!items.length) return `<p class="muted">${emptyMsg}</p>`;
    return items.map(w => {
      const main = w.corrected || w.title || '（无英文内容）';
      const meta = [
        w.title && main !== w.title ? w.title : '',
        gradeLabel(w.lastGrade),
        w.type || '',
        w.count ? `出现 ${w.count} 次` : '',
        w.explain || ''
      ].filter(Boolean).join(' · ');
      return `<div class="grammar-merged-row">${paperMark(main, meta)}</div>`;
    }).join('');
  };
  if (key === 'chunks-hard') {
    el.innerHTML = `<div class="paper-label">WRONG CHUNKS / 待牢记</div>
      <div class="grammar-source-head">
        <h3>错题词块 · 忘了 / 模糊（${hard.length}）</h3>
        <button type="button" class="paper-sticky-link" onclick="gotoReview()">去错句本 →</button>
      </div>
      <p class="muted">自动同步你在错句本里点过「忘了」或「模糊」的词块与句子，「忘了」排在前面；每条都支持直接涂色标记。</p>
      ${renderRows(hard, '目前还没有标记「忘了」或「模糊」的条目。去错句本复习时点一下对应按钮，这里会自动收录。')}`;
    return true;
  }
  if (key === 'chunks-all') {
    el.innerHTML = `<div class="paper-label">WRONG CHUNKS / 全部收录</div>
      <div class="grammar-source-head">
        <h3>错题词块 · 全部词块与表达（${all.length}）</h3>
        <button type="button" class="paper-sticky-link" onclick="gotoReview()">去错句本 →</button>
      </div>
      <p class="muted">自动汇总错句本里的全部词块、单词、固定搭配与句型，按「忘了 → 模糊 → 待评 → 记得」排序。</p>
      ${renderRows(all, '错句本里暂时没有词块或表达记录。')}`;
    return true;
  }
  return false;
}
function showPaperDetail(key) {
  const el = document.getElementById('paperDetail');
  if (!el) return;
  if (key.startsWith('chunks-')) {
    if (renderWrongChunksDetail(el, key)) return;
  }
  if (key.startsWith('grammar-')) {
    if (renderGrammarDetail(el, key)) return;
  }
  if (key.startsWith('legacy-')) {
    const g = noteInsights().groups[Number(key.slice(7))];
    if (g && renderGrammarDetail(el, 'grammar-' + g.id)) return;
    if (!g) return;
    el.innerHTML = `<h3>${esc(g.name)}</h3><p>${esc(g.tip || '')}</p>${g.items.map(it =>
      paperMark(it.mine || it.correct || it.corrected || it.explain || '', [it.corrected || it.correct, it.explain, it.source].filter(Boolean).join(' · '))).join('')}`;
    return;
  }
  const flat = book8Flat().find(f => f.key === key);
  if (!flat) return;
  const ek = encKey(key);
  const color = stickyColorOf(key);
  const text = stickyDocText(key);
  const hasSticky = !!String(text || '').trim();
  const showSticky = hasSticky || stickyEditing;
  const bodyHtml = stickyEditing
    ? `<div class="paper-sticky-editor">
        <textarea id="stickyDocInput" class="paper-sticky-textarea" rows="14" placeholder="把结论、诊断建议和复习要点连在一起写在这里…" onkeydown="if((event.ctrlKey||event.metaKey)&&event.key==='s'){event.preventDefault();saveStickyDoc('${ek}');}">${esc(text)}</textarea>
        <div class="paper-note-actions">
          <button type="button" class="paper-sticky-btn primary" onclick="saveStickyDoc('${ek}')">保存</button>
          <button type="button" class="paper-sticky-btn" onclick="cancelStickyEdit()">取消</button>
        </div>
      </div>`
    : renderStickyUnified(text);
  const stickyHtml = showSticky
    ? `<aside class="paper-sticky sticky-${color}">
      <span class="sticky-paperclip" aria-hidden="true">
        <svg viewBox="0 0 28 56" width="22" height="44" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M18.5 14V38.5C18.5 42.366 15.366 45.5 11.5 45.5C7.63401 45.5 4.5 42.366 4.5 38.5V11C4.5 6.02944 8.52944 2 13.5 2C18.4706 2 22.5 6.02944 22.5 11V40.5C22.5 47.4036 16.9036 53 10 53" stroke="rgba(45,42,36,0.18)" stroke-width="4" stroke-linecap="round" transform="translate(1.5,1.5)"/>
          <path d="M18.5 14V38.5C18.5 42.366 15.366 45.5 11.5 45.5C7.63401 45.5 4.5 42.366 4.5 38.5V11C4.5 6.02944 8.52944 2 13.5 2C18.4706 2 22.5 6.02944 22.5 11V40.5C22.5 47.4036 16.9036 53 10 53" stroke="#7d8790" stroke-width="2.6" stroke-linecap="round"/>
          <path d="M18.5 14V38.5C18.5 42.366 15.366 45.5 11.5 45.5C7.63401 45.5 4.5 42.366 4.5 38.5V11C4.5 6.02944 8.52944 2 13.5 2C18.4706 2 22.5 6.02944 22.5 11V40.5C22.5 47.4036 16.9036 53 10 53" stroke="#cfd6dc" stroke-width="0.9" stroke-linecap="round" transform="translate(-0.5,-0.5)"/>
        </svg>
      </span>
      <div class="paper-sticky-head">
        <div class="paper-sticky-tools">
          ${stickyColorPickerHtml(ek, color)}
          ${stickyEditing ? '' : `<button type="button" class="paper-sticky-btn" onclick="startStickyEdit()">编辑</button>`}
        </div>
      </div>
      ${bodyHtml}
    </aside>`
    : '';
  el.innerHTML = `<div class="paper-label">${esc(flat.sec.title)} / ${topicDone(key) ? '已学' : '待学'}</div>
    <h3>${esc(flat.topic.zh)} · ${esc(flat.topic.en)}</h3>
    <div class="paper-body ${showSticky ? '' : 'no-sticky'}"><div><h4>词块</h4>${topicVocab(flat).map(v => paperMark(v.en,v.zh)).join('')}
    <h4>会话句子</h4>${(flat.topic.lines || []).map(l => paperMark(l.en,l.zh)).join('')}</div>${stickyHtml}</div>`;
}
function fillPaperTopic(el, key) {
  if (!el.open || el.dataset.filled) return;
  const flat = book8Flat().find(f => f.key === key);
  if (!flat) return;
  const notes = (db.sceneNotes || []).filter(n => n.topicKey === key);
  const body = el.querySelector('.paper-body');
  const stickyHtml = notes.length
    ? `<aside class="paper-sticky">${notes.map(n => `<div class="paper-error"><b>${esc(n.title || n.type || '练习记录')}</b><p>${esc(n.explain)}</p><small>${esc(n.date)}</small></div>`).join('')}</aside>`
    : '';
  body.classList.toggle('no-sticky', !notes.length);
  body.innerHTML = `<div><h4>词块</h4>${topicVocab(flat).map(v => `<p><b>${esc(v.en)}</b> · ${esc(v.zh)}</p>`).join('')}
    <h4>会话句子</h4>${(flat.topic.lines || []).map(l => `<p>${esc(l.en)}<br><span>${esc(l.zh)}</span></p>`).join('')}</div>${stickyHtml}`;
  el.dataset.filled = '1';
}

function paperMark(text, sub) {
  const key = 'paper|' + text;
  const color = (db.noteMarks || {})[key];
  const bg = (MARK_COLORS.find(c => c.id === color) || {}).color || 'transparent';
  return `<div class="paper-mark-row" style="--paper-mark:${bg}"><span><b class="paper-highlight">${esc(text)}</b><br>${esc(sub || '')}</span>
    ${markWidgetHtml(key)}</div>`;
}
function notesPage() {
  const sceneGroups = grammarSceneGroups();
  const merged = mergedGrammarGroups();
  const chunkBuckets = wrongChunkBuckets();
  const B = book8();
  if (!B) { $('#content').innerHTML = '<p>书本数据未加载</p>'; return; }
  if (!selectedPaperKey) selectedPaperKey = (topicToday() || {}).key || '';
  const grammarOpen = selectedPaperKey.startsWith('grammar-') || selectedPaperKey.startsWith('legacy-');
  const chunksOpen = selectedPaperKey.startsWith('chunks-');
  $('#content').innerHTML = `<section class="paper-notebook"><div class="paper-label">ENGLISH / FIELD NOTES</div>
    <h2>我的学习笔记</h2><div class="paper-layout"><nav class="paper-nav">
    ${B.chapters.map(ch => `<details class="book-ch" ${selectedPaperKey.startsWith(ch.idx + '-') ? 'open' : ''}><summary>${esc(ch.title)}</summary>
      ${ch.sections.map(sec => `<details class="book-sec" ${selectedPaperKey.startsWith(ch.idx + '-' + sec.idx + '-') ? 'open' : ''}><summary>${esc(sec.title)}</summary>
      ${sec.topics.map(t => { const k = topicKey(ch.idx, sec.idx, t.no);
        return `<button class="paper-nav-item ${selectedPaperKey === k ? 'selected': ''}"data-paper-key="${k}"onclick="selectPaperTopic('${k}')">${topicDone(k) ? '<span class="paper-done-check" title="已学">✓</span> ' : ''}${t.no}. ${esc(t.zh)}</button>`; }).join('')}</details>`).join('')}</details>`).join('')}
    <details class="book-ch" ${grammarOpen ? 'open' : ''}><summary>语法内容</summary>
      <button class="paper-nav-item ${selectedPaperKey === 'grammar-scenes' ? 'selected' : ''}" data-paper-key="grammar-scenes" onclick="selectPaperTopic('grammar-scenes')">各章节便签汇总 (${sceneGroups.length})</button>
      <button class="paper-nav-item ${selectedPaperKey === 'grammar-featured' ? 'selected' : ''}" data-paper-key="grammar-featured" onclick="selectPaperTopic('grammar-featured')">精选 · 词块带不带 the / a</button>
      ${merged.groups.map(g => `<button class="paper-nav-item ${selectedPaperKey === 'grammar-' + g.id ? 'selected' : ''}" data-paper-key="grammar-${g.id}" onclick="selectPaperTopic('grammar-${g.id}')">${esc(g.name)} (${g.items.length})</button>`).join('')}
    </details>
    <details class="book-ch" ${chunksOpen ? 'open' : ''}><summary>错题词块 · 待牢记</summary>
      <button class="paper-nav-item ${selectedPaperKey === 'chunks-hard' ? 'selected' : ''}" data-paper-key="chunks-hard" onclick="selectPaperTopic('chunks-hard')">忘了 / 模糊 (${chunkBuckets.hard.length})</button>
      <button class="paper-nav-item ${selectedPaperKey === 'chunks-all' ? 'selected' : ''}" data-paper-key="chunks-all" onclick="selectPaperTopic('chunks-all')">全部词块与表达 (${chunkBuckets.all.length})</button>
    </details>
    </nav><article id="paperDetail" class="paper-detail"></article></div></section>`;
  showPaperDetail(selectedPaperKey);
}
function legacyNotesPage() {
  /* 重渲染会重建 DOM，先记住每个便利贴当前的展开状态，涂色后原样恢复，不再整章折回 */
  document.querySelectorAll('#notesWall details.note-stk').forEach(d => {
    const gid = d.id.replace(/^note-/, '');
    if (gid) noteOpenState[gid] = d.open;
  });
  const bf = document.querySelector('#notesWall details.book-fold');
  if (bf) bookFoldOpen = bf.open;
  const data = noteInsights();
  const favN = favCount();
  /* 两个筛选维度：知识点分类（含「我的收藏」交集） + 只看有标记。
     收藏与笔记是交集：只保留 key 在 db.favs 里的笔记条目，不虚构收藏内容。 */
  const baseShown = noteFilter === 'all' ? data.groups
    : noteFilter === 'fav' ? data.groups.map(g => Object.assign({}, g, { items: g.items.filter(it => isFavKey(it.key)) })).filter(g => g.items.length)
    : data.groups.filter(g => g.id === noteFilter);
  const shown = noteMarkedOnly
    ? baseShown.map(g => Object.assign({}, g, { items: g.items.filter(it => noteMarked(noteMarkKey(it))) })).filter(g => g.items.length)
    : baseShown;
  const shownTotal = shown.reduce((n, g) => n + g.items.length, 0);
  const chips = `<div class="note-chips">
    <button class="${noteFilter === 'all' ? 'on' : ''}" onclick="setNoteFilter('all')">全部知识点 <em>${data.total}</em></button>
    <button class="${noteFilter === 'fav'? 'on': ''}"onclick="setNoteFilter('fav')">我的收藏 <em>${favN}</em></button>
    ${data.groups.map(g => `<button class="${noteFilter === g.id ? 'on' : ''}" onclick="setNoteFilter('${g.id}')">${g.emoji} ${esc(g.name)} <em>${g.hit}</em></button>`).join('')}
  </div>`;
  const wall = shown.map(g => {
    const rows = g.items.map(it => {
      const en = (it.mine || it.correct)
        ? `<div class="ns-pair"><span class="was">${esc(it.mine || '—')}</span><span class="ns-arrow"> → </span><b>${esc(it.correct || '—')}</b></div>` : '';
      const zh = it.zh ? `<div class="ns-zh">${esc(it.zh)}</div>` : '';
      const ex = it.explain ? `<div class="ns-ex">${esc(it.explain)}</div>` : '';
      const k = noteMarkKey(it);
      const mk = (db.noteMarks || {})[k];
      return `<div class="ns-item" data-mk="${esc(k)}" style="--mk:${(MARK_COLORS.find(c => c.id === mk) || {}).color || 'transparent'}">${zh}${en}${ex}<div class="ns-meta">${esc(it.type || '知识点')} · ${esc(it.date || '日期未记')} · ${esc(it.source)}${markWidgetHtml(k)}</div></div>`;
    }).join('');
    /* 固定搭配便利贴：先列搭配短语本身（英中对照 chip），整句错句收进默认折叠区 */
    let body;
    if (g.id === 'colloc') {
      const scenes = collocScenes();
      const total = scenes.reduce((n, s) => n + s.items.length, 0);
      const sceneHtml = scenes.map((s, i) => {
        const chips = s.items.map(p => {
          const k = 'ph|' + p.en.toLowerCase();
          const mk = (db.noteMarks || {})[k];
          return `<span class="ns-chip" data-mk="${esc(k)}" style="--mk:${(MARK_COLORS.find(c => c.id === mk) || {}).color || 'transparent'}" title="${esc(p.src)}"><b>${esc(p.en)}</b>${p.zh ? `<em>${esc(p.zh)}</em>` : ''}${markWidgetHtml(k)}</span>`;
        }).join('');
        return `<div class="ns-scene">
          <div class="ns-scene-h"><span class="ns-scene-em">${s.emoji}</span><b>${esc(s.name)}</b><span class="ns-scene-n">${s.items.length} 条</span></div>
          <div class="ns-scene-chips">${chips || '<span class="faint">暂无短语</span>'}</div>
        </div>`;
      }).join('');
      const bookTotal = bookCollocAll().length;
      const shownBook = bookTotal ? bookGroupsHtml() : '<span class="faint">词块库未加载</span>';
      /* 只列有标记时，书名词块场景里只留被涂色的 chip（用 data-mk 标记过的） */
      const bookHtml = (!noteMarkedOnly && !isFavFilter())
        ? shownBook
        : filteredBookGroupsHtml();
      const bookFoldHtml = bookHtml && bookHtml !== '<span class="faint">词块库未加载</span>'
        ? `<details class="ns-fold book-fold"${bookFoldOpen ? 'open': ''}><summary>书名词块 · 按场景（${bookTotal} 条 ·《English Collocations in Use》）</summary><div class="ns-scenes book-groups">${bookHtml}</div></details>`
        : '';
      body = `<div class="ns-tip"><b>知识点</b>：${esc(g.tip)}</div>
        ${(!noteMarkedOnly && !isFavFilter()) ? `<div class="ns-phrase-h">固定搭配 · 按生活场景分类 <em>${total} 条 · 主题预热 + 交接记录</em></div>
        <div class="ns-scenes">${sceneHtml || '<span class="faint">暂无短语数据</span>'}</div>` : ''}
        ${bookFoldHtml}
        <details class="ns-fold"><summary>看我出错的整句（${g.items.length} 条）</summary><div class="ns-list">${rows || '<span class="faint">当前筛选下没有条目</span>'}</div></details>`;
    } else {
      body = `<div class="ns-tip"><b>知识点</b>：${esc(g.tip)}</div>
        <div class="ns-list">${rows || '<span class="faint">当前筛选下没有条目</span>'}</div>`;
    }
    const isOpen = (noteFilter === g.id) || !!noteOpenState[g.id];
    return `<details class="note-stk" id="note-${g.id}" ${isOpen ? 'open' : ''}>
      <summary><span class="ns-name">${esc(g.name)}</span><span class="ns-cnt">${g.items.length} 条</span><span class="ns-caret">▾</span></summary>
      <div class="ns-body">${body}</div>
    </details>`;
  }).join('');
  /* 精选知识点卡片：固定展示，自己带调色按钮；受「只列有标记 / 我的收藏」筛选约束 */
  const fkHtml = FEATURED_KNOWLEDGE.filter(fk => !isFavFilter() && (!noteMarkedOnly || noteMarked(fk.markKey.trim()))).map(fk => {
    const mk = (db.noteMarks || {})[fk.markKey.trim()];
    return `<details class="note-stk fk-stk" id="note-${fk.id}" ${noteOpenState[fk.id] ? 'open' : ''}>
      <summary><span class="ns-name">${esc(fk.name)}</span><span class="ns-cnt">通用知识</span><span class="ns-caret">▾</span></summary>
      <div class="ns-body" style="--mk:${(MARK_COLORS.find(c => c.id === mk) || {}).color || 'transparent'}">${fk.html}
        <div class="ns-meta">2026-12-12 答疑整理 · 通用语法知识，非你的真实错句记录 ${markWidgetHtml(fk.markKey.trim())}</div>
      </div>
    </details>`;
  }).join('');
  const filterNote = isFavFilter()
    ? `我的收藏 · ${shownTotal} 条`
    : noteMarkedOnly
      ? `只列有标记 · ${shownTotal} 条`
      : `共 <b>${data.total}</b> 条 · <b>${data.groups.length}</b> 类`;
  $('#content').innerHTML = `<section class="card">
    <h2>我的学习笔记</h2>
    <p class="muted" style="margin:6px 0 14px;line-height:1.8">${filterNote}</p>
    ${book8NoteHtml()}
    ${chips}
    <div class="note-tools">
      <button class="btn ghost sm" onclick="notesToggleAll(true)">全部展开</button>
      <button class="btn ghost sm" onclick="notesToggleAll(false)">全部折叠</button>
      <button class="btn ghost sm"onclick="markClearAll()">擦除全部标记</button>
      <button class="btn ${noteMarkedOnly ? '': 'ghost'} sm"onclick="toggleMarkedOnly()">${noteMarkedOnly ? '只列有标记': '只列有标记'}</button>
    </div>
    <div class="note-layout">
      <aside class="note-nav"><div class="nn-h">知识点目录</div>${data.groups.map(g => `<button onclick="noteJumpTo('${g.id}')">${esc(g.name)} <em>${g.hit}</em></button>`).join('')}</aside>
      <div class="note-wall" id="notesWall">${fkHtml}${wall || (fkHtml ? '' : '<div class="empty">当前筛选下没有可显示的记录。</div>')}</div>
    </div>
  </section>`;
}

function plan26Page() {
  if (!PLAN) { $('#content').innerHTML = '<section class="card"><div class="empty">未找到 plan26.js 数据。</div></section>'; return; }
  const days = p26Days();
  const today = p26TodayDay();
  const sel = p26Selected();
  const stageCards = PLAN.stages.map(s =>
    '<div class="sg ' + (sel && sel.stage === s.id ? 'on' : '') + '" onclick="p26Go(' + s.from + ')" title="跳到第 ' + s.from + ' 天">' +
    '<div class="t">' + esc(s.name) + '</div><div class="r">' + esc(s.range) + ' · D' + s.from + '–D' + s.to + '</div></div>').join('');
  const idx = days.map(d => '<div class="c ' + (sel && sel.d === d.d ? 'on' : '') + '" onclick="p26Go(' + d.d + ')" title="' + esc(d.key) + '">' +
    '<div class="d">D' + String(d.d).padStart(2, '0') + ' · ' + esc(d.date.slice(5)) + '</div>' +
    '<div class="k">' + esc(d.key) + '</div><div class="tp">' + esc(d.abbr) + '</div></div>').join('');
  const banner = today
    ? '<div class="p26-banner"><div class="tx"><div class="k">今天 · 第 ' + today.d + ' / 26 天</div>' +
      '<div class="v"><code>' + esc(today.key) + '</code> · ' + esc(today.abbr) + ' · ' + esc(today.goal) + '</div></div>' +
      '<button class="btn sm" onclick="p26Go(' + today.d + ')">查看今日任务卡 →</button></div>'
    : '<div class="p26-banner"><div class="tx"><div class="k">26 天计划 · ' + esc(PLAN.meta.start) + ' → ' + esc(PLAN.meta.end) + '</div>' +
      '<div class="v">计划期未到或已结束，可点下方任意一天查看任务卡</div></div></div>';
  $('#content').innerHTML = '<section class="card">' +
    '<h2>' + esc('26 天英语口语训练 · 每日关键词') + '</h2>' +
    '<p class="muted" style="margin:6px 0 14px;line-height:1.8">每天一个唯一关键词（' + esc(PLAN.meta.rule) + '）。当前水平 <b>' + esc(PLAN.meta.level) + '</b>：' + esc(PLAN.meta.levelNote) + '；每天 ' + PLAN.meta.minutesPerDay + ' 分钟。' +
    '换 AI 时把当天提示词复制过去，对方凭关键词即可识别任务、接着练，不重复已完成的训练。</p>' + banner +
    '<div class="p26-stage">' + stageCards + '</div>' +
    '<div class="p26-search"><input id="p26Q" placeholder="输入日期 / 关键词 / 天数：如 12-08、EN-D03、D3、PRESENT" onkeydown="if(event.key===\'Enter\')p26Search()">' +
    '<button class="btn sm"onclick="p26Search()">定位任务卡</button></div>'+
    p26DayHtml(sel) +
    '<details class="fold" style="margin-top:16px"><summary>26 天关键词速查（点任意一天跳转）</summary><div class="fc"><div class="p26-idx">' + idx + '</div></div></details>' +
    '</section>';
}

function grammarNotesSorted() {
  return (db.grammarNotes || []).slice().sort((a, b) => (b.date || '').localeCompare(a.date || ''));
}
/* 学习交接记录（数据来自 dailyGrammar.js 的 handoffs，原文照录）。
   兼容两种写法：数组 handoffs（多天）/ 单个 handoff（旧数据）。
   只在有记录的当天展示；复制按钮把交接提示词原样交给下一位 AI。 */
function dailyHandoffs() {
  const D = window.__DAILY__ || {};
  if (Array.isArray(D.handoffs)) return D.handoffs;
  if (D.handoff) return [D.handoff];
  return [];
}
function handoffToday() {
  const list = dailyHandoffs();
  for (let i = list.length - 1; i >= 0; i--) if (list[i] && list[i].date === TODAY) return list[i];
  return null;
}
function copyHandoff() {
  const H = handoffToday();
  if (!H) return;
  const text = H.prompt || '';
  const fallback = () => modal('复制交接提示词给下一位 AI',
    '<p class="muted">浏览器不允许自动复制，请手动全选下面这段，粘贴到新 AI 对话框发送。</p>' +
    '<textarea readonly style="width:100%;height:260px;padding:11px;border:1px solid var(--line);border-radius:12px;font:13px/1.7 inherit;margin:10px 0">' + esc(text) + '</textarea>' +
    '<button class="btn sm" onclick="var e=this.previousElementSibling;e.select();document.execCommand(\'copy\');toast(\'已复制\')">全选并复制</button>');
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => toast('交接提示词已复制 · 发给下一位 AI 接续')).catch(fallback);
  } else fallback();
}
function handoffHtml(H) {
  if (!H) return '';
  const focus = (H.focus || []).map(x => `<span class="gm-pt">${esc(x)}</span>`).join('');
  const pats = (H.patterns || []).map(p =>
    `<tr><td>${esc(p.grammar)}</td><td class="pt-code">${esc(p.pattern)}</td><td>${esc(p.example)}</td></tr>`).join('');
  const warns = (H.warnings || []).map(w => `<div class="hf-note">${esc(w)}</div>`).join('');
  const corr = (H.corrections || []).map(c =>
    `<div class="hf-corr ${c.ok ? 'ok' : ''}"><span class="was">${esc(c.mine)}</span><span class="hf-arrow"> → </span><b>${esc(c.better)}</b></div>`).join('');
  const probs = (H.problems || []).map(p =>
    `<div class="hf-prob"><b>${esc(p.name)}</b>：${esc(p.detail)}</div>`).join('');
  const rev = (H.nextReview || []).map(r => `<span class="gm-pt">${esc(r)}</span>`).join('');
  const eva = (H.evaluation || []).map(e => `<div class="hf-note">· ${esc(e)}</div>`).join('');
  return `<div class="handoff">
    <div class="hf-head"><span class="hf-key">${esc(H.key || '')}</span><span class="hf-topic">${esc(H.topic || '')}</span></div>
    <div class="hf-focus">${focus}</div>
    <details class="fold hf-fold"><summary>核心句型 · 原句改法 · 反复问题 · 复习清单</summary><div class="fc">
      <div class="hf-sec">核心句型</div>
      <table class="hf-table"><thead><tr><th>语法</th><th>句型</th><th>例句</th></tr></thead><tbody>${pats}</tbody></table>
      ${warns ? `<div class="hf-sec">特别注意</div>${warns}` : ''}
      <div class="hf-sec">原句与改进表达</div>${corr}
      ${probs ? `<div class="hf-sec">反复出现的问题</div>${probs}` : ''}
      ${rev ? `<div class="hf-sec">下次复习清单</div><div class="gm-pts">${rev}</div>` : ''}
      ${eva ? `<div class="hf-sec">整体评价</div>${eva}` : ''}
      ${H.suggestion ? `<div class="hf-sec">建议</div><div class="hf-note">${esc(H.suggestion)}</div>` : ''}
    </div></details>
    <details class="fold hf-fold"><summary>交接提示词全文</summary><div class="fc pt-pre">${esc(H.prompt || '')}</div></details>
    <div class="hf-actions"><button class="btn sm"onclick="copyHandoff()">复制交接提示词给下一位 AI</button></div>
  </div>`;
}
/* 某个预热主题今天的学习报告（数据来自 warmup.js 的 reports，按「主题 id + 日期」挂）。
   只在记录当天、且当前主题就是它时显示；纯展示 + 一键复制，不写学习分值、不点亮成长树。 */
function wuReports(topicId) {
  const R = (WU && WU.reports) || [];
  return R.filter(r => r && r.date === TODAY && r.topicId === topicId);
}
function reportText(R) {
  const lines = [R.title + '（' + R.date + (R.level ? ' · ' + R.level : '') + '）'];
  if (R.summary) lines.push(R.summary);
  (R.sections || []).forEach(s => {
    lines.push('', '【' + (s.name || '') + '】');
    (s.items || []).forEach((x, i) => lines.push((s.kind === 'chip' ? '· ' : (i + 1) + '. ') + x));
  });
  if (R.source) lines.push('', '出处：' + R.source);
  return lines.join('\n');
}
function copyReport(topicId, i) {
  const R = wuReports(topicId)[i];
  if (!R) return;
  const text = reportText(R);
  const fallback = () => modal('复制学习报告',
    '<p class="muted">浏览器不允许自动复制，请手动全选下面这段。</p>' +
    '<textarea readonly style="width:100%;height:260px;padding:11px;border:1px solid var(--line);border-radius:12px;font:13px/1.7 inherit;margin:10px 0">' + esc(text) + '</textarea>' +
    '<button class="btn sm" onclick="var e=this.previousElementSibling;e.select();document.execCommand(\'copy\');toast(\'已复制\')">全选并复制</button>');
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => toast('学习报告已复制')).catch(fallback);
  } else fallback();
}
function reportHtml(R, i, topicId) {
  const secs = (R.sections || []).map(s => {
    const items = (s.items || []);
    const body = s.kind === 'chip'
      ? `<div class="gm-pts">${items.map(x => `<span class="gm-pt">${esc(x)}</span>`).join('')}</div>`
      : `<ol class="rp-list">${items.map(x => `<li>${esc(x)}</li>`).join('')}</ol>`;
    return `<div class="hf-sec">${esc(s.name || '')}${items.length ? ' · ' + items.length + ' 条' : ''}</div>${body}`;
  }).join('');
  return `<div class="handoff rp">
    <div class="hf-head"><span class="hf-key">${esc(R.key || 'REPORT')}</span><span class="hf-topic">${esc(R.title || '')}</span>${R.level ? `<span class="pill">${esc(R.level)}</span>` : ''}</div>
    ${R.summary ? `<div class="rp-sum">${esc(R.summary)}</div>` : ''}
    <details class="fold hf-fold"><summary>报告明细：自己说对 / 提示后说对 / 易错点 / 可用句型 / 明日计划</summary><div class="fc">${secs}
      ${R.source ? `<div class="faint" style="margin-top:10px">出处：${esc(R.source)}</div>` : ''}
    </div></details>
    <div class="hf-actions"><button class="btn sm"onclick="copyReport('${esc(topicId)}',${i})">复制这份学习报告</button></div>
  </div>`;
}
function grammarRow(n) {
  return `<div class="gm-day">
    <div class="gm-date">${esc(n.date)}</div>
    <div class="gm-topic">${esc(n.topic || '（未填主题）')}</div>
    ${(n.points || []).length ? `<div class="gm-pts">${n.points.map(p => `<span class="gm-pt">${esc(p)}</span>`).join('')}</div>` : ''}
    ${n.practice ? `<div class="gm-prac">练习：${esc(n.practice)}</div>` : ''}
    ${n.source ? `<div class="faint" style="margin-top:5px">出处：${esc(n.source)}</div>` : ''}
  </div>`;
}
/* ==================================================================
   语法 + 句子生成 联合学习（用户 2026-12-10 要求）
   - 把原来分开的「英语语法学习」卡与「句子生成训练」卡合成一块；
   - 核心是「联合提示词」：26 天计划的语法重点 / 中译英 + 句子营的 5 词块 / 句型 / 练法
     + 当天口语话题同场景的书名词块 + 最近一次真实交接的易错点，拼成自包含的一份指令。
     一个按钮复制 → 发给同一个 AI，一次把语法和造句连着练完，不用跳两个 AI。
   - 只拼真实数据：plan26.js / sentenceCamp.js / bookCollocations.js / dailyGrammar.js，
     没有的段落直接不写，不编造。
   ================================================================== */
function latestHandoff() {
  const list = dailyHandoffs();
  return list.length ? list[list.length - 1] : null;
}
function studyPrompt() {
  const td = p26TodayDay();
  const sd = scTodayDay() ? scDays().find(x => x.d === scTodayDay()) : (scSelected() || scDays()[0]);
  const topic = wuPick();
  const H = latestHandoff();
  const S = [];
  S.push('【英语联合学习指令 · 语法 + 句子生成】');
  S.push('日期：' + TODAY + '　｜　一次会话里把「语法讲解 + 造句训练」连着带完，中间不要换 AI。');
  S.push('今天统一场景：「'+ (topic ? topic.zh : '日常口语') + '」'+ (topic && topic.scene ? '（'+ topic.scene + '）': '') + '。今天讲语法、讲词块、举例句、做造句、模拟对话，全部都要放在这个场景里，不要跳到无关场景。');
  S.push('时长：这次至少练满 30 分钟（建议 30–40 分钟）——语法约 8 分钟、5 个词块逐个过关约 20 分钟、复盘约 5 分钟。时间没到、词块没练透，就不许收尾。');
  S.push('铁律：必须一个词块练到我会用了，才准进下一个；今天所有词块过关、复盘做完、且时间够 30 分钟，才可以结束。绝不能讲一个词块就说「今天到这里 / 结束了」。');
  if (td) S.push('今日关键词：' + td.key + '（26 天计划第 ' + td.d + ' 天 · ' + (p26Stage(td.stage) ? p26Stage(td.stage).name : '') + '）');
  if (sd) S.push('句子训练营：第 ' + sd.d + '/30 天 · ' + (sd.theme || ''));
  S.push('（下面已自带今天全部资料，不需要你查任何历史记录。）');
  S.push('');
  S.push('━━ 一、今天要练的语法 ━━');
  if (td) {
    S.push('主题：' + (td.abbr || '') + '　｜　目标：' + (td.goal || ''));
    (td.grammar || []).forEach((g, i) => S.push('  ' + (i + 1) + '. ' + g));
    S.push('');
    S.push('中译英（先让我自己说，再给参考答案；参考答案非唯一正确）：');
    (td.tran || []).forEach((t, i) => S.push('  ' + (i + 1) + '. ' + t.zh + ' → ' + t.en));
    S.push('');
    S.push('场景对话：' + (td.scene || ''));
    S.push('复述任务：' + (td.retell || ''));
    S.push('自测标准（结束前逐条核对）：');
    (td.check || []).forEach(c => S.push('  - ' + c));
  } else S.push('今天没有 26 天计划里对应的语法任务，只练下面的句子生成部分。');
  S.push('');
  S.push('━━ 二、今天的句子生成训练 ━━');
  if (sd) {
    S.push('今天的 5 个词块（词块本身照旧，但每一个的例句和造句都必须放在上面的「今天统一场景」里）：');
    (sd.chunks || []).forEach((c, i) => S.push('  ' + (i + 1) + '. ' + c));
    S.push('句型框架：' + (sd.frame || ''));
    S.push('练法：' + (sd.drill || ''));
    S.push('环节：' + (SC.flow || []).map(f => f.name + '（' + f.min + '）').join(' → '));
  }
  S.push('');
  /* 场景词块跟当天口语话题走：说话题场景就说对应场景的词块 */
  const scItems = topic ? bookCollocByScene(topic.id) : [];
  if (scItems.length) {
    S.push('━━ 三、今日场景词块（跟今天口语话题「' + topic.zh + '」同场景）━━');
    S.push('来自《English Collocations in Use》，请优先让我用这些搭配造句：');
    scItems.forEach(x => S.push('  · ' + x.en + (x.zh ? '（' + x.zh + '）' : '') + '　[Unit ' + x.unit + ' · 书 p.' + x.page + ']'));
    S.push('');
  }
  /* 最近一次真实交接的易错点：带日期，明确是历史记录而非今天新编 */
  if (H) {
    S.push('━━ 四、我最近一次真实学习记录里的易错点（' + (H.date || '日期未记') + ' · ' + (H.key || '') + '）━━');
    (H.problems || []).forEach(p => S.push('  · ' + p.name + '：' + p.detail));
    if ((H.warnings || []).length) S.push('  注意：' + H.warnings.join('；'));
    if ((H.nextReview || []).length) {
      S.push('  下次要复习：');
      H.nextReview.forEach(r => S.push('    - ' + r));
    }
    S.push('');
  }
  S.push('━━ 五、怎么带我练（一次会话走完 · 逐个词块过关，不到掌握不许往下走）━━');
  S.push('1. 【逐个过关，这是最重要的规则】5 个词块必须一个一个来。每一个都按这个循环带我练：先不要直接给释义，先让我用简单英文尝试解释这个词块/单词 → 你纠错并补充准确解释与发音 → 在「今天统一场景」里给我 1 个例句 → 让我自己用这个词块在同样场景造 2–3 句 → 纠错并让我用改法再造一遍 → 你判断我确实能独立、正确、自然地说出来了，才算「过关」，才准进入下一个词块。');
  S.push('2. 【不许提前结束】任何一个词块我没过关，就不许进入下一个，更不许说「今天就到这 / 我们结束吧 / 你掌握了」之类收尾的话。只有 5 个词块全部过关 + 语法句型都能套用 + 复盘做完 + 时间够 30 分钟，才可以结束。是否过关由你根据我的实际回答自行判断，不要我一说错就跳过，也不要我还没开口就替我判定已掌握。');
  S.push('3. 【只用真实词块】讲解和造句只能用上面资料里给出的词块、句型和场景搭配；不要自己临时编造新词块或新表达（例如凭空冒出 "be in Tencent" 这种没在资料里的说法）。我需要拓展时，从第三部分列出的真实搭配里选。');
  S.push('4. 【场景一致】今天所有例句、中译英、造句、对话都要发生在「今天统一场景」里。换话题就等于白练——比如今天是工作场景，那 5 个词块的例句就都要围绕工作来讲，不要跳到吃饭、旅行等无关场景。');
  S.push('5. 一次只问我一个问题，等回答再追问；先让我自己组织英文，不提前给答案；卡住时先给中文提示，再给关键词，最后才给范句。');
  S.push('6. 纠错保留我的原意，先肯定再说更自然的说法；中译英和造句都要让我用上今天的词块和句型框架。');
  S.push('7. 【结束前先自检】宣布结束前，先在心里逐条核对：5 个词块是否都过关？语法和句型我是否能套用？复盘是否做完？时间是否够 30 分钟？有任何一条没满足，就继续带我练，不要收尾。');
  S.push('8. 全部完成后输出一份学习记录：今天学了什么、每个词块的过关情况、我的原句与更自然的改法、反复出现的错误、下次要复习的点——我会把它贴给下一个 AI 接续。');
  if (PLAN && PLAN.meta && PLAN.meta.collab && PLAN.meta.collab.length) {
    S.push('');
    S.push('━━ 六、通用协作规则（来自我的学习计划）━━');
    PLAN.meta.collab.forEach((c, i) => S.push('  ' + (i + 1) + '. ' + c));
  }
  return S.join('\n');
}
function copyStudyPrompt() {
  const text = studyPrompt();
  const fallback = () => modal('复制今日联合学习指令',
    '<p class="muted">浏览器不允许自动复制，请手动全选下面这段，粘贴到同一个 AI 对话框发送。</p>' +
    '<textarea readonly style="width:100%;height:340px;padding:11px;border:1px solid var(--line);border-radius:12px;font:13px/1.7 inherit;margin:10px 0">' + esc(text) + '</textarea>' +
    '<button class="btn sm" onclick="var e=this.previousElementSibling;e.select();document.execCommand(\'copy\');toast(\'已复制\')">全选并复制</button>');
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => toast('联合指令已复制 · 发给同一个 AI 一次练完语法 + 造句')).catch(fallback);
  } else fallback();
}
function studyCard() {
  const td = p26TodayDay();
  const sd = scTodayDay() ? scDays().find(x => x.d === scTodayDay()) : (scSelected() || scDays()[0]);
  const all = grammarNotesSorted();
  const today = all.find(n => n.date === TODAY);
  const st = sd ? scStageOf(sd) : null;
  const prompt = studyPrompt();
  /* 语法侧：26 天计划当天要点（精简直显）+ 今日真实概要 */
  const grammarSide = `<div class="st-side">
    <div class="st-side-h">语法 · ${td ? esc(td.abbr) : '今天没有计划任务'}</div>
    ${td ? `<div class="st-goal">${esc(td.goal || '')}</div>
      <div class="gm-pts">${(td.grammar || []).map(g => `<span class="gm-pt">${esc(g)}</span>`).join('')}</div>
      <div class="st-line">中译英 ${(td.tran || []).length} 题 · ${esc(td.scene || '')}</div>
      <details class="fold"><summary>看中译英 ${(td.tran || []).length} 题</summary><div class="fc"><ol class="rp-list">${(td.tran || []).map(t => `<li>${esc(t.zh)} <span class="faint">→ ${esc(t.en)}</span></li>`).join('')}</ol></div></details>` : ''}
    ${today ? grammarRow(today) : `<div class="empty">今天还没记语法学习。</div>`}
    ${all.length > 1 ? `<details class="fold"><summary>按天记录 · ${all.length} 天</summary><div class="fc">${all.filter(n => n !== today).map(grammarRow).join('')}</div></details>` : ''}
  </div>`;
  /* 造句侧：词块 / 句型 / 练法 + 今日报告 + 选一天 */
  const chunks = sd ? (sd.chunks || []).map(c => `<span class="gm-pt">${esc(c)}</span>`).join('') : '';
  const sentenceSide = `<div class="st-side">
    <div class="st-side-h">句子生成 · ${sd ? '第 '+ sd.d + '/30 天': '暂无数据'}</div>
    ${sd ? `<div class="st-goal">${esc(sd.theme || '')}</div>
      <div class="st-sec">今天的 5 个词块</div><div class="gm-pts">${chunks}</div>
      <div class="st-sec">句型框架</div><div class="sc-frame">${esc(sd.frame || '')}</div>
      <div class="st-sec">今天怎么练</div><div class="sc-drill">${esc(sd.drill || '')}</div>` : ''}
    ${scReportHtml(scReportOf(sd))}
    ${SC && SC.days && SC.days.length ? `<details class="fold"><summary>选一天看造句任务</summary><div class="fc">
      ${SC.stages.map(s => {
        const btns = SC.days.filter(x => x.d >= s.from && x.d <= s.to).map(x =>
          `<button class="sc-pick ${sd && x.d === sd.d ? 'on' : ''}" onclick="scCardGo(${x.d})" title="${esc(x.theme)}">${String(x.d).padStart(2, '0')}</button>`).join('');
        return `<div class="sc-pick-g"><div class="sc-pick-l">第 ${s.n} 周 · ${esc(s.name)}</div><div class="sc-pick-row">${btns}</div></div>`;
      }).join('')}
    </div></details>` : ''}
  </div>`;
  return `<div class="task study-wide" id="grammarCard" data-task="study">
    <div class="th"><div class="t">语法 + 句子生成（联合学习）</div>
      <span class="pill ${today ? 'green' : ''}">${td ? 'EN-D' + td.d : (sd ? 'D' + sd.d : '未记录')}</span></div>
    <div class="tb">
      <div class="st-joint">
        
        <div class="st-joint-sub">语法重点 + 中译英 + 今天的 5 个词块 / 句型 + 同场景词块 + 最近真实易错点，已经拼成一份自包含提示词。复制后发一次，AI 会把两块连着带完。</div>
        <div class="st-joint-acts">
          <button class="btn"onclick="copyStudyPrompt()">复制今日联合指令</button>
          <button class="btn ghost sm" onclick="studyTogglePrompt()">看联合指令全文</button>
        </div>
        <div class="st-promptbox" id="stPromptBox" style="display:none"><div class="pt-pre">${esc(prompt)}</div></div>
      </div>
      <div class="st-cols">${grammarSide}${sentenceSide}</div>
      ${handoffHtml(handoffToday() || latestHandoff())}
    </div>
    <div class="tf">
      <button class="btn sm"onclick="addGrammarNote()">记一笔</button>
      <button class="btn ghost sm"onclick="page('notes')">易错点记到学习笔记 →</button>
    </div>
  </div>`;
}
function studyTogglePrompt() {
  const box = document.getElementById('stPromptBox');
  if (!box) return;
  box.style.display = box.style.display === 'none' ? 'block' : 'none';
}

/* ==================================================================
   每日话题学习卡（用户 2026-12-17 要求：以后每天从《英语会话8000句》按顺序学一个话题）
   取代「今日口语预热」成为每天的主导入口：当天话题 + 词块 + 句子 + 全包提示词。
   完成记录存 db.topicsDone，学完一个话题点亮成长树叶子。 */
function topicCard() {
  const flat = topicToday();
  if (!flat) return `<div class="task" data-task="warmup"><div class="th"><div class="t">每日话题</div></div><div class="tb"><div class="empty">《英语会话 8000 句》数据未加载。</div></div></div>`;
  const t = flat.topic, ch = flat.ch, sec = flat.sec;
  const key = flat.key;
  const vocab = topicVocab(flat);
  const lines = t.lines || [];
  const prog = topicProgress();
  const done = topicDone(key);
  const prompt = topicPrompt(flat);
  const rein = activeReinforce();

  const vocabHtml = vocab.length
    ? `<div class="topic-sec-h">词块 <span class="n">${vocab.length} 个 · 整块记熟</span></div><div class="topic-vocab">${vocab.map(v => `<span class="v-chip"><b>${esc(v.en)}</b><em>${esc(v.zh)}</em></span>`).join('')}</div>`
    : '';
  const linesHtml = lines.length
    ? `<div class="topic-sec-h">会话句子 <span class="n">${lines.length} 句 · 先中译英，再进对话</span></div><div class="topic-lines">${lines.map(l => `<div class="topic-line"><span class="zh">${esc(l.zh)}</span><span class="en">${esc(l.en)}</span></div>`).join('')}</div>`
    : '';
  const reinHtml = rein.length
    ? `<div class="topic-sec-h">在补的弱点 <span class="n">${rein.length} 个 · 会写进今天的提示词</span></div><div class="topic-vocab">${rein.map(r => `<span class="v-chip"style="border-color:#E6B45A"><b>${esc(r.title)}</b><em>${esc(r.detail)}</em></span>`).join('')}</div>`
    : '';

  return `<div class="task topic-card study-wide" id="topicCard" data-task="warmup">
    <div class="th"><div class="t">今日话题 · 《英语会话 8000 句》</div>
      <span class="pill ${done ? 'green': ''}">${done ? '今日已学': '第 '+ prog.done + '/ '+ prog.total + '个话题'}</span></div>
    <div class="tb">
      <div class="topic-head">
        <div class="topic-title">${t.no}. ${esc(t.zh)}<span class="en">${esc(t.en)}</span></div>
      </div>
      <div class="topic-path">第 <b>${ch.idx}</b> 章 ${esc(ch.title.replace(/^Chapter \d+\s*/, ''))} · 第 <b>${sec.idx}</b> 节 ${esc(sec.title.replace(/^Section \d+\s*/, ''))}</div>

      <div class="st-joint" style="margin-top:13px">
        
        <div class="st-joint-sub">复制给外部 AI 后，依次完成词块句型、中译英、变式、角色对话和复盘。每次只做一题，最后获取学习报告并导入工作台。</div>
        <div class="st-joint-acts">
          <button class="btn"onclick="copyTopicPrompt()">复制今日提示词</button>
          <button class="btn ghost sm" onclick="topicTogglePrompt()">看提示词全文</button>
        </div>
        <div class="topic-prompt" id="topicPromptBox" style="display:none">${esc(prompt)}</div>
      </div>

      ${vocabHtml}
      ${linesHtml}
      ${reinHtml}
    </div>
    <div class="tf">
      <button class="btn sm"onclick="copyTopicPrompt()">复制今日提示词</button>
      <button class="btn ghost sm"onclick="markTopicDone('${key}', '${esc(t.zh)}')">${done ? '已点亮本话题': '学完点亮本话题'}</button>
      <button class="btn ghost sm"onclick="addReinforceModal()">加补强点</button>
      <button class="btn ghost sm"onclick="page('growth')">看全书成长树 →</button>
    </div></div>`;
}
function copyTopicPrompt() {
  const flat = topicToday(); if (!flat) return;
  const text = topicPrompt(flat);
  const fallback = () => modal('复制今日提示词', '<p class="muted">浏览器不允许自动复制，请手动全选下面这段，粘贴到新 AI 对话框。</p>' +
    '<textarea id="tpCopy" readonly style="width:100%;height:200px;padding:11px;border:1px solid var(--line);border-radius:12px;font:13px/1.7 inherit;margin:10px 0">' + esc(text) + '</textarea>' +
    '<button class="btn sm" onclick="var e=document.getElementById(\'tpCopy\');e.select();document.execCommand(\'copy\');toast(\'已复制\')">全选并复制</button>');
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => toast('今日话题提示词已复制 · 发给任意 AI 即可开练')).catch(fallback);
  } else fallback();
}
function topicTogglePrompt() {
  const box = document.getElementById('topicPromptBox');
  if (!box) return;
  box.style.display = box.style.display === 'none' ? 'block' : 'none';
}
function grammarCard() {
  const all = grammarNotesSorted();
  const today = all.find(n => n.date === TODAY);
  const history = all.length
    ? `<details class="fold" style="margin-top:12px"><summary>按天记录 · ${all.length} 天</summary><div class="fc">${all.map(grammarRow).join('')}</div></details>`
    : '';
  /* 26 天计划不整体展示：每天只在这里生成当天的 AI 训练提示词，一键复制转发给其他 AI */
  const td = p26TodayDay();
  const promptBlock = td
    ? `<div class="p26-today">
        <div class="pt-head"><span class="pt-key">${esc(td.key)}</span><span class="pt-tag">第 ${td.d}/26 天 · ${esc(td.dow)}</span></div>
        <div class="pt-sub">${esc(td.abbr)} · ${esc(p26Stage(td.stage) ? p26Stage(td.stage).name : '')}<br>${esc(td.goal || td.scene || '')}</div>
        <div class="pt-actions"><button class="btn sm"onclick="copyPlan26(p26TodayDay())">复制今日提示词</button></div>
        <details class="fold pt-fold"><summary>查看提示词全文</summary><div class="fc pt-pre">${esc(p26Prompt(td))}</div></details>
      </div>`
    : '';
  return `<div class="task" id="grammarCard" data-task="grammar">
    <div class="th"><div class="t">英语语法学习</div><span class="pill ${today ? 'green': ''}">${today ? '今日已记录': '未记录'}</span></div>
    <div class="tb">
      ${promptBlock}
      ${handoffHtml(handoffToday())}
      ${today ? grammarRow(today) : `<div class="empty">今天还没记语法学习。</div>`}${history}
    </div>
    <div class="tf">
      <button class="btn sm"onclick="addGrammarNote()">记一笔</button>
    </div></div>`;
}
function addGrammarNote() {
  const n = (db.grammarNotes || []).find(x => x.date === TODAY) || {};
  modal('记一笔 · ' + TODAY + ' 英语语法学习', `
    <label class="fl">今天的大主题</label>
    <input id="gmTopic" class="fi" value="${esc(n.topic || '')}" placeholder="例：时态 · 一般现在时">
    <label class="fl">包含哪些点（每行一条）</label>
    <textarea id="gmPoints" class="ft" placeholder="第三人称单数加 s&#10;时间介词 in / on / at&#10;like doing sth.">${esc((n.points || []).join('\n'))}</textarea>
    <label class="fl">练习形式（可选）</label>
    <input id="gmPractice" class="fi" value="${esc(n.practice || '')}" placeholder="例：中译英 8 题 · 短句复述 5 句">
    <label class="fl">明天要复习的句子（可选，每行一条：中文 | 正确英文）</label>
    <textarea id="gmReview" class="ft" placeholder="我每天早上七点起床 | I get up at seven every morning.&#10;他不喜欢喝咖啡 | He doesn't like drinking coffee."></textarea>
    <button class="btn" onclick="saveGrammarNote()">保存这一笔</button>
  `);
}
function saveGrammarNote() {
  const topic = ($('#gmTopic').value || '').trim();
  const points = ($('#gmPoints').value || '').split(/\n+/).map(s => s.trim()).filter(Boolean);
  const practice = ($('#gmPractice').value || '').trim();
  if (!topic && !points.length) { toast('至少写下主题或包含的点'); return; }
  const rec = { date: TODAY, topic: topic || '（未填主题）', points, practice, source: '工作台手动记录', from: 'manual' };
  const i = db.grammarNotes.findIndex(x => x.date === TODAY);
  if (i >= 0) db.grammarNotes[i] = rec; else db.grammarNotes.push(rec);
  let added = 0;
  const due = dateAdd(1);
  ($('#gmReview').value || '').split(/\n+/).map(s => s.trim()).filter(Boolean).forEach((ln, k) => {
    const parts = ln.split('|');
    if (parts.length < 2) return;
    const zh = parts[0].trim(), en = parts.slice(1).join('|').trim();
    if (!zh || !en) return;
    const key = 'dailyM|' + TODAY + '|' + k;
    if (db.wrong.some(w => w.key === key)) return;
    db.wrong.push({
      key, title: zh, hint: '看中文先在心里翻一遍，再点答案核对',
      mine: '', corrected: en, explain: '', type: '线下练习 · 中译英', skill: '',
      count: 1, first: TODAY, last: TODAY, due, step: 0, source: 'dailyManual'
    });
    added++;
  });
  save(); closeModal(); render();
  toast('已记录'+ (added ? `· ${added} 句明天进复习`: ''));
}

/* ---------- 首页：今日听力（材料 + 复述 合成一块） ---------- */
function listeningCard() {
  const L = todayListening();
  const gptLink = db.settings.gptUrl;
  const R = db.retells[TODAY];
  const hasR = R && (R.mine || (R.corrections || []).length || R.reSaid || (R.patterns || []).length);
  const steps = [];
  if (hasR) {
    steps.push(`<div class="faint" style="margin-bottom:10px">${esc(R.listening || '今日听力')} · ${esc((R.savedAt || '').slice(0, 16).replace('T', ' '))}</div>`);
    if (R.mine) steps.push(`<div class="step"><div class="dot">1</div><div class="body"><div class="lbl">我的复述</div><div class="txt mine">${br(R.mine)}</div></div></div>`);
    if ((R.corrections || []).length) {
      const sample = R.corrections.slice(0, 3).map(c => `<div><span class="was">${esc(c.mine || '—')}</span> → <b>${esc(c.corrected || '—')}</b></div>`).join('');
      steps.push(`<div class="step"><div class="dot">2</div><div class="body"><div class="lbl">AI 纠正</div><div class="txt">${sample}${R.corrections.length > 3 ? `<div class="faint">还有 ${R.corrections.length - 3} 项</div>` : ''}</div></div></div>`);
    }
    if (R.reSaid) steps.push(`<div class="step"><div class="dot">3</div><div class="body"><div class="lbl">重新复述</div><div class="txt correct">${br(R.reSaid)}</div></div></div>`);
    if ((R.patterns || []).length) steps.push(`<div class="step"><div class="dot"></div><div class="body"><div class="lbl">句型</div><div class="newpat">${R.patterns.map(p => '<div>'+ esc(p) + '</div>').join('')}</div></div></div>`);
  }
  const retellActions = `
          ${gptLink ? `<a class="btn sm" href="${esc(gptLink)}" target="_blank" rel="noopener">打开 GPT</a>` : ''}
          <button class="btn ghost sm" onclick="pickFile('retell')">导入汇总</button>
          <button class="btn ghost sm" onclick="manualRetellModal()">手动填写</button>`;
  return `<div class="task listen-wide" data-task="listen">
    <div class="th"><div class="t">今日听力</div><span class="pill green">${esc(L.level)}</span></div>
    <div class="tb">
      <div class="ls-sec">
        <div id="listenbox">${listenHtml(L)}</div>
      </div>
      <div class="ls-sec">
        <div class="ls-h"><span class="t">复述</span><span class="pill ${hasR ? 'green' : ''}">${hasR ? '已记录' : '待复述'}</span></div>
        ${hasR ? `<div class="flow">${steps.join('')}</div><div class="ls-acts">${retellActions}</div>` : `<div class="ls-empty-row"><span class="empty">暂无复述记录</span><div class="ls-acts">${retellActions}</div></div>`}
      </div>
    </div>
  </div>`;
}
/* ---------- 页面：首页 ---------- */
/* 整合背诵段落：优先使用自然串联的精选段落，其余话题自动将当天句子去噪后串联成一段 */
const CURATED_PASSAGES = {};
function cleanPassageEn(s) {
  return String(s || '')
    .replace(/([.!?。！？])\s*[a-zA-Z][^。！？\n]*[\u4e00-\u9fa5].*$/, '$1')
    .replace(/！/g, '!').replace(/？/g, '?').replace(/，/g, ', ').replace(/’/g, "'")
    .replace(/\s+/g, ' ').trim();
}
function ensureEndPunct(s, zh) {
  if (!s) return '';
  if (/[.!?。！？]$/.test(s)) return s;
  return s + (zh ? '。' : '.');
}
function buildTopicPassage(flat) {
  if (!flat) return { en: '', zh: '' };
  if (CURATED_PASSAGES[flat.key]) return CURATED_PASSAGES[flat.key];
  const lines = (flat.topic && flat.topic.lines) || [];
  if (!lines.length) return { en: '', zh: '' };
  const enParts = lines.map(l => ensureEndPunct(cleanPassageEn(l.en), false)).filter(Boolean);
  const zhParts = lines.map(l => ensureEndPunct(String(l.zh || '').trim(), true)).filter(Boolean);
  return {
    en: enParts.join(' '),
    zh: zhParts.join('')
  };
}
function togglePassageZh() {
  db.passageHideZh = !db.passageHideZh;
  save();
  const box = document.getElementById('passageZh');
  const btn = document.getElementById('passageZhBtn');
  if (box) box.classList.toggle('is-hidden', !!db.passageHideZh);
  if (btn) btn.textContent = db.passageHideZh ? '显示中文' : '隐藏中文';
}
function copyTopicPassage() {
  const flat = topicToday();
  if (!flat) return;
  const p = buildTopicPassage(flat);
  if (!p.en) return;
  const text = `${flat.topic.zh} · ${flat.topic.en}\n\n${p.en}\n\n${p.zh}`;
  const fallback = () => modal('复制今日背诵段落',
    '<textarea readonly style="width:100%;height:190px;padding:11px;border:1px solid var(--line);border-radius:8px;font:13px/1.7 inherit;margin:10px 0">' + esc(text) + '</textarea>' +
    '<button class="btn sm" onclick="var e=this.previousElementSibling;e.select();document.execCommand(\'copy\');toast(\'已复制\')">全选并复制</button>');
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => toast('今日背诵段落已复制')).catch(fallback);
  } else fallback();
}
function scenePreviewHtml(flat) {
  if (!flat) return '';
  const vocab = topicVocab(flat);
  const lines = flat.topic.lines || [];
  const passage = buildTopicPassage(flat);
  const passageHtml = passage.en ? `<div class="preview-passage">
    <div class="preview-passage-head">
      <div class="preview-passage-title">整段背诵 · ${esc(flat.topic.zh)}</div>
      <div class="preview-passage-acts">
        <button type="button" class="btn ghost sm" id="passageZhBtn" onclick="togglePassageZh()">${db.passageHideZh ? '显示中文' : '隐藏中文'}</button>
        <button type="button" class="btn ghost sm" onclick="copyTopicPassage()">复制段落</button>
      </div>
    </div>
    <p class="preview-passage-en">${esc(passage.en)}</p>
    <p class="preview-passage-zh ${db.passageHideZh ? 'is-hidden' : ''}" id="passageZh">${esc(passage.zh)}</p>
  </div>` : '';
  return `<details class="scene-preview preview-fold" ${db.previewFolded ? '' : 'open'} ontoggle="db.previewFolded = !this.open; save()">
    <summary><span class="paper-label">PREVIEW / 今日预习</span><strong>先读一读 · ${esc(flat.topic.zh)}</strong><span class="preview-fold-label">点击展开 / 收起</span></summary>
    <div class="preview-content">
    ${passageHtml}
    <h3>词块与短语</h3>
    <div class="preview-grid">${vocab.map((v,i) => `<div class="preview-tile"><small>CHUNK ${String(i+1).padStart(2,'0')}</small><b>${esc(v.en)}</b><span>${esc(v.zh)}</span></div>`).join('') || '<p>本话题无单独词块注释，可从例句预习。</p>'}</div>
    <h3>场景例句与句型</h3>
    ${lines.map((l,i) => `<div class="preview-line"><small>${String(i+1).padStart(2,'0')}</small><div><b>${esc(l.en)}</b><span>${esc(l.zh)}</span></div></div>`).join('')}
    </div>
  </details>`;
}
function nextStudyTopic() {
  const all = book8Flat();
  const current = topicToday();
  if (!current) return null;
  const index = all.findIndex(f => f.key === current.key);
  return all.slice(index + 1).find(f => !topicDone(f.key)) || null;
}
function openNextStudyTopic() {
  const next = nextStudyTopic();
  if (!next) return;
  sessionStorage.setItem('topicManualKey', next.key);
  render();
  toast('已切换到下一话题，可预习或复制提示词');
}
function homePage() {
  const flat = topicToday();
  const due = dueWrong();
  const prog = topicProgress();
  const t = flat && flat.topic;
  const next = nextStudyTopic();
  const vocab = flat ? topicVocab(flat).slice(0, 6) : [];
  const examples = t ? (t.lines || []).slice(0, 3) : [];
  $('#content').innerHTML = `
    <section class="scene-home">
      <div class="scene-kicker">每日英语 · 场景训练</div>
      <h1>${t ? esc(t.zh) : '请先导入你的词库 / 教材'}</h1>
      <div class="scene-sub">${t ? esc(t.en) + ' · ' + esc(flat.ch.title) + ' · 已完成 ' + prog.done + ' / ' + prog.total + ' 个话题' : '本工作台为空白开源版，支持导入 .json 或 book8000.js 格式词库，仅保存在浏览器本地。'}</div>
      <div class="scene-steps">
        <div><b>01 词块</b><span>约 5 分钟 · 先自己解释</span></div>
        <div><b>02 造句</b><span>约 15 分钟 · 中文逐句</span></div>
        <div><b>03 对话</b><span>约 10–15 分钟 · 场景迁移</span></div>
        <div><b>04 复述</b><span>约 5 分钟 · 脱稿复盘</span></div>
      </div>
      <div class="scene-actions">
        ${t ? `<button class="btn" onclick="copyTopicPrompt()">复制今日场景陪练提示词</button>` : `<button class="btn" onclick="pickBookFile()">导入词库文件</button>`}
        <button class="btn ghost sm" onclick="markTopicDoneFromHome()" ${t && !topicDone(flat.key) ? '' : 'disabled'}>完成当前话题</button>
        <button class="btn ghost sm" onclick="openNextStudyTopic()" ${next ? '' : 'disabled'}>继续学习下一话题 →</button>
        ${t ? `<button class="btn ghost sm" onclick="pickBookFile()">更换词库</button>` : ''}
      </div>
      ${next ? `<p class="scene-sub">下一话题 · ${esc(next.topic.zh)}</p>` : ''}
      <details class="fold"><summary>查看今日参考词块与例句</summary>
        <div class="fc"><div class="topic-vocab">${vocab.map(v => `<span class="v-chip"><b>${esc(v.en)}</b><em>${esc(v.zh)}</em></span>`).join('')}</div>
        ${examples.map(l => `<p>${esc(l.zh)}<br><span class="faint">${esc(l.en)}</span></p>`).join('')}</div>
      </details>
    </section>
    ${scenePreviewHtml(flat)}
    <section class="scene-review">
      <div><b>错误复习</b><p class="scene-sub">${due.length ? due.length + ' 条到期' : '暂无到期'}</p></div>
      <button class="btn ghost sm" onclick="gotoReview()">进入错句本 →</button>
    </section>
    <div class="tasks home-listen">${listeningCard()}</div>`;
}
function markTopicDoneFromHome() {
  const f = topicToday();
  if (!f) return;
  markTopicDone(f.key, f.topic.zh);
  sessionStorage.removeItem('topicManualKey');
  render();
  toast('话题已点亮');
}
function emptyTask(ico, title, msg) {
  return `<div class="task"><div class="th"><div class="t">${title}</div></div><div class="tb"><div class="empty">${msg}</div></div></div>`;
}
function greet() { const h = new Date().getHours(); return h < 11 ? '早上好' : h < 18 ? '下午好' : '晚上好'; }
/* 学习日集合：所有真实学习信号合并去重。
   口径：打卡/补记(moduleLog) + 档案(sessions) + 语法概要(grammarNotes) + 复述(retells)
        + 复习/开口(reviewLog) + 错句首学日(wrong.first)。只取本机真实记录，不编造。
   一处打卡，首页 DAY / 连续天数 / 顶部记录天数统一反映。 */
function learnDaySet() {
  const set = new Set();
  (db.sessions || []).forEach(s => s.date && set.add(s.date));
  (db.moduleLog || []).forEach(m => m.date && set.add(m.date));
  (db.grammarNotes || []).forEach(n => n.date && set.add(n.date));
  Object.keys(db.retells || {}).forEach(d => { if (db.retells[d]) set.add(d); });
  (db.reviewLog || []).forEach(r => r.date && set.add(r.date));
  (db.wrong || []).forEach(w => w.first && set.add(w.first));
  return set;
}
function calcStreak() {
  const days = [...learnDaySet()].filter(d => d <= TODAY).sort().reverse();
  if (!days.length) return 0;
  let cur = TODAY;
  /* 今天还没打卡时从昨天起算：连续天数不因「今天还没开始」而误归零 */
  if (days[0] !== TODAY) {
    if (days[0] !== dateAdd(-1)) return 0;
    cur = dateAdd(-1);
  }
  let n = 0;
  for (const d of days) { if (d === cur) { n++; cur = dateAdd(-1, cur); } else if (d < cur) break; }
  return n;
}
function listenHtml(L) {
  return `<div class="listen-row">
    <div class="listen-meta">
      <div class="listen-title">${esc(L.title)} <span class="listen-type">${esc(L.type)}</span></div>
      <div class="listen-src muted">${esc(L.source)}</div>
    </div>
    <div class="listen-row-acts">
      <a class="btn sm" href="${esc(L.url)}" target="_blank" rel="noopener">打开听力页</a>
      <button class="btn ghost sm" onclick="drawListening()">换一条</button>
    </div>
  </div>`;
}
function drawListening() {
  sessionStorage.setItem('listenOff', String((Number(sessionStorage.getItem('listenOff') || 0) + 1)));
  $('#listenbox').innerHTML = listenHtml(todayListening());
}
function ieltsTopicHtml(q) {
  const ideas = (q.ideas || []).map((x, i) => `<div class="muted">${i + 1}. ${esc(x)}</div>`).join('');
  const kws = (q.keywords || []).map(k => {
    const [en, zh] = k.split('|');
    return `<span class="tag" title="${esc(zh || '')}">${esc(en)}${zh ? `<span class="faint"> · ${esc(zh)}</span>` : ''}</span>`;
  }).join('');
  const frames = (q.frames || []).map(f => `<div class="frame">${esc(f)}</div>`).join('');
  const sample = q.sample ? `<div class="sample-text">${esc(q.sample)}</div>` : '';
  return `<div class="tag">IELTS Speaking ${esc(q.part)}</div>
    <div style="font-size:15px;font-weight:650;line-height:1.6;margin-top:6px">${esc(q.en)}</div>
    <div class="muted" style="margin-top:6px">${esc(q.zh)}</div>
    
    <details class="fold topic-fold"><summary>看拆题思路 → 关键词 → 句型骨架 → 参考答案</summary>
      <div class="fc">
        <div class="sec-label">① 拆题思路</div>${ideas}
        <div class="sec-label">② 关键词（中英对照）</div><div class="kwbox">${kws}</div>
        <div class="sec-label">③ 句型骨架</div><div class="framebox">${frames}</div>
        <div class="sec-label">④ 参考答案</div>${sample}
      </div>
    </details>`;
}
function drawTopic() {
  sessionStorage.setItem('topicIdx', String((Number(sessionStorage.getItem('topicIdx') || 0) + 1)));
  $('#talkbox').innerHTML = ieltsTopicHtml(todayIelts());
}
function markSpeak() {
  db.reviewLog.push({ date: TODAY, grade: 'speak', key: 'speak', next: '' });
  save(); toast('记一次开口 '); render();
}
function setGpt() {
  modal('设置 GPT 链接', `<p class="muted">填入你常用的 GPT 对话链接，首页即可一键打开继续练。留空则使用「导入对话汇总」。</p>
    <input id="gptInput" value="${esc(db.settings.gptUrl)}" placeholder="https://chatgpt.com/..." style="width:100%;padding:11px 13px;border:1px solid var(--line);border-radius:12px;margin:12px 0;font-size:14px">
    <button class="btn" onclick="saveGpt()">保存</button>`);
}
function saveGpt() { db.settings.gptUrl = $('#gptInput').value.trim(); save(); closeModal(); render(); toast('GPT 链接已保存'); }

/* ---------- 页面：每日汇总 ---------- */
function summaryPage() {
  if (!db.sessions.length) { $('#content').innerHTML = `<section class="card"><div class="empty">还没有记录，导入档案后按「听力话题 / 随机话题」分卡片展示。</div></section>`; return; }
  const groups = db.sessions.map(s => {
    const listen = `<div class="topiccard listen" id="listen-${esc(s.date)}">
      <div class="tt">${esc(s.listening.title || s.topic || '听力')}</div>
      <div class="meta">${esc(s.date)} · ${esc(s.listening.source || '')} · ${esc(s.level || '')} ${s.listening.url ? `· <a href="${esc(s.listening.url)}" target="_blank" rel="noopener">原文 ↗</a>` : ''}</div>
      ${s.retell ? `<div class="kv"><b>我的复述：</b><br>${br(s.retell.slice(0, 420))}</div>` : ''}
      ${s.corrections.length ? `<div class="kv"><b>纠错：</b> ${s.corrections.map(c => esc(c.corrected)).filter(Boolean).slice(0, 4).join(' ｜ ')}</div>` : ''}
      ${s.redos.length ? `<div class="kv"><b>再复述：</b> ${esc((s.redos[0].second || s.redos[0].first || '').slice(0, 200))}</div>` : ''}
      ${s.expressionRows.length ? `<details class="fold"><summary>今日实用表达 ${s.expressionRows.length} 条</summary><div class="fc">${s.expressionRows.map(r => `<div class="kv">· <b>${esc(r.en)}</b> ${esc(r.zh)} <span class="faint">${esc(r.scene)}</span></div>`).join('')}</div></details>` : ''}
    </div>`;
    const talk = `<div class="topiccard talk" id="talk-${esc(s.date)}">
      <div class="tt">每日随机话题</div>
      <div class="meta">${esc(s.date)} · 口语练习</div>
      ${s.freeTalk && s.freeTalk.length > 15 ? `<div class="kv">${br(s.freeTalk.slice(0, 500))}</div>` : `<div class="muted">当天档案未记录独立自由对话。可用首页「随机话题」练一次。</div>`}
      ${s.reviewGrammar.length ? `<details class="fold"><summary>复习语法 ${s.reviewGrammar.length} 组</summary><div class="fc">${s.reviewGrammar.map(g => `<div class="kv"><b>${esc(g.title)}</b><br>${br(g.lines.join('\n'))}</div>`).join('')}</div></details>` : ''}
    </div>`;
    return `<div class="daygroup"><div class="dayhead"><span class="d">${esc(s.date)}</span><span class="w">${esc(s.stage || '')} · ${esc(s.topic || '')}</span></div>${listen}${talk}</div>`;
  });
  $('#content').innerHTML = `<section class="card"><div class="eyebrow">DAILY ARCHIVE</div><h2>每日汇总</h2></section>${groups.join('')}`;
}

/* ---------- 页面：日历 ---------- */
let calMonth = null;
/* 按日期聚合真实学习活动：内容为主，每条带 skill 可跳技能树 */
function dayActivities(ds) {
  const acts = [];
  /* ① 12-05 中译英专项（做对 + 做错） */
  if (window.__DAY2__ && window.__DAY2__.date === ds) {
    (window.__DAY2__.correct || []).forEach(c => acts.push({ label: '做对 · ' + (c.title || ''), skill: c.skill || '', kind: '对' }));
    (window.__DAY2__.wrong || []).forEach(w => acts.push({ label: '翻译 · ' + (w.title || ''), skill: w.skill || '', kind: '译' }));
  }
  /* ①b 12-05 第二批口语复述（8 句 × 两轮 = 16 条作答，按题聚合为 8 项） */
  if (window.__DAY2_ORAL__ && window.__DAY2_ORAL__.date === ds) {
    (window.__DAY2_ORAL__.oral || []).forEach(o => acts.push({ label: '复述 · ' + o.title, skill: '', kind: '说' }));
  }
  /* ② 错句库当天首次整理（排除两批已由静态数据覆盖的注入条目，避免重复计数） */
  (db.wrong || []).forEach(w => {
    const seeded = window.__DAY2__ && window.__DAY2__.date === ds &&
      (w.source === 'd1205' || w.source === 'd1205oral');
    if (w.first === ds && !seeded) {
      acts.push({ label: '整理 · ' + (w.title || ''), skill: w.skill || '', kind: '练' });
    }
  });
  /* ③ 当天复习（按评级） */
  (db.reviewLog || []).filter(r => r.date === ds).forEach(r => {
    const w = (db.wrong || []).find(x => x.key === r.key);
    const g = { again: '忘了', hard: '模糊', good: '记得', speak: '开口' }[r.grade] || '复习';
    acts.push({ label: '复习(' + g + ') · ' + ((w && w.title) || '开口练习'), skill: (w && w.skill) || (r.grade === 'speak' ? 'speak' : ''), kind: '复' });
  });
  /* ④ 听力档案 */
  (db.sessions || []).filter(s => s.date === ds).forEach(s => {
    acts.push({ label: '听力 · ' + ((s.listening && s.listening.title) || s.topic || 'B2 听力'), skill: 'listen', kind: '听' });
  });
  /* ⑤ 今日口语预热完成（真实点击才记，skill 留空：不点亮成长树、不虚报掌握） */
  (db.warmupLog || []).filter(r => r.date === ds).forEach(r => {
    const t = wuTopics().find(x => x.id === r.id);
    acts.push({ label: '预热 · ' + ((t && t.zh) || r.id) + '（40词/12短语/8句型）', skill: '', kind: '预' });
  });
  return acts;
}
const ACT_SKILL_EMOJI = { tense:'', third:'', prep:'', aux:'', like:'', freq:'', noun:'', listen:'', retell:'', speak:'', review:''};
function calendarPage() {
  const now = new Date();
  calMonth ||= { y: now.getFullYear(), m: now.getMonth() };
  const { y, m } = calMonth;
  const first = new Date(Date.UTC(y, m, 1)).getUTCDay();
  const days = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  const dueSet = new Set(dueWrong().map(w => w.due));
  let cells = '';
  for (let i = 0; i < first; i++) cells += '<div class="cell empty"></div>';
  for (let d = 1; d <= days; d++) {
    const ds = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const mods = dayModules(ds);   /* 日历粒度：当天学了今日任务里的哪几个模块 */
    /* 直接把模块短标签画在格子里，不用点开；悬停 title 给全称 */
    const chips = mods.map(x => `<span class="cm cm-${x.id}" title="${esc(x.name)}">${esc(x.short || x.name)}</span>`).join('');
    const cls = [mods.length ? 'has' : '', dueSet.has(ds) ? 'due' : '', ds === TODAY ? 'today' : ''].filter(Boolean).join(' ');
    const dueDot = dueSet.has(ds) ? '<span class="due-dot" title="有复习到期"></span>' : '';
    const body = chips || (dueSet.has(ds) ? '<span class="cm cm-due" title="有复习到期">待复习</span>' : '');
    cells += `<div class="cell ${cls}" onclick="dayDetail('${ds}')" title="${ds} · ${mods.length ? mods.map(x => x.short || x.name).join(' / ') : '未记模块'}">${dueDot}<div class="n">${d}</div><div class="cell-mods">${body}</div></div>`;
  }
  $('#content').innerHTML = `<section class="card">
    <div class="calhead">
      <button class="btn ghost sm" onclick="calShift(-1)">‹ 上个月</button>
      <div class="m">${y} 年 ${m + 1} 月</div>
      <button class="btn ghost sm" onclick="calShift(1)">下个月 ›</button>
    </div>
    <div class="calgrid">${['日','一','二','三','四','五','六'].map(w => `<div class="wd">${w}</div>`).join('')}${cells}</div>
    <div class="legend"><span><i style="background:#dcefd8;border:1px solid #a9cfa1"></i>场景训练</span><span><i style="background:#fbeabd;border:1px solid #e2c67e"></i>听力</span><span><i style="background:#f9e1dd;border:1px solid #e1b3ab"></i>复习</span><span><i style="background:#fbf6e2;border:1px dashed #d6be7a"></i>待复习</span><span><i style="background:#dce6ed;border:1px solid #6b8fa6"></i>今天</span></div>
    <div class="mod-legend">模块对照：${TASK_MODULES.map(m => `<span class="legend-item"><span class="cm cm-${m.id} legend-cm">${esc(m.short)}</span></span>`).join('')}<span class="sep">｜</span>右上小圆点＝当天有复习到期</div>
  </section>`;
}
function calShift(n) {
  const d = new Date(Date.UTC(calMonth.y, calMonth.m + n, 1));
  calMonth = { y: d.getUTCFullYear(), m: d.getUTCMonth() }; calendarPage();
}
function dayDetail(ds) {
  const acts = dayActivities(ds);
  const mods = dayModules(ds);
  const autoIds = dayModulesAuto(ds).map(m => m.id);
  const modRows = TASK_MODULES.map(m => {
    const done = mods.some(x => x.id === m.id);
    const isAuto = autoIds.includes(m.id);
    return `<div class="mod-row ${done ? 'done' : ''}" onclick="toggleModule('${ds}','${m.id}')" title="${esc(m.how)}">
      <span class="me cm cm-${m.id} legend-cm">${esc(m.short)}</span><span class="mn">${esc(m.name)}</span>
      <span class="ms">${done ? (isAuto ? '已学 · 自动': '已学 · 补记') : '＋ 点一下补记'}</span>
    </div>`;
  }).join('');
  const rows = acts.map(a => {
    const canJump = !!a.skill;
    return `<div class="act-row" ${canJump ? `onclick="gotoSkill('${a.skill}')"` : ''}>
      <span class="act-kind k-${a.kind}">${a.kind}</span>
      <span class="act-label">${esc(a.label)}</span>
      ${canJump ? `<span class="act-go">看技能 ›</span>`: ''}
    </div>`;
  }).join('');
  modal(ds + ' · 今日学了哪几个模块（' + mods.length + '/' + TASK_MODULES.length + '）', `
    <div class="mod-list">${modRows}</div>
    ${acts.length ? `<details class="fold" style="margin-top:14px"><summary>逐条明细 · ${acts.length} 项（点条目跳成长树）</summary><div class="fc"><div class="act-list">${rows}</div></div></details>` : ''}
  `);
}

/* ---------- 页面：今日学习档案（2026-12-05 两批练习全量） ---------- */
function archivePage() {
  const A = window.__DAY2_ORAL__;
  if (!A) { $('#content').innerHTML = '<section class="card"><div class="empty">今日档案数据未加载。</div></section>'; return; }
  const D = window.__DAY2__ || {};
  const focus = D.focus || [];

  const stat = `<div class="arch-stats">
    <div class="as"><div class="v">11</div><div class="k">第一批 · 翻译题</div></div>
    <div class="as"><div class="v">9 / 2</div><div class="k">错题 / 做对</div></div>
    <div class="as"><div class="v">8</div><div class="k">第二批 · 复述句</div></div>
    <div class="as"><div class="v">16</div><div class="k">两轮真实作答</div></div>
  </div>`;

  const b1 = `<h3>错误分类统计（7 类）</h3>
    <table class="arch-table"><thead><tr><th>错误类型</th><th>次数</th><th>涉及题目</th></tr></thead><tbody>
    ${A.batch1.errorStats.map(r => `<tr><td>${esc(r.name)}</td><td>${r.count}</td><td class="muted">${esc(r.items)}</td></tr>`).join('')}
    </tbody></table>
    <h3>今日需重点掌握</h3>
    <div class="arch-list">${focus.map((f, i) => `<div class="al"><span class="anum">${i + 1}</span><span>${esc(f)}</span></div>`).join('')}</div>
    <h3>明日学习计划</h3>
    <div class="note-box">${esc(A.batch1.tomorrowPlan)}</div>
    <h3>复习清单（隔天 / 3 天后各回看一次）</h3>
    <div class="arch-list">${A.batch1.reviewList.map(t => `<div class="al"><span class="achk">□</span><span>${esc(t)}</span></div>`).join('')}</div>`;

  const oralCards = A.oral.map(o => `<details class="fold oral-fold"><summary>第 ${o.id} 题 · ${esc(o.title)}</summary><div class="fc">
      <div class="oral-card">
        <div class="ol"><b>英文原句（复述目标）</b></div>
        <div class="en-src">${esc(o.source)}</div>
        <div class="ol" style="margin-top:10px"><b>第 1 轮 · 我的复述</b></div>
        <div class="my-said">${esc(o.mine)}</div>
        <div class="ol"><b>第 1 轮 · 修正与地道表达</b>：${esc(o.fixes)}</div>
        <div class="ol"><b>第 2 轮 · 我的复述</b>：${o.round2.mineSame ? '与第 1 轮逐字相同（原样口语痕迹保留）' : esc(o.mine)}</div>
        <div class="ol"><b>第 2 轮 · 修正</b>：${o.round2.fixesSame ? '口径与第 1 轮一致' : esc(o.round2.fixes)}</div>
        ${o.round2.conflict ? `<div class="oral-warn">口径差异登记：${esc(o.round2.note)}</div>`: ''}
        ${!o.round2.conflict && o.round2.note ? `<div class="ol muted">${esc(o.round2.note)}</div>` : ''}
        <div class="ol"><b>重点句型 / 规律</b>：${esc(o.pattern)}</div>
        <div class="ol muted">候选技能映射：${esc((o.candidate || []).join('/ '))} 未核验、未计入成长树</div>
      </div>
    </div></details>`).join('');

  const b2 = `<h3>本批错误归类（5 类，仅对原文修正项分组）</h3>
    <table class="arch-table"><thead><tr><th>归类</th><th>题号</th><th>原文修正项</th></tr></thead><tbody>
    ${A.errorGroups.map(g => `<tr><td>${esc(g.name)}</td><td>${esc(g.items)}</td><td class="muted">${esc(g.detail)}</td></tr>`).join('')}
    </tbody></table>
    <h3>作为英语老师的改正建议（原文 6 条）</h3>
    <div class="arch-list">${A.teacherAdvice.map((t, i) => `<div class="al"><span class="anum">${i + 1}</span><span>${esc(t)}</span></div>`).join('')}</div>`;

  const notes = `<div class="note-box">${A.notes.map(n => '<div>· ' + esc(n) + '</div>').join('')}</div>`;

  $('#content').innerHTML = `
    <section class="card">
      <div class="eyebrow">TODAY'S ARCHIVE · 2026-12-05</div>
      <h2>今日学习档案 <span class="muted">两批练习 · 全部内容</span></h2>
      <p class="muted">数据源：${esc(A.source)} · 今天整理，${esc(A.due)} 进复习队列。</p>
      ${stat}
      <div class="srcbar"><button class="btn sm" onclick="page('wrongbook')">去错句本（${db.wrong.length} 条）</button><button class="btn ghost sm" onclick="page('growth')">看成长树 →</button></div>
    </section>
    <section class="card"><div class="eyebrow">BATCH 1</div><h2>第一批 · 一般现在时中译英专项</h2>
      <div class="note-box">${esc(A.summary.batch1)}。<br>${esc(A.summary.batch1Errors)}。</div>${b1}</section>
    <section class="card"><div class="eyebrow">BATCH 2</div><h2>第二批 · 口语复述 / 自由对话专项</h2>
      <div class="note-box">${esc(A.summary.batch2)}。<br>${esc(A.summary.relation)}。</div>
      <h3>8 句逐题明细（两轮，共 16 条作答）</h3>${oralCards}</section>
    <section class="card"><h2>错误归类与老师建议</h2>${b2}</section>
    <section class="card"><h2>口径与边界</h2>${notes}</section>`;
}

/* ---------- 页面：错句本 ---------- */
function favPage() {
  const entries = Object.entries(db.favs || {}).sort((a, b) => (b[1].favAt || '').localeCompare(a[1].favAt || ''));
  const rows = entries.map(([fk, f]) => {
    const k = encKey(fk);
    const zhTitle = f.title ? `<div class="zh">${esc(f.title)}</div>` : '';
    const zhNote = f.hint ? `<div class="zh-note">${esc(f.hint)}</div>` : '';
    const zh = (zhTitle || zhNote) ? zhTitle + zhNote : '<div class="zh">（收藏时未记录中文提示）</div>';
    const pairHtml = f.mine
      ? `<span class="tagline">我说的</span> <span class="was">${esc(f.mine)}</span><span class="arrow"> → </span><span class="tagline ok">正确</span> <b>${esc(f.corrected || '—')}</b>`
      : `<span class="tagline ok">句子 / 知识点</span> <b>${esc(f.corrected || '—')}</b>`;
    const answer = `<details class="fold answer-fold"><summary><span class="ans-mini">答案</span></summary><div class="fc">
        <div class="en pair">${pairHtml}</div>
        ${f.explain ? `<div class="zh-note" style="margin-top:8px">${esc(f.explain)}</div>` : ''}
      </div></details>`;
    return `<div class="rev">
      <div class="fix">${zh}${answer}
        <div class="faint" style="margin-top:8px">${esc(f.type || '知识点')} · 收藏于 ${esc(f.favAt || '—')}</div>
      </div>
      <div class="rev-side"><button class="fav-remove" title="从收藏移除" onclick="favRemove('${k}')">×</button></div>
    </div>`;
  }).join('');
  $('#content').innerHTML = `<section class="card">
    <div class="eyebrow">STARRED · 收藏的句子与知识点</div>
    <h2>我的收藏 <span class="muted">${entries.length} 条</span></h2>
    ${entries.length ? `<div class="fav-tools"><button class="btn ghost sm" onclick="favClearAll()">清空收藏夹</button></div>
      <div class="fav-list">${rows}</div>`
      : '<div class="empty">还没有收藏。去「每日复习」或「错句本」，点卡片右上角的 就能收藏。</div>'}
  </section>`;
}

function wrongPage() {
  const due = dueWrong();
  const later = db.wrong.filter(w => w.due > TODAY).sort((a, b) => a.due.localeCompare(b.due));
  $('#content').innerHTML = `<section class="card">
    <div class="eyebrow">PERSONAL ERROR BANK · 艾宾浩斯 1 / 3 / 7 / 14 / 30 天</div>
    <h2>错句本 <span class="muted">${db.wrong.length} 条</span></h2>
    <h3>今天到期（${due.length}）</h3>
    ${due.length ? due.map(w => wrongRow(w)).join('') : '<div class="empty">今天没有到期项目</div>'}
    <details class="fold"><summary>后续巩固（${later.length} 条，点开）</summary><div class="fc">${later.length ? later.map(w => wrongRow(w, false)).join('') : '<div class="empty">暂无</div>'}</div></details>
  </section>`;
}

/* ---------- 成长技能树（根据真实学习数据自动点亮 / 向上生长） ----------
   分值来源：① 训练题做对/做过 ② 复习评级 good/hard ③ 开口次数 ④ 学习天数。
   全部取自本机 db，不虚构；无数据的技能保持 0 分、灰显。 */
const SKILLS = [
  { id: 'tense', name: '一般现在时', emoji: '', tier: 0, desc: '陈述句 / 频率副词的时态基础'},
  { id: 'third', name: '第三人称单数', emoji: '', tier: 1, desc: 'he/she/it + 动词加 s，doesn\'t 否定'},
  { id: 'prep', name: '时间介词', emoji: '', tier: 1, desc: 'in / on / at 在时间表达中的用法'},
  { id: 'aux', name: '助动词一致', emoji: '', tier: 1, desc: 'Do / Does 与主语人称一致'},
  { id: 'like', name: 'like 搭配', emoji: '', tier: 1, desc: 'like doing sth. 等固定搭配'},
  { id: 'freq', name: '频率表达', emoji: '', tier: 1, desc: 'once a week / every day 的区别'},
  { id: 'noun', name: '名词与冠词', emoji: '', tier: 1, desc: '名词单复数、冠词 the 的取舍'},
  { id: 'listen', name: '听力理解', emoji: '', tier: 0, desc: 'B2 听力材料的信息抓取'},
  { id: 'retell', name: '听后复述', emoji: '', tier: 2, desc: '用自己的话复述听力内容'},
  { id: 'speak', name: '按主题开口', emoji: '', tier: 2, desc: '按日常主题做角色扮演的连贯口头表达'},
  { id: 'review', name: '复习习惯', emoji: '', tier: 2, desc: '按记忆曲线坚持复习'}
];
const TIER_NAMES = ['根基 · 输入', '进阶 · 语法', '输出 · 应用'];
/* 汇总每个技能的分值与点亮依据（依据逐条列来源，可追溯） */
function buildSkills() {
  const out = {};
  SKILLS.forEach(s => out[s.id] = { ...s, score: 0, reasons: [], items: [] });
  const add = (id, pts, reason, item) => {
    const o = out[id]; if (!o) return;
    o.score += pts; if (reason) o.reasons.push(reason); if (item) o.items.push(item);
  };
  /* ① 训练题：从错句库里按 skill 聚合——做过即点亮，做得好（good）加分更高 */
  (db.wrong || []).forEach(w => {
    const id = w.skill; if (!out[id]) return;
    const lit = (w.lastGrade === 'good' || w.step >= 2);
    add(id, lit ? 14 : 6,
      lit ? `「${w.title}」复习已记住 (+14)` : `「${w.title}」已练习整理 (+6)`,
      { ok: lit, text: w.corrected || '', title: w.title });
  });
  /* ② 做对的题：day2data 里 correct */
  if (window.__DAY2__ && window.__DAY2__.correct) {
    window.__DAY2__.correct.forEach(c => {
      if (out[c.skill]) add(c.skill, 12, `「${c.title}」翻译一次做对 (+12)`, { ok: true, text: c.text, title: c.title });
    });
  }
  /* ③ 复习习惯：按记忆曲线完成的复习次数 */
  const goodCnt = (db.reviewLog || []).filter(r => r.grade === 'good').length;
  if (goodCnt) add('review', Math.min(30, goodCnt * 5), `完成 ${goodCnt} 次「记得」复习 (+${Math.min(30, goodCnt * 5)})`);
  /* ④-b 每日报告自动识别的新学内容：每条新芽给对应技能 +5（封顶 30），依据带日期与原文 */
  const sproutBySkill = {};
  (db.growthEvents || []).forEach(e => { if (e.skill) (sproutBySkill[e.skill] ||= []).push(e); });
  Object.keys(sproutBySkill).forEach(id => {
    const evs = sproutBySkill[id];
    const pts = Math.min(30, evs.length * 5);
    if (out[id] && pts) add(id, pts, `每日报告新学 ${evs.length} 项，成长树长出新芽 (+${pts})`);
  });
  /* ④ 听力 / 复述 / 开口：按真实记录 */
  const dayCnt = (db.sessions || []).length;
  if (dayCnt) add('listen', Math.min(24, dayCnt * 8), `累计 ${dayCnt} 天听力学习档案 (+${Math.min(24, dayCnt * 8)})`);
  const retellCnt = Object.keys(db.retells || {}).filter(d => db.retells[d]).length;
  if (retellCnt) add('retell', Math.min(24, retellCnt * 8), `完成 ${retellCnt} 天听后复述 (+${Math.min(24, retellCnt * 8)})`);
  const speakCnt = (db.reviewLog || []).filter(r => r.grade === 'speak').length;
  if (speakCnt) add('speak', Math.min(30, speakCnt * 10), `完成 ${speakCnt} 次按主题开口 (+${Math.min(30, speakCnt * 10)})`);
  /* 计入持久化累计分值：取本次实时分与历史峰值的较大者（技能只增不减，成就感） */
  SKILLS.forEach(s => {
    const o = out[s.id];
    o.score = Math.min(100, o.score);
    const prev = Number(db.skills[s.id] || 0);
    if (o.score > prev) db.skills[s.id] = o.score;
    o.peak = Math.max(prev, o.score);
    o.score = o.peak;                    /* 展示峰值分（只增不减） */
    o.level = o.score >= 80 ? 3 : o.score >= 45 ? 2 : o.score > 0 ? 1 : 0;
  });
  save();
  return out;
}
function skillDetail(id) {
  const s = buildSkills()[id]; if (!s) return;
  const lvTxt = ['未点亮', '微光 · 刚刚起步', '点亮 · 稳步掌握', '盛开 · 熟练自如'][s.level];
  const reasons = s.reasons.length
    ? s.reasons.map(r => `<div style="padding:5px 0;border-bottom:1px dashed var(--line)">· ${esc(r)}</div>`).join('')
    : '<div class="muted">还没有相关学习记录。去练习或复习后，这颗技能就会被点亮。</div>';
  const mastered = s.items.filter(i => i.ok && i.text)
    .map(i => `<div class="kv"><b>${esc(i.title)}</b><br><span style="color:#3F6248">${esc(i.text)}</span></div>`).join('');
  modal(s.emoji + ' ' + s.name, `
    <div class="eyebrow">${TIER_NAMES[s.tier]} · SKILL NODE</div>
    <div style="display:flex;align-items:baseline;gap:12px;margin:6px 0 10px">
      <div style="font-size:34px;font-weight:750;color:var(--terra-deep)">${s.score}<span style="font-size:14px;color:var(--faint)"> /100</span></div>
      <span class="pill ${s.level >= 2 ? 'green' : s.level === 1 ? 'amber' : ''}">${lvTxt}</span>
    </div>
    <p class="muted">${esc(s.desc)}</p>
    <h3>你这颗技能是怎么点亮的</h3>
    <div style="font-size:13px">${reasons}</div>
    ${mastered ? `<h3>已掌握的表达</h3><div class="sample-text">${mastered}</div>`: ''}
  `);
}
/* 从清单/日历/分组卡跳转到成长树上的某个技能：切页 → 高亮 → 展开详情 */
function gotoSkill(id) {
  try { closeModal(); } catch (e) {}
  /* 分组视图下若正在筛选别的组，先还原为全部，确保目标卡可见 */
  if (growthView === 'group') groupFilter = 'all';
  page('growth');
  const el = document.getElementById('gcard-' + id) || document.getElementById('sk-' + id);
  if (el) {
    document.querySelectorAll('.tnode.focus,.gcard.focus').forEach(n => n.classList.remove('focus'));
    el.classList.add('focus');
    try { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) {}
  }
  skillDetail(id);
}

/* ---------- 技能分组：功能域 → 若干技能（借鉴 skill-map 的分类/计数交互） ---------- */
const SKILL_GROUPS = [
  { id: 'skeleton', name: '句子骨架', emoji: '', desc: '时态与主谓一致，把句子搭对', skills: ['tense', 'third', 'aux'] },
  { id: 'wording', name: '用词与搭配', emoji: '', desc: '时间介词、名词冠词、固定搭配与频率，把词用准', skills: ['prep', 'noun', 'like', 'freq'] },
  { id: 'apply', name: '听懂与开口', emoji: '', desc: '听力理解、听后复述、按主题开口，真正用起来', skills: ['listen', 'retell', 'speak'] },
  { id: 'habit', name: '学习续航', emoji: '', desc: '按记忆曲线坚持复习，让进步不流失', skills: ['review'] }
];
let growthView = 'book';   /* 'book' 全书话题树 | 'group' 分组视图 | 'tree' 大树视图 */
let groupFilter = 'all';
function setGrowthView(v) { growthView = v; growthPage(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
function setGroupFilter(f) { groupFilter = f; growthPage(); }
function skillState(st) {
  return st.level >= 3 ? { cls: 'lv3', txt: '熟练'}
       : st.level === 2 ? { cls: 'lv2', txt: '掌握'}
       : st.level === 1 ? { cls: 'lv1', txt: '起步'}
       : { cls: 'lv0', txt: '未点亮'};
}

/* 分组视图：分类筛选 + 每组「已点亮 X/N」+ 组内技能卡 */
function groupViewHtml(skills) {
  const chips = `<div class="grp-filter">
    <button class="gf ${groupFilter === 'all' ? 'on' : ''}" onclick="setGroupFilter('all')">全部 <em>${SKILLS.length}</em></button>
    ${SKILL_GROUPS.map(g => `<button class="gf ${groupFilter === g.id ? 'on' : ''}" onclick="setGroupFilter('${g.id}')">${g.emoji} ${g.name} <em>${g.skills.length}</em></button>`).join('')}
  </div>`;
  const groups = groupFilter === 'all' ? SKILL_GROUPS : SKILL_GROUPS.filter(g => g.id === groupFilter);
  const cards = groups.map(g => {
    const items = g.skills;
    const litN = items.filter(id => skills[id].level > 0).length;
    const avg = Math.round(items.reduce((a, id) => a + skills[id].score, 0) / items.length);
    const pct = Math.round(litN / items.length * 100);
    const cells = items.map(id => {
      const st = skills[id], ss = skillState(st);
      return `<div class="gcard ${ss.cls}" id="gcard-${id}" onclick="skillDetail('${id}')">
        <div class="gcard-top"><span class="gc-emoji">${st.emoji}</span><span class="gc-state">${ss.txt}</span></div>
        <div class="gc-name">${esc(st.name)}</div>
        <div class="gc-desc">${esc(st.desc)}</div>
        <div class="gc-mini"><i style="width:${st.score}%"></i></div>
        <div class="gc-foot"><span>${st.score ? st.score + '%' : '未点亮'}</span><span>查看 ›</span></div>
      </div>`;
    }).join('');
    return `<section class="grp-card">
      <div class="grp-head">
        <div class="grp-ico">${g.emoji}</div>
        <div class="grp-meta"><div class="grp-name">${g.name}</div><div class="grp-desc">${g.desc}</div></div>
        <div class="grp-count ${litN ? 'has' : ''}"><b>${litN}</b><span>/ ${items.length} 已点亮</span></div>
      </div>
      <div class="grp-bar"><i style="width:${pct}%"></i></div>
      <div class="grp-prog">已点亮 ${litN} / ${items.length} 颗 · 组内平均掌握 ${avg}%（进度条＝点亮比例）</div>
      <div class="grp-grid">${cells}</div>
    </section>`;
  }).join('');
  return chips + `<div class="grp-list">${cards}</div>`;
}

/* 大树视图：保留原有 SVG 树 + 图例 + 掌握清单 */
function treeViewHtml(skills, lit, avg) {
  const POS = {
    tense:[235,606], listen:[485,606],
    third:[118,352], prep:[236,300], aux:[350,266],
    like:[432,266], freq:[548,300], noun:[616,352],
    retell:[248,158], speak:[472,158], review:[360,104]
  };
  const R = 27, CIRC = 2 * Math.PI * R;
  const on = id => skills[id].level > 0;
  const branch = (x, y) => {
    const p1 = POS[x], p2 = POS[y];
    const mx = (p1[0] + p2[0]) / 2, my = (p1[1] + p2[1]) / 2 - 14;
    const live = on(x) && on(y);
    return `<path d="M ${p1[0]} ${p1[1]-R} Q ${mx} ${my} ${p2[0]} ${p2[1]+R}" fill="none" stroke="${live?'#8FB596':'#E2DAD1'}" stroke-width="${live?4:2.5}" stroke-linecap="round" ${live?'':'stroke-dasharray="5 7"'} opacity="${live?.85:.75}"/>`;
  };
  const edges = [
    ['tense','third'],['tense','prep'],['prep','retell'],['third','retell'],
    ['listen','noun'],['listen','freq'],['freq','speak'],['noun','speak'],
    ['tense','aux'],['listen','like'],['aux','review'],['like','review'],['aux','speak'],['like','speak']
  ].map(p => branch(p[0], p[1])).join('');
  const canopy = lit >= SKILLS.length ? '#CDE3D0' : lit >= 6 ? '#DBEADF' : lit >= 2 ? '#E6F0E8' : '#F0EDE8';
  const root = (id, x) => {
    const live = on(id);
    return `<path d="M 360 556 Q ${(360+x)/2} 556 ${x} ${POS[id][1]-R}" fill="none" stroke="${live?'#A8BFA0':'#DDD2C4'}" stroke-width="${live?6:4}" stroke-linecap="round" ${live?'':'stroke-dasharray="6 6"'} opacity=".85"/>`;
  };
  const nodes = SKILLS.map(sk => {
    const st = skills[sk.id], p = POS[sk.id], pct = st.score;
    const cls = st.level >= 3 ? 'lv3' : st.level === 2 ? 'lv2' : st.level === 1 ? 'lv1' : 'lv0';
    const dash = `${(pct/100*CIRC).toFixed(1)} ${CIRC.toFixed(1)}`;
    return `<g class="tnode ${cls}" id="sk-${sk.id}" style="cursor:pointer" onclick="skillDetail('${sk.id}')">
      <circle cx="${p[0]}" cy="${p[1]}" r="${R}" class="tn-track"/>
      <circle cx="${p[0]}" cy="${p[1]}" r="${R}" class="tn-ring" stroke-dasharray="${dash}" transform="rotate(-90 ${p[0]} ${p[1]})"/>
      <text x="${p[0]}" y="${p[1]+7}" text-anchor="middle" class="tn-emoji">${sk.emoji}</text>
      <text x="${p[0]}" y="${p[1]+R+16}" text-anchor="middle" class="tn-name">${sk.name}</text>
      <text x="${p[0]}" y="${p[1]+R+30}" text-anchor="middle" class="tn-pct">${pct ? pct+'%' : '未点亮'}</text>
    </g>`;
  }).join('');
  const list = SKILLS.map(sk => {
    const st = skills[sk.id];
    return `<div class="skill-row" id="row-${sk.id}" onclick="gotoSkill('${sk.id}')">
      <span>${sk.emoji}</span><b>${sk.name}</b>
      <span class="sbar"><i style="width:${st.score}%;background:${st.level>=3?'#D9AE2E':st.level===2?'var(--green)':st.level===1?'var(--amber)':'#DCD2C8'}"></i></span>
      <span class="sval">${st.score?st.score+'%':'未点亮'}</span></div>`;
  }).join('');
  return `<div class="tree-wrap">
      <svg viewBox="0 0 720 660" class="skill-tree" preserveAspectRatio="xMidYMid meet">
        <defs><filter id="glow" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter></defs>
        <ellipse cx="360" cy="150" rx="205" ry="86" fill="${canopy}" opacity=".9"/>
        <ellipse cx="215" cy="178" rx="96" ry="62" fill="${canopy}" opacity=".8"/>
        <ellipse cx="505" cy="178" rx="96" ry="62" fill="${canopy}" opacity=".8"/>
        <ellipse cx="360" cy="108" rx="120" ry="58" fill="${canopy}" opacity=".85"/>
        <ellipse cx="360" cy="558" rx="205" ry="13" fill="#EFE6DB"/>
        <path d="M 338 558 Q 352 410 360 246 Q 368 410 382 558 Z" fill="#D6C2B0" opacity=".9"/>
        <path d="M 360 556 Q 354 400 360 250" fill="none" stroke="#C4AC98" stroke-width="3" opacity=".55"/>
        ${root('tense',235)}${root('listen',485)}
        ${edges}
        ${nodes}
      </svg>
    </div>
    <div class="legend" style="justify-content:center;margin-top:6px">
      <span><i class="dot-lv lv1"></i>微光 · 起步</span><span><i class="dot-lv lv2"></i>点亮 · 掌握</span><span><i class="dot-lv lv3"></i>盛开 · 熟练</span><span><i class="dot-lv lv0"></i>未点亮 · 待解锁</span>
    </div>
    <div class="divider"></div>
    <h3>技能掌握清单（点一行定位到树上的位置）</h3>
    ${list}`;
}

/* 成长树新芽明细：每日报告自动识别出来的新学内容，按日期倒序，按技能分组视角展示。
   全部来自报告真实字段，带日期 + 来源文件名，可逐条追溯；不虚构、不覆盖用户评分。 */
/* ---------- 书本 8000 句：全书话题进度与三级树 ---------- */
function book8Progress() {
  const flat = book8Flat();
  const done = flat.filter(f => topicDone(f.key)).length;
  return { done, total: flat.length, pct: flat.length ? Math.round(done / flat.length * 100) : 0 };
}
/* 三级树：章 → 节 → 话题。学完点亮话题叶子；补强点单独列在最上面。 */
function bookTreePicture() {
  const B = book8(); if (!B) return '';
  const centers = [[120,275],[260,155],[420,110],[555,195],[700,105],[850,155],[1010,260],[1100,385]];
  let branches = '', foliage = '', labels = '';
  B.chapters.forEach((ch,i) => {
    const [cx,cy] = centers[i % centers.length];
    branches += `<path d="M600 530 Q${600 + (cx-600)*.25} ${cy+95} ${cx} ${cy+30}" stroke="#80694e" stroke-width="${13-i*.6}" fill="none" stroke-linecap="round"/>`;
    const topics = ch.sections.flatMap(sec => sec.topics.map(t => ({t,sec})));
    const done = topics.filter(x => topicDone(topicKey(ch.idx,x.sec.idx,x.t.no))).length;
    topics.forEach(({t,sec},j) => {
      const key = topicKey(ch.idx,sec.idx,t.no);
      const angle = j * 2.399963;
      const radius = 12 * Math.sqrt(j + 1);
      const x = cx + Math.cos(angle)*radius*1.12;
      const y = cy + Math.sin(angle)*radius*.73;
      const lit = topicDone(key);
      foliage += `<g class="tree-picture-leaf ${lit ? 'is-lit' : ''}" tabindex="0" role="button"
        aria-label="${esc(t.zh)}" onclick="openTopicNotes('${key}')"
        onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();openTopicNotes('${key}')}">
        <title>${esc(ch.title)} · ${esc(t.zh)} · ${lit ? '已学' : '待学'}</title>
        <ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="7.5" ry="4.8" transform="rotate(${j%2 ? 32 : -32} ${x.toFixed(1)} ${y.toFixed(1)})"/>
      </g>`;
    });
    labels += `<g class="tree-picture-label"><rect x="${cx-43}" y="${cy+81}" width="86" height="23" rx="4"/>
      <text x="${cx}" y="${cy+97}" text-anchor="middle">第 ${ch.idx} 章 · ${done}/${topics.length}</text></g>`;
  });
  return `<section class="tree-picture-panel"><div class="paper-label">GROWTH / 全书总览</div>
    <h2>我的英语成长大树</h2><p>每片叶子对应一个话题。点击叶子打开对应学习笔记，完成学习后叶子亮绿。</p>
    <div class="tree-picture-scroll"><svg viewBox="0 0 1220 600" aria-label="全书话题成长树">
      <path d="M565 570 Q590 490 579 403 Q597 360 615 410 Q600 505 638 570Z" fill="#80694e"/>
      ${branches}${foliage}${labels}
      <path d="M520 572 Q600 550 680 572" fill="none" stroke="#80694e" stroke-width="4"/>
    </svg></div><div class="tree-key"><span>已学</span><span>待学</span></div>
  </section>`;
}
function book8TreeHtml() { return bookTreePicture() + book8TreeContent(); }

function book8TreeContent() {
  const B = book8();
  if (!B) return '<div class="empty">《英语会话 8000 句》数据未加载。</div>';
  const today = topicToday();
  const rein = activeReinforce();
  const reinHtml = rein.length
    ? `<div class="tree3-sec"style="border-top:0"><div class="tree3-sec-h">在补的弱点（练完可标记完成）<span class="n">${rein.length} 个</span></div>
      <div class="tree3-grid">${rein.map(r => `<div class="t3-topic rein" onclick="toggleReinforce('${esc(r.id)}')" title="点一下标记完成/未完成">
        <span class="zh" style="flex:1"><b>${esc(r.title)}</b><br><span class="faint" style="font-size:10.5px">${esc(r.detail || '')}</span></span></div>`).join('')}</div></div>`
    : '';
  const chapters = (B.chapters || []).map(ch => {
    const secs = (ch.sections || []).map(sec => {
      const topics = sec.topics || [];
      const litN = topics.filter(t => topicDone(topicKey(ch.idx, sec.idx, t.no))).length;
      const secT = `<div class="tree3-grid">${topics.map(t => {
        const key = topicKey(ch.idx, sec.idx, t.no);
        const done = topicDone(key);
        const isToday = today && today.key === key;
        return `<div class="t3-topic ${done ? 'done' : ''} ${isToday ? 'today' : ''}" onclick="topicModal('${ch.idx}','${sec.idx}','${t.no}')" title="${esc(t.zh)} ${esc(t.en)}">
          <span class="zh" style="flex:1"><b>${t.no}. ${esc(t.zh)}</b>${isToday ? ' <span class="faint">·今日</span>' : ''}</span></div>`;
      }).join('')}</div>`;
      return `<div class="tree3-sec"><div class="tree3-sec-h">${sec.idx}. ${esc(sec.title.replace(/^Section \d+\s*/, ''))}<span class="n">${litN}/${topics.length}</span></div>${secT}</div>`;
    }).join('');
    const chDone = (ch.sections || []).reduce((a, s) => a + (s.topics || []).filter(t => topicDone(topicKey(ch.idx, s.idx, t.no))).length, 0);
    const chTotal = (ch.sections || []).reduce((a, s) => a + (s.topics || []).length, 0);
    return `<div class="tree3-ch"><div class="tree3-ch-h"><span>${ch.idx}. ${esc(ch.title.replace(/^Chapter \d+\s*/, ''))}</span><span class="pct">${chDone}/${chTotal}</span></div>
      <div class="tree3-bar"><i style="width:${chTotal ? Math.round(chDone/chTotal*100) : 0}%"></i></div>${secs}</div>`;
  }).join('');
  const branches = (db.reinforce || []).filter(r => r.topicKey).map(r =>
    `<div class="sprout-row"><span>${r.done ? '': ''}</span><b>${esc(r.title)}</b><span>${esc(r.date)} · ${r.done ? '已复习': '已练习，待巩固'}</span></div>`).join('');
  return `${chapters}${branches ? '<section class="tree3-ch"><h3>技能枝条 · 来自场景纠错</h3>' + branches + '</section>' : ''}${reinHtml}`;
}
/* 点话题叶子：弹窗展示该话题的词块 + 句子 + 「设为今日」+「点亮」 */
function openTopicNotes(key) {
  const flat = book8Flat().find(f => f.key === String(key));
  if (!flat) { toast('未找到对应话题'); return; }
  selectedPaperKey = flat.key;
  closeModal();
  page('notes');
  const detail = document.getElementById('paperDetail');
  if (detail) detail.scrollIntoView({ behavior:'smooth', block:'start' });
}
function topicModal(chIdx, secIdx, tNo) {
  const ch = book8Chapter(chIdx); if (!ch) return;
  const sec = ch.sections.find(s => String(s.idx) === String(secIdx)); if (!sec) return;
  const t = sec.topics.find(x => String(x.no) === String(tNo)); if (!t) return;
  const key = topicKey(chIdx, secIdx, tNo);
  const flat = { ch, sec, topic: t, key };
  const vocab = topicVocab(flat);
  const done = topicDone(key);
  const vocabHtml = vocab.map(v => `<div class="topic-line"><span class="zh">${esc(v.zh)}</span><span class="en">${esc(v.en)}</span></div>`).join('');
  const linesHtml = (t.lines || []).map(l => `<div class="topic-line"><span class="zh">${esc(l.zh)}</span><span class="en">${esc(l.en)}</span></div>`).join('');
  modal(`${t.no}. ${t.zh} ${t.en}`, `
    <div class="muted" style="margin-bottom:10px">第 ${ch.idx} 章 ${esc(ch.title.replace(/^Chapter \d+\s*/, ''))} · 第 ${sec.idx} 节 ${esc(sec.title.replace(/^Section \d+\s*/, ''))}</div>
    ${vocab.length ? `<div class="topic-sec-h">词块 <span class="n">${vocab.length} 个</span></div>${vocabHtml}`: ''}
    ${linesHtml ? `<div class="topic-sec-h">会话句子 <span class="n">${(t.lines||[]).length} 句</span></div>${linesHtml}`: ''}
    <div style="display:flex;gap:9px;margin-top:14px;flex-wrap:wrap">
      <button class="btn sm" onclick="openTopicNotes('${key}')">查看对应学习笔记 →</button>
      <button class="btn ghost sm"onclick="markTopicDone('${key}', '${esc(t.zh)}');closeModal()">${done ? '已点亮': '学完点亮'}</button>
      <button class="btn ghost sm"onclick="setTodayTopic('${key}');closeModal()">设为今日话题</button>
    </div>
  `);
}
/* 补强点清单（书本视图下替换「成长新芽」明细） */
function reinforceListHtml() {
  const rein = (db.reinforce || []).slice();
  if (!rein.length) return `<div class="muted" style="margin-top:16px;font-size:12.5px">暂无补强点。</div>`;
  const active = rein.filter(r => !r.done);
  const done = rein.filter(r => r.done);
  const row = r => `<div class="sprout-row" style="grid-template-columns:88px 1fr 60px">
    <span class="sp-date">${esc(r.date || '—')}</span>
    <span class="sp-text"><b>${esc(r.title)}</b><br>${esc(r.detail || '')}${r.practice ? `<br><span class="faint">练习：${esc(r.practice)}</span>` : ''}</span>
    <button class="btn ghost sm"onclick="toggleReinforce('${esc(r.id)}')">${r.done ? '↩ 恢复': '完成'}</button></div>`;
  return `<div style="margin-top:16px">
    ${active.length ? `<div class="topic-sec-h">在补的弱点 <span class="n">${active.length} 个 · 会自动写进今天的提示词</span></div>${active.map(row).join('')}`: ''}
    ${done.length ? `<details class="fold" style="margin-top:10px"><summary>已完成 · ${done.length} 个</summary><div class="fc">${done.map(row).join('')}</div></details>` : ''}
    <button class="btn ghost sm"style="margin-top:10px"onclick="addReinforceModal()">加补强点</button>
  </div>`;
}

function sproutListHtml(skills) {
  const evs = (db.growthEvents || []).slice().sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  if (!evs.length) return '';
  const rows = evs.map(e => {
    const sk = skills[e.skill];
    return `<div class="sprout-row" onclick="gotoSkill('${esc(e.skill)}')" title="点开看技能">
      <span class="sp-date">${esc(e.date || '—')}</span>
      <span class="sp-skill">${sk ? sk.emoji + ' ' + esc(sk.name) : esc(e.skill)}</span>
      <span class="sp-kind">${esc(e.kind || '新学')}</span>
      <span class="sp-text">${esc(e.text || '')}</span>
    </div>`;
  }).join('');
  const byDate = {};
  evs.forEach(e => { byDate[e.date || '—'] = (byDate[e.date || '—'] || 0) + 1; });
  const dates = Object.keys(byDate).sort().reverse();
  const summary = dates.slice(0, 6).map(d => `<span class="gm-pt">${esc(d)} · +${byDate[d]}</span>`).join('');
  return `<details class="fold sprout-fold"style="margin-top:16px"><summary>每日报告自动识别的新学 · ${evs.length} 条（点开看明细）</summary><div class="fc">
    <div class="sprout-summary">${summary}</div>
    <div class="sprout-list">${rows}</div>
  </div></details>`;
}

function growthPage() {
  buildSkills();
  const bp = book8Progress();
  $('#content').innerHTML = `<section class="card">
    <div class="eyebrow">GROWTH · BOOK TOPIC TREE</div>
    <h2>我的全书进度 <span class="muted">${bp.done} / ${bp.total} 个话题已点亮</span></h2>
    <p class="muted">按书本的章 → 节 → 话题三级组织。每天学一个话题，学完点亮一片叶子；点任意话题跳到对应的学习笔记。</p>
    <div class="growth-stats">
      <div class="gstat"><div class="gk">已学话题</div><div class="gv">${bp.done}<span>/${bp.total}</span></div></div>
      <div class="gstat"><div class="gk">全书进度</div><div class="gv">${bp.pct}<span>%</span></div></div>
      <div class="gstat"><div class="gk">在补弱点</div><div class="gv">${activeReinforce().length}<span> 个</span></div></div>
    </div>
    ${book8TreeHtml()}
    ${reinforceListHtml()}
  </section>`;
}
/* ---------- 导航 / 渲染 ---------- */
/* 2026-12-08：句子训练营并入「今日任务」，不再单列功能栏入口（sentenceCampPage 函数保留未删）；
   新增「 我的学习笔记」——把全部真实学习报告按知识点归类成可折叠便利贴。 */
const PAGES = [
  { id: 'home', name: '今日任务', fn: homePage },
  { id: 'fav', name: '我的收藏', fn: favPage },
  { id: 'notes', name: '我的学习笔记', fn: notesPage },
  { id: 'calendar', name: '日历', fn: calendarPage },
  { id: 'wrongbook', name: '错句本', fn: wrongPage },
  { id: 'growth', name: '成长树', fn: growthPage }
];
let cur = 'home';
const PAGE_IDS = PAGES.map(p => p.id);
function page(id) {
  if (!PAGE_IDS.includes(id)) { console.warn('未知页面，已回退首页：' + id); id = 'home'; }
  cur = id; render(); window.scrollTo({ top: 0, behavior: 'smooth' });
}
function gotoReview() {
  page('wrongbook');
  const box = document.querySelector('#content h3');
  if (box) box.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
function render() {
  $('#nav').innerHTML = PAGES.map(p => `<button class="${p.id === cur ? 'on' : ''}" onclick="page('${p.id}')">${p.name}</button>`).join('') +
    `<button class="add" onclick="pickFile()" title="导入 GPT 汇总">＋ 导入档案</button>`;
  const days = [...learnDaySet()].sort();
  $('#topmeta').innerHTML = `<span class="chip">水平 <b>${esc(db.settings.level || 'A2')}</b></span>
    <span class="chip">连续 <b id="topStreak">${calcStreak()}</b> 天</span>
    <span class="chip">记录 <b id="topDays">${days.length}</b> 天</span>
    <button class="chip" onclick="exportData()" title="导出全部数据">⇩ 导出</button>`;
  PAGES.find(p => p.id === cur).fn();
  if (cur === 'notes') showPaperDetail(selectedPaperKey);
  if (cur === 'home') { applyTaskFolds(); applyTaskDone(); updateTaskTools(); }   /* 首页任务卡折叠 + 完成打卡状态 */
}
let fileMode = 'archive';
function pickFile(mode) { fileMode = mode || 'archive'; $('#file').click(); }
$('#file').addEventListener('change', e => {
  const f = e.target.files[0]; if (!f) return;
  if (/\.json$/i.test(f.name)) importData(f);
  else { const r = new FileReader(); r.onload = () => toast(importMd(r.result, f.name, fileMode === 'retell')); r.readAsText(f); }
  fileMode = 'archive'; e.target.value = ''; render();
});

/* 启动：首次打开时自动载入内置 Day1 档案 */
if (typeof window !== 'undefined' && window.__SEED_MD && !db.sessions.length) {
  try { importMd(window.__SEED_MD, 'Day1-学习档案原文.md'); } catch (e) { console.warn('seed import failed', e); }
}
/* 回填成长新芽：给导入本功能之前就已存在的报告补识别一次（去重保证不重复）。
   这样已有学习档案也能让成长树长出来，不必等下次导入才生效。 */
(function backfillGrowth() {
  if (!db.sessions || !db.sessions.length) return;
  let n = 0;
  db.sessions.forEach(s => { n += harvestGrowth(Object.assign({}, s, { name: s.name || '学习档案' })); });
  if (n) save();
})();
injectDay2();       /* 注入 12-05 中译英专项 9 错题（due=12-06 才进复习区） */
injectDay2Oral();   /* 注入 12-05 第二批口语复述 8 句（due=12-06 才进复习区） */
injectDaily();      /* 注入每日语法学习概要 + 线下练习的「次日复习」（dailyGrammar.js） */
migrateModules();   /* 旧「听力复述」打卡 / 折叠状态归并到「今日听力」 */
render();
