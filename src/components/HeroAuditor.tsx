import { ArrowRight, CreditCard, GraduationCap, Loader2, Search } from 'lucide-react';
import type { FormEvent } from 'react';
import type { AuditPresetId } from '../types/audit';

interface HeroAuditorProps {
  query: string;
  onQueryChange: (val: string) => void;
  onSubmit: (e: FormEvent) => void;
  onSelectPreset: (preset: 'university' | 'fintech') => void;
  activePreset: AuditPresetId;
  isAuditing: boolean;
  errorMessage: string | null;
}

export function HeroAuditor({
  query,
  onQueryChange,
  onSubmit,
  onSelectPreset,
  activePreset,
  isAuditing,
  errorMessage,
}: HeroAuditorProps) {
  return (
    <section
      id="audit"
      className="border-b border-slate-200 bg-[#FFFFFF] px-4 pt-12 pb-14 sm:px-6 sm:pt-16 sm:pb-18 lg:px-8"
    >
      <div className="mx-auto max-w-4xl text-center">
        <p className="text-sm font-semibold tracking-wide text-[#6D28D9]">
          Web Accessibility &amp; Empathy Simulator
        </p>

        <h1 className="font-display mx-auto mt-3 max-w-3xl text-[clamp(2.25rem,4.6vw,3.65rem)] font-extrabold leading-[1.08] tracking-[-0.025em] text-[#1E1B4B]">
          See, Hear &amp; Fix Web Barriers with AI
        </h1>

        <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-slate-700">
          Experience your interface through the eyes and ears of users with visual
          or cognitive impairments—and auto-generate WCAG fixes in seconds.
        </p>

        <form
          onSubmit={onSubmit}
          noValidate
          className="mx-auto mt-8 max-w-2xl"
          aria-label="Run accessibility audit"
        >
          <label htmlFor="audit-input" className="sr-only">
            Website URL, HTML snippet, or UI description to audit
          </label>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch">
            <div className="relative flex-1">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-slate-500"
              />
              <input
                id="audit-input"
                type="text"
                value={query}
                onChange={(e) => onQueryChange(e.target.value)}
                placeholder="Paste a URL (e.g. https://portal.edu) or describe a UI component"
                className="min-h-[52px] w-full rounded-xl border border-slate-300 bg-white pr-4 pl-12 text-base text-[#1E1B4B] placeholder:text-slate-500 transition-colors focus:border-[#7C3AED] focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/25"
              />
            </div>

            <button
              type="submit"
              disabled={isAuditing}
              className="whitespace-nowrap shrink-0 inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl bg-[#7C3AED] px-6 py-3 text-base font-bold text-white transition-colors hover:bg-[#6D28D9] disabled:cursor-not-allowed disabled:opacity-70 cursor-pointer"
            >
              {isAuditing ? (
                <>
                  <Loader2 aria-hidden="true" className="h-5 w-5 animate-spin" />
                  <span>Auditing...</span>
                </>
              ) : (
                <>
                  <span>Run Empathy &amp; AI Audit</span>
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </>
              )}
            </button>
          </div>

          {errorMessage && (
            <p
              role="alert"
              className="mt-3 text-left text-sm font-semibold text-rose-700"
            >
              {errorMessage}
            </p>
          )}
        </form>

        <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row sm:flex-wrap">
          <span className="text-sm font-semibold text-slate-600">
            Try an interactive preset:
          </span>

          <button
            type="button"
            onClick={() => onSelectPreset('university')}
            className={`whitespace-nowrap shrink-0 inline-flex min-h-[44px] items-center gap-2 rounded-lg border px-4 py-2 text-sm font-bold transition-colors cursor-pointer ${
              activePreset === 'university'
                ? 'border-[#1E1B4B] bg-[#1E1B4B] text-white'
                : 'border-slate-300 bg-white text-[#1E1B4B] hover:border-[#7C3AED] hover:bg-[#F5F3FF]'
            }`}
          >
            <GraduationCap aria-hidden="true" className="h-4 w-4" />
            <span>Audit Sample University Portal</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectPreset('fintech')}
            className={`whitespace-nowrap shrink-0 inline-flex min-h-[44px] items-center gap-2 rounded-lg border px-4 py-2 text-sm font-bold transition-colors cursor-pointer ${
              activePreset === 'fintech'
                ? 'border-[#1E1B4B] bg-[#1E1B4B] text-white'
                : 'border-slate-300 bg-white text-[#1E1B4B] hover:border-[#7C3AED] hover:bg-[#F5F3FF]'
            }`}
          >
            <CreditCard aria-hidden="true" className="h-4 w-4" />
            <span>Audit Sample FinTech Checkout</span>
          </button>
        </div>
      </div>
    </section>
  );
}
