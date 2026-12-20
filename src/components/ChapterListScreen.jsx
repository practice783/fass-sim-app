import React, { useState } from 'react';
import {
  CheckCircle2,
  AlertCircle,
  Circle,
  Flame,
  ChevronRight,
  Trophy,
} from 'lucide-react';
import { CATEGORIES } from '../data/index.js';

export default function ChapterListScreen({
  scenarios,
  results,
  onSelectScenario,
  onStartRevenge,
  onOpenResult,
}) {
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'unplayed' | 'wrong' | 'correct'

  const categoryLabelMap = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.label]));

  const wrongCount = scenarios.filter(
    (s) => results[s.id] && !results[s.id].isCorrect
  ).length;
  const answeredCount = scenarios.filter((s) => Boolean(results[s.id])).length;
  const correctCount = scenarios.filter((s) => results[s.id]?.isCorrect).length;
  const unplayedCount = scenarios.length - answeredCount;

  const filtered = scenarios
    .map((scenario, timelineIdx) => ({ scenario, timelineIdx }))
    .filter(({ scenario }) => {
      const rec = results[scenario.id];
      if (statusFilter === 'unplayed') return !rec;
      if (statusFilter === 'wrong') return Boolean(rec && !rec.isCorrect);
      if (statusFilter === 'correct') return Boolean(rec?.isCorrect);
      return true;
    });

  const filters = [
    { id: 'all', label: `すべて（${scenarios.length}）` },
    { id: 'unplayed', label: `未プレイ（${unplayedCount}）` },
    { id: 'wrong', label: `要復習（${wrongCount}）` },
    { id: 'correct', label: `正解済（${correctCount}）` },
  ];

  return (
    <main className="flex-1 max-w-lg w-full mx-auto px-3.5 pt-4 pb-8 space-y-3.5">
      {/* Progress Summary */}
      <section className="bg-white rounded-2xl border border-navy-100 shadow-sm p-4 flex items-center justify-between gap-3">
        <div>
          <div className="text-xs font-semibold text-navy-500">
            1年間の統合タイムライン（4月〜3月）
          </div>
          <div className="text-base font-extrabold text-navy-900 mt-0.5 tabular-nums">
            クリア {answeredCount} / {scenarios.length}話（正解 {correctCount}話）
          </div>
        </div>
        {answeredCount === scenarios.length && (
          <button
            type="button"
            onClick={onOpenResult}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-bold shrink-0 transition"
          >
            <Trophy className="w-3.5 h-3.5" />
            <span>結果</span>
          </button>
        )}
      </section>

      {/* Revenge Shortcut */}
      {wrongCount > 0 && (
        <button
          type="button"
          onClick={onStartRevenge}
          className="w-full py-3 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 active:scale-[0.99] transition text-white font-bold text-sm shadow-sm flex items-center justify-center gap-2"
        >
          <Flame className="w-4 h-4" />
          <span>間違えた {wrongCount}話 だけで弱点リベンジ</span>
        </button>
      )}

      {/* Status Filter Strip (Unified across all fields) */}
      <div className="flex flex-wrap items-center gap-1.5 pb-1">
        {filters.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setStatusFilter(f.id)}
            className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap border transition ${
              statusFilter === f.id
                ? 'bg-navy-900 text-white border-navy-900'
                : 'bg-white text-navy-700 border-navy-200 hover:bg-navy-50'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Unified Timeline Chapter Cards */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-navy-100 p-6 text-center text-sm text-navy-500">
          該当するエピソードはありません。
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map(({ scenario, timelineIdx }) => {
            const record = results[scenario.id];
            const isCorrect = Boolean(record?.isCorrect);
            const isWrong = Boolean(record && !record.isCorrect);
            const catLabel = categoryLabelMap[scenario.category] || scenario.category;
            const topicLabel =
              scenario.subCategory && scenario.subCategory.startsWith(catLabel)
                ? scenario.subCategory
                : `${catLabel}・${scenario.subCategory}`;

            return (
              <button
                key={scenario.id}
                type="button"
                onClick={() => onSelectScenario(scenario.id)}
                className="w-full text-left bg-white hover:bg-navy-50/70 active:scale-[0.99] transition rounded-2xl border border-navy-200/80 shadow-sm px-3.5 py-3 flex items-center gap-3"
              >
                <div className="shrink-0">
                  {isCorrect ? (
                    <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                  ) : isWrong ? (
                    <AlertCircle className="w-6 h-6 text-rose-500" />
                  ) : (
                    <Circle className="w-6 h-6 text-navy-300" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5 mb-0.5">
                    <span className="text-[11px] font-bold text-navy-500 tabular-nums">
                      第{timelineIdx + 1}話
                    </span>
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-navy-100 text-navy-800">
                      {scenario.month}
                    </span>
                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                      {topicLabel}
                    </span>
                    {isCorrect && (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800">
                        正解クリア
                      </span>
                    )}
                    {isWrong && (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-rose-100 text-rose-700">
                        要復習
                      </span>
                    )}
                  </div>
                  <div className="text-sm font-bold text-navy-900 leading-snug">
                    {scenario.title}
                  </div>
                </div>

                <ChevronRight className="w-4 h-4 text-navy-400 shrink-0" />
              </button>
            );
          })}
        </div>
      )}
    </main>
  );
}
