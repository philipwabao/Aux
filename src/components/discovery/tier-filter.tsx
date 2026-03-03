import type { TierSlug } from "@/lib/types";

type FilterValue = TierSlug | "all";

interface FilterOption {
  value: FilterValue;
  label: string;
  dotClass?: string;
}

const filters: FilterOption[] = [
  { value: "all", label: "All" },
  { value: "organization", label: "Organizations", dotClass: "bg-cyan-400" },
  { value: "talent", label: "Talent", dotClass: "bg-blue-500" },
  { value: "investor", label: "Investors", dotClass: "bg-purple-500" },
];

export function TierFilter({
  active,
  onChange,
}: {
  active: FilterValue;
  onChange: (value: FilterValue) => void;
}) {
  return (
    <div className="flex gap-2">
      {filters.map((filter) => {
        const isActive = active === filter.value;
        return (
          <button
            key={filter.value}
            onClick={() => onChange(filter.value)}
            className={`inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border transition-colors cursor-pointer ${
              isActive
                ? "border-slate-900 bg-slate-900 text-white"
                : "border-slate-200 text-slate-500 hover:border-slate-300"
            }`}
          >
            {filter.dotClass && (
              <span className={`w-1.5 h-1.5 rounded-full ${filter.dotClass}`} />
            )}
            {filter.label}
          </button>
        );
      })}
    </div>
  );
}
