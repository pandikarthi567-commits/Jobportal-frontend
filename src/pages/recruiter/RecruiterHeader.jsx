/* eslint-disable no-unused-vars */
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Briefcase,
  ChevronDown,
  UserCircle2,
  LayoutDashboard,
  PlusCircle,
  Settings,
  Crown,
  CreditCard,
  LogOut,
  Menu,
  X,
  FileText,
} from "lucide-react";

const API = "https://job-portal-backend-n35h.onrender.com/";

const navItems = [
  {
    key: "dashboard",
    label: "Dashboard",
    path: "/recruiter/dashboard",
    icon: LayoutDashboard,
  },
  {
    key: "post-job",
    label: "Post Job",
    path: "/post-job",
    icon: PlusCircle,
  },
  {
    key: "manage-jobs",
    label: "Manage Jobs",
    path: "/manage-jobs",
    icon: Settings,
  },
  {
    key: "subscriptions",
    label: "Subscriptions",
    path: "/recruiter/subscriptions",
    icon: Crown,
  },
];

function getToken() {
  return (
    localStorage.getItem("recruiterToken") ||
    localStorage.getItem("token") ||
    localStorage.getItem("userToken") ||
    ""
  );
}

function safeParseRecruiter() {
  try {
    const rawRecruiter = localStorage.getItem("recruiter");
    if (rawRecruiter) return JSON.parse(rawRecruiter);

    const rawUser = localStorage.getItem("user");
    if (rawUser) return JSON.parse(rawUser);

    return null;
  } catch {
    return null;
  }
}

export default function RecruiterHeader({
  active = "",
  subtitle = "Recruiter Control Center",
  planBadge = "",
  rightAction = null,
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const dropdownRef = useRef(null);

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [recruiter, setRecruiter] = useState(safeParseRecruiter());

  const token = getToken();

  useEffect(() => {
    const onClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  useEffect(() => {
    const fetchRecruiter = async () => {
      if (!token) return;

      try {
        const res = await fetch(`${API}/api/recruiter/profile`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const contentType = res.headers.get("content-type") || "";
        if (!contentType.includes("application/json")) return;

        const data = await res.json();
        if (!res.ok) return;

        const recruiterData = data?.recruiter || data;

        setRecruiter(recruiterData || null);
        localStorage.setItem(
          "recruiter",
          JSON.stringify(recruiterData || {})
        );
      } catch (error) {
        console.error("Recruiter header fetch error:", error);
      }
    };

    fetchRecruiter();
  }, [token]);

  const recruiterName =
    recruiter?.fullName || recruiter?.name || "Recruiter";
  const companyName = recruiter?.companyName || "Company Name";

  const logoUrl =
    recruiter?.logo && String(recruiter.logo).startsWith("http")
      ? recruiter.logo
      : recruiter?.logo
      ? `${API}${recruiter.logo}`
      : "";

  const handleLogout = () => {
    localStorage.removeItem("recruiterToken");
    localStorage.removeItem("token");
    localStorage.removeItem("userToken");
    localStorage.removeItem("user");
    localStorage.removeItem("recruiter");
    navigate("/");
  };

  const resolvedActive =
    active ||
    navItems.find((item) => location.pathname.startsWith(item.path))?.key ||
    "";

  const renderNavButton = (item, mobile = false) => {
    const Icon = item.icon;
    const isActive = resolvedActive === item.key;

    return (
      <button
        key={item.key}
        onClick={() => {
          navigate(item.path);
          if (mobile) setMobileMenu(false);
        }}
        className={
          isActive
            ? mobile
              ? "flex items-center gap-3 rounded-xl border border-cyan-500/20 bg-cyan-500/15 px-4 py-3 text-left text-sm font-medium text-cyan-300"
              : "inline-flex items-center gap-2 rounded-xl border border-cyan-500/20 bg-cyan-500/15 px-4 py-2 text-sm font-medium text-cyan-300"
            : mobile
            ? "flex items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium text-slate-300 transition hover:bg-white/10"
            : "inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium text-slate-300 transition hover:bg-white/5"
        }
      >
        <Icon size={16} />
        {item.label}
      </button>
    );
  };

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-dark-2/90 backdrop-blur-2xl">
      <div className="mx-auto max-w-7xl px-4 py-4 md:px-8">
        <div className="flex items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-4 lg:gap-8">
            <div
              onClick={() => navigate("/")}
              className="flex cursor-pointer items-center gap-3"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-linear-to-br from-cyan-400 to-sky-500 text-black shadow-lg shadow-cyan-500/20">
                <Briefcase size={22} />
              </div>

              <div className="min-w-0">
                <h1 className="truncate text-2xl font-bold tracking-tight text-white">
                  Job Portal
                </h1>
                <p className="truncate text-xs text-slate-400">{subtitle}</p>
              </div>
            </div>

            <nav className="hidden items-center gap-2 xl:flex">
              {navItems.map((item) => renderNavButton(item))}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            {planBadge ? (
              <div className="hidden rounded-full border border-cyan-500/20 bg-cyan-500/10 px-4 py-2 text-xs font-semibold text-cyan-300 md:inline-flex">
                {planBadge}
              </div>
            ) : null}

            {rightAction ? <div className="hidden md:block">{rightAction}</div> : null}

            <button
              onClick={() => setMobileMenu((prev) => !prev)}
              className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-slate-200 xl:hidden"
            >
              {mobileMenu ? <X size={20} /> : <Menu size={20} />}
            </button>

            <div className="relative" ref={dropdownRef}>
              <motion.button
                whileHover={{ scale: 1.02 }}
                onClick={() => setDropdownOpen((prev) => !prev)}
                className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 shadow-xl backdrop-blur-xl transition hover:border-cyan-400/30"
              >
                {logoUrl ? (
                  <img
                    src={logoUrl}
                    alt="Company Logo"
                    className="h-11 w-11 rounded-full border border-white/20 object-cover"
                  />
                ) : (
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-cyan-500/15">
                    <UserCircle2 className="text-cyan-300" size={22} />
                  </div>
                )}

                <div className="hidden text-left sm:block">
                  <p className="max-w-40 truncate text-sm font-semibold text-white">
                    {recruiterName}
                  </p>
                  <p className="max-w-40 truncate text-xs text-slate-400">
                    {companyName}
                  </p>
                </div>

                <ChevronDown size={18} className="text-slate-300" />
              </motion.button>

              <AnimatePresence>
                {dropdownOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2 }}
                    className="absolute right-0 z-30 mt-3 w-64 overflow-hidden rounded-2xl border border-white/10 bg-[#0B1220]/95 shadow-2xl backdrop-blur-xl"
                  >
                    <button
                      onClick={() => {
                        navigate("/recruiter/profile");
                        setDropdownOpen(false);
                      }}
                      className="flex w-full items-center gap-3 px-4 py-3 text-left text-white transition hover:bg-white/10"
                    >
                      <UserCircle2 size={18} />
                      Profile
                    </button>

                    <button
                      onClick={() => {
                        navigate("/recruiter/dashboard");
                        setDropdownOpen(false);
                      }}
                      className="flex w-full items-center gap-3 px-4 py-3 text-left text-white transition hover:bg-white/10"
                    >
                      <LayoutDashboard size={18} />
                      Dashboard
                    </button>

                    <button
                      onClick={() => {
                        navigate("/post-job");
                        setDropdownOpen(false);
                      }}
                      className="flex w-full items-center gap-3 px-4 py-3 text-left text-white transition hover:bg-white/10"
                    >
                      <PlusCircle size={18} />
                      Post Job
                    </button>

                    <button
                      onClick={() => {
                        navigate("/manage-jobs");
                        setDropdownOpen(false);
                      }}
                      className="flex w-full items-center gap-3 px-4 py-3 text-left text-white transition hover:bg-white/10"
                    >
                      <Settings size={18} />
                      Manage Jobs
                    </button>

                    <button
                      onClick={() => {
                        navigate("/recruiter/subscriptions");
                        setDropdownOpen(false);
                      }}
                      className="flex w-full items-center gap-3 px-4 py-3 text-left text-white transition hover:bg-white/10"
                    >
                      <Crown size={18} />
                      Subscriptions
                    </button>

                    <button
                      onClick={() => {
                        navigate("/recruiter/billing");
                        setDropdownOpen(false);
                      }}
                      className="flex w-full items-center gap-3 px-4 py-3 text-left text-white transition hover:bg-white/10"
                    >
                      <CreditCard size={18} />
                      Billing
                    </button>

                    <button
                      onClick={handleLogout}
                      className="flex w-full items-center gap-3 px-4 py-3 text-left text-white transition hover:bg-red-500/20"
                    >
                      <LogOut size={18} />
                      Logout
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        <AnimatePresence>
          {mobileMenu && (
            <motion.div
              initial={{ opacity: 0, height: 0, y: -8 }}
              animate={{ opacity: 1, height: "auto", y: 0 }}
              exit={{ opacity: 0, height: 0, y: -8 }}
              transition={{ duration: 0.22 }}
              className="overflow-hidden xl:hidden"
            >
              <div className="mt-4 grid grid-cols-1 gap-2 rounded-2xl border border-white/10 bg-white/5 p-3">
                {navItems.map((item) => renderNavButton(item, true))}

                {rightAction ? <div className="pt-2">{rightAction}</div> : null}

                {planBadge ? (
                  <div className="rounded-xl border border-cyan-500/20 bg-cyan-500/10 px-4 py-3 text-center text-sm font-semibold text-cyan-300">
                    {planBadge}
                  </div>
                ) : null}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
