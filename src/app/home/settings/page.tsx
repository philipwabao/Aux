"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth-context";
import { TIERS } from "@/lib/mock-data";

// --- Inline form primitives ---

function Label({
  htmlFor,
  children,
}: {
  htmlFor: string;
  children: React.ReactNode;
}) {
  return (
    <label
      htmlFor={htmlFor}
      className="block text-sm font-medium text-slate-700 mb-1.5"
    >
      {children}
    </label>
  );
}

function Input({
  id,
  value,
  onChange,
  placeholder,
  type = "text",
  disabled,
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
  disabled?: boolean;
}) {
  return (
    <input
      type={type}
      id={id}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      disabled={disabled}
      className={`w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-transparent transition-shadow ${
        disabled ? "bg-slate-50 text-slate-500 cursor-not-allowed" : "bg-white"
      }`}
    />
  );
}

function TextArea({
  id,
  value,
  onChange,
  placeholder,
  maxLength,
  rows = 3,
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  maxLength: number;
  rows?: number;
}) {
  return (
    <div>
      <textarea
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value.slice(0, maxLength))}
        placeholder={placeholder}
        rows={rows}
        className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-transparent transition-shadow resize-none"
      />
      <p className="mt-1 text-xs text-slate-400 text-right">
        {value.length} / {maxLength}
      </p>
    </div>
  );
}

function Select({
  id,
  value,
  onChange,
  options,
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <select
      id={id}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-transparent transition-shadow cursor-pointer"
    >
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}

function Toggle({
  id,
  checked,
  onChange,
  label,
  description,
  disabled,
}: {
  id: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  description?: string;
  disabled?: boolean;
}) {
  return (
    <div className="flex items-center justify-between py-3">
      <div className="min-w-0 mr-4">
        <label
          htmlFor={id}
          className={`text-sm font-medium ${disabled ? "text-slate-400" : "text-slate-900"}`}
        >
          {label}
        </label>
        {description && (
          <p className="text-xs text-slate-500 mt-0.5">{description}</p>
        )}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors shrink-0 ${
          disabled
            ? "bg-slate-100 cursor-not-allowed"
            : checked
              ? "bg-slate-900 cursor-pointer"
              : "bg-slate-200 cursor-pointer"
        }`}
      >
        <span
          className={`inline-block h-4 w-4 rounded-full bg-white transition-transform shadow-sm ${
            checked ? "translate-x-6" : "translate-x-1"
          }`}
        />
      </button>
    </div>
  );
}

function SaveButton({
  saved,
  saving,
  onClick,
}: {
  saved: boolean;
  saving?: boolean;
  onClick: () => void;
}) {
  return (
    <div className="flex justify-end mt-6 pt-4 border-t border-slate-100">
      <button
        onClick={onClick}
        disabled={saving}
        className={`rounded-lg px-5 py-2 text-sm font-medium transition-colors cursor-pointer ${
          saved
            ? "bg-green-600 text-white"
            : saving
              ? "bg-slate-400 text-white cursor-not-allowed"
              : "bg-slate-900 text-white hover:bg-slate-800"
        }`}
      >
        {saved ? (
          <span className="flex items-center gap-1.5">
            <svg
              className="w-3.5 h-3.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
            Saved!
          </span>
        ) : saving ? (
          "Saving..."
        ) : (
          "Save changes"
        )}
      </button>
    </div>
  );
}

// --- Section interfaces ---

interface ProfileSettings {
  firstName: string;
  lastName: string;
  username: string;
  headline: string;
  intent: string;
  location: string;
  subtype: string;
}

interface AccountSettings {
  email: string;
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

interface NotificationSettings {
  emailNotifications: boolean;
  connections: boolean;
  postActivity: boolean;
  platformUpdates: boolean;
}

interface PrivacySettings {
  profileVisibility: "public" | "connections";
  showInDiscovery: boolean;
}

interface ExperimentsSettings {
  sponsoredContent: boolean;
}

const SECTIONS = [
  { id: "profile", label: "Profile" },
  { id: "account", label: "Account" },
  { id: "notifications", label: "Notifications" },
  { id: "privacy", label: "Privacy" },
  { id: "experiments", label: "Experiments" },
];

function SectionNav({
  active,
  onSelect,
}: {
  active: string;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2 mb-8">
      {SECTIONS.map((s) => (
        <button
          key={s.id}
          onClick={() => {
            onSelect(s.id);
            document
              .getElementById(s.id)
              ?.scrollIntoView({ behavior: "smooth" });
          }}
          className={`text-xs px-3 py-1.5 rounded-full border transition-colors cursor-pointer ${
            active === s.id
              ? "border-slate-900 bg-slate-900 text-white"
              : "border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50"
          }`}
        >
          {s.label}
        </button>
      ))}
    </div>
  );
}

function ProfileSection({
  settings,
  onChange,
  saved,
  saving,
  onSave,
  userTier,
}: {
  settings: ProfileSettings;
  onChange: (s: ProfileSettings) => void;
  saved: boolean;
  saving: boolean;
  onSave: () => void;
  userTier: string;
}) {
  const tier = TIERS[userTier as keyof typeof TIERS] ?? TIERS.talent;
  const subtypes = tier.subtypes;

  return (
    <section id="profile" className="scroll-mt-24">
      <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
        <h2 className="text-lg font-semibold text-slate-900 mb-1">Profile</h2>
        <p className="text-sm text-slate-500 mb-6">
          Manage how others see you on the platform.
        </p>
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="firstName">First name</Label>
              <Input
                id="firstName"
                value={settings.firstName}
                onChange={(v) => onChange({ ...settings, firstName: v })}
              />
            </div>
            <div>
              <Label htmlFor="lastName">Last name</Label>
              <Input
                id="lastName"
                value={settings.lastName}
                onChange={(v) => onChange({ ...settings, lastName: v })}
              />
            </div>
          </div>
          <div>
            <Label htmlFor="username">Username</Label>
            <Input
              id="username"
              value={settings.username}
              onChange={(v) => onChange({ ...settings, username: v })}
              placeholder=""
            />
          </div>
          <div>
            <Label htmlFor="headline">Headline</Label>
            <TextArea
              id="headline"
              value={settings.headline}
              onChange={(v) => onChange({ ...settings, headline: v })}
              placeholder="What do you do? Keep it short."
              maxLength={200}
              rows={2}
            />
          </div>
          <div>
            <Label htmlFor="intent">Intent</Label>
            <Input
              id="intent"
              value={settings.intent}
              onChange={(v) => onChange({ ...settings, intent: v })}
              placeholder="What are you here for? e.g. Open to roles, Hiring engineers"
            />
            <p className="mt-1 text-xs text-slate-400">
              A short signal that tells others why they should connect with you.
            </p>
          </div>
          <div>
            <Label htmlFor="location">Location</Label>
            <Input
              id="location"
              value={settings.location}
              onChange={(v) => onChange({ ...settings, location: v })}
              placeholder="City, State"
            />
          </div>
          <div>
            <Label htmlFor="subtype">Role type</Label>
            <Select
              id="subtype"
              value={settings.subtype}
              onChange={(v) => onChange({ ...settings, subtype: v })}
              options={subtypes.map((s) => ({ value: s, label: s }))}
            />
          </div>
        </div>
        <SaveButton saved={saved} saving={saving} onClick={onSave} />
      </div>
    </section>
  );
}

function AccountSection({
  settings,
  onChange,
  saved,
  onSave,
}: {
  settings: AccountSettings;
  onChange: (s: AccountSettings) => void;
  saved: boolean;
  onSave: () => void;
}) {
  const [deleteExpanded, setDeleteExpanded] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState("");
  const [deleteRequested, setDeleteRequested] = useState(false);

  const passwordError =
    settings.newPassword.length > 0 && settings.newPassword.length < 8
      ? "Password must be at least 8 characters"
      : settings.confirmPassword.length > 0 &&
          settings.newPassword !== settings.confirmPassword
        ? "Passwords do not match"
        : null;

  return (
    <section id="account" className="scroll-mt-24">
      <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
        <h2 className="text-lg font-semibold text-slate-900 mb-1">Account</h2>
        <p className="text-sm text-slate-500 mb-6">
          Manage your credentials and account status.
        </p>
        <div className="space-y-5">
          <div>
            <Label htmlFor="email">Email</Label>
            <div className="relative">
              <Input
                id="email"
                value={settings.email}
                onChange={() => {}}
                disabled
              />
              <svg
                className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0110 0v4" />
              </svg>
            </div>
          </div>
          <div>
            <Label htmlFor="currentPassword">Current password</Label>
            <Input
              id="currentPassword"
              type="password"
              value={settings.currentPassword}
              onChange={(v) => onChange({ ...settings, currentPassword: v })}
              placeholder="Enter current password"
            />
          </div>
          <div>
            <Label htmlFor="newPassword">New password</Label>
            <Input
              id="newPassword"
              type="password"
              value={settings.newPassword}
              onChange={(v) => onChange({ ...settings, newPassword: v })}
              placeholder="At least 8 characters"
            />
          </div>
          <div>
            <Label htmlFor="confirmPassword">Confirm new password</Label>
            <Input
              id="confirmPassword"
              type="password"
              value={settings.confirmPassword}
              onChange={(v) => onChange({ ...settings, confirmPassword: v })}
              placeholder="Re-enter new password"
            />
            {passwordError && (
              <p className="mt-1.5 text-xs text-red-500">{passwordError}</p>
            )}
          </div>
        </div>
        <SaveButton saved={saved} onClick={onSave} />

        {/* Danger zone */}
        <div className="mt-6 pt-6 border-t border-slate-100">
          <p className="text-xs font-medium tracking-widest uppercase text-slate-400 mb-3">
            Danger zone
          </p>
          {deleteRequested ? (
            <div className="rounded-lg border border-green-200 bg-green-50 p-4">
              <p className="text-sm text-green-800 font-medium">
                Account deletion requested.
              </p>
              <p className="text-xs text-green-600 mt-1">
                You&apos;ll receive a confirmation email within 24 hours.
              </p>
            </div>
          ) : !deleteExpanded ? (
            <button
              onClick={() => setDeleteExpanded(true)}
              className="text-sm text-red-500 hover:text-red-700 transition-colors cursor-pointer"
            >
              Delete my account
            </button>
          ) : (
            <div className="rounded-lg border border-red-200 bg-red-50 p-4">
              <p className="text-sm text-red-800 font-medium mb-1">
                This action is permanent
              </p>
              <p className="text-xs text-red-600 mb-4">
                All your data, posts, and connections will be permanently
                removed. This cannot be undone.
              </p>
              <div className="mb-3">
                <label
                  htmlFor="deleteConfirm"
                  className="block text-xs font-medium text-red-700 mb-1.5"
                >
                  Type DELETE to confirm
                </label>
                <input
                  id="deleteConfirm"
                  type="text"
                  value={deleteConfirm}
                  onChange={(e) => setDeleteConfirm(e.target.value)}
                  className="w-full rounded-lg border border-red-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition-shadow"
                  placeholder="DELETE"
                />
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => {
                    if (deleteConfirm === "DELETE") setDeleteRequested(true);
                  }}
                  disabled={deleteConfirm !== "DELETE"}
                  className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                    deleteConfirm === "DELETE"
                      ? "bg-red-600 text-white hover:bg-red-700 cursor-pointer"
                      : "bg-red-200 text-red-400 cursor-not-allowed"
                  }`}
                >
                  Permanently delete account
                </button>
                <button
                  onClick={() => {
                    setDeleteExpanded(false);
                    setDeleteConfirm("");
                  }}
                  className="text-sm text-slate-500 hover:text-slate-700 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function NotificationsSection({
  settings,
  onChange,
  saved,
  onSave,
}: {
  settings: NotificationSettings;
  onChange: (s: NotificationSettings) => void;
  saved: boolean;
  onSave: () => void;
}) {
  return (
    <section id="notifications" className="scroll-mt-24">
      <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
        <h2 className="text-lg font-semibold text-slate-900 mb-1">
          Notifications
        </h2>
        <p className="text-sm text-slate-500 mb-4">
          Choose what you get notified about.
        </p>
        <div className="divide-y divide-slate-100">
          <Toggle
            id="emailNotifications"
            checked={settings.emailNotifications}
            onChange={(v) =>
              onChange({
                ...settings,
                emailNotifications: v,
                connections: v ? settings.connections : false,
                postActivity: v ? settings.postActivity : false,
                platformUpdates: v ? settings.platformUpdates : false,
              })
            }
            label="Email notifications"
            description="Receive email updates about activity on your account"
          />
          <Toggle
            id="connections"
            checked={settings.connections}
            onChange={(v) => onChange({ ...settings, connections: v })}
            label="Connections"
            description="New connection requests and acceptances"
            disabled={!settings.emailNotifications}
          />
          <Toggle
            id="postActivity"
            checked={settings.postActivity}
            onChange={(v) => onChange({ ...settings, postActivity: v })}
            label="Post activity"
            description="Likes and comments on your posts"
            disabled={!settings.emailNotifications}
          />
          <Toggle
            id="platformUpdates"
            checked={settings.platformUpdates}
            onChange={(v) => onChange({ ...settings, platformUpdates: v })}
            label="Platform updates"
            description="News, features, and announcements"
            disabled={!settings.emailNotifications}
          />
        </div>
        <SaveButton saved={saved} onClick={onSave} />
      </div>
    </section>
  );
}

function PrivacySection({
  settings,
  onChange,
  saved,
  onSave,
  userTier,
}: {
  settings: PrivacySettings;
  onChange: (s: PrivacySettings) => void;
  saved: boolean;
  onSave: () => void;
  userTier: string;
}) {
  return (
    <section id="privacy" className="scroll-mt-24">
      <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
        <h2 className="text-lg font-semibold text-slate-900 mb-1">Privacy</h2>
        <p className="text-sm text-slate-500 mb-4">
          Control who can see your profile and find you.
        </p>
        <div className="space-y-5">
          <div>
            <Label htmlFor="profileVisibility">Profile visibility</Label>
            <Select
              id="profileVisibility"
              value={settings.profileVisibility}
              onChange={(v) =>
                onChange({
                  ...settings,
                  profileVisibility: v as "public" | "connections",
                })
              }
              options={[
                { value: "public", label: "Public \u2014 anyone can view your profile" },
                {
                  value: "connections",
                  label: "Connections only \u2014 only your connections can view",
                },
              ]}
            />
          </div>
          {userTier === "investor" && (
            <div className="divide-y divide-slate-100">
              <Toggle
                id="showInDiscovery"
                checked={settings.showInDiscovery}
                onChange={(v) => onChange({ ...settings, showInDiscovery: v })}
                label="Show in discovery"
                description="Allow others to find you in the Discover page"
              />
            </div>
          )}
        </div>
        <SaveButton saved={saved} onClick={onSave} />
      </div>
    </section>
  );
}

function ExperimentsSection({
  settings,
  onChange,
  saved,
  onSave,
}: {
  settings: ExperimentsSettings;
  onChange: (s: ExperimentsSettings) => void;
  saved: boolean;
  onSave: () => void;
}) {
  return (
    <section id="experiments" className="scroll-mt-24">
      <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex items-center gap-2 mb-1">
          <h2 className="text-lg font-semibold text-slate-900">Experiments</h2>
          <span className="text-[10px] font-medium uppercase tracking-wider text-amber-600 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded">
            Alpha
          </span>
        </div>
        <p className="text-sm text-slate-500 mb-4">
          Try new features before they launch. You can opt out anytime.
        </p>
        <div className="divide-y divide-slate-100">
          <Toggle
            id="sponsoredContent"
            checked={settings.sponsoredContent}
            onChange={(v) => onChange({ ...settings, sponsoredContent: v })}
            label="Sponsored content"
            description="Show promoted posts and spotlight ads from organizations"
          />
        </div>
        <SaveButton saved={saved} onClick={onSave} />
      </div>
    </section>
  );
}

// --- Main page ---

export default function SettingsPage() {
  const { user, refreshUser } = useAuth();
  const [activeSection, setActiveSection] = useState("profile");
  const [saving, setSaving] = useState(false);

  const [profile, setProfile] = useState<ProfileSettings>({
    firstName: "",
    lastName: "",
    username: "",
    headline: "",
    intent: "",
    location: "",
    subtype: "",
  });

  const [account, setAccount] = useState<AccountSettings>({
    email: "",
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [notifications, setNotifications] = useState<NotificationSettings>({
    emailNotifications: true,
    connections: true,
    postActivity: true,
    platformUpdates: true,
  });

  const [privacy, setPrivacy] = useState<PrivacySettings>({
    profileVisibility: "public",
    showInDiscovery: true,
  });

  const [experiments, setExperiments] = useState<ExperimentsSettings>({
    sponsoredContent: false,
  });

  const [savedFlags, setSavedFlags] = useState({
    profile: false,
    account: false,
    notifications: false,
    privacy: false,
    experiments: false,
  });

  // Populate form from auth user
  useEffect(() => {
    if (user) {
      setProfile({
        firstName: user.firstName,
        lastName: user.lastName,
        username: user.username,
        headline: user.headline ?? "",
        intent: user.intent ?? "",
        location: user.location ?? "",
        subtype: user.subtype,
      });
      setAccount((prev) => ({ ...prev, email: user.email }));
      setPrivacy((prev) => ({
        ...prev,
        showInDiscovery: user.discoverable,
      }));
    }
  }, [user]);

  async function handleSaveProfile() {
    if (!user) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/users/${user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: profile.firstName,
          lastName: profile.lastName,
          username: profile.username,
          headline: profile.headline,
          intent: profile.intent,
          location: profile.location,
          subtype: profile.subtype,
        }),
      });

      if (res.ok) {
        await refreshUser();
        setSavedFlags((f) => ({ ...f, profile: true }));
        setTimeout(() => setSavedFlags((f) => ({ ...f, profile: false })), 2000);
      }
    } catch {
      // error saving
    } finally {
      setSaving(false);
    }
  }

  async function handleSavePrivacy() {
    if (!user) return;
    try {
      const res = await fetch(`/api/users/${user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          discoverable: privacy.showInDiscovery,
        }),
      });

      if (res.ok) {
        await refreshUser();
        setSavedFlags((f) => ({ ...f, privacy: true }));
        setTimeout(() => setSavedFlags((f) => ({ ...f, privacy: false })), 2000);
      }
    } catch {
      // error saving
    }
  }

  function handleSave(section: keyof typeof savedFlags) {
    if (section === "profile") {
      handleSaveProfile();
      return;
    }
    if (section === "privacy") {
      handleSavePrivacy();
      return;
    }
    // For other sections (notifications, account, experiments) — local for now
    setSavedFlags((f) => ({ ...f, [section]: true }));
    setTimeout(() => {
      setSavedFlags((f) => ({ ...f, [section]: false }));
    }, 2000);
  }

  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
        <p className="text-sm text-slate-500 mt-1">
          Manage your profile, account, and preferences.
        </p>
      </div>

      <SectionNav active={activeSection} onSelect={setActiveSection} />

      <div className="space-y-6">
        <ProfileSection
          settings={profile}
          onChange={setProfile}
          saved={savedFlags.profile}
          saving={saving}
          onSave={() => handleSave("profile")}
          userTier={user?.tier ?? "talent"}
        />

        <AccountSection
          settings={account}
          onChange={setAccount}
          saved={savedFlags.account}
          onSave={() => handleSave("account")}
        />

        <NotificationsSection
          settings={notifications}
          onChange={setNotifications}
          saved={savedFlags.notifications}
          onSave={() => handleSave("notifications")}
        />

        <PrivacySection
          settings={privacy}
          onChange={setPrivacy}
          saved={savedFlags.privacy}
          onSave={() => handleSave("privacy")}
          userTier={user?.tier ?? "talent"}
        />

        <ExperimentsSection
          settings={experiments}
          onChange={setExperiments}
          saved={savedFlags.experiments}
          onSave={() => handleSave("experiments")}
        />
      </div>
    </div>
  );
}
