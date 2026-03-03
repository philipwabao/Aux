export function MobileHeader({ onMenuToggle }: { onMenuToggle: () => void }) {
  return (
    <header className="sticky top-0 z-40 flex items-center justify-between border-b border-slate-200 bg-white/80 backdrop-blur-sm px-4 py-3 lg:hidden">
      <button
        onClick={onMenuToggle}
        className="p-1.5 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
        aria-label="Open menu"
      >
        <svg
          className="w-5 h-5 text-slate-700"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <line x1="3" y1="12" x2="21" y2="12" />
          <line x1="3" y1="6" x2="21" y2="6" />
          <line x1="3" y1="18" x2="21" y2="18" />
        </svg>
      </button>
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-0.5">
          <div className="w-1.5 h-4 rounded-full bg-cyan-400" />
          <div className="w-1.5 h-4 rounded-full bg-blue-500" />
          <div className="w-1.5 h-4 rounded-full bg-purple-500" />
        </div>
        <span className="text-sm font-bold text-slate-900">Auxerta Social</span>
      </div>
      <div className="w-8" />
    </header>
  );
}
