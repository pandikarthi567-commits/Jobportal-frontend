/* eslint-disable no-unused-vars */
import { useCallback, useEffect, useState } from "react";
import AdminSidebar from "./AdminSidebar";
import { motion } from "framer-motion";
import {
  Users,
  Briefcase,
  Building2,
  TrendingUp,
  ShieldCheck,
  RefreshCw,
  ArrowUpRight,
  CreditCard,
  Wallet,
  CalendarDays,
  AlertCircle,
  Clock3,
  CheckCircle2,
} from "lucide-react";

import { BASE_URL } from "../utils/apiPaths";

const currencyFormat = (value) => {
  const amount = Number(value) || 0;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
};

const formatDate = (dateValue) => {
  if (!dateValue) return "—";
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const normalizePayments = (payments = []) => {
  if (!Array.isArray(payments)) return [];

  return payments.map((item, index) => ({
    id: item._id || item.id || `payment-${index}`,
    recruiterName:
      item.recruiterName ||
      item.companyName ||
      item.recruiter?.name ||
      item.recruiter?.companyName ||
      "Recruiter",
    plan:
      item.planName ||
      item.plan ||
      item.subscriptionPlan ||
      item.planKey ||
      "N/A",
    amount: Number(item.amount || item.price || item.total || 0),
    status: item.status || "paid",
    paidAt: item.paidAt || item.createdAt || item.date || null,
    method: item.method || item.paymentMethod || "Online",
    txnId: item.transactionId || item.paymentId || item.orderId || "—",
  }));
};

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    users: 0,
    recruiters: 0,
    jobs: 0,
  });

  const [subscriptionSummary, setSubscriptionSummary] = useState({
    totalRevenue: 0,
    paidRecruiters: 0,
    freeRecruiters: 0,
    activeSubscriptions: 0,
    expiredSubscriptions: 0,
  });

  const [recentPayments, setRecentPayments] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const token = localStorage.getItem("adminToken");

  const fetchDashboard = useCallback(
    async (isRefresh = false) => {
      try {
        if (isRefresh) setRefreshing(true);
        else setLoading(true);

        setError("");

        if (!token) {
          throw new Error("Admin token not found. Please login again.");
        }

        const headers = {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        };

        const dashboardRes = await fetch(`${BASE_URL}/api/admin/dashboard`, {
          headers,
        });

        if (dashboardRes.ok) {
          const data = await dashboardRes.json();

          setStats({
            users: Number(data?.stats?.users ?? data?.users ?? 0),
            recruiters: Number(data?.stats?.recruiters ?? data?.recruiters ?? 0),
            jobs: Number(data?.stats?.jobs ?? data?.jobs ?? 0),
          });

          setSubscriptionSummary({
            totalRevenue: Number(
              data?.subscriptionSummary?.totalRevenue ??
                data?.payments?.totalRevenue ??
                0
            ),
            paidRecruiters: Number(
              data?.subscriptionSummary?.paidRecruiters ??
                data?.payments?.paidRecruiters ??
                0
            ),
            freeRecruiters: Number(
              data?.subscriptionSummary?.freeRecruiters ??
                data?.payments?.freeRecruiters ??
                0
            ),
            activeSubscriptions: Number(
              data?.subscriptionSummary?.activeSubscriptions ??
                data?.payments?.activeSubscriptions ??
                0
            ),
            expiredSubscriptions: Number(
              data?.subscriptionSummary?.expiredSubscriptions ??
                data?.payments?.expiredSubscriptions ??
                0
            ),
          });

          setRecentPayments(
            normalizePayments(data?.recentPayments || data?.paymentsList || [])
          );

          return;
        }

        const [statsRes, subscriptionsRes, paymentsRes] = await Promise.allSettled([
          fetch(`${BASE_URL}/api/admin/stats`, { headers }),
          fetch(`${BASE_URL}/api/admin/recruiter-subscriptions`, { headers }),
          fetch(`${BASE_URL}/api/admin/recruiter-payments`, { headers }),
        ]);

        if (statsRes.status === "fulfilled" && statsRes.value.ok) {
          const data = await statsRes.value.json();
          setStats({
            users: Number(data?.users ?? 0),
            recruiters: Number(data?.recruiters ?? 0),
            jobs: Number(data?.jobs ?? 0),
          });
        }

        if (subscriptionsRes.status === "fulfilled" && subscriptionsRes.value.ok) {
          const data = await subscriptionsRes.value.json();

          setSubscriptionSummary({
            totalRevenue: Number(
              data?.totalRevenue ??
                data?.summary?.totalRevenue ??
                data?.subscriptionSummary?.totalRevenue ??
                0
            ),
            paidRecruiters: Number(
              data?.paidRecruiters ??
                data?.summary?.paidRecruiters ??
                data?.subscriptionSummary?.paidRecruiters ??
                0
            ),
            freeRecruiters: Number(
              data?.freeRecruiters ??
                data?.summary?.freeRecruiters ??
                data?.subscriptionSummary?.freeRecruiters ??
                0
            ),
            activeSubscriptions: Number(
              data?.activeSubscriptions ??
                data?.summary?.activeSubscriptions ??
                data?.subscriptionSummary?.activeSubscriptions ??
                0
            ),
            expiredSubscriptions: Number(
              data?.expiredSubscriptions ??
                data?.summary?.expiredSubscriptions ??
                data?.subscriptionSummary?.expiredSubscriptions ??
                0
            ),
          });
        }

        if (paymentsRes.status === "fulfilled" && paymentsRes.value.ok) {
          const data = await paymentsRes.value.json();
          setRecentPayments(
            normalizePayments(data?.payments || data?.recentPayments || data || [])
          );
        }
      } catch (err) {
        setError(err.message || "Something went wrong while loading dashboard");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [token]
  );

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const summaryCards = [
    {
      title: "Total Users",
      value: stats.users,
      icon: Users,
      subtitle: "Registered job seekers",
      gradient: "from-coral-500 to-coral-500",
      glow: "shadow-coral-500/20",
    },
    {
      title: "Recruiters",
      value: stats.recruiters,
      icon: Building2,
      subtitle: "Active hiring partners",
      gradient: "from-violet-500 to-fuchsia-500",
      glow: "shadow-violet-500/20",
    },
    {
      title: "Jobs Posted",
      value: stats.jobs,
      icon: Briefcase,
      subtitle: "Open opportunities",
      gradient: "from-emerald-500 to-teal-500",
      glow: "shadow-emerald-500/20",
    },
    {
      title: "Revenue",
      value: currencyFormat(subscriptionSummary.totalRevenue),
      icon: Wallet,
      subtitle: "Recruiter subscription earnings",
      gradient: "from-amber-500 to-coral-500",
      glow: "shadow-amber-500/20",
    },
  ];

  const quickStats = [
    {
      label: "Platform Growth",
      value: `${stats.users + stats.recruiters + stats.jobs}`,
      icon: TrendingUp,
      color: "text-coral-300",
    },
    {
      label: "Active Subscriptions",
      value: `${subscriptionSummary.activeSubscriptions}`,
      icon: CheckCircle2,
      color: "text-emerald-300",
    },
    {
      label: "Expired Subscriptions",
      value: `${subscriptionSummary.expiredSubscriptions}`,
      icon: Clock3,
      color: "text-amber-300",
    },
    {
      label: "System Status",
      value: "Healthy",
      icon: ShieldCheck,
      color: "text-violet-300",
    },
  ];

  const cardVariants = {
    hidden: { opacity: 0, y: 24 },
    visible: (index) => ({
      opacity: 1,
      y: 0,
      transition: {
        delay: index * 0.08,
        duration: 0.5,
        ease: "easeOut",
      },
    }),
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <AdminSidebar />

      <div className="ml-0 min-h-screen md:ml-64">
        <div className="relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,75,50,0.18),transparent_28%),radial-gradient(circle_at_left,rgba(168,85,247,0.14),transparent_24%),radial-gradient(circle_at_bottom,rgba(16,185,129,0.12),transparent_20%)]" />
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.035)_1px,transparent_1px)] bg-size-[38px_38px]" />

          <div className="relative z-10 p-5 sm:p-6 md:p-8 lg:p-10">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="mb-8 flex flex-col gap-5 rounded-[28px] border border-white/10 bg-white/5 p-6 shadow-[0_10px_40px_rgba(0,0,0,0.25)] backdrop-blur-xl lg:flex-row lg:items-center lg:justify-between"
            >
              <div>
                <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-coral-400/20 bg-coral-500/10 px-4 py-1.5 text-sm text-coral-300">
                  <ShieldCheck size={16} />
                  Admin Control Center
                </div>

                <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                  Dashboard Overview
                </h1>
                <p className="mt-2 max-w-3xl text-sm text-slate-300 sm:text-base">
                  Monitor users, recruiters, jobs, recruiter subscriptions, and
                  payment performance from one professional admin dashboard.
                </p>
              </div>

              <button
                type="button"
                onClick={() => fetchDashboard(true)}
                className="group flex h-14 w-14 items-center justify-center self-start rounded-2xl border border-white/10 bg-white/10 text-coral-300 transition hover:bg-white/15 lg:self-auto"
                title="Refresh dashboard"
              >
                <motion.div
                  animate={refreshing ? { rotate: 360 } : { rotate: 0 }}
                  transition={
                    refreshing
                      ? { repeat: Infinity, duration: 1, ease: "linear" }
                      : { duration: 0.35 }
                  }
                >
                  <RefreshCw size={22} />
                </motion.div>
              </button>
            </motion.div>

            {error && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-6 flex items-center gap-3 rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300"
              >
                <AlertCircle size={18} />
                <span>{error}</span>
              </motion.div>
            )}

            <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
              {summaryCards.map((card, index) => {
                const Icon = card.icon;

                return (
                  <motion.div
                    key={card.title}
                    custom={index}
                    variants={cardVariants}
                    initial="hidden"
                    animate="visible"
                    whileHover={{ y: -6, scale: 1.01 }}
                    className={`group relative overflow-hidden rounded-[28px] border border-white/10 bg-white/5 p-6 shadow-2xl backdrop-blur-xl ${card.glow}`}
                  >
                    <div
                      className={`absolute inset-0 bg-linear-to-br ${card.gradient} opacity-[0.08] transition duration-500 group-hover:opacity-[0.14]`}
                    />
                    <div className="relative z-10 flex items-start justify-between gap-4">
                      <div>
                        <p className="text-sm font-medium text-slate-300">
                          {card.title}
                        </p>
                        <h2 className="mt-3 wrap-break-word text-3xl font-bold tracking-tight sm:text-4xl">
                          {loading ? "..." : card.value}
                        </h2>
                        <p className="mt-2 text-sm text-slate-400">
                          {card.subtitle}
                        </p>
                      </div>

                      <div
                        className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br ${card.gradient} shadow-lg`}
                      >
                        <Icon size={26} />
                      </div>
                    </div>

                    <div className="relative z-10 mt-6 flex items-center gap-2 text-sm text-coral-300">
                      <ArrowUpRight size={16} />
                      Platform insight
                    </div>
                  </motion.div>
                );
              })}
            </div>

            <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {quickStats.map((item, index) => {
                const Icon = item.icon;

                return (
                  <motion.div
                    key={item.label}
                    custom={index + 4}
                    variants={cardVariants}
                    initial="hidden"
                    animate="visible"
                    whileHover={{ y: -4 }}
                    className="rounded-3xl border border-white/10 bg-white/5 p-5 shadow-[0_10px_35px_rgba(0,0,0,0.22)] backdrop-blur-xl"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10">
                        <Icon className={item.color} size={22} />
                      </div>
                      <div>
                        <p className="text-sm text-slate-400">{item.label}</p>
                        <h3 className="text-xl font-semibold">{item.value}</h3>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="mt-8 rounded-[28px] border border-white/10 bg-white/5 p-6 shadow-[0_10px_45px_rgba(0,0,0,0.22)] backdrop-blur-xl"
            >
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <h3 className="text-xl font-semibold">Recent Recruiter Payments</h3>
                  <p className="mt-1 text-sm text-slate-400">
                    Latest recruiter subscription payment activity
                  </p>
                </div>

                <div className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-slate-900/50 px-4 py-3 text-sm text-slate-300">
                  <CreditCard size={16} />
                  Payment records
                </div>
              </div>

              <div className="mt-6 overflow-hidden rounded-2xl border border-white/10">
                <div className="overflow-x-auto">
                  <table className="min-w-full text-left">
                    <thead className="bg-slate-900/70">
                      <tr className="text-sm text-slate-300">
                        <th className="px-4 py-4 font-medium">Recruiter</th>
                        <th className="px-4 py-4 font-medium">Plan</th>
                        <th className="px-4 py-4 font-medium">Amount</th>
                        <th className="px-4 py-4 font-medium">Method</th>
                        <th className="px-4 py-4 font-medium">Status</th>
                        <th className="px-4 py-4 font-medium">Date</th>
                        <th className="px-4 py-4 font-medium">Transaction ID</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentPayments.length > 0 ? (
                        recentPayments.map((payment) => (
                          <tr
                            key={payment.id}
                            className="border-t border-white/10 bg-white/2 text-sm text-slate-200 transition hover:bg-white/5"
                          >
                            <td className="px-4 py-4">{payment.recruiterName}</td>
                            <td className="px-4 py-4">
                              <span className="rounded-full border border-violet-500/20 bg-violet-500/10 px-3 py-1 text-xs text-violet-300">
                                {payment.plan}
                              </span>
                            </td>
                            <td className="px-4 py-4 font-semibold text-emerald-300">
                              {currencyFormat(payment.amount)}
                            </td>
                            <td className="px-4 py-4">{payment.method}</td>
                            <td className="px-4 py-4">
                              <span
                                className={`rounded-full px-3 py-1 text-xs font-medium ${
                                  payment.status?.toLowerCase() === "paid" ||
                                  payment.status?.toLowerCase() === "success"
                                    ? "border border-emerald-500/20 bg-emerald-500/10 text-emerald-300"
                                    : "border border-amber-500/20 bg-amber-500/10 text-amber-300"
                                }`}
                              >
                                {payment.status}
                              </span>
                            </td>
                            <td className="px-4 py-4">
                              <div className="flex items-center gap-2">
                                <CalendarDays size={14} className="text-slate-400" />
                                {formatDate(payment.paidAt)}
                              </div>
                            </td>
                            <td className="px-4 py-4 text-slate-400">
                              {payment.txnId}
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td
                            colSpan="7"
                            className="px-4 py-10 text-center text-slate-400"
                          >
                            No payment records available.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
