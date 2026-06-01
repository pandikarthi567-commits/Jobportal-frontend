/* eslint-disable no-unused-vars */
import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  User,
  Phone,
  MapPin,
  Briefcase,
  Building2,
  UserCheck,
  Loader2,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

/* ---------------- VALIDATIONS ---------------- */
const validateEmail = (email) => {
  if (!email) return "Email is required";
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) return "Enter a valid email address";
  return "";
};

const validatePassword = (password) => {
  if (!password) return "Password is required";
  if (password.length < 8) return "Minimum 8 characters required";
  if (!/[A-Z]/.test(password)) return "At least one uppercase letter required";
  if (!/[a-z]/.test(password)) return "At least one lowercase letter required";
  if (!/\d/.test(password)) return "At least one number required";
  return "";
};

const validateMobile = (mobile) => {
  if (!mobile) return "Mobile number is required";
  const digitsOnly = mobile.replace(/\D/g, "");
  if (digitsOnly.length !== 10) return "Enter a valid 10-digit mobile number";
  return "";
};

const AuthPage = () => {
  const navigate = useNavigate();
  const [mode, setMode] = useState("login");

  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
  });

  const [signupData, setSignupData] = useState({
    fullName: "",
    email: "",
    password: "",
    mobile: "",
    city: "",
    role: "JobSeeker",
    experience: "",
  });

  const [ui, setUi] = useState({
    loginLoading: false,
    signupLoading: false,
    loginShowPassword: false,
    signupShowPassword: false,
    loginErrors: {},
    signupErrors: {},
    success: "",
  });

  const passwordChecks = useMemo(
    () => ({
      length: signupData.password.length >= 8,
      uppercase: /[A-Z]/.test(signupData.password),
      lowercase: /[a-z]/.test(signupData.password),
      number: /\d/.test(signupData.password),
    }),
    [signupData.password]
  );

  /* ---------------- LOGIN ---------------- */
  const handleLoginChange = (e) => {
    const { name, value } = e.target;

    setLoginData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setUi((prev) => ({
      ...prev,
      loginErrors: {
        ...prev.loginErrors,
        [name]:
          name === "email"
            ? validateEmail(value)
            : !value.trim()
            ? "Password is required"
            : "",
        submit: "",
      },
    }));
  };

  const validateLoginForm = () => {
    const errors = {};

    const emailError = validateEmail(loginData.email.trim());
    if (emailError) errors.email = emailError;

    if (!loginData.password.trim()) {
      errors.password = "Password is required";
    }

    setUi((prev) => ({
      ...prev,
      loginErrors: errors,
    }));

    return Object.keys(errors).length === 0;
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (!validateLoginForm()) return;

    try {
      setUi((prev) => ({
        ...prev,
        loginLoading: true,
        loginErrors: { ...prev.loginErrors, submit: "" },
      }));

      const res = await axios.post(
        "http://localhost:5000/api/auth/login",
        {
          email: loginData.email.trim(),
          password: loginData.password,
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      const user = res?.data?.user;
      if (!user || !user.role) {
        throw new Error("Invalid server response");
      }

      const role = String(user.role).toLowerCase();

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify({ ...user, role }));

      setUi((prev) => ({
        ...prev,
        loginLoading: false,
        success: "login",
      }));

      setTimeout(() => {
        if (role === "employer") {
          navigate("/employer/dashboard", { replace: true });
        } else {
          navigate("/jobseeker/dashboard", { replace: true });
        }
      }, 1200);
    } catch (error) {
      setUi((prev) => ({
        ...prev,
        loginLoading: false,
        loginErrors: {
          ...prev.loginErrors,
          submit:
            error?.response?.data?.message ||
            error?.response?.data?.error ||
            error?.message ||
            "Invalid email or password",
        },
      }));
    }
  };

  /* ---------------- SIGNUP ---------------- */
  const handleSignupChange = (e) => {
    const { name, value } = e.target;

    setSignupData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setUi((prev) => ({
      ...prev,
      signupErrors: {
        ...prev.signupErrors,
        [name]:
          name === "email"
            ? validateEmail(value)
            : name === "password"
            ? validatePassword(value)
            : name === "mobile"
            ? validateMobile(value)
            : !value.trim()
            ? "This field is required"
            : "",
        submit: "",
      },
    }));
  };

  const validateSignupForm = () => {
    const errors = {};

    if (!signupData.fullName.trim()) {
      errors.fullName = "Full name is required";
    }

    const emailError = validateEmail(signupData.email.trim());
    if (emailError) errors.email = emailError;

    const mobileError = validateMobile(signupData.mobile.trim());
    if (mobileError) errors.mobile = mobileError;

    const passwordError = validatePassword(signupData.password);
    if (passwordError) errors.password = passwordError;

    if (!signupData.city.trim()) {
      errors.city = "City is required";
    }

    if (signupData.role === "Employer" && !signupData.experience.trim()) {
      errors.experience = "Work experience is required";
    }

    setUi((prev) => ({
      ...prev,
      signupErrors: errors,
    }));

    return Object.keys(errors).length === 0;
  };

  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    if (!validateSignupForm()) return;

    try {
      setUi((prev) => ({
        ...prev,
        signupLoading: true,
        signupErrors: { ...prev.signupErrors, submit: "" },
      }));

      const res = await axios.post(
        "http://localhost:5000/api/auth/register",
        {
          fullName: signupData.fullName.trim(),
          email: signupData.email.trim(),
          password: signupData.password,
          mobile: signupData.mobile.trim(),
          role: signupData.role,
          city: signupData.city.trim(),
          experience:
            signupData.role === "Employer"
              ? signupData.experience.trim()
              : undefined,
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      const user = res?.data?.user;
      if (!user || !user.role) {
        throw new Error("Invalid server response");
      }

      const role = String(user.role).toLowerCase();

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify({ ...user, role }));
      localStorage.setItem("role", role);

      setUi((prev) => ({
        ...prev,
        signupLoading: false,
        success: "signup",
      }));

      setTimeout(() => {
        if (role === "employer") {
          navigate("/employer/dashboard", { replace: true });
        } else {
          navigate("/jobseeker/dashboard", { replace: true });
        }
      }, 1200);
    } catch (error) {
      setUi((prev) => ({
        ...prev,
        signupLoading: false,
        signupErrors: {
          ...prev.signupErrors,
          submit:
            error?.response?.data?.message ||
            error?.response?.data?.error ||
            error?.message ||
            "Registration failed",
        },
      }));
    }
  };

  /* ---------------- SUCCESS ---------------- */
  if (ui.success) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#12131c] px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.86 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md rounded-[28px] border border-[#ff6a3d]/40 bg-[#171822] p-8 text-center shadow-[0_0_45px_rgba(255,106,61,0.18)]"
        >
          <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-[#ff6a3d]/10 ring-1 ring-[#ff6a3d]/40">
            <CheckCircle2 className="h-10 w-10 text-[#ff7c52]" />
          </div>

          <h2 className="text-3xl font-bold text-white">
            {ui.success === "login" ? "Login Successful" : "Account Created"}
          </h2>
          <p className="mt-3 text-sm text-white/65">
            Redirecting to your dashboard...
          </p>

          <Loader2 className="mx-auto mt-6 h-6 w-6 animate-spin text-[#ff7c52]" />
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#12131c] px-4 py-8">
      <div className="mx-auto max-w-6xl">
        <h1 className="mb-8 text-center text-3xl font-semibold italic tracking-wide text-white md:text-5xl">
          Login<span className="mx-2 text-[#ff6a3d]">|</span>Signup Animation
        </h1>

        <motion.div
          layout
          className="relative mx-auto min-h-180 w-full overflow-hidden border border-[#ff6a3d] bg-[#161721] shadow-[0_0_30px_rgba(255,106,61,0.35)] md:min-h-162.5"
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,106,61,0.12),transparent_30%)]" />

          {/* Animated orange diagonal panel */}
          <motion.div
            animate={{
              left: mode === "login" ? "50%" : "0%",
              clipPath:
                mode === "login"
                  ? "polygon(20% 0%, 100% 0%, 80% 100%, 0% 100%)"
                  : "polygon(0% 0%, 80% 0%, 100% 100%, 20% 100%)",
            }}
            transition={{ duration: 0.8, ease: "easeInOut" }}
            className="absolute top-0 z-10 h-full w-1/2 bg-linear-to-br from-[#742819] via-[#b8472d] to-[#ff6a3d]"
          />

          {/* Left text block */}
          <div className="pointer-events-none absolute left-0 top-0 z-20 flex h-full w-1/2 items-center justify-center px-8">
            <AnimatePresence mode="wait">
              {mode === "signup" ? (
                <motion.div
                  key="signup-left-text"
                  initial={{ opacity: 0, x: -40 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -40 }}
                  className="max-w-sm text-white"
                >
                  <h2 className="text-4xl font-bold md:text-5xl">WELCOME!</h2>
                  <p className="mt-5 text-lg leading-8 text-white/85">
                    We&apos;re delighted to have you here. If you need any
                    assistance, feel free to reach out.
                  </p>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>

          {/* Right text block */}
          <div className="pointer-events-none absolute right-0 top-0 z-20 flex h-full w-1/2 items-center justify-center px-8">
            <AnimatePresence mode="wait">
              {mode === "login" ? (
                <motion.div
                  key="login-right-text"
                  initial={{ opacity: 0, x: 40 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 40 }}
                  className="max-w-sm text-right text-white"
                >
                  <h2 className="text-4xl font-bold md:text-5xl">WELCOME!</h2>
                  <p className="mt-5 text-lg leading-8 text-white/85">
                    Enter your personal details and start your journey with us.
                  </p>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>

          {/* Forms */}
          <div className="relative z-30 grid min-h-180 grid-cols-1 md:min-h-162.5 md:grid-cols-2">
            {/* LOGIN */}
            <div className="flex items-center justify-center px-6 py-12 md:px-10">
              <motion.div
                animate={{
                  opacity: mode === "login" ? 1 : 0,
                  x: mode === "login" ? 0 : -80,
                  pointerEvents: mode === "login" ? "auto" : "none",
                }}
                transition={{ duration: 0.55 }}
                className="w-full max-w-sm"
              >
                <h2 className="mb-8 text-center text-4xl font-bold text-white">
                  Login
                </h2>

                <form onSubmit={handleLoginSubmit} className="space-y-5">
                  <div>
                    <div className="relative">
                      <Mail className="absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-white/55" />
                      <input
                        type="email"
                        name="email"
                        value={loginData.email}
                        onChange={handleLoginChange}
                        placeholder="Email"
                        className="w-full border-b border-white/40 bg-transparent py-3 pl-10 pr-10 text-white outline-none placeholder:text-white/40 focus:border-[#ff6a3d]"
                      />
                    </div>
                    {ui.loginErrors.email && (
                      <p className="mt-2 flex items-center text-sm text-red-400">
                        <AlertCircle className="mr-1 h-4 w-4" />
                        {ui.loginErrors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <div className="relative">
                      <Lock className="absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-white/55" />
                      <input
                        type={ui.loginShowPassword ? "text" : "password"}
                        name="password"
                        value={loginData.password}
                        onChange={handleLoginChange}
                        placeholder="Password"
                        className="w-full border-b border-white/40 bg-transparent py-3 pl-10 pr-10 text-white outline-none placeholder:text-white/40 focus:border-[#ff6a3d]"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setUi((prev) => ({
                            ...prev,
                            loginShowPassword: !prev.loginShowPassword,
                          }))
                        }
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-white/60"
                      >
                        {ui.loginShowPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                    {ui.loginErrors.password && (
                      <p className="mt-2 flex items-center text-sm text-red-400">
                        <AlertCircle className="mr-1 h-4 w-4" />
                        {ui.loginErrors.password}
                      </p>
                    )}
                  </div>

                  {ui.loginErrors.submit && (
                    <div className="rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
                      {ui.loginErrors.submit}
                    </div>
                  )}

                  <motion.button
                    whileTap={{ scale: 0.98 }}
                    whileHover={{ scale: 1.02 }}
                    type="submit"
                    disabled={ui.loginLoading}
                    className="w-full rounded-full border border-[#ff8b67] bg-linear-to-b from-[#ff7c52] to-[#a3341f] py-3 font-semibold text-white shadow-[0_0_20px_rgba(255,106,61,0.35)] disabled:opacity-70"
                  >
                    {ui.loginLoading ? (
                      <span className="flex items-center justify-center gap-2">
                        <Loader2 className="h-5 w-5 animate-spin" />
                        Signing In...
                      </span>
                    ) : (
                      "Login"
                    )}
                  </motion.button>

                  <p className="pt-4 text-center text-sm text-white/75">
                    Don&apos;t have an account?{" "}
                    <button
                      type="button"
                      onClick={() => setMode("signup")}
                      className="font-semibold text-[#ff6a3d]"
                    >
                      Sign Up
                    </button>
                  </p>
                </form>
              </motion.div>
            </div>

            {/* SIGNUP */}
            <div className="flex items-center justify-center px-6 py-12 md:px-10">
              <motion.div
                animate={{
                  opacity: mode === "signup" ? 1 : 0,
                  x: mode === "signup" ? 0 : 80,
                  pointerEvents: mode === "signup" ? "auto" : "none",
                }}
                transition={{ duration: 0.55 }}
                className="w-full max-w-sm"
              >
                <h2 className="mb-8 text-center text-4xl font-bold text-white">
                  Register
                </h2>

                <form onSubmit={handleSignupSubmit} className="space-y-4">
                  <div>
                    <div className="relative">
                      <User className="absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-white/55" />
                      <input
                        type="text"
                        name="fullName"
                        value={signupData.fullName}
                        onChange={handleSignupChange}
                        placeholder="Username"
                        className="w-full border-b border-white/40 bg-transparent py-3 pl-10 pr-10 text-white outline-none placeholder:text-white/40 focus:border-[#ff6a3d]"
                      />
                    </div>
                    {ui.signupErrors.fullName && (
                      <p className="mt-2 flex items-center text-sm text-red-400">
                        <AlertCircle className="mr-1 h-4 w-4" />
                        {ui.signupErrors.fullName}
                      </p>
                    )}
                  </div>

                  <div>
                    <div className="relative">
                      <Mail className="absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-white/55" />
                      <input
                        type="email"
                        name="email"
                        value={signupData.email}
                        onChange={handleSignupChange}
                        placeholder="Email"
                        className="w-full border-b border-white/40 bg-transparent py-3 pl-10 pr-10 text-white outline-none placeholder:text-white/40 focus:border-[#ff6a3d]"
                      />
                    </div>
                    {ui.signupErrors.email && (
                      <p className="mt-2 flex items-center text-sm text-red-400">
                        <AlertCircle className="mr-1 h-4 w-4" />
                        {ui.signupErrors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <div className="relative">
                      <Phone className="absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-white/55" />
                      <input
                        type="tel"
                        name="mobile"
                        value={signupData.mobile}
                        onChange={handleSignupChange}
                        placeholder="Mobile"
                        className="w-full border-b border-white/40 bg-transparent py-3 pl-10 pr-10 text-white outline-none placeholder:text-white/40 focus:border-[#ff6a3d]"
                      />
                    </div>
                    {ui.signupErrors.mobile && (
                      <p className="mt-2 flex items-center text-sm text-red-400">
                        <AlertCircle className="mr-1 h-4 w-4" />
                        {ui.signupErrors.mobile}
                      </p>
                    )}
                  </div>

                  <div>
                    <div className="relative">
                      <MapPin className="absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-white/55" />
                      <input
                        type="text"
                        name="city"
                        value={signupData.city}
                        onChange={handleSignupChange}
                        placeholder="City"
                        className="w-full border-b border-white/40 bg-transparent py-3 pl-10 pr-10 text-white outline-none placeholder:text-white/40 focus:border-[#ff6a3d]"
                      />
                    </div>
                    {ui.signupErrors.city && (
                      <p className="mt-2 flex items-center text-sm text-red-400">
                        <AlertCircle className="mr-1 h-4 w-4" />
                        {ui.signupErrors.city}
                      </p>
                    )}
                  </div>

                  <div>
                    <div className="relative">
                      <Lock className="absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-white/55" />
                      <input
                        type={ui.signupShowPassword ? "text" : "password"}
                        name="password"
                        value={signupData.password}
                        onChange={handleSignupChange}
                        placeholder="Password"
                        className="w-full border-b border-white/40 bg-transparent py-3 pl-10 pr-10 text-white outline-none placeholder:text-white/40 focus:border-[#ff6a3d]"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setUi((prev) => ({
                            ...prev,
                            signupShowPassword: !prev.signupShowPassword,
                          }))
                        }
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-white/60"
                      >
                        {ui.signupShowPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                    {ui.signupErrors.password && (
                      <p className="mt-2 flex items-center text-sm text-red-400">
                        <AlertCircle className="mr-1 h-4 w-4" />
                        {ui.signupErrors.password}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div
                      className={`rounded border px-2 py-1 ${
                        passwordChecks.length
                          ? "border-green-400/40 bg-green-400/10 text-green-300"
                          : "border-white/10 text-white/45"
                      }`}
                    >
                      8+ chars
                    </div>
                    <div
                      className={`rounded border px-2 py-1 ${
                        passwordChecks.uppercase
                          ? "border-green-400/40 bg-green-400/10 text-green-300"
                          : "border-white/10 text-white/45"
                      }`}
                    >
                      Uppercase
                    </div>
                    <div
                      className={`rounded border px-2 py-1 ${
                        passwordChecks.lowercase
                          ? "border-green-400/40 bg-green-400/10 text-green-300"
                          : "border-white/10 text-white/45"
                      }`}
                    >
                      Lowercase
                    </div>
                    <div
                      className={`rounded border px-2 py-1 ${
                        passwordChecks.number
                          ? "border-green-400/40 bg-green-400/10 text-green-300"
                          : "border-white/10 text-white/45"
                      }`}
                    >
                      Number
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        setSignupData((prev) => ({
                          ...prev,
                          role: "JobSeeker",
                          experience: "",
                        }))
                      }
                      className={`rounded-lg border px-3 py-2 text-sm font-medium transition ${
                        signupData.role === "JobSeeker"
                          ? "border-[#ff6a3d] bg-[#ff6a3d]/10 text-white"
                          : "border-white/15 text-white/65"
                      }`}
                    >
                      Job Seeker
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setSignupData((prev) => ({
                          ...prev,
                          role: "Employer",
                        }))
                      }
                      className={`rounded-lg border px-3 py-2 text-sm font-medium transition ${
                        signupData.role === "Employer"
                          ? "border-[#ff6a3d] bg-[#ff6a3d]/10 text-white"
                          : "border-white/15 text-white/65"
                      }`}
                    >
                      Employer
                    </button>
                  </div>

                  {signupData.role === "Employer" && (
                    <div>
                      <div className="relative">
                        <Briefcase className="absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-white/55" />
                        <input
                          type="text"
                          name="experience"
                          value={signupData.experience}
                          onChange={handleSignupChange}
                          placeholder="Experience"
                          className="w-full border-b border-white/40 bg-transparent py-3 pl-10 pr-10 text-white outline-none placeholder:text-white/40 focus:border-[#ff6a3d]"
                        />
                      </div>
                      {ui.signupErrors.experience && (
                        <p className="mt-2 flex items-center text-sm text-red-400">
                          <AlertCircle className="mr-1 h-4 w-4" />
                          {ui.signupErrors.experience}
                        </p>
                      )}
                    </div>
                  )}

                  {ui.signupErrors.submit && (
                    <div className="rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
                      {ui.signupErrors.submit}
                    </div>
                  )}

                  <motion.button
                    whileTap={{ scale: 0.98 }}
                    whileHover={{ scale: 1.02 }}
                    type="submit"
                    disabled={ui.signupLoading}
                    className="w-full rounded-full border border-[#ff8b67] bg-linear-to-b from-[#ff7c52] to-[#a3341f] py-3 font-semibold text-white shadow-[0_0_20px_rgba(255,106,61,0.35)] disabled:opacity-70"
                  >
                    {ui.signupLoading ? (
                      <span className="flex items-center justify-center gap-2">
                        <Loader2 className="h-5 w-5 animate-spin" />
                        Registering...
                      </span>
                    ) : (
                      "Register"
                    )}
                  </motion.button>

                  <p className="pt-4 text-center text-sm text-white/75">
                    Already have an account?{" "}
                    <button
                      type="button"
                      onClick={() => setMode("login")}
                      className="font-semibold text-[#ff6a3d]"
                    >
                      Sign In
                    </button>
                  </p>
                </form>
              </motion.div>
            </div>
          </div>

          {/* Mobile switch */}
          <div className="absolute bottom-4 left-1/2 z-40 flex -translate-x-1/2 gap-3 md:hidden">
            <button
              type="button"
              onClick={() => setMode("login")}
              className={`rounded-full px-5 py-2 text-sm font-semibold transition ${
                mode === "login"
                  ? "bg-[#ff6a3d] text-white"
                  : "border border-white/20 text-white/70"
              }`}
            >
              Login
            </button>

            <button
              type="button"
              onClick={() => setMode("signup")}
              className={`rounded-full px-5 py-2 text-sm font-semibold transition ${
                mode === "signup"
                  ? "bg-[#ff6a3d] text-white"
                  : "border border-white/20 text-white/70"
              }`}
            >
              Signup
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default AuthPage;