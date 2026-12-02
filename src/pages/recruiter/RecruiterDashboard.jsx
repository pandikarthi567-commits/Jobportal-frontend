/* eslint-disable no-unused-vars */
import { useNavigate } from "react-router-dom";
import { useEffect, useState, useMemo, useCallback } from "react";
import { motion } from "framer-motion";
import {
  Briefcase,
  PlusCircle,
  Settings,
  Users,
  UserCircle2,
  Building2,
  MapPin,
  IndianRupee,
  Eye,
  LayoutDashboard,
  BadgeCheck,
  Clock3,
  Mail,
  Phone,
  FileText,
  Crown,
  CreditCard,
  Sparkles,
  ArrowRight,
  TrendingUp,
} from "lucide-react";
import RecruiterHeader from "./RecruiterHeader";

import { BASE_URL } from "../utils/apiPaths";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: "easeOut" },
  },
};

const normalizeRecruiter = (data) => {
  if (!data) return null;
  return data?.recruiter || data?.user || data?.data || data;
};

const normalizeJobs = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.jobs)) return data.jobs;
  if (Array.isArray(data?.data)) return data.data;
  return [];
};

const getToken = () =>
  localStorage.getItem("recruiterToken") ||
  localStorage.getItem("token") ||
  localStorage.getItem("userToken") ||
  "";

const RecruiterDashboard = () => {
  const navigate = useNavigate();

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [recruiter, setRecruiter] = useState(null);

  const fetchJson = useCallback(async (url, options = {}) => {
    const res = await fetch(url, options);

    const contentType = res.headers.get("content-type") || "";
    let data = null;

    if (contentType.includes("application/json")) {
      data = await res.json();
    } else {
      const text = await res.text();
      throw new Error(
        `Invalid response from server (${res.status}). Expected JSON but got: ${text.slice(
          0,
          120
        )}`
      );
    }

    if (!res.ok) {
      throw new Error(data?.message || `Request failed with status ${res.status}`);
    }

    return data;
  }, []);

  const fetchDashboardData = useCallback(async () => {
    const token = getToken();

    if (!token) {
      navigate("/recruiter/login");
      return;
    }

    try {
      setLoading(true);

      const profileResponse = await fetchJson(`${BASE_URL}/api/recruiter/profile`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const recruiterData = normalizeRecruiter(profileResponse);
      setRecruiter(recruiterData || null);

      if (recruiterData) {
        localStorage.setItem("recruiter", JSON.stringify(recruiterData));
      }

      const jobsResponse = await fetchJson(`${BASE_URL}/api/jobs/my/jobs`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setJobs(normalizeJobs(jobsResponse));
    } catch (error) {
      console.error("Dashboard Fetch Error:", error);
      alert(error.message || "Unable to load dashboard");
      setJobs([]);
    } finally {
      setLoading(false);
    }
  }, [fetchJson, navigate]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const totalSkills = useMemo(() => {
    return jobs.reduce((sum, job) => sum + (job.skills?.length || 0), 0);
  }, [jobs]);

  const totalPerks = useMemo(() => {
    return jobs.reduce((sum, job) => sum + (job.perks?.length || 0), 0);
  }, [jobs]);

  const totalApplicants = useMemo(() => {
    return jobs.reduce((sum, job) => {
      if (Array.isArray(job.applicants)) return sum + job.applicants.length;
      if (typeof job.applicants === "number") return sum + job.applicants;
      return sum;
    }, 0);
  }, [jobs]);

  const activeJobs = useMemo(() => {
    return jobs.filter((job) => {
      const status = String(job.status || "").toLowerCase();
      return status === "active" || status === "open" || status === "published";
    }).length;
  }, [jobs]);

  const recruiterName = recruiter?.fullName || recruiter?.name || "Recruiter";
  const companyName = recruiter?.companyName || "Company Name";

  return (
    <div className="portal-page min-h-screen overflow-hidden bg-panel text-fg">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-25 -top-25 h-80 w-80 rounded-full bg-brand-500/15 blur-3xl" />
        <div className="absolute -right-30 top-30 h-96 w-96 rounded-full bg-brand-500/10 blur-3xl" />
        <div className="absolute -bottom-35 left-[18%] h-96 w-96 rounded-full bg-fuchsia-500/10 blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.05),transparent_32%)]" />
      </div>

      <RecruiterHeader
        active="dashboard"
        subtitle="Recruiter Control Center"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 py-8 md:px-8">
        <motion.div
          initial={{ opacity: 0, y: -18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="portal-card mb-8 rounded-2xl border border-line/65 bg-linear-to-r from-raised via-raised to-raised p-6 shadow-lg shadow-black/12"
        >
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-brand-500/20 bg-brand-500/10 px-3 py-1 text-xs font-medium text-accent">
                <LayoutDashboard size={13} />
                Hiring Control Panel
              </div>

              <h2 className="text-2xl font-bold md:text-4xl">
                Welcome back, {recruiterName}
              </h2>
              <p className="mt-2 max-w-2xl text-secondary">
                Manage your company hiring, track job performance, monitor
                applicants, and grow recruitment activity from one professional
                workspace.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => navigate("/post-job")}
                className="rounded-2xl bg-brand-400 px-5 py-3 font-semibold text-on-bright transition hover:bg-brand-300"
              >
                Post New Job
              </button>

              <button
                onClick={() => navigate("/recruiter/subscriptions")}
                className="rounded-2xl border border-yellow-400/20 bg-yellow-400/10 px-5 py-3 font-medium text-caution transition hover:bg-yellow-400/15"
              >
                View Plans
              </button>

              <button
                onClick={() => navigate("/recruiter/billing")}
                className="rounded-2xl border border-line/65 bg-raised/65 px-5 py-3 font-medium transition hover:bg-fg/10"
              >
                Billing
              </button>
            </div>
          </div>
        </motion.div>

        {!loading && (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="mb-8 grid grid-cols-1 gap-6 lg:grid-cols-[1.2fr_0.8fr]"
          >
            <div className="portal-card rounded-2xl border border-line/65 bg-raised/65 p-6 shadow-lg shadow-black/12">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-500/15 text-accent">
                  <UserCircle2 size={24} />
                </div>
                <div>
                  <h3 className="text-xl font-bold">Recruiter Details</h3>
                  <p className="text-sm text-muted">
                    Basic recruiter information
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <DetailCard
                  icon={<UserCircle2 size={16} />}
                  label="Recruiter Name"
                  value={recruiterName}
                />
                <DetailCard
                  icon={<Building2 size={16} />}
                  label="Company Name"
                  value={companyName}
                />
                <DetailCard
                  icon={<Mail size={16} />}
                  label="Email"
                  value={recruiter?.email || "Not available"}
                />
                <DetailCard
                  icon={<Phone size={16} />}
                  label="Phone"
                  value={recruiter?.phone || "Not available"}
                />
                <DetailCard
                  icon={<MapPin size={16} />}
                  label="Address"
                  value={
                    recruiter?.companyAddress ||
                    recruiter?.address ||
                    "Not available"
                  }
                />
                <DetailCard
                  icon={<BadgeCheck size={16} />}
                  label="Designation"
                  value={recruiter?.designation || "Not available"}
                />
              </div>
            </div>

            <div className="portal-card rounded-2xl border border-line/65 bg-raised/65 p-6 shadow-lg shadow-black/12">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/15 text-positive">
                  <Building2 size={24} />
                </div>
                <div>
                  <h3 className="text-xl font-bold">Company Overview</h3>
                  <p className="text-sm text-muted">
                    Basic company information
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <DetailCard
                  icon={<Building2 size={16} />}
                  label="Employees Range"
                  value={recruiter?.employeesRange || "Not available"}
                />
                <DetailCard
                  icon={<MapPin size={16} />}
                  label="Pincode"
                  value={recruiter?.pincode || "Not available"}
                />
                <DetailCard
                  icon={<FileText size={16} />}
                  label="About"
                  value={
                    recruiter?.companyDescription ||
                    recruiter?.aboutCompany ||
                    "Company description not available"
                  }
                />
              </div>
            </div>
          </motion.div>
        )}

        {!loading && (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.03 }}
            className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5"
          >
            <StatCard
              title="Total Jobs"
              value={jobs.length}
              icon={<Briefcase size={24} />}
            />
            <StatCard
              title="Active Jobs"
              value={activeJobs}
              icon={<TrendingUp size={24} />}
            />
            <StatCard
              title="Applicants"
              value={totalApplicants}
              icon={<Users size={24} />}
            />
            <StatCard
              title="Skills Used"
              value={totalSkills}
              icon={<BadgeCheck size={24} />}
            />
            <StatCard
              title="Perks Added"
              value={totalPerks}
              icon={<Settings size={24} />}
            />
          </motion.div>
        )}

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.05 }}
          className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4"
        >
          <QuickActionCard
            title="Post a New Job"
            subtitle="Create and publish a new opening for candidates"
            icon={<PlusCircle size={26} />}
            onClick={() => navigate("/post-job")}
          />

          <QuickActionCard
            title="Manage Posted Jobs"
            subtitle="Edit, review, and maintain your job postings"
            icon={<Settings size={26} />}
            onClick={() => navigate("/manage-jobs")}
          />

          <QuickActionCard
            title="Subscription Plans"
            subtitle="View recruiter plans and posting packages"
            icon={<Crown size={26} />}
            onClick={() => navigate("/recruiter/subscriptions")}
          />

          <QuickActionCard
            title="Billing & Payments"
            subtitle="Check subscription invoices and payment history"
            icon={<CreditCard size={26} />}
            onClick={() => navigate("/recruiter/billing")}
          />
        </motion.div>

        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          className="mb-8 grid grid-cols-1 gap-4 lg:grid-cols-3"
        >
          <ActionBanner
            title="Premium Recruiter Tools"
            text="Upgrade your hiring visibility and unlock premium features for better reach."
            icon={<Sparkles size={22} />}
            buttonText="Explore Plans"
            onClick={() => navigate("/recruiter/subscriptions")}
            tone="cyan"
          />

          <ActionBanner
            title="Track Billing Details"
            text="Review subscription status, plan validity, and all recent payment activity."
            icon={<CreditCard size={22} />}
            buttonText="Open Billing"
            onClick={() => navigate("/recruiter/billing")}
            tone="slate"
          />

          <ActionBanner
            title="Keep Profile Updated"
            text="Maintain recruiter and company details to build better candidate trust."
            icon={<UserCircle2 size={22} />}
            buttonText="Edit Profile"
            onClick={() => navigate("/recruiter/profile")}
            tone="emerald"
          />
        </motion.div>

        {loading ? (
          <div className="flex items-center justify-center py-24">
            <div className="rounded-2xl border border-line/65 bg-raised/65 px-8 py-6 text-lg shadow-lg shadow-black/12 backdrop-blur-xl">
              Loading dashboard...
            </div>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.15 }}
            className="portal-card rounded-2xl border border-line/65 bg-raised/65 p-6 shadow-lg shadow-black/12 backdrop-blur-2xl md:p-8"
          >
            <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="text-2xl font-bold">Recent Posted Jobs</h2>
                <p className="mt-1 text-secondary">
                  A quick overview of your currently posted job openings.
                </p>
              </div>

              <button
                onClick={() => navigate("/manage-jobs")}
                className="rounded-2xl border border-line/65 bg-raised/65 px-5 py-3 font-medium transition hover:bg-fg/10"
              >
                View All Jobs
              </button>
            </div>

            {jobs.length === 0 ? (
              <div className="py-16 text-center">
                <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-brand-500/15">
                  <Briefcase className="text-accent" size={34} />
                </div>

                <h3 className="text-2xl font-bold">No Jobs Posted Yet</h3>
                <p className="mt-3 text-muted">
                  Start hiring by posting your first job opening.
                </p>

                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <button
                    onClick={() => navigate("/post-job")}
                    className="rounded-2xl bg-brand-400 px-6 py-3 font-semibold text-on-bright transition hover:bg-brand-300"
                  >
                    Post Your First Job
                  </button>

                  <button
                    onClick={() => navigate("/recruiter/subscriptions")}
                    className="rounded-2xl border border-yellow-400/20 bg-yellow-400/10 px-6 py-3 font-semibold text-caution transition hover:bg-yellow-400/15"
                  >
                    View Plans
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                {jobs.map((job, index) => (
                  <motion.div
                    key={job._id || index}
                    initial={{ opacity: 0, y: 22 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, delay: index * 0.05 }}
                    whileHover={{ y: -4 }}
                    className="overflow-hidden rounded-2xl border border-line/65 bg-linear-to-br from-raised to-raised shadow-xl transition hover:border-brand-400/30"
                  >
                    <div className="p-6">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h3 className="text-xl font-bold text-fg">
                            {job.title || "Untitled Job"}
                          </h3>
                          <p className="mt-1 text-muted">
                            {job.companyName ||
                              job.consultancyName ||
                              recruiter?.companyName ||
                              "Company"}
                          </p>
                        </div>

                        <button
                          onClick={() => navigate(`/applicants/${job._id}`)}
                          className="inline-flex items-center gap-2 rounded-xl bg-brand-500/15 px-4 py-2 text-sm font-medium text-accent transition hover:bg-brand-500/25"
                        >
                          <Eye size={16} />
                          Applicants
                        </button>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-2">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            String(job.status || "").toLowerCase() === "active"
                              ? "bg-emerald-500/15 text-positive"
                              : "bg-slate-500/15 text-secondary"
                          }`}
                        >
                          {job.status || "active"}
                        </span>

                        {job.isBoosted ? (
                          <span className="rounded-full bg-amber-500/15 px-3 py-1 text-xs font-semibold text-caution">
                            {job.featuredTag || "Boosted"}
                          </span>
                        ) : null}
                      </div>

                      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <MiniInfo
                          icon={<MapPin size={16} />}
                          label="Location"
                          value={job.location || "Not specified"}
                        />

                        <MiniInfo
                          icon={<Users size={16} />}
                          label="Experience"
                          value={`${job.minExp || 0} - ${job.maxExp || 0} yrs`}
                        />

                        <MiniInfo
                          icon={<IndianRupee size={16} />}
                          label="Salary"
                          value={`₹${job.minSalary || 0} - ${job.maxSalary || 0} LPA`}
                        />

                        <MiniInfo
                          icon={<Building2 size={16} />}
                          label="Work Mode"
                          value={job.workMode || "Not specified"}
                        />
                      </div>

                      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <MiniInfo
                          icon={<Clock3 size={16} />}
                          label="Department"
                          value={job.department || "Not specified"}
                        />

                        <MiniInfo
                          icon={<BadgeCheck size={16} />}
                          label="Role Category"
                          value={job.roleCategory || "Not specified"}
                        />
                      </div>

                      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <MiniInfo
                          icon={<FileText size={16} />}
                          label="Education"
                          value={job.education || "Not specified"}
                        />

                        <MiniInfo
                          icon={<Users size={16} />}
                          label="Applicants"
                          value={String(
                            Array.isArray(job.applicants)
                              ? job.applicants.length
                              : typeof job.applicants === "number"
                              ? job.applicants
                              : 0
                          )}
                        />
                      </div>

                      <div className="mt-5">
                        <p className="mb-2 text-sm font-semibold text-accent">
                          Skills
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {job.skills?.length > 0 ? (
                            job.skills.slice(0, 6).map((skill, idx) => (
                              <span
                                key={idx}
                                className="rounded-full bg-brand-400 px-3 py-1 text-sm font-medium text-on-bright"
                              >
                                {skill}
                              </span>
                            ))
                          ) : (
                            <span className="text-sm text-muted">
                              No skills added
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="mt-4">
                        <p className="mb-2 text-sm font-semibold text-positive">
                          Perks & Benefits
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {job.perks?.length > 0 ? (
                            job.perks.slice(0, 5).map((perk, idx) => (
                              <span
                                key={idx}
                                className="rounded-full bg-emerald-400 px-3 py-1 text-sm font-medium text-on-bright"
                              >
                                {perk}
                              </span>
                            ))
                          ) : (
                            <span className="text-sm text-muted">
                              No perks added
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="mt-5 border-t border-line/65 pt-4">
                        <div className="flex flex-wrap gap-3">
                          <button
                            onClick={() => navigate(`/applicants/${job._id}`)}
                            className="rounded-xl border border-brand-400/20 bg-brand-500/10 px-4 py-2 text-sm font-medium text-accent transition hover:bg-brand-500/20"
                          >
                            View Applicants
                          </button>

                          <button
                            onClick={() => navigate(`/manage-jobs`)}
                            className="rounded-xl border border-line/65 bg-raised/65 px-4 py-2 text-sm font-medium text-secondary transition hover:bg-fg/10"
                          >
                            Manage Job
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="h-1 bg-linear-to-r from-brand-400 via-brand-400 to-teal-400" />
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
};

const QuickActionCard = ({ title, subtitle, icon, onClick }) => {
  return (
    <motion.button
      whileHover={{ y: -4, scale: 1.01 }}
      onClick={onClick}
      className="portal-card rounded-2xl border border-line/65 bg-raised/65 p-6 text-left shadow-lg shadow-black/12 backdrop-blur-2xl transition hover:border-brand-400/40"
    >
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-500/15 text-accent">
        {icon}
      </div>
      <h3 className="text-xl font-bold text-fg">{title}</h3>
      <p className="mt-2 text-sm text-muted">{subtitle}</p>
    </motion.button>
  );
};

const StatCard = ({ title, value, icon, small = false }) => {
  return (
    <div className="portal-card rounded-2xl border border-line/65 bg-raised/65 p-5 shadow-lg shadow-black/12 backdrop-blur-2xl">
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm text-muted">{title}</p>
          <h3
            className={`${small ? "text-lg" : "text-3xl"} mt-2 truncate font-bold text-white`}
          >
            {value}
          </h3>
        </div>

        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-brand-500/15 text-accent">
          {icon}
        </div>
      </div>
    </div>
  );
};

const MiniInfo = ({ icon, label, value }) => {
  return (
    <div className="portal-card rounded-2xl border border-line/65 bg-raised/65 p-3">
      <div className="mb-1 flex items-center gap-2 text-accent">
        {icon}
        <span className="text-sm font-medium">{label}</span>
      </div>
      <p className="text-sm text-secondary">{value}</p>
    </div>
  );
};

const DetailCard = ({ icon, label, value }) => {
  return (
    <div className="portal-card rounded-2xl border border-line/65 bg-raised p-4">
      <div className="mb-2 flex items-center gap-2 text-accent">
        {icon}
        <span className="text-sm font-medium">{label}</span>
      </div>
      <p className="wrap-break-word text-sm leading-6 text-secondary">{value}</p>
    </div>
  );
};

const ActionBanner = ({ title, text, icon, buttonText, onClick, tone }) => {
  const toneClass =
    tone === "cyan"
      ? "from-brand-500/12 to-brand-500/8 border-brand-400/20"
      : tone === "emerald"
      ? "from-emerald-500/12 to-teal-500/8 border-emerald-400/20"
      : "from-fg/8 to-fg/4 border-line/65";

  return (
    <div
      className={`rounded-2xl border bg-linear-to-br ${toneClass} p-6 shadow-xl`}
    >
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-fg/10 text-accent">
        {icon}
      </div>
      <h3 className="text-lg font-bold text-fg">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-secondary">{text}</p>
      <button
        onClick={onClick}
        className="mt-5 inline-flex items-center gap-2 rounded-2xl border border-line/65 bg-raised/65 px-4 py-2 text-sm font-medium transition hover:bg-fg/10"
      >
        {buttonText}
        <ArrowRight size={16} />
      </button>
    </div>
  );
};

export default RecruiterDashboard;
