import { Code2, Eye, Volume2 } from 'lucide-react';

const PILLARS = [
  {
    number: '01.',
    icon: Eye,
    title: 'Live Empathy Vision Filters',
    traditional: 'Traditional scanners flag a hex code contrast warning in a spreadsheet.',
    accesslens:
      'Let designers and stakeholders toggle Deuteranopia, Cataracts blur, and Dyslexia reading mode directly on the interface to feel the barrier firsthand.',
  },
  {
    number: '02.',
    icon: Volume2,
    title: 'Real Audio Screen-Reader Testing',
    traditional: 'Traditional tools check whether an aria-label exists—not whether it makes sense.',
    accesslens:
      'Listen to browser speech synthesis read your UI aloud before and after remediation, alongside a live caption transcript for inclusive team reviews.',
  },
  {
    number: '03.',
    icon: Code2,
    title: '1-Click Auto-Generated Code & Plain-Text Fixes',
    traditional: 'Traditional audits dump 40 cryptic WCAG rule numbers onto engineering backlogs.',
    accesslens:
      'Auto-generate contextual alt-text, AAA contrast updates, plain-English rewrites, and copyable HTML snippets that update your live preview immediately.',
  },
];

export function ComparisonSection() {
  return (
    <section
      id="compare"
      className="border-t border-slate-200 bg-[#F7F7FB] px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
    >
      <div className="mx-auto max-w-6xl">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-[#6D28D9]">Built for human empathy</p>
          <h2 className="font-display mt-2 text-3xl font-extrabold tracking-tight text-[#1E1B4B] sm:text-4xl">
            Why AccessLens AI Beats Traditional Scanners
          </h2>
          <p className="mt-3 text-base leading-relaxed text-slate-700">
            Compliance checklists tell you what broke. AccessLens AI lets your team
            experience why it matters and ship accessible code in the same minute.
          </p>
        </div>

        <div className="mt-10 grid gap-8 md:grid-cols-3">
          {PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex flex-col border-t border-slate-300 pt-6"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-sm font-semibold text-[#6D28D9] tabular-nums">
                    {item.number}
                  </span>
                  <Icon aria-hidden="true" className="h-5 w-5 text-[#1E1B4B]" />
                </div>
                <h3 className="font-display mt-3 text-xl font-bold text-[#1E1B4B]">
                  {item.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  {item.traditional}
                </p>
                <p className="mt-3 text-sm font-semibold leading-relaxed text-[#1E1B4B]">
                  {item.accesslens}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
