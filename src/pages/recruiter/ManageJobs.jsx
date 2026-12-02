/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable no-unused-vars */
import React, { useState, useEffect, useMemo, useRef } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaEdit,
  FaTrash,
  FaInfoCircle,
  FaBriefcase,
  FaMapMarkerAlt,
  FaMoneyBillWave,
  FaClock,
  FaBuilding,
  FaUsers,
} from "react-icons/fa";
import {
  Settings,
  Crown,
  CalendarDays,
  Briefcase,
  MapPin,
  IndianRupee,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import RecruiterHeader from "./RecruiterHeader";

import { BASE_URL } from "../utils/apiPaths";

const ManageJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [recruiter, setRecruiter] = useState(null);

  const navigate = useNavigate();
  const hasFetchedRef = useRef(false);

  const getToken = () =>
    localStorage.getItem("recruiterToken") ||
    localStorage.getItem("token") ||
    localStorage.getItem("userToken");

  const getAuthHeaders = () => {
    const token = getToken();
    return {
      Authorization: `Bearer ${token}`,
    };
  };

  const handleUnauthorized = () => {
    localStorage.removeItem("recruiterToken");
    localStorage.removeItem("token");
    localStorage.removeItem("userToken");
    localStorage.removeItem("user");
    localStorage.removeItem("recruiter");
    navigate("/recruiter/login");
  };

  const fetchRecruiterProfile = async () => {
    try {
      const token = getToken();

      if (!token) {
        handleUnauthorized();
        return;
      }

      const response = await axios.get(`${BASE_URL}/api/recruiter/profile`, {
        headers: getAuthHeaders(),
      });

      const recruiterData = response.data?.recruiter || response.data || null;
      setRecruiter(recruiterData);
      localStorage.setItem("recruiter", JSON.stringify(recruiterData || {}));
    } catch (error) {
      console.error("Recruiter Profile Fetch Error:", error);
    }
  };

  const fetchJobs = async () => {
    try {
      const token = getToken();

      if (!token) {
        handleUnauthorized();
        return;
      }

      setLoading(true);
      setErrorMessage("");

      const response = await axios.get(`${BASE_URL}/api/jobs/my/jobs`, {
        headers: getAuthHeaders(),
      });

      const jobsData = Array.isArray(response.data)
        ? response.data
        : Array.isArray(response.data?.jobs)
        ? response.data.jobs
        : [];

      setJobs(jobsData);
    } catch (error) {
      console.error("Fetch Jobs Error:", error);

      const status = error?.response?.status;
      const message =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to fetch jobs";

      if (status === 401) {
        handleUnauthorized();
        return;
      }

      setErrorMessage(message);
      setJobs([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (hasFetchedRef.current) return;
    hasFetchedRef.current = true;

    fetchRecruiterProfile();
    fetchJobs();
  }, []);

  const handleDelete = async (id) => {
    try {
      const token = getToken();

      if (!token) {
        handleUnauthorized();
        return;
      }

      if (!window.confirm("Are you sure you want to delete this job?")) return;

      setDeletingId(id);

      await axios.delete(`${BASE_URL}/api/jobs/${id}`, {
        headers: getAuthHeaders(),
      });

      setJobs((prev) => prev.filter((job) => job._id !== id));

      if (selectedJob?._id === id) {
        setSelectedJob(null);
      }
    } catch (error) {
      console.error("Delete Error:", error);

      const status = error?.response?.status;
      const message =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to delete job";

      if (status === 401) {
        handleUnauthorized();
        return;
      }

      alert(message);
    } finally {
      setDeletingId(null);
    }
  };

  const stats = useMemo(() => {
    const totalJobs = jobs.length;
    const totalSkills = jobs.reduce(
      (sum, job) => sum + (job.skills?.length || 0),
      0
    );
    const totalPerks = jobs.reduce(
      (sum, job) => sum + (job.perks?.length || 0),
      0
    );
    const totalApplicants = jobs.reduce((sum, job) => {
      if (Array.isArray(job.applicants)) return sum + job.applicants.length;
      if (typeof job.applicants === "number") return sum + job.applicants;
      return sum;
    }, 0);

    return { totalJobs, totalSkills, totalPerks, totalApplicants };
  }, [jobs]);

  const formatSalary = (min, max) => {
    if (min == null && max == null) return "Not disclosed";
    return `₹${min ?? 0} - ₹${max ?? 0} LPA`;
  };

  const formatExperience = (min, max) => {
    return `${min ?? 0} - ${max ?? 0} yrs`;
  };

  const formatDate = (date) => {
    if (!date) return "-";
    const parsed = new Date(date);
    if (Number.isNaN(parsed.getTime())) return "-";
    return parsed.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="portal-page min-h-screen bg-panel text-fg">
      <RecruiterHeader
        active="manage-jobs"
        subtitle="Manage Jobs"
        rightAction={
          <button
            onClick={() => navigate("/post-job")}
            className="inline-flex items-center gap-2 rounded-2xl  px-5 py-3 font-semibold text-fg transition hover:bg-brand-400"
          >
            <Crown size={18} />
            Post New Job
          </button>
        }
      />

      <div className="mx-auto max-w-7xl px-4 py-8 md:px-8">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="portal-card mb-8 rounded-2xl border border-line/65 bg-linear-to-r from-raised via-raised to-raised p-6 shadow-lg shadow-black/12"
        >
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-brand-500/20 bg-brand-500/10 px-3 py-1 text-xs font-medium text-accent">
                <Settings size={13} />
                Jobs Management Panel
              </div>

              <h2 className="text-2xl font-bold md:text-3xl">
                Manage Your Posted Jobs
              </h2>
              <p className="mt-2 max-w-2xl text-secondary">
                View, edit, update, and remove jobs posted by your company from
                one professional workspace.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => navigate("/recruiter/dashboard")}
                className="rounded-2xl border border-line/65 bg-raised/65 px-5 py-3 font-medium transition hover:bg-fg/10"
              >
                Recruiter Dashboard
              </button>
            </div>
          </div>
        </motion.div>

        {!loading && !errorMessage && (
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
          >
            <StatCard
              title="Total Jobs"
              value={stats.totalJobs}
              icon={<FaBriefcase />}
            />
            <StatCard
              title="Applicants"
              value={stats.totalApplicants}
              icon={<FaUsers />}
            />
            <StatCard
              title="Skills Tagged"
              value={stats.totalSkills}
              icon={<FaInfoCircle />}
            />
            <StatCard
              title="Perks Added"
              value={stats.totalPerks}
              icon={<FaMoneyBillWave />}
            />
          </motion.div>
        )}

        {loading && (
          <div className="flex items-center justify-center py-24">
            <div className="rounded-2xl border border-line/65 bg-raised/65 px-8 py-6 text-lg shadow-lg shadow-black/12 backdrop-blur-xl">
              Loading jobs...
            </div>
          </div>
        )}

        {!loading && !errorMessage && jobs.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid grid-cols-1 gap-6 lg:grid-cols-2"
          >
            <AnimatePresence>
              {jobs.map((job, index) => (
                <motion.div
                  key={job._id}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 16 }}
                  transition={{ duration: 0.35, delay: index * 0.04 }}
                  whileHover={{ y: -4 }}
                  className="relative overflow-hidden rounded-2xl border border-line/65 bg-linear-to-br from-raised to-raised shadow-lg shadow-black/12"
                >
                  <div className="p-6 md:p-7">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h2 className="text-2xl font-bold text-fg">
                          {job.title || "Untitled Job"}
                        </h2>

                        <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-secondary">
                          <span className="inline-flex items-center gap-2">
                            <FaBuilding className="text-accent" />
                            {job.companyName ||
                              job.consultancyName ||
                              "Company"}
                          </span>

                          <span className="inline-flex items-center gap-2">
                            <FaMapMarkerAlt className="text-accent" />
                            {job.location || "Location not specified"}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <ActionButton
                          title="View Details"
                          color="blue"
                          onClick={() => setSelectedJob(job)}
                          icon={<FaInfoCircle />}
                        />

                        <ActionButton
                          title="Edit Job"
                          color="green"
                          onClick={() => navigate(`/edit-job/${job._id}`)}
                          icon={<FaEdit />}
                        />

                        <ActionButton
                          title="Delete Job"
                          color="red"
                          onClick={() => handleDelete(job._id)}
                          icon={<FaTrash />}
                          disabled={deletingId === job._id}
                        />
                      </div>
                    </div>

                    <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <InfoMiniCard
                        icon={<FaClock />}
                        label="Experience"
                        value={formatExperience(job.minExp, job.maxExp)}
                      />

                      <InfoMiniCard
                        icon={<FaMoneyBillWave />}
                        label="Salary"
                        value={formatSalary(job.minSalary, job.maxSalary)}
                      />
                    </div>

                    <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <DetailRow label="Work Mode" value={job.workMode || "-"} />
                      <DetailRow label="Department" value={job.department || "-"} />
                      <DetailRow label="Industry" value={job.industry || "-"} />
                      <DetailRow label="Education" value={job.education || "-"} />
                    </div>

                    <div className="portal-card mt-5 rounded-2xl border border-line/65 bg-raised/65 p-4">
                      <p className="mb-2 text-sm font-semibold text-accent">
                        Job Description
                      </p>
                      <p className="line-clamp-3 text-sm leading-6 text-secondary">
                        {stripHtml(job.jobDescription) ||
                          "No description available."}
                      </p>
                    </div>

                    <div className="mt-5">
                      <p className="mb-2 text-sm font-semibold text-accent">
                        Skills
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {job.skills?.length > 0 ? (
                          job.skills.map((skill, idx) => (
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
                          job.perks.map((perk, idx) => (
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
                  </div>

                  <div className="h-1 bg-linear-to-r from-brand-400 to-teal-400" />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}

        {!loading && !errorMessage && jobs.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            className="mx-auto max-w-2xl rounded-2xl border border-line/65 bg-raised/65 p-10 text-center shadow-lg shadow-black/12 backdrop-blur-2xl"
          >
            <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-brand-500/20">
              <FaBriefcase className="text-3xl text-accent" />
            </div>

            <h2 className="text-2xl font-bold">No Jobs Posted Yet</h2>
            <p className="mt-3 text-secondary">
              Start hiring by posting your first job opening.
            </p>

            <button
              onClick={() => navigate("/post-job")}
              className="mt-6 rounded-2xl bg-brand-400 px-6 py-3 font-semibold text-on-bright transition hover:bg-brand-300"
            >
              Post Your First Job
            </button>
          </motion.div>
        )}
      </div>

      <AnimatePresence>
        {selectedJob && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedJob(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0, y: 24 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.92, opacity: 0, y: 24 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[92vh] w-full max-w-5xl overflow-hidden rounded-2xl border border-line/65 bg-panel/95 text-fg shadow-[0_20px_80px_rgba(0,0,0,0.55)]"
            >
              <div className="sticky top-0 z-10 border-b border-line/65 bg-panel/95 backdrop-blur-md">
                <div className="flex items-start justify-between gap-4 p-6">
                  <div className="min-w-0">
                    <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-brand-500/20 bg-brand-500/10 px-3 py-1 text-xs font-medium text-accent">
                      Job Details
                    </div>

                    <h2 className="text-2xl font-bold leading-tight md:text-3xl">
                      {selectedJob.title || "Job Details"}
                    </h2>

                    <p className="mt-2 text-secondary">
                      {selectedJob.companyName ||
                        selectedJob.consultancyName ||
                        "Company"}
                    </p>
                  </div>

                  <button
                    onClick={() => setSelectedJob(null)}
                    className="inline-flex items-center gap-2 rounded-xl bg-fg/10 px-4 py-2 text-sm font-medium transition hover:bg-fg/20"
                  >
                    Close
                  </button>
                </div>
              </div>

              <div className="max-h-[calc(92vh-96px)] overflow-y-auto p-6 md:p-7">
                <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  <SummaryTile
                    icon={<MapPin size={18} />}
                    label="Location"
                    value={selectedJob.location || "Not specified"}
                    color="cyan"
                  />

                  <SummaryTile
                    icon={<Briefcase size={18} />}
                    label="Experience"
                    value={formatExperience(selectedJob.minExp, selectedJob.maxExp)}
                    color="blue"
                  />

                  <SummaryTile
                    icon={<IndianRupee size={18} />}
                    label="Salary"
                    value={formatSalary(selectedJob.minSalary, selectedJob.maxSalary)}
                    color="emerald"
                  />

                  <SummaryTile
                    icon={<CalendarDays size={18} />}
                    label="Apply Before"
                    value={formatDate(selectedJob.applyBefore)}
                    color="purple"
                  />
                </div>

                <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-2">
                  <ModalInfo label="Work Mode" value={selectedJob.workMode} />
                  <ModalInfo label="Department" value={selectedJob.department} />
                  <ModalInfo label="Company Type" value={selectedJob.companyType} />
                  <ModalInfo label="Role Category" value={selectedJob.roleCategory} />
                  <ModalInfo label="Industry" value={selectedJob.industry} />
                  <ModalInfo label="Education" value={selectedJob.education} />
                  <ModalInfo label="Contact Email" value={selectedJob.contactEmail} />
                  <ModalInfo label="Hiring For" value={selectedJob.hiringFor} />
                </div>

                <SectionBlock
                  title="Skills"
                  subtitle="Core technologies and capabilities expected for this role."
                >
                  <div className="flex flex-wrap gap-2">
                    {selectedJob.skills?.length > 0 ? (
                      selectedJob.skills.map((skill, idx) => (
                        <span
                          key={idx}
                          className="rounded-full bg-brand-400 px-3 py-1.5 text-sm font-medium text-on-bright"
                        >
                          {skill}
                        </span>
                      ))
                    ) : (
                      <p className="text-muted">No skills added</p>
                    )}
                  </div>
                </SectionBlock>

                <SectionBlock
                  title="Perks & Benefits"
                  subtitle="Benefits and advantages offered with this job."
                >
                  <div className="flex flex-wrap gap-2">
                    {selectedJob.perks?.length > 0 ? (
                      selectedJob.perks.map((perk, idx) => (
                        <span
                          key={idx}
                          className="rounded-full bg-emerald-400 px-3 py-1.5 text-sm font-medium text-on-bright"
                        >
                          {perk}
                        </span>
                      ))
                    ) : (
                      <p className="text-muted">No perks added</p>
                    )}
                  </div>
                </SectionBlock>

                <SectionBlock
                  title="Responsibilities"
                  subtitle="Main responsibilities associated with this position."
                >
                  {selectedJob.responsibilities?.length > 0 ? (
                    <div className="space-y-3">
                      {selectedJob.responsibilities.map((item, idx) => (
                        <div
                          key={idx}
                          className="portal-card flex items-start gap-3 rounded-2xl border border-line/65 bg-raised/65 p-3"
                        >
                          <div className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-brand-400" />
                          <p className="leading-6 text-secondary">{item}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-muted">No responsibilities added</p>
                  )}
                </SectionBlock>

                <SectionBlock
                  title="Job Description"
                  subtitle="Detailed overview of the role, expectations, and qualifications."
                >
                  <div className="portal-card rounded-2xl border border-line/65 bg-raised/65 p-4 leading-7 text-secondary">
                    {selectedJob.jobDescription ? (
                      <div
                        className="prose prose-invert max-w-none prose-p:text-secondary prose-li:text-secondary prose-headings:text-fg"
                        dangerouslySetInnerHTML={{
                          __html: selectedJob.jobDescription,
                        }}
                      />
                    ) : (
                      <p>No description available</p>
                    )}
                  </div>
                </SectionBlock>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const StatCard = ({ title, value, icon }) => {
  return (
    <div className="portal-card rounded-2xl border border-line/65 bg-raised/65 p-5 shadow-lg shadow-black/12 backdrop-blur-2xl">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-muted">{title}</p>
          <h3 className="mt-2 text-3xl font-bold text-fg">{value}</h3>
        </div>
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-500/15 text-xl text-accent">
          {icon}
        </div>
      </div>
    </div>
  );
};

const ActionButton = ({ title, color, onClick, icon, disabled = false }) => {
  const colorMap = {
    blue: "bg-brand-500/15 text-accent hover:bg-brand-500/25",
    green: "bg-emerald-500/15 text-positive hover:bg-emerald-500/25",
    red: "bg-red-500/15 text-danger hover:bg-red-500/25",
  };

  return (
    <button
      onClick={onClick}
      title={title}
      disabled={disabled}
      className={`flex h-10 w-10 items-center justify-center rounded-xl transition ${
        colorMap[color]
      } ${disabled ? "cursor-not-allowed opacity-50" : ""}`}
    >
      {icon}
    </button>
  );
};

const InfoMiniCard = ({ icon, label, value }) => {
  return (
    <div className="portal-card rounded-2xl border border-line/65 bg-raised/65 p-4">
      <div className="flex items-center gap-3">
        <div className="text-accent">{icon}</div>
        <div>
          <p className="text-sm text-muted">{label}</p>
          <p className="font-semibold text-fg">{value}</p>
        </div>
      </div>
    </div>
  );
};

const DetailRow = ({ label, value }) => {
  return (
    <div className="portal-card flex items-center justify-between gap-4 rounded-xl border border-line/65 bg-raised/65 p-3">
      <span className="text-sm text-muted">{label}</span>
      <span className="text-right text-sm font-medium text-fg">
        {value || "-"}
      </span>
    </div>
  );
};

const SummaryTile = ({ icon, label, value, color = "cyan" }) => {
  const colorMap = {
    cyan: "bg-brand-500/15 text-accent",
    blue: "bg-brand-500/15 text-accent",
    emerald: "bg-emerald-500/15 text-positive",
    purple: "bg-purple-500/15 text-info",
  };

  return (
    <div className="portal-card rounded-2xl border border-line/65 bg-raised/65 p-4">
      <div
        className={`mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl ${colorMap[color]}`}
      >
        {icon}
      </div>
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-1 wrap-break-word text-sm font-semibold text-fg">
        {value || "-"}
      </p>
    </div>
  );
};

const ModalInfo = ({ label, value }) => {
  return (
    <div className="portal-card rounded-2xl border border-line/65 bg-raised/65 p-4">
      <p className="mb-1 text-sm text-muted">{label}</p>
      <p className="wrap-break-word font-medium text-fg">{value || "-"}</p>
    </div>
  );
};

const SectionBlock = ({ title, subtitle, children }) => {
  return (
    <div className="portal-card mt-6 rounded-2xl border border-line/65 bg-raised/70 p-5">
      <h3 className="text-lg font-semibold text-accent">{title}</h3>
      {subtitle && <p className="mb-4 mt-1 text-sm text-muted">{subtitle}</p>}
      {children}
    </div>
  );
};

const stripHtml = (html) => {
  if (!html) return "";
  return String(html).replace(/<[^>]+>/g, "");
};

export default ManageJobs;
