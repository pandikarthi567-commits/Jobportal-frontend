/* eslint-disable no-unused-vars */
import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  BriefcaseBusiness,
  Search,
  Star,
  Users,
  Building2,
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
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";

import { BASE_URL } from "../../utils/apiPaths";
const FALLBACK_LOGO =
  "https://cdn-icons-png.flaticon.com/512/3135/3135715.png";
const DEFAULT_PROFILE =
  "https://cdn-icons-png.flaticon.com/512/3135/3135715.png";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.06,
      duration: 0.5,
      ease: "easeOut",
    },
  }),
};

const AllCompanies = () => {
  const navigate = useNavigate();
  const location = useLocation();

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

  const params = useMemo(
    () => new URLSearchParams(location.search),
    [location.search]
  );
  const tagParam = params.get("tag") || "";
  const collectionParam = params.get("collection") || "";
  const industryParam = params.get("industry") || "";
  const featuredParam = params.get("featured") || "";

  const [companies, setCompanies] = useState([]);
  const [loadingCompanies, setLoadingCompanies] = useState(true);
  const [search, setSearch] = useState("");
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
    setSearch("");
  }, [location.search]);

  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        setLoadingCompanies(true);

        const res = await axios.get(`${BASE_URL}/api/recruiter/companies`, {
          params: {
            tag: tagParam,
            collection: collectionParam,
            industry: industryParam,
            featured: featuredParam,
          },
        });

        const companyData = Array.isArray(res.data)
          ? res.data
          : Array.isArray(res.data?.companies)
          ? res.data.companies
          : Array.isArray(res.data?.data)
          ? res.data.data
          : [];

        const formatted = companyData.map((company) => ({
          _id: company._id,
          companyName: company.companyName || "Unknown Company",
          logo: company.logo
            ? company.logo.startsWith("http")
              ? company.logo
              : `${BASE_URL}${company.logo}`
            : FALLBACK_LOGO,
          industry: company.industry || "Industry not specified",
          employeesRange: company.employeesRange || "N/A",
          rating: company.rating || 4.0,
          reviews: company.reviews || 0,
          location: company.location || "Location not specified",
          email: company.email || "Not available",
          website: company.website || "",
          tag: company.tag || "",
          collection: company.collection || "",
          featured: company.featured || false,
          about:
            company.about ||
            `Explore opportunities from ${
              company.companyName || "this company"
            } in ${company.industry || "multiple industries"}.`,
        }));

        setCompanies(formatted);
      } catch (error) {
        console.error("Error fetching companies:", error);
        setCompanies([]);
      } finally {
        setLoadingCompanies(false);
      }
    };

    fetchCompanies();
  }, [tagParam, collectionParam, industryParam, featuredParam]);

  const filteredCompanies = useMemo(() => {
    const keyword = search.toLowerCase().trim();

    return companies.filter((company) => {
      const matchesSearch =
        !keyword ||
        company.companyName.toLowerCase().includes(keyword) ||
        company.industry.toLowerCase().includes(keyword) ||
        company.location.toLowerCase().includes(keyword);

      const matchesTag =
        !tagParam ||
        String(company.tag).toLowerCase().includes(tagParam.toLowerCase());

      const matchesCollection =
        !collectionParam ||
        String(company.collection)
          .toLowerCase()
          .includes(collectionParam.toLowerCase());

      const matchesIndustry =
        !industryParam ||
        String(company.industry)
          .toLowerCase()
          .includes(industryParam.toLowerCase());

      const matchesFeatured = !featuredParam || company.featured === true;

      return (
        matchesSearch &&
        matchesTag &&
        matchesCollection &&
        matchesIndustry &&
        matchesFeatured
      );
    });
  }, [companies, search, tagParam, collectionParam, industryParam, featuredParam]);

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
      <header className="sticky top-0 z-40 border-b border-white/10 bg-dark/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-387.5 items-center justify-between gap-4 px-4 py-5 md:px-6 lg:px-10">
          <div className="flex items-center gap-3 min-w-fit">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-coral-400/15 shadow-[0_0_25px_rgba(255,75,50,0.18)]">
              <BriefcaseBusiness className="w-6 h-6 text-coral-400" />
            </div>

            <div>
              <h1
                onClick={() => navigate(isAuthenticated ? dashboardRoute : "/")}
                className="text-2xl font-bold tracking-tight cursor-pointer text-coral-400"
              >
                Job Portal
              </h1>
              <p className="hidden text-xs text-slate-400 sm:block">
                Professional Hiring Platform
              </p>
            </div>
          </div>

          <div className="flex-1 hidden px-2 lg:block">
            <div className="mx-auto flex max-w-3xl items-center gap-3 rounded-[22px] border border-white/10 bg-dark-2 px-5 py-4 text-slate-400 shadow-inner">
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
                      className="absolute right-0 top-14 z-50 w-72 overflow-hidden rounded-3xl border border-white/10 bg-dark-2 shadow-2xl"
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
                  className="flex items-center gap-3 rounded-[22px] border border-white/10 bg-dark-2 px-3 py-2"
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

        <div className="px-4 pb-4 lg:hidden md:px-6">
          <div className="flex items-center gap-3 rounded-[20px] border border-white/10 bg-dark-2 px-4 py-3 text-slate-400">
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
          <div className="absolute rounded-full left-10 top-10 h-72 w-72 bg-coral-500/10 blur-3xl" />
          <div className="absolute rounded-full right-10 bottom-10 h-80 w-80 bg-coral-500/10 blur-3xl" />
        </div>

        <div className="relative z-10 px-4 mx-auto max-w-7xl md:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="flex flex-col gap-5 mb-10 md:flex-row md:items-center md:justify-between"
          >
            <div>
              <button
                onClick={() => navigate(-1)}
                className="inline-flex items-center gap-2 px-4 py-2 mb-5 text-sm transition border rounded-full border-white/10 bg-white/5 text-slate-300 hover:border-coral-400/30 hover:text-coral-300"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </button>

              <div className="mb-3 inline-flex rounded-full border border-coral-400/20 bg-coral-500/10 px-4 py-1.5 text-sm font-medium text-coral-300">
                Registered companies
              </div>

              <h1 className="text-3xl font-bold text-white md:text-5xl">
                All registered companies
              </h1>
              <p className="max-w-2xl mt-4 text-slate-400">
                Browse all verified employers from your recruiter database and
                explore available jobs.
              </p>
            </div>

            <div className="w-full max-w-md">
              <div className="flex items-center gap-3 px-4 py-3 border rounded-2xl border-white/10 bg-white/5 backdrop-blur-xl">
                <Search className="w-5 h-5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search by company, industry, location..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full text-sm text-white bg-transparent outline-none placeholder:text-slate-500"
                />
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08, duration: 0.6 }}
            className="grid gap-4 mb-10 sm:grid-cols-2 lg:grid-cols-3"
          >
            <div className="rounded-3xl border border-white/10 bg-white/4 p-5 backdrop-blur-xl">
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-12 h-12 rounded-2xl bg-coral-500/10 text-coral-300">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm text-slate-400">Total Companies</p>
                  <h3 className="text-2xl font-bold text-white">
                    {companies.length}
                  </h3>
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-white/10 bg-white/4 p-5 backdrop-blur-xl">
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-12 h-12 text-teal-300 rounded-2xl bg-teal-500/10">
                  <BriefcaseBusiness className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm text-slate-400">Industries Covered</p>
                  <h3 className="text-2xl font-bold text-white">
                    {[...new Set(companies.map((c) => c.industry))].length}
                  </h3>
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-white/10 bg-white/4 p-5 backdrop-blur-xl">
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-12 h-12 text-yellow-300 rounded-2xl bg-yellow-500/10">
                  <Star className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm text-slate-400">Search Results</p>
                  <h3 className="text-2xl font-bold text-white">
                    {filteredCompanies.length}
                  </h3>
                </div>
              </div>
            </div>
          </motion.div>

          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {loadingCompanies &&
              Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className="animate-pulse rounded-3xl border border-white/10 bg-white/4 p-5 backdrop-blur-xl"
                >
                  <div className="mb-5 h-28 rounded-3xl bg-white/10" />
                  <div className="h-24 rounded-2xl bg-white/10" />
                  <div className="h-12 mt-5 rounded-xl bg-white/10" />
                  <div className="h-12 mt-4 rounded-xl bg-white/10" />
                </div>
              ))}

            {!loadingCompanies &&
              filteredCompanies.map((company, index) => (
                <motion.div
                  key={company._id || index}
                  custom={index}
                  variants={fadeUp}
                  initial="hidden"
                  animate="visible"
                  whileHover={{ y: -8 }}
                  className="rounded-3xl border border-white/10 bg-white/4 p-5 backdrop-blur-xl transition-all duration-300 hover:border-coral-400/30 hover:shadow-[0_18px_45px_rgba(0,0,0,0.35)]"
                >
                  <div className="mb-5 flex min-h-30 items-center justify-center rounded-3xl bg-white p-4 text-slate-900">
                    <div className="text-center">
                      <img
                        src={company.logo}
                        alt={company.companyName}
                        onError={(e) => {
                          e.currentTarget.src = FALLBACK_LOGO;
                        }}
                        className="object-contain w-16 h-16 mx-auto mb-3 rounded-2xl"
                      />
                      <p className="text-xl font-bold line-clamp-1">
                        {company.companyName}
                      </p>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-white/5">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-xl font-semibold text-white line-clamp-1">
                        {company.companyName}
                      </h3>

                      <div className="flex items-center gap-1 rounded-full bg-yellow-400/10 px-2.5 py-1 text-xs text-yellow-300">
                        <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
                        {company.rating}
                      </div>
                    </div>

                    <p className="mt-2 text-sm text-slate-400">
                      {company.reviews} reviews
                    </p>
                  </div>

                  <div className="mt-5 space-y-3 text-sm">
                    <div className="flex items-center gap-2 text-slate-300">
                      <BriefcaseBusiness className="w-4 h-4 text-coral-300" />
                      <span>{company.industry}</span>
                    </div>

                    <div className="flex items-center gap-2 text-slate-300">
                      <Users className="w-4 h-4 text-teal-300" />
                      <span>{company.employeesRange} employees</span>
                    </div>

                    <div className="flex items-center gap-2 text-slate-300">
                      <Building2 className="w-4 h-4 text-violet-300" />
                      <span>{company.location}</span>
                    </div>
                  </div>

                  <p className="mt-4 min-h-18 text-sm leading-6 text-slate-400">
                    {company.about}
                  </p>

                  <div className="flex flex-wrap items-center gap-3 mt-6">
                    <span className="px-3 py-2 text-xs font-medium border rounded-full border-coral-400/20 bg-coral-500/10 text-coral-300">
                      Verified Employer
                    </span>

                    <span className="px-3 py-2 text-xs font-medium border rounded-full border-emerald-400/20 bg-emerald-500/10 text-emerald-300">
                      Hiring Now
                    </span>
                  </div>

                  <div className="grid gap-3 mt-6 sm:grid-cols-2">
                    <button
                      onClick={() =>
                        navigate(
                          `/find-jobs?company=${encodeURIComponent(
                            company.companyName
                          )}`
                        )
                      }
                      className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium text-white transition bg-coral-600 rounded-2xl hover:bg-coral-700"
                    >
                      View jobs
                      <ArrowRight className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() =>
                        navigate(
                          `/find-jobs?company=${encodeURIComponent(
                            company.companyName
                          )}`
                        )
                      }
                      className="px-5 py-3 text-sm font-medium transition border rounded-2xl border-white/10 bg-white/5 text-slate-200 hover:border-coral-400/30 hover:text-coral-300"
                    >
                      Explore company
                    </button>
                  </div>
                </motion.div>
              ))}
          </div>

          {!loadingCompanies && filteredCompanies.length === 0 && (
            <div className="mt-10 rounded-3xl border border-white/10 bg-white/4 p-10 text-center">
              <h3 className="text-xl font-semibold text-white">
                No companies found
              </h3>
              <p className="mt-2 text-slate-400">
                Try searching with another company name or industry.
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default AllCompanies;
