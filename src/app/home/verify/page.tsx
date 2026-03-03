"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { TIERS } from "@/lib/mock-data";
import type { TierSlug } from "@/lib/types";
import {
  EMPTY_FORM,
  type VerifyFormData,
} from "@/lib/verify-mock-data";

const STEPS = ["Choose Your Tier", "Basics", "Details", "Preview"];

// --- Reusable form elements ---

function Label({ htmlFor, children, required }: { htmlFor: string; children: React.ReactNode; required?: boolean }) {
  return (
    <label htmlFor={htmlFor} className="block text-sm font-medium text-slate-700 mb-1.5">
      {children}
      {required && <span className="text-red-400 ml-0.5">*</span>}
    </label>
  );
}

function Input({ id, value, onChange, placeholder, type = "text", required }: {
  id: string; value: string; onChange: (v: string) => void; placeholder?: string; type?: string; required?: boolean;
}) {
  return (
    <input
      type={type}
      id={id}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      required={required}
      placeholder={placeholder}
      className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-transparent transition-shadow"
    />
  );
}

function TextArea({ id, value, onChange, placeholder, maxLength, rows = 4 }: {
  id: string; value: string; onChange: (v: string) => void; placeholder?: string; maxLength: number; rows?: number;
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
        {value.length} / {maxLength} characters
      </p>
    </div>
  );
}

function Select({ id, value, onChange, options, placeholder }: {
  id: string; value: string; onChange: (v: string) => void; options: string[]; placeholder?: string;
}) {
  return (
    <select
      id={id}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-transparent transition-shadow cursor-pointer"
    >
      <option value="">{placeholder || "Select..."}</option>
      {options.map((opt) => (
        <option key={opt} value={opt}>{opt}</option>
      ))}
    </select>
  );
}

// --- Step indicator ---

function StepIndicator({ current, total }: { current: number; total: number }) {
  return (
    <div className="flex items-center justify-center gap-2 mb-8">
      {Array.from({ length: total }, (_, i) => (
        <div key={i} className="flex items-center gap-2">
          <div
            className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium transition-colors ${
              i < current
                ? "bg-slate-900 text-white"
                : i === current
                ? "bg-slate-900 text-white"
                : "bg-slate-200 text-slate-500"
            }`}
          >
            {i < current ? (
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            ) : (
              i + 1
            )}
          </div>
          {i < total - 1 && (
            <div className={`w-8 h-0.5 ${i < current ? "bg-slate-900" : "bg-slate-200"}`} />
          )}
        </div>
      ))}
    </div>
  );
}

// --- Step 1: Choose Tier ---

function StepTier({ form, setForm }: { form: VerifyFormData; setForm: (f: VerifyFormData) => void }) {
  const tiers: { slug: TierSlug; desc: string }[] = [
    { slug: "organization", desc: "You're building or you're part of one. Represent your org." },
    { slug: "talent", desc: "Looking for your next opportunity. Get discovered." },
    { slug: "investor", desc: "Browse talent and organizations. On your terms." },
  ];

  return (
    <div>
      <h2 className="text-2xl font-bold text-slate-900 mb-2">Choose your tier</h2>
      <p className="text-sm text-slate-500 mb-8">
        This determines how you appear on the platform. You can switch tiers later with approval.
      </p>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {tiers.map(({ slug, desc }) => {
          const tier = TIERS[slug];
          const selected = form.tier === slug;
          return (
            <button
              key={slug}
              onClick={() => setForm({ ...form, tier: slug, subtype: "" })}
              className={`text-left rounded-xl border-2 p-6 transition-all cursor-pointer ${
                selected
                  ? `${tier.borderClass} bg-white shadow-sm`
                  : "border-slate-200 bg-white hover:border-slate-300"
              }`}
            >
              <div className="flex items-center gap-2 mb-2">
                <div className={`w-2 h-6 rounded-full ${tier.bgClass}`} />
                <span className="font-semibold text-slate-900">{tier.label}</span>
              </div>
              <p className="text-sm text-slate-500">{desc}</p>
            </button>
          );
        })}
      </div>
      {form.tier && (
        <div>
          <Label htmlFor="subtype" required>What best describes you?</Label>
          <Select
            id="subtype"
            value={form.subtype}
            onChange={(v) => setForm({ ...form, subtype: v })}
            options={TIERS[form.tier].subtypes}
            placeholder="Select your role..."
          />
        </div>
      )}
    </div>
  );
}

// --- Step 2: Basics ---

function StepBasics({ form, setForm, avatarPreview, onAvatarChange }: {
  form: VerifyFormData; setForm: (f: VerifyFormData) => void;
  avatarPreview: string | null; onAvatarChange: (file: File) => void;
}) {
  const update = (field: keyof VerifyFormData, value: string) => setForm({ ...form, [field]: value });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const tier = form.tier ? TIERS[form.tier] : null;

  return (
    <div>
      <h2 className="text-2xl font-bold text-slate-900 mb-2">Basics</h2>
      <p className="text-sm text-slate-500 mb-8">
        Confirm your details and tell us about yourself. The more you share, the stronger your profile.
      </p>
      <div className="space-y-5">
        {/* Profile photo upload */}
        <div className="flex flex-col items-center gap-3">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="relative w-20 h-20 rounded-full overflow-hidden group cursor-pointer focus:outline-none focus:ring-2 focus:ring-slate-900 focus:ring-offset-2"
          >
            {avatarPreview ? (
              <img src={avatarPreview} alt="Profile photo" className="w-full h-full object-cover" />
            ) : (
              <div className={`w-full h-full flex items-center justify-center text-white text-xl font-semibold ${tier ? tier.bgClass : "bg-slate-400"}`}>
                {form.firstName?.[0]}{form.lastName?.[0]}
              </div>
            )}
            {/* Hover overlay */}
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z" />
                <circle cx="12" cy="13" r="4" />
              </svg>
            </div>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onAvatarChange(file);
            }}
          />
          <p className="text-xs text-slate-400">Click to upload a profile photo</p>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="firstName" required>First name</Label>
            <Input id="firstName" value={form.firstName} onChange={(v) => update("firstName", v)} />
          </div>
          <div>
            <Label htmlFor="lastName" required>Last name</Label>
            <Input id="lastName" value={form.lastName} onChange={(v) => update("lastName", v)} />
          </div>
        </div>
        <div>
          <Label htmlFor="email" required>Email</Label>
          <Input id="email" type="email" value={form.email} onChange={(v) => update("email", v)} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="scholar">Google Scholar <span className="text-slate-400 font-normal">(optional)</span></Label>
            <Input id="scholar" type="url" value={form.scholar} onChange={(v) => update("scholar", v)} placeholder="scholar.google.com/..." />
          </div>
          <div>
            <Label htmlFor="github">GitHub <span className="text-slate-400 font-normal">(optional)</span></Label>
            <Input id="github" type="url" value={form.github} onChange={(v) => update("github", v)} placeholder="github.com/..." />
          </div>
        </div>
        <div>
          <Label htmlFor="location" required>Location</Label>
          <Input id="location" value={form.location} onChange={(v) => update("location", v)} placeholder="City, State or Country" />
        </div>
        <div>
          <Label htmlFor="bio" required>Introduce yourself</Label>
          <p className="text-xs text-slate-400 mb-2">
            Write about your background, experience, and what you&apos;re looking for. Be specific — this is what others will read first.
          </p>
          <TextArea id="bio" value={form.bio} onChange={(v) => update("bio", v)} maxLength={1000} rows={6} placeholder="Tell us about yourself..." />
        </div>
        <div>
          <Label htmlFor="accomplishment" required>Impressive accomplishment</Label>
          <p className="text-xs text-slate-400 mb-2">
            An academic or professional achievement, an award, or something impressive you&apos;ve built.
          </p>
          <TextArea id="accomplishment" value={form.accomplishment} onChange={(v) => update("accomplishment", v)} maxLength={500} rows={3} placeholder="What are you most proud of?" />
        </div>
      </div>
    </div>
  );
}

// --- Step 3: Tier-specific ---

function StepOrgDetails({ form, setForm }: { form: VerifyFormData; setForm: (f: VerifyFormData) => void }) {
  const update = (field: keyof VerifyFormData, value: string) => setForm({ ...form, [field]: value });
  return (
    <div>
      <h2 className="text-2xl font-bold text-slate-900 mb-2">Organization details</h2>
      <p className="text-sm text-slate-500 mb-8">Tell us about your organization and what you&apos;re working on.</p>
      <div className="space-y-5">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="orgName" required>Organization name</Label>
            <Input id="orgName" value={form.orgName} onChange={(v) => update("orgName", v)} placeholder="Acme Corp" />
          </div>
          <div>
            <Label htmlFor="orgRole" required>Your role</Label>
            <Input id="orgRole" value={form.orgRole} onChange={(v) => update("orgRole", v)} placeholder="Co-Founder & CEO" />
          </div>
        </div>
        <div>
          <Label htmlFor="orgStage" required>Company stage</Label>
          <Select id="orgStage" value={form.orgStage} onChange={(v) => update("orgStage", v)} options={["Pre-seed", "Seed", "Series A", "Series B+", "Growth", "Established"]} />
        </div>
        <div>
          <Label htmlFor="orgBuilding" required>What are you building?</Label>
          <TextArea id="orgBuilding" value={form.orgBuilding} onChange={(v) => update("orgBuilding", v)} maxLength={500} rows={4} placeholder="Describe your product, mission, and traction..." />
        </div>
        <div>
          <Label htmlFor="orgLookingFor" required>Who are you looking for?</Label>
          <TextArea id="orgLookingFor" value={form.orgLookingFor} onChange={(v) => update("orgLookingFor", v)} maxLength={500} rows={4} placeholder="Hiring needs, advisors, collaborators..." />
        </div>
      </div>
    </div>
  );
}

function StepTalentDetails({ form, setForm }: { form: VerifyFormData; setForm: (f: VerifyFormData) => void }) {
  const update = (field: keyof VerifyFormData, value: string) => setForm({ ...form, [field]: value });
  return (
    <div>
      <h2 className="text-2xl font-bold text-slate-900 mb-2">Your expertise</h2>
      <p className="text-sm text-slate-500 mb-8">Help us understand your skills and what you&apos;re looking for.</p>
      <div className="space-y-5">
        <div>
          <Label htmlFor="skills" required>Primary skills</Label>
          <Input id="skills" value={form.skills} onChange={(v) => update("skills", v)} placeholder="React, TypeScript, Node.js, AWS..." />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="yearsExperience" required>Years of experience</Label>
            <Select id="yearsExperience" value={form.yearsExperience} onChange={(v) => update("yearsExperience", v)} options={["0-2", "3-5", "6-10", "10+"]} />
          </div>
          <div>
            <Label htmlFor="currentStatus" required>Current status</Label>
            <Select id="currentStatus" value={form.currentStatus} onChange={(v) => update("currentStatus", v)} options={["Actively looking", "Open to opportunities", "Exploring"]} />
          </div>
        </div>
        <div>
          <Label htmlFor="education" required>Education</Label>
          <TextArea id="education" value={form.education} onChange={(v) => update("education", v)} maxLength={400} rows={3} placeholder="Schools, degrees, field of study, graduation year..." />
        </div>
        <div>
          <Label htmlFor="workExperience" required>Work experience</Label>
          <TextArea id="workExperience" value={form.workExperience} onChange={(v) => update("workExperience", v)} maxLength={500} rows={4} placeholder="Employers, roles, dates (most recent first)..." />
        </div>
        <div>
          <Label htmlFor="talentLookingFor" required>What are you looking for?</Label>
          <TextArea id="talentLookingFor" value={form.talentLookingFor} onChange={(v) => update("talentLookingFor", v)} maxLength={500} rows={4} placeholder="Ideal role, company stage, domain, team size..." />
        </div>
      </div>
    </div>
  );
}

function StepInvestorDetails({ form, setForm }: { form: VerifyFormData; setForm: (f: VerifyFormData) => void }) {
  const update = (field: keyof VerifyFormData, value: string) => setForm({ ...form, [field]: value });
  return (
    <div>
      <h2 className="text-2xl font-bold text-slate-900 mb-2">Investment profile</h2>
      <p className="text-sm text-slate-500 mb-8">This information is kept private. Only the review team will see it.</p>
      <div className="space-y-5">
        <div>
          <Label htmlFor="investFocus" required>Investment focus</Label>
          <Input id="investFocus" value={form.investFocus} onChange={(v) => update("investFocus", v)} placeholder="Climate tech, AI, developer tools..." />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="stagePreference" required>Stage preference</Label>
            <Select id="stagePreference" value={form.stagePreference} onChange={(v) => update("stagePreference", v)} options={["Pre-seed", "Seed", "Series A", "Series B+", "Growth", "Any"]} />
          </div>
          <div>
            <Label htmlFor="checkSize" required>Typical check size</Label>
            <Select id="checkSize" value={form.checkSize} onChange={(v) => update("checkSize", v)} options={["<$50K", "$50K–$250K", "$250K–$1M", "$1M–$5M", "$5M+"]} />
          </div>
        </div>
        <div>
          <Label htmlFor="portfolioHighlight" required>Portfolio highlights</Label>
          <TextArea id="portfolioHighlight" value={form.portfolioHighlight} onChange={(v) => update("portfolioHighlight", v)} maxLength={500} rows={4} placeholder="Notable investments, thesis, fund performance..." />
        </div>
      </div>
    </div>
  );
}

// --- Step 4: Preview ---

function PreviewField({ label, value }: { label: string; value: string }) {
  if (!value) return null;
  return (
    <div>
      <p className="text-xs font-medium text-slate-500 mb-1">{label}</p>
      <p className="text-sm text-slate-900 whitespace-pre-line">{value}</p>
    </div>
  );
}

function StepPreview({ form, avatarPreview }: { form: VerifyFormData; avatarPreview: string | null }) {
  const tier = form.tier ? TIERS[form.tier] : null;

  return (
    <div>
      <h2 className="text-2xl font-bold text-slate-900 mb-2">Review your profile</h2>
      <p className="text-sm text-slate-500 mb-8">
        Make sure everything looks good before submitting for review.
      </p>

      <div className="rounded-xl border border-slate-200 bg-white divide-y divide-slate-100">
        {/* Header */}
        <div className="p-6">
          <div className="flex items-center gap-3 mb-3">
            {tier && (
              avatarPreview ? (
                <img src={avatarPreview} alt="Profile photo" className="w-10 h-10 rounded-full object-cover" />
              ) : (
                <div className={`w-10 h-10 rounded-full ${tier.bgClass} flex items-center justify-center text-white text-sm font-semibold`}>
                  {form.firstName[0]}{form.lastName[0]}
                </div>
              )
            )}
            <div>
              <p className="font-semibold text-slate-900">{form.firstName} {form.lastName}</p>
              <p className="text-xs text-slate-500">{form.email}</p>
            </div>
          </div>
          {tier && (
            <span className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border ${tier.borderClass} ${tier.textClass}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${tier.bgClass}`} />
              {tier.label} · {form.subtype}
            </span>
          )}
        </div>

        {/* Basics */}
        <div className="p-6 space-y-4">
          <p className="text-xs font-medium tracking-widest uppercase text-slate-400">Basics</p>
          <PreviewField label="Location" value={form.location} />
          <PreviewField label="Google Scholar" value={form.scholar} />
          <PreviewField label="GitHub" value={form.github} />
          <PreviewField label="About" value={form.bio} />
          <PreviewField label="Impressive accomplishment" value={form.accomplishment} />
        </div>

        {/* Tier-specific */}
        <div className="p-6 space-y-4">
          <p className="text-xs font-medium tracking-widest uppercase text-slate-400">
            {form.tier === "organization" ? "Organization" : form.tier === "talent" ? "Expertise" : "Investment Profile"}
          </p>
          {form.tier === "organization" && (
            <>
              <PreviewField label="Organization" value={`${form.orgName} · ${form.orgRole}`} />
              <PreviewField label="Stage" value={form.orgStage} />
              <PreviewField label="What they're building" value={form.orgBuilding} />
              <PreviewField label="Looking for" value={form.orgLookingFor} />
            </>
          )}
          {form.tier === "talent" && (
            <>
              <PreviewField label="Skills" value={form.skills} />
              <PreviewField label="Experience" value={`${form.yearsExperience} years · ${form.currentStatus}`} />
              <PreviewField label="Education" value={form.education} />
              <PreviewField label="Work experience" value={form.workExperience} />
              <PreviewField label="Looking for" value={form.talentLookingFor} />
            </>
          )}
          {form.tier === "investor" && (
            <>
              <PreviewField label="Focus" value={form.investFocus} />
              <PreviewField label="Stage preference" value={form.stagePreference} />
              <PreviewField label="Check size" value={form.checkSize} />
              <PreviewField label="Portfolio" value={form.portfolioHighlight} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// --- Step 5: Pending ---

function PendingScreen({ email }: { email: string }) {
  return (
    <div className="text-center py-12">
      <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
        <svg className="w-8 h-8 text-green-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="20 6 9 17 4 12" />
        </svg>
      </div>
      <h2 className="text-2xl font-bold text-slate-900 mb-3">Your profile is under review</h2>
      <p className="text-sm text-slate-500 max-w-md mx-auto mb-2">
        Our AI screens your profile first, then a human reviewer makes the final call. Approval takes 3–7 business days.
      </p>
      <p className="text-sm text-slate-500 mb-8">
        We&apos;ll notify you at <span className="font-medium text-slate-700">{email}</span> when your profile is approved.
      </p>
      <a
        href="/home"
        className="inline-flex rounded-lg bg-slate-900 px-6 py-2.5 text-sm font-medium text-white hover:bg-slate-800 transition-colors"
      >
        Return to home
      </a>
    </div>
  );
}

// --- Main page ---

export default function VerifyPage() {
  const { user, refreshUser } = useAuth();
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<VerifyFormData>(EMPTY_FORM);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

  // Pre-fill from auth user
  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
      }));
    }
  }, [user]);

  function handleAvatarChange(file: File) {
    const url = URL.createObjectURL(file);
    setAvatarPreview(url);
  }

  function handleTierFormUpdate(newForm: VerifyFormData) {
    setForm(newForm);
  }

  async function handleSubmit() {
    if (!user) return;
    setSubmitting(true);

    try {
      // Build the payload from form data
      const payload: Record<string, unknown> = {
        tier: form.tier,
        subtype: form.subtype,
        firstName: form.firstName,
        lastName: form.lastName,
        location: form.location,
        bio: form.bio,
        accomplishment: form.accomplishment,
        scholarUrl: form.scholar || null,
        githubUrl: form.github || null,
      };

      // Tier-specific fields
      if (form.tier === "organization") {
        payload.orgName = form.orgName;
        payload.orgRole = form.orgRole;
        payload.orgStage = form.orgStage;
        payload.orgBuilding = form.orgBuilding;
        payload.orgLookingFor = form.orgLookingFor;
      } else if (form.tier === "talent") {
        payload.skills = form.skills;
        payload.yearsExperience = form.yearsExperience;
        payload.currentStatus = form.currentStatus;
        payload.education = form.education;
        payload.workExperience = form.workExperience;
        payload.talentLookingFor = form.talentLookingFor;
      } else if (form.tier === "investor") {
        payload.investFocus = form.investFocus;
        payload.stagePreference = form.stagePreference;
        payload.checkSize = form.checkSize;
        payload.portfolioHighlight = form.portfolioHighlight;
      }

      const res = await fetch(`/api/users/${user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        await refreshUser();
        setSubmitted(true);
      }
    } catch {
      // submit error
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="max-w-2xl mx-auto">
        <PendingScreen email={form.email} />
      </div>
    );
  }

  const canContinue =
    step === 0 ? form.tier !== null && form.subtype !== "" :
    step === 1 ? form.firstName && form.lastName && form.email && form.location && form.bio && form.accomplishment :
    step === 2 ? true :
    true;

  return (
    <div className="max-w-2xl mx-auto">
      <StepIndicator current={step} total={STEPS.length} />

      {step === 0 && <StepTier form={form} setForm={handleTierFormUpdate} />}
      {step === 1 && <StepBasics form={form} setForm={setForm} avatarPreview={avatarPreview} onAvatarChange={handleAvatarChange} />}
      {step === 2 && form.tier === "organization" && <StepOrgDetails form={form} setForm={setForm} />}
      {step === 2 && form.tier === "talent" && <StepTalentDetails form={form} setForm={setForm} />}
      {step === 2 && form.tier === "investor" && <StepInvestorDetails form={form} setForm={setForm} />}
      {step === 3 && <StepPreview form={form} avatarPreview={avatarPreview} />}

      {/* Navigation */}
      <div className="flex items-center justify-between mt-8 pt-6 border-t border-slate-200">
        {step > 0 ? (
          <button
            onClick={() => setStep(step - 1)}
            className="text-sm text-slate-500 hover:text-slate-700 transition-colors cursor-pointer"
          >
            &larr; Back
          </button>
        ) : (
          <div />
        )}
        {step < STEPS.length - 1 ? (
          <button
            onClick={() => canContinue && setStep(step + 1)}
            disabled={!canContinue}
            className={`rounded-lg px-6 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
              canContinue
                ? "bg-slate-900 text-white hover:bg-slate-800"
                : "bg-slate-200 text-slate-400 cursor-not-allowed"
            }`}
          >
            Continue
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="rounded-lg bg-slate-900 px-6 py-2.5 text-sm font-medium text-white hover:bg-slate-800 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? "Submitting..." : "Submit for review"}
          </button>
        )}
      </div>
    </div>
  );
}
