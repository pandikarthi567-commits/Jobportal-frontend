/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable no-unused-vars */
import { useEffect, useMemo, useState } from "react";
import AdminSidebar from "./AdminSidebar";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Building2,
  Mail,
  Phone,
  MapPin,
  Trash2,
  RefreshCw,
  UserCircle2,
  AlertCircle,
  X,
  Briefcase,
  BadgeCheck,
} from "lucide-react";

const API = "https://job-portal-backend-n35h.onrender.com/";

const AdminRecruiters = () => {
  const token = localStorage.getItem("adminToken");

  const [recruiters, setRecruiters] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const getRecruiterId = (recruiter) =>
    recruiter?._id || recruiter?.id || recruiter?.recruiterId || "";

  const getRecruiterName = (recruiter) => {
    const fullNameFromParts =
      `${recruiter?.firstName || ""} ${recruiter?.lastName || ""}`.trim();

    return (
      recruiter?.username ||
      recruiter?.name ||
      recruiter?.fullName ||
      recruiter?.full_name ||
      recruiter?.recruiterName ||
      fullNameFromParts ||
      "Unnamed Recruiter"
    );
  };

  const getRecruiterEmail = (recruiter) => {
    return (
      recruiter?.email ||
      recruiter?.officialEmail ||
      recruiter?.companyEmail ||
      recruiter?.mail ||
      "N/A"
    );
  };

  const getRecruiterPhone = (recruiter) => {
    return (
      recruiter?.phone ||
      recruiter?.mobile ||
      recruiter?.phoneNumber ||
      recruiter?.contactNumber ||
      "N/A"
    );
  };

  const getCompanyName = (recruiter) => {
    return (
      recruiter?.companyName ||
      recruiter?.company ||
      recruiter?.consultancyName ||
      recruiter?.organization ||
      recruiter?.businessName ||
      recruiter?.firmName ||
      "N/A"
    );
  };

  const getRecruiterLocation = (recruiter) => {
    const location =
      recruiter?.location ||
      recruiter?.city ||
      recruiter?.address ||
      recruiter?.place ||
      recruiter?.currentLocation;

    if (!location) return "N/A";

    if (typeof location === "string") return location;

    if (typeof location === "object") {
      if (
        Array.isArray(location.coordinates) &&
        location.coordinates.length >= 2
      ) {
        const [lng, lat] = location.coordinates;
        return `${lat}, ${lng}`;
      }

      if (location.address) return location.address;
      if (location.city) return location.city;
      if (location.name) return location.name;
      if (location.area) return location.area;
    }

    return "N/A";
  };

  const fetchRecruiters = async () => {
    try {
      setLoading(true);
      setError("");
      setSuccess("");

      if (!token) {
        throw new Error("Admin token not found. Please login again.");
      }

      const res = await fetch(`${API}/api/admin/recruiters`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data?.message || "Failed to fetch recruiters");
      }

      const recruitersData = Array.isArray(data)
        ? data
        : Array.isArray(data?.recruiters)
        ? data.recruiters
        : Array.isArray(data?.data)
        ? data.data
        : [];

      setRecruiters(recruitersData);
    } catch (err) {
      setError(err.message || "Something went wrong while loading recruiters");
      setRecruiters([]);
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
    fetchRecruiters();
  }, [token]);

  const handleDelete = async (recruiterId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this recruiter?"
    );
    if (!confirmDelete) return;

    try {
      setActionLoading(recruiterId);
      setError("");
      setSuccess("");

      const res = await fetch(`${API}/api/admin/recruiters/${recruiterId}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data?.message || "Failed to delete recruiter");
      }

      setRecruiters((prev) =>
        prev.filter((recruiter) => getRecruiterId(recruiter) !== recruiterId)
      );
      setSuccess("Recruiter deleted successfully.");
    } catch (err) {
      setError(err.message || "Failed to delete recruiter");
    } finally {
      setActionLoading("");
    }
  };

  const filteredRecruiters = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return recruiters;

    return recruiters.filter((recruiter) => {
      const name = getRecruiterName(recruiter).toLowerCase();
      const email = getRecruiterEmail(recruiter).toLowerCase();
      const phone = getRecruiterPhone(recruiter).toLowerCase();
      const company = getCompanyName(recruiter).toLowerCase();
      const location = getRecruiterLocation(recruiter).toLowerCase();

      return (
        name.includes(query) ||
        email.includes(query) ||
        phone.includes(query) ||
        company.includes(query) ||
        location.includes(query)
      );
    });
  }, [recruiters, search]);

  const stats = useMemo(() => {
    return {
      total: recruiters.length,
      visible: filteredRecruiters.length,
    };
  }, [recruiters, filteredRecruiters]);

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <AdminSidebar />

      <div className="ml-0 min-h-screen md:ml-64">
        <div className="relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(59,130,246,0.18),transparent_28%),radial-gradient(circle_at_left,rgba(168,85,247,0.14),transparent_24%),radial-gradient(circle_at_bottom,rgba(16,185,129,0.12),transparent_20%)]" />
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.035)_1px,transparent_1px)] bg-size-[38px_38px]" />

          <div className="relative z-10 p-5 sm:p-6 md:p-8 lg:p-10">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="mb-8 flex flex-col gap-5 rounded-[28px] border border-white/10 bg-white/5 p-6 shadow-[0_10px_40px_rgba(0,0,0,0.25)] backdrop-blur-xl lg:flex-row lg:items-center lg:justify-between"
            >
              <div>
                <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-500/10 px-4 py-1.5 text-sm text-violet-300">
                  <Building2 size={16} />
                  Recruiter Management
                </div>

                <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                  Recruiters Details
                </h1>
                <p className="mt-2 max-w-2xl text-sm text-slate-300 sm:text-base">
                  View, search, and manage all recruiters and hiring partners
                  from the admin control panel.
                </p>
              </div>

              <motion.button
                whileHover={{ rotate: 90 }}
                transition={{ duration: 0.35 }}
                onClick={fetchRecruiters}
                className="flex h-14 w-14 items-center justify-center self-start rounded-2xl border border-white/10 bg-white/10 text-violet-300 lg:self-auto"
                title="Refresh recruiters"
              >
                <RefreshCw size={22} />
              </motion.button>
            </motion.div>

            <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-2">
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 }}
                className="rounded-[26px] border border-white/10 bg-white/5 p-6 shadow-xl backdrop-blur-xl"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-400">Total Recruiters</p>
                    <h2 className="mt-2 text-4xl font-bold">
                      {loading ? "..." : stats.total}
                    </h2>
                  </div>
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-linear-to-br from-violet-500 to-fuchsia-600 shadow-lg">
                    <Building2 size={26} />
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
                    <p className="text-sm text-slate-400">Search Results</p>
                    <h2 className="mt-2 text-4xl font-bold">
                      {loading ? "..." : stats.visible}
                    </h2>
                  </div>
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-linear-to-br from-cyan-500 to-blue-600 shadow-lg">
                    <Search size={26} />
                  </div>
                </div>
              </motion.div>
            </div>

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

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.18 }}
              className="mb-6 rounded-[26px] border border-white/10 bg-white/5 p-4 shadow-lg backdrop-blur-xl"
            >
              <div className="group flex items-center rounded-2xl border border-white/10 bg-slate-900/40 px-4 transition-all duration-300 focus-within:border-violet-400/40 focus-within:shadow-[0_0_0_4px_rgba(168,85,247,0.08)]">
                <Search
                  className="mr-3 text-slate-400 group-focus-within:text-violet-300"
                  size={20}
                />
                <input
                  type="text"
                  placeholder="Search by username, name, email, company, phone, or location..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full bg-transparent py-4 text-white placeholder:text-slate-500 outline-none"
                />
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.22 }}
              className="hidden overflow-hidden rounded-[28px] border border-white/10 bg-white/5 shadow-[0_10px_45px_rgba(0,0,0,0.24)] backdrop-blur-xl lg:block"
            >
              <div className="overflow-x-auto">
                <table className="min-w-full text-left">
                  <thead className="border-b border-white/10 bg-white/5 text-sm text-slate-300">
                    <tr>
                      <th className="px-6 py-4 font-semibold">Recruiter</th>
                      <th className="px-6 py-4 font-semibold">Email</th>
                      <th className="px-6 py-4 font-semibold">Phone</th>
                      <th className="px-6 py-4 font-semibold">Company</th>
                      <th className="px-6 py-4 font-semibold">Location</th>
                      <th className="px-6 py-4 font-semibold">Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {loading ? (
                      [...Array(5)].map((_, index) => (
                        <tr key={index} className="border-b border-white/5">
                          <td className="px-6 py-5">
                            <div className="h-5 w-40 animate-pulse rounded bg-white/10" />
                          </td>
                          <td className="px-6 py-5">
                            <div className="h-5 w-48 animate-pulse rounded bg-white/10" />
                          </td>
                          <td className="px-6 py-5">
                            <div className="h-5 w-28 animate-pulse rounded bg-white/10" />
                          </td>
                          <td className="px-6 py-5">
                            <div className="h-5 w-36 animate-pulse rounded bg-white/10" />
                          </td>
                          <td className="px-6 py-5">
                            <div className="h-5 w-32 animate-pulse rounded bg-white/10" />
                          </td>
                          <td className="px-6 py-5">
                            <div className="h-10 w-24 animate-pulse rounded-xl bg-white/10" />
                          </td>
                        </tr>
                      ))
                    ) : filteredRecruiters.length > 0 ? (
                      filteredRecruiters.map((recruiter, index) => {
                        const recruiterId = getRecruiterId(recruiter);
                        const fullName = getRecruiterName(recruiter);
                        const companyName = getCompanyName(recruiter);
                        const location = getRecruiterLocation(recruiter);

                        return (
                          <motion.tr
                            key={recruiterId}
                            initial={{ opacity: 0, y: 14 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.04 }}
                            className="border-b border-white/5 transition hover:bg-white/3"
                          >
                            <td className="px-6 py-5">
                              <div className="flex items-center gap-3">
                                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-linear-to-br from-violet-500/20 to-fuchsia-500/20 text-violet-300">
                                  <UserCircle2 size={26} />
                                </div>
                                <div>
                                  <p className="font-semibold text-white">
                                    {fullName}
                                  </p>
                                  <div className="mt-1 flex items-center gap-2 text-sm text-slate-400">
                                    <BadgeCheck size={14} className="text-violet-300" />
                                    {recruiter?.username
                                      ? `Username: ${recruiter.username}`
                                      : "Hiring Partner"}
                                  </div>
                                </div>
                              </div>
                            </td>

                            <td className="px-6 py-5 text-slate-300">
                              {getRecruiterEmail(recruiter)}
                            </td>
                            <td className="px-6 py-5 text-slate-300">
                              {getRecruiterPhone(recruiter)}
                            </td>
                            <td className="px-6 py-5 text-slate-300">
                              {companyName}
                            </td>
                            <td className="px-6 py-5 text-slate-300">
                              {location}
                            </td>

                            <td className="px-6 py-5">
                              <motion.button
                                whileHover={{ scale: 1.04 }}
                                whileTap={{ scale: 0.96 }}
                                onClick={() => handleDelete(recruiterId)}
                                disabled={actionLoading === recruiterId}
                                className="flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-2 text-sm font-medium text-red-300 transition hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-60"
                              >
                                <Trash2 size={16} />
                                {actionLoading === recruiterId
                                  ? "Deleting..."
                                  : "Delete"}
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
                          No recruiters found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </motion.div>

            <div className="grid grid-cols-1 gap-5 lg:hidden">
              {loading ? (
                [...Array(4)].map((_, index) => (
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
              ) : filteredRecruiters.length > 0 ? (
                filteredRecruiters.map((recruiter, index) => {
                  const recruiterId = getRecruiterId(recruiter);
                  const fullName = getRecruiterName(recruiter);
                  const companyName = getCompanyName(recruiter);
                  const location = getRecruiterLocation(recruiter);

                  return (
                    <motion.div
                      key={recruiterId}
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="rounded-3xl border border-white/10 bg-white/5 p-5 shadow-lg backdrop-blur-xl"
                    >
                      <div className="mb-4 flex items-center gap-3">
                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-linear-to-br from-violet-500/20 to-fuchsia-500/20 text-violet-300">
                          <UserCircle2 size={28} />
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold">{fullName}</h3>
                          <p className="text-sm text-slate-400">
                            {recruiter?.username
                              ? `Username: ${recruiter.username}`
                              : "Hiring Partner"}
                          </p>
                        </div>
                      </div>

                      <div className="mb-4 rounded-2xl border border-white/10 bg-slate-900/40 p-4">
                        <div className="flex items-center gap-3 text-sm text-slate-300">
                          <Briefcase size={16} className="text-violet-300" />
                          <span>{companyName}</span>
                        </div>
                      </div>

                      <div className="space-y-3 text-sm text-slate-300">
                        <div className="flex items-center gap-3">
                          <Mail size={16} className="text-violet-300" />
                          <span>{getRecruiterEmail(recruiter)}</span>
                        </div>

                        <div className="flex items-center gap-3">
                          <Phone size={16} className="text-violet-300" />
                          <span>{getRecruiterPhone(recruiter)}</span>
                        </div>

                        <div className="flex items-center gap-3">
                          <MapPin size={16} className="text-violet-300" />
                          <span>{location}</span>
                        </div>
                      </div>

                      <div className="mt-5">
                        <motion.button
                          whileHover={{ scale: 1.03 }}
                          whileTap={{ scale: 0.97 }}
                          onClick={() => handleDelete(recruiterId)}
                          disabled={actionLoading === recruiterId}
                          className="flex w-full items-center justify-center gap-2 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-300 transition hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          <Trash2 size={16} />
                          {actionLoading === recruiterId
                            ? "Deleting..."
                            : "Delete Recruiter"}
                        </motion.button>
                      </div>
                    </motion.div>
                  );
                })
              ) : (
                <div className="rounded-3xl border border-white/10 bg-white/5 p-8 text-center text-slate-400 backdrop-blur-xl">
                  No recruiters found.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminRecruiters;
