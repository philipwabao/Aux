"use client";

import { useState } from "react";
import { FloatingDock } from "./floating-dock";
import { BugReportWidget } from "./bug-report-widget";
import { useAuth } from "@/lib/auth-context";

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [reviewDismissed, setReviewDismissed] = useState(false);

  const underReview =
    user?.status === "pending" && !!user.profile?.bio;
  const showReviewBanner = underReview && !reviewDismissed;

  return (
    <div className="min-h-screen">
      <FloatingDock />

      {/* Under review banner — dismissible, shown after user submits verification */}
      {showReviewBanner && (
        <div className="fixed top-0 left-0 right-0 z-[60] bg-green-600 text-white">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 min-w-0">
              <svg
                className="w-4 h-4 text-green-200 shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
              <p className="text-sm font-medium">
                Application submitted — under review. We&apos;ll notify you at{" "}
                <span className="font-semibold">{user?.email}</span>
              </p>
            </div>
            <button
              onClick={() => setReviewDismissed(true)}
              className="shrink-0 text-green-200 hover:text-white transition-colors cursor-pointer"
              aria-label="Dismiss"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        </div>
      )}

      {/* Main content */}
      <main
        className={`${showReviewBanner ? "pt-30" : "pt-20"} pb-24 lg:pb-8 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto`}
      >
        {children}
      </main>

      <BugReportWidget />
    </div>
  );
}
