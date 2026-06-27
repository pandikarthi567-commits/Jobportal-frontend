/* eslint-disable no-unused-vars */
import React, { useEffect, useRef, useState } from "react";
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
  Briefcase,
  BadgeCheck,
} from "lucide-react";
import { validateEmail } from "../utils/validation";

const API =  "https://job-portal-backend-n35h.onrender.com/";
const AnimatedBackground = () => {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(34,211,238,0.12),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(16,185,129,0.12),transparent_28%)]" />

      <motion.div
        animate={{ x: [0, 40, -20, 0], y: [0, -30, 20, 0] }}
        transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
        className="absolute rounded-full -top-20 -left-16 h-72 w-72 bg-cyan-500/20 blur-3xl"
      />

      <motion.div
        animate={{ x: [0, -30, 20, 0], y: [0, 25, -20, 0] }}
        transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
        className="absolute rounded-full top-1/3 -right-16 h-80 w-80 bg-sky-500/15 blur-3xl"
      />

      <motion.div
        animate={{ x: [0, 20, -25, 0], y: [0, -20, 25, 0] }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-0 rounded-full left-1/3 h-72 w-72 bg-emerald-500/15 blur-3xl"
      />

      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-size-[42px_42px] opacity-20" />
    </div>
  );
};

const Login = () => {
  const navigate = useNavigate();
  const redirectTimer = useRef(null);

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

  useEffect(() => {
    return () => {
      if (redirectTimer.current) {
        clearTimeout(redirectTimer.current);
      }
    };
  }, []);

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
            ? validateEmail(value)
            : name === "password" && !value.trim()
            ? "Password is required"
            : "",
        submit: "",
      },
    }));
  };

  const validateForm = () => {
    const errors = {};

    const emailError = validateEmail(formData.email);
    if (emailError) {
      errors.email = emailError;
    }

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

      const res = await axios.post(
        `${API}/login`,
        {
          email: formData.email.trim().toLowerCase(),
          password: formData.password,
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      const user = res?.data?.user;
      const token = res?.data?.token;

      if (!user || !user.role || !token) {
        throw new Error("Invalid server response");
      }

      const role = String(user.role).toLowerCase();

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify({ ...user, role }));

      setFormState((prev) => ({
        ...prev,
        loading: false,
        errors: {},
        success: true,
      }));

      redirectTimer.current = setTimeout(() => {
        if (role === "employer") {
          navigate("/employer/dashboard", { replace: true });
        } else {
          navigate("/jobseeker/dashboard", { replace: true });
        }
      }, 1400);
    } catch (error) {
      console.error("LOGIN ERROR:", error);

      setFormState((prev) => ({
        ...prev,
        loading: false,
        success: false,
        errors: {
          ...prev.errors,
          submit:
            error?.response?.data?.message ||
            error?.response?.data?.error ||
            error?.message ||
            "Invalid email or password",
        },
      }));
    }
  };

  if (formState.success) {
    return (
      <div className="relative flex items-center justify-center min-h-screen px-4 overflow-hidden bg-slate-950">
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
            className="flex items-center justify-center w-20 h-20 mx-auto mb-5 rounded-full bg-emerald-500/15 ring-1 ring-emerald-400/30"
          >
            <CheckCircle2 className="w-10 h-10 text-emerald-400" />
          </motion.div>

          <h2 className="text-3xl font-bold text-white">Login Successful</h2>
          <p className="mt-3 text-sm leading-6 text-slate-300">
            Welcome back to your account. Redirecting to your dashboard...
          </p>

          <div className="flex justify-center mt-6">
            <Loader2 className="w-6 h-6 animate-spin text-cyan-400" />
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950">
      <AnimatedBackground />

      <div className="relative z-10 flex items-center justify-center min-h-screen px-4 py-10">
        <motion.div
          initial={{ opacity: 0, y: 35 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="grid w-full max-w-6xl overflow-hidden rounded-4xl border border-white/10 bg-white/5 shadow-[0_30px_100px_rgba(0,0,0,0.55)] backdrop-blur-2xl lg:grid-cols-2"
        >
          <div className="relative hidden overflow-hidden lg:flex">
            <div className="absolute inset-0 bg-linear-to-br from-cyan-500/20 via-sky-500/10 to-emerald-500/10" />
            <div className="absolute rounded-full -left-16 top-16 h-72 w-72 bg-cyan-500/20 blur-3xl" />
            <div className="absolute rounded-full bottom-10 right-10 h-72 w-72 bg-emerald-500/20 blur-3xl" />

            <div className="relative z-10 flex flex-col justify-between w-full p-10">
              <div>
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.15, duration: 0.6 }}
                  className="flex items-center gap-3 mb-8"
                >
                  <div className="flex items-center justify-center w-12 h-12 rounded-2xl bg-white/10 ring-1 ring-white/15">
                    <Briefcase className="w-6 h-6 text-cyan-300" />
                  </div>
                  <div>
                    <h1 className="text-xl font-bold tracking-wide text-white">
                      JobPortal
                    </h1>
                    <p className="text-sm text-slate-300">
                      Smart careers start here
                    </p>
                  </div>
                </motion.div>

                <motion.h2
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2, duration: 0.7 }}
                  className="max-w-md text-4xl font-bold leading-tight text-white"
                >
                  Build your future with a modern hiring platform.
                </motion.h2>

                <motion.p
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3, duration: 0.7 }}
                  className="max-w-lg mt-5 text-base leading-7 text-slate-300"
                >
                  Access jobs, track applications, manage hiring workflows,
                  and connect talent with opportunity through a clean and
                  professional experience.
                </motion.p>
              </div>

              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.45, duration: 0.7 }}
                className="grid gap-4"
              >
                <div className="p-4 border rounded-2xl border-white/10 bg-white/10">
                  <div className="flex items-start gap-3">
                    <BadgeCheck className="mt-0.5 h-5 w-5 text-emerald-400" />
                    <div>
                      <h3 className="font-semibold text-white">
                        Secure Login Access
                      </h3>
                      <p className="mt-1 text-sm text-slate-300">
                        Your credentials are safely handled for protected access
                        to your dashboard.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-4 border rounded-2xl border-white/10 bg-white/10">
                  <div className="flex items-start gap-3">
                    <Briefcase className="mt-0.5 h-5 w-5 text-cyan-400" />
                    <div>
                      <h3 className="font-semibold text-white">
                        For Recruiters & Job Seekers
                      </h3>
                      <p className="mt-1 text-sm text-slate-300">
                        One platform for posting jobs, applying faster, and
                        managing career growth professionally.
                      </p>
                    </div>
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
              <div className="mb-8">
                <motion.h2
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2, duration: 0.55 }}
                  className="text-3xl font-bold text-white"
                >
                  Welcome back
                </motion.h2>

                <motion.p
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.28, duration: 0.55 }}
                  className="mt-2 text-sm text-slate-400"
                >
                  Please sign in to continue to your account
                </motion.p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3, duration: 0.5 }}
                >
                  <label className="block mb-2 text-sm font-medium text-slate-200">
                    Email Address
                  </label>

                  <div className="relative group">
                    <Mail className="absolute w-5 h-5 transition-colors -translate-y-1/2 left-4 top-1/2 text-slate-400 group-focus-within:text-cyan-400" />
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      placeholder="Enter your email"
                      autoComplete="email"
                      className="w-full rounded-2xl border border-white/10 bg-white/5 py-3.5 pl-12 pr-4 text-white outline-none transition-all duration-300 placeholder:text-slate-500 focus:border-cyan-400/60 focus:bg-white/8 focus:ring-4 focus:ring-cyan-500/10"
                    />
                  </div>

                  <AnimatePresence mode="wait">
                    {formState.errors.email && (
                      <motion.p
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        className="flex items-center mt-2 text-sm text-rose-400"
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
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-sm font-medium text-slate-200">
                      Password
                    </label>

                    <Link
                      to="/forgot-password"
                      className="text-xs font-medium transition text-cyan-400 hover:text-cyan-300"
                    >
                      Forgot password?
                    </Link>
                  </div>

                  <div className="relative group">
                    <Lock className="absolute w-5 h-5 transition-colors -translate-y-1/2 left-4 top-1/2 text-slate-400 group-focus-within:text-cyan-400" />

                    <input
                      type={formState.showPassword ? "text" : "password"}
                      name="password"
                      value={formData.password}
                      onChange={handleInputChange}
                      placeholder="Enter your password"
                      autoComplete="current-password"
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
                      className="absolute transition -translate-y-1/2 right-4 top-1/2 text-slate-400 hover:text-cyan-400"
                    >
                      {formState.showPassword ? (
                        <EyeOff className="w-5 h-5" />
                      ) : (
                        <Eye className="w-5 h-5" />
                      )}
                    </button>
                  </div>

                  <AnimatePresence mode="wait">
                    {formState.errors.password && (
                      <motion.p
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        className="flex items-center mt-2 text-sm text-rose-400"
                      >
                        <AlertCircle className="mr-1.5 h-4 w-4" />
                        {formState.errors.password}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </motion.div>

                <AnimatePresence mode="wait">
                  {formState.errors.submit && (
                    <motion.div
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      className="px-4 py-3 text-sm border rounded-2xl border-rose-500/20 bg-rose-500/10 text-rose-300"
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
                  transition={{ delay: 0.5, duration: 0.5 }}
                  whileHover={{ scale: 1.015 }}
                  whileTap={{ scale: 0.985 }}
                  type="submit"
                  disabled={formState.loading}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-linear-to-r from-cyan-400 via-sky-500 to-emerald-400 px-4 py-3.5 font-semibold text-slate-950 shadow-lg shadow-cyan-500/20 transition disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {formState.loading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Signing In...
                    </>
                  ) : (
                    "Sign In"
                  )}
                </motion.button>

                <motion.p
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.58, duration: 0.5 }}
                  className="pt-2 text-sm text-center text-slate-400"
                >
                  Don&apos;t have an account?{" "}
                  <Link
                    to="/signup"
                    className="font-semibold transition text-cyan-400 hover:text-cyan-300"
                  >
                    Create account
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

export default Login;
