"use client";

import { useState, useEffect, useCallback } from "react";
import { TIERS } from "@/lib/mock-data";
import type { TierSlug } from "@/lib/types";

type Tab = "applications" | "bugs";

// ── Types matching API responses ─────────────────────────

interface ApplicationProfile {
  bio: string;
  accomplishment: string;
  scholar: string;
  github: string;
  orgName: string;
  orgRole: string;
  orgStage: string;
  orgBuilding: string;
  orgLookingFor: string;
  skills: string;
  yearsExperience: string;
  currentStatus: string;
  education: string;
  workExperience: string;
  talentLookingFor: string;
  investFocus: string;
  stagePreference: string;
  checkSize: string;
  portfolioHighlight: string;
}

interface Application {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  username: string;
  tier: TierSlug;
  subtype: string;
  status: string;
  location: string;
  createdAt: string;
  profile: ApplicationProfile | null;
}

interface BugReport {
  id: string;
  code: string;
  description: string;
  pageUrl: string;
  email: string;
  userName: string | null;
  userTier: TierSlug | null;
  status: "open" | "resolved" | "dismissed";
  createdAt: string;
}

// ── Main Page ────────────────────────────────────────────

export default function AdminPage() {
  const [tab, setTab] = useState<Tab>("applications");
  const [applications, setApplications] = useState<Application[]>([]);
  const [bugReports, setBugReports] = useState<BugReport[]>([]);
  const [loadingApps, setLoadingApps] = useState(true);
  const [loadingBugs, setLoadingBugs] = useState(true);
  const [approvedCount, setApprovedCount] = useState(0);
  const [rejectedCount, setRejectedCount] = useState(0);

  // Fetch pending applications
  const fetchApplications = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/applications?status=pending");
      if (res.ok) {
        const data = await res.json();
        setApplications(data.applications);
      }
    } catch {
      // keep empty
    } finally {
      setLoadingApps(false);
    }
  }, []);

  // Fetch approved/rejected counts
  const fetchCounts = useCallback(async () => {
    try {
      const [approvedRes, rejectedRes] = await Promise.all([
        fetch("/api/admin/applications?status=approved"),
        fetch("/api/admin/applications?status=rejected"),
      ]);
      if (approvedRes.ok) {
        const data = await approvedRes.json();
        setApprovedCount(data.count);
      }
      if (rejectedRes.ok) {
        const data = await rejectedRes.json();
        setRejectedCount(data.count);
      }
    } catch {
      // keep defaults
    }
  }, []);

  // Fetch bug reports
  const fetchBugReports = useCallback(async () => {
    try {
      const res = await fetch("/api/bugs");
      if (res.ok) {
        const data = await res.json();
        setBugReports(data.reports);
      }
    } catch {
      // keep empty
    } finally {
      setLoadingBugs(false);
    }
  }, []);

  useEffect(() => {
    fetchApplications();
    fetchCounts();
    fetchBugReports();
  }, [fetchApplications, fetchCounts, fetchBugReports]);

  // Approve / reject handlers
  async function handleApprove(id: string) {
    try {
      const res = await fetch(`/api/admin/applications/${id}/approve`, {
        method: "POST",
      });
      if (res.ok) {
        setApplications((prev) => prev.filter((a) => a.id !== id));
        setApprovedCount((c) => c + 1);
      }
    } catch {
      // keep current state
    }
  }

  async function handleReject(id: string) {
    try {
      const res = await fetch(`/api/admin/applications/${id}/reject`, {
        method: "POST",
      });
      if (res.ok) {
        setApplications((prev) => prev.filter((a) => a.id !== id));
        setRejectedCount((c) => c + 1);
      }
    } catch {
      // keep current state
    }
  }

  // Bug status handler
  async function handleBugStatus(id: string, status: "resolved" | "dismissed") {
    try {
      const res = await fetch("/api/bugs", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      if (res.ok) {
        setBugReports((prev) =>
          prev.map((b) => (b.id === id ? { ...b, status } : b))
        );
      }
    } catch {
      // keep current state
    }
  }

  const openBugs = bugReports.filter((b) => b.status === "open").length;

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="border-b border-slate-200 bg-white">
        <div className="max-w-3xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-0.5">
              <div className="w-1.5 h-3.5 rounded-full bg-cyan-400" />
              <div className="w-1.5 h-3.5 rounded-full bg-blue-500" />
              <div className="w-1.5 h-3.5 rounded-full bg-purple-500" />
            </div>
            <span className="text-sm font-bold text-slate-900">Auxerta</span>
            <span className="text-sm text-slate-400 ml-1">Admin</span>
          </div>
          <div className="flex items-center gap-4 text-xs text-slate-500">
            <span>
              <span className="font-semibold text-slate-900">{applications.length}</span> pending
            </span>
            <span className="text-slate-300">&middot;</span>
            <span>
              <span className="font-semibold text-green-600">{approvedCount}</span> approved
            </span>
            <span className="text-slate-300">&middot;</span>
            <span>
              <span className="font-semibold text-red-500">{rejectedCount}</span> rejected
            </span>
          </div>
        </div>

        {/* Tabs */}
        <div className="max-w-3xl mx-auto px-6 flex gap-0">
          <button
            onClick={() => setTab("applications")}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors cursor-pointer ${
              tab === "applications"
                ? "border-slate-900 text-slate-900"
                : "border-transparent text-slate-400 hover:text-slate-600"
            }`}
          >
            Applications
          </button>
          <button
            onClick={() => setTab("bugs")}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors cursor-pointer flex items-center gap-2 ${
              tab === "bugs"
                ? "border-slate-900 text-slate-900"
                : "border-transparent text-slate-400 hover:text-slate-600"
            }`}
          >
            Bug Reports
            {openBugs > 0 && (
              <span className="bg-red-100 text-red-600 text-xs font-semibold px-1.5 py-0.5 rounded-full">
                {openBugs}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-3xl mx-auto px-6 py-8">
        {tab === "applications" && (
          <ApplicationsTab
            applications={applications}
            loading={loadingApps}
            onApprove={handleApprove}
            onReject={handleReject}
          />
        )}
        {tab === "bugs" && (
          <BugReportsTab
            reports={bugReports}
            loading={loadingBugs}
            onUpdateStatus={handleBugStatus}
          />
        )}
      </div>
    </div>
  );
}

// ── Applications Tab ─────────────────────────────────────

function ApplicationsTab({
  applications,
  loading,
  onApprove,
  onReject,
}: {
  applications: Application[];
  loading: boolean;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
}) {
  return (
    <>
      <h1 className="text-xl font-bold text-slate-900">Application review</h1>
      <p className="text-sm text-slate-500 mt-1">
        {applications.length} application{applications.length !== 1 ? "s" : ""} pending review
      </p>

      {loading ? (
        <div className="mt-8 text-center text-sm text-slate-400">
          Loading applications...
        </div>
      ) : applications.length === 0 ? (
        <div className="mt-8 rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-sm font-medium text-slate-500">No pending applications</p>
          <p className="text-xs text-slate-400 mt-1">
            All applications have been reviewed.
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {applications.map((app) => (
            <ApplicantCard
              key={app.id}
              application={app}
              onApprove={() => onApprove(app.id)}
              onReject={() => onReject(app.id)}
            />
          ))}
        </div>
      )}
    </>
  );
}

// ── Bug Reports Tab ──────────────────────────────────────

function BugReportsTab({
  reports,
  loading,
  onUpdateStatus,
}: {
  reports: BugReport[];
  loading: boolean;
  onUpdateStatus: (id: string, status: "resolved" | "dismissed") => void;
}) {
  const [expanded, setExpanded] = useState<string | null>(null);

  const openReports = reports.filter((r) => r.status === "open");
  const closedReports = reports.filter((r) => r.status !== "open");

  return (
    <>
      <h1 className="text-xl font-bold text-slate-900">Bug reports</h1>
      <p className="text-sm text-slate-500 mt-1">
        {openReports.length} open report{openReports.length !== 1 ? "s" : ""}
      </p>

      {loading ? (
        <div className="mt-8 text-center text-sm text-slate-400">
          Loading bug reports...
        </div>
      ) : reports.length === 0 ? (
        <div className="mt-8 rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-sm font-medium text-slate-500">No bug reports</p>
          <p className="text-xs text-slate-400 mt-1">
            No bugs have been reported yet.
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {/* Open bugs first */}
          {openReports.map((report) => (
            <BugReportCard
              key={report.id}
              report={report}
              isExpanded={expanded === report.id}
              onToggle={() => setExpanded(expanded === report.id ? null : report.id)}
              onResolve={() => onUpdateStatus(report.id, "resolved")}
              onDismiss={() => onUpdateStatus(report.id, "dismissed")}
            />
          ))}

          {/* Closed bugs */}
          {closedReports.length > 0 && (
            <>
              <p className="text-xs font-medium tracking-widest uppercase text-slate-400 pt-4">
                Resolved / Dismissed
              </p>
              {closedReports.map((report) => (
                <BugReportCard
                  key={report.id}
                  report={report}
                  isExpanded={expanded === report.id}
                  onToggle={() => setExpanded(expanded === report.id ? null : report.id)}
                  onResolve={() => onUpdateStatus(report.id, "resolved")}
                  onDismiss={() => onUpdateStatus(report.id, "dismissed")}
                />
              ))}
            </>
          )}
        </div>
      )}
    </>
  );
}

function BugReportCard({
  report,
  isExpanded,
  onToggle,
  onResolve,
  onDismiss,
}: {
  report: BugReport;
  isExpanded: boolean;
  onToggle: () => void;
  onResolve: () => void;
  onDismiss: () => void;
}) {
  const isOpen = report.status === "open";

  return (
    <div
      className={`rounded-xl border bg-white overflow-hidden transition-colors ${
        isOpen ? "border-slate-200" : "border-slate-100 opacity-60"
      }`}
    >
      <button
        onClick={onToggle}
        className="w-full px-5 py-4 flex items-center justify-between text-left cursor-pointer"
      >
        <div className="flex items-center gap-3 min-w-0">
          <span className="text-xs font-mono font-semibold text-slate-500 shrink-0">
            {report.code}
          </span>
          <p className="text-sm text-slate-700 truncate">{report.description}</p>
        </div>
        <div className="flex items-center gap-3 shrink-0 ml-4">
          <span
            className={`text-xs px-2 py-0.5 rounded-full font-medium ${
              report.status === "open"
                ? "bg-amber-50 text-amber-700 border border-amber-200"
                : report.status === "resolved"
                ? "bg-green-50 text-green-700 border border-green-200"
                : "bg-slate-100 text-slate-500 border border-slate-200"
            }`}
          >
            {report.status}
          </span>
          <svg
            className={`w-4 h-4 text-slate-400 transition-transform ${isExpanded ? "rotate-180" : ""}`}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </div>
      </button>

      {isExpanded && (
        <div className="px-5 pb-4 border-t border-slate-100 pt-4">
          <p className="text-sm text-slate-600 leading-relaxed">{report.description}</p>

          <div className="mt-4 flex items-center gap-4 text-xs text-slate-400">
            <span>{report.userName ?? report.email}</span>
            <span className="text-slate-200">&middot;</span>
            <span>{report.pageUrl}</span>
            <span className="text-slate-200">&middot;</span>
            <span>{formatTimestamp(report.createdAt)}</span>
          </div>

          {isOpen && (
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
              <button
                onClick={onDismiss}
                className="text-xs px-3 py-1.5 rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Dismiss
              </button>
              <button
                onClick={onResolve}
                className="text-xs px-3 py-1.5 rounded-lg bg-green-600 text-white hover:bg-green-700 transition-colors cursor-pointer"
              >
                Resolve
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ── Applicant Card ───────────────────────────────────────

function ApplicantCard({
  application,
  onApprove,
  onReject,
}: {
  application: Application;
  onApprove: () => void;
  onReject: () => void;
}) {
  const tier = TIERS[application.tier];
  const initials = `${application.firstName[0]}${application.lastName[0]}`;
  const profile = application.profile;

  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
      {/* Tier accent */}
      <div className={`h-1 w-full ${tier.bgClass}`} />

      <div className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-full ${tier.bgClass} flex items-center justify-center text-white text-sm font-semibold shrink-0`}
            >
              {initials}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <p className="text-sm font-semibold text-slate-900">
                  {application.firstName} {application.lastName}
                </p>
                <span
                  className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full border ${tier.borderClass} ${tier.textClass}`}
                >
                  <span className={`w-1 h-1 rounded-full ${tier.bgClass}`} />
                  {application.subtype}
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
                <span>{application.email}</span>
                <span>&middot;</span>
                <span>{application.location || "No location"}</span>
              </div>
            </div>
          </div>
          <span className="text-xs text-slate-400 shrink-0">
            {formatTimestamp(application.createdAt)}
          </span>
        </div>

        {/* Bio */}
        {profile?.bio && (
          <div className="mt-4">
            <p className="text-xs font-medium tracking-widest uppercase text-slate-400 mb-1.5">
              About
            </p>
            <p className="text-sm text-slate-600 leading-relaxed">{profile.bio}</p>
          </div>
        )}

        {/* Accomplishment */}
        {profile?.accomplishment && (
          <div className="mt-3">
            <p className="text-xs font-medium tracking-widest uppercase text-slate-400 mb-1.5">
              Accomplishment
            </p>
            <p className="text-sm text-slate-600 leading-relaxed">{profile.accomplishment}</p>
          </div>
        )}

        {/* Links */}
        {(profile?.scholar || profile?.github) && (
          <div className="flex items-center gap-3 mt-3 text-xs text-slate-400">
            {profile.github && <span>{profile.github}</span>}
            {profile.scholar && <span>{profile.scholar}</span>}
          </div>
        )}

        {/* Tier-specific details */}
        {profile && (
          <div className="mt-4 pt-4 border-t border-slate-100">
            {application.tier === "organization" && <OrgDetails profile={profile} />}
            {application.tier === "talent" && <TalentDetails profile={profile} />}
            {application.tier === "investor" && <InvestorDetails profile={profile} />}
          </div>
        )}

        {/* Actions */}
        <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-end gap-2">
          <button
            onClick={onReject}
            className="text-sm px-4 py-2 rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            Reject
          </button>
          <button
            onClick={onApprove}
            className="text-sm px-4 py-2 rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            Approve
          </button>
        </div>
      </div>
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  if (!value) return null;
  return (
    <div>
      <p className="text-xs text-slate-400 mb-0.5">{label}</p>
      <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">{value}</p>
    </div>
  );
}

function OrgDetails({ profile }: { profile: ApplicationProfile }) {
  return (
    <div className="space-y-3">
      <p className="text-xs font-medium tracking-widest uppercase text-slate-400">
        Organization
      </p>
      <div className="flex items-center gap-3 text-sm text-slate-600">
        {profile.orgName && <span className="font-medium">{profile.orgName}</span>}
        {profile.orgRole && (
          <>
            <span className="text-slate-300">&middot;</span>
            <span>{profile.orgRole}</span>
          </>
        )}
        {profile.orgStage && (
          <>
            <span className="text-slate-300">&middot;</span>
            <span>{profile.orgStage}</span>
          </>
        )}
      </div>
      <DetailRow label="Building" value={profile.orgBuilding} />
      <DetailRow label="Looking for" value={profile.orgLookingFor} />
    </div>
  );
}

function TalentDetails({ profile }: { profile: ApplicationProfile }) {
  return (
    <div className="space-y-3">
      <p className="text-xs font-medium tracking-widest uppercase text-slate-400">
        Talent
      </p>
      <div className="flex items-center gap-3 text-sm text-slate-600 flex-wrap">
        {profile.skills && <span className="font-medium">{profile.skills}</span>}
        {profile.yearsExperience && (
          <>
            <span className="text-slate-300">&middot;</span>
            <span>{profile.yearsExperience} years</span>
          </>
        )}
        {profile.currentStatus && (
          <>
            <span className="text-slate-300">&middot;</span>
            <span>{profile.currentStatus}</span>
          </>
        )}
      </div>
      <DetailRow label="Education" value={profile.education} />
      <DetailRow label="Experience" value={profile.workExperience} />
      <DetailRow label="Looking for" value={profile.talentLookingFor} />
    </div>
  );
}

function InvestorDetails({ profile }: { profile: ApplicationProfile }) {
  return (
    <div className="space-y-3">
      <p className="text-xs font-medium tracking-widest uppercase text-slate-400">
        Investor
      </p>
      <div className="flex items-center gap-3 text-sm text-slate-600 flex-wrap">
        {profile.investFocus && <span className="font-medium">{profile.investFocus}</span>}
        {profile.stagePreference && (
          <>
            <span className="text-slate-300">&middot;</span>
            <span>{profile.stagePreference}</span>
          </>
        )}
        {profile.checkSize && (
          <>
            <span className="text-slate-300">&middot;</span>
            <span>{profile.checkSize}</span>
          </>
        )}
      </div>
      <DetailRow label="Portfolio" value={profile.portfolioHighlight} />
    </div>
  );
}

// ── Helpers ──────────────────────────────────────────────

function formatTimestamp(isoString: string): string {
  try {
    const date = new Date(isoString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMinutes = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMinutes < 1) return "Just now";
    if (diffMinutes < 60) return `${diffMinutes}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  } catch {
    return isoString;
  }
}
