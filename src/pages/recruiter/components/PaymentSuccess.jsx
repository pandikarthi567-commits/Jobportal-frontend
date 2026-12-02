/* eslint-disable no-unused-vars */
import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  Loader2,
  XCircle,
  Crown,
  CalendarDays,
  CreditCard,
  ShieldCheck,
} from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import api from "../../utils/axiosConfig";
import RecruiterHeader from "../RecruiterHeader";

function getToken() {
  return (
    localStorage.getItem("recruiterToken") ||
    localStorage.getItem("token") ||
    localStorage.getItem("userToken") ||
    ""
  );
}

export default function PaymentSuccess() {
  const [params] = useSearchParams();
  const navigate = useNavigate();

  const [status, setStatus] = useState("verifying");
  const [message, setMessage] = useState(
    "Please wait while we verify your payment."
  );
  const [subscription, setSubscription] = useState(null);

  useEffect(() => {
    const verify = async () => {
      try {
        const orderId = params.get("order_id");
        const plan = params.get("plan");
        const source = params.get("source");
        const token = getToken();

        if (!orderId || !plan) {
          setStatus("failed");
          setMessage("Missing payment details in the URL.");
          return;
        }

        if (!token) {
          setStatus("failed");
          setMessage("Please login again to complete subscription verification.");
          return;
        }

        const res = await api.post(
          "/api/subscriptions/verify-payment",
          { orderId, plan },
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        if (res?.data?.success) {
          const verifiedSubscription = res.data.subscription || null;
          setSubscription(verifiedSubscription);
          setStatus("success");
          setMessage("Your recruiter subscription has been activated successfully.");

          if (verifiedSubscription) {
            const currentRecruiter = JSON.parse(
              localStorage.getItem("recruiter") || "{}"
            );
            localStorage.setItem(
              "recruiter",
              JSON.stringify({
                ...currentRecruiter,
                subscription: verifiedSubscription,
                planName:
                  verifiedSubscription.planName || verifiedSubscription.plan || "",
                currentPlan:
                  verifiedSubscription.planName || verifiedSubscription.plan || "",
              })
            );
          }

          setTimeout(() => {
            if (source === "recruiter") {
              navigate("/recruiter/billing");
            } else {
              navigate("/recruiter/subscriptions");
            }
          }, 2500);
        } else {
          setStatus("failed");
          setMessage(res?.data?.message || "Payment verification failed.");
        }
      } catch (error) {
        console.error("verify payment error:", error);
        setStatus("failed");
        setMessage(
          error?.response?.data?.message ||
            "Unable to verify payment. Please contact support."
        );
      }
    };

    verify();
  }, [navigate, params]);

  const isSuccess = status === "success";
  const isVerifying = status === "verifying";

  return (
    <div className="portal-page relative min-h-screen overflow-hidden bg-panel text-fg">
      <RecruiterHeader
        active="billing"
        subtitle="Payment Status"
        rightAction={
          <button
            onClick={() => navigate("/recruiter/billing")}
            className="inline-flex items-center gap-2 rounded-2xl  px-5 py-3 font-semibold text-fg transition hover:bg-brand-400"
          >
            <CreditCard size={18} />
            Open Billing
          </button>
        }
      />

      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-[8%] top-[10%] h-72 w-72 rounded-full bg-brand-500/15 blur-3xl" />
        <div className="absolute right-[8%] top-[20%] h-80 w-80 rounded-full bg-brand-500/10 blur-3xl" />
        <div className="absolute bottom-[5%] left-[20%] h-80 w-80 rounded-full bg-fuchsia-500/10 blur-3xl" />
      </div>

      <div className="relative z-10 mx-auto flex max-w-4xl items-center justify-center px-4 py-10">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          className="portal-card w-full rounded-2xl border border-line/65 bg-raised/65 p-8 shadow-lg shadow-black/12 backdrop-blur-xl"
        >
          <div className="mb-6 flex justify-center">
            {isVerifying ? (
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-brand-500/15 text-accent">
                <Loader2 size={34} className="animate-spin" />
              </div>
            ) : isSuccess ? (
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500/15 text-positive">
                <CheckCircle2 size={34} />
              </div>
            ) : (
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-red-500/15 text-danger">
                <XCircle size={34} />
              </div>
            )}
          </div>

          <div className="text-center">
            <h2 className="text-3xl font-bold">
              {isVerifying
                ? "Verifying Payment"
                : isSuccess
                ? "Payment Successful"
                : "Payment Failed"}
            </h2>

            <p className="mt-3 text-secondary">{message}</p>
          </div>

          {subscription ? (
            <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
              <InfoCard
                icon={<Crown size={16} />}
                label="Plan"
                value={subscription?.plan || subscription?.planName || "-"}
              />
              <InfoCard
                icon={<ShieldCheck size={16} />}
                label="Status"
                value={subscription?.status || "-"}
              />
              <InfoCard
                icon={<CreditCard size={16} />}
                label="Amount"
                value={`₹${subscription?.amount || 0}`}
              />
              <InfoCard
                icon={<CalendarDays size={16} />}
                label="Expiry"
                value={subscription?.endDate || subscription?.expiresAt || "-"}
              />
            </div>
          ) : null}

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <button
              onClick={() => navigate("/recruiter/dashboard")}
              className="rounded-2xl border border-line/65 bg-raised/65 px-5 py-3 font-medium transition hover:bg-fg/10"
            >
              Go to Dashboard
            </button>

            <button
              onClick={() => navigate("/recruiter/billing")}
              className="rounded-2xl bg-brand-400 px-5 py-3 font-semibold text-on-bright transition hover:bg-brand-300"
            >
              Open Billing
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

function InfoCard({ icon, label, value }) {
  return (
    <div className="portal-card rounded-2xl border border-line/65 bg-raised p-4">
      <div className="mb-2 flex items-center gap-2 text-accent">
        {icon}
        <span className="text-sm font-medium">{label}</span>
      </div>
      <p className="text-sm text-secondary">{value}</p>
    </div>
  );
}