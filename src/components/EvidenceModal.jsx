import React, { useEffect } from 'react';
import { FileText, X } from 'lucide-react';

export default function EvidenceModal({ evidence, onClose }) {
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  if (!evidence) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/60 backdrop-blur-[2px] animate-fadeIn"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="evidence-modal-title"
    >
      <div
        className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-navy-200 overflow-hidden animate-popIn"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Document Header */}
        <div className="bg-navy-900 text-white px-4 py-3.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="p-1.5 rounded-lg bg-navy-700 shrink-0">
              <FileText className="w-4 h-4 text-amber-300" />
            </span>
            <div className="min-w-0">
              <div className="text-[11px] font-medium text-navy-200">関連資料（証憑・台帳）</div>
              <h2 id="evidence-modal-title" className="text-sm font-bold truncate">
                {evidence.documentTitle}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-navy-700 transition text-navy-200 hover:text-white shrink-0"
            aria-label="資料を閉じる"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Ledger Rows */}
        <div className="p-4 space-y-2.5 bg-slate-50/70">
          <div className="rounded-xl border border-navy-200 bg-white divide-y divide-navy-100 overflow-hidden">
            {evidence.items.map((item, idx) => (
              <div
                key={`${item.label}-${idx}`}
                className="px-3.5 py-3 flex items-start justify-between gap-3"
              >
                <span className="text-xs font-semibold text-navy-600 shrink-0">{item.label}</span>
                <span className="text-sm font-bold text-navy-900 text-right tabular-nums">
                  {item.value}
                </span>
              </div>
            ))}
          </div>

          <p className="text-[11px] text-navy-500 text-center pt-1">
            契約条件・金額・日付・状態を手がかりに、正しい会計判断を選びましょう。
          </p>
        </div>

        {/* Footer */}
        <div className="px-4 py-3 bg-white border-t border-navy-100">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 active:scale-[0.99] transition text-white text-sm font-bold"
          >
            会話に戻る
          </button>
        </div>
      </div>
    </div>
  );
}
