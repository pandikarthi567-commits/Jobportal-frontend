export const PLAN_META = {
  free: {
    key: "free",
    label: "Free Plan",
    badgeClass: "border border-slate-500/30 bg-slate-500/10 text-slate-200",
    aiEnabled: false,
    aiScoreEnabled: false,
    contactEnabled: false,
    locationLimit: 1,
    applicantsLimit: 50,
  },
  standard: {
    key: "standard",
    label: "Standard",
    badgeClass: "border border-coral-500/30 bg-coral-500/10 text-coral-300",
    aiEnabled: true,
    aiScoreEnabled: false,
    contactEnabled: false,
    locationLimit: 1,
    applicantsLimit: 200,
  },
  classified: {
    key: "classified",
    label: "Classified",
    badgeClass: "border border-violet-500/30 bg-violet-500/10 text-violet-300",
    aiEnabled: true,
    aiScoreEnabled: true,
    contactEnabled: true,
    locationLimit: 3,
    applicantsLimit: 500,
  },
  "hot-vacancy": {
    key: "hot-vacancy",
    label: "Hot Vacancy",
    badgeClass: "border border-amber-500/30 bg-amber-500/10 text-amber-300",
    aiEnabled: true,
    aiScoreEnabled: true,
    contactEnabled: true,
    locationLimit: 5,
    applicantsLimit: Infinity,
  },
};

export function normalizePlanKey(planValue) {
  const raw = String(planValue || "").trim().toLowerCase();

  if (!raw) return "free";
  if (raw.includes("hot")) return "hot-vacancy";
  if (raw.includes("classified")) return "classified";
  if (raw.includes("standard")) return "standard";
  return "free";
}

export function getRecruiterPlan(recruiter) {
  const explicitApplicantsLimit =
    recruiter?.planApplicantsLimit === "Unlimited"
      ? Infinity
      : Number(recruiter?.planApplicantsLimit);

  const key = normalizePlanKey(
    recruiter?.planKey ||
      recruiter?.plan ||
      recruiter?.currentPlan ||
      recruiter?.planName
  );

  const basePlan = PLAN_META[key] || PLAN_META.free;

  return {
    ...basePlan,
    label: recruiter?.planName || basePlan.label,
    locationLimit:
      Number(recruiter?.planLocationsLimit) > 0
        ? Number(recruiter.planLocationsLimit)
        : basePlan.locationLimit,
    applicantsLimit:
      explicitApplicantsLimit > 0 || explicitApplicantsLimit === Infinity
        ? explicitApplicantsLimit
        : basePlan.applicantsLimit,
    contactEnabled:
      typeof recruiter?.planContactAccess === "boolean"
        ? recruiter.planContactAccess
        : basePlan.contactEnabled,
    aiScoreEnabled:
      typeof recruiter?.planAiScoreAccess === "boolean"
        ? recruiter.planAiScoreAccess
        : basePlan.aiScoreEnabled,
    aiEnabled:
      typeof recruiter?.planAiDescriptionAccess === "boolean"
        ? recruiter.planAiDescriptionAccess
        : basePlan.aiEnabled,
  };
}