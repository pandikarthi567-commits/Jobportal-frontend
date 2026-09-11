/* eslint-disable no-unused-vars */
import React, { useRef, useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Edit2,
  MapPin,
  Phone,
  Mail,
  Calendar,
  Camera,
  CheckCircle2,
  X,
  FileText,
  Download,
  Upload,
  Briefcase,
  Plus,
  Trash2,
  Languages as LanguagesIcon,
  Sparkles,
  ChevronRight,
  Save,
  FolderOpen,
  UserCircle2,
  ExternalLink,
  GraduationCap,
} from "lucide-react";
import CareerPreferenceModal from "./CareerPreferenceModal";
import EducationModal from "./EducationModal";
import SkillsModal from "./SkillsModal";
import LanguagesModal from "./LanguagesModal";
import InternshipsModal from "./InternshipsModal";
import ProjectsModal from "./ProjectsModal";
import AcademicAchievements from "./AcademicAchievements";
import EmploymentModal from "./Employment";
import api from "../../pages/utils/axiosConfig";
import JobPortalHeader from "../../pages/JobSeeker/JobPortalHeader";

import { BASE_URL } from "../../pages/utils/apiPaths";

const pageCardClass =
  "rounded-[28px] border border-white/10 bg-white/[0.06] shadow-[0_20px_60px_rgba(0,0,0,0.35)] backdrop-blur-xl";
const sectionCardClass =
  "rounded-[28px] border border-white/10 bg-white/[0.05] p-6 shadow-[0_10px_30px_rgba(0,0,0,0.22)] backdrop-blur-sm";
const sectionTitleClass = "text-xl font-semibold text-white";
const actionBtnClass =
  "inline-flex items-center gap-2 rounded-2xl border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-sm font-medium text-cyan-300 transition hover:bg-cyan-400/20";
const tagClass =
  "rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-sm text-slate-200";
const subtleCardClass =
  "rounded-2xl border border-white/10 bg-[#101827]/80 p-4";

const defaultProfile = {
  name: "",
  email: "",
  mobile: "",
  location: "",
  dob: "",
  gender: "",
  degree: "",
  college: "",
  skills: [],
  languages: [],
  preferences: {
    types: [],
    availability: "",
    locations: [],
  },
  education: [],
  internships: [],
  projects: [],
  competitiveExams: [],
  employments: [],
  achievements: [],
  profileSummary: "",
  profileImage: { url: "", public_id: "" },
  resume: null,
  emailVerified: false,
};

const defaultPreferences = {
  types: ["Full Time", "Internship"],
  availability: "Immediate",
  locations: ["Chennai", "Bangalore"],
};

const defaultFormData = {
  name: "",
  email: "",
  mobile: "",
  location: "",
  dob: "",
  degree: "",
  college: "",
  gender: "",
};

const validateEmail = (email) => {
  const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return pattern.test((email || "").trim());
};

const normalizePreferences = (preferences = {}) => ({
  types: Array.isArray(preferences?.types) ? preferences.types : [],
  availability: preferences?.availability || "",
  locations: Array.isArray(preferences?.locations)
    ? preferences.locations
    : [],
});

const getStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user") || "{}");
  } catch {
    return {};
  }
};

const normalizeProfileData = (data = {}) => {
  const storedUser = getStoredUser();

  return {
    ...defaultProfile,
    ...data,
    name:
      data?.name ||
      data?.fullName ||
      storedUser?.fullName ||
      storedUser?.name ||
      localStorage.getItem("name") ||
      localStorage.getItem("userName") ||
      "",
    email: data?.email || storedUser?.email || "",
    mobile: data?.mobile || storedUser?.mobile || "",
    location:
      data?.location ||
      data?.city ||
      storedUser?.location ||
      storedUser?.city ||
      "",
    dob: data?.dob || "",
    gender: data?.gender || "",
    degree: data?.degree || "",
    college: data?.college || "",
    skills: Array.isArray(data?.skills) ? data.skills : [],
    languages: Array.isArray(data?.languages) ? data.languages : [],
    preferences: normalizePreferences(data?.preferences),
    education: Array.isArray(data?.education) ? data.education : [],
    internships: Array.isArray(data?.internships) ? data.internships : [],
    projects: Array.isArray(data?.projects) ? data.projects : [],
    competitiveExams: Array.isArray(data?.competitiveExams)
      ? data.competitiveExams
      : [],
    employments: Array.isArray(data?.employments) ? data.employments : [],
    achievements: Array.isArray(data?.achievements) ? data.achievements : [],
    profileSummary: data?.profileSummary || "",
    profileImage:
      data?.profileImage && typeof data.profileImage === "object"
        ? data.profileImage
        : storedUser?.profileImage && typeof storedUser.profileImage === "object"
        ? storedUser.profileImage
        : { url: "", public_id: "" },
    resume: data?.resume || null,
    emailVerified: !!data?.emailVerified,
  };
};

const normalizePersonalForm = (data = {}) => ({
  name: data?.name || "",
  email: data?.email || "",
  mobile: data?.mobile || "",
  location: data?.location || "",
  dob: data?.dob || "",
  degree: data?.degree || "",
  college: data?.college || "",
  gender: data?.gender || "",
});

const getFullUrl = (url) => {
  if (!url) return "";
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  return `${BASE_URL}${url}`;
};

const getSafeExternalUrl = (url) => {
  if (!url) return "";
  const trimmed = String(url).trim();
  if (!trimmed) return "";
  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("mailto:") ||
    trimmed.startsWith("tel:")
  ) {
    return trimmed;
  }
  return `https://${trimmed}`;
};

const ProfilePageDark = () => {
  const navigate = useNavigate();

  const [searchTerm, setSearchTerm] = useState("");
  const [profileImage, setProfileImage] = useState(null);
  const [profileSummary, setProfileSummary] = useState("");
  const [achievements, setAchievements] = useState([]);
  const [profileCompletion, setProfileCompletion] = useState(0);

  const [profile, setProfile] = useState(defaultProfile);
  const [preferences, setPreferences] = useState(defaultPreferences);
  const [loading, setLoading] = useState(false);

  const [emailOtp, setEmailOtp] = useState("");
  const [emailOtpSent, setEmailOtpSent] = useState(false);
  const [emailVerified, setEmailVerified] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);
  const [verifyLoading, setVerifyLoading] = useState(false);

  const [educationList, setEducationList] = useState([]);
  const [editingEducationIndex, setEditingEducationIndex] = useState(null);

  const [skills, setSkills] = useState([]);
  const [languages, setLanguages] = useState([]);
  const [resume, setResume] = useState(null);

  const resumeUrl = resume?.url ? getFullUrl(resume.url) : null;
  const fileInputRef = useRef(null);

  const [modals, setModals] = useState({
    personalDetails: false,
    preference: false,
    education: false,
    skills: false,
    languages: false,
    accomplishments: false,
    summary: false,
  });

  const [preferenceForm, setPreferenceForm] = useState(defaultPreferences);
  const [formData, setFormData] = useState(defaultFormData);

  const [showInternshipModal, setShowInternshipModal] = useState(false);
  const [internships, setInternships] = useState([]);
  const [editingIndex, setEditingIndex] = useState(null);

  const [showProjectModal, setShowProjectModal] = useState(false);
  const [projects, setProjects] = useState([]);
  const [editingProjectIndex, setEditingProjectIndex] = useState(null);

  const [competitiveExams, setCompetitiveExams] = useState([]);
  const [showExamModal, setShowExamModal] = useState(false);
  const [editingExamIndex, setEditingExamIndex] = useState(null);
  const [examForm, setExamForm] = useState({
    examName: "",
    score: "",
    year: "",
    rank: "",
  });

  const [employments, setEmployments] = useState([]);
  const [showEmploymentModal, setShowEmploymentModal] = useState(false);
  const [editingEmploymentIndex, setEditingEmploymentIndex] = useState(null);

  const [employmentForm, setEmploymentForm] = useState({
    role: "",
    company: "",
    fromMonth: "",
    fromYear: "",
    toMonth: "",
    toYear: "",
    currentlyWorking: false,
    description: "",
  });

  const syncUserToLocalStorage = (profileData = {}, imageUrl = "") => {
    try {
      const existingUser = JSON.parse(localStorage.getItem("user") || "{}");

      const updatedUser = {
        ...existingUser,
        name: profileData?.name || existingUser?.name || "",
        fullName: profileData?.name || existingUser?.fullName || "",
        email: profileData?.email || existingUser?.email || "",
        mobile: profileData?.mobile || existingUser?.mobile || "",
        city: profileData?.location || existingUser?.city || "",
        location: profileData?.location || existingUser?.location || "",
        profilePic: imageUrl || existingUser?.profilePic || "",
        profileImage: imageUrl || existingUser?.profileImage || "",
      };

      localStorage.setItem("user", JSON.stringify(updatedUser));
      window.dispatchEvent(new Event("profileUpdated"));
    } catch (error) {
      console.error("localStorage sync failed", error);
    }
  };

  const openModal = (modal) =>
    setModals((prev) => ({ ...prev, [modal]: true }));

  const closeModal = (modal) =>
    setModals((prev) => ({ ...prev, [modal]: false }));

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { data } = await api.get("/api/profile/me");
        const normalizedData = normalizeProfileData(data?.profile || {});

        setProfile(normalizedData);
        setFormData(normalizePersonalForm(normalizedData));
        setSkills(normalizedData.skills || []);
        setEducationList(normalizedData.education || []);
        setInternships(normalizedData.internships || []);
        setProjects(normalizedData.projects || []);
        setLanguages(normalizedData.languages || []);
        setEmployments(normalizedData.employments || []);
        setCompetitiveExams(normalizedData.competitiveExams || []);
        setAchievements(normalizedData.achievements || []);
        setProfileSummary(normalizedData.profileSummary || "");
        setPreferences(normalizedData.preferences || defaultPreferences);
        setPreferenceForm(normalizedData.preferences || defaultPreferences);
        setEmailVerified(!!normalizedData.emailVerified);

        let profileImageUrl = "";

        if (normalizedData.profileImage?.url) {
          profileImageUrl = getFullUrl(normalizedData.profileImage.url);
          setProfileImage(profileImageUrl);
        } else {
          const storedUser = getStoredUser();
          const localImage =
            storedUser?.profilePic ||
            storedUser?.profileImage?.url ||
            storedUser?.profileImage ||
            "";
          setProfileImage(localImage || null);
        }

        syncUserToLocalStorage(normalizedData, profileImageUrl);

        if (normalizedData.resume?.url) {
          setResume({
            ...normalizedData.resume,
            uploaded: normalizedData.resume.uploadedAt
              ? new Date(normalizedData.resume.uploadedAt).toLocaleDateString()
              : "",
          });
        } else {
          setResume(null);
        }
      } catch (error) {
        console.log("Profile fetch failed", error);

        const fallbackData = normalizeProfileData({});
        setProfile(fallbackData);
        setFormData(normalizePersonalForm(fallbackData));
        setSkills(fallbackData.skills || []);
        setEducationList(fallbackData.education || []);
        setInternships(fallbackData.internships || []);
        setProjects(fallbackData.projects || []);
        setLanguages(fallbackData.languages || []);
        setEmployments(fallbackData.employments || []);
        setCompetitiveExams(fallbackData.competitiveExams || []);
        setAchievements(fallbackData.achievements || []);
        setProfileSummary(fallbackData.profileSummary || "");
        setPreferences(fallbackData.preferences || defaultPreferences);
        setPreferenceForm(fallbackData.preferences || defaultPreferences);
        setEmailVerified(!!fallbackData.emailVerified);

        const storedUser = getStoredUser();
        const localImage =
          storedUser?.profilePic ||
          storedUser?.profileImage?.url ||
          storedUser?.profileImage ||
          "";
        setProfileImage(localImage || null);
      }
    };

    fetchProfile();
  }, []);

  const buildFinalProfilePayload = () => {
    return {
      ...profile,
      name: formData.name || "",
      email: formData.email || "",
      mobile: formData.mobile || "",
      location: formData.location || "",
      dob: formData.dob || "",
      degree: formData.degree || "",
      college: formData.college || "",
      gender: formData.gender || "",
      emailVerified,
      skills,
      education: educationList,
      internships,
      languages,
      projects,
      employments,
      competitiveExams,
      achievements,
      profileSummary,
      preferences,
      profileImage: profile.profileImage || { url: "", public_id: "" },
      resume: resume
        ? {
            name: resume.name || "",
            url: resume.url || "",
            public_id: resume.public_id || "",
            uploadedAt: resume.uploadedAt || new Date().toISOString(),
          }
        : {
            name: "",
            url: "",
            public_id: "",
            uploadedAt: null,
          },
    };
  };

  const handleSave = async () => {
    try {
      setLoading(true);

      const payload = buildFinalProfilePayload();
      const { data } = await api.post("/api/profile/save", payload);

      const savedProfile = normalizeProfileData(data?.profile || {});

      setProfile(savedProfile);
      setFormData(normalizePersonalForm(savedProfile));
      setSkills(savedProfile.skills || []);
      setEducationList(savedProfile.education || []);
      setInternships(savedProfile.internships || []);
      setProjects(savedProfile.projects || []);
      setLanguages(savedProfile.languages || []);
      setEmployments(savedProfile.employments || []);
      setCompetitiveExams(savedProfile.competitiveExams || []);
      setAchievements(savedProfile.achievements || []);
      setProfileSummary(savedProfile.profileSummary || "");
      setPreferences(savedProfile.preferences || defaultPreferences);
      setPreferenceForm(savedProfile.preferences || defaultPreferences);
      setEmailVerified(!!savedProfile.emailVerified);

      let savedProfileImageUrl = "";

      if (savedProfile.profileImage?.url) {
        savedProfileImageUrl = getFullUrl(savedProfile.profileImage.url);
        setProfileImage(savedProfileImageUrl);
      } else {
        setProfileImage(null);
      }

      syncUserToLocalStorage(savedProfile, savedProfileImageUrl);

      if (savedProfile.resume?.url) {
        setResume({
          ...savedProfile.resume,
          uploaded: savedProfile.resume.uploadedAt
            ? new Date(savedProfile.resume.uploadedAt).toLocaleDateString()
            : "",
        });
      } else {
        setResume(null);
      }

      alert(data?.message || "Profile saved successfully");
    } catch (error) {
      console.error("Save error:", error);
      alert(error?.response?.data?.message || "Failed to save profile");
    } finally {
      setLoading(false);
    }
  };

  const handlePersonalDetailsSave = () => {
    const updatedProfile = {
      ...profile,
      ...normalizePersonalForm(formData),
      emailVerified,
    };

    setProfile(updatedProfile);
    syncUserToLocalStorage(updatedProfile, profileImage || "");
    closeModal("personalDetails");
  };

  const handleSendEmailOtp = async () => {
    if (!validateEmail(formData.email)) {
      alert("Enter a valid email address");
      return;
    }

    try {
      setOtpLoading(true);
      await api.post("/api/profile/send-email-otp", {
        email: formData.email,
      });
      setEmailOtpSent(true);
      setEmailVerified(false);
      alert("OTP sent to your email");
    } catch (error) {
      console.error("Send OTP failed", error);
      alert(error.response?.data?.message || "Failed to send OTP");
    } finally {
      setOtpLoading(false);
    }
  };

  const handleVerifyEmailOtp = async () => {
    if (!emailOtp.trim()) {
      alert("Enter OTP");
      return;
    }

    try {
      setVerifyLoading(true);
      await api.post("/api/profile/verify-email-otp", {
        email: formData.email,
        otp: emailOtp,
      });
      setEmailVerified(true);
      alert("Email verified successfully");
    } catch (error) {
      console.error("Verify OTP failed", error);
      setEmailVerified(false);
      alert(error.response?.data?.message || "Invalid OTP");
    } finally {
      setVerifyLoading(false);
    }
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formDataObj = new FormData();
    formDataObj.append("resume", file);

    try {
      const { data } = await api.post("/api/profile/upload-resume", formDataObj, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const savedResume = data.resume;

      const nextResume = {
        ...savedResume,
        uploaded: savedResume.uploadedAt
          ? new Date(savedResume.uploadedAt).toLocaleDateString()
          : new Date().toLocaleDateString(),
      };

      setResume(nextResume);
      setProfile((prev) => ({
        ...prev,
        resume: savedResume,
      }));

      alert(data.message || "Resume uploaded successfully");
    } catch (err) {
      console.error("Resume upload failed", err);
      alert(err.response?.data?.message || "Resume upload failed");
    }
  };

  const handleDeleteResume = async () => {
    try {
      await api.delete("/api/profile/resume");

      setResume(null);
      setProfile((prev) => ({
        ...prev,
        resume: null,
      }));

      alert("Resume removed successfully");
    } catch (error) {
      console.error("Resume delete failed", error);
      alert(error?.response?.data?.message || "Failed to delete resume");
    }
  };

  const handleGoToResumeBuilder = () => {
    navigate("/resume-builder");
  };

  const openPreferenceModal = () => {
    setPreferenceForm(normalizePreferences(preferences));
    openModal("preference");
  };

  const handlePreferenceSave = () => {
    const normalizedPreferenceForm = normalizePreferences(preferenceForm);
    setPreferences(normalizedPreferenceForm);
    setProfile((prev) => ({
      ...prev,
      preferences: normalizedPreferenceForm,
    }));
    closeModal("preference");
  };

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formDataObj = new FormData();
    formDataObj.append("image", file);

    try {
      const { data } = await api.post(
        "/api/profile/upload-profile-image",
        formDataObj,
        {
          headers: { "Content-Type": "multipart/form-data" },
        }
      );

      const nextProfileImage = data?.profileImage || { url: "", public_id: "" };
      const fullImageUrl = nextProfileImage?.url
        ? getFullUrl(nextProfileImage.url)
        : "";

      setProfileImage(fullImageUrl);

      setProfile((prev) => {
        const updatedProfile = {
          ...prev,
          profileImage: nextProfileImage,
        };

        syncUserToLocalStorage(updatedProfile, fullImageUrl);
        return updatedProfile;
      });

      alert(data?.message || "Profile image uploaded successfully");
    } catch (err) {
      console.error("Image upload failed", err);
      alert(err?.response?.data?.message || "Profile image upload failed");
    }
  };

  const sectionsRef = {
    Preference: useRef(null),
    Education: useRef(null),
    KeySkills: useRef(null),
    Languages: useRef(null),
    Internships: useRef(null),
    Projects: useRef(null),
    "Profile Summary": useRef(null),
    CompetitiveExams: useRef(null),
    Employment: useRef(null),
    "Academic Achievements": useRef(null),
    Resume: useRef(null),
  };

  const quickLinks = Object.keys(sectionsRef);

  const scrollToSection = (section) => {
    sectionsRef[section]?.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const handleSaveExam = (examData) => {
    if (editingExamIndex !== null) {
      setCompetitiveExams((prev) =>
        prev.map((item, index) => (index === editingExamIndex ? examData : item))
      );
    } else {
      setCompetitiveExams((prev) => [...prev, examData]);
    }

    setShowExamModal(false);
    setEditingExamIndex(null);
    setExamForm({
      examName: "",
      score: "",
      year: "",
      rank: "",
    });
  };

  const handleEditExam = (index) => {
    setEditingExamIndex(index);
    setExamForm({
      examName: competitiveExams[index]?.examName || "",
      score: competitiveExams[index]?.score || "",
      year: competitiveExams[index]?.year || "",
      rank: competitiveExams[index]?.rank || "",
    });
    setShowExamModal(true);
  };

  const handleDeleteExam = (index) => {
    setCompetitiveExams((prev) => prev.filter((_, i) => i !== index));
  };

  const handleAddEmployment = () => {
    setEmploymentForm({
      role: "",
      company: "",
      fromMonth: "",
      fromYear: "",
      toMonth: "",
      toYear: "",
      currentlyWorking: false,
      description: "",
    });
    setEditingEmploymentIndex(null);
    setShowEmploymentModal(true);
  };

  const handleEmploymentSave = (data) => {
    const duration = data.currentlyWorking
      ? `${data.fromMonth} ${data.fromYear} - Present`
      : `${data.fromMonth} ${data.fromYear} - ${data.toMonth} ${data.toYear}`;

    const newEmployment = {
      company: data.company,
      role: data.role,
      fromMonth: data.fromMonth,
      fromYear: data.fromYear,
      toMonth: data.toMonth,
      toYear: data.toYear,
      currentlyWorking: data.currentlyWorking,
      description: data.description,
      duration,
    };

    if (editingEmploymentIndex !== null) {
      setEmployments((prev) =>
        prev.map((item, index) =>
          index === editingEmploymentIndex ? newEmployment : item
        )
      );
    } else {
      setEmployments((prev) => [...prev, newEmployment]);
    }

    setShowEmploymentModal(false);
    setEditingEmploymentIndex(null);
  };

  const handleEditEmployment = (index) => {
    const item = employments[index];
    setEmploymentForm({
      role: item?.role || "",
      company: item?.company || "",
      fromMonth: item?.fromMonth || "",
      fromYear: item?.fromYear || "",
      toMonth: item?.toMonth || "",
      toYear: item?.toYear || "",
      currentlyWorking: item?.currentlyWorking || false,
      description: item?.description || "",
    });
    setEditingEmploymentIndex(index);
    setShowEmploymentModal(true);
  };

  const handleDeleteEmployment = (index) => {
    setEmployments((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSaveInternship = (data) => {
    if (editingIndex !== null) {
      setInternships((prev) =>
        prev.map((item, index) => (index === editingIndex ? data : item))
      );
    } else {
      setInternships((prev) => [...prev, data]);
    }

    setShowInternshipModal(false);
    setEditingIndex(null);
  };

  const handleEditInternship = (index) => {
    setEditingIndex(index);
    setShowInternshipModal(true);
  };

  const handleDeleteInternship = (index) => {
    setInternships((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSaveProject = (data) => {
    if (editingProjectIndex !== null) {
      setProjects((prev) =>
        prev.map((item, index) =>
          index === editingProjectIndex ? data : item
        )
      );
      setEditingProjectIndex(null);
    } else {
      setProjects((prev) => [...prev, data]);
    }

    setShowProjectModal(false);
  };

  useEffect(() => {
    let total = 0;

    if (profile.name && profile.email && profile.mobile && profile.location) {
      total += 20;
    }
    if (profileSummary?.length > 50) total += 10;
    if (skills?.length >= 3) total += 15;
    if (educationList?.length > 0) total += 15;
    if (internships?.length > 0) total += 10;
    if (projects?.length > 0) total += 10;
    if (employments?.length > 0) total += 10;
    if (resume?.url) total += 10;

    setProfileCompletion(total);
  }, [
    profile,
    profileSummary,
    skills,
    educationList,
    internships,
    projects,
    employments,
    resume,
  ]);

  const modalVariants = {
    hidden: { opacity: 0, y: 40, scale: 0.96 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { duration: 0.25 },
    },
    exit: { opacity: 0, y: 40, scale: 0.96 },
  };

  const sectionVariants = {
    hidden: { opacity: 0, y: 28 },
    visible: { opacity: 1, y: 0 },
  };

  const staggerContainer = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.08 } },
  };

  const stats = useMemo(
    () => [
      {
        label: "Skills",
        value: skills.length,
        icon: <Sparkles size={18} />,
      },
      {
        label: "Projects",
        value: projects.length,
        icon: <FileText size={18} />,
      },
      {
        label: "Experience",
        value: employments.length + internships.length,
        icon: <Briefcase size={18} />,
      },
      {
        label: "Languages",
        value: languages.length,
        icon: <LanguagesIcon size={18} />,
      },
    ],
    [
      skills.length,
      projects.length,
      employments.length,
      internships.length,
      languages.length,
    ]
  );

  const profileStrengthText =
    profileCompletion >= 90
      ? "Excellent profile strength"
      : profileCompletion >= 70
      ? "Strong profile"
      : profileCompletion >= 40
      ? "Good start — add more details"
      : "Complete more sections to attract recruiters";

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,#142546_0%,#0c1324_34%,#050914_100%)] text-slate-300">
      <JobPortalHeader
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        placeholder="Search jobs, companies, location, skills..."
        dashboardRoute="/jobseeker-dashboard"
        notifications={[]}
        notificationsEnabled
      />

      <div className="px-4 py-6 md:px-8">
        <div className="mx-auto max-w-7xl">
          <motion.section
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            className={`${pageCardClass} mb-8 overflow-hidden`}
          >
            <div className="relative">
              <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(34,211,238,0.12),rgba(59,130,246,0.08),rgba(168,85,247,0.08))]" />
              <div className="relative grid gap-8 p-6 md:p-8 xl:grid-cols-[320px_1fr]">
                <div className="space-y-6">
                  <div className="mx-auto w-fit xl:mx-0">
                    <div className="relative">
                      <div className="h-40 w-40 overflow-hidden rounded-4xl border border-white/10 bg-slate-900 shadow-2xl">
                        <img
                          src={
                            profileImage ||
                            "https://ui-avatars.com/api/?name=KP&background=111827&color=ffffff"
                          }
                          alt="Profile"
                          className="h-full w-full object-cover"
                          onError={(e) => {
                            e.currentTarget.src =
                              "https://ui-avatars.com/api/?name=KP&background=111827&color=ffffff";
                          }}
                        />
                      </div>

                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        id="profile-upload"
                        onChange={handleImageChange}
                      />

                      <label
                        htmlFor="profile-upload"
                        className="absolute -bottom-2 -right-2 flex h-12 w-12 cursor-pointer items-center justify-center rounded-2xl border border-white/10 bg-cyan-600 text-white shadow-lg transition hover:bg-cyan-500"
                      >
                        <Camera size={16} />
                      </label>
                    </div>
                  </div>

                  <div className="rounded-3xl border border-white/10 bg-[#0f172a]/80 p-5">
                    <div className="mb-3 flex items-center justify-between">
                      <h2 className="text-base font-semibold text-white">
                        Profile Completion
                      </h2>
                      <span className="font-bold text-cyan-400">
                        {profileCompletion}%
                      </span>
                    </div>

                    <div className="h-3 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full bg-linear-to-r from-cyan-500 via-sky-500 to-blue-500 transition-all duration-500"
                        style={{ width: `${profileCompletion}%` }}
                      />
                    </div>

                    <p className="mt-3 text-sm text-slate-400">
                      {profileStrengthText}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    {stats.map((item) => (
                      <div
                        key={item.label}
                        className="rounded-2xl border border-white/10 bg-[#0f172a]/80 p-4"
                      >
                        <div className="mb-2 text-cyan-300">{item.icon}</div>
                        <p className="text-2xl font-bold text-white">
                          {item.value}
                        </p>
                        <p className="text-xs uppercase tracking-wide text-slate-500">
                          {item.label}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col justify-between">
                  <div>
                    <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-4 py-2 text-sm font-medium text-emerald-300">
                          <CheckCircle2 size={16} />
                          Open to opportunities
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                          <h1 className="text-3xl font-bold text-white md:text-5xl">
                            {profile.name || "Your Name"}
                          </h1>

                          <button
                            type="button"
                            onClick={() => {
                              setFormData(normalizePersonalForm(profile));
                              openModal("personalDetails");
                            }}
                            className="rounded-2xl border border-white/10 bg-white/5 p-2.5 text-slate-300 transition hover:bg-white/10 hover:text-cyan-300"
                          >
                            <Edit2 size={17} />
                          </button>
                        </div>

                        <p className="mt-3 text-base font-medium text-slate-200">
                          {profile.degree || "Add your degree"}
                        </p>

                        <p className="mt-1 text-sm text-slate-400">
                          {profile.college || "Add your college details"}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={handleSave}
                        disabled={loading}
                        className="inline-flex items-center gap-2 rounded-2xl bg-linear-to-r from-cyan-500 to-blue-500 px-5 py-3 font-semibold text-white shadow-xl transition hover:scale-[1.02] disabled:opacity-70"
                      >
                        <Save size={18} />
                        {loading ? "Saving..." : "Save Profile"}
                      </button>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
                      <HeaderInfoCard
                        icon={<MapPin size={16} />}
                        label="Location"
                        value={profile.location}
                      />
                      <HeaderInfoCard
                        icon={<Phone size={16} />}
                        label="Mobile"
                        value={profile.mobile}
                      />
                      <HeaderInfoCard
                        icon={<Calendar size={16} />}
                        label="DOB"
                        value={profile.dob}
                      />
                      <HeaderInfoCard
                        icon={<Mail size={16} />}
                        label="Email"
                        value={profile.email}
                        verified={!!emailVerified}
                      />
                      <HeaderInfoCard
                        icon={<UserCircle2 size={16} />}
                        label="Gender"
                        value={profile.gender}
                      />
                    </div>

                    <div className="mt-6 grid gap-4 xl:grid-cols-[1.4fr_1fr]">
                      <div className="rounded-3xl border border-white/10 bg-[#0f172a]/75 p-5">
                        <div className="mb-3 flex items-center gap-2">
                          <UserCircle2 size={18} className="text-cyan-300" />
                          <h3 className="text-base font-semibold text-white">
                            Professional Summary
                          </h3>
                        </div>
                        <p className="text-sm leading-7 text-slate-300">
                          {profileSummary ||
                            "Add a profile summary to introduce yourself to recruiters and improve your chances of getting shortlisted."}
                        </p>
                      </div>

                      <div className="rounded-3xl border border-white/10 bg-[#0f172a]/75 p-5">
                        <div className="mb-3 flex items-center gap-2">
                          <Sparkles size={18} className="text-cyan-300" />
                          <h3 className="text-base font-semibold text-white">
                            Top Highlights
                          </h3>
                        </div>

                        <div className="space-y-3 text-sm text-slate-300">
                          <div className="flex items-start justify-between gap-3">
                            <span className="text-slate-400">
                              Career preference
                            </span>
                            <span className="text-right text-white">
                              {preferences.types?.length
                                ? preferences.types.join(", ")
                                : "Not added"}
                            </span>
                          </div>
                          <div className="flex items-start justify-between gap-3">
                            <span className="text-slate-400">Availability</span>
                            <span className="text-right text-emerald-300">
                              {preferences.availability || "Not added"}
                            </span>
                          </div>
                          <div className="flex items-start justify-between gap-3">
                            <span className="text-slate-400">
                              Preferred cities
                            </span>
                            <span className="text-right text-white">
                              {preferences.locations?.length
                                ? preferences.locations.join(", ")
                                : "Not added"}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.section>

          <div className="grid gap-8 xl:grid-cols-[280px_1fr]">
            <aside className="xl:sticky xl:top-28 xl:h-fit">
              <div className={sectionCardClass}>
                <div className="mb-5 flex items-center gap-2">
                  <ChevronRight size={18} className="text-cyan-300" />
                  <h3 className="text-lg font-semibold text-white">Navigation</h3>
                </div>

                <ul className="space-y-2">
                  {quickLinks.map((item, index) => (
                    <li key={index}>
                      <button
                        type="button"
                        onClick={() => scrollToSection(item)}
                        className="flex w-full items-center justify-between rounded-2xl px-4 py-3 text-left text-sm text-slate-300 transition hover:bg-white/5 hover:text-white"
                      >
                        <span>{item}</span>
                        <ChevronRight size={15} className="opacity-60" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </aside>

            <div>
              <motion.main
                className="space-y-6"
                variants={staggerContainer}
                initial="hidden"
                animate="visible"
              >
                <motion.section
                  ref={sectionsRef.Preference}
                  variants={sectionVariants}
                  className={sectionCardClass}
                >
                  <SectionHeader
                    title="Career Preferences"
                    description="Tell recruiters what kind of opportunities you are looking for."
                    actionLabel="Add / Edit"
                    onAction={openPreferenceModal}
                  />

                  <div className="grid gap-4 md:grid-cols-3">
                    <InfoPanel
                      label="Preferred Job Type"
                      value={(preferences.types || []).join(" • ")}
                    />
                    <InfoPanel
                      label="Availability"
                      value={preferences.availability}
                      accent="text-emerald-300"
                    />
                    <InfoPanel
                      label="Preferred Locations"
                      value={(preferences.locations || []).join(" • ")}
                    />
                  </div>
                </motion.section>

                <motion.section
                  ref={sectionsRef.Education}
                  variants={sectionVariants}
                  className={sectionCardClass}
                >
                  <SectionHeader
                    title="Education"
                    actionLabel="Add Education"
                    onAction={() => {
                      setEditingEducationIndex(null);
                      openModal("education");
                    }}
                  />

                  {!educationList?.length ? (
                    <EmptyState text="No education details added yet." />
                  ) : (
                    <div className="space-y-5">
                      {educationList.map((edu, index) => (
                        <div
                          key={edu._id || index}
                          className="rounded-2xl border border-white/10 bg-[#0f172a]/80 p-5"
                        >
                          <div className="mb-5 flex items-start justify-between gap-4">
                            <div className="flex items-center gap-3">
                              <div className="rounded-2xl bg-cyan-500/10 p-3 text-cyan-300">
                                <GraduationCap size={20} />
                              </div>
                              <div>
                                <h3 className="text-lg font-semibold text-white">
                                  Education Details
                                </h3>
                                <p className="text-sm text-slate-400">
                                  College / 12th / 10th
                                </p>
                              </div>
                            </div>

                            <div className="flex gap-3">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingEducationIndex(index);
                                  openModal("education");
                                }}
                                className="text-sm text-cyan-400 hover:underline"
                              >
                                Edit
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  setEducationList((prev) =>
                                    prev.filter((_, i) => i !== index)
                                  )
                                }
                                className="text-sm text-red-400 hover:underline"
                              >
                                Delete
                              </button>
                            </div>
                          </div>

                          <div className="space-y-4">
                            {(edu.degree ||
                              edu.specialization ||
                              edu.institute ||
                              edu.startYear ||
                              edu.endYear ||
                              edu.percentage) && (
                              <div className="rounded-2xl border border-white/10 bg-white/3 p-4">
                                <p className="mb-2 text-sm font-semibold text-cyan-300">
                                  College / UG / PG
                                </p>
                                <p className="text-base font-semibold text-white">
                                  {edu.degree || "Course not specified"}
                                  {edu.specialization
                                    ? ` - ${edu.specialization}`
                                    : ""}
                                </p>
                                <p className="mt-1 text-sm text-slate-300">
                                  {edu.institute || "Institute not added"}
                                  {edu.instituteLocation
                                    ? ` • ${edu.instituteLocation}`
                                    : ""}
                                </p>
                                <p className="mt-1 text-xs text-slate-500">
                                  {edu.startYear || "-"} - {edu.endYear || "-"}
                                  {edu.courseType ? ` • ${edu.courseType}` : ""}
                                  {edu.percentage
                                    ? ` • ${edu.percentage}%`
                                    : ""}
                                </p>

                                {edu.marksheet?.url ? (
                                  <a
                                    href={getFullUrl(edu.marksheet.url)}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="mt-3 inline-flex items-center gap-2 text-sm text-emerald-400 hover:underline"
                                  >
                                    <FileText size={16} />
                                    View College Marksheet
                                  </a>
                                ) : null}
                              </div>
                            )}

                            {(edu.school12Name ||
                              edu.school12Location ||
                              edu.school12StartYear ||
                              edu.school12EndYear ||
                              edu.school12Percentage) && (
                              <div className="rounded-2xl border border-white/10 bg-white/3 p-4">
                                <p className="mb-2 text-sm font-semibold text-cyan-300">
                                  12th Standard
                                </p>
                                <p className="text-base font-semibold text-white">
                                  {edu.school12Name || "School name not added"}
                                </p>
                                <p className="mt-1 text-sm text-slate-300">
                                  {edu.school12Location || "Location not added"}
                                </p>
                                <p className="mt-1 text-xs text-slate-500">
                                  {edu.school12StartYear || "-"} -{" "}
                                  {edu.school12EndYear || "-"}
                                  {edu.school12Percentage
                                    ? ` • ${edu.school12Percentage}%`
                                    : ""}
                                </p>

                                {edu.school12Marksheet?.url ? (
                                  <a
                                    href={getFullUrl(edu.school12Marksheet.url)}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="mt-3 inline-flex items-center gap-2 text-sm text-emerald-400 hover:underline"
                                  >
                                    <FileText size={16} />
                                    View 12th Marksheet
                                  </a>
                                ) : null}
                              </div>
                            )}

                            {(edu.school10Name ||
                              edu.school10Location ||
                              edu.school10StartYear ||
                              edu.school10EndYear ||
                              edu.school10Percentage) && (
                              <div className="rounded-2xl border border-white/10 bg-white/3 p-4">
                                <p className="mb-2 text-sm font-semibold text-cyan-300">
                                  10th Standard
                                </p>
                                <p className="text-base font-semibold text-white">
                                  {edu.school10Name || "School name not added"}
                                </p>
                                <p className="mt-1 text-sm text-slate-300">
                                  {edu.school10Location || "Location not added"}
                                </p>
                                <p className="mt-1 text-xs text-slate-500">
                                  {edu.school10StartYear || "-"} -{" "}
                                  {edu.school10EndYear || "-"}
                                  {edu.school10Percentage
                                    ? ` • ${edu.school10Percentage}%`
                                    : ""}
                                </p>

                                {edu.school10Marksheet?.url ? (
                                  <a
                                    href={getFullUrl(edu.school10Marksheet.url)}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="mt-3 inline-flex items-center gap-2 text-sm text-emerald-400 hover:underline"
                                  >
                                    <FileText size={16} />
                                    View 10th Marksheet
                                  </a>
                                ) : null}
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </motion.section>

                <motion.section
                  ref={sectionsRef.KeySkills}
                  variants={sectionVariants}
                  className={sectionCardClass}
                >
                  <SectionHeader
                    title="Key Skills"
                    actionLabel="Add Skills"
                    onAction={() => openModal("skills")}
                  />

                  {skills.length === 0 ? (
                    <EmptyState text="No skills added yet." />
                  ) : (
                    <div className="flex flex-wrap gap-3">
                      {skills.map((skill) => (
                        <span key={skill} className={tagClass}>
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}

                  <SkillsModal
                    modals={modals}
                    closeModal={closeModal}
                    modalVariants={modalVariants}
                    skills={skills}
                    setSkills={setSkills}
                  />
                </motion.section>

                <motion.section
                  ref={sectionsRef.Languages}
                  variants={sectionVariants}
                  className={sectionCardClass}
                >
                  <SectionHeader
                    title="Languages"
                    actionLabel="Add Languages"
                    onAction={() => openModal("languages")}
                  />

                  {languages.length === 0 ? (
                    <EmptyState text="No languages added yet." />
                  ) : (
                    <div className="flex flex-wrap gap-3">
                      {languages.map((lang, index) => (
                        <span key={index} className={tagClass}>
                          {typeof lang === "string" ? lang : lang?.name || ""}
                        </span>
                      ))}
                    </div>
                  )}

                  <LanguagesModal
                    modals={modals}
                    closeModal={closeModal}
                    modalVariants={modalVariants}
                    languages={languages}
                    setLanguages={setLanguages}
                  />
                </motion.section>

                <motion.section
                  ref={sectionsRef.Internships}
                  variants={sectionVariants}
                  className={sectionCardClass}
                >
                  <SectionHeader
                    title="Internships"
                    actionLabel="Add Internship"
                    onAction={() => {
                      setEditingIndex(null);
                      setShowInternshipModal(true);
                    }}
                  />

                  <InternshipsModal
                    isOpen={showInternshipModal}
                    onClose={() => {
                      setShowInternshipModal(false);
                      setEditingIndex(null);
                    }}
                    onSave={handleSaveInternship}
                    initialData={
                      editingIndex !== null ? internships[editingIndex] : null
                    }
                  />

                  {internships.length === 0 ? (
                    <EmptyState text="No internships added yet." />
                  ) : (
                    <div className="space-y-4">
                      {internships.map((item, index) => (
                        <div
                          key={index}
                          className="relative rounded-2xl border border-white/10 bg-[#0f172a]/80 p-5"
                        >
                          <div className="absolute right-4 top-4 flex gap-4">
                            <button
                              type="button"
                              onClick={() => handleEditInternship(index)}
                              className="text-sm text-cyan-400 hover:underline"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteInternship(index)}
                              className="text-sm text-red-400 hover:underline"
                            >
                              Delete
                            </button>
                          </div>

                          <h3 className="text-lg font-semibold text-white">
                            {item.project || "Internship Project"}
                          </h3>
                          <p className="text-sm text-slate-400">
                            {item.company || "Company not added"}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            {item.fromMonth || "-"} {item.fromYear || "-"} -{" "}
                            {item.toMonth || "-"} {item.toYear || "-"}
                          </p>

                          {item.description ? (
                            <p className="mt-3 text-sm text-slate-300">
                              {item.description}
                            </p>
                          ) : null}

                          {item.skills ? (
                            <p className="mt-2 text-sm text-slate-400">
                              Skills: <span className="text-slate-200">{item.skills}</span>
                            </p>
                          ) : null}

                          {item.url ? (
                            <a
                              href={getSafeExternalUrl(item.url)}
                              target="_blank"
                              rel="noreferrer"
                              className="mt-3 inline-flex items-center gap-2 text-sm text-cyan-400 hover:underline"
                            >
                              <ExternalLink size={16} />
                              Visit Internship URL
                            </a>
                          ) : null}
                        </div>
                      ))}
                    </div>
                  )}
                </motion.section>

                <motion.section
                  ref={sectionsRef.Projects}
                  variants={sectionVariants}
                  className={sectionCardClass}
                >
                  <SectionHeader
                    title="Projects"
                    actionLabel="Add Project"
                    onAction={() => {
                      setEditingProjectIndex(null);
                      setShowProjectModal(true);
                    }}
                  />

                  {projects.length === 0 ? (
                    <EmptyState text="No projects added yet." />
                  ) : (
                    <div className="space-y-4">
                      {projects.map((project, index) => (
                        <div
                          key={index}
                          className="rounded-2xl border border-white/10 bg-[#0f172a]/80 p-5"
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div>
                              <h3 className="text-lg font-semibold text-white">
                                {project.name || "Project Name"}
                              </h3>
                              <p className="mt-1 text-sm text-slate-500">
                                {project.startMonth || "-"} {project.startYear || "-"} -{" "}
                                {project.endMonth || project.toMonth || "-"}{" "}
                                {project.endYear || project.toYear || "-"}
                              </p>
                            </div>

                            <div className="flex gap-3">
                              <button
                                type="button"
                                className="text-sm text-cyan-400 hover:underline"
                                onClick={() => {
                                  setEditingProjectIndex(index);
                                  setShowProjectModal(true);
                                }}
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                className="text-sm text-red-400 hover:underline"
                                onClick={() => {
                                  setProjects((prev) =>
                                    prev.filter((_, i) => i !== index)
                                  );
                                }}
                              >
                                Delete
                              </button>
                            </div>
                          </div>

                          {project.description ? (
                            <p className="mt-3 text-sm text-slate-300">
                              {project.description}
                            </p>
                          ) : null}

                          {project.learnings ? (
                            <p className="mt-2 text-sm text-slate-400">
                              Learnings:{" "}
                              <span className="text-slate-200">
                                {project.learnings}
                              </span>
                            </p>
                          ) : null}

                          {Array.isArray(project.skills) && project.skills.length > 0 ? (
                            <div className="mt-3 flex flex-wrap gap-2">
                              {project.skills.map((skill, skillIndex) => (
                                <span key={skillIndex} className={tagClass}>
                                  {skill}
                                </span>
                              ))}
                            </div>
                          ) : typeof project.skills === "string" && project.skills ? (
                            <p className="mt-2 text-sm text-slate-400">
                              Skills: <span className="text-slate-200">{project.skills}</span>
                            </p>
                          ) : null}

                          {project.url ? (
                            <a
                              href={getSafeExternalUrl(project.url)}
                              target="_blank"
                              rel="noreferrer"
                              className="mt-3 inline-flex items-center gap-2 text-sm text-cyan-400 hover:underline"
                            >
                              <ExternalLink size={16} />
                              Visit Project URL
                            </a>
                          ) : null}
                        </div>
                      ))}
                    </div>
                  )}

                  <ProjectsModal
                    isOpen={showProjectModal}
                    onClose={() => {
                      setShowProjectModal(false);
                      setEditingProjectIndex(null);
                    }}
                    onSave={handleSaveProject}
                    modalVariants={modalVariants}
                    initialData={
                      editingProjectIndex !== null
                        ? projects[editingProjectIndex]
                        : null
                    }
                  />
                </motion.section>

                <motion.section
                  ref={sectionsRef["Profile Summary"]}
                  variants={sectionVariants}
                  className={sectionCardClass}
                >
                  <SectionHeader
                    title="Profile Summary"
                    actionLabel={profileSummary ? "Edit" : "Add"}
                    onAction={() => openModal("summary")}
                  />

                  <p className="text-sm leading-relaxed text-slate-300">
                    {profileSummary || "No profile summary added yet."}
                  </p>
                </motion.section>

                <motion.section
                  ref={sectionsRef["Academic Achievements"]}
                  variants={sectionVariants}
                  className={sectionCardClass}
                >
                  <SectionHeader
                    title="Academic Achievements / Accomplishments"
                    actionLabel="Add"
                    onAction={() => openModal("accomplishments")}
                  />

                  <div className="space-y-3">
                    {achievements?.length > 0 ? (
                      achievements.map((item, index) => (
                        <div
                          key={index}
                          className="border-b border-white/10 pb-3 last:border-none"
                        >
                          <p className="font-medium text-white">{item?.title}</p>

                          {item?.description && (
                            <p className="mt-1 text-sm text-slate-400">
                              {item.description}
                            </p>
                          )}

                          {item?.year && (
                            <p className="mt-1 text-xs text-cyan-400">
                              {item.year}
                            </p>
                          )}
                        </div>
                      ))
                    ) : (
                      <EmptyState text="No academic achievements added yet." />
                    )}
                  </div>
                </motion.section>

                <AcademicAchievements
                  modals={modals}
                  closeModal={closeModal}
                  initialData={achievements}
                  onSave={(data) => setAchievements(data)}
                />

                <motion.section
                  ref={sectionsRef.CompetitiveExams}
                  variants={sectionVariants}
                  className={sectionCardClass}
                >
                  <SectionHeader
                    title="Competitive Exams"
                    actionLabel="Add"
                    onAction={() => {
                      setEditingExamIndex(null);
                      setExamForm({
                        examName: "",
                        score: "",
                        year: "",
                        rank: "",
                      });
                      setShowExamModal(true);
                    }}
                  />

                  {competitiveExams.length === 0 ? (
                    <EmptyState text="No competitive exams added yet." />
                  ) : (
                    <div className="space-y-4">
                      {competitiveExams.map((exam, index) => (
                        <div
                          key={index}
                          className="relative rounded-2xl border border-white/10 bg-[#0f172a]/80 p-5"
                        >
                          <div className="absolute right-4 top-4 flex gap-3">
                            <button
                              type="button"
                              onClick={() => handleEditExam(index)}
                              className="text-sm text-cyan-400 hover:underline"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteExam(index)}
                              className="text-sm text-red-400 hover:underline"
                            >
                              Delete
                            </button>
                          </div>

                          <p className="text-lg font-semibold text-white">
                            {exam.examName}
                          </p>
                          <p className="mt-2 text-sm text-slate-400">
                            Score: {exam.score}
                          </p>
                          <p className="text-sm text-slate-400">
                            Year: {exam.year}
                          </p>
                          <p className="text-sm text-slate-400">
                            Rank: {exam.rank}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </motion.section>

                <motion.section
                  ref={sectionsRef.Employment}
                  variants={sectionVariants}
                  className={sectionCardClass}
                >
                  <SectionHeader
                    title="Employment"
                    actionLabel="Add Employment"
                    onAction={handleAddEmployment}
                    titleIcon={<Briefcase size={20} />}
                  />

                  {employments.length === 0 ? (
                    <EmptyState text="No employment details added yet." />
                  ) : (
                    <div className="space-y-4">
                      {employments.map((job, index) => (
                        <div
                          key={index}
                          className="rounded-2xl border border-white/10 bg-[#0f172a]/80 p-5"
                        >
                          <div className="flex justify-between gap-4">
                            <div>
                              <p className="font-semibold text-white">{job.role}</p>
                              <p className="text-sm text-slate-400">
                                {job.company}
                              </p>
                              <p className="mt-1 text-xs text-slate-500">
                                {job.fromMonth} {job.fromYear} -{" "}
                                {job.currentlyWorking
                                  ? "Present"
                                  : `${job.toMonth} ${job.toYear}`}
                              </p>
                            </div>

                            <div className="flex gap-4">
                              <button
                                type="button"
                                onClick={() => handleEditEmployment(index)}
                                className="text-cyan-400"
                              >
                                <Edit2 size={16} />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteEmployment(index)}
                                className="text-red-400"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </div>

                          {job.description && (
                            <p className="mt-3 text-sm text-slate-400">
                              {job.description}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </motion.section>

                <motion.section
                  ref={sectionsRef.Resume}
                  variants={sectionVariants}
                  className={sectionCardClass}
                >
                  <div className="mb-4 flex items-center justify-between gap-4">
                    <div>
                      <h2 className={sectionTitleClass}>Resume</h2>
                      <p className="mt-2 text-sm text-slate-400">
                        Your resume is the first impression you make on potential employers.
                        Upload your resume or create one using the resume builder.
                      </p>
                    </div>

                    {resume?.url ? (
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className={actionBtnClass}
                      >
                        <Upload size={16} />
                        Update Resume
                      </button>
                    ) : null}
                  </div>

                  {resume?.url ? (
                    <>
                      <div className="rounded-2xl border border-white/10 bg-[#0f172a]/80 p-5">
                        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                          <div
                            onClick={() => window.open(resumeUrl, "_blank")}
                            className="flex cursor-pointer items-center gap-4"
                          >
                            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-cyan-500/10 text-cyan-400">
                              <FileText size={28} />
                            </div>

                            <div>
                              <p className="font-medium text-white">
                                {resume?.name || "resume.pdf"}
                              </p>
                              <p className="text-sm text-slate-500">
                                Uploaded on {resume?.uploaded || "Recently"}
                              </p>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={handleDeleteResume}
                            className="self-start text-red-400 hover:text-red-300 md:self-center"
                          >
                            <Trash2 size={20} />
                          </button>
                        </div>

                        <div className="mt-4 flex flex-wrap gap-5 text-sm">
                          <button
                            type="button"
                            onClick={() => window.open(resumeUrl, "_blank")}
                            className="flex items-center gap-2 text-cyan-400"
                          >
                            <Download size={16} />
                            View Resume
                          </button>

                          <a
                            href={resumeUrl}
                            download={resume?.name}
                            className="flex items-center gap-2 text-emerald-400"
                          >
                            <Download size={16} />
                            Download Resume
                          </a>

                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="flex items-center gap-2 text-cyan-400"
                          >
                            <Upload size={16} />
                            Update Resume
                          </button>
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="rounded-2xl border-2 border-dashed border-cyan-400/25 bg-[#0f172a]/80 p-8 text-center">
                        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-cyan-500/10 text-cyan-400">
                          <Upload size={30} />
                        </div>

                        <h3 className="mt-4 text-xl font-semibold text-white">
                          Upload resume
                        </h3>

                        <p className="mt-2 text-sm text-slate-400">
                          Supported formats: doc, docx, rtf, pdf
                        </p>

                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="mt-5 rounded-2xl border border-cyan-400/30 bg-cyan-500/10 px-6 py-3 font-medium text-cyan-300 transition hover:bg-cyan-500/20"
                        >
                          Upload Resume
                        </button>
                      </div>

                      <div className="mt-4 flex flex-col items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#0f172a]/80 p-5 md:flex-row">
                        <div className="flex items-center gap-4">
                          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-500/10 text-sky-400">
                            <FolderOpen size={28} />
                          </div>

                          <div className="text-left">
                            <p className="font-semibold text-white">
                              Don&apos;t have a resume yet?
                            </p>
                            <p className="text-sm text-slate-400">
                              Create a job-winning resume with our simple resume builder
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={handleGoToResumeBuilder}
                          className="rounded-2xl bg-linear-to-r from-cyan-500 to-blue-500 px-6 py-3 font-semibold text-white shadow-lg transition hover:scale-[1.02]"
                        >
                          Create Resume
                        </button>
                      </div>
                    </>
                  )}

                  <input
                    type="file"
                    accept=".pdf,.doc,.docx,.rtf"
                    ref={fileInputRef}
                    onChange={handleResumeUpload}
                    className="hidden"
                  />
                </motion.section>
              </motion.main>
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {modals.personalDetails && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              variants={modalVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-white/10 bg-[#0f172a] p-8 shadow-2xl"
            >
              <h2 className="mb-1 text-2xl font-bold text-white">
                All about you
              </h2>
              <p className="mb-8 text-sm text-slate-400">Basic information</p>

              <div className="grid gap-5 md:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm text-slate-400">
                    Full name
                  </label>
                  <input
                    type="text"
                    value={formData.name || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    className="w-full rounded-2xl border border-white/10 bg-white/5 p-3 text-white outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm text-slate-400">
                    Degree
                  </label>
                  <input
                    type="text"
                    value={formData.degree || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, degree: e.target.value })
                    }
                    className="w-full rounded-2xl border border-white/10 bg-white/5 p-3 text-white outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm text-slate-400">
                    College Name
                  </label>
                  <input
                    type="text"
                    value={formData.college || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, college: e.target.value })
                    }
                    className="w-full rounded-2xl border border-white/10 bg-white/5 p-3 text-white outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm text-slate-400">
                    Email
                  </label>
                  <div className="space-y-3">
                    <div className="flex gap-3">
                      <input
                        type="email"
                        value={formData.email || ""}
                        onChange={(e) => {
                          const newEmail = e.target.value;
                          const originalEmail = (profile.email || "")
                            .trim()
                            .toLowerCase();

                          setFormData({ ...formData, email: newEmail });

                          if (newEmail.trim().toLowerCase() === originalEmail) {
                            setEmailVerified(!!profile.emailVerified || emailVerified);
                            setEmailOtpSent(false);
                            setEmailOtp("");
                          } else {
                            setEmailVerified(false);
                          }
                        }}
                        className="flex-1 rounded-2xl border border-white/10 bg-white/5 p-3 text-white outline-none focus:border-cyan-500"
                      />

                      <button
                        type="button"
                        onClick={handleSendEmailOtp}
                        disabled={otpLoading || !formData.email}
                        className="rounded-2xl bg-cyan-600 px-4 py-3 text-sm text-white transition hover:bg-cyan-500 disabled:opacity-60"
                      >
                        {otpLoading ? "Sending..." : "Send OTP"}
                      </button>
                    </div>

                    {emailVerified && (
                      <p className="text-xs text-emerald-400">
                        Email verified
                      </p>
                    )}

                    {emailOtpSent && !emailVerified && (
                      <div className="space-y-3">
                        <div className="flex gap-3">
                          <input
                            type="text"
                            value={emailOtp || ""}
                            onChange={(e) => setEmailOtp(e.target.value)}
                            placeholder="Enter OTP"
                            className="flex-1 rounded-2xl border border-white/10 bg-white/5 p-3 text-white outline-none focus:border-cyan-500"
                          />

                          <button
                            type="button"
                            onClick={handleVerifyEmailOtp}
                            disabled={verifyLoading}
                            className="rounded-2xl bg-emerald-600 px-4 py-3 text-sm text-white transition hover:bg-emerald-500 disabled:opacity-60"
                          >
                            {verifyLoading ? "Verifying..." : "Verify OTP"}
                          </button>
                        </div>

                        <p className="text-xs text-slate-400">
                          OTP sent to {formData.email}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label className="mb-2 block text-sm text-slate-400">
                    Gender
                  </label>
                  <div className="flex flex-wrap gap-3">
                    {["Male", "Female", "Other"].map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => setFormData({ ...formData, gender: g })}
                        className={`rounded-full border px-5 py-2 text-sm ${
                          formData.gender === g
                            ? "border-cyan-500 bg-cyan-600 text-white"
                            : "border-white/10 bg-white/5 text-slate-300"
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm text-slate-400">
                    Date of birth
                  </label>
                  <input
                    type="date"
                    value={formData.dob || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, dob: e.target.value })
                    }
                    className="w-full rounded-2xl border border-white/10 bg-white/5 p-3 text-white outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm text-slate-400">
                    Current location
                  </label>
                  <input
                    type="text"
                    value={formData.location || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, location: e.target.value })
                    }
                    className="w-full rounded-2xl border border-white/10 bg-white/5 p-3 text-white outline-none focus:border-cyan-500"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="mb-1.5 block text-sm text-slate-400">
                    Mobile number
                  </label>
                  <input
                    type="tel"
                    value={formData.mobile || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, mobile: e.target.value })
                    }
                    className="w-full rounded-2xl border border-white/10 bg-white/5 p-3 text-white outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div className="mt-8 flex justify-end gap-4 border-t border-white/10 pt-6">
                <button
                  type="button"
                  className="px-6 py-2.5 text-slate-400"
                  onClick={() => closeModal("personalDetails")}
                >
                  Cancel
                </button>

                <button
                  type="button"
                  className="rounded-2xl bg-cyan-600 px-8 py-2.5 text-white transition hover:bg-cyan-500"
                  onClick={handlePersonalDetailsSave}
                >
                  Save
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {modals.summary && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            variants={modalVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="relative w-full max-w-2xl rounded-3xl border border-white/10 bg-[#0f172a] p-8 shadow-2xl"
          >
            <X
              className="absolute right-5 top-5 cursor-pointer text-slate-400 hover:text-white"
              size={24}
              onClick={() => closeModal("summary")}
            />

            <h2 className="mb-2 text-2xl font-bold text-white">
              Profile summary
            </h2>
            <p className="mb-6 text-sm leading-relaxed text-slate-400">
              Write a short and meaningful summary that highlights your career,
              education, interests, and the kind of role you are looking for.
            </p>

            <div className="relative">
              <textarea
                className="min-h-48 w-full resize-y rounded-2xl border border-white/10 bg-white/5 p-4 text-slate-200 outline-none transition placeholder:text-slate-500 focus:border-cyan-500"
                placeholder="Type here"
                maxLength={1000}
                value={profileSummary || ""}
                onChange={(e) => setProfileSummary(e.target.value)}
              />
              <div className="absolute bottom-3 right-4 text-xs text-slate-500">
                {(profileSummary || "").length}/1000
              </div>
            </div>

            <div className="mt-8 flex justify-end gap-4 border-t border-white/10 pt-6">
              <button
                type="button"
                className="text-sm font-medium text-slate-400"
                onClick={() => closeModal("summary")}
              >
                Cancel
              </button>
              <button
                type="button"
                className="rounded-2xl bg-cyan-600 px-10 py-3 font-medium text-white transition hover:bg-cyan-500"
                onClick={() => closeModal("summary")}
              >
                Save
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}

      <AnimatePresence>
        {showEmploymentModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
            <EmploymentModal
              employmentForm={employmentForm}
              setEmploymentForm={setEmploymentForm}
              editingEmploymentIndex={editingEmploymentIndex}
              onClose={() => {
                setShowEmploymentModal(false);
                setEditingEmploymentIndex(null);
              }}
              onSave={handleEmploymentSave}
            />
          </div>
        )}
      </AnimatePresence>

      {showExamModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="relative w-full max-w-lg rounded-3xl border border-white/10 bg-[#0f172a] p-6 shadow-2xl">
            <X
              className="absolute right-5 top-5 cursor-pointer text-slate-400 hover:text-white"
              size={24}
              onClick={() => setShowExamModal(false)}
            />
            <h2 className="mb-5 text-2xl font-bold text-white">
              {editingExamIndex !== null ? "Edit" : "Add"} Competitive Exam
            </h2>

            <div className="space-y-4">
              {["examName", "score", "year", "rank"].map((field) => (
                <div key={field}>
                  <label className="mb-1.5 block text-sm capitalize text-slate-400">
                    {field}
                  </label>
                  <input
                    type="text"
                    value={examForm[field] || ""}
                    onChange={(e) =>
                      setExamForm({ ...examForm, [field]: e.target.value })
                    }
                    className="w-full rounded-2xl border border-white/10 bg-white/5 p-3 text-slate-200 outline-none focus:border-cyan-500"
                  />
                </div>
              ))}
            </div>

            <div className="mt-6 flex justify-end gap-4">
              <button
                type="button"
                className="px-6 py-2.5 text-slate-400"
                onClick={() => setShowExamModal(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="rounded-2xl bg-cyan-600 px-8 py-2.5 text-white"
                onClick={() => handleSaveExam(examForm)}
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      <AnimatePresence>
        {modals.preference && (
          <CareerPreferenceModal
            modals={modals}
            closeModal={closeModal}
            modalVariants={modalVariants}
            preferenceForm={preferenceForm}
            setPreferenceForm={setPreferenceForm}
            handlePreferenceSave={handlePreferenceSave}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {modals.education && (
          <EducationModal
            modals={modals}
            closeModal={closeModal}
            modalVariants={modalVariants}
            educationList={educationList}
            setEducationList={setEducationList}
            editingEducationIndex={editingEducationIndex}
            setEditingEducationIndex={setEditingEducationIndex}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

const SectionHeader = ({
  title,
  description,
  actionLabel,
  onAction,
  titleIcon,
}) => {
  return (
    <div className="mb-6 flex items-start justify-between gap-4">
      <div>
        <div className="flex items-center gap-2">
          {titleIcon ? <span className="text-cyan-300">{titleIcon}</span> : null}
          <h2 className={sectionTitleClass}>{title}</h2>
        </div>
        {description ? (
          <p className="mt-1 text-sm text-slate-400">{description}</p>
        ) : null}
      </div>

      {actionLabel ? (
        <button type="button" onClick={onAction} className={actionBtnClass}>
          <Plus size={16} />
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
};

const HeaderInfoCard = ({ icon, label, value, verified = false }) => {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#0f172a]/80 p-4">
      <div className="mb-2 flex items-center gap-2 text-slate-400">
        {icon}
        <span className="text-xs uppercase tracking-wide">{label}</span>
      </div>
      <div className="flex items-center gap-2">
        <p className="text-sm text-white">{value || "Not added"}</p>
        {verified ? (
          <CheckCircle2 size={14} className="text-emerald-400" />
        ) : null}
      </div>
    </div>
  );
};

const InfoPanel = ({ label, value, accent = "text-white" }) => {
  return (
    <div className={subtleCardClass}>
      <p className="mb-1 text-xs uppercase tracking-wide text-slate-500">
        {label}
      </p>
      <p className={`text-sm ${accent}`}>{value || "Not added"}</p>
    </div>
  );
};

const EmptyState = ({ text }) => (
  <p className="text-sm text-slate-400">{text}</p>
);

export default ProfilePageDark;
