/* eslint-disable no-unused-vars */
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import { useNavigate, useParams, Link } from "react-router-dom";
import {
  Lock,
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  CheckCircle2,
  ArrowLeft,
  ShieldCheck,
} from "lucide-react";

const API = "https://job-portal-backend-n35h.onrender.com/";

const ResetPassword = () => {
  const navigate = useNavigate();
  const { token } = useParams();

  const [formData, setFormData] = useState({
    password: "",
    confirmPassword: "",
  });

  const [formState, setFormState] = useState({
    loading: false,
    success: false,
    error: "",
    errors: {},
    showPassword: false,
    showConfirmPassword: false,
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    const updatedFormData = {
      ...formData,
      [name]: value,
    };

    setFormData(updatedFormData);

    setFormState((prev) => ({
      ...prev,
      error: "",
      errors: {
        ...prev.errors,
        password:
          name === "password"
            ? !value.trim()
              ? "Password is required"
              : value.trim().length < 6
              ? "Password must be at least 6 characters"
              : ""
            : updatedFormData.password.trim().length < 6 &&
              updatedFormData.password.trim().length > 0
            ? "Password must be at least 6 characters"
            : "",
        confirmPassword:
          updatedFormData.confirmPassword && updatedFormData.password !== updatedFormData.confirmPassword
            ? "Passwords do not match"
            : "",
      },
    }));
  };

  const validateForm = () => {
    const errors = {};

    if (!formData.password.trim()) {
      errors.password = "Password is required";
    } else if (formData.password.trim().length < 6) {
      errors.password = "Password must be at least 6 characters";
    }

    if (!formData.confirmPassword.trim()) {
      errors.confirmPassword = "Confirm password is required";
    } else if (formData.password !== formData.confirmPassword) {
      errors.confirmPassword = "Passwords do not match";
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
        error: "",
      }));

      await axios.post(
        `${API}/reset-password/${token}`,
        {
          password: formData.password.trim(),
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      setFormState((prev) => ({
        ...prev,
        loading: false,
        success: true,
        error: "",
        errors: {},
      }));
    } catch (error) {
      setFormState((prev) => ({
        ...prev,
        loading: false,
        error:
          error?.response?.data?.message ||
          error?.response?.data?.error ||
          "Reset link is invalid or expired",
      }));
    }
  };

  if (formState.success) {
    return (
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-950 px-4">
        <AnimatedBackground />

        <motion.div
          initial={{ opacity: 0, scale: 0.88, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="relative z-10 w-full max-w-md overflow-hidden rounded-3xl border border-white/10 bg-white/10 p-8 text-center shadow-[0_25px_80px_rgba(0,0,0,0.45)] backdrop-blur-2xl"
        >
          <motion.div
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.15, duration: 0.45 }}
            className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500/15 ring-1 ring-emerald-400/30"
          >
            <CheckCircle2 className="h-10 w-10 text-emerald-400" />
          </motion.div>

          <h2 className="text-3xl font-bold text-white">Password Updated</h2>
          <p className="mt-3 text-sm leading-6 text-slate-300">
            Your password has been reset successfully. You can now log in with
            your new password.
          </p>

          <button
            onClick={() => navigate("/login")}
            className="mt-6 inline-flex items-center justify-center rounded-2xl bg-linear-to-r from-cyan-400 via-sky-500 to-emerald-400 px-5 py-3 font-semibold text-slate-950 transition hover:scale-[1.02]"
          >
            Go to Login
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950">
      <AnimatedBackground />

      <div className="relative z-10 flex min-h-screen items-center justify-center px-4 py-10">
        <motion.div
          initial={{ opacity: 0, y: 35 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="grid w-full max-w-6xl overflow-hidden rounded-4xl border border-white/10 bg-white/5 shadow-[0_30px_100px_rgba(0,0,0,0.55)] backdrop-blur-2xl lg:grid-cols-2"
        >
          <div className="relative hidden overflow-hidden lg:flex">
            <div className="absolute inset-0 bg-linear-to-br from-cyan-500/20 via-sky-500/10 to-emerald-500/10" />
            <div className="absolute -left-16 top-16 h-72 w-72 rounded-full bg-cyan-500/20 blur-3xl" />
            <div className="absolute bottom-10 right-10 h-72 w-72 rounded-full bg-emerald-500/20 blur-3xl" />

            <div className="relative z-10 flex w-full flex-col justify-between p-10">
              <div>
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.15, duration: 0.6 }}
                  className="mb-8 flex items-center gap-3"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/15">
                    <ShieldCheck className="h-6 w-6 text-cyan-300" />
                  </div>
                  <div>
                    <h1 className="text-xl font-bold tracking-wide text-white">
                      JobPortal
                    </h1>
                    <p className="text-sm text-slate-300">
                      Secure account recovery
                    </p>
                  </div>
                </motion.div>

                <motion.h2
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2, duration: 0.7 }}
                  className="max-w-md text-4xl font-bold leading-tight text-white"
                >
                  Create a new password for your account.
                </motion.h2>

                <motion.p
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3, duration: 0.7 }}
                  className="mt-5 max-w-lg text-base leading-7 text-slate-300"
                >
                  Choose a strong password to keep your account protected and
                  continue securely with your job search or hiring workflow.
                </motion.p>
              </div>

              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.45, duration: 0.7 }}
                className="rounded-2xl border border-white/10 bg-white/10 p-4"
              >
                <div className="flex items-start gap-3">
                  <ShieldCheck className="mt-0.5 h-5 w-5 text-emerald-400" />
                  <div>
                    <h3 className="font-semibold text-white">
                      Safe Password Reset
                    </h3>
                    <p className="mt-1 text-sm text-slate-300">
                      Your reset link is protected and valid only for a limited
                      time to keep your account secure.
                    </p>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>

          <div className="flex items-center justify-center px-5 py-8 sm:px-8 md:px-10">
            <motion.div
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.15, duration: 0.65 }}
              className="w-full max-w-md"
            >
              <Link
                to="/login"
                className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-cyan-400 transition hover:text-cyan-300"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Login
              </Link>

              <div className="mb-8">
                <motion.h2
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2, duration: 0.55 }}
                  className="text-3xl font-bold text-white"
                >
                  Reset Password
                </motion.h2>

                <motion.p
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.28, duration: 0.55 }}
                  className="mt-2 text-sm text-slate-400"
                >
                  Enter your new password below to update your account.
                </motion.p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3, duration: 0.5 }}
                >
                  <label className="mb-2 block text-sm font-medium text-slate-200">
                    New Password
                  </label>

                  <div className="group relative">
                    <Lock className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-cyan-400" />
                    <input
                      type={formState.showPassword ? "text" : "password"}
                      name="password"
                      value={formData.password}
                      onChange={handleInputChange}
                      placeholder="Enter new password"
                      autoComplete="new-password"
                      className="w-full rounded-2xl border border-white/10 bg-white/5 py-3.5 pl-12 pr-12 text-white outline-none transition-all duration-300 placeholder:text-slate-500 focus:border-cyan-400/60 focus:bg-white/8 focus:ring-4 focus:ring-cyan-500/10"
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

                  <AnimatePresence mode="wait">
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

                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.38, duration: 0.5 }}
                >
                  <label className="mb-2 block text-sm font-medium text-slate-200">
                    Confirm Password
                  </label>

                  <div className="group relative">
                    <Lock className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-cyan-400" />
                    <input
                      type={formState.showConfirmPassword ? "text" : "password"}
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleInputChange}
                      placeholder="Confirm new password"
                      autoComplete="new-password"
                      className="w-full rounded-2xl border border-white/10 bg-white/5 py-3.5 pl-12 pr-12 text-white outline-none transition-all duration-300 placeholder:text-slate-500 focus:border-cyan-400/60 focus:bg-white/8 focus:ring-4 focus:ring-cyan-500/10"
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setFormState((prev) => ({
                          ...prev,
                          showConfirmPassword: !prev.showConfirmPassword,
                        }))
                      }
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-cyan-400"
                    >
                      {formState.showConfirmPassword ? (
                        <EyeOff className="h-5 w-5" />
                      ) : (
                        <Eye className="h-5 w-5" />
                      )}
                    </button>
                  </div>

                  <AnimatePresence mode="wait">
                    {formState.errors.confirmPassword && (
                      <motion.p
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        className="mt-2 flex items-center text-sm text-rose-400"
                      >
                        <AlertCircle className="mr-1.5 h-4 w-4" />
                        {formState.errors.confirmPassword}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </motion.div>

                <AnimatePresence mode="wait">
                  {formState.error && (
                    <motion.div
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      className="rounded-2xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-300"
                    >
                      <div className="flex items-start gap-2">
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>{formState.error}</span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <motion.button
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5, duration: 0.5 }}
                  whileHover={{ scale: 1.015 }}
                  whileTap={{ scale: 0.985 }}
                  type="submit"
                  disabled={formState.loading}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-linear-to-r from-cyan-400 via-sky-500 to-emerald-400 px-4 py-3.5 font-semibold text-slate-950 shadow-lg shadow-cyan-500/20 transition disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {formState.loading ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Updating Password...
                    </>
                  ) : (
                    "Reset Password"
                  )}
                </motion.button>
              </form>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default ResetPassword;
