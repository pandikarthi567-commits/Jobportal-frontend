/* eslint-disable no-unused-vars */
import { motion } from "framer-motion";
import { ArrowRight, BriefcaseBusiness, UserPlus } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function CTASection() {
  const navigate = useNavigate();

  return (
    <section className="px-4 py-16 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.35 }}
        className="portal-card mx-auto grid max-w-6xl items-center gap-8 rounded-[2rem] border border-line bg-panel p-8 sm:p-12 lg:grid-cols-[1fr_auto]"
      >
        <div>
          <h2 className="max-w-2xl text-3xl font-bold tracking-tight text-fg sm:text-4xl">
            Ready to make your next move?
          </h2>
          <p className="mt-3 max-w-xl leading-relaxed text-secondary">
            Browse openings or create an account to save jobs and track your applications.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => navigate("/signup")}
            className="inline-flex items-center gap-2 rounded-xl bg-action px-5 py-3 font-semibold text-action-foreground transition-colors hover:bg-action-hover"
          >
            <UserPlus size={18} />
            Create account
          </button>
          <button
            onClick={() => navigate("/find-jobs")}
            className="inline-flex items-center gap-2 rounded-xl border border-line bg-panel px-5 py-3 font-semibold text-fg transition-colors hover:bg-raised"
          >
            <BriefcaseBusiness size={18} />
            Browse jobs
            <ArrowRight size={16} />
          </button>
        </div>
      </motion.div>
    </section>
  );
}
