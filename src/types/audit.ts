export type VisionMode = 'standard' | 'deuteranopia' | 'cataracts' | 'dyslexia';

export type AuditPresetId = 'university' | 'fintech' | 'custom';

export type IssueCategory = 'screen-reader' | 'contrast' | 'cognitive';

export type TargetSlot = 'alt' | 'labels' | 'contrast' | 'cognitive';

export interface AuditIssue {
  id: string;
  category: IssueCategory;
  targetSlot: TargetSlot;
  title: string;
  plainDescription: string;
  wcagCriterion: string;
  scoreImpact: number;
  beforeLabel: string;
  afterLabel: string;
  htmlSnippet: string;
  fixButtonLabel: string;
}

export interface CustomPreviewData {
  heading: string;
  denseBody: string;
  plainBody: string;
  ctaLabel: string;
  secondaryAction: string;
  errorBefore: string;
  errorAfter: string;
  imageAlt: string;
  imageFilename: string;
}

export interface AuditReport {
  id: AuditPresetId;
  title: string;
  subtitle: string;
  sourceLabel: string;
  baseScore: number;
  issues: AuditIssue[];
  screenReaderBefore: string;
  screenReaderAfter: string;
  customPreview?: CustomPreviewData;
}
