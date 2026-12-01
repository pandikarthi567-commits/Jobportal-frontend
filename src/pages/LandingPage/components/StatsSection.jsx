/* eslint-disable no-unused-vars */
import React from "react";
import { motion } from "framer-motion";
import {
  BriefcaseBusiness,
  Building2,
  Users,
  BadgeCheck,
} from "lucide-react";

const stats = [
  {
    title: "Active Jobs",
    value: "25K+",
    desc: "Fresh opportunities from verified recruiters and growing companies.",
    icon: BriefcaseBusiness,
  },
  {
    title: "Companies",
    value: "3.2K+",
    desc: "Top startups, MNCs, product firms, and trusted hiring brands.",
    icon: Building2,
  },
  {
    title: "Candidates",
    value: "1L+",
    desc: "Skilled job seekers building careers with smarter profile matching.",
    icon: Users,
  },
  {
    title: "Successful Matches",
    value: "18K+",
    desc: "Meaningful job connections powered by better discovery and trust.",
    icon: BadgeCheck,
  },
];

const container = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.12,
    },
  },
};

const item = {
  hidden: { opacity: 0, y: 35 },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.65,
      ease: "easeOut",
    },
  },
};

const StatsSection = () => {
  return (
    <motion.section
      initial={{ opacity: 0, y: 45 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.7, ease: "easeOut" }}
      className="relative px-4 py-16 bg-transparent overflow-x-clip sm:px-6 lg:px-8"
    >
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute left-[8%] top-10 h-64 w-64 rounded-full bg-coral-500/8 blur-3xl" />
        <div className="absolute right-[8%] bottom-0 h-72 w-72 rounded-full bg-coral-500/8 blur-3xl" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl">
        <div className="mb-10 text-center">
          <p className="inline-flex px-4 py-2 mb-3 text-sm border rounded-full border-white/10 bg-white/5 text-coral-200 backdrop-blur-xl">
            Trusted by job seekers and recruiters
          </p>

          <h2 className="text-3xl font-semibold text-white sm:text-4xl">
            Platform growth that
            <span className="text-gradient"> speaks for itself</span>
          </h2>

          <p className="max-w-2xl mx-auto mt-4 text-sm leading-7 text-slate-300 sm:text-base">
            From fresher jobs to premium hiring campaigns, your portal should
            feel strong, modern, and fast. These stats create trust instantly.
          </p>
        </div>

        <motion.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
          className="grid gap-6 md:grid-cols-2 xl:grid-cols-4"
        >
          {stats.map((stat, index) => {
            const Icon = stat.icon;

            return (
              <motion.div
                key={index}
                variants={item}
                whileHover={{ y: -6, scale: 1.01 }}
                className="border-gradient glass-strong section-glow relative rounded-[28px] p-6"
              >
                <div className="flex items-center justify-center mb-5 h-14 w-14 rounded-2xl bg-coral-400/10 text-coral-300">
                  <Icon size={26} />
                </div>

                <h3 className="text-sm font-medium text-slate-400">
                  {stat.title}
                </h3>

                <motion.p
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.08 }}
                  className="mt-2 text-4xl font-bold text-white"
                >
                  {stat.value}
                </motion.p>

                <p className="mt-4 text-sm leading-7 text-slate-300">
                  {stat.desc}
                </p>

                <div className="absolute w-24 h-24 rounded-full -right-6 -top-6 bg-coral-400/10 blur-3xl" />
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </motion.section>
  );
};

export default StatsSection;