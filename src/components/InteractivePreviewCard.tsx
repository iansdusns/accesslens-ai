import {
  AlertCircle,
  Bookmark,
  CalendarPlus,
  CheckCircle2,
  CreditCard,
  Eye,
  GraduationCap,
  ImageOff,
  Lock,
  Square,
  Volume2,
} from 'lucide-react';
import { useState } from 'react';
import {
  CAMPUS_IMAGE_SRC,
  FINTECH_IMAGE_SRC,
  VISION_OPTIONS,
  buildLiveSpeechTranscript,
} from '../data/presets';
import type { AuditReport, VisionMode } from '../types/audit';

interface InteractivePreviewCardProps {
  report: AuditReport;
  fixedIds: Set<string>;
  visionMode: VisionMode;
  onVisionChange: (mode: VisionMode) => void;
  speechStatus: 'idle' | 'live' | 'before';
  onSpeak: (variant: 'live' | 'before') => void;
  onStopSpeech: () => void;
  speechSupported: boolean;
}

export function InteractivePreviewCard({
  report,
  fixedIds,
  visionMode,
  onVisionChange,
  speechStatus,
  onSpeak,
  onStopSpeech,
  speechSupported,
}: InteractivePreviewCardProps) {
  const [failedPresetId, setFailedPresetId] = useState<string | null>(null);
  const imgFailed = failedPresetId === report.id;

  const hasFixForSlot = (slot: string) =>
    report.issues.some((i) => i.targetSlot === slot && fixedIds.has(i.id));

  const altFixed = hasFixForSlot('alt');
  const labelsFixed = hasFixForSlot('labels');
  const contrastFixed = hasFixForSlot('contrast');
  const cognitiveFixed = hasFixForSlot('cognitive');

  const activeVision = VISION_OPTIONS.find((v) => v.id === visionMode) ?? VISION_OPTIONS[0];
  const transcriptText =
    speechStatus === 'before'
      ? report.screenReaderBefore
      : buildLiveSpeechTranscript(report, fixedIds);

  const visionClass =
    visionMode === 'deuteranopia'
      ? 'vision-deuteranopia'
      : visionMode === 'cataracts'
        ? 'vision-cataracts'
        : visionMode === 'dyslexia'
          ? 'vision-dyslexia'
          : 'vision-standard';

  return (
    <div className="flex flex-col gap-5">
      {/* Vision Simulator Toggle Bar (Sunflower Gold active accent) */}
      <div>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-bold text-[#1E1B4B]">
            <Eye aria-hidden="true" className="h-4 w-4 text-[#B45309]" />
            <span>Empathy Vision Simulator</span>
          </div>
          <span className="text-xs font-medium text-slate-600">
            Active: {activeVision.label}
          </span>
        </div>

        <div
          role="group"
          aria-label="Vision simulation filters"
          className="grid grid-cols-2 gap-2 sm:grid-cols-4"
        >
          {VISION_OPTIONS.map((option) => {
            const isActive = visionMode === option.id;
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => onVisionChange(option.id)}
                className={`min-h-[44px] rounded-lg border px-3 py-2 text-left text-xs font-bold transition-colors cursor-pointer sm:text-sm ${
                  isActive
                    ? 'border-[#D97706] bg-[#F59E0B] text-[#1E1B4B]'
                    : 'border-slate-300 bg-white text-[#1E1B4B] hover:border-[#F59E0B] hover:bg-[#FFFBEB]'
                }`}
              >
                <span className="block truncate whitespace-nowrap">{option.shortLabel}</span>
              </button>
            );
          })}
        </div>

        <p className="mt-2.5 text-sm text-slate-600">{activeVision.description}</p>
      </div>

      {/* Live Simulated UI Preview Card */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {/* Mock Browser Chrome Strip */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-[#F7F7FB] px-4 py-2.5 text-xs text-slate-600">
          <span className="truncate font-mono">{report.sourceLabel}</span>
          <span className="whitespace-nowrap shrink-0 font-semibold text-[#1E1B4B]">
            Live Preview
          </span>
        </div>

        {/* Filtered Stage */}
        <div
          className={`vision-stage bg-white p-5 sm:p-6 ${visionClass}`}
          data-testid="vision-preview-stage"
        >
          {report.id === 'university' && (
            <article className="mx-auto max-w-xl">
              <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                {!imgFailed ? (
                  <img
                    src={CAMPUS_IMAGE_SRC}
                    alt={
                      altFixed
                        ? 'Students collaborating with laptops at an oak study table inside a sunlit university atrium overlooking green courtyard trees.'
                        : ''
                    }
                    referrerPolicy="no-referrer"
                    onError={() => setFailedPresetId(report.id)}
                    className="aspect-video w-full object-cover"
                  />
                ) : (
                  <div className="flex aspect-video w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-slate-100 to-indigo-50 p-6 text-center">
                    <GraduationCap aria-hidden="true" className="h-10 w-10 text-[#1E1B4B]" />
                    <span className="text-sm font-semibold text-[#1E1B4B]">
                      Campus Study Atrium
                    </span>
                  </div>
                )}
              </div>

              <div className="mt-2 flex items-center gap-2 text-xs font-medium">
                {altFixed ? (
                  <span className="inline-flex items-center gap-1.5 text-emerald-800">
                    <CheckCircle2 aria-hidden="true" className="h-3.5 w-3.5" />
                    Descriptive alt-text active
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-rose-700">
                    <ImageOff aria-hidden="true" className="h-3.5 w-3.5" />
                    Screen reader reads: IMG_4821_final_v2.jpg
                  </span>
                )}
              </div>

              <div className="mt-4 flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-bold tracking-wide text-[#6D28D9]">
                    CS 204 · Spring Semester
                  </p>
                  <h3 className="font-display mt-1 text-xl font-bold text-[#1E1B4B] sm:text-2xl">
                    Human-Centered Computing
                  </h3>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    aria-label={
                      labelsFixed
                        ? 'Save CS 204 Human-Centered Computing to bookmarks'
                        : undefined
                    }
                    title={labelsFixed ? 'Save to bookmarks' : 'Unlabeled icon button'}
                    className={`inline-flex h-11 w-11 items-center justify-center rounded-lg border transition-colors cursor-pointer ${
                      labelsFixed
                        ? 'border-emerald-700 bg-emerald-50 text-emerald-900 hover:bg-emerald-100'
                        : 'border-rose-300 bg-rose-50 text-rose-700'
                    }`}
                  >
                    <Bookmark aria-hidden="true" className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    aria-label={
                      labelsFixed
                        ? 'Add CS 204 Tuesday lecture to calendar'
                        : undefined
                    }
                    title={labelsFixed ? 'Add lecture to calendar' : 'Unlabeled icon button'}
                    className={`inline-flex h-11 w-11 items-center justify-center rounded-lg border transition-colors cursor-pointer ${
                      labelsFixed
                        ? 'border-emerald-700 bg-emerald-50 text-emerald-900 hover:bg-emerald-100'
                        : 'border-rose-300 bg-rose-50 text-rose-700'
                    }`}
                  >
                    <CalendarPlus aria-hidden="true" className="h-5 w-5" />
                  </button>
                </div>
              </div>

              <p
                className={`mt-2 text-sm ${
                  contrastFixed
                    ? 'font-bold text-[#1E1B4B]'
                    : 'font-normal text-[#A3A8B3]'
                }`}
              >
                Enrollment closes Friday, Jan 16 · Prof. Elena Alvarez
                {contrastFixed ? ' (14.8:1 AAA)' : ' (2.54:1 low contrast)'}
              </p>

              <p className="mt-4 text-[15px] leading-relaxed text-slate-800">
                {cognitiveFixed ? (
                  <>
                    <strong className="text-[#1E1B4B]">Before you enroll:</strong>{' '}
                    Finish Intro to Design — or ask your advisor for approval before
                    Friday, Jan 16.
                  </>
                ) : (
                  'Matriculation into upper-division studio cohorts presupposes completion of foundational heuristics coursework or concomitant registrar dispensation prior to the add/drop moratorium.'
                )}
              </p>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <span className="inline-flex h-2.5 w-2.5 rounded-full bg-emerald-600" aria-hidden="true" />
                  <span className={contrastFixed ? 'text-emerald-900' : 'text-slate-400'}>
                    6 seats open
                  </span>
                  <span aria-hidden="true" className="text-slate-300">
                    ·
                  </span>
                  <span className={contrastFixed ? 'text-rose-800' : 'text-slate-400'}>
                    Waitlist closes soon
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onSpeak('live')}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#7C3AED] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#6D28D9] cursor-pointer"
                >
                  {cognitiveFixed ? 'Enroll in CS 204' : 'Register'}
                </button>
              </div>
            </article>
          )}

          {report.id === 'fintech' && (
            <article className="mx-auto max-w-xl">
              <div className="grid gap-5 sm:grid-cols-12 sm:items-center">
                <div className="sm:col-span-5">
                  <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                    {!imgFailed ? (
                      <img
                        src={FINTECH_IMAGE_SRC}
                        alt={
                          altFixed
                            ? 'Matte charcoal contactless smart card resting beside a glowing green tap-to-pay reader on a bright white desk.'
                            : ''
                        }
                        referrerPolicy="no-referrer"
                        onError={() => setFailedPresetId(report.id)}
                        className="aspect-[4/3] w-full object-cover"
                      />
                    ) : (
                      <div className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-slate-100 to-violet-50 p-4 text-center">
                        <CreditCard aria-hidden="true" className="h-9 w-9 text-[#1E1B4B]" />
                        <span className="text-xs font-semibold text-[#1E1B4B]">
                          Contactless Checkout
                        </span>
                      </div>
                    )}
                  </div>
                  <p className="mt-2 flex items-center gap-1.5 text-xs font-medium">
                    {altFixed ? (
                      <span className="inline-flex items-center gap-1 text-emerald-800">
                        <CheckCircle2 aria-hidden="true" className="h-3.5 w-3.5" />
                        Alt-text verified
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-rose-700">
                        <ImageOff aria-hidden="true" className="h-3.5 w-3.5" />
                        pay_asset_09.jpg
                      </span>
                    )}
                  </p>
                </div>

                <div className="sm:col-span-7">
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="font-display text-xl font-bold text-[#1E1B4B]">
                      Complete Payment
                    </h3>
                    <span className="font-mono text-lg font-bold tabular-nums text-[#1E1B4B]">
                      $84.00
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-slate-600">
                    Annual Accessibility Workshop Pass
                  </p>

                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <div>
                      {labelsFixed && (
                        <label
                          htmlFor="demo-expiry"
                          className="mb-1 block text-xs font-bold text-[#1E1B4B]"
                        >
                          Expiry date (MM/YY)
                        </label>
                      )}
                      <input
                        id="demo-expiry"
                        type="text"
                        defaultValue="08/28"
                        placeholder="MM/YY"
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-[#1E1B4B] focus:border-[#7C3AED] focus:outline-none"
                      />
                    </div>
                    <div>
                      {labelsFixed && (
                        <label
                          htmlFor="demo-cvv"
                          className="mb-1 block text-xs font-bold text-[#1E1B4B]"
                        >
                          3-digit security code
                        </label>
                      )}
                      <input
                        id="demo-cvv"
                        type="text"
                        defaultValue="41"
                        placeholder="CVV"
                        className={`w-full rounded-lg bg-white px-3 py-2.5 text-sm text-[#1E1B4B] focus:outline-none ${
                          contrastFixed
                            ? 'border-2 border-rose-700'
                            : 'border-2 border-red-500'
                        }`}
                      />
                    </div>
                  </div>

                  {contrastFixed ? (
                    <div
                      role="alert"
                      className="mt-2.5 flex items-center gap-2 text-xs font-bold text-rose-800"
                    >
                      <AlertCircle aria-hidden="true" className="h-4 w-4 shrink-0" />
                      <span>Enter the 3-digit code on the back of your card.</span>
                    </div>
                  ) : (
                    <p className="mt-2 text-xs text-slate-500">
                      <span className="inline-block h-2.5 w-2.5 rounded-full bg-red-600 align-middle" aria-hidden="true" />{' '}
                      <span className="sr-only">Color only indicator</span>
                      Red outline only (hard to spot in Deuteranopia)
                    </p>
                  )}

                  <div className="mt-4 flex items-center gap-2.5">
                    <button
                      type="button"
                      className={`whitespace-nowrap shrink-0 rounded-lg border border-slate-300 bg-white font-bold text-[#1E1B4B] transition-all cursor-pointer ${
                        cognitiveFixed
                          ? 'min-h-[48px] px-4 text-sm'
                          : 'h-[26px] px-2 text-[11px]'
                      }`}
                    >
                      {cognitiveFixed ? 'Apply Promo' : 'Apply'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onSpeak('live')}
                      className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#7C3AED] font-bold text-white transition-all hover:bg-[#6D28D9] cursor-pointer ${
                        cognitiveFixed
                          ? 'min-h-[48px] px-4 text-sm'
                          : 'h-[26px] px-2 text-[11px]'
                      }`}
                    >
                      <Lock aria-hidden="true" className={cognitiveFixed ? 'h-4 w-4' : 'h-3 w-3'} />
                      <span className="whitespace-nowrap">
                        {cognitiveFixed ? 'Pay $84.00 securely' : 'Pay'}
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            </article>
          )}

          {report.id === 'custom' && report.customPreview && (
            <article className="mx-auto max-w-xl">
              <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-center">
                <p className="font-mono text-xs text-slate-600">
                  {altFixed
                    ? `Alt text: "${report.customPreview.imageAlt}"`
                    : `Missing alt attribute: ${report.customPreview.imageFilename}`}
                </p>
                <p
                  className={`mt-1 text-xs font-bold ${
                    altFixed ? 'text-emerald-800' : 'text-rose-700'
                  }`}
                >
                  {altFixed ? 'Screen-reader image description ready' : 'Screen reader skips or reads raw filename'}
                </p>
              </div>

              <div className="mt-4 flex items-start justify-between gap-4">
                <h3 className="font-display text-xl font-bold text-[#1E1B4B]">
                  {report.customPreview.heading}
                </h3>
                <button
                  type="button"
                  aria-label={labelsFixed ? report.customPreview.secondaryAction : undefined}
                  className={`whitespace-nowrap shrink-0 inline-flex min-h-[40px] items-center rounded-lg border px-3 text-xs font-bold cursor-pointer ${
                    labelsFixed
                      ? 'border-emerald-700 bg-emerald-50 text-emerald-900'
                      : 'border-rose-300 bg-rose-50 text-rose-700'
                  }`}
                >
                  {labelsFixed ? report.customPreview.secondaryAction : '• • •'}
                </button>
              </div>

              <p
                className={`mt-2 text-sm font-semibold ${
                  contrastFixed ? 'text-emerald-900' : 'text-[#A3A8B3]'
                }`}
              >
                {contrastFixed
                  ? report.customPreview.errorAfter
                  : report.customPreview.errorBefore}
              </p>

              <p className="mt-3 text-[15px] leading-relaxed text-slate-800">
                {cognitiveFixed
                  ? report.customPreview.plainBody
                  : report.customPreview.denseBody}
              </p>

              <div className="mt-5">
                <button
                  type="button"
                  onClick={() => onSpeak('live')}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#7C3AED] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#6D28D9] cursor-pointer"
                >
                  {report.customPreview.ctaLabel}
                </button>
              </div>
            </article>
          )}
        </div>
      </div>

      {/* Screen-Reader Audio Bar & Live Transcript */}
      <div className="rounded-2xl border border-slate-200 bg-[#F7F7FB] p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h4 className="font-display text-base font-bold text-[#1E1B4B]">
              Audio Screen-Reader Output
            </h4>
            <p className="text-xs text-slate-600">
              Hear what a blind user actually experiences before vs. after your AI fixes.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {speechStatus !== 'idle' ? (
              <button
                type="button"
                onClick={onStopSpeech}
                className="whitespace-nowrap shrink-0 inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-rose-700 bg-rose-700 px-4 py-2 text-sm font-bold text-white hover:bg-rose-800 cursor-pointer"
              >
                <Square aria-hidden="true" className="h-3.5 w-3.5 fill-current" />
                <span>Stop Reading</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => onSpeak('before')}
                  className="whitespace-nowrap shrink-0 inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-bold text-[#1E1B4B] hover:border-[#7C3AED] cursor-pointer"
                >
                  <Volume2 aria-hidden="true" className="h-4 w-4 text-rose-700" />
                  <span>Hear Before</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSpeak('live')}
                  className="whitespace-nowrap shrink-0 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#1E1B4B] px-4 py-2 text-sm font-bold text-white hover:bg-[#312E81] cursor-pointer"
                >
                  <Volume2 aria-hidden="true" className="h-4 w-4 text-[#F59E0B]" />
                  <span>Hear Screen-Reader Output</span>
                </button>
              </>
            )}
          </div>
        </div>

        <div
          aria-live="polite"
          className="mt-4 rounded-xl border border-slate-200 bg-white p-3.5 text-sm leading-relaxed text-slate-800"
        >
          <p className="mb-1 text-xs font-bold text-[#6D28D9]">
            {speechStatus === 'before'
              ? 'Transcript · Original (before fixes)'
              : fixedIds.size === report.issues.length
                ? 'Transcript · After all AI fixes'
                : `Transcript · Live state (${fixedIds.size} of ${report.issues.length} fixed)`}
          </p>
          <p className="font-mono text-[13px] leading-relaxed text-[#1E1B4B]">
            “{transcriptText}”
          </p>
          {!speechSupported && (
            <p className="mt-2 text-xs font-medium text-amber-800">
              Speech synthesis is unavailable in this browser; showing the live screen-reader transcript above.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
