/* eslint-disable no-unused-vars */
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  CalendarDays,
  Eye,
  Settings,
  Video,
  Users,
  CheckCircle2,
  TimerReset,
  Search,
  PlusCircle,
} from "lucide-react";
import RecruiterHeader from "./RecruiterHeader";

import { BASE_URL } from "../utils/apiPaths";

const getToken = () =>
  localStorage.getItem("recruiterToken") ||
  localStorage.getItem("token") ||
  localStorage.getItem("userToken") ||
  "";

const normalizeInterviews = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.interviews)) return data.interviews;
  if (Array.isArray(data?.data)) return data.data;
  return [];
};

const safeLower = (value) => String(value || "").trim().toLowerCase();

const formatInterviewDateTime = (date, time) => {
  if (!date && !time) return "Not scheduled";

  try {
    const raw = time ? `${date}T${time}` : date;
    const parsed = new Date(raw);

    if (Number.isNaN(parsed.getTime())) {
      return `${date || ""} ${time || ""}`.trim() || "Not scheduled";
    }

    return parsed.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return `${date || ""} ${time || ""}`.trim() || "Not scheduled";
  }
};

const getInterviewStatusClass = (status) => {
  const value = safeLower(status);

  if (["scheduled", "upcoming"].includes(value)) {
    return "bg-brand-500/15 text-accent border border-brand-500/20";
  }
  if (["completed", "selected", "done"].includes(value)) {
    return "bg-emerald-500/15 text-positive border border-emerald-500/20";
  }
  if (["cancelled", "rejected"].includes(value)) {
    return "bg-red-500/15 text-danger border border-red-500/20";
  }
  if (["rescheduled"].includes(value)) {
    return "bg-amber-500/15 text-caution border border-amber-500/20";
  }

  return "bg-slate-500/15 text-secondary border border-slate-500/20";
};

const InterviewList = () => {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [interviews, setInterviews] = useState([]);
  const [search, setSearch] = useState("");

  const fetchJson = async (url, options = {}) => {
    const res = await fetch(url, options);
    const contentType = res.headers.get("content-type") || "";
    let data = null;

    if (contentType.includes("application/json")) {
      data = await res.json();
    } else {
      const text = await res.text();
      throw new Error(text || `Request failed with status ${res.status}`);
    }

    if (!res.ok) {
      throw new Error(data?.message || `Request failed with status ${res.status}`);
    }

    return data;
  };

  useEffect(() => {
    const loadInterviews = async () => {
      try {
        const token = getToken();

        if (!token) {
          navigate("/recruiter/login");
          return;
        }

        const data = await fetchJson(`${BASE_URL}/api/interviews/recruiter`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setInterviews(normalizeInterviews(data));
      } catch (error) {
        console.error("Interview list error:", error);
        alert(error.message || "Failed to load interviews");
      } finally {
        setLoading(false);
      }
    };

    loadInterviews();
  }, [navigate]);

  const filteredInterviews = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return interviews;

    return interviews.filter((item) => {
      const candidateName = String(
        item?.candidateName ||
          item?.applicantName ||
          item?.userName ||
          item?.candidate?.fullName ||
          item?.candidate?.name ||
          ""
      ).toLowerCase();

      const jobTitle = String(item?.jobTitle || item?.job?.title || "").toLowerCase();
      const mode = String(item?.mode || item?.interviewMode || "").toLowerCase();
      const round = String(item?.round || item?.roundName || "").toLowerCase();
      const status = String(item?.status || "").toLowerCase();

      return (
        candidateName.includes(query) ||
        jobTitle.includes(query) ||
        mode.includes(query) ||
        round.includes(query) ||
        status.includes(query)
      );
    });
  }, [interviews, search]);

  const totalInterviews = interviews.length;
  const scheduledCount = interviews.filter((item) =>
    ["scheduled", "upcoming", "rescheduled"].includes(safeLower(item?.status))
  ).length;
  const completedCount = interviews.filter((item) =>
    ["completed", "selected", "done"].includes(safeLower(item?.status))
  ).length;

  if (loading) {
    return (
      <div className="portal-page flex min-h-screen items-center justify-center bg-panel text-fg">
        <div className="rounded-2xl border border-line/65 bg-raised/65 px-8 py-6">
          Loading interviews...
        </div>
      </div>
    );
  }

  return (
    <div className="portal-page min-h-screen bg-panel text-fg">
      <RecruiterHeader active="interviews" subtitle="Interview List" />

      <div className="mx-auto max-w-7xl px-4 py-8 md:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          className="portal-card mb-8 rounded-2xl border border-line/65 bg-linear-to-r from-raised via-raised to-raised p-6 shadow-lg shadow-black/12"
        >
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-brand-500/20 bg-brand-500/10 px-3 py-1 text-xs font-medium text-accent">
                <CalendarDays size={13} />
                Interview Management
              </div>
              <h1 className="mt-3 text-3xl font-bold">All Interviews</h1>
              <p className="mt-2 text-secondary">
                View, search, and manage all candidate interviews.
              </p>
            </div>

            <button
              onClick={() => navigate("/recruiter/schedule-interview")}
              className="inline-flex items-center gap-2 rounded-2xl bg-emerald-500 px-5 py-3 font-semibold text-on-bright transition hover:bg-emerald-400"
            >
              <PlusCircle size={18} />
              Schedule Interview
            </button>
          </div>
        </motion.div>

        <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-3">
          <StatCard
            title="Total Interviews"
            value={totalInterviews}
            icon={<CalendarDays size={22} />}
          />
          <StatCard
            title="Scheduled"
            value={scheduledCount}
            icon={<TimerReset size={22} />}
          />
          <StatCard
            title="Completed"
            value={completedCount}
            icon={<CheckCircle2 size={22} />}
          />
        </div>

        <div className="portal-card mb-6 rounded-2xl border border-line/65 bg-raised/65 p-5 shadow-xl">
          <div className="flex items-center gap-3 rounded-2xl border border-line/65 bg-raised px-4 py-3">
            <Search size={18} className="text-accent" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by candidate, job title, round, mode, or status"
              className="w-full bg-transparent text-fg outline-none placeholder:text-muted"
            />
          </div>
        </div>

        {filteredInterviews.length === 0 ? (
          <div className="rounded-2xl border border-line/65 bg-raised/65 p-10 text-center shadow-xl">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-brand-500/10">
              <CalendarDays className="text-accent" size={30} />
            </div>
            <h2 className="text-2xl font-bold">No Interviews Found</h2>
            <p className="mt-2 text-muted">
              Schedule interviews to see them here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {filteredInterviews.map((interview, index) => (
              <motion.div
                key={interview?._id || index}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.04 }}
                className="portal-card rounded-2xl border border-line/65 bg-raised/65 p-6 shadow-lg shadow-black/12"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-bold text-fg">
                      {interview?.candidateName ||
                        interview?.applicantName ||
                        interview?.userName ||
                        interview?.candidate?.fullName ||
                        interview?.candidate?.name ||
                        "Candidate"}
                    </h2>
                    <p className="mt-1 text-sm text-muted">
                      {interview?.jobTitle || interview?.job?.title || "Job Role"}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${getInterviewStatusClass(
                      interview?.status
                    )}`}
                  >
                    {interview?.status || "Scheduled"}
                  </span>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <MiniInfo
                    icon={<CalendarDays size={16} />}
                    label="Date & Time"
                    value={formatInterviewDateTime(
                      interview?.date || interview?.interviewDate,
                      interview?.time || interview?.interviewTime
                    )}
                  />
                  <MiniInfo
                    icon={<Video size={16} />}
                    label="Mode"
                    value={interview?.mode || interview?.interviewMode || "N/A"}
                  />
                  <MiniInfo
                    icon={<Users size={16} />}
                    label="Round"
                    value={interview?.round || interview?.roundName || "General"}
                  />
                  <MiniInfo
                    icon={<Users size={16} />}
                    label="Candidate Email"
                    value={interview?.candidateEmail || "N/A"}
                  />
                </div>

                <div className="mt-5 flex flex-wrap gap-3">
                  <button
                    onClick={() => navigate(`/recruiter/interviews/${interview?._id}`)}
                    className="inline-flex items-center gap-2 rounded-xl border border-brand-500/20 bg-brand-500/10 px-4 py-2 text-sm font-medium text-accent transition hover:bg-brand-500/20"
                  >
                    <Eye size={16} />
                    View
                  </button>

                  <button
                    onClick={() =>
                      navigate(`/recruiter/interviews/edit/${interview?._id}`)
                    }
                    className="inline-flex items-center gap-2 rounded-xl border border-line/65 bg-raised/65 px-4 py-2 text-sm font-medium transition hover:bg-fg/10"
                  >
                    <Settings size={16} />
                    Edit
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon }) => {
  return (
    <div className="portal-card rounded-2xl border border-line/65 bg-raised/65 p-6 shadow-xl">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm text-muted">{title}</p>
          <h3 className="mt-2 text-2xl font-bold text-fg">{value}</h3>
        </div>
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-500/15 text-accent">
          {icon}
        </div>
      </div>
    </div>
  );
};

const MiniInfo = ({ icon, label, value }) => {
  return (
    <div className="portal-card rounded-2xl border border-line/65 bg-raised p-3">
      <div className="mb-1 flex items-center gap-2 text-accent">
        {icon}
        <span className="text-sm font-medium">{label}</span>
      </div>
      <p className="text-sm text-secondary wrap-break-word">{value}</p>
    </div>
  );
};

export default InterviewList;
