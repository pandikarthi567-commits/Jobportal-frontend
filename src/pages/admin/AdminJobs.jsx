/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable no-unused-vars */
import { useEffect, useMemo, useState } from "react";
import AdminSidebar from "./AdminSidebar";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Briefcase,
  Building2,
  MapPin,
  Trash2,
  RefreshCw,
  AlertCircle,
  X,
  CalendarDays,
  IndianRupee,
  BadgeCheck,
  Layers3,
} from "lucide-react";

const API = "https://job-portal-backend-n35h.onrender.com/";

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
  if (!minSalary && !maxSalary) return "Not disclosed";
  if (minSalary && maxSalary) return `₹${minSalary} - ₹${maxSalary}`;
  if (minSalary) return `From ₹${minSalary}`;
  return `Up to ₹${maxSalary}`;
};

const AdminJobs = () => {
  const token = localStorage.getItem("adminToken");

  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchJobs = async () => {
    try {
      setLoading(true);
      setError("");

      const res = await fetch(`${API}/api/admin/jobs`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to fetch jobs");
      }

      setJobs(Array.isArray(data) ? data : data.jobs || []);
    } catch (err) {
      setError(err.message || "Something went wrong while loading jobs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token) {
      setError("Admin token not found. Please login again.");
      setLoading(false);
      return;
    }

    fetchJobs();
  }, [token]);

  const handleDelete = async (jobId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this job?"
    );
    if (!confirmDelete) return;

    try {
      setActionLoading(jobId);
      setError("");
      setSuccess("");

      const res = await fetch(`${API}/api/admin/jobs/${jobId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to delete job");
      }

      setJobs((prev) => prev.filter((job) => (job._id || job.id) !== jobId));
      setSuccess("Job deleted successfully.");
    } catch (err) {
      setError(err.message || "Failed to delete job");
    } finally {
      setActionLoading("");
    }
  };

  const filteredJobs = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return jobs;

    return jobs.filter((job) => {
      const title = job.title || "";
      const company =
        job.companyName || job.consultancyName || job.hiringFor || "";
      const location = job.location || "";
      const department = job.department || "";
      const workMode = job.workMode || "";
      const skills = Array.isArray(job.skills) ? job.skills.join(" ") : "";

      return (
        title.toLowerCase().includes(query) ||
        company.toLowerCase().includes(query) ||
        location.toLowerCase().includes(query) ||
        department.toLowerCase().includes(query) ||
        workMode.toLowerCase().includes(query) ||
        skills.toLowerCase().includes(query)
      );
    });
  }, [jobs, search]);

  const stats = useMemo(() => {
    return {
      total: jobs.length,
      visible: filteredJobs.length,
      active: jobs.filter((job) => {
        if (!job.applyBefore) return true;
        const deadline = new Date(job.applyBefore);
        return !Number.isNaN(deadline.getTime()) && deadline >= new Date();
      }).length,
    };
  }, [jobs, filteredJobs]);

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <AdminSidebar />

      <div className="ml-0 min-h-screen md:ml-64">
        <div className="relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(59,130,246,0.18),transparent_28%),radial-gradient(circle_at_left,rgba(168,85,247,0.14),transparent_24%),radial-gradient(circle_at_bottom,rgba(16,185,129,0.12),transparent_20%)]" />
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.035)_1px,transparent_1px)] bg-size-[38px_38px]" />

          <div className="relative z-10 p-5 sm:p-6 md:p-8 lg:p-10">
            {/* Header */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="mb-8 flex flex-col gap-5 rounded-[28px] border border-white/10 bg-white/5 p-6 shadow-[0_10px_40px_rgba(0,0,0,0.25)] backdrop-blur-xl lg:flex-row lg:items-center lg:justify-between"
            >
              <div>
                <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-500/10 px-4 py-1.5 text-sm text-emerald-300">
                  <Briefcase size={16} />
                  Job Management
                </div>

                <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                  Admin Jobs
                </h1>
                <p className="mt-2 max-w-2xl text-sm text-slate-300 sm:text-base">
                  View, search, and manage all posted jobs from the admin
                  control panel with a professional recruitment dashboard.
                </p>
              </div>

              <motion.button
                whileHover={{ rotate: 90 }}
                transition={{ duration: 0.35 }}
                onClick={fetchJobs}
                className="flex h-14 w-14 items-center justify-center self-start rounded-2xl border border-white/10 bg-white/10 text-emerald-300 lg:self-auto"
                title="Refresh jobs"
              >
                <RefreshCw size={22} />
              </motion.button>
            </motion.div>

            {/* Stats */}
            <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-3">
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 }}
                className="rounded-[26px] border border-white/10 bg-white/5 p-6 shadow-xl backdrop-blur-xl"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-400">Total Jobs</p>
                    <h2 className="mt-2 text-4xl font-bold">
                      {loading ? "..." : stats.total}
                    </h2>
                  </div>
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-linear-to-br from-emerald-500 to-teal-600 shadow-lg">
                    <Briefcase size={26} />
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.12 }}
                className="rounded-[26px] border border-white/10 bg-white/5 p-6 shadow-xl backdrop-blur-xl"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-400">Active Jobs</p>
                    <h2 className="mt-2 text-4xl font-bold">
                      {loading ? "..." : stats.active}
                    </h2>
                  </div>
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-linear-to-br from-cyan-500 to-blue-600 shadow-lg">
                    <BadgeCheck size={26} />
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.18 }}
                className="rounded-[26px] border border-white/10 bg-white/5 p-6 shadow-xl backdrop-blur-xl"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-400">Search Results</p>
                    <h2 className="mt-2 text-4xl font-bold">
                      {loading ? "..." : stats.visible}
                    </h2>
                  </div>
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-linear-to-br from-violet-500 to-fuchsia-600 shadow-lg">
                    <Search size={26} />
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Alerts */}
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="mb-5 flex items-center justify-between rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300"
                >
                  <div className="flex items-center gap-2">
                    <AlertCircle size={18} />
                    <span>{error}</span>
                  </div>
                  <button onClick={() => setError("")}>
                    <X size={18} />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {success && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="mb-5 flex items-center justify-between rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300"
                >
                  <span>{success}</span>
                  <button onClick={() => setSuccess("")}>
                    <X size={18} />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Search */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="mb-6 rounded-[26px] border border-white/10 bg-white/5 p-4 shadow-lg backdrop-blur-xl"
            >
              <div className="group flex items-center rounded-2xl border border-white/10 bg-slate-900/40 px-4 transition-all duration-300 focus-within:border-emerald-400/40 focus-within:shadow-[0_0_0_4px_rgba(16,185,129,0.08)]">
                <Search
                  className="mr-3 text-slate-400 group-focus-within:text-emerald-300"
                  size={20}
                />
                <input
                  type="text"
                  placeholder="Search by title, company, location, department, work mode, or skills..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full bg-transparent py-4 text-white placeholder:text-slate-500 outline-none"
                />
              </div>
            </motion.div>

            {/* Desktop Table */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.24 }}
              className="hidden overflow-hidden rounded-[28px] border border-white/10 bg-white/5 shadow-[0_10px_45px_rgba(0,0,0,0.24)] backdrop-blur-xl xl:block"
            >
              <div className="overflow-x-auto">
                <table className="min-w-full text-left">
                  <thead className="border-b border-white/10 bg-white/5 text-sm text-slate-300">
                    <tr>
                      <th className="px-6 py-4 font-semibold">Job</th>
                      <th className="px-6 py-4 font-semibold">Company</th>
                      <th className="px-6 py-4 font-semibold">Location</th>
                      <th className="px-6 py-4 font-semibold">Salary</th>
                      <th className="px-6 py-4 font-semibold">Deadline</th>
                      <th className="px-6 py-4 font-semibold">Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {loading ? (
                      [...Array(6)].map((_, index) => (
                        <tr key={index} className="border-b border-white/5">
                          <td className="px-6 py-5">
                            <div className="h-5 w-44 animate-pulse rounded bg-white/10" />
                          </td>
                          <td className="px-6 py-5">
                            <div className="h-5 w-32 animate-pulse rounded bg-white/10" />
                          </td>
                          <td className="px-6 py-5">
                            <div className="h-5 w-28 animate-pulse rounded bg-white/10" />
                          </td>
                          <td className="px-6 py-5">
                            <div className="h-5 w-36 animate-pulse rounded bg-white/10" />
                          </td>
                          <td className="px-6 py-5">
                            <div className="h-5 w-24 animate-pulse rounded bg-white/10" />
                          </td>
                          <td className="px-6 py-5">
                            <div className="h-10 w-24 animate-pulse rounded-xl bg-white/10" />
                          </td>
                        </tr>
                      ))
                    ) : filteredJobs.length > 0 ? (
                      filteredJobs.map((job, index) => {
                        const jobId = job._id || job.id;
                        const company =
                          job.companyName ||
                          job.consultancyName ||
                          job.hiringFor ||
                          "N/A";

                        return (
                          <motion.tr
                            key={jobId}
                            initial={{ opacity: 0, y: 14 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.04 }}
                            className="border-b border-white/5 transition hover:bg-white/3"
                          >
                            <td className="px-6 py-5">
                              <div className="flex items-center gap-3">
                                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-linear-to-br from-emerald-500/20 to-teal-500/20 text-emerald-300">
                                  <Briefcase size={24} />
                                </div>
                                <div>
                                  <p className="font-semibold text-white">
                                    {job.title || "Untitled Job"}
                                  </p>
                                  <div className="mt-1 flex items-center gap-2 text-sm text-slate-400">
                                    <Layers3 size={14} className="text-emerald-300" />
                                    <span>{job.department || "General"}</span>
                                    <span>•</span>
                                    <span>{job.workMode || "N/A"}</span>
                                  </div>
                                </div>
                              </div>
                            </td>

                            <td className="px-6 py-5 text-slate-300">
                              {company}
                            </td>
                            <td className="px-6 py-5 text-slate-300">
                              {job.location || "N/A"}
                            </td>
                            <td className="px-6 py-5 text-slate-300">
                              {formatSalary(job.minSalary, job.maxSalary)}
                            </td>
                            <td className="px-6 py-5 text-slate-300">
                              {formatDate(job.applyBefore)}
                            </td>

                            <td className="px-6 py-5">
                              <motion.button
                                whileHover={{ scale: 1.04 }}
                                whileTap={{ scale: 0.96 }}
                                onClick={() => handleDelete(jobId)}
                                disabled={actionLoading === jobId}
                                className="flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-2 text-sm font-medium text-red-300 transition hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-60"
                              >
                                <Trash2 size={16} />
                                {actionLoading === jobId ? "Deleting..." : "Delete"}
                              </motion.button>
                            </td>
                          </motion.tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td
                          colSpan="6"
                          className="px-6 py-12 text-center text-slate-400"
                        >
                          No jobs found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </motion.div>

            {/* Mobile / Tablet Cards */}
            <div className="grid grid-cols-1 gap-5 xl:hidden">
              {loading ? (
                [...Array(5)].map((_, index) => (
                  <div
                    key={index}
                    className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl"
                  >
                    <div className="mb-4 h-5 w-40 animate-pulse rounded bg-white/10" />
                    <div className="space-y-3">
                      <div className="h-4 w-full animate-pulse rounded bg-white/10" />
                      <div className="h-4 w-5/6 animate-pulse rounded bg-white/10" />
                      <div className="h-4 w-3/4 animate-pulse rounded bg-white/10" />
                    </div>
                  </div>
                ))
              ) : filteredJobs.length > 0 ? (
                filteredJobs.map((job, index) => {
                  const jobId = job._id || job.id;
                  const company =
                    job.companyName ||
                    job.consultancyName ||
                    job.hiringFor ||
                    "N/A";

                  return (
                    <motion.div
                      key={jobId}
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="rounded-3xl border border-white/10 bg-white/5 p-5 shadow-lg backdrop-blur-xl"
                    >
                      <div className="mb-4 flex items-start gap-3">
                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-linear-to-br from-emerald-500/20 to-teal-500/20 text-emerald-300">
                          <Briefcase size={28} />
                        </div>
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold">
                            {job.title || "Untitled Job"}
                          </h3>
                          <p className="mt-1 text-sm text-slate-400">
                            {job.department || "General"} • {job.workMode || "N/A"}
                          </p>
                        </div>
                      </div>

                      <div className="mb-4 rounded-2xl border border-white/10 bg-slate-900/40 p-4">
                        <div className="flex items-center gap-3 text-sm text-slate-300">
                          <Building2 size={16} className="text-emerald-300" />
                          <span>{company}</span>
                        </div>
                      </div>

                      <div className="space-y-3 text-sm text-slate-300">
                        <div className="flex items-center gap-3">
                          <MapPin size={16} className="text-emerald-300" />
                          <span>{job.location || "N/A"}</span>
                        </div>

                        <div className="flex items-center gap-3">
                          <IndianRupee size={16} className="text-emerald-300" />
                          <span>{formatSalary(job.minSalary, job.maxSalary)}</span>
                        </div>

                        <div className="flex items-center gap-3">
                          <CalendarDays size={16} className="text-emerald-300" />
                          <span>{formatDate(job.applyBefore)}</span>
                        </div>
                      </div>

                      {Array.isArray(job.skills) && job.skills.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-2">
                          {job.skills.slice(0, 5).map((skill, skillIndex) => (
                            <span
                              key={`${skill}-${skillIndex}`}
                              className="rounded-full border border-emerald-400/20 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-300"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="mt-5">
                        <motion.button
                          whileHover={{ scale: 1.03 }}
                          whileTap={{ scale: 0.97 }}
                          onClick={() => handleDelete(jobId)}
                          disabled={actionLoading === jobId}
                          className="flex w-full items-center justify-center gap-2 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-300 transition hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          <Trash2 size={16} />
                          {actionLoading === jobId ? "Deleting..." : "Delete Job"}
                        </motion.button>
                      </div>
                    </motion.div>
                  );
                })
              ) : (
                <div className="rounded-3xl border border-white/10 bg-white/5 p-8 text-center text-slate-400 backdrop-blur-xl">
                  No jobs found.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminJobs;
