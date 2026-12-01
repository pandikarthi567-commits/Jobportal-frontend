/* eslint-disable no-unused-vars */
import React from "react";
import { motion } from "framer-motion";
import { ArrowRight, BriefcaseBusiness, UserPlus, Building2 } from "lucide-react";
import { useNavigate } from "react-router-dom";

const sectionReveal = {
  hidden: { opacity: 0, y: 45 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.8,
      ease: "easeOut",
      when: "beforeChildren",
      staggerChildren: 0.14,
    },
  },
};

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.7,
      ease: "easeOut",
    },
  },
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

const CTASection = () => {
  const navigate = useNavigate();

  return (
    <motion.section
      variants={sectionReveal}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.2 }}
      className="relative overflow-x-clip bg-transparent px-4 py-20 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-7xl">
        <motion.div
          variants={fadeUp}
          className="relative overflow-hidden rounded-[34px] border border-white/10 bg-white/5 px-6 py-10 shadow-[0_25px_100px_rgba(0,0,0,0.45)] backdrop-blur-2xl sm:px-10 lg:px-14 lg:py-14"
        >
          <div className="absolute inset-0 grid-bg opacity-20" />

          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1, ease: "easeOut" }}
              className="absolute -left-16 top-0 h-40 w-40 rounded-full bg-coral-400/20 blur-[90px]"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1, delay: 0.15, ease: "easeOut" }}
              className="absolute -right-10 bottom-0 h-44 w-44 rounded-full bg-coral-500/20 blur-[100px]"
            />
          </div>

          <div className="relative z-10 grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
            <div>
              <motion.p
                variants={fadeUp}
                className="mb-4 inline-flex rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-coral-200"
              >
                Start your next move
              </motion.p>

              <motion.h2
                variants={fadeUp}
                className="max-w-3xl text-3xl font-semibold leading-tight text-white sm:text-4xl md:text-5xl"
              >
                A job portal home page that feels
                <span className="text-gradient"> modern, premium, and alive</span>
              </motion.h2>

              <motion.p
                variants={fadeUp}
                className="mt-5 max-w-2xl text-base leading-8 text-slate-300"
              >
                Help job seekers discover their next opportunity and help
                recruiters hire faster with a homepage that looks polished,
                animated, and trustworthy from the first screen itself.
              </motion.p>

              <motion.div
                variants={fadeUp}
                className="mt-8 flex flex-wrap gap-4"
              >
                <motion.button
                  variants={slideLeft}
                  whileHover={{ scale: 1.04, y: -2 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => navigate("/signup")}
                  className="inline-flex items-center gap-2 rounded-2xl bg-linear-to-r from-coral-400 via-coral-400 to-teal-300 px-6 py-3.5 font-semibold text-slate-950 transition duration-300 shadow-lg"
                >
                  <UserPlus size={18} />
                  Create Account
                </motion.button>

                <motion.button
                  variants={slideRight}
                  whileHover={{ scale: 1.04, y: -2 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => navigate("/find-jobs")}
                  className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/4 px-6 py-3.5 font-semibold text-white transition hover:bg-white/8"
                >
                  <BriefcaseBusiness size={18} />
                  Browse Jobs
                  <ArrowRight size={18} />
                </motion.button>
              </motion.div>
            </div>

            <div className="grid gap-4">
              <motion.div
                variants={slideRight}
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                className="rounded-[28px] border border-white/10 bg-dark-3/85 p-5 backdrop-blur-xl"
              >
                <div className="flex items-start gap-4">
                  <div className="rounded-2xl bg-coral-400/10 p-3 text-coral-300">
                    <Building2 size={24} />
                  </div>
                  <div>
                    <p className="text-sm text-slate-400">Recruiter Growth</p>
                    <h3 className="mt-1 text-xl font-semibold text-white">
                      Premium hiring visibility
                    </h3>
                    <p className="mt-2 text-sm leading-7 text-slate-300">
                      Show jobs, manage applicants, and get a cleaner hiring
                      workflow with modern dashboard UX.
                    </p>
                  </div>
                </div>
              </motion.div>

              <motion.div
                variants={slideRight}
                animate={{ y: [0, 8, 0] }}
                transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
                className="rounded-[28px] border border-white/10 bg-dark-3/85 p-5 backdrop-blur-xl"
              >
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-sm text-slate-400">Candidate Activity</span>
                  <span className="rounded-full bg-emerald-400/15 px-3 py-1 text-xs text-emerald-300">
                    Live
                  </span>
                </div>

                <div className="flex h-24 items-end gap-2">
                  {[24, 38, 55, 44, 67, 76, 88].map((height, index) => (
                    <motion.div
                      key={index}
                      initial={{ height: 0 }}
                      whileInView={{ height: `${height}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.7, delay: index * 0.08 }}
                      className="w-full rounded-t-xl bg-linear-to-t from-coral-500/60 to-coral-300/80"
                    />
                  ))}
                </div>

                <p className="mt-4 text-sm leading-7 text-slate-300">
                  More engagement, faster discovery, and cleaner conversions
                  across your homepage flow.
                </p>
              </motion.div>
            </div>
          </div>
        </motion.div>
      </div>
    </motion.section>
  );
};

export default CTASection;