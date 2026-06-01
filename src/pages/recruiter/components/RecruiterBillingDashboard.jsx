/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable no-unused-vars */
import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Crown,
  CalendarDays,
  CreditCard,
  FileText,
  ArrowUpRight,
  ShieldCheck,
  Sparkles,
  Briefcase,
  BadgeCheck,
  Receipt,
  ChevronRight,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../../utils/axiosConfig";
import RecruiterHeader from "../RecruiterHeader";

const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: "easeOut" },
  },
};

function getToken() {
  return (
    localStorage.getItem("recruiterToken") ||
    localStorage.getItem("token") ||
    localStorage.getItem("userToken") ||
    ""
  );
}

export default function RecruiterBillingDashboard() {
  const navigate = useNavigate();

  const [subscription, setSubscription] = useState(null);
  const [history, setHistory] = useState([]);
  const [loadingSubscription, setLoadingSubscription] = useState(true);
  const [loadingHistory, setLoadingHistory] = useState(true);

  const recruiter =
    JSON.parse(localStorage.getItem("recruiter") || "{}") || {};

  const token = getToken();
  const isLoggedIn = useMemo(() => !!token, [token]);

  useEffect(() => {
    if (!isLoggedIn) {
      navigate("/recruiter/login");
      return;
    }

    fetchSubscription();
    fetchHistory();
  }, [isLoggedIn]);

  const fetchSubscription = async () => {
    try {
      setLoadingSubscription(true);

      const res = await api.get("/api/subscriptions/me", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const currentSubscription = res?.data?.subscription || null;
      setSubscription(currentSubscription);

      if (currentSubscription) {
        localStorage.setItem(
          "recruiter",
          JSON.stringify({
            ...recruiter,
            subscription: currentSubscription,
            planName:
              currentSubscription.planName || currentSubscription.plan || "",
            currentPlan:
              currentSubscription.planName || currentSubscription.plan || "",
          })
        );
      }
    } catch (err) {
      console.error("fetchSubscription error:", err);
      setSubscription(null);
    } finally {
      setLoadingSubscription(false);
    }
  };

  const fetchHistory = async () => {
    try {
      setLoadingHistory(true);

      const res = await api.get("/api/subscriptions/history", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setHistory(res?.data?.history || []);
    } catch (err) {
      console.error("fetchHistory error:", err);
      setHistory([]);
    } finally {
      setLoadingHistory(false);
    }
  };

  return (
    <div className="min-h-screen overflow-hidden bg-dark-2 text-white">
      <RecruiterHeader
        active="billing"
        subtitle="Billing & Subscription Dashboard"
        planBadge={
          subscription?.planName || subscription?.plan || recruiter?.planName || ""
        }
        rightAction={
          <button
            onClick={() => navigate("/recruiter/subscriptions")}
            className="inline-flex items-center gap-2 rounded-2xl bg-linear-to-r from-cyan-400 to-sky-500 px-5 py-3 font-semibold text-black shadow-lg shadow-cyan-500/20 transition hover:scale-[1.02]"
          >
            Upgrade Plan
            <ArrowUpRight size={18} />
          </button>
        }
      />

      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-30 -top-25 h-80 w-80 rounded-full bg-cyan-500/15 blur-3xl" />
        <div className="absolute -right-30 top-35 h-96 w-96 rounded-full bg-sky-500/10 blur-3xl" />
        <div className="absolute -bottom-40 left-[18%] h-96 w-96 rounded-full bg-fuchsia-500/10 blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.05),transparent_30%)]" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-6 py-10 md:px-8 lg:px-10">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          className="mb-10 flex flex-col gap-5 rounded-[30px] border border-white/10 bg-white/5 p-6 shadow-[0_20px_60px_rgba(0,0,0,0.35)] backdrop-blur-xl md:flex-row md:items-center md:justify-between"
        >
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-linear-to-br from-cyan-400 to-sky-500 text-black shadow-lg shadow-cyan-500/20">
              <Receipt size={24} />
            </div>

            <div>
              <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-cyan-300">
                <Sparkles size={14} />
                Recruiter Billing Center
              </div>

              <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">
                Billing & Subscription
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400 md:text-base">
                View your active recruiter subscription, check plan benefits,
                and review your complete payment records.
              </p>
            </div>
          </div>

          <button
            onClick={() => navigate("/recruiter/subscriptions")}
            className="flex items-center justify-center gap-2 rounded-2xl bg-linear-to-r from-cyan-400 to-sky-500 px-5 py-3 font-semibold text-black shadow-lg shadow-cyan-500/20 transition hover:scale-[1.02]"
          >
            Upgrade Plan
            <ArrowUpRight size={18} />
          </button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="mb-8 rounded-[30px] border border-white/10 bg-white/5 p-6 shadow-[0_20px_60px_rgba(0,0,0,0.35)] backdrop-blur-xl"
        >
          <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-yellow-400/15 text-yellow-300">
                <Crown size={26} />
              </div>

              <div>
                <h2 className="text-2xl font-bold">Active Subscription</h2>
                <p className="text-sm text-slate-400">
                  Your current recruiter plan and included premium features
                </p>
              </div>
            </div>

            {subscription?.status && (
              <div
                className={`inline-flex w-fit items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold ${
                  subscription.status === "active"
                    ? "bg-emerald-500/15 text-emerald-300"
                    : subscription.status === "pending"
                    ? "bg-yellow-500/15 text-yellow-300"
                    : "bg-slate-500/15 text-slate-300"
                }`}
              >
                <BadgeCheck size={16} />
                {subscription.status.charAt(0).toUpperCase() +
                  subscription.status.slice(1)}
              </div>
            )}
          </div>

          {loadingSubscription ? (
            <div className="grid gap-6 md:grid-cols-4">
              {[...Array(4)].map((_, index) => (
                <div
                  key={index}
                  className="h-28 animate-pulse rounded-2xl border border-white/10 bg-white/5"
                />
              ))}
            </div>
          ) : !subscription ? (
            <div className="rounded-3xl border border-dashed border-white/10 bg-[#0b1220] px-6 py-12 text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-cyan-400/10 text-cyan-300">
                <Briefcase size={28} />
              </div>

              <h3 className="text-xl font-semibold">No Active Subscription</h3>
              <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-slate-400">
                You do not have an active recruiter plan right now. Choose a
                subscription to unlock premium hiring features and better job
                visibility.
              </p>

              <button
                onClick={() => navigate("/recruiter/subscriptions")}
                className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-linear-to-r from-cyan-400 to-sky-500 px-6 py-3 font-semibold text-black shadow-lg"
              >
                Buy Subscription
                <ChevronRight size={18} />
              </button>
            </div>
          ) : (
            <>
              <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
                <StatCard
                  title="Current Plan"
                  value={subscription.planName || "N/A"}
                  icon={<ShieldCheck size={20} />}
                />
                <StatCard
                  title="Amount Paid"
                  value={`₹${subscription.amount || 0}`}
                  icon={<CreditCard size={20} />}
                />
                <StatCard
                  title="Start Date"
                  value={
                    subscription.startDate
                      ? new Date(subscription.startDate).toLocaleDateString()
                      : "N/A"
                  }
                  icon={<CalendarDays size={20} />}
                />
                <StatCard
                  title="Expiry Date"
                  value={
                    subscription.endDate
                      ? new Date(subscription.endDate).toLocaleDateString()
                      : "N/A"
                  }
                  icon={<CalendarDays size={20} />}
                />
              </div>

              {subscription?.planDetails && (
                <div className="mt-8 rounded-[28px] border border-white/10 bg-[#0b1220]/90 p-6">
                  <div className="mb-5 flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-300">
                      <FileText size={20} />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold">Plan Features</h3>
                      <p className="text-sm text-slate-400">
                        Detailed limits and benefits included in your recruiter
                        package
                      </p>
                    </div>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                    <FeatureRow
                      label="Description Type"
                      value={subscription.planDetails.descriptionType || "N/A"}
                    />
                    <FeatureRow
                      label="Location Limit"
                      value={subscription.planDetails.locationLimit ?? "N/A"}
                    />
                    <FeatureRow
                      label="Applicants Limit"
                      value={
                        subscription.planDetails.applicantsLimit === -1
                          ? "Unlimited"
                          : subscription.planDetails.applicantsLimit ?? "N/A"
                      }
                    />
                    <FeatureRow
                      label="Applicants Expiry"
                      value={
                        subscription.planDetails.applicantsExpiryDays
                          ? `${subscription.planDetails.applicantsExpiryDays} days`
                          : "N/A"
                      }
                    />
                    <FeatureRow
                      label="Contact Details"
                      value={
                        subscription.planDetails.canViewContactDetails
                          ? "Allowed"
                          : "Not Allowed"
                      }
                    />
                    <FeatureRow
                      label="Boosted Listing"
                      value={
                        subscription.planDetails.boostedListing ? "Yes" : "No"
                      }
                    />
                    <FeatureRow
                      label="Branding"
                      value={
                        subscription.planDetails.brandingEnabled ? "Yes" : "No"
                      }
                    />
                    <FeatureRow
                      label="Job Validity"
                      value={
                        subscription.planDetails.jobValidityDays
                          ? `${subscription.planDetails.jobValidityDays} days`
                          : "N/A"
                      }
                    />
                  </div>
                </div>
              )}
            </>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="rounded-[30px] border border-white/10 bg-white/5 p-6 shadow-[0_20px_60px_rgba(0,0,0,0.35)] backdrop-blur-xl"
        >
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-300">
              <FileText size={20} />
            </div>

            <div>
              <h2 className="text-2xl font-bold">Billing History</h2>
              <p className="text-sm text-slate-400">
                Review all recruiter subscription payment records
              </p>
            </div>
          </div>

          {loadingHistory ? (
            <div className="space-y-3">
              {[...Array(4)].map((_, index) => (
                <div
                  key={index}
                  className="h-14 animate-pulse rounded-2xl border border-white/10 bg-white/5"
                />
              ))}
            </div>
          ) : history.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-white/10 bg-[#0b1220] px-6 py-10 text-center">
              <p className="text-slate-400">No billing history available</p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-white/10">
              <div className="overflow-x-auto">
                <table className="min-w-175 w-full text-left">
                  <thead className="bg-white/5 text-sm text-slate-400">
                    <tr>
                      <th className="px-5 py-4 font-medium">Plan</th>
                      <th className="px-5 py-4 font-medium">Amount</th>
                      <th className="px-5 py-4 font-medium">Date</th>
                      <th className="px-5 py-4 font-medium">Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {history.map((item) => (
                      <tr
                        key={item._id}
                        className="border-t border-white/10 bg-transparent transition hover:bg-white/5"
                      >
                        <td className="px-5 py-4 font-medium text-white">
                          {item.planName || "N/A"}
                        </td>
                        <td className="px-5 py-4 text-slate-200">
                          ₹{item.amount || 0}
                        </td>
                        <td className="px-5 py-4 text-slate-300">
                          {item.createdAt
                            ? new Date(item.createdAt).toLocaleDateString()
                            : "N/A"}
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                              item.status === "active"
                                ? "bg-green-500/20 text-green-300"
                                : item.status === "pending"
                                ? "bg-yellow-500/20 text-yellow-300"
                                : item.status === "failed"
                                ? "bg-red-500/20 text-red-300"
                                : "bg-slate-500/20 text-slate-300"
                            }`}
                          >
                            {item.status || "unknown"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon }) {
  return (
    <div className="rounded-3xl border border-white/10 bg-[#0b1220]/90 p-5 shadow-inner">
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm font-medium text-slate-400">{title}</p>
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-300">
          {icon}
        </div>
      </div>
      <h3 className="wrap-break-word text-lg font-bold tracking-tight text-white">
        {value}
      </h3>
    </div>
  );
}

function FeatureRow({ label, value }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#111827] p-4">
      <div className="text-sm font-medium text-slate-400">{label}</div>
      <div className="mt-1 text-base font-semibold text-white">{value}</div>
    </div>
  );
}