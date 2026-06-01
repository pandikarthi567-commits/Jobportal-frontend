/* eslint-disable no-unused-vars */
import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Bell,
  Home,
  BriefcaseBusiness,
  ChevronDown,
  User,
  LogOut,
  Briefcase,
  FileText,
  MapPin,
  Building2,
  Sparkles,
} from "lucide-react";
import axios from "axios";

const API =
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000";

const DEFAULT_PROFILE =
  "https://cdn-icons-png.flaticon.com/512/3135/3135715.png";

const formatPostedDate = (dateString) => {
  if (!dateString) return "Recently posted";

  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "Recently posted";

  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (days <= 0) return "Today";
  if (days === 1) return "1 day ago";
  if (days < 30) return `${days} days ago`;

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const parseStorageItem = (key) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const getImageFromObject = (obj) => {
  if (!obj || typeof obj !== "object") return "";

  return (
    obj.profilePic ||
    obj.profileImage ||
    obj.profilePhoto ||
    obj.avatar ||
    obj.photo ||
    obj.image ||
    obj.dp ||
    obj.pic ||
    obj.userImage ||
    obj.recruiterImage ||
    obj.logo ||
    obj.companyLogo ||
    obj?.avatar?.url ||
    obj?.profilePic?.url ||
    obj?.profileImage?.url ||
    obj?.profilePhoto?.url ||
    obj?.photo?.url ||
    obj?.image?.url ||
    ""
  );
};

const getNameFromObject = (obj) => {
  if (!obj || typeof obj !== "object") return "";

  return (
    obj.fullName ||
    obj.name ||
    obj.userName ||
    obj.username ||
    obj.recruiterName ||
    obj.companyName ||
    obj.firstName ||
    ""
  );
};

const getStoredUser = () => {
  const userObj = parseStorageItem("user");
  const recruiterObj = parseStorageItem("recruiter");
  const jobSeekerObj = parseStorageItem("jobSeeker");
  const authUserObj = parseStorageItem("authUser");
  const profileObj = parseStorageItem("profile");

  const merged =
    userObj ||
    recruiterObj ||
    jobSeekerObj ||
    authUserObj ||
    profileObj ||
    {};

  return {
    ...merged,
    fullName:
      getNameFromObject(userObj) ||
      getNameFromObject(recruiterObj) ||
      getNameFromObject(jobSeekerObj) ||
      getNameFromObject(authUserObj) ||
      getNameFromObject(profileObj) ||
      localStorage.getItem("name") ||
      localStorage.getItem("userName") ||
      localStorage.getItem("jobSeekerName") ||
      localStorage.getItem("recruiterName") ||
      localStorage.getItem("companyName") ||
      "User",

    profilePic:
      getImageFromObject(userObj) ||
      getImageFromObject(recruiterObj) ||
      getImageFromObject(jobSeekerObj) ||
      getImageFromObject(authUserObj) ||
      getImageFromObject(profileObj) ||
      localStorage.getItem("profilePic") ||
      localStorage.getItem("profileImage") ||
      localStorage.getItem("avatar") ||
      localStorage.getItem("userProfilePic") ||
      localStorage.getItem("recruiterProfilePic") ||
      localStorage.getItem("companyLogo") ||
      DEFAULT_PROFILE,
  };
};

const getToken = () =>
  localStorage.getItem("token") ||
  localStorage.getItem("userToken") ||
  localStorage.getItem("authToken") ||
  localStorage.getItem("jobseekerToken") ||
  localStorage.getItem("recruiterToken") ||
  "";

const SuggestionIcon = ({ type }) => {
  if (type === "job") return <Briefcase className="h-4 w-4 text-cyan-400" />;
  if (type === "company")
    return <Building2 className="h-4 w-4 text-violet-400" />;
  if (type === "location")
    return <MapPin className="h-4 w-4 text-emerald-400" />;
  return <Sparkles className="h-4 w-4 text-amber-400" />;
};

const SearchAutocomplete = ({
  searchTerm,
  setSearchTerm,
  placeholder,
  suggestions,
  showDropdown,
  highlightedIndex,
  setHighlightedIndex,
  onSelectSuggestion,
  inputRef,
  containerClassName = "",
  inputClassName = "",
  dropdownClassName = "",
}) => {
  return (
    <div className={`relative ${containerClassName}`}>
      <div className="flex items-center gap-3 rounded-[22px] border border-white/10 bg-[#0a1530] px-5 py-4 text-slate-400 shadow-inner">
        <Search className="h-5 w-5 shrink-0 text-slate-400" />
        <input
          ref={inputRef}
          type="text"
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setHighlightedIndex(0);
          }}
          placeholder={placeholder}
          className={`w-full bg-transparent text-[17px] text-white outline-none placeholder:text-slate-500 ${inputClassName}`}
          autoComplete="off"
        />
      </div>

      <AnimatePresence>
        {showDropdown && suggestions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            className={`absolute left-0 right-0 top-[calc(100%+10px)] z-70 overflow-hidden rounded-2xl border border-white/10 bg-[#071224] shadow-[0_20px_60px_rgba(0,0,0,0.35)] backdrop-blur-xl ${dropdownClassName}`}
          >
            <div className="border-b border-white/10 px-4 py-3">
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-slate-400">
                Suggestions
              </p>
            </div>

            <div className="max-h-80 overflow-y-auto py-2">
              {suggestions.map((item, index) => (
                <button
                  key={`${item.type}-${item.value}-${index}`}
                  type="button"
                  onMouseEnter={() => setHighlightedIndex(index)}
                  onClick={() => onSelectSuggestion(item)}
                  className={`flex w-full items-start gap-3 px-4 py-3 text-left transition ${
                    highlightedIndex === index
                      ? "bg-cyan-400/10"
                      : "hover:bg-white/5"
                  }`}
                >
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/5">
                    <SuggestionIcon type={item.type} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-white">
                      {item.label}
                    </p>
                    <p className="mt-1 truncate text-xs text-slate-400">
                      {item.subLabel}
                    </p>
                  </div>

                  <span className="rounded-full border border-white/10 bg-white/5 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-slate-300">
                    {item.type}
                  </span>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const JobPortalHeader = ({
  searchTerm = "",
  setSearchTerm = () => {},
  placeholder = "Search jobs, companies, location, skills...",
  dashboardRoute = "/jobs",
  notifications = [],
  notificationsEnabled = true,
  showSearch = true,
  title = "Job Portal",
  subtitle = "Professional Hiring Platform",
  profileRoute = "/profile",
  savedJobsRoute = "/saved-jobs",
  appliedJobsRoute = "/applied-jobs",
  resumeBuilderRoute = "/resume-builder",
}) => {
  const navigate = useNavigate();

  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [searchDropdownOpen, setSearchDropdownOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const [suggestions, setSuggestions] = useState([]);
  const [storedUser, setStoredUser] = useState(getStoredUser());

  const profileRef = useRef(null);
  const notificationRef = useRef(null);
  const searchRefDesktop = useRef(null);
  const searchRefMobile = useRef(null);
  const searchWrapperDesktopRef = useRef(null);
  const searchWrapperMobileRef = useRef(null);

  const rawRole =
    localStorage.getItem("role") ||
    localStorage.getItem("userRole") ||
    localStorage.getItem("accountType") ||
    localStorage.getItem("loginType") ||
    "jobseeker";

  const normalizedRole = String(rawRole).trim().toLowerCase();

  const isEmployer =
    normalizedRole === "employer" ||
    normalizedRole === "recruiter" ||
    normalizedRole === "company";

  const displayRole = isEmployer ? "Recruiter" : "Job Seeker";

  useEffect(() => {
    const syncHeaderUser = () => {
      setStoredUser(getStoredUser());
    };

    window.addEventListener("storage", syncHeaderUser);
    window.addEventListener("profileUpdated", syncHeaderUser);
    window.addEventListener("focus", syncHeaderUser);

    return () => {
      window.removeEventListener("storage", syncHeaderUser);
      window.removeEventListener("profileUpdated", syncHeaderUser);
      window.removeEventListener("focus", syncHeaderUser);
    };
  }, []);

  const user = {
    fullName: storedUser?.fullName || "User",
    profilePic: storedUser?.profilePic || DEFAULT_PROFILE,
  };

  useEffect(() => {
    const controller = new AbortController();

    const fetchSuggestions = async () => {
      const query = String(searchTerm || "").trim();

      if (!query) {
        setSuggestions([]);
        setSearchDropdownOpen(false);
        return;
      }

      try {
        const { data } = await axios.get(`${API}/api/jobs/autocomplete`, {
          params: { q: query },
          signal: controller.signal,
        });

        const list = Array.isArray(data?.suggestions) ? data.suggestions : [];
        setSuggestions(list);
        setHighlightedIndex(0);
        setSearchDropdownOpen(list.length > 0);
      } catch (error) {
        if (error.name !== "CanceledError" && error.name !== "AbortError") {
          console.error("Autocomplete fetch error:", error);
          setSuggestions([]);
          setSearchDropdownOpen(false);
        }
      }
    };

    const timer = setTimeout(fetchSuggestions, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [searchTerm]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }

      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target)
      ) {
        setNotificationOpen(false);
      }

      const clickedOutsideDesktop =
        searchWrapperDesktopRef.current &&
        !searchWrapperDesktopRef.current.contains(event.target);

      const clickedOutsideMobile =
        searchWrapperMobileRef.current &&
        !searchWrapperMobileRef.current.contains(event.target);

      if (clickedOutsideDesktop && clickedOutsideMobile) {
        setSearchDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userToken");
    localStorage.removeItem("authToken");
    localStorage.removeItem("jobseekerToken");
    localStorage.removeItem("recruiterToken");
    localStorage.removeItem("user");
    localStorage.removeItem("recruiter");
    localStorage.removeItem("jobSeeker");
    localStorage.removeItem("authUser");
    localStorage.removeItem("profile");
    localStorage.removeItem("name");
    localStorage.removeItem("userName");
    localStorage.removeItem("jobSeekerName");
    localStorage.removeItem("recruiterName");
    localStorage.removeItem("profilePic");
    localStorage.removeItem("profileImage");
    localStorage.removeItem("avatar");
    navigate("/");
  };

  const handleSelectSuggestion = (item) => {
    setSearchTerm(item.value);
    setSearchDropdownOpen(false);

    if (item.type === "job" && item.jobId) {
      navigate(`/job/${item.jobId}`);
      return;
    }

    navigate(`/jobs?search=${encodeURIComponent(item.value)}`);
  };

  const handleSearchSubmit = () => {
    const query = String(searchTerm || "").trim();
    setSearchDropdownOpen(false);
    navigate(`/jobs?search=${encodeURIComponent(query)}`);
  };

  const handleSearchKeyDown = (e) => {
    if (e.key === "Enter") {
      if (searchDropdownOpen && suggestions.length > 0) {
        e.preventDefault();
        const selected = suggestions[highlightedIndex];
        if (selected) {
          handleSelectSuggestion(selected);
          return;
        }
      }

      handleSearchSubmit();
      return;
    }

    if (!searchDropdownOpen || suggestions.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightedIndex((prev) =>
        prev >= suggestions.length - 1 ? 0 : prev + 1
      );
    }

    if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightedIndex((prev) =>
        prev <= 0 ? suggestions.length - 1 : prev - 1
      );
    }

    if (e.key === "Escape") {
      setSearchDropdownOpen(false);
    }
  };

  const isLoggedIn = !!getToken();

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#030b1d]/95 backdrop-blur-xl print:hidden">
      <div className="mx-auto flex max-w-387.5 items-center justify-between gap-4 px-4 py-5 md:px-6 lg:px-10">
        <div className="min-w-fit flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-cyan-400/15 shadow-[0_0_25px_rgba(34,211,238,0.18)]">
            <BriefcaseBusiness className="h-6 w-6 text-cyan-400" />
          </div>

          <div>
            <h1
              onClick={() => navigate(dashboardRoute)}
              className="cursor-pointer text-2xl font-bold tracking-tight text-cyan-400"
            >
              {title}
            </h1>
            <p className="hidden text-xs text-slate-400 sm:block">{subtitle}</p>
          </div>
        </div>

        {showSearch && (
          <div
            className="hidden flex-1 px-2 lg:block"
            ref={searchWrapperDesktopRef}
            onKeyDown={handleSearchKeyDown}
          >
            <div className="mx-auto max-w-3xl">
              <SearchAutocomplete
                searchTerm={searchTerm}
                setSearchTerm={setSearchTerm}
                placeholder={placeholder}
                suggestions={suggestions}
                showDropdown={searchDropdownOpen}
                highlightedIndex={highlightedIndex}
                setHighlightedIndex={setHighlightedIndex}
                onSelectSuggestion={handleSelectSuggestion}
                inputRef={searchRefDesktop}
              />
            </div>
          </div>
        )}

        <div className="min-w-fit flex items-center gap-3">
          <button
            onClick={() => navigate(dashboardRoute)}
            className="hidden items-center gap-2 rounded-full px-4 py-2 text-slate-200 transition hover:bg-white/5 md:inline-flex"
          >
            <Home className="h-5 w-5" />
            <span className="font-medium">Home</span>
          </button>

          <div className="relative" ref={notificationRef}>
            <button
              onClick={() => setNotificationOpen((prev) => !prev)}
              className="relative flex h-12 w-12 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-200 transition hover:bg-white/10"
            >
              <Bell className="h-5 w-5" />
              {notificationsEnabled && notifications.length > 0 && (
                <span className="absolute right-1 top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[11px] font-bold text-white">
                  {notifications.length}
                </span>
              )}
            </button>

            <AnimatePresence>
              {notificationOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.98 }}
                  className="absolute right-0 top-14 z-50 w-80 overflow-hidden rounded-2xl border border-slate-700 bg-slate-950 shadow-2xl"
                >
                  <div className="border-b border-slate-800 px-4 py-3">
                    <h3 className="text-sm font-semibold text-white">
                      Notifications
                    </h3>
                  </div>

                  <div className="max-h-96 overflow-y-auto">
                    {!notificationsEnabled ? (
                      <p className="px-4 py-5 text-sm text-slate-400">
                        Notifications are temporarily unavailable
                      </p>
                    ) : notifications.length === 0 ? (
                      <p className="px-4 py-5 text-sm text-slate-400">
                        No new notifications
                      </p>
                    ) : (
                      notifications.map((item) => (
                        <button
                          key={item._id}
                          onClick={() => {
                            setNotificationOpen(false);
                            navigate(`/job/${item._id}`);
                          }}
                          className="block w-full border-b border-slate-800 px-4 py-4 text-left transition last:border-b-0 hover:bg-slate-900"
                        >
                          <p className="line-clamp-1 text-sm font-semibold text-white">
                            {item.title}
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            {item.companyName || "Company"} •{" "}
                            {formatPostedDate(item.createdAt)}
                          </p>
                        </button>
                      ))
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="relative" ref={profileRef}>
            <button
              onClick={() => setProfileOpen((prev) => !prev)}
              className="flex items-center gap-3 rounded-[22px] border border-white/10 bg-[#0b1733] px-3 py-2 transition hover:bg-[#112043]"
            >
              <img
                src={user.profilePic || DEFAULT_PROFILE}
                alt="profile"
                className="h-11 w-11 rounded-full border border-white/10 bg-white object-cover"
                onError={(e) => {
                  e.currentTarget.src = DEFAULT_PROFILE;
                }}
              />
              <div className="hidden md:block">
                <p className="max-w-37.5 truncate text-lg font-semibold capitalize text-white">
                  {user.fullName}
                </p>
                <p className="text-xs text-slate-400">{displayRole}</p>
              </div>
              <ChevronDown className="hidden h-4 w-4 text-slate-400 md:block" />
            </button>

            <AnimatePresence>
              {profileOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  className="absolute right-0 top-16 z-50 w-56 overflow-hidden rounded-2xl border border-slate-700 bg-slate-950 shadow-2xl"
                >
                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      navigate(profileRoute);
                    }}
                    className="flex w-full items-center gap-2 px-4 py-3 text-left text-sm text-slate-200 hover:bg-slate-900"
                  >
                    <User size={16} />
                    Profile
                  </button>

                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      navigate(savedJobsRoute);
                    }}
                    className="flex w-full items-center gap-2 px-4 py-3 text-left text-sm text-slate-200 hover:bg-slate-900"
                  >
                    <Briefcase size={16} />
                    Saved Jobs
                  </button>

                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      navigate(appliedJobsRoute);
                    }}
                    className="flex w-full items-center gap-2 px-4 py-3 text-left text-sm text-slate-200 hover:bg-slate-900"
                  >
                    <Briefcase size={16} />
                    Applied Jobs
                  </button>

                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      navigate(resumeBuilderRoute);
                    }}
                    className="flex w-full items-center gap-2 px-4 py-3 text-left text-sm text-slate-200 hover:bg-slate-900"
                  >
                    <FileText size={16} />
                    Resume Builder
                  </button>

                  {isLoggedIn && (
                    <button
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2 px-4 py-3 text-left text-sm text-red-400 hover:bg-red-950/40"
                    >
                      <LogOut size={16} />
                      Logout
                    </button>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {showSearch && (
        <div
          className="px-4 pb-4 md:px-6 lg:hidden"
          ref={searchWrapperMobileRef}
          onKeyDown={handleSearchKeyDown}
        >
          <SearchAutocomplete
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            placeholder={placeholder}
            suggestions={suggestions}
            showDropdown={searchDropdownOpen}
            highlightedIndex={highlightedIndex}
            setHighlightedIndex={setHighlightedIndex}
            onSelectSuggestion={handleSelectSuggestion}
            inputRef={searchRefMobile}
            inputClassName="text-base"
          />
        </div>
      )}
    </header>
  );
};

export default JobPortalHeader;