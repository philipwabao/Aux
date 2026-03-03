import type { TierSlug } from "./types";

export interface VerifyFormData {
  // Step 1
  tier: TierSlug | null;
  subtype: string;
  // Step 2 — Basics
  firstName: string;
  lastName: string;
  email: string;
  scholar: string;
  github: string;
  location: string;
  bio: string;
  accomplishment: string;
  // Step 3 — Organization
  orgName: string;
  orgRole: string;
  orgStage: string;
  orgBuilding: string;
  orgLookingFor: string;
  // Step 3 — Talent
  skills: string;
  yearsExperience: string;
  currentStatus: string;
  education: string;
  workExperience: string;
  talentLookingFor: string;
  // Step 3 — Investor
  investFocus: string;
  stagePreference: string;
  checkSize: string;
  portfolioHighlight: string;
}

export const EMPTY_FORM: VerifyFormData = {
  tier: null,
  subtype: "",
  firstName: "",
  lastName: "",
  email: "",
  scholar: "",
  github: "",
  location: "",
  bio: "",
  accomplishment: "",
  orgName: "",
  orgRole: "",
  orgStage: "",
  orgBuilding: "",
  orgLookingFor: "",
  skills: "",
  yearsExperience: "",
  currentStatus: "",
  education: "",
  workExperience: "",
  talentLookingFor: "",
  investFocus: "",
  stagePreference: "",
  checkSize: "",
  portfolioHighlight: "",
};
