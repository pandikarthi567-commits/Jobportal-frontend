/* eslint-disable no-unused-vars */
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Building2,
  ShieldCheck,
  BriefcaseBusiness,
} from "lucide-react";
import { validateRecruiterLoginEmail } from "../utils/recruiterEmailValidation";

import { BASE_URL } from "../utils/apiPaths";

const RecruiterLogin = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [formState, setFormState] = useState({
    loading: false,
    errors: {},
    showPassword: false,
    success: false,
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setFormState((prev) => ({
      ...prev,
      errors: {
        ...prev.errors,
        [name]:
          name === "email"
            ? validateRecruiterLoginEmail(value)
            : name === "password" && !value.trim()
            ? "Password is required"
            : "",
        submit: "",
      },
    }));
  };

  const validateForm = () => {
    const errors = {};

    const emailError = validateRecruiterLoginEmail(formData.email);
    if (emailError) errors.email = emailError;

    if (!formData.password.trim()) {
      errors.password = "Password is required";
    }

    setFormState((prev) => ({
      ...prev,
      errors,
    }));

    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      setFormState((prev) => ({
        ...prev,
        loading: true,
        errors: { ...prev.errors, submit: "" },
      }));

      const res = await axios.post(`${BASE_URL}/api/recruiter/login`, {
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
      });

      const recruiter = res?.data?.recruiter;

      if (!recruiter || !recruiter._id) {
        throw new Error("Invalid recruiter data received");
      }

      localStorage.setItem("token", res.data.token);
      localStorage.setItem(
        "user",
        JSON.stringify({
          _id: recruiter._id,
          name: recruiter.name || recruiter.fullName || "",
          companyName: recruiter.companyName || "",
          email: recruiter.email,
          role: "recruiter",
        })
      );

      setFormState((prev) => ({
        ...prev,
        loading: false,
        errors: {},
        success: true,
      }));

      setTimeout(() => {
        navigate("/recruiter/dashboard", { replace: true });
      }, 1300);
    } catch (error) {
      setFormState((prev) => ({
        ...prev,
        loading: false,
        errors: {
          ...prev.errors,
          submit:
            error?.response?.data?.message ||
            error?.message ||
            "Invalid email or password",
        },
      }));
    }
  };

  if (formState.success) {
    return (
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-950 px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.88, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
          className="relative z-10 w-full max-w-md rounded-3xl border border-coral-500/20 bg-slate-900/75 p-8 text-center shadow-[0_25px_80px_rgba(0,0,0,0.45)] backdrop-blur-2xl"
        >
          <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500/15 ring-1 ring-emerald-400/30">
            <CheckCircle2 className="h-10 w-10 text-emerald-400" />
          </div>

          <h2 className="text-3xl font-bold text-white">Welcome Recruiter</h2>
          <p className="mt-3 text-sm leading-6 text-slate-300">
            Login successful. Redirecting to your dashboard...
          </p>

          <Loader2 className="mx-auto mt-6 h-6 w-6 animate-spin text-coral-400" />
        </motion.div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950">
      <div className="relative z-10 flex min-h-screen items-center justify-center px-4 py-10">
        <motion.div
          initial={{ opacity: 0, y: 35 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="grid w-full max-w-6xl overflow-hidden rounded-4xl border border-coral-500/15 bg-white/5 shadow-[0_30px_100px_rgba(0,0,0,0.55)] backdrop-blur-2xl lg:grid-cols-2"
        >
          {/* Left Panel */}
          <div className="relative hidden overflow-hidden lg:flex">
            <div className="absolute inset-0 bg-linear-to-br from-coral-500/20 via-coral-500/10 to-indigo-500/10" />
            <div className="absolute -left-16 top-16 h-72 w-72 rounded-full bg-coral-500/20 blur-3xl" />
            <div className="absolute bottom-10 right-10 h-72 w-72 rounded-full bg-indigo-500/20 blur-3xl" />

            <div className="relative z-10 flex w-full flex-col justify-between p-10">
              <div>
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.15, duration: 0.6 }}
                  className="mb-8 flex items-center gap-3"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/15">
                    <Building2 className="h-6 w-6 text-coral-300" />
                  </div>
                  <div>
                    <h1 className="text-xl font-bold tracking-wide text-white">
                      Recruiter Portal
                    </h1>
                    <p className="text-sm text-slate-300">
                      Hire faster with confidence
                    </p>
                  </div>
                </motion.div>

                <motion.h2
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2, duration: 0.7 }}
                  className="max-w-md text-4xl font-bold leading-tight text-white"
                >
                  Access your hiring workspace with a secure recruiter login.
                </motion.h2>

                <motion.p
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3, duration: 0.7 }}
                  className="mt-5 max-w-lg text-base leading-7 text-slate-300"
                >
                  Manage job postings, shortlist applicants, track hiring
                  progress, and build your talent pipeline from one place.
                </motion.p>
              </div>

              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.42, duration: 0.7 }}
                className="grid gap-4"
              >
                <div className="rounded-2xl border border-white/10 bg-white/10 p-4">
                  <div className="flex items-start gap-3">
                    <ShieldCheck className="mt-0.5 h-5 w-5 text-emerald-400" />
                    <div>
                      <h3 className="font-semibold text-white">
                        Protected access
                      </h3>
                      <p className="mt-1 text-sm text-slate-300">
                        Your recruiter account is secured for professional
                        hiring operations.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/10 p-4">
                  <div className="flex items-start gap-3">
                    <BriefcaseBusiness className="mt-0.5 h-5 w-5 text-coral-400" />
                    <div>
                      <h3 className="font-semibold text-white">
                        Company hiring tools
                      </h3>
                      <p className="mt-1 text-sm text-slate-300">
                        Publish jobs, review applicants, and coordinate your
                        hiring team efficiently.
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>

          {/* Right Panel */}
          <div className="flex items-center justify-center px-5 py-8 sm:px-8 md:px-10">
            <motion.div
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.15, duration: 0.65 }}
              className="w-full max-w-md"
            >
              <div className="mb-8">
                <motion.h2
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2, duration: 0.55 }}
                  className="text-3xl font-bold text-white"
                >
                  Recruiter Login
                </motion.h2>

                <motion.p
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.28, duration: 0.55 }}
                  className="mt-2 text-sm text-slate-400"
                >
                  Sign in using your registered email
                </motion.p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.32, duration: 0.5 }}
                >
                  <label className="mb-2 block text-sm font-medium text-slate-200">
                    Email
                  </label>
                  <div className="group relative">
                    <Mail className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400 transition group-focus-within:text-coral-400" />
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      placeholder="Enter your email"
                      autoComplete="email"
                      className="w-full rounded-2xl border border-white/10 bg-white/5 py-3.5 pl-12 pr-4 text-white outline-none transition-all duration-300 placeholder:text-slate-500 focus:border-coral-400/60 focus:bg-white/10 focus:ring-4 focus:ring-coral-500/10"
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
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.38, duration: 0.5 }}
                >
                  <label className="mb-2 block text-sm font-medium text-slate-200">
                    Password
                  </label>

                  <div className="group relative">
                    <Lock className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400 transition group-focus-within:text-coral-400" />
                    <input
                      type={formState.showPassword ? "text" : "password"}
                      name="password"
                      value={formData.password}
                      onChange={handleInputChange}
                      placeholder="Enter your password"
                      autoComplete="current-password"
                      className="w-full rounded-2xl border border-white/10 bg-white/5 py-3.5 pl-12 pr-12 text-white outline-none transition-all duration-300 placeholder:text-slate-500 focus:border-coral-400/60 focus:bg-white/10 focus:ring-4 focus:ring-coral-500/10"
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setFormState((prev) => ({
                          ...prev,
                          showPassword: !prev.showPassword,
                        }))
                      }
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-coral-400"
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
                </motion.div>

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
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.48, duration: 0.5 }}
                  whileHover={{ scale: 1.015 }}
                  whileTap={{ scale: 0.985 }}
                  type="submit"
                  disabled={formState.loading}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-linear-to-r from-indigo-500 via-coral-500 to-coral-500 px-4 py-3.5 font-semibold text-white shadow-lg shadow-coral-500/20 transition disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {formState.loading ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Signing In...
                    </>
                  ) : (
                    "Sign In as Recruiter"
                  )}
                </motion.button>

                <motion.p
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.55, duration: 0.5 }}
                  className="pt-2 text-center text-sm text-slate-400"
                >
                  New recruiter account?{" "}
                  <Link
                    to="/recruiter/register"
                    className="font-semibold text-coral-400 transition hover:text-coral-300"
                  >
                    Register now
                  </Link>
                </motion.p>
              </form>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default RecruiterLogin;
