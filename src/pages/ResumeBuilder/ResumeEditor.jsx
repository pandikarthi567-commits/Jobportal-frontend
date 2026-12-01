/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable no-unused-vars */
import React, { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Save,
  Download,
  LayoutTemplate,
  User,
  GraduationCap,
  Briefcase,
  FolderKanban,
  Wrench,
  Languages,
  Award,
  Link as LinkIcon,
  Mail,
  Phone,
  MapPin,
  Globe,
  Github,
  Sparkles,
  Trash2,
  Plus,
  CheckCircle2,
  Circle,
  FileText,
} from "lucide-react";
import { toast } from "react-hot-toast";
import api from "../utils/axiosConfig";
import JobPortalHeader from "../JobSeeker/JobPortalHeader";

const TEMPLATE_OPTIONS = [
  { id: "blank", label: "Create Blank Resume" },
  { id: "classic-minimalist", label: "Black and White Minimalist" },
  { id: "simple-infographic", label: "Simple Infographic Resume" },
  { id: "simple-business", label: "Simple Business Resume" },
  { id: "student-gray", label: "Student Gray Resume" },
  { id: "science-engineering", label: "Science & Engineering Resume" },
  { id: "blue-professional", label: "Blue Professional CV" },
  { id: "student-teal", label: "Student Teal Resume" },
  { id: "blue-gray-professional", label: "Blue Gray Professional" },
  { id: "black-white-minimal", label: "Black White Minimal CV" },
  { id: "gray-white-clean", label: "Gray White Clean Resume" },
  { id: "modern-cv", label: "Modern Professional CV" },
  { id: "deep-purple", label: "Deep Purple Professional" },
];

const emptyEducation = {
  degree: "",
  institution: "",
  fieldOfStudy: "",
  location: "",
  startDate: "",
  endDate: "",
  score: "",
  description: "",
};

const emptyExperience = {
  role: "",
  company: "",
  location: "",
  startDate: "",
  endDate: "",
  description: "",
};

const emptyProject = {
  title: "",
  techStack: "",
  link: "",
  description: "",
};

const emptyPersonalInfo = {
  fullName: "",
  jobTitle: "",
  email: "",
  phone: "",
  location: "",
  summary: "",
  linkedin: "",
  github: "",
  portfolio: "",
};

const pageVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: "easeOut" },
  },
};

const sectionVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35 } },
};

const STEP_ITEMS = [
  { id: "template", label: "Template", icon: LayoutTemplate },
  { id: "personal", label: "Personal", icon: User },
  { id: "education", label: "Education", icon: GraduationCap },
  { id: "experience", label: "Experience", icon: Briefcase },
  { id: "projects", label: "Projects", icon: FolderKanban },
  { id: "skills", label: "Skills", icon: Wrench },
  { id: "languages", label: "Languages", icon: Languages },
  { id: "certifications", label: "Certificates", icon: Award },
  { id: "preview", label: "Preview", icon: FileText },
];

const ResumeEditor = () => {
  const { resumeId } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [changingTemplate, setChangingTemplate] = useState(false);
  const [autoSaving, setAutoSaving] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState(null);
  const [activeStep, setActiveStep] = useState("template");
  const [headerSearch, setHeaderSearch] = useState("");

  const initializedRef = useRef(false);
  const autosaveTimerRef = useRef(null);
  const latestFormRef = useRef(null);

  const sectionRefs = {
    template: useRef(null),
    personal: useRef(null),
    education: useRef(null),
    experience: useRef(null),
    projects: useRef(null),
    skills: useRef(null),
    languages: useRef(null),
    certifications: useRef(null),
    preview: useRef(null),
  };

  const [form, setForm] = useState({
    title: "",
    templateId: "blank",
    personalInfo: { ...emptyPersonalInfo },
    education: [{ ...emptyEducation }],
    experience: [{ ...emptyExperience }],
    projects: [{ ...emptyProject }],
    skills: [],
    languages: [],
    certifications: [],
  });

  const [selectedTemplateId, setSelectedTemplateId] = useState("blank");

  const getStoredToken = () =>
    localStorage.getItem("token") ||
    localStorage.getItem("userToken") ||
    localStorage.getItem("authToken");

  const clearSessionAndRedirect = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("userToken");
    localStorage.removeItem("authToken");
    navigate("/login");
  }, [navigate]);

  const buildPayload = useCallback((data) => {
    return {
      title: data.title,
      personalInfo: {
        fullName: data.personalInfo.fullName,
        jobTitle: data.personalInfo.jobTitle,
        email: data.personalInfo.email,
        phone: data.personalInfo.phone,
        location: data.personalInfo.location,
        summary: data.personalInfo.summary,
        linkedin: data.personalInfo.linkedin,
        github: data.personalInfo.github,
        portfolio: data.personalInfo.portfolio,
      },
      education: data.education.filter(
        (item) =>
          item.degree ||
          item.institution ||
          item.fieldOfStudy ||
          item.location ||
          item.startDate ||
          item.endDate ||
          item.score ||
          item.description
      ),
      experience: data.experience.filter(
        (item) =>
          item.role ||
          item.company ||
          item.location ||
          item.startDate ||
          item.endDate ||
          item.description
      ),
      projects: data.projects.filter(
        (item) => item.title || item.techStack || item.link || item.description
      ),
      skills: data.skills,
      languages: data.languages,
      certifications: data.certifications,
    };
  }, []);

  const fetchResume = useCallback(async () => {
    try {
      if (!resumeId || resumeId === "undefined") {
        toast.error("Invalid resume ID");
        navigate("/resume-builder");
        return;
      }

      setLoading(true);

      const { data } = await api.get(`/api/resumes/${resumeId}`);
      const resumeData = data?.resume;

      if (!resumeData) {
        toast.error("Resume not found");
        navigate("/resume-builder");
        return;
      }

      const normalizedForm = {
        title: resumeData.title || "",
        templateId: resumeData.templateId || "blank",
        personalInfo: {
          fullName: resumeData?.personalInfo?.fullName || "",
          jobTitle: resumeData?.personalInfo?.jobTitle || "",
          email: resumeData?.personalInfo?.email || "",
          phone: resumeData?.personalInfo?.phone || "",
          location: resumeData?.personalInfo?.location || "",
          summary: resumeData?.personalInfo?.summary || "",
          linkedin: resumeData?.personalInfo?.linkedin || "",
          github: resumeData?.personalInfo?.github || "",
          portfolio: resumeData?.personalInfo?.portfolio || "",
        },
        education:
          Array.isArray(resumeData.education) && resumeData.education.length > 0
            ? resumeData.education.map((item) => ({
                degree: item?.degree || "",
                institution: item?.institution || "",
                fieldOfStudy: item?.fieldOfStudy || "",
                location: item?.location || "",
                startDate: item?.startDate || "",
                endDate: item?.endDate || "",
                score: item?.score || "",
                description: item?.description || "",
              }))
            : [{ ...emptyEducation }],
        experience:
          Array.isArray(resumeData.experience) && resumeData.experience.length > 0
            ? resumeData.experience.map((item) => ({
                role: item?.role || "",
                company: item?.company || "",
                location: item?.location || "",
                startDate: item?.startDate || "",
                endDate: item?.endDate || "",
                description: item?.description || "",
              }))
            : [{ ...emptyExperience }],
        projects:
          Array.isArray(resumeData.projects) && resumeData.projects.length > 0
            ? resumeData.projects.map((item) => ({
                title: item?.title || "",
                techStack: item?.techStack || "",
                link: item?.link || "",
                description: item?.description || "",
              }))
            : [{ ...emptyProject }],
        skills: Array.isArray(resumeData.skills) ? resumeData.skills : [],
        languages: Array.isArray(resumeData.languages) ? resumeData.languages : [],
        certifications: Array.isArray(resumeData.certifications)
          ? resumeData.certifications
          : [],
      };

      setForm(normalizedForm);
      latestFormRef.current = normalizedForm;
      setSelectedTemplateId(normalizedForm.templateId);
      initializedRef.current = true;
    } catch (error) {
      console.error("fetchResume error:", error);

      if (error?.response?.status === 400) {
        toast.error("Invalid resume ID");
        navigate("/resume-builder");
        return;
      }

      if (error?.response?.status === 401) {
        toast.error("Session expired. Please login again.");
        clearSessionAndRedirect();
        return;
      }

      if (error?.response?.status === 404) {
        toast.error("Resume not found");
        navigate("/resume-builder");
        return;
      }

      toast.error(error?.response?.data?.message || "Failed to load resume");
    } finally {
      setLoading(false);
    }
  }, [resumeId, navigate, clearSessionAndRedirect]);

  useEffect(() => {
    const token = getStoredToken();

    if (!token) {
      toast.error("Please login first");
      navigate("/login");
      return;
    }

    if (!resumeId || resumeId === "undefined") {
      toast.error("Resume ID is missing");
      navigate("/resume-builder");
      return;
    }

    fetchResume();
  }, [resumeId, navigate, fetchResume]);

  useEffect(() => {
    if (!loading && searchParams.get("download") === "true") {
      const timer = setTimeout(() => {
        window.print();
      }, 900);

      return () => clearTimeout(timer);
    }
  }, [loading, searchParams]);

  const autoSaveNow = useCallback(async () => {
    if (!resumeId || !initializedRef.current || saving) return;

    try {
      setAutoSaving(true);
      await api.put(`/api/resumes/${resumeId}`, buildPayload(latestFormRef.current));
      setLastSavedAt(new Date());
    } catch (error) {
      console.error("Autosave error:", error);
    } finally {
      setAutoSaving(false);
    }
  }, [resumeId, buildPayload, saving]);

  useEffect(() => {
    latestFormRef.current = form;
  }, [form]);

  useEffect(() => {
    if (!initializedRef.current) return;

    if (autosaveTimerRef.current) {
      clearTimeout(autosaveTimerRef.current);
    }

    autosaveTimerRef.current = setTimeout(() => {
      autoSaveNow();
    }, 1500);

    return () => {
      if (autosaveTimerRef.current) clearTimeout(autosaveTimerRef.current);
    };
  }, [form, autoSaveNow]);

  useEffect(() => {
    const handleScroll = () => {
      const entries = STEP_ITEMS.map((step) => {
        const el = sectionRefs[step.id]?.current;
        if (!el) return null;
        const rect = el.getBoundingClientRect();
        return {
          id: step.id,
          distance: Math.abs(rect.top - 120),
        };
      }).filter(Boolean);

      if (entries.length) {
        entries.sort((a, b) => a.distance - b.distance);
        setActiveStep(entries[0].id);
      }
    };

    window.addEventListener("scroll", handleScroll);
    handleScroll();

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToSection = (id) => {
    sectionRefs[id]?.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const handlePersonalChange = (key, value) => {
    setForm((prev) => ({
      ...prev,
      personalInfo: {
        ...prev.personalInfo,
        [key]: value,
      },
    }));
  };

  const handleTitleChange = (value) => {
    setForm((prev) => ({
      ...prev,
      title: value,
    }));
  };

  const handleArrayItemChange = (section, index, key, value) => {
    setForm((prev) => {
      const updated = [...prev[section]];
      updated[index] = {
        ...updated[index],
        [key]: value,
      };

      return {
        ...prev,
        [section]: updated,
      };
    });
  };

  const addArrayItem = (section) => {
    const defaults = {
      education: { ...emptyEducation },
      experience: { ...emptyExperience },
      projects: { ...emptyProject },
    };

    setForm((prev) => ({
      ...prev,
      [section]: [...prev[section], defaults[section]],
    }));
  };

  const removeArrayItem = (section, index) => {
    setForm((prev) => {
      const updated = [...prev[section]];
      updated.splice(index, 1);

      if (updated.length === 0) {
        const fallback = {
          education: [{ ...emptyEducation }],
          experience: [{ ...emptyExperience }],
          projects: [{ ...emptyProject }],
        };

        return {
          ...prev,
          [section]: fallback[section],
        };
      }

      return {
        ...prev,
        [section]: updated,
      };
    });
  };

  const handleTagInput = (section, value) => {
    const arr = value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    setForm((prev) => ({
      ...prev,
      [section]: arr,
    }));
  };

  const handleSave = async () => {
    try {
      if (!resumeId || resumeId === "undefined") {
        toast.error("Invalid resume ID");
        return;
      }

      setSaving(true);

      await api.put(`/api/resumes/${resumeId}`, buildPayload(form));

      setLastSavedAt(new Date());
      toast.success("Resume details updated successfully");
    } catch (error) {
      console.error("handleSave error:", error);

      if (error?.response?.status === 401) {
        toast.error("Session expired. Please login again.");
        clearSessionAndRedirect();
        return;
      }

      toast.error(error?.response?.data?.message || "Failed to save resume");
    } finally {
      setSaving(false);
    }
  };

  const handleTemplateChange = async () => {
    if (!resumeId || resumeId === "undefined") {
      toast.error("Invalid resume ID");
      return;
    }

    if (selectedTemplateId === form.templateId) {
      toast("You already selected this template");
      return;
    }

    try {
      setChangingTemplate(true);

      await api.patch(`/api/resumes/${resumeId}/template`, {
        templateId: selectedTemplateId,
      });

      setForm((prev) => ({
        ...prev,
        templateId: selectedTemplateId,
      }));

      toast.success("Template changed successfully");
    } catch (error) {
      console.error("handleTemplateChange error:", error);

      if (error?.response?.status === 401) {
        toast.error("Session expired. Please login again.");
        clearSessionAndRedirect();
        return;
      }

      toast.error(error?.response?.data?.message || "Failed to change template");
    } finally {
      setChangingTemplate(false);
    }
  };

  const completionPercentage = useMemo(() => {
    let score = 0;

    if (form.personalInfo.fullName) score += 8;
    if (form.personalInfo.jobTitle) score += 6;
    if (form.personalInfo.email) score += 8;
    if (form.personalInfo.phone) score += 8;
    if (form.personalInfo.location) score += 6;
    if (form.personalInfo.summary) score += 12;
    if (form.personalInfo.linkedin) score += 4;
    if (form.personalInfo.github) score += 4;
    if (form.personalInfo.portfolio) score += 4;

    if (
      form.education.some(
        (e) => e.degree || e.institution || e.fieldOfStudy || e.score
      )
    ) {
      score += 14;
    }

    if (
      form.projects.some(
        (p) => p.title || p.techStack || p.link || p.description
      )
    ) {
      score += 12;
    }

    if (
      form.experience.some(
        (e) => e.role || e.company || e.location || e.description
      )
    ) {
      score += 12;
    }

    if (form.skills.length) score += 8;
    if (form.languages.length) score += 4;
    if (form.certifications.length) score += 4;

    return Math.min(score, 100);
  }, [form]);

  const completionStrength = useMemo(() => {
    if (completionPercentage < 40) return "Low";
    if (completionPercentage < 75) return "Medium";
    return "High";
  }, [completionPercentage]);

  if (loading) {
    return (
      <div className="min-h-screen bg-dark-2">
        <JobPortalHeader
          searchTerm={headerSearch}
          setSearchTerm={setHeaderSearch}
          showSearch={false}
          title="Job Portal"
          subtitle="Professional Hiring Platform"
          dashboardRoute="/"
          profileRoute="/profile"
          savedJobsRoute="/saved-jobs"
          appliedJobsRoute="/applied-jobs"
          resumeBuilderRoute="/resume-builder"
        />
        <div className="flex min-h-[calc(100vh-88px)] items-center justify-center px-4 text-lg font-semibold text-slate-300">
          Loading resume editor...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark-2 text-white print:bg-white">
      <div className="print:hidden">
        <JobPortalHeader
          searchTerm={headerSearch}
          setSearchTerm={setHeaderSearch}
          showSearch={false}
          title="Job Portal"
          subtitle="Professional Hiring Platform"
          dashboardRoute="/"
          profileRoute="/profile"
          savedJobsRoute="/saved-jobs"
          appliedJobsRoute="/applied-jobs"
          resumeBuilderRoute="/resume-builder"
        />
      </div>

      <div className="px-4 py-6 print:px-0 print:py-0">
        <div className="pointer-events-none fixed inset-0 overflow-hidden print:hidden">
          <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-coral-500/10 blur-3xl" />
          <div className="absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-indigo-500/10 blur-3xl" />
          <div className="absolute left-1/2 top-1/4 h-80 w-80 -translate-x-1/2 rounded-full bg-coral-400/5 blur-3xl" />
        </div>

        <motion.div
          variants={pageVariants}
          initial="hidden"
          animate="visible"
          className="relative mx-auto max-w-400 print:max-w-full"
        >
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
            <button
              onClick={() => navigate("/resume-builder")}
              className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-slate-200 shadow-sm backdrop-blur transition hover:bg-white/10"
            >
              <ArrowLeft size={16} />
              Back
            </button>

            <div className="flex flex-wrap items-center gap-3">
              <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-xs text-slate-300">
                {autoSaving
                  ? "Autosaving..."
                  : lastSavedAt
                  ? `Last saved ${lastSavedAt.toLocaleTimeString()}`
                  : "Not saved yet"}
              </div>

              <button
                onClick={handleSave}
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-2xl bg-coral-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-coral-700 disabled:opacity-70"
              >
                <Save size={16} />
                {saving ? "Saving..." : "Save"}
              </button>

              <button
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
              >
                <Download size={16} />
                Download PDF
              </button>
            </div>
          </div>

          <div className="grid gap-6 xl:grid-cols-[260px_1fr_0.9fr] print:grid-cols-1">
            <aside className="hidden xl:block print:hidden">
              <div className="sticky top-24 rounded-[28px] border border-white/10 bg-white/5 p-5 shadow-xl backdrop-blur">
                <div className="mb-5 flex items-center gap-2">
                  <Sparkles size={18} className="text-coral-400" />
                  <h3 className="text-lg font-bold text-white">Editor Steps</h3>
                </div>

                <div className="space-y-2">
                  {STEP_ITEMS.map((step) => {
                    const Icon = step.icon;
                    const isActive = activeStep === step.id;

                    return (
                      <button
                        key={step.id}
                        onClick={() => scrollToSection(step.id)}
                        className={`flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-left transition ${
                          isActive
                            ? "bg-coral-500/15 text-coral-300"
                            : "text-slate-300 hover:bg-white/5"
                        }`}
                      >
                        <div
                          className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                            isActive ? "bg-coral-500/20" : "bg-white/5"
                          }`}
                        >
                          <Icon size={16} />
                        </div>
                        <div className="flex-1 text-sm font-medium">
                          {step.label}
                        </div>
                        {isActive ? (
                          <CheckCircle2 size={16} className="text-coral-300" />
                        ) : (
                          <Circle size={14} className="text-slate-500" />
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-6 rounded-2xl border border-white/10 bg-dark-2 p-4">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-sm font-medium text-slate-300">
                      Completion
                    </span>
                    <span
                      className={`text-sm font-bold ${
                        completionStrength === "High"
                          ? "text-emerald-400"
                          : completionStrength === "Medium"
                          ? "text-amber-400"
                          : "text-red-400"
                      }`}
                    >
                      {completionStrength}
                    </span>
                  </div>

                  <div className="h-3 overflow-hidden rounded-full bg-white/10">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${completionPercentage}%` }}
                      transition={{ duration: 0.6, ease: "easeOut" }}
                      className="h-full rounded-full bg-linear-to-r from-coral-500 via-coral-400 to-emerald-400"
                    />
                  </div>

                  <p className="mt-2 text-xs text-slate-400">
                    {completionPercentage}% profile completed
                  </p>
                </div>
              </div>
            </aside>

            <div className="space-y-6 print:hidden">
              <MotionSection innerRef={sectionRefs.template}>
                <SectionCard
                  title="Template Selection"
                  icon={<LayoutTemplate size={18} className="text-coral-400" />}
                >
                  <div className="grid gap-4 md:grid-cols-[1fr_auto]">
                    <select
                      value={selectedTemplateId}
                      onChange={(e) => setSelectedTemplateId(e.target.value)}
                      className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-4 text-sm text-white outline-none transition focus:border-coral-400 focus:bg-white/[0.07]"
                    >
                      {TEMPLATE_OPTIONS.map((template) => (
                        <option
                          key={template.id}
                          value={template.id}
                          className="bg-slate-900 text-white"
                        >
                          {template.label}
                        </option>
                      ))}
                    </select>

                    <button
                      onClick={handleTemplateChange}
                      disabled={changingTemplate}
                      className="rounded-2xl border border-white/10 bg-white/5 px-4 py-4 text-sm font-semibold text-slate-200 shadow-sm transition hover:bg-white/10 disabled:opacity-70"
                    >
                      {changingTemplate ? "Changing..." : "Apply Template"}
                    </button>
                  </div>

                  <p className="mt-3 text-sm text-slate-400">
                    Selected layout stays fixed until you apply another template.
                  </p>
                </SectionCard>
              </MotionSection>

              <MotionSection innerRef={sectionRefs.personal}>
                <SectionCard
                  title="Personal Details"
                  icon={<User size={18} className="text-coral-400" />}
                >
                  <div className="grid gap-4 md:grid-cols-2">
                    <FloatingInput
                      value={form.title}
                      onChange={(e) => handleTitleChange(e.target.value)}
                      label="Resume title"
                      className="md:col-span-2"
                    />
                    <FloatingInput
                      value={form.personalInfo.fullName}
                      onChange={(e) =>
                        handlePersonalChange("fullName", e.target.value)
                      }
                      label="Full name"
                    />
                    <FloatingInput
                      value={form.personalInfo.jobTitle}
                      onChange={(e) =>
                        handlePersonalChange("jobTitle", e.target.value)
                      }
                      label="Job title"
                    />
                    <FloatingInput
                      value={form.personalInfo.email}
                      onChange={(e) =>
                        handlePersonalChange("email", e.target.value)
                      }
                      label="Email"
                    />
                    <FloatingInput
                      value={form.personalInfo.phone}
                      onChange={(e) =>
                        handlePersonalChange("phone", e.target.value)
                      }
                      label="Phone"
                    />
                    <FloatingInput
                      value={form.personalInfo.location}
                      onChange={(e) =>
                        handlePersonalChange("location", e.target.value)
                      }
                      label="Location"
                      className="md:col-span-2"
                    />
                    <FloatingInput
                      value={form.personalInfo.linkedin}
                      onChange={(e) =>
                        handlePersonalChange("linkedin", e.target.value)
                      }
                      label="LinkedIn URL"
                    />
                    <FloatingInput
                      value={form.personalInfo.github}
                      onChange={(e) =>
                        handlePersonalChange("github", e.target.value)
                      }
                      label="GitHub URL"
                    />
                    <FloatingInput
                      value={form.personalInfo.portfolio}
                      onChange={(e) =>
                        handlePersonalChange("portfolio", e.target.value)
                      }
                      label="Portfolio URL"
                      className="md:col-span-2"
                    />
                    <FloatingTextarea
                      rows={5}
                      value={form.personalInfo.summary}
                      onChange={(e) =>
                        handlePersonalChange("summary", e.target.value)
                      }
                      label="Professional summary"
                      className="md:col-span-2"
                    />
                  </div>
                </SectionCard>
              </MotionSection>

              <MotionSection innerRef={sectionRefs.education}>
                <SectionRepeater
                  title="Education"
                  icon={<GraduationCap size={18} className="text-coral-400" />}
                  buttonText="Add Education"
                  onAdd={() => addArrayItem("education")}
                >
                  {form.education.map((item, index) => (
                    <RepeatCard
                      key={index}
                      onRemove={() => removeArrayItem("education", index)}
                    >
                      <div className="grid gap-4 md:grid-cols-2">
                        <FloatingInput
                          value={item.degree}
                          onChange={(e) =>
                            handleArrayItemChange(
                              "education",
                              index,
                              "degree",
                              e.target.value
                            )
                          }
                          label="Degree"
                        />
                        <FloatingInput
                          value={item.institution}
                          onChange={(e) =>
                            handleArrayItemChange(
                              "education",
                              index,
                              "institution",
                              e.target.value
                            )
                          }
                          label="Institution"
                        />
                        <FloatingInput
                          value={item.fieldOfStudy}
                          onChange={(e) =>
                            handleArrayItemChange(
                              "education",
                              index,
                              "fieldOfStudy",
                              e.target.value
                            )
                          }
                          label="Field of study"
                        />
                        <FloatingInput
                          value={item.location}
                          onChange={(e) =>
                            handleArrayItemChange(
                              "education",
                              index,
                              "location",
                              e.target.value
                            )
                          }
                          label="Location"
                        />
                        <FloatingInput
                          value={item.score}
                          onChange={(e) =>
                            handleArrayItemChange(
                              "education",
                              index,
                              "score",
                              e.target.value
                            )
                          }
                          label="CGPA / Percentage"
                        />
                        <FloatingInput
                          value={item.startDate}
                          onChange={(e) =>
                            handleArrayItemChange(
                              "education",
                              index,
                              "startDate",
                              e.target.value
                            )
                          }
                          label="Start date"
                        />
                        <FloatingInput
                          value={item.endDate}
                          onChange={(e) =>
                            handleArrayItemChange(
                              "education",
                              index,
                              "endDate",
                              e.target.value
                            )
                          }
                          label="End date"
                          className="md:col-span-2"
                        />
                        <FloatingTextarea
                          rows={4}
                          value={item.description}
                          onChange={(e) =>
                            handleArrayItemChange(
                              "education",
                              index,
                              "description",
                              e.target.value
                            )
                          }
                          label="Education description"
                          className="md:col-span-2"
                        />
                      </div>
                    </RepeatCard>
                  ))}
                </SectionRepeater>
              </MotionSection>

              <MotionSection innerRef={sectionRefs.experience}>
                <SectionRepeater
                  title="Experience"
                  icon={<Briefcase size={18} className="text-coral-400" />}
                  buttonText="Add Experience"
                  onAdd={() => addArrayItem("experience")}
                >
                  {form.experience.map((item, index) => (
                    <RepeatCard
                      key={index}
                      onRemove={() => removeArrayItem("experience", index)}
                    >
                      <div className="grid gap-4 md:grid-cols-2">
                        <FloatingInput
                          value={item.role}
                          onChange={(e) =>
                            handleArrayItemChange(
                              "experience",
                              index,
                              "role",
                              e.target.value
                            )
                          }
                          label="Role / Designation"
                        />
                        <FloatingInput
                          value={item.company}
                          onChange={(e) =>
                            handleArrayItemChange(
                              "experience",
                              index,
                              "company",
                              e.target.value
                            )
                          }
                          label="Company"
                        />
                        <FloatingInput
                          value={item.location}
                          onChange={(e) =>
                            handleArrayItemChange(
                              "experience",
                              index,
                              "location",
                              e.target.value
                            )
                          }
                          label="Location"
                        />
                        <FloatingInput
                          value={item.startDate}
                          onChange={(e) =>
                            handleArrayItemChange(
                              "experience",
                              index,
                              "startDate",
                              e.target.value
                            )
                          }
                          label="Start date"
                        />
                        <FloatingInput
                          value={item.endDate}
                          onChange={(e) =>
                            handleArrayItemChange(
                              "experience",
                              index,
                              "endDate",
                              e.target.value
                            )
                          }
                          label="End date"
                          className="md:col-span-2"
                        />
                        <FloatingTextarea
                          rows={4}
                          value={item.description}
                          onChange={(e) =>
                            handleArrayItemChange(
                              "experience",
                              index,
                              "description",
                              e.target.value
                            )
                          }
                          label="Describe your work"
                          className="md:col-span-2"
                        />
                      </div>
                    </RepeatCard>
                  ))}
                </SectionRepeater>
              </MotionSection>

              <MotionSection innerRef={sectionRefs.projects}>
                <SectionRepeater
                  title="Projects"
                  icon={<FolderKanban size={18} className="text-coral-400" />}
                  buttonText="Add Project"
                  onAdd={() => addArrayItem("projects")}
                >
                  {form.projects.map((item, index) => (
                    <RepeatCard
                      key={index}
                      onRemove={() => removeArrayItem("projects", index)}
                    >
                      <div className="grid gap-4 md:grid-cols-2">
                        <FloatingInput
                          value={item.title}
                          onChange={(e) =>
                            handleArrayItemChange(
                              "projects",
                              index,
                              "title",
                              e.target.value
                            )
                          }
                          label="Project title"
                        />
                        <FloatingInput
                          value={item.techStack}
                          onChange={(e) =>
                            handleArrayItemChange(
                              "projects",
                              index,
                              "techStack",
                              e.target.value
                            )
                          }
                          label="Tech stack"
                        />
                        <FloatingInput
                          value={item.link}
                          onChange={(e) =>
                            handleArrayItemChange(
                              "projects",
                              index,
                              "link",
                              e.target.value
                            )
                          }
                          label="Project link"
                          className="md:col-span-2"
                        />
                        <FloatingTextarea
                          rows={4}
                          value={item.description}
                          onChange={(e) =>
                            handleArrayItemChange(
                              "projects",
                              index,
                              "description",
                              e.target.value
                            )
                          }
                          label="Project description"
                          className="md:col-span-2"
                        />
                      </div>
                    </RepeatCard>
                  ))}
                </SectionRepeater>
              </MotionSection>

              <MotionSection innerRef={sectionRefs.skills}>
                <SectionCard
                  title="Skills"
                  icon={<Wrench size={18} className="text-coral-400" />}
                >
                  <FloatingInput
                    value={form.skills.join(", ")}
                    onChange={(e) => handleTagInput("skills", e.target.value)}
                    label="React, Node.js, MongoDB, Tailwind CSS"
                  />
                </SectionCard>
              </MotionSection>

              <MotionSection innerRef={sectionRefs.languages}>
                <SectionCard
                  title="Languages"
                  icon={<Languages size={18} className="text-coral-400" />}
                >
                  <FloatingInput
                    value={form.languages.join(", ")}
                    onChange={(e) => handleTagInput("languages", e.target.value)}
                    label="English, Tamil"
                  />
                </SectionCard>
              </MotionSection>

              <MotionSection innerRef={sectionRefs.certifications}>
                <SectionCard
                  title="Certifications"
                  icon={<Award size={18} className="text-coral-400" />}
                >
                  <FloatingInput
                    value={form.certifications.join(", ")}
                    onChange={(e) =>
                      handleTagInput("certifications", e.target.value)
                    }
                    label="AWS Cloud Practitioner, Java Certificate"
                  />
                </SectionCard>
              </MotionSection>
            </div>

            <div ref={sectionRefs.preview} className="print:w-full">
              <div className="mb-4 rounded-3xl border border-white/10 bg-white/5 p-4 print:hidden">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <p className="text-sm font-medium text-slate-300">
                    Resume Strength{" "}
                    <span
                      className={`font-bold ${
                        completionStrength === "High"
                          ? "text-emerald-400"
                          : completionStrength === "Medium"
                          ? "text-amber-400"
                          : "text-red-400"
                      }`}
                    >
                      {completionStrength}
                    </span>
                  </p>

                  <p className="text-sm font-medium text-slate-300">
                    Template:{" "}
                    <span className="font-bold text-white">
                      {getTemplateLabel(form.templateId)}
                    </span>
                  </p>
                </div>

                <div className="h-3 overflow-hidden rounded-full bg-white/10">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${completionPercentage}%` }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                    className="h-full rounded-full bg-linear-to-r from-coral-500 via-coral-400 to-emerald-400"
                  />
                </div>

                <p className="mt-2 text-xs text-slate-400">
                  Completion: {completionPercentage}%
                </p>
              </div>

              <div className="sticky top-24 rounded-[28px] border border-white/10 bg-white/5 p-4 shadow-sm backdrop-blur print:static print:rounded-none print:border-0 print:bg-transparent print:p-0 print:shadow-none">
                <ResumePreview resume={form} />
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

const MotionSection = ({ children, innerRef }) => (
  <motion.div
    ref={innerRef}
    variants={sectionVariants}
    initial="hidden"
    animate="visible"
    className="scroll-mt-24"
  >
    {children}
  </motion.div>
);

const SectionCard = ({ title, icon, children }) => (
  <section className="rounded-[28px] border border-white/10 bg-white/5 p-6 shadow-sm backdrop-blur">
    <div className="mb-4 flex items-center gap-2">
      {icon}
      <h2 className="text-2xl font-bold text-white">{title}</h2>
    </div>
    {children}
  </section>
);

const SectionRepeater = ({ title, icon, buttonText, onAdd, children }) => (
  <section className="rounded-[28px] border border-white/10 bg-white/5 p-6 shadow-sm backdrop-blur">
    <div className="mb-4 flex items-center justify-between">
      <div className="flex items-center gap-2">
        {icon}
        <h2 className="text-2xl font-bold text-white">{title}</h2>
      </div>

      <button
        onClick={onAdd}
        className="inline-flex items-center gap-2 rounded-2xl bg-coral-500/10 px-4 py-2 text-sm font-semibold text-coral-300 transition hover:bg-coral-500/20"
      >
        <Plus size={16} />
        {buttonText}
      </button>
    </div>

    <div className="space-y-5">{children}</div>
  </section>
);

const RepeatCard = ({ children, onRemove }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    className="rounded-3xl border border-white/10 bg-dark-2 p-4"
  >
    {children}
    <button
      onClick={onRemove}
      className="mt-4 inline-flex items-center gap-2 rounded-xl bg-red-500/10 px-4 py-2 text-sm font-semibold text-red-300 transition hover:bg-red-500/20"
    >
      <Trash2 size={14} />
      Remove
    </button>
  </motion.div>
);

const FloatingInput = ({
  label,
  className = "",
  value,
  onChange,
  type = "text",
}) => {
  const hasValue =
    value !== undefined && value !== null && String(value).length > 0;

  return (
    <div className={`relative ${className}`}>
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder=" "
        className="peer w-full rounded-2xl border border-white/10 bg-white/5 px-4 pb-3 pt-6 text-sm text-white outline-none transition placeholder:text-transparent focus:border-coral-400 focus:bg-white/[0.07]"
      />
      <label
        className={`pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm text-slate-400 transition-all duration-200
          peer-focus:top-3 peer-focus:text-xs peer-focus:text-coral-300
          ${hasValue ? "top-3 text-xs text-coral-300" : ""}`}
      >
        {label}
      </label>
    </div>
  );
};

const FloatingTextarea = ({
  label,
  className = "",
  value,
  onChange,
  rows = 4,
}) => {
  const hasValue =
    value !== undefined && value !== null && String(value).length > 0;

  return (
    <div className={`relative ${className}`}>
      <textarea
        rows={rows}
        value={value}
        onChange={onChange}
        placeholder=" "
        className="peer w-full rounded-2xl border border-white/10 bg-white/5 px-4 pb-3 pt-6 text-sm text-white outline-none transition placeholder:text-transparent focus:border-coral-400 focus:bg-white/[0.07]"
      />
      <label
        className={`pointer-events-none absolute left-4 top-6 text-sm text-slate-400 transition-all duration-200
          peer-focus:top-3 peer-focus:text-xs peer-focus:text-coral-300
          ${hasValue ? "top-3 text-xs text-coral-300" : ""}`}
      >
        {label}
      </label>
    </div>
  );
};

const getTemplateLabel = (templateId) => {
  const found = TEMPLATE_OPTIONS.find((item) => item.id === templateId);
  return found ? found.label : "Resume Template";
};

const ResumePreview = ({ resume }) => {
  switch (resume.templateId) {
    case "classic-minimalist":
      return <ClassicMinimalistPreview resume={resume} />;
    case "student-gray":
      return <StudentGrayPreview resume={resume} />;
    case "blue-professional":
      return <BlueProfessionalPreview resume={resume} />;
    case "student-teal":
      return <StudentTealPreview resume={resume} />;
    case "black-white-minimal":
      return <ClassicMinimalistPreview resume={resume} />;
    case "gray-white-clean":
      return <StudentGrayPreview resume={resume} />;
    case "modern-cv":
      return <BlueProfessionalPreview resume={resume} />;
    case "simple-business":
      return <BlueProfessionalPreview resume={resume} />;
    case "simple-infographic":
      return <StudentTealPreview resume={resume} />;
    case "science-engineering":
      return <ClassicMinimalistPreview resume={resume} />;
    case "blue-gray-professional":
      return <BlueProfessionalPreview resume={resume} />;
    case "deep-purple":
      return <DeepPurplePreview resume={resume} />;
    case "blank":
    default:
      return <ClassicMinimalistPreview resume={resume} />;
  }
};

const SectionTitle = ({ children }) => (
  <h3 className="mb-2 border-b border-slate-300 pb-1 text-xs font-bold uppercase tracking-[0.2em] text-slate-700">
    {children}
  </h3>
);

const ContactLinks = ({ personalInfo, dark = false }) => {
  const textClass = dark ? "text-slate-200" : "text-slate-600";

  return (
    <div className={`space-y-1 text-xs ${textClass}`}>
      {personalInfo.email && (
        <p className="flex items-center gap-2">
          <Mail size={12} />
          {personalInfo.email}
        </p>
      )}
      {personalInfo.phone && (
        <p className="flex items-center gap-2">
          <Phone size={12} />
          {personalInfo.phone}
        </p>
      )}
      {personalInfo.location && (
        <p className="flex items-center gap-2">
          <MapPin size={12} />
          {personalInfo.location}
        </p>
      )}
      {personalInfo.linkedin && (
        <p className="flex items-center gap-2 break-all">
          <LinkIcon size={12} />
          {personalInfo.linkedin}
        </p>
      )}
      {personalInfo.github && (
        <p className="flex items-center gap-2 break-all">
          <Github size={12} />
          {personalInfo.github}
        </p>
      )}
      {personalInfo.portfolio && (
        <p className="flex items-center gap-2 break-all">
          <Globe size={12} />
          {personalInfo.portfolio}
        </p>
      )}
    </div>
  );
};

const ClassicMinimalistPreview = ({ resume }) => {
  const {
    personalInfo,
    education,
    experience,
    projects,
    skills,
    languages,
    certifications,
  } = resume;

  return (
    <div className="mx-auto min-h-280.75 w-full max-w-198.5 bg-white p-10 text-[13px] text-slate-900 shadow-[0_10px_35px_rgba(15,23,42,0.08)] print:min-h-0 print:shadow-none">
      <div className="border-b border-slate-300 pb-5 text-center">
        <h1 className="text-3xl font-bold uppercase tracking-wide">
          {personalInfo.fullName || "Your Name"}
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          {personalInfo.jobTitle || "Job Title"}
        </p>

        <div className="mt-3">
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-slate-600">
            {[personalInfo.email, personalInfo.phone, personalInfo.location]
              .filter(Boolean)
              .map((item, index) => (
                <span key={index}>{item}</span>
              ))}
          </div>

          <div className="mt-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-slate-500">
            {[personalInfo.linkedin, personalInfo.github, personalInfo.portfolio]
              .filter(Boolean)
              .map((item, index) => (
                <span key={index} className="break-all">
                  {item}
                </span>
              ))}
          </div>
        </div>
      </div>

      {personalInfo.summary && (
        <div className="mt-6">
          <SectionTitle>Profile Summary</SectionTitle>
          <p className="leading-6 text-slate-700">{personalInfo.summary}</p>
        </div>
      )}

      {education?.some(
        (e) =>
          e.degree ||
          e.institution ||
          e.fieldOfStudy ||
          e.score ||
          e.description
      ) && (
        <div className="mt-6">
          <SectionTitle>Education</SectionTitle>
          <div className="space-y-4">
            {education.map((item, index) =>
              item.degree ||
              item.institution ||
              item.fieldOfStudy ||
              item.score ||
              item.description ? (
                <div key={index}>
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-semibold">
                      {[item.degree, item.fieldOfStudy]
                        .filter(Boolean)
                        .join(" - ")}
                    </p>
                    <p className="text-xs text-slate-500">
                      {[item.startDate, item.endDate].filter(Boolean).join(" - ")}
                    </p>
                  </div>

                  <p className="text-slate-700">
                    {[item.institution, item.location].filter(Boolean).join(", ")}
                  </p>

                  {item.score && (
                    <p className="text-slate-500">Score: {item.score}</p>
                  )}

                  {item.description && (
                    <p className="mt-1 whitespace-pre-line leading-6 text-slate-700">
                      {item.description}
                    </p>
                  )}
                </div>
              ) : null
            )}
          </div>
        </div>
      )}

      {experience?.some(
        (e) =>
          e.role ||
          e.company ||
          e.location ||
          e.startDate ||
          e.endDate ||
          e.description
      ) && (
        <div className="mt-6">
          <SectionTitle>Experience</SectionTitle>
          <div className="space-y-4">
            {experience.map((item, index) =>
              item.role ||
              item.company ||
              item.location ||
              item.startDate ||
              item.endDate ||
              item.description ? (
                <div key={index}>
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-semibold">
                      {[item.role, item.company].filter(Boolean).join(" - ")}
                    </p>
                    <p className="text-xs text-slate-500">
                      {[item.startDate, item.endDate].filter(Boolean).join(" - ")}
                    </p>
                  </div>

                  {item.location && (
                    <p className="text-slate-600">{item.location}</p>
                  )}

                  {item.description && (
                    <p className="mt-1 whitespace-pre-line leading-6 text-slate-700">
                      {item.description}
                    </p>
                  )}
                </div>
              ) : null
            )}
          </div>
        </div>
      )}

      {projects?.some(
        (p) => p.title || p.techStack || p.link || p.description
      ) && (
        <div className="mt-6">
          <SectionTitle>Projects</SectionTitle>
          <div className="space-y-4">
            {projects.map((item, index) =>
              item.title || item.techStack || item.link || item.description ? (
                <div key={index}>
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-semibold">{item.title || "Project"}</p>
                    {item.link && (
                      <p className="break-all text-xs text-slate-500">
                        {item.link}
                      </p>
                    )}
                  </div>

                  {item.techStack && (
                    <p className="text-slate-600">Tech: {item.techStack}</p>
                  )}

                  {item.description && (
                    <p className="mt-1 whitespace-pre-line leading-6 text-slate-700">
                      {item.description}
                    </p>
                  )}
                </div>
              ) : null
            )}
          </div>
        </div>
      )}

      {skills?.length > 0 && (
        <div className="mt-6">
          <SectionTitle>Skills</SectionTitle>
          <p className="leading-6 text-slate-700">{skills.join(", ")}</p>
        </div>
      )}

      {languages?.length > 0 && (
        <div className="mt-6">
          <SectionTitle>Languages</SectionTitle>
          <p className="leading-6 text-slate-700">{languages.join(", ")}</p>
        </div>
      )}

      {certifications?.length > 0 && (
        <div className="mt-6">
          <SectionTitle>Certifications</SectionTitle>
          <p className="leading-6 text-slate-700">{certifications.join(", ")}</p>
        </div>
      )}
    </div>
  );
};

const StudentGrayPreview = ({ resume }) => {
  const {
    personalInfo,
    education,
    projects,
    skills,
    languages,
    certifications,
  } = resume;

  return (
    <div className="mx-auto min-h-280.75 w-full max-w-198.5 overflow-hidden bg-white text-[13px] text-slate-900 shadow-[0_10px_35px_rgba(15,23,42,0.08)] print:min-h-0 print:shadow-none">
      <div className="grid min-h-280.75 grid-cols-[220px_1fr] print:min-h-0">
        <div className="bg-slate-100 p-6">
          <h1 className="text-2xl font-bold">
            {personalInfo.fullName || "Your Name"}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {personalInfo.jobTitle || "Student / Fresher"}
          </p>

          <div className="mt-6">
            <SectionTitle>Contact</SectionTitle>
            <ContactLinks personalInfo={personalInfo} />
          </div>

          {skills?.length > 0 && (
            <div className="mt-6">
              <SectionTitle>Skills</SectionTitle>
              <ul className="list-disc space-y-1 pl-4">
                {skills.map((skill, idx) => (
                  <li key={idx}>{skill}</li>
                ))}
              </ul>
            </div>
          )}

          {languages?.length > 0 && (
            <div className="mt-6">
              <SectionTitle>Languages</SectionTitle>
              <ul className="list-disc space-y-1 pl-4">
                {languages.map((lang, idx) => (
                  <li key={idx}>{lang}</li>
                ))}
              </ul>
            </div>
          )}

          {certifications?.length > 0 && (
            <div className="mt-6">
              <SectionTitle>Certifications</SectionTitle>
              <ul className="list-disc space-y-1 pl-4">
                {certifications.map((cert, idx) => (
                  <li key={idx}>{cert}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="p-6">
          {personalInfo.summary && (
            <div>
              <SectionTitle>Profile</SectionTitle>
              <p className="leading-6 text-slate-700">{personalInfo.summary}</p>
            </div>
          )}

          {education?.some(
            (e) =>
              e.degree ||
              e.institution ||
              e.fieldOfStudy ||
              e.score ||
              e.description
          ) && (
            <div className="mt-6">
              <SectionTitle>Education</SectionTitle>
              <div className="space-y-4">
                {education.map((item, index) =>
                  item.degree ||
                  item.institution ||
                  item.fieldOfStudy ||
                  item.score ||
                  item.description ? (
                    <div key={index}>
                      <p className="font-semibold">
                        {[item.degree, item.fieldOfStudy]
                          .filter(Boolean)
                          .join(" - ")}
                      </p>
                      <p>
                        {[item.institution, item.location]
                          .filter(Boolean)
                          .join(", ")}
                      </p>
                      <p className="text-slate-500">
                        {[item.startDate, item.endDate].filter(Boolean).join(" - ")}
                      </p>
                      {item.score && (
                        <p className="text-slate-500">Score: {item.score}</p>
                      )}
                      {item.description && (
                        <p className="mt-1 leading-6 text-slate-700">
                          {item.description}
                        </p>
                      )}
                    </div>
                  ) : null
                )}
              </div>
            </div>
          )}

          {projects?.some(
            (p) => p.title || p.techStack || p.link || p.description
          ) && (
            <div className="mt-6">
              <SectionTitle>Projects</SectionTitle>
              <div className="space-y-4">
                {projects.map((item, index) =>
                  item.title || item.techStack || item.link || item.description ? (
                    <div key={index}>
                      <p className="font-semibold">{item.title || "Project"}</p>
                      {item.techStack && (
                        <p className="text-slate-600">{item.techStack}</p>
                      )}
                      {item.link && (
                        <p className="break-all text-xs text-slate-500">
                          {item.link}
                        </p>
                      )}
                      {item.description && (
                        <p className="mt-1 leading-6 text-slate-700">
                          {item.description}
                        </p>
                      )}
                    </div>
                  ) : null
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const BlueProfessionalPreview = ({ resume }) => {
  const {
    personalInfo,
    education,
    experience,
    projects,
    skills,
    certifications,
    languages,
  } = resume;

  return (
    <div className="mx-auto min-h-280.75 w-full max-w-198.5 overflow-hidden bg-white text-[13px] text-slate-900 shadow-[0_10px_35px_rgba(15,23,42,0.08)] print:min-h-0 print:shadow-none">
      <div className="bg-coral-800 px-8 py-7 text-white">
        <h1 className="text-3xl font-bold">
          {personalInfo.fullName || "Your Name"}
        </h1>
        <p className="mt-1 text-sm text-coral-100">
          {personalInfo.jobTitle || "Professional Title"}
        </p>

        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-coral-100">
          {[personalInfo.email, personalInfo.phone, personalInfo.location]
            .filter(Boolean)
            .map((item, index) => (
              <span key={index}>{item}</span>
            ))}
        </div>

        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-coral-200">
          {[personalInfo.linkedin, personalInfo.github, personalInfo.portfolio]
            .filter(Boolean)
            .map((item, index) => (
              <span key={index} className="break-all">
                {item}
              </span>
            ))}
        </div>
      </div>

      <div className="p-8">
        {personalInfo.summary && (
          <div>
            <SectionTitle>Professional Summary</SectionTitle>
            <p className="leading-6 text-slate-700">{personalInfo.summary}</p>
          </div>
        )}

        {skills?.length > 0 && (
          <div className="mt-6">
            <SectionTitle>Skills</SectionTitle>
            <div className="flex flex-wrap gap-2">
              {skills.map((skill, idx) => (
                <span
                  key={idx}
                  className="rounded-full bg-coral-50 px-3 py-1 text-xs font-medium text-coral-700"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}

        {experience?.some(
          (e) =>
            e.role ||
            e.company ||
            e.location ||
            e.startDate ||
            e.endDate ||
            e.description
        ) && (
          <div className="mt-6">
            <SectionTitle>Experience</SectionTitle>
            <div className="space-y-4">
              {experience.map((item, index) =>
                item.role ||
                item.company ||
                item.location ||
                item.startDate ||
                item.endDate ||
                item.description ? (
                  <div key={index}>
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-semibold">{item.role || "Role"}</p>
                      <p className="text-xs text-slate-500">
                        {[item.startDate, item.endDate].filter(Boolean).join(" - ")}
                      </p>
                    </div>
                    <p className="text-slate-700">
                      {[item.company, item.location].filter(Boolean).join(", ")}
                    </p>
                    {item.description && (
                      <p className="mt-1 leading-6 text-slate-700">
                        {item.description}
                      </p>
                    )}
                  </div>
                ) : null
              )}
            </div>
          </div>
        )}

        {education?.some(
          (e) =>
            e.degree ||
            e.institution ||
            e.fieldOfStudy ||
            e.score ||
            e.description
        ) && (
          <div className="mt-6">
            <SectionTitle>Education</SectionTitle>
            <div className="space-y-4">
              {education.map((item, index) =>
                item.degree ||
                item.institution ||
                item.fieldOfStudy ||
                item.score ||
                item.description ? (
                  <div key={index}>
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-semibold">
                        {[item.degree, item.fieldOfStudy]
                          .filter(Boolean)
                          .join(" - ")}
                      </p>
                      <p className="text-xs text-slate-500">
                        {[item.startDate, item.endDate].filter(Boolean).join(" - ")}
                      </p>
                    </div>
                    <p className="text-slate-700">
                      {[item.institution, item.location]
                        .filter(Boolean)
                        .join(", ")}
                    </p>
                    {item.score && (
                      <p className="text-slate-500">Score: {item.score}</p>
                    )}
                    {item.description && (
                      <p className="mt-1 leading-6 text-slate-700">
                        {item.description}
                      </p>
                    )}
                  </div>
                ) : null
              )}
            </div>
          </div>
        )}

        {projects?.some(
          (p) => p.title || p.techStack || p.link || p.description
        ) && (
          <div className="mt-6">
            <SectionTitle>Projects</SectionTitle>
            <div className="space-y-4">
              {projects.map((item, index) =>
                item.title || item.techStack || item.link || item.description ? (
                  <div key={index}>
                    <p className="font-semibold">{item.title || "Project"}</p>
                    {item.techStack && (
                      <p className="text-slate-600">Tech Stack: {item.techStack}</p>
                    )}
                    {item.link && (
                      <p className="break-all text-xs text-slate-500">
                        {item.link}
                      </p>
                    )}
                    {item.description && (
                      <p className="mt-1 leading-6 text-slate-700">
                        {item.description}
                      </p>
                    )}
                  </div>
                ) : null
              )}
            </div>
          </div>
        )}

        {certifications?.length > 0 && (
          <div className="mt-6">
            <SectionTitle>Certifications</SectionTitle>
            <p className="leading-6 text-slate-700">
              {certifications.join(", ")}
            </p>
          </div>
        )}

        {languages?.length > 0 && (
          <div className="mt-6">
            <SectionTitle>Languages</SectionTitle>
            <p className="leading-6 text-slate-700">{languages.join(", ")}</p>
          </div>
        )}
      </div>
    </div>
  );
};

const StudentTealPreview = ({ resume }) => {
  const {
    personalInfo,
    education,
    projects,
    skills,
    languages,
    certifications,
  } = resume;

  return (
    <div className="mx-auto min-h-280.75 w-full max-w-198.5 overflow-hidden bg-white text-[13px] text-slate-900 shadow-[0_10px_35px_rgba(15,23,42,0.08)] print:min-h-0 print:shadow-none">
      <div className="bg-teal-700 px-8 py-6 text-white">
        <h1 className="text-3xl font-bold">
          {personalInfo.fullName || "Your Name"}
        </h1>
        <p className="mt-1">{personalInfo.jobTitle || "Student Resume"}</p>
      </div>

      <div className="grid grid-cols-[1fr_220px] gap-6 p-8">
        <div>
          {personalInfo.summary && (
            <div>
              <SectionTitle>Summary</SectionTitle>
              <p className="leading-6 text-slate-700">{personalInfo.summary}</p>
            </div>
          )}

          {education?.some(
            (e) =>
              e.degree ||
              e.institution ||
              e.fieldOfStudy ||
              e.score ||
              e.description
          ) && (
            <div className="mt-6">
              <SectionTitle>Education</SectionTitle>
              {education.map((item, index) =>
                item.degree ||
                item.institution ||
                item.fieldOfStudy ||
                item.score ||
                item.description ? (
                  <div key={index} className="mb-4">
                    <p className="font-semibold">
                      {[item.degree, item.fieldOfStudy]
                        .filter(Boolean)
                        .join(" - ")}
                    </p>
                    <p className="text-slate-700">
                      {[item.institution, item.location]
                        .filter(Boolean)
                        .join(", ")}
                    </p>
                    <p className="text-xs text-slate-500">
                      {[item.startDate, item.endDate].filter(Boolean).join(" - ")}
                    </p>
                    {item.score && (
                      <p className="text-slate-500">Score: {item.score}</p>
                    )}
                    {item.description && (
                      <p className="mt-1 leading-6 text-slate-700">
                        {item.description}
                      </p>
                    )}
                  </div>
                ) : null
              )}
            </div>
          )}

          {projects?.some(
            (p) => p.title || p.techStack || p.link || p.description
          ) && (
            <div className="mt-6">
              <SectionTitle>Projects</SectionTitle>
              {projects.map((item, index) =>
                item.title || item.techStack || item.link || item.description ? (
                  <div key={index} className="mb-4">
                    <p className="font-semibold">{item.title || "Project"}</p>
                    {item.techStack && (
                      <p className="text-slate-600">{item.techStack}</p>
                    )}
                    {item.link && (
                      <p className="break-all text-xs text-slate-500">
                        {item.link}
                      </p>
                    )}
                    {item.description && (
                      <p className="mt-1 leading-6 text-slate-700">
                        {item.description}
                      </p>
                    )}
                  </div>
                ) : null
              )}
            </div>
          )}
        </div>

        <div>
          <SectionTitle>Contact</SectionTitle>
          <ContactLinks personalInfo={personalInfo} />

          {skills?.length > 0 && (
            <div className="mt-6">
              <SectionTitle>Skills</SectionTitle>
              <ul className="list-disc space-y-1 pl-4">
                {skills.map((skill, idx) => (
                  <li key={idx}>{skill}</li>
                ))}
              </ul>
            </div>
          )}

          {languages?.length > 0 && (
            <div className="mt-6">
              <SectionTitle>Languages</SectionTitle>
              <ul className="list-disc space-y-1 pl-4">
                {languages.map((lang, idx) => (
                  <li key={idx}>{lang}</li>
                ))}
              </ul>
            </div>
          )}

          {certifications?.length > 0 && (
            <div className="mt-6">
              <SectionTitle>Certifications</SectionTitle>
              <ul className="list-disc space-y-1 pl-4">
                {certifications.map((cert, idx) => (
                  <li key={idx}>{cert}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const DeepPurplePreview = ({ resume }) => {
  const {
    personalInfo,
    education,
    experience,
    projects,
    skills,
    languages,
    certifications,
  } = resume;

  return (
    <div className="mx-auto min-h-280.75 w-full max-w-198.5 overflow-hidden bg-white text-[13px] text-slate-900 shadow-[0_10px_35px_rgba(15,23,42,0.08)] print:min-h-0 print:shadow-none">
      <div className="bg-purple-800 px-8 py-8 text-white">
        <h1 className="text-3xl font-bold">
          {personalInfo.fullName || "Your Name"}
        </h1>
        <p className="mt-2 text-sm text-purple-100">
          {personalInfo.jobTitle || "Professional Title"}
        </p>
        <div className="mt-4">
          <ContactLinks personalInfo={personalInfo} dark />
        </div>
      </div>

      <div className="p-8">
        {personalInfo.summary && (
          <div>
            <SectionTitle>Summary</SectionTitle>
            <p className="leading-6 text-slate-700">{personalInfo.summary}</p>
          </div>
        )}

        {skills?.length > 0 && (
          <div className="mt-6">
            <SectionTitle>Skills</SectionTitle>
            <div className="flex flex-wrap gap-2">
              {skills.map((skill, index) => (
                <span
                  key={index}
                  className="rounded-full bg-purple-50 px-3 py-1 text-xs font-medium text-purple-700"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}

        {experience?.some(
          (e) =>
            e.role ||
            e.company ||
            e.location ||
            e.startDate ||
            e.endDate ||
            e.description
        ) && (
          <div className="mt-6">
            <SectionTitle>Experience</SectionTitle>
            <div className="space-y-4">
              {experience.map((item, index) =>
                item.role ||
                item.company ||
                item.location ||
                item.startDate ||
                item.endDate ||
                item.description ? (
                  <div key={index}>
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-semibold">
                        {[item.role, item.company].filter(Boolean).join(" - ")}
                      </p>
                      <p className="text-xs text-slate-500">
                        {[item.startDate, item.endDate].filter(Boolean).join(" - ")}
                      </p>
                    </div>
                    {item.location && (
                      <p className="text-slate-600">{item.location}</p>
                    )}
                    {item.description && (
                      <p className="mt-1 leading-6 text-slate-700">
                        {item.description}
                      </p>
                    )}
                  </div>
                ) : null
              )}
            </div>
          </div>
        )}

        {education?.some(
          (e) =>
            e.degree ||
            e.institution ||
            e.fieldOfStudy ||
            e.score ||
            e.description
        ) && (
          <div className="mt-6">
            <SectionTitle>Education</SectionTitle>
            <div className="space-y-4">
              {education.map((item, index) =>
                item.degree ||
                item.institution ||
                item.fieldOfStudy ||
                item.score ||
                item.description ? (
                  <div key={index}>
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-semibold">
                        {[item.degree, item.fieldOfStudy]
                          .filter(Boolean)
                          .join(" - ")}
                      </p>
                      <p className="text-xs text-slate-500">
                        {[item.startDate, item.endDate].filter(Boolean).join(" - ")}
                      </p>
                    </div>
                    <p className="text-slate-700">
                      {[item.institution, item.location]
                        .filter(Boolean)
                        .join(", ")}
                    </p>
                    {item.score && (
                      <p className="text-slate-500">Score: {item.score}</p>
                    )}
                    {item.description && (
                      <p className="mt-1 leading-6 text-slate-700">
                        {item.description}
                      </p>
                    )}
                  </div>
                ) : null
              )}
            </div>
          </div>
        )}

        {projects?.some(
          (p) => p.title || p.techStack || p.link || p.description
        ) && (
          <div className="mt-6">
            <SectionTitle>Projects</SectionTitle>
            <div className="space-y-4">
              {projects.map((item, index) =>
                item.title || item.techStack || item.link || item.description ? (
                  <div key={index}>
                    <p className="font-semibold">{item.title || "Project"}</p>
                    {item.techStack && (
                      <p className="text-slate-600">
                        Tech Stack: {item.techStack}
                      </p>
                    )}
                    {item.link && (
                      <p className="break-all text-xs text-slate-500">
                        {item.link}
                      </p>
                    )}
                    {item.description && (
                      <p className="mt-1 leading-6 text-slate-700">
                        {item.description}
                      </p>
                    )}
                  </div>
                ) : null
              )}
            </div>
          </div>
        )}

        {certifications?.length > 0 && (
          <div className="mt-6">
            <SectionTitle>Certifications</SectionTitle>
            <p className="leading-6 text-slate-700">
              {certifications.join(", ")}
            </p>
          </div>
        )}

        {languages?.length > 0 && (
          <div className="mt-6">
            <SectionTitle>Languages</SectionTitle>
            <p className="leading-6 text-slate-700">{languages.join(", ")}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ResumeEditor;