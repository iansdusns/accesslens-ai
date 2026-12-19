import type { AuditReport, VisionMode } from '../types/audit';

export const CAMPUS_IMAGE_SRC = '/src/assets/images/campus_course_preview_1797704300746.jpg';
export const FINTECH_IMAGE_SRC = '/src/assets/images/fintech_checkout_preview_1797704302736.jpg';

export interface VisionOption {
  id: VisionMode;
  shortLabel: string;
  label: string;
  description: string;
}

export const VISION_OPTIONS: VisionOption[] = [
  {
    id: 'standard',
    shortLabel: 'Standard',
    label: 'Standard Vision (100%)',
    description: 'Full color perception, sharp optical focus, and default interface spacing.',
  },
  {
    id: 'deuteranopia',
    shortLabel: 'Deuteranopia',
    label: 'Deuteranopia (Red-Green Color Blindness)',
    description: 'Simulates reduced green-cone sensitivity where red and green signals blend into muted yellow-brown.',
  },
  {
    id: 'cataracts',
    shortLabel: 'Cataracts',
    label: 'Cataracts / Low-Contrast Blur',
    description: 'Simulates cloudy lens scatter, washed-out contrast, and difficulty reading pale gray text.',
  },
  {
    id: 'dyslexia',
    shortLabel: 'Dyslexia Mode',
    label: 'Dyslexia-Friendly Reading Mode',
    description: 'Applies wider letter and word spacing, relaxed line height, and a soft warm cream background tint.',
  },
];

export const UNIVERSITY_PRESET: AuditReport = {
  id: 'university',
  title: 'University Course Registration Card',
  subtitle: 'Interactive student portal sample highlighting real registration barriers.',
  sourceLabel: 'Sample Preset · campus.edu/enroll/cs-204',
  baseScore: 48,
  issues: [
    {
      id: 'uni-alt',
      category: 'screen-reader',
      targetSlot: 'alt',
      title: 'Missing image alt-text on course banner',
      plainDescription:
        'Blind students using VoiceOver or NVDA hear a meaningless filename instead of what the classroom photo communicates.',
      wcagCriterion: 'WCAG 2.2 A · 1.1.1 Non-text Content',
      scoreImpact: 14,
      beforeLabel: 'No alt attribute — screen reader announces: "IMG_4821_final_v2.jpg, image."',
      afterLabel:
        'Students collaborating with laptops at an oak study table inside a sunlit university atrium overlooking green courtyard trees.',
      htmlSnippet: `<img\n  src="/campus-atrium.jpg"\n  alt="Students collaborating with laptops at an oak study table inside a sunlit university atrium overlooking green courtyard trees."\n/>`,
      fixButtonLabel: 'Apply AI Fix',
    },
    {
      id: 'uni-icon-btn',
      category: 'screen-reader',
      targetSlot: 'labels',
      title: 'Unlabeled icon buttons in card toolbar',
      plainDescription:
        'The Bookmark and Add-to-Calendar icon buttons have no accessible name, so keyboard and screen-reader users hear "button" twice.',
      wcagCriterion: 'WCAG 2.2 A · 4.1.2 Name, Role, Value',
      scoreImpact: 12,
      beforeLabel: '<button><BookmarkIcon /></button> — announced simply as "unlabeled button".',
      afterLabel:
        'Explicit labels added: "Save Human-Centered Computing to bookmarks" and "Add Tuesday lecture to calendar".',
      htmlSnippet: `<button type="button" aria-label="Save CS 204 Human-Centered Computing to bookmarks">\n  <Bookmark aria-hidden="true" />\n</button>\n<button type="button" aria-label="Add CS 204 Tuesday lecture to calendar">\n  <CalendarPlus aria-hidden="true" />\n</button>`,
      fixButtonLabel: 'Apply AI Fix',
    },
    {
      id: 'uni-contrast',
      category: 'contrast',
      targetSlot: 'contrast',
      title: 'Low-contrast gray deadline & instructor text',
      plainDescription:
        'Pale gray text (#9CA3AF on #FFFFFF) scores only 2.54:1 contrast, making enrollment deadlines hard to read with cataracts or glare.',
      wcagCriterion: 'WCAG 2.2 AAA · 1.4.6 Contrast Enhanced',
      scoreImpact: 12,
      beforeLabel: 'color: #9CA3AF on #FFFFFF — 2.54:1 contrast ratio (Fails AA and AAA).',
      afterLabel: 'color: #1E1B4B on #FFFFFF — 14.8:1 contrast ratio (Passes AAA).',
      htmlSnippet: `<p class="text-[#1E1B4B] font-semibold">\n  Enrollment closes Friday, Jan 16 · Prof. Elena Alvarez\n</p>\n<!-- Contrast ratio: 14.8:1 (WCAG AAA Pass) -->`,
      fixButtonLabel: 'Apply AI Fix',
    },
    {
      id: 'uni-jargon',
      category: 'cognitive',
      targetSlot: 'cognitive',
      title: 'Dense academic jargon in prerequisite notice',
      plainDescription:
        'Long compound clauses slow down students with dyslexia, ADHD, or non-native English proficiency trying to confirm eligibility.',
      wcagCriterion: 'WCAG 2.2 AAA · 3.1.5 Reading Level',
      scoreImpact: 10,
      beforeLabel:
        '"Matriculation into upper-division studio cohorts presupposes completion of foundational heuristics coursework or concomitant registrar dispensation prior to the add/drop moratorium."',
      afterLabel:
        '"Before joining this course, finish Intro to Design — or ask your advisor for approval before Friday, Jan 16."',
      htmlSnippet: `<p class="text-base leading-relaxed text-[#1E1B4B]">\n  <strong>Before you enroll:</strong> Finish Intro to Design,\n  or ask your advisor for approval before Friday, Jan 16.\n</p>`,
      fixButtonLabel: 'Apply AI Fix',
    },
  ],
  screenReaderBefore:
    'Image: IMG_4821_final_v2.jpg. Unlabeled button. Unlabeled button. Heading level 3: CS 204 Human-Centered Computing. Matriculation into upper-division studio cohorts presupposes completion of foundational heuristics coursework or concomitant registrar dispensation prior to the add/drop moratorium. Button: Register.',
  screenReaderAfter:
    'Image: Students collaborating with laptops at an oak study table inside a sunlit university atrium overlooking green courtyard trees. Button: Save CS 204 Human-Centered Computing to bookmarks. Button: Add CS 204 Tuesday lecture to calendar. Heading level 3: CS 204 Human-Centered Computing. Enrollment closes Friday, January 16 with Professor Elena Alvarez. Before you enroll: Finish Intro to Design, or ask your advisor for approval before Friday, January 16. Button: Enroll in CS 204.',
};

export const FINTECH_PRESET: AuditReport = {
  id: 'fintech',
  title: 'FinTech Checkout & Payment Card',
  subtitle: 'Interactive payment card sample demonstrating color-only errors and tiny tap targets.',
  sourceLabel: 'Sample Preset · pay.clearledger.app/checkout',
  baseScore: 44,
  issues: [
    {
      id: 'fin-alt',
      category: 'screen-reader',
      targetSlot: 'alt',
      title: 'Missing alt-text on contactless card reader photo',
      plainDescription:
        'Without contextual alt-text, screen-reader users miss visual confirmation that tap-to-pay is accepted at checkout.',
      wcagCriterion: 'WCAG 2.2 A · 1.1.1 Non-text Content',
      scoreImpact: 14,
      beforeLabel: 'Empty/missing alt attribute — screen reader announces: "pay_asset_09.jpg".',
      afterLabel:
        'Matte charcoal contactless smart card resting beside a glowing green tap-to-pay reader on a bright white desk.',
      htmlSnippet: `<img\n  src="/contactless-reader.jpg"\n  alt="Matte charcoal contactless smart card resting beside a glowing green tap-to-pay reader on a bright white desk."\n/>`,
      fixButtonLabel: 'Apply AI Fix',
    },
    {
      id: 'fin-labels',
      category: 'screen-reader',
      targetSlot: 'labels',
      title: 'Placeholder-only card fields missing screen-reader labels',
      plainDescription:
        'Placeholders disappear as soon as you type and are often skipped by screen readers, causing costly checkout errors.',
      wcagCriterion: 'WCAG 2.2 A · 3.3.2 Labels or Instructions',
      scoreImpact: 14,
      beforeLabel: '<input placeholder="MM/YY" /> and <input placeholder="CVV" /> with no <label>.',
      afterLabel: 'Persistent visible labels paired with id/htmlFor and autocomplete hints for Expiry and Security Code.',
      htmlSnippet: `<label for="card-expiry" class="block font-semibold text-[#1E1B4B]">Expiry date (MM/YY)</label>\n<input id="card-expiry" type="text" autocomplete="cc-exp" placeholder="08/28" />\n\n<label for="card-cvv" class="block font-semibold text-[#1E1B4B]">3-digit security code</label>\n<input id="card-cvv" type="text" autocomplete="cc-csc" placeholder="412" />`,
      fixButtonLabel: 'Apply AI Fix',
    },
    {
      id: 'fin-color-only',
      category: 'contrast',
      targetSlot: 'contrast',
      title: 'Color-only red/green error state invisible in Deuteranopia',
      plainDescription:
        'Using only a red border to flag an invalid security code leaves color-blind shoppers guessing what failed.',
      wcagCriterion: 'WCAG 2.2 A · 1.4.1 Use of Color',
      scoreImpact: 14,
      beforeLabel: 'Thin red input border with zero icon or text message (looks muted olive in red-green blindness).',
      afterLabel:
        'Explicit warning icon, role="alert" message: "Enter the 3-digit code on the back of your card", and high-contrast border.',
      htmlSnippet: `<div role="alert" class="flex items-center gap-2 text-rose-800 font-semibold">\n  <AlertCircle aria-hidden="true" />\n  <span>Enter the 3-digit code on the back of your card.</span>\n</div>`,
      fixButtonLabel: 'Apply AI Fix',
    },
    {
      id: 'fin-tap',
      category: 'cognitive',
      targetSlot: 'cognitive',
      title: 'Tiny 24px action buttons below mobile tap-target standard',
      plainDescription:
        'Cramped buttons frustrate users with tremors, arthritis, or anyone checking out one-handed on a phone.',
      wcagCriterion: 'WCAG 2.2 AA · 2.5.8 Target Size (Minimum)',
      scoreImpact: 10,
      beforeLabel: 'Compact 24px height "Apply" and "Pay $84.00" buttons packed too close together.',
      afterLabel: 'Generous 48px minimum height touch targets with crisp focus rings and clear spacing.',
      htmlSnippet: `<button\n  type="button"\n  class="min-h-[48px] px-6 py-3 w-full rounded-lg bg-[#7C3AED] text-white font-bold"\n>\n  Pay $84.00 securely\n</button>`,
      fixButtonLabel: 'Apply AI Fix',
    },
  ],
  screenReaderBefore:
    'Image: pay_asset_09.jpg. Edit text, blank. Edit text, blank. Payment status. Button: Apply. Button: Pay.',
  screenReaderAfter:
    'Image: Matte charcoal contactless smart card resting beside a glowing green tap-to-pay reader on a bright white desk. Expiry date, MM slash YY, edit text. 3-digit security code, alert: Enter the 3-digit code on the back of your card. Button: Apply promo code, 48 pixel touch target. Button: Pay 84 dollars securely.',
};

export function computeLiveScore(report: AuditReport, fixedIds: Set<string>): number {
  const gained = report.issues
    .filter((issue) => fixedIds.has(issue.id))
    .reduce((sum, issue) => sum + issue.scoreImpact, 0);
  return Math.min(99, report.baseScore + gained);
}

export function getScoreVerdict(score: number): {
  label: string;
  tone: 'fail' | 'warn' | 'pass';
} {
  if (score >= 90) return { label: 'Inclusive · WCAG AA/AAA Ready', tone: 'pass' };
  if (score >= 70) return { label: 'Moderate Friction · Improving', tone: 'warn' };
  return { label: 'High Friction', tone: 'fail' };
}

export function getBarrierCounts(report: AuditReport, fixedIds: Set<string>): {
  screenReader: number;
  contrast: number;
  cognitive: number;
} {
  let screenReader = 0;
  let contrast = 0;
  let cognitive = 0;
  for (const issue of report.issues) {
    if (fixedIds.has(issue.id)) continue;
    if (issue.category === 'screen-reader') screenReader += 1;
    else if (issue.category === 'contrast') contrast += 1;
    else cognitive += 1;
  }
  return { screenReader, contrast, cognitive };
}

export function buildLiveSpeechTranscript(
  report: AuditReport,
  fixedIds: Set<string>
): string {
  const allFixed = report.issues.every((i) => fixedIds.has(i.id));
  if (allFixed) return report.screenReaderAfter;
  if (fixedIds.size === 0) return report.screenReaderBefore;

  // Build progressive spoken output so users hear every individual fix immediately
  const hasSlot = (slot: string) =>
    report.issues.some((i) => i.targetSlot === slot && fixedIds.has(i.id));

  if (report.id === 'university') {
    const parts = [
      hasSlot('alt')
        ? 'Image: Students collaborating with laptops at an oak study table inside a sunlit university atrium overlooking green courtyard trees.'
        : 'Image: IMG_4821_final_v2.jpg.',
      hasSlot('labels')
        ? 'Button: Save CS 204 to bookmarks. Button: Add Tuesday lecture to calendar.'
        : 'Unlabeled button. Unlabeled button.',
      'Heading: CS 204 Human-Centered Computing.',
      hasSlot('contrast')
        ? 'Readable high-contrast deadline: Enrollment closes Friday, January 16 with Professor Elena Alvarez.'
        : 'Faint gray deadline text: Friday, January 16.',
      hasSlot('cognitive')
        ? 'Before you enroll: Finish Intro to Design, or ask your advisor for approval before Friday, January 16.'
        : 'Matriculation into upper-division studio cohorts presupposes completion of foundational heuristics coursework prior to the add/drop moratorium.',
      'Button: Enroll in CS 204.',
    ];
    return parts.join(' ');
  }

  if (report.id === 'fintech') {
    const parts = [
      hasSlot('alt')
        ? 'Image: Matte charcoal contactless smart card resting beside a glowing green tap-to-pay reader on a bright white desk.'
        : 'Image: pay_asset_09.jpg.',
      hasSlot('labels')
        ? 'Expiry date MM slash YY, edit text. 3-digit security code, edit text.'
        : 'Edit text, blank. Edit text, blank.',
      hasSlot('contrast')
        ? 'Alert: Enter the 3-digit code on the back of your card.'
        : 'Red border only, no spoken error message.',
      hasSlot('cognitive')
        ? 'Button: Apply promo code. Button: Pay 84 dollars securely (accessible 48 pixel touch targets).'
        : 'Small button: Apply. Small button: Pay.',
    ];
    return parts.join(' ');
  }

  // Custom report progressive speech
  const custom = report.customPreview;
  if (!custom) return report.screenReaderAfter;
  return [
    hasSlot('alt')
      ? `Image: ${custom.imageAlt}.`
      : `Image: ${custom.imageFilename}.`,
    hasSlot('labels')
      ? `Button: ${custom.secondaryAction}.`
      : 'Unlabeled button.',
    `Heading: ${custom.heading}.`,
    hasSlot('contrast')
      ? `Status alert: ${custom.errorAfter}.`
      : `Color-only indicator: ${custom.errorBefore}.`,
    hasSlot('cognitive') ? custom.plainBody : custom.denseBody,
    `Button: ${custom.ctaLabel}.`,
  ].join(' ');
}
