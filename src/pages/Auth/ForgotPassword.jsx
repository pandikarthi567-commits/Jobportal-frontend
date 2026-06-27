/* eslint-disable no-unused-vars */
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import {
  Mail,
  ArrowLeft,
  Loader2,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react";

const API = "https://job-portal-backend-n35h.onrender.com/";

const validateEmail = (email) => {
  if (!email || !email.trim()) return "Email is required";

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email.trim())) return "Please enter a valid email address";

  return "";
};

const ForgotPassword = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [state, setState] = useState({
    loading: false,
    success: false,
    error: "",
    info: "",
    emailError: "",
  });

  const handleChange = (e) => {
    const value = e.target.value;
    setEmail(value);

    setState((prev) => ({
      ...prev,
      emailError: validateEmail(value),
      error: "",
      info: "",
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const emailError = validateEmail(email);
    if (emailError) {
      setState((prev) => ({
        ...prev,
        emailError,
      }));
      return;
    }

    try {
      setState((prev) => ({
        ...prev,
        loading: true,
        error: "",
        info: "",
        emailError: "",
      }));

      const res = await axios.post(
        `${API}/forgot-password`,
        { email: email.trim().toLowerCase() },
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      if (res?.data?.socialLogin) {
        setState((prev) => ({
          ...prev,
          loading: false,
          success: false,
          info:
            res?.data?.message ||
            "This account uses social login. Please continue with Google or LinkedIn.",
        }));
        return;
      }

      setState((prev) => ({
        ...prev,
        loading: false,
        success: true,
        error: "",
        info: "",
      }));
    } catch (error) {
      console.log("FORGOT PASSWORD ERROR:", error?.response?.data || error);

      // even if backend ever returns social-login as 400, handle it gracefully
      const socialLogin = error?.response?.data?.socialLogin;
      const message =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        "Unable to send reset link. Please try again.";

      setState((prev) => ({
        ...prev,
        loading: false,
        error: socialLogin ? "" : message,
        info: socialLogin ? message : "",
      }));
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950">
      <div className="relative z-10 flex min-h-screen items-center justify-center px-4 py-10">
        <motion.div
          initial={{ opacity: 0, y: 35 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="w-full max-w-5xl overflow-hidden rounded-4xl border border-white/10 bg-white/5 shadow-[0_30px_100px_rgba(0,0,0,0.55)] backdrop-blur-2xl lg:grid lg:grid-cols-2"
        >
          <div className="relative hidden overflow-hidden lg:flex">
            <div className="absolute inset-0 bg-linear-to-br from-cyan-500/20 via-sky-500/10 to-emerald-500/10" />
            <div className="absolute -left-16 top-16 h-72 w-72 rounded-full bg-cyan-500/20 blur-3xl" />
            <div className="absolute bottom-10 right-10 h-72 w-72 rounded-full bg-emerald-500/20 blur-3xl" />

            <div className="relative z-10 flex w-full flex-col justify-between p-10">
              <div>
                <div className="mb-8 flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/15">
                    <ShieldCheck className="h-6 w-6 text-cyan-300" />
                  </div>
                  <div>
                    <h1 className="text-xl font-bold tracking-wide text-white">
                      Password Recovery
                    </h1>
                    <p className="text-sm text-slate-300">
                      Recover your account securely
                    </p>
                  </div>
                </div>

                <h2 className="max-w-md text-4xl font-bold leading-tight text-white">
                  Reset your password and get back to your account.
                </h2>

                <p className="mt-5 max-w-lg text-base leading-7 text-slate-300">
                  Enter your registered email address and we will send you a
                  password reset link or instructions to recover your account.
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/10 p-4">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="mt-0.5 h-5 w-5 text-emerald-400" />
                  <div>
                    <h3 className="font-semibold text-white">
                      Safe & Secure Recovery
                    </h3>
                    <p className="mt-1 text-sm text-slate-300">
                      We protect your account by sending reset instructions only
                      to your registered email address.
                    </p>
                  </div>
                </div>
              </div>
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

              {!state.success ? (
                <>
                  <div className="mb-8">
                    <h2 className="text-3xl font-bold text-white">
                      Forgot Password?
                    </h2>
                    <p className="mt-2 text-sm text-slate-400">
                      Enter your email and we will send password reset
                      instructions.
                    </p>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-200">
                        Email Address
                      </label>

                      <div className="group relative">
                        <Mail className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-cyan-400" />
                        <input
                          type="email"
                          name="email"
                          value={email}
                          onChange={handleChange}
                          placeholder="Enter your registered email"
                          autoComplete="email"
                          className="w-full rounded-2xl border border-white/10 bg-white/5 py-3.5 pl-12 pr-4 text-white outline-none transition-all duration-300 placeholder:text-slate-500 focus:border-cyan-400/60 focus:bg-white/8 focus:ring-4 focus:ring-cyan-500/10"
                        />
                      </div>

                      <AnimatePresence mode="wait">
                        {state.emailError && (
                          <motion.p
                            initial={{ opacity: 0, y: -4 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -4 }}
                            className="mt-2 flex items-center text-sm text-rose-400"
                          >
                            <AlertCircle className="mr-1.5 h-4 w-4" />
                            {state.emailError}
                          </motion.p>
                        )}
                      </AnimatePresence>
                    </div>

                    <AnimatePresence mode="wait">
                      {state.error && (
                        <motion.div
                          initial={{ opacity: 0, y: -6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                          className="rounded-2xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-300"
                        >
                          <div className="flex items-start gap-2">
                            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                            <span>{state.error}</span>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <AnimatePresence mode="wait">
                      {state.info && (
                        <motion.div
                          initial={{ opacity: 0, y: -6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                          className="rounded-2xl border border-cyan-500/20 bg-cyan-500/10 px-4 py-3 text-sm text-cyan-200"
                        >
                          <div className="flex items-start gap-2">
                            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
                            <span>{state.info}</span>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <motion.button
                      whileHover={{ scale: 1.015 }}
                      whileTap={{ scale: 0.985 }}
                      type="submit"
                      disabled={state.loading}
                      className="flex w-full items-center justify-center gap-2 rounded-2xl bg-linear-to-r from-cyan-400 via-sky-500 to-emerald-400 px-4 py-3.5 font-semibold text-slate-950 shadow-lg shadow-cyan-500/20 transition disabled:cursor-not-allowed disabled:opacity-70"
                    >
                      {state.loading ? (
                        <>
                          <Loader2 className="h-5 w-5 animate-spin" />
                          Sending...
                        </>
                      ) : (
                        "Send Reset Link"
                      )}
                    </motion.button>
                  </form>
                </>
              ) : (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  className="rounded-3xl border border-white/10 bg-white/5 p-8 text-center"
                >
                  <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500/15 ring-1 ring-emerald-400/30">
                    <CheckCircle2 className="h-10 w-10 text-emerald-400" />
                  </div>

                  <h2 className="text-3xl font-bold text-white">
                    Email Sent Successfully
                  </h2>
                  <p className="mt-3 text-sm leading-6 text-slate-300">
                    If this email is registered, password reset instructions
                    have been sent to your inbox.
                  </p>

                  <button
                    onClick={() => navigate("/login")}
                    className="mt-6 rounded-2xl bg-linear-to-r from-cyan-400 via-sky-500 to-emerald-400 px-5 py-3 font-semibold text-slate-950 transition hover:scale-[1.02]"
                  >
                    Back to Login
                  </button>
                </motion.div>
              )}
            </motion.div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default ForgotPassword;
