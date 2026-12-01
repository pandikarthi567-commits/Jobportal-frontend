/* eslint-disable no-unused-vars */
import { BASE_URL } from "../utils/apiPaths";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Eye,
  EyeOff,
  ShieldCheck,
  Mail,
  LockKeyhole,
  LogIn,
  Sparkles,
} from "lucide-react";

const AdminLogin = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password.trim()) {
      setError("Please enter both email and password.");
      return;
    }

    try {
      setLoading(true);

      const res = await fetch(`${BASE_URL}/api/admin/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          password: password.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Login failed. Please try again.");
      }

      localStorage.setItem("adminToken", data.token);
      navigate("/admin/dashboard");
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const formVariants = {
    hidden: { opacity: 0, y: 40, scale: 0.96 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { duration: 0.7, ease: "easeOut" },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 18 },
    visible: (i) => ({
      opacity: 1,
      y: 0,
      transition: {
        delay: i * 0.08,
        duration: 0.45,
        ease: "easeOut",
      },
    }),
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950 text-white">
      {/* Animated background blobs */}
      <div className="absolute inset-0">
        <motion.div
          className="absolute -top-24 -left-20 h-72 w-72 rounded-full bg-coral-500/20 blur-3xl"
          animate={{
            x: [0, 40, 0],
            y: [0, 30, 0],
            scale: [1, 1.08, 1],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
        <motion.div
          className="absolute top-1/3 -right-20 h-80 w-80 rounded-full bg-coral-600/20 blur-3xl"
          animate={{
            x: [0, -35, 0],
            y: [0, 25, 0],
            scale: [1, 1.1, 1],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
        <motion.div
          className="absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-indigo-500/20 blur-3xl"
          animate={{
            x: [0, 20, 0],
            y: [0, -25, 0],
            scale: [1, 1.06, 1],
          }}
          transition={{
            duration: 9,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      </div>

      {/* Grid overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-size-[40px_40px]" />

      {/* Main content */}
      <div className="relative z-10 flex min-h-screen items-center justify-center px-4 py-10">
        <motion.div
          variants={formVariants}
          initial="hidden"
          animate="visible"
          className="grid w-full max-w-6xl overflow-hidden rounded-4xl border border-white/10 bg-white/5 shadow-[0_20px_80px_rgba(0,0,0,0.45)] backdrop-blur-2xl lg:grid-cols-2"
        >
          {/* Left Side */}
          <div className="hidden lg:flex flex-col justify-between bg-linear-to-br from-coral-500/10 via-coral-500/10 to-indigo-500/10 p-10 border-r border-white/10">
            <div>
              <motion.div
                initial={{ opacity: 0, scale: 0.8, rotate: -10 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                transition={{ duration: 0.6 }}
                className="mb-8 flex h-16 w-16 items-center justify-center rounded-2xl bg-coral-500/20 border border-coral-400/20"
              >
                <ShieldCheck className="h-8 w-8 text-coral-300" />
              </motion.div>

              <h1 className="text-4xl font-bold leading-tight">
                Admin Control
                <span className="block bg-linear-to-r from-coral-300 via-coral-300 to-indigo-300 bg-clip-text text-transparent">
                  Secure Login Portal
                </span>
              </h1>

              <p className="mt-5 max-w-md text-sm leading-7 text-slate-300">
                Access the administrator dashboard securely to manage users,
                jobs, recruiters, analytics, and platform operations with a
                modern professional experience.
              </p>
            </div>

            <div className="space-y-4">
              {[
                "Secure administrator authentication",
                "Fast and responsive dashboard access",
                "Modern UI with premium animation effects",
              ].map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 + index * 0.12 }}
                  className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3"
                >
                  <Sparkles className="h-4 w-4 text-coral-300" />
                  <span className="text-sm text-slate-200">{item}</span>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Right Side Form */}
          <div className="flex items-center justify-center p-6 sm:p-10 md:p-12">
            <form
              onSubmit={handleSubmit}
              className="w-full max-w-md space-y-6"
              noValidate
            >
              <motion.div
                custom={0}
                variants={itemVariants}
                initial="hidden"
                animate="visible"
                className="text-center lg:text-left"
              >
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-coral-500/15 border border-coral-400/20 lg:mx-0">
                  <ShieldCheck className="h-8 w-8 text-coral-300" />
                </div>
                <h2 className="text-3xl font-bold tracking-tight">
                  Admin Login
                </h2>
                <p className="mt-2 text-sm text-slate-300">
                  Enter your credentials to continue to the dashboard
                </p>
              </motion.div>

              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300"
                >
                  {error}
                </motion.div>
              )}

              <motion.div
                custom={1}
                variants={itemVariants}
                initial="hidden"
                animate="visible"
              >
                <label className="mb-2 block text-sm font-medium text-slate-200">
                  Email Address
                </label>
                <div className="group flex items-center rounded-2xl border border-white/10 bg-white/5 px-4 transition-all duration-300 focus-within:border-coral-400/50 focus-within:bg-white/10 focus-within:shadow-[0_0_0_4px_rgba(255,75,50,0.08)]">
                  <Mail className="mr-3 h-5 w-5 text-slate-400 group-focus-within:text-coral-300" />
                  <input
                    type="email"
                    placeholder="admin@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-transparent py-4 text-white placeholder:text-slate-400 outline-none"
                    required
                  />
                </div>
              </motion.div>

              <motion.div
                custom={2}
                variants={itemVariants}
                initial="hidden"
                animate="visible"
              >
                <label className="mb-2 block text-sm font-medium text-slate-200">
                  Password
                </label>
                <div className="group flex items-center rounded-2xl border border-white/10 bg-white/5 px-4 transition-all duration-300 focus-within:border-coral-400/50 focus-within:bg-white/10 focus-within:shadow-[0_0_0_4px_rgba(255,75,50,0.08)]">
                  <LockKeyhole className="mr-3 h-5 w-5 text-slate-400 group-focus-within:text-coral-300" />
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-transparent py-4 text-white placeholder:text-slate-400 outline-none"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="ml-2 text-slate-400 transition hover:text-coral-300"
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </motion.div>

              <motion.div
                custom={3}
                variants={itemVariants}
                initial="hidden"
                animate="visible"
              >
                <motion.button
                  type="submit"
                  disabled={loading}
                  whileHover={{ scale: loading ? 1 : 1.02 }}
                  whileTap={{ scale: loading ? 1 : 0.98 }}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-linear-to-r from-coral-500 to-coral-600 px-5 py-4 font-semibold text-white shadow-lg shadow-coral-900/30 transition-all duration-300 hover:shadow-coral-500/20 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {loading ? (
                    <>
                      <motion.span
                        className="h-5 w-5 rounded-full border-2 border-white/30 border-t-white"
                        animate={{ rotate: 360 }}
                        transition={{
                          repeat: Infinity,
                          duration: 0.8,
                          ease: "linear",
                        }}
                      />
                      Signing in...
                    </>
                  ) : (
                    <>
                      <LogIn size={18} />
                      Login to Dashboard
                    </>
                  )}
                </motion.button>
              </motion.div>

              <motion.div
                custom={4}
                variants={itemVariants}
                initial="hidden"
                animate="visible"
                className="text-center text-xs text-slate-400"
              >
                Protected administrator access • Secure authentication enabled
              </motion.div>
            </form>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default AdminLogin;
