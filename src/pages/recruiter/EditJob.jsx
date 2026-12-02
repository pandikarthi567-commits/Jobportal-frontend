/* eslint-disable no-unused-vars */
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Briefcase,
  DollarSign,
  Users,
  Calendar,
  Settings,
  Save,
  ArrowLeft,
  X,
  Crown,
} from "lucide-react";
import RecruiterHeader from "./RecruiterHeader";

import { BASE_URL } from "../utils/apiPaths";

function getToken() {
  return (
    localStorage.getItem("recruiterToken") ||
    localStorage.getItem("token") ||
    localStorage.getItem("userToken") ||
    ""
  );
}

const EditJob = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const token = getToken();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [skillInput, setSkillInput] = useState("");
  const [perkInput, setPerkInput] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [recruiter, setRecruiter] = useState(null);

  const [jobData, setJobData] = useState({
    title: "",
    companyName: "",
    consultancyName: "",
    hiringFor: "",
    workMode: "",
    department: "",
    location: "",
    companyType: "",
    roleCategory: "",
    education: "",
    industry: "",
    minExp: "",
    maxExp: "",
    minSalary: "",
    maxSalary: "",
    skills: [],
    perks: [],
    jobDescription: "",
    responsibilities: [],
    applyBefore: "",
    contactEmail: "",
  });

  useEffect(() => {
    const fetchRecruiter = async () => {
      if (!token) {
        navigate("/recruiter/login");
        return;
      }

      try {
        const res = await fetch(`${BASE_URL}/api/recruiter/profile`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const contentType = res.headers.get("content-type") || "";
        if (!contentType.includes("application/json")) {
          throw new Error("Invalid recruiter profile response");
        }

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.message || "Failed to fetch recruiter profile");
        }

        const recruiterData = data?.recruiter || data || {};
        setRecruiter(recruiterData);
        localStorage.setItem("recruiter", JSON.stringify(recruiterData));
      } catch (err) {
        console.error("Recruiter fetch error:", err);
      }
    };

    fetchRecruiter();
  }, [navigate, token]);

  useEffect(() => {
    if (!token) {
      navigate("/recruiter/login");
      return;
    }

    const fetchJob = async () => {
      try {
        setLoading(true);
        setErrorMessage("");

        const res = await fetch(`${BASE_URL}/api/jobs/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const contentType = res.headers.get("content-type") || "";
        if (!contentType.includes("application/json")) {
          throw new Error("Invalid job response");
        }

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.message || "Failed to fetch job");
        }

        const job = data?.job || data;

        setJobData({
          title: job?.title || "",
          companyName: job?.companyName || "",
          consultancyName: job?.consultancyName || "",
          hiringFor: job?.hiringFor || "",
          workMode: job?.workMode || "",
          department: job?.department || "",
          location: job?.location || "",
          companyType: job?.companyType || "",
          roleCategory: job?.roleCategory || "",
          education: job?.education || "",
          industry: job?.industry || "",
          minExp: job?.minExp ?? "",
          maxExp: job?.maxExp ?? "",
          minSalary: job?.minSalary ?? "",
          maxSalary: job?.maxSalary ?? "",
          skills: Array.isArray(job?.skills) ? job.skills : [],
          perks: Array.isArray(job?.perks) ? job.perks : [],
          jobDescription: job?.jobDescription || "",
          responsibilities: Array.isArray(job?.responsibilities)
            ? job.responsibilities
            : [],
          applyBefore: job?.applyBefore ? String(job.applyBefore).split("T")[0] : "",
          contactEmail: job?.contactEmail || "",
        });
      } catch (err) {
        console.error("Fetch Job Error:", err);
        setErrorMessage(err.message || "Failed to load job");
      } finally {
        setLoading(false);
      }
    };

    fetchJob();
  }, [id, token, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setJobData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const addSkill = () => {
    const cleaned = skillInput.trim();
    if (!cleaned) return;

    const exists = jobData.skills.some(
      (skill) => skill.toLowerCase() === cleaned.toLowerCase()
    );

    if (!exists) {
      setJobData((prev) => ({
        ...prev,
        skills: [...prev.skills, cleaned],
      }));
    }

    setSkillInput("");
  };

  const removeSkill = (skill) => {
    setJobData((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s !== skill),
    }));
  };

  const addPerk = () => {
    const cleaned = perkInput.trim();
    if (!cleaned) return;

    const exists = jobData.perks.some(
      (perk) => perk.toLowerCase() === cleaned.toLowerCase()
    );

    if (!exists) {
      setJobData((prev) => ({
        ...prev,
        perks: [...prev.perks, cleaned],
      }));
    }

    setPerkInput("");
  };

  const removePerk = (perk) => {
    setJobData((prev) => ({
      ...prev,
      perks: prev.perks.filter((p) => p !== perk),
    }));
  };

  const handleResponsibilities = (e) => {
    const list = e.target.value
      .split("\n")
      .map((item) => item.trim())
      .filter(Boolean);

    setJobData((prev) => ({
      ...prev,
      responsibilities: list,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!token) {
      navigate("/recruiter/login");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        ...jobData,
        minExp: Number(jobData.minExp),
        maxExp: Number(jobData.maxExp),
        minSalary: Number(jobData.minSalary),
        maxSalary: Number(jobData.maxSalary),
      };

      const res = await fetch(`${BASE_URL}/api/jobs/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const contentType = res.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) {
        throw new Error("Invalid update response");
      }

      const data = await res.json();

      if (!res.ok) throw new Error(data.message || "Failed to update job");

      alert("Job updated successfully!");
      navigate("/manage-jobs");
    } catch (err) {
      console.error("Update Job Error:", err);
      alert(err.message || "Failed to update job");
    } finally {
      setSaving(false);
    }
  };

  const inputStyle =
    "w-full rounded-xl border border-line/65 bg-raised p-3 text-fg outline-none focus:border-brand-400 placeholder:text-muted";

  if (loading) {
    return (
      <div className="portal-page min-h-screen bg-panel text-fg">
        <div className="flex min-h-screen items-center justify-center px-4">
          <div className="rounded-2xl border border-line/65 bg-raised/65 px-8 py-10 text-lg shadow-lg shadow-black/12 backdrop-blur-xl">
            Loading job...
          </div>
        </div>
      </div>
    );
  }

  if (errorMessage) {
    return (
      <div className="portal-page min-h-screen bg-panel text-fg">
        <div className="mx-auto max-w-3xl px-4 py-20">
          <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-8 text-center">
            <h2 className="text-2xl font-bold text-danger">Failed to load job</h2>
            <p className="mt-3 text-danger">{errorMessage}</p>
            <button
              onClick={() => navigate("/manage-jobs")}
              className="mt-6 rounded-xl bg-brand-600 px-6 py-3 font-medium text-white hover:bg-brand-700"
            >
              Back to Manage Jobs
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="portal-page min-h-screen bg-panel text-fg">
      <RecruiterHeader
        active="manage-jobs"
        subtitle="Edit Job"
        rightAction={
          <button
            type="button"
            onClick={() => navigate("/manage-jobs")}
            className="inline-flex items-center gap-2 rounded-2xl  px-5 py-3 font-semibold text-fg transition hover:bg-brand-400"
          >
            <Crown size={18} />
            Manage Jobs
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
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-brand-500/20 bg-brand-500/10 px-3 py-1 text-xs font-medium text-accent">
                <Settings size={13} />
                Job Update Panel
              </div>

              <h2 className="text-2xl font-bold md:text-3xl">Edit Job Details</h2>
              <p className="mt-2 max-w-2xl text-secondary">
                Update the role, salary, skills, perks, and description to keep
                your job listing accurate and attractive.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate("/manage-jobs")}
                className="inline-flex items-center gap-2 rounded-2xl border border-line/65 bg-raised/65 px-5 py-3 font-medium transition hover:bg-fg/10"
              >
                <ArrowLeft size={18} />
                Back to Manage Jobs
              </button>
            </div>
          </div>
        </motion.div>

        <div className="grid gap-6 lg:grid-cols-[1.35fr_0.65fr]">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            className="portal-card w-full rounded-2xl border border-line/65 bg-raised/65 p-6 shadow-lg shadow-black/12 backdrop-blur-2xl md:p-8"
          >
            <h1 className="mb-8 bg-linear-to-r from-brand-400 to-teal-400 bg-clip-text text-center text-3xl font-bold text-transparent">
              Edit Job
            </h1>

            <form onSubmit={handleSubmit}>
              <h3 className="mb-4 flex items-center gap-2 text-xl">
                <Briefcase /> Job Info
              </h3>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <input
                  name="title"
                  value={jobData.title}
                  onChange={handleChange}
                  placeholder="Job Title"
                  className={inputStyle}
                />

                <input
                  name="companyName"
                  value={jobData.companyName}
                  onChange={handleChange}
                  placeholder="Company Name"
                  className={inputStyle}
                />

                <input
                  name="consultancyName"
                  value={jobData.consultancyName}
                  onChange={handleChange}
                  placeholder="Consultancy Name"
                  className={inputStyle}
                />

                <input
                  name="hiringFor"
                  value={jobData.hiringFor}
                  onChange={handleChange}
                  placeholder="Hiring For"
                  className={inputStyle}
                />

                <input
                  name="location"
                  value={jobData.location}
                  onChange={handleChange}
                  placeholder="Location"
                  className={inputStyle}
                />

                <select
                  name="workMode"
                  value={jobData.workMode}
                  onChange={handleChange}
                  className={inputStyle}
                >
                  <option value="">Work Mode</option>
                  <option value="Remote">Remote</option>
                  <option value="Hybrid">Hybrid</option>
                  <option value="Onsite">Onsite</option>
                </select>

                <input
                  name="department"
                  value={jobData.department}
                  onChange={handleChange}
                  placeholder="Department"
                  className={inputStyle}
                />

                <input
                  name="companyType"
                  value={jobData.companyType}
                  onChange={handleChange}
                  placeholder="Company Type"
                  className={inputStyle}
                />

                <input
                  name="roleCategory"
                  value={jobData.roleCategory}
                  onChange={handleChange}
                  placeholder="Role Category"
                  className={inputStyle}
                />

                <input
                  name="education"
                  value={jobData.education}
                  onChange={handleChange}
                  placeholder="Education"
                  className={inputStyle}
                />

                <input
                  name="industry"
                  value={jobData.industry}
                  onChange={handleChange}
                  placeholder="Industry"
                  className={inputStyle}
                />
              </div>

              <h3 className="mb-4 mt-8 flex items-center gap-2 text-xl">
                <Users /> Experience
              </h3>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <input
                  name="minExp"
                  value={jobData.minExp}
                  onChange={handleChange}
                  placeholder="Min Experience"
                  type="number"
                  className={inputStyle}
                />

                <input
                  name="maxExp"
                  value={jobData.maxExp}
                  onChange={handleChange}
                  placeholder="Max Experience"
                  type="number"
                  className={inputStyle}
                />
              </div>

              <h3 className="mb-4 mt-8 flex items-center gap-2 text-xl">
                <DollarSign /> Salary
              </h3>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <input
                  name="minSalary"
                  value={jobData.minSalary}
                  onChange={handleChange}
                  placeholder="Min Salary"
                  type="number"
                  className={inputStyle}
                />

                <input
                  name="maxSalary"
                  value={jobData.maxSalary}
                  onChange={handleChange}
                  placeholder="Max Salary"
                  type="number"
                  className={inputStyle}
                />
              </div>

              <h3 className="mb-4 mt-8 text-xl">Skills</h3>

              <input
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                placeholder="Add Skill"
                className={inputStyle}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addSkill();
                  }
                }}
              />

              <div className="mb-4 mt-3 flex flex-wrap gap-2">
                {jobData.skills.map((skill) => (
                  <span
                    key={skill}
                    className="flex items-center gap-2 rounded-full  px-3 py-1 font-medium text-fg"
                  >
                    {skill}
                    <button
                      type="button"
                      onClick={() => removeSkill(skill)}
                      className="hover:text-red-700"
                    >
                      <X size={14} />
                    </button>
                  </span>
                ))}
              </div>

              <h3 className="mb-4 mt-8 text-xl">Perks</h3>

              <input
                value={perkInput}
                onChange={(e) => setPerkInput(e.target.value)}
                placeholder="Add Perk"
                className={inputStyle}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addPerk();
                  }
                }}
              />

              <div className="mb-4 mt-3 flex flex-wrap gap-2">
                {jobData.perks.map((perk) => (
                  <span
                    key={perk}
                    className="flex items-center gap-2 rounded-full bg-green-500 px-3 py-1 font-medium text-on-bright"
                  >
                    {perk}
                    <button
                      type="button"
                      onClick={() => removePerk(perk)}
                      className="hover:text-red-700"
                    >
                      <X size={14} />
                    </button>
                  </span>
                ))}
              </div>

              <h3 className="mb-4 mt-8 text-xl">Job Description</h3>

              <textarea
                name="jobDescription"
                value={jobData.jobDescription}
                onChange={handleChange}
                rows="5"
                placeholder="Job Description"
                className={inputStyle}
              />

              <textarea
                value={jobData.responsibilities.join("\n")}
                onChange={handleResponsibilities}
                rows="5"
                placeholder="Responsibilities (one per line)"
                className={`${inputStyle} mt-4`}
              />

              <h3 className="mb-4 mt-8 flex items-center gap-2 text-xl">
                <Calendar /> Application
              </h3>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <input
                  type="date"
                  name="applyBefore"
                  value={jobData.applyBefore}
                  onChange={handleChange}
                  className={inputStyle}
                />

                <input
                  name="contactEmail"
                  value={jobData.contactEmail}
                  onChange={handleChange}
                  placeholder="Contact Email"
                  className={inputStyle}
                />
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                disabled={saving}
                className="mt-6 w-full rounded-xl bg-linear-to-r  to-teal-500 py-3 font-bold text-on-bright disabled:opacity-60"
              >
                <span className="inline-flex items-center gap-2">
                  <Save size={18} />
                  {saving ? "Updating..." : "Update Job"}
                </span>
              </motion.button>
            </form>
          </motion.div>

          <div className="space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              className="portal-card rounded-2xl border border-line/65 bg-raised/65 p-6 shadow-lg shadow-black/12"
            >
              <h3 className="mb-5 text-xl font-semibold">Quick Summary</h3>

              <div className="grid gap-3">
                <MiniStat
                  title="Skills"
                  value={jobData.skills.length}
                  color="cyan"
                />
                <MiniStat
                  title="Perks"
                  value={jobData.perks.length}
                  color="emerald"
                />
                <MiniStat
                  title="Responsibilities"
                  value={jobData.responsibilities.length}
                  color="purple"
                />
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              className="portal-card rounded-2xl border border-line/65 bg-raised/65 p-6 shadow-lg shadow-black/12"
            >
              <h3 className="mb-4 text-xl font-semibold">Tips</h3>
              <div className="space-y-3 text-sm text-secondary">
                <div className="portal-card rounded-2xl border border-line/65 bg-raised p-3">
                  Keep salary and experience ranges realistic.
                </div>
                <div className="portal-card rounded-2xl border border-line/65 bg-raised p-3">
                  Add only relevant skills to improve candidate matching.
                </div>
                <div className="portal-card rounded-2xl border border-line/65 bg-raised p-3">
                  Use a clear description and responsibilities list.
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

const MiniStat = ({ title, value, color = "cyan" }) => {
  const colorMap = {
    cyan: "bg-brand-500/15 text-accent",
    emerald: "bg-emerald-500/15 text-positive",
    purple: "bg-purple-500/15 text-info",
  };

  return (
    <div className="portal-card flex items-center justify-between rounded-2xl border border-line/65 bg-raised p-4">
      <span className="text-sm text-secondary">{title}</span>
      <span
        className={`rounded-full px-3 py-1 text-sm font-semibold ${colorMap[color]}`}
      >
        {value}
      </span>
    </div>
  );
};

export default EditJob;
