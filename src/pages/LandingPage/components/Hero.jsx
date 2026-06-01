/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable no-unused-vars */
import {
  Search,
  MapPin,
  BriefcaseBusiness,
  ArrowRight,
  Monitor,
  Building2,
  GraduationCap,
  BarChart3,
  Landmark,
  Rocket,
  Code2,
  Briefcase,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import axios from "axios";

const API_BASE =
  import.meta.env.VITE_API_BASE_URL?.trim() || "http://localhost:5000";

const quickFilters = [
  { label: "Remote", icon: Monitor, query: "workMode=Remote" },
  { label: "MNC", icon: Building2, query: "companyType=MNC" },
  { label: "Engineering", icon: Code2, query: "category=Engineering" },
  { label: "Fortune 500", icon: Briefcase, query: "featured=true" },
  { label: "Software", icon: Code2, query: "category=Software Development" },
  { label: "Banking", icon: Landmark, query: "category=Finance" },
  { label: "Fresher", icon: GraduationCap, query: "experience=0" },
  { label: "Sales", icon: BriefcaseBusiness, query: "category=Sales" },
  { label: "Data Science", icon: BarChart3, query: "category=Data Science" },
  { label: "Internship", icon: GraduationCap, query: "jobType=Internship" },
  { label: "Startup", icon: Rocket, query: "companyType=Startup" },
];

const dailySearchPool = [
  { keyword: "React Developer", location: "Chennai", experience: "2" },
  { keyword: "Node.js Developer", location: "Bangalore", experience: "3" },
  { keyword: "UI UX Designer", location: "Hyderabad", experience: "1" },
  { keyword: "Java Developer", location: "Coimbatore", experience: "2" },
  { keyword: "Python Developer", location: "Madurai", experience: "1" },
  { keyword: "Data Analyst", location: "Chennai", experience: "0" },
  { keyword: "HR Executive", location: "Trichy", experience: "1" },
  { keyword: "Software Tester", location: "Salem", experience: "2" },
  { keyword: "Digital Marketing", location: "Erode", experience: "1" },
  { keyword: "Banking Jobs", location: "Madurai", experience: "" },
  { keyword: "Fresher Jobs", location: "Tamil Nadu", experience: "0" },
  { keyword: "Remote React Jobs", location: "Remote", experience: "2" },
  { keyword: "Internship", location: "Chennai", experience: "0" },
  { keyword: "MERN Stack", location: "Bangalore", experience: "2" },
  { keyword: "Accountant", location: "Virudhunagar", experience: "1" },
  { keyword: "Customer Support", location: "Chennai", experience: "0" },
  { keyword: "Frontend Developer", location: "Madurai", experience: "2" },
  { keyword: "Backend Developer", location: "Coimbatore", experience: "3" },
  { keyword: "DevOps Engineer", location: "Hyderabad", experience: "4" },
  { keyword: "Full Stack Developer", location: "Bangalore", experience: "2" },
];

const containerVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.8,
      ease: "easeOut",
      staggerChildren: 0.12,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 22 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.65, ease: "easeOut" },
  },
};

const filterContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.25,
    },
  },
};

const filterItem = {
  hidden: { opacity: 0, y: 18, scale: 0.96 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.45, ease: "easeOut" },
  },
};

const DAILY_STORAGE_KEY = "heroDailySearches";

const getTodayKey = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = `${now.getMonth() + 1}`.padStart(2, "0");
  const day = `${now.getDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const formatSearchChip = (item) => {
  const parts = [
    item.keyword,
    item.location,
    item.experience !== "" && item.experience !== undefined
      ? item.experience === "0"
        ? "Fresher"
        : `${item.experience} yrs`
      : "",
  ].filter(Boolean);

  return parts.join(", ");
};

const shuffleArray = (array = []) => {
  const copied = [...array];
  for (let i = copied.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copied[i], copied[j]] = [copied[j], copied[i]];
  }
  return copied;
};

const createDailySearches = () => {
  const today = getTodayKey();
  const items = shuffleArray(dailySearchPool).slice(0, 5);
  const payload = { date: today, items };
  localStorage.setItem(DAILY_STORAGE_KEY, JSON.stringify(payload));
  return payload;
};

const getDailySearches = () => {
  const today = getTodayKey();

  try {
    const saved = localStorage.getItem(DAILY_STORAGE_KEY);
    const parsed = saved ? JSON.parse(saved) : null;

    if (parsed?.date === today && Array.isArray(parsed?.items)) {
      return parsed;
    }

    localStorage.removeItem(DAILY_STORAGE_KEY);
    return createDailySearches();
  } catch (error) {
    localStorage.removeItem(DAILY_STORAGE_KEY);
    return createDailySearches();
  }
};

const Hero = () => {
  const navigate = useNavigate();

  const [skillQuery, setSkillQuery] = useState("");
  const [skillSuggestions, setSkillSuggestions] = useState([]);
  const [locationQuery, setLocationQuery] = useState("");
  const [locationSuggestions, setLocationSuggestions] = useState([]);
  const [experience, setExperience] = useState("");
  const [dailySearches, setDailySearches] = useState([]);

  useEffect(() => {
    const dailyData = getDailySearches();
    setDailySearches(dailyData.items);
  }, []);

  useEffect(() => {
    const checkDateChange = () => {
      const dailyData = getDailySearches();
      setDailySearches(dailyData.items);
    };

    const interval = setInterval(checkDateChange, 60000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (skillQuery.trim().length < 2) {
      setSkillSuggestions([]);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const [skillsRes, companyRes] = await Promise.all([
          axios.get(
            `${API_BASE}/api/search/suggest?q=${encodeURIComponent(
              skillQuery
            )}&type=skills`
          ),
          axios.get(
            `${API_BASE}/api/search/suggest?q=${encodeURIComponent(
              skillQuery
            )}&type=companies`
          ),
        ]);

        const merged = [
          ...(Array.isArray(skillsRes.data) ? skillsRes.data : []),
          ...(Array.isArray(companyRes.data) ? companyRes.data : []),
        ];

        const unique = [...new Set(merged)];
        setSkillSuggestions(unique.slice(0, 8));
      } catch (error) {
        console.log(error);
        setSkillSuggestions([]);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [skillQuery]);

  useEffect(() => {
    if (locationQuery.trim().length < 2) {
      setLocationSuggestions([]);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const res = await axios.get(
          `${API_BASE}/api/search/suggest?q=${encodeURIComponent(
            locationQuery
          )}&type=location`
        );

        setLocationSuggestions(
          Array.isArray(res.data) ? res.data.slice(0, 8) : []
        );
      } catch (error) {
        console.log(error);
        setLocationSuggestions([]);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [locationQuery]);

  const handleSearch = (
    keywordValue = skillQuery,
    locationValue = locationQuery,
    experienceValue = experience
  ) => {
    navigate(
      `/find-jobs?keyword=${encodeURIComponent(
        keywordValue || ""
      )}&location=${encodeURIComponent(
        locationValue || ""
      )}&experience=${encodeURIComponent(experienceValue || "")}`
    );
  };

  const applyDailySearch = (item) => {
    setSkillQuery(item.keyword || "");
    setLocationQuery(item.location || "");
    setExperience(item.experience || "");
    setSkillSuggestions([]);
    setLocationSuggestions([]);
    handleSearch(item.keyword || "", item.location || "", item.experience || "");
  };

  const todayLabel = useMemo(() => {
    const today = new Date();
    return today.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }, [dailySearches]);

  return (
    <motion.section
      className="relative overflow-x-clip overflow-y-visible bg-dark-2/85 pb-16 pt-32"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(56,189,248,0.18),transparent_35%),radial-gradient(circle_at_bottom_right,rgba(14,165,233,0.12),transparent_30%)]" />

      <div className="relative z-10 w-full px-4 mx-auto max-w-7xl sm:px-6">
        <motion.div
          className="w-full max-w-5xl mx-auto text-center"
          variants={containerVariants}
        >
          <motion.div
            variants={itemVariants}
            className="mb-5 inline-flex max-w-full items-center gap-2 rounded-full border border-cyan-300/25 bg-white/10 px-4 py-1.5 text-sm font-medium text-cyan-100 backdrop-blur-md"
            whileHover={{ scale: 1.04, y: -2 }}
            transition={{ duration: 0.25 }}
          >
            <BriefcaseBusiness size={16} />
            <span className="truncate">Smart hiring starts here</span>
          </motion.div>

          <motion.h1
            variants={itemVariants}
            className="mb-5 text-4xl font-bold leading-tight text-white wrap-break-word md:text-6xl"
          >
            Find Your Dream Job or
            <motion.span
              className="block mt-2 text-transparent bg-linear-to-r from-cyan-300 via-sky-300 to-blue-200 bg-clip-text"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.45, duration: 0.7 }}
            >
              Perfect Hire
            </motion.span>
          </motion.h1>

          <motion.p
            variants={itemVariants}
            className="max-w-3xl mx-auto mb-10 text-lg leading-8 wrap-break-word text-slate-200 md:text-xl"
          >
            Discover meaningful opportunities, connect with top companies, and
            build your next career move with a fast, elegant, and modern job
            platform.
          </motion.p>

          <motion.div
            variants={itemVariants}
            whileHover={{ y: -4 }}
            transition={{ duration: 0.3 }}
            className="relative mx-auto mb-6 w-full max-w-6xl overflow-visible rounded-[30px] border border-white/15 bg-white/10 p-4 shadow-[0_20px_60px_rgba(0,0,0,0.25)] backdrop-blur-2xl"
          >
            <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1.2fr_0.8fr_0.8fr_auto]">
              <motion.div
                whileHover={{
                  scale: 1.01,
                  borderColor: "rgba(255,255,255,0.22)",
                }}
                transition={{ duration: 0.25 }}
                className="relative flex items-center min-w-0 gap-3 px-4 py-4 border rounded-2xl border-white/10 bg-white/10"
              >
                <Search className="w-5 h-5 shrink-0 text-slate-300" />
                <input
                  type="text"
                  placeholder="Enter skills / designations / companies"
                  value={skillQuery}
                  onChange={(e) => setSkillQuery(e.target.value)}
                  className="w-full min-w-0 text-white bg-transparent outline-none placeholder:text-slate-300"
                />

                {skillSuggestions.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.2 }}
                    className="absolute left-0 right-0 z-50 mt-2 overflow-y-auto text-left border shadow-2xl top-full max-h-60 rounded-2xl border-white/10 bg-[#0f172a]"
                  >
                    {skillSuggestions.map((item, index) => (
                      <motion.div
                        key={`${item}-${index}`}
                        onClick={() => {
                          setSkillQuery(item);
                          setSkillSuggestions([]);
                        }}
                        whileHover={{
                          x: 6,
                          backgroundColor: "rgba(255,255,255,0.05)",
                        }}
                        className="px-4 py-3 wrap-break-word transition cursor-pointer text-slate-200"
                      >
                        {item}
                      </motion.div>
                    ))}
                  </motion.div>
                )}
              </motion.div>

              <motion.div
                whileHover={{
                  scale: 1.01,
                  borderColor: "rgba(255,255,255,0.22)",
                }}
                transition={{ duration: 0.25 }}
                className="min-w-0 px-4 py-4 border rounded-2xl border-white/10 bg-white/10"
              >
                <select
                  value={experience}
                  onChange={(e) => setExperience(e.target.value)}
                  className="w-full min-w-0 text-white bg-transparent outline-none"
                >
                  <option value="" className="text-black">
                    Select experience
                  </option>
                  <option value="0" className="text-black">
                    Fresher
                  </option>
                  {Array.from({ length: 30 }, (_, i) => i + 1).map((year) => (
                    <option key={year} value={year} className="text-black">
                      {year} year{year > 1 ? "s" : ""}
                    </option>
                  ))}
                </select>
              </motion.div>

              <motion.div
                whileHover={{
                  scale: 1.01,
                  borderColor: "rgba(255,255,255,0.22)",
                }}
                transition={{ duration: 0.25 }}
                className="relative flex items-center min-w-0 gap-3 px-4 py-4 border rounded-2xl border-white/10 bg-white/10"
              >
                <MapPin className="w-5 h-5 shrink-0 text-slate-300" />
                <input
                  type="text"
                  placeholder="Enter location"
                  value={locationQuery}
                  onChange={(e) => setLocationQuery(e.target.value)}
                  className="w-full min-w-0 text-white bg-transparent outline-none placeholder:text-slate-300"
                />

                {locationSuggestions.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.2 }}
                    className="absolute left-0 right-0 z-50 mt-2 overflow-y-auto text-left border shadow-2xl top-full max-h-60 rounded-2xl border-white/10 bg-[#0f172a]"
                  >
                    {locationSuggestions.map((item, index) => (
                      <motion.div
                        key={`${item}-${index}`}
                        onClick={() => {
                          setLocationQuery(item);
                          setLocationSuggestions([]);
                        }}
                        whileHover={{
                          x: 6,
                          backgroundColor: "rgba(255,255,255,0.05)",
                        }}
                        className="px-4 py-3 wrap-break-word transition cursor-pointer text-slate-200"
                      >
                        {item}
                      </motion.div>
                    ))}
                  </motion.div>
                )}
              </motion.div>

              <motion.button
                className="inline-flex min-w-0 items-center justify-center gap-2 rounded-2xl bg-linear-to-r from-cyan-400 via-sky-400 to-blue-400 px-8 py-4 font-semibold text-slate-950 shadow-[0_10px_25px_rgba(56,189,248,0.35)] transition hover:opacity-95"
                onClick={() => handleSearch()}
                whileHover={{
                  scale: 1.05,
                  y: -2,
                  boxShadow: "0 18px 35px rgba(56,189,248,0.35)",
                }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: "spring", stiffness: 260, damping: 18 }}
              >
                Search
                <motion.span
                  animate={{ x: [0, 4, 0] }}
                  transition={{
                    duration: 1.4,
                    repeat: Infinity,
                    repeatDelay: 1.2,
                  }}
                >
                  <ArrowRight size={18} />
                </motion.span>
              </motion.button>
            </div>
          </motion.div>

          {dailySearches.length > 0 && (
            <motion.div
              variants={filterContainer}
              initial="hidden"
              animate="visible"
              className="mb-8"
            >
              <motion.div
                variants={itemVariants}
                className="mb-3 text-sm font-medium text-cyan-200"
              >
                Today&apos;s search details • {todayLabel}
              </motion.div>

              <div className="flex flex-wrap items-center justify-center gap-3">
                {dailySearches.map((item, index) => (
                  <motion.button
                    key={`${item.keyword}-${item.location}-${index}`}
                    variants={filterItem}
                    whileHover={{ scale: 1.05, y: -2 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => applyDailySearch(item)}
                    className="max-w-full px-4 py-2 text-sm transition border rounded-full border-cyan-400/20 bg-cyan-400/10 text-slate-100 backdrop-blur-md hover:bg-cyan-400/15"
                  >
                    <span className="block max-w-full truncate">
                      {formatSearchChip(item)}
                    </span>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}

          <motion.div
            variants={filterContainer}
            initial="hidden"
            animate="visible"
            className="grid w-full max-w-6xl grid-cols-2 gap-4 mx-auto sm:grid-cols-3 lg:grid-cols-6"
          >
            {quickFilters.map((item, index) => {
              const Icon = item.icon;
              return (
                <motion.button
                  key={index}
                  variants={filterItem}
                  whileHover={{
                    scale: 1.04,
                    y: -4,
                    backgroundColor: "rgba(255,255,255,0.14)",
                  }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => navigate(`/find-jobs?${item.query}`)}
                  className="flex items-center min-w-0 gap-3 px-4 py-4 text-left transition border shadow-sm group rounded-2xl border-white/10 bg-white/10 backdrop-blur-md hover:bg-white/15"
                >
                  <motion.div
                    className="flex items-center justify-center h-11 w-11 shrink-0 rounded-2xl bg-cyan-400/15 text-cyan-200"
                    whileHover={{ rotate: 4, scale: 1.08 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Icon className="w-5 h-5" />
                  </motion.div>
                  <span className="min-w-0 text-sm font-medium text-white wrap-break-word">
                    {item.label}
                  </span>
                </motion.button>
              );
            })}
          </motion.div>
        </motion.div>
      </div>
    </motion.section>
  );
};

export default Hero;