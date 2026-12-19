import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  RefreshCw,
  Undo2,
  Wand2,
} from 'lucide-react';
import { useState } from 'react';
import type { AuditIssue } from '../types/audit';

interface IssueFixerCardProps {
  issue: AuditIssue;
  isFixed: boolean;
  onToggleFix: (issueId: string) => void;
  onRegenerateWithAI: (issue: AuditIssue) => Promise<void>;
  isRegenerating: boolean;
}

const CATEGORY_LABEL: Record<AuditIssue['category'], string> = {
  'screen-reader': 'Screen-Reader Barrier',
  contrast: 'Contrast & Color Fail',
  cognitive: 'Cognitive / Touch Barrier',
};

export function IssueFixerCard({
  issue,
  isFixed,
  onToggleFix,
  onRegenerateWithAI,
  isRegenerating,
}: IssueFixerCardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(issue.htmlSnippet);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <article
      className={`rounded-2xl border p-5 transition-colors ${
        isFixed
          ? 'border-emerald-300 bg-emerald-50/40'
          : 'border-slate-200 bg-white'
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-slate-600">
            <span>{CATEGORY_LABEL[issue.category]}</span>
            <span aria-hidden="true">·</span>
            <span>{issue.wcagCriterion}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums font-bold text-[#6D28D9]">
              +{issue.scoreImpact} pts
            </span>
          </div>
          <h3 className="font-display mt-1.5 text-lg font-bold text-[#1E1B4B]">
            {issue.title}
          </h3>
        </div>

        <span
          className={`whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-bold ${
            isFixed
              ? 'border-emerald-300 bg-emerald-100 text-emerald-900'
              : 'border-rose-200 bg-rose-50 text-rose-800'
          }`}
        >
          {isFixed ? (
            <>
              <CheckCircle2 aria-hidden="true" className="h-3.5 w-3.5" />
              <span>WCAG Pass</span>
            </>
          ) : (
            <>
              <AlertCircle aria-hidden="true" className="h-3.5 w-3.5" />
              <span>WCAG Fail</span>
            </>
          )}
        </span>
      </div>

      <p className="mt-2 text-sm leading-relaxed text-slate-700">
        {issue.plainDescription}
      </p>

      {/* Before vs After comparison */}
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
          <p className="text-xs font-bold text-rose-800">Before</p>
          <p className="mt-1 text-sm leading-snug text-slate-700">
            {issue.beforeLabel}
          </p>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3">
          <p className="text-xs font-bold text-emerald-900">After AI Fix</p>
          <p className="mt-1 text-sm leading-snug text-[#1E1B4B]">
            {issue.afterLabel}
          </p>
        </div>
      </div>

      {/* Copyable semantic HTML snippet */}
      <div className="mt-4 overflow-hidden rounded-xl border border-slate-800 bg-[#1E1B4B]">
        <div className="flex items-center justify-between border-b border-indigo-900/80 px-3.5 py-2 text-xs text-indigo-100">
          <span className="font-mono">Suggested HTML / ARIA</span>
          <button
            type="button"
            onClick={handleCopy}
            className="whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-bold text-white transition-colors hover:bg-indigo-800 cursor-pointer"
          >
            {copied ? (
              <>
                <Check aria-hidden="true" className="h-3.5 w-3.5 text-emerald-300" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy aria-hidden="true" className="h-3.5 w-3.5" />
                <span>Copy HTML</span>
              </>
            )}
          </button>
        </div>
        <pre className="overflow-x-auto p-3.5 font-mono text-xs leading-relaxed text-indigo-50">
          <code>{issue.htmlSnippet}</code>
        </pre>
      </div>

      {/* Action buttons */}
      <div className="mt-4 flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => onToggleFix(issue.id)}
          className={`whitespace-nowrap shrink-0 inline-flex min-h-[44px] items-center gap-2 rounded-lg px-4 py-2 text-sm font-bold transition-colors cursor-pointer ${
            isFixed
              ? 'border border-slate-300 bg-white text-[#1E1B4B] hover:bg-slate-50'
              : 'bg-[#7C3AED] text-white hover:bg-[#6D28D9]'
          }`}
        >
          {isFixed ? (
            <>
              <Undo2 aria-hidden="true" className="h-4 w-4" />
              <span>Undo Fix</span>
            </>
          ) : (
            <>
              <Wand2 aria-hidden="true" className="h-4 w-4" />
              <span>Apply AI Fix</span>
            </>
          )}
        </button>

        <button
          type="button"
          disabled={isRegenerating}
          onClick={() => onRegenerateWithAI(issue)}
          className="whitespace-nowrap shrink-0 inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-[#1E1B4B] transition-colors hover:border-[#7C3AED] hover:bg-[#F5F3FF] disabled:opacity-60 cursor-pointer"
        >
          {isRegenerating ? (
            <>
              <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
              <span>Refining...</span>
            </>
          ) : (
            <>
              <RefreshCw aria-hidden="true" className="h-4 w-4" />
              <span>Regenerate with AI</span>
            </>
          )}
        </button>
      </div>
    </article>
  );
}
