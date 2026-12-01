/* eslint-disable no-unused-vars */
import React, { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bookmark,
  MapPin,
  Briefcase,
  IndianRupee,
  ArrowLeft,
  CalendarDays,
  Building2,
  Mail,
  GraduationCap,
  Layers3,
  Clock3,
  BadgeCheck,
  Star,
  Eye,
  UploadCloud,
  FileCheck,
  CheckCircle,
  AlertCircle,
  X,
  Sparkles,
  Percent,
  Check,
  Loader2,
} from "lucide-react";
import JobPortalHeader from "./JobPortalHeader";

// BASE_URL from apiPaths.js

const FALLBACK_LOGO =
  "https://cdn-icons-png.flaticon.com/512/3135/3135715.png";

const formatDate = (value) => {
  if (!value) return "N/A";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "N/A";
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const formatPostedDate = (value) => {
  if (!value) return "Recently posted";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Recently posted";

  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays <= 0) return "Posted today";
  if (diffDays === 1) return "Posted 1 day ago";
  if (diffDays < 7) return `Posted ${diffDays} days ago`;
  if (diffDays < 30) {
    const weeks = Math.floor(diffDays / 7);
    return `Posted ${weeks} week${weeks > 1 ? "s" : ""} ago`;
  }
  return `Posted on ${formatDate(value)}`;
};

const formatSalary = (min, max) => {
  const minVal = min ?? 0;
  const maxVal = max ?? 0;
  return `₹${minVal} - ₹${maxVal} LPA`;
};

const formatExperience = (min, max) => {
  return `${min ?? 0} - ${max ?? 0} yrs`;
};

const getLogo = (logo) => {
  if (!logo) return FALLBACK_LOGO;
  if (logo.startsWith("http")) return logo;
  return `${BASE_URL}/${logo}`.replace(/([^:]\/)\/+/g, "$1");
};

const decodeTokenUserId = (token) => {
  try {
    if (!token) return null;
    const payload = JSON.parse(atob(token.split(".")[1]));
    return payload?.id || null;
  } catch {
    return null;
  }
};

const stripHtml = (html) => {
  if (!html) return "";
  return String(html).replace(/<[^>]+>/g, "");
};

const JobDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [similarJobs, setSimilarJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [similarLoading, setSimilarLoading] = useState(true);
  const [error, setError] = useState(null);
  const [applied, setApplied] = useState(false);
  const [saved, setSaved] = useState(false);
  const [applying, setApplying] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [notifications, setNotifications] = useState([]);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  // Resume Screening & Apply States
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const [selectedResumeFile, setSelectedResumeFile] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [applySuccessData, setApplySuccessData] = useState(null);

  const token =
    localStorage.getItem("token") ||
    localStorage.getItem("jobseekerToken") ||
    localStorage.getItem("recruiterToken");

  const rawRole =
    localStorage.getItem("role") ||
    localStorage.getItem("userRole") ||
    localStorage.getItem("accountType") ||
    "jobseeker";

  const normalizedRole = String(rawRole).trim().toLowerCase();

  const isEmployer =
    normalizedRole === "employer" ||
    normalizedRole === "recruiter" ||
    normalizedRole === "company";

  const dashboardRoute = isEmployer
    ? "/employer/dashboard"
    : "/jobseeker/dashboard";

  useEffect(() => {
    const fetchLatestJobs = async () => {
      try {
        const res = await fetch(`${BASE_URL}/api/jobs/latest`);
        if (!res.ok) {
          if (res.status >= 500) setNotificationsEnabled(false);
          return;
        }
        const data = await res.json();
        setNotifications(Array.isArray(data) ? data : []);
      } catch {
        setNotificationsEnabled(false);
      }
    };

    fetchLatestJobs();
  }, []);

  useEffect(() => {
    const fetchUserProfile = async () => {
      if (!token) return;
      try {
        const res = await fetch(`${BASE_URL}/api/profile`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setUserProfile(data?.profile || data || null);
        }
      } catch (e) {
        console.error("Failed to load user profile", e);
      }
    };
    fetchUserProfile();
  }, [token]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 2500);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    window.scrollTo(0, 0);

    const fetchJob = async () => {
      try {
        setLoading(true);
        setError(null);
        setJob(null);
        setApplied(false);

        const res = await fetch(`${BASE_URL}/api/jobs/${id}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });

        const contentType = res.headers.get("content-type") || "";
        if (!contentType.includes("application/json")) {
          throw new Error(`Invalid response from server (${res.status})`);
        }

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.message || `Error: ${res.status}`);
        }

        setJob(data);

        if (token && Array.isArray(data.applicants) && data.applicants.length > 0) {
          const userId = decodeTokenUserId(token);

          if (userId) {
            const applicantIds = data.applicants
              .map((item) => {
                if (typeof item === "string") return item;
                if (item?._id) return String(item._id);
                return null;
              })
              .filter(Boolean);

            if (applicantIds.includes(String(userId))) {
              setApplied(true);
            }
          }
        }
      } catch (err) {
        setError(err.message || "Failed to load job");
      } finally {
        setLoading(false);
      }
    };

    fetchJob();
  }, [id, token]);

  useEffect(() => {
    const fetchSimilar = async () => {
      try {
        setSimilarLoading(true);

        const res = await fetch(`${BASE_URL}/api/jobs/similar/${id}`);
        const contentType = res.headers.get("content-type") || "";

        if (!contentType.includes("application/json")) {
          setSimilarJobs([]);
          return;
        }

        const data = await res.json();
        setSimilarJobs(Array.isArray(data) ? data : []);
      } catch {
        setSimilarJobs([]);
      } finally {
        setSimilarLoading(false);
      }
    };

    fetchSimilar();
  }, [id]);

  useEffect(() => {
    const fetchSaved = async () => {
      if (!token) {
        setSaved(false);
        return;
      }

      try {
        const res = await fetch(`${BASE_URL}/api/saved-jobs`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!res.ok) return;

        const data = await res.json();
        const ids = Array.isArray(data)
          ? data.map((item) => item.jobId?._id || item.jobId || item?._id).filter(Boolean)
          : [];

        setSaved(ids.includes(id));
      } catch {
        setSaved(false);
      }
    };

    fetchSaved();
  }, [id, token]);

  const handleOpenApplyModal = () => {
    if (!token) {
      alert("You must login first!");
      navigate("/login");
      return;
    }
    setIsApplyModalOpen(true);
  };

  const handlePreviewMatch = async () => {
    try {
      if (!token) {
        alert("Please login first");
        navigate("/login");
        return;
      }

      const hasUploadedFile = Boolean(selectedResumeFile);
      const hasProfileResume = Boolean(
        userProfile?.resume && (userProfile?.resume?.url || typeof userProfile?.resume === "string")
      );

      if (!hasUploadedFile && !hasProfileResume) {
        alert("Please upload a resume file (PDF/DOCX) or have a saved resume in your profile!");
        return;
      }

      setPreviewLoading(true);
      const formData = new FormData();
      formData.append("jobId", id);
      if (selectedResumeFile) {
        formData.append("resume", selectedResumeFile);
      }

      const res = await fetch(`${BASE_URL}/api/applications/preview-match`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to analyze resume");
      }

      setAnalysisResult(data.analysis);
    } catch (err) {
      alert(err.message || "Failed to analyze resume");
    } finally {
      setPreviewLoading(false);
    }
  };

  const handleApply = async () => {
    try {
      if (!token) {
        alert("You must login first!");
        navigate("/login");
        return;
      }

      if (applied || applying) return;

      const hasUploadedFile = Boolean(selectedResumeFile);
      const hasProfileResume = Boolean(
        userProfile?.resume && (userProfile?.resume?.url || typeof userProfile?.resume === "string")
      );

      if (!hasUploadedFile && !hasProfileResume) {
        alert("Please upload a resume (PDF/DOCX) to apply for this position!");
        return;
      }

      setApplying(true);

      const formData = new FormData();
      formData.append("jobId", id);
      if (selectedResumeFile) {
        formData.append("resume", selectedResumeFile);
      }

      const res = await fetch(`${BASE_URL}/api/applications/apply`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to apply");
      }

      setApplied(true);
      setApplySuccessData(data);
      if (data?.analysis) {
        setAnalysisResult(data.analysis);
      }
      setToast(data.message || "Applied and screened successfully!");
    } catch (err) {
      alert(err.message || "Failed to apply");
    } finally {
      setApplying(false);
    }
  };

  const handleSaveJob = async (e, targetJob) => {
    if (e) e.stopPropagation();

    try {
      if (!token) {
        alert("Please login first");
        navigate("/login");
        return;
      }

      if (!targetJob?._id) {
        alert("Invalid job");
        return;
      }

      setSaving(true);

      const res = await fetch(`${BASE_URL}/api/saved-jobs/save`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          jobId: targetJob._id,
        }),
      });

      const contentType = res.headers.get("content-type") || "";

      if (!contentType.includes("application/json")) {
        throw new Error("Invalid response from server");
      }

      const data = await res.json();

      if (!res.ok) {
        if (data.message === "Job already saved") {
          if (targetJob._id === id) setSaved(true);
          setToast("Job already saved");
          return;
        }
        throw new Error(data.message || "Failed to save");
      }

      if (targetJob._id === id) setSaved(true);
      setToast(data.message || "Job saved successfully");
    } catch (error) {
      alert(error.message || "Unable to save job");
    } finally {
      setSaving(false);
    }
  };

  const companyRating = useMemo(() => {
    if (!job) return 0;
    return job.companyRating ?? job.rating ?? 3.9;
  }, [job]);

  const companyReviews = useMemo(() => {
    if (!job) return 0;
    return job.reviewCount ?? job.reviews ?? 2338;
  }, [job]);

  if (loading) {
    return (
      <div className="min-h-screen bg-dark-2 text-white">
        <JobPortalHeader
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          dashboardRoute={dashboardRoute}
          notifications={notifications}
          notificationsEnabled={notificationsEnabled}
        />

        <div className="px-4 py-10 mx-auto max-w-7xl md:px-6 lg:px-10">
          <div className="space-y-6 animate-pulse">
            <div className="rounded-[30px] border border-white/10 bg-white/4 p-8">
              <div className="w-40 h-6 mb-4 rounded-lg bg-slate-800" />
              <div className="w-2/3 h-10 mb-5 rounded-lg bg-slate-800" />
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="h-24 rounded-2xl bg-slate-800" />
                <div className="h-24 rounded-2xl bg-slate-800" />
                <div className="h-24 rounded-2xl bg-slate-800" />
              </div>
            </div>

            <div className="grid gap-6 xl:grid-cols-[1.35fr_0.65fr]">
              <div className="space-y-6">
                <div className="h-72 rounded-[30px] bg-dark-3" />
                <div className="h-64 rounded-[30px] bg-dark-3" />
                <div className="h-60 rounded-[30px] bg-dark-3" />
              </div>
              <div className="space-y-6">
                <div className="h-56 rounded-[30px] bg-dark-3" />
                <div className="h-56 rounded-[30px] bg-dark-3" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-dark-2 text-white">
        <JobPortalHeader
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          dashboardRoute={dashboardRoute}
          notifications={notifications}
          notificationsEnabled={notificationsEnabled}
        />

        <div className="max-w-4xl px-4 py-12 mx-auto md:px-6 lg:px-10">
          <div className="rounded-[30px] border border-red-900/40 bg-red-950/20 p-8 text-center">
            <h2 className="text-2xl font-bold text-red-300">Failed to load job</h2>
            <p className="mt-3 text-slate-300">{error}</p>
            <button
              onClick={() => navigate(dashboardRoute)}
              className="inline-flex items-center gap-2 px-6 py-3 mt-6 font-semibold transition rounded-full bg-coral-400 text-slate-900 hover:bg-coral-300"
            >
              <ArrowLeft size={16} />
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="min-h-screen bg-dark-2 text-white">
        <JobPortalHeader
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          dashboardRoute={dashboardRoute}
          notifications={notifications}
          notificationsEnabled={notificationsEnabled}
        />

        <div className="max-w-4xl px-4 py-12 mx-auto md:px-6 lg:px-10">
          <div className="rounded-[30px] border border-white/10 bg-dark-3 p-8 text-center">
            <h2 className="text-2xl font-bold">No job found</h2>
            <button
              onClick={() => navigate(dashboardRoute)}
              className="inline-flex items-center gap-2 px-6 py-3 mt-6 font-semibold transition rounded-full bg-coral-400 text-slate-900 hover:bg-coral-300"
            >
              <ArrowLeft size={16} />
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark-2 text-white">
      <JobPortalHeader
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        dashboardRoute={dashboardRoute}
        notifications={notifications}
        notificationsEnabled={notificationsEnabled}
      />

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ y: -40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -40, opacity: 0 }}
            className="fixed z-50 px-6 py-3 text-sm font-semibold text-white -translate-x-1/2 rounded-full shadow-2xl left-1/2 top-5 bg-emerald-600"
          >
            ✅ {toast}
          </motion.div>
        )}
      </AnimatePresence>

      <main className="px-4 py-8 mx-auto max-w-7xl md:px-6 lg:px-10">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="mb-8 rounded-[30px] border border-white/10 bg-linear-to-r from-dark-2 via-dark-2 to-dark p-6 shadow-[0_20px_60px_rgba(0,0,0,0.28)] md:p-8"
        >
          <div className="flex flex-col gap-6 xl:flex-row xl:items-center xl:justify-between">
            <div className="flex-1 min-w-0">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-coral-400/20 bg-coral-400/10 px-4 py-1.5 text-sm font-medium text-coral-300">
                <Eye className="w-4 h-4" />
                Job Overview
              </div>

              <h1 className="text-3xl font-bold tracking-tight text-white md:text-4xl">
                {job.title}
              </h1>

              <div className="flex flex-wrap items-center gap-3 mt-4 text-sm text-slate-300">
                <span className="inline-flex items-center gap-2 font-medium text-slate-100">
                  <Building2 size={16} className="text-coral-400" />
                  {job.companyName || job.consultancyName || "Company"}
                </span>

                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/5 text-amber-300">
                  <Star size={15} fill="currentColor" />
                  <span>{companyRating}</span>
                </span>

                <span className="text-slate-400">{companyReviews} Reviews</span>
                <span className="rounded-full border border-white/10 bg-white/4 px-3 py-1">
                  {formatPostedDate(job.createdAt)}
                </span>
              </div>

              <div className="grid gap-4 mt-6 sm:grid-cols-2 xl:grid-cols-4">
                <HeroStatCard
                  icon={<Briefcase size={18} />}
                  title="Experience"
                  value={formatExperience(job.minExp, job.maxExp)}
                />
                <HeroStatCard
                  icon={<IndianRupee size={18} />}
                  title="Salary"
                  value={formatSalary(job.minSalary, job.maxSalary)}
                />
                <HeroStatCard
                  icon={<MapPin size={18} />}
                  title="Location"
                  value={job.location || "Not specified"}
                />
                <HeroStatCard
                  icon={<Clock3 size={18} />}
                  title="Work Mode"
                  value={job.workMode || "Walk-in"}
                />
              </div>
            </div>

            <div className="flex flex-col items-center gap-4 xl:w-62.5">
              <div className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-[28px] border border-white/10 bg-white p-3 shadow-inner">
                <img
                  src={getLogo(job.companyLogo)}
                  alt="Company logo"
                  className="object-contain w-20 h-20"
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_LOGO;
                  }}
                />
              </div>

              <div className="flex flex-col w-full gap-3">
                {applied ? (
                  <button
                    disabled
                    className="px-5 py-3 font-semibold border rounded-full border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                  >
                    Already Applied
                  </button>
                ) : (
                  <button
                    onClick={handleOpenApplyModal}
                    disabled={applying}
                    className="px-5 py-3 font-semibold transition rounded-full bg-coral-400 text-slate-950 hover:bg-coral-300 disabled:opacity-70"
                  >
                    {applying ? "Applying..." : "Apply Now"}
                  </button>
                )}

                <button
                  onClick={(e) => handleSaveJob(e, job)}
                  disabled={saving}
                  className={`rounded-full border px-5 py-3 font-semibold transition ${
                    saved
                      ? "border-coral-400/30 bg-coral-400/10 text-coral-300"
                      : "border-white/10 bg-white/4 text-slate-200 hover:border-coral-400/30 hover:text-coral-300"
                  }`}
                >
                  {saved ? "Saved" : saving ? "Saving..." : "Save Job"}
                </button>
              </div>
            </div>
          </div>
        </motion.div>

        <div className="mb-6">
          <button
            onClick={() => navigate(dashboardRoute)}
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:border-coral-400/30 hover:text-coral-300"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to {isEmployer ? "Employer Dashboard" : "Dashboard"}
          </button>
        </div>

        <div className="grid gap-6 xl:grid-cols-[1.35fr_0.65fr]">
          <div className="space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-[30px] border border-white/10 bg-linear-to-b from-white/5 to-white/3 p-6 shadow-[0_18px_45px_rgba(0,0,0,0.25)] md:p-8"
            >
              <SectionTitle title="Job Description" />
              <p className="whitespace-pre-line text-[15px] leading-8 text-slate-300">
                {stripHtml(job.jobDescription || job.description) ||
                  "No description available."}
              </p>

              {job.responsibilities?.length > 0 && (
                <div className="mt-8">
                  <h3 className="mb-4 text-lg font-semibold text-white">
                    Responsibilities
                  </h3>
                  <ul className="space-y-3 text-slate-300">
                    {job.responsibilities.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-3">
                        <BadgeCheck
                          size={18}
                          className="mt-0.5 shrink-0 text-coral-400"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {job.skills?.length > 0 && (
                <div className="mt-8">
                  <h3 className="mb-4 text-lg font-semibold text-white">
                    Required Skills
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {job.skills.map((skill, index) => (
                      <span
                        key={index}
                        className="rounded-full border border-coral-400/20 bg-coral-400/10 px-3 py-1.5 text-sm font-medium text-coral-300"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.04 }}
              className="rounded-[30px] border border-white/10 bg-linear-to-b from-white/5 to-white/3 p-6 shadow-[0_18px_45px_rgba(0,0,0,0.25)] md:p-8"
            >
              <SectionTitle title="Job Details" />
              <div className="grid gap-4 md:grid-cols-2">
                <DetailCard icon={<Clock3 size={18} />} label="Work Mode" value={job.workMode} />
                <DetailCard icon={<Layers3 size={18} />} label="Department" value={job.department} />
                <DetailCard icon={<Briefcase size={18} />} label="Role Category" value={job.roleCategory} />
                <DetailCard icon={<GraduationCap size={18} />} label="Education" value={job.education} />
                <DetailCard icon={<Building2 size={18} />} label="Industry" value={job.industry} />
                <DetailCard icon={<Building2 size={18} />} label="Company Type" value={job.companyType} />
                <DetailCard icon={<Mail size={18} />} label="Contact Email" value={job.contactEmail} />
                <DetailCard
                  icon={<CalendarDays size={18} />}
                  label="Apply Before"
                  value={job.applyBefore ? formatDate(job.applyBefore) : "N/A"}
                />
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08 }}
              className="rounded-[30px] border border-white/10 bg-linear-to-b from-white/5 to-white/3 p-6 shadow-[0_18px_45px_rgba(0,0,0,0.25)] md:p-8"
            >
              <SectionTitle title="About Company" />
              <p className="text-[15px] leading-8 text-slate-300">
                {job.companyDescription || "Company description not available."}
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.12 }}
              className="rounded-[30px] border border-white/10 bg-linear-to-b from-white/5 to-white/3 p-6 shadow-[0_18px_45px_rgba(0,0,0,0.25)] md:p-8"
            >
              <SectionTitle title="Similar Jobs" />

              {similarLoading ? (
                <p className="text-slate-400">Loading similar jobs...</p>
              ) : similarJobs.length === 0 ? (
                <p className="text-slate-400">No similar jobs found</p>
              ) : (
                <div className="space-y-4">
                  {similarJobs.map((item) => (
                    <div
                      key={item._id}
                      onClick={() => navigate(`/job/${item._id}`)}
                      className="cursor-pointer rounded-3xl border border-white/10 bg-white/3 p-5 transition hover:border-coral-400/25 hover:bg-white/5"
                    >
                      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                        <div className="flex-1 min-w-0">
                          <h3 className="text-xl font-semibold text-coral-300">
                            {item.title}
                          </h3>
                          <p className="mt-1 text-sm text-slate-300">
                            {item.companyName || item.consultancyName || "Company"}
                          </p>

                          <div className="flex flex-wrap gap-4 mt-3 text-sm text-slate-400">
                            <span>🧳 {formatExperience(item.minExp, item.maxExp)}</span>
                            <span>📍 {item.location || "Not specified"}</span>
                            <span>💰 {formatSalary(item.minSalary, item.maxSalary)}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <div className="flex items-center justify-center p-2 overflow-hidden bg-white border h-14 w-14 rounded-2xl border-white/10">
                            <img
                              src={getLogo(item.companyLogo)}
                              alt="logo"
                              className="object-contain w-10 h-10"
                              onError={(e) => {
                                e.currentTarget.src = FALLBACK_LOGO;
                              }}
                            />
                          </div>

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSaveJob(e, item);
                            }}
                            className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/4 px-3 py-2 text-xs text-slate-300 transition hover:border-coral-400/30 hover:text-coral-300"
                          >
                            <Bookmark size={15} />
                            Save
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          </div>

          <div className="space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-[30px] border border-white/10 bg-linear-to-b from-white/5 to-white/3 p-6 shadow-[0_18px_45px_rgba(0,0,0,0.25)]"
            >
              <h3 className="text-xl font-bold text-white">Quick Summary</h3>
              <div className="mt-5 space-y-4">
                <QuickRow label="Company" value={job.companyName || job.consultancyName} />
                <QuickRow label="Location" value={job.location} />
                <QuickRow label="Salary" value={formatSalary(job.minSalary, job.maxSalary)} />
                <QuickRow label="Experience" value={formatExperience(job.minExp, job.maxExp)} />
                <QuickRow label="Work Mode" value={job.workMode || "N/A"} />
                <QuickRow label="Industry" value={job.industry || "N/A"} />
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08 }}
              className="rounded-[30px] border border-white/10 bg-linear-to-b from-white/5 to-white/3 p-6 shadow-[0_18px_45px_rgba(0,0,0,0.25)]"
            >
              <h3 className="text-xl font-bold text-white">Actions</h3>

              <div className="flex flex-col gap-3 mt-5">
                <button
                  onClick={applied ? () => navigate("/applied-jobs") : handleOpenApplyModal}
                  disabled={applying}
                  className="px-4 py-3 font-semibold transition rounded-full bg-coral-400 text-slate-950 hover:bg-coral-300 disabled:opacity-60"
                >
                  {applied ? "View Applied Jobs" : applying ? "Applying..." : "Apply Now"}
                </button>

                <button
                  onClick={(e) => handleSaveJob(e, job)}
                  disabled={saving}
                  className={`rounded-full border px-4 py-3 font-semibold transition ${
                    saved
                      ? "border-coral-400/30 bg-coral-400/10 text-coral-300"
                      : "border-white/10 bg-white/4 text-slate-200 hover:border-coral-400/30 hover:text-coral-300"
                  }`}
                >
                  {saved ? "Saved" : saving ? "Saving..." : "Save Job"}
                </button>

                <button
                  onClick={() => navigate("/saved-jobs")}
                  className="rounded-full border border-white/10 bg-white/4 px-4 py-3 font-semibold text-slate-200 transition hover:border-coral-400/30 hover:text-coral-300"
                >
                  View Saved Jobs
                </button>

                <button
                  onClick={() => navigate(dashboardRoute)}
                  className="rounded-full border border-white/10 bg-white/4 px-4 py-3 font-semibold text-slate-200 transition hover:border-coral-400/30 hover:text-coral-300"
                >
                  Browse More Jobs
                </button>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.12 }}
              className="rounded-[30px] border border-coral-400/10 bg-coral-400/4 p-6 shadow-[0_18px_45px_rgba(0,0,0,0.25)]"
            >
              <h3 className="text-lg font-bold text-white">Application Insight</h3>
              <p className="mt-3 text-sm leading-7 text-slate-300">
                Review the skills, experience range, salary, location, and company
                profile before applying. A complete profile and updated resume can
                improve your chances.
              </p>
            </motion.div>
          </div>
        </div>

      {/* Resume Screening & Apply Modal */}
      <AnimatePresence>
        {isApplyModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
            onClick={() => {
              if (!applying && !previewLoading) setIsApplyModalOpen(false);
            }}
          >
            <motion.div
              initial={{ scale: 0.94, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.94, y: 20, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-[32px] border border-coral-400/20 bg-dark-2 p-6 text-white shadow-2xl md:p-8"
            >
              {/* Header */}
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-white/10">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 mb-2 text-xs font-semibold border rounded-full border-coral-400/30 bg-coral-400/10 text-coral-300">
                    <Sparkles className="w-3.5 h-3.5" />
                    AI Resume Screening & Apply
                  </div>
                  <h3 className="text-xl font-bold text-white md:text-2xl">
                    {applied ? "Application Submitted" : `Apply for ${job?.title || "Job"}`}
                  </h3>
                  <p className="text-sm text-slate-400">
                    {job?.companyName || job?.consultancyName || "Company"} • {job?.location || "Location"}
                  </p>
                </div>

                <button
                  onClick={() => setIsApplyModalOpen(false)}
                  className="p-2 transition border rounded-full border-white/10 bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Body */}
              <div className="mt-6 space-y-6">
                {!applied ? (
                  <>
                    {/* Resume Selection */}
                    <div className="space-y-3">
                      <label className="block text-sm font-semibold text-slate-200">
                        Select Resume for Screening
                      </label>

                      {/* Saved Profile Resume */}
                      {userProfile?.resume && (userProfile?.resume?.url || typeof userProfile?.resume === "string") && (
                        <div
                          onClick={() => setSelectedResumeFile(null)}
                          className={`flex cursor-pointer items-center justify-between rounded-2xl border p-4 transition ${
                            !selectedResumeFile
                              ? "border-coral-400 bg-coral-400/10 text-white"
                              : "border-white/10 bg-white/4 text-slate-300 hover:border-white/20"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div className="flex items-center justify-center w-10 h-10 border rounded-xl border-coral-400/30 bg-coral-400/20 text-coral-300">
                              <FileCheck className="w-5 h-5" />
                            </div>
                            <div>
                              <p className="text-sm font-medium">Use Saved Profile Resume</p>
                              <p className="text-xs text-slate-400">
                                {userProfile.resume.name || "Default Profile Resume"}
                              </p>
                            </div>
                          </div>
                          {!selectedResumeFile && (
                            <div className="flex items-center justify-center w-6 h-6 rounded-full bg-coral-400 text-slate-950">
                              <Check className="w-4 h-4 stroke-[3]" />
                            </div>
                          )}
                        </div>
                      )}

                      {/* Upload New Resume */}
                      <div className="relative">
                        <label
                          htmlFor="resume-file-input"
                          className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 transition ${
                            selectedResumeFile
                              ? "border-coral-400 bg-coral-400/10"
                              : "border-white/15 bg-white/2 hover:border-coral-400/40 hover:bg-white/4"
                          }`}
                        >
                          <UploadCloud className="w-8 h-8 mb-2 text-coral-400" />
                          <p className="text-sm font-semibold text-slate-200">
                            {selectedResumeFile
                              ? `Selected: ${selectedResumeFile.name}`
                              : "Click to upload a new resume (PDF or DOCX)"}
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            Maximum size 10MB • Will be analyzed by AI Resume Matcher
                          </p>
                          <input
                            id="resume-file-input"
                            type="file"
                            accept=".pdf,.docx,.doc"
                            className="hidden"
                            onChange={(e) => {
                              if (e.target.files && e.target.files[0]) {
                                setSelectedResumeFile(e.target.files[0]);
                                setAnalysisResult(null);
                              }
                            }}
                          />
                        </label>
                      </div>
                    </div>

                    {/* Preview Analysis Results if available */}
                    {analysisResult && (
                      <div className="p-5 border rounded-2xl border-coral-400/30 bg-coral-400/5">
                        <div className="flex items-center justify-between pb-3 mb-4 border-b border-white/10">
                          <span className="text-sm font-semibold text-coral-300">AI Match Score</span>
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-bold ${
                              analysisResult.result === "Selected"
                                ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                                : analysisResult.result === "Processing"
                                ? "bg-coral-500/20 text-coral-300 border border-coral-500/30"
                                : "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                            }`}
                          >
                            {analysisResult.result} ({analysisResult.match_score}%)
                          </span>
                        </div>

                        {/* Score Bar */}
                        <div className="w-full h-3 overflow-hidden rounded-full bg-white/10">
                          <div
                            className="h-full transition-all duration-500 bg-linear-to-r from-coral-400 to-emerald-400"
                            style={{ width: `${Math.min(analysisResult.match_score, 100)}%` }}
                          />
                        </div>

                        {/* Matched Skills */}
                        {analysisResult.matched_skills && analysisResult.matched_skills.length > 0 && (
                          <div className="mt-4">
                            <p className="mb-2 text-xs font-semibold text-emerald-300">
                              ✓ Matched Skills ({analysisResult.matched_skills.length})
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                              {analysisResult.matched_skills.map((s, idx) => (
                                <span
                                  key={idx}
                                  className="rounded-lg border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-1 text-xs text-emerald-200"
                                >
                                  {s}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Missing Skills */}
                        {analysisResult.missing_skills && analysisResult.missing_skills.length > 0 && (
                          <div className="mt-3">
                            <p className="mb-2 text-xs font-semibold text-amber-300">
                              ! Recommended Skills to Add ({analysisResult.missing_skills.length})
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                              {analysisResult.missing_skills.slice(0, 10).map((s, idx) => (
                                <span
                                  key={idx}
                                  className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-xs text-amber-200"
                                >
                                  {s}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex flex-col gap-3 sm:flex-row">
                      <button
                        type="button"
                        onClick={handlePreviewMatch}
                        disabled={previewLoading || applying}
                        className="flex items-center justify-center flex-1 gap-2 py-3 font-semibold transition border rounded-full border-coral-400/40 bg-coral-400/10 text-coral-300 hover:bg-coral-400/20 disabled:opacity-50"
                      >
                        {previewLoading ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Analyzing Resume...
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-4 h-4" />
                            Preview AI Match
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={handleApply}
                        disabled={applying || previewLoading}
                        className="flex items-center justify-center flex-1 gap-2 py-3 font-semibold transition rounded-full bg-linear-to-r from-coral-400 to-emerald-400 text-slate-950 hover:opacity-90 disabled:opacity-50"
                      >
                        {applying ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Submitting Application...
                          </>
                        ) : (
                          <>
                            <CheckCircle className="w-4 h-4" />
                            Submit Application
                          </>
                        )}
                      </button>
                    </div>
                  </>
                ) : (
                  /* Applied Success View */
                  <div className="space-y-5 py-4 text-center">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                      <CheckCircle className="h-8 w-8" />
                    </div>

                    <div>
                      <h4 className="text-2xl font-bold text-white">Application Submitted!</h4>
                      <p className="mt-1 text-sm text-slate-300">
                        Your resume has been submitted and screened by our AI matching engine.
                      </p>
                    </div>

                    {analysisResult && (
                      <div className="rounded-2xl border border-white/10 bg-white/4 p-5 text-left">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-semibold text-slate-300">AI Screening Score</span>
                          <span className="text-lg font-bold text-emerald-300">
                            {analysisResult.match_score}% ({analysisResult.result})
                          </span>
                        </div>
                        {analysisResult.matched_skills && analysisResult.matched_skills.length > 0 && (
                          <div className="mt-3">
                            <p className="text-xs text-slate-400 mb-1.5">Matched Skills:</p>
                            <div className="flex flex-wrap gap-1.5">
                              {analysisResult.matched_skills.slice(0, 8).map((s, idx) => (
                                <span key={idx} className="px-2 py-0.5 text-xs rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                                  {s}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    <div className="flex flex-col gap-3 pt-2 sm:flex-row">
                      <button
                        onClick={() => navigate("/applied-jobs")}
                        className="flex-1 rounded-full bg-coral-400 py-3 font-semibold text-slate-950 transition hover:bg-coral-300"
                      >
                        View Applied Jobs
                      </button>
                      <button
                        onClick={() => setIsApplyModalOpen(false)}
                        className="flex-1 rounded-full border border-white/10 bg-white/5 py-3 font-semibold text-white transition hover:bg-white/10"
                      >
                        Close
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      </main>
    </div>
  );
};

const SectionTitle = ({ title }) => {
  return <h2 className="mb-5 text-2xl font-bold text-white">{title}</h2>;
};

const HeroStatCard = ({ icon, title, value }) => {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/4 p-4 backdrop-blur-sm">
      <div className="flex items-center gap-2 text-coral-300">
        {icon}
        <span className="text-sm font-medium">{title}</span>
      </div>
      <p className="mt-2 text-sm font-semibold text-white">{value}</p>
    </div>
  );
};

const DetailCard = ({ icon, label, value }) => {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/3 p-4">
      <div className="flex items-center gap-2 text-coral-300">
        {icon}
        <span className="text-sm font-medium">{label}</span>
      </div>
      <p className="mt-2 text-sm text-slate-300">{value || "N/A"}</p>
    </div>
  );
};

const QuickRow = ({ label, value }) => {
  return (
    <div className="flex items-center justify-between gap-4 pb-3 text-sm border-b border-white/10 last:border-b-0 last:pb-0">
      <span className="text-slate-400">{label}</span>
      <span className="font-medium text-right text-white">{value || "N/A"}</span>
    </div>
  );
};

export default JobDetails;
