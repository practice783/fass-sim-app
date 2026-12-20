import React from 'react';
import { Home, List, AlertTriangle, ShieldCheck, TrendingUp } from 'lucide-react';

function GaugeItem({ icon: Icon, label, value, delta, barClass, valueClass, warning }) {
  const deltaText =
    typeof delta === 'number' && delta !== 0 ? (delta > 0 ? `+${delta}` : `${delta}`) : null;

  const isPositiveDelta = warning ? delta < 0 : delta > 0;

  return (
    <div className="min-w-0">
      <div className="flex items-center justify-between gap-1 mb-1">
        <span className="flex items-center gap-1 text-[11px] font-medium text-navy-100 truncate">
          <Icon className="w-3 h-3 shrink-0" />
          <span className="truncate">{label}</span>
        </span>
        <div className="flex items-center gap-1 shrink-0">
          {deltaText && (
            <span
              className={`text-[10px] font-bold px-1 py-0.2 rounded tabular-nums animate-popIn ${
                isPositiveDelta ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'
              }`}
            >
              {deltaText}
            </span>
          )}
          <span className={`text-xs font-bold tabular-nums ${valueClass}`}>{value}</span>
        </div>
      </div>
      <div className="h-2 rounded-full bg-navy-800/90 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ease-out ${barClass}`}
          style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
        />
      </div>
    </div>
  );
}

export default function HeaderStatus({
  statusLabel,
  gauges,
  lastDelta,
  onGoTitle,
  onGoChapters,
  showGauges = true,
}) {
  const riskLevel =
    gauges.auditRisk >= 65 ? 'danger' : gauges.auditRisk >= 40 ? 'warn' : 'safe';

  const riskBarClass =
    riskLevel === 'danger'
      ? 'bg-rose-500'
      : riskLevel === 'warn'
        ? 'bg-amber-400'
        : 'bg-emerald-400';

  const riskValueClass =
    riskLevel === 'danger'
      ? 'text-rose-300'
      : riskLevel === 'warn'
        ? 'text-amber-300'
        : 'text-emerald-300';

  return (
    <header className="sticky top-0 z-30 bg-navy-900 text-white shadow-md">
      <div className="max-w-lg mx-auto px-3.5 pt-2.5 pb-2.5">
        {/* Top row: Navigation + Current month/progress */}
        <div className="flex items-center justify-between gap-2 mb-2">
          <button
            type="button"
            onClick={onGoTitle}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-navy-800 hover:bg-navy-700 active:scale-95 transition text-xs font-medium text-navy-100 shrink-0"
            aria-label="タイトルへ戻る"
          >
            <Home className="w-3.5 h-3.5" />
            <span>ホーム</span>
          </button>

          <div className="text-xs font-bold tracking-wide text-center text-white truncate px-1">
            {statusLabel}
          </div>

          <button
            type="button"
            onClick={onGoChapters}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-navy-800 hover:bg-navy-700 active:scale-95 transition text-xs font-medium text-navy-100 shrink-0"
            aria-label="エピソード一覧"
          >
            <List className="w-3.5 h-3.5" />
            <span>一覧</span>
          </button>
        </div>

        {/* Bottom row: 3 Real-time Financial Gauges */}
        {showGauges && (
          <div className="grid grid-cols-3 gap-2.5 pt-1.5 border-t border-navy-700/80">
            <GaugeItem
              icon={ShieldCheck}
              label="資産健全度"
              value={gauges.assetHealth}
              delta={lastDelta?.assetHealth}
              barClass="bg-sky-400"
              valueClass="text-sky-200"
              warning={false}
            />
            <GaugeItem
              icon={TrendingUp}
              label="当期純利益"
              value={gauges.profit}
              delta={lastDelta?.profit}
              barClass="bg-teal-400"
              valueClass="text-teal-200"
              warning={false}
            />
            <GaugeItem
              icon={AlertTriangle}
              label="監査リスク"
              value={gauges.auditRisk}
              delta={lastDelta?.auditRisk}
              barClass={riskBarClass}
              valueClass={riskValueClass}
              warning={true}
            />
          </div>
        )}

        {showGauges && riskLevel === 'danger' && (
          <div className="mt-2 px-2.5 py-1 rounded-md bg-rose-900/80 border border-rose-500/60 text-[11px] font-semibold text-rose-100 flex items-center justify-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 text-rose-300 shrink-0" />
            <span>監査リスク警告：処理ミスが増えています。資料確認を徹底しましょう</span>
          </div>
        )}
      </div>
    </header>
  );
}
