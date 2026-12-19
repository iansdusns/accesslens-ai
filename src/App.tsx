/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { ComparisonSection } from './components/ComparisonSection';
import { Header } from './components/Header';
import { HeroAuditor } from './components/HeroAuditor';
import { InteractivePreviewCard } from './components/InteractivePreviewCard';
import { IssueFixerCard } from './components/IssueFixerCard';
import { ScorePanel } from './components/ScorePanel';
import { VisionSvgFilters } from './components/VisionSvgFilters';
import {
  FINTECH_PRESET,
  UNIVERSITY_PRESET,
  buildLiveSpeechTranscript,
  computeLiveScore,
} from './data/presets';
import type { AuditIssue, AuditReport, VisionMode } from './types/audit';

export default function App() {
  const [report, setReport] = useState<AuditReport>(UNIVERSITY_PRESET);
  const [fixedIds, setFixedIds] = useState<Set<string>>(() => new Set());
  const [visionMode, setVisionMode] = useState<VisionMode>('standard');
  const [query, setQuery] = useState('');
  const [isAuditing, setIsAuditing] = useState(false);
  const [auditError, setAuditError] = useState<string | null>(null);
  const [fixError, setFixError] = useState<string | null>(null);
  const [regeneratingId, setRegeneratingId] = useState<string | null>(null);
  const [speechStatus, setSpeechStatus] = useState<'idle' | 'live' | 'before'>('idle');
  const [speechSupported, setSpeechSupported] = useState(true);

  const simulatorRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setSpeechSupported(typeof window !== 'undefined' && 'speechSynthesis' in window);
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const stopSpeech = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeechStatus('idle');
  }, []);

  const handleSpeak = useCallback(
    (variant: 'live' | 'before') => {
      const text =
        variant === 'before'
          ? report.screenReaderBefore
          : buildLiveSpeechTranscript(report, fixedIds);

      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        setSpeechSupported(false);
        setSpeechStatus(variant);
        return;
      }

      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      utterance.rate = 0.98;
      utterance.pitch = 1;
      utterance.onend = () => setSpeechStatus('idle');
      utterance.onerror = () => setSpeechStatus('idle');

      setSpeechStatus(variant);
      window.speechSynthesis.speak(utterance);
    },
    [fixedIds, report]
  );

  const scrollToSimulator = useCallback(() => {
    simulatorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handleSelectPreset = useCallback(
    (preset: 'university' | 'fintech') => {
      stopSpeech();
      setAuditError(null);
      setFixError(null);
      setFixedIds(new Set());
      setVisionMode('standard');
      setReport(preset === 'university' ? UNIVERSITY_PRESET : FINTECH_PRESET);
      setQuery(
        preset === 'university'
          ? 'https://campus.edu/enroll/cs-204'
          : 'https://pay.clearledger.app/checkout'
      );
      setTimeout(scrollToSimulator, 40);
    },
    [scrollToSimulator, stopSpeech]
  );

  const handleAuditSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();

    if (!trimmed) {
      setAuditError(
        'Enter a public URL, HTML snippet, or UI description — or pick one of the two sample presets below.'
      );
      return;
    }

    stopSpeech();
    setAuditError(null);
    setFixError(null);
    setIsAuditing(true);

    try {
      const response = await fetch('/api/audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input: trimmed }),
      });

      const payload = (await response.json()) as {
        report?: {
          title: string;
          subtitle: string;
          sourceLabel: string;
          baseScore: number;
          issues: AuditIssue[];
          screenReaderBefore: string;
          screenReaderAfter: string;
          preview: AuditReport['customPreview'];
        };
        error?: string;
      };

      if (!response.ok || !payload.report) {
        setAuditError(
          payload.error || 'Could not complete the AI audit. Please try again.'
        );
        return;
      }

      const customReport: AuditReport = {
        id: 'custom',
        title: payload.report.title,
        subtitle: payload.report.subtitle,
        sourceLabel: payload.report.sourceLabel,
        baseScore: payload.report.baseScore,
        issues: payload.report.issues,
        screenReaderBefore: payload.report.screenReaderBefore,
        screenReaderAfter: payload.report.screenReaderAfter,
        customPreview: payload.report.preview,
      };

      setReport(customReport);
      setFixedIds(new Set());
      setVisionMode('standard');
      setTimeout(scrollToSimulator, 40);
    } catch {
      setAuditError(
        'Network error reaching the audit server. Please check your connection and try again.'
      );
    } finally {
      setIsAuditing(false);
    }
  };

  const handleToggleFix = useCallback(
    (issueId: string) => {
      stopSpeech();
      setFixedIds((prev) => {
        const next = new Set(prev);
        if (next.has(issueId)) {
          next.delete(issueId);
        } else {
          next.add(issueId);
        }
        return next;
      });
    },
    [stopSpeech]
  );

  const handleApplyAll = useCallback(() => {
    stopSpeech();
    setFixedIds(new Set(report.issues.map((i) => i.id)));
  }, [report.issues, stopSpeech]);

  const handleReset = useCallback(() => {
    stopSpeech();
    setFixedIds(new Set());
    setVisionMode('standard');
  }, [stopSpeech]);

  const handleRegenerateFix = useCallback(
    async (issue: AuditIssue) => {
      setFixError(null);
      setRegeneratingId(issue.id);

      try {
        const response = await fetch('/api/fix', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            issueTitle: issue.title,
            category: issue.category,
            beforeLabel: issue.beforeLabel,
            currentSnippet: issue.htmlSnippet,
            contextTitle: report.title,
          }),
        });

        const payload = (await response.json()) as {
          fix?: {
            afterLabel: string;
            htmlSnippet: string;
            plainDescription: string;
            wcagCriterion: string;
          };
          error?: string;
        };

        if (!response.ok || !payload.fix) {
          setFixError(
            payload.error || 'Could not regenerate a fix right now. Please try again.'
          );
          return;
        }

        const updatedFix = payload.fix;
        setReport((prev) => ({
          ...prev,
          issues: prev.issues.map((item) =>
            item.id === issue.id
              ? {
                  ...item,
                  afterLabel: updatedFix.afterLabel,
                  htmlSnippet: updatedFix.htmlSnippet,
                  plainDescription: updatedFix.plainDescription,
                  wcagCriterion: updatedFix.wcagCriterion,
                }
              : item
          ),
        }));
      } catch {
        setFixError('Network error while refining the AI fix. Please try again.');
      } finally {
        setRegeneratingId(null);
      }
    },
    [report.title]
  );

  const liveScore = useMemo(
    () => computeLiveScore(report, fixedIds),
    [report, fixedIds]
  );

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#1E1B4B]">
      {/* Accessible Skip Link */}
      <a
        href="#simulator"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-[#7C3AED] focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-white"
      >
        Skip to live simulator
      </a>

      <VisionSvgFilters />
      <Header onJumpToDemo={scrollToSimulator} />

      <main>
        <HeroAuditor
          query={query}
          onQueryChange={(val) => {
            setQuery(val);
            if (auditError) setAuditError(null);
          }}
          onSubmit={handleAuditSubmit}
          onSelectPreset={handleSelectPreset}
          activePreset={report.id}
          isAuditing={isAuditing}
          errorMessage={auditError}
        />

        {/* Simulator + Score Split Workspace */}
        <section
          id="simulator"
          ref={simulatorRef}
          className="scroll-mt-20 px-4 py-12 sm:px-6 sm:py-16 lg:px-8"
        >
          <div className="mx-auto max-w-6xl">
            <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-[#6D28D9]">
                  Active Audit · {report.sourceLabel}
                </p>
                <h2 className="font-display mt-1 text-2xl font-extrabold tracking-tight text-[#1E1B4B] sm:text-3xl">
                  {report.title}
                </h2>
                <p className="mt-1 text-base text-slate-700">{report.subtitle}</p>
              </div>
            </div>

            <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
              {/* Left 7 cols: Live Empathy Vision & Screen-Reader Stage */}
              <div className="lg:col-span-7">
                <InteractivePreviewCard
                  report={report}
                  fixedIds={fixedIds}
                  visionMode={visionMode}
                  onVisionChange={setVisionMode}
                  speechStatus={speechStatus}
                  onSpeak={handleSpeak}
                  onStopSpeech={stopSpeech}
                  speechSupported={speechSupported}
                />
              </div>

              {/* Right 5 cols: Score Card & Quick Remediation Summary */}
              <div className="flex flex-col gap-6 lg:col-span-5 lg:sticky lg:top-24">
                <ScorePanel
                  report={report}
                  liveScore={liveScore}
                  fixedIds={fixedIds}
                  onApplyAll={handleApplyAll}
                  onReset={handleReset}
                />

                <div className="rounded-2xl border border-slate-200 bg-[#F7F7FB] p-5">
                  <h3 className="font-display text-base font-bold text-[#1E1B4B]">
                    What to try first
                  </h3>
                  <ol className="mt-3 space-y-2.5 text-sm leading-relaxed text-slate-700">
                    <li>
                      <strong className="text-[#1E1B4B]">1. Toggle Deuteranopia</strong>{' '}
                      or <strong className="text-[#1E1B4B]">Cataracts</strong> to watch
                      pale text and color-only borders disappear.
                    </li>
                    <li>
                      <strong className="text-[#1E1B4B]">2. Press Hear Before</strong>{' '}
                      to listen to the raw unlabeled experience a blind user gets.
                    </li>
                    <li>
                      <strong className="text-[#1E1B4B]">3. Apply 1-Click AI Fixes</strong>{' '}
                      below and replay audio to hear the score climb to 96+.
                    </li>
                  </ol>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 1-Click AI Fixer Cards */}
        <section
          id="fixes"
          className="scroll-mt-20 border-t border-slate-200 px-4 py-12 sm:px-6 sm:py-16 lg:px-8"
        >
          <div className="mx-auto max-w-6xl">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-[#6D28D9]">
                  1-Click AI Remediation
                </p>
                <h2 className="font-display mt-1 text-2xl font-extrabold tracking-tight text-[#1E1B4B] sm:text-3xl">
                  Detected Barriers &amp; Auto-Fixes
                </h2>
                <p className="mt-1 text-base text-slate-700">
                  Every fix updates the live preview card and boosts the Accessibility
                  Score immediately.
                </p>
              </div>
              <p className="text-sm font-bold tabular-nums text-[#1E1B4B] whitespace-nowrap">
                {fixedIds.size} of {report.issues.length} barriers fixed
              </p>
            </div>

            {fixError && (
              <p
                role="alert"
                className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-800"
              >
                {fixError}
              </p>
            )}

            <div className="mt-8 grid gap-6 md:grid-cols-2">
              {report.issues.map((issue) => (
                <IssueFixerCard
                  key={issue.id}
                  issue={issue}
                  isFixed={fixedIds.has(issue.id)}
                  onToggleFix={handleToggleFix}
                  onRegenerateWithAI={handleRegenerateFix}
                  isRegenerating={regeneratingId === issue.id}
                />
              ))}
            </div>
          </div>
        </section>

        <ComparisonSection />
      </main>

      <footer className="border-t border-slate-200 bg-white px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 text-sm text-slate-600 sm:flex-row sm:items-center">
          <p className="font-display font-bold text-[#1E1B4B]">
            AccessLens AI · Inclusive Web Empathy Simulator
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <a href="#audit" className="hover:text-[#1E1B4B] hover:underline">
              Audit
            </a>
            <a href="#simulator" className="hover:text-[#1E1B4B] hover:underline">
              Vision Simulator
            </a>
            <a href="#fixes" className="hover:text-[#1E1B4B] hover:underline">
              AI Fixer Cards
            </a>
            <a href="#compare" className="hover:text-[#1E1B4B] hover:underline">
              Why AccessLens
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
