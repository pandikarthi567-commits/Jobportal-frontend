/* eslint-disable no-unused-vars */
import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bookmark,
  MapPin,
  Briefcase,
  IndianRupee,
  Building2,
  Search,
  Filter,
  ArrowRight,
  SlidersHorizontal,
  Sparkles,
  Home,
  Bell,
  BriefcaseBusiness,
  Clock3,
  ArrowLeft,
  X,
  ChevronDown,
  User,
  LogOut,
  FileText,
  CheckCircle2,
  LogIn,
  UserPlus,
} from "lucide-react";

import { BASE_URL } from "../../utils/apiPaths";
const JOBS_PER_PAGE = 6;
const FALLBACK_LOGO =
  "https://cdn-icons-png.flaticon.com/512/3135/3135715.png";
const DEFAULT_PROFILE =
  "https://cdn-icons-png.flaticon.com/512/3135/3135715.png";

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.035, delayChildren: 0.02 },
  },
};

const card = {
  hidden: { opacity: 0, y: 14, scale: 0.985 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.18,
      ease: "easeOut",
    },
  },
};

const FindJobs = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const params = useMemo(
    () => new URLSearchParams(location.search),
    [location.search]
  );

  const keyword = params.get("keyword") || "";
  const jobLocation = params.get("location") || "";
  const experience = params.get("experience") || "";
  const workModeParam = params.get("workMode") || "";
  const companyTypeParam = params.get("companyType") || "";
  const categoryParam = params.get("category") || "";
  const companyParam = params.get("company") || "";
  const jobTypeParam = params.get("jobType") || params.get("type") || "";
  const featuredParam = params.get("featured") || "";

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
    ? "/employer/dashboard"
    : "/jobseeker/dashboard";

  const displayRole = isEmployer ? "Employer" : "Job Seeker";

  const profileName =
    localStorage.getItem("name") ||
    localStorage.getItem("userName") ||
    localStorage.getItem("jobSeekerName") ||
    localStorage.getItem("recruiterName") ||
    "User";

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [savedJobs, setSavedJobs] = useState([]);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [savingJobId, setSavingJobId] = useState(null);
  const [toast, setToast] = useState("");
  const [topSearch, setTopSearch] = useState(keyword || "");
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [employerMenuOpen, setEmployerMenuOpen] = useState(false);

  const profileRef = useRef(null);
  const notificationRef = useRef(null);
  const employerMenuRef = useRef(null);

  const [filters, setFilters] = useState({
    keyword,
    location: jobLocation,
    experience,
    workMode: workModeParam,
    companyType: companyTypeParam,
    category: categoryParam,
    company: companyParam,
    jobType: jobTypeParam,
    featured: featuredParam,
    minSalary: "",
  });

  const notifications = [
    { id: 1, title: "New Remote Jobs Available", company: "Job Portal" },
    { id: 2, title: "Frontend Roles Updated", company: "Career Alerts" },
  ];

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
    setTopSearch(keyword || "");
  }, [keyword]);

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
          ? data
              .map((item) => item?.jobId?._id || item?.jobId || item?._id)
              .filter(Boolean)
          : Array.isArray(data?.savedJobs)
          ? data.savedJobs
              .map((item) => item?.jobId?._id || item?.jobId || item?._id)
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
    setFilters((prev) => ({
      ...prev,
      keyword,
      location: jobLocation,
      experience,
      workMode: workModeParam,
      companyType: companyTypeParam,
      category: categoryParam,
      company: companyParam,
      jobType: jobTypeParam,
      featured: featuredParam,
    }));
  }, [
    keyword,
    jobLocation,
    experience,
    workModeParam,
    companyTypeParam,
    categoryParam,
    companyParam,
    jobTypeParam,
    featuredParam,
  ]);

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        setLoading(true);
        setApiError("");

        const res = await axios.get(`${BASE_URL}/api/jobs/search`, {
          params: {
            keyword,
            location: jobLocation,
            experience,
            workMode: workModeParam,
            companyType: companyTypeParam,
            category: categoryParam,
            company: companyParam,
            jobType: jobTypeParam,
            featured: featuredParam,
          },
        });

        const jobData = Array.isArray(res.data)
          ? res.data
          : Array.isArray(res.data?.jobs)
          ? res.data.jobs
          : Array.isArray(res.data?.data)
          ? res.data.data
          : [];

        setJobs(jobData);
      } catch (error) {
        console.error("Job fetch error:", error.response?.data || error.message);
        setJobs([]);
        setApiError(
          error.response?.data?.message ||
            "Unable to fetch jobs. Please check backend route or server."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchJobs();
  }, [
    keyword,
    jobLocation,
    experience,
    workModeParam,
    companyTypeParam,
    categoryParam,
    companyParam,
    jobTypeParam,
    featuredParam,
  ]);

  const handleJobClick = (id) => {
    if (!id) return;
    navigate(`/find-job/${id}`);
  };

  const handleTopSearchSubmit = () => {
    const query = topSearch.trim();
    const searchParams = new URLSearchParams(location.search);

    if (query) {
      searchParams.set("keyword", query);
    } else {
      searchParams.delete("keyword");
    }

    navigate(`/find-jobs?${searchParams.toString()}`);
  };

  const applySidebarFiltersToURL = () => {
    const searchParams = new URLSearchParams();

    if (filters.keyword) searchParams.set("keyword", filters.keyword);
    if (filters.location) searchParams.set("location", filters.location);
    if (filters.experience) searchParams.set("experience", filters.experience);
    if (filters.workMode) searchParams.set("workMode", filters.workMode);
    if (filters.companyType) searchParams.set("companyType", filters.companyType);
    if (filters.category) searchParams.set("category", filters.category);
    if (filters.company) searchParams.set("company", filters.company);
    if (filters.jobType) searchParams.set("jobType", filters.jobType);
    if (filters.featured) searchParams.set("featured", filters.featured);

    navigate(`/find-jobs?${searchParams.toString()}`);
    setShowMobileFilters(false);
  };

  const formatSalary = (minSalary, maxSalary) => {
    if (!minSalary && !maxSalary) return "Not disclosed";
    if (minSalary && maxSalary) return `₹${minSalary} - ₹${maxSalary} LPA`;
    if (minSalary) return `₹${minSalary} LPA`;
    return `₹${maxSalary} LPA`;
  };

  const formatExperience = (minExp, maxExp) => {
    if (minExp === undefined && maxExp === undefined) return "Not specified";
    if (minExp !== undefined && maxExp !== undefined) {
      return `${minExp} - ${maxExp} years`;
    }
    if (minExp !== undefined) return `${minExp}+ years`;
    if (maxExp !== undefined) return `Up to ${maxExp} years`;
    return "Not specified";
  };

  const getLogo = (logo) => {
    if (!logo) return FALLBACK_LOGO;
    if (logo.startsWith("http")) return logo;
    return `${BASE_URL}/${logo}`.replace(/([^:]\/)\/+/g, "$1");
  };

  const isJobSaved = (jobId) => savedJobs.some((id) => id === jobId);

  const toggleSaveJob = async (e, job) => {
    e.stopPropagation();

    if (!job?._id) return;

    if (!token) {
      navigate("/login");
      return;
    }

    try {
      setSavingJobId(job._id);

      if (isJobSaved(job._id)) {
        const res = await fetch(`${BASE_URL}/api/saved-jobs/${job._id}`, {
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

        setSavedJobs((prev) => prev.filter((id) => id !== job._id));
        setToast("Removed from saved jobs");
      } else {
        const res = await fetch(`${BASE_URL}/api/saved-jobs/save`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ jobId: job._id }),
        });

        const contentType = res.headers.get("content-type") || "";
        if (!contentType.includes("application/json")) {
          throw new Error("Invalid response from server");
        }

        const data = await res.json();

        if (!res.ok) {
          if (data.message === "Job already saved") {
            setSavedJobs((prev) =>
              prev.includes(job._id) ? prev : [...prev, job._id]
            );
            setToast("Job already saved");
            return;
          }
          throw new Error(data.message || "Failed to save job");
        }

        setSavedJobs((prev) =>
          prev.includes(job._id) ? prev : [...prev, job._id]
        );
        setToast(data.message || "Job saved successfully");
      }
    } catch (error) {
      alert(error.message || "Unable to update saved job");
    } finally {
      setSavingJobId(null);
    }
  };

  const clearFilters = () => {
    setFilters({
      keyword: "",
      location: "",
      experience: "",
      workMode: "",
      companyType: "",
      category: "",
      company: "",
      jobType: "",
      featured: "",
      minSalary: "",
    });
    setTopSearch("");
    setCurrentPage(1);
    navigate("/find-jobs");
  };

  const removeChip = (chipType) => {
    const updated = { ...filters, [chipType]: "" };
    setFilters(updated);

    const searchParams = new URLSearchParams(location.search);

    if (chipType === "keyword") searchParams.delete("keyword");
    if (chipType === "location") searchParams.delete("location");
    if (chipType === "experience") searchParams.delete("experience");
    if (chipType === "workMode") searchParams.delete("workMode");
    if (chipType === "companyType") searchParams.delete("companyType");
    if (chipType === "category") searchParams.delete("category");
    if (chipType === "company") searchParams.delete("company");
    if (chipType === "jobType") searchParams.delete("jobType");
    if (chipType === "featured") searchParams.delete("featured");
    if (chipType === "minSalary") {
      setFilters((prev) => ({ ...prev, minSalary: "" }));
    }

    navigate(`/find-jobs?${searchParams.toString()}`);
  };

  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      const skills = Array.isArray(job.skills) ? job.skills : [];

      const matchesKeyword =
        !filters.keyword ||
        job.title?.toLowerCase().includes(filters.keyword.toLowerCase()) ||
        job.companyName?.toLowerCase().includes(filters.keyword.toLowerCase()) ||
        job.consultancyName
          ?.toLowerCase()
          .includes(filters.keyword.toLowerCase()) ||
        skills.some((skill) =>
          String(skill).toLowerCase().includes(filters.keyword.toLowerCase())
        );

      const matchesLocation =
        !filters.location ||
        job.location?.toLowerCase().includes(filters.location.toLowerCase());

      const matchesExperience =
        !filters.experience ||
        (() => {
          const expNum = Number(filters.experience);
          if (Number.isNaN(expNum)) return true;
          return (
            Number(job.minExp ?? 0) <= expNum &&
            Number(job.maxExp ?? 50) >= expNum
          );
        })();

      const matchesWorkMode =
        !filters.workMode ||
        job.workMode?.toLowerCase() === filters.workMode.toLowerCase();

      const matchesCompanyType =
        !filters.companyType ||
        job.companyType?.toLowerCase().includes(filters.companyType.toLowerCase());

      const matchesCategory =
        !filters.category ||
        job.category?.toLowerCase().includes(filters.category.toLowerCase()) ||
        job.department?.toLowerCase().includes(filters.category.toLowerCase()) ||
        job.roleCategory?.toLowerCase().includes(filters.category.toLowerCase());

      const matchesCompany =
        !filters.company ||
        job.companyName?.toLowerCase().includes(filters.company.toLowerCase()) ||
        job.consultancyName
          ?.toLowerCase()
          .includes(filters.company.toLowerCase());

      const matchesJobType =
        !filters.jobType ||
        job.jobType?.toLowerCase().includes(filters.jobType.toLowerCase()) ||
        job.type?.toLowerCase().includes(filters.jobType.toLowerCase());

      const matchesFeatured =
        !filters.featured ||
        job.featured === true ||
        job.companyType?.toLowerCase().includes("mnc") ||
        job.companyType?.toLowerCase().includes("fortune");

      const matchesSalary =
        !filters.minSalary ||
        Number(job.maxSalary || 0) >= Number(filters.minSalary);

      return (
        matchesKeyword &&
        matchesLocation &&
        matchesExperience &&
        matchesWorkMode &&
        matchesCompanyType &&
        matchesCategory &&
        matchesCompany &&
        matchesJobType &&
        matchesFeatured &&
        matchesSalary
      );
    });
  }, [jobs, filters]);

  const totalPages = Math.ceil(filteredJobs.length / JOBS_PER_PAGE);

  const paginatedJobs = useMemo(() => {
    const start = (currentPage - 1) * JOBS_PER_PAGE;
    return filteredJobs.slice(start, start + JOBS_PER_PAGE);
  }, [filteredJobs, currentPage]);

  useEffect(() => {
    setCurrentPage(1);
  }, [filters, location.search]);

  const filterChips = [
    filters.keyword ? { key: "keyword", label: `Keyword: ${filters.keyword}` } : null,
    filters.location ? { key: "location", label: `Location: ${filters.location}` } : null,
    filters.experience
      ? { key: "experience", label: `Experience: ${filters.experience} yrs` }
      : null,
    filters.workMode ? { key: "workMode", label: `Mode: ${filters.workMode}` } : null,
    filters.companyType
      ? { key: "companyType", label: `Company: ${filters.companyType}` }
      : null,
    filters.category ? { key: "category", label: `Category: ${filters.category}` } : null,
    filters.company ? { key: "company", label: `Brand: ${filters.company}` } : null,
    filters.jobType ? { key: "jobType", label: `Type: ${filters.jobType}` } : null,
    filters.featured ? { key: "featured", label: "Featured companies" } : null,
    filters.minSalary
      ? { key: "minSalary", label: `Min Salary: ${filters.minSalary} LPA` }
      : null,
  ].filter(Boolean);

  const stats = useMemo(() => {
    const remoteJobs = filteredJobs.filter(
      (job) => String(job?.workMode || "").toLowerCase() === "remote"
    ).length;

    const withSalary = filteredJobs.filter(
      (job) => job?.minSalary || job?.maxSalary
    ).length;

    return {
      total: filteredJobs.length,
      remote: remoteJobs,
      salary: withSalary,
    };
  }, [filteredJobs]);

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

  const SkeletonCard = () => (
    <div className="animate-pulse rounded-[28px] border border-white/10 bg-white/4 p-6">
      <div className="flex flex-col gap-6 lg:flex-row lg:justify-between">
        <div className="flex flex-1 gap-4">
          <div className="h-16 w-16 rounded-2xl bg-slate-700" />
          <div className="flex-1">
            <div className="mb-3 h-6 w-40 rounded bg-slate-700" />
            <div className="mb-4 h-4 w-28 rounded bg-slate-800" />
            <div className="mb-2 h-4 w-full rounded bg-slate-800" />
            <div className="h-4 w-5/6 rounded bg-slate-800" />
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="h-16 rounded-2xl bg-slate-800" />
              <div className="h-16 rounded-2xl bg-slate-800" />
              <div className="h-16 rounded-2xl bg-slate-800" />
            </div>
          </div>
        </div>
        <div className="h-10 w-32 rounded-xl bg-slate-700" />
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-dark-2 text-white">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-dark/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-387.5 items-center justify-between gap-4 px-4 py-5 md:px-6 lg:px-10">
          <div className="flex min-w-fit items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-coral-400/15 shadow-[0_0_25px_rgba(255,75,50,0.18)]">
              <BriefcaseBusiness className="h-6 w-6 text-coral-400" />
            </div>

            <div>
              <h1
                onClick={() => navigate(isAuthenticated ? dashboardRoute : "/")}
                className="cursor-pointer text-2xl font-bold tracking-tight text-coral-400"
              >
                Job Portal
              </h1>
              <p className="hidden text-xs text-slate-400 sm:block">
                Professional Hiring Platform
              </p>
            </div>
          </div>

          <div className="hidden flex-1 px-2 lg:block">
            <div className="mx-auto flex max-w-3xl items-center gap-3 rounded-[22px] border border-white/10 bg-dark-2 px-5 py-4 text-slate-400 shadow-inner">
              <Search className="h-5 w-5 shrink-0 text-slate-400" />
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

          {isAuthenticated ? (
            <div className="flex min-w-fit items-center gap-3">
              <button
                onClick={() => navigate(dashboardRoute)}
                className="hidden items-center gap-2 rounded-full px-4 py-2 text-slate-200 transition hover:bg-white/5 md:inline-flex"
              >
                <Home className="h-5 w-5" />
                <span className="font-medium">Home</span>
              </button>

              <div className="relative" ref={notificationRef}>
                <button
                  onClick={() => {
                    setProfileOpen(false);
                    setNotificationOpen((prev) => !prev);
                  }}
                  className="relative flex h-12 w-12 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-200 transition hover:bg-white/10"
                >
                  <Bell className="h-5 w-5" />
                  <span className="absolute right-1 top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[11px] font-bold text-white">
                    {notifications.length}
                  </span>
                </button>

                <AnimatePresence>
                  {notificationOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.98 }}
                      transition={{ duration: 0.16, ease: "easeOut" }}
                      className="absolute right-0 top-14 z-50 w-80 overflow-hidden rounded-3xl border border-white/10 bg-dark-2 shadow-2xl"
                    >
                      <div className="border-b border-white/10 px-4 py-3">
                        <h3 className="text-sm font-semibold text-white">
                          Notifications
                        </h3>
                      </div>

                      <div className="max-h-96 overflow-y-auto">
                        {notifications.map((item) => (
                          <button
                            key={item.id}
                            className="block w-full border-b border-white/10 px-4 py-4 text-left transition last:border-b-0 hover:bg-white/4"
                          >
                            <p className="line-clamp-1 text-sm font-semibold text-white">
                              {item.title}
                            </p>
                            <p className="mt-1 text-xs text-slate-400">
                              {item.company}
                            </p>
                          </button>
                        ))}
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
                  className="flex items-center gap-3 rounded-[22px] border border-white/10 bg-dark-2 px-3 py-2"
                >
                  <img
                    src={DEFAULT_PROFILE}
                    alt="profile"
                    className="h-11 w-11 rounded-full border border-white/10 bg-white object-cover"
                  />
                  <div className="hidden md:block">
                    <p className="text-lg font-semibold capitalize text-white">
                      {profileName}
                    </p>
                    <p className="text-xs text-slate-400">{displayRole}</p>
                  </div>
                  <ChevronDown className="hidden h-4 w-4 text-slate-400 md:block" />
                </button>

                <AnimatePresence>
                  {profileOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.98 }}
                      transition={{ duration: 0.16, ease: "easeOut" }}
                      className="absolute right-0 top-16 z-50 w-60 overflow-hidden rounded-3xl border border-white/10 bg-dark-2 shadow-2xl"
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
                        className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-red-400 transition hover:bg-red-950/40"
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
            <div className="flex min-w-fit items-center gap-3">
              <button
                onClick={() => navigate("/login")}
                className="rounded-[18px] border border-white/10 bg-white/4 px-6 py-3 font-medium text-white transition hover:bg-white/8"
              >
                Login
              </button>

              <button
                onClick={() => navigate("/register")}
                className="rounded-[18px] bg-coral-400 px-7 py-3 font-medium text-slate-950 transition hover:bg-coral-300"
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
                      employerMenuOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {employerMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.98 }}
                      transition={{ duration: 0.16, ease: "easeOut" }}
                      className="absolute right-0 top-16 z-50 w-64 overflow-hidden rounded-3xl border border-white/10 bg-dark-2 shadow-2xl"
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

        <div className="px-4 pb-4 md:px-6 lg:hidden">
          <div className="flex items-center gap-3 rounded-[20px] border border-white/10 bg-dark-2 px-4 py-3 text-slate-400">
            <Search className="h-5 w-5 shrink-0 text-slate-400" />
            <input
              type="text"
              value={topSearch}
              onChange={(e) => setTopSearch(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleTopSearchSubmit();
              }}
              placeholder="Search jobs..."
              className="w-full bg-transparent text-white outline-none placeholder:text-slate-500"
            />
          </div>
        </div>
      </header>

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ y: -32, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -32, opacity: 0 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            className="fixed left-1/2 top-5 z-50 -translate-x-1/2 rounded-full bg-emerald-600 px-6 py-3 text-sm font-semibold text-white shadow-2xl"
          >
            ✅ {toast}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute left-0 top-24 h-80 w-80 rounded-full bg-coral-500/10 blur-3xl" />
          <div className="absolute bottom-0 right-0 h-96 w-96 rounded-full bg-coral-500/10 blur-3xl" />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 py-8 md:px-6 lg:px-10">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="mb-8 rounded-[30px] border border-white/10 bg-linear-to-r from-dark-2 via-dark-2 to-dark p-6 shadow-[0_20px_60px_rgba(0,0,0,0.28)] md:p-8"
          >
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-coral-500/20 bg-coral-500/10 px-4 py-1.5 text-sm font-medium text-coral-300">
                  <Sparkles className="h-4 w-4" />
                  Smart Job Discovery
                </div>

                <h2 className="text-3xl font-bold tracking-tight text-white md:text-4xl">
                  Find Your Dream Job
                </h2>

                <p className="mt-3 max-w-2xl text-slate-400">
                  Search, filter, and explore curated opportunities tailored to
                  your skills, salary goals, and preferred work style.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-white/10 bg-white/4 px-5 py-4">
                  <p className="text-sm text-slate-400">Results</p>
                  <h3 className="mt-1 text-2xl font-bold text-white">
                    {loading ? "..." : stats.total}
                  </h3>
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/4 px-5 py-4">
                  <p className="text-sm text-slate-400">Remote Jobs</p>
                  <h3 className="mt-1 text-2xl font-bold text-coral-300">
                    {loading ? "..." : stats.remote}
                  </h3>
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/4 px-5 py-4">
                  <p className="text-sm text-slate-400">With Salary</p>
                  <h3 className="mt-1 text-2xl font-bold text-violet-300">
                    {loading ? "..." : stats.salary}
                  </h3>
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {filterChips.length > 0 ? (
                filterChips.map((chip, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center gap-2 rounded-full border border-coral-500/20 bg-coral-500/10 px-3 py-1.5 text-sm text-coral-300"
                  >
                    {chip.label}
                    <button
                      onClick={() => removeChip(chip.key)}
                      className="rounded-full p-0.5 hover:bg-white/10"
                    >
                      <X size={13} />
                    </button>
                  </span>
                ))
              ) : (
                <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-sm text-slate-400">
                  No filters applied
                </span>
              )}
            </div>
          </motion.div>

          <div className="mb-6 flex items-center justify-between gap-3 md:hidden">
            <button
              onClick={() => navigate(isAuthenticated ? dashboardRoute : "/")}
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-slate-300"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </button>

            <button
              onClick={() => setShowMobileFilters(!showMobileFilters)}
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-slate-300"
            >
              <SlidersHorizontal size={16} />
              Filters
            </button>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-[290px_1fr]">
            <aside
              className={`${
                showMobileFilters ? "block" : "hidden"
              } sticky top-28 h-fit rounded-[28px] border border-white/10 bg-white/4 p-5 backdrop-blur-xl md:block`}
            >
              <div className="mb-5 flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-lg font-semibold">
                  <Filter size={18} />
                  Filters
                </h2>

                <button
                  onClick={clearFilters}
                  className="text-sm text-coral-400 transition hover:text-coral-300"
                >
                  Clear
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="mb-2 block text-sm text-slate-300">
                    Keyword
                  </label>
                  <input
                    type="text"
                    value={filters.keyword}
                    onChange={(e) =>
                      setFilters({ ...filters, keyword: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none placeholder:text-slate-500 focus:border-coral-500"
                    placeholder="e.g. React Developer"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-slate-300">
                    Location
                  </label>
                  <input
                    type="text"
                    value={filters.location}
                    onChange={(e) =>
                      setFilters({ ...filters, location: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none placeholder:text-slate-500 focus:border-coral-500"
                    placeholder="e.g. Chennai"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-slate-300">
                    Experience
                  </label>
                  <input
                    type="number"
                    value={filters.experience}
                    onChange={(e) =>
                      setFilters({ ...filters, experience: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none placeholder:text-slate-500 focus:border-coral-500"
                    placeholder="e.g. 2"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-slate-300">
                    Work Mode
                  </label>
                  <select
                    value={filters.workMode}
                    onChange={(e) =>
                      setFilters({ ...filters, workMode: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none focus:border-coral-500"
                  >
                    <option value="" className="text-black">
                      All
                    </option>
                    <option value="Remote" className="text-black">
                      Remote
                    </option>
                    <option value="Hybrid" className="text-black">
                      Hybrid
                    </option>
                    <option value="Onsite" className="text-black">
                      Onsite
                    </option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm text-slate-300">
                    Company Type
                  </label>
                  <select
                    value={filters.companyType}
                    onChange={(e) =>
                      setFilters({ ...filters, companyType: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none focus:border-coral-500"
                  >
                    <option value="" className="text-black">
                      All
                    </option>
                    <option value="MNC" className="text-black">
                      MNC
                    </option>
                    <option value="Startup" className="text-black">
                      Startup
                    </option>
                    <option value="Fortune" className="text-black">
                      Fortune 500
                    </option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm text-slate-300">
                    Category
                  </label>
                  <input
                    type="text"
                    value={filters.category}
                    onChange={(e) =>
                      setFilters({ ...filters, category: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none placeholder:text-slate-500 focus:border-coral-500"
                    placeholder="e.g. Engineering"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-slate-300">
                    Company Name
                  </label>
                  <input
                    type="text"
                    value={filters.company}
                    onChange={(e) =>
                      setFilters({ ...filters, company: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none placeholder:text-slate-500 focus:border-coral-500"
                    placeholder="e.g. Infosys"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-slate-300">
                    Job Type
                  </label>
                  <input
                    type="text"
                    value={filters.jobType}
                    onChange={(e) =>
                      setFilters({ ...filters, jobType: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none placeholder:text-slate-500 focus:border-coral-500"
                    placeholder="e.g. Full Time"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-slate-300">
                    Minimum Salary (LPA)
                  </label>
                  <input
                    type="number"
                    value={filters.minSalary}
                    onChange={(e) =>
                      setFilters({ ...filters, minSalary: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none placeholder:text-slate-500 focus:border-coral-500"
                    placeholder="e.g. 6"
                  />
                </div>

                <label className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-300">
                  <input
                    type="checkbox"
                    checked={Boolean(filters.featured)}
                    onChange={(e) =>
                      setFilters({
                        ...filters,
                        featured: e.target.checked ? "true" : "",
                      })
                    }
                    className="h-4 w-4 rounded"
                  />
                  Featured companies only
                </label>

                <button
                  onClick={applySidebarFiltersToURL}
                  className="w-full rounded-xl bg-coral-600 py-3 font-medium text-white transition hover:bg-coral-700"
                >
                  Apply Filters
                </button>

                <button
                  onClick={() => setShowMobileFilters(false)}
                  className="w-full rounded-xl border border-white/10 bg-white/5 py-3 font-medium text-slate-300 transition hover:bg-white/10 md:hidden"
                >
                  Close
                </button>
              </div>
            </aside>

            <motion.div variants={container} initial="hidden" animate="show">
              {apiError && (
                <div className="mb-5 rounded-2xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
                  <p className="font-semibold">Backend Error:</p>
                  <p>{apiError}</p>
                </div>
              )}

              {loading ? (
                <div className="space-y-5">
                  <SkeletonCard />
                  <SkeletonCard />
                  <SkeletonCard />
                </div>
              ) : filteredJobs.length === 0 ? (
                <div className="rounded-[30px] border border-white/10 bg-white/4 py-20 text-center">
                  <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-white/5">
                    <Search className="text-slate-400" size={32} />
                  </div>
                  <h2 className="text-2xl font-semibold">No jobs found</h2>
                  <p className="mx-auto mt-3 max-w-xl text-slate-400">
                    Try changing your keyword, location, work mode, or other
                    filters to discover more opportunities.
                  </p>
                </div>
              ) : (
                <>
                  <div className="space-y-6">
                    {paginatedJobs.map((job, index) => {
                      const skills = Array.isArray(job.skills) ? job.skills : [];

                      return (
                        <motion.div
                          key={job._id || index}
                          variants={card}
                          whileHover={{
                            y: -3,
                            scale: 1.006,
                            transition: {
                              duration: 0.12,
                              ease: "easeOut",
                            },
                          }}
                          whileTap={{
                            scale: 0.997,
                            transition: { duration: 0.08 },
                          }}
                          onClick={() => handleJobClick(job._id)}
                          className="group cursor-pointer rounded-[28px] border border-white/10 bg-linear-to-b from-white/6 to-white/3 p-6 shadow-[0_18px_45px_rgba(0,0,0,0.28)] backdrop-blur-xl transition-colors duration-150 hover:border-coral-500/30"
                        >
                          <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
                            <div className="flex flex-1 flex-col gap-4">
                              <div className="flex items-start gap-4">
                                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white p-2 shadow-inner">
                                  <img
                                    src={getLogo(job.companyLogo)}
                                    alt={job.companyName || "Company Logo"}
                                    className="h-12 w-12 rounded-xl object-contain"
                                    onError={(e) => {
                                      e.currentTarget.src = FALLBACK_LOGO;
                                    }}
                                  />
                                </div>

                                <div className="flex-1">
                                  <div className="flex flex-wrap items-center gap-3">
                                    <h2 className="text-xl font-bold text-white transition-colors duration-150 md:text-2xl group-hover:text-coral-400">
                                      {job.title || "Untitled Job"}
                                    </h2>

                                    <span className="rounded-full border border-green-500/20 bg-green-500/10 px-3 py-1 text-xs font-medium text-green-300">
                                      Actively Hiring
                                    </span>
                                  </div>

                                  <div className="mt-2 flex items-center gap-2 text-slate-300">
                                    <Building2 size={16} />
                                    <p className="font-medium">
                                      {job.companyName ||
                                        job.consultancyName ||
                                        "Unknown Company"}
                                    </p>
                                  </div>

                                  <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-400">
                                    {String(
                                      job.jobDescription ||
                                        job.description ||
                                        "No description available for this role."
                                    ).replace(/<[^>]+>/g, "")}
                                  </p>
                                </div>
                              </div>

                              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                                  <div className="mb-2 flex items-center gap-2 text-coral-300">
                                    <Briefcase size={18} />
                                    <span className="text-xs text-slate-400">
                                      Experience
                                    </span>
                                  </div>
                                  <p className="text-sm font-medium text-white">
                                    {formatExperience(job.minExp, job.maxExp)}
                                  </p>
                                </div>

                                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                                  <div className="mb-2 flex items-center gap-2 text-purple-300">
                                    <MapPin size={18} />
                                    <span className="text-xs text-slate-400">
                                      Location
                                    </span>
                                  </div>
                                  <p className="text-sm font-medium text-white">
                                    {job.location || "Not specified"}
                                  </p>
                                </div>

                                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                                  <div className="mb-2 flex items-center gap-2 text-emerald-300">
                                    <IndianRupee size={18} />
                                    <span className="text-xs text-slate-400">
                                      Salary
                                    </span>
                                  </div>
                                  <p className="text-sm font-medium text-white">
                                    {formatSalary(job.minSalary, job.maxSalary)}
                                  </p>
                                </div>

                                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                                  <div className="mb-2 flex items-center gap-2 text-coral-300">
                                    <Clock3 size={18} />
                                    <span className="text-xs text-slate-400">
                                      Work Mode
                                    </span>
                                  </div>
                                  <p className="text-sm font-medium text-white">
                                    {job.workMode || "Not specified"}
                                  </p>
                                </div>
                              </div>

                              {skills.length > 0 && (
                                <div>
                                  <p className="mb-3 text-sm font-medium text-slate-300">
                                    Required Skills
                                  </p>
                                  <div className="flex flex-wrap gap-2">
                                    {skills.slice(0, 8).map((skill, skillIndex) => (
                                      <span
                                        key={skillIndex}
                                        className="rounded-full border border-coral-500/20 bg-coral-500/10 px-3 py-1.5 text-xs font-medium text-coral-300"
                                      >
                                        {skill}
                                      </span>
                                    ))}

                                    {skills.length > 8 && (
                                      <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-300">
                                        +{skills.length - 8} more
                                      </span>
                                    )}
                                  </div>
                                </div>
                              )}

                              <div className="flex flex-wrap gap-2">
                                <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300">
                                  {job.companyType || "Company"}
                                </span>
                                <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300">
                                  {job.jobType ||
                                    job.type ||
                                    job.employmentType ||
                                    "Job"}
                                </span>
                                <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300">
                                  {job.category ||
                                    job.department ||
                                    job.roleCategory ||
                                    "General"}
                                </span>
                              </div>
                            </div>

                            <div className="flex flex-row items-center justify-between gap-4 lg:w-44 lg:flex-col lg:items-end">
                              <button
                                onClick={(e) => toggleSaveJob(e, job)}
                                disabled={savingJobId === job._id}
                                className={`flex items-center gap-2 rounded-xl border px-4 py-2 text-sm transition duration-150 ${
                                  isJobSaved(job._id)
                                    ? "border-coral-600 bg-coral-600 text-white"
                                    : "border-white/10 bg-white/5 text-slate-300 hover:border-coral-500/30 hover:text-coral-400"
                                }`}
                              >
                                <Bookmark
                                  size={16}
                                  fill={isJobSaved(job._id) ? "currentColor" : "none"}
                                />
                                {savingJobId === job._id
                                  ? "Saving..."
                                  : isJobSaved(job._id)
                                  ? "Saved"
                                  : "Save"}
                              </button>

                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleJobClick(job._id);
                                }}
                                className="inline-flex items-center gap-2 rounded-xl bg-coral-600 px-5 py-3 text-sm font-medium text-white transition duration-150 hover:bg-coral-700"
                              >
                                View Details
                                <ArrowRight size={16} />
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>

                  {totalPages > 1 && (
                    <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                      <button
                        disabled={currentPage === 1}
                        onClick={() => setCurrentPage((prev) => prev - 1)}
                        className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-slate-300 disabled:opacity-40"
                      >
                        Previous
                      </button>

                      {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                        (page) => (
                          <button
                            key={page}
                            onClick={() => setCurrentPage(page)}
                            className={`rounded-xl border px-4 py-2 ${
                              currentPage === page
                                ? "border-coral-600 bg-coral-600 text-white"
                                : "border-white/10 bg-white/5 text-slate-300"
                            }`}
                          >
                            {page}
                          </button>
                        )
                      )}

                      <button
                        disabled={currentPage === totalPages}
                        onClick={() => setCurrentPage((prev) => prev + 1)}
                        className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-slate-300 disabled:opacity-40"
                      >
                        Next
                      </button>
                    </div>
                  )}
                </>
              )}
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FindJobs;
