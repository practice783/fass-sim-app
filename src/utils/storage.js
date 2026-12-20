const STORAGE_KEY = 'fass_sim_adv_progress_v1';

export const INITIAL_GAUGES = {
  assetHealth: 50,
  profit: 50,
  auditRisk: 20,
};

let memoryFallback = null;

function createEmptyProgress() {
  return {
    version: 1,
    currentIndex: 0,
    results: {},
    hasStarted: false,
    completedAll: false,
    updatedAt: null,
  };
}

function getStorage() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const testKey = '__fass_sim_test__';
      window.localStorage.setItem(testKey, '1');
      window.localStorage.removeItem(testKey);
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

export function loadProgress() {
  const storage = getStorage();
  if (!storage) {
    return memoryFallback ? { ...memoryFallback } : createEmptyProgress();
  }
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyProgress();
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return createEmptyProgress();
    return {
      ...createEmptyProgress(),
      ...parsed,
      results: parsed.results && typeof parsed.results === 'object' ? parsed.results : {},
    };
  } catch {
    return createEmptyProgress();
  }
}

export function saveProgress(state) {
  const payload = {
    version: 1,
    currentIndex: Number.isInteger(state.currentIndex) ? state.currentIndex : 0,
    results: state.results || {},
    hasStarted: Boolean(state.hasStarted),
    completedAll: Boolean(state.completedAll),
    updatedAt: new Date().toISOString(),
  };

  memoryFallback = payload;
  const storage = getStorage();
  if (!storage) return payload;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore quota or sandboxed iframe storage errors
  }
  return payload;
}

export function resetProgress() {
  memoryFallback = createEmptyProgress();
  const storage = getStorage();
  if (storage) {
    try {
      storage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }
  return createEmptyProgress();
}

export function clampGauge(value) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

/**
 * 結果マップとシナリオ配列から財務ゲージを決定論的に算出する。
 * これにより、チャプターの繰り返し閲覧やリベンジモードでの正解上書き時にも
 * ゲージの二重加算・ドリフトが発生しない。
 */
export function computeGaugesFromResults(results, scenarios) {
  let assetHealth = INITIAL_GAUGES.assetHealth;
  let profit = INITIAL_GAUGES.profit;
  let auditRisk = INITIAL_GAUGES.auditRisk;

  for (const scenario of scenarios) {
    const record = results?.[scenario.id];
    if (!record || !record.impact) continue;
    assetHealth += record.impact.assetHealth || 0;
    profit += record.impact.profit || 0;
    auditRisk += record.impact.auditRisk || 0;
  }

  return {
    assetHealth: clampGauge(assetHealth),
    profit: clampGauge(profit),
    auditRisk: clampGauge(auditRisk),
  };
}

/**
 * 丸暗記防止のための Fisher-Yates シャッフル（非破壊）。
 */
export function shuffleChoices(choices) {
  const arr = choices.map((choice, originalIndex) => ({
    ...choice,
    originalIndex,
  }));
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function calculateFassRank(correctCount, totalCount, gauges) {
  const rate = totalCount > 0 ? correctCount / totalCount : 0;

  if (rate >= 0.9 && gauges.auditRisk <= 25) {
    return {
      rank: 'A',
      title: '経理スペシャリスト級',
      scoreEstimate: '700〜800点目安（FASSレベルA）',
      badgeClass: 'bg-navy-900 text-amber-300 border-amber-400',
      satoMood: 'smile',
      comment:
        '素晴らしい実務判断力だ！資産管理から月次・年次決算、監査対応まで1年間の実務を完璧にこなしてくれたな。これから増える論点もこの調子で制覇していこう！',
    };
  }
  if (rate >= 0.8) {
    return {
      rank: 'B',
      title: '実務リーダー候補級',
      scoreEstimate: '600〜699点目安（FASSレベルB）',
      badgeClass: 'bg-teal-700 text-white border-teal-500',
      satoMood: 'smile',
      comment:
        'かなり頼れる水準だ！現場の勢いに流されず、正しい基準で判断できた場面が多かったな。間違えた1〜2話だけ「弱点リベンジモード」で潰せばレベルAは目前だ。',
    };
  }
  if (rate >= 0.6) {
    return {
      rank: 'C',
      title: '標準実務レベル',
      scoreEstimate: '500〜599点目安（FASSレベルC）',
      badgeClass: 'bg-sky-700 text-white border-sky-500',
      satoMood: 'normal',
      comment:
        '基礎はしっかり身についているぞ。ただ、監査リスクが高くなった論点は本番でも引っかかりやすい。FASS実務メモを見直して、弱点リベンジでもう一周やってみよう。',
    };
  }
  if (rate >= 0.4) {
    return {
      rank: 'D',
      title: '成長中・復習推奨レベル',
      scoreEstimate: '400〜499点目安（FASSレベルD）',
      badgeClass: 'bg-amber-600 text-white border-amber-400',
      satoMood: 'thinking',
      comment:
        '現場の営業や工場長のペースに少し押されてしまったな。まずは「📄 関連資料」を必ず開くクセをつけよう。間違えた話を復習すれば一気に伸びるぞ！',
    };
  }
  return {
    rank: 'E',
    title: '新人経理スタート級',
    scoreEstimate: '〜399点目安（FASSレベルE）',
    badgeClass: 'bg-rose-700 text-white border-rose-500',
    satoMood: 'serious',
    comment:
      '最初は誰でもつまずくものだ。落ち込む必要はないぞ！失敗イベントの解説と「FASS実務メモ」を確認しながら、弱点リベンジモードで一歩ずつマスターしよう。',
  };
}
