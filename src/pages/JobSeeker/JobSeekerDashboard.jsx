/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable no-unused-vars */
import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  Bookmark,
  ChevronDown,
  User,
  LogOut,
  Briefcase,
  Home,
  MapPin,
  IndianRupee,
  Search,
  Bell,
  Star,
  CalendarDays,
  Eye,
  FileText,
  BriefcaseBusiness,
  CheckCircle2,
} from "lucide-react";

import DepartmentFilter from "../Filters/DepartmentFilter";
import LocationFilter from "../Filters/LocationFilter";
import CompanyTypeFilter from "../Filters/CompanyTypeFilter";
import RoleCategoryFilter from "../Filters/RoleCategoryFilter";
import EducationFilter from "../Filters/EducationFilter";
import IndustryFilter from "../Filters/IndustryFilter";
import SalaryFilter from "../Filters/SalaryFilter";
import WorkModeFilter from "../Filters/WorkModeFilter";

import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

import { BASE_URL } from "../utils/apiPaths";
const DEFAULT_AVATAR =
  "https://cdn-icons-png.flaticon.com/512/3135/3135715.png";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

const initialFilters = {
  department: [],
  location: [],
  companyType: [],
  roleCategory: [],
  education: [],
  industry: [],
  workMode: [],
  salary: [],
  distanceRange: "",
};

const normalizeSelected = (value) => {
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
};

const toNumber = (value, fallback = 0) => {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
};

const isValidCoordinate = (value) => Number.isFinite(Number(value));

const normalizeText = (value) => String(value || "").trim().toLowerCase();

const matchesOneOf = (jobValue, selectedValues) => {
  const normalizedJobValue = normalizeText(jobValue);
  const normalizedSelectedValues = selectedValues.map(normalizeText);
  return normalizedSelectedValues.includes(normalizedJobValue);
};

const formatSalary = (min, max) => {
  const minVal = min ?? 0;
  const maxVal = max ?? 0;
  return `₹ ${minVal}-${maxVal} LPA`;
};

const formatExperience = (min, max) => {
  return `${min ?? 0}-${max ?? 0} yrs`;
};

const formatPostedDate = (dateString) => {
  if (!dateString) return "Recently posted";

  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "Recently posted";

  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (days <= 0) return "Posted today";
  if (days === 1) return "Posted 1 day ago";
  if (days < 7) return `Posted ${days} days ago`;
  if (days < 30) {
    const weeks = Math.floor(days / 7);
    return `Posted ${weeks} week${weeks > 1 ? "s" : ""} ago`;
  }

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const formatCardDate = (dateString) => {
  if (!dateString) return "Recently posted";

  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "Recently posted";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
  });
};

const isWithinSalaryRange = (job, range) => {
  const minSalary = toNumber(job.minSalary, 0);
  const maxSalary = toNumber(job.maxSalary, 0);

  if (range === "0-3") return minSalary >= 0 && maxSalary <= 3;
  if (range === "3-6") return minSalary >= 3 && maxSalary <= 6;
  if (range === "6-10") return minSalary >= 6 && maxSalary <= 10;
  if (range === "10-15") return minSalary >= 10 && maxSalary <= 15;
  if (range === "15-25") return minSalary >= 15 && maxSalary <= 25;
  if (range === "25-50") return minSalary >= 25 && maxSalary <= 50;

  return false;
};

const getCompanyLogo = (job) => {
  if (job?.companyLogo?.startsWith("http")) return job.companyLogo;
  if (job?.companyLogo) {
    return `${BASE_URL}/${job.companyLogo}`.replace(/([^:]\/)\/+/g, "$1");
  }
  return DEFAULT_AVATAR;
};

const getStoredUser = () => {
  try {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : {};
  } catch (error) {
    console.error("Invalid user in localStorage:", error);
    return {};
  }
};

const toRadians = (value) => (Number(value) * Math.PI) / 180;

const calculateDistanceKm = (lat1, lon1, lat2, lon2) => {
  const a1 = Number(lat1);
  const o1 = Number(lon1);
  const a2 = Number(lat2);
  const o2 = Number(lon2);

  if (
    !Number.isFinite(a1) ||
    !Number.isFinite(o1) ||
    !Number.isFinite(a2) ||
    !Number.isFinite(o2)
  ) {
    return null;
  }

  const earthRadiusKm = 6371;
  const dLat = toRadians(a2 - a1);
  const dLon = toRadians(o2 - o1);

  const calc =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(a1)) *
      Math.cos(toRadians(a2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(calc), Math.sqrt(1 - calc));
  return earthRadiusKm * c;
};

const getJobCoordinates = (job) => {
  const latitude =
    job?.latitude ??
    job?.lat ??
    job?.locationCoordinates?.latitude ??
    job?.locationCoordinates?.lat ??
    job?.coordinates?.latitude ??
    job?.coordinates?.lat ??
    null;

  const longitude =
    job?.longitude ??
    job?.lng ??
    job?.lon ??
    job?.locationCoordinates?.longitude ??
    job?.locationCoordinates?.lng ??
    job?.coordinates?.longitude ??
    job?.coordinates?.lng ??
    null;

  return { latitude, longitude };
};

const isWithinDistanceRange = (job, userLocation, distanceRange) => {
  if (!distanceRange) return true;

  const userLat = Number(userLocation?.latitude);
  const userLng = Number(userLocation?.longitude);

  if (!Number.isFinite(userLat) || !Number.isFinite(userLng)) {
    return true;
  }

  const jobCoords = getJobCoordinates(job);
  const jobLat = Number(jobCoords.latitude);
  const jobLng = Number(jobCoords.longitude);

  if (!Number.isFinite(jobLat) || !Number.isFinite(jobLng)) {
    return false;
  }

  const distance = calculateDistanceKm(userLat, userLng, jobLat, jobLng);

  if (distance === null) return false;

  if (distanceRange === "20+") {
    return distance > 20;
  }

  return distance <= Number(distanceRange);
};

const DashboardHeader = ({
  search,
  setSearch,
  navigate,
  dashboardRoute,
  notifications,
  notificationsEnabled,
  user,
  profileOpen,
  setProfileOpen,
  notificationOpen,
  setNotificationOpen,
  handleLogout,
}) => {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#030b1d]/95 backdrop-blur-xl">
      <div className="mx-auto flex max-w-387.5 items-center justify-between gap-4 px-4 py-5 md:px-6 lg:px-10">
        <div className="flex min-w-fit items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-cyan-400/15 shadow-[0_0_25px_rgba(34,211,238,0.18)]">
            <BriefcaseBusiness className="h-6 w-6 text-cyan-400" />
          </div>

          <div>
            <h1
              onClick={() => navigate(dashboardRoute)}
              className="cursor-pointer text-2xl font-bold tracking-tight text-cyan-400"
            >
              Job Portal
            </h1>
            <p className="hidden text-xs text-slate-400 sm:block">
              Professional Hiring Platform
            </p>
          </div>
        </div>

        <div className="hidden flex-1 px-2 lg:block">
          <div className="mx-auto flex max-w-3xl items-center gap-3 rounded-[22px] border border-white/10 bg-[#0a1530] px-5 py-4 text-slate-400 shadow-inner">
            <Search className="h-5 w-5 shrink-0 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search jobs, companies, location, skills..."
              className="w-full bg-transparent text-[17px] text-white outline-none placeholder:text-slate-500"
            />
          </div>
        </div>

        <div className="flex min-w-fit items-center gap-3">
          <button
            onClick={() => navigate(dashboardRoute)}
            className="hidden items-center gap-2 rounded-full px-4 py-2 text-slate-200 transition hover:bg-white/5 md:inline-flex"
          >
            <Home className="h-5 w-5" />
            <span className="font-medium">Home</span>
          </button>

          <div className="relative">
            <button
              onClick={() => {
                setProfileOpen(false);
                setNotificationOpen((prev) => !prev);
              }}
              className="relative flex h-12 w-12 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-200 transition hover:bg-white/10"
            >
              <Bell className="h-5 w-5" />
              {notifications.length > 0 && (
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
                  className="absolute right-0 top-14 z-50 w-80 overflow-hidden rounded-3xl border border-white/10 bg-[#081225] shadow-2xl"
                >
                  <div className="border-b border-white/10 px-4 py-3">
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
                        No new job notifications
                      </p>
                    ) : (
                      notifications.map((job) => (
                        <button
                          key={job._id}
                          onClick={() => {
                            setNotificationOpen(false);
                            navigate(`/find-job/${job._id}`);
                          }}
                          className="block w-full border-b border-white/10 px-4 py-4 text-left transition last:border-b-0 hover:bg-white/4"
                        >
                          <p className="line-clamp-1 text-sm font-semibold text-white">
                            {job.title}
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            {job.companyName || "Company"} •{" "}
                            {formatPostedDate(job.createdAt)}
                          </p>
                        </button>
                      ))
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="relative">
            <button
              onClick={() => {
                setNotificationOpen(false);
                setProfileOpen((prev) => !prev);
              }}
              className="flex items-center gap-3 rounded-[22px] border border-white/10 bg-[#0b1733] px-3 py-2"
            >
              <img
                src={user.profilePic || DEFAULT_AVATAR}
                alt="profile"
                className="h-11 w-11 rounded-full border border-white/10 bg-white object-cover"
                onError={(e) => {
                  e.currentTarget.src = DEFAULT_AVATAR;
                }}
              />
              <div className="hidden md:block">
                <p className="max-w-35 truncate text-lg font-semibold capitalize text-white">
                  {user.fullName}
                </p>
                <p className="text-xs text-slate-400">Job Seeker</p>
              </div>
              <ChevronDown className="hidden h-4 w-4 text-slate-400 md:block" />
            </button>

            <AnimatePresence>
              {profileOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.98 }}
                  className="absolute right-0 top-16 z-50 w-60 overflow-hidden rounded-3xl border border-white/10 bg-[#081225] shadow-2xl"
                >
                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      navigate("/profile");
                    }}
                    className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-slate-200 transition hover:bg-white/4"
                  >
                    <User size={16} />
                    Profile
                  </button>

                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      navigate("/saved-jobs");
                    }}
                    className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-slate-200 transition hover:bg-white/4"
                  >
                    <Briefcase size={16} />
                    Saved Jobs
                  </button>

                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      navigate("/applied-jobs");
                    }}
                    className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-slate-200 transition hover:bg-white/4"
                  >
                    <CheckCircle2 size={16} />
                    Applied Jobs
                  </button>

                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      navigate("/resume-builder");
                    }}
                    className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-slate-200 transition hover:bg-white/4"
                  >
                    <FileText size={16} />
                    Resume Builder
                  </button>

                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-red-400 transition hover:bg-red-950/40"
                  >
                    <LogOut size={16} />
                    Logout
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <div className="px-4 pb-4 md:px-6 lg:hidden">
        <div className="flex items-center gap-3 rounded-[20px] border border-white/10 bg-[#0a1530] px-4 py-3 text-slate-400">
          <Search className="h-5 w-5 shrink-0 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search jobs..."
            className="w-full bg-transparent text-white outline-none placeholder:text-slate-500"
          />
        </div>
      </div>
    </header>
  );
};

const StatCard = ({ label, value, valueClassName = "text-white" }) => {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/4 px-5 py-4">
      <p className="text-sm text-slate-400">{label}</p>
      <h3 className={`mt-1 text-2xl font-bold ${valueClassName}`}>{value}</h3>
    </div>
  );
};

const JobSeekerDashboard = () => {
  const navigate = useNavigate();
  const loadMoreRef = useRef(null);

  const [jobs, setJobs] = useState([]);
  const [displayJobs, setDisplayJobs] = useState([]);
  const [savedJobs, setSavedJobs] = useState([]);
  const [notifications, setNotifications] = useState([]);

  const [search, setSearch] = useState("");
  const [experience, setExperience] = useState(0);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);

  const [visibleCount, setVisibleCount] = useState(8);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  const [userLocation, setUserLocation] = useState({
    latitude: null,
    longitude: null,
    label: "",
  });

  const [filters, setFilters] = useState(initialFilters);

  const storedUser = getStoredUser();

  const token =
    localStorage.getItem("token") ||
    localStorage.getItem("jobseekerToken") ||
    localStorage.getItem("recruiterToken");

  const user = {
    fullName:
      storedUser?.fullName ||
      storedUser?.name ||
      localStorage.getItem("name") ||
      localStorage.getItem("userName") ||
      localStorage.getItem("jobSeekerName") ||
      "Job Seeker",
    profilePic:
      storedUser?.profilePic ||
      storedUser?.avatar ||
      localStorage.getItem("profilePic") ||
      DEFAULT_AVATAR,
    skills: Array.isArray(storedUser?.skills) ? storedUser.skills : [],
  };

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const res = await fetch(`${BASE_URL}/api/jobs`);
        if (!res.ok) {
          throw new Error("Failed to fetch jobs");
        }

        const data = await res.json();
        setJobs(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Failed to load jobs:", error);
        setJobs([]);
      }
    };

    fetchJobs();
  }, []);

  useEffect(() => {
    const fetchSavedJobs = async () => {
      if (!token) {
        setSavedJobs([]);
        return;
      }

      try {
        const res = await fetch(`${BASE_URL}/api/saved-jobs`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (res.status === 401) {
          setSavedJobs([]);
          return;
        }

        if (!res.ok) return;

        const data = await res.json();

        const ids = Array.isArray(data)
          ? data
              .map((item) => item?.jobId?._id || item?.jobId || item?._id)
              .filter(Boolean)
          : [];

        setSavedJobs(ids);
      } catch (error) {
        console.error("Failed to load saved jobs:", error);
        setSavedJobs([]);
      }
    };

    fetchSavedJobs();
  }, [token]);

  useEffect(() => {
    if (!notificationsEnabled) return;

    let intervalId;

    const fetchLatestJobs = async () => {
      try {
        const res = await fetch(`${BASE_URL}/api/jobs/latest`);

        if (!res.ok) {
          if (res.status >= 500) {
            setNotificationsEnabled(false);
          }
          return;
        }

        const data = await res.json();
        setNotifications(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Failed to load notifications:", error);
        setNotificationsEnabled(false);
      }
    };

    fetchLatestJobs();
    intervalId = setInterval(fetchLatestJobs, 20000);

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [notificationsEnabled]);

  useEffect(() => {
    const fetchProfileLocation = async () => {
      try {
        if (!token) return;

        const res = await fetch(`${BASE_URL}/api/profile/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!res.ok) {
          throw new Error("Failed to fetch profile");
        }

        const data = await res.json();
        const profile = data?.profile || data;

        const latitude =
          profile?.latitude ??
          profile?.locationCoordinates?.latitude ??
          profile?.lat ??
          null;

        const longitude =
          profile?.longitude ??
          profile?.locationCoordinates?.longitude ??
          profile?.lng ??
          null;

        const label =
          profile?.location ||
          profile?.city ||
          storedUser?.location ||
          storedUser?.city ||
          "";

        if (isValidCoordinate(latitude) && isValidCoordinate(longitude)) {
          const latNum = Number(latitude);
          const lngNum = Number(longitude);

          setUserLocation({
            latitude: latNum,
            longitude: lngNum,
            label,
          });

          const updatedStoredUser = {
            ...storedUser,
            location: label,
            latitude: latNum,
            longitude: lngNum,
            locationCoordinates: {
              latitude: latNum,
              longitude: lngNum,
            },
          };

          localStorage.setItem("user", JSON.stringify(updatedStoredUser));
          return;
        }

        if (!navigator.geolocation) return;

        navigator.geolocation.getCurrentPosition(
          (pos) => {
            setUserLocation({
              latitude: Number(pos.coords.latitude),
              longitude: Number(pos.coords.longitude),
              label: label || "Current Location",
            });
          },
          (error) => {
            console.error("Geolocation error:", error);
          }
        );
      } catch (error) {
        console.error("Profile location fetch error:", error);

        const profileLat =
          storedUser?.latitude ??
          storedUser?.lat ??
          storedUser?.locationCoordinates?.latitude ??
          storedUser?.locationCoordinates?.lat ??
          null;

        const profileLng =
          storedUser?.longitude ??
          storedUser?.lng ??
          storedUser?.locationCoordinates?.longitude ??
          storedUser?.locationCoordinates?.lng ??
          null;

        const profileLabel =
          storedUser?.location ||
          storedUser?.city ||
          storedUser?.address ||
          localStorage.getItem("location") ||
          "";

        if (isValidCoordinate(profileLat) && isValidCoordinate(profileLng)) {
          setUserLocation({
            latitude: Number(profileLat),
            longitude: Number(profileLng),
            label: profileLabel,
          });
          return;
        }

        if (!navigator.geolocation) return;

        navigator.geolocation.getCurrentPosition(
          (pos) => {
            setUserLocation({
              latitude: Number(pos.coords.latitude),
              longitude: Number(pos.coords.longitude),
              label: profileLabel || "Current Location",
            });
          },
          (geoError) => {
            console.error("Geolocation error:", geoError);
          }
        );
      }
    };

    fetchProfileLocation();
  }, [token]);

  const filteredJobs = useMemo(() => {
    let updatedJobs = [...jobs];

    if (search.trim()) {
      const q = search.trim().toLowerCase();

      updatedJobs = updatedJobs.filter((job) => {
        const title = job.title?.toLowerCase() || "";
        const companyName = (
          job.companyName ||
          job.consultancyName ||
          ""
        ).toLowerCase();
        const location = job.location?.toLowerCase() || "";
        const skills = Array.isArray(job.skills) ? job.skills : [];

        return (
          title.includes(q) ||
          companyName.includes(q) ||
          location.includes(q) ||
          skills.some((skill) => String(skill).toLowerCase().includes(q))
        );
      });
    }

    if (experience > 0) {
      updatedJobs = updatedJobs.filter((job) => {
        const minExp = toNumber(job.minExp, 0);
        const maxExp = toNumber(job.maxExp, 50);
        return minExp <= experience && maxExp >= experience;
      });
    }

    const departmentSelected = normalizeSelected(filters.department);
    if (departmentSelected.length > 0) {
      updatedJobs = updatedJobs.filter((job) =>
        matchesOneOf(job.department, departmentSelected)
      );
    }

    const locationSelected = normalizeSelected(filters.location);
    if (locationSelected.length > 0) {
      updatedJobs = updatedJobs.filter((job) =>
        matchesOneOf(job.location, locationSelected)
      );
    }

    const companyTypeSelected = normalizeSelected(filters.companyType);
    if (companyTypeSelected.length > 0) {
      updatedJobs = updatedJobs.filter((job) =>
        matchesOneOf(job.companyType, companyTypeSelected)
      );
    }

    const roleSelected = normalizeSelected(filters.roleCategory);
    if (roleSelected.length > 0) {
      updatedJobs = updatedJobs.filter((job) =>
        matchesOneOf(job.roleCategory, roleSelected)
      );
    }

    const educationSelected = normalizeSelected(filters.education);
    if (educationSelected.length > 0) {
      updatedJobs = updatedJobs.filter((job) =>
        matchesOneOf(job.education, educationSelected)
      );
    }

    const industrySelected = normalizeSelected(filters.industry);
    if (industrySelected.length > 0) {
      updatedJobs = updatedJobs.filter((job) =>
        matchesOneOf(job.industry, industrySelected)
      );
    }

    const workModeSelected = normalizeSelected(filters.workMode);
    if (workModeSelected.length > 0) {
      updatedJobs = updatedJobs.filter((job) =>
        matchesOneOf(job.workMode, workModeSelected)
      );
    }

    const salarySelected = normalizeSelected(filters.salary);
    if (salarySelected.length > 0) {
      updatedJobs = updatedJobs.filter((job) =>
        salarySelected.some((range) => isWithinSalaryRange(job, range))
      );
    }

    if (filters.distanceRange) {
      updatedJobs = updatedJobs.filter((job) =>
        isWithinDistanceRange(job, userLocation, filters.distanceRange)
      );
    }

    return updatedJobs;
  }, [jobs, search, experience, filters, userLocation]);

  useEffect(() => {
    setVisibleCount(8);
  }, [search, experience, filters]);

  useEffect(() => {
    setDisplayJobs(filteredJobs.slice(0, visibleCount));
  }, [filteredJobs, visibleCount]);

  useEffect(() => {
    const target = loadMoreRef.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const first = entries[0];
        if (first.isIntersecting && visibleCount < filteredJobs.length) {
          setVisibleCount((prev) => prev + 6);
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(target);

    return () => {
      observer.disconnect();
    };
  }, [visibleCount, filteredJobs.length]);

  const handleSaveJob = async (e, jobId) => {
    e.stopPropagation();

    if (!token) {
      alert("Please login first");
      navigate("/login");
      return;
    }

    try {
      const res = await fetch(`${BASE_URL}/api/saved-jobs/save`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ jobId }),
      });

      const contentType = res.headers.get("content-type") || "";

      if (!contentType.includes("application/json")) {
        throw new Error("Invalid response from server");
      }

      const data = await res.json();

      if (res.status === 401) {
        alert("Session expired. Please login again.");
        localStorage.removeItem("token");
        localStorage.removeItem("jobseekerToken");
        localStorage.removeItem("recruiterToken");
        localStorage.removeItem("user");
        navigate("/login");
        return;
      }

      if (!res.ok) {
        if (data.message === "Job already saved") {
          setSavedJobs((prev) =>
            prev.includes(jobId) ? prev : [...prev, jobId]
          );
          return;
        }
        throw new Error(data.message || "Failed to save job");
      }

      setSavedJobs((prev) => (prev.includes(jobId) ? prev : [...prev, jobId]));
    } catch (error) {
      alert(error.message || "Unable to save job");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("jobseekerToken");
    localStorage.removeItem("recruiterToken");
    localStorage.removeItem("user");
    localStorage.removeItem("role");
    localStorage.removeItem("userRole");
    localStorage.removeItem("accountType");
    navigate("/");
  };

  const getMatchScore = (jobSkills = []) => {
    const userSkills = Array.isArray(user.skills) ? user.skills : [];
    if (!userSkills.length || !jobSkills.length) return 0;

    const lowerUser = userSkills.map((s) => String(s).toLowerCase());
    const matched = jobSkills.filter((s) =>
      lowerUser.includes(String(s).toLowerCase())
    );

    return Math.round((matched.length / jobSkills.length) * 100);
  };

  const stats = useMemo(() => {
    const remoteJobs = filteredJobs.filter(
      (job) => String(job?.workMode || "").toLowerCase() === "remote"
    ).length;

    return {
      total: jobs.length,
      showing: filteredJobs.length,
      saved: savedJobs.length,
      remote: remoteJobs,
    };
  }, [jobs.length, filteredJobs, savedJobs.length]);

  const safeMapCenter = useMemo(() => {
    if (
      isValidCoordinate(userLocation.latitude) &&
      isValidCoordinate(userLocation.longitude)
    ) {
      return [Number(userLocation.latitude), Number(userLocation.longitude)];
    }
    return null;
  }, [userLocation.latitude, userLocation.longitude]);

  return (
    <div className="min-h-screen bg-dark-2 text-white">
      <DashboardHeader
        search={search}
        setSearch={setSearch}
        navigate={navigate}
        dashboardRoute="/jobseeker/dashboard"
        notifications={notifications}
        notificationsEnabled={notificationsEnabled}
        user={user}
        profileOpen={profileOpen}
        setProfileOpen={setProfileOpen}
        notificationOpen={notificationOpen}
        setNotificationOpen={setNotificationOpen}
        handleLogout={handleLogout}
      />

      <main className="mx-auto max-w-387.5 px-4 py-8 md:px-6 lg:px-10">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="mb-8 rounded-[30px] border border-white/10 bg-linear-to-r from-[#08142c] via-[#091631] to-[#07111f] p-6 shadow-[0_20px_60px_rgba(0,0,0,0.28)] md:p-8"
        >
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-1.5 text-sm font-medium text-cyan-300">
                <BriefcaseBusiness className="h-4 w-4" />
                Job Discovery Dashboard
              </div>

              <h2 className="text-3xl font-bold tracking-tight text-white md:text-4xl">
                Available Jobs
              </h2>

              <p className="mt-3 max-w-2xl text-slate-400">
                Discover jobs that match your skills, filter opportunities by
                industry and work mode, and save the roles you want to revisit.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard label="Total Jobs" value={stats.total} />
              <StatCard
                label="Showing"
                value={stats.showing}
                valueClassName="text-cyan-300"
              />
              <StatCard
                label="Saved Jobs"
                value={stats.saved}
                valueClassName="text-amber-300"
              />
              <StatCard
                label="Remote Jobs"
                value={stats.remote}
                valueClassName="text-emerald-300"
              />
            </div>
          </div>
        </motion.div>

        <div className="grid gap-6 xl:grid-cols-[320px_minmax(0,1fr)_300px]">
          <aside className="h-fit rounded-[30px] border border-white/10 bg-linear-to-b from-white/5 to-white/3 p-6 shadow-[0_18px_45px_rgba(0,0,0,0.25)] xl:sticky xl:top-28">
            <h2 className="mb-5 text-xl font-bold text-white">Filters</h2>

            <div className="mb-6">
              <p className="mb-2 text-sm font-medium text-slate-300">
                Experience: {experience} years
              </p>
              <input
                type="range"
                min="0"
                max="20"
                value={experience}
                onChange={(e) => setExperience(Number(e.target.value))}
                className="w-full accent-cyan-500"
              />
            </div>

            <DepartmentFilter filters={filters} setFilters={setFilters} />

            <LocationFilter
              filters={filters}
              setFilters={setFilters}
              userLocation={{
                label: userLocation.label,
                latitude: userLocation.latitude,
                longitude: userLocation.longitude,
              }}
            />

            <CompanyTypeFilter
              selected={filters.companyType}
              setSelected={(v) =>
                setFilters((prev) => ({ ...prev, companyType: v }))
              }
            />

            <RoleCategoryFilter
              selected={filters.roleCategory}
              setSelected={(v) =>
                setFilters((prev) => ({ ...prev, roleCategory: v }))
              }
            />

            <EducationFilter
              selected={filters.education}
              setSelected={(v) =>
                setFilters((prev) => ({ ...prev, education: v }))
              }
            />

            <IndustryFilter
              selected={filters.industry}
              setSelected={(v) =>
                setFilters((prev) => ({ ...prev, industry: v }))
              }
            />

            <SalaryFilter
              selected={filters.salary}
              setSelected={(v) =>
                setFilters((prev) => ({ ...prev, salary: v }))
              }
            />

            <WorkModeFilter
              selected={filters.workMode}
              setSelected={(v) =>
                setFilters((prev) => ({ ...prev, workMode: v }))
              }
            />

            {safeMapCenter && (
              <div className="mt-6">
                <p className="mb-3 text-sm font-medium text-slate-300">
                  Your Location
                </p>
                <div className="overflow-hidden rounded-2xl border border-white/10">
                  <MapContainer
                    key={`${safeMapCenter[0]}-${safeMapCenter[1]}`}
                    center={safeMapCenter}
                    zoom={13}
                    style={{ height: "220px", width: "100%" }}
                    scrollWheelZoom={false}
                  >
                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                    <Marker position={safeMapCenter}>
                      <Popup>{userLocation.label || "You are here"}</Popup>
                    </Marker>
                  </MapContainer>
                </div>
              </div>
            )}

            <div className="mt-6 rounded-2xl border border-white/10 bg-white/4 p-4">
              <p className="text-sm text-slate-400">Filtered Jobs</p>
              <p className="mt-1 text-2xl font-bold text-white">
                {filteredJobs.length}
              </p>
            </div>
          </aside>

          <section className="min-w-0">
            <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h1 className="text-3xl font-bold text-white">
                  Recommended Jobs
                </h1>
                <p className="mt-1 text-sm text-slate-400">
                  Showing {displayJobs.length} of {filteredJobs.length} jobs
                </p>
              </div>
            </div>

            <div className="space-y-5">
              {displayJobs.map((job, index) => {
                const saved = savedJobs.includes(job._id);
                const rating = job.companyRating ?? job.rating ?? 3.9;
                const reviews = job.reviewCount ?? job.reviews ?? 2338;
                const matchScore = getMatchScore(job.skills || []);

                return (
                  <motion.div
                    key={job._id}
                    onClick={() => navigate(`/find-job/${job._id}`)}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.04 }}
                    whileHover={{ y: -3 }}
                    className="cursor-pointer rounded-[28px] border border-white/10 bg-linear-to-b from-white/6 to-white/3 p-5 shadow-[0_18px_45px_rgba(0,0,0,0.28)] transition-all duration-300 hover:border-cyan-400/25"
                  >
                    <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                      <div className="min-w-0 flex-1">
                        <div className="mb-3 flex flex-wrap items-center gap-3">
                          <span className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-xs font-medium text-cyan-300">
                            {job.workMode || "Walk-in"}
                          </span>

                          {matchScore > 0 && (
                            <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-300">
                              {matchScore}% skill match
                            </span>
                          )}

                          <span className="text-xs text-slate-400">
                            {formatPostedDate(job.createdAt)}
                          </span>
                        </div>

                        <h2 className="line-clamp-1 text-2xl font-semibold leading-tight text-white md:text-[28px]">
                          {job.title || "Untitled Job"}
                        </h2>

                        <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-slate-300 md:text-base">
                          <span className="font-medium text-slate-100">
                            {job.companyName || job.consultancyName || "Company"}
                          </span>

                          <span className="inline-flex items-center gap-1 rounded-full bg-white/5 px-3 py-1 text-amber-300">
                            <Star size={15} fill="currentColor" />
                            <span>{rating}</span>
                          </span>

                          <span className="text-slate-400">
                            {reviews} Reviews
                          </span>
                        </div>

                        <div className="mt-5 flex flex-wrap items-center gap-4 text-sm text-slate-300 md:text-[15px]">
                          <span className="inline-flex items-center gap-2">
                            <CalendarDays
                              size={16}
                              className="text-slate-400"
                            />
                            {formatCardDate(job.createdAt)}
                          </span>

                          <span className="inline-flex items-center gap-2">
                            <IndianRupee
                              size={16}
                              className="text-slate-400"
                            />
                            {formatSalary(job.minSalary, job.maxSalary)}
                          </span>

                          <span className="inline-flex items-center gap-2">
                            <MapPin size={16} className="text-slate-400" />
                            {job.location || "Location not specified"}
                          </span>
                        </div>

                        <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
                          <span className="rounded-full bg-cyan-500/10 px-3 py-1 font-medium text-cyan-300">
                            {formatExperience(job.minExp, job.maxExp)}
                          </span>

                          <span className="rounded-full bg-violet-500/10 px-3 py-1 font-medium text-violet-300">
                            {job.department || "General"}
                          </span>

                          <span className="rounded-full bg-orange-500/10 px-3 py-1 font-medium text-orange-300">
                            {job.roleCategory || "Role"}
                          </span>
                        </div>

                        <div className="mt-5">
                          <p className="mb-2 text-sm font-semibold text-slate-200">
                            Required Skills
                          </p>

                          <div className="flex flex-wrap gap-2">
                            {Array.isArray(job.skills) && job.skills.length > 0 ? (
                              job.skills.slice(0, 8).map((skill, i) => (
                                <span
                                  key={i}
                                  className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300"
                                >
                                  {skill}
                                </span>
                              ))
                            ) : (
                              <span className="text-sm text-slate-500">
                                No skills listed
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-row items-center justify-between gap-4 lg:w-45 lg:flex-col lg:items-end">
                        <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-white p-2">
                          <img
                            src={getCompanyLogo(job)}
                            alt="Company Logo"
                            className="h-12 w-12 object-contain"
                            onError={(e) => {
                              e.currentTarget.src = DEFAULT_AVATAR;
                            }}
                          />
                        </div>

                        <div className="flex flex-wrap items-center gap-3 lg:flex-col lg:items-end">
                          <button
                            onClick={(e) => handleSaveJob(e, job._id)}
                            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition ${
                              saved
                                ? "border-cyan-400/30 bg-cyan-400/10 text-cyan-300"
                                : "border-white/10 bg-white/4 text-slate-300 hover:border-cyan-400/30 hover:text-cyan-300"
                            }`}
                          >
                            <Bookmark
                              size={16}
                              fill={saved ? "currentColor" : "none"}
                            />
                            {saved ? "Saved" : "Save"}
                          </button>

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(`/find-job/${job._id}`);
                            }}
                            className="inline-flex items-center gap-2 rounded-full bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300"
                          >
                            <Eye size={16} />
                            View
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}

              {displayJobs.length === 0 && (
                <div className="rounded-[30px] border border-white/10 bg-white/4 p-10 text-center">
                  <h3 className="text-xl font-semibold text-white">
                    No jobs found
                  </h3>
                  <p className="mt-2 text-sm text-slate-400">
                    Try changing filters or search keywords.
                  </p>
                </div>
              )}

              <div ref={loadMoreRef} className="h-8" />
            </div>
          </section>

          <aside className="h-fit rounded-[30px] border border-white/10 bg-linear-to-b from-white/5 to-white/3 p-6 shadow-[0_18px_45px_rgba(0,0,0,0.25)] xl:sticky xl:top-28">
            <div className="mb-5 flex items-center gap-2">
              <Bell size={18} className="text-slate-200" />
              <h2 className="text-lg font-semibold text-white">
                Latest Notifications
              </h2>
            </div>

            {notifications.length === 0 ? (
              <p className="text-sm text-slate-400">
                {!notificationsEnabled
                  ? "Notifications unavailable"
                  : "No new jobs"}
              </p>
            ) : (
              <div className="space-y-3">
                {notifications.map((job) => (
                  <button
                    key={job._id}
                    onClick={() => navigate(`/find-job/${job._id}`)}
                    className="block w-full rounded-2xl border border-white/10 bg-white/4 p-4 text-left transition hover:bg-white/6"
                  >
                    <p className="line-clamp-1 text-sm font-semibold text-white">
                      {job.title}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      {job.companyName || "Company"}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {formatPostedDate(job.createdAt)}
                    </p>
                  </button>
                ))}
              </div>
            )}

            <div className="mt-6 rounded-2xl border border-cyan-400/10 bg-cyan-400/4 p-5">
              <h3 className="text-lg font-bold text-white">Quick Tips</h3>
              <p className="mt-3 text-sm leading-7 text-slate-300">
                Use filters to narrow jobs by work mode, salary, industry, and
                education. Keep your profile and resume updated to improve your
                application success.
              </p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
};

export default JobSeekerDashboard;
