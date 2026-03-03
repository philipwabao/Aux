"use client";

import { useState, useRef, useEffect } from "react";

export function BugReportWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [description, setDescription] = useState("");
  const [state, setState] = useState<"idle" | "submitting" | "done">("idle");
  const [bugCode, setBugCode] = useState("");
  const panelRef = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        if (state !== "submitting") {
          setIsOpen(false);
          setState("idle");
          setDescription("");
        }
      }
    }
    if (isOpen) document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [isOpen, state]);

  // Auto-close after submission
  useEffect(() => {
    if (state === "done") {
      const timer = setTimeout(() => {
        setIsOpen(false);
        setState("idle");
        setDescription("");
        setBugCode("");
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [state]);

  async function handleSubmit() {
    if (!description.trim()) return;
    setState("submitting");

    try {
      const res = await fetch("/api/bugs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          description: description.trim(),
          pageUrl: window.location.href,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setBugCode(data.code);
        setState("done");
      } else {
        setState("idle");
      }
    } catch {
      setState("idle");
    }
  }

  return (
    <div className="fixed bottom-8 right-8 lg:bottom-8 lg:right-8 z-30 max-[1023px]:bottom-24 max-[1023px]:right-4" ref={panelRef}>
      {/* Panel */}
      {isOpen && (
        <div className="absolute bottom-14 right-0 w-80 rounded-xl border border-slate-200 bg-white shadow-lg overflow-hidden">
          {state === "done" ? (
            /* Success state */
            <div className="p-5 text-center">
              <div className="w-10 h-10 rounded-full bg-green-50 border border-green-200 flex items-center justify-center mx-auto mb-3">
                <svg className="w-5 h-5 text-green-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </div>
              <p className="text-sm font-medium text-slate-900">Report submitted</p>
              <p className="text-xs text-slate-500 mt-1">Your bug code:</p>
              <p className="text-sm font-mono font-semibold text-slate-800 mt-1 bg-slate-50 rounded-lg px-3 py-1.5 inline-block">{bugCode}</p>
              <p className="text-xs text-slate-400 mt-2">Save this code for reference</p>
            </div>
          ) : (
            /* Form state */
            <div className="p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-slate-900">Report a bug</h3>
                <button
                  onClick={() => { setIsOpen(false); setDescription(""); }}
                  className="text-slate-400 hover:text-slate-600 transition-colors"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>

              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the issue..."
                rows={4}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-300 focus:border-transparent resize-none"
                disabled={state === "submitting"}
                autoFocus
              />

              <div className="flex items-center justify-between mt-3">
                <p className="text-xs text-slate-400">
                  Page: {typeof window !== "undefined" ? window.location.pathname : ""}
                </p>
                <button
                  onClick={handleSubmit}
                  disabled={!description.trim() || state === "submitting"}
                  className="rounded-lg bg-slate-900 px-4 py-1.5 text-xs font-medium text-white hover:bg-slate-800 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {state === "submitting" ? "Sending..." : "Submit"}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Floating button */}
      <button
        onClick={() => {
          setIsOpen(!isOpen);
          if (isOpen) {
            setState("idle");
            setDescription("");
          }
        }}
        className="w-11 h-11 rounded-full bg-slate-900 text-white shadow-lg hover:bg-slate-800 transition-all hover:scale-105 flex items-center justify-center"
        title="Report a bug"
      >
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M8 2l1.88 1.88" />
          <path d="M14.12 3.88L16 2" />
          <path d="M9 7.13v-1a3.003 3.003 0 116 0v1" />
          <path d="M12 20c-3.3 0-6-2.7-6-6v-3a4 4 0 014-4h4a4 4 0 014 4v3c0 3.3-2.7 6-6 6" />
          <path d="M12 20v-9" />
          <path d="M6.53 9C4.6 8.8 3 7.1 3 5" />
          <path d="M6 13H2" />
          <path d="M3 21c0-2.1 1.7-3.9 3.8-4" />
          <path d="M20.97 5c0 2.1-1.6 3.8-3.5 4" />
          <path d="M22 13h-4" />
          <path d="M17.2 17c2.1.1 3.8 1.9 3.8 4" />
        </svg>
      </button>
    </div>
  );
}
