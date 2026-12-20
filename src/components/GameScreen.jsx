import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  FileText,
  ChevronRight,
  CheckCircle2,
  AlertOctagon,
  Lightbulb,
  MessageSquareText,
  X,
  Shuffle,
  ArrowRight,
  List,
} from 'lucide-react';
import CharacterAvatar from './CharacterAvatar.jsx';
import EvidenceModal from './EvidenceModal.jsx';
import { CHARACTERS } from '../data/index.js';
import { shuffleChoices } from '../utils/storage.js';

function ImpactBadges({ impact }) {
  if (!impact) return null;
  const items = [
    { key: 'assetHealth', label: '資産健全度', val: impact.assetHealth, inverse: false },
    { key: 'profit', label: '当期純利益', val: impact.profit, inverse: false },
    { key: 'auditRisk', label: '監査リスク', val: impact.auditRisk, inverse: true },
  ];

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {items.map((item) => {
        const good = item.inverse ? item.val < 0 : item.val > 0;
        const bad = item.inverse ? item.val > 0 : item.val < 0;
        const cls = good
          ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
          : bad
            ? 'bg-rose-100 text-rose-800 border-rose-200'
            : 'bg-slate-100 text-slate-600 border-slate-200';
        const formatted = item.val > 0 ? `+${item.val}` : `${item.val}`;
        return (
          <span
            key={item.key}
            className={`text-[11px] font-bold px-2 py-0.5 rounded-full border tabular-nums ${cls}`}
          >
            {item.label} {formatted}
          </span>
        );
      })}
    </div>
  );
}

export default function GameScreen({
  scenario,
  mode,
  isLastInQueue,
  onChoiceResolved,
  onAdvanceNext,
  onBackToChapters,
}) {
  const [phase, setPhase] = useState('intro'); // 'intro' | 'choice' | 'reaction' | 'summary'
  const [lineIdx, setLineIdx] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState(null);
  const [revealedChars, setRevealedChars] = useState(0);
  const [showEvidence, setShowEvidence] = useState(false);
  const [showLog, setShowLog] = useState(false);

  // Shuffle choices freshly each time a scenario starts (prevents rote memorization)
  const shuffledChoices = useMemo(
    () => shuffleChoices(scenario.choices),
    [scenario.id]
  );

  const correctChoice = useMemo(
    () => scenario.choices.find((c) => c.isCorrect),
    [scenario]
  );

  // Reset local ADV state whenever scenario changes
  useEffect(() => {
    setPhase('intro');
    setLineIdx(0);
    setSelectedChoice(null);
    setRevealedChars(0);
    setShowEvidence(false);
    setShowLog(false);
  }, [scenario.id]);

  const activeDialogues =
    phase === 'intro'
      ? scenario.introDialogues
      : phase === 'reaction' && selectedChoice
        ? selectedChoice.reactionDialogues
        : [];

  const currentLine =
    phase === 'intro' || phase === 'reaction'
      ? activeDialogues[lineIdx] || activeDialogues[activeDialogues.length - 1]
      : phase === 'choice'
        ? scenario.introDialogues[scenario.introDialogues.length - 1]
        : {
            speaker: 'sato',
            mood: selectedChoice?.isCorrect ? 'smile' : 'serious',
            text: '',
          };

  const fullText = currentLine?.text || '';
  const isTyping = (phase === 'intro' || phase === 'reaction') && revealedChars < fullText.length;

  // Typewriter reveal effect
  useEffect(() => {
    if (phase !== 'intro' && phase !== 'reaction') return undefined;
    setRevealedChars(0);
    const interval = setInterval(() => {
      setRevealedChars((prev) => {
        if (prev >= fullText.length) {
          clearInterval(interval);
          return prev;
        }
        return prev + 2;
      });
    }, 22);
    return () => clearInterval(interval);
  }, [phase, lineIdx, fullText]);

  const handleAdvanceDialogue = useCallback(() => {
    if (showEvidence || showLog) return;
    if (phase !== 'intro' && phase !== 'reaction') return;

    if (revealedChars < fullText.length) {
      setRevealedChars(fullText.length);
      return;
    }

    if (phase === 'intro') {
      if (lineIdx + 1 < scenario.introDialogues.length) {
        setLineIdx((prev) => prev + 1);
      } else {
        setPhase('choice');
      }
    } else if (phase === 'reaction') {
      if (selectedChoice && lineIdx + 1 < selectedChoice.reactionDialogues.length) {
        setLineIdx((prev) => prev + 1);
      } else {
        setPhase('summary');
      }
    }
  }, [phase, lineIdx, revealedChars, fullText.length, scenario, selectedChoice, showEvidence, showLog]);

  // Keyboard support (Enter / Space advances dialogue)
  useEffect(() => {
    const onKeyDown = (e) => {
      if (showEvidence || showLog) return;
      if ((phase === 'intro' || phase === 'reaction') && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        handleAdvanceDialogue();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, handleAdvanceDialogue, showEvidence, showLog]);

  const handleSelectChoice = (choice) => {
    setSelectedChoice(choice);
    setLineIdx(0);
    setPhase('reaction');
    onChoiceResolved(scenario.id, choice);
  };

  // Build dialogue history for log drawer
  const dialogueLog = useMemo(() => {
    const logs = [];
    if (phase === 'intro') {
      logs.push(...scenario.introDialogues.slice(0, lineIdx + 1));
    } else {
      logs.push(...scenario.introDialogues);
      if (selectedChoice) {
        logs.push({ speaker: 'player', mood: 'normal', text: `【あなたの返答】${selectedChoice.text}` });
        if (phase === 'reaction') {
          logs.push(...selectedChoice.reactionDialogues.slice(0, lineIdx + 1));
        } else if (phase === 'summary') {
          logs.push(...selectedChoice.reactionDialogues);
        }
      }
    }
    return logs;
  }, [phase, lineIdx, scenario.introDialogues, selectedChoice]);

  const speaker = CHARACTERS[currentLine?.speaker] || CHARACTERS.sato;
  const moodLabel = speaker.moodLabels?.[currentLine?.mood] || '通常';
  const displayedText =
    phase === 'intro' || phase === 'reaction' ? fullText.slice(0, revealedChars) : fullText;

  const nextButtonLabel =
    mode === 'chapter'
      ? 'エピソード一覧へ戻る'
      : isLastInQueue
        ? mode === 'revenge'
          ? 'リベンジ結果を確認する'
          : '1年間の結果を見る'
        : mode === 'revenge'
          ? '次の弱点エピソードへ進む'
          : '次の月へ進む';

  return (
    <main className="flex-1 max-w-lg w-full mx-auto px-3.5 pt-3 pb-6 flex flex-col gap-3">
      {/* Episode Meta & Action Row */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5 mb-1">
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-navy-900 text-white">
              {scenario.month}
            </span>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-navy-100 text-navy-800">
              {scenario.subCategory || '資産'}
            </span>
            {mode === 'revenge' && (
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-rose-600 text-white">
                弱点リベンジ
              </span>
            )}
          </div>
          <h1 className="text-base sm:text-lg font-extrabold text-navy-900 leading-snug">
            {scenario.title}
          </h1>
        </div>
      </div>

      {/* Action Utility Row: Evidence + Log */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setShowEvidence(true)}
          className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold border shadow-sm active:scale-[0.99] transition ${
            phase === 'choice'
              ? 'bg-amber-50 border-amber-400 text-amber-900 hover:bg-amber-100 animate-pulseSoft'
              : 'bg-white border-navy-200 text-navy-900 hover:bg-navy-50'
          }`}
        >
          <FileText className={`w-4 h-4 shrink-0 ${phase === 'choice' ? 'text-amber-600' : 'text-navy-700'}`} />
          <span>関連資料を確認する</span>
        </button>

        <button
          type="button"
          onClick={() => setShowLog(true)}
          className="inline-flex items-center justify-center gap-1 py-2.5 px-3 rounded-xl text-xs font-bold bg-white border border-navy-200 text-navy-700 hover:bg-navy-50 active:scale-[0.99] transition shrink-0"
          aria-label="会話ログを表示"
        >
          <MessageSquareText className="w-4 h-4" />
          <span>ログ</span>
        </button>
      </div>

      {/* ADV Character Stage */}
      <section className="stage-backdrop rounded-2xl border border-navy-200/80 shadow-sm px-4 pt-4 pb-3.5 relative overflow-hidden">
        {/* Reaction status banner */}
        {(phase === 'reaction' || phase === 'summary') && selectedChoice && (
          <div
            className={`mb-3 px-3 py-2 rounded-xl border flex flex-wrap items-center justify-between gap-2 animate-popIn ${
              selectedChoice.isCorrect
                ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                : 'bg-rose-50 border-rose-300 text-rose-900'
            }`}
          >
            <div className="flex items-center gap-1.5 text-xs sm:text-sm font-extrabold">
              {selectedChoice.isCorrect ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>正解！ナイス判断</span>
                </>
              ) : (
                <>
                  <AlertOctagon className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>実務リスク発生！失敗イベント</span>
                </>
              )}
            </div>
            <ImpactBadges impact={selectedChoice.impact} />
          </div>
        )}

        {/* Character Display */}
        <div className="flex items-center gap-3.5 sm:gap-4 justify-center">
          <CharacterAvatar
            characterId={speaker.id}
            character={speaker}
            mood={currentLine?.mood || 'normal'}
            size="lg"
            key={`${speaker.id}-${currentLine?.mood || 'normal'}`}
            className="animate-popIn"
          />
          <div className="min-w-0 flex-1 max-w-[230px]">
            <div
              className="inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full mb-1"
              style={{
                backgroundColor: speaker.theme.badgeBg,
                color: speaker.theme.badgeText,
              }}
            >
              {speaker.role}
            </div>
            <div className="text-xl font-extrabold text-navy-900 leading-tight">
              {speaker.name}
            </div>
            <div className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-navy-600 bg-white/80 border border-navy-100 rounded-md px-2 py-0.5">
              <span>表情：</span>
              <span className="text-navy-900">{moodLabel}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Lower Panel */}
      {(phase === 'intro' || phase === 'reaction') && (
        <section
          onClick={handleAdvanceDialogue}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleAdvanceDialogue();
            }
          }}
          className="bg-white rounded-2xl border-2 border-navy-900/15 shadow-md p-4 sm:p-5 min-h-[156px] flex flex-col justify-between cursor-pointer select-none active:bg-navy-50/60 transition"
        >
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <span
                className="text-xs font-extrabold px-2.5 py-0.5 rounded-md"
                style={{
                  backgroundColor: speaker.theme.badgeBg,
                  color: speaker.theme.badgeText,
                }}
              >
                {speaker.name}
              </span>
              <span className="text-[11px] font-semibold text-navy-400 tabular-nums">
                {phase === 'intro' ? '導入会話' : 'リアクション'} {lineIdx + 1} /{' '}
                {activeDialogues.length}
              </span>
            </div>
            <p className="text-[15px] sm:text-base leading-relaxed font-medium text-navy-900 whitespace-pre-wrap">
              {displayedText}
            </p>
          </div>

          <div className="mt-4 flex items-center justify-end gap-1 text-xs font-bold text-navy-600">
            <span>
              {isTyping
                ? 'タップで全文表示'
                : phase === 'intro' && lineIdx + 1 === scenario.introDialogues.length
                  ? 'タップで返答を選択'
                  : phase === 'reaction' &&
                      selectedChoice &&
                      lineIdx + 1 === selectedChoice.reactionDialogues.length
                    ? 'タップでFASS実務メモへ'
                    : 'タップで次へ'}
            </span>
            <ChevronRight className="w-4 h-4 dialogue-caret text-navy-700" />
          </div>
        </section>
      )}

      {/* Choice Phase */}
      {phase === 'choice' && (
        <section className="space-y-2.5 animate-slideUp">
          <div className="bg-navy-900 text-white rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-bold flex items-start justify-between gap-2 shadow-sm">
            <span className="leading-snug">{scenario.prompt}</span>
            <span
              className="inline-flex items-center gap-1 text-[10px] font-medium text-navy-200 bg-navy-800 px-2 py-0.5 rounded-md shrink-0"
              title="丸暗記防止のため選択肢を毎回シャッフルしています"
            >
              <Shuffle className="w-3 h-3" />
              順ランダム
            </span>
          </div>

          <div className="space-y-2.5">
            {shuffledChoices.map((choice, idx) => (
              <button
                key={`${scenario.id}-${choice.originalIndex}`}
                type="button"
                onClick={() => handleSelectChoice(choice)}
                className="w-full text-left bg-white hover:bg-navy-50 active:scale-[0.99] transition rounded-2xl border-2 border-navy-200 hover:border-navy-700 shadow-sm px-4 py-3.5 flex items-start gap-3"
              >
                <span className="w-6 h-6 rounded-full bg-navy-100 text-navy-800 text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                  {idx + 1}
                </span>
                <span className="text-[14.5px] sm:text-[15px] leading-relaxed font-semibold text-navy-900">
                  {choice.text}
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Summary Phase: FASS Practical Memo */}
      {phase === 'summary' && selectedChoice && (
        <section className="space-y-3 animate-slideUp">
          <div className="bg-white rounded-2xl border-2 border-navy-900/20 shadow-md overflow-hidden">
            <div className="bg-navy-900 text-white px-4 py-2.5 flex items-center gap-2">
              <Lightbulb className="w-4 h-4 text-amber-300 shrink-0" />
              <h2 className="text-sm font-extrabold">FASS実務メモ（頻出ポイント）</h2>
            </div>
            <div className="p-4 space-y-3">
              <p className="text-[14.5px] sm:text-[15px] leading-relaxed font-medium text-navy-900">
                {scenario.fassPoint}
              </p>

              {!selectedChoice.isCorrect && correctChoice && (
                <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5">
                  <div className="text-[11px] font-extrabold text-emerald-800 mb-1">
                    本来の正しい実務判断
                  </div>
                  <p className="text-xs sm:text-[13px] leading-relaxed font-semibold text-emerald-950">
                    {correctChoice.text}
                  </p>
                </div>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onAdvanceNext}
            className="w-full py-3.5 px-4 rounded-xl bg-navy-900 hover:bg-navy-800 active:scale-[0.99] transition text-white font-bold text-base shadow-md flex items-center justify-center gap-2"
          >
            <span>{nextButtonLabel}</span>
            <ArrowRight className="w-5 h-5" />
          </button>

          {mode !== 'chapter' && (
            <button
              type="button"
              onClick={onBackToChapters}
              className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-navy-50 text-navy-700 border border-navy-200 font-semibold text-xs flex items-center justify-center gap-1.5"
            >
              <List className="w-3.5 h-3.5" />
              <span>エピソード一覧を見る</span>
            </button>
          )}
        </section>
      )}

      {/* Evidence Modal */}
      {showEvidence && (
        <EvidenceModal evidence={scenario.evidence} onClose={() => setShowEvidence(false)} />
      )}

      {/* Dialogue Log Modal */}
      {showLog && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-navy-950/60 backdrop-blur-[2px] p-0 sm:p-4 animate-fadeIn"
          onClick={() => setShowLog(false)}
          role="dialog"
          aria-modal="true"
          aria-label="会話ログ"
        >
          <div
            className="w-full max-w-md max-h-[80vh] bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl overflow-hidden flex flex-col animate-slideUp"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-navy-900 text-white px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold">
                <MessageSquareText className="w-4 h-4 text-sky-300" />
                <span>会話ログ（{scenario.month}）</span>
              </div>
              <button
                type="button"
                onClick={() => setShowLog(false)}
                className="p-1 rounded-lg hover:bg-navy-700 transition"
                aria-label="ログを閉じる"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 overflow-y-auto space-y-2.5 bg-slate-50">
              {dialogueLog.map((entry, idx) => {
                if (entry.speaker === 'player') {
                  return (
                    <div
                      key={idx}
                      className="rounded-xl bg-navy-900 text-white px-3.5 py-2.5 text-xs sm:text-sm font-semibold leading-relaxed"
                    >
                      {entry.text}
                    </div>
                  );
                }
                const char = CHARACTERS[entry.speaker] || CHARACTERS.sato;
                return (
                  <div
                    key={idx}
                    className="rounded-xl bg-white border border-navy-100 px-3.5 py-2.5 shadow-sm"
                  >
                    <div
                      className="inline-block text-[10px] font-bold px-2 py-0.5 rounded-full mb-1"
                      style={{
                        backgroundColor: char.theme.badgeBg,
                        color: char.theme.badgeText,
                      }}
                    >
                      {char.name}
                    </div>
                    <p className="text-xs sm:text-sm text-navy-900 leading-relaxed">
                      {entry.text}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
