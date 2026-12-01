/* eslint-disable no-unused-vars */
import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  Star,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Users,
  BriefcaseBusiness,
  Layers3,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import { BASE_URL } from "../../utils/apiPaths";
const FALLBACK_LOGO =
  "https://cdn-icons-png.flaticon.com/512/3135/3135715.png";

const sectionReveal = {
  hidden: { opacity: 0, y: 45 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.8,
      ease: "easeOut",
      when: "beforeChildren",
      staggerChildren: 0.12,
    },
  },
};

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.08,
      duration: 0.6,
      ease: "easeOut",
    },
  }),
};

const slideLeft = {
  hidden: { opacity: 0, x: -40, y: 12 },
  visible: {
    opacity: 1,
    x: 0,
    y: 0,
    transition: {
      duration: 0.65,
      ease: "easeOut",
    },
  },
};

const slideRight = {
  hidden: { opacity: 0, x: 40, y: 12 },
  visible: {
    opacity: 1,
    x: 0,
    y: 0,
    transition: {
      duration: 0.65,
      ease: "easeOut",
    },
  },
};

const RegisteredCompanies = () => {
  const navigate = useNavigate();
  const companyScrollRef = useRef(null);
  const industryScrollRef = useRef(null);

  const [companies, setCompanies] = useState([]);
  const [industries, setIndustries] = useState([]);
  const [loadingCompanies, setLoadingCompanies] = useState(true);
  const [loadingIndustries, setLoadingIndustries] = useState(true);

  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        setLoadingCompanies(true);

        const res = await axios.get(`${BASE_URL}/api/recruiter/companies`);

        const data = Array.isArray(res.data)
          ? res.data
          : Array.isArray(res.data?.companies)
          ? res.data.companies
          : [];

        const formatted = data.map((company) => ({
          _id: company._id,
          companyName: company.companyName || "Unknown Company",
          logo: company.logo
            ? company.logo.startsWith("http")
              ? company.logo
              : `${BASE_URL}${company.logo}`
            : FALLBACK_LOGO,
          industry: company.industry || "Industry not specified",
          employeesRange: company.employeesRange || "N/A",
          rating: company.rating || 4.0,
          reviews: company.reviews || 0,
        }));

        setCompanies(formatted);
      } catch (error) {
        console.log("Error fetching companies:", error);
        setCompanies([]);
      } finally {
        setLoadingCompanies(false);
      }
    };

    const fetchIndustries = async () => {
      try {
        setLoadingIndustries(true);

        const res = await axios.get(`${BASE_URL}/api/recruiter/industries`);

        const data = Array.isArray(res.data)
          ? res.data
          : Array.isArray(res.data?.industries)
          ? res.data.industries
          : [];

        const formatted = data.map((item) => ({
          industry: item.industry || "Unknown Industry",
          count: item.count || 0,
        }));

        setIndustries(formatted);
      } catch (error) {
        console.log("Error fetching industries:", error);
        setIndustries([]);
      } finally {
        setLoadingIndustries(false);
      }
    };

    fetchCompanies();
    fetchIndustries();
  }, []);

  const scrollRow = (ref, direction = "right", amount = 340) => {
    if (!ref.current) return;
    ref.current.scrollBy({
      left: direction === "right" ? amount : -amount,
      behavior: "smooth",
    });
  };

  const showIndustriesSection = loadingIndustries || industries.length > 0;
  const showCompaniesSection = loadingCompanies || companies.length > 0;

  if (!showIndustriesSection && !showCompaniesSection) {
    return null;
  }

  return (
    <motion.section
      variants={sectionReveal}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.12 }}
      className="relative overflow-x-clip overflow-y-hidden bg-transparent py-20 md:py-24"
    >
      <style>
        {`
          .hide-scrollbar::-webkit-scrollbar {
            display: none;
          }
          .hide-scrollbar {
            -ms-overflow-style: none;
            scrollbar-width: none;
          }
        `}
      </style>

      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="absolute left-16 top-10 h-72 w-72 rounded-full bg-coral-500/10 blur-3xl"
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1, delay: 0.15, ease: "easeOut" }}
          className="absolute bottom-0 right-10 h-80 w-80 rounded-full bg-coral-500/10 blur-3xl"
        />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 md:px-6 lg:px-8">
        {showIndustriesSection && (
          <>
            <motion.div variants={fadeUp} className="mb-10 text-center">
              <div className="mb-3 inline-flex rounded-full border border-violet-400/20 bg-violet-500/10 px-4 py-1.5 text-sm font-medium text-violet-300">
                Registered industries
              </div>
              <h2 className="text-3xl font-bold text-white md:text-4xl">
                Explore companies by industry
              </h2>
              <p className="mx-auto mt-4 max-w-2xl text-slate-400">
                Click any industry card to view all registered companies in that
                industry.
              </p>
            </motion.div>

            <div className="relative mb-20">
              {!loadingIndustries && industries.length > 1 && (
                <motion.button
                  variants={slideLeft}
                  onClick={() => scrollRow(industryScrollRef, "left", 300)}
                  className="absolute left-0 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/10 bg-dark-2/90 text-white shadow-xl transition hover:border-violet-400/40 hover:text-violet-300 md:flex"
                >
                  <ChevronLeft size={20} />
                </motion.button>
              )}

              <div
                ref={industryScrollRef}
                className="hide-scrollbar flex w-full gap-5 overflow-x-auto scroll-smooth pb-2"
              >
                {loadingIndustries &&
                  Array.from({ length: 6 }).map((_, index) => (
                    <motion.div
                      key={index}
                      variants={fadeUp}
                      custom={index}
                      className="min-w-62.5 animate-pulse rounded-3xl border border-white/10 bg-white/4 p-5"
                    >
                      <div className="h-16 rounded-2xl bg-white/10" />
                      <div className="mt-4 h-12 rounded-xl bg-white/10" />
                    </motion.div>
                  ))}

                {!loadingIndustries &&
                  industries.map((item, index) => (
                    <motion.div
                      key={`${item.industry}-${index}`}
                      custom={index}
                      variants={fadeUp}
                      initial="hidden"
                      whileInView="visible"
                      viewport={{ once: true }}
                      whileHover={{ y: -6, scale: 1.01 }}
                      onClick={() =>
                        navigate(
                          `/industries/${encodeURIComponent(item.industry)}`
                        )
                      }
                      className="min-w-62.5 cursor-pointer rounded-3xl border border-white/10 bg-white/4 p-5 backdrop-blur-xl transition-all duration-300 hover:border-violet-400/30 hover:shadow-[0_18px_40px_rgba(0,0,0,0.28)]"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-violet-500/10 text-violet-300">
                          <Layers3 className="h-5 w-5" />
                        </div>

                        <span className="rounded-full border border-emerald-400/20 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
                          {item.count} companies
                        </span>
                      </div>

                      <h3 className="mt-4 wrap-break-word text-xl font-semibold text-white">
                        {item.industry}
                      </h3>

                      <p className="mt-2 wrap-break-word text-sm text-slate-400">
                        View all registered companies in {item.industry}.
                      </p>

                      <div className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-violet-300">
                        Explore industry
                        <ArrowRight className="h-4 w-4" />
                      </div>
                    </motion.div>
                  ))}
              </div>

              {!loadingIndustries && industries.length > 1 && (
                <motion.button
                  variants={slideRight}
                  onClick={() => scrollRow(industryScrollRef, "right", 300)}
                  className="absolute right-0 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/10 bg-dark-2/90 text-white shadow-xl transition hover:border-violet-400/40 hover:text-violet-300 md:flex"
                >
                  <ChevronRight size={20} />
                </motion.button>
              )}
            </div>

            {!loadingIndustries && industries.length > 0 && (
              <motion.div
                variants={fadeUp}
                className="mb-20 text-center"
              >
                <button
                  onClick={() => navigate("/industries")}
                  className="rounded-full border border-violet-400/30 bg-violet-500/10 px-8 py-3 font-medium text-violet-300 transition hover:bg-violet-500/20"
                >
                  View all industries
                </button>
              </motion.div>
            )}
          </>
        )}

        {showCompaniesSection && (
          <>
            <motion.div variants={fadeUp} className="mb-10 text-center">
              <div className="mb-3 inline-flex rounded-full border border-coral-400/20 bg-coral-500/10 px-4 py-1.5 text-sm font-medium text-coral-300">
                Verified employers
              </div>
              <h2 className="text-3xl font-bold text-white md:text-4xl">
                Registered companies actively hiring
              </h2>
              <p className="mx-auto mt-4 max-w-2xl text-slate-400">
                These companies are coming directly from your recruiter
                database.
              </p>
            </motion.div>

            <div className="relative">
              {!loadingCompanies && companies.length > 1 && (
                <motion.button
                  variants={slideLeft}
                  onClick={() => scrollRow(companyScrollRef, "left", 320)}
                  className="absolute left-0 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/10 bg-dark-2/90 text-white shadow-xl transition hover:border-coral-400/40 hover:text-coral-300 md:flex"
                >
                  <ChevronLeft size={20} />
                </motion.button>
              )}

              <div
                ref={companyScrollRef}
                className="hide-scrollbar flex w-full gap-6 overflow-x-auto scroll-smooth pb-2"
              >
                {loadingCompanies &&
                  Array.from({ length: 4 }).map((_, index) => (
                    <motion.div
                      key={index}
                      variants={fadeUp}
                      custom={index}
                      className="min-w-70 animate-pulse rounded-3xl border border-white/10 bg-white/4 p-5 backdrop-blur-xl"
                    >
                      <div className="mb-5 h-28 rounded-3xl bg-white/10" />
                      <div className="h-20 rounded-2xl bg-white/10" />
                      <div className="mt-5 h-12 rounded-xl bg-white/10" />
                      <div className="mt-6 h-10 rounded-xl bg-white/10" />
                    </motion.div>
                  ))}

                {!loadingCompanies &&
                  companies.map((company, index) => (
                    <motion.div
                      key={company._id || index}
                      custom={index}
                      variants={fadeUp}
                      initial="hidden"
                      whileInView="visible"
                      viewport={{ once: true }}
                      whileHover={{ y: -8, scale: 1.01 }}
                      className="min-w-70 rounded-3xl border border-white/10 bg-white/4 p-5 backdrop-blur-xl transition-all duration-300 hover:border-coral-400/30 hover:shadow-[0_18px_45px_rgba(0,0,0,0.35)]"
                    >
                      <div className="mb-5 flex h-28 items-center justify-center rounded-3xl bg-white p-4 text-slate-900">
                        <div className="text-center">
                          <img
                            src={company.logo}
                            alt={company.companyName}
                            onError={(e) => {
                              e.currentTarget.src = FALLBACK_LOGO;
                            }}
                            className="mx-auto mb-3 h-14 w-14 rounded-2xl object-contain"
                          />
                          <p className="line-clamp-1 text-xl font-bold">
                            {company.companyName}
                          </p>
                        </div>
                      </div>

                      <div className="rounded-2xl bg-white/5 p-4 text-center">
                        <h3 className="line-clamp-1 text-xl font-semibold text-white">
                          {company.companyName}
                        </h3>

                        <div className="mt-2 flex items-center justify-center gap-2 text-sm text-slate-300">
                          <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                          <span>{company.rating}</span>
                          <span className="text-slate-500">
                            {company.reviews} reviews
                          </span>
                        </div>
                      </div>

                      <div className="mt-5 space-y-3">
                        <div className="flex items-center gap-2 text-sm text-slate-400">
                          <BriefcaseBusiness
                            size={16}
                            className="shrink-0 text-coral-300"
                          />
                          <span className="wrap-break-word">{company.industry}</span>
                        </div>

                        <div className="flex items-center gap-2 text-sm text-slate-400">
                          <Users size={16} className="shrink-0 text-teal-300" />
                          <span className="wrap-break-word">
                            {company.employeesRange} employees
                          </span>
                        </div>
                      </div>

                      <p className="mt-4 min-h-12 wrap-break-word text-sm leading-6 text-slate-400">
                        Explore opportunities from {company.companyName} in{" "}
                        {company.industry}.
                      </p>

                      <div className="mt-6 flex items-center justify-between gap-3">
                        <span className="rounded-full border border-coral-400/20 bg-coral-500/10 px-3 py-2 text-xs font-medium text-coral-300">
                          Hiring Now
                        </span>

                        <button
                          onClick={() =>
                            navigate(
                              `/find-jobs?company=${encodeURIComponent(
                                company.companyName
                              )}`
                            )
                          }
                          className="inline-flex shrink-0 items-center gap-2 rounded-full bg-coral-600 px-5 py-3 text-sm font-medium text-white transition hover:bg-coral-700"
                        >
                          View jobs
                          <ArrowRight className="h-4 w-4" />
                        </button>
                      </div>
                    </motion.div>
                  ))}
              </div>

              {!loadingCompanies && companies.length > 1 && (
                <motion.button
                  variants={slideRight}
                  onClick={() => scrollRow(companyScrollRef, "right", 320)}
                  className="absolute right-0 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/10 bg-dark-2/90 text-white shadow-xl transition hover:border-coral-400/40 hover:text-coral-300 md:flex"
                >
                  <ChevronRight size={20} />
                </motion.button>
              )}
            </div>

            {!loadingCompanies && companies.length > 0 && (
              <motion.div
                variants={fadeUp}
                className="mt-10 text-center"
              >
                <button
                  onClick={() => navigate("/companies")}
                  className="rounded-full border border-coral-400/30 bg-coral-500/10 px-8 py-3 font-medium text-coral-300 transition hover:bg-coral-500/20"
                >
                  View all companies
                </button>
              </motion.div>
            )}
          </>
        )}
      </div>
    </motion.section>
  );
};

export default RegisteredCompanies;
