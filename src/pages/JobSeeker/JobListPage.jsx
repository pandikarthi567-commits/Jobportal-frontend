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
    <div className="min-h-screen bg-dark-2 text-white">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#030b1d]/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-387.5 items-center justify-between gap-4 px-4 py-5 md:px-6 lg:px-10">
          <div className="flex items-center gap-3 min-w-fit">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-cyan-400/15 shadow-[0_0_25px_rgba(34,211,238,0.18)]">
              <BriefcaseBusiness className="w-6 h-6 text-cyan-400" />
            </div>

            <div>
              <h1
                onClick={() => navigate(dashboardRoute)}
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
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search jobs, companies, location, skills..."
                className="w-full bg-transparent text-[17px] text-white outline-none placeholder:text-slate-500"
              />
            </div>
          </div>

          <div className="flex items-center gap-3 min-w-fit">
            <button
              onClick={() => navigate(dashboardRoute)}
              className="items-center hidden gap-2 px-4 py-2 transition rounded-full text-slate-200 hover:bg-white/5 md:inline-flex"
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
                className="relative flex items-center justify-center w-12 h-12 transition border rounded-full border-white/10 bg-white/5 text-slate-200 hover:bg-white/10"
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
                    className="absolute right-0 top-14 z-50 w-80 overflow-hidden rounded-3xl border border-white/10 bg-[#081225] shadow-2xl"
                  >
                    <div className="px-4 py-3 border-b border-white/10">
                      <h3 className="text-sm font-semibold text-white">
                        Notifications
                      </h3>
                    </div>

                    <div className="overflow-y-auto max-h-96">
                      {notifications.map((item) => (
                        <button
                          key={item.id}
                          className="block w-full border-b border-white/10 px-4 py-4 text-left transition last:border-b-0 hover:bg-white/4"
                        >
                          <p className="text-sm font-semibold text-white line-clamp-1">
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

            <div className="relative">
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
                      onClick={() => navigate("/profile")}
                      className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-slate-200 transition hover:bg-white/4"
                    >
                      <User size={16} />
                      Profile
                    </button>

                    <button
                      onClick={() => navigate("/saved-jobs")}
                      className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-slate-200 transition hover:bg-white/4"
                    >
                      <Bookmark size={16} />
                      Saved Jobs
                    </button>

                    <button
                      onClick={() => navigate("/applied-jobs")}
                      className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-slate-200 transition hover:bg-white/4"
                    >
                      <CheckCircle2 size={16} />
                      Applied Jobs
                    </button>

                    <button
                      onClick={() => navigate("/resume-builder")}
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
        </div>

        <div className="px-4 pb-4 lg:hidden md:px-6">
          <div className="flex items-center gap-3 rounded-[20px] border border-white/10 bg-[#0a1530] px-4 py-3 text-slate-400">
            <Search className="w-5 h-5 shrink-0 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search jobs..."
              className="w-full text-white bg-transparent outline-none placeholder:text-slate-500"
            />
          </div>
        </div>
      </header>

      <main className="px-4 py-8 mx-auto max-w-7xl md:px-6 lg:px-10">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="mb-8 rounded-[30px] border border-white/10 bg-linear-to-r from-[#08142c] via-[#091631] to-[#07111f] p-6 shadow-[0_20px_60px_rgba(0,0,0,0.28)] md:p-8"
        >
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-1.5 text-sm font-medium text-cyan-300">
                <Briefcase className="w-4 h-4" />
                Job Listings
              </div>

              <h2 className="text-3xl font-bold tracking-tight text-white md:text-4xl">
                Browse Jobs
              </h2>

              <p className="max-w-2xl mt-3 text-slate-400">
                Explore open positions, compare companies, review salary details,
                and save the opportunities that match your career goals.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/10 bg-white/4 px-5 py-4">
                <p className="text-sm text-slate-400">Total Jobs</p>
                <h3 className="mt-1 text-2xl font-bold text-white">
                  {jobs.length}
                </h3>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/4 px-5 py-4">
                <p className="text-sm text-slate-400">Showing</p>
                <h3 className="mt-1 text-2xl font-bold text-cyan-300">
                  {filteredJobs.length}
                </h3>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/4 px-5 py-4">
                <p className="text-sm text-slate-400">Locations</p>
                <h3 className="mt-1 text-2xl font-bold text-violet-300">
                  {new Set(jobs.map((j) => j.location)).size}
                </h3>
              </div>
            </div>
          </div>
        </motion.div>

        <div className="grid gap-6 xl:grid-cols-[320px_minmax(0,1fr)]">
          <aside className="h-fit rounded-[30px] border border-white/10 bg-linear-to-b from-white/5 to-white/3 p-6 shadow-[0_18px_45px_rgba(0,0,0,0.25)] xl:sticky xl:top-28">
            <h2 className="mb-5 text-xl font-bold text-white">All Filters</h2>

            <div className="mb-6">
              <h3 className="mb-3 font-medium text-white">Experience</h3>
              <input type="range" min="0" max="10" className="w-full accent-cyan-500" />
              <div className="flex justify-between mt-2 text-sm text-slate-400">
                <span>0 Yrs</span>
                <span>10 Yrs</span>
              </div>
            </div>

            <div className="mb-6">
              <h3 className="mb-3 font-medium text-white">Work Mode</h3>
              <div className="space-y-3 text-sm text-slate-300">
                <label className="flex items-center gap-2">
                  <input type="checkbox" className="accent-cyan-500" />
                  Work from Office
                </label>
                <label className="flex items-center gap-2">
                  <input type="checkbox" className="accent-cyan-500" />
                  Remote
                </label>
                <label className="flex items-center gap-2">
                  <input type="checkbox" className="accent-cyan-500" />
                  Hybrid
                </label>
              </div>
            </div>

            <div>
              <h3 className="mb-3 font-medium text-white">Salary</h3>
              <div className="space-y-3 text-sm text-slate-300">
                <label className="flex items-center gap-2">
                  <input type="checkbox" className="accent-cyan-500" />
                  0-3 Lakhs
                </label>
                <label className="flex items-center gap-2">
                  <input type="checkbox" className="accent-cyan-500" />
                  3-6 Lakhs
                </label>
                <label className="flex items-center gap-2">
                  <input type="checkbox" className="accent-cyan-500" />
                  6-10 Lakhs
                </label>
              </div>
            </div>
          </aside>

          <section className="space-y-4">
            <div className="flex flex-col gap-4 rounded-3xl border border-white/10 bg-white/4 p-4 shadow-sm md:flex-row md:items-center md:justify-between">
              <p className="text-sm text-slate-400">
                1 - {filteredJobs.length} of {jobs.length} Web Developer Jobs
              </p>
              <select className="rounded-xl border border-white/10 bg-[#0a1530] px-3 py-2 text-sm text-white outline-none">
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
                className="rounded-[28px] border border-white/10 bg-linear-to-b from-white/6 to-white/3 p-6 shadow-[0_18px_45px_rgba(0,0,0,0.28)] transition hover:border-cyan-400/25"
              >
                <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-3 mb-3">
                      <h2 className="text-xl font-semibold text-cyan-300">
                        {job.title}
                      </h2>
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/5 text-amber-300">
                        <Star size={14} fill="currentColor" />
                        {job.rating}
                      </span>
                    </div>

                    <p className="font-medium text-slate-200">{job.company}</p>

                    <div className="flex flex-wrap gap-4 mt-3 text-sm text-slate-300">
                      <div className="flex items-center gap-1">
                        <Briefcase size={16} className="text-cyan-300" />
                        {job.experience}
                      </div>
                      <div className="flex items-center gap-1">
                        <MapPin size={16} className="text-violet-300" />
                        {job.location}
                      </div>
                      <div className="flex items-center gap-1">
                        <IndianRupee size={16} className="text-amber-300" />
                        {job.salary}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 mt-4">
                      {job.skills.map((skill, index) => (
                        <span
                          key={index}
                          className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-sm text-slate-300"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>

                    <p className="mt-4 text-xs text-slate-400">
                      Posted {job.posted}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <button className="rounded-full border border-white/10 bg-white/4 p-3 text-slate-300 transition hover:border-cyan-400/30 hover:text-cyan-300">
                      <Bookmark size={18} />
                    </button>

                    <button className="inline-flex items-center gap-2 px-4 py-3 font-medium transition rounded-full bg-cyan-500 text-slate-950 hover:bg-cyan-400">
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