import { AlertTriangle, CheckCircle2, RotateCcw, Wand2 } from 'lucide-react';
import { getBarrierCounts, getScoreVerdict } from '../data/presets';
import type { AuditReport } from '../types/audit';

interface ScorePanelProps {
  report: AuditReport;
  liveScore: number;
  fixedIds: Set<string>;
  onApplyAll: () => void;
  onReset: () => void;
}

export function ScorePanel({
  report,
  liveScore,
  fixedIds,
  onApplyAll,
  onReset,
}: ScorePanelProps) {
  const verdict = getScoreVerdict(liveScore);
  const counts = getBarrierCounts(report, fixedIds);
  const allFixed = fixedIds.size === report.issues.length;
  const remaining = report.issues.length - fixedIds.size;

  const toneStyles =
    verdict.tone === 'pass'
      ? {
          text: 'text-emerald-800',
          bar: 'bg-emerald-600',
          badgeBg: 'bg-emerald-50 border-emerald-200 text-emerald-900',
        }
      : verdict.tone === 'warn'
        ? {
            text: 'text-amber-900',
            bar: 'bg-[#F59E0B]',
            badgeBg: 'bg-amber-50 border-amber-300 text-amber-900',
          }
        : {
            text: 'text-rose-800',
            bar: 'bg-rose-600',
            badgeBg: 'bg-rose-50 border-rose-200 text-rose-900',
          };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-slate-600">
            Accessibility &amp; Empathy Score
          </p>
          <div className="mt-1.5 flex flex-wrap items-baseline gap-3">
            <span className="font-display text-4xl font-extrabold tabular-nums tracking-tight text-[#1E1B4B] sm:text-5xl">
              {liveScore}
              <span className="text-2xl font-bold text-slate-400"> / 100</span>
            </span>

            <span
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-bold ${toneStyles.badgeBg}`}
            >
              {verdict.tone === 'pass' ? (
                <CheckCircle2 aria-hidden="true" className="h-3.5 w-3.5" />
              ) : (
                <AlertTriangle aria-hidden="true" className="h-3.5 w-3.5" />
              )}
              {verdict.label}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {!allFixed && (
            <button
              type="button"
              onClick={onApplyAll}
              className="whitespace-nowrap shrink-0 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#7C3AED] px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-[#6D28D9] cursor-pointer"
            >
              <Wand2 aria-hidden="true" className="h-4 w-4" />
              <span>Apply All ({remaining})</span>
            </button>
          )}
          {fixedIds.size > 0 && (
            <button
              type="button"
              onClick={onReset}
              className="whitespace-nowrap shrink-0 inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-bold text-[#1E1B4B] transition-colors hover:bg-slate-50 cursor-pointer"
            >
              <RotateCcw aria-hidden="true" className="h-4 w-4" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Progress Track */}
      <div
        role="progressbar"
        aria-valuenow={liveScore}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Accessibility score"
        className="mt-5 h-3 w-full overflow-hidden rounded-full bg-slate-100"
      >
        <div
          className={`h-full rounded-full transition-all duration-300 ${toneStyles.bar}`}
          style={{ width: `${liveScore}%` }}
        />
      </div>

      {/* Exact unboxed barrier counts with typographic separators */}
      <div className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm font-medium text-slate-700 tabular-nums">
        <span>
          <strong className="text-[#1E1B4B]">{counts.screenReader}</strong>{' '}
          {counts.screenReader === 1 ? 'Screen-Reader Barrier' : 'Screen-Reader Barriers'}
        </span>
        <span aria-hidden="true" className="text-slate-300">
          ·
        </span>
        <span>
          <strong className="text-[#1E1B4B]">{counts.contrast}</strong>{' '}
          {counts.contrast === 1 ? 'Contrast Fail' : 'Contrast Fails'}
        </span>
        <span aria-hidden="true" className="text-slate-300">
          ·
        </span>
        <span>
          <strong className="text-[#1E1B4B]">{counts.cognitive}</strong>{' '}
          {counts.cognitive === 1
            ? 'Cognitive Complexity Warning'
            : 'Cognitive Complexity Warnings'}
        </span>
      </div>
    </div>
  );
}
