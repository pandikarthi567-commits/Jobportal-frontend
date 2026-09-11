/* eslint-disable no-unused-vars */
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bookmark,
  Trash2,
  Eye,
  ArrowLeft,
  MapPin,
  BriefcaseBusiness,
  Building2,
  Clock3,
  Layers3,
} from "lucide-react";
import JobPortalHeader from "../../pages/JobSeeker/JobPortalHeader";

import { BASE_URL } from "../../pages/utils/apiPaths";

const FALLBACK_LOGO =
  "https://cdn-icons-png.flaticon.com/512/3135/3135715.png";

const SavedJobs = () => {
  const navigate = useNavigate();

  const [savedJobs, setSavedJobs] = useState([]);
  const [filteredJobs, setFilteredJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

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

  const notifications = [
    { id: 1, title: "New React Developer Job", company: "TechNova" },
    { id: 2, title: "Java Developer Opening", company: "CodeSphere" },
  ];

  useEffect(() => {
    const fetchSavedJobs = async () => {
      try {
        setLoading(true);
        setErrorMessage("");

        const token =
          localStorage.getItem("token") ||
          localStorage.getItem("jobseekerToken") ||
          localStorage.getItem("recruiterToken");

        if (!token) {
          navigate("/login", { replace: true });
          return;
        }

        const res = await fetch(`${BASE_URL}/api/saved-jobs`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const contentType = res.headers.get("content-type") || "";

        if (!contentType.includes("application/json")) {
          const text = await res.text();
          throw new Error(`Invalid response from server: ${text.slice(0, 120)}`);
        }

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data?.message || "Failed to fetch saved jobs");
        }

        let jobs = [];

        if (Array.isArray(data)) {
          jobs = data
            .map((item) => item?.job || item?.jobId || item)
            .filter((job) => job && job._id);
        } else if (Array.isArray(data?.savedJobs)) {
          jobs = data.savedJobs
            .map((item) => item?.job || item?.jobId || item)
            .filter((job) => job && job._id);
        } else if (Array.isArray(data?.jobs)) {
          jobs = data.jobs
            .map((item) => item?.job || item?.jobId || item)
            .filter((job) => job && job._id);
        }

        setSavedJobs(jobs);
        setFilteredJobs(jobs);
      } catch (error) {
        console.log("Fetch saved jobs error:", error);
        setErrorMessage(error.message || "Unable to load saved jobs");
        setSavedJobs([]);
        setFilteredJobs([]);
      } finally {
        setLoading(false);
      }
    };

    fetchSavedJobs();
  }, [navigate]);

  useEffect(() => {
    const query = searchTerm.trim().toLowerCase();

    if (!query) {
      setFilteredJobs(savedJobs);
      return;
    }

    const filtered = savedJobs.filter((job) => {
      const title = String(job?.title || "").toLowerCase();
      const company = String(
        job?.companyName || job?.consultancyName || ""
      ).toLowerCase();
      const location = String(job?.location || "").toLowerCase();
      const skills = Array.isArray(job?.skills)
        ? job.skills.join(" ").toLowerCase()
        : String(job?.skills || "").toLowerCase();
      const type = String(
        job?.jobType ||
          job?.employmentType ||
          job?.workMode ||
          job?.roleCategory ||
          ""
      ).toLowerCase();
      const description = String(
        job?.description || job?.jobDescription || ""
      ).toLowerCase();

      return (
        title.includes(query) ||
        company.includes(query) ||
        location.includes(query) ||
        skills.includes(query) ||
        type.includes(query) ||
        description.includes(query)
      );
    });

    setFilteredJobs(filtered);
  }, [searchTerm, savedJobs]);

  const removeJob = async (id) => {
    try {
      const token =
        localStorage.getItem("token") ||
        localStorage.getItem("jobseekerToken") ||
        localStorage.getItem("recruiterToken");

      if (!token) {
        navigate("/login", { replace: true });
        return;
      }

      const res = await fetch(`${BASE_URL}/api/saved-jobs/${id}`, {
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
        throw new Error(data?.message || "Failed to remove saved job");
      }

      setSavedJobs((prev) => prev.filter((job) => job?._id !== id));
      setFilteredJobs((prev) => prev.filter((job) => job?._id !== id));
    } catch (error) {
      console.log("Remove saved job error:", error);
      alert(error.message || "Unable to remove saved job");
    }
  };

  const getLogo = (logo) => {
    if (!logo) return FALLBACK_LOGO;
    if (logo.startsWith("http")) return logo;
    return `${BASE_URL}/${logo}`.replace(/([^:]\/)\/+/g, "$1");
  };

  const getRelativeDate = (dateValue) => {
    if (!dateValue) return "Recently saved";

    const date = new Date(dateValue);
    if (Number.isNaN(date.getTime())) return "Recently saved";

    const now = new Date();
    const diffMs = now - date;
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays <= 0) return "Saved today";
    if (diffDays === 1) return "Saved 1 day ago";
    if (diffDays < 30) return `Saved ${diffDays} days ago`;

    const diffMonths = Math.floor(diffDays / 30);
    if (diffMonths === 1) return "Saved 1 month ago";
    return `Saved ${diffMonths} months ago`;
  };

  const getDescriptionText = (job) => {
    const raw = job?.description || job?.jobDescription || "";
    const plain = String(raw).replace(/<[^>]+>/g, "").trim();

    if (!plain) {
      return `Explore this saved opportunity for ${
        job?.title || "this role"
      } at ${job?.companyName || job?.consultancyName || "the company"}.`;
    }

    return plain.length > 120 ? `${plain.slice(0, 120)}...` : plain;
  };

  const stats = useMemo(() => {
    const withLocation = savedJobs.filter((job) => job?.location).length;

    return {
      total: savedJobs.length,
      showing: filteredJobs.length,
      locations: withLocation,
    };
  }, [savedJobs, filteredJobs]);

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08,
      },
    },
  };

  const card = {
    hidden: { opacity: 0, y: 24 },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.4 },
    },
  };

  return (
    <div className="min-h-screen bg-[#020617] text-white">
      <JobPortalHeader
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        placeholder="Search saved jobs by title, company, location, skills..."
        dashboardRoute={dashboardRoute}
        notifications={notifications}
        notificationsEnabled={true}
        showSearch={true}
        title="Job Portal"
        subtitle="Professional Hiring Platform"
        profileRoute="/profile"
        savedJobsRoute="/saved-jobs"
        appliedJobsRoute="/applied-jobs"
        resumeBuilderRoute="/resume-builder"
        viewJobBaseRoute="/find-job"
        searchNavigateRoute="/saved-jobs"
        enableAutocomplete={false}
      />

      <main className="mx-auto max-w-7xl px-4 py-8 md:px-6 lg:px-10">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="mb-8 rounded-[30px] border border-white/10 bg-gradient-to-r from-[#08142c] via-[#091631] to-[#07111f] p-6 shadow-[0_20px_60px_rgba(0,0,0,0.28)] md:p-8"
        >
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-1.5 text-sm font-medium text-cyan-300">
                <Bookmark className="h-4 w-4" />
                Saved Opportunities
              </div>

              <h2 className="text-3xl font-bold tracking-tight text-white md:text-4xl">
                Saved Jobs
              </h2>

              <p className="mt-3 max-w-2xl text-slate-400">
                {isEmployer
                  ? "Monitor and review the jobs you saved for hiring analysis, benchmarking, or quick access from your employer dashboard."
                  : "Track your bookmarked jobs, review details, and quickly continue your applications from one clean dashboard."}
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-4">
                <p className="text-sm text-slate-400">Total Saved</p>
                <h3 className="mt-1 text-2xl font-bold text-white">
                  {stats.total}
                </h3>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-4">
                <p className="text-sm text-slate-400">Showing</p>
                <h3 className="mt-1 text-2xl font-bold text-cyan-300">
                  {stats.showing}
                </h3>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-4">
                <p className="text-sm text-slate-400">Locations</p>
                <h3 className="mt-1 text-2xl font-bold text-violet-300">
                  {stats.locations}
                </h3>
              </div>
            </div>
          </div>
        </motion.div>

        <div className="mb-6">
          <button
            onClick={() => navigate(dashboardRoute)}
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:border-cyan-400/30 hover:text-cyan-300"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to {isEmployer ? "Employer Dashboard" : "Dashboard"}
          </button>
        </div>

        {loading && (
          <div className="py-20 text-center">
            <div className="inline-flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-6 py-4 text-slate-300">
              <div className="h-3 w-3 animate-pulse rounded-full bg-cyan-400" />
              Loading saved jobs...
            </div>
          </div>
        )}

        {!loading && errorMessage && (
          <div className="rounded-3xl border border-red-500/20 bg-red-500/10 p-5 text-red-200">
            {errorMessage}
          </div>
        )}

        {!loading &&
          !errorMessage &&
          filteredJobs.length === 0 &&
          savedJobs.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="rounded-[30px] border border-white/10 bg-white/[0.04] px-6 py-16 text-center"
            >
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-cyan-400/10">
                <Bookmark className="h-8 w-8 text-cyan-300" />
              </div>

              <h3 className="mt-5 text-2xl font-semibold text-white">
                No saved jobs yet
              </h3>

              <p className="mx-auto mt-3 max-w-xl text-slate-400">
                {isEmployer
                  ? "You have not saved any jobs yet. Save important job postings to review them faster later."
                  : "Start exploring jobs and save the opportunities you want to review later."}
              </p>

              <button
                onClick={() => navigate(dashboardRoute)}
                className="mt-6 rounded-full bg-cyan-400 px-6 py-3 font-semibold text-slate-900 transition hover:bg-cyan-300"
              >
                Go to Dashboard
              </button>
            </motion.div>
          )}

        {!loading &&
          !errorMessage &&
          savedJobs.length > 0 &&
          filteredJobs.length === 0 && (
            <div className="rounded-[28px] border border-white/10 bg-white/[0.04] px-6 py-14 text-center">
              <h3 className="text-2xl font-semibold text-white">
                No matching jobs found
              </h3>
              <p className="mt-3 text-slate-400">
                Try searching with a different title, company, location, or
                skill.
              </p>
            </div>
          )}

        {!loading && !errorMessage && filteredJobs.length > 0 && (
          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="grid gap-6 md:grid-cols-2 xl:grid-cols-3"
          >
            <AnimatePresence>
              {filteredJobs.map((job) => (
                <motion.div
                  key={job._id}
                  variants={card}
                  whileHover={{ y: -6 }}
                  exit={{ opacity: 0, y: 20 }}
                  className="group rounded-[28px] border border-white/10 bg-gradient-to-b from-white/[0.06] to-white/[0.03] p-5 shadow-[0_18px_45px_rgba(0,0,0,0.28)] backdrop-blur-xl transition-all duration-300 hover:border-cyan-400/25"
                >
                  <div className="mb-5 flex items-start justify-between gap-4">
                    <div className="flex min-w-0 items-center gap-4">
                      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white p-2 shadow-inner">
                        <img
                          src={getLogo(job.companyLogo || job.logo)}
                          className="h-12 w-12 rounded-xl object-contain"
                          alt="logo"
                          onError={(e) => {
                            e.currentTarget.src = FALLBACK_LOGO;
                          }}
                        />
                      </div>

                      <div className="min-w-0">
                        <h3 className="line-clamp-1 text-xl font-semibold text-white">
                          {job.title || "Untitled Job"}
                        </h3>
                        <p className="line-clamp-1 text-sm text-slate-300">
                          {job.companyName || job.consultancyName || "Company"}
                        </p>
                      </div>
                    </div>

                    <div className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-xs font-medium text-cyan-300">
                      Saved
                    </div>
                  </div>

                  <div className="space-y-3 rounded-2xl bg-white/[0.03] p-4">
                    <div className="flex items-center gap-2 text-sm text-slate-300">
                      <MapPin className="h-4 w-4 text-cyan-300" />
                      <span>{job.location || "Location not specified"}</span>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-slate-300">
                      <Building2 className="h-4 w-4 text-violet-300" />
                      <span>
                        {job.companyName || job.consultancyName || "Company"}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-slate-300">
                      <Clock3 className="h-4 w-4 text-amber-300" />
                      <span>{getRelativeDate(job.createdAt || job.savedAt)}</span>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-slate-300">
                      <Layers3 className="h-4 w-4 text-emerald-300" />
                      <span>
                        {job.jobType ||
                          job.employmentType ||
                          job.workMode ||
                          "Full Time / Not specified"}
                      </span>
                    </div>
                  </div>

                  <p className="mt-4 min-h-[72px] text-sm leading-6 text-slate-400">
                    {getDescriptionText(job)}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {Array.isArray(job.skills) && job.skills.length > 0 ? (
                      job.skills.slice(0, 4).map((skill, index) => (
                        <span
                          key={index}
                          className="rounded-full border border-white/10 bg-white/[0.05] px-3 py-1 text-xs text-slate-300"
                        >
                          {skill}
                        </span>
                      ))
                    ) : (
                      <span className="rounded-full border border-white/10 bg-white/[0.05] px-3 py-1 text-xs text-slate-300">
                        General Role
                      </span>
                    )}
                  </div>

                  <div className="mt-6 flex items-center gap-3">
                    <motion.button
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.96 }}
                      onClick={() => navigate(`/find-job/${job._id}`)}
                      className="flex flex-1 items-center justify-center gap-2 rounded-full bg-cyan-500 px-4 py-3 font-medium text-slate-950 transition hover:bg-cyan-400"
                    >
                      <Eye size={18} />
                      View Job
                    </motion.button>

                    <motion.button
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.96 }}
                      onClick={() => removeJob(job._id)}
                      className="flex items-center justify-center gap-2 rounded-full border border-red-500/20 bg-red-500/10 px-4 py-3 font-medium text-red-300 transition hover:bg-red-500/20"
                    >
                      <Trash2 size={18} />
                      Remove
                    </motion.button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </main>
    </div>
  );
};

export default SavedJobs;
