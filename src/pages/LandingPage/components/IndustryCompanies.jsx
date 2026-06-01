/* eslint-disable no-unused-vars */
import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  BriefcaseBusiness,
  Star,
  Users,
  Building2,
} from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";

const API = "http://localhost:5000";
const FALLBACK_LOGO =
  "https://cdn-icons-png.flaticon.com/512/3135/3135715.png";

const fadeUp = {
  hidden: { opacity: 0, y: 22 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.06,
      duration: 0.45,
      ease: "easeOut",
    },
  }),
};

const IndustryCompanies = () => {
  const navigate = useNavigate();
  const { industryName } = useParams();

  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);

  const decodedIndustry = useMemo(
    () => decodeURIComponent(industryName || "").trim(),
    [industryName]
  );

  useEffect(() => {
    const fetchCompanies = async () => {
      if (!decodedIndustry) {
        setCompanies([]);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);

        const res = await axios.get(
          `${API}/api/recruiter/industry-companies`,
          {
            params: {
              industry: decodedIndustry,
            },
          }
        );

        const rawCompanies = Array.isArray(res.data)
          ? res.data
          : Array.isArray(res.data?.companies)
          ? res.data.companies
          : Array.isArray(res.data?.data)
          ? res.data.data
          : [];

        const formatted = rawCompanies.map((company) => ({
          _id: company._id || company.id || Math.random().toString(36),
          companyName: company.companyName || "Unknown Company",
          logo: company.logo
            ? company.logo.startsWith("http")
              ? company.logo
              : `${API}${company.logo}`
            : FALLBACK_LOGO,
          industry: company.industry || decodedIndustry || "Industry not specified",
          employeesRange: company.employeesRange || "N/A",
          rating: Number(company.rating) || 4.0,
          reviews: Number(company.reviews) || 0,
          companyAddress:
            company.companyAddress ||
            company.address ||
            "Address not available",
          email: company.email || "Not available",
        }));

        setCompanies(formatted);
      } catch (error) {
        console.log("Error fetching industry companies:", error);
        setCompanies([]);
      } finally {
        setLoading(false);
      }
    };

    fetchCompanies();
  }, [decodedIndustry]);

  return (
    <section className="relative min-h-screen overflow-hidden bg-dark-2 py-20">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute left-10 top-10 h-72 w-72 rounded-full bg-violet-500/10 blur-3xl" />
        <div className="absolute right-10 bottom-10 h-80 w-80 rounded-full bg-sky-500/10 blur-3xl" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 md:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          className="mb-10"
        >
          <button
            onClick={() => navigate(-1)}
            className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-300 transition hover:border-violet-400/30 hover:text-violet-300"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </button>

          <div className="mb-3 inline-flex rounded-full border border-violet-400/20 bg-violet-500/10 px-4 py-1.5 text-sm font-medium text-violet-300">
            Industry companies
          </div>

          <h1 className="text-3xl font-bold text-white md:text-5xl">
            {decodedIndustry || "Industry"} companies
          </h1>

          <p className="mt-4 max-w-2xl text-slate-400">
            All registered companies available under the{" "}
            {decodedIndustry || "selected"} industry.
          </p>
        </motion.div>

        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-3xl border border-white/10 bg-white/4 p-5">
            <p className="text-sm text-slate-400">Industry</p>
            <h3 className="mt-2 text-2xl font-bold text-white">
              {decodedIndustry || "N/A"}
            </h3>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/4 p-5">
            <p className="text-sm text-slate-400">Total Companies</p>
            <h3 className="mt-2 text-2xl font-bold text-white">
              {loading ? "..." : companies.length}
            </h3>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/4 p-5">
            <p className="text-sm text-slate-400">Status</p>
            <h3 className="mt-2 text-2xl font-bold text-emerald-300">
              {loading ? "Loading..." : "Active Listing"}
            </h3>
          </div>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {loading &&
            Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="animate-pulse rounded-3xl border border-white/10 bg-white/4 p-5"
              >
                <div className="mb-5 h-28 rounded-3xl bg-white/10" />
                <div className="h-20 rounded-2xl bg-white/10" />
                <div className="mt-5 h-12 rounded-xl bg-white/10" />
              </div>
            ))}

          {!loading &&
            companies.length > 0 &&
            companies.map((company, index) => (
              <motion.div
                key={company._id || index}
                custom={index}
                variants={fadeUp}
                initial="hidden"
                animate="visible"
                whileHover={{ y: -8 }}
                className="rounded-3xl border border-white/10 bg-white/4 p-5 backdrop-blur-xl transition-all duration-300 hover:border-violet-400/30 hover:shadow-[0_18px_45px_rgba(0,0,0,0.35)]"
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

                <div className="rounded-2xl bg-white/5 p-4">
                  <h3 className="line-clamp-1 text-xl font-semibold text-white">
                    {company.companyName}
                  </h3>

                  <div className="mt-2 flex items-center gap-2 text-sm text-slate-300">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    <span>{company.rating.toFixed(1)}</span>
                    <span className="text-slate-500">
                      {company.reviews} reviews
                    </span>
                  </div>
                </div>

                <div className="mt-5 space-y-3 text-sm">
                  <div className="flex items-center gap-2 text-slate-400">
                    <BriefcaseBusiness className="h-4 w-4 text-sky-300" />
                    <span>{company.industry}</span>
                  </div>

                  <div className="flex items-center gap-2 text-slate-400">
                    <Users className="h-4 w-4 text-teal-300" />
                    <span>{company.employeesRange} employees</span>
                  </div>

                  <div className="flex items-start gap-2 text-slate-400">
                    <Building2 className="mt-0.5 h-4 w-4 text-violet-300" />
                    <span className="line-clamp-2">{company.companyAddress}</span>
                  </div>
                </div>

                <p className="mt-4 min-h-12 text-sm leading-6 text-slate-400">
                  Explore opportunities from {company.companyName} in{" "}
                  {company.industry}.
                </p>

                <div className="mt-6 flex items-center justify-between gap-3">
                  <span className="rounded-full border border-emerald-400/20 bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-300">
                    {decodedIndustry || "Industry"}
                  </span>

                  <button
                    onClick={() =>
                      navigate(
                        `/find-jobs?company=${encodeURIComponent(
                          company.companyName
                        )}`
                      )
                    }
                    className="inline-flex items-center gap-2 rounded-full bg-violet-600 px-5 py-3 text-sm font-medium text-white transition hover:bg-violet-700"
                  >
                    View jobs
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </motion.div>
            ))}
        </div>

        {!loading && companies.length === 0 && (
          <div className="mt-10 rounded-3xl border border-white/10 bg-white/4 p-10 text-center text-slate-400">
            No companies found for this industry.
          </div>
        )}
      </div>
    </section>
  );
};

export default IndustryCompanies;