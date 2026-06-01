/* eslint-disable no-unused-vars */
import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Briefcase,
  ChevronDown,
  LogOut,
  LayoutDashboard,
  UserPlus,
  LogIn,
  Menu,
  X,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

const headerReveal = {
  hidden: { opacity: 0, y: -22 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.75,
      ease: "easeOut",
      when: "beforeChildren",
      staggerChildren: 0.08,
    },
  },
};

const fadeDown = {
  hidden: { opacity: 0, y: -16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.55,
      ease: "easeOut",
    },
  },
};

const slideLeft = {
  hidden: { opacity: 0, x: -24 },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.55,
      ease: "easeOut",
    },
  },
};

const slideRight = {
  hidden: { opacity: 0, x: 24 },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.55,
      ease: "easeOut",
    },
  },
};

const Header = () => {
  const navigate = useNavigate();

  const user = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  }, []);

  const token = localStorage.getItem("token");
  const isAuthenticated = !!user && !!token;

  const [openDropdown, setOpenDropdown] = useState(false);
  const [openEmployer, setOpenEmployer] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [activeMegaMenu, setActiveMegaMenu] = useState(null);

  const dropdownRef = useRef(null);
  const employerRef = useRef(null);
  const megaMenuRef = useRef(null);
  const megaMenuTimeoutRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpenDropdown(false);
      }

      if (employerRef.current && !employerRef.current.contains(event.target)) {
        setOpenEmployer(false);
      }

      if (megaMenuRef.current && !megaMenuRef.current.contains(event.target)) {
        setActiveMegaMenu(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      if (megaMenuTimeoutRef.current) clearTimeout(megaMenuTimeoutRef.current);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    navigate("/");
    window.location.reload();
  };

  const goDashboard = () => {
    if (!user?.role) return;

    const role = String(user.role).toLowerCase();

    if (role === "jobseeker") navigate("/jobseeker/dashboard");
    else if (role === "recruiter") navigate("/recruiter/dashboard");
    else if (role === "employer") navigate("/employer/dashboard");
  };

  const openMega = (menu) => {
    if (megaMenuTimeoutRef.current) clearTimeout(megaMenuTimeoutRef.current);
    setActiveMegaMenu(menu);
  };

  const closeMega = () => {
    megaMenuTimeoutRef.current = setTimeout(() => {
      setActiveMegaMenu(null);
    }, 120);
  };

  const buttonAnim = {
    whileHover: {
      scale: 1.04,
      y: -2,
      boxShadow: "0 12px 28px rgba(56,189,248,0.18)",
    },
    whileTap: { scale: 0.96 },
    transition: { type: "spring", stiffness: 260, damping: 18 },
  };

  const softButtonAnim = {
    whileHover: {
      scale: 1.025,
      y: -2,
    },
    whileTap: { scale: 0.97 },
    transition: { type: "spring", stiffness: 260, damping: 18 },
  };

  const iconButtonAnim = {
    whileHover: {
      scale: 1.08,
      y: -2,
      rotate: 0.5,
      boxShadow: "0 10px 24px rgba(56,189,248,0.15)",
    },
    whileTap: { scale: 0.93, rotate: -2 },
    transition: { type: "spring", stiffness: 300, damping: 18 },
  };

  const navButtonAnim = {
    whileHover: { y: -2, scale: 1.03 },
    whileTap: { scale: 0.97 },
    transition: { type: "spring", stiffness: 260, damping: 18 },
  };

  const menuItemClass =
    "flex w-full items-center gap-2 px-4 py-3 text-left text-white transition";

  const megaMenus = {
    jobs: [
      {
        title: "Popular categories",
        links: [
          { label: "IT jobs", path: "/find-jobs?category=it" },
          { label: "Sales jobs", path: "/find-jobs?category=sales" },
          { label: "Marketing jobs", path: "/find-jobs?category=marketing" },
          { label: "Data Science jobs", path: "/find-jobs?category=data-science" },
          { label: "HR jobs", path: "/find-jobs?category=hr" },
          { label: "Engineering jobs", path: "/find-jobs?category=engineering" },
        ],
      },
      {
        title: "Jobs in demand",
        links: [
          { label: "Fresher jobs", path: "/find-jobs?type=fresher" },
          { label: "MNC jobs", path: "/find-jobs?companyType=MNC" },
          { label: "Remote jobs", path: "/find-jobs?workMode=remote" },
          { label: "Work from home jobs", path: "/find-jobs?workMode=wfh" },
          { label: "Walk-in jobs", path: "/find-jobs?type=walkin" },
          { label: "Part-time jobs", path: "/find-jobs?type=part-time" },
        ],
      },
      {
        title: "Jobs by location",
        links: [
          { label: "Jobs in Delhi", path: "/find-jobs?location=Delhi" },
          { label: "Jobs in Mumbai", path: "/find-jobs?location=Mumbai" },
          { label: "Jobs in Bangalore", path: "/find-jobs?location=Bangalore" },
          { label: "Jobs in Hyderabad", path: "/find-jobs?location=Hyderabad" },
          { label: "Jobs in Chennai", path: "/find-jobs?location=Chennai" },
          { label: "Jobs in Pune", path: "/find-jobs?location=Pune" },
        ],
      },
    ],

    companies: [
      {
        title: "Explore categories",
        links: [
          { label: "MNC", path: "/companies?tag=mnc" },
          { label: "Startup", path: "/companies?tag=startup" },
          { label: "Product based", path: "/companies?tag=product-based" },
          { label: "Internet", path: "/companies?tag=internet" },
        ],
      },
      {
        title: "Explore collections",
        links: [
          { label: "Top companies", path: "/companies?collection=top" },
          { label: "IT companies", path: "/companies?industry=it" },
          { label: "Fintech companies", path: "/companies?industry=fintech" },
          { label: "Sponsored companies", path: "/companies?collection=sponsored" },
          { label: "Featured companies", path: "/companies?featured=true" },
        ],
      },
    ],

    services: [
      {
        title: "Free resume resources",
        links: [
          { label: "Resume maker", path: "/resume-builder" },
          { label: "Resume quality score", path: "/resume-score" },
          { label: "Resume samples", path: "/resume-samples" },
        ],
      },
    ],
  };

  const desktopNavItems = [
    { label: "Jobs", key: "jobs" },
    { label: "Companies", key: "companies" },
    { label: "Services", key: "services" },
  ];

  const mobileMainLinks = [
    { label: "Home", path: "/" },
    { label: "Jobs", path: "/find-jobs" },
    { label: "Companies", path: "/companies" },
    { label: "Resume Builder", path: "/resume-builder" },
  ];

  const renderMegaMenu = () => {
    if (!activeMegaMenu) return null;

    const currentMenu = megaMenus[activeMegaMenu];
    if (!currentMenu) return null;

    const columnClass =
      currentMenu.length === 4
        ? "md:grid-cols-4"
        : currentMenu.length === 3
        ? "md:grid-cols-3"
        : "md:grid-cols-2";

    return (
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0, y: 12, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.98 }}
          transition={{ duration: 0.22 }}
          onMouseEnter={() => openMega(activeMegaMenu)}
          onMouseLeave={closeMega}
          className="absolute left-1/2 top-full z-70 mt-4 w-[min(92vw,860px)] -translate-x-1/2 overflow-hidden rounded-[28px] border border-white/10 bg-[#0b1220]/95 shadow-[0_20px_80px_rgba(0,0,0,0.45)] backdrop-blur-2xl"
        >
          <div className={`grid grid-cols-1 ${columnClass}`}>
            {currentMenu.map((section, index) => (
              <motion.div
                key={section.title}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.06, duration: 0.24 }}
                className={`min-w-0 px-7 py-7 ${
                  index !== currentMenu.length - 1 ? "md:border-r md:border-white/10" : ""
                }`}
              >
                <h3 className="mb-5 wrap-break-word text-[22px] font-semibold text-white">
                  {section.title}
                </h3>

                <div className="space-y-3">
                  {section.links.map((link) => (
                    <motion.button
                      key={link.label}
                      whileHover={{
                        x: 6,
                        scale: 1.02,
                        color: "#38BDF8",
                        backgroundColor: "rgba(255,255,255,0.04)",
                      }}
                      whileTap={{ scale: 0.97 }}
                      transition={{ type: "spring", stiffness: 260, damping: 18 }}
                      onClick={() => {
                        navigate(link.path);
                        setActiveMegaMenu(null);
                      }}
                      className="block w-full wrap-break-word rounded-xl px-2 py-1.5 text-left text-[16px] text-slate-300 transition"
                    >
                      {link.label}
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>
    );
  };

  return (
    <motion.header
      variants={headerReveal}
      initial="hidden"
      animate="visible"
      className="fixed left-0 right-0 top-0 z-50 w-full max-w-[100vw] border-b border-white/10 bg-dark-2/85 backdrop-blur-xl"
    >
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="absolute top-0 left-0 rounded-full h-28 w-28 bg-sky-500/10 blur-3xl"
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.12, ease: "easeOut" }}
          className="absolute top-0 right-0 rounded-full h-28 w-28 bg-cyan-500/10 blur-3xl"
        />
      </div>

      <div className="w-full px-4 mx-auto max-w-7xl md:px-6">
        <div className="relative flex items-center justify-between min-w-0 py-4">
          <motion.div
            variants={slideLeft}
            {...buttonAnim}
            onClick={() => navigate("/")}
            className="flex items-center min-w-0 gap-3 cursor-pointer"
          >
            <motion.div
              whileHover={{ rotate: 6, scale: 1.06 }}
              transition={{ type: "spring", stiffness: 260, damping: 16 }}
              className="flex items-center justify-center shadow-lg h-11 w-11 shrink-0 rounded-2xl bg-linear-to-r from-sky-400 to-cyan-400"
            >
              <Briefcase className="w-5 h-5 text-black" />
            </motion.div>

            <div className="min-w-0">
              <span className="block text-xl font-bold text-white truncate">
                Job Portal
              </span>
              <span className="block text-xs truncate text-slate-400">
                Professional Hiring Platform
              </span>
            </div>
          </motion.div>

          <motion.div
            variants={fadeDown}
            ref={megaMenuRef}
            className="relative items-center hidden min-w-0 gap-8 lg:flex"
            onMouseLeave={closeMega}
          >
            <nav className="flex items-center gap-8 text-[15px] text-slate-300">
              {desktopNavItems.map((item) => (
                <div
                  key={item.label}
                  className="relative"
                  onMouseEnter={() => openMega(item.key)}
                >
                  <motion.button
                    {...navButtonAnim}
                    onClick={() => {
                      if (item.key === "jobs") navigate("/find-jobs");
                      if (item.key === "companies") navigate("/companies");
                      if (item.key === "services") setActiveMegaMenu("services");
                    }}
                    className={`relative pb-1 font-medium transition ${
                      activeMegaMenu === item.key
                        ? "text-white"
                        : "text-slate-300 hover:text-white"
                    }`}
                  >
                    <motion.span
                      whileHover={{ letterSpacing: "0.3px" }}
                      transition={{ duration: 0.2 }}
                      className="relative inline-block"
                    >
                      {item.label}
                    </motion.span>

                    <motion.span
                      animate={{
                        width: activeMegaMenu === item.key ? "100%" : "0%",
                      }}
                      transition={{ duration: 0.28 }}
                      className="absolute bottom-0 left-0 h-0.5 bg-sky-400"
                    />
                  </motion.button>
                </div>
              ))}
            </nav>

            {renderMegaMenu()}
          </motion.div>

          <motion.div
            variants={slideRight}
            className="items-center hidden min-w-0 gap-3 lg:flex"
          >
            {!isAuthenticated && (
              <>
                <motion.button
                  {...buttonAnim}
                  onClick={() => navigate("/login")}
                  className="rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm text-gray-200 transition hover:border-sky-400/40 hover:bg-sky-500/10"
                >
                  Login
                </motion.button>

                <motion.button
                  {...buttonAnim}
                  whileHover={{
                    scale: 1.05,
                    y: -2,
                    boxShadow: "0 14px 30px rgba(34,211,238,0.28)",
                  }}
                  whileTap={{ scale: 0.96 }}
                  transition={{ type: "spring", stiffness: 260, damping: 18 }}
                  onClick={() => navigate("/signup")}
                  className="rounded-xl bg-linear-to-r from-sky-400 to-cyan-400 px-6 py-2.5 text-sm font-semibold text-black shadow-md"
                >
                  Register
                </motion.button>

                <div ref={employerRef} className="relative">
                  <motion.button
                    {...buttonAnim}
                    onClick={() => setOpenEmployer(!openEmployer)}
                    className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm text-gray-200 transition hover:border-sky-400/40 hover:bg-sky-500/10"
                  >
                    <span>For Employers</span>
                    <motion.div
                      animate={{ rotate: openEmployer ? 180 : 0 }}
                      transition={{ duration: 0.25 }}
                    >
                      <ChevronDown size={16} />
                    </motion.div>
                  </motion.button>

                  <AnimatePresence>
                    {openEmployer && (
                      <motion.div
                        initial={{ opacity: 0, y: -12, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -12, scale: 0.96 }}
                        transition={{ duration: 0.2 }}
                        className="absolute right-0 mt-3 w-56 overflow-hidden rounded-2xl border border-white/10 bg-[#0b1220]/95 shadow-2xl backdrop-blur-xl"
                      >
                        <motion.button
                          whileHover={{
                            x: 6,
                            backgroundColor: "#0f172a",
                          }}
                          whileTap={{ scale: 0.98 }}
                          transition={{ type: "spring", stiffness: 260, damping: 18 }}
                          onClick={() => navigate("/recruiter/login")}
                          className={menuItemClass}
                        >
                          <LogIn size={18} /> Employer Login
                        </motion.button>

                        <motion.button
                          whileHover={{
                            x: 6,
                            backgroundColor: "#0f172a",
                          }}
                          whileTap={{ scale: 0.98 }}
                          transition={{ type: "spring", stiffness: 260, damping: 18 }}
                          onClick={() => navigate("/recruiter/register")}
                          className={menuItemClass}
                        >
                          <UserPlus size={18} /> Employer Register
                        </motion.button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </>
            )}

            {isAuthenticated && (
              <div ref={dropdownRef} className="relative">
                <motion.div
                  whileHover={{
                    scale: 1.03,
                    y: -1,
                    borderColor: "#38BDF8",
                    boxShadow: "0 0 18px rgba(56,189,248,0.18)",
                  }}
                  whileTap={{ scale: 0.96 }}
                  transition={{ type: "spring", stiffness: 260, damping: 18 }}
                  onClick={() => setOpenDropdown(!openDropdown)}
                  className="flex max-w-70 cursor-pointer items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-3 py-2 transition-all"
                >
                  <motion.img
                    whileHover={{ scale: 1.06 }}
                    src={
                      user?.logo ||
                      user?.profilePic ||
                      "https://cdn-icons-png.flaticon.com/512/3135/3135715.png"
                    }
                    alt="profile"
                    className="object-cover w-10 h-10 rounded-full shrink-0"
                  />
                  <span className="hidden min-w-0 text-sm font-semibold text-white truncate sm:block">
                    {user?.fullName || user?.name || user?.companyName || "User"}
                  </span>

                  <motion.div
                    animate={{ rotate: openDropdown ? 180 : 0 }}
                    transition={{ duration: 0.25 }}
                    className="shrink-0"
                  >
                    <ChevronDown size={16} className="text-slate-300" />
                  </motion.div>
                </motion.div>

                <AnimatePresence>
                  {openDropdown && (
                    <motion.div
                      initial={{ opacity: 0, y: -12, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -12, scale: 0.96 }}
                      transition={{ duration: 0.2 }}
                      className="absolute right-0 mt-3 w-56 overflow-hidden rounded-2xl border border-white/10 bg-[#0b1220]/95 shadow-2xl backdrop-blur-xl"
                    >
                      <motion.button
                        whileHover={{
                          x: 6,
                          backgroundColor: "#0f172a",
                        }}
                        whileTap={{ scale: 0.98 }}
                        transition={{ type: "spring", stiffness: 260, damping: 18 }}
                        onClick={goDashboard}
                        className={menuItemClass}
                      >
                        <LayoutDashboard size={18} /> Dashboard
                      </motion.button>

                      <motion.button
                        whileHover={{
                          x: 6,
                          backgroundColor: "#1f0a0a",
                        }}
                        whileTap={{ scale: 0.98 }}
                        transition={{ type: "spring", stiffness: 260, damping: 18 }}
                        onClick={handleLogout}
                        className={menuItemClass}
                      >
                        <LogOut size={18} /> Logout
                      </motion.button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </motion.div>

          <motion.button
            variants={slideRight}
            {...iconButtonAnim}
            onClick={() => setMobileMenu(!mobileMenu)}
            className="p-2 text-white border shrink-0 rounded-xl border-white/10 bg-white/5 lg:hidden"
          >
            <motion.div
              animate={{ rotate: mobileMenu ? 90 : 0 }}
              transition={{ duration: 0.25 }}
            >
              {mobileMenu ? <X size={22} /> : <Menu size={22} />}
            </motion.div>
          </motion.button>
        </div>

        <AnimatePresence>
          {mobileMenu && (
            <motion.div
              initial={{ opacity: 0, y: -14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.22 }}
              className="py-4 space-y-3 border-t border-white/10 lg:hidden"
            >
              {mobileMainLinks.map((item, index) => (
                <motion.button
                  key={item.label}
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.04 }}
                  whileHover={{
                    scale: 1.02,
                    x: 4,
                    backgroundColor: "rgba(255,255,255,0.08)",
                  }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => {
                    navigate(item.path);
                    setMobileMenu(false);
                  }}
                  className="block w-full px-4 py-3 text-left transition rounded-xl bg-white/5 text-slate-300"
                >
                  {item.label}
                </motion.button>
              ))}

              {!isAuthenticated && (
                <>
                  <motion.button
                    {...softButtonAnim}
                    onClick={() => {
                      navigate("/login");
                      setMobileMenu(false);
                    }}
                    className="block w-full px-4 py-3 text-left text-white transition border rounded-xl border-white/10 bg-white/5 hover:bg-white/10"
                  >
                    Login
                  </motion.button>

                  <motion.button
                    whileHover={{
                      scale: 1.03,
                      y: -2,
                      boxShadow: "0 12px 28px rgba(34,211,238,0.24)",
                    }}
                    whileTap={{ scale: 0.96 }}
                    transition={{ type: "spring", stiffness: 260, damping: 18 }}
                    onClick={() => {
                      navigate("/signup");
                      setMobileMenu(false);
                    }}
                    className="block w-full px-4 py-3 font-semibold text-left text-black rounded-xl bg-linear-to-r from-sky-400 to-cyan-400"
                  >
                    Register
                  </motion.button>

                  <motion.button
                    {...softButtonAnim}
                    onClick={() => {
                      navigate("/recruiter/login");
                      setMobileMenu(false);
                    }}
                    className="block w-full px-4 py-3 text-left text-white transition border rounded-xl border-white/10 bg-white/5 hover:bg-white/10"
                  >
                    Employer Login
                  </motion.button>

                  <motion.button
                    {...softButtonAnim}
                    onClick={() => {
                      navigate("/recruiter/register");
                      setMobileMenu(false);
                    }}
                    className="block w-full px-4 py-3 text-left text-white transition border rounded-xl border-white/10 bg-white/5 hover:bg-white/10"
                  >
                    Employer Register
                  </motion.button>
                </>
              )}

              {isAuthenticated && (
                <>
                  <motion.button
                    {...softButtonAnim}
                    onClick={() => {
                      goDashboard();
                      setMobileMenu(false);
                    }}
                    className="block w-full px-4 py-3 text-left text-white transition border rounded-xl border-white/10 bg-white/5 hover:bg-white/10"
                  >
                    Dashboard
                  </motion.button>

                  <motion.button
                    whileHover={{
                      scale: 1.02,
                      x: 4,
                      backgroundColor: "rgba(239,68,68,0.18)",
                    }}
                    whileTap={{ scale: 0.97 }}
                    transition={{ type: "spring", stiffness: 260, damping: 18 }}
                    onClick={() => {
                      handleLogout();
                      setMobileMenu(false);
                    }}
                    className="block w-full px-4 py-3 text-left text-red-300 transition border rounded-xl border-red-500/20 bg-red-500/10 hover:bg-red-500/20"
                  >
                    Logout
                  </motion.button>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.header>
  );
};

export default Header;