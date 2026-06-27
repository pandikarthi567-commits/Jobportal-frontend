/* eslint-disable no-unused-vars */
import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Layers3,
  Search,
  ArrowRight,
  BriefcaseBusiness,
  Home,
  Bell,
  ChevronDown,
  User,
  LogOut,
  Bookmark,
  FileText,
  CheckCircle2,
  LogIn,
  UserPlus,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const API = "https://job-portal-backend-n35h.onrender.com/";
const ITEMS_PER_PAGE = 10;
const DEFAULT_PROFILE =
  "https://cdn-icons-png.flaticon.com/512/3135/3135715.png";

const fadeUp = {
  hidden: { opacity: 0, y: 22 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.06,
      duration: 0.45,
      ease: "easeOut",
    },
  }),
};

const AllIndustries = () => {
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
    ? "/employer/dashboard"
    : "/jobseeker/dashboard";

  const displayRole = isEmployer ? "Employer" : "Job Seeker";

  const profileName =
    localStorage.getItem("name") ||
    localStorage.getItem("userName") ||
    localStorage.getItem("jobSeekerName") ||
    localStorage.getItem("recruiterName") ||
    "User";

  const [industries, setIndustries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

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
    const fetchIndustries = async () => {
      try {
        setLoading(true);
        const res = await axios.get(`${API}/api/recruiter/industries`);

        const industryData = Array.isArray(res.data)
          ? res.data
          : Array.isArray(res.data?.industries)
          ? res.data.industries
          : [];

        setIndustries(industryData);
      } catch (error) {
        console.error("Error fetching industries:", error);
        setIndustries([]);
      } finally {
        setLoading(false);
      }
    };

    fetchIndustries();
  }, []);

  const filteredIndustries = useMemo(() => {
    const keyword = search.toLowerCase().trim();
    if (!keyword) return industries;

    return industries.filter((item) =>
      (item.industry || "").toLowerCase().includes(keyword)
    );
  }, [industries, search]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredIndustries.length / ITEMS_PER_PAGE)
  );

  const paginatedIndustries = filteredIndustries.slice(
    (page - 1) * ITEMS_PER_PAGE,
    page * ITEMS_PER_PAGE
  );

  useEffect(() => {
    setPage(1);
  }, [search]);

  useEffect(() => {
    if (page > totalPages) {
      setPage(totalPages);
    }
  }, [page, totalPages]);

  const handleTopSearchSubmit = () => {
    const query = topSearch.trim();
    if (!query) {
      navigate("/find-jobs");
      return;
    }
    navigate(`/find-jobs?keyword=${encodeURIComponent(query)}`);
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

  return (
    <div className="min-h-screen bg-dark-2 text-white">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#030b1d]/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-387.5 items-center justify-between gap-4 px-4 py-5 md:px-6 lg:px-10">
          <div className="flex items-center gap-3 min-w-fit">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-cyan-400/15 shadow-[0_0_25px_rgba(34,211,238,0.18)]">
              <BriefcaseBusiness className="w-6 h-6 text-cyan-400" />
            </div>

            <div>
              <h1
                onClick={() => navigate(isAuthenticated ? dashboardRoute : "/")}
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

          {isAuthenticated ? (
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
                    0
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

      <section className="relative py-20 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute rounded-full left-10 top-10 h-72 w-72 bg-violet-500/10 blur-3xl" />
          <div className="absolute rounded-full right-10 bottom-10 h-80 w-80 bg-cyan-500/10 blur-3xl" />
        </div>

        <div className="relative z-10 px-4 mx-auto max-w-7xl md:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="flex flex-col gap-5 mb-10 md:flex-row md:items-center md:justify-between"
          >
            <div>
              <button
                onClick={() => navigate(-1)}
                className="inline-flex items-center gap-2 px-4 py-2 mb-5 text-sm transition border rounded-full border-white/10 bg-white/5 text-slate-300 hover:border-violet-400/30 hover:text-violet-300"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </button>

              <div className="mb-3 inline-flex rounded-full border border-violet-400/20 bg-violet-500/10 px-4 py-1.5 text-sm font-medium text-violet-300">
                All registered industries
              </div>

              <h1 className="text-3xl font-bold text-white md:text-5xl">
                Explore industries
              </h1>
              <p className="max-w-2xl mt-4 text-slate-400">
                View all registered industries and click any industry to see its
                companies.
              </p>
            </div>

            <div className="w-full max-w-md">
              <div className="flex items-center gap-3 px-4 py-3 border rounded-2xl border-white/10 bg-white/5 backdrop-blur-xl">
                <Search className="w-5 h-5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search industry..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full text-sm text-white bg-transparent outline-none placeholder:text-slate-500"
                />
              </div>
            </div>
          </motion.div>

          <div className="grid gap-4 mb-8 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-3xl border border-white/10 bg-white/4 p-5">
              <p className="text-sm text-slate-400">Total Industries</p>
              <h3 className="mt-2 text-3xl font-bold text-white">
                {industries.length}
              </h3>
            </div>

            <div className="rounded-3xl border border-white/10 bg-white/4 p-5">
              <p className="text-sm text-slate-400">Filtered Results</p>
              <h3 className="mt-2 text-3xl font-bold text-white">
                {filteredIndustries.length}
              </h3>
            </div>

            <div className="rounded-3xl border border-white/10 bg-white/4 p-5">
              <p className="text-sm text-slate-400">Current Page</p>
              <h3 className="mt-2 text-3xl font-bold text-white">
                {page} / {totalPages}
              </h3>
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {loading &&
              Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className="animate-pulse rounded-3xl border border-white/10 bg-white/4 p-5"
                >
                  <div className="h-16 rounded-2xl bg-white/10" />
                  <div className="mt-4 h-14 rounded-xl bg-white/10" />
                </div>
              ))}

            {!loading &&
              paginatedIndustries.map((item, index) => (
                <motion.div
                  key={`${item.industry}-${index}`}
                  custom={index}
                  variants={fadeUp}
                  initial="hidden"
                  animate="visible"
                  whileHover={{ y: -6 }}
                  onClick={() =>
                    navigate(`/industries/${encodeURIComponent(item.industry)}`)
                  }
                  className="cursor-pointer rounded-3xl border border-white/10 bg-white/4 p-5 backdrop-blur-xl transition-all duration-300 hover:border-violet-400/30 hover:shadow-[0_18px_40px_rgba(0,0,0,0.28)]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center justify-center w-12 h-12 rounded-2xl bg-violet-500/10 text-violet-300">
                      <Layers3 className="w-5 h-5" />
                    </div>

                    <span className="px-3 py-1 text-xs font-medium border rounded-full border-emerald-400/20 bg-emerald-500/10 text-emerald-300">
                      {item.count || 0} companies
                    </span>
                  </div>

                  <h3 className="mt-4 text-2xl font-semibold text-white">
                    {item.industry}
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-slate-400">
                    Click to explore all companies registered under {item.industry}.
                  </p>

                  <div className="inline-flex items-center gap-2 mt-5 font-medium text-violet-300">
                    View companies
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </motion.div>
              ))}
          </div>

          {!loading && filteredIndustries.length === 0 && (
            <div className="mt-10 rounded-3xl border border-white/10 bg-white/4 p-10 text-center">
              <h3 className="text-xl font-semibold text-white">
                No industries found
              </h3>
              <p className="mt-2 text-slate-400">
                Try another search keyword.
              </p>
            </div>
          )}

          {!loading && filteredIndustries.length > 0 && (
            <div className="flex items-center justify-center gap-4 mt-10">
              <button
                onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                disabled={page === 1}
                className="inline-flex items-center gap-2 px-5 py-3 text-white transition border rounded-full border-white/10 bg-white/5 hover:border-violet-400/30 hover:text-violet-300 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
                Previous
              </button>

              <div className="px-5 py-3 text-sm border rounded-full border-white/10 bg-white/5 text-slate-300">
                Page {page} of {totalPages}
              </div>

              <button
                onClick={() => setPage((prev) => Math.min(prev + 1, totalPages))}
                disabled={page === totalPages}
                className="inline-flex items-center gap-2 px-5 py-3 text-white transition border rounded-full border-white/10 bg-white/5 hover:border-violet-400/30 hover:text-violet-300 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default AllIndustries;
