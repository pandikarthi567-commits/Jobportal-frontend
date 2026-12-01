/* eslint-disable no-unused-vars */
import { useState } from "react";
import AdminSidebar from "./AdminSidebar";
import { motion, AnimatePresence } from "framer-motion";
import {
  Settings,
  ShieldCheck,
  UserCircle2,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  Bell,
  MoonStar,
  MonitorSmartphone,
  Save,
  CheckCircle2,
  AlertCircle,
  KeyRound,
} from "lucide-react";

const AdminSettings = () => {
  const [profile, setProfile] = useState({
    adminName: "Admin",
    email: "admin@example.com",
  });

  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [preferences, setPreferences] = useState({
    emailNotifications: true,
    darkMode: true,
    dashboardAlerts: true,
  });

  const [showPasswords, setShowPasswords] = useState({
    currentPassword: false,
    newPassword: false,
    confirmPassword: false,
  });

  const [loadingProfile, setLoadingProfile] = useState(false);
  const [loadingPassword, setLoadingPassword] = useState(false);
  const [loadingPreferences, setLoadingPreferences] = useState(false);

  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const clearMessages = () => {
    setSuccess("");
    setError("");
  };

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    clearMessages();
    setProfile((prev) => ({ ...prev, [name]: value }));
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    clearMessages();
    setPasswords((prev) => ({ ...prev, [name]: value }));
  };

  const handlePreferenceChange = (key) => {
    clearMessages();
    setPreferences((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    clearMessages();

    if (!profile.adminName.trim() || !profile.email.trim()) {
      setError("Please fill in admin name and email.");
      return;
    }

    try {
      setLoadingProfile(true);

      // Replace with your backend API call
      // await fetch("/api/admin/settings/profile", {...})

      setSuccess("Profile settings updated successfully.");
    } catch (err) {
      setError("Failed to update profile settings.");
    } finally {
      setLoadingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    clearMessages();

    if (
      !passwords.currentPassword ||
      !passwords.newPassword ||
      !passwords.confirmPassword
    ) {
      setError("Please fill in all password fields.");
      return;
    }

    if (passwords.newPassword.length < 6) {
      setError("New password must be at least 6 characters.");
      return;
    }

    if (passwords.newPassword !== passwords.confirmPassword) {
      setError("New password and confirm password do not match.");
      return;
    }

    try {
      setLoadingPassword(true);

      // Replace with your backend API call
      // await fetch("/api/admin/settings/change-password", {...})

      setPasswords({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      setSuccess("Password changed successfully.");
    } catch (err) {
      setError("Failed to change password.");
    } finally {
      setLoadingPassword(false);
    }
  };

  const handleSavePreferences = async () => {
    clearMessages();

    try {
      setLoadingPreferences(true);

      // Replace with your backend API call
      // await fetch("/api/admin/settings/preferences", {...})

      setSuccess("Preferences updated successfully.");
    } catch (err) {
      setError("Failed to save preferences.");
    } finally {
      setLoadingPreferences(false);
    }
  };

  const togglePasswordVisibility = (field) => {
    setShowPasswords((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  const inputClass =
    "w-full rounded-2xl border border-white/10 bg-slate-900/40 px-4 py-4 text-white placeholder:text-slate-500 outline-none transition-all duration-300 focus:border-coral-400/40 focus:shadow-[0_0_0_4px_rgba(255,75,50,0.08)]";

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <AdminSidebar />

      <div className="ml-0 min-h-screen md:ml-64">
        <div className="relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,75,50,0.18),transparent_28%),radial-gradient(circle_at_left,rgba(168,85,247,0.14),transparent_24%),radial-gradient(circle_at_bottom,rgba(16,185,129,0.12),transparent_20%)]" />
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.035)_1px,transparent_1px)] bg-size-[38px_38px]" />

          <div className="relative z-10 p-5 sm:p-6 md:p-8 lg:p-10">
            {/* Header */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="mb-8 flex flex-col gap-5 rounded-[28px] border border-white/10 bg-white/5 p-6 shadow-[0_10px_40px_rgba(0,0,0,0.25)] backdrop-blur-xl lg:flex-row lg:items-center lg:justify-between"
            >
              <div>
                <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-coral-400/20 bg-coral-500/10 px-4 py-1.5 text-sm text-coral-300">
                  <Settings size={16} />
                  Admin Settings
                </div>

                <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                  Settings & Security
                </h1>
                <p className="mt-2 max-w-2xl text-sm text-slate-300 sm:text-base">
                  Manage your admin profile, account security, and platform
                  preferences from one professional settings panel.
                </p>
              </div>

              <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-white/10 text-coral-300">
                <ShieldCheck size={28} />
              </div>
            </motion.div>

            {/* Alerts */}
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="mb-5 flex items-center justify-between rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300"
                >
                  <div className="flex items-center gap-2">
                    <AlertCircle size={18} />
                    <span>{error}</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {success && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="mb-5 flex items-center justify-between rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300"
                >
                  <div className="flex items-center gap-2">
                    <CheckCircle2 size={18} />
                    <span>{success}</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
              {/* Left section */}
              <div className="xl:col-span-2 space-y-6">
                {/* Profile settings */}
                <motion.form
                  onSubmit={handleSaveProfile}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 }}
                  className="rounded-[28px] border border-white/10 bg-white/5 p-6 shadow-xl backdrop-blur-xl"
                >
                  <div className="mb-6 flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-linear-to-br from-coral-500 to-coral-600">
                      <UserCircle2 size={24} />
                    </div>
                    <div>
                      <h2 className="text-xl font-semibold">Profile Settings</h2>
                      <p className="text-sm text-slate-400">
                        Update your admin account details
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-sm text-slate-300">
                        Admin Name
                      </label>
                      <div className="relative">
                        <UserCircle2
                          size={18}
                          className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                        />
                        <input
                          type="text"
                          name="adminName"
                          value={profile.adminName}
                          onChange={handleProfileChange}
                          placeholder="Enter admin name"
                          className={`${inputClass} pl-11`}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-2 block text-sm text-slate-300">
                        Email Address
                      </label>
                      <div className="relative">
                        <Mail
                          size={18}
                          className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                        />
                        <input
                          type="email"
                          name="email"
                          value={profile.email}
                          onChange={handleProfileChange}
                          placeholder="Enter email address"
                          className={`${inputClass} pl-11`}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 flex justify-end">
                    <motion.button
                      type="submit"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.97 }}
                      disabled={loadingProfile}
                      className="flex items-center gap-2 rounded-2xl bg-linear-to-r from-coral-500 to-coral-600 px-5 py-3 font-semibold text-white shadow-lg shadow-coral-900/20 transition disabled:cursor-not-allowed disabled:opacity-70"
                    >
                      <Save size={18} />
                      {loadingProfile ? "Saving..." : "Save Profile"}
                    </motion.button>
                  </div>
                </motion.form>

                {/* Password settings */}
                <motion.form
                  onSubmit={handleChangePassword}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.12 }}
                  className="rounded-[28px] border border-white/10 bg-white/5 p-6 shadow-xl backdrop-blur-xl"
                >
                  <div className="mb-6 flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-linear-to-br from-violet-500 to-fuchsia-600">
                      <KeyRound size={24} />
                    </div>
                    <div>
                      <h2 className="text-xl font-semibold">Change Password</h2>
                      <p className="text-sm text-slate-400">
                        Protect your admin account with a strong password
                      </p>
                    </div>
                  </div>

                  <div className="space-y-5">
                    {[
                      {
                        label: "Current Password",
                        name: "currentPassword",
                        value: passwords.currentPassword,
                      },
                      {
                        label: "New Password",
                        name: "newPassword",
                        value: passwords.newPassword,
                      },
                      {
                        label: "Confirm New Password",
                        name: "confirmPassword",
                        value: passwords.confirmPassword,
                      },
                    ].map((field) => (
                      <div key={field.name}>
                        <label className="mb-2 block text-sm text-slate-300">
                          {field.label}
                        </label>
                        <div className="relative">
                          <LockKeyhole
                            size={18}
                            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                          />
                          <input
                            type={
                              showPasswords[field.name] ? "text" : "password"
                            }
                            name={field.name}
                            value={field.value}
                            onChange={handlePasswordChange}
                            placeholder={`Enter ${field.label.toLowerCase()}`}
                            className={`${inputClass} pl-11 pr-12`}
                          />
                          <button
                            type="button"
                            onClick={() => togglePasswordVisibility(field.name)}
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-coral-300"
                          >
                            {showPasswords[field.name] ? (
                              <EyeOff size={18} />
                            ) : (
                              <Eye size={18} />
                            )}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-6 flex justify-end">
                    <motion.button
                      type="submit"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.97 }}
                      disabled={loadingPassword}
                      className="flex items-center gap-2 rounded-2xl bg-linear-to-r from-violet-500 to-fuchsia-600 px-5 py-3 font-semibold text-white shadow-lg shadow-violet-900/20 transition disabled:cursor-not-allowed disabled:opacity-70"
                    >
                      <ShieldCheck size={18} />
                      {loadingPassword ? "Updating..." : "Change Password"}
                    </motion.button>
                  </div>
                </motion.form>
              </div>

              {/* Right section */}
              <div className="space-y-6">
                {/* Admin info card */}
                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.18 }}
                  className="rounded-[28px] border border-white/10 bg-white/5 p-6 shadow-xl backdrop-blur-xl"
                >
                  <div className="flex flex-col items-center text-center">
                    <div className="flex h-24 w-24 items-center justify-center rounded-full bg-linear-to-br from-coral-500/20 to-coral-600/20 text-coral-300">
                      <UserCircle2 size={54} />
                    </div>

                    <h3 className="mt-4 text-xl font-semibold">
                      {profile.adminName || "Admin"}
                    </h3>
                    <p className="mt-1 text-sm text-slate-400">{profile.email}</p>

                    <div className="mt-5 rounded-full border border-emerald-400/20 bg-emerald-500/10 px-4 py-1.5 text-sm text-emerald-300">
                      Secure Session Active
                    </div>
                  </div>
                </motion.div>

                {/* Preferences */}
                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.24 }}
                  className="rounded-[28px] border border-white/10 bg-white/5 p-6 shadow-xl backdrop-blur-xl"
                >
                  <div className="mb-6 flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-linear-to-br from-emerald-500 to-teal-600">
                      <MonitorSmartphone size={24} />
                    </div>
                    <div>
                      <h2 className="text-xl font-semibold">Preferences</h2>
                      <p className="text-sm text-slate-400">
                        Manage admin dashboard behavior
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {[
                      {
                        key: "emailNotifications",
                        icon: Bell,
                        title: "Email Notifications",
                        subtitle: "Receive important admin email updates",
                        color: "text-coral-300",
                      },
                      {
                        key: "darkMode",
                        icon: MoonStar,
                        title: "Dark Mode",
                        subtitle: "Keep the dashboard in dark theme",
                        color: "text-violet-300",
                      },
                      {
                        key: "dashboardAlerts",
                        icon: ShieldCheck,
                        title: "Dashboard Alerts",
                        subtitle: "Show activity and security alerts",
                        color: "text-emerald-300",
                      },
                    ].map((item) => {
                      const Icon = item.icon;
                      const active = preferences[item.key];

                      return (
                        <div
                          key={item.key}
                          className="flex items-center justify-between rounded-2xl border border-white/10 bg-slate-900/40 p-4"
                        >
                          <div className="flex items-center gap-3">
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/5">
                              <Icon size={20} className={item.color} />
                            </div>
                            <div>
                              <p className="font-medium text-white">
                                {item.title}
                              </p>
                              <p className="text-xs text-slate-400">
                                {item.subtitle}
                              </p>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => handlePreferenceChange(item.key)}
                            className={`relative h-7 w-14 rounded-full transition ${
                              active ? "bg-emerald-500" : "bg-slate-700"
                            }`}
                          >
                            <span
                              className={`absolute top-1 h-5 w-5 rounded-full bg-white transition ${
                                active ? "left-8" : "left-1"
                              }`}
                            />
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-6">
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={handleSavePreferences}
                      disabled={loadingPreferences}
                      className="flex w-full items-center justify-center gap-2 rounded-2xl bg-linear-to-r from-emerald-500 to-teal-600 px-5 py-3 font-semibold text-white shadow-lg shadow-emerald-900/20 transition disabled:cursor-not-allowed disabled:opacity-70"
                    >
                      <Save size={18} />
                      {loadingPreferences ? "Saving..." : "Save Preferences"}
                    </motion.button>
                  </div>
                </motion.div>

                {/* Security box */}
                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="rounded-[28px] border border-white/10 bg-white/5 p-6 shadow-xl backdrop-blur-xl"
                >
                  <div className="mb-4 flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-linear-to-br from-coral-500 to-amber-500">
                      <ShieldCheck size={22} />
                    </div>
                    <div>
                      <h2 className="text-lg font-semibold">Security Tips</h2>
                      <p className="text-sm text-slate-400">
                        Best practices for admin safety
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3 text-sm text-slate-300">
                    <div className="rounded-2xl border border-white/10 bg-slate-900/40 px-4 py-3">
                      Use a strong password with letters, numbers, and symbols.
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-slate-900/40 px-4 py-3">
                      Update your password regularly for better account security.
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-slate-900/40 px-4 py-3">
                      Review dashboard alerts and admin actions frequently.
                    </div>
                  </div>
                </motion.div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminSettings;