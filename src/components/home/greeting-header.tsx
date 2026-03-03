"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth-context";
import { getGreeting } from "@/lib/digest-helpers";

export function GreetingHeader() {
  const { user } = useAuth();
  const greeting = getGreeting(user?.firstName ?? "there");

  const [stats, setStats] = useState({ views: 0, connections: 0, pending: 0 });

  useEffect(() => {
    async function loadStats() {
      try {
        const res = await fetch("/api/users/stats");
        if (res.ok) {
          const data = await res.json();
          setStats(data);
        }
      } catch {
        // stats unavailable — keep zeros
      }
    }
    if (user) loadStats();
  }, [user]);

  return (
    <div>
      <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
        {greeting}
      </h1>
      <p className="text-sm text-slate-500 mt-1">
        Overview
      </p>
      <div className="flex items-center gap-4 mt-4 text-xs text-slate-500">
        <span>
          <span className="font-semibold text-slate-900">
            {stats.views}
          </span>{" "}
          views
        </span>
        <span className="text-slate-300">&middot;</span>
        <span>
          <span className="font-semibold text-slate-900">
            {stats.connections}
          </span>{" "}
          connections
        </span>
        <span className="text-slate-300">&middot;</span>
        <span>
          <span className="font-semibold text-slate-900">
            {stats.pending}
          </span>{" "}
          pending
        </span>
      </div>
    </div>
  );
}
