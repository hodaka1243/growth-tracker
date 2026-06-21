import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { Plus, X, Trophy, CalendarIcon, GitBranch, Clock, Sparkles, Lock, Check, ChevronRight, Trash2, Pencil, Hourglass, Play, Pause, Square, BookOpen, Languages } from "./icons.jsx";

// ---------- constants ----------

const DEFAULT_CATEGORIES = [
  { id: "body", label: { ja: "身体", en: "Body" }, color: "#4DA1A0", glow: "#6FD6D4" },
  { id: "mind", label: { ja: "知性", en: "Mind" }, color: "#7C8FE0", glow: "#A9B6F2" },
  { id: "craft", label: { ja: "技術", en: "Craft" }, color: "#E8A33D", glow: "#F4C56E" },
  { id: "life", label: { ja: "暮らし", en: "Life" }, color: "#D9706B", glow: "#F0A09C" },
  { id: "social", label: { ja: "対人", en: "Social" }, color: "#8FBF6A", glow: "#B9E08E" },
];

// ---------- i18n ----------

function tr(value, lang) {
  if (value == null) return "";
  if (typeof value === "string") return value;
  return value[lang] || value.ja || value.en || "";
}

const STRINGS = {
  appTitle: { ja: "成長の樹", en: "Growth Tree" },
  appSubtitle: { ja: "GROWTH TREE", en: "GROWTH TREE" },
  loading: { ja: "読み込み中…", en: "Loading…" },
  navTree: { ja: "スキルツリー", en: "Skill Tree" },
  navTimeline: { ja: "タイムライン", en: "Timeline" },
  navCalendar: { ja: "カレンダー", en: "Calendar" },
  navStudy: { ja: "学習時間", en: "Study Time" },
  navBadges: { ja: "称号", en: "Badges" },
  unlockedSuffix: { ja: "解放", en: "unlocked" },
  addDoneFab: { ja: "できたことを記録する", en: "Log something you did" },
  saveFailed: { ja: "保存に失敗しました。通信環境をご確認ください", en: "Save failed. Please check your connection" },
  badgeUnlockedOne: { ja: "称号解放: ", en: "Badge unlocked: " },
  badgeUnlockedMany: { ja: "個の称号を解放しました", en: " badges unlocked" },
  unlockToast: { ja: "スキルを解放しました", en: "Skill unlocked" },
  newSkillToast: { ja: "新しいスキルを記録しました", en: "New skill recorded" },
  studyLogToast: { ja: "学習時間を記録しました（", en: "Study time logged (" },
  minutesSuffix: { ja: "分）", en: " min)" },
  addNode: { ja: "ノードを追加", en: "Add node" },
  addCategory: { ja: "カテゴリを追加", en: "Add category" },
  emptyTreeBody: { ja: "のスキルはまだありません。最初のノードを置いてみましょう。", en: " has no skills yet. Let's place the first node." },
  addNodeBtn: { ja: "ノードを追加する", en: "Add a node" },
  unlockedOfTotal: { ja: "解放済み", en: "unlocked" },
  treeTitleSuffix: { ja: "の樹", en: " Tree" },
  noCategoryMsg: { ja: "カテゴリがまだありません。最初のカテゴリを作りましょう。", en: "No categories yet. Let's create the first one." },
  addCategoryBtn: { ja: "カテゴリを追加する", en: "Add a category" },
  resolvable: { ja: "解放できます", en: "Ready to unlock" },
  editCategoryAria: { ja: "を編集", en: " edit" },
  emptyTimeline: { ja: "まだ記録がありません。何かできるようになったら追加してみましょう。", en: "No records yet. Add something once you can do it." },
  noBadgesYet: { ja: "まだ未達成", en: "Not yet achieved" },
  allDone: { ja: "すべて達成済み", en: "All achieved" },
  allDoneFull: { ja: "　／　すべて達成済み", en: "  /  All achieved" },
  latestPrefix: { ja: "最新: ", en: "Latest: " },
  nextPrefix: { ja: "　／　次は「", en: "  /  Next: \u201c" },
  nextSuffix: { ja: "」", en: "\u201d" },
  badgesTitle: { ja: "称号", en: "Badges" },
  badgesDesc: { ja: "称号は系統ごとにまとまっています。タップして一覧を開けます。", en: "Badges are grouped by theme. Tap a group to expand it." },
  searchBadges: { ja: "称号を検索", en: "Search badges" },
  studyTitle: { ja: "学習時間", en: "Study Time" },
  studyTimerMode: { ja: "タイマーで計測", en: "Timer" },
  studyManualMode: { ja: "あとから記録", en: "Log manually" },
  studyLabelPlaceholder: { ja: "何を勉強する？（任意）", en: "What are you studying? (optional)" },
  studyStart: { ja: "開始する", en: "Start" },
  studyPause: { ja: "一時停止", en: "Pause" },
  studyResume: { ja: "再開", en: "Resume" },
  studyFinish: { ja: "終えて記録する", en: "Finish & log" },
  studyReset: { ja: "リセット", en: "Reset" },
  studyUnderMinute: { ja: "1分未満は記録されません", en: "Sessions under 1 minute aren't logged" },
  studyHours: { ja: "時間", en: "Hours" },
  studyMinutesLabel: { ja: "分", en: "Minutes" },
  studyDate: { ja: "日付", en: "Date" },
  studyContent: { ja: "内容（任意）", en: "Note (optional)" },
  studyContentPlaceholder: { ja: "例: 英単語暗記", en: "e.g. Vocabulary review" },
  studyLogBtn: { ja: "記録する", en: "Log" },
  studyEnterTime: { ja: "時間を入力してください", en: "Please enter a duration" },
  studyLogList: { ja: "記録一覧", en: "Log history" },
  studyNoLogs: { ja: "まだ記録がありません。", en: "No logs yet." },
  deleteAria: { ja: "削除", en: "Delete" },
  recordDoneTitle: { ja: "できたことを記録する", en: "Log something you did" },
  fromTreeMode: { ja: "ツリーから選ぶ", en: "Choose from tree" },
  newMode: { ja: "新しく作る", en: "Create new" },
  noUnlockable: { ja: "解放できるノードが今はありません。「新しく作る」から追加してみましょう。", en: "No nodes are ready to unlock right now. Try \u201cCreate new\u201d instead." },
  lockedNotReadyLabel: { ja: "前提が未解放のノード", en: "Nodes waiting on prerequisites" },
  doneNameLabel: { ja: "できたこと", en: "What you did" },
  doneNamePlaceholder: { ja: "例: 5km走り切った", en: "e.g. Ran 5km" },
  categoryLabel: { ja: "カテゴリ", en: "Category" },
  noteLabel: { ja: "メモ（任意）", en: "Note (optional)" },
  noteOptionalPlaceholder: { ja: "そのときの状況や気持ちを残しておこう", en: "Capture the moment or how it felt" },
  logAndUnlock: { ja: "記録して解放する", en: "Log & unlock" },
  newNodeTitle: { ja: "新しいノードを作る", en: "Create a new node" },
  newNodeNameLabel: { ja: "ノード名（目指したい・将来できるようになりたいこと）", en: "Node name (a goal or future skill)" },
  newNodeNamePlaceholder: { ja: "例: フルマラソンを走る", en: "e.g. Run a full marathon" },
  noteShort: { ja: "メモ（任意）", en: "Note (optional)" },
  noteShortPlaceholder: { ja: "補足があれば", en: "Add any extra detail" },
  prereqLabel: { ja: "前提となるノード（任意・複数選択可）", en: "Prerequisite nodes (optional, multiple)" },
  createNodeBtn: { ja: "ノードを作る", en: "Create node" },
  editNodeTitle: { ja: "ノードを編集", en: "Edit node" },
  nodeNameLabel: { ja: "ノード名", en: "Node name" },
  descriptionLabel: { ja: "補足説明（任意・あとから何度でも書き直せます）", en: "Description (optional, editable anytime)" },
  descriptionPlaceholder: { ja: "どんな経緯でできるようになったか、気づきなど", en: "How you got here, things you noticed, etc." },
  save: { ja: "保存する", en: "Save" },
  cancel: { ja: "やめる", en: "Cancel" },
  editAria: { ja: "編集する", en: "Edit" },
  closeAria: { ja: "閉じる", en: "Close" },
  descriptionHeading: { ja: "補足説明", en: "Description" },
  unlockedOn: { ja: "に解放済み", en: " unlocked" },
  prereqHeading: { ja: "前提", en: "Prerequisites" },
  unlockBtn: { ja: "解放する", en: "Unlock" },
  prereqNotMet: { ja: "前提が未解放です", en: "Prerequisites not met" },
  deleteNode: { ja: "このノードを削除", en: "Delete this node" },
  deleteNodeConfirm: { ja: "削除しますか？元に戻せません。", en: "Delete this? This cannot be undone." },
  deleteBtn: { ja: "削除する", en: "Delete" },
  editCategoryTitle: { ja: "カテゴリを編集", en: "Edit category" },
  categoryNameLabel: { ja: "カテゴリ名", en: "Category name" },
  categoryNamePlaceholder: { ja: "例: 身体", en: "e.g. Body" },
  colorLabel: { ja: "色", en: "Color" },
  selectThisColor: { ja: "この色を選ぶ", en: "Choose this color" },
  deleteCategoryBtn: { ja: "このカテゴリを削除", en: "Delete this category" },
  deleteCategoryWarning: { ja: "個のノードがあります。カテゴリを削除すると、含まれるノードもすべて削除されます。元に戻せません。", en: " nodes. Deleting this category will also delete all of its nodes. This cannot be undone." },
  deleteCategoryWarningPrefix: { ja: "このカテゴリには", en: "This category has " },
  deleteCategorySimple: { ja: "削除しますか？元に戻せません。", en: "Delete this? This cannot be undone." },
  newCategoryTitle: { ja: "新しいカテゴリを作る", en: "Create a new category" },
  newCategoryPlaceholder: { ja: "例: 創作", en: "e.g. Creativity" },
  createCategoryBtn: { ja: "カテゴリを作る", en: "Create category" },
  langToggleAria: { ja: "言語を切り替える", en: "Switch language" },
};

function useT(lang) {
  return useCallback((key) => tr(STRINGS[key], lang), [lang]);
}

// カテゴリは将来追加・削除・名前変更できるようにする。
// 称号システムは「カテゴリの実体」に直接紐づけず、カテゴリIDを引数に取る関数として持つことで、
// 名前変更や追加・削除があっても破綻しないようにしている。

const CATEGORY_PALETTE = [
  { color: "#4DA1A0", glow: "#6FD6D4" },
  { color: "#7C8FE0", glow: "#A9B6F2" },
  { color: "#E8A33D", glow: "#F4C56E" },
  { color: "#D9706B", glow: "#F0A09C" },
  { color: "#8FBF6A", glow: "#B9E08E" },
  { color: "#C77DDB", glow: "#E3A8F0" },
  { color: "#5FA8E0", glow: "#9CCBF0" },
  { color: "#D4B05A", glow: "#E8D08C" },
];

const XP_PER_NODE = 25;
const LEVEL_BASE = 100; // xp needed for level 1->2, scales up

// 称号は「軸×階級」を自動生成して1000個規模にする。
// 30年スパンで使う想定なので、節目は緩やかに伸びる刻み(linear/log混在)にしている。

function range(n, fn) {
  return Array.from({ length: n }, (_, i) => fn(i));
}

// 階級名（小さい数字ほど控えめな称号、大きいほど重厚な称号にするための接尾辞バリエーション）
const RANK_SUFFIX = ["", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];

function buildMilestoneSteps(count, { start = 1, mode = "mixed" } = {}) {
  // 生成する閾値の配列を作る。最初は密に、後半は粗くする。
  const steps = [];
  let v = start;
  let i = 0;
  while (steps.length < count) {
    steps.push(v);
    i += 1;
    if (mode === "linear") {
      v += start;
    } else {
      // 序盤は+1や+5、中盤+10〜+25、後半+50〜+100と伸びる
      if (v < 20) v += 1;
      else if (v < 50) v += 5;
      else if (v < 150) v += 10;
      else if (v < 400) v += 25;
      else if (v < 1000) v += 50;
      else v += 100;
    }
  }
  return steps;
}

function buildBadgeDefs() {
  const defs = [];

  // 1. 総解放数マイルストーン（約180個）
  const totalSteps = buildMilestoneSteps(180);
  totalSteps.forEach((n) => {
    defs.push({
      id: `total_${n}`,
      label: { ja: `通算解放 ${n}`, en: `${n} Total Unlocks` },
      desc: { ja: `「できたこと」を通算${n}個解放した`, en: `Unlocked ${n} things you can do, in total` },
      group: { id: "total", ja: "総解放数", en: "Total Unlocks" },
      check: (s) => s.unlockedCount >= n,
    });
  });

  // 2. カテゴリ別解放数マイルストーン。
  range(8, (i) => i).forEach((rankIdx) => {
    const steps = buildMilestoneSteps(25, { start: 1 });
    steps.forEach((n) => {
      defs.push({
        id: `catrank_${rankIdx}_${n}`,
        label: { ja: `第${rankIdx + 1}の道 ${n}`, en: `Path #${rankIdx + 1} \u2013 ${n}` },
        desc: {
          ja: `最も解放数が多いカテゴリの中で${rankIdx + 1}番目に注力しているカテゴリが${n}個に達した`,
          en: `Your #${rankIdx + 1} most active category reached ${n} unlocks`,
        },
        group: { id: `catrank_${rankIdx}`, ja: `第${rankIdx + 1}の道`, en: `Path #${rankIdx + 1}` },
        check: (s) => (s.sortedCategoryCounts?.[rankIdx] || 0) >= n,
      });
    });
  });

  // 3. レベル到達（Lv1〜Lv150、150個）
  range(150, (i) => i + 1).forEach((lv) => {
    defs.push({
      id: `level_${lv}`,
      label: { ja: `Lv.${lv} 到達`, en: `Reached Lv.${lv}` },
      desc: { ja: `レベル${lv}に到達した`, en: `Reached level ${lv}` },
      group: { id: "level", ja: "レベル", en: "Level" },
      check: (s) => s.level >= lv,
    });
  });

  // 4. 連続記録（streak）1日〜120日（120個）
  range(120, (i) => i + 1).forEach((d) => {
    defs.push({
      id: `streak_${d}`,
      label: d === 1 ? { ja: "灯をともす", en: "Light the Flame" } : { ja: `${d}日の灯`, en: `${d}-Day Flame` },
      desc: { ja: `${d}日連続で何かを解放した`, en: `Unlocked something for ${d} days in a row` },
      group: { id: "streak", ja: "継続の灯", en: "Streak" },
      check: (s) => s.streak >= d,
    });
  });

  // 5. カテゴリ制覇（いくつのカテゴリを制覇したか、段階別。最大8個分の枠）
  range(8, (i) => i + 1).forEach((n) => {
    defs.push({
      id: `mastered_count_${n}`,
      label: n === 1 ? { ja: "ひとつの道を極める", en: "Master One Path" } : { ja: `${n}つの道を極める`, en: `Master ${n} Paths` },
      desc: { ja: `${n}個のカテゴリで全ノードを解放した`, en: `Fully unlocked ${n} categories` },
      group: { id: "mastery", ja: "カテゴリ制覇", en: "Mastery" },
      check: (s) => s.masteredCount >= n,
    });
  });

  // 6. 多面的成長（いくつのカテゴリに触れているか、段階別。最大8個分の枠）
  range(8, (i) => i + 1).forEach((n) => {
    defs.push({
      id: `breadth_${n}`,
      label: { ja: `広がる視野 ${n}`, en: `Broadening Horizons ${n}` },
      desc: { ja: `${n}個のカテゴリで1つ以上解放した`, en: `Unlocked at least one thing in ${n} categories` },
      group: { id: "breadth", ja: "広がる視野", en: "Breadth" },
      check: (s) => s.categoriesTouched >= n,
    });
  });

  // 7. 活動した日数（ユニーク日数）の節目（200個）
  const activeDaySteps = buildMilestoneSteps(200);
  activeDaySteps.forEach((n) => {
    defs.push({
      id: `activedays_${n}`,
      label: { ja: `記録した日数 ${n}`, en: `${n} Active Days` },
      desc: { ja: `「できたこと」を記録した日が累計${n}日になった`, en: `Logged something on ${n} different days, in total` },
      group: { id: "activedays", ja: "記録の積み重ね", en: "Active Days" },
      check: (s) => s.activeDays >= n,
    });
  });

  // 8. 継続年数（1年目〜30年目、30個）— このアプリを使い続けた年数
  range(30, (i) => i + 1).forEach((y) => {
    defs.push({
      id: `years_${y}`,
      label: y === 1 ? { ja: "1年目の記録", en: "Year 1" } : { ja: `${y}年目の記録`, en: `Year ${y}` },
      desc: { ja: `アプリを使い始めてから${y}年が経過した`, en: `${y} year(s) since you started using this app` },
      group: { id: "years", ja: "歩んだ年月", en: "Years" },
      check: (s) => s.yearsSinceStart >= y,
    });
  });

  // 9. 月間ペース（1ヶ月に解放した数の最大値の節目、60個）
  const monthlySteps = buildMilestoneSteps(60, { start: 1 });
  monthlySteps.forEach((n) => {
    defs.push({
      id: `monthly_${n}`,
      label: { ja: `月間 ${n}解放`, en: `${n} in One Month` },
      desc: { ja: `1ヶ月のうちに${n}個のノードを解放した`, en: `Unlocked ${n} nodes within a single month` },
      group: { id: "monthly", ja: "月間ペース", en: "Monthly Pace" },
      check: (s) => s.bestMonthCount >= n,
    });
  });

  // 10. XP総量の節目（残りをここで埋めて1000超に到達、約60個）
  const xpSteps = buildMilestoneSteps(60, { start: 50 });
  xpSteps.forEach((n) => {
    defs.push({
      id: `xp_${n}`,
      label: { ja: `経験値 ${n}`, en: `${n} XP` },
      desc: { ja: `通算経験値が${n}を超えた`, en: `Surpassed ${n} total XP` },
      group: { id: "xp", ja: "経験値", en: "Experience" },
      check: (s) => s.totalXp >= n,
    });
  });

  // 11. 学習時間（累計分）の節目（約120個、1時間刻み〜長期まで伸びる）
  const studyMinuteSteps = buildMilestoneSteps(120, { start: 10 });
  studyMinuteSteps.forEach((n) => {
    const hours = Math.round((n / 60) * 10) / 10;
    defs.push({
      id: `study_min_${n}`,
      label: { ja: `学習 ${hours}時間`, en: `${hours}h Studied` },
      desc: { ja: `累計の学習時間が${hours}時間を超えた`, en: `Surpassed ${hours} total hours of study` },
      group: { id: "study_min", ja: "学習の積み重ね", en: "Study Hours" },
      check: (s) => s.studyMinutes >= n,
    });
  });

  // 12. 学習記録の回数（何回記録したか、60個）
  const studySessionSteps = buildMilestoneSteps(60, { start: 1 });
  studySessionSteps.forEach((n) => {
    defs.push({
      id: `study_sessions_${n}`,
      label: { ja: `学習セッション ${n}`, en: `${n} Study Sessions` },
      desc: { ja: `学習を${n}回記録した`, en: `Logged ${n} study sessions` },
      group: { id: "study_sessions", ja: "学習セッション", en: "Study Sessions" },
      check: (s) => s.studySessions >= n,
    });
  });

  // 13. 学習の連続記録（1日〜90日、90個）
  range(90, (i) => i + 1).forEach((d) => {
    defs.push({
      id: `study_streak_${d}`,
      label: d === 1 ? { ja: "学びの灯をともす", en: "Light the Study Flame" } : { ja: `学びの灯 ${d}日`, en: `${d}-Day Study Flame` },
      desc: { ja: `${d}日連続で学習を記録した`, en: `Logged study time for ${d} days in a row` },
      group: { id: "study_streak", ja: "学びの灯", en: "Study Streak" },
      check: (s) => s.studyStreak >= d,
    });
  });

  return defs;
}

const BADGE_DEFS = buildBadgeDefs();
const BADGE_GROUPS = Array.from(new Set(BADGE_DEFS.map((b) => b.group.id))).map(
  (id) => BADGE_DEFS.find((b) => b.group.id === id).group
);

const STARTER_SKILLS = [
  { id: "s1", category: "body", name: { ja: "毎朝ストレッチ", en: "Morning stretch" }, note: { ja: "起きてすぐ5分動けた", en: "Moved for 5 min right after waking up" }, prereq: [], x: 0, y: 0 },
  { id: "s2", category: "body", name: { ja: "10分歩く", en: "Walk for 10 min" }, note: { ja: "近所を歩いた", en: "Took a walk around the neighborhood" }, prereq: ["s1"], x: 1, y: -1 },
  { id: "s3", category: "body", name: { ja: "階段を使う", en: "Take the stairs" }, note: { ja: "エレベーターを使わなかった", en: "Skipped the elevator" }, prereq: ["s1"], x: 1, y: 1 },
  { id: "s4", category: "mind", name: { ja: "本を1冊読み切る", en: "Finish a whole book" }, note: { ja: "最後まで読めた", en: "Read it all the way through" }, prereq: [], x: 0, y: 0 },
  { id: "s5", category: "mind", name: { ja: "気になったことを調べる", en: "Look something up" }, note: { ja: "自分で検索して理解した", en: "Searched it and understood it myself" }, prereq: ["s4"], x: 1, y: -1 },
  { id: "s6", category: "craft", name: { ja: "小さいツールを作る", en: "Build a small tool" }, note: { ja: "自分用のスクリプトを書いた", en: "Wrote a script for my own use" }, prereq: [], x: 0, y: 0 },
  { id: "s7", category: "life", name: { ja: "自炊する", en: "Cook for myself" }, note: { ja: "自分でご飯を作った", en: "Made my own meal" }, prereq: [], x: 0, y: 0 },
  { id: "s8", category: "social", name: { ja: "ありがとうを伝える", en: "Say thank you" }, note: { ja: "感謝をきちんと言葉にした", en: "Put my gratitude into words" }, prereq: [], x: 0, y: 0 },
];

// ---------- helpers ----------

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

function todayStr(d = new Date()) {
  return d.toISOString().slice(0, 10);
}

function levelFromXp(xp) {
  // increasing threshold per level
  let level = 1;
  let remaining = xp;
  let needed = LEVEL_BASE;
  while (remaining >= needed) {
    remaining -= needed;
    level += 1;
    needed = Math.round(LEVEL_BASE * (1 + level * 0.25));
  }
  return { level, into: remaining, needed };
}

function dateDiffDays(a, b) {
  const da = new Date(a + "T00:00:00");
  const db = new Date(b + "T00:00:00");
  return Math.round((db - da) / 86400000);
}

function computeStreak(unlockDates) {
  if (unlockDates.length === 0) return 0;
  const uniqueDays = Array.from(new Set(unlockDates)).sort();
  let streak = 1;
  let best = 1;
  for (let i = 1; i < uniqueDays.length; i++) {
    if (dateDiffDays(uniqueDays[i - 1], uniqueDays[i]) === 1) {
      streak += 1;
      best = Math.max(best, streak);
    } else {
      streak = 1;
    }
  }
  // check if streak is "current" (today or yesterday included)
  const last = uniqueDays[uniqueDays.length - 1];
  const today = todayStr();
  const diffToToday = dateDiffDays(last, today);
  const current = diffToToday <= 1 ? streak : 0;
  return Math.max(current, 0) === 0 ? 0 : best && diffToToday <= 1 ? streak : 0;
}

// ---------- storage ----------

// ============================================================
// データの保存方針（重要・今後絶対に変えないルール）
// ------------------------------------------------------------
// このアプリは何十年も使われる前提なので、データの保存方式は
// 「壊さない」ことを最優先にしている。
//
// 1. ストレージキーは常に同じ名前 STORAGE_KEY を使う。
//    バージョンが上がってもキー名は変えない（キーを変えると
//    過去のデータが見えなくなってしまう）。
// 2. 保存するデータには必ず schemaVersion を持たせる。
// 3. 新しい機能を追加するときは、既存のフィールドを壊さず
//    追加だけする。古いデータを読むときは
//    MIGRATIONS 配列に「version N → N+1」の変換を追記し、
//    migrateState が古いバージョンから現行バージョンまで順番に
//    変換をかける。
// 4. 保存するたびに直前のスナップショットを STORAGE_KEY_BACKUP に
//    退避する。保存処理が壊れたデータを書き込んでしまった場合や
//    誤操作からの復旧の最後の手段として使う。
// ============================================================

const STORAGE_KEY = "skilltree:data";
const STORAGE_KEY_BACKUP = "skilltree:data:backup";
const CURRENT_SCHEMA_VERSION = 4;

// 旧バージョン互換のためだけに残す（v2以前のキー）。新規保存には使わない。
const LEGACY_KEYS = ["skilltree:state:v2", "skilltree:state:v1"];

// migration[i] は schemaVersion === i のデータを受け取り、
// schemaVersion === i+1 のデータを返す。既存フィールドは絶対に消さず、
// 不足しているフィールドだけ補う。
const MIGRATIONS = {
  // v0/undefined（最初期。categories が無い）→ v1：カテゴリを補う
  0: (data) => ({
    ...data,
    categories: data.categories || DEFAULT_CATEGORIES,
    schemaVersion: 1,
  }),
  // v1 → v2：勉強時間ログ、ノードの補足説明を保持するフィールドを追加
  1: (data) => ({
    ...data,
    studyLogs: data.studyLogs || [],
    schemaVersion: 2,
  }),
  // v2 → v3：ノードに description（編集可能な補足説明）を保証する
  2: (data) => ({
    ...data,
    skills: (data.skills || []).map((s) => ({
      description: "",
      ...s,
    })),
    schemaVersion: 3,
  }),
  // v3 → v4：表示言語（lang）を追加。既存のカテゴリ名が単純文字列のままなら
  // 二言語オブジェクトへ変換し、過去データの表示が崩れないようにする。
  3: (data) => ({
    ...data,
    lang: data.lang || "ja",
    categories: (data.categories || []).map((c) => ({
      ...c,
      label: typeof c.label === "string" ? { ja: c.label, en: c.label } : c.label,
    })),
    skills: (data.skills || []).map((s) => ({
      ...s,
      name: typeof s.name === "string" ? { ja: s.name, en: s.name } : s.name,
      note: typeof s.note === "string" ? { ja: s.note, en: s.note } : s.note,
      description: typeof s.description === "string" ? { ja: s.description, en: s.description } : s.description,
    })),
    schemaVersion: 4,
  }),
};

function migrateState(raw) {
  let data = { ...raw };
  let version = typeof data.schemaVersion === "number" ? data.schemaVersion : 0;
  let guard = 0;
  while (version < CURRENT_SCHEMA_VERSION && guard < 50) {
    const step = MIGRATIONS[version];
    if (!step) break; // 未知のバージョン番号は無理に変換しない
    data = step(data);
    version = data.schemaVersion;
    guard += 1;
  }
  // 念のため、現行バージョンが要求するトップレベルのフィールドが
  // 欠けていないかを最終チェック（壊れたデータからの復旧用）
  data.categories = data.categories || DEFAULT_CATEGORIES;
  data.skills = data.skills || [];
  data.badgesEarned = data.badgesEarned || {};
  data.studyLogs = data.studyLogs || [];
  data.createdAt = data.createdAt || todayStr();
  data.lang = data.lang === "en" ? "en" : "ja";
  data.schemaVersion = CURRENT_SCHEMA_VERSION;
  return data;
}

async function loadState() {
  // メインキー → バックアップ → 旧バージョンキー の順で試す。
  // 「キーが無い」（初回利用）と「値はあるがパースに失敗する」（データ破損）の
  // どちらでも、次の候補にフォールバックして既存データを守る。
  const candidates = [STORAGE_KEY, STORAGE_KEY_BACKUP, ...LEGACY_KEYS];
  for (const key of candidates) {
    try {
      const result = await window.storage.get(key, false);
      if (result && result.value) {
        try {
          return migrateState(JSON.parse(result.value));
        } catch (parseError) {
          console.error(`stored data under "${key}" is corrupted, trying next source`, parseError);
          // このキーの値が壊れていても、他の候補（バックアップ等）を試す
          continue;
        }
      }
    } catch (e) {
      // このキーが存在しない、または読み込みエラー。次の候補へ。
    }
  }
  return null;
}

async function saveState(state) {
  try {
    // 直前の内容をバックアップに退避してから本体を保存する。
    // 万が一書き込みが壊れても、ひとつ前の状態に復旧できるようにする。
    try {
      const current = await window.storage.get(STORAGE_KEY, false);
      if (current && current.value) {
        await window.storage.set(STORAGE_KEY_BACKUP, current.value, false);
      }
    } catch (e) {
      // バックアップ取得に失敗しても本体保存は続行する
    }
    await window.storage.set(STORAGE_KEY, JSON.stringify(state), false);
    return true;
  } catch (e) {
    console.error("save failed", e);
    return false;
  }
}

function defaultState() {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    lang: "ja",
    categories: DEFAULT_CATEGORIES,
    skills: STARTER_SKILLS.map((s) => ({ ...s, unlocked: false, unlockedAt: null, description: { ja: "", en: "" } })),
    badgesEarned: {},
    studyLogs: [],
    createdAt: todayStr(),
  };
}

// ---------- main component ----------

export default function SkillTreeApp() {
  const [state, setState] = useState(null);
  const [loaded, setLoaded] = useState(false);
  const [view, setView] = useState("tree"); // tree | timeline | calendar | badges
  const [activeCategory, setActiveCategory] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showAddSkillModal, setShowAddSkillModal] = useState(false);
  const [selectedSkillId, setSelectedSkillId] = useState(null);
  const [editingCategoryId, setEditingCategoryId] = useState(null);
  const [showAddCategoryModal, setShowAddCategoryModal] = useState(false);
  const [toast, setToast] = useState(null);
  const [justUnlocked, setJustUnlocked] = useState(null);
  // 学習タイマー：タブを切り替えても継続するよう、メインコンポーネント側で状態を持つ。
  // startedAt（実時刻）を基準にすることで、バックグラウンドでも正確な経過時間を保てる。
  const [timerState, setTimerState] = useState({ running: false, startedAt: null, accumulatedSec: 0, label: "" });
  const toastTimer = useRef(null);

  const lang = state?.lang || "ja";
  const t = useT(lang);
  const setLang = useCallback((newLang) => {
    setState((prev) => (prev ? { ...prev, lang: newLang } : prev));
  }, []);

  // load
  useEffect(() => {
    (async () => {
      const loadedState = await loadState();
      const initial = loadedState || defaultState();
      setState(initial);
      setActiveCategory(initial.categories[0]?.id || null);
      setLoaded(true);
    })();
  }, []);

  const showToast = useCallback((msg) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3200);
  }, []);

  // persist
  useEffect(() => {
    if (loaded && state) {
      saveState(state).then((ok) => {
        if (!ok) showToast(t("saveFailed"));
      });
    }
  }, [state, loaded, showToast, t]);

  const stats = useMemo(() => {
    if (!state) return null;
    const unlocked = state.skills.filter((s) => s.unlocked);
    const totalXp = unlocked.length * XP_PER_NODE;
    const { level, into, needed } = levelFromXp(totalXp);
    const categoriesTouched = new Set(unlocked.map((s) => s.category)).size;

    // カテゴリごとの解放数を多い順に並べた配列（順位スロット方式の称号用。カテゴリ名や構成が変わっても安定する）
    const categoryUnlockCounts = {};
    state.categories.forEach((c) => {
      categoryUnlockCounts[c.id] = unlocked.filter((s) => s.category === c.id).length;
    });
    const sortedCategoryCounts = Object.values(categoryUnlockCounts).sort((a, b) => b - a);

    const masteredCount = state.categories.filter((c) => {
      const inCat = state.skills.filter((s) => s.category === c.id);
      return inCat.length > 0 && inCat.every((s) => s.unlocked);
    }).length;

    const unlockDates = unlocked.map((s) => s.unlockedAt).filter(Boolean);
    const streak = computeStreak(unlockDates);
    const activeDays = new Set(unlockDates).size;

    // 開始からの経過年数
    const yearsSinceStart = state.createdAt
      ? Math.floor(dateDiffDays(state.createdAt, todayStr()) / 365)
      : 0;

    // 月ごとの解放数の最大値
    const monthCounts = {};
    unlockDates.forEach((d) => {
      const ym = d.slice(0, 7);
      monthCounts[ym] = (monthCounts[ym] || 0) + 1;
    });
    const bestMonthCount = Object.values(monthCounts).reduce((max, v) => Math.max(max, v), 0);

    // 学習時間の集計
    const studyLogs = state.studyLogs || [];
    const studyMinutes = studyLogs.reduce((sum, l) => sum + l.minutes, 0);
    const studySessions = studyLogs.length;
    const studyDates = studyLogs.map((l) => l.date);
    const studyStreak = computeStreak(studyDates);

    return {
      unlockedCount: unlocked.length,
      totalCount: state.skills.length,
      totalXp,
      level,
      into,
      needed,
      categoriesTouched,
      categoryUnlockCounts,
      sortedCategoryCounts,
      masteredCount,
      streak,
      activeDays,
      yearsSinceStart,
      bestMonthCount,
      studyMinutes,
      studySessions,
      studyStreak,
    };
  }, [state]);

  // check badges whenever stats change
  useEffect(() => {
    if (!state || !stats) return;
    const newly = [];
    BADGE_DEFS.forEach((b) => {
      if (!state.badgesEarned[b.id] && b.check(stats)) {
        newly.push(b.id);
      }
    });
    if (newly.length > 0) {
      setState((prev) => {
        const next = { ...prev, badgesEarned: { ...prev.badgesEarned } };
        newly.forEach((id) => {
          next.badgesEarned[id] = todayStr();
        });
        return next;
      });
      if (newly.length === 1) {
        const def = BADGE_DEFS.find((b) => b.id === newly[0]);
        if (def) showToast(`${t("badgeUnlockedOne")}${tr(def.label, lang)}`);
      } else {
        showToast(`${newly.length}${t("badgeUnlockedMany")}`);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    stats?.unlockedCount,
    stats?.level,
    stats?.streak,
    stats?.categoriesTouched,
    stats?.masteredCount,
    stats?.activeDays,
    stats?.yearsSinceStart,
    stats?.bestMonthCount,
    stats?.totalXp,
    stats?.sortedCategoryCounts?.join(","),
    stats?.studyMinutes,
    stats?.studySessions,
    stats?.studyStreak,
    lang,
  ]);

  const isUnlockable = useCallback(
    (skill) => {
      if (!state) return false;
      if (skill.unlocked) return false;
      return skill.prereq.every((pid) => {
        const p = state.skills.find((s) => s.id === pid);
        return p && p.unlocked;
      });
    },
    [state]
  );

  const unlockSkill = useCallback(
    (id) => {
      setState((prev) => {
        const skill = prev.skills.find((s) => s.id === id);
        if (!skill || skill.unlocked) return prev;
        const canUnlock = skill.prereq.every((pid) => {
          const p = prev.skills.find((s) => s.id === pid);
          return p && p.unlocked;
        });
        if (!canUnlock) return prev;
        const next = {
          ...prev,
          skills: prev.skills.map((s) => (s.id === id ? { ...s, unlocked: true, unlockedAt: todayStr() } : s)),
        };
        return next;
      });
      setJustUnlocked(id);
      setTimeout(() => setJustUnlocked(null), 1100);
      showToast(t("unlockToast"));
    },
    [showToast, t]
  );

  const addSkill = useCallback(
    (skill) => {
      setState((prev) => ({
        ...prev,
        skills: [...prev.skills, { description: "", ...skill, id: uid(), unlocked: false, unlockedAt: null }],
      }));
    },
    []
  );

  const addAndUnlockSkill = useCallback(
    (skill) => {
      const id = uid();
      setState((prev) => ({
        ...prev,
        skills: [...prev.skills, { description: "", ...skill, id, unlocked: true, unlockedAt: todayStr() }],
      }));
      setJustUnlocked(id);
      setTimeout(() => setJustUnlocked(null), 1100);
      showToast(t("newSkillToast"));
    },
    [showToast, t]
  );

  const deleteSkill = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s.id !== id).map((s) => ({
        ...s,
        prereq: s.prereq.filter((p) => p !== id),
      })),
    }));
    setSelectedSkillId(null);
  }, []);

  const updateSkill = useCallback((id, patch) => {
    setState((prev) => ({
      ...prev,
      skills: prev.skills.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));
  }, []);

  const addStudyLog = useCallback(
    ({ minutes, label, date }) => {
      if (!minutes || minutes <= 0) return;
      setState((prev) => ({
        ...prev,
        studyLogs: [
          ...prev.studyLogs,
          { id: uid(), minutes: Math.round(minutes), label: label || "", date: date || todayStr(), recordedAt: new Date().toISOString() },
        ],
      }));
      showToast(`${t("studyLogToast")}${Math.round(minutes)}${t("minutesSuffix")}`);
    },
    [showToast, t]
  );

  const deleteStudyLog = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      studyLogs: prev.studyLogs.filter((l) => l.id !== id),
    }));
  }, []);

  const updateCategory = useCallback((id, patch) => {
    setState((prev) => ({
      ...prev,
      categories: prev.categories.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }));
  }, []);

  const deleteCategory = useCallback((id) => {
    setState((prev) => {
      const remaining = prev.categories.filter((c) => c.id !== id);
      return {
        ...prev,
        categories: remaining,
        skills: prev.skills.filter((s) => s.category !== id),
      };
    });
    setActiveCategory((prevActive) => {
      if (prevActive !== id) return prevActive;
      const remaining = state.categories.filter((c) => c.id !== id);
      return remaining[0]?.id || null;
    });
    setEditingCategoryId(null);
  }, [state]);

  const addCategory = useCallback((label) => {
    const used = state.categories.map((c) => c.color);
    const palette = CATEGORY_PALETTE.find((p) => !used.includes(p.color)) || CATEGORY_PALETTE[state.categories.length % CATEGORY_PALETTE.length];
    const id = uid();
    setState((prev) => ({
      ...prev,
      categories: [...prev.categories, { id, label: { ja: label, en: label }, color: palette.color, glow: palette.glow }],
    }));
    setActiveCategory(id);
  }, [state]);

  if (!loaded || !state) {
    return (
      <div style={{ ...rootStyle, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <FontFaces />
        <div style={{ color: "#8990A3", fontFamily: "Inter, sans-serif", fontSize: 14 }}>{tr(STRINGS.loading, "ja")}</div>
      </div>
    );
  }

  return (
    <div style={rootStyle}>
      <FontFaces />
      <TopBar stats={stats} t={t} lang={lang} setLang={setLang} />
      <NavTabs view={view} setView={setView} studyTimerRunning={timerState.running} t={t} />

      <div style={{ flex: 1, overflow: "hidden", position: "relative" }}>
        {view === "tree" && (
          <TreeView
            state={state}
            lang={lang}
            t={t}
            activeCategory={activeCategory}
            setActiveCategory={setActiveCategory}
            isUnlockable={isUnlockable}
            onSelectSkill={setSelectedSkillId}
            justUnlocked={justUnlocked}
            onOpenAddSkill={() => setShowAddSkillModal(true)}
            onEditCategory={setEditingCategoryId}
            onAddCategory={() => setShowAddCategoryModal(true)}
          />
        )}
        {view === "timeline" && <TimelineView state={state} lang={lang} t={t} />}
        {view === "calendar" && <CalendarView state={state} lang={lang} t={t} />}
        {view === "study" && (
          <StudyView
            state={state}
            stats={stats}
            onAddLog={addStudyLog}
            onDeleteLog={deleteStudyLog}
            showToast={showToast}
            timerState={timerState}
            setTimerState={setTimerState}
            t={t}
            lang={lang}
          />
        )}
        {view === "badges" && <BadgesView state={state} stats={stats} lang={lang} t={t} />}
      </div>

      <button onClick={() => setShowAddModal(true)} style={fabStyle} aria-label={t("addDoneFab")}>
        <Plus size={24} strokeWidth={2.5} />
      </button>

      {showAddModal && (
        <AddDoneModal
          skills={state.skills}
          categories={state.categories}
          isUnlockable={isUnlockable}
          lang={lang}
          t={t}
          onClose={() => setShowAddModal(false)}
          onUnlockExisting={(id) => {
            unlockSkill(id);
            setShowAddModal(false);
          }}
          onCreateNew={(skill) => {
            addAndUnlockSkill(skill);
            setShowAddModal(false);
          }}
        />
      )}

      {showAddSkillModal && (
        <AddSkillModal
          existingSkills={state.skills}
          categories={state.categories}
          defaultCategory={activeCategory}
          lang={lang}
          t={t}
          onClose={() => setShowAddSkillModal(false)}
          onCreate={(skill) => {
            addSkill(skill);
            setShowAddSkillModal(false);
          }}
        />
      )}

      {selectedSkillId && (
        <SkillDetailModal
          skill={state.skills.find((s) => s.id === selectedSkillId)}
          allSkills={state.skills}
          categories={state.categories}
          isUnlockable={isUnlockable}
          lang={lang}
          t={t}
          onClose={() => setSelectedSkillId(null)}
          onUnlock={() => {
            unlockSkill(selectedSkillId);
          }}
          onDelete={() => deleteSkill(selectedSkillId)}
          onUpdate={(patch) => updateSkill(selectedSkillId, patch)}
        />
      )}

      {editingCategoryId && (
        <EditCategoryModal
          category={state.categories.find((c) => c.id === editingCategoryId)}
          skillCount={state.skills.filter((s) => s.category === editingCategoryId).length}
          lang={lang}
          t={t}
          onClose={() => setEditingCategoryId(null)}
          onSave={(patch) => {
            updateCategory(editingCategoryId, patch);
            setEditingCategoryId(null);
          }}
          onDelete={() => deleteCategory(editingCategoryId)}
        />
      )}

      {showAddCategoryModal && (
        <AddCategoryModal
          t={t}
          onClose={() => setShowAddCategoryModal(false)}
          onCreate={(label) => {
            addCategory(label);
            setShowAddCategoryModal(false);
          }}
        />
      )}

      {toast && <Toast message={toast} />}
    </div>
  );
}

// ---------- style tokens ----------

const rootStyle = {
  width: "100%",
  height: "100%",
  minHeight: "640px",
  background: "radial-gradient(ellipse 120% 80% at 50% -10%, #1B2030 0%, #14161C 55%)",
  color: "#E9E7E0",
  display: "flex",
  flexDirection: "column",
  fontFamily: "'Inter', sans-serif",
  position: "relative",
  overflow: "hidden",
  borderRadius: 16,
};

function FontFaces() {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,600;9..144,700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap');
      * { box-sizing: border-box; }
      .stf-scroll::-webkit-scrollbar { width: 8px; height: 8px; }
      .stf-scroll::-webkit-scrollbar-thumb { background: #353B49; border-radius: 4px; }
      .stf-scroll::-webkit-scrollbar-track { background: transparent; }
      @keyframes stf-pulse {
        0% { transform: scale(0.6); opacity: 0; }
        40% { transform: scale(1.25); opacity: 0.9; }
        100% { transform: scale(1); opacity: 0; }
      }
      @keyframes stf-glow {
        0%, 100% { filter: drop-shadow(0 0 2px currentColor); }
        50% { filter: drop-shadow(0 0 8px currentColor); }
      }
      @keyframes stf-fadein {
        from { opacity: 0; transform: translateY(6px); }
        to { opacity: 1; transform: translateY(0); }
      }
      @media (prefers-reduced-motion: reduce) {
        .stf-anim { animation: none !important; }
      }
      button { font-family: inherit; }
    `}</style>
  );
}

// ---------- top bar ----------

function TopBar({ stats, t, lang, setLang }) {
  const pct = Math.min(100, Math.round((stats.into / stats.needed) * 100));
  return (
    <div
      style={{
        padding: "18px 22px 14px",
        borderBottom: "1px solid #242938",
        display: "flex",
        alignItems: "center",
        gap: 18,
        flexWrap: "wrap",
      }}
    >
      <div style={{ display: "flex", alignItems: "baseline", gap: 10, minWidth: 0 }}>
        <span
          style={{
            fontFamily: "'Fraunces', serif",
            fontSize: 22,
            fontWeight: 600,
            letterSpacing: "-0.01em",
            whiteSpace: "nowrap",
          }}
        >
          {t("appTitle")}
        </span>
        <span style={{ color: "#6B7280", fontSize: 12, fontFamily: "'JetBrains Mono', monospace" }}>
          {t("appSubtitle")}
        </span>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 10, marginLeft: "auto" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            background: "#1B2030",
            border: "1px solid #2C3142",
            borderRadius: 999,
            padding: "5px 14px 5px 6px",
          }}
        >
          <div
            style={{
              width: 26,
              height: 26,
              borderRadius: "50%",
              background: "linear-gradient(140deg, #E8A33D, #C97E1F)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 12,
              fontWeight: 700,
              color: "#1A1306",
              flexShrink: 0,
            }}
          >
            {stats.level}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 90 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: "#8990A3", fontFamily: "'JetBrains Mono', monospace" }}>
              <span>LV.{stats.level}</span>
              <span>{stats.into}/{stats.needed}</span>
            </div>
            <div style={{ height: 4, background: "#2C3142", borderRadius: 999, overflow: "hidden" }}>
              <div
                style={{
                  height: "100%",
                  width: `${pct}%`,
                  background: "linear-gradient(90deg, #C97E1F, #E8A33D)",
                  borderRadius: 999,
                  transition: "width 0.5s ease",
                }}
              />
            </div>
          </div>
        </div>

        <StatPill icon={<Sparkles size={13} />} value={stats.unlockedCount} label={t("unlockedSuffix")} />

        <button
          onClick={() => setLang(lang === "ja" ? "en" : "ja")}
          aria-label={t("langToggleAria")}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            background: "#1B2030",
            border: "1px solid #2C3142",
            borderRadius: 999,
            padding: "7px 12px",
            fontSize: 12,
            fontWeight: 600,
            color: "#C8CCD8",
            cursor: "pointer",
            fontFamily: "'JetBrains Mono', monospace",
          }}
        >
          <Languages size={13} style={{ color: "#6FD6D4" }} />
          {lang === "ja" ? "EN" : "JA"}
        </button>
      </div>
    </div>
  );
}

function StatPill({ icon, value, label, hide }) {
  if (hide) return null;
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 6,
        background: "#1B2030",
        border: "1px solid #2C3142",
        borderRadius: 999,
        padding: "7px 12px",
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: 12,
        color: "#C8CCD8",
        whiteSpace: "nowrap",
      }}
    >
      <span style={{ color: "#6FD6D4", display: "flex" }}>{icon}</span>
      <span style={{ fontWeight: 600 }}>{value}</span>
      <span style={{ color: "#6B7280" }}>{label}</span>
    </div>
  );
}

// ---------- nav tabs ----------

function NavTabs({ view, setView, studyTimerRunning, t }) {
  const tabs = [
    { id: "tree", label: t("navTree"), icon: GitBranch },
    { id: "timeline", label: t("navTimeline"), icon: Clock },
    { id: "calendar", label: t("navCalendar"), icon: CalendarIcon },
    { id: "study", label: t("navStudy"), icon: Hourglass },
    { id: "badges", label: t("navBadges"), icon: Trophy },
  ];
  return (
    <div
      style={{
        display: "flex",
        gap: 4,
        padding: "10px 22px 0",
        borderBottom: "1px solid #242938",
      }}
      className="stf-scroll"
    >
      {tabs.map((t) => {
        const active = view === t.id;
        const Icon = t.icon;
        return (
          <button
            key={t.id}
            onClick={() => setView(t.id)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 7,
              background: "transparent",
              border: "none",
              borderBottom: active ? "2px solid #E8A33D" : "2px solid transparent",
              color: active ? "#F1EFE9" : "#7C8398",
              padding: "9px 14px 11px",
              fontSize: 13.5,
              fontWeight: 600,
              cursor: "pointer",
              transition: "color 0.15s ease",
              flexShrink: 0,
              position: "relative",
            }}
          >
            <Icon size={15} />
            {t.label}
            {t.id === "study" && studyTimerRunning && (
              <span
                className="stf-anim"
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: "50%",
                  background: "#E8A33D",
                  animation: "stf-glow 1.4s ease-in-out infinite",
                  marginLeft: 2,
                }}
              />
            )}
          </button>
        );
      })}
    </div>
  );
}

// ---------- tree view ----------

function TreeView({ state, lang, t, activeCategory, setActiveCategory, isUnlockable, onSelectSkill, justUnlocked, onOpenAddSkill, onEditCategory, onAddCategory }) {
  const catSkills = state.skills.filter((s) => s.category === activeCategory);
  const catDef = state.categories.find((c) => c.id === activeCategory);

  // マウスのスクロールホイール（縦方向）でツリーを横にスクロールできるようにする。
  // トラックパッドの横スクロール（deltaXが主）はブラウザ標準の動きに任せ、
  // 縦方向の入力が大きいときだけ横スクロールへ変換する。
  // ブラウザはホイールイベントをデフォルトでpassive扱いするため、
  // preventDefaultを効かせるにはネイティブのaddEventListenerで明示的にpassive:falseを指定する。
  const canvasRef = useRef(null);
  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;
    const onWheel = (e) => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        el.scrollLeft += e.deltaY;
        e.preventDefault();
      }
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  // layout: group by depth (longest prereq chain) for a tree-like column layout
  const depthOf = useCallback(
    (skill, seen = new Set()) => {
      if (skill.prereq.length === 0) return 0;
      if (seen.has(skill.id)) return 0;
      seen.add(skill.id);
      const depths = skill.prereq.map((pid) => {
        const p = catSkills.find((s) => s.id === pid);
        return p ? depthOf(p, seen) + 1 : 0;
      });
      return Math.max(...depths, 0);
    },
    [catSkills]
  );

  const positioned = useMemo(() => {
    const byDepth = {};
    catSkills.forEach((s) => {
      const d = depthOf(s);
      byDepth[d] = byDepth[d] || [];
      byDepth[d].push(s);
    });
    const cols = Object.keys(byDepth)
      .map(Number)
      .sort((a, b) => a - b);
    const nodeW = 188;
    const nodeH = 84;
    const colGap = 70;
    const rowGap = 26;
    const positions = {};
    cols.forEach((d, ci) => {
      const items = byDepth[d];
      items.forEach((s, ri) => {
        positions[s.id] = {
          x: ci * (nodeW + colGap) + 40,
          y: ri * (nodeH + rowGap) + 40,
        };
      });
    });
    const maxRows = Math.max(1, ...cols.map((d) => byDepth[d].length));
    const width = cols.length * (nodeW + colGap) + 80;
    const height = maxRows * (nodeH + rowGap) + 80;
    return { positions, width: Math.max(width, 600), height: Math.max(height, 400), nodeW, nodeH };
  }, [catSkills, depthOf]);

  const unlockedInCat = catSkills.filter((s) => s.unlocked).length;

  if (!catDef) {
    return (
      <div style={{ display: "flex", height: "100%", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 14 }}>
        <p style={{ color: "#8990A3", fontSize: 13.5 }}>{t("noCategoryMsg")}</p>
        <button onClick={onAddCategory} style={primaryBtnStyle}>
          {t("addCategoryBtn")}
        </button>
      </div>
    );
  }


  return (
    <div style={{ display: "flex", height: "100%" }}>
      {/* category sidebar */}
      <div
        className="stf-scroll"
        style={{
          width: 168,
          flexShrink: 0,
          borderRight: "1px solid #242938",
          padding: "16px 10px",
          overflowY: "auto",
          display: "flex",
          flexDirection: "column",
          gap: 4,
        }}
      >
        {state.categories.map((c) => {
          const skills = state.skills.filter((s) => s.category === c.id);
          const unlocked = skills.filter((s) => s.unlocked).length;
          const active = c.id === activeCategory;
          return (
            <div
              key={c.id}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 2,
                borderRadius: 10,
                border: active ? `1px solid ${c.color}55` : "1px solid transparent",
                background: active ? `${c.color}1A` : "transparent",
              }}
            >
              <button
                onClick={() => setActiveCategory(c.id)}
                style={{
                  flex: 1,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 8,
                  padding: "10px 6px 10px 12px",
                  border: "none",
                  background: "transparent",
                  cursor: "pointer",
                  textAlign: "left",
                  minWidth: 0,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
                  <span style={{ width: 8, height: 8, borderRadius: "50%", background: c.color, flexShrink: 0 }} />
                  <span
                    style={{
                      fontSize: 13.5,
                      fontWeight: active ? 700 : 500,
                      color: active ? "#F1EFE9" : "#A7ACBC",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {tr(c.label, lang)}
                  </span>
                </div>
                <span
                  style={{
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: 10.5,
                    color: "#6B7280",
                    flexShrink: 0,
                  }}
                >
                  {unlocked}/{skills.length}
                </span>
              </button>
              <button
                onClick={() => onEditCategory(c.id)}
                aria-label={`${tr(c.label, lang)}${t("editCategoryAria")}`}
                style={{
                  background: "transparent",
                  border: "none",
                  color: "#6B7280",
                  cursor: "pointer",
                  padding: "6px 8px 6px 2px",
                  display: "flex",
                  flexShrink: 0,
                }}
              >
                <Pencil size={12} />
              </button>
            </div>
          );
        })}

        <button
          onClick={onAddCategory}
          style={{
            marginTop: 6,
            display: "flex",
            alignItems: "center",
            gap: 6,
            padding: "8px 12px",
            borderRadius: 10,
            border: "1px dashed #3A4054",
            background: "transparent",
            color: "#7C8398",
            fontSize: 11.5,
            cursor: "pointer",
          }}
        >
          <Plus size={12} />
          {t("addCategory")}
        </button>


        <button
          onClick={onOpenAddSkill}
          style={{
            marginTop: 10,
            display: "flex",
            alignItems: "center",
            gap: 6,
            padding: "9px 12px",
            borderRadius: 10,
            border: "1px dashed #3A4054",
            background: "transparent",
            color: "#8990A3",
            fontSize: 12.5,
            cursor: "pointer",
          }}
        >
          <Plus size={13} />
          {t("addNode")}
        </button>
      </div>

      {/* tree canvas */}
      <div
        ref={canvasRef}
        className="stf-scroll"
        style={{ flex: 1, overflow: "auto", padding: 24, position: "relative" }}
      >
        <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginBottom: 16 }}>
          <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: 19, fontWeight: 600, margin: 0, color: catDef.color }}>
            {tr(catDef.label, lang)}{t("treeTitleSuffix")}
          </h2>
          <span style={{ fontSize: 12, color: "#6B7280", fontFamily: "'JetBrains Mono', monospace" }}>
            {unlockedInCat} / {catSkills.length} {t("unlockedOfTotal")}
          </span>
        </div>

        {catSkills.length === 0 ? (
          <EmptyTreeState onOpenAddSkill={onOpenAddSkill} catLabel={tr(catDef.label, lang)} t={t} />
        ) : (
          <svg
            width={positioned.width}
            height={positioned.height}
            style={{ display: "block", overflow: "visible" }}
          >
            <defs>
              <filter id="stf-glow-filter" x="-60%" y="-60%" width="220%" height="220%">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* edges */}
            {catSkills.map((s) =>
              s.prereq.map((pid) => {
                const p = catSkills.find((sk) => sk.id === pid);
                if (!p) return null;
                const from = positioned.positions[p.id];
                const to = positioned.positions[s.id];
                if (!from || !to) return null;
                const x1 = from.x + positioned.nodeW;
                const y1 = from.y + positioned.nodeH / 2;
                const x2 = to.x;
                const y2 = to.y + positioned.nodeH / 2;
                const bothUnlocked = p.unlocked && s.unlocked;
                const midX = (x1 + x2) / 2;
                return (
                  <path
                    key={`${pid}-${s.id}`}
                    d={`M ${x1} ${y1} C ${midX} ${y1}, ${midX} ${y2}, ${x2} ${y2}`}
                    fill="none"
                    stroke={bothUnlocked ? catDef.color : "#2C3142"}
                    strokeWidth={bothUnlocked ? 2.5 : 1.5}
                    strokeOpacity={bothUnlocked ? 0.85 : 0.6}
                  />
                );
              })
            )}

            {/* nodes */}
            {catSkills.map((s) => {
              const pos = positioned.positions[s.id];
              if (!pos) return null;
              const unlockable = isUnlockable(s);
              const isPulsing = justUnlocked === s.id;
              return (
                <g
                  key={s.id}
                  transform={`translate(${pos.x}, ${pos.y})`}
                  style={{ cursor: "pointer" }}
                  onClick={() => onSelectSkill(s.id)}
                >
                  {isPulsing && (
                    <circle
                      cx={positioned.nodeW / 2}
                      cy={positioned.nodeH / 2}
                      r={18}
                      fill="none"
                      stroke={catDef.glow}
                      strokeWidth={3}
                      className="stf-anim"
                      style={{ animation: "stf-pulse 1.1s ease-out", transformOrigin: `${positioned.nodeW / 2}px ${positioned.nodeH / 2}px` }}
                    />
                  )}
                  <rect
                    width={positioned.nodeW}
                    height={positioned.nodeH}
                    rx={12}
                    fill={s.unlocked ? `${catDef.color}1F` : "#1B2030"}
                    stroke={s.unlocked ? catDef.color : unlockable ? "#4A5168" : "#2C3142"}
                    strokeWidth={s.unlocked ? 1.6 : 1.2}
                    filter={s.unlocked ? "url(#stf-glow-filter)" : undefined}
                  />
                  <foreignObject x={0} y={0} width={positioned.nodeW} height={positioned.nodeH}>
                    <div
                      style={{
                        width: "100%",
                        height: "100%",
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "center",
                        padding: "10px 12px",
                        gap: 4,
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        {s.unlocked ? (
                          <Check size={12} style={{ color: catDef.color, flexShrink: 0 }} />
                        ) : (
                          <Lock size={11} style={{ color: unlockable ? "#9AA1B5" : "#52586A", flexShrink: 0 }} />
                        )}
                        <span
                          style={{
                            fontSize: 12.5,
                            fontWeight: 600,
                            color: s.unlocked ? "#F1EFE9" : unlockable ? "#C8CCD8" : "#6B7280",
                            lineHeight: 1.3,
                            overflow: "hidden",
                            display: "-webkit-box",
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: "vertical",
                          }}
                        >
                          {tr(s.name, lang)}
                        </span>
                      </div>
                      {s.unlocked && s.unlockedAt && (
                        <span
                          style={{
                            fontFamily: "'JetBrains Mono', monospace",
                            fontSize: 10,
                            color: "#6B7280",
                          }}
                        >
                          {s.unlockedAt}
                        </span>
                      )}
                      {!s.unlocked && unlockable && (
                        <span style={{ fontSize: 10, color: catDef.color, fontWeight: 600 }}>{t("resolvable")}</span>
                      )}
                    </div>
                  </foreignObject>
                </g>
              );
            })}
          </svg>
        )}
      </div>
    </div>
  );
}

function EmptyTreeState({ onOpenAddSkill, catLabel, t }) {
  return (
    <div
      style={{
        border: "1px dashed #2C3142",
        borderRadius: 14,
        padding: "48px 24px",
        textAlign: "center",
        maxWidth: 420,
      }}
    >
      <p style={{ color: "#8990A3", fontSize: 13.5, marginBottom: 14, lineHeight: 1.6 }}>
        {catLabel}{t("emptyTreeBody")}
      </p>
      <button onClick={onOpenAddSkill} style={primaryBtnStyle}>
        {t("addNodeBtn")}
      </button>
    </div>
  );
}

// ---------- timeline view ----------

function TimelineView({ state, lang, t }) {
  const unlocked = state.skills
    .filter((s) => s.unlocked)
    .sort((a, b) => (b.unlockedAt || "").localeCompare(a.unlockedAt || ""));

  if (unlocked.length === 0) {
    return (
      <div style={{ padding: 40, textAlign: "center", color: "#6B7280", fontSize: 13.5 }}>
        {t("emptyTimeline")}
      </div>
    );
  }

  // group by date
  const groups = [];
  let currentGroup = null;
  unlocked.forEach((s) => {
    if (!currentGroup || currentGroup.date !== s.unlockedAt) {
      currentGroup = { date: s.unlockedAt, items: [] };
      groups.push(currentGroup);
    }
    currentGroup.items.push(s);
  });

  return (
    <div className="stf-scroll" style={{ height: "100%", overflowY: "auto", padding: "24px 28px" }}>
      <div style={{ maxWidth: 560, margin: "0 auto" }}>
        {groups.map((g, gi) => (
          <div key={g.date} style={{ display: "flex", gap: 18, marginBottom: 6 }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 12, flexShrink: 0 }}>
              <div style={{ width: 9, height: 9, borderRadius: "50%", background: "#E8A33D", marginTop: 6 }} />
              {gi < groups.length - 1 && <div style={{ flex: 1, width: 1.5, background: "#242938", marginTop: 4 }} />}
            </div>
            <div style={{ paddingBottom: 28, flex: 1 }}>
              <div
                style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: 11.5,
                  color: "#6B7280",
                  marginBottom: 8,
                }}
              >
                {formatDateLong(g.date, lang)}
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {g.items.map((s) => {
                  const cat = state.categories.find((c) => c.id === s.category);
                  return (
                    <div
                      key={s.id}
                      style={{
                        background: "#1B2030",
                        border: "1px solid #242938",
                        borderRadius: 10,
                        padding: "11px 14px",
                        display: "flex",
                        alignItems: "flex-start",
                        gap: 10,
                      }}
                    >
                      <span style={{ width: 7, height: 7, borderRadius: "50%", background: cat?.color, marginTop: 5, flexShrink: 0 }} />
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: 13.5, fontWeight: 600, color: "#F1EFE9" }}>{tr(s.name, lang)}</div>
                        {s.note && <div style={{ fontSize: 12, color: "#8990A3", marginTop: 2 }}>{tr(s.note, lang)}</div>}
                        <div style={{ fontSize: 10.5, color: cat?.color, marginTop: 4, fontFamily: "'JetBrains Mono', monospace" }}>
                          {tr(cat?.label, lang)}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function formatDateLong(dateStr, lang) {
  if (!dateStr) return "";
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString(lang === "en" ? "en-US" : "ja-JP", { year: "numeric", month: "long", day: "numeric", weekday: "short" });
}

// ---------- calendar view ----------

function CalendarView({ state, lang, t }) {
  const [cursor, setCursor] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });

  const byDate = useMemo(() => {
    const map = {};
    state.skills
      .filter((s) => s.unlocked && s.unlockedAt)
      .forEach((s) => {
        map[s.unlockedAt] = map[s.unlockedAt] || [];
        map[s.unlockedAt].push(s);
      });
    return map;
  }, [state.skills]);

  const firstOfMonth = new Date(cursor.year, cursor.month, 1);
  const startWeekday = firstOfMonth.getDay();
  const daysInMonth = new Date(cursor.year, cursor.month + 1, 0).getDate();

  const cells = [];
  for (let i = 0; i < startWeekday; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const monthLabel = firstOfMonth.toLocaleDateString(lang === "en" ? "en-US" : "ja-JP", { year: "numeric", month: "long" });
  const weekdayLabels = lang === "en" ? ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"] : ["日", "月", "火", "水", "木", "金", "土"];

  return (
    <div className="stf-scroll" style={{ height: "100%", overflowY: "auto", padding: "24px 28px" }}>
      <div style={{ maxWidth: 620, margin: "0 auto" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
          <button
            onClick={() => setCursor((c) => normalizeMonth(c.year, c.month - 1))}
            style={navBtnStyle}
          >
            ←
          </button>
          <h3 style={{ fontFamily: "'Fraunces', serif", fontSize: 17, fontWeight: 600, margin: 0 }}>{monthLabel}</h3>
          <button
            onClick={() => setCursor((c) => normalizeMonth(c.year, c.month + 1))}
            style={navBtnStyle}
          >
            →
          </button>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 6, marginBottom: 6 }}>
          {weekdayLabels.map((d) => (
            <div key={d} style={{ textAlign: "center", fontSize: 11, color: "#6B7280", fontFamily: "'JetBrains Mono', monospace" }}>
              {d}
            </div>
          ))}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 6 }}>
          {cells.map((d, i) => {
            if (d === null) return <div key={i} />;
            const dateStr = `${cursor.year}-${String(cursor.month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
            const items = byDate[dateStr] || [];
            const isToday = dateStr === todayStr();
            return (
              <div
                key={i}
                title={items.map((it) => tr(it.name, lang)).join(", ")}
                style={{
                  aspectRatio: "1",
                  borderRadius: 8,
                  border: isToday ? "1.5px solid #E8A33D" : "1px solid #242938",
                  background: items.length > 0 ? "#1B2030" : "transparent",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 3,
                  padding: 4,
                  position: "relative",
                }}
              >
                <span style={{ fontSize: 11.5, color: isToday ? "#E8A33D" : "#8990A3", fontFamily: "'JetBrains Mono', monospace" }}>
                  {d}
                </span>
                {items.length > 0 && (
                  <div style={{ display: "flex", gap: 2, flexWrap: "wrap", justifyContent: "center" }}>
                    {items.slice(0, 4).map((it, idx) => {
                      const cat = state.categories.find((c) => c.id === it.category);
                      return (
                        <span
                          key={idx}
                          style={{ width: 5, height: 5, borderRadius: "50%", background: cat?.color }}
                        />
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function normalizeMonth(year, month) {
  if (month < 0) return { year: year - 1, month: 11 };
  if (month > 11) return { year: year + 1, month: 0 };
  return { year, month };
}

// ---------- study time view ----------

function formatMinutes(totalMinutes, lang) {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  if (lang === "en") {
    if (h === 0) return `${m}m`;
    if (m === 0) return `${h}h`;
    return `${h}h ${m}m`;
  }
  if (h === 0) return `${m}分`;
  if (m === 0) return `${h}時間`;
  return `${h}時間${m}分`;
}

function formatSeconds(totalSeconds) {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  const pad = (n) => String(n).padStart(2, "0");
  return h > 0 ? `${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

function StudyView({ state, stats, onAddLog, onDeleteLog, showToast, timerState, setTimerState, t, lang }) {
  const [mode, setMode] = useState("timer"); // timer | manual

  // 表示用の経過秒数。1秒ごとに再計算するが、真の値は startedAt（実時刻）から
  // 都度導出するので、タブを離れて戻ってきても正確な値になる。
  const [displaySec, setDisplaySec] = useState(0);

  const computeElapsed = useCallback(() => {
    const base = timerState.accumulatedSec;
    if (timerState.running && timerState.startedAt) {
      return base + Math.floor((Date.now() - timerState.startedAt) / 1000);
    }
    return base;
  }, [timerState]);

  useEffect(() => {
    setDisplaySec(computeElapsed());
    if (!timerState.running) return;
    const interval = setInterval(() => {
      setDisplaySec(computeElapsed());
    }, 1000);
    return () => clearInterval(interval);
  }, [timerState, computeElapsed]);

  const startTimer = () => {
    setTimerState({ running: true, startedAt: Date.now(), accumulatedSec: 0, label: "" });
  };
  const pauseTimer = () => {
    setTimerState((prev) => ({ ...prev, running: false, accumulatedSec: computeElapsed(), startedAt: null }));
  };
  const resumeTimer = () => {
    setTimerState((prev) => ({ ...prev, running: true, startedAt: Date.now() }));
  };
  const finishTimer = () => {
    const totalSec = computeElapsed();
    const minutes = totalSec / 60;
    if (minutes < 1) {
      showToast(t("studyUnderMinute"));
      setTimerState({ running: false, startedAt: null, accumulatedSec: 0, label: "" });
      return;
    }
    onAddLog({ minutes, label: timerState.label, date: todayStr() });
    setTimerState({ running: false, startedAt: null, accumulatedSec: 0, label: "" });
  };
  const resetTimer = () => {
    setTimerState({ running: false, startedAt: null, accumulatedSec: 0, label: "" });
  };
  const setTimerLabel = (value) => {
    setTimerState((prev) => ({ ...prev, label: value }));
  };

  // 事後報告フォーム
  const [manualHours, setManualHours] = useState("");
  const [manualMinutes, setManualMinutes] = useState("30");
  const [manualDate, setManualDate] = useState(todayStr());
  const [manualLabel, setManualLabel] = useState("");

  const submitManual = () => {
    const total = (Number(manualHours) || 0) * 60 + (Number(manualMinutes) || 0);
    if (total <= 0) {
      showToast(t("studyEnterTime"));
      return;
    }
    onAddLog({ minutes: total, label: manualLabel, date: manualDate });
    setManualHours("");
    setManualMinutes("30");
    setManualLabel("");
  };

  const sortedLogs = [...(state.studyLogs || [])].sort((a, b) => b.date.localeCompare(a.date) || b.recordedAt?.localeCompare(a.recordedAt || "") || 0);

  return (
    <div className="stf-scroll" style={{ height: "100%", overflowY: "auto", padding: "24px 28px" }}>
      <div style={{ maxWidth: 640, margin: "0 auto" }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginBottom: 4 }}>
          <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: 19, fontWeight: 600, margin: 0 }}>{t("studyTitle")}</h2>
        </div>
        <p style={{ fontSize: 12, color: "#6B7280", margin: "0 0 18px" }}>
          {lang === "en"
            ? `Total ${formatMinutes(stats.studyMinutes, lang)} \u00b7 ${stats.studySessions} sessions \u00b7 ${stats.studyStreak}-day streak`
            : `累計 ${formatMinutes(stats.studyMinutes, lang)}　・　${stats.studySessions}回　・　連続${stats.studyStreak}日`}
        </p>

        {/* タイマー / 事後報告 切替 */}
        <div style={{ display: "flex", gap: 6, marginBottom: 16 }}>
          <SegButton active={mode === "timer"} onClick={() => setMode("timer")}>
            {t("studyTimerMode")}
          </SegButton>
          <SegButton active={mode === "manual"} onClick={() => setMode("manual")}>
            {t("studyManualMode")}
          </SegButton>
        </div>

        {mode === "timer" ? (
          <div
            style={{
              background: "#1B2030",
              border: "1px solid #242938",
              borderRadius: 14,
              padding: "28px 20px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 18,
              marginBottom: 24,
            }}
          >
            <div
              style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 40,
                fontWeight: 600,
                color: timerState.running ? "#E8A33D" : "#F1EFE9",
                letterSpacing: "0.02em",
              }}
            >
              {formatSeconds(displaySec)}
            </div>

            <input
              value={timerState.label}
              onChange={(e) => setTimerLabel(e.target.value)}
              placeholder={t("studyLabelPlaceholder")}
              style={{ ...inputStyle, maxWidth: 320, textAlign: "center" }}
            />

            <div style={{ display: "flex", gap: 10 }}>
              {!timerState.running && displaySec === 0 && (
                <button onClick={startTimer} style={{ ...primaryBtnStyle, display: "flex", alignItems: "center", gap: 6 }}>
                  <Play size={14} /> {t("studyStart")}
                </button>
              )}
              {timerState.running && (
                <button onClick={pauseTimer} style={{ ...ghostBtnStyle, display: "flex", alignItems: "center", gap: 6, padding: "10px 16px" }}>
                  <Pause size={14} /> {t("studyPause")}
                </button>
              )}
              {!timerState.running && displaySec > 0 && (
                <button onClick={resumeTimer} style={{ ...ghostBtnStyle, display: "flex", alignItems: "center", gap: 6, padding: "10px 16px" }}>
                  <Play size={14} /> {t("studyResume")}
                </button>
              )}
              {displaySec > 0 && (
                <>
                  <button onClick={finishTimer} style={{ ...primaryBtnStyle, display: "flex", alignItems: "center", gap: 6 }}>
                    <Square size={13} /> {t("studyFinish")}
                  </button>
                  <button onClick={resetTimer} style={ghostBtnStyle}>
                    {t("studyReset")}
                  </button>
                </>
              )}
            </div>
          </div>
        ) : (
          <div
            style={{
              background: "#1B2030",
              border: "1px solid #242938",
              borderRadius: 14,
              padding: 20,
              display: "flex",
              flexDirection: "column",
              gap: 12,
              marginBottom: 24,
            }}
          >
            <div style={{ display: "flex", gap: 10 }}>
              <Field label={t("studyHours")}>
                <input
                  type="number"
                  min="0"
                  value={manualHours}
                  onChange={(e) => setManualHours(e.target.value)}
                  placeholder="0"
                  style={inputStyle}
                />
              </Field>
              <Field label={t("studyMinutesLabel")}>
                <input
                  type="number"
                  min="0"
                  max="59"
                  value={manualMinutes}
                  onChange={(e) => setManualMinutes(e.target.value)}
                  placeholder="30"
                  style={inputStyle}
                />
              </Field>
              <Field label={t("studyDate")}>
                <input
                  type="date"
                  value={manualDate}
                  onChange={(e) => setManualDate(e.target.value)}
                  style={inputStyle}
                  max={todayStr()}
                />
              </Field>
            </div>
            <Field label={t("studyContent")}>
              <input
                value={manualLabel}
                onChange={(e) => setManualLabel(e.target.value)}
                placeholder={t("studyContentPlaceholder")}
                style={inputStyle}
              />
            </Field>
            <button onClick={submitManual} style={primaryBtnStyle}>
              {t("studyLogBtn")}
            </button>
          </div>
        )}

        {/* ログ一覧 */}
        <div style={{ fontSize: 11.5, color: "#6B7280", marginBottom: 8 }}>{t("studyLogList")}</div>
        {sortedLogs.length === 0 ? (
          <p style={{ fontSize: 12.5, color: "#6B7280" }}>{t("studyNoLogs")}</p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {sortedLogs.map((l) => (
              <div
                key={l.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  background: "#1B2030",
                  border: "1px solid #242938",
                  borderRadius: 10,
                  padding: "10px 14px",
                }}
              >
                <BookOpen size={14} style={{ color: "#E8A33D", flexShrink: 0 }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: "#F1EFE9" }}>
                    {formatMinutes(l.minutes, lang)}
                    {l.label && <span style={{ color: "#8990A3", fontWeight: 400 }}> ・ {l.label}</span>}
                  </div>
                  <div style={{ fontSize: 11, color: "#6B7280", fontFamily: "'JetBrains Mono', monospace" }}>{l.date}</div>
                </div>
                <button onClick={() => onDeleteLog(l.id)} style={iconBtnStyle} aria-label={t("deleteAria")}>
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ---------- badges view ----------

function BadgesView({ state, stats, lang, t }) {
  const [openGroupId, setOpenGroupId] = useState(null);
  const [query, setQuery] = useState("");

  const earnedCount = Object.keys(state.badgesEarned).length;

  // グループごとに集計：達成済み件数、最新の達成称号、次に取れる称号
  const groupSummaries = useMemo(() => {
    return BADGE_GROUPS.map((group) => {
      const items = BADGE_DEFS.filter((b) => b.group.id === group.id);
      const earnedItems = items.filter((b) => state.badgesEarned[b.id]);
      const lockedItems = items.filter((b) => !state.badgesEarned[b.id]);
      // 次に取れそうな称号 = 未獲得の中で最初に定義された(=最も近い)もの
      const next = lockedItems[0] || null;
      const latest = earnedItems[earnedItems.length - 1] || null;
      return { group, items, earnedItems, lockedItems, next, latest, total: items.length };
    });
  }, [state.badgesEarned]);

  const filteredGroups = query.trim()
    ? groupSummaries.filter(
        (g) =>
          tr(g.group, lang).includes(query) ||
          g.items.some((b) => tr(b.label, lang).includes(query) || tr(b.desc, lang).includes(query))
      )
    : groupSummaries;

  return (
    <div className="stf-scroll" style={{ height: "100%", overflowY: "auto", padding: "24px 28px" }}>
      <div style={{ maxWidth: 720, margin: "0 auto" }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginBottom: 6, flexWrap: "wrap" }}>
          <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: 19, fontWeight: 600, margin: 0 }}>{t("badgesTitle")}</h2>
          <span style={{ fontSize: 12, color: "#6B7280", fontFamily: "'JetBrains Mono', monospace" }}>
            {earnedCount} / {BADGE_DEFS.length}
          </span>
        </div>
        <p style={{ fontSize: 12, color: "#6B7280", margin: "0 0 16px", lineHeight: 1.6 }}>
          {t("badgesDesc")}
        </p>

        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("searchBadges")}
          style={{ ...inputStyle, marginBottom: 16 }}
        />

        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {filteredGroups.map((g) => {
            const open = openGroupId === g.group.id;
            const pct = Math.round((g.earnedItems.length / g.total) * 100);
            return (
              <div
                key={g.group.id}
                style={{
                  border: "1px solid #242938",
                  borderRadius: 12,
                  background: "#1B2030",
                  overflow: "hidden",
                }}
              >
                <button
                  onClick={() => setOpenGroupId(open ? null : g.group.id)}
                  style={{
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    padding: "13px 16px",
                    background: "transparent",
                    border: "none",
                    cursor: "pointer",
                    textAlign: "left",
                  }}
                >
                  <div
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: "50%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      background:
                        g.earnedItems.length > 0
                          ? "linear-gradient(140deg, #E8A33D, #C97E1F)"
                          : "#2C3142",
                      flexShrink: 0,
                    }}
                  >
                    <Trophy size={14} style={{ color: g.earnedItems.length > 0 ? "#1A1306" : "#6B7280" }} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13.5, fontWeight: 700, color: "#F1EFE9" }}>{tr(g.group, lang)}</div>
                    <div style={{ fontSize: 11.5, color: "#6B7280", marginTop: 2 }}>
                      {g.latest ? `${t("latestPrefix")}${tr(g.latest.label, lang)}` : t("noBadgesYet")}
                      {g.next ? `${t("nextPrefix")}${tr(g.next.label, lang)}${t("nextSuffix")}` : t("allDoneFull")}
                    </div>
                  </div>
                  <div style={{ textAlign: "right", flexShrink: 0 }}>
                    <div
                      style={{
                        fontFamily: "'JetBrains Mono', monospace",
                        fontSize: 11.5,
                        color: "#A7ACBC",
                      }}
                    >
                      {g.earnedItems.length}/{g.total}
                    </div>
                    <div style={{ width: 60, height: 3, background: "#2C3142", borderRadius: 99, marginTop: 4 }}>
                      <div
                        style={{
                          width: `${pct}%`,
                          height: "100%",
                          background: "linear-gradient(90deg, #C97E1F, #E8A33D)",
                          borderRadius: 99,
                        }}
                      />
                    </div>
                  </div>
                  <ChevronRight
                    size={14}
                    style={{ color: "#6B7280", transform: open ? "rotate(90deg)" : "none", transition: "transform 0.15s", flexShrink: 0 }}
                  />
                </button>

                {open && (
                  <div
                    className="stf-scroll"
                    style={{
                      borderTop: "1px solid #242938",
                      maxHeight: 360,
                      overflowY: "auto",
                      padding: "10px 14px 14px",
                      display: "flex",
                      flexDirection: "column",
                      gap: 6,
                    }}
                  >
                    {g.items.map((b) => {
                      const earned = !!state.badgesEarned[b.id];
                      return (
                        <div
                          key={b.id}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: 10,
                            padding: "8px 10px",
                            borderRadius: 8,
                            background: earned ? "#E8A33D14" : "transparent",
                          }}
                        >
                          <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
                            {earned ? (
                              <Check size={13} style={{ color: "#E8A33D", flexShrink: 0 }} />
                            ) : (
                              <Lock size={11} style={{ color: "#52586A", flexShrink: 0 }} />
                            )}
                            <div style={{ minWidth: 0 }}>
                              <div style={{ fontSize: 12.5, fontWeight: 600, color: earned ? "#F1EFE9" : "#8990A3" }}>
                                {tr(b.label, lang)}
                              </div>
                              <div style={{ fontSize: 11, color: "#6B7280" }}>{tr(b.desc, lang)}</div>
                            </div>
                          </div>
                          {earned && (
                            <span
                              style={{
                                fontFamily: "'JetBrains Mono', monospace",
                                fontSize: 10,
                                color: "#6B7280",
                                flexShrink: 0,
                              }}
                            >
                              {state.badgesEarned[b.id]}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ---------- modals ----------

function ModalShell({ onClose, children, width = 440 }) {
  return (
    <div
      onClick={onClose}
      style={{
        position: "absolute",
        inset: 0,
        background: "rgba(10,11,16,0.6)",
        backdropFilter: "blur(2px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 50,
        padding: 16,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "#1B2030",
          border: "1px solid #2C3142",
          borderRadius: 16,
          width: "100%",
          maxWidth: width,
          maxHeight: "85%",
          overflowY: "auto",
          padding: 22,
          animation: "stf-fadein 0.18s ease-out",
        }}
        className="stf-scroll"
      >
        {children}
      </div>
    </div>
  );
}

function ModalHeader({ title, onClose, closeLabel }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
      <h3 style={{ fontFamily: "'Fraunces', serif", fontSize: 17, fontWeight: 600, margin: 0 }}>{title}</h3>
      <button onClick={onClose} style={iconBtnStyle} aria-label={closeLabel || "Close"}>
        <X size={16} />
      </button>
    </div>
  );
}

function EditCategoryModal({ category, skillCount, lang, t, onClose, onSave, onDelete }) {
  const [label, setLabel] = useState(tr(category?.label, lang) || "");
  const [color, setColor] = useState(category?.color || CATEGORY_PALETTE[0].color);
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (!category) return null;

  const colorOptions = CATEGORY_PALETTE;

  return (
    <ModalShell onClose={onClose} width={420}>
      <ModalHeader title={t("editCategoryTitle")} onClose={onClose} closeLabel={t("closeAria")} />
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <Field label={t("categoryNameLabel")}>
          <input
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder={t("categoryNamePlaceholder")}
            style={inputStyle}
            autoFocus
          />
        </Field>
        <Field label={t("colorLabel")}>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {colorOptions.map((opt) => (
              <button
                key={opt.color}
                onClick={() => setColor(opt.color)}
                aria-label={t("selectThisColor")}
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: "50%",
                  background: opt.color,
                  border: color === opt.color ? "2px solid #F1EFE9" : "2px solid transparent",
                  cursor: "pointer",
                  boxShadow: color === opt.color ? "0 0 0 2px #1B2030" : "none",
                }}
              />
            ))}
          </div>
        </Field>

        <button
          onClick={() => {
            if (!label.trim()) return;
            const palette = colorOptions.find((p) => p.color === color) || colorOptions[0];
            onSave({ label: { ja: label.trim(), en: label.trim() }, color: palette.color, glow: palette.glow });
          }}
          disabled={!label.trim()}
          style={{ ...primaryBtnStyle, opacity: label.trim() ? 1 : 0.5 }}
        >
          {t("save")}
        </button>

        <div style={{ borderTop: "1px solid #242938", paddingTop: 12 }}>
          {!confirmDelete ? (
            <button onClick={() => setConfirmDelete(true)} style={ghostDangerBtnStyle}>
              <Trash2 size={12.5} /> {t("deleteCategoryBtn")}
            </button>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <span style={{ fontSize: 12, color: "#8990A3", lineHeight: 1.6 }}>
                {skillCount > 0
                  ? `${t("deleteCategoryWarningPrefix")}${skillCount}${t("deleteCategoryWarning")}`
                  : t("deleteCategorySimple")}
              </span>
              <div style={{ display: "flex", gap: 8 }}>
                <button onClick={onDelete} style={{ ...ghostDangerBtnStyle, color: "#F1EFE9", background: "#7A3030" }}>
                  {t("deleteBtn")}
                </button>
                <button onClick={() => setConfirmDelete(false)} style={ghostBtnStyle}>
                  {t("cancel")}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </ModalShell>
  );
}

function AddCategoryModal({ onClose, onCreate, t }) {
  const [label, setLabel] = useState("");
  return (
    <ModalShell onClose={onClose} width={400}>
      <ModalHeader title={t("newCategoryTitle")} onClose={onClose} closeLabel={t("closeAria")} />
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <Field label={t("categoryNameLabel")}>
          <input
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder={t("newCategoryPlaceholder")}
            style={inputStyle}
            autoFocus
          />
        </Field>
        <button
          onClick={() => {
            if (!label.trim()) return;
            onCreate(label.trim());
          }}
          disabled={!label.trim()}
          style={{ ...primaryBtnStyle, opacity: label.trim() ? 1 : 0.5 }}
        >
          {t("createCategoryBtn")}
        </button>
      </div>
    </ModalShell>
  );
}

function AddDoneModal({ skills, categories, isUnlockable, lang, t, onClose, onUnlockExisting, onCreateNew }) {
  const [mode, setMode] = useState("existing"); // existing | new
  const unlockable = skills.filter((s) => !s.unlocked && isUnlockable(s));
  const lockedNotReady = skills.filter((s) => !s.unlocked && !isUnlockable(s));

  const [name, setName] = useState("");
  const [note, setNote] = useState("");
  const [category, setCategory] = useState(categories[0]?.id || null);

  return (
    <ModalShell onClose={onClose} width={460}>
      <ModalHeader title={t("recordDoneTitle")} onClose={onClose} closeLabel={t("closeAria")} />

      <div style={{ display: "flex", gap: 6, marginBottom: 16 }}>
        <SegButton active={mode === "existing"} onClick={() => setMode("existing")}>
          {t("fromTreeMode")}
        </SegButton>
        <SegButton active={mode === "new"} onClick={() => setMode("new")}>
          {t("newMode")}
        </SegButton>
      </div>

      {mode === "existing" ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 6, maxHeight: 320, overflowY: "auto" }} className="stf-scroll">
          {unlockable.length === 0 && (
            <p style={{ fontSize: 12.5, color: "#6B7280", marginBottom: 6 }}>
              {t("noUnlockable")}
            </p>
          )}
          {unlockable.map((s) => {
            const cat = categories.find((c) => c.id === s.category) || { color: "#6B7280" };
            return (
              <button
                key={s.id}
                onClick={() => onUnlockExisting(s.id)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "11px 12px",
                  borderRadius: 10,
                  border: `1px solid ${cat.color}40`,
                  background: `${cat.color}12`,
                  textAlign: "left",
                  cursor: "pointer",
                }}
              >
                <span style={{ width: 7, height: 7, borderRadius: "50%", background: cat.color, flexShrink: 0 }} />
                <span style={{ fontSize: 13.5, color: "#F1EFE9", fontWeight: 600, flex: 1 }}>{tr(s.name, lang)}</span>
                <ChevronRight size={14} style={{ color: "#6B7280" }} />
              </button>
            );
          })}
          {lockedNotReady.length > 0 && (
            <>
              <div style={{ fontSize: 11, color: "#52586A", marginTop: 8, marginBottom: 2 }}>{t("lockedNotReadyLabel")}</div>
              {lockedNotReady.map((s) => (
                <div
                  key={s.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: "10px 12px",
                    borderRadius: 10,
                    border: "1px solid #242938",
                    opacity: 0.5,
                  }}
                >
                  <Lock size={12} style={{ color: "#52586A", flexShrink: 0 }} />
                  <span style={{ fontSize: 13, color: "#6B7280" }}>{tr(s.name, lang)}</span>
                </div>
              ))}
            </>
          )}
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <Field label={t("doneNameLabel")}>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t("doneNamePlaceholder")}
              style={inputStyle}
              autoFocus
            />
          </Field>
          <Field label={t("categoryLabel")}>
            <CategoryPicker value={category} onChange={setCategory} categories={categories} lang={lang} />
          </Field>
          <Field label={t("noteLabel")}>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t("noteOptionalPlaceholder")}
              style={{ ...inputStyle, minHeight: 64, resize: "vertical" }}
            />
          </Field>
          <button
            onClick={() => {
              if (!name.trim()) return;
              onCreateNew({ name: name.trim(), note: note.trim(), category, prereq: [], x: 0, y: 0 });
            }}
            disabled={!name.trim()}
            style={{ ...primaryBtnStyle, opacity: name.trim() ? 1 : 0.5, marginTop: 4 }}
          >
            {t("logAndUnlock")}
          </button>
        </div>
      )}
    </ModalShell>
  );
}

function AddSkillModal({ existingSkills, categories, defaultCategory, lang, t, onClose, onCreate }) {
  const [name, setName] = useState("");
  const [note, setNote] = useState("");
  const [category, setCategory] = useState(defaultCategory || categories[0]?.id || null);
  const [prereq, setPrereq] = useState([]);

  const candidatesInCat = existingSkills.filter((s) => s.category === category);

  return (
    <ModalShell onClose={onClose} width={460}>
      <ModalHeader title={t("newNodeTitle")} onClose={onClose} closeLabel={t("closeAria")} />
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <Field label={t("newNodeNameLabel")}>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t("newNodeNamePlaceholder")}
            style={inputStyle}
            autoFocus
          />
        </Field>
        <Field label={t("categoryLabel")}>
          <CategoryPicker
            value={category}
            categories={categories}
            lang={lang}
            onChange={(c) => {
              setCategory(c);
              setPrereq([]);
            }}
          />
        </Field>
        <Field label={t("noteShort")}>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={t("noteShortPlaceholder")}
            style={{ ...inputStyle, minHeight: 56, resize: "vertical" }}
          />
        </Field>
        {candidatesInCat.length > 0 && (
          <Field label={t("prereqLabel")}>
            <div style={{ display: "flex", flexDirection: "column", gap: 5, maxHeight: 140, overflowY: "auto" }} className="stf-scroll">
              {candidatesInCat.map((s) => {
                const checked = prereq.includes(s.id);
                return (
                  <label
                    key={s.id}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      fontSize: 12.5,
                      color: "#C8CCD8",
                      cursor: "pointer",
                      padding: "6px 8px",
                      borderRadius: 8,
                      background: checked ? "#2C314230" : "transparent",
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) => {
                        setPrereq((prev) =>
                          e.target.checked ? [...prev, s.id] : prev.filter((id) => id !== s.id)
                        );
                      }}
                    />
                    {tr(s.name, lang)} {s.unlocked ? "✓" : ""}
                  </label>
                );
              })}
            </div>
          </Field>
        )}
        <button
          onClick={() => {
            if (!name.trim()) return;
            onCreate({ name: name.trim(), note: note.trim(), category, prereq, x: 0, y: 0 });
          }}
          disabled={!name.trim()}
          style={{ ...primaryBtnStyle, opacity: name.trim() ? 1 : 0.5, marginTop: 4 }}
        >
          {t("createNodeBtn")}
        </button>
      </div>
    </ModalShell>
  );
}

function SkillDetailModal({ skill, allSkills, categories, isUnlockable, lang, t, onClose, onUnlock, onDelete, onUpdate }) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState(tr(skill?.name, lang) || "");
  const [editCategory, setEditCategory] = useState(skill?.category || "");
  const [editDescription, setEditDescription] = useState(tr(skill?.description, lang) || "");

  if (!skill) return null;
  const cat = categories.find((c) => c.id === skill.category) || { color: "#6B7280", label: "" };
  const prereqSkills = skill.prereq.map((id) => allSkills.find((s) => s.id === id)).filter(Boolean);
  const canUnlock = isUnlockable(skill);

  const startEdit = () => {
    setEditName(tr(skill.name, lang));
    setEditCategory(skill.category);
    setEditDescription(tr(skill.description, lang) || "");
    setEditing(true);
  };

  const saveEdit = () => {
    if (!editName.trim()) return;
    onUpdate({
      name: { ja: editName.trim(), en: editName.trim() },
      category: editCategory,
      description: { ja: editDescription.trim(), en: editDescription.trim() },
    });
    setEditing(false);
  };

  if (editing) {
    return (
      <ModalShell onClose={onClose} width={440}>
        <ModalHeader title={t("editNodeTitle")} onClose={onClose} closeLabel={t("closeAria")} />
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <Field label={t("nodeNameLabel")}>
            <input value={editName} onChange={(e) => setEditName(e.target.value)} style={inputStyle} autoFocus />
          </Field>
          <Field label={t("categoryLabel")}>
            <CategoryPicker value={editCategory} categories={categories} onChange={setEditCategory} lang={lang} />
          </Field>
          <Field label={t("descriptionLabel")}>
            <textarea
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              placeholder={t("descriptionPlaceholder")}
              style={{ ...inputStyle, minHeight: 90, resize: "vertical" }}
            />
          </Field>
          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={saveEdit} disabled={!editName.trim()} style={{ ...primaryBtnStyle, flex: 1, opacity: editName.trim() ? 1 : 0.5 }}>
              {t("save")}
            </button>
            <button onClick={() => setEditing(false)} style={ghostBtnStyle}>
              {t("cancel")}
            </button>
          </div>
        </div>
      </ModalShell>
    );
  }

  return (
    <ModalShell onClose={onClose} width={420}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
        <span style={{ width: 8, height: 8, borderRadius: "50%", background: cat.color }} />
        <span style={{ fontSize: 11.5, color: cat.color, fontFamily: "'JetBrains Mono', monospace" }}>{tr(cat.label, lang)}</span>
      </div>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 10, marginBottom: 14 }}>
        <h3 style={{ fontFamily: "'Fraunces', serif", fontSize: 19, fontWeight: 600, margin: 0 }}>{tr(skill.name, lang)}</h3>
        <div style={{ display: "flex", gap: 4, flexShrink: 0 }}>
          <button onClick={startEdit} style={iconBtnStyle} aria-label={t("editAria")}><Pencil size={15} /></button>
          <button onClick={onClose} style={iconBtnStyle} aria-label={t("closeAria")}><X size={16} /></button>
        </div>
      </div>

      {skill.note && <p style={{ fontSize: 13, color: "#A7ACBC", lineHeight: 1.6, marginBottom: 10 }}>{tr(skill.note, lang)}</p>}

      {tr(skill.description, lang) && (
        <div
          style={{
            background: "#14161C",
            border: "1px solid #242938",
            borderRadius: 10,
            padding: "10px 12px",
            marginBottom: 14,
          }}
        >
          <div style={{ fontSize: 10.5, color: "#6B7280", marginBottom: 4 }}>{t("descriptionHeading")}</div>
          <p style={{ fontSize: 12.5, color: "#C8CCD8", lineHeight: 1.6, margin: 0, whiteSpace: "pre-wrap" }}>{tr(skill.description, lang)}</p>
        </div>
      )}

      {skill.unlocked ? (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            color: cat.color,
            fontSize: 13,
            fontWeight: 600,
            marginBottom: 14,
          }}
        >
          <Check size={15} />
          {skill.unlockedAt}{t("unlockedOn")}
        </div>
      ) : (
        <div style={{ marginBottom: 14 }}>
          {prereqSkills.length > 0 && (
            <div style={{ marginBottom: 10 }}>
              <div style={{ fontSize: 11, color: "#6B7280", marginBottom: 6 }}>{t("prereqHeading")}</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                {prereqSkills.map((p) => (
                  <div key={p.id} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12.5 }}>
                    {p.unlocked ? <Check size={12} style={{ color: cat.color }} /> : <Lock size={11} style={{ color: "#52586A" }} />}
                    <span style={{ color: p.unlocked ? "#C8CCD8" : "#6B7280" }}>{tr(p.name, lang)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          <button onClick={onUnlock} disabled={!canUnlock} style={{ ...primaryBtnStyle, opacity: canUnlock ? 1 : 0.4, width: "100%" }}>
            {canUnlock ? t("unlockBtn") : t("prereqNotMet")}
          </button>
        </div>
      )}

      <div style={{ borderTop: "1px solid #242938", paddingTop: 12, marginTop: 4 }}>
        {!confirmDelete ? (
          <button onClick={() => setConfirmDelete(true)} style={{ ...ghostDangerBtnStyle }}>
            <Trash2 size={12.5} /> {t("deleteNode")}
          </button>
        ) : (
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <span style={{ fontSize: 12, color: "#8990A3" }}>{t("deleteNodeConfirm")}</span>
            <button onClick={onDelete} style={{ ...ghostDangerBtnStyle, color: "#F1EFE9", background: "#7A3030" }}>
              {t("deleteBtn")}
            </button>
            <button onClick={() => setConfirmDelete(false)} style={{ ...ghostBtnStyle }}>
              {t("cancel")}
            </button>
          </div>
        )}
      </div>
    </ModalShell>
  );
}

// ---------- shared small UI ----------

function Field({ label, children }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <label style={{ fontSize: 11.5, color: "#8990A3", fontWeight: 600 }}>{label}</label>
      {children}
    </div>
  );
}

function CategoryPicker({ value, onChange, categories, lang }) {
  return (
    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
      {categories.map((c) => {
        const active = value === c.id;
        return (
          <button
            key={c.id}
            onClick={() => onChange(c.id)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "7px 11px",
              borderRadius: 999,
              border: active ? `1px solid ${c.color}` : "1px solid #2C3142",
              background: active ? `${c.color}22` : "transparent",
              color: active ? "#F1EFE9" : "#A7ACBC",
              fontSize: 12.5,
              cursor: "pointer",
            }}
          >
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: c.color }} />
            {tr(c.label, lang)}
          </button>
        );
      })}
    </div>
  );
}

function SegButton({ active, onClick, children }) {
  return (
    <button
      onClick={onClick}
      style={{
        flex: 1,
        padding: "8px 10px",
        borderRadius: 9,
        border: active ? "1px solid #E8A33D55" : "1px solid #2C3142",
        background: active ? "#E8A33D1A" : "transparent",
        color: active ? "#E8A33D" : "#8990A3",
        fontSize: 12.5,
        fontWeight: 600,
        cursor: "pointer",
      }}
    >
      {children}
    </button>
  );
}

function Toast({ message }) {
  return (
    <div
      style={{
        position: "absolute",
        bottom: 26,
        left: "50%",
        transform: "translateX(-50%)",
        background: "#22283A",
        border: "1px solid #3A4154",
        borderRadius: 999,
        padding: "9px 18px",
        fontSize: 12.5,
        color: "#F1EFE9",
        display: "flex",
        alignItems: "center",
        gap: 8,
        boxShadow: "0 8px 24px rgba(0,0,0,0.4)",
        zIndex: 60,
        animation: "stf-fadein 0.2s ease-out",
      }}
    >
      <Sparkles size={13} style={{ color: "#E8A33D" }} />
      {message}
    </div>
  );
}

// ---------- shared styles ----------

const inputStyle = {
  width: "100%",
  background: "#14161C",
  border: "1px solid #2C3142",
  borderRadius: 9,
  padding: "9px 11px",
  color: "#F1EFE9",
  fontSize: 13.5,
  fontFamily: "inherit",
  outline: "none",
};

const primaryBtnStyle = {
  background: "linear-gradient(135deg, #E8A33D, #C97E1F)",
  color: "#1A1306",
  border: "none",
  borderRadius: 10,
  padding: "11px 16px",
  fontSize: 13.5,
  fontWeight: 700,
  cursor: "pointer",
};

const ghostBtnStyle = {
  background: "transparent",
  border: "1px solid #2C3142",
  borderRadius: 8,
  padding: "7px 12px",
  fontSize: 12,
  color: "#A7ACBC",
  cursor: "pointer",
};

const ghostDangerBtnStyle = {
  display: "flex",
  alignItems: "center",
  gap: 6,
  background: "transparent",
  border: "1px solid #3A2A2A",
  borderRadius: 8,
  padding: "7px 12px",
  fontSize: 12,
  color: "#C97A6E",
  cursor: "pointer",
};

const iconBtnStyle = {
  background: "transparent",
  border: "none",
  color: "#8990A3",
  cursor: "pointer",
  padding: 4,
  display: "flex",
};

const navBtnStyle = {
  background: "#1B2030",
  border: "1px solid #2C3142",
  color: "#C8CCD8",
  borderRadius: 8,
  width: 32,
  height: 32,
  cursor: "pointer",
  fontSize: 14,
};

const fabStyle = {
  position: "absolute",
  bottom: 22,
  right: 22,
  width: 52,
  height: 52,
  borderRadius: "50%",
  background: "linear-gradient(135deg, #E8A33D, #C97E1F)",
  border: "none",
  color: "#1A1306",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  cursor: "pointer",
  boxShadow: "0 8px 24px rgba(232,163,61,0.35)",
  zIndex: 40,
};
