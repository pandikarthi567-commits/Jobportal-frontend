/* eslint-disable no-unused-vars */
import { useNavigate } from "react-router-dom";
import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import { BASE_URL } from "../utils/apiPaths";
import {
  User,
  Mail,
  Lock,
  ShieldCheck,
  Building2,
  BadgeCheck,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Send,
  KeyRound,
} from "lucide-react";
import { validateRecruiterEmail } from "../utils/recruiterEmailValidation";

// API base URL imported from apiPaths

const RegisterStep1 = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    accountType: "company/business",
    fullName: "",
    officialEmail: "",
    password: "",
    emailOtp: "",
  });

  const [state, setState] = useState({
    loading: false,
    sendOtpLoading: false,
    verifyOtpLoading: false,
    emailOtpSent: false,
    emailVerified: false,
    errors: {},
  });

  const passwordChecks = useMemo(
    () => ({
      length: form.password.length >= 8,
      uppercase: /[A-Z]/.test(form.password),
      lowercase: /[a-z]/.test(form.password),
      number: /\d/.test(form.password),
    }),
    [form.password]
  );

  const validatePassword = (password) => {
    if (!password) return "Password is required";
    if (password.length < 8) return "Password must be at least 8 characters";
    if (!/[A-Z]/.test(password)) return "Include at least one uppercase letter";
    if (!/[a-z]/.test(password)) return "Include at least one lowercase letter";
    if (!/\d/.test(password)) return "Include at least one number";
    return "";
  };

  const validateForm = () => {
    const newErrors = {};

    if (!form.fullName.trim()) {
      newErrors.fullName = "Full name is required";
    }

    const emailError = validateRecruiterEmail(
      form.officialEmail,
      form.accountType
    );
    if (emailError) {
      newErrors.officialEmail = emailError;
    }

    const passwordError = validatePassword(form.password);
    if (passwordError) {
      newErrors.password = passwordError;
    }

    setState((prev) => ({
      ...prev,
      errors: {
        ...prev.errors,
        ...newErrors,
      },
    }));

    return Object.keys(newErrors).length === 0;
  };

  const handleAccountTypeSelect = (accountType) => {
    const emailError = validateRecruiterEmail(form.officialEmail, accountType);

    setForm((prev) => ({
      ...prev,
      accountType,
      emailOtp: "",
    }));

    setState((prev) => ({
      ...prev,
      emailOtpSent: false,
      emailVerified: false,
      errors: {
        ...prev.errors,
        officialEmail: emailError || "",
        emailOtp: "",
        submit: "",
      },
    }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    let fieldError = "";

    if (name === "fullName") {
      fieldError = !value.trim() ? "Full name is required" : "";
    } else if (name === "officialEmail") {
      fieldError = validateRecruiterEmail(value, form.accountType);
    } else if (name === "password") {
      fieldError = validatePassword(value);
    }

    setState((prev) => ({
      ...prev,
      errors: {
        ...prev.errors,
        [name]: fieldError,
        submit: "",
      },
    }));

    if (name === "officialEmail") {
      setState((prev) => ({
        ...prev,
        emailVerified: false,
        emailOtpSent: false,
        errors: {
          ...prev.errors,
          officialEmail: validateRecruiterEmail(value, form.accountType),
          emailOtp: "",
          submit: "",
        },
      }));

      setForm((prev) => ({
        ...prev,
        emailOtp: "",
      }));
    }
  };

  const sendEmailOtp = async () => {
    const errors = {};

    if (!form.fullName.trim()) {
      errors.fullName = "Full name is required";
    }

    const emailError = validateRecruiterEmail(
      form.officialEmail,
      form.accountType
    );
    if (emailError) {
      errors.officialEmail = emailError;
    }

    const passwordError = validatePassword(form.password);
    if (passwordError) {
      errors.password = passwordError;
    }

    if (Object.keys(errors).length > 0) {
      setState((prev) => ({
        ...prev,
        errors: {
          ...prev.errors,
          ...errors,
        },
      }));
      return;
    }

    try {
      setState((prev) => ({
        ...prev,
        sendOtpLoading: true,
        errors: {
          ...prev.errors,
          submit: "",
          emailOtp: "",
        },
      }));

      const res = await axios.post(`${BASE_URL}/api/otp/send-email-otp`, {
        email: form.officialEmail.trim().toLowerCase(),
      });

      if (res.data.success) {
        setState((prev) => ({
          ...prev,
          emailOtpSent: true,
          emailVerified: false,
          errors: {
            ...prev.errors,
            submit: "",
            emailOtp: "",
          },
        }));
      }
    } catch (error) {
      setState((prev) => ({
        ...prev,
        emailOtpSent: false,
        errors: {
          ...prev.errors,
          submit:
            error?.response?.data?.message || "Failed to send email OTP",
        },
      }));
    } finally {
      setState((prev) => ({
        ...prev,
        sendOtpLoading: false,
      }));
    }
  };

  const verifyEmailOtp = async () => {
    if (!form.emailOtp.trim()) {
      setState((prev) => ({
        ...prev,
        errors: {
          ...prev.errors,
          emailOtp: "Enter email OTP",
        },
      }));
      return;
    }

    try {
      setState((prev) => ({
        ...prev,
        verifyOtpLoading: true,
        errors: {
          ...prev.errors,
          emailOtp: "",
          submit: "",
        },
      }));

      const res = await axios.post(`${BASE_URL}/api/otp/verify-email-otp`, {
        email: form.officialEmail.trim().toLowerCase(),
        otp: form.emailOtp.trim(),
      });

      if (res.data.success) {
        setState((prev) => ({
          ...prev,
          emailVerified: true,
          errors: {
            ...prev.errors,
            emailOtp: "",
            submit: "",
          },
        }));
      }
    } catch (error) {
      setState((prev) => ({
        ...prev,
        emailVerified: false,
        errors: {
          ...prev.errors,
          emailOtp: error?.response?.data?.message || "Invalid email OTP",
        },
      }));
    } finally {
      setState((prev) => ({
        ...prev,
        verifyOtpLoading: false,
      }));
    }
  };

  const handleNext = (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    if (!state.emailVerified) {
      setState((prev) => ({
        ...prev,
        errors: {
          ...prev.errors,
          submit:
            form.accountType === "company/business"
              ? "Please verify your official email first"
              : "Please verify your email first",
        },
      }));
      return;
    }

    localStorage.setItem(
      "recruiterRegisterStep1",
      JSON.stringify({
        accountType: form.accountType,
        fullName: form.fullName.trim(),
        email: form.officialEmail.trim().toLowerCase(),
        password: form.password,
      })
    );

    navigate("/recruiter/register-step2");
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950">
      <div className="relative z-10 flex min-h-screen items-center justify-center px-4 py-10">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          className="grid w-full max-w-6xl overflow-hidden rounded-4xl border border-cyan-500/15 bg-white/5 shadow-[0_30px_100px_rgba(0,0,0,0.55)] backdrop-blur-2xl lg:grid-cols-2"
        >
          {/* Left */}
          <div className="relative hidden overflow-hidden lg:flex">
            <div className="absolute inset-0 bg-linear-to-br from-cyan-500/20 via-blue-500/10 to-teal-500/10" />
            <div className="absolute -left-10 top-10 h-72 w-72 rounded-full bg-cyan-500/20 blur-3xl" />
            <div className="absolute bottom-8 right-8 h-72 w-72 rounded-full bg-blue-500/20 blur-3xl" />

            <div className="relative z-10 flex w-full flex-col justify-between p-10">
              <div>
                <div className="mb-8 flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/15">
                    <Building2 className="h-6 w-6 text-cyan-300" />
                  </div>
                  <div>
                    <h1 className="text-xl font-bold tracking-wide text-white">
                      Recruiter Registration
                    </h1>
                    <p className="text-sm text-slate-300">
                      Step 1 of 2 · Basic details
                    </p>
                  </div>
                </div>

                <h2 className="max-w-md text-4xl font-bold leading-tight text-white">
                  Create your recruiter account with verified company access.
                </h2>

                <p className="mt-5 max-w-lg text-base leading-7 text-slate-300">
                  Start by adding your personal and official email details.
                  Company / Business must use official company email and
                  Individual / Proprietor can use personal email.
                </p>
              </div>

              <div className="grid gap-4">
                <div className="rounded-2xl border border-white/10 bg-white/10 p-4">
                  <div className="flex items-start gap-3">
                    <ShieldCheck className="mt-0.5 h-5 w-5 text-emerald-400" />
                    <div>
                      <h3 className="font-semibold text-white">
                        Verified recruiter onboarding
                      </h3>
                      <p className="mt-1 text-sm text-slate-300">
                        OTP verification ensures trusted account creation.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/10 p-4">
                  <div className="flex items-start gap-3">
                    <BadgeCheck className="mt-0.5 h-5 w-5 text-cyan-400" />
                    <div>
                      <h3 className="font-semibold text-white">
                        Professional hiring access
                      </h3>
                      <p className="mt-1 text-sm text-slate-300">
                        Build your recruiter profile and continue to company
                        setup.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right */}
          <div className="flex items-center justify-center px-5 py-8 sm:px-8 md:px-10">
            <div className="w-full max-w-xl">
              <div className="mb-8">
                <h2 className="text-3xl font-bold text-white">
                  Basic Details
                </h2>
                <p className="mt-2 text-sm text-slate-400">
                  Create your recruiter account securely
                </p>
              </div>

              <form onSubmit={handleNext} className="space-y-5">
                <div>
                  <label className="mb-3 block text-sm font-medium text-slate-200">
                    You&apos;re creating account as
                  </label>

                  <div className="grid gap-4 md:grid-cols-2">
                    <button
                      type="button"
                      onClick={() =>
                        handleAccountTypeSelect("company/business")
                      }
                      className={`rounded-2xl border p-4 text-left transition ${
                        form.accountType === "company/business"
                          ? "border-cyan-400/50 bg-cyan-500/10 shadow-lg shadow-cyan-500/10"
                          : "border-white/10 bg-white/5 hover:border-cyan-400/20"
                      }`}
                    >
                      <Building2
                        className={`mb-3 h-6 w-6 ${
                          form.accountType === "company/business"
                            ? "text-cyan-400"
                            : "text-slate-400"
                        }`}
                      />
                      <h3 className="font-semibold text-white">
                        Company / Business
                      </h3>
                      <p className="mt-1 text-sm text-slate-400">
                        Register on behalf of an organization
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        handleAccountTypeSelect("individual/proprietor")
                      }
                      className={`rounded-2xl border p-4 text-left transition ${
                        form.accountType === "individual/proprietor"
                          ? "border-cyan-400/50 bg-cyan-500/10 shadow-lg shadow-cyan-500/10"
                          : "border-white/10 bg-white/5 hover:border-cyan-400/20"
                      }`}
                    >
                      <User
                        className={`mb-3 h-6 w-6 ${
                          form.accountType === "individual/proprietor"
                            ? "text-cyan-400"
                            : "text-slate-400"
                        }`}
                      />
                      <h3 className="font-semibold text-white">
                        Individual / Proprietor
                      </h3>
                      <p className="mt-1 text-sm text-slate-400">
                        Register as an independent recruiter
                      </p>
                    </button>
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-200">
                    Full Name
                  </label>
                  <div className="group relative">
                    <User className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400 transition group-focus-within:text-cyan-400" />
                    <input
                      type="text"
                      name="fullName"
                      placeholder="Name as per PAN"
                      value={form.fullName}
                      onChange={handleChange}
                      className="w-full rounded-2xl border border-white/10 bg-white/5 py-3.5 pl-12 pr-4 text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400/60 focus:bg-white/10 focus:ring-4 focus:ring-cyan-500/10"
                    />
                  </div>
                  {state.errors.fullName && (
                    <p className="mt-2 flex items-center text-sm text-rose-400">
                      <AlertCircle className="mr-1.5 h-4 w-4" />
                      {state.errors.fullName}
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-200">
                    {form.accountType === "company/business"
                      ? "Official Email ID"
                      : "Email ID"}
                  </label>

                  <div className="flex flex-col gap-3 sm:flex-row">
                    <div className="group relative flex-1">
                      <Mail className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400 transition group-focus-within:text-cyan-400" />
                      <input
                        type="email"
                        name="officialEmail"
                        placeholder={
                          form.accountType === "company/business"
                            ? "example@company.com"
                            : "example@gmail.com"
                        }
                        value={form.officialEmail}
                        onChange={handleChange}
                        className="w-full rounded-2xl border border-white/10 bg-white/5 py-3.5 pl-12 pr-4 text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400/60 focus:bg-white/10 focus:ring-4 focus:ring-cyan-500/10"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={sendEmailOtp}
                      disabled={state.sendOtpLoading}
                      className="inline-flex items-center justify-center gap-2 rounded-2xl bg-linear-to-r from-cyan-500 to-blue-500 px-5 py-3.5 font-semibold text-white transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-70"
                    >
                      {state.sendOtpLoading ? (
                        <Loader2 className="h-5 w-5 animate-spin" />
                      ) : (
                        <Send className="h-4 w-4" />
                      )}
                      {state.emailOtpSent ? "Resend OTP" : "Send OTP"}
                    </button>
                  </div>

                  {state.errors.officialEmail && (
                    <p className="mt-2 flex items-center text-sm text-rose-400">
                      <AlertCircle className="mr-1.5 h-4 w-4" />
                      {state.errors.officialEmail}
                    </p>
                  )}

                  <AnimatePresence>
                    {state.emailOtpSent && !state.emailVerified && (
                      <motion.div
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        className="mt-4"
                      >
                        <div className="flex flex-col gap-3 sm:flex-row">
                          <div className="group relative flex-1">
                            <KeyRound className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400 transition group-focus-within:text-emerald-400" />
                            <input
                              type="text"
                              name="emailOtp"
                              placeholder="Enter email OTP"
                              value={form.emailOtp}
                              onChange={(e) =>
                                setForm((prev) => ({
                                  ...prev,
                                  emailOtp: e.target.value,
                                }))
                              }
                              className="w-full rounded-2xl border border-white/10 bg-white/5 py-3.5 pl-12 pr-4 text-white outline-none transition placeholder:text-slate-500 focus:border-emerald-400/60 focus:bg-white/10 focus:ring-4 focus:ring-emerald-500/10"
                            />
                          </div>

                          <button
                            type="button"
                            onClick={verifyEmailOtp}
                            disabled={state.verifyOtpLoading}
                            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-linear-to-r from-emerald-500 to-green-500 px-5 py-3.5 font-semibold text-white transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-70"
                          >
                            {state.verifyOtpLoading ? (
                              <Loader2 className="h-5 w-5 animate-spin" />
                            ) : (
                              <CheckCircle2 className="h-4 w-4" />
                            )}
                            Verify
                          </button>
                        </div>

                        {state.errors.emailOtp && (
                          <p className="mt-2 flex items-center text-sm text-rose-400">
                            <AlertCircle className="mr-1.5 h-4 w-4" />
                            {state.errors.emailOtp}
                          </p>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {state.emailVerified && (
                    <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1.5 text-sm text-emerald-300">
                      <CheckCircle2 className="h-4 w-4" />
                      Email verified successfully
                    </div>
                  )}
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-200">
                    Create Password
                  </label>
                  <div className="group relative">
                    <Lock className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400 transition group-focus-within:text-cyan-400" />
                    <input
                      type="password"
                      name="password"
                      placeholder="Create a strong password"
                      value={form.password}
                      onChange={handleChange}
                      className="w-full rounded-2xl border border-white/10 bg-white/5 py-3.5 pl-12 pr-4 text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400/60 focus:bg-white/10 focus:ring-4 focus:ring-cyan-500/10"
                    />
                  </div>

                  {state.errors.password && (
                    <p className="mt-2 flex items-center text-sm text-rose-400">
                      <AlertCircle className="mr-1.5 h-4 w-4" />
                      {state.errors.password}
                    </p>
                  )}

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

                <AnimatePresence>
                  {state.errors.submit && (
                    <motion.div
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      className="rounded-2xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-300"
                    >
                      <div className="flex items-start gap-2">
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>{state.errors.submit}</span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <motion.button
                  whileHover={{ scale: 1.015 }}
                  whileTap={{ scale: 0.985 }}
                  type="submit"
                  disabled={!state.emailVerified}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-linear-to-r from-cyan-500 to-blue-500 px-4 py-3.5 font-semibold text-white shadow-lg shadow-cyan-500/20 transition disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Continue to Company Details
                </motion.button>
              </form>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default RegisterStep1;

