/* eslint-disable react-hooks/refs */
/* eslint-disable no-unused-vars */
import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  Briefcase,
  Building2,
  ChevronLeft,
  ChevronRight,
  CircleDollarSign,
  FileText,
  Lightbulb,
  Sparkles,
  Target,
  Wand2,
  X,
  CheckCircle2,
  Lock,
  Crown,
  MapPin,
} from "lucide-react";
import RecruiterHeader from "./RecruiterHeader";

const API = "https://job-portal-backend-n35h.onrender.com/";

const perkSuggestions = [
  "Health Insurance",
  "Work From Home",
  "Flexible Hours",
  "Free Meals",
  "Paid Leave",
  "PF",
  "ESI",
  "Gym",
  "Cab Facility",
  "Performance Bonus",
  "Internet Reimbursement",
  "Learning Budget",
  "Relocation Assistance",
  "Stock Options",
  "Wellness Program",
];

const skillSuggestions = [
  "JavaScript",
  "React",
  "Node.js",
  "Express.js",
  "MongoDB",
  "SQL",
  "Python",
  "Java",
  "HTML",
  "CSS",
  "Tailwind CSS",
  "Redux",
  "Next.js",
  "TypeScript",
  "REST API",
  "GraphQL",
  "AWS",
  "Azure",
  "Docker",
  "Kubernetes",
  "Git",
  "GitHub",
  "Figma",
  "UI/UX",
  "Manual Testing",
  "Automation Testing",
  "Selenium",
  "Cypress",
  "Data Analysis",
  "Machine Learning",
  "Excel",
  "Communication",
  "Sales",
  "Recruitment",
  "Customer Support",
  "Operations",
  "Digital Marketing",
  "SEO",
  "Content Writing",
];

const industryOptions = [
  "Accounting / Auditing",
  "Advertising / PR / Events",
  "Agriculture / Agro Chemicals",
  "Animation / Gaming / VFX",
  "Architecture / Interior Design",
  "Automobile",
  "Auto Components",
  "Aviation",
  "Banking",
  "Biotechnology",
  "BPM / BPO / Call Center",
  "Building Material",
  "Chemicals",
  "Construction / Engineering",
  "Consulting",
  "Consumer Durables",
  "Courier / Logistics / Supply Chain",
  "Defence / Aerospace",
  "E-commerce",
  "Education / Training",
  "Electrical Equipment",
  "Electronics",
  "Energy / Power",
  "Entertainment / Media",
  "FMCG",
  "Food Processing",
  "Food / Beverage",
  "Gems / Jewellery",
  "Government / Public Sector",
  "Healthcare",
  "Hospital / Medical Services",
  "Hospitality / Hotels",
  "HR / Staffing / Recruitment",
  "Industrial Equipment / Machinery",
  "Information Technology",
  "Insurance",
  "Internet / SaaS",
  "Investment Banking",
  "Iron / Steel",
  "KPO / Research / Analytics",
  "Law / Legal Services",
  "Leather",
  "Management Consulting",
  "Manufacturing",
  "Marine / Shipping",
  "Medical Devices",
  "Mining",
  "NGO / Social Services",
  "Oil / Gas / Petroleum",
  "Packaging",
  "Paper / Forest Products",
  "Pharmaceuticals",
  "Plastics / Rubber",
  "Printing / Publishing",
  "Real Estate",
  "Retail",
  "Semiconductors",
  "Security Services",
  "Sports / Fitness",
  "Telecom",
  "Textile / Apparel",
  "Tourism / Travel",
  "Transportation",
  "Waste Management",
  "Web Development",
  "Software Product",
  "IT Services / Consulting",
  "EdTech",
  "FinTech",
  "HealthTech",
  "AgriTech",
  "RetailTech",
  "TravelTech",
  "AI / Machine Learning",
  "Data Science",
  "Cyber Security",
  "Cloud Computing",
  "Blockchain",
  "AR / VR",
  "Robotics",
  "Embedded Systems",
  "IoT",
  "Consumer Internet",
  "Beauty / Personal Care",
  "Luxury Goods",
  "Furniture / Furnishing",
  "Pet Care",
  "Events / Exhibitions",
  "Broadcasting",
  "Music / Film Production",
  "Digital Marketing",
  "Content / Publishing",
  "Mobility",
  "Renewable Energy",
  "Climate Tech",
  "Space Tech",
  "Procurement",
  "Import / Export",
  "Warehousing",
  "Seminar / Training Services",
  "Laundry / Home Services",
  "Professional Services",
  "Other",
];

const educationOptions = [
  "Any Graduate",
  "B.E / B.Tech",
  "M.E / M.Tech",
  "B.Sc",
  "M.Sc",
  "BCA",
  "MCA",
  "B.Com",
  "M.Com",
  "MBA / PGDM",
  "Diploma",
  "PhD",
  "Any Postgraduate",
];

const departmentOptions = [
  "Engineering",
  "Product",
  "Design",
  "Marketing",
  "Sales",
  "Human Resources",
  "Finance",
  "Operations",
  "Customer Support",
  "Data Science",
  "Quality Assurance",
  "Business Development",
];

const roleCategoryOptions = [
  "Frontend Development",
  "Backend Development",
  "Full Stack Development",
  "Mobile Development",
  "DevOps",
  "QA / Testing",
  "UI / UX Design",
  "Data Analytics",
  "Data Engineering",
  "Machine Learning",
  "HR Operations",
  "Recruitment",
  "Sales",
  "Marketing",
  "Finance",
  "Customer Success",
];

const companyTypeOptions = [
  "Startup",
  "Mid-size Company",
  "Enterprise",
  "Consultancy",
  "Product Company",
  "Service Company",
  "MNC",
  "Non-Profit",
  "Government",
];

const workModeOptions = ["Remote", "Hybrid", "Onsite"];

const locationSuggestions = [
  "Chennai",
  "Coimbatore",
  "Madurai",
  "Trichy",
  "Salem",
  "Erode",
  "Bangalore",
  "Hyderabad",
  "Pune",
  "Mumbai",
  "Delhi",
  "Noida",
  "Gurgaon",
  "Kolkata",
  "Ahmedabad",
  "Remote",
  "Work From Home",
];

const steps = [
  "Company",
  "Job Basics",
  "Requirements",
  "Compensation",
  "Description",
  "Review",
];

const emptyForm = {
  companyName: "",
  consultancyName: "",
  companyDescription: "",
  hiringFor: "",
  title: "",
  workMode: "",
  department: "",
  location: "",
  companyType: "",
  roleCategory: "",
  education: "",
  industry: "",
  minExp: 0,
  maxExp: 5,
  minSalary: 3,
  maxSalary: 12,
  skills: [],
  perks: [],
  responsibilities: [],
  jobDescription: "",
  applyBefore: "",
  contactEmail: "",
};

const chipClass =
  "inline-flex items-center gap-2 rounded-full bg-cyan-500 px-3 py-1 text-sm font-medium text-black";

const panelClass =
  "rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl backdrop-blur-2xl md:p-8";

const inputClass =
  "w-full rounded-2xl border border-white/10 bg-[#0f172a] px-4 py-3 text-white outline-none transition focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400";

const labelClass = "mb-2 block text-sm font-medium text-slate-300";

const PLAN_META = {
  free: {
    key: "free",
    label: "Free Plan",
    badgeClass:
      "border border-slate-500/30 bg-slate-500/10 text-slate-200",
    aiEnabled: false,
    locationLimit: 1,
    applicantsLimit: 50,
    contactAccess: false,
    canPostJobs: false,
  },
  standard: {
    key: "standard",
    label: "Standard",
    badgeClass:
      "border border-cyan-500/30 bg-cyan-500/10 text-cyan-300",
    aiEnabled: false,
    locationLimit: 1,
    applicantsLimit: 200,
    contactAccess: false,
    canPostJobs: true,
  },
  classified: {
    key: "classified",
    label: "Classified",
    badgeClass:
      "border border-violet-500/30 bg-violet-500/10 text-violet-300",
    aiEnabled: true,
    locationLimit: 3,
    applicantsLimit: 500,
    contactAccess: true,
    canPostJobs: true,
  },
  "hot-vacancy": {
    key: "hot-vacancy",
    label: "Hot Vacancy",
    badgeClass:
      "border border-amber-500/30 bg-amber-500/10 text-amber-300",
    aiEnabled: true,
    locationLimit: 5,
    applicantsLimit: Infinity,
    contactAccess: true,
    canPostJobs: true,
  },
};

function getToken() {
  return (
    localStorage.getItem("recruiterToken") ||
    localStorage.getItem("token") ||
    localStorage.getItem("userToken") ||
    ""
  );
}

function safeParseLocalRecruiter() {
  try {
    const raw = localStorage.getItem("recruiter");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function normalizePlanKey(planValue) {
  const raw = String(planValue || "").trim().toLowerCase().replace(/\s+/g, "-");
  if (!raw) return "free";
  if (raw.includes("hot")) return "hot-vacancy";
  if (raw.includes("classified")) return "classified";
  if (raw.includes("standard")) return "standard";
  return "free";
}

function normalizeStatus(value) {
  return String(value || "").trim().toLowerCase();
}

function hasActiveSubscription(recruiter) {
  if (!recruiter) return false;

  const planKey = normalizePlanKey(
    recruiter?.planKey ||
      recruiter?.plan ||
      recruiter?.currentPlan ||
      recruiter?.subscriptionPlan ||
      recruiter?.planName ||
      recruiter?.packageName ||
      recruiter?.subscription?.planKey ||
      recruiter?.subscription?.key ||
      recruiter?.subscription?.plan
  );

  const statusValues = [
    recruiter?.subscriptionStatus,
    recruiter?.planStatus,
    recruiter?.currentPlanStatus,
    recruiter?.subscription?.status,
    recruiter?.subscription?.paymentStatus,
  ]
    .map(normalizeStatus)
    .filter(Boolean);

  const explicitActiveFlag = [
    recruiter?.hasActiveSubscription,
    recruiter?.isSubscriptionActive,
    recruiter?.subscriptionActive,
    recruiter?.subscription?.isActive,
    recruiter?.subscription?.active,
  ].find((v) => typeof v === "boolean");

  if (typeof explicitActiveFlag === "boolean") {
    return explicitActiveFlag;
  }

  if (
    statusValues.some((status) =>
      ["active", "activated", "paid", "success", "completed"].includes(status)
    )
  ) {
    return true;
  }

  if (statusValues.some((status) =>
    ["expired", "inactive", "cancelled", "failed", "pending"].includes(status)
  )) {
    return false;
  }

  return planKey !== "free";
}

function getRecruiterPlan(recruiter) {
  const key = normalizePlanKey(
    recruiter?.planKey ||
      recruiter?.plan ||
      recruiter?.currentPlan ||
      recruiter?.subscriptionPlan ||
      recruiter?.planName ||
      recruiter?.packageName ||
      recruiter?.subscription?.planKey ||
      recruiter?.subscription?.key ||
      recruiter?.subscription?.plan
  );

  const base = PLAN_META[key] || PLAN_META.free;

  const locationLimit = Number(recruiter?.planLocationsLimit);
  const aiEnabled =
    typeof recruiter?.planAiDescriptionAccess === "boolean"
      ? recruiter.planAiDescriptionAccess
      : base.aiEnabled;

  const applicantsLimitRaw = recruiter?.planApplicantsLimit;
  const applicantsLimit =
    applicantsLimitRaw === "Unlimited"
      ? Infinity
      : Number.isFinite(Number(applicantsLimitRaw))
      ? Number(applicantsLimitRaw)
      : base.applicantsLimit;

  const contactAccess =
    typeof recruiter?.planContactAccess === "boolean"
      ? recruiter.planContactAccess
      : base.contactAccess;

  return {
    ...base,
    label: recruiter?.planName || base.label,
    locationLimit:
      Number.isFinite(locationLimit) && locationLimit > 0
        ? locationLimit
        : base.locationLimit,
    aiEnabled,
    applicantsLimit,
    contactAccess,
    subscriptionActive: hasActiveSubscription(recruiter),
  };
}

async function parseResponseData(res) {
  const contentType = res.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    return res.json().catch(() => ({}));
  }
  const text = await res.text().catch(() => "");
  return { message: text || "Unexpected server response" };
}

function RichTextEditor({ value, onChange, readOnly = false }) {
  const editorRef = useRef(null);

  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value || "";
    }
  }, [value]);

  const exec = (command, commandValue = null) => {
    if (readOnly) return;
    document.execCommand(command, false, commandValue);
    onChange(editorRef.current?.innerHTML || "");
  };

  return (
    <div
      className={`overflow-hidden rounded-2xl border border-white/10 bg-[#0f172a] ${
        readOnly ? "opacity-80" : ""
      }`}
    >
      <div className="flex flex-wrap gap-2 border-b border-white/10 p-3">
        {[
          ["Bold", () => exec("bold")],
          ["Italic", () => exec("italic")],
          ["Underline", () => exec("underline")],
          ["UL", () => exec("insertUnorderedList")],
          ["OL", () => exec("insertOrderedList")],
          ["H3", () => exec("formatBlock", "<h3>")],
          ["P", () => exec("formatBlock", "<p>")],
        ].map(([text, fn]) => (
          <button
            key={text}
            type="button"
            onClick={fn}
            disabled={readOnly}
            className="rounded-xl border border-white/10 px-3 py-1.5 text-sm text-slate-200 transition hover:border-cyan-400 hover:text-cyan-300 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {text}
          </button>
        ))}
      </div>

      <div
        ref={editorRef}
        contentEditable={!readOnly}
        suppressContentEditableWarning
        onInput={() => onChange(editorRef.current?.innerHTML || "")}
        className="min-h-56 w-full px-4 py-4 text-white outline-none"
        style={{ whiteSpace: "pre-wrap" }}
      />
    </div>
  );
}

function SectionTitle({ icon, title, subtitle, rightNode }) {
  return (
    <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
      <div>
        <div className="mb-2 flex items-center gap-3">
          <div className="rounded-2xl bg-cyan-500/15 p-2 text-cyan-300">
            {icon}
          </div>
          <h2 className="text-xl font-semibold text-white">{title}</h2>
        </div>
        {subtitle && <p className="text-sm text-slate-400">{subtitle}</p>}
      </div>
      {rightNode}
    </div>
  );
}

function TextField({
  label,
  name,
  value,
  onChange,
  placeholder,
  type = "text",
  readOnly = false,
  min,
}) {
  return (
    <div>
      <label className={labelClass}>{label}</label>
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        readOnly={readOnly}
        min={min}
        className={`${inputClass} ${
          readOnly ? "cursor-not-allowed opacity-70" : ""
        }`}
      />
    </div>
  );
}

function ComboField({
  label,
  name,
  value,
  onChange,
  options = [],
  placeholder = "Select or type",
  readOnly = false,
}) {
  const listId = `${name}-options`;

  return (
    <div>
      <label className={labelClass}>{label}</label>
      <input
        type="text"
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        list={listId}
        readOnly={readOnly}
        className={`${inputClass} ${
          readOnly ? "cursor-not-allowed opacity-70" : ""
        }`}
      />
      <datalist id={listId}>
        {options.map((item) => (
          <option key={item} value={item} />
        ))}
      </datalist>
    </div>
  );
}

function SummaryCard({ title, items }) {
  return (
    <div className="rounded-3xl border border-white/10 bg-[#0f172a] p-5">
      <h3 className="mb-4 text-lg font-semibold text-white">{title}</h3>
      <div className="space-y-3">
        {items.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4 text-sm">
            <span className="text-slate-400">{label}</span>
            <span className="text-right text-slate-200">{value || "-"}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function SnapshotRow({ icon, label, value }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-[#0f172a] p-3">
      <div className="mt-0.5 text-cyan-300">{icon}</div>
      <div className="min-w-0">
        <div className="text-xs uppercase tracking-wide text-slate-500">
          {label}
        </div>
        <div className="wrap-break-word text-slate-200">{value}</div>
      </div>
    </div>
  );
}

function UpgradeFeature({ text }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-[#0f172a] p-3 text-sm text-slate-200">
      <CheckCircle2 size={16} className="text-cyan-300" />
      <span>{text}</span>
    </div>
  );
}

const PostJob = () => {
  const navigate = useNavigate();

  const [step, setStep] = useState(0);
  const [skillInput, setSkillInput] = useState("");
  const [perkInput, setPerkInput] = useState("");
  const [responsibilityInput, setResponsibilityInput] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [posting, setPosting] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [recruiter, setRecruiter] = useState(safeParseLocalRecruiter());

  const syncRecruiterProfile = useCallback(
    async (showLoader = false) => {
      const token = getToken();

      if (!token) {
        navigate("/recruiter/login");
        return;
      }

      if (showLoader) setLoadingProfile(true);

      try {
        const res = await fetch(`${API}/api/recruiter/profile`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await parseResponseData(res);

        if (!res.ok) {
          throw new Error(data.message || "Failed to fetch recruiter profile");
        }

        const recruiterData = data?.recruiter || data;

        setRecruiter(recruiterData);
        localStorage.setItem("recruiter", JSON.stringify(recruiterData));

        setForm((prev) => ({
          ...prev,
          companyName: recruiterData?.companyName || prev.companyName || "",
          contactEmail: recruiterData?.email || prev.contactEmail || "",
          industry: recruiterData?.industry || prev.industry || "",
          companyDescription:
            recruiterData?.companyDescription ||
            prev.companyDescription ||
            "",
        }));
      } catch (err) {
        console.error(err);
        alert(err.message || "Unable to load recruiter profile");
      } finally {
        if (showLoader) setLoadingProfile(false);
      }
    },
    [navigate]
  );

  useEffect(() => {
    syncRecruiterProfile(true);
  }, [syncRecruiterProfile]);

  useEffect(() => {
    const handleFocus = () => {
      syncRecruiterProfile(false);
    };

    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        syncRecruiterProfile(false);
      }
    };

    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [syncRecruiterProfile]);

  const activePlan = useMemo(() => getRecruiterPlan(recruiter), [recruiter]);
  const isFreePlan = activePlan.key === "free";
  const canUseAI = activePlan.aiEnabled;
  const canPostJob = activePlan.subscriptionActive && activePlan.canPostJobs;

  const goToUpgradePlans = () => {
    navigate("/recruiter/subscriptions");
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (
      name === "location" &&
      activePlan.locationLimit === 1 &&
      value.includes(",")
    ) {
      alert("Your current plan supports one location only.");
      return;
    }

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const addSkill = (skill) => {
    const cleaned = skill.trim();
    if (!cleaned) return;

    const exists = form.skills.some(
      (s) => s.toLowerCase() === cleaned.toLowerCase()
    );
    if (exists) {
      setSkillInput("");
      return;
    }

    setForm((prev) => ({
      ...prev,
      skills: [...prev.skills, cleaned],
    }));
    setSkillInput("");
  };

  const removeSkill = (skill) => {
    setForm((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s !== skill),
    }));
  };

  const addPerk = (perk) => {
    const cleaned = perk.trim();
    if (!cleaned) return;

    const exists = form.perks.some(
      (p) => p.toLowerCase() === cleaned.toLowerCase()
    );
    if (exists) {
      setPerkInput("");
      return;
    }

    setForm((prev) => ({
      ...prev,
      perks: [...prev.perks, cleaned],
    }));
    setPerkInput("");
  };

  const removePerk = (perk) => {
    setForm((prev) => ({
      ...prev,
      perks: prev.perks.filter((p) => p !== perk),
    }));
  };

  const addResponsibility = () => {
    const cleaned = responsibilityInput.trim();
    if (!cleaned) return;

    const exists = form.responsibilities.some(
      (r) => r.toLowerCase() === cleaned.toLowerCase()
    );
    if (exists) {
      setResponsibilityInput("");
      return;
    }

    setForm((prev) => ({
      ...prev,
      responsibilities: [...prev.responsibilities, cleaned],
    }));
    setResponsibilityInput("");
  };

  const removeResponsibility = (item) => {
    setForm((prev) => ({
      ...prev,
      responsibilities: prev.responsibilities.filter((r) => r !== item),
    }));
  };

  const generateDescriptionTemplate = () => {
    const expText = `${form.minExp} to ${form.maxExp} years`;
    const salaryText = `₹${form.minSalary} LPA to ₹${form.maxSalary} LPA`;
    const skillsText = form.skills.length
      ? form.skills.join(", ")
      : "relevant technical skills";

    return `
      <h3>About the Role</h3>
      <p>We are looking for a <strong>${form.title || "professional"}</strong> to join ${
      form.companyName || "our company"
    } in a ${form.workMode || "flexible"} setup. This role belongs to the <strong>${
      form.department || "team"
    }</strong> department and will be based in <strong>${
      form.location || "the assigned location"
    }</strong>.</p>

      <h3>Key Responsibilities</h3>
      <ul>
        <li>Collaborate with cross-functional teams to deliver high-quality outcomes.</li>
        <li>Take ownership of assigned projects and meet timelines.</li>
        <li>Contribute to continuous improvement in process and execution.</li>
      </ul>

      <h3>Required Skills</h3>
      <p>Candidates should have experience in ${skillsText}.</p>

      <h3>Eligibility</h3>
      <p>Experience required: <strong>${expText}</strong>. Preferred education: <strong>${
      form.education || "Relevant degree"
    }</strong>.</p>

      <h3>Compensation & Benefits</h3>
      <p>Salary range: <strong>${salaryText}</strong>. Additional perks and benefits will be provided as per company policy.</p>
    `.trim();
  };

  const handleAIGenerate = async () => {
    if (!canUseAI) {
      goToUpgradePlans();
      return;
    }

    setAiLoading(true);

    try {
      const token = getToken();

      const promptPayload = {
        title: form.title,
        companyName: form.companyName,
        companyDescription: form.companyDescription,
        department: form.department,
        roleCategory: form.roleCategory,
        workMode: form.workMode,
        location: form.location,
        minExp: form.minExp,
        maxExp: form.maxExp,
        education: form.education,
        skills: form.skills,
      };

      try {
        const res = await fetch(`${API}/api/ai/generate-job-description`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(promptPayload),
        });

        const data = await parseResponseData(res);

        if (res.ok) {
          setForm((prev) => ({
            ...prev,
            jobDescription:
              data?.description || generateDescriptionTemplate(),
          }));
        } else {
          setForm((prev) => ({
            ...prev,
            jobDescription: generateDescriptionTemplate(),
          }));
        }
      } catch {
        setForm((prev) => ({
          ...prev,
          jobDescription: generateDescriptionTemplate(),
        }));
      }
    } finally {
      setAiLoading(false);
    }
  };

  const validateStep = () => {
    if (step === 0) {
      return (
        !!form.companyName &&
        !!form.contactEmail &&
        !!form.companyDescription.trim()
      );
    }

    if (step === 1) {
      return (
        !!form.title &&
        !!form.workMode &&
        !!form.department &&
        !!form.location
      );
    }

    if (step === 2) {
      return (
        !!form.roleCategory &&
        !!form.education &&
        !!form.industry &&
        form.skills.length > 0
      );
    }

    if (step === 3) {
      return (
        Number(form.minExp) >= 0 &&
        Number(form.maxExp) >= Number(form.minExp) &&
        Number(form.minSalary) > 0 &&
        Number(form.maxSalary) >= Number(form.minSalary)
      );
    }

    if (step === 4) {
      return !!form.jobDescription.trim() && !!form.applyBefore;
    }

    return true;
  };

  const nextStep = () => {
    if (!validateStep()) {
      if (step === 2 && form.skills.length === 0) {
        alert("Please add at least one skill.");
        return;
      }
      alert("Please complete the required fields in this step.");
      return;
    }

    setStep((prev) => Math.min(prev + 1, steps.length - 1));
  };

  const prevStep = () => {
    setStep((prev) => Math.max(prev - 1, 0));
  };

  const handleSubmit = async () => {
    const token = getToken();

    if (!token) {
      alert("Login required");
      navigate("/recruiter/login");
      return;
    }

    if (!validateStep()) {
      alert("Please complete all required fields before posting.");
      return;
    }

    if (!canPostJob) {
      alert("Active subscription required to post job");
      navigate("/recruiter/subscriptions");
      return;
    }

    try {
      setPosting(true);

      const payload = {
        ...form,
        planKey: activePlan.key,
        minExp: Number(form.minExp),
        maxExp: Number(form.maxExp),
        minSalary: Number(form.minSalary),
        maxSalary: Number(form.maxSalary),
        responsibilities: form.responsibilities.filter(Boolean),
        skills: form.skills.filter(Boolean),
        perks: form.perks.filter(Boolean),
      };

      const res = await fetch(`${API}/api/jobs`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await parseResponseData(res);

      if (!res.ok) {
        if (res.status === 401) {
          throw new Error("Session expired. Please login again.");
        }

        if (res.status === 403) {
          throw new Error(
            data?.message || "Active subscription required to post job"
          );
        }

        if (res.status === 404) {
          throw new Error("Job posting API route not found in backend.");
        }

        throw new Error(data?.message || "Failed to post job");
      }

      alert(data?.message || "Job posted successfully");
      navigate("/recruiter/dashboard");
    } catch (err) {
      console.error("Job posting failed:", err);
      alert(err.message || "Failed to post job");
    } finally {
      setPosting(false);
    }
  };

  if (loadingProfile) {
    return (
      <div className="min-h-screen bg-dark-2 text-white">
        <div className="flex min-h-screen items-center justify-center px-4">
          <div className="rounded-3xl border border-white/10 bg-white/5 px-8 py-10 text-white shadow-2xl backdrop-blur-2xl">
            Loading job posting form...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark-2 text-white">
      <RecruiterHeader
        active="post-job"
        subtitle="Post Job"
        planBadge={activePlan.label}
        rightAction={
          !canUseAI ? (
            <button
              type="button"
              onClick={goToUpgradePlans}
              className="inline-flex items-center gap-2 rounded-2xl bg-cyan-500 px-5 py-3 font-semibold text-black transition hover:bg-cyan-400"
            >
              <Crown size={18} />
              Upgrade Plans
            </button>
          ) : null
        }
      />

      <div className="mx-auto max-w-7xl px-4 py-8 md:px-8">
        <motion.div
          initial={{ opacity: 0, y: 36 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="mb-8 rounded-3xl border border-white/10 bg-linear-to-r from-[#0f172a] via-[#111827] to-[#0f172a] p-6 shadow-2xl"
        >
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/20 bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-300">
                  <Briefcase size={13} />
                  Smart Job Posting Wizard
                </div>

                <div
                  className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${activePlan.badgeClass}`}
                >
                  <Crown size={12} />
                  {activePlan.label}
                </div>
              </div>

              <h2 className="text-2xl font-bold md:text-3xl">
                Create a New Job Opening
              </h2>
              <p className="mt-2 max-w-2xl text-slate-300">
                Build a polished job listing with guided steps and recruiter
                details already filled in.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate("/recruiter/dashboard")}
                className="rounded-2xl border border-white/10 bg-white/5 px-5 py-3 font-medium transition hover:bg-white/10"
              >
                Back to Dashboard
              </button>

              {!canPostJob && (
                <button
                  type="button"
                  onClick={goToUpgradePlans}
                  className="inline-flex items-center gap-2 rounded-2xl bg-cyan-500 px-5 py-3 font-semibold text-black transition hover:bg-cyan-400"
                >
                  <Crown size={18} />
                  Activate Subscription
                </button>
              )}
            </div>
          </div>
        </motion.div>

        {!canPostJob && (
          <div className="mb-6 rounded-3xl border border-amber-500/20 bg-amber-500/10 p-5">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <div className="mb-2 flex items-center gap-2 text-amber-300">
                  <Lock size={18} />
                  <span className="font-semibold">
                    Active Subscription Required
                  </span>
                </div>
                <p className="text-sm text-slate-200">
                  Your backend requires an active subscription before posting a
                  job. Upgrade or activate a plan to continue.
                </p>
              </div>

              <button
                type="button"
                onClick={goToUpgradePlans}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-amber-400 px-5 py-3 font-semibold text-black transition hover:bg-amber-300"
              >
                <Crown size={18} />
                View Plans
              </button>
            </div>
          </div>
        )}

        <div className="mb-6 rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-6">
            {steps.map((item, index) => {
              const active = index === step;
              const done = index < step;

              return (
                <div
                  key={item}
                  className={`rounded-2xl border px-4 py-3 text-center text-sm font-medium transition ${
                    active
                      ? "border-cyan-400 bg-cyan-500/15 text-cyan-300"
                      : done
                      ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                      : "border-white/10 bg-[#0f172a] text-slate-400"
                  }`}
                >
                  <div className="mb-1">
                    {done ? (
                      <CheckCircle2 className="mx-auto h-4 w-4" />
                    ) : (
                      index + 1
                    )}
                  </div>
                  <div>{item}</div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.4fr_0.8fr]">
          <div className={panelClass}>
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -24 }}
                transition={{ duration: 0.25 }}
              >
                {step === 0 && (
                  <div>
                    <SectionTitle
                      icon={<Building2 size={20} />}
                      title="Company Details"
                      subtitle="Start with recruiter and company information."
                    />

                    <div className="grid gap-5 md:grid-cols-2">
                      <TextField
                        label="Company Name"
                        name="companyName"
                        value={form.companyName}
                        onChange={handleChange}
                        placeholder="Company name"
                        readOnly
                      />

                      <TextField
                        label="Consultancy Name"
                        name="consultancyName"
                        value={form.consultancyName}
                        onChange={handleChange}
                        placeholder="Consultancy name"
                      />

                      <TextField
                        label="Hiring For"
                        name="hiringFor"
                        value={form.hiringFor}
                        onChange={handleChange}
                        placeholder="Hiring for company / client"
                      />

                      <TextField
                        label="Contact Email"
                        name="contactEmail"
                        value={form.contactEmail}
                        onChange={handleChange}
                        placeholder="Contact email"
                        readOnly
                      />

                      <ComboField
                        label="Company Type"
                        name="companyType"
                        value={form.companyType}
                        onChange={handleChange}
                        options={companyTypeOptions}
                        placeholder="Select or type company type"
                      />

                      <div className="md:col-span-2">
                        <label className={labelClass}>Company Description</label>
                        <textarea
                          name="companyDescription"
                          value={form.companyDescription}
                          onChange={handleChange}
                          rows={5}
                          placeholder="Enter company description"
                          className={`${inputClass} min-h-35 resize-none`}
                        />
                        <p className="mt-2 text-xs text-slate-400">
                          Add a short overview about the company, culture,
                          services, and growth.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {step === 1 && (
                  <div>
                    <SectionTitle
                      icon={<Briefcase size={20} />}
                      title="Job Basics"
                      subtitle="Define the role and how candidates will work."
                      rightNode={
                        <div className="rounded-2xl border border-cyan-500/20 bg-cyan-500/10 px-4 py-2 text-xs text-cyan-300">
                          Location limit: {activePlan.locationLimit}
                        </div>
                      }
                    />

                    <div className="grid gap-5 md:grid-cols-2">
                      <TextField
                        label="Job Title"
                        name="title"
                        value={form.title}
                        onChange={handleChange}
                        placeholder="e.g. Full Stack Developer"
                      />

                      <ComboField
                        label="Work Mode"
                        name="workMode"
                        value={form.workMode}
                        onChange={handleChange}
                        options={workModeOptions}
                        placeholder="Select or type work mode"
                      />

                      <ComboField
                        label="Department"
                        name="department"
                        value={form.department}
                        onChange={handleChange}
                        options={departmentOptions}
                        placeholder="Select or type department"
                      />

                      <div>
                        <ComboField
                          label="Location"
                          name="location"
                          value={form.location}
                          onChange={handleChange}
                          options={locationSuggestions}
                          placeholder="Select or type location"
                        />
                        <p className="mt-2 flex items-center gap-2 text-xs text-slate-400">
                          <MapPin size={13} />
                          {activePlan.locationLimit === 1
                            ? "Current plan supports one location only."
                            : `Your plan supports up to ${activePlan.locationLimit} job locations.`}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div>
                    <SectionTitle
                      icon={<Target size={20} />}
                      title="Requirements"
                      subtitle="Specify role category, education, industry and manual skills."
                    />

                    <div className="grid gap-5 md:grid-cols-2">
                      <ComboField
                        label="Role Category"
                        name="roleCategory"
                        value={form.roleCategory}
                        onChange={handleChange}
                        options={roleCategoryOptions}
                        placeholder="Select or type role category"
                      />

                      <ComboField
                        label="Education"
                        name="education"
                        value={form.education}
                        onChange={handleChange}
                        options={educationOptions}
                        placeholder="Select or type education"
                      />

                      <div className="md:col-span-2">
                        <ComboField
                          label="Industry"
                          name="industry"
                          value={form.industry}
                          onChange={handleChange}
                          options={industryOptions}
                          placeholder="Select or type industry"
                        />
                      </div>
                    </div>

                    <div className="mt-6">
                      <label className={labelClass}>Required Skills</label>

                      <div className="grid gap-4 md:grid-cols-[1fr_auto]">
                        <input
                          value={skillInput}
                          onChange={(e) => setSkillInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              addSkill(skillInput);
                            }
                          }}
                          placeholder="Type or select a skill"
                          list="skill-suggestions"
                          className={inputClass}
                        />
                        <datalist id="skill-suggestions">
                          {skillSuggestions.map((skill) => (
                            <option key={skill} value={skill} />
                          ))}
                        </datalist>

                        <button
                          type="button"
                          onClick={() => addSkill(skillInput)}
                          className="rounded-2xl bg-cyan-500 px-5 py-3 font-semibold text-black transition hover:bg-cyan-400"
                        >
                          Add Skill
                        </button>
                      </div>

                      <div className="mt-4 flex flex-wrap gap-2">
                        {form.skills.length > 0 ? (
                          form.skills.map((skill) => (
                            <span key={skill} className={chipClass}>
                              {skill}
                              <button
                                type="button"
                                onClick={() => removeSkill(skill)}
                              >
                                <X size={14} />
                              </button>
                            </span>
                          ))
                        ) : (
                          <p className="text-sm text-slate-400">
                            No skills added yet.
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {step === 3 && (
                  <div>
                    <SectionTitle
                      icon={<CircleDollarSign size={20} />}
                      title="Experience & Compensation"
                      subtitle="Set experience expectations and salary range."
                    />

                    <div className="grid gap-8 md:grid-cols-2">
                      <div>
                        <label className={labelClass}>
                          Experience Range: {form.minExp} to {form.maxExp} years
                        </label>
                        <div className="space-y-4 rounded-2xl border border-white/10 bg-[#0f172a] p-4">
                          <div>
                            <div className="mb-2 text-sm text-slate-400">
                              Minimum Experience
                            </div>
                            <input
                              type="range"
                              min="0"
                              max="15"
                              step="1"
                              name="minExp"
                              value={form.minExp}
                              onChange={(e) => {
                                const value = Number(e.target.value);
                                setForm((prev) => ({
                                  ...prev,
                                  minExp: value,
                                  maxExp:
                                    value > Number(prev.maxExp)
                                      ? value
                                      : prev.maxExp,
                                }));
                              }}
                              className="w-full"
                            />
                          </div>

                          <div>
                            <div className="mb-2 text-sm text-slate-400">
                              Maximum Experience
                            </div>
                            <input
                              type="range"
                              min="0"
                              max="20"
                              step="1"
                              name="maxExp"
                              value={form.maxExp}
                              onChange={(e) => {
                                const value = Number(e.target.value);
                                setForm((prev) => ({
                                  ...prev,
                                  maxExp:
                                    value < Number(prev.minExp)
                                      ? prev.minExp
                                      : value,
                                }));
                              }}
                              className="w-full"
                            />
                          </div>
                        </div>
                      </div>

                      <div>
                        <label className={labelClass}>
                          Salary Range: ₹{form.minSalary} LPA to ₹{form.maxSalary} LPA
                        </label>
                        <div className="space-y-4 rounded-2xl border border-white/10 bg-[#0f172a] p-4">
                          <div>
                            <div className="mb-2 text-sm text-slate-400">
                              Minimum Salary
                            </div>
                            <input
                              type="range"
                              min="1"
                              max="50"
                              step="1"
                              name="minSalary"
                              value={form.minSalary}
                              onChange={(e) => {
                                const value = Number(e.target.value);
                                setForm((prev) => ({
                                  ...prev,
                                  minSalary: value,
                                  maxSalary:
                                    value > Number(prev.maxSalary)
                                      ? value
                                      : prev.maxSalary,
                                }));
                              }}
                              className="w-full"
                            />
                          </div>

                          <div>
                            <div className="mb-2 text-sm text-slate-400">
                              Maximum Salary
                            </div>
                            <input
                              type="range"
                              min="1"
                              max="80"
                              step="1"
                              name="maxSalary"
                              value={form.maxSalary}
                              onChange={(e) => {
                                const value = Number(e.target.value);
                                setForm((prev) => ({
                                  ...prev,
                                  maxSalary:
                                    value < Number(prev.minSalary)
                                      ? prev.minSalary
                                      : value,
                                }));
                              }}
                              className="w-full"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="mt-6">
                      <label className={labelClass}>Perks & Benefits</label>
                      <div className="grid gap-4 md:grid-cols-[1fr_auto]">
                        <input
                          value={perkInput}
                          onChange={(e) => setPerkInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              addPerk(perkInput);
                            }
                          }}
                          placeholder="Add or select a perk"
                          list="perk-suggestions"
                          className={inputClass}
                        />
                        <datalist id="perk-suggestions">
                          {perkSuggestions.map((perk) => (
                            <option key={perk} value={perk} />
                          ))}
                        </datalist>

                        <button
                          type="button"
                          onClick={() => addPerk(perkInput)}
                          className="rounded-2xl bg-teal-500 px-5 py-3 font-semibold text-black transition hover:bg-teal-400"
                        >
                          Add Perk
                        </button>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-2">
                        {perkSuggestions.map((perk) => (
                          <button
                            key={perk}
                            type="button"
                            onClick={() => addPerk(perk)}
                            className="rounded-xl border border-white/10 px-3 py-1.5 text-sm text-slate-300 transition hover:border-teal-400 hover:bg-teal-500 hover:text-black"
                          >
                            + {perk}
                          </button>
                        ))}
                      </div>

                      <div className="mt-4 flex flex-wrap gap-2">
                        {form.perks.map((perk) => (
                          <span
                            key={perk}
                            className="inline-flex items-center gap-2 rounded-full bg-teal-500 px-3 py-1 text-sm font-medium text-black"
                          >
                            {perk}
                            <button
                              type="button"
                              onClick={() => removePerk(perk)}
                            >
                              <X size={14} />
                            </button>
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {step === 4 && (
                  <div>
                    <SectionTitle
                      icon={<FileText size={20} />}
                      title="Job Description"
                      subtitle="Write a polished description and key responsibilities."
                    />

                    {canUseAI ? (
                      <div className="mb-5 flex flex-wrap gap-3">
                        <button
                          type="button"
                          onClick={handleAIGenerate}
                          disabled={aiLoading}
                          className="inline-flex items-center gap-2 rounded-2xl bg-cyan-500 px-5 py-3 font-semibold text-black transition hover:bg-cyan-400 disabled:opacity-60"
                        >
                          <Sparkles size={18} />
                          {aiLoading
                            ? "Generating..."
                            : "AI Job Description Generator"}
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setForm((prev) => ({
                              ...prev,
                              jobDescription: "",
                            }))
                          }
                          className="inline-flex items-center gap-2 rounded-2xl border border-white/10 px-5 py-3 font-medium text-slate-200 transition hover:border-slate-400"
                        >
                          <Wand2 size={18} />
                          Clear Editor
                        </button>
                      </div>
                    ) : (
                      <div className="mb-5 rounded-3xl border border-amber-500/20 bg-amber-500/10 p-4">
                        <div className="mb-2 flex items-center gap-2 text-amber-300">
                          <Lock size={18} />
                          <span className="font-semibold">
                            AI Job Description Hidden
                          </span>
                        </div>
                        <p className="text-sm text-slate-200">
                          AI job description is not available on free and
                          standard plans. Upgrade to Classified or Hot Vacancy
                          to unlock smart AI job content.
                        </p>

                        <div className="mt-4 flex flex-wrap gap-3">
                          <button
                            type="button"
                            onClick={() =>
                              setForm((prev) => ({
                                ...prev,
                                jobDescription: generateDescriptionTemplate(),
                              }))
                            }
                            className="inline-flex items-center gap-2 rounded-2xl border border-white/10 px-5 py-3 font-medium text-slate-200 transition hover:border-cyan-400 hover:text-cyan-300"
                          >
                            <FileText size={18} />
                            Use Basic Template
                          </button>

                          <button
                            type="button"
                            onClick={goToUpgradePlans}
                            className="inline-flex items-center gap-2 rounded-2xl bg-cyan-500 px-5 py-3 font-semibold text-black transition hover:bg-cyan-400"
                          >
                            <Crown size={18} />
                            Upgrade Plans
                          </button>
                        </div>
                      </div>
                    )}

                    <label className={labelClass}>Rich Text Editor</label>
                    <RichTextEditor
                      value={form.jobDescription}
                      onChange={(html) =>
                        setForm((prev) => ({
                          ...prev,
                          jobDescription: html,
                        }))
                      }
                    />

                    <div className="mt-6">
                      <label className={labelClass}>Responsibilities</label>
                      <div className="grid gap-4 md:grid-cols-[1fr_auto]">
                        <input
                          value={responsibilityInput}
                          onChange={(e) =>
                            setResponsibilityInput(e.target.value)
                          }
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              addResponsibility();
                            }
                          }}
                          placeholder="Add one responsibility"
                          className={inputClass}
                        />
                        <button
                          type="button"
                          onClick={addResponsibility}
                          className="rounded-2xl bg-cyan-500 px-5 py-3 font-semibold text-black transition hover:bg-cyan-400"
                        >
                          Add
                        </button>
                      </div>

                      <div className="mt-4 space-y-2">
                        {form.responsibilities.map((item) => (
                          <div
                            key={item}
                            className="flex items-center justify-between rounded-2xl border border-white/10 bg-[#0f172a] px-4 py-3"
                          >
                            <span className="text-slate-200">{item}</span>
                            <button
                              type="button"
                              onClick={() => removeResponsibility(item)}
                              className="text-slate-400 transition hover:text-red-400"
                            >
                              <X size={16} />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="mt-6 grid gap-5 md:grid-cols-2">
                      <TextField
                        label="Apply Before"
                        name="applyBefore"
                        value={form.applyBefore}
                        onChange={handleChange}
                        type="date"
                        min={new Date().toISOString().split("T")[0]}
                      />
                    </div>
                  </div>
                )}

                {step === 5 && (
                  <div>
                    <SectionTitle
                      icon={<Lightbulb size={20} />}
                      title="Review & Submit"
                      subtitle="Check the job summary before posting."
                    />

                    <div className="grid gap-5 md:grid-cols-2">
                      <SummaryCard
                        title="Company"
                        items={[
                          ["Company Name", form.companyName],
                          ["Consultancy Name", form.consultancyName || "-"],
                          ["Hiring For", form.hiringFor || "-"],
                          ["Contact Email", form.contactEmail],
                          ["Company Type", form.companyType || "-"],
                          ["Company Description", form.companyDescription || "-"],
                        ]}
                      />

                      <SummaryCard
                        title="Job Basics"
                        items={[
                          ["Title", form.title],
                          ["Work Mode", form.workMode],
                          ["Department", form.department],
                          ["Location", form.location],
                          ["Role Category", form.roleCategory],
                        ]}
                      />

                      <SummaryCard
                        title="Requirements"
                        items={[
                          ["Education", form.education],
                          ["Industry", form.industry],
                          ["Experience", `${form.minExp} - ${form.maxExp} years`],
                          ["Skills Count", String(form.skills.length)],
                          ["Perks Count", String(form.perks.length)],
                        ]}
                      />

                      <SummaryCard
                        title="Compensation"
                        items={[
                          ["Plan", activePlan.label],
                          ["Salary", `₹${form.minSalary} - ₹${form.maxSalary} LPA`],
                          ["Apply Before", form.applyBefore],
                          ["Responsibilities", String(form.responsibilities.length)],
                        ]}
                      />
                    </div>

                    <div className="mt-6 rounded-3xl border border-white/10 bg-[#0f172a] p-5">
                      <h3 className="mb-3 text-lg font-semibold text-white">
                        Company Description Preview
                      </h3>
                      <p className="whitespace-pre-line text-slate-200">
                        {form.companyDescription ||
                          "No company description added yet."}
                      </p>
                    </div>

                    <div className="mt-6 rounded-3xl border border-white/10 bg-[#0f172a] p-5">
                      <h3 className="mb-3 text-lg font-semibold text-white">
                        Description Preview
                      </h3>
                      <div
                        className="prose prose-invert max-w-none text-slate-200"
                        dangerouslySetInnerHTML={{
                          __html:
                            form.jobDescription ||
                            "<p>No description added yet.</p>",
                        }}
                      />
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                onClick={prevStep}
                disabled={step === 0}
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/10 px-5 py-3 font-medium text-slate-200 transition hover:border-cyan-400 hover:text-cyan-300 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ChevronLeft size={18} />
                Previous
              </button>

              {step < steps.length - 1 ? (
                <button
                  type="button"
                  onClick={nextStep}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-cyan-500 px-6 py-3 font-semibold text-black transition hover:bg-cyan-400"
                >
                  Next
                  <ChevronRight size={18} />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={posting || !canPostJob}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-linear-to-r from-cyan-500 to-teal-500 px-6 py-3 font-semibold text-black transition hover:from-cyan-400 hover:to-teal-400 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <CheckCircle2 size={18} />
                  {posting
                    ? "Posting..."
                    : !canPostJob
                    ? "Subscription Required"
                    : "Post Job"}
                </button>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <div className={panelClass}>
              <SectionTitle
                icon={<Sparkles size={20} />}
                title="Smart Helpers"
                subtitle="Quick tips to create a strong job listing."
              />

              <div className="space-y-4 text-sm text-slate-300">
                <div className="rounded-2xl border border-white/10 bg-[#0f172a] p-4">
                  <div className="mb-1 font-semibold text-white">
                    Skill Entry
                  </div>
                  Add only the important skills manually for this role.
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#0f172a] p-4">
                  <div className="mb-1 font-semibold text-white">
                    Salary Slider
                  </div>
                  Keep a realistic range to improve candidate conversion.
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#0f172a] p-4">
                  <div className="mb-1 font-semibold text-white">
                    Company Description
                  </div>
                  Write a short and clear overview of your company to build
                  trust with candidates.
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#0f172a] p-4">
                  <div className="mb-1 font-semibold text-white">
                    Job Description
                  </div>
                  {canUseAI
                    ? "Generate a draft with AI, then edit it to match your needs."
                    : "Current plan uses manual or basic template description. Upgrade to Classified or Hot Vacancy to unlock AI generation."}
                </div>
              </div>
            </div>

            <div className={panelClass}>
              <SectionTitle
                icon={<Lightbulb size={20} />}
                title="Live Snapshot"
                subtitle="Quick overview of what you're posting."
              />

              <div className="space-y-3">
                <SnapshotRow
                  icon={<Briefcase size={16} />}
                  label="Job Title"
                  value={form.title || "Not added"}
                />
                <SnapshotRow
                  icon={<Building2 size={16} />}
                  label="Company"
                  value={form.companyName || "Not added"}
                />
                <SnapshotRow
                  icon={<FileText size={16} />}
                  label="Company Description"
                  value={
                    form.companyDescription
                      ? form.companyDescription.length > 120
                        ? `${form.companyDescription.slice(0, 120)}...`
                        : form.companyDescription
                      : "Not added"
                  }
                />
                <SnapshotRow
                  icon={<Target size={16} />}
                  label="Role Category"
                  value={form.roleCategory || "Not selected"}
                />
                <SnapshotRow
                  icon={<CircleDollarSign size={16} />}
                  label="Salary"
                  value={`₹${form.minSalary} - ₹${form.maxSalary} LPA`}
                />
                <SnapshotRow
                  icon={<MapPin size={16} />}
                  label="Location"
                  value={form.location || "Not added"}
                />
                <SnapshotRow
                  icon={<Sparkles size={16} />}
                  label="Skills"
                  value={
                    form.skills.length ? form.skills.join(", ") : "No skills"
                  }
                />
              </div>
            </div>

            {!canUseAI && (
              <div className={panelClass}>
                <SectionTitle
                  icon={<Crown size={20} />}
                  title="Upgrade Plans"
                  subtitle="Unlock better job posting features."
                />

                <div className="space-y-3">
                  <UpgradeFeature text="AI Job Description Generator" />
                  <UpgradeFeature text="More premium recruiter posting features" />
                  <UpgradeFeature text="Better plan visibility and advanced posting tools" />
                </div>

                <button
                  type="button"
                  onClick={goToUpgradePlans}
                  className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-cyan-500 px-5 py-3 font-semibold text-black transition hover:bg-cyan-400"
                >
                  <Crown size={18} />
                  Go to Upgrade Plans
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PostJob;
