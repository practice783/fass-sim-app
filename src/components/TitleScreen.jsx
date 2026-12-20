import React from 'react';
import {
  Play,
  RotateCcw,
  BookOpen,
  Flame,
  Trash2,
  Layers,
} from 'lucide-react';
import CharacterAvatar from './CharacterAvatar.jsx';
import { CATEGORIES, CHARACTERS } from '../data/index.js';

export default function TitleScreen({
  totalCount,
  answeredCount,
  correctCount,
  wrongCount,
  unansweredCount,
  hasStarted,
  completedAll,
  onStartNew,
  onResume,
  onOpenChapters,
  onStartRevenge,
  onRequestReset,
}) {
  const charList = Object.values(CHARACTERS);
  const canResume = (hasStarted || answeredCount > 0) && unansweredCount > 0;
  const activeCategories = CATEGORIES.filter((c) => c.available);
  const upcomingCategories = CATEGORIES.filter((c) => !c.available);

  return (
    <div className="min-h-screen min-h-dvh flex flex-col">
      {/* Hero Band */}
      <div className="bg-navy-900 text-white pt-8 pb-10 px-5 shadow-md">
        <div className="max-w-lg mx-auto">
          <div className="text-xs font-semibold tracking-wider text-amber-300 mb-2">
            全分野統合タイムライン｜全{totalCount}話
          </div>
          <h1 className="text-2xl sm:text-[28px] font-extrabold leading-tight tracking-tight">
            FASS実務シミュレーション
          </h1>
          <p className="mt-2.5 text-sm text-navy-100 leading-relaxed">
            中堅企業の経理担当として、期首4月〜期末3月の1年間に発生する実務イベントを
            分野の垣根なく会話形式で判断するノベルADV学習アプリ。
          </p>

          {/* Unified Coverage Summary */}
          <div className="mt-5 rounded-xl bg-navy-800/80 border border-navy-700 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-1.5 font-bold text-white">
              <Layers className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              <span>
                統合収録：
                {activeCategories.map((c) => `${c.label}${c.count}話`).join(' ＋ ')}
              </span>
            </div>
            {upcomingCategories.length > 0 && (
              <span className="text-[11px] text-navy-300 font-medium">
                順次追加：{upcomingCategories.map((c) => c.label).join('・')}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 max-w-lg w-full mx-auto px-4 -mt-5 pb-10 space-y-4">
        {/* Progress & Actions Card */}
        <section className="bg-white rounded-2xl shadow-lg border border-navy-100 p-4 sm:p-5 space-y-3.5 animate-slideUp">
          {answeredCount > 0 && (
            <div className="rounded-xl bg-navy-50 border border-navy-100 px-3.5 py-2.5 flex items-center justify-between gap-3">
              <div>
                <div className="text-[11px] font-semibold text-navy-500">現在の進捗</div>
                <div className="text-sm font-bold text-navy-900 tabular-nums">
                  {answeredCount} / {totalCount}話 クリア（正解 {correctCount}話）
                </div>
              </div>
              {wrongCount > 0 && (
                <span className="px-2.5 py-1 rounded-full bg-rose-100 text-rose-700 text-xs font-bold tabular-nums shrink-0">
                  要復習 {wrongCount}
                </span>
              )}
            </div>
          )}

          {/* Primary CTA */}
          {canResume ? (
            <button
              type="button"
              onClick={onResume}
              className="w-full py-3.5 px-4 rounded-xl bg-navy-900 hover:bg-navy-800 active:scale-[0.99] transition text-white font-bold text-base shadow-md flex items-center justify-center gap-2"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>続きから再開する（未プレイ {unansweredCount}話）</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onStartNew}
              className="w-full py-3.5 px-4 rounded-xl bg-navy-900 hover:bg-navy-800 active:scale-[0.99] transition text-white font-bold text-base shadow-md flex items-center justify-center gap-2"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>
                {completedAll
                  ? `最初からもう一度プレイ（全${totalCount}話）`
                  : `4月から1年間をプレイ開始（全${totalCount}話）`}
              </span>
            </button>
          )}

          {/* Secondary CTAs */}
          <div className="grid grid-cols-1 gap-2.5">
            {wrongCount > 0 && (
              <button
                type="button"
                onClick={onStartRevenge}
                className="w-full py-3 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 active:scale-[0.99] transition text-white font-bold text-sm shadow-sm flex items-center justify-center gap-2"
              >
                <Flame className="w-4 h-4" />
                <span>弱点リベンジモード（誤答 {wrongCount}話）</span>
              </button>
            )}

            <button
              type="button"
              onClick={onOpenChapters}
              className="w-full py-3 px-4 rounded-xl bg-white hover:bg-navy-50 active:scale-[0.99] transition text-navy-900 border-2 border-navy-200 font-bold text-sm flex items-center justify-center gap-2"
            >
              <BookOpen className="w-4 h-4 text-navy-700" />
              <span>エピソード一覧（全{totalCount}話・時系列）</span>
            </button>

            {canResume && (
              <button
                type="button"
                onClick={onStartNew}
                className="w-full py-2.5 px-4 rounded-xl bg-navy-50 hover:bg-navy-100 active:scale-[0.99] transition text-navy-700 font-semibold text-xs flex items-center justify-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>第1話（4月）から全{totalCount}話を通しでやり直す</span>
              </button>
            )}
          </div>
        </section>

        {/* Cast Introduction */}
        <section className="bg-white rounded-2xl shadow-sm border border-navy-100 p-4 space-y-3">
          <h2 className="text-sm font-extrabold text-navy-900 flex items-center justify-between">
            <span>登場キャラクター</span>
            <span className="text-[11px] font-medium text-navy-500">表情差分つき</span>
          </h2>
          <div className="space-y-2.5">
            {charList.map((char) => (
              <div
                key={char.id}
                className="flex items-start gap-3 p-2.5 rounded-xl bg-slate-50 border border-slate-100"
              >
                <CharacterAvatar
                  characterId={char.id}
                  character={char}
                  mood={
                    char.id === 'tanaka'
                      ? 'hurry'
                      : char.id === 'takahashi'
                        ? 'serious'
                        : char.id === 'sato'
                          ? 'smile'
                          : 'normal'
                  }
                  size="sm"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-sm font-bold text-navy-900">{char.name}</span>
                    <span
                      className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                      style={{
                        backgroundColor: char.theme.badgeBg,
                        color: char.theme.badgeText,
                      }}
                    >
                      {char.role}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-navy-600 leading-relaxed">{char.bio}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Reset Data Link */}
        {answeredCount > 0 && (
          <div className="text-center pt-1">
            <button
              type="button"
              onClick={onRequestReset}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-navy-500 hover:text-rose-600 hover:bg-rose-50 transition"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>進行データをリセット</span>
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
