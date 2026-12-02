/* eslint-disable no-unused-vars */
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  Video,
  Users,
  Mail,
  Phone,
  Building2,
  FileText,
  BadgeCheck,
  Settings,
} from "lucide-react";
import RecruiterHeader from "./RecruiterHeader";

import { BASE_URL } from "../utils/apiPaths";

const getToken = () =>
  localStorage.getItem("recruiterToken") ||
  localStorage.getItem("token") ||
  localStorage.getItem("userToken") ||
  "";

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

const InterviewDetails = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  const [loading, setLoading] = useState(true);
  const [interview, setInterview] = useState(null);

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
    const loadInterview = async () => {
      try {
        const token = getToken();

        if (!token) {
          navigate("/recruiter/login");
          return;
        }

        const data = await fetchJson(`${BASE_URL}/api/interviews/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setInterview(data?.interview || data?.data || data || null);
      } catch (error) {
        console.error("Interview details error:", error);
        alert(error.message || "Failed to load interview");
      } finally {
        setLoading(false);
      }
    };

    loadInterview();
  }, [id, navigate]);

  if (loading) {
    return (
      <div className="portal-page flex min-h-screen items-center justify-center bg-panel text-fg">
        <div className="rounded-2xl border border-line/65 bg-raised/65 px-8 py-6">
          Loading interview details...
        </div>
      </div>
    );
  }

  if (!interview) {
    return (
      <div className="portal-page flex min-h-screen items-center justify-center bg-panel text-fg">
        <div className="rounded-2xl border border-line/65 bg-raised/65 px-8 py-6">
          Interview not found
        </div>
      </div>
    );
  }

  return (
    <div className="portal-page min-h-screen bg-panel text-fg">
      <RecruiterHeader active="interviews" subtitle="Interview Details" />

      <div className="mx-auto max-w-5xl px-4 py-8 md:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          className="portal-card mb-8 rounded-2xl border border-line/65 bg-linear-to-r from-raised via-raised to-raised p-6 shadow-lg shadow-black/12"
        >
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-brand-500/20 bg-brand-500/10 px-3 py-1 text-xs font-medium text-accent">
                <CalendarDays size={13} />
                Interview Details
              </div>
              <h1 className="mt-3 text-3xl font-bold">
                {interview?.candidateName ||
                  interview?.applicantName ||
                  interview?.userName ||
                  "Candidate Interview"}
              </h1>
              <p className="mt-2 text-secondary">
                {interview?.jobTitle || interview?.job?.title || "Job Role"}
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => navigate(`/recruiter/interviews/edit/${interview?._id}`)}
                className="inline-flex items-center gap-2 rounded-2xl border border-line/65 bg-raised/65 px-5 py-3 font-medium transition hover:bg-fg/10"
              >
                <Settings size={18} />
                Edit
              </button>

              <button
                onClick={() => navigate(-1)}
                className="inline-flex items-center gap-2 rounded-2xl border border-line/65 bg-raised/65 px-5 py-3 font-medium transition hover:bg-fg/10"
              >
                <ArrowLeft size={18} />
                Back
              </button>
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <SectionCard title="Candidate Information" icon={<Users size={18} />}>
            <InfoRow label="Candidate Name" value={interview?.candidateName || interview?.applicantName || "N/A"} />
            <InfoRow label="Email" value={interview?.candidateEmail || "N/A"} />
            <InfoRow label="Phone" value={interview?.candidatePhone || "N/A"} />
          </SectionCard>

          <SectionCard title="Interview Information" icon={<CalendarDays size={18} />}>
            <InfoRow
              label="Interview Date & Time"
              value={formatInterviewDateTime(
                interview?.date || interview?.interviewDate,
                interview?.time || interview?.interviewTime
              )}
            />
            <InfoRow label="Mode" value={interview?.mode || interview?.interviewMode || "N/A"} />
            <InfoRow label="Round" value={interview?.round || interview?.roundName || "General"} />
            <InfoRow label="Status" value={interview?.status || "Scheduled"} />
          </SectionCard>

          <SectionCard title="Job Information" icon={<Building2 size={18} />}>
            <InfoRow label="Job Title" value={interview?.jobTitle || interview?.job?.title || "N/A"} />
            <InfoRow label="Job ID" value={interview?.jobId || interview?.job?._id || "N/A"} />
          </SectionCard>

          <SectionCard title="Meeting / Venue" icon={<Video size={18} />}>
            <InfoRow label="Meeting Link" value={interview?.meetingLink || "N/A"} />
            <InfoRow label="Location" value={interview?.location || "N/A"} />
          </SectionCard>
        </div>

        <div className="mt-6">
          <SectionCard title="Notes" icon={<FileText size={18} />}>
            <p className="text-sm leading-7 text-secondary">
              {interview?.notes || "No notes added."}
            </p>
          </SectionCard>
        </div>
      </div>
    </div>
  );
};

const SectionCard = ({ title, icon, children }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      className="portal-card rounded-2xl border border-line/65 bg-raised/65 p-6 shadow-lg shadow-black/12"
    >
      <div className="mb-4 flex items-center gap-2 text-accent">
        {icon}
        <h2 className="text-lg font-bold text-fg">{title}</h2>
      </div>
      <div className="space-y-3">{children}</div>
    </motion.div>
  );
};

const InfoRow = ({ label, value }) => {
  return (
    <div className="portal-card rounded-2xl border border-line/65 bg-raised p-4">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-1 wrap-break-word text-sm font-medium text-fg">{value}</p>
    </div>
  );
};

export default InterviewDetails;
