"use client";

import { useState, useRef, useEffect } from "react";
import { useAuth } from "@/lib/auth-context";
import { TIERS } from "@/lib/mock-data";

const MAX_CHARS = 500;

export function ComposeModal({
  open,
  onClose,
  onPost,
}: {
  open: boolean;
  onClose: () => void;
  onPost: (content: string) => void;
}) {
  const { user } = useAuth();
  const [content, setContent] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const tierKey = user?.tier ?? "talent";
  const tier = TIERS[tierKey];
  const initials = user ? `${user.firstName[0]}${user.lastName[0]}` : "??";

  // Auto-focus textarea when modal opens
  useEffect(() => {
    if (open && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [open]);

  // Lock body scroll when open
  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  // Escape key to close
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    if (open) document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  function handlePost() {
    const trimmed = content.trim();
    if (!trimmed) return;
    onPost(trimmed);
    setContent("");
    onClose();
  }

  if (!open) return null;

  const charCount = content.length;
  const charColor =
    charCount >= MAX_CHARS
      ? "text-red-500"
      : charCount >= 450
        ? "text-amber-500"
        : "text-slate-400";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-lg rounded-xl border border-slate-200 bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between p-5 pb-0">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-full ${tier.bgClass} flex items-center justify-center text-white text-sm font-semibold shrink-0`}
            >
              {initials}
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">
                {user?.firstName ?? ""} {user?.lastName ?? ""}
              </p>
              <span
                className={`inline-flex items-center gap-1 text-xs ${tier.textClass}`}
              >
                <span className={`w-1 h-1 rounded-full ${tier.bgClass}`} />
                {user?.subtype ?? "Member"}
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 transition-colors cursor-pointer p-1"
          >
            <svg
              className="w-5 h-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Textarea */}
        <div className="p-5">
          <textarea
            ref={textareaRef}
            value={content}
            onChange={(e) =>
              setContent(e.target.value.slice(0, MAX_CHARS))
            }
            placeholder="Write something..."
            rows={5}
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-transparent transition-shadow resize-none"
          />
          <div className={`text-right text-xs mt-1 ${charColor}`}>
            {charCount} / {MAX_CHARS}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-5 py-4 border-t border-slate-100">
          <button
            onClick={() => {
              setContent("");
              onClose();
            }}
            className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={handlePost}
            disabled={!content.trim()}
            className={`rounded-lg px-6 py-2.5 text-sm font-medium transition-colors ${
              content.trim()
                ? "bg-slate-900 text-white hover:bg-slate-800 cursor-pointer"
                : "bg-slate-200 text-slate-400 cursor-not-allowed"
            }`}
          >
            Post
          </button>
        </div>
      </div>
    </div>
  );
}
