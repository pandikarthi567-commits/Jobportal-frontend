/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable no-unused-vars */
import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  MapPin,
  Briefcase,
  IndianRupee,
  Bookmark,
  Search,
  Home,
  Bell,
  BriefcaseBusiness,
  ChevronDown,
  User,
  LogOut,
  FileText,
  CheckCircle2,
  Star,
  Eye,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const DEFAULT_PROFILE =
  "https://cdn-icons-png.flaticon.com/512/3135/3135715.png";

const JobListPage = () => {
  const navigate = useNavigate();

  const [searchTerm, setSearchTerm] = useState("");
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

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

  const jobs = [
    {
      id: 1,
      title: "Web Development Trainee",
      company: "Qadir IT Services",
      experience: "0-1 Yrs",
      location: "Chennai",
      salary: "2-3 LPA",
      skills: ["HTML", "CSS", "JavaScript", "React"],
      posted: "3 weeks ago",
      rating: 4.1,
    },
    {
      id: 2,
      title: "React JS Developer",
      company: "Posguru",
      experience: "0-2 Yrs",
      location: "Chennai",
      salary: "3-5 LPA",
      skills: ["React", "Redux", "Bootstrap"],
      posted: "1 day ago",
      rating: 4.3,
    },
    {
      id: 3,
      title: "PHP Developer",
      company: "Maxester",
      experience: "0-2 Yrs",
      location: "Faridabad",
      salary: "2-4 LPA",
      skills: ["PHP", "WordPress", "MySQL"],
      posted: "3 weeks ago",
      rating: 3.9,
    },
  ];

  const filteredJobs = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return jobs;

    return jobs.filter((job) => {
      return (
        job.title.toLowerCase().includes(q) ||
        job.company.toLowerCase().includes(q) ||
        job.location.toLowerCase().includes(q) ||
        job.skills.join(" ").toLowerCase().includes(q)
      );
    });
  }, [searchTerm]);

  const notifications = [
    { id: 1, title: "Frontend Developer", company: "ABC Tech" },
    { id: 2, title: "React Intern", company: "WebNest" },
  ];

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
    <div className="min-h-screen bg-panel text-fg">
      <header className="sticky top-0 z-40 border-b border-line/65 bg-canvas/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-387.5 items-center justify-between gap-4 px-4 py-5 md:px-6 lg:px-10">
          <div className="flex items-center gap-3 min-w-fit">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-400/15 shadow-[0_0_25px_rgba(201,17,50,0.18)]">
              <BriefcaseBusiness className="w-6 h-6 text-accent" />
            </div>

            <div>
              <h1
                onClick={() => navigate(dashboardRoute)}
                className="text-2xl font-bold tracking-tight cursor-pointer text-accent"
              >
                Job Portal
              </h1>
              <p className="hidden text-xs text-muted sm:block">
                Professional Hiring Platform
              </p>
            </div>
          </div>

          <div className="flex-1 hidden px-2 lg:block">
            <div className="mx-auto flex max-w-3xl items-center gap-3 rounded-[22px] border border-line/65 bg-panel px-5 py-4 text-muted shadow-inner">
              <Search className="w-5 h-5 shrink-0 text-muted" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search jobs, companies, location, skills..."
                className="w-full bg-transparent text-[17px] text-fg outline-none placeholder:text-muted"
              />
            </div>
          </div>

          <div className="flex items-center gap-3 min-w-fit">
            <button
              onClick={() => navigate(dashboardRoute)}
              className="items-center hidden gap-2 px-4 py-2 transition rounded-full text-secondary hover:bg-raised/65 md:inline-flex"
            >
              <Home className="w-5 h-5" />
              <span className="font-medium">Home</span>
            </button>

            <div className="relative">
              <button
                onClick={() => {
                  setProfileOpen(false);
                  setNotificationOpen((prev) => !prev);
                }}
                className="relative flex items-center justify-center w-12 h-12 transition border rounded-full border-line/65 bg-raised/65 text-secondary hover:bg-fg/10"
              >
                <Bell className="w-5 h-5" />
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
                    className="absolute right-0 top-14 z-50 w-80 overflow-hidden rounded-2xl border border-line/65 bg-panel shadow-lg shadow-black/12"
                  >
                    <div className="px-4 py-3 border-b border-line/65">
                      <h3 className="text-sm font-semibold text-fg">
                        Notifications
                      </h3>
                    </div>

                    <div className="overflow-y-auto max-h-96">
                      {notifications.map((item) => (
                        <button
                          key={item.id}
                          className="block w-full border-b border-line/65 px-4 py-4 text-left transition last:border-b-0 hover:bg-raised/65"
                        >
                          <p className="text-sm font-semibold text-fg line-clamp-1">
                            {item.title}
                          </p>
                          <p className="mt-1 text-xs text-muted">
                            {item.company}
                          </p>
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="relative">
              <button
                onClick={() => {
                  setNotificationOpen(false);
                  setProfileOpen((prev) => !prev);
                }}
                className="flex items-center gap-3 rounded-[22px] border border-line/65 bg-panel px-3 py-2"
              >
                <img
                  src={DEFAULT_PROFILE}
                  alt="profile"
                  className="object-cover bg-panel border rounded-full h-11 w-11 border-line/65"
                />
                <div className="hidden md:block">
                  <p className="text-lg font-semibold text-fg capitalize">
                    {profileName}
                  </p>
                  <p className="text-xs text-muted">{displayRole}</p>
                </div>
                <ChevronDown className="hidden w-4 h-4 text-muted md:block" />
              </button>

              <AnimatePresence>
                {profileOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.98 }}
                    className="absolute right-0 top-16 z-50 w-60 overflow-hidden rounded-2xl border border-line/65 bg-panel shadow-lg shadow-black/12"
                  >
                    <button
                      onClick={() => navigate("/profile")}
                      className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-secondary transition hover:bg-raised/65"
                    >
                      <User size={16} />
                      Profile
                    </button>

                    <button
                      onClick={() => navigate("/saved-jobs")}
                      className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-secondary transition hover:bg-raised/65"
                    >
                      <Bookmark size={16} />
                      Saved Jobs
                    </button>

                    <button
                      onClick={() => navigate("/applied-jobs")}
                      className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-secondary transition hover:bg-raised/65"
                    >
                      <CheckCircle2 size={16} />
                      Applied Jobs
                    </button>

                    <button
                      onClick={() => navigate("/resume-builder")}
                      className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-secondary transition hover:bg-raised/65"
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
        </div>

        <div className="px-4 pb-4 lg:hidden md:px-6">
          <div className="flex items-center gap-3 rounded-[20px] border border-line/65 bg-panel px-4 py-3 text-muted">
            <Search className="w-5 h-5 shrink-0 text-muted" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search jobs..."
              className="w-full text-fg bg-transparent outline-none placeholder:text-muted"
            />
          </div>
        </div>
      </header>

      <main className="px-4 py-8 mx-auto max-w-7xl md:px-6 lg:px-10">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="portal-card mb-8 rounded-[30px] border border-line/65 bg-linear-to-r from-panel via-panel to-canvas p-6 shadow-[0_20px_60px_rgba(0,0,0,0.28)] md:p-8"
        >
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-brand-400/20 bg-brand-400/10 px-4 py-1.5 text-sm font-medium text-accent">
                <Briefcase className="w-4 h-4" />
                Job Listings
              </div>

              <h2 className="text-3xl font-bold tracking-tight text-fg md:text-4xl">
                Browse Jobs
              </h2>

              <p className="max-w-2xl mt-3 text-muted">
                Explore open positions, compare companies, review salary details,
                and save the opportunities that match your career goals.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-line/65 bg-raised/65 px-5 py-4">
                <p className="text-sm text-muted">Total Jobs</p>
                <h3 className="mt-1 text-2xl font-bold text-fg">
                  {jobs.length}
                </h3>
              </div>
              <div className="rounded-2xl border border-line/65 bg-raised/65 px-5 py-4">
                <p className="text-sm text-muted">Showing</p>
                <h3 className="mt-1 text-2xl font-bold text-accent">
                  {filteredJobs.length}
                </h3>
              </div>
              <div className="rounded-2xl border border-line/65 bg-raised/65 px-5 py-4">
                <p className="text-sm text-muted">Locations</p>
                <h3 className="mt-1 text-2xl font-bold text-info">
                  {new Set(jobs.map((j) => j.location)).size}
                </h3>
              </div>
            </div>
          </div>
        </motion.div>

        <div className="grid gap-6 xl:grid-cols-[320px_minmax(0,1fr)]">
          <aside className="h-fit rounded-[30px] border border-line/65 bg-linear-to-b from-fg/5 to-fg/3 p-6 shadow-[0_18px_45px_rgba(0,0,0,0.25)] xl:sticky xl:top-28">
            <h2 className="mb-5 text-xl font-bold text-fg">All Filters</h2>

            <div className="mb-6">
              <h3 className="mb-3 font-medium text-fg">Experience</h3>
              <input type="range" min="0" max="10" className="w-full accent-brand-500" />
              <div className="flex justify-between mt-2 text-sm text-muted">
                <span>0 Yrs</span>
                <span>10 Yrs</span>
              </div>
            </div>

            <div className="mb-6">
              <h3 className="mb-3 font-medium text-fg">Work Mode</h3>
              <div className="space-y-3 text-sm text-secondary">
                <label className="flex items-center gap-2">
                  <input type="checkbox" className="accent-brand-500" />
                  Work from Office
                </label>
                <label className="flex items-center gap-2">
                  <input type="checkbox" className="accent-brand-500" />
                  Remote
                </label>
                <label className="flex items-center gap-2">
                  <input type="checkbox" className="accent-brand-500" />
                  Hybrid
                </label>
              </div>
            </div>

            <div>
              <h3 className="mb-3 font-medium text-fg">Salary</h3>
              <div className="space-y-3 text-sm text-secondary">
                <label className="flex items-center gap-2">
                  <input type="checkbox" className="accent-brand-500" />
                  0-3 Lakhs
                </label>
                <label className="flex items-center gap-2">
                  <input type="checkbox" className="accent-brand-500" />
                  3-6 Lakhs
                </label>
                <label className="flex items-center gap-2">
                  <input type="checkbox" className="accent-brand-500" />
                  6-10 Lakhs
                </label>
              </div>
            </div>
          </aside>

          <section className="space-y-4">
            <div className="portal-card flex flex-col gap-4 rounded-2xl border border-line/65 bg-raised/65 p-4 shadow-sm md:flex-row md:items-center md:justify-between">
              <p className="text-sm text-muted">
                1 - {filteredJobs.length} of {jobs.length} Web Developer Jobs
              </p>
              <select className="rounded-xl border border-line/65 bg-panel px-3 py-2 text-sm text-fg outline-none">
                <option>Sort by: Relevance</option>
                <option>Newest</option>
                <option>Salary High to Low</option>
              </select>
            </div>

            {filteredJobs.map((job) => (
              <motion.div
                key={job.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ y: -4 }}
                className="portal-card rounded-[28px] border border-line/65 bg-linear-to-b from-fg/6 to-fg/3 p-6 shadow-[0_18px_45px_rgba(0,0,0,0.28)] transition hover:border-brand-400/25"
              >
                <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-3 mb-3">
                      <h2 className="text-xl font-semibold text-accent">
                        {job.title}
                      </h2>
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-raised/65 text-caution">
                        <Star size={14} fill="currentColor" />
                        {job.rating}
                      </span>
                    </div>

                    <p className="font-medium text-secondary">{job.company}</p>

                    <div className="flex flex-wrap gap-4 mt-3 text-sm text-secondary">
                      <div className="flex items-center gap-1">
                        <Briefcase size={16} className="text-accent" />
                        {job.experience}
                      </div>
                      <div className="flex items-center gap-1">
                        <MapPin size={16} className="text-info" />
                        {job.location}
                      </div>
                      <div className="flex items-center gap-1">
                        <IndianRupee size={16} className="text-caution" />
                        {job.salary}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 mt-4">
                      {job.skills.map((skill, index) => (
                        <span
                          key={index}
                          className="rounded-full border border-line/65 bg-raised/65 px-3 py-1 text-sm text-secondary"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>

                    <p className="mt-4 text-xs text-muted">
                      Posted {job.posted}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <button className="rounded-full border border-line/65 bg-raised/65 p-3 text-secondary transition hover:border-brand-400/30 hover:text-accent">
                      <Bookmark size={18} />
                    </button>

                    <button className="inline-flex items-center gap-2 px-4 py-3 font-medium transition rounded-full  text-fg hover:bg-brand-400">
                      <Eye size={18} />
                      View
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </section>
        </div>
      </main>
    </div>
  );
};

export default JobListPage;