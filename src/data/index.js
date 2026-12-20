import charactersData from './characters.json';
import scenariosAssets from './scenarios_assets.json';
import scenariosClosing from './scenarios_closing.json';
import scenariosTax from './scenarios_tax.json';
import scenariosFinance from './scenarios_finance.json';

/**
 * 4分野（資産・決算・税務・資金）のJSONを常時読み込み、
 * 期首（4月）〜期末（3月）の1つの統一タイムラインに自動統合します。
 *
 * 新しいエピソードを増やすときは、該当分野の JSON ファイルに
 * オブジェクトを追加するだけで、一覧・通しプレイ・件数表示・有効化がすべて自動反映されます。
 */

const CATEGORY_DEFS = [
  {
    id: 'assets',
    label: '資産',
    fullLabel: '資産分野（債権・固定資産・棚卸資産）',
    accent: '#102a43',
    items: scenariosAssets,
  },
  {
    id: 'closing',
    label: '決算',
    fullLabel: '決算分野（月次・年次決算・開示）',
    accent: '#1e3a5f',
    items: scenariosClosing,
  },
  {
    id: 'tax',
    label: '税務',
    fullLabel: '税務分野（消費税・法人税・税効果）',
    accent: '#0f766e',
    items: scenariosTax,
  },
  {
    id: 'finance',
    label: '資金',
    fullLabel: '資金分野（現金出納・資金繰り・調達）',
    accent: '#b45309',
    items: scenariosFinance,
  },
];

const CATEGORY_ORDER = {
  assets: 0,
  closing: 1,
  tax: 2,
  finance: 3,
};

/**
 * 会計年度（4月=0 〜 12月=8、1月=9 〜 3月=11）の並び順を返す。
 * 個別に並び順を指定したい場合はシナリオに timelineOrder（数値）を設定可能。
 */
export function getFiscalMonthOrder(scenario) {
  if (typeof scenario.timelineOrder === 'number' && Number.isFinite(scenario.timelineOrder)) {
    return scenario.timelineOrder;
  }
  const match = String(scenario.month || '').match(/(\d{1,2})月/);
  if (!match) return 99;
  const monthNum = Number(match[1]);
  if (monthNum >= 4 && monthNum <= 12) return monthNum - 4;
  if (monthNum >= 1 && monthNum <= 3) return monthNum + 8;
  return 99;
}

const RAW_SCENARIOS = [
  ...scenariosAssets,
  ...scenariosClosing,
  ...scenariosTax,
  ...scenariosFinance,
];

export const ALL_SCENARIOS = RAW_SCENARIOS
  .map((scenario, idx) => ({ scenario, idx }))
  .sort((a, b) => {
    const monthDiff = getFiscalMonthOrder(a.scenario) - getFiscalMonthOrder(b.scenario);
    if (monthDiff !== 0) return monthDiff;
    const catDiff = (CATEGORY_ORDER[a.scenario.category] ?? 99) - (CATEGORY_ORDER[b.scenario.category] ?? 99);
    if (catDiff !== 0) return catDiff;
    return a.idx - b.idx;
  })
  .map(({ scenario }) => scenario);

export const CATEGORIES = CATEGORY_DEFS.map(({ items, ...meta }) => {
  const count = Array.isArray(items) ? items.length : 0;
  return {
    ...meta,
    count,
    available: count > 0,
  };
});

export const CHARACTERS = charactersData;

export function getScenariosByCategory(categoryId) {
  if (!categoryId || categoryId === 'all') {
    return ALL_SCENARIOS;
  }
  return ALL_SCENARIOS.filter((scenario) => scenario.category === categoryId);
}

export function getScenarioById(id) {
  return ALL_SCENARIOS.find((scenario) => scenario.id === id) || null;
}

export function getAvailableCategories() {
  return CATEGORIES.filter((cat) => cat.available);
}
