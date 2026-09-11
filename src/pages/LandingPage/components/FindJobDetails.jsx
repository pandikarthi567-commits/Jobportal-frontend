/* eslint-disable no-unused-vars */
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bookmark,
  MapPin,
  Briefcase,
  IndianRupee,
  Star,
  ArrowLeft,
  Building2,
  CalendarDays,
  Users,
  GraduationCap,
  Layers3,
  BadgeCheck,
  Clock3,
  ChevronRight,
  Mail,
  Sparkles,
  Search,
  Home,
  Bell,
  BriefcaseBusiness,
  ChevronDown,
  User,
  LogOut,
  FileText,
  CheckCircle2,
  LogIn,
  UserPlus,
} from "lucide-react";

import { BASE_URL } from "../../utils/apiPaths";
const FALLBACK_LOGO =
  "https://cdn-icons-png.flaticon.com/512/3135/3135715.png";
const DEFAULT_PROFILE =
  "https://cdn-icons-png.flaticon.com/512/3135/3135715.png";

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const item = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45 } },
};

const panelClass =
  "rounded-[30px] border border-white/10 bg-gradient-to-b from-white/[0.05] to-white/[0.03] backdrop-blur-xl shadow-[0_18px_45px_rgba(0,0,0,0.25)]";

const FindJobDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const token =
    localStorage.getItem("token") ||
    localStorage.getItem("jobseekerToken") ||
    localStorage.getItem("recruiterToken");

  const isAuthenticated = !!token;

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
    • "/employer/dashboard"
    : "/jobseeker/dashboard";

  const displayRole = isEmployer • "Employer" : "Job Seeker";

  const profileName =
    localStorage.getItem("name") ||
    localStorage.getItem("userName") ||
    localStorage.getItem("jobSeekerName") ||
    localStorage.getItem("recruiterName") ||
    "User";

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [error, setError] = useState("");
  const [similarJobs, setSimilarJobs] = useState([]);
  const [savedJobs, setSavedJobs] = useState([]);
  const [notificationCount] = useState(6);
  const [savingJobId, setSavingJobId] = useState(null);
  const [toast, setToast] = useState("");
  const [topSearch, setTopSearch] = useState("");
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [employerMenuOpen, setEmployerMenuOpen] = useState(false);

  const profileRef = useRef(null);
  const notificationRef = useRef(null);
  const employerMenuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }

      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target)
      ) {
        setNotificationOpen(false);
      }

      if (
        employerMenuRef.current &&
        !employerMenuRef.current.contains(event.target)
      ) {
        setEmployerMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 2500);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const fetchSavedJobs = async () => {
      if (!token) {
        setSavedJobs([]);
        return;
      }

      try {
        const res = await fetch(`${BASE_URL}/api/saved-jobs`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!res.ok) {
          setSavedJobs([]);
          return;
        }

        const data = await res.json();

        const ids = Array.isArray(data)
          • data
              .map((item) => item•.jobId•._id || item•.jobId || item•._id)
              .filter(Boolean)
          : Array.isArray(data•.savedJobs)
          • data.savedJobs
              .map((item) => item•.jobId•._id || item•.jobId || item•._id)
              .filter(Boolean)
          : [];

        setSavedJobs(ids);
      } catch {
        setSavedJobs([]);
      }
    };

    fetchSavedJobs();
  }, [token]);

  useEffect(() => {
    window.scrollTo(0, 0);

    const fetchJob = async () => {
      try {
        setLoading(true);
        setError("");

        const res = await fetch(`${BASE_URL}/api/jobs/${id}`, {
          headers: token • { Authorization: `Bearer ${token}` } : {},
        });

        const contentType = res.headers.get("content-type") || "";

        if (!contentType.includes("application/json")) {
          throw new Error(`Invalid response from server (${res.status})`);
        }

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data•.message || `Error: ${res.status}`);
        }

        setJob(data);
      } catch (err) {
        setError(err.message || "Failed to fetch job details");
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchJob();
  }, [id, token]);

  useEffect(() => {
    const fetchSimilar = async () => {
      try {
        if (!job•._id) return;

        const res = await fetch(`${BASE_URL}/api/jobs/similar/${job._id}`);
        const contentType = res.headers.get("content-type") || "";

        if (!res.ok || !contentType.includes("application/json")) {
          setSimilarJobs([]);
          return;
        }

        const data = await res.json();
        setSimilarJobs(Array.isArray(data) • data : []);
      } catch (err) {
        console.log(err);
        setSimilarJobs([]);
      }
    };

    fetchSimilar();
  }, [job]);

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

  const formatSalary = (minSalary, maxSalary) => {
    const hasMin =
      minSalary !== undefined && minSalary !== null && minSalary !== "";
    const hasMax =
      maxSalary !== undefined && maxSalary !== null && maxSalary !== "";

    if (!hasMin && !hasMax) return "Not disclosed";
    if (hasMin && hasMax) return `₹${minSalary} - ₹${maxSalary} LPA`;
    if (hasMin) return `₹${minSalary} LPA`;
    return `₹${maxSalary} LPA`;
  };

  const formatExperience = (minExp, maxExp) => {
    const hasMin = minExp !== undefined && minExp !== null && minExp !== "";
    const hasMax = maxExp !== undefined && maxExp !== null && maxExp !== "";

    if (!hasMin && !hasMax) return "Not specified";
    if (hasMin && hasMax) return `${minExp} - ${maxExp} years`;
    if (hasMin) return `${minExp}+ years`;
    if (hasMax) return `Up to ${maxExp} years`;
    return "Not specified";
  };

  const stripHtml = (html) => {
    if (!html) return "";
    return String(html).replace(/<[^>]+>/g, "");
  };

  const getLogo = (logo) => {
    if (!logo) return FALLBACK_LOGO;
    if (logo.startsWith("http")) return logo;
    return `${BASE_URL}/${logo}`.replace(/([^:]\/)\/+/g, "$1");
  };

  const applicantCount = useMemo(() => {
    if (Array.isArray(job•.applicants)) return job.applicants.length;
    if (typeof job•.applicants === "number") return job.applicants;
    return "100+";
  }, [job]);

  const isSaved = (jobId) => savedJobs.includes(jobId);

  const handleTopSearchSubmit = () => {
    const query = topSearch.trim();
    if (!query) {
      navigate("/find-jobs");
      return;
    }
    navigate(`/find-jobs•keyword=${encodeURIComponent(query)}`);
  };

  const handleSaveJob = async (e, selectedJob) => {
    e.stopPropagation();

    if (!selectedJob•._id) return;

    if (!token) {
      alert("Please login to save jobs");
      navigate("/login");
      return;
    }

    try {
      setSavingJobId(selectedJob._id);

      if (isSaved(selectedJob._id)) {
        const res = await fetch(`${BASE_URL}/api/saved-jobs/${selectedJob._id}`, {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        let data = {};
        try {
          data = await res.json();
        } catch {
          data = {};
        }

        if (!res.ok) {
          throw new Error(data•.message || "Failed to remove saved job");
        }

        setSavedJobs((prev) =>
          prev.filter((savedId) => savedId !== selectedJob._id)
        );
        setToast("Removed from saved jobs");
      } else {
        const res = await fetch(`${BASE_URL}/api/saved-jobs/save`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ jobId: selectedJob._id }),
        });

        const contentType = res.headers.get("content-type") || "";
        if (!contentType.includes("application/json")) {
          throw new Error("Invalid response from server");
        }

        const data = await res.json();

        if (!res.ok) {
          if (data.message === "Job already saved") {
            setSavedJobs((prev) =>
              prev.includes(selectedJob._id)
                • prev
                : [...prev, selectedJob._id]
            );
            setToast("Job already saved");
            return;
          }
          throw new Error(data.message || "Failed to save job");
        }

        setSavedJobs((prev) =>
          prev.includes(selectedJob._id) • prev : [...prev, selectedJob._id]
        );
        setToast(data.message || "Job saved successfully");
      }
    } catch (error) {
      console.log(error);
      alert(error.message || "Something went wrong while saving the job");
    } finally {
      setSavingJobId(null);
    }
  };

  const handleApply = async () => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    if (isEmployer) {
      setToast("Employer account cannot apply for jobs");
      return;
    }

    if (!job•._id) return;

    try {
      setApplying(true);

      const res = await fetch(`${BASE_URL}/api/applications/apply`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ jobId: job._id }),
      });

      const contentType = res.headers.get("content-type") || "";
      const data = contentType.includes("application/json")
        • await res.json()
        : {};

      if (!res.ok) {
        throw new Error(data•.message || "Failed to apply for the job");
      }

      setToast(data•.message || "Applied successfully");

      setTimeout(() => {
        navigate("/applied-jobs", {
          state: {
            appliedMessage: data•.message || "Applied successfully",
          },
        });
      }, 1200);
    } catch (error) {
      console.error("Apply job error:", error);

      if (
        String(error•.message || "")
          .toLowerCase()
          .includes("already applied")
      ) {
        setToast("You have already applied for this job");

        setTimeout(() => {
          navigate("/applied-jobs", {
            state: {
              appliedMessage: "You have already applied for this job",
            },
          });
        }, 1200);

        return;
      }

      alert(error.message || "Something went wrong while applying");
    } finally {
      setApplying(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("jobseekerToken");
    localStorage.removeItem("recruiterToken");
    localStorage.removeItem("user");
    localStorage.removeItem("role");
    localStorage.removeItem("userRole");
    localStorage.removeItem("accountType");
    navigate("/");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-dark-2 text-white">
        <HeaderBar
          topSearch={topSearch}
          setTopSearch={setTopSearch}
          handleTopSearchSubmit={handleTopSearchSubmit}
          navigate={navigate}
          dashboardRoute={dashboardRoute}
          profileName={profileName}
          displayRole={displayRole}
          notificationCount={notificationCount}
          isAuthenticated={isAuthenticated}
          profileOpen={profileOpen}
          setProfileOpen={setProfileOpen}
          notificationOpen={notificationOpen}
          setNotificationOpen={setNotificationOpen}
          employerMenuOpen={employerMenuOpen}
          setEmployerMenuOpen={setEmployerMenuOpen}
          handleLogout={handleLogout}
          profileRef={profileRef}
          notificationRef={notificationRef}
          employerMenuRef={employerMenuRef}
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

            <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
              <div className="space-y-6">
                <div className="h-72 rounded-[30px] bg-[#0f172a]" />
                <div className="h-60 rounded-[30px] bg-[#0f172a]" />
                <div className="h-56 rounded-[30px] bg-[#0f172a]" />
              </div>
              <div className="h-96 rounded-[30px] bg-[#0f172a]" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-dark-2 text-white">
        <HeaderBar
          topSearch={topSearch}
          setTopSearch={setTopSearch}
          handleTopSearchSubmit={handleTopSearchSubmit}
          navigate={navigate}
          dashboardRoute={dashboardRoute}
          profileName={profileName}
          displayRole={displayRole}
          notificationCount={notificationCount}
          isAuthenticated={isAuthenticated}
          profileOpen={profileOpen}
          setProfileOpen={setProfileOpen}
          notificationOpen={notificationOpen}
          setNotificationOpen={setNotificationOpen}
          employerMenuOpen={employerMenuOpen}
          setEmployerMenuOpen={setEmployerMenuOpen}
          handleLogout={handleLogout}
          profileRef={profileRef}
          notificationRef={notificationRef}
          employerMenuRef={employerMenuRef}
        />

        <div className="max-w-4xl px-4 py-12 mx-auto md:px-6 lg:px-10">
          <div className="rounded-[30px] border border-red-500/20 bg-red-500/10 p-8 text-center">
            <h2 className="text-2xl font-bold text-red-300">
              Failed to load job
            </h2>
            <p className="mt-3 text-red-200">{error}</p>
            <button
              onClick={() => navigate("/find-jobs")}
              className="px-6 py-3 mt-6 font-semibold transition rounded-full bg-cyan-400 text-slate-900 hover:bg-cyan-300"
            >
              Back to Jobs
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="min-h-screen bg-dark-2 text-white">
        <HeaderBar
          topSearch={topSearch}
          setTopSearch={setTopSearch}
          handleTopSearchSubmit={handleTopSearchSubmit}
          navigate={navigate}
          dashboardRoute={dashboardRoute}
          profileName={profileName}
          displayRole={displayRole}
          notificationCount={notificationCount}
          isAuthenticated={isAuthenticated}
          profileOpen={profileOpen}
          setProfileOpen={setProfileOpen}
          notificationOpen={notificationOpen}
          setNotificationOpen={setNotificationOpen}
          employerMenuOpen={employerMenuOpen}
          setEmployerMenuOpen={setEmployerMenuOpen}
          handleLogout={handleLogout}
          profileRef={profileRef}
          notificationRef={notificationRef}
          employerMenuRef={employerMenuRef}
        />

        <div className="max-w-4xl px-4 py-12 mx-auto md:px-6 lg:px-10">
          <div className="rounded-[30px] border border-white/10 bg-white/4 p-8 text-center">
            <h2 className="text-2xl font-bold">No job found</h2>
            <button
              onClick={() => navigate("/find-jobs")}
              className="px-6 py-3 mt-6 font-semibold transition rounded-full bg-cyan-400 text-slate-900 hover:bg-cyan-300"
            >
              Back to Jobs
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen overflow-hidden bg-dark-2 text-white">
      <HeaderBar
        topSearch={topSearch}
        setTopSearch={setTopSearch}
        handleTopSearchSubmit={handleTopSearchSubmit}
        navigate={navigate}
        dashboardRoute={dashboardRoute}
        profileName={profileName}
        displayRole={displayRole}
        notificationCount={notificationCount}
        isAuthenticated={isAuthenticated}
        profileOpen={profileOpen}
        setProfileOpen={setProfileOpen}
        notificationOpen={notificationOpen}
        setNotificationOpen={setNotificationOpen}
        employerMenuOpen={employerMenuOpen}
        setEmployerMenuOpen={setEmployerMenuOpen}
        handleLogout={handleLogout}
        profileRef={profileRef}
        notificationRef={notificationRef}
        employerMenuRef={employerMenuRef}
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

      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute left-0 rounded-full top-24 h-80 w-80 bg-blue-500/10 blur-3xl" />
        <div className="absolute bottom-0 right-0 rounded-full h-96 w-96 bg-cyan-500/10 blur-3xl" />
      </div>

      <motion.div
        className="relative z-10 px-4 py-8 mx-auto max-w-7xl md:px-6 lg:px-10"
        variants={container}
        initial="hidden"
        animate="show"
      >
        <motion.div
          variants={item}
          className="mb-8 rounded-[30px] border border-white/10 bg-linear-to-r from-[#08142c] via-[#091631] to-[#07111f] p-6 shadow-[0_20px_60px_rgba(0,0,0,0.28)] md:p-8"
        >
          <div className="flex flex-col gap-6 xl:flex-row xl:items-center xl:justify-between">
            <div className="flex-1 min-w-0">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-blue-500/20 bg-blue-500/10 px-4 py-1.5 text-sm font-medium text-blue-300">
                <Sparkles className="w-4 h-4" />
                Job Overview
              </div>

              <h1 className="text-3xl font-bold tracking-tight text-white md:text-4xl">
                {job.title || "Untitled Job"}
              </h1>

              <div className="flex flex-wrap items-center gap-3 mt-4 text-sm text-slate-300">
                <span className="inline-flex items-center gap-2 font-medium text-slate-100">
                  <Building2 size={16} className="text-cyan-400" />
                  {job.companyName || job.consultancyName || "Unknown Company"}
                </span>

                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/5 text-amber-300">
                  <Star size={15} fill="currentColor" />
                  <span>{job.rating || "3.9"}</span>
                </span>

                <span className="text-slate-400">
                  {job.reviews || "4704"} Reviews
                </span>

                <span className="px-3 py-1 border rounded-full border-emerald-400/20 bg-emerald-400/10 text-emerald-300">
                  Actively Hiring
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
                  value={job.workMode || "Not specified"}
                />
              </div>

              <div className="flex flex-wrap gap-4 mt-5 text-sm text-slate-400">
                <div className="flex items-center gap-2">
                  <CalendarDays size={16} />
                  Posted: {formatDate(job.createdAt)}
                </div>

                <div className="flex items-center gap-2">
                  <BadgeCheck size={16} />
                  Openings: {job.openings || 1}
                </div>

                <div className="flex items-center gap-2">
                  <Users size={16} />
                  Applicants: {applicantCount}
                </div>
              </div>
            </div>

            <div className="flex flex-col items-center gap-4 xl:w-62.5">
              <div className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-[28px] border border-white/10 bg-white p-3 shadow-inner">
                <img
                  src={getLogo(job.companyLogo)}
                  alt={job.companyName || "Company logo"}
                  className="object-contain w-20 h-20"
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_LOGO;
                  }}
                />
              </div>

              <div className="flex flex-col w-full gap-3">
                <button
                  onClick={(e) => handleSaveJob(e, job)}
                  disabled={savingJobId === job._id}
                  className={`rounded-full border px-5 py-3 font-semibold transition ${
                    isSaved(job._id)
                      • "border-cyan-400/30 bg-cyan-400/10 text-cyan-300"
                      : "border-white/10 bg-white/4 text-slate-200 hover:border-cyan-400/30 hover:text-cyan-300"
                  }`}
                >
                  {savingJobId === job._id
                    • "Saving..."
                    : isSaved(job._id)
                    • "Saved"
                    : "Save Job"}
                </button>

                {isAuthenticated • (
                  <button
                    onClick={handleApply}
                    disabled={applying}
                    className="px-5 py-3 font-semibold transition rounded-full bg-cyan-400 text-slate-950 hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {applying • "Applying..." : "Apply Now"}
                  </button>
                ) : (
                  <>
                    <button
                      onClick={() => navigate("/login")}
                      className="px-5 py-3 font-semibold transition rounded-full bg-cyan-400 text-slate-950 hover:bg-cyan-300"
                    >
                      Login to Apply
                    </button>

                    <button
                      onClick={() => navigate("/register")}
                      className="px-5 py-3 font-semibold text-blue-300 transition border rounded-full border-blue-500/30 bg-blue-500/10 hover:bg-blue-500 hover:text-white"
                    >
                      Create Account
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </motion.div>

        <div className="mb-6">
          <button
            onClick={() => navigate("/find-jobs")}
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:border-cyan-400/30 hover:text-cyan-300"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Jobs
          </button>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_320px]">
          <div className="space-y-6">
            <motion.div variants={item} className={`${panelClass} p-6 md:p-8`}>
              <SectionTitle title="Job Description" />
              <p className="leading-8 whitespace-pre-line text-slate-300">
                {stripHtml(job.jobDescription || job.description) ||
                  "No job description available."}
              </p>
            </motion.div>

            <motion.div variants={item} className={`${panelClass} p-6 md:p-8`}>
              <SectionTitle title="Role Details" />
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <DetailCard
                  icon={<Clock3 size={16} />}
                  label="Work Mode"
                  value={job.workMode || "N/A"}
                />
                <DetailCard
                  icon={<Layers3 size={16} />}
                  label="Department"
                  value={job.department || "N/A"}
                />
                <DetailCard
                  icon={<GraduationCap size={16} />}
                  label="Education"
                  value={job.education || "N/A"}
                />
                <DetailCard
                  icon={<Building2 size={16} />}
                  label="Industry"
                  value={job.industry || "N/A"}
                />
                <DetailCard
                  icon={<BadgeCheck size={16} />}
                  label="Company Type"
                  value={job.companyType || "N/A"}
                />
                <DetailCard
                  icon={<CalendarDays size={16} />}
                  label="Apply Before"
                  value={formatDate(job.applyBefore)}
                />
              </div>
            </motion.div>

            {Array.isArray(job.skills) && job.skills.length > 0 && (
              <motion.div variants={item} className={`${panelClass} p-6 md:p-8`}>
                <SectionTitle title="Required Skills" />
                <div className="flex flex-wrap gap-2">
                  {job.skills.map((skill, index) => (
                    <span
                      key={index}
                      className="rounded-full border border-blue-500/20 bg-blue-500/10 px-3 py-1.5 text-sm font-medium text-blue-300"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </motion.div>
            )}

            {Array.isArray(job.responsibilities) &&
              job.responsibilities.length > 0 && (
                <motion.div variants={item} className={`${panelClass} p-6 md:p-8`}>
                  <SectionTitle title="Responsibilities" />
                  <div className="space-y-3">
                    {job.responsibilities.map((responsibility, index) => (
                      <div
                        key={index}
                        className="flex items-start gap-3 text-slate-300"
                      >
                        <ChevronRight
                          size={18}
                          className="mt-0.5 shrink-0 text-blue-400"
                        />
                        <p>{responsibility}</p>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

            <motion.div variants={item} className={`${panelClass} p-6 md:p-8`}>
              <SectionTitle title="About Company" />
              <p className="leading-8 text-slate-300">
                {job.companyDescription || "Company description not available."}
              </p>
            </motion.div>

            <motion.div variants={item} className={`${panelClass} p-6 md:p-8`}>
              <SectionTitle title="Similar Jobs" />

              <div className="space-y-4">
                {similarJobs.length === 0 && (
                  <p className="text-sm text-slate-400">No similar jobs found.</p>
                )}

                {similarJobs.map((itemJob) => (
                  <motion.div
                    key={itemJob._id}
                    whileHover={{ y: -4, scale: 1.01 }}
                    onClick={() => navigate(`/find-job/${itemJob._id}`)}
                    className="cursor-pointer rounded-3xl border border-white/10 bg-white/3 p-5 transition hover:border-blue-500/30"
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div className="flex-1">
                        <h4 className="text-lg font-semibold text-blue-400">
                          {itemJob.title || "Untitled Job"}
                        </h4>

                        <p className="mt-1 text-sm text-slate-300">
                          {itemJob.companyName ||
                            itemJob.consultancyName ||
                            "Unknown Company"}
                        </p>

                        <div className="flex flex-wrap gap-4 mt-3 text-sm text-slate-400">
                          <span>
                            🧳 {formatExperience(itemJob.minExp, itemJob.maxExp)}
                          </span>
                          <span>📍 {itemJob.location || "N/A"}</span>
                          <span>
                            💰 {formatSalary(itemJob.minSalary, itemJob.maxSalary)}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="flex items-center justify-center p-1 bg-white h-14 w-14 rounded-xl">
                          <img
                            src={getLogo(itemJob.companyLogo)}
                            alt={itemJob.companyName || "Company logo"}
                            className="object-contain w-12 h-12"
                            onError={(e) => {
                              e.currentTarget.src = FALLBACK_LOGO;
                            }}
                          />
                        </div>

                        <button
                          onClick={(e) => handleSaveJob(e, itemJob)}
                          disabled={savingJobId === itemJob._id}
                          className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs transition ${
                            isSaved(itemJob._id)
                              • "border-blue-600 bg-blue-600 text-white"
                              : "border-white/10 bg-white/5 text-slate-300 hover:border-blue-500/30 hover:text-blue-400"
                          }`}
                        >
                          <Bookmark
                            size={14}
                            fill={isSaved(itemJob._id) • "currentColor" : "none"}
                          />
                          {savingJobId === itemJob._id
                            • "Saving..."
                            : isSaved(itemJob._id)
                            • "Saved"
                            : "Save"}
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>

          <div className="space-y-6">
            <motion.div
              variants={item}
              className={`sticky top-28 p-6 ${panelClass}`}
            >
              <h3 className="text-lg font-semibold">Quick Overview</h3>

              <div className="mt-5 space-y-4">
                <QuickStat
                  label="Company"
                  value={job.companyName || job.consultancyName || "N/A"}
                />
                <QuickStat
                  label="Role Category"
                  value={job.roleCategory || "N/A"}
                />
                <div className="p-4 rounded-2xl bg-white/5">
                  <p className="text-xs text-slate-400">Contact Email</p>
                  <div className="flex items-center gap-2 mt-1 font-medium text-white break-all">
                    <Mail size={15} className="text-blue-300" />
                    {job.contactEmail || "N/A"}
                  </div>
                </div>
                <QuickStat label="Hiring For" value={job.hiringFor || "N/A"} />
              </div>

              <div className="grid gap-3 mt-6">
                {isAuthenticated • (
                  <>
                    <button
                      onClick={handleApply}
                      disabled={applying}
                      className="w-full py-3 font-medium text-white transition bg-blue-600 rounded-xl hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-70"
                    >
                      {applying • "Applying..." : "Apply Now"}
                    </button>

                    <button
                      onClick={(e) => handleSaveJob(e, job)}
                      disabled={savingJobId === job._id}
                      className={`w-full rounded-xl border py-3 font-medium transition ${
                        isSaved(job._id)
                          • "border-cyan-400/30 bg-cyan-400/10 text-cyan-300"
                          : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
                      }`}
                    >
                      {savingJobId === job._id
                        • "Saving..."
                        : isSaved(job._id)
                        • "Saved"
                        : "Save Job"}
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => navigate("/login")}
                      className="w-full py-3 font-medium text-white transition bg-blue-600 rounded-xl hover:bg-blue-700"
                    >
                      Login to Apply
                    </button>

                    <button
                      onClick={() => navigate("/register")}
                      className="w-full py-3 font-medium text-blue-300 transition border rounded-xl border-blue-500/30 bg-blue-500/10 hover:bg-blue-500 hover:text-white"
                    >
                      Create Account
                    </button>
                  </>
                )}

                <button
                  onClick={() => navigate("/find-jobs")}
                  className="w-full py-3 font-medium transition border rounded-xl border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
                >
                  Browse More Jobs
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

const HeaderBar = ({
  topSearch,
  setTopSearch,
  handleTopSearchSubmit,
  navigate,
  dashboardRoute,
  profileName,
  displayRole,
  notificationCount,
  isAuthenticated,
  profileOpen,
  setProfileOpen,
  notificationOpen,
  setNotificationOpen,
  employerMenuOpen,
  setEmployerMenuOpen,
  handleLogout,
  profileRef,
  notificationRef,
  employerMenuRef,
}) => {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#030b1d]/95 backdrop-blur-xl">
      <div className="mx-auto flex max-w-387.5 items-center justify-between gap-4 px-4 py-5 md:px-6 lg:px-10">
        <div className="flex items-center gap-3 min-w-fit">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-cyan-400/15 shadow-[0_0_25px_rgba(34,211,238,0.18)]">
            <BriefcaseBusiness className="w-6 h-6 text-cyan-400" />
          </div>

          <div>
            <h1
              onClick={() => navigate(isAuthenticated • dashboardRoute : "/")}
              className="text-2xl font-bold tracking-tight cursor-pointer text-cyan-400"
            >
              Job Portal
            </h1>
            <p className="hidden text-xs text-slate-400 sm:block">
              Professional Hiring Platform
            </p>
          </div>
        </div>

        <div className="flex-1 hidden px-2 lg:block">
          <div className="mx-auto flex max-w-3xl items-center gap-3 rounded-[22px] border border-white/10 bg-[#0a1530] px-5 py-4 text-slate-400 shadow-inner">
            <Search className="w-5 h-5 shrink-0 text-slate-400" />
            <input
              type="text"
              value={topSearch}
              onChange={(e) => setTopSearch(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleTopSearchSubmit();
              }}
              placeholder="Search jobs, companies, location, skills..."
              className="w-full bg-transparent text-[17px] text-white outline-none placeholder:text-slate-500"
            />
          </div>
        </div>

        {isAuthenticated • (
          <div className="flex items-center gap-3 min-w-fit">
            <button
              onClick={() => navigate(dashboardRoute)}
              className="items-center hidden gap-2 px-4 py-2 transition rounded-full text-slate-200 hover:bg-white/5 md:inline-flex"
            >
              <Home className="w-5 h-5" />
              <span className="font-medium">Home</span>
            </button>

            <div className="relative" ref={notificationRef}>
              <button
                onClick={() => {
                  setProfileOpen(false);
                  setNotificationOpen((prev) => !prev);
                }}
                className="relative flex items-center justify-center w-12 h-12 transition border rounded-full border-white/10 bg-white/5 text-slate-200 hover:bg-white/10"
              >
                <Bell className="w-5 h-5" />
                <span className="absolute right-1 top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[11px] font-bold text-white">
                  {notificationCount}
                </span>
              </button>

              <AnimatePresence>
                {notificationOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.98 }}
                    className="absolute right-0 top-14 z-50 w-72 overflow-hidden rounded-3xl border border-white/10 bg-[#081225] shadow-2xl"
                  >
                    <div className="px-4 py-3 border-b border-white/10">
                      <h3 className="text-sm font-semibold text-white">
                        Notifications
                      </h3>
                    </div>
                    <div className="p-4 text-sm text-slate-400">
                      No new notifications
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="relative" ref={profileRef}>
              <button
                onClick={() => {
                  setNotificationOpen(false);
                  setProfileOpen((prev) => !prev);
                }}
                className="flex items-center gap-3 rounded-[22px] border border-white/10 bg-[#0b1733] px-3 py-2"
              >
                <img
                  src={DEFAULT_PROFILE}
                  alt="profile"
                  className="object-cover bg-white border rounded-full h-11 w-11 border-white/10"
                />
                <div className="hidden md:block">
                  <p className="text-lg font-semibold text-white capitalize">
                    {profileName}
                  </p>
                  <p className="text-xs text-slate-400">{displayRole}</p>
                </div>
                <ChevronDown className="hidden w-4 h-4 text-slate-400 md:block" />
              </button>

              <AnimatePresence>
                {profileOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.98 }}
                    className="absolute right-0 top-16 z-50 w-60 overflow-hidden rounded-3xl border border-white/10 bg-[#081225] shadow-2xl"
                  >
                    <button
                      onClick={() => {
                        setProfileOpen(false);
                        navigate("/profile");
                      }}
                      className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-slate-200 transition hover:bg-white/4"
                    >
                      <User size={16} />
                      Profile
                    </button>

                    <button
                      onClick={() => {
                        setProfileOpen(false);
                        navigate("/saved-jobs");
                      }}
                      className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-slate-200 transition hover:bg-white/4"
                    >
                      <Bookmark size={16} />
                      Saved Jobs
                    </button>

                    <button
                      onClick={() => {
                        setProfileOpen(false);
                        navigate("/applied-jobs");
                      }}
                      className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-slate-200 transition hover:bg-white/4"
                    >
                      <CheckCircle2 size={16} />
                      Applied Jobs
                    </button>

                    <button
                      onClick={() => {
                        setProfileOpen(false);
                        navigate("/resume-builder");
                      }}
                      className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-slate-200 transition hover:bg-white/4"
                    >
                      <FileText size={16} />
                      Resume Builder
                    </button>

                    <button
                      onClick={handleLogout}
                      className="flex items-center w-full gap-3 px-4 py-3 text-sm text-left text-red-400 transition hover:bg-red-950/40"
                    >
                      <LogOut size={16} />
                      Logout
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-3 min-w-fit">
            <button
              onClick={() => navigate("/login")}
              className="rounded-[18px] border border-white/10 bg-white/4 px-6 py-3 font-medium text-white transition hover:bg-white/8"
            >
              Login
            </button>

            <button
              onClick={() => navigate("/register")}
              className="rounded-[18px] bg-cyan-400 px-7 py-3 font-medium text-slate-950 transition hover:bg-cyan-300"
            >
              Register
            </button>

            <div className="relative" ref={employerMenuRef}>
              <button
                onClick={() => setEmployerMenuOpen((prev) => !prev)}
                className="flex items-center gap-2 rounded-[18px] border border-white/10 bg-white/4 px-6 py-3 font-medium text-white transition hover:bg-white/8"
              >
                For Employers
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${
                    employerMenuOpen • "rotate-180" : ""
                  }`}
                />
              </button>

              <AnimatePresence>
                {employerMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.98 }}
                    className="absolute right-0 top-16 z-50 w-64 overflow-hidden rounded-3xl border border-white/10 bg-[#081225] shadow-2xl"
                  >
                    <button
                      onClick={() => {
                        setEmployerMenuOpen(false);
                        navigate("/employer/login");
                      }}
                      className="flex w-full items-center gap-3 px-5 py-4 text-left text-sm text-slate-200 transition hover:bg-white/4"
                    >
                      <LogIn size={18} />
                      Employer Login
                    </button>

                    <button
                      onClick={() => {
                        setEmployerMenuOpen(false);
                        navigate("/employer/register");
                      }}
                      className="flex w-full items-center gap-3 px-5 py-4 text-left text-sm text-slate-200 transition hover:bg-white/4"
                    >
                      <UserPlus size={18} />
                      Employer Register
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        )}
      </div>

      <div className="px-4 pb-4 lg:hidden md:px-6">
        <div className="flex items-center gap-3 rounded-[20px] border border-white/10 bg-[#0a1530] px-4 py-3 text-slate-400">
          <Search className="w-5 h-5 shrink-0 text-slate-400" />
          <input
            type="text"
            value={topSearch}
            onChange={(e) => setTopSearch(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleTopSearchSubmit();
            }}
            placeholder="Search jobs..."
            className="w-full text-white bg-transparent outline-none placeholder:text-slate-500"
          />
        </div>
      </div>
    </header>
  );
};

const SectionTitle = ({ title }) => {
  return <h2 className="mb-5 text-2xl font-bold text-white">{title}</h2>;
};

const HeroStatCard = ({ icon, title, value }) => {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/4 p-4 backdrop-blur-sm">
      <div className="flex items-center gap-2 text-cyan-300">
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
      <div className="flex items-center gap-2 text-cyan-300">
        {icon}
        <span className="text-sm font-medium">{label}</span>
      </div>
      <p className="mt-2 text-sm text-slate-300">{value || "N/A"}</p>
    </div>
  );
};

const QuickStat = ({ label, value }) => {
  return (
    <div className="p-4 rounded-2xl bg-white/5">
      <p className="text-xs text-slate-400">{label}</p>
      <p className="mt-1 font-medium text-white">{value}</p>
    </div>
  );
};

export default FindJobDetails;
