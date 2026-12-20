import React, { useState, useMemo, useEffect } from 'react';
import { Trash2, X } from 'lucide-react';
import { ALL_SCENARIOS, getScenarioById } from './data/index.js';
import {
  loadProgress,
  saveProgress,
  resetProgress,
  computeGaugesFromResults,
} from './utils/storage.js';
import HeaderStatus from './components/HeaderStatus.jsx';
import TitleScreen from './components/TitleScreen.jsx';
import GameScreen from './components/GameScreen.jsx';
import ChapterListScreen from './components/ChapterListScreen.jsx';
import ResultScreen from './components/ResultScreen.jsx';

export default function App() {
  const [progress, setProgress] = useState(() => loadProgress());
  const [view, setView] = useState('title'); // 'title' | 'game' | 'chapters' | 'result'
  const [mode, setMode] = useState('story'); // 'story' | 'chapter' | 'revenge'
  const [queue, setQueue] = useState([]); // array of scenario IDs
  const [queuePos, setQueuePos] = useState(0);
  const [lastDelta, setLastDelta] = useState(null);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const scenarios = ALL_SCENARIOS;

  const gauges = useMemo(
    () => computeGaugesFromResults(progress.results, scenarios),
    [progress.results, scenarios]
  );

  const answeredCount = useMemo(
    () => scenarios.filter((s) => Boolean(progress.results[s.id])).length,
    [progress.results, scenarios]
  );
  const correctCount = useMemo(
    () => scenarios.filter((s) => progress.results[s.id]?.isCorrect).length,
    [progress.results, scenarios]
  );
  const wrongIds = useMemo(
    () =>
      scenarios
        .filter((s) => progress.results[s.id] && !progress.results[s.id].isCorrect)
        .map((s) => s.id),
    [progress.results, scenarios]
  );

  const unansweredIds = useMemo(
    () => scenarios.filter((s) => !progress.results[s.id]).map((s) => s.id),
    [progress.results, scenarios]
  );
  const completedAll = answeredCount >= scenarios.length && scenarios.length > 0;

  // Clear gauge delta indicator shortly after answering
  useEffect(() => {
    if (!lastDelta) return undefined;
    const timer = setTimeout(() => setLastDelta(null), 2600);
    return () => clearTimeout(timer);
  }, [lastDelta]);

  const activeScenario = useMemo(() => {
    const id = queue[queuePos];
    return id ? getScenarioById(id) : null;
  }, [queue, queuePos]);

  const persist = (next) => {
    setProgress(next);
    saveProgress(next);
  };

  const handleStartNew = () => {
    const fresh = {
      version: 1,
      currentIndex: 0,
      results: {},
      hasStarted: true,
      completedAll: false,
    };
    persist(fresh);
    setMode('story');
    setQueue(scenarios.map((s) => s.id));
    setQueuePos(0);
    setLastDelta(null);
    setView('game');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResume = () => {
    if (unansweredIds.length > 0) {
      setMode('story');
      setQueue(unansweredIds);
      setQueuePos(0);
      setLastDelta(null);
      setView('game');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setMode('story');
    setQueue(scenarios.map((s) => s.id));
    setQueuePos(0);
    setLastDelta(null);
    setView('game');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartRevenge = () => {
    if (wrongIds.length === 0) return;
    setMode('revenge');
    setQueue(wrongIds);
    setQueuePos(0);
    setLastDelta(null);
    setView('game');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectScenario = (scenarioId) => {
    setMode('chapter');
    setQueue([scenarioId]);
    setQueuePos(0);
    setLastDelta(null);
    setView('game');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleChoiceResolved = (scenarioId, choice) => {
    const prevRecord = progress.results[scenarioId];
    const nextResults = {
      ...progress.results,
      [scenarioId]: {
        isCorrect: Boolean(choice.isCorrect),
        impact: choice.impact,
        attempts: (prevRecord?.attempts || 0) + 1,
        answeredAt: new Date().toISOString(),
      },
    };

    const nextAnswered = scenarios.filter((s) => Boolean(nextResults[s.id])).length;
    const scenarioIdx = scenarios.findIndex((s) => s.id === scenarioId);
    const nextCurrentIndex =
      scenarioIdx >= 0 ? Math.min(scenarioIdx + 1, scenarios.length - 1) : progress.currentIndex;

    const updated = {
      ...progress,
      hasStarted: true,
      results: nextResults,
      currentIndex: nextCurrentIndex,
      completedAll: nextAnswered >= scenarios.length,
    };

    setLastDelta(choice.impact);
    persist(updated);
  };

  const handleAdvanceNext = () => {
    setLastDelta(null);
    if (mode === 'chapter') {
      setView('chapters');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (queuePos + 1 < queue.length) {
      setQueuePos((prev) => prev + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setView('result');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleConfirmReset = () => {
    const empty = resetProgress();
    setProgress(empty);
    setQueue([]);
    setQueuePos(0);
    setLastDelta(null);
    setShowResetConfirm(false);
    setView('title');
  };

  // Header status text
  let statusLabel = 'FASS実務シミュレーション';
  if (view === 'chapters') {
    statusLabel = `エピソード一覧（全${scenarios.length}話）`;
  } else if (view === 'result') {
    statusLabel = `最終リザルト（全${scenarios.length}話）`;
  } else if (view === 'game' && activeScenario) {
    const timelineIdx = scenarios.findIndex((s) => s.id === activeScenario.id);
    if (mode === 'revenge') {
      statusLabel = `${activeScenario.month}｜リベンジ ${queuePos + 1} / ${queue.length}話`;
    } else {
      statusLabel = `${activeScenario.month}｜第${timelineIdx + 1}話 / 全${scenarios.length}話`;
    }
  }

  return (
    <div className="min-h-screen min-h-dvh flex flex-col">
      {view !== 'title' && (
        <HeaderStatus
          statusLabel={statusLabel}
          gauges={gauges}
          lastDelta={lastDelta}
          showGauges={true}
          onGoTitle={() => setView('title')}
          onGoChapters={() => setView('chapters')}
        />
      )}

      {view === 'title' && (
        <TitleScreen
          totalCount={scenarios.length}
          answeredCount={answeredCount}
          correctCount={correctCount}
          wrongCount={wrongIds.length}
          unansweredCount={unansweredIds.length}
          hasStarted={progress.hasStarted}
          completedAll={completedAll}
          onStartNew={handleStartNew}
          onResume={handleResume}
          onOpenChapters={() => setView('chapters')}
          onStartRevenge={handleStartRevenge}
          onRequestReset={() => setShowResetConfirm(true)}
        />
      )}

      {view === 'game' && activeScenario && (
        <GameScreen
          scenario={activeScenario}
          mode={mode}
          isLastInQueue={queuePos + 1 >= queue.length}
          onChoiceResolved={handleChoiceResolved}
          onAdvanceNext={handleAdvanceNext}
          onBackToChapters={() => setView('chapters')}
        />
      )}

      {view === 'chapters' && (
        <ChapterListScreen
          scenarios={scenarios}
          results={progress.results}
          onSelectScenario={handleSelectScenario}
          onStartRevenge={handleStartRevenge}
          onOpenResult={() => setView('result')}
        />
      )}

      {view === 'result' && (
        <ResultScreen
          scenarios={scenarios}
          results={progress.results}
          gauges={gauges}
          onStartRevenge={handleStartRevenge}
          onOpenChapters={() => setView('chapters')}
          onRestartAll={handleStartNew}
          onSelectScenario={handleSelectScenario}
        />
      )}

      {/* Custom In-App Reset Confirmation Modal */}
      {showResetConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/60 backdrop-blur-[2px] animate-fadeIn"
          onClick={() => setShowResetConfirm(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-dialog-title"
        >
          <div
            className="w-full max-w-sm bg-white rounded-2xl shadow-2xl border border-navy-200 overflow-hidden animate-popIn"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 bg-rose-600 text-white flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-sm">
                <Trash2 className="w-4 h-4" />
                <span id="reset-dialog-title">進行データのリセット</span>
              </div>
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="p-1 rounded-lg hover:bg-rose-500 transition"
                aria-label="キャンセル"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 space-y-4">
              <p className="text-sm text-navy-800 leading-relaxed">
                保存されているクリア履歴・財務ゲージ・正答データをすべて削除し、初期状態に戻しますか？
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowResetConfirm(false)}
                  className="py-2.5 rounded-xl bg-navy-50 hover:bg-navy-100 text-navy-800 font-bold text-sm transition"
                >
                  キャンセル
                </button>
                <button
                  type="button"
                  onClick={handleConfirmReset}
                  className="py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-sm transition"
                >
                  リセットする
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
