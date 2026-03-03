import { TIERS } from "@/lib/mock-data";
import type { InsightCard as InsightCardType } from "@/lib/types";

export function InsightCards({
  cards,
  onViewPosts,
}: {
  cards: InsightCardType[];
  onViewPosts: (postIds: string[]) => void;
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {cards.map((card) => (
        <InsightCard key={card.id} card={card} onViewPosts={onViewPosts} />
      ))}
    </div>
  );
}

function InsightCard({
  card,
  onViewPosts,
}: {
  card: InsightCardType;
  onViewPosts: (postIds: string[]) => void;
}) {
  const tier = TIERS[card.tier];

  return (
    <article className={`rounded-xl border border-slate-200 bg-white p-5 sm:p-6 border-l-2 ${tier.borderClass}`}>
      <div className="flex items-center gap-2 mb-3">
        <span className="text-base">{card.emoji}</span>
        <h3 className="text-sm font-semibold text-slate-900">{card.title}</h3>
      </div>

      <p className="text-sm text-slate-600 leading-relaxed">{card.summary}</p>

      <div className="pt-3 mt-3 border-t border-slate-100">
        <button
          onClick={() => onViewPosts(card.postIds)}
          className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
        >
          See {card.postIds.length} post{card.postIds.length !== 1 ? "s" : ""}{" "}
          &rarr;
        </button>
      </div>
    </article>
  );
}
