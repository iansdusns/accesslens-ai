interface HeaderProps {
  onJumpToDemo: () => void;
}

export function Header({ onJumpToDemo }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/90 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        <a
          href="#audit"
          className="font-display whitespace-nowrap shrink-0 text-lg font-extrabold tracking-tight text-[#1E1B4B] focus-visible:rounded-md"
        >
          AccessLens AI
        </a>

        <nav
          aria-label="Primary"
          className="hidden items-center gap-7 text-sm font-semibold text-slate-600 md:flex"
        >
          <a
            href="#audit"
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#1E1B4B] hover:underline hover:underline-offset-4"
          >
            Audit
          </a>
          <a
            href="#simulator"
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#1E1B4B] hover:underline hover:underline-offset-4"
          >
            Simulator
          </a>
          <a
            href="#fixes"
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#1E1B4B] hover:underline hover:underline-offset-4"
          >
            Fixes
          </a>
          <a
            href="#compare"
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#1E1B4B] hover:underline hover:underline-offset-4"
          >
            Compare
          </a>
        </nav>

        <button
          type="button"
          onClick={onJumpToDemo}
          className="whitespace-nowrap shrink-0 inline-flex min-h-[40px] items-center justify-center rounded-lg bg-[#7C3AED] px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-[#6D28D9] cursor-pointer"
        >
          Try Live Sample
        </button>
      </div>
    </header>
  );
}
