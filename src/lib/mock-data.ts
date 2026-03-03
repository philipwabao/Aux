import type { Tier, TierSlug, NavItem } from "./types";

export const TIERS: Record<TierSlug, Tier> = {
  organization: {
    slug: "organization",
    label: "Organizations",
    bgClass: "bg-cyan-400",
    textClass: "text-cyan-400",
    borderClass: "border-cyan-400/30",
    visible: true,
    subtypes: ["Founder", "For-profit", "Non-profit"],
  },
  talent: {
    slug: "talent",
    label: "Talent",
    bgClass: "bg-blue-500",
    textClass: "text-blue-500",
    borderClass: "border-blue-500/30",
    visible: true,
    subtypes: ["Engineer", "Researcher", "Professional"],
  },
  investor: {
    slug: "investor",
    label: "Investors",
    bgClass: "bg-purple-500",
    textClass: "text-purple-500",
    borderClass: "border-purple-500/30",
    visible: false,
    subtypes: ["VC", "Family Office", "Angel"],
  },
};

export const NAV_ITEMS: NavItem[] = [
  { label: "Home", href: "/home", icon: "home" },
  { label: "Discover", href: "/home/discover", icon: "discover" },
  { label: "Messages", href: "/home/messages", icon: "messages" },
  { label: "Settings", href: "/home/settings", icon: "settings" },
];
