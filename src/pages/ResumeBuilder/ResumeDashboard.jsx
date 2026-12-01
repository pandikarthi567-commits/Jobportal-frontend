/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable no-unused-vars */
import React, { useEffect, useState, useRef, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Copy,
  FileDown,
  FileText,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  Eye,
  X,
  User,
  Mail,
  Phone,
  MapPin,
  Wrench,
  Layers3,
  Clock3,
  Search,
  Filter,
  LayoutGrid,
  List,
  Briefcase,
} from "lucide-react";
import { toast } from "react-hot-toast";
import api from "../utils/axiosConfig";
import JobPortalHeader from "../JobSeeker/JobPortalHeader";

const pageVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: "easeOut" },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 14, scale: 0.985 },
  visible: (i) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      delay: i * 0.05,
      duration: 0.35,
      ease: "easeOut",
    },
  }),
};

const ResumeDashboard = () => {
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedResume, setSelectedResume] = useState(null);
  const [downloadingId, setDownloadingId] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [headerSearchTerm, setHeaderSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState("grid");
  const [sortBy, setSortBy] = useState("updated");
  const navigate = useNavigate();
  const fetchedOnceRef = useRef(false);

  const getStoredToken = () =>
    localStorage.getItem("token") ||
    localStorage.getItem("userToken") ||
    localStorage.getItem("authToken");

  const clearSessionAndRedirect = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userToken");
    localStorage.removeItem("authToken");
    navigate("/login");
  };

  const fetchResumes = useCallback(async () => {
    try {
      const token = getStoredToken();

      if (!token) {
        setLoading(false);
        toast.error("Please login first");
        navigate("/login");
        return;
      }

      setLoading(true);

      const { data } = await api.get("/api/resumes");
      setResumes(Array.isArray(data?.resumes) ? data.resumes : []);
    } catch (error) {
      console.error("Fetch resumes error:", error);

      if (error?.response?.status === 401) {
        toast.error("Session expired or invalid token. Please login again.");
        clearSessionAndRedirect();
        return;
      }

      toast.error(error?.response?.data?.message || "Failed to load resumes");
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    if (fetchedOnceRef.current) return;
    fetchedOnceRef.current = true;
    fetchResumes();
  }, [fetchResumes]);

  const handleDelete = async (id) => {
    try {
      await api.delete(`/api/resumes/${id}`);
      toast.success("Resume deleted successfully");

      if (selectedResume?._id === id) {
        setSelectedResume(null);
      }

      fetchResumes();
    } catch (error) {
      if (error?.response?.status === 401) {
        toast.error("Session expired. Please login again.");
        clearSessionAndRedirect();
        return;
      }

      toast.error(error?.response?.data?.message || "Failed to delete resume");
    }
  };

  const handleDuplicate = async (id) => {
    try {
      await api.post(`/api/resumes/${id}/duplicate`);
      toast.success("Resume duplicated successfully");
      fetchResumes();
    } catch (error) {
      if (error?.response?.status === 401) {
        toast.error("Session expired. Please login again.");
        clearSessionAndRedirect();
        return;
      }

      toast.error(
        error?.response?.data?.message || "Failed to duplicate resume"
      );
    }
  };

  const handleDownloadPdf = async (resume) => {
    try {
      setDownloadingId(resume._id);

      try {
        const response = await api.get(`/api/resumes/${resume._id}/pdf`, {
          responseType: "blob",
        });

        const blob = new Blob([response.data], { type: "application/pdf" });
        const url = window.URL.createObjectURL(blob);

        const link = document.createElement("a");
        link.href = url;
        link.download = `${(resume.title || "resume")
          .replace(/[^\w\s-]/g, "")
          .replace(/\s+/g, "-")
          .toLowerCase()}.pdf`;

        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);

        toast.success("PDF downloaded successfully");
        return;
      } catch {
        window.open(
          `/resume-builder/edit/${resume._id}?download=true`,
          "_blank"
        );
        toast.success("Opening resume for PDF download");
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to download PDF");
    } finally {
      setDownloadingId("");
    }
  };

  const getTemplateLabel = (templateId) => {
    const labels = {
      blank: "Blank Resume",
      "classic-minimalist": "Black and White Minimalist",
      "simple-infographic": "Simple Infographic",
      "simple-business": "Simple Business",
      "student-gray": "Student Gray",
      "science-engineering": "Science & Engineering",
      "blue-professional": "Blue Professional CV",
      "student-teal": "Student Teal",
      "blue-gray-professional": "Blue Gray Professional",
      "black-white-minimal": "Black White Minimal",
      "gray-white-clean": "Gray White Clean",
      "modern-cv": "Modern Professional CV",
      "deep-purple": "Deep Purple Professional",
    };

    return labels[templateId] || "Resume Template";
  };

  const getResumeSummary = (resume) => {
    if (resume?.personalInfo?.summary) return resume.personalInfo.summary;
    if (resume?.personalInfo?.jobTitle) return resume.personalInfo.jobTitle;
    return "No summary added yet";
  };

  const combinedSearchTerm = (searchTerm || headerSearchTerm).trim().toLowerCase();

  const filteredResumes = useMemo(() => {
    let items = [...resumes];

    if (combinedSearchTerm) {
      items = items.filter((resume) => {
        const title = resume?.title?.toLowerCase() || "";
        const name = resume?.personalInfo?.fullName?.toLowerCase() || "";
        const jobTitle = resume?.personalInfo?.jobTitle?.toLowerCase() || "";
        const template = getTemplateLabel(resume?.templateId).toLowerCase();
        return (
          title.includes(combinedSearchTerm) ||
          name.includes(combinedSearchTerm) ||
          jobTitle.includes(combinedSearchTerm) ||
          template.includes(combinedSearchTerm)
        );
      });
    }

    if (sortBy === "updated") {
      items.sort(
        (a, b) => new Date(b?.updatedAt || 0) - new Date(a?.updatedAt || 0)
      );
    } else if (sortBy === "title") {
      items.sort((a, b) => (a?.title || "").localeCompare(b?.title || ""));
    } else if (sortBy === "template") {
      items.sort((a, b) =>
        getTemplateLabel(a?.templateId).localeCompare(
          getTemplateLabel(b?.templateId)
        )
      );
    }

    return items;
  }, [resumes, combinedSearchTerm, sortBy]);

  return (
    <div className="min-h-screen bg-dark-2 text-white">
      <JobPortalHeader
        searchTerm={headerSearchTerm}
        setSearchTerm={setHeaderSearchTerm}
        placeholder="Search resumes by title, name, role, template..."
        dashboardRoute="/"
        notifications={[]}
        notificationsEnabled={false}
      />

      <div className="relative px-4 py-8 sm:px-6 lg:px-10">
        <div className="pointer-events-none fixed inset-0 overflow-hidden">
          <div className="absolute -left-25 -top-25 h-72 w-72 rounded-full bg-coral-500/10 blur-3xl" />
          <div className="absolute -bottom-30 -right-25 h-80 w-80 rounded-full bg-indigo-500/10 blur-3xl" />
          <div className="absolute left-1/2 top-1/3 h-72 w-72 -translate-x-1/2 rounded-full bg-coral-400/5 blur-3xl" />
        </div>

        <motion.div
          variants={pageVariants}
          initial="hidden"
          animate="visible"
          className="relative mx-auto max-w-7xl"
        >
          <div className="overflow-hidden rounded-[34px] border border-white/10 bg-white/5 shadow-2xl backdrop-blur-xl">
            <div className="grid gap-0 lg:grid-cols-[1.25fr_0.75fr]">
              <div className="p-8 md:p-10">
                <div className="inline-flex items-center gap-2 rounded-full border border-coral-400/20 bg-coral-500/10 px-4 py-2 text-sm font-semibold text-coral-300">
                  <FileText size={16} />
                  Resume Builder
                </div>

                <h1 className="mt-5 text-4xl font-bold tracking-tight text-white">
                  Build, edit and manage resumes in one place
                </h1>

                <p className="mt-4 max-w-2xl text-base leading-7 text-slate-300">
                  Create multiple resumes for different job roles, preview
                  details, switch templates, duplicate versions, and download
                  polished PDF resumes for job applications.
                </p>

                <div className="mt-8 flex flex-wrap gap-4">
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => navigate("/resume-builder/templates")}
                    className="inline-flex items-center gap-2 rounded-2xl bg-coral-600 px-6 py-3.5 font-semibold text-white shadow-lg transition hover:bg-coral-700"
                  >
                    <Plus size={18} />
                    Create New Resume
                  </motion.button>
                </div>
              </div>

              <div className="bg-linear-to-br from-slate-950 via-slate-900 to-coral-950 p-8 text-white">
                <div className="flex items-center gap-2 text-sm font-semibold text-coral-300">
                  <Sparkles size={16} />
                  Smart Resume Tip
                </div>

                <h2 className="mt-4 text-2xl font-bold">
                  Keep one resume for each target role
                </h2>

                <p className="mt-3 text-sm leading-7 text-slate-300">
                  Maintain separate resumes for frontend, backend, full-stack,
                  internships, fresher roles, and campus placements.
                </p>

                <div className="mt-8 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur">
                    <p className="text-sm text-slate-300">Total resumes</p>
                    <p className="mt-2 text-4xl font-bold text-white">
                      {resumes.length}
                    </p>
                  </div>

                  <div className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur">
                    <p className="text-sm text-slate-300">Templates available</p>
                    <p className="mt-2 text-4xl font-bold text-white">12+</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 grid gap-4 rounded-[28px] border border-white/10 bg-white/5 p-4 backdrop-blur md:grid-cols-[1fr_auto_auto]">
            <div className="relative">
              <Search
                size={18}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by title, name, role or template"
                className="w-full rounded-2xl border border-white/10 bg-white/5 py-3 pl-11 pr-4 text-sm text-white outline-none placeholder:text-slate-500 focus:border-coral-400"
              />
            </div>

            <div className="flex items-center gap-3">
              <div className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-slate-300">
                <Filter size={16} />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-transparent text-sm outline-none"
                >
                  <option value="updated" className="bg-slate-900">
                    Sort: Updated
                  </option>
                  <option value="title" className="bg-slate-900">
                    Sort: Title
                  </option>
                  <option value="template" className="bg-slate-900">
                    Sort: Template
                  </option>
                </select>
              </div>
            </div>

            <div className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 p-1">
              <button
                onClick={() => setViewMode("grid")}
                className={`rounded-xl px-3 py-2 ${
                  viewMode === "grid"
                    ? "bg-coral-600 text-white"
                    : "text-slate-300 hover:bg-white/5"
                }`}
              >
                <LayoutGrid size={16} />
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={`rounded-xl px-3 py-2 ${
                  viewMode === "list"
                    ? "bg-coral-600 text-white"
                    : "text-slate-300 hover:bg-white/5"
                }`}
              >
                <List size={16} />
              </button>
            </div>
          </div>

          {loading ? (
            <div className="mt-10 rounded-3xl border border-white/10 bg-white/5 p-10 text-center shadow-xl backdrop-blur">
              <p className="text-lg font-medium text-slate-300">
                Loading resumes...
              </p>
            </div>
          ) : filteredResumes.length === 0 ? (
            <div className="mt-10 rounded-[30px] border border-dashed border-white/15 bg-white/5 p-14 text-center shadow-xl backdrop-blur">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-coral-500/10 text-coral-300">
                <FileText size={34} />
              </div>

              <h2 className="mt-5 text-2xl font-bold text-white">
                {resumes.length === 0
                  ? "No resumes created yet"
                  : "No matching resumes found"}
              </h2>

              <p className="mt-3 text-slate-400">
                {resumes.length === 0
                  ? "Start by choosing a template and build your first professional resume."
                  : "Try a different search term or sorting option."}
              </p>

              <button
                onClick={() => navigate("/resume-builder/templates")}
                className="mt-6 rounded-2xl bg-coral-600 px-6 py-3 font-semibold text-white hover:bg-coral-700"
              >
                Create Resume
              </button>
            </div>
          ) : viewMode === "grid" ? (
            <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {filteredResumes.map((resume, index) => (
                <motion.div
                  key={resume._id}
                  custom={index}
                  variants={cardVariants}
                  initial="hidden"
                  animate="visible"
                  whileHover={{ y: -6 }}
                  className="rounded-[28px] border border-white/10 bg-white/5 p-6 shadow-xl backdrop-blur-md transition hover:border-coral-400/30 hover:bg-white/[0.07]"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="inline-flex rounded-full border border-coral-400/20 bg-coral-500/10 px-3 py-1 text-xs font-semibold text-coral-300">
                        {getTemplateLabel(resume.templateId)}
                      </span>

                      <h3 className="mt-4 text-2xl font-bold text-white">
                        {resume.title}
                      </h3>
                    </div>

                    <div className="rounded-2xl bg-white/10 p-3 text-slate-200">
                      <Layers3 size={22} />
                    </div>
                  </div>

                  <div className="mt-5 space-y-2 text-sm text-slate-300">
                    <p className="line-clamp-3">
                      <span className="font-semibold text-white">Summary:</span>{" "}
                      {getResumeSummary(resume)}
                    </p>

                    <p className="flex items-center gap-2">
                      <User size={14} className="text-coral-400" />
                      {resume?.personalInfo?.fullName || "Not added"}
                    </p>

                    <p className="flex items-center gap-2">
                      <Briefcase size={14} className="text-coral-400" />
                      {resume?.personalInfo?.jobTitle || "No role added"}
                    </p>

                    <p>
                      <span className="font-semibold text-white">Skills:</span>{" "}
                      {Array.isArray(resume?.skills) && resume.skills.length > 0
                        ? resume.skills.slice(0, 3).join(", ")
                        : "No skills added"}
                    </p>

                    <p className="flex items-center gap-2">
                      <Clock3 size={14} className="text-coral-400" />
                      {resume.updatedAt
                        ? new Date(resume.updatedAt).toLocaleString()
                        : "N/A"}
                    </p>
                  </div>

                  <div className="mt-6 grid grid-cols-2 gap-3">
                    <button
                      onClick={() => setSelectedResume(resume)}
                      className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 font-semibold text-slate-200 hover:bg-white/10"
                    >
                      <Eye size={16} />
                      View
                    </button>

                    <button
                      onClick={() =>
                        navigate(`/resume-builder/edit/${resume._id}`)
                      }
                      className="inline-flex items-center justify-center gap-2 rounded-2xl bg-coral-600 px-4 py-3 font-semibold text-white hover:bg-coral-700"
                    >
                      <Pencil size={16} />
                      Edit
                    </button>

                    <button
                      onClick={() => handleDownloadPdf(resume)}
                      disabled={downloadingId === resume._id}
                      className="inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-4 py-3 font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-70"
                    >
                      <FileDown size={16} />
                      {downloadingId === resume._id ? "Downloading..." : "PDF"}
                    </button>

                    <button
                      onClick={() => handleDuplicate(resume._id)}
                      className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 font-semibold text-slate-200 hover:bg-white/10"
                    >
                      <Copy size={16} />
                      Duplicate
                    </button>

                    <button
                      onClick={() => handleDelete(resume._id)}
                      className="col-span-2 inline-flex items-center justify-center gap-2 rounded-2xl border border-red-400/20 bg-red-500/10 px-4 py-3 font-semibold text-red-300 hover:bg-red-500/20"
                    >
                      <Trash2 size={16} />
                      Delete
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="mt-10 space-y-4">
              {filteredResumes.map((resume, index) => (
                <motion.div
                  key={resume._id}
                  custom={index}
                  variants={cardVariants}
                  initial="hidden"
                  animate="visible"
                  className="rounded-[28px] border border-white/10 bg-white/5 p-5 shadow-xl backdrop-blur-md"
                >
                  <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="mb-3 flex flex-wrap items-center gap-3">
                        <span className="inline-flex rounded-full border border-coral-400/20 bg-coral-500/10 px-3 py-1 text-xs font-semibold text-coral-300">
                          {getTemplateLabel(resume.templateId)}
                        </span>
                        <span className="text-xs text-slate-400">
                          {resume.updatedAt
                            ? new Date(resume.updatedAt).toLocaleString()
                            : "N/A"}
                        </span>
                      </div>

                      <h3 className="text-2xl font-bold text-white">
                        {resume.title}
                      </h3>

                      <div className="mt-3 grid gap-2 text-sm text-slate-300 md:grid-cols-2">
                        <p>
                          <span className="font-semibold text-white">Name:</span>{" "}
                          {resume?.personalInfo?.fullName || "Not added"}
                        </p>
                        <p>
                          <span className="font-semibold text-white">Role:</span>{" "}
                          {resume?.personalInfo?.jobTitle || "Not added"}
                        </p>
                        <p className="md:col-span-2">
                          <span className="font-semibold text-white">
                            Summary:
                          </span>{" "}
                          {getResumeSummary(resume)}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 lg:w-82.5">
                      <button
                        onClick={() => setSelectedResume(resume)}
                        className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 font-semibold text-slate-200 hover:bg-white/10"
                      >
                        <Eye size={16} />
                        View
                      </button>

                      <button
                        onClick={() =>
                          navigate(`/resume-builder/edit/${resume._id}`)
                        }
                        className="inline-flex items-center justify-center gap-2 rounded-2xl bg-coral-600 px-4 py-3 font-semibold text-white hover:bg-coral-700"
                      >
                        <Pencil size={16} />
                        Edit
                      </button>

                      <button
                        onClick={() => handleDownloadPdf(resume)}
                        disabled={downloadingId === resume._id}
                        className="inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-4 py-3 font-semibold text-white hover:bg-emerald-700 disabled:opacity-70"
                      >
                        <FileDown size={16} />
                        PDF
                      </button>

                      <button
                        onClick={() => handleDuplicate(resume._id)}
                        className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 font-semibold text-slate-200 hover:bg-white/10"
                      >
                        <Copy size={16} />
                        Duplicate
                      </button>

                      <button
                        onClick={() => handleDelete(resume._id)}
                        className="col-span-2 inline-flex items-center justify-center gap-2 rounded-2xl border border-red-400/20 bg-red-500/10 px-4 py-3 font-semibold text-red-300 hover:bg-red-500/20"
                      >
                        <Trash2 size={16} />
                        Delete
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>

        <AnimatePresence>
          {selectedResume && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 py-8 backdrop-blur-sm"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.96, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: 20 }}
                className="max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-4xl border border-white/10 bg-dark-3 p-6 text-white shadow-2xl"
              >
                <div className="mb-6 flex items-start justify-between gap-4">
                  <div>
                    <span className="inline-flex rounded-full border border-coral-400/20 bg-coral-500/10 px-3 py-1 text-xs font-semibold text-coral-300">
                      {getTemplateLabel(selectedResume.templateId)}
                    </span>

                    <h2 className="mt-3 text-3xl font-bold text-white">
                      {selectedResume.title}
                    </h2>

                    <p className="mt-2 text-sm text-slate-400">
                      Preview of selected resume details
                    </p>
                  </div>

                  <button
                    onClick={() => setSelectedResume(null)}
                    className="rounded-2xl border border-white/10 bg-white/5 p-3 text-slate-300 hover:bg-white/10"
                  >
                    <X size={20} />
                  </button>
                </div>

                <div className="grid gap-6 md:grid-cols-2">
                  <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
                    <div className="mb-4 flex items-center gap-2">
                      <User size={18} className="text-coral-400" />
                      <h3 className="text-lg font-bold text-white">
                        Personal Details
                      </h3>
                    </div>

                    <div className="space-y-3 text-sm text-slate-300">
                      <p>
                        <span className="font-semibold text-white">Name:</span>{" "}
                        {selectedResume?.personalInfo?.fullName || "Not added"}
                      </p>
                      <p>
                        <span className="font-semibold text-white">
                          Job Title:
                        </span>{" "}
                        {selectedResume?.personalInfo?.jobTitle || "Not added"}
                      </p>
                      <p className="flex items-center gap-2">
                        <Mail size={15} className="text-coral-400" />
                        {selectedResume?.personalInfo?.email || "Not added"}
                      </p>
                      <p className="flex items-center gap-2">
                        <Phone size={15} className="text-coral-400" />
                        {selectedResume?.personalInfo?.phone || "Not added"}
                      </p>
                      <p className="flex items-center gap-2">
                        <MapPin size={15} className="text-coral-400" />
                        {selectedResume?.personalInfo?.location || "Not added"}
                      </p>
                      <p className="pt-2 text-slate-300">
                        <span className="font-semibold text-white">Summary:</span>{" "}
                        {getResumeSummary(selectedResume)}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
                    <div className="mb-4 flex items-center gap-2">
                      <Wrench size={18} className="text-coral-400" />
                      <h3 className="text-lg font-bold text-white">
                        Skills & Counts
                      </h3>
                    </div>

                    <div className="mb-5 flex flex-wrap gap-2">
                      {Array.isArray(selectedResume?.skills) &&
                      selectedResume.skills.length > 0 ? (
                        selectedResume.skills.map((skill, index) => (
                          <span
                            key={index}
                            className="rounded-full border border-coral-400/20 bg-coral-500/10 px-3 py-1 text-xs font-medium text-coral-300"
                          >
                            {skill}
                          </span>
                        ))
                      ) : (
                        <p className="text-sm text-slate-400">
                          No skills added yet
                        </p>
                      )}
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                      <div className="rounded-2xl border border-white/10 bg-dark-2 p-4 text-center">
                        <p className="text-xs text-slate-400">Education</p>
                        <p className="mt-2 text-2xl font-bold text-white">
                          {Array.isArray(selectedResume?.education)
                            ? selectedResume.education.filter(
                                (item) =>
                                  item?.degree ||
                                  item?.institution ||
                                  item?.fieldOfStudy
                              ).length
                            : 0}
                        </p>
                      </div>

                      <div className="rounded-2xl border border-white/10 bg-dark-2 p-4 text-center">
                        <p className="text-xs text-slate-400">Experience</p>
                        <p className="mt-2 text-2xl font-bold text-white">
                          {Array.isArray(selectedResume?.experience)
                            ? selectedResume.experience.filter(
                                (item) => item?.role || item?.company
                              ).length
                            : 0}
                        </p>
                      </div>

                      <div className="rounded-2xl border border-white/10 bg-dark-2 p-4 text-center">
                        <p className="text-xs text-slate-400">Projects</p>
                        <p className="mt-2 text-2xl font-bold text-white">
                          {Array.isArray(selectedResume?.projects)
                            ? selectedResume.projects.filter(
                                (item) => item?.title || item?.techStack
                              ).length
                            : 0}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap gap-3">
                  <button
                    onClick={() =>
                      navigate(`/resume-builder/edit/${selectedResume._id}`)
                    }
                    className="inline-flex items-center gap-2 rounded-2xl bg-coral-600 px-5 py-3 font-semibold text-white hover:bg-coral-700"
                  >
                    <Pencil size={16} />
                    Edit Resume
                  </button>

                  <button
                    onClick={() => handleDownloadPdf(selectedResume)}
                    className="inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-5 py-3 font-semibold text-white hover:bg-emerald-700"
                  >
                    <FileDown size={16} />
                    Download PDF
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default ResumeDashboard;