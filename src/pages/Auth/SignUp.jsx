/* eslint-disable react-refresh/only-export-components */
/* eslint-disable no-unused-vars */
import React, { useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  UserCheck,
  Building2,
  CheckCircle2,
  User,
  Phone,
  MapPin,
  Loader2,
  Briefcase,
  AlertCircle,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

/* ---------------- CONFIG ---------------- */
const API_BASE =
  (import.meta.env.VITE_API_BASE_URL || "http://localhost:5000").trim();

const GOOGLE_AUTH_URL = `${API_BASE}/api/auth/google`;
const LINKEDIN_AUTH_URL = `${API_BASE}/api/auth/linkedin`;

/* ---------------- PASSWORD VALIDATION ---------------- */
export const validatePassword = (password) => {
  if (!password) return "Password is required";
  if (password.length < 8) return "Minimum 8 characters required";
  if (!/[A-Z]/.test(password)) return "At least one uppercase letter required";
  if (!/[a-z]/.test(password)) return "At least one lowercase letter required";
  if (!/\d/.test(password)) return "At least one number required";
  return "";
};

const validateEmail = (email) => {
  if (!email) return "Email is required";
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) return "Enter a valid email address";
  return "";
};

const validateMobile = (mobile) => {
  if (!mobile) return "Mobile number is required";
  const digitsOnly = mobile.replace(/\D/g, "");
  if (digitsOnly.length !== 10) return "Enter a valid 10-digit mobile number";
  return "";
};

/* ---------------- ICONS ---------------- */
const GoogleIcon = ({ className = "h-5 w-5" }) => (
  <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
    <path
      fill="#FFC107"
      d="M43.611 20.083H42V20H24v8h11.303C33.654 32.657 29.205 36 24 36c-6.627 0-12-5.373-12-12
      s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4
      12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"
    />
    <path
      fill="#FF3D00"
      d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039
      l5.657-5.657C34.046 6.053 29.268 4 24 4c-7.682 0-14.347 4.337-17.694 10.691z"
    />
    <path
      fill="#4CAF50"
      d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238C29.143 35.091 26.715 36 24 36
      c-5.184 0-9.624-3.326-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z"
    />
    <path
      fill="#1976D2"
      d="M43.611 20.083H42V20H24v8h11.303c-.792 2.237-2.231 4.166-4.084 5.571
      c.001-.001 6.19 5.238 6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917z"
    />
  </svg>
);

const LinkedInIcon = ({ className = "h-5 w-5" }) => (
  <svg
    viewBox="0 0 24 24"
    className={className}
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M6.94 8.5H3.56V20h3.38V8.5ZM5.25 3A2.04 2.04 0 0 0 3.2 5.04 2.04 2.04 0 0 0 5.25 7.1 2.04 2.04 0 0 0 7.3 5.04 2.04 2.04 0 0 0 5.25 3ZM20.8 12.9c0-3.46-1.85-5.07-4.32-5.07-1.99 0-2.88 1.09-3.38 1.86V8.5H9.72c.04.78 0 11.5 0 11.5h3.38v-6.42c0-.34.02-.68.12-.92.27-.68.88-1.39 1.91-1.39 1.35 0 1.89 1.02 1.89 2.52V20H20.8v-7.1Z" />
  </svg>
);

const EmailIcon = ({ className = "h-5 w-5" }) => (
  <div className={`flex items-center justify-center ${className}`}>
    <Mail className="h-5 w-5" />
  </div>
);

const SignUp = () => {
  const navigate = useNavigate();
  const formTopRef = useRef(null);

  const [showMoreOptions, setShowMoreOptions] = useState(false);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    mobile: "",
    role: "",
    city: "",
    experience: "",
  });

  const [formState, setFormState] = useState({
    loading: false,
    showPassword: false,
    success: false,
    errors: {},
    socialLoading: "",
  });

  const passwordChecks = useMemo(
    () => ({
      length: formData.password.length >= 8,
      uppercase: /[A-Z]/.test(formData.password),
      lowercase: /[a-z]/.test(formData.password),
      number: /\d/.test(formData.password),
    }),
    [formData.password]
  );

  const getLabelName = (name) => {
    const labels = {
      fullName: "Full name",
      email: "Email",
      password: "Password",
      mobile: "Mobile number",
      role: "Role",
      city: "City",
      experience: "Experience",
    };
    return labels[name] || name;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    const sanitizedValue =
      name === "mobile" ? value.replace(/[^\d]/g, "").slice(0, 10) : value;

    setFormData((prev) => ({
      ...prev,
      [name]: sanitizedValue,
    }));

    let error = "";

    if (name === "email") {
      error = validateEmail(sanitizedValue.trim());
    } else if (name === "password") {
      error = validatePassword(sanitizedValue);
    } else if (name === "mobile") {
      error = validateMobile(sanitizedValue.trim());
    } else if (name === "experience") {
      if (formData.role === "Employer" && !sanitizedValue.trim()) {
        error = "Work experience is required";
      }
    } else if (!sanitizedValue.trim()) {
      error = `${getLabelName(name)} is required`;
    }

    setFormState((prev) => ({
      ...prev,
      errors: {
        ...prev.errors,
        [name]: error,
        submit: "",
      },
    }));
  };

  const handleRoleSelect = (role) => {
    setFormData((prev) => ({
      ...prev,
      role,
      experience: role === "Employer" ? prev.experience : "",
    }));

    setFormState((prev) => ({
      ...prev,
      errors: {
        ...prev.errors,
        role: "",
        experience: role === "Employer" ? prev.errors.experience || "" : "",
        submit: "",
      },
    }));
  };

  const validateForm = () => {
    const errors = {};

    if (!formData.fullName.trim()) errors.fullName = "Full name is required";

    const emailError = validateEmail(formData.email.trim());
    if (emailError) errors.email = emailError;

    const mobileError = validateMobile(formData.mobile.trim());
    if (mobileError) errors.mobile = mobileError;

    const passwordError = validatePassword(formData.password);
    if (passwordError) errors.password = passwordError;

    if (!formData.role) errors.role = "Please select your work status";
    if (!formData.city.trim()) errors.city = "City is required";

    if (formData.role === "Employer" && !formData.experience.trim()) {
      errors.experience = "Work experience is required";
    }

    setFormState((prev) => ({
      ...prev,
      errors,
    }));

    return Object.keys(errors).length === 0;
  };

  const handleSocialSignup = (provider) => {
    setFormState((prev) => ({
      ...prev,
      socialLoading: provider,
      errors: { ...prev.errors, submit: "" },
    }));

    if (provider === "google") {
      window.location.href = GOOGLE_AUTH_URL;
      return;
    }

    if (provider === "linkedin") {
      window.location.href = LINKEDIN_AUTH_URL;
      return;
    }

    setFormState((prev) => ({
      ...prev,
      socialLoading: "",
    }));

    formTopRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formState.loading) return;
    if (!validateForm()) return;

    const payload = {
      fullName: formData.fullName.trim(),
      email: formData.email.trim().toLowerCase(),
      password: formData.password,
      mobile: formData.mobile.trim(),
      role: formData.role,
      city: formData.city.trim(),
      experience:
        formData.role === "Employer" ? formData.experience.trim() : "",
    };

    try {
      setFormState((prev) => ({
        ...prev,
        loading: true,
        errors: { ...prev.errors, submit: "" },
      }));

      const res = await axios.post(`${API_BASE}/api/auth/register`, payload, {
        headers: {
          "Content-Type": "application/json",
        },
      });

      const user = res?.data?.user;

      if (!user || !user.role) {
        throw new Error("Invalid server response");
      }

      if (res?.data?.token) {
        localStorage.setItem("token", res.data.token);
      }

      localStorage.setItem("user", JSON.stringify(user));
      localStorage.setItem("role", user.role);

      setFormState((prev) => ({
        ...prev,
        loading: false,
        success: true,
        socialLoading: "",
        errors: {},
      }));

      setTimeout(() => {
        if (user.role === "Employer") {
          navigate("/employer/dashboard", { replace: true });
        } else {
          navigate("/jobseeker/dashboard", { replace: true });
        }
      }, 1300);
    } catch (err) {
      console.error("Register error:", err?.response?.data || err);

      setFormState((prev) => ({
        ...prev,
        loading: false,
        socialLoading: "",
        errors: {
          ...prev.errors,
          submit:
            err?.response?.data?.message ||
            err?.response?.data?.error ||
            err?.message ||
            "Registration failed",
        },
      }));

      formTopRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  };

  if (formState.success) {
    return (
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-950 px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.88, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="relative z-10 w-full max-w-md rounded-3xl border border-white/10 bg-white/10 p-8 text-center shadow-[0_25px_80px_rgba(0,0,0,0.45)] backdrop-blur-2xl"
        >
          <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500/15 ring-1 ring-emerald-400/30">
            <CheckCircle2 className="h-10 w-10 text-emerald-400" />
          </div>

          <h2 className="text-3xl font-bold text-white">Account Created</h2>
          <p className="mt-3 text-sm leading-6 text-slate-300">
            Welcome to JobPortal. Your profile has been created successfully.
          </p>

          <div className="mt-6 flex justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-cyan-400" />
          </div>
        </motion.div>
      </div>
    );
  }

  const socialBtnBase =
    "group flex w-full items-center justify-center gap-3 rounded-2xl border px-4 py-3.5 text-sm font-medium transition-all duration-300";

  const inputClass =
    "w-full rounded-2xl border border-white/10 bg-white/5 py-3.5 pl-12 pr-4 text-white outline-none transition-all duration-300 placeholder:text-slate-500 focus:border-cyan-400/60 focus:bg-white/8 focus:ring-4 focus:ring-cyan-500/10";

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950">
      <div className="relative z-10 flex min-h-screen items-center justify-center px-4 py-10">
        <motion.div
          initial={{ opacity: 0, y: 35 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="grid w-full max-w-7xl overflow-hidden rounded-4xl border border-white/10 bg-white/5 shadow-[0_30px_100px_rgba(0,0,0,0.55)] backdrop-blur-2xl lg:grid-cols-2"
        >
          <div className="relative hidden overflow-hidden lg:flex">
            <div className="absolute inset-0 bg-linear-to-br from-cyan-500/20 via-sky-500/10 to-emerald-500/10" />
            <div className="absolute -left-16 top-16 h-72 w-72 rounded-full bg-cyan-500/20 blur-3xl" />
            <div className="absolute bottom-10 right-10 h-72 w-72 rounded-full bg-emerald-500/20 blur-3xl" />

            <div className="relative z-10 flex w-full flex-col justify-between p-10">
              <div>
                <div className="mb-8 flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/15">
                    <Briefcase className="h-6 w-6 text-cyan-300" />
                  </div>
                  <div>
                    <h1 className="text-xl font-bold tracking-wide text-white">
                      JobPortal
                    </h1>
                    <p className="text-sm text-slate-300">
                      Grow careers. Hire smarter.
                    </p>
                  </div>
                </div>

                <h2 className="max-w-md text-4xl font-bold leading-tight text-white">
                  Create your account and unlock better career opportunities.
                </h2>

                <p className="mt-5 max-w-lg text-base leading-7 text-slate-300">
                  Join as a job seeker or employer and experience a faster,
                  smarter, and more professional hiring platform.
                </p>
              </div>

              <div className="grid gap-4">
                <div className="rounded-2xl border border-white/10 bg-white/10 p-4">
                  <div className="flex items-start gap-3">
                    <ShieldCheck className="mt-0.5 h-5 w-5 text-emerald-400" />
                    <div>
                      <h3 className="font-semibold text-white">
                        Secure onboarding
                      </h3>
                      <p className="mt-1 text-sm text-slate-300">
                        Your signup flow is protected and designed for safe
                        access.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/10 p-4">
                  <div className="flex items-start gap-3">
                    <Sparkles className="mt-0.5 h-5 w-5 text-cyan-400" />
                    <div>
                      <h3 className="font-semibold text-white">
                        Modern signup experience
                      </h3>
                      <p className="mt-1 text-sm text-slate-300">
                        Fill the form first, or choose Google, LinkedIn, or
                        Email from the options below.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-center px-5 py-8 sm:px-8 md:px-10">
            <div className="w-full max-w-xl">
              <div className="mb-8" ref={formTopRef}>
                <h2 className="text-3xl font-bold text-white">
                  Create your account
                </h2>
                <p className="mt-2 text-sm text-slate-400">
                  Fill all details below to create your JobPortal account
                </p>
              </div>

              <motion.form
                onSubmit={handleSubmit}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
                className="space-y-5"
              >
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-200">
                    Full Name
                  </label>
                  <div className="group relative">
                    <User className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-cyan-400" />
                    <input
                      type="text"
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleInputChange}
                      placeholder="Enter your full name"
                      className={inputClass}
                    />
                  </div>
                  <AnimatePresence>
                    {formState.errors.fullName && (
                      <motion.p
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        className="mt-2 flex items-center text-sm text-rose-400"
                      >
                        <AlertCircle className="mr-1.5 h-4 w-4" />
                        {formState.errors.fullName}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-200">
                      Email Address
                    </label>
                    <div className="group relative">
                      <Mail className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-cyan-400" />
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        placeholder="Enter your email"
                        className={inputClass}
                        autoComplete="email"
                      />
                    </div>
                    <AnimatePresence>
                      {formState.errors.email && (
                        <motion.p
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          className="mt-2 flex items-center text-sm text-rose-400"
                        >
                          <AlertCircle className="mr-1.5 h-4 w-4" />
                          {formState.errors.email}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-200">
                      Mobile Number
                    </label>
                    <div className="group relative">
                      <Phone className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-cyan-400" />
                      <input
                        type="tel"
                        name="mobile"
                        value={formData.mobile}
                        onChange={handleInputChange}
                        placeholder="Enter mobile number"
                        maxLength={10}
                        className={inputClass}
                        autoComplete="tel"
                      />
                    </div>
                    <AnimatePresence>
                      {formState.errors.mobile && (
                        <motion.p
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          className="mt-2 flex items-center text-sm text-rose-400"
                        >
                          <AlertCircle className="mr-1.5 h-4 w-4" />
                          {formState.errors.mobile}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-200">
                    Password
                  </label>
                  <div className="group relative">
                    <Lock className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-cyan-400" />
                    <input
                      type={formState.showPassword ? "text" : "password"}
                      name="password"
                      value={formData.password}
                      onChange={handleInputChange}
                      placeholder="Create a strong password"
                      className="w-full rounded-2xl border border-white/10 bg-white/5 py-3.5 pl-12 pr-12 text-white outline-none transition-all duration-300 placeholder:text-slate-500 focus:border-cyan-400/60 focus:bg-white/8 focus:ring-4 focus:ring-cyan-500/10"
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setFormState((prev) => ({
                          ...prev,
                          showPassword: !prev.showPassword,
                        }))
                      }
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-cyan-400"
                    >
                      {formState.showPassword ? (
                        <EyeOff className="h-5 w-5" />
                      ) : (
                        <Eye className="h-5 w-5" />
                      )}
                    </button>
                  </div>

                  <AnimatePresence>
                    {formState.errors.password && (
                      <motion.p
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        className="mt-2 flex items-center text-sm text-rose-400"
                      >
                        <AlertCircle className="mr-1.5 h-4 w-4" />
                        {formState.errors.password}
                      </motion.p>
                    )}
                  </AnimatePresence>

                  <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                    <div
                      className={`rounded-lg border px-3 py-2 ${
                        passwordChecks.length
                          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                          : "border-white/10 bg-white/5 text-slate-400"
                      }`}
                    >
                      8+ characters
                    </div>
                    <div
                      className={`rounded-lg border px-3 py-2 ${
                        passwordChecks.uppercase
                          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                          : "border-white/10 bg-white/5 text-slate-400"
                      }`}
                    >
                      One uppercase
                    </div>
                    <div
                      className={`rounded-lg border px-3 py-2 ${
                        passwordChecks.lowercase
                          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                          : "border-white/10 bg-white/5 text-slate-400"
                      }`}
                    >
                      One lowercase
                    </div>
                    <div
                      className={`rounded-lg border px-3 py-2 ${
                        passwordChecks.number
                          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                          : "border-white/10 bg-white/5 text-slate-400"
                      }`}
                    >
                      One number
                    </div>
                  </div>
                </div>

                <div>
                  <label className="mb-3 block text-sm font-medium text-slate-200">
                    Select Work Status
                  </label>

                  <div className="grid gap-4 md:grid-cols-2">
                    <motion.button
                      type="button"
                      whileHover={{ y: -2, scale: 1.01 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleRoleSelect("JobSeeker")}
                      className={`rounded-2xl border p-5 text-left transition ${
                        formData.role === "JobSeeker"
                          ? "border-cyan-400/50 bg-cyan-500/10 shadow-lg shadow-cyan-500/10"
                          : "border-white/10 bg-white/5 hover:border-cyan-400/20"
                      }`}
                    >
                      <UserCheck
                        className={`mb-3 h-7 w-7 ${
                          formData.role === "JobSeeker"
                            ? "text-cyan-400"
                            : "text-slate-400"
                        }`}
                      />
                      <h3 className="font-semibold text-white">Job Seeker</h3>
                      <p className="mt-1 text-sm text-slate-400">
                        For freshers and candidates looking for jobs.
                      </p>
                    </motion.button>

                    <motion.button
                      type="button"
                      whileHover={{ y: -2, scale: 1.01 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleRoleSelect("Employer")}
                      className={`rounded-2xl border p-5 text-left transition ${
                        formData.role === "Employer"
                          ? "border-emerald-400/50 bg-emerald-500/10 shadow-lg shadow-emerald-500/10"
                          : "border-white/10 bg-white/5 hover:border-emerald-400/20"
                      }`}
                    >
                      <Building2
                        className={`mb-3 h-7 w-7 ${
                          formData.role === "Employer"
                            ? "text-emerald-400"
                            : "text-slate-400"
                        }`}
                      />
                      <h3 className="font-semibold text-white">Employer</h3>
                      <p className="mt-1 text-sm text-slate-400">
                        For recruiters and companies hiring candidates.
                      </p>
                    </motion.button>
                  </div>

                  <AnimatePresence>
                    {formState.errors.role && (
                      <motion.p
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        className="mt-2 flex items-center text-sm text-rose-400"
                      >
                        <AlertCircle className="mr-1.5 h-4 w-4" />
                        {formState.errors.role}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-200">
                      City
                    </label>
                    <div className="group relative">
                      <MapPin className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-cyan-400" />
                      <input
                        type="text"
                        name="city"
                        value={formData.city}
                        onChange={handleInputChange}
                        placeholder="Enter your city"
                        className={inputClass}
                        autoComplete="address-level2"
                      />
                    </div>
                    <AnimatePresence>
                      {formState.errors.city && (
                        <motion.p
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          className="mt-2 flex items-center text-sm text-rose-400"
                        >
                          <AlertCircle className="mr-1.5 h-4 w-4" />
                          {formState.errors.city}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>

                  {formData.role === "Employer" ? (
                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-200">
                        Work Experience
                      </label>
                      <div className="group relative">
                        <Briefcase className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-cyan-400" />
                        <input
                          type="text"
                          name="experience"
                          value={formData.experience}
                          onChange={handleInputChange}
                          placeholder="e.g. 5 years"
                          className={inputClass}
                        />
                      </div>
                      <AnimatePresence>
                        {formState.errors.experience && (
                          <motion.p
                            initial={{ opacity: 0, y: -4 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -4 }}
                            className="mt-2 flex items-center text-sm text-rose-400"
                          >
                            <AlertCircle className="mr-1.5 h-4 w-4" />
                            {formState.errors.experience}
                          </motion.p>
                        )}
                      </AnimatePresence>
                    </div>
                  ) : (
                    <div className="hidden md:block" />
                  )}
                </div>

                <AnimatePresence>
                  {formState.errors.submit && (
                    <motion.div
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      className="rounded-2xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-300"
                    >
                      <div className="flex items-start gap-2">
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>{formState.errors.submit}</span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <motion.button
                  type="submit"
                  disabled={formState.loading}
                  whileHover={{ scale: 1.015 }}
                  whileTap={{ scale: 0.985 }}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-linear-to-r from-cyan-400 via-sky-500 to-emerald-400 px-4 py-3.5 font-semibold text-slate-950 shadow-lg shadow-cyan-500/20 transition disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {formState.loading ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Creating Account...
                    </>
                  ) : (
                    "Create Account"
                  )}
                </motion.button>

                <p className="pt-1 text-center text-sm text-slate-400">
                  Already have an account?{" "}
                  <Link
                    to="/login"
                    className="font-semibold text-cyan-400 transition hover:text-cyan-300"
                  >
                    Log in
                  </Link>
                </p>

                <div className="flex items-center gap-4 pt-2">
                  <div className="h-px flex-1 bg-white/10" />
                  <span className="text-xs font-medium uppercase tracking-[0.2em] text-slate-500">
                    Or
                  </span>
                  <div className="h-px flex-1 bg-white/10" />
                </div>

                <motion.button
                  type="button"
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.985 }}
                  onClick={() => setShowMoreOptions((prev) => !prev)}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3.5 font-medium text-white transition hover:border-cyan-400/30 hover:bg-white/10"
                >
                  Other signup options
                  {showMoreOptions ? (
                    <ChevronUp className="h-4 w-4 text-cyan-400" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-cyan-400" />
                  )}
                </motion.button>

                <AnimatePresence>
                  {showMoreOptions && (
                    <motion.div
                      initial={{ opacity: 0, y: -8, height: 0 }}
                      animate={{ opacity: 1, y: 0, height: "auto" }}
                      exit={{ opacity: 0, y: -8, height: 0 }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden"
                    >
                      <div className="space-y-3 pt-2">
                        <motion.button
                          type="button"
                          whileHover={{ y: -2, scale: 1.01 }}
                          whileTap={{ scale: 0.99 }}
                          onClick={() => handleSocialSignup("google")}
                          disabled={formState.socialLoading === "google"}
                          className={`${socialBtnBase} border-white/10 bg-white text-slate-900 hover:bg-white/90 disabled:cursor-not-allowed disabled:opacity-70`}
                        >
                          {formState.socialLoading === "google" ? (
                            <Loader2 className="h-5 w-5 animate-spin" />
                          ) : (
                            <GoogleIcon className="h-5 w-5" />
                          )}
                          Continue with Google
                        </motion.button>

                        <motion.button
                          type="button"
                          whileHover={{ y: -2, scale: 1.01 }}
                          whileTap={{ scale: 0.99 }}
                          onClick={() => handleSocialSignup("linkedin")}
                          disabled={formState.socialLoading === "linkedin"}
                          className={`${socialBtnBase} border-[#0A66C2]/30 bg-[#0A66C2]/15 text-white hover:bg-[#0A66C2]/20 disabled:cursor-not-allowed disabled:opacity-70`}
                        >
                          {formState.socialLoading === "linkedin" ? (
                            <Loader2 className="h-5 w-5 animate-spin" />
                          ) : (
                            <LinkedInIcon className="h-5 w-5 text-[#7CC4FF]" />
                          )}
                          Continue with LinkedIn
                        </motion.button>

                        <motion.button
                          type="button"
                          whileHover={{ y: -2, scale: 1.01 }}
                          whileTap={{ scale: 0.99 }}
                          onClick={() => handleSocialSignup("email")}
                          className={`${socialBtnBase} border-white/10 bg-white/5 text-white hover:border-cyan-400/30 hover:bg-white/10`}
                        >
                          <EmailIcon className="text-cyan-400" />
                          Continue with Email
                          <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-cyan-400" />
                        </motion.button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.form>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default SignUp;