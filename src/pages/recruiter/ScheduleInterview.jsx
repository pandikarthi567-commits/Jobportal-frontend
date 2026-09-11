/* eslint-disable no-unused-vars */
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  Video,
  Building2,
  Users,
  Briefcase,
  Save,
  UserCircle2,
  Mail,
  Phone,
} from "lucide-react";
import RecruiterHeader from "./RecruiterHeader";

import { BASE_URL } from "../utils/apiPaths";

const getToken = () =>
  localStorage.getItem("recruiterToken") ||
  localStorage.getItem("token") ||
  localStorage.getItem("userToken") ||
  "";

const ScheduleInterview = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const jobId = searchParams.get("jobId") || "";
  const applicationId = searchParams.get("applicationId") || "";
  const applicantId = searchParams.get("applicantId") || "";

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);

  const [formData, setFormData] = useState({
    jobId: jobId || "",
    applicationId: applicationId || "",
    applicantId: applicantId || "",
    candidateName: "",
    candidateEmail: "",
    candidatePhone: "",
    jobTitle: "",
    date: "",
    time: "",
    mode: "Online",
    round: "HR Round",
    status: "Scheduled",
    meetingLink: "",
    location: "",
    notes: "",
  });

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
    const loadData = async () => {
      try {
        const token = getToken();

        if (!token) {
          navigate("/recruiter/login");
          return;
        }

        const headers = {
          Authorization: `Bearer ${token}`,
        };

        const [jobsRes, recruiterInterviewsRes] = await Promise.all([
          fetchJson(`${BASE_URL}/api/jobs/my/jobs`, { headers }).catch(() => ({ jobs: [] })),
          fetchJson(`${BASE_URL}/api/interviews/recruiter`, { headers }).catch(() => ({ interviews: [] })),
        ]);

        const jobsData = Array.isArray(jobsRes)
          ? jobsRes
          : Array.isArray(jobsRes?.jobs)
          ? jobsRes.jobs
          : Array.isArray(jobsRes?.data)
          ? jobsRes.data
          : [];

        setJobs(jobsData);

        if (jobId) {
          const applicantsRes = await fetchJson(
            `${BASE_URL}/api/applications/job/${jobId}/applicants`,
            { headers }
          );

          const apps = Array.isArray(applicantsRes?.applicants)
            ? applicantsRes.applicants
            : [];

          setApplications(apps);

          const selectedApplication = apps.find(
            (item) =>
              String(item?._id || "") === String(applicationId) ||
              String(item?.applicant?._id || "") === String(applicantId)
          );

          const selectedJob = jobsData.find(
            (item) => String(item?._id || "") === String(jobId)
          );

          if (selectedApplication) {
            const applicant = selectedApplication?.applicant || {};

            setFormData((prev) => ({
              ...prev,
              jobId: jobId || prev.jobId,
              applicationId: selectedApplication?._id || prev.applicationId,
              applicantId: applicant?._id || prev.applicantId,
              candidateName: applicant?.fullName || applicant?.name || "",
              candidateEmail: applicant?.email || "",
              candidatePhone: applicant?.mobile || applicant?.phone || "",
              jobTitle: selectedJob?.title || prev.jobTitle || "",
            }));
          } else if (selectedJob) {
            setFormData((prev) => ({
              ...prev,
              jobId: jobId || prev.jobId,
              jobTitle: selectedJob?.title || prev.jobTitle || "",
            }));
          }
        }
      } catch (error) {
        console.error("Load schedule interview error:", error);
        alert(error.message || "Failed to load data");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [jobId, applicationId, applicantId, navigate]);

  const selectedJob = useMemo(() => {
    return jobs.find((item) => String(item?._id) === String(formData.jobId)) || null;
  }, [jobs, formData.jobId]);

  const filteredApplications = useMemo(() => {
    if (!formData.jobId) return [];
    return applications.filter(Boolean);
  }, [applications, formData.jobId]);

  const handleJobChange = async (value) => {
    try {
      setFormData((prev) => ({
        ...prev,
        jobId: value,
        jobTitle: jobs.find((job) => String(job?._id) === String(value))?.title || "",
        applicationId: "",
        applicantId: "",
        candidateName: "",
        candidateEmail: "",
        candidatePhone: "",
      }));

      if (!value) {
        setApplications([]);
        return;
      }

      const token = getToken();
      const headers = {
        Authorization: `Bearer ${token}`,
      };

      const applicantsRes = await fetchJson(
        `${BASE_URL}/api/applications/job/${value}/applicants`,
        { headers }
      );

      const apps = Array.isArray(applicantsRes?.applicants)
        ? applicantsRes.applicants
        : [];

      setApplications(apps);
    } catch (error) {
      console.error("Job applicants fetch error:", error);
      setApplications([]);
    }
  };

  const handleApplicationChange = (value) => {
    const selectedApplication = applications.find(
      (item) => String(item?._id) === String(value)
    );

    if (!selectedApplication) {
      setFormData((prev) => ({
        ...prev,
        applicationId: value,
      }));
      return;
    }

    const applicant = selectedApplication?.applicant || {};

    setFormData((prev) => ({
      ...prev,
      applicationId: selectedApplication?._id || "",
      applicantId: applicant?._id || "",
      candidateName: applicant?.fullName || applicant?.name || "",
      candidateEmail: applicant?.email || "",
      candidatePhone: applicant?.mobile || applicant?.phone || "",
    }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const token = getToken();

      if (!token) {
        navigate("/recruiter/login");
        return;
      }

      if (!formData.jobId || !formData.candidateName || !formData.date || !formData.time) {
        alert("Please fill all required fields");
        return;
      }

      setSaving(true);

      const payload = {
        jobId: formData.jobId,
        applicationId: formData.applicationId || undefined,
        applicantId: formData.applicantId || undefined,
        candidateName: formData.candidateName,
        candidateEmail: formData.candidateEmail,
        candidatePhone: formData.candidatePhone,
        jobTitle: formData.jobTitle,
        date: formData.date,
        time: formData.time,
        mode: formData.mode,
        round: formData.round,
        status: formData.status,
        meetingLink: formData.mode === "Online" ? formData.meetingLink : "",
        location: formData.mode !== "Online" ? formData.location : "",
        notes: formData.notes,
      };

      const response = await fetchJson(`${BASE_URL}/api/interviews`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      alert(response?.message || "Interview scheduled successfully");
      navigate("/recruiter/interviews");
    } catch (error) {
      console.error("Schedule interview error:", error);
      alert(error.message || "Failed to schedule interview");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-dark-2 text-white">
        <div className="rounded-3xl border border-white/10 bg-white/5 px-8 py-6">
          Loading interview form...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark-2 text-white">
      <RecruiterHeader active="interviews" subtitle="Schedule Interview" />

      <div className="mx-auto max-w-5xl px-4 py-8 md:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 rounded-3xl border border-white/10 bg-linear-to-r from-[#0f172a] via-[#111827] to-[#0f172a] p-6 shadow-2xl"
        >
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
                <CalendarDays size={13} />
                Interview Scheduling
              </div>
              <h1 className="mt-3 text-3xl font-bold">Schedule Interview</h1>
              <p className="mt-2 text-slate-300">
                Create a new interview for a shortlisted candidate.
              </p>
            </div>

            <button
              onClick={() => navigate(-1)}
              className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-5 py-3 font-medium transition hover:bg-white/10"
            >
              <ArrowLeft size={18} />
              Back
            </button>
          </div>
        </motion.div>

        <motion.form
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={handleSubmit}
          className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl backdrop-blur-xl"
        >
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <Field
              icon={<Briefcase size={16} />}
              label="Select Job"
              required
            >
              <select
                name="jobId"
                value={formData.jobId}
                onChange={(e) => handleJobChange(e.target.value)}
                className="w-full rounded-2xl border border-white/10 bg-[#0f172a] px-4 py-3 text-white outline-none focus:border-cyan-400"
              >
                <option value="">Select Job</option>
                {jobs.map((job) => (
                  <option key={job?._id} value={job?._id}>
                    {job?.title || "Untitled Job"}
                  </option>
                ))}
              </select>
            </Field>

            <Field
              icon={<Users size={16} />}
              label="Select Applicant"
            >
              <select
                name="applicationId"
                value={formData.applicationId}
                onChange={(e) => handleApplicationChange(e.target.value)}
                className="w-full rounded-2xl border border-white/10 bg-[#0f172a] px-4 py-3 text-white outline-none focus:border-cyan-400"
              >
                <option value="">Select Applicant</option>
                {filteredApplications.map((application) => {
                  const applicant = application?.applicant || {};
                  return (
                    <option key={application?._id} value={application?._id}>
                      {applicant?.fullName || applicant?.name || "Unknown Applicant"}
                    </option>
                  );
                })}
              </select>
            </Field>

            <InputField
              icon={<UserCircle2 size={16} />}
              label="Candidate Name"
              name="candidateName"
              value={formData.candidateName}
              onChange={handleChange}
              required
            />

            <InputField
              icon={<Mail size={16} />}
              label="Candidate Email"
              name="candidateEmail"
              value={formData.candidateEmail}
              onChange={handleChange}
              type="email"
            />

            <InputField
              icon={<Phone size={16} />}
              label="Candidate Phone"
              name="candidatePhone"
              value={formData.candidatePhone}
              onChange={handleChange}
            />

            <InputField
              icon={<Building2 size={16} />}
              label="Job Title"
              name="jobTitle"
              value={formData.jobTitle}
              onChange={handleChange}
            />

            <InputField
              icon={<CalendarDays size={16} />}
              label="Interview Date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              type="date"
              required
            />

            <InputField
              icon={<Clock3 size={16} />}
              label="Interview Time"
              name="time"
              value={formData.time}
              onChange={handleChange}
              type="time"
              required
            />

            <Field
              icon={<Video size={16} />}
              label="Interview Mode"
              required
            >
              <select
                name="mode"
                value={formData.mode}
                onChange={handleChange}
                className="w-full rounded-2xl border border-white/10 bg-[#0f172a] px-4 py-3 text-white outline-none focus:border-cyan-400"
              >
                <option value="Online">Online</option>
                <option value="Offline">Offline</option>
                <option value="Telephonic">Telephonic</option>
              </select>
            </Field>

            <Field
              icon={<Users size={16} />}
              label="Interview Round"
              required
            >
              <select
                name="round"
                value={formData.round}
                onChange={handleChange}
                className="w-full rounded-2xl border border-white/10 bg-[#0f172a] px-4 py-3 text-white outline-none focus:border-cyan-400"
              >
                <option value="HR Round">HR Round</option>
                <option value="Technical Round">Technical Round</option>
                <option value="Managerial Round">Managerial Round</option>
                <option value="Final Round">Final Round</option>
              </select>
            </Field>

            {formData.mode === "Online" ? (
              <InputField
                icon={<Video size={16} />}
                label="Meeting Link"
                name="meetingLink"
                value={formData.meetingLink}
                onChange={handleChange}
                placeholder="https://meet.google.com/..."
              />
            ) : (
              <InputField
                icon={<Building2 size={16} />}
                label="Location"
                name="location"
                value={formData.location}
                onChange={handleChange}
                placeholder="Enter interview venue"
              />
            )}

            <Field
              icon={<CalendarDays size={16} />}
              label="Interview Status"
              required
            >
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full rounded-2xl border border-white/10 bg-[#0f172a] px-4 py-3 text-white outline-none focus:border-cyan-400"
              >
                <option value="Scheduled">Scheduled</option>
                <option value="Upcoming">Upcoming</option>
                <option value="Rescheduled">Rescheduled</option>
              </select>
            </Field>
          </div>

          <div className="mt-6">
            <label className="mb-2 block text-sm font-medium text-cyan-300">
              Notes
            </label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              rows={5}
              placeholder="Add interview notes"
              className="w-full rounded-2xl border border-white/10 bg-[#0f172a] px-4 py-3 text-white outline-none focus:border-cyan-400"
            />
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-2xl bg-emerald-500 px-6 py-3 font-semibold text-black transition hover:bg-emerald-400 disabled:opacity-60"
            >
              <Save size={18} />
              {saving ? "Saving..." : "Schedule Interview"}
            </button>

            <button
              type="button"
              onClick={() => navigate("/recruiter/interviews")}
              className="rounded-2xl border border-white/10 bg-white/5 px-6 py-3 font-medium transition hover:bg-white/10"
            >
              Cancel
            </button>
          </div>
        </motion.form>
      </div>
    </div>
  );
};

const Field = ({ icon, label, required = false, children }) => {
  return (
    <div>
      <label className="mb-2 flex items-center gap-2 text-sm font-medium text-cyan-300">
        {icon}
        <span>
          {label} {required ? "*" : ""}
        </span>
      </label>
      {children}
    </div>
  );
};

const InputField = ({
  icon,
  label,
  name,
  value,
  onChange,
  type = "text",
  required = false,
  placeholder = "",
}) => {
  return (
    <div>
      <label className="mb-2 flex items-center gap-2 text-sm font-medium text-cyan-300">
        {icon}
        <span>
          {label} {required ? "*" : ""}
        </span>
      </label>
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        placeholder={placeholder}
        className="w-full rounded-2xl border border-white/10 bg-[#0f172a] px-4 py-3 text-white outline-none focus:border-cyan-400"
      />
    </div>
  );
};

export default ScheduleInterview;
