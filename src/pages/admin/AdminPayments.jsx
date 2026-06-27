/* eslint-disable no-unused-vars */
import { useCallback, useEffect, useMemo, useState } from "react";
import AdminSidebar from "./AdminSidebar";
import { motion } from "framer-motion";
import {
  CreditCard,
  RefreshCw,
  AlertCircle,
  ShieldCheck,
  Wallet,
  CheckCircle2,
  Clock3,
  XCircle,
  CalendarDays,
  Building2,
  ArrowUpRight,
} from "lucide-react";

const API = "https://job-portal-backend-n35h.onrender.com/";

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

const normalizePayments = (items = []) => {
  if (!Array.isArray(items)) return [];

  return items.map((item, index) => ({
    id: item._id || item.id || `payment-${index}`,
    recruiterName:
      item.recruiterName ||
      item.recruiter?.name ||
      item.companyName ||
      item.recruiter?.companyName ||
      "Recruiter",
    email: item.email || item.recruiter?.email || "—",
    planName:
      item.planName ||
      item.plan ||
      item.subscriptionPlan ||
      item.planKey ||
      "N/A",
    amount: Number(item.amount || item.price || item.total || 0),
    status: item.status || "paid",
    paymentMethod: item.method || item.paymentMethod || "Online",
    transactionId: item.transactionId || item.paymentId || item.orderId || "—",
    paidAt: item.paidAt || item.createdAt || item.date || null,
  }));
};

const AdminPayments = () => {
  const [payments, setPayments] = useState([]);
  const [summary, setSummary] = useState({
    totalRevenue: 0,
    successfulPayments: 0,
    pendingPayments: 0,
    failedPayments: 0,
  });

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const token = localStorage.getItem("adminToken");

  const fetchPayments = useCallback(
    async (isRefresh = false) => {
      try {
        if (isRefresh) setRefreshing(true);
        else setLoading(true);

        setError("");

        if (!token) {
          throw new Error("Admin token not found. Please login again.");
        }

        const res = await fetch(`${API}/api/admin/recruiter-payments`, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.message || "Failed to fetch payment details");
        }

        const normalized = normalizePayments(data.payments || data.data || data);
        setPayments(normalized);

        const successfulPayments = normalized.filter((item) =>
          ["paid", "success", "successful"].includes(
            String(item.status).toLowerCase()
          )
        ).length;

        const pendingPayments = normalized.filter((item) =>
          ["pending", "processing"].includes(String(item.status).toLowerCase())
        ).length;

        const failedPayments = normalized.filter((item) =>
          ["failed", "cancelled", "rejected"].includes(
            String(item.status).toLowerCase()
          )
        ).length;

        setSummary({
          totalRevenue:
            Number(data.totalRevenue) ||
            normalized.reduce((sum, item) => {
              const isSuccess = ["paid", "success", "successful"].includes(
                String(item.status).toLowerCase()
              );
              return sum + (isSuccess ? Number(item.amount) || 0 : 0);
            }, 0),
          successfulPayments:
            Number(data.successfulPayments) || successfulPayments,
          pendingPayments: Number(data.pendingPayments) || pendingPayments,
          failedPayments: Number(data.failedPayments) || failedPayments,
        });
      } catch (err) {
        setError(err.message || "Something went wrong while loading payments");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [token]
  );

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  const monthlyRevenue = useMemo(() => {
    const map = {};

    payments.forEach((item) => {
      const isSuccess = ["paid", "success", "successful"].includes(
        String(item.status).toLowerCase()
      );

      if (!isSuccess || !item.paidAt) return;

      const date = new Date(item.paidAt);
      if (Number.isNaN(date.getTime())) return;

      const key = date.toLocaleDateString("en-IN", {
        month: "short",
        year: "numeric",
      });

      map[key] = (map[key] || 0) + (Number(item.amount) || 0);
    });

    return Object.entries(map).map(([month, amount]) => ({
      month,
      amount,
    }));
  }, [payments]);

  const topCards = [
    {
      title: "Total Revenue",
      value: currencyFormat(summary.totalRevenue),
      icon: Wallet,
      subtitle: "Successful recruiter payments",
      gradient: "from-cyan-500 to-blue-500",
    },
    {
      title: "Successful",
      value: summary.successfulPayments,
      icon: CheckCircle2,
      subtitle: "Completed payments",
      gradient: "from-emerald-500 to-teal-500",
    },
    {
      title: "Pending",
      value: summary.pendingPayments,
      icon: Clock3,
      subtitle: "Awaiting confirmation",
      gradient: "from-amber-500 to-orange-500",
    },
    {
      title: "Failed",
      value: summary.failedPayments,
      icon: XCircle,
      subtitle: "Unsuccessful transactions",
      gradient: "from-rose-500 to-red-500",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <AdminSidebar />

      <div className="ml-0 min-h-screen md:ml-64">
        <div className="relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(59,130,246,0.18),transparent_28%),radial-gradient(circle_at_left,rgba(168,85,247,0.14),transparent_24%),radial-gradient(circle_at_bottom,rgba(16,185,129,0.12),transparent_20%)]" />
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.035)_1px,transparent_1px)] bg-size-[38px_38px]" />

          <div className="relative z-10 p-5 sm:p-6 md:p-8 lg:p-10">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="mb-8 flex flex-col gap-5 rounded-[28px] border border-white/10 bg-white/5 p-6 shadow-[0_10px_40px_rgba(0,0,0,0.25)] backdrop-blur-xl lg:flex-row lg:items-center lg:justify-between"
            >
              <div>
                <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-500/10 px-4 py-1.5 text-sm text-cyan-300">
                  <ShieldCheck size={16} />
                  Recruiter Payment Management
                </div>

                <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                  Payment Details
                </h1>
                <p className="mt-2 max-w-2xl text-sm text-slate-300 sm:text-base">
                  Track recruiter subscription payments, payment status, methods,
                  revenue, and transaction details.
                </p>
              </div>

              <button
                type="button"
                onClick={() => fetchPayments(true)}
                className="group flex h-14 w-14 items-center justify-center self-start rounded-2xl border border-white/10 bg-white/10 text-cyan-300 transition hover:bg-white/15 lg:self-auto"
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
              {topCards.map((card, index) => {
                const Icon = card.icon;

                return (
                  <motion.div
                    key={card.title}
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.08, duration: 0.5 }}
                    whileHover={{ y: -6, scale: 1.01 }}
                    className="group relative overflow-hidden rounded-[28px] border border-white/10 bg-white/5 p-6 shadow-2xl backdrop-blur-xl"
                  >
                    <div
                      className={`absolute inset-0 bg-linear-to-br ${card.gradient} opacity-[0.08] transition duration-500 group-hover:opacity-[0.14]`}
                    />
                    <div className="relative z-10 flex items-start justify-between gap-4">
                      <div>
                        <p className="text-sm font-medium text-slate-300">
                          {card.title}
                        </p>
                        <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
                          {loading ? "..." : card.value}
                        </h2>
                        <p className="mt-2 text-sm text-slate-400">
                          {card.subtitle}
                        </p>
                      </div>

                      <div
                        className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-linear-to-br ${card.gradient} shadow-lg`}
                      >
                        <Icon size={26} />
                      </div>
                    </div>

                    <div className="relative z-10 mt-6 flex items-center gap-2 text-sm text-cyan-300">
                      <ArrowUpRight size={16} />
                      Payment insight
                    </div>
                  </motion.div>
                );
              })}
            </div>

            <div className="mb-8 grid grid-cols-1 gap-6 xl:grid-cols-3">
              <motion.div
                initial={{ opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                className="xl:col-span-1 rounded-[28px] border border-white/10 bg-white/5 p-6 shadow-[0_10px_45px_rgba(0,0,0,0.24)] backdrop-blur-xl"
              >
                <div className="mb-6">
                  <h3 className="text-xl font-semibold">Monthly Revenue</h3>
                  <p className="mt-1 text-sm text-slate-400">
                    Revenue grouped by payment month
                  </p>
                </div>

                <div className="space-y-4">
                  {monthlyRevenue.length > 0 ? (
                    monthlyRevenue.map((item) => (
                      <div
                        key={item.month}
                        className="rounded-2xl border border-white/10 bg-slate-900/40 p-4"
                      >
                        <div className="flex items-center justify-between">
                          <p className="font-medium text-white">{item.month}</p>
                          <p className="text-lg font-bold text-emerald-300">
                            {currencyFormat(item.amount)}
                          </p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="rounded-2xl border border-dashed border-white/10 bg-slate-900/30 p-8 text-center text-slate-400">
                      No monthly revenue data found.
                    </div>
                  )}
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                className="xl:col-span-2 rounded-[28px] border border-white/10 bg-white/5 p-6 shadow-[0_10px_45px_rgba(0,0,0,0.24)] backdrop-blur-xl"
              >
                <div className="mb-6 flex items-center justify-between">
                  <div>
                    <h3 className="text-xl font-semibold">Payment Records</h3>
                    <p className="mt-1 text-sm text-slate-400">
                      Complete recruiter payment details
                    </p>
                  </div>
                  <div className="rounded-xl border border-cyan-400/20 bg-cyan-500/10 px-3 py-1 text-xs text-cyan-300">
                    Total: {payments.length}
                  </div>
                </div>

                <div className="overflow-hidden rounded-2xl border border-white/10">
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
                        {payments.length > 0 ? (
                          payments.map((item) => (
                            <tr
                              key={item.id}
                              className="border-t border-white/10 bg-white/2 text-sm text-slate-200 transition hover:bg-white/5"
                            >
                              <td className="px-4 py-4">
                                <div className="flex items-start gap-3">
                                  <div className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-xl bg-white/10">
                                    <Building2 size={16} className="text-cyan-300" />
                                  </div>
                                  <div>
                                    <p className="font-medium text-white">
                                      {item.recruiterName}
                                    </p>
                                    <p className="text-xs text-slate-400">
                                      {item.email}
                                    </p>
                                  </div>
                                </div>
                              </td>
                              <td className="px-4 py-4">
                                <span className="rounded-full border border-violet-500/20 bg-violet-500/10 px-3 py-1 text-xs text-violet-300">
                                  {item.planName}
                                </span>
                              </td>
                              <td className="px-4 py-4 font-semibold text-emerald-300">
                                {currencyFormat(item.amount)}
                              </td>
                              <td className="px-4 py-4">{item.paymentMethod}</td>
                              <td className="px-4 py-4">
                                <span
                                  className={`rounded-full px-3 py-1 text-xs font-medium ${
                                    ["paid", "success", "successful"].includes(
                                      String(item.status).toLowerCase()
                                    )
                                      ? "border border-emerald-500/20 bg-emerald-500/10 text-emerald-300"
                                      : ["pending", "processing"].includes(
                                          String(item.status).toLowerCase()
                                        )
                                      ? "border border-amber-500/20 bg-amber-500/10 text-amber-300"
                                      : "border border-rose-500/20 bg-rose-500/10 text-rose-300"
                                  }`}
                                >
                                  {item.status}
                                </span>
                              </td>
                              <td className="px-4 py-4">
                                <div className="flex items-center gap-2">
                                  <CalendarDays
                                    size={14}
                                    className="text-slate-400"
                                  />
                                  {formatDate(item.paidAt)}
                                </div>
                              </td>
                              <td className="px-4 py-4 text-slate-400">
                                {item.transactionId}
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
    </div>
  );
};

export default AdminPayments;
