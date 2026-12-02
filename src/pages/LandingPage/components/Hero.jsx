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

import { BASE_URL } from "../../utils/apiPaths";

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
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.45,
      ease: "easeOut",
      staggerChildren: 0.07,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.32, ease: "easeOut" },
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
            `${BASE_URL}/api/search/suggest?q=${encodeURIComponent(
              skillQuery
            )}&type=skills`
          ),
          axios.get(
            `${BASE_URL}/api/search/suggest?q=${encodeURIComponent(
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
          `${BASE_URL}/api/search/suggest?q=${encodeURIComponent(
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
      className="relative isolate overflow-x-clip overflow-y-visible bg-canvas pb-16"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <div className="landing-feature relative overflow-hidden border-b border-line/60 pt-24 pb-10 sm:pt-28 lg:pb-14">
        <div className="relative mx-auto grid min-h-[34rem] max-w-7xl items-center px-6 sm:px-10 lg:grid-cols-[0.9fr_1.1fr] lg:px-14">
          <motion.div variants={itemVariants} className="relative z-10 pt-10 lg:py-14">
            <h1 className="max-w-xl text-[clamp(3.4rem,7vw,6.75rem)] font-black leading-[0.93] tracking-[-0.07em]">
              Find your<br /><span className="text-accent">next role.</span>
            </h1>
            <p className="mt-7 max-w-xs text-base leading-relaxed text-[#b7b3bc]">
              Search open roles by skill, experience, and location. Connect with companies that are hiring.
            </p>
            <a
              href="#job-search"
              className="hero-primary group mt-6 inline-flex items-center gap-3 rounded-full px-6 py-3 font-semibold"
            >
              <span className="inline-grid size-7 place-items-center rounded-full bg-black/20 text-white">
                <BriefcaseBusiness size={15} aria-hidden="true" />
              </span>
              Explore jobs <ArrowRight size={17} className="transition-transform group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0" />
            </a>
          </motion.div>
          <div className="hero-orbit" aria-hidden="true">
            <span className="hero-orbit-ring" />
            <span className="hero-orbit-ring" />
            <span className="hero-orbit-ring" />
            <span className="hero-orbit-emblem">
              <BriefcaseBusiness className="size-[48%]" strokeWidth={1.4} />
            </span>
          </div>
        </div>
      </div>

      <div id="job-search" className="relative z-10 mx-auto w-full max-w-7xl scroll-mt-24 px-4 pt-8 sm:px-6">
        <motion.div
          className="mx-auto w-full max-w-6xl"
          variants={containerVariants}
        >
          <motion.div
            variants={itemVariants}
            className="glasswork-search relative mx-auto mb-6 w-full max-w-6xl overflow-visible rounded-3xl border border-line bg-panel p-2.5 shadow-lg shadow-black/5"
          >
            <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1.2fr_0.8fr_0.8fr_auto]">
              <motion.div
                whileHover={{
                  scale: 1.01,
                  borderColor: "rgba(23,25,28,0.32)",
                }}
                transition={{ duration: 0.25 }}
                className="relative flex items-center min-w-0 gap-3 px-4 py-4 border rounded-2xl border-line bg-panel"
              >
                <Search className="w-5 h-5 shrink-0 text-fg" />
                <input
                  type="text"
                  aria-label="Skills, job titles, or companies"
                  placeholder="Skills, job titles, or companies"
                  value={skillQuery}
                  onChange={(e) => setSkillQuery(e.target.value)}
                  className="w-full min-w-0 text-fg bg-transparent outline-none placeholder:text-fg"
                />

                {skillSuggestions.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.2 }}
                    className="absolute left-0 right-0 z-50 mt-2 overflow-y-auto text-left border shadow-2xl top-full max-h-60 rounded-2xl border-dark/15 bg-panel"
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
                          backgroundColor: "rgba(23,25,28,0.06)",
                        }}
                        className="px-4 py-3 wrap-break-word transition cursor-pointer text-fg"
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
                  borderColor: "rgba(23,25,28,0.32)",
                }}
                transition={{ duration: 0.25 }}
                className="min-w-0 px-4 py-4 border rounded-2xl border-line bg-panel"
              >
                <select
                  aria-label="Experience"
                  value={experience}
                  onChange={(e) => setExperience(e.target.value)}
                  className="w-full min-w-0 text-fg bg-transparent outline-none"
                >
                  <option value="" className="text-fg">
                    Select experience
                  </option>
                  <option value="0" className="text-fg">
                    Fresher
                  </option>
                  {Array.from({ length: 30 }, (_, i) => i + 1).map((year) => (
                    <option key={year} value={year} className="text-fg">
                      {year} year{year > 1 ? "s" : ""}
                    </option>
                  ))}
                </select>
              </motion.div>

              <motion.div
                whileHover={{
                  scale: 1.01,
                  borderColor: "rgba(23,25,28,0.32)",
                }}
                transition={{ duration: 0.25 }}
                className="relative flex items-center min-w-0 gap-3 px-4 py-4 border rounded-2xl border-line bg-panel"
              >
                <MapPin className="w-5 h-5 shrink-0 text-fg" />
                <input
                  type="text"
                  aria-label="Location"
                  placeholder="Location"
                  value={locationQuery}
                  onChange={(e) => setLocationQuery(e.target.value)}
                  className="w-full min-w-0 text-fg bg-transparent outline-none placeholder:text-fg"
                />

                {locationSuggestions.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.2 }}
                    className="absolute left-0 right-0 z-50 mt-2 overflow-y-auto text-left border shadow-2xl top-full max-h-60 rounded-2xl border-dark/15 bg-panel"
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
                          backgroundColor: "rgba(23,25,28,0.06)",
                        }}
                        className="px-4 py-3 wrap-break-word transition cursor-pointer text-fg"
                      >
                        {item}
                      </motion.div>
                    ))}
                  </motion.div>
                )}
              </motion.div>

              <motion.button
                className="inline-flex min-w-0 items-center justify-center gap-2 group rounded-full bg-action px-8 py-4 font-semibold text-action-foreground transition-colors hover:bg-action-hover"
                onClick={() => handleSearch()}
                whileHover={{
                  y: -1,
                }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: "spring", stiffness: 260, damping: 18 }}
              >
                Search
                <ArrowRight size={18} className="transition-transform group-hover:translate-x-0.5 motion-reduce:transform-none" />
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
                className="mb-3 text-sm font-semibold text-fg"
              >
                Today&apos;s search details • {todayLabel}
              </motion.div>

              <div className="flex flex-wrap items-center gap-3">
                {dailySearches.map((item, index) => (
                  <motion.button
                    key={`${item.keyword}-${item.location}-${index}`}
                    variants={filterItem}
                    whileHover={{ scale: 1.05, y: -2 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => applyDailySearch(item)}
                    className="max-w-full px-4 py-2 text-sm transition border rounded-full border-line bg-panel text-fg hover:border-brand-500/60"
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
                    backgroundColor: "#eee8dc",
                  }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => navigate(`/find-jobs?${item.query}`)}
                  className="flex items-center min-w-0 gap-3 px-4 py-4 text-left transition border shadow-sm group rounded-2xl border-line bg-panel hover:border-brand-500/60"
                >
                  <motion.div
                    className="flex items-center justify-center h-11 w-11 shrink-0 rounded-2xl bg-brand-50 text-accent"
                    whileHover={{ rotate: 4, scale: 1.08 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Icon className="w-5 h-5" />
                  </motion.div>
                  <span className="min-w-0 text-sm font-semibold text-fg wrap-break-word">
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
