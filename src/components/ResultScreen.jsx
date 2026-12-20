import React from 'react';
import {
  Flame,
  BookOpen,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  TrendingUp,
  AlertTriangle,
} from 'lucide-react';
import CharacterAvatar from './CharacterAvatar.jsx';
import { CHARACTERS } from '../data/index.js';
import { calculateFassRank } from '../utils/storage.js';

export default function ResultScreen({
  scenarios,
  results,
  gauges,
  onStartRevenge,
  onOpenChapters,
  onRestartAll,
  onSelectScenario,
}) {
  const totalCount = scenarios.length;
  const correctCount = scenarios.filter((s) => results[s.id]?.isCorrect).length;
  const wrongScenarios = scenarios.filter(
    (s) => results[s.id] && !results[s.id].isCorrect
  );
  const accuracy = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;

  const rankInfo = calculateFassRank(correctCount, totalCount, gauges);
  const sato = CHARACTERS.sato;

  return (
    <main className="flex-1 max-w-lg w-full mx-auto px-3.5 pt-4 pb-10 space-y-4">
      {/* Rank Hero Card */}
      <section className="bg-navy-900 text-white rounded-2xl shadow-lg p-5 text-center space-y-3 animate-popIn">
        <div className="text-xs font-semibold tracking-wider text-amber-300">
          全{totalCount}話 決算リザルト
        </div>

        <div className="flex items-center justify-center gap-4">
          <div
            className={`w-20 h-20 rounded-2xl border-2 flex flex-col items-center justify-center shadow-md ${rankInfo.badgeClass}`}
          >
            <span className="text-[10px] font-bold opacity-90">RANK</span>
            <span className="text-4xl font-black leading-none">{rankInfo.rank}</span>
          </div>
          <div className="text-left">
            <div className="text-lg font-extrabold leading-tight">{rankInfo.title}</div>
            <div className="text-xs text-navy-200 mt-1">{rankInfo.scoreEstimate}</div>
            <div className="mt-1.5 text-sm font-bold text-white tabular-nums">
              正答率：{correctCount} / {totalCount}話（{accuracy}%）
            </div>
          </div>
        </div>

        {/* Final 3 Financial Gauges */}
        <div className="grid grid-cols-3 gap-2 pt-3 border-t border-navy-700/80">
          <div className="rounded-xl bg-navy-800/80 px-2 py-2.5">
            <div className="flex items-center justify-center gap-1 text-[11px] text-sky-200 font-medium">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>資産健全度</span>
            </div>
            <div className="text-xl font-extrabold text-white tabular-nums mt-0.5">
              {gauges.assetHealth}
            </div>
          </div>
          <div className="rounded-xl bg-navy-800/80 px-2 py-2.5">
            <div className="flex items-center justify-center gap-1 text-[11px] text-teal-200 font-medium">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>当期純利益</span>
            </div>
            <div className="text-xl font-extrabold text-white tabular-nums mt-0.5">
              {gauges.profit}
            </div>
          </div>
          <div className="rounded-xl bg-navy-800/80 px-2 py-2.5">
            <div className="flex items-center justify-center gap-1 text-[11px] text-amber-200 font-medium">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>監査リスク</span>
            </div>
            <div
              className={`text-xl font-extrabold tabular-nums mt-0.5 ${
                gauges.auditRisk >= 65
                  ? 'text-rose-300'
                  : gauges.auditRisk >= 40
                    ? 'text-amber-300'
                    : 'text-emerald-300'
              }`}
            >
              {gauges.auditRisk}
            </div>
          </div>
        </div>
      </section>

      {/* Sato Bucho's Review */}
      <section className="bg-white rounded-2xl border border-navy-100 shadow-sm p-4 flex items-start gap-3.5">
        <CharacterAvatar
          characterId="sato"
          character={sato}
          mood={rankInfo.satoMood}
          size="md"
        />
        <div className="min-w-0 flex-1">
          <div className="inline-block text-[11px] font-bold px-2 py-0.5 rounded-full bg-navy-100 text-navy-900 mb-1">
            佐藤 部長の総評
          </div>
          <p className="text-sm leading-relaxed text-navy-800 font-medium">
            {rankInfo.comment}
          </p>
        </div>
      </section>

      {/* Action Buttons */}
      <section className="space-y-2.5">
        {wrongScenarios.length > 0 && (
          <button
            type="button"
            onClick={onStartRevenge}
            className="w-full py-3.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 active:scale-[0.99] transition text-white font-bold text-base shadow-md flex items-center justify-center gap-2"
          >
            <Flame className="w-5 h-5" />
            <span>弱点リベンジモード（誤答 {wrongScenarios.length}話 に再挑戦）</span>
          </button>
        )}

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onOpenChapters}
            className="py-3 px-3 rounded-xl bg-white hover:bg-navy-50 text-navy-900 border-2 border-navy-200 font-bold text-sm flex items-center justify-center gap-1.5"
          >
            <BookOpen className="w-4 h-4" />
            <span>一覧で見返す</span>
          </button>
          <button
            type="button"
            onClick={onRestartAll}
            className="py-3 px-3 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-bold text-sm flex items-center justify-center gap-1.5"
          >
            <RotateCcw className="w-4 h-4" />
            <span>もう一度挑戦</span>
          </button>
        </div>
      </section>

      {/* Episode Breakdown */}
      <section className="bg-white rounded-2xl border border-navy-100 shadow-sm overflow-hidden">
        <div className="px-4 py-3 border-b border-navy-100 bg-navy-50/70">
          <h2 className="text-sm font-extrabold text-navy-900">全{totalCount}話の結果まとめ</h2>
        </div>
        <div className="divide-y divide-navy-100">
          {scenarios.map((scenario, idx) => {
            const isCorrect = Boolean(results[scenario.id]?.isCorrect);
            return (
              <button
                key={scenario.id}
                type="button"
                onClick={() => onSelectScenario(scenario.id)}
                className="w-full px-4 py-2.5 flex items-center justify-between gap-2.5 hover:bg-navy-50 transition text-left"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {isCorrect ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
                  )}
                  <span className="text-xs font-bold text-navy-500 tabular-nums shrink-0">
                    第{idx + 1}話
                  </span>
                  <span className="text-xs sm:text-sm font-semibold text-navy-900 truncate">
                    {scenario.title}
                  </span>
                </div>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                    isCorrect
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-rose-100 text-rose-700'
                  }`}
                >
                  {isCorrect ? '○' : '× 復習'}
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </main>
  );
}
