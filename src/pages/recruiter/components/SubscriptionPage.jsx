/* eslint-disable no-unused-vars */
import React, { useEffect, useMemo, useState } from "react";
import { load } from "@cashfreepayments/cashfree-js";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  Sparkles,
  Star,
  Briefcase,
  Building2,
  ArrowRight,
  Zap,
  ShieldCheck,
  Crown,
  BadgeCheck,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../../utils/axiosConfig";
import RecruiterHeader from "../RecruiterHeader";

const recruiterMappedPlans = [
  {
    name: "Hot Vacancy",
    key: "hot-vacancy",
    price: 1650,
    icon: Crown,
    description: "Maximum visibility for urgent and premium hiring needs",
    buttonText: "Choose Hot Vacancy",
    popular: true,
    badge: "Most Popular",
    features: [
      "Detailed job description",
      "5 job locations",
      "Unlimited applicants",
      "Applicant expiry 90 days",
      "Contact details visible",
      "Boosted job listing",
    ],
  },
  {
    name: "Classified",
    key: "classified",
    price: 850,
    icon: Building2,
    description: "Balanced recruiter posting package for consistent hiring",
    buttonText: "Choose Classified",
    popular: false,
    badge: "Best Value",
    features: [
      "250 character description",
      "3 job locations",
      "500 applicants",
      "Applicant expiry 90 days",
      "Contact details visible",
    ],
  },
  {
    name: "Standard",
    key: "standard",
    price: 400,
    icon: Briefcase,
    description: "Simple starter plan for small hiring requirements",
    buttonText: "Choose Standard",
    popular: false,
    badge: "Starter",
    features: [
      "250 character description",
      "1 job location",
      "200 applicants",
      "Applicant expiry 30 days",
      "Contact details hidden",
    ],
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.12 },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 35, scale: 0.96 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.55, ease: "easeOut" },
  },
};

const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: "easeOut" },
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

export default function RecruiterSubscription() {
  const location = useLocation();
  const navigate = useNavigate();

  const [loadingPlan, setLoadingPlan] = useState("");
  const [error, setError] = useState("");
  const [highlightPlan, setHighlightPlan] = useState(null);

  const recruiter =
    JSON.parse(localStorage.getItem("recruiter") || "{}") || {};

  const token = getToken();
  const isLoggedIn = useMemo(() => !!token, [token]);

  useEffect(() => {
    const recruiterState = location.state;
    if (recruiterState?.source === "recruiter") {
      setHighlightPlan(recruiterState.selectedPlan || null);
    }
  }, [location.state]);

  const buyPlan = async (planKey) => {
    if (!isLoggedIn) {
      setError("Please login first to purchase a subscription.");
      navigate("/recruiter/login");
      return;
    }

    try {
      setError("");
      setLoadingPlan(planKey);

      const res = await api.post(
        "/api/subscriptions/create-order",
        { plan: planKey },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!res?.data?.success || !res?.data?.payment_session_id) {
        throw new Error(res?.data?.message || "Unable to create payment order");
      }

      const cashfree = await load({ mode: "sandbox" });

      await cashfree.checkout({
        paymentSessionId: res.data.payment_session_id,
        redirectTarget: "_self",
      });
    } catch (err) {
      console.error("buyPlan error:", err?.response?.data || err);
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Payment initialization failed"
      );
    } finally {
      setLoadingPlan("");
    }
  };

  return (
    <div className="min-h-screen overflow-hidden bg-dark-2 text-white">
      <RecruiterHeader
        active="subscriptions"
        subtitle="Recruiter Subscription Plans"
        rightAction={
          <button
            onClick={() => navigate("/recruiter/billing")}
            className="inline-flex items-center gap-2 rounded-2xl bg-cyan-500 px-5 py-3 font-semibold text-black transition hover:bg-cyan-400"
          >
            <Crown size={18} />
            Open Billing
          </button>
        }
      />

      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-24 -top-24 h-80 w-80 rounded-full bg-cyan-500/20 blur-3xl" />
        <div className="absolute -right-24 top-20 h-80 w-80 rounded-full bg-sky-500/15 blur-3xl" />
        <div className="absolute -bottom-36 left-[10%] h-96 w-96 rounded-full bg-fuchsia-500/10 blur-3xl" />
        <div className="absolute -bottom-36 right-[12%] h-96 w-96 rounded-full bg-emerald-500/10 blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.06),transparent_35%)]" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-6 py-12 md:px-8 lg:px-10">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          className="mx-auto mb-12 max-w-4xl text-center"
        >
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-sm font-medium text-cyan-300">
            <BadgeCheck size={16} />
            Trusted recruiter billing with Cashfree
          </div>

          <h2 className="mb-5 text-4xl font-extrabold leading-tight md:text-5xl lg:text-6xl">
            Choose the right hiring plan for your
            <span className="bg-linear-to-r from-cyan-300 via-sky-400 to-blue-500 bg-clip-text text-transparent">
              {" "}
              recruitment goals
            </span>
          </h2>

          <p className="mx-auto max-w-2xl text-base leading-7 text-slate-300 md:text-lg">
            Select a professional recruiter subscription to increase visibility,
            attract better candidates, and manage hiring with more confidence.
          </p>
        </motion.div>

        {error && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mx-auto mb-8 max-w-2xl rounded-2xl border border-red-500/20 bg-red-500/10 px-5 py-4 text-center text-sm text-red-300 shadow-lg shadow-red-500/10"
          >
            {error}
          </motion.div>
        )}

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid gap-8 lg:grid-cols-3"
        >
          {recruiterMappedPlans.map((plan) => {
            const Icon = plan.icon;
            const isLoading = loadingPlan === plan.key;
            const isHighlighted = highlightPlan === plan.key;

            return (
              <motion.div
                key={plan.key}
                variants={cardVariants}
                whileHover={{ y: -8 }}
                className={`group relative overflow-hidden rounded-[30px] border p-8 shadow-2xl transition-all duration-300 ${
                  isHighlighted
                    ? "border-yellow-400/70 bg-linear-to-b from-yellow-400/10 to-white/5 shadow-yellow-500/10"
                    : plan.popular
                    ? "border-cyan-400/50 bg-linear-to-b from-cyan-500/12 to-white/5 shadow-cyan-500/10"
                    : "border-white/10 bg-white/5 hover:border-white/20"
                }`}
              >
                <div className="absolute inset-0 opacity-0 transition duration-500 group-hover:opacity-100">
                  <div className="absolute -right-16 -top-16 h-40 w-40 rounded-full bg-cyan-400/10 blur-3xl" />
                </div>

                {isHighlighted ? (
                  <div className="absolute right-5 top-5 rounded-full bg-yellow-400 px-3 py-1 text-xs font-bold text-black shadow-lg">
                    Selected
                  </div>
                ) : (
                  <div
                    className={`absolute right-5 top-5 rounded-full px-3 py-1 text-xs font-bold shadow-lg ${
                      plan.popular
                        ? "bg-linear-to-r from-cyan-400 to-sky-400 text-black"
                        : "bg-white/10 text-slate-200"
                    }`}
                  >
                    {plan.badge}
                  </div>
                )}

                <div className="relative z-10">
                  <div className="mb-6 flex items-center gap-4">
                    <div
                      className={`flex h-14 w-14 items-center justify-center rounded-2xl ${
                        isHighlighted
                          ? "bg-yellow-400/15 text-yellow-300"
                          : plan.popular
                          ? "bg-cyan-400/15 text-cyan-300"
                          : "bg-white/10 text-slate-200"
                      }`}
                    >
                      <Icon size={26} />
                    </div>

                    <div>
                      <h3 className="text-2xl font-bold">{plan.name}</h3>
                      <p className="mt-1 text-sm text-slate-400">
                        {plan.description}
                      </p>
                    </div>
                  </div>

                  <div className="mb-6 flex items-end gap-2">
                    <span className="text-5xl font-extrabold tracking-tight">
                      ₹{plan.price}
                    </span>
                    <span className="pb-1 text-sm text-slate-400">/ plan</span>
                  </div>

                  <div className="mb-8 space-y-3">
                    {plan.features.map((feature) => (
                      <div
                        key={feature}
                        className="flex items-start gap-3 rounded-xl bg-white/5 px-3 py-2"
                      >
                        <CheckCircle2
                          size={18}
                          className="mt-0.5 shrink-0 text-cyan-300"
                        />
                        <span className="text-sm leading-6 text-slate-200">
                          {feature}
                        </span>
                      </div>
                    ))}
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.015 }}
                    whileTap={{ scale: 0.985 }}
                    onClick={() => buyPlan(plan.key)}
                    disabled={isLoading}
                    className={`flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 font-semibold transition ${
                      isHighlighted
                        ? "bg-yellow-400 text-black hover:bg-yellow-300"
                        : plan.popular
                        ? "bg-linear-to-r from-cyan-400 to-sky-400 text-black"
                        : "bg-white text-slate-900 hover:bg-slate-100"
                    } ${isLoading ? "cursor-not-allowed opacity-70" : ""}`}
                  >
                    {isLoading ? "Processing..." : plan.buttonText}
                    {!isLoading && <ArrowRight size={16} />}
                  </motion.button>

                  <div className="mt-5 flex items-center justify-center gap-2 text-xs text-slate-400">
                    <Star size={14} />
                    Secure payment via Cashfree
                  </div>
                </div>
              </motion.div>
            );
          })}
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="mt-16 grid gap-6 md:grid-cols-3"
        >
          {[
            {
              icon: Zap,
              title: "Faster Hiring",
              text: "Increase job visibility and reach better candidates more quickly.",
            },
            {
              icon: ShieldCheck,
              title: "Secure Payments",
              text: "Your subscription payments are protected through Cashfree checkout.",
            },
            {
              icon: Sparkles,
              title: "Premium Tools",
              text: "Unlock advanced recruiter features for professional hiring workflows.",
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <motion.div
                key={item.title}
                variants={fadeUp}
                className="rounded-[28px] border border-white/10 bg-white/5 p-6 shadow-xl backdrop-blur-sm"
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-400/10 text-cyan-300">
                  <Icon size={22} />
                </div>

                <h4 className="mb-2 text-lg font-semibold">{item.title}</h4>
                <p className="text-sm leading-6 text-slate-400">{item.text}</p>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </div>
  );
}