import { TIERS } from "@/lib/mock-data";
import type { DigestEvent } from "@/lib/types";

const ICONS: Record<DigestEvent["icon"], React.ReactNode> = {
  rocket: (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 00-2.91-.09z" />
      <path d="M12 15l-3-3a22 22 0 012-3.95A12.88 12.88 0 0122 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 01-4 2z" />
      <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0" />
      <path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" />
    </svg>
  ),
  briefcase: (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
      <path d="M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16" />
    </svg>
  ),
  trending: (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
      <polyline points="17 6 23 6 23 12" />
    </svg>
  ),
  clock: (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  ),
  users: (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 00-3-3.87" />
      <path d="M16 3.13a4 4 0 010 7.75" />
    </svg>
  ),
};

export function NetworkPulse({
  events,
  onEventClick,
}: {
  events: DigestEvent[];
  onEventClick?: (postId: string) => void;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
      <p className="text-xs font-medium tracking-widest uppercase text-slate-400 mb-4">
        Activity
      </p>
      <div className="space-y-1">
        {events.map((event) => {
          const tier = TIERS[event.tier];
          const clickable = !!event.postId;

          return (
            <button
              key={event.id}
              onClick={() => clickable && onEventClick?.(event.postId!)}
              className={`flex items-center gap-3 w-full text-left py-2 px-2 rounded-lg transition-colors ${
                clickable
                  ? "hover:bg-slate-50 cursor-pointer"
                  : "cursor-default"
              }`}
            >
              <span className={tier.textClass}>{ICONS[event.icon]}</span>
              <span className="text-sm text-slate-700">{event.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
