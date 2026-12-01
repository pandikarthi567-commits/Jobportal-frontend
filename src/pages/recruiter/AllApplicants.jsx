/* eslint-disable no-unused-vars */
import React, { useEffect, useMemo, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Download,
  Eye,
  Mail,
  MapPin,
  Phone,
  Crown,
  Lock,
  BadgeCheck,
  List,
} from "lucide-react";
import RecruiterHeader from "./RecruiterHeader";

import { BASE_URL } from "../utils/apiPaths";
const DEFAULT_AVATAR =
  "https://cdn-icons-png.flaticon.com/512/3135/3135715.png";

const PLAN_CONFIG = {
  free: {
    name: "Free",
    key: "free",
    applicants: 20,
    canViewContacts: false,
    canViewAiScore: false,
    canUseAiDescription: false,
    locationLimit: 1,
  },
  basic: {
    name: "Basic",
    key: "basic",
    applicants: 50,
    canViewContacts: true,
    canViewAiScore: false,
    canUseAiDescription: false,
    locationLimit: 2,
  },
  premium: {
    name: "Premium",
    key: "premium",
    applicants: "Unlimited",
    canViewContacts: true,
    canViewAiScore: true,
    canUseAiDescription: true,
    locationLimit: "Unlimited",
  },
  standard: {
    name: "Standard",
    key: "standard",
    applicants: 200,
    canViewContacts: false,
    canViewAiScore: false,
    canUseAiDescription: false,
    locationLimit: 1,
  },
  classified: {
    name: "Classified",
    key: "classified",
    applicants: 500,
    canViewContacts: true,
    canViewAiScore: true,
    canUseAiDescription: true,
    locationLimit: 3,
  },
  "hot-vacancy": {
    name: "Hot Vacancy",
    key: "hot-vacancy",
    applicants: "Unlimited",
    canViewContacts: true,
    canViewAiScore: true,
    canUseAiDescription: true,
    locationLimit: 5,
  },
};

function getToken() {
  return (
    localStorage.getItem("recruiterToken") ||
    localStorage.getItem("token") ||
    localStorage.getItem("userToken") ||
    ""
  );
}

const normalizePlanValue = (value) => {
  if (!value || typeof value !== "string") return "free";

  const normalized = value.trim().toLowerCase().replace(/\s+/g, "-");

  if (normalized.includes("premium")) return "premium";
  if (normalized.includes("basic")) return "basic";
  if (normalized.includes("hot")) return "hot-vacancy";
  if (normalized.includes("classified")) return "classified";
  if (normalized.includes("standard")) return "standard";
  if (normalized.includes("free") || normalized.includes("trial")) return "free";

  return "free";
};

const getPlanKeyFromRecruiter = (recruiter) => {
  if (!recruiter || typeof recruiter !== "object") return "free";

  const possiblePlanValues = [
    recruiter?.planKey,
    recruiter?.plan,
    recruiter?.currentPlan,
    recruiter?.subscriptionPlan,
    recruiter?.subscription?.planKey,
    recruiter?.subscription?.key,
    recruiter?.subscription?.plan,
    recruiter?.subscription?.name,
    recruiter?.subscription?.type,
    recruiter?.activePlan,
    recruiter?.payment?.planKey,
    recruiter?.payment?.plan,
  ];

  for (const value of possiblePlanValues) {
    const normalized = normalizePlanValue(value);
    if (normalized && PLAN_CONFIG[normalized]) {
      return normalized;
    }
  }

  return "free";
};

const getPlanDetailsFromRecruiter = (recruiter) => {
  const key = getPlanKeyFromRecruiter(recruiter);
  return PLAN_CONFIG[key] || PLAN_CONFIG.free;
};

const getPlanDetailsFromApi = (recruiterPlan) => {
  if (!recruiterPlan || typeof recruiterPlan !== "object") return null;

  return {
    name: recruiterPlan?.name || "Free",
    key: recruiterPlan?.key || "free",
    applicants:
      recruiterPlan?.applicantsLimit === "Unlimited" ||
      recruiterPlan?.applicantsLimit === Infinity
        ? "Unlimited"
        : Number(recruiterPlan?.applicantsLimit || 0),
    canViewContacts: Boolean(recruiterPlan?.canViewContacts),
    canViewAiScore: Boolean(recruiterPlan?.canViewAiScore),
    canUseAiDescription: Boolean(recruiterPlan?.canUseAiDescription),
    locationLimit:
      recruiterPlan?.locationLimit === Infinity
        ? "Unlimited"
        : recruiterPlan?.locationLimit ?? 1,
  };
};

const AllApplicants = () => {
  const { jobId } = useParams();
  const navigate = useNavigate();

  const [applicants, setApplicants] = useState([]);
  const [job, setJob] = useState(null);
  const [recruiter, setRecruiter] = useState(null);
  const [serverPlan, setServerPlan] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchJson = async (url, options = {}) => {
    const res = await fetch(url, options);
    const contentType = res.headers.get("content-type") || "";

    let data = null;

    if (contentType.includes("application/json")) {
      data = await res.json();
    } else {
      const text = await res.text();
      throw new Error(
        `Invalid server response (${res.status}). Expected JSON but got: ${text.slice(
          0,
          150
        )}`
      );
    }

    if (!res.ok) {
      throw new Error(data?.message || `Request failed with status ${res.status}`);
    }

    return data;
  };

  const normalizeFilePath = (value) => {
    if (!value) return "";

    if (typeof value === "string") return value.trim();

    if (typeof value === "object") {
      if (typeof value.url === "string") return value.url.trim();
      if (typeof value.path === "string") return value.path.trim();
      if (typeof value.filePath === "string") return value.filePath.trim();
      if (typeof value.resume === "string") return value.resume.trim();
      if (typeof value.resumeUrl === "string") return value.resumeUrl.trim();
      if (typeof value.profilePic === "string") return value.profilePic.trim();
      if (typeof value.src === "string") return value.src.trim();
    }

    return "";
  };

  const buildFileUrl = (value) => {
    const filePath = normalizeFilePath(value);

    if (!filePath) return null;

    if (filePath.startsWith("http://") || filePath.startsWith("https://")) {
      return filePath;
    }

    return `${BASE_URL}${filePath.startsWith("/") ? "" : "/"}${filePath}`;
  };

  const getResumeUrl = (application) =>
    buildFileUrl(
      application?.applicant?.resumeUrl ||
        application?.applicant?.resume ||
        application?.resume ||
        ""
    );

  const getImageUrl = (value) => buildFileUrl(value) || "";

  const getAuthHeaders = useCallback(() => {
    const token = getToken();
    if (!token) return null;

    return {
      Authorization: `Bearer ${token}`,
    };
  }, []);

  const fetchRecruiterProfile = useCallback(async () => {
    const headers = getAuthHeaders();

    if (!headers) {
      navigate("/recruiter/login");
      return null;
    }

    const recruiterData = await fetchJson(`${BASE_URL}/api/recruiter/profile`, {
      headers,
    });

    const normalizedRecruiter = recruiterData?.recruiter || recruiterData || {};
    setRecruiter(normalizedRecruiter);
    localStorage.setItem("recruiter", JSON.stringify(normalizedRecruiter));
    return normalizedRecruiter;
  }, [getAuthHeaders, navigate]);

  const fetchApplicantsData = useCallback(async () => {
    const headers = getAuthHeaders();

    if (!headers) {
      navigate("/recruiter/login");
      return;
    }

    const data = await fetchJson(
      `${BASE_URL}/api/applications/job/${jobId}/all-applicants`,
      { headers }
    );

    setJob(data?.job || null);
    setApplicants(Array.isArray(data?.applicants) ? data.applicants : []);
    setServerPlan(getPlanDetailsFromApi(data?.recruiterPlan));
  }, [getAuthHeaders, jobId, navigate]);

  const fetchAllApplicants = useCallback(async () => {
    try {
      setLoading(true);
      await Promise.all([fetchRecruiterProfile(), fetchApplicantsData()]);
    } catch (error) {
      console.error("All applicants fetch error:", error);
      alert(error.message || "Failed to load all applicants");
      setApplicants([]);
      setRecruiter((prev) => prev || {});
    } finally {
      setLoading(false);
    }
  }, [fetchRecruiterProfile, fetchApplicantsData]);

  const refreshPlanAndApplicants = useCallback(async () => {
    try {
      await Promise.all([fetchRecruiterProfile(), fetchApplicantsData()]);
    } catch (error) {
      console.error("Refresh error:", error);
    }
  }, [fetchRecruiterProfile, fetchApplicantsData]);

  useEffect(() => {
    fetchAllApplicants();
  }, [fetchAllApplicants]);

  useEffect(() => {
    const handleFocus = () => {
      refreshPlanAndApplicants();
    };

    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        refreshPlanAndApplicants();
      }
    };

    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleVisibility);

    const interval = setInterval(() => {
      refreshPlanAndApplicants();
    }, 20000);

    return () => {
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener("visibilitychange", handleVisibility);
      clearInterval(interval);
    };
  }, [refreshPlanAndApplicants]);

  const fallbackPlanDetails = useMemo(
    () => getPlanDetailsFromRecruiter(recruiter),
    [recruiter]
  );

  const planDetails = serverPlan || fallbackPlanDetails;

  const applicantsLimit =
    planDetails?.applicants === "Unlimited"
      ? Infinity
      : Number(planDetails?.applicants || 0);

  const canViewContacts = Boolean(planDetails?.canViewContacts);
  const canViewAiScore = Boolean(planDetails?.canViewAiScore);
  const isFreePlan = planDetails?.key === "free";

  const visibleApplicants = useMemo(() => {
    if (!Array.isArray(applicants)) return [];
    if (applicantsLimit === Infinity) return applicants;
    return applicants.slice(0, applicantsLimit);
  }, [applicants, applicantsLimit]);

  const hiddenApplicantsCount = Math.max(
    applicants.length - visibleApplicants.length,
    0
  );

  const averageScore = useMemo(() => {
    if (!visibleApplicants.length || !canViewAiScore) return 0;

    const total = visibleApplicants.reduce(
      (sum, item) => sum + Number(item?.screeningScore || 0),
      0
    );

    return Math.round(total / visibleApplicants.length);
  }, [visibleApplicants, canViewAiScore]);

  const totalColumns = useMemo(() => {
    let count = 4;
    if (canViewContacts) count += 2;
    if (canViewAiScore) count += 2;
    return count;
  }, [canViewContacts, canViewAiScore]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-dark-2 px-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="rounded-3xl border border-white/10 bg-white/5 px-8 py-6 text-lg font-semibold text-coral-400 shadow-xl backdrop-blur-xl"
        >
          Loading All Applicants...
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark-2 text-white">
      <RecruiterHeader
        active="manage-jobs"
        subtitle="All Applicants"
        planBadge={planDetails?.name || "Free"}
        rightAction={
          <button
            onClick={() => navigate("/recruiter/subscriptions")}
            className="inline-flex items-center gap-2 rounded-2xl  px-5 py-3 font-semibold text-black transition hover:bg-coral-400"
          >
            <Crown size={18} />
            Upgrade Plan
          </button>
        }
      />

      <div className="mx-auto max-w-7xl px-4 py-8 md:px-8">
        <div className="mb-8 rounded-3xl border border-white/10 bg-white/5 p-6 shadow-xl backdrop-blur-xl">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-coral-500/20 bg-coral-500/10 px-3 py-1 text-xs font-medium text-coral-300">
                <List size={13} />
                Full Applicants List
              </div>

              <h1 className="mt-3 text-3xl font-bold">All Applicants</h1>

              <p className="mt-2 text-slate-300">
                {job?.title || "Job"} • {visibleApplicants.length} visible applicants
                {canViewAiScore && (
                  <>
                    {" "}
                    • Average match{" "}
                    <span className="font-semibold text-coral-300">
                      {averageScore}%
                    </span>
                  </>
                )}
              </p>

              <div className="mt-4 flex flex-wrap gap-3">
                <div className="inline-flex items-center gap-2 rounded-full border border-yellow-500/20 bg-yellow-500/10 px-4 py-2 text-sm font-medium text-yellow-300">
                  <Crown size={15} />
                  Current Plan: {planDetails.name}
                </div>

                <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-slate-300">
                  Applicant Access:{" "}
                  {planDetails.applicants === "Unlimited"
                    ? "Unlimited"
                    : `${planDetails.applicants} max`}
                </div>

                <div
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium ${
                    canViewContacts
                      ? "border border-emerald-500/20 bg-emerald-500/10 text-emerald-300"
                      : "border border-red-500/20 bg-red-500/10 text-red-300"
                  }`}
                >
                  {canViewContacts ? <BadgeCheck size={15} /> : <Lock size={15} />}
                  Contact Access: {canViewContacts ? "Enabled" : "Locked"}
                </div>

                <div
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium ${
                    canViewAiScore
                      ? "border border-emerald-500/20 bg-emerald-500/10 text-emerald-300"
                      : "border border-red-500/20 bg-red-500/10 text-red-300"
                  }`}
                >
                  {canViewAiScore ? <BadgeCheck size={15} /> : <Lock size={15} />}
                  AI Score: {canViewAiScore ? "Enabled" : "Locked"}
                </div>
              </div>
            </div>

            <button
              onClick={() => navigate(`/applicants/${jobId}`)}
              className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-5 py-3 font-medium transition hover:bg-white/10"
            >
              <ArrowLeft size={18} />
              Back to Shortlisted
            </button>
          </div>
        </div>

        {hiddenApplicantsCount > 0 && (
          <div className="mb-8 rounded-3xl border border-yellow-500/20 bg-yellow-500/10 p-5 shadow-xl">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <h3 className="text-lg font-bold text-yellow-300">
                  More applicants are available in higher plans
                </h3>
                <p className="mt-1 text-sm text-yellow-100/80">
                  You can currently view{" "}
                  <span className="font-semibold">
                    {planDetails.applicants === "Unlimited"
                      ? "Unlimited"
                      : planDetails.applicants}
                  </span>{" "}
                  applicants in the <span className="font-semibold">{planDetails.name}</span>{" "}
                  plan. {hiddenApplicantsCount} applicants are hidden.
                </p>
              </div>

              <button
                onClick={() => navigate("/recruiter/subscriptions")}
                className="inline-flex items-center gap-2 rounded-2xl bg-yellow-400 px-5 py-3 font-semibold text-black transition hover:bg-yellow-300"
              >
                <Crown size={18} />
                Upgrade Now
              </button>
            </div>
          </div>
        )}

        {(isFreePlan || !canViewContacts || !canViewAiScore) && (
          <div className="mb-8 rounded-3xl border border-coral-500/20 bg-coral-500/10 p-5 shadow-xl">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <h3 className="text-lg font-bold text-coral-300">
                  Free plan access
                </h3>
                <p className="mt-1 text-sm text-coral-100/80">
                  Free plan shows applicant name and resume only. AI resume score
                  and contact details are hidden. After recruiter upgrades the plan,
                  this page will automatically refresh and unlock the available plan
                  features.
                </p>
              </div>

              <button
                onClick={() => navigate("/recruiter/subscriptions")}
                className="inline-flex items-center gap-2 rounded-2xl border border-coral-400/30 bg-coral-500/20 px-5 py-3 font-semibold text-coral-100 transition hover:bg-coral-500/30"
              >
                <Crown size={18} />
                View Plans
              </button>
            </div>
          </div>
        )}

        <div className="overflow-hidden rounded-3xl border border-white/10 bg-white/5 shadow-xl backdrop-blur-xl">
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm text-slate-300">
              <thead className="bg-white/5 text-slate-200">
                <tr>
                  <th className="px-4 py-4">Applicant</th>
                  {canViewContacts && <th className="px-4 py-4">Email</th>}
                  {canViewContacts && <th className="px-4 py-4">Phone</th>}
                  <th className="px-4 py-4">Location</th>
                  {canViewAiScore && <th className="px-4 py-4">Score</th>}
                  {canViewAiScore && <th className="px-4 py-4">Result</th>}
                  <th className="px-4 py-4">Status</th>
                  <th className="px-4 py-4">Resume</th>
                </tr>
              </thead>

              <tbody>
                {visibleApplicants.length === 0 ? (
                  <tr>
                    <td
                      colSpan={totalColumns}
                      className="px-4 py-10 text-center text-slate-400"
                    >
                      No applicants found.
                    </td>
                  </tr>
                ) : (
                  visibleApplicants.map((item) => {
                    const applicant = item?.applicant || {};
                    const resumeUrl = getResumeUrl(item);

                    return (
                      <tr
                        key={item?._id}
                        className="border-t border-white/10 hover:bg-white/5"
                      >
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={
                                getImageUrl(applicant?.profilePic) || DEFAULT_AVATAR
                              }
                              alt="Applicant"
                              className="h-10 w-10 rounded-xl border border-white/10 object-cover"
                              onError={(e) => {
                                e.currentTarget.src = DEFAULT_AVATAR;
                              }}
                            />
                            <div>
                              <p className="font-semibold text-white">
                                {applicant?.fullName || applicant?.name || "No Name"}
                              </p>
                            </div>
                          </div>
                        </td>

                        {canViewContacts && (
                          <td className="px-4 py-4">
                            <div className="inline-flex items-center gap-2">
                              <Mail size={14} />
                              {applicant?.email || "N/A"}
                            </div>
                          </td>
                        )}

                        {canViewContacts && (
                          <td className="px-4 py-4">
                            <div className="inline-flex items-center gap-2">
                              <Phone size={14} />
                              {applicant?.mobile || applicant?.phone || "N/A"}
                            </div>
                          </td>
                        )}

                        <td className="px-4 py-4">
                          <div className="inline-flex items-center gap-2">
                            <MapPin size={14} />
                            {applicant?.city || applicant?.location || "N/A"}
                          </div>
                        </td>

                        {canViewAiScore && (
                          <td className="px-4 py-4 font-bold text-coral-300">
                            {Number(item?.screeningScore || 0)}%
                          </td>
                        )}

                        {canViewAiScore && (
                          <td className="px-4 py-4">
                            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs">
                              {item?.screeningResult || "Not Screened"}
                            </span>
                          </td>
                        )}

                        <td className="px-4 py-4">
                          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs">
                            {item?.status || "Applied"}
                          </span>
                        </td>

                        <td className="px-4 py-4">
                          {resumeUrl ? (
                            <div className="flex flex-wrap gap-2">
                              <a
                                href={resumeUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-2 rounded-xl bg-coral-600 px-3 py-2 font-medium text-white transition hover:bg-coral-700"
                              >
                                <Eye size={14} />
                                View
                              </a>

                              <a
                                href={resumeUrl}
                                download
                                className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 font-medium text-white transition hover:bg-white/10"
                              >
                                <Download size={14} />
                                Download
                              </a>
                            </div>
                          ) : (
                            <span className="text-slate-400">No Resume</span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AllApplicants;
