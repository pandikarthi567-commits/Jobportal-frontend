/* eslint-disable no-unused-vars */
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  Briefcase,
  Building2,
  CalendarDays,
  CheckCircle2,
  Eye,
  IndianRupee,
  MapPin,
  Clock3,
  Layers3,
} from "lucide-react";
import JobPortalHeader from "./JobPortalHeader";

import { BASE_URL } from "../utils/apiPaths";

const DEFAULT_LOGO =
  "https://cdn-icons-png.flaticon.com/512/3135/3135715.png";

const formatSalary = (min, max) => {
  const hasMin = min !== undefined && min !== null && min !== "";
  const hasMax = max !== undefined && max !== null && max !== "";

  if (!hasMin && !hasMax) return "Not disclosed";
  if (hasMin && hasMax) return `₹ ${min}-${max} LPA`;
  if (hasMin) return `₹ ${min} LPA`;
  return `₹ ${max} LPA`;
};

const formatExperience = (min, max) => {
  const hasMin = min !== undefined && min !== null && min !== "";
  const hasMax = max !== undefined && max !== null && max !== "";

  if (!hasMin && !hasMax) return "Not specified";
  if (hasMin && hasMax) return `${min}-${max} yrs`;
  if (hasMin) return `${min}+ yrs`;
  return `Up to ${max} yrs`;
};

const formatDate = (dateString) => {
  if (!dateString) return "Recently";
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "Recently";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getRelativeAppliedDate = (dateValue) => {
  if (!dateValue) return "Applied recently";

  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return "Applied recently";

  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays <= 0) return "Applied today";
  if (diffDays === 1) return "Applied 1 day ago";
  if (diffDays < 30) return `Applied ${diffDays} days ago`;

  const diffMonths = Math.floor(diffDays / 30);
  if (diffMonths === 1) return "Applied 1 month ago";
  return `Applied ${diffMonths} months ago`;
};

const getLogo = (job) => {
  if (job?.companyLogo?.startsWith("http")) return job.companyLogo;
  if (job?.companyLogo) {
    return `${BASE_URL}/${job.companyLogo}`.replace(/([^:]\/)\/+/g, "$1");
  }
  return DEFAULT_LOGO;
};

const AppliedJobs = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const token =
    localStorage.getItem("token") ||
    localStorage.getItem("jobseekerToken") ||
    localStorage.getItem("recruiterToken");

  const [appliedJobs, setAppliedJobs] = useState([]);
  const [filteredJobs, setFilteredJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [notifications, setNotifications] = useState([]);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [successToast, setSuccessToast] = useState(
    location.state?.appliedMessage || ""
  );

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
    if (!successToast) return;
    const timer = setTimeout(() => setSuccessToast(""), 2500);
    return () => clearTimeout(timer);
  }, [successToast]);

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
    const fetchAppliedJobs = async () => {
      try {
        setLoading(true);
        setErrorMessage("");

        if (!token) {
          navigate("/login", { replace: true });
          return;
        }

        const res = await fetch(`${BASE_URL}/api/applications/my-applied-jobs`, {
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
          throw new Error(data.message || "Failed to fetch applied jobs");
        }

        const jobs = Array.isArray(data) ? data : [];
        setAppliedJobs(jobs);
        setFilteredJobs(jobs);
      } catch (error) {
        console.error("Applied jobs fetch error:", error);
        setErrorMessage(error.message || "Unable to load applied jobs");
        setAppliedJobs([]);
        setFilteredJobs([]);
      } finally {
        setLoading(false);
      }
    };

    fetchAppliedJobs();
  }, [token, navigate]);

  useEffect(() => {
    const query = searchTerm.trim().toLowerCase();

    if (!query) {
      setFilteredJobs(appliedJobs);
      return;
    }

    const filtered = appliedJobs.filter((job) => {
      const title = String(job?.title || "").toLowerCase();
      const company = String(
        job?.companyName || job?.consultancyName || ""
      ).toLowerCase();
      const location = String(job?.location || "").toLowerCase();
      const skills = Array.isArray(job?.skills)
        ? job.skills.join(" ").toLowerCase()
        : String(job?.skills || "").toLowerCase();
      const status = String(job?.status || "").toLowerCase();
      const type = String(
        job?.jobType || job?.employmentType || job?.workMode || ""
      ).toLowerCase();

      return (
        title.includes(query) ||
        company.includes(query) ||
        location.includes(query) ||
        skills.includes(query) ||
        status.includes(query) ||
        type.includes(query)
      );
    });

    setFilteredJobs(filtered);
  }, [searchTerm, appliedJobs]);

  const stats = useMemo(() => {
    const withLocation = appliedJobs.filter((job) => job?.location).length;
    const activeStatuses = appliedJobs.filter(
      (job) => String(job?.status || "Applied").trim() !== ""
    ).length;

    return {
      total: appliedJobs.length,
      showing: filteredJobs.length,
      locations: withLocation,
      activeStatuses,
    };
  }, [appliedJobs, filteredJobs]);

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
    <div className="portal-page min-h-screen bg-panel text-fg">
      <JobPortalHeader
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        placeholder="Search applied jobs by title, company, location, skills..."
        dashboardRoute={dashboardRoute}
        notifications={notifications}
        notificationsEnabled={notificationsEnabled}
      />

      <AnimatePresence>
        {successToast && (
          <motion.div
            initial={{ y: -40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -40, opacity: 0 }}
            className="fixed z-50 px-6 py-3 text-sm font-semibold text-white -translate-x-1/2 rounded-full shadow-lg shadow-black/12 left-1/2 top-5 bg-emerald-600"
          >
            ✅ {successToast}
          </motion.div>
        )}
      </AnimatePresence>

      <main className="px-4 py-8 mx-auto max-w-7xl md:px-6 lg:px-10">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="portal-card mb-8 rounded-[30px] border border-line/65 bg-linear-to-r from-panel via-panel to-canvas p-6 shadow-[0_20px_60px_rgba(0,0,0,0.28)] md:p-8"
        >
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-4 py-1.5 text-sm font-medium text-positive">
                <CheckCircle2 className="w-4 h-4" />
                Application Tracker
              </div>

              <h2 className="text-3xl font-bold tracking-tight text-fg md:text-4xl">
                Applied Jobs
              </h2>

              <p className="max-w-2xl mt-3 text-muted">
                Review every job you have applied for, revisit company details,
                and keep track of your opportunities from one professional
                dashboard.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-line/65 bg-raised/65 px-5 py-4">
                <p className="text-sm text-muted">Total Applied</p>
                <h3 className="mt-1 text-2xl font-bold text-fg">
                  {stats.total}
                </h3>
              </div>

              <div className="rounded-2xl border border-line/65 bg-raised/65 px-5 py-4">
                <p className="text-sm text-muted">Showing</p>
                <h3 className="mt-1 text-2xl font-bold text-accent">
                  {stats.showing}
                </h3>
              </div>

              <div className="rounded-2xl border border-line/65 bg-raised/65 px-5 py-4">
                <p className="text-sm text-muted">Locations</p>
                <h3 className="mt-1 text-2xl font-bold text-info">
                  {stats.locations}
                </h3>
              </div>
            </div>
          </div>
        </motion.div>

        <div className="mb-6">
          <button
            onClick={() => navigate(dashboardRoute)}
            className="inline-flex items-center gap-2 rounded-full border border-line/65 bg-raised/65 px-4 py-2.5 text-sm font-medium text-secondary transition hover:border-brand-400/30 hover:text-accent"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to {isEmployer ? "Employer Dashboard" : "Dashboard"}
          </button>
        </div>

        {loading && (
          <div className="py-20 text-center">
            <div className="inline-flex items-center gap-3 rounded-2xl border border-line/65 bg-raised/65 px-6 py-4 text-secondary">
              <div className="w-3 h-3 rounded-full animate-pulse bg-emerald-400" />
              Loading applied jobs...
            </div>
          </div>
        )}

        {!loading && errorMessage && (
          <div className="p-5 text-danger border rounded-2xl border-red-500/20 bg-red-500/10">
            {errorMessage}
          </div>
        )}

        {!loading &&
          !errorMessage &&
          filteredJobs.length === 0 &&
          appliedJobs.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="rounded-[30px] border border-line/65 bg-raised/65 px-6 py-16 text-center"
            >
              <div className="flex items-center justify-center w-16 h-16 mx-auto rounded-2xl bg-emerald-400/10">
                <CheckCircle2 className="w-8 h-8 text-positive" />
              </div>

              <h3 className="mt-5 text-2xl font-semibold text-fg">
                No applied jobs yet
              </h3>

              <p className="max-w-xl mx-auto mt-3 text-muted">
                Start applying for jobs and your application history will appear
                here for quick access and tracking.
              </p>

              <button
                onClick={() => navigate("/find-jobs")}
                className="px-6 py-3 mt-6 font-semibold transition rounded-full bg-brand-400 text-on-bright hover:bg-brand-300"
              >
                Browse Jobs
              </button>
            </motion.div>
          )}

        {!loading &&
          !errorMessage &&
          appliedJobs.length > 0 &&
          filteredJobs.length === 0 && (
            <div className="rounded-[28px] border border-line/65 bg-raised/65 px-6 py-14 text-center">
              <h3 className="text-2xl font-semibold text-fg">
                No matching applied jobs found
              </h3>
              <p className="mt-3 text-muted">
                Try searching by title, company, skill, status, or location.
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
                  key={job.applicationId || job._id}
                  variants={card}
                  whileHover={{ y: -6 }}
                  exit={{ opacity: 0, y: 20 }}
                  onClick={() => navigate(`/find-job/${job._id}`)}
                  className="group cursor-pointer rounded-[28px] border border-line/65 bg-linear-to-b from-fg/6 to-fg/3 p-5 shadow-[0_18px_45px_rgba(0,0,0,0.28)] backdrop-blur-xl transition-all duration-300 hover:border-emerald-400/25"
                >
                  <div className="flex items-start justify-between gap-4 mb-5">
                    <div className="flex items-center min-w-0 gap-4">
                      <div className="flex items-center justify-center w-16 h-16 p-2 bg-panel shadow-inner rounded-2xl">
                        <img
                          src={getLogo(job)}
                          className="object-contain w-12 h-12 rounded-xl"
                          alt="logo"
                          onError={(e) => {
                            e.currentTarget.src = DEFAULT_LOGO;
                          }}
                        />
                      </div>

                      <div className="min-w-0">
                        <h3 className="text-xl font-semibold text-fg line-clamp-1">
                          {job.title || "Untitled Job"}
                        </h3>
                        <p className="text-sm line-clamp-1 text-secondary">
                          {job.companyName || job.consultancyName || "Company"}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1.5">
                      <div className="px-3 py-1 text-xs font-medium border rounded-full border-emerald-400/20 bg-emerald-400/10 text-positive">
                        {job.status || "Applied"}
                      </div>
                      {typeof job.screeningScore === "number" && job.screeningScore > 0 && (
                        <div
                          className={`px-2.5 py-0.5 text-[11px] font-semibold border rounded-full ${
                            job.screeningResult === "Selected"
                              ? "border-emerald-500/30 bg-emerald-500/15 text-positive"
                              : job.screeningResult === "Processing"
                              ? "border-brand-500/30 bg-brand-500/15 text-accent"
                              : "border-slate-500/30 bg-slate-500/15 text-secondary"
                          }`}
                        >
                          AI Match: {job.screeningScore}%
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="space-y-3 rounded-2xl bg-fg/3 p-4">
                    <div className="flex items-center gap-2 text-sm text-secondary">
                      <MapPin className="w-4 h-4 text-accent" />
                      <span>{job.location || "Location not specified"}</span>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-secondary">
                      <Building2 className="w-4 h-4 text-info" />
                      <span>
                        {job.companyName || job.consultancyName || "Company"}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-secondary">
                      <IndianRupee className="w-4 h-4 text-caution" />
                      <span>{formatSalary(job.minSalary, job.maxSalary)}</span>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-secondary">
                      <Briefcase className="w-4 h-4 text-accent" />
                      <span>{formatExperience(job.minExp, job.maxExp)}</span>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-secondary">
                      <Clock3 className="w-4 h-4 text-positive" />
                      <span>{getRelativeAppliedDate(job.appliedAt)}</span>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-secondary">
                      <CalendarDays className="w-4 h-4 text-danger" />
                      <span>{formatDate(job.appliedAt)}</span>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-secondary">
                      <Layers3 className="w-4 h-4 text-info" />
                      <span>
                        {job.jobType ||
                          job.employmentType ||
                          job.workMode ||
                          "Not specified"}
                      </span>
                    </div>
                  </div>

                  <p className="mt-4 min-h-18 text-sm leading-6 text-muted">
                    {job.jobDescription || job.description
                      ? `${String(job.jobDescription || job.description)
                          .replace(/<[^>]+>/g, "")
                          .slice(0, 120)}${
                          String(job.jobDescription || job.description).replace(
                            /<[^>]+>/g,
                            ""
                          ).length > 120
                            ? "..."
                            : ""
                        }`
                      : `You have already applied for ${
                          job.title || "this role"
                        } at ${
                          job.companyName || job.consultancyName || "the company"
                        }.`}
                  </p>

                  <div className="flex flex-wrap gap-2 mt-4">
                    {Array.isArray(job.skills) && job.skills.length > 0 ? (
                      job.skills.slice(0, 4).map((skill, index) => (
                        <span
                          key={index}
                          className="rounded-full border border-line/65 bg-raised/65 px-3 py-1 text-xs text-secondary"
                        >
                          {skill}
                        </span>
                      ))
                    ) : (
                      <span className="rounded-full border border-line/65 bg-raised/65 px-3 py-1 text-xs text-secondary">
                        General Role
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-3 mt-6">
                    <motion.button
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.96 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/find-job/${job._id}`);
                      }}
                      className="flex items-center justify-center flex-1 gap-2 px-4 py-3 font-medium transition rounded-full  text-fg hover:bg-brand-400"
                    >
                      <Eye size={18} />
                      View Job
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

export default AppliedJobs;
