/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable no-unused-vars */
import React, { useEffect, useMemo, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Mail,
  Phone,
  MapPin,
  FileText,
  ArrowLeft,
  GraduationCap,
  Clock3,
  Users,
  CalendarDays,
  BadgeCheck,
  Eye,
  Download,
  UserCircle2,
  Trophy,
  Percent,
  List,
  Crown,
  Lock,
  Settings,
  Video,
  CheckCircle2,
  TimerReset,
  Briefcase,
  ArrowRight,
} from "lucide-react";
import RecruiterHeader from "./RecruiterHeader";

import { BASE_URL } from "../utils/apiPaths";
const DEFAULT_AVATAR =
  "https://cdn-icons-png.flaticon.com/512/3135/3135715.png";

const STATUS_OPTIONS = [
  "Applied",
  "Under Review",
  "Shortlisted",
  "Rejected",
  "Hired",
];

const PLAN_CONFIG = {
  free: {
    name: "Free",
    key: "free",
    price: 0,
    applicants: 20,
    canViewContacts: false,
    canViewAiScore: false,
    canUseAiDescription: false,
    locationLimit: 1,
  },
  basic: {
    name: "Basic",
    key: "basic",
    price: 400,
    applicants: 50,
    canViewContacts: true,
    canViewAiScore: false,
    canUseAiDescription: false,
    locationLimit: 2,
  },
  premium: {
    name: "Premium",
    key: "premium",
    price: 1650,
    applicants: "Unlimited",
    canViewContacts: true,
    canViewAiScore: true,
    canUseAiDescription: true,
    locationLimit: "Unlimited",
  },
  standard: {
    name: "Standard",
    key: "standard",
    price: 400,
    applicants: 200,
    canViewContacts: false,
    canViewAiScore: false,
    canUseAiDescription: false,
    locationLimit: 1,
  },
  classified: {
    name: "Classified",
    key: "classified",
    price: 850,
    applicants: 500,
    canViewContacts: true,
    canViewAiScore: true,
    canUseAiDescription: true,
    locationLimit: 3,
  },
  "hot-vacancy": {
    name: "Hot Vacancy",
    key: "hot-vacancy",
    price: 1650,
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

function normalizePlanKey(planValue) {
  const value = String(planValue || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-");

  if (!value) return "free";
  if (value.includes("premium")) return "premium";
  if (value.includes("basic")) return "basic";
  if (value.includes("hot")) return "hot-vacancy";
  if (value.includes("classified")) return "classified";
  if (value.includes("standard")) return "standard";
  if (value.includes("free")) return "free";

  return "free";
}

const getPlanKeyFromRecruiter = (recruiter) => {
  return normalizePlanKey(
    recruiter?.planKey ||
      recruiter?.plan ||
      recruiter?.currentPlan ||
      recruiter?.subscriptionPlan ||
      recruiter?.subscription?.planKey ||
      recruiter?.subscription?.key ||
      recruiter?.subscription?.plan ||
      recruiter?.subscription?.name
  );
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

const maskValue = () => "Upgrade to view";

const normalizeInterviews = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.interviews)) return data.interviews;
  if (Array.isArray(data?.data)) return data.data;
  return [];
};

const safeLower = (value) => String(value || "").trim().toLowerCase();

const formatInterviewDateTime = (date, time) => {
  if (!date && !time) return "Not scheduled";

  try {
    const raw = time ? `${date}T${time}` : date;
    const parsed = new Date(raw);

    if (Number.isNaN(parsed.getTime())) {
      return `${date || ""} ${time || ""}`.trim() || "Not scheduled";
    }

    return parsed.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return `${date || ""} ${time || ""}`.trim() || "Not scheduled";
  }
};

const getInterviewStatusClass = (status) => {
  const value = safeLower(status);

  if (["scheduled", "upcoming"].includes(value)) {
    return "border border-cyan-500/20 bg-cyan-500/15 text-cyan-300";
  }
  if (["completed", "selected", "done"].includes(value)) {
    return "border border-emerald-500/20 bg-emerald-500/15 text-emerald-300";
  }
  if (["cancelled", "rejected"].includes(value)) {
    return "border border-red-500/20 bg-red-500/15 text-red-300";
  }
  if (["rescheduled"].includes(value)) {
    return "border border-amber-500/20 bg-amber-500/15 text-amber-300";
  }

  return "border border-slate-500/20 bg-slate-500/15 text-slate-300";
};

const ApplicationViewer = () => {
  const { jobId } = useParams();
  const navigate = useNavigate();

  const [applications, setApplications] = useState([]);
  const [shortlistedApplications, setShortlistedApplications] = useState([]);
  const [job, setJob] = useState(null);
  const [recruiter, setRecruiter] = useState(null);
  const [serverPlan, setServerPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [totalApplicants, setTotalApplicants] = useState(0);
  const [matcherAvailable, setMatcherAvailable] = useState(true);
  const [matcherMessage, setMatcherMessage] = useState("");
  const [interviews, setInterviews] = useState([]);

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
      if (typeof value.location === "string") return value.location.trim();
      if (typeof value.filename === "string") return value.filename.trim();
      if (typeof value.src === "string") return value.src.trim();
      if (typeof value.resumeUrl === "string") return value.resumeUrl.trim();
      if (typeof value.profilePic === "string") return value.profilePic.trim();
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

  const getImageUrl = (filePath) => buildFileUrl(filePath) || "";

  const getResumePath = (application) =>
    normalizeFilePath(
      application?.applicant?.resumeUrl ||
        application?.applicant?.resume ||
        application?.applicant?.profile?.resume ||
        application?.resume ||
        ""
    );

  const getResumeUrl = (application) =>
    buildFileUrl(
      application?.applicant?.resumeUrl ||
        application?.applicant?.resume ||
        application?.applicant?.profile?.resume ||
        application?.resume ||
        ""
    );

  const formatDate = (dateValue) => {
    if (!dateValue) return "N/A";
    const date = new Date(dateValue);
    if (Number.isNaN(date.getTime())) return "N/A";

    return date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const formatResumeName = (resumeValue) => {
    const resumePath = normalizeFilePath(resumeValue);

    if (!resumePath) return "Resume";

    const fileName = resumePath.split("/").pop();
    return fileName || "Resume";
  };

  const formatValueForDisplay = (value, fallback = "N/A") => {
    if (value === null || value === undefined || value === "") return fallback;

    if (typeof value === "string" || typeof value === "number") {
      return String(value);
    }

    if (Array.isArray(value)) {
      if (value.length === 0) return fallback;

      return (
        value
          .map((item) => {
            if (item === null || item === undefined || item === "") return "";
            if (typeof item === "string" || typeof item === "number") {
              return String(item);
            }
            if (typeof item === "object") {
              return (
                item.name ||
                item.title ||
                item.label ||
                item.degree ||
                item.specialization ||
                item.value ||
                JSON.stringify(item)
              );
            }
            return "";
          })
          .filter(Boolean)
          .join(", ") || fallback
      );
    }

    if (typeof value === "object") {
      return (
        value.name ||
        value.title ||
        value.label ||
        value.degree ||
        value.specialization ||
        value.value ||
        JSON.stringify(value)
      );
    }

    return fallback;
  };

  const getEducationText = (education) => {
    if (!education) return "N/A";
    if (typeof education === "string") return education;

    if (Array.isArray(education)) {
      return (
        education
          .map((item) => {
            if (typeof item === "string") return item;

            if (typeof item === "object" && item !== null) {
              return [
                item.degree,
                item.specialization,
                item.institute,
                item.instituteLocation,
                item.startYear && item.endYear
                  ? `${item.startYear} - ${item.endYear}`
                  : item.startYear || item.endYear,
                item.percentage ? `${item.percentage}%` : "",
              ]
                .filter(Boolean)
                .join(" | ");
            }

            return "";
          })
          .filter(Boolean)
          .join(", ") || "N/A"
      );
    }

    if (typeof education === "object") {
      const parts = [
        education.degree,
        education.specialization,
        education.institute,
        education.instituteLocation,
        education.startYear && education.endYear
          ? `${education.startYear} - ${education.endYear}`
          : education.startYear || education.endYear,
        education.percentage ? `${education.percentage}%` : "",
      ].filter(Boolean);

      return parts.join(" | ") || "N/A";
    }

    return "N/A";
  };

  const getExperienceText = (experience) => {
    if (!experience) return "N/A";

    if (typeof experience === "string" || typeof experience === "number") {
      return String(experience);
    }

    if (Array.isArray(experience)) {
      return (
        experience
          .map((item) => {
            if (typeof item === "string" || typeof item === "number") {
              return String(item);
            }

            if (typeof item === "object" && item !== null) {
              return [
                item.role || item.position || item.title,
                item.company || item.organization,
                item.startDate && item.endDate
                  ? `${item.startDate} - ${item.endDate}`
                  : item.startDate || item.endDate,
                item.years ? `${item.years} years` : "",
              ]
                .filter(Boolean)
                .join(" | ");
            }

            return "";
          })
          .filter(Boolean)
          .join(", ") || "N/A"
      );
    }

    if (typeof experience === "object") {
      return (
        [
          experience.role || experience.position || experience.title,
          experience.company || experience.organization,
          experience.startDate && experience.endDate
            ? `${experience.startDate} - ${experience.endDate}`
            : experience.startDate || experience.endDate,
          experience.years ? `${experience.years} years` : "",
        ]
          .filter(Boolean)
          .join(" | ") || "N/A"
      );
    }

    return "N/A";
  };

  const getStatusClasses = (status) => {
    switch (status) {
      case "Under Review":
        return "border border-amber-500/20 bg-amber-500/15 text-amber-300";
      case "Shortlisted":
        return "border border-blue-500/20 bg-blue-500/15 text-blue-300";
      case "Rejected":
        return "border border-red-500/20 bg-red-500/15 text-red-300";
      case "Hired":
        return "border border-emerald-500/20 bg-emerald-500/15 text-emerald-300";
      default:
        return "border border-cyan-500/20 bg-cyan-500/10 text-cyan-300";
    }
  };

  const getScreeningClasses = (result) => {
    switch (result) {
      case "Selected":
        return "border border-emerald-500/20 bg-emerald-500/15 text-emerald-300";
      case "Processing":
        return "border border-amber-500/20 bg-amber-500/15 text-amber-300";
      case "Rejected":
        return "border border-red-500/20 bg-red-500/15 text-red-300";
      default:
        return "border border-slate-500/20 bg-slate-500/15 text-slate-300";
    }
  };

  const loadApplicants = useCallback(async () => {
    const token = getToken();

    if (!token) {
      navigate("/recruiter/login");
      return;
    }

    const headers = {
      Authorization: `Bearer ${token}`,
    };

    const recruiterData = await fetchJson(`${BASE_URL}/api/recruiter/profile`, {
      headers,
    });

    const normalizedRecruiter = recruiterData?.recruiter || recruiterData || {};
    setRecruiter(normalizedRecruiter);
    localStorage.setItem("recruiter", JSON.stringify(normalizedRecruiter));

    const applicantData = await fetchJson(
      `${BASE_URL}/api/applications/job/${jobId}/applicants`,
      { headers }
    );

    setServerPlan(getPlanDetailsFromApi(applicantData?.recruiterPlan));
    setJob(applicantData?.job || null);

    const normalizedApplications = Array.isArray(applicantData?.applicants)
      ? applicantData.applicants
      : [];

    const normalizedShortlisted = Array.isArray(applicantData?.shortlistedApplicants)
      ? applicantData.shortlistedApplicants
      : normalizedApplications
          .filter((item) => item?.status === "Shortlisted")
          .slice(0, 10);

    setApplications(normalizedApplications);
    setShortlistedApplications(normalizedShortlisted);
    setTotalApplicants(
      Number(applicantData?.totalApplicants || normalizedApplications.length)
    );

    setMatcherAvailable(Boolean(applicantData?.matcherAvailable ?? true));
    setMatcherMessage(applicantData?.matcherMessage || "");
  }, [jobId, navigate]);

  const loadInterviews = useCallback(async () => {
    const token = getToken();

    if (!token) return;

    try {
      const headers = {
        Authorization: `Bearer ${token}`,
      };

      let interviewData = null;

      try {
        interviewData = await fetchJson(`${BASE_URL}/api/interviews/job/${jobId}`, {
          headers,
        });
      } catch (jobInterviewError) {
        interviewData = await fetchJson(`${BASE_URL}/api/interviews/recruiter`, {
          headers,
        });
      }

      const normalized = normalizeInterviews(interviewData).filter((item) => {
        const interviewJobId =
          item?.jobId ||
          item?.job?._id ||
          item?.job?.id ||
          item?.job ||
          item?.postingId;

        return !jobId || !interviewJobId ? true : String(interviewJobId) === String(jobId);
      });

      setInterviews(normalized);
    } catch (error) {
      console.warn("Interview fetch error:", error.message);
      setInterviews([]);
    }
  }, [jobId]);

  const fetchApplicants = useCallback(async () => {
    try {
      setLoading(true);
      await Promise.all([loadApplicants(), loadInterviews()]);
    } catch (err) {
      console.error("Applicants fetch error:", err);
      setApplications([]);
      setShortlistedApplications([]);
      setJob(null);
      setTotalApplicants(0);
      setInterviews([]);
      alert(err.message || "Failed to load applicants");
    } finally {
      setLoading(false);
    }
  }, [loadApplicants, loadInterviews]);

  useEffect(() => {
    fetchApplicants();
  }, [fetchApplicants]);

  useEffect(() => {
    const handleFocus = () => {
      Promise.all([loadApplicants(), loadInterviews()]).catch((err) =>
        console.error("Refresh error:", err)
      );
    };

    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        Promise.all([loadApplicants(), loadInterviews()]).catch((err) =>
          console.error("Refresh error:", err)
        );
      }
    };

    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [loadApplicants, loadInterviews]);

  const updateApplicationStatus = async (applicationId, status) => {
    try {
      const token = getToken();

      if (!token) {
        navigate("/recruiter/login");
        return;
      }

      setUpdatingId(applicationId);

      const response = await fetchJson(
        `${BASE_URL}/api/applications/${applicationId}/status`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status }),
        }
      );

      alert(response?.message || "Application status updated successfully");
      await Promise.all([loadApplicants(), loadInterviews()]);
    } catch (error) {
      console.error("Status update error:", error);
      alert(error.message || "Failed to update application status");
    } finally {
      setUpdatingId(null);
    }
  };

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

  const visibleApplications = useMemo(() => {
    if (applicantsLimit === Infinity) return applications;
    return applications.slice(0, applicantsLimit);
  }, [applications, applicantsLimit]);

  const visibleShortlistedApplications = useMemo(() => {
    const source =
      shortlistedApplications.length > 0
        ? shortlistedApplications
        : applications.filter((item) => item?.status === "Shortlisted");

    if (applicantsLimit === Infinity) {
      return source.slice(0, 10);
    }

    return source.slice(0, applicantsLimit).slice(0, 10);
  }, [shortlistedApplications, applications, applicantsLimit]);

  const hiddenApplicantsCount = Math.max(totalApplicants - visibleApplications.length, 0);

  const totalResumes = useMemo(() => {
    return visibleApplications.filter((application) => !!getResumePath(application)).length;
  }, [visibleApplications]);

  const totalShortlisted = useMemo(() => {
    return visibleApplications.filter(
      (application) => application?.status === "Shortlisted"
    ).length;
  }, [visibleApplications]);

  const averageScore = useMemo(() => {
    if (!visibleApplications.length || !canViewAiScore) return 0;

    const total = visibleApplications.reduce(
      (sum, application) => sum + Number(application?.screeningScore || 0),
      0
    );

    return Math.round(total / visibleApplications.length);
  }, [visibleApplications, canViewAiScore]);

  const interviewMap = useMemo(() => {
    const map = new Map();

    interviews.forEach((interview) => {
      const possibleKeys = [
        interview?.applicationId,
        interview?.application?._id,
        interview?.application?.id,
        interview?.applicantId,
        interview?.applicant?._id,
        interview?.applicant?.id,
        interview?.candidateId,
        interview?.candidate?._id,
        interview?.candidate?.id,
        interview?.userId,
        interview?.user?._id,
      ].filter(Boolean);

      possibleKeys.forEach((key) => {
        map.set(String(key), interview);
      });
    });

    return map;
  }, [interviews]);

  const getInterviewForApplication = useCallback(
    (application) => {
      const keys = [
        application?._id,
        application?.id,
        application?.applicationId,
        application?.applicant?._id,
        application?.applicant?.id,
        application?.user?._id,
      ].filter(Boolean);

      for (const key of keys) {
        const match = interviewMap.get(String(key));
        if (match) return match;
      }

      const applicantName = safeLower(
        application?.applicant?.fullName || application?.applicant?.name
      );

      if (!applicantName) return null;

      return interviews.find((interview) => {
        const interviewCandidateName = safeLower(
          interview?.candidateName ||
            interview?.applicantName ||
            interview?.userName ||
            interview?.candidate?.fullName ||
            interview?.candidate?.name ||
            interview?.applicant?.fullName ||
            interview?.applicant?.name
        );

        return interviewCandidateName && interviewCandidateName === applicantName;
      });
    },
    [interviewMap, interviews]
  );

  const totalInterviews = interviews.length;

  const scheduledInterviewsCount = useMemo(() => {
    return interviews.filter((item) =>
      ["scheduled", "upcoming", "rescheduled"].includes(safeLower(item?.status))
    ).length;
  }, [interviews]);

  const completedInterviewsCount = useMemo(() => {
    return interviews.filter((item) =>
      ["completed", "selected", "done"].includes(safeLower(item?.status))
    ).length;
  }, [interviews]);

  const upcomingInterviews = useMemo(() => {
    const now = new Date();

    return interviews
      .filter((interview) => {
        const status = safeLower(interview?.status);
        const rawDate = interview?.date || interview?.interviewDate;
        const rawTime = interview?.time || interview?.interviewTime;

        if (!rawDate) {
          return ["scheduled", "upcoming", "rescheduled"].includes(status);
        }

        const dt = new Date(rawTime ? `${rawDate}T${rawTime}` : rawDate);

        if (Number.isNaN(dt.getTime())) {
          return ["scheduled", "upcoming", "rescheduled"].includes(status);
        }

        return (
          dt >= now &&
          !["completed", "cancelled", "rejected", "done"].includes(status)
        );
      })
      .sort((a, b) => {
        const aDate = new Date(
          (a?.time || a?.interviewTime)
            ? `${a?.date || a?.interviewDate}T${a?.time || a?.interviewTime}`
            : a?.date || a?.interviewDate || 0
        );
        const bDate = new Date(
          (b?.time || b?.interviewTime)
            ? `${b?.date || b?.interviewDate}T${b?.time || b?.interviewTime}`
            : b?.date || b?.interviewDate || 0
        );
        return aDate - bDate;
      })
      .slice(0, 6);
  }, [interviews]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-dark-2 px-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="rounded-3xl border border-white/10 bg-white/5 px-8 py-6 text-lg font-semibold text-cyan-400 shadow-xl backdrop-blur-xl"
        >
          Loading Applicants...
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark-2 text-white">
      <RecruiterHeader
        active="manage-jobs"
        subtitle="Application Viewer"
        planBadge={planDetails?.name || "Free"}
        rightAction={
          <button
            onClick={() => navigate("/recruiter/subscriptions")}
            className="inline-flex items-center gap-2 rounded-2xl bg-cyan-500 px-5 py-3 font-semibold text-black transition hover:bg-cyan-400"
          >
            <Crown size={18} />
            Upgrade Plan
          </button>
        }
      />

      <div className="mx-auto max-w-7xl px-4 py-8 md:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="mb-8 rounded-3xl border border-white/10 bg-linear-to-r from-[#0f172a] via-[#111827] to-[#0f172a] p-6 shadow-2xl"
        >
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/20 bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-300">
                <Users size={13} />
                Applicant Management
              </div>

              <h1 className="mt-3 text-3xl font-bold md:text-4xl">
                Manage Applications
              </h1>

              {job && (
                <p className="mt-2 text-slate-300">
                  Review applicants for{" "}
                  <span className="font-semibold text-cyan-300">
                    {job.title || "Untitled Job"}
                  </span>
                </p>
              )}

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
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => navigate(`/applicants/${jobId}/all`)}
                className="inline-flex items-center gap-2 rounded-2xl border border-cyan-500/20 bg-cyan-500/15 px-5 py-3 font-medium text-cyan-300 transition hover:bg-cyan-500/20"
              >
                <List size={18} />
                View All Applicants
              </button>

              <button
                onClick={() => navigate("/recruiter/interviews")}
                className="inline-flex items-center gap-2 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 px-5 py-3 font-medium text-emerald-300 transition hover:bg-emerald-500/20"
              >
                <CalendarDays size={18} />
                Interview List
              </button>

              <button
                onClick={() => navigate("/recruiter/dashboard")}
                className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-5 py-3 font-medium transition hover:bg-white/10"
              >
                <ArrowLeft size={18} />
                Recruiter Dashboard
              </button>
            </div>
          </div>
        </motion.div>

        {!matcherAvailable && matcherMessage && canViewAiScore && (
          <div className="mb-8 rounded-3xl border border-amber-500/20 bg-amber-500/10 p-5 text-amber-200 shadow-xl">
            {matcherMessage}
          </div>
        )}

        {hiddenApplicantsCount > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.03 }}
            className="mb-8 rounded-3xl border border-yellow-500/20 bg-yellow-500/10 p-5 shadow-xl"
          >
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <h3 className="text-lg font-bold text-yellow-300">
                  Upgrade plan to unlock more applicants
                </h3>
                <p className="mt-1 text-sm text-yellow-100/80">
                  Your current <span className="font-semibold">{planDetails.name}</span>{" "}
                  plan allows viewing{" "}
                  <span className="font-semibold">
                    {planDetails.applicants === "Unlimited"
                      ? "Unlimited"
                      : planDetails.applicants}
                  </span>{" "}
                  applicants. {hiddenApplicantsCount} more applicants are hidden.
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
          </motion.div>
        )}

        {(isFreePlan || !canViewContacts || !canViewAiScore) && (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.04 }}
            className="mb-8 rounded-3xl border border-cyan-500/20 bg-cyan-500/10 p-5 shadow-xl"
          >
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <h3 className="text-lg font-bold text-cyan-300">
                  {isFreePlan
                    ? "Free plan access"
                    : "Upgrade to unlock more applicant details"}
                </h3>
                <p className="mt-1 text-sm text-cyan-100/80">
                  Free plan shows only applicant name, resume, and status update.
                  Contact details and AI resume score are hidden.
                </p>
              </div>

              <button
                onClick={() => navigate("/recruiter/subscriptions")}
                className="inline-flex items-center gap-2 rounded-2xl border border-cyan-400/30 bg-cyan-500/20 px-5 py-3 font-semibold text-cyan-100 transition hover:bg-cyan-500/30"
              >
                <Crown size={18} />
                View Plans
              </button>
            </div>
          </motion.div>
        )}

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.05 }}
          className={`mb-8 grid grid-cols-1 gap-4 ${
            canViewAiScore ? "md:grid-cols-4" : "md:grid-cols-3"
          }`}
        >
          <StatCard
            title="Visible Applicants"
            value={visibleApplications.length}
            icon={<Users size={22} />}
          />
          <StatCard
            title="Resume Uploaded"
            value={totalResumes}
            icon={<FileText size={22} />}
          />
          <StatCard
            title="Shortlisted"
            value={totalShortlisted}
            icon={<Trophy size={22} />}
          />
          {canViewAiScore && (
            <StatCard
              title="Average Match"
              value={`${averageScore}%`}
              icon={<Percent size={22} />}
              small
            />
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.055 }}
          className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-3"
        >
          <StatCard
            title="Total Interviews"
            value={totalInterviews}
            icon={<CalendarDays size={22} />}
          />
          <StatCard
            title="Scheduled Interviews"
            value={scheduledInterviewsCount}
            icon={<TimerReset size={22} />}
          />
          <StatCard
            title="Completed Interviews"
            value={completedInterviewsCount}
            icon={<CheckCircle2 size={22} />}
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.07 }}
          className="mb-8 rounded-3xl border border-white/10 bg-white/5 p-6 shadow-xl backdrop-blur-xl"
        >
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-2xl font-bold text-white">Interview Scheduling</h2>
              <p className="mt-1 text-sm text-slate-400">
                Schedule and manage candidate interviews directly from this page.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={() =>
                  navigate(`/recruiter/schedule-interview?jobId=${jobId}`)
                }
                className="inline-flex items-center gap-2 rounded-2xl bg-emerald-500 px-5 py-3 font-semibold text-black transition hover:bg-emerald-400"
              >
                <CalendarDays size={18} />
                Schedule Interview
              </button>

              <button
                onClick={() => navigate("/recruiter/interviews")}
                className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-5 py-3 font-medium transition hover:bg-white/10"
              >
                <ArrowRight size={18} />
                View All Interviews
              </button>
            </div>
          </div>

          {upcomingInterviews.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-white/10 bg-[#0f172a] p-6 text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/15">
                <CalendarDays className="text-emerald-300" size={28} />
              </div>
              <h3 className="text-lg font-bold">No upcoming interviews</h3>
              <p className="mt-2 text-sm text-slate-400">
                Start scheduling interviews for shortlisted candidates.
              </p>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
              {upcomingInterviews.map((interview, index) => (
                <motion.div
                  key={interview?._id || index}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: index * 0.04 }}
                  className="rounded-2xl border border-white/10 bg-[#0f172a] p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-semibold text-white">
                        {formatValueForDisplay(
                          interview?.candidateName ||
                            interview?.applicantName ||
                            interview?.userName ||
                            interview?.candidate?.fullName ||
                            interview?.candidate?.name,
                          "Candidate"
                        )}
                      </h3>
                      <p className="mt-1 text-sm text-slate-400">
                        {formatValueForDisplay(
                          interview?.jobTitle || interview?.job?.title,
                          job?.title || "Job Role"
                        )}
                      </p>
                    </div>

                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${getInterviewStatusClass(
                        interview?.status
                      )}`}
                    >
                      {interview?.status || "Scheduled"}
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <InfoRow
                      icon={<CalendarDays size={16} />}
                      label="Date & Time"
                      value={formatInterviewDateTime(
                        interview?.date || interview?.interviewDate,
                        interview?.time || interview?.interviewTime
                      )}
                    />
                    <InfoRow
                      icon={<Video size={16} />}
                      label="Mode"
                      value={
                        interview?.mode ||
                        interview?.interviewMode ||
                        interview?.type ||
                        "Not specified"
                      }
                    />
                  </div>

                  <div className="mt-4 flex flex-wrap gap-3">
                    <button
                      onClick={() =>
                        navigate(`/recruiter/interviews/${interview?._id}`)
                      }
                      className="inline-flex items-center gap-2 rounded-xl border border-cyan-500/20 bg-cyan-500/10 px-4 py-2 text-sm font-medium text-cyan-300 transition hover:bg-cyan-500/20"
                    >
                      <Eye size={16} />
                      View
                    </button>

                    <button
                      onClick={() =>
                        navigate(`/recruiter/interviews/edit/${interview?._id}`)
                      }
                      className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium transition hover:bg-white/10"
                    >
                      <Settings size={16} />
                      Edit
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.08 }}
          className="mb-8 rounded-3xl border border-white/10 bg-white/5 p-6 shadow-xl backdrop-blur-xl"
        >
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-2xl font-bold text-white">
                Top 10 Shortlisted Applicants
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                {canViewAiScore
                  ? "Applicants are ranked by resume-job match percentage."
                  : "Applicants list for current plan access."}
              </p>
            </div>

            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-4 py-2 text-sm font-medium text-emerald-300">
              <Trophy size={16} />
              Showing {visibleShortlistedApplications.length} candidates
            </div>
          </div>
        </motion.div>

        {visibleShortlistedApplications.length === 0 ? (
          <div className="rounded-3xl border border-white/10 bg-white/5 p-10 text-center shadow-xl backdrop-blur-xl">
            <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-cyan-500/10">
              <Users className="text-cyan-300" size={34} />
            </div>

            <h2 className="text-2xl font-bold">No Applicants Yet</h2>
            <p className="mt-2 text-slate-400">
              Once candidates apply, their details and resumes will appear here.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 xl:grid-cols-2">
            {visibleShortlistedApplications.map((application, index) => {
              const applicant = application?.applicant || {};
              const resumePath = getResumePath(application);
              const resumeUrl = getResumeUrl(application);
              const currentStatus = application?.status || "Applied";
              const currentScreeningResult =
                application?.screeningResult || "Not Screened";
              const currentScore = Number(application?.screeningScore || 0);
              const isUpdating = updatingId === application?._id;
              const interview = getInterviewForApplication(application);

              return (
                <motion.div
                  key={application?._id || index}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.04 }}
                  whileHover={{ y: -4 }}
                  className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl backdrop-blur-xl"
                >
                  <div className="mb-5 flex items-start justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <img
                        src={getImageUrl(applicant.profilePic) || DEFAULT_AVATAR}
                        alt="Applicant"
                        className="h-16 w-16 rounded-2xl border border-white/10 object-cover"
                        onError={(e) => {
                          e.currentTarget.src = DEFAULT_AVATAR;
                        }}
                      />

                      <div>
                        <h2 className="text-xl font-semibold">
                          {formatValueForDisplay(
                            applicant.fullName || applicant.name,
                            "No Name"
                          )}
                        </h2>

                        <div className="mt-2 flex flex-wrap gap-2">
                          <p
                            className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${getStatusClasses(
                              currentStatus
                            )}`}
                          >
                            {currentStatus}
                          </p>

                          {canViewAiScore && (
                            <p
                              className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${getScreeningClasses(
                                currentScreeningResult
                              )}`}
                            >
                              {currentScreeningResult}
                            </p>
                          )}

                          {interview && (
                            <p
                              className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${getInterviewStatusClass(
                                interview?.status
                              )}`}
                            >
                              Interview: {interview?.status || "Scheduled"}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="rounded-xl border border-yellow-500/20 bg-yellow-500/10 px-3 py-1 text-xs font-medium text-yellow-300">
                      Candidate
                    </div>
                  </div>

                  {canViewAiScore && (
                    <div className="mb-5 grid grid-cols-1 gap-3 md:grid-cols-2">
                      <div className="rounded-2xl border border-white/10 bg-[#0f172a] p-3">
                        <div className="mb-2 flex items-center gap-2 text-cyan-300">
                          <Percent size={16} />
                          <span className="text-sm font-medium">Match Score</span>
                        </div>
                        <p className="text-lg font-bold text-white">{currentScore}%</p>
                      </div>

                      <div className="rounded-2xl border border-white/10 bg-[#0f172a] p-3">
                        <div className="mb-2 flex items-center gap-2 text-cyan-300">
                          <BadgeCheck size={16} />
                          <span className="text-sm font-medium">AI Result</span>
                        </div>
                        <p className="text-sm font-semibold text-white">
                          {currentScreeningResult}
                        </p>
                      </div>
                    </div>
                  )}

                  <div
                    className={`grid grid-cols-1 gap-3 ${
                      canViewContacts ? "md:grid-cols-2" : "md:grid-cols-1"
                    }`}
                  >
                    {canViewContacts && (
                      <>
                        <InfoRow
                          icon={<Mail size={16} />}
                          label="Email"
                          value={applicant.email}
                          fallback={maskValue()}
                        />

                        <InfoRow
                          icon={<Phone size={16} />}
                          label="Phone"
                          value={applicant.mobile || applicant.phone}
                          fallback={maskValue()}
                        />
                      </>
                    )}

                    <InfoRow
                      icon={<MapPin size={16} />}
                      label="Location"
                      value={applicant.city || applicant.location}
                    />

                    {!isFreePlan && (
                      <>
                        <InfoRow
                          icon={<GraduationCap size={16} />}
                          label="Education"
                          value={getEducationText(applicant.education)}
                        />

                        <InfoRow
                          icon={<Clock3 size={16} />}
                          label="Experience"
                          value={getExperienceText(applicant.experience)}
                        />
                      </>
                    )}

                    <InfoRow
                      icon={<CalendarDays size={16} />}
                      label="Applied On"
                      value={formatDate(application.appliedAt || application.createdAt)}
                    />
                  </div>

                  {!isFreePlan && (
                    <div className="mt-5 rounded-2xl border border-white/10 bg-[#0f172a] p-4">
                      <p className="mb-3 text-sm font-semibold text-cyan-400">
                        Skills
                      </p>

                      {Array.isArray(applicant.skills) && applicant.skills.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                          {applicant.skills.map((skill, skillIndex) => (
                            <span
                              key={skillIndex}
                              className="rounded-full bg-cyan-400 px-3 py-1 text-sm font-medium text-black"
                            >
                              {formatValueForDisplay(skill, "Skill")}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-slate-400">No skills added</p>
                      )}
                    </div>
                  )}

                  <div className="mt-5 rounded-2xl border border-white/10 bg-[#0f172a] p-4">
                    <div className="mb-3 flex items-center gap-2">
                      <FileText size={17} className="text-emerald-400" />
                      <p className="text-sm font-semibold text-emerald-400">
                        Resume Details
                      </p>
                    </div>

                    {resumeUrl ? (
                      <>
                        <div className="space-y-2 text-sm text-slate-300">
                          <div className="flex items-center justify-between gap-3 rounded-xl bg-white/5 p-3">
                            <span className="text-slate-400">Resume File</span>
                            <span className="max-w-[60%] truncate text-right font-medium text-white">
                              {formatResumeName(resumePath)}
                            </span>
                          </div>

                          <div className="flex items-center justify-between gap-3 rounded-xl bg-white/5 p-3">
                            <span className="text-slate-400">Status</span>
                            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/20 bg-emerald-500/15 px-3 py-1 text-xs font-medium text-emerald-300">
                              <BadgeCheck size={14} />
                              Resume Uploaded
                            </span>
                          </div>
                        </div>

                        <div className="mt-4 flex flex-wrap gap-3">
                          <a
                            href={resumeUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 font-semibold transition hover:bg-blue-700"
                          >
                            <Eye size={16} />
                            View Resume
                          </a>

                          <a
                            href={resumeUrl}
                            download
                            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2 font-semibold transition hover:bg-white/10"
                          >
                            <Download size={16} />
                            Download Resume
                          </a>
                        </div>
                      </>
                    ) : (
                      <div className="rounded-xl bg-white/5 p-4">
                        <p className="text-sm text-slate-400">
                          Resume not uploaded by this applicant.
                        </p>
                      </div>
                    )}
                  </div>

                  {!isFreePlan && (
                    <div className="mt-5 rounded-2xl border border-white/10 bg-[#0f172a] p-4">
                      <div className="mb-3 flex items-center gap-2">
                        <UserCircle2 size={17} className="text-purple-400" />
                        <p className="text-sm font-semibold text-purple-400">
                          Applicant Summary
                        </p>
                      </div>

                      <p className="text-sm leading-6 text-slate-300">
                        {formatValueForDisplay(
                          applicant.profileSummary || applicant.summary,
                          "No profile summary available."
                        )}
                      </p>
                    </div>
                  )}

                  <div className="mt-5 rounded-2xl border border-white/10 bg-[#0f172a] p-4">
                    <div className="mb-3 flex items-center gap-2">
                      <CalendarDays size={17} className="text-emerald-400" />
                      <p className="text-sm font-semibold text-emerald-400">
                        Interview Scheduling
                      </p>
                    </div>

                    {interview ? (
                      <>
                        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                          <InfoRow
                            icon={<CalendarDays size={16} />}
                            label="Interview Date"
                            value={formatInterviewDateTime(
                              interview?.date || interview?.interviewDate,
                              interview?.time || interview?.interviewTime
                            )}
                          />
                          <InfoRow
                            icon={<Video size={16} />}
                            label="Interview Mode"
                            value={
                              interview?.mode ||
                              interview?.interviewMode ||
                              interview?.type ||
                              "Not specified"
                            }
                          />
                          <InfoRow
                            icon={<Briefcase size={16} />}
                            label="Status"
                            value={interview?.status || "Scheduled"}
                          />
                          <InfoRow
                            icon={<Users size={16} />}
                            label="Round"
                            value={
                              interview?.round ||
                              interview?.roundName ||
                              interview?.stage ||
                              "General"
                            }
                          />
                        </div>

                        <div className="mt-4 flex flex-wrap gap-3">
                          <button
                            onClick={() =>
                              navigate(`/recruiter/interviews/${interview?._id}`)
                            }
                            className="inline-flex items-center gap-2 rounded-xl border border-cyan-500/20 bg-cyan-500/10 px-4 py-2 text-sm font-medium text-cyan-300 transition hover:bg-cyan-500/20"
                          >
                            <Eye size={16} />
                            View Interview
                          </button>

                          <button
                            onClick={() =>
                              navigate(`/recruiter/interviews/edit/${interview?._id}`)
                            }
                            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium transition hover:bg-white/10"
                          >
                            <Settings size={16} />
                            Edit Interview
                          </button>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="rounded-xl bg-white/5 p-4">
                          <p className="text-sm text-slate-400">
                            No interview scheduled for this applicant yet.
                          </p>
                        </div>

                        <div className="mt-4 flex flex-wrap gap-3">
                          <button
                            onClick={() =>
                              navigate(
                                `/recruiter/schedule-interview?jobId=${jobId}&applicationId=${
                                  application?._id || ""
                                }&applicantId=${applicant?._id || ""}`
                              )
                            }
                            className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 font-semibold text-black transition hover:bg-emerald-400"
                          >
                            <CalendarDays size={16} />
                            Schedule Interview
                          </button>
                        </div>
                      </>
                    )}
                  </div>

                  <div className="mt-5 rounded-2xl border border-white/10 bg-[#0f172a] p-4">
                    <div className="mb-3 flex items-center gap-2">
                      <Settings size={17} className="text-amber-400" />
                      <p className="text-sm font-semibold text-amber-400">
                        Update Status
                      </p>
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                      <select
                        value={currentStatus}
                        disabled={isUpdating}
                        onChange={(e) =>
                          updateApplicationStatus(application._id, e.target.value)
                        }
                        className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none focus:border-cyan-400 disabled:opacity-60"
                      >
                        {STATUS_OPTIONS.map((status) => (
                          <option
                            key={status}
                            value={status}
                            className="bg-[#0f172a] text-white"
                          >
                            {status}
                          </option>
                        ))}
                      </select>

                      {isUpdating && (
                        <span className="text-sm text-slate-400">
                          Updating status...
                        </span>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon, small = false }) => {
  const displayValue =
    value === null || value === undefined || value === "" ? "0" : String(value);

  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-6 shadow-lg backdrop-blur-xl">
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm text-slate-400">{title}</p>
          <h3
            className={`mt-2 font-bold text-white ${
              small ? "truncate text-lg" : "text-2xl"
            }`}
          >
            {displayValue}
          </h3>
        </div>

        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-500/15 text-cyan-300">
          {icon}
        </div>
      </div>
    </div>
  );
};

const InfoRow = ({ icon, label, value, fallback = "N/A" }) => {
  const displayValue = (() => {
    if (value === null || value === undefined || value === "") return fallback;

    if (typeof value === "string" || typeof value === "number") {
      return String(value);
    }

    if (Array.isArray(value)) {
      return (
        value
          .map((item) =>
            typeof item === "string" || typeof item === "number"
              ? String(item)
              : item?.name || item?.title || item?.degree || JSON.stringify(item)
          )
          .filter(Boolean)
          .join(", ") || fallback
      );
    }

    if (typeof value === "object") {
      return (
        value.name ||
        value.title ||
        value.degree ||
        value.specialization ||
        JSON.stringify(value)
      );
    }

    return fallback;
  })();

  return (
    <div className="rounded-2xl border border-white/10 bg-[#0f172a] p-3">
      <div className="mb-2 flex items-center gap-2 text-cyan-300">
        {icon}
        <span className="text-sm font-medium">{label}</span>
      </div>
      <p className="wrap-break-word text-sm text-slate-300">{displayValue}</p>
    </div>
  );
};

export default ApplicationViewer;
