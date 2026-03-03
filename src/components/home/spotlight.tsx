import Link from "next/link";
import { TIERS } from "@/lib/mock-data";
import type { SpotlightAd, TierSlug } from "@/lib/types";

// Rotate through Auxerta's three tier colors based on the day
function getDailyTier(): TierSlug {
  const tiers: TierSlug[] = ["organization", "talent", "investor"]; // cyan, blue, purple
  const dayOfYear = Math.floor(
    (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000
  );
  return tiers[dayOfYear % 3];
}

export function Spotlight({ ads }: { ads: SpotlightAd[] }) {
  if (ads.length === 0) return null;

  const dailyTier = getDailyTier();

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs font-medium tracking-widest uppercase text-slate-400">
          Spotlight
        </p>
        <span className="text-[10px] text-slate-400">Promoted</span>
      </div>
      <div className="space-y-3">
        {ads.map((ad) => {
          const tier = TIERS[dailyTier];
          return (
            <div
              key={ad.id}
              className={`rounded-xl border bg-white p-5 sm:p-6 ${tier.borderClass}`}
            >
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 rounded-lg bg-slate-900 flex items-center justify-center shrink-0">
                  <div className="flex items-center gap-[2px]">
                    <div className="w-[3px] h-[12px] rounded-full bg-cyan-400" />
                    <div className="w-[3px] h-[12px] rounded-full bg-blue-500" />
                    <div className="w-[3px] h-[12px] rounded-full bg-purple-500" />
                  </div>
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {ad.orgName}
                  </p>
                  <p className={`text-xs ${tier.textClass}`}>{ad.tagline}</p>
                </div>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed mt-2">
                {ad.description}
              </p>
              {ad.ctaHref ? (
                <Link
                  href={ad.ctaHref}
                  className={`mt-4 inline-block text-sm font-medium ${tier.textClass} hover:opacity-80 transition-opacity`}
                >
                  {ad.cta} &rarr;
                </Link>
              ) : (
                <button
                  className={`mt-4 text-sm font-medium ${tier.textClass} hover:opacity-80 transition-opacity cursor-pointer`}
                >
                  {ad.cta} &rarr;
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
