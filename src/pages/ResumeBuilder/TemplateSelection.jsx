/* eslint-disable react-refresh/only-export-components */
/* eslint-disable no-unused-vars */
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  LayoutTemplate,
  Sparkles,
  FilePlus2,
  CheckCircle2,
  Search,
  Filter,
  Star,
} from "lucide-react";
import { toast } from "react-hot-toast";
import api from "../utils/axiosConfig";
import TemplateCard from "./TemplateCard";
import JobPortalHeader from "../JobSeeker/JobPortalHeader";

import blankPreview from "../../assets/resumeTemplates/blanktemplate.jpeg";
import classicMinimalPreview from "../../assets/resumeTemplates/Classic Minimalist Resume.png";
import infographicPreview from "../../assets/resumeTemplates/Simple Infographic Resume.jpeg";
import businessPreview from "../../assets/resumeTemplates/Simple Business Resume.jpg";
import studentGrayPreview from "../../assets/resumeTemplates/Student Resume Template.jpeg";
import engineeringPreview from "../../assets/resumeTemplates/Engineering Resume.jpg";
import blueProfessionalPreview from "../../assets/resumeTemplates/Blue Professional Resume.jpeg";
import studentTealPreview from "../../assets/resumeTemplates/Student Teal Resume.jpg";
import blueGrayPreview from "../../assets/resumeTemplates/Blue Gray Professional Resume.jpeg";
import blackWhiteMinimalPreview from "../../assets/resumeTemplates/Black White Minimal Resume.jpeg";
import grayWhitePreview from "../../assets/resumeTemplates/Gray White Clean Resume.png";
import modernCvPreview from "../../assets/resumeTemplates/Modern Professional Resume.jpeg";

export const templates = [
  {
    id: "blank",
    name: "Create Blank Resume",
    description:
      "Start with a completely empty resume and add all details manually.",
    features: ["Blank", "Fully editable", "Custom sections"],
    preview: blankPreview,
    isBlank: true,
    recommendedFor: "Custom editing",
    category: "Blank",
  },
  {
    id: "classic-minimalist",
    name: "Black and White Minimalist",
    description:
      "Professional and ATS-friendly layout for corporate and general applications.",
    features: ["ATS friendly", "Clean", "Professional"],
    preview: classicMinimalPreview,
    recommendedFor: "Corporate roles",
    category: "Professional",
  },
  {
    id: "simple-infographic",
    name: "Simple Infographic Resume",
    description:
      "Modern grouped sections for tech, product, and design roles.",
    features: ["Modern", "Structured", "Balanced"],
    preview: infographicPreview,
    recommendedFor: "Tech roles",
    category: "Modern",
  },
  {
    id: "simple-business",
    name: "Simple Business Resume",
    description:
      "Elegant business-style layout suitable for office and management roles.",
    features: ["Business", "Elegant", "Readable"],
    preview: businessPreview,
    recommendedFor: "Business jobs",
    category: "Professional",
  },
  {
    id: "student-gray",
    name: "Student Gray Resume",
    description:
      "Simple layout for students, freshers, internships, and campus placements.",
    features: ["Student", "Simple", "Fresher"],
    preview: studentGrayPreview,
    recommendedFor: "Freshers",
    category: "Student",
  },
  {
    id: "science-engineering",
    name: "Science & Engineering Resume",
    description:
      "Detailed layout suited for technical, engineering, and academic profiles.",
    features: ["Technical", "Detailed", "Academic"],
    preview: engineeringPreview,
    recommendedFor: "Engineering",
    category: "Technical",
  },
  {
    id: "blue-professional",
    name: "Blue Professional CV",
    description:
      "Stylish professional CV for experienced candidates and recruiters.",
    features: ["Premium", "Professional", "Modern"],
    preview: blueProfessionalPreview,
    recommendedFor: "Experienced roles",
    category: "Professional",
  },
  {
    id: "student-teal",
    name: "Student Teal Resume",
    description:
      "Soft modern student resume for internships and entry-level roles.",
    features: ["Fresh", "Modern", "Beginner friendly"],
    preview: studentTealPreview,
    recommendedFor: "Internships",
    category: "Student",
  },
  {
    id: "blue-gray-professional",
    name: "Blue Gray Professional",
    description:
      "Versatile resume design for tech, operations, and office roles.",
    features: ["Versatile", "Readable", "Polished"],
    preview: blueGrayPreview,
    recommendedFor: "General use",
    category: "Professional",
  },
  {
    id: "black-white-minimal",
    name: "Black White Minimal CV",
    description:
      "Formal minimal layout with sharp hierarchy and clean sections.",
    features: ["Formal", "Minimal", "Sharp"],
    preview: blackWhiteMinimalPreview,
    recommendedFor: "Formal hiring",
    category: "Professional",
  },
  {
    id: "gray-white-clean",
    name: "Gray White Clean Resume",
    description:
      "Elegant spacing and a clean information layout for office jobs.",
    features: ["Elegant", "Clean", "Simple"],
    preview: grayWhitePreview,
    recommendedFor: "Office roles",
    category: "Professional",
  },
  {
    id: "modern-cv",
    name: "Modern Professional CV",
    description:
      "Modern design for software, startup, and product candidates.",
    features: ["Modern", "Creative", "Professional"],
    preview: modernCvPreview,
    recommendedFor: "Software jobs",
    category: "Modern",
  },
];

const TemplateSelection = () => {
  const navigate = useNavigate();
  const [creating, setCreating] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [category, setCategory] = useState("All");
  const [headerSearch, setHeaderSearch] = useState("");

  useEffect(() => {
    const token =
      localStorage.getItem("token") ||
      localStorage.getItem("userToken") ||
      localStorage.getItem("authToken");

    if (!token) {
      toast.error("Please login first");
      navigate("/login");
    }
  }, [navigate]);

  const handleChoose = async (template) => {
    const token =
      localStorage.getItem("token") ||
      localStorage.getItem("userToken") ||
      localStorage.getItem("authToken");

    if (!token) {
      toast.error("Please login first");
      navigate("/login");
      return;
    }

    try {
      setCreating(template.id);

      const payload = {
        title: template.isBlank ? "Untitled Resume" : `${template.name} Resume`,
        templateId: template.id,
        isBlank: !!template.isBlank,
      };

      const { data } = await api.post("/api/resumes", payload, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      toast.success(
        template.isBlank
          ? "Blank resume created successfully"
          : `${template.name} selected successfully`
      );

      if (data?.resume?._id) {
        navigate(`/resume-builder/edit/${data.resume._id}`);
      } else {
        toast.error("Resume created, but resume ID missing");
      }
    } catch (error) {
      console.error("Create resume error:", error);
      console.error("Backend response:", error?.response?.data);

      if (error?.response?.status === 401) {
        toast.error("Session expired. Please login again.");
        localStorage.removeItem("token");
        localStorage.removeItem("userToken");
        localStorage.removeItem("authToken");
        navigate("/login");
        return;
      }

      toast.error(error?.response?.data?.message || "Failed to create resume");
    } finally {
      setCreating("");
    }
  };

  const categories = useMemo(() => {
    return ["All", ...new Set(templates.map((item) => item.category))];
  }, []);

  const filteredTemplates = useMemo(() => {
    let items = [...templates];

    if (category !== "All") {
      items = items.filter((item) => item.category === category);
    }

    const combinedSearch = `${searchTerm} ${headerSearch}`.trim().toLowerCase();

    if (combinedSearch) {
      items = items.filter((template) => {
        return (
          template.name.toLowerCase().includes(combinedSearch) ||
          template.description.toLowerCase().includes(combinedSearch) ||
          template.recommendedFor?.toLowerCase().includes(combinedSearch) ||
          template.features.some((feature) =>
            feature.toLowerCase().includes(combinedSearch)
          )
        );
      });
    }

    return items;
  }, [searchTerm, headerSearch, category]);

  return (
    <div className="min-h-screen bg-dark-2 text-white">
      <JobPortalHeader
        searchTerm={headerSearch}
        setSearchTerm={setHeaderSearch}
        placeholder="Search templates, features, roles..."
        showSearch
        title="Job Portal"
        subtitle="Professional Hiring Platform"
        dashboardRoute="/"
        profileRoute="/profile"
        savedJobsRoute="/saved-jobs"
        appliedJobsRoute="/applied-jobs"
        resumeBuilderRoute="/resume-builder"
      />

      <div className="min-h-[calc(100vh-88px)] px-4 py-8 sm:px-6 lg:px-10">
        <div className="pointer-events-none fixed inset-0 overflow-hidden">
          <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-coral-500/10 blur-3xl" />
          <div className="absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-indigo-500/10 blur-3xl" />
          <div className="absolute left-1/2 top-1/3 h-72 w-72 -translate-x-1/2 rounded-full bg-coral-400/5 blur-3xl" />
        </div>

        <div className="relative mx-auto max-w-7xl">
          <button
            onClick={() => navigate("/resume-builder")}
            className="mb-6 inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-slate-200 shadow-sm transition hover:bg-white/10"
          >
            <ArrowLeft size={16} />
            Back to My Resumes
          </button>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-4xl border border-white/10 bg-white/5 p-8 shadow-2xl backdrop-blur-xl"
          >
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-coral-400/20 bg-coral-500/10 px-4 py-2 text-sm font-semibold text-coral-300">
                  <LayoutTemplate size={16} />
                  Resume Templates
                </div>

                <h1 className="text-4xl font-bold tracking-tight text-white">
                  Choose a professional resume design
                </h1>

                <p className="mt-3 max-w-2xl text-base leading-7 text-slate-300">
                  Select one template, open it in the editor, and edit only the
                  resume details. The selected layout remains fixed until you
                  change the template.
                </p>

                <div className="mt-5 flex flex-wrap gap-3">
                  <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/10 px-4 py-2 text-sm font-medium text-emerald-300">
                    <CheckCircle2 size={16} />
                    12 template options
                  </div>
                  <div className="inline-flex items-center gap-2 rounded-full bg-amber-500/10 px-4 py-2 text-sm font-medium text-amber-300">
                    <FilePlus2 size={16} />
                    Blank resume option
                  </div>
                </div>
              </div>

              <div className="rounded-3xl border border-white/10 bg-linear-to-br from-slate-950 via-slate-900 to-coral-950 p-6 text-white shadow-lg">
                <div className="flex items-center gap-2 text-sm font-semibold text-coral-300">
                  <Sparkles size={16} />
                  Best Practice
                </div>
                <p className="mt-3 max-w-xs text-sm leading-6 text-slate-300">
                  Choose <span className="font-semibold text-white">Modern Professional</span>{" "}
                  for tech roles, <span className="font-semibold text-white">Student</span>{" "}
                  for fresher roles, and <span className="font-semibold text-white">Blank</span>{" "}
                  for full manual customization.
                </p>
              </div>
            </div>
          </motion.div>

          <div className="mt-8 grid gap-4 rounded-[28px] border border-white/10 bg-white/5 p-4 backdrop-blur md:grid-cols-[1fr_auto]">
            <div className="relative">
              <Search
                size={18}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search template by name, feature or role"
                className="w-full rounded-2xl border border-white/10 bg-white/5 py-3 pl-11 pr-4 text-sm text-white outline-none placeholder:text-slate-500 focus:border-coral-400"
              />
            </div>

            <div className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-slate-300">
              <Filter size={16} />
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="bg-transparent text-sm outline-none"
              >
                {categories.map((item) => (
                  <option key={item} value={item} className="bg-slate-900">
                    {item}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            {categories.map((item) => (
              <button
                key={item}
                onClick={() => setCategory(item)}
                className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                  category === item
                    ? "bg-coral-600 text-white"
                    : "border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          {filteredTemplates.length === 0 ? (
            <div className="mt-10 rounded-[30px] border border-dashed border-white/15 bg-white/5 p-14 text-center shadow-xl backdrop-blur">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-coral-500/10 text-coral-300">
                <LayoutTemplate size={34} />
              </div>

              <h2 className="mt-5 text-2xl font-bold text-white">
                No matching templates found
              </h2>

              <p className="mt-3 text-slate-400">
                Try a different keyword or select another category.
              </p>
            </div>
          ) : (
            <div className="mt-10 grid gap-8 sm:grid-cols-2 xl:grid-cols-3">
              {filteredTemplates.map((template, index) => (
                <motion.div
                  key={template.id}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.04 }}
                  className="relative"
                >
                  {!template.isBlank && (
                    <div className="absolute left-4 top-4 z-30 inline-flex items-center gap-1 rounded-full bg-black/70 px-3 py-1 text-[11px] font-medium text-amber-300 backdrop-blur">
                      <Star size={12} />
                      Popular
                    </div>
                  )}

                  <TemplateCard
                    template={template}
                    onChoose={() => handleChoose(template)}
                  />

                  {creating === template.id && (
                    <div className="absolute inset-0 z-20 flex items-center justify-center rounded-[28px] bg-black/50 backdrop-blur-sm">
                      <div className="rounded-2xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white shadow-lg">
                        Creating resume...
                      </div>
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TemplateSelection;