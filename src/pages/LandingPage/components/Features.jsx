/* eslint-disable no-unused-vars */
import React from "react";
import { motion } from "framer-motion";
import { employerFeatures, jobSeekerFeatures } from "../../utils/data";

const sectionVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.12,
    },
  },
};

const fadeUp = {
  hidden: { opacity: 0, y: 26 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: "easeOut" },
  },
};

const cardHover = {
  y: -8,
  transition: { duration: 0.25, ease: "easeOut" },
};

const FeatureCard = ({ feature, accent = "blue" }) => {
  const accentStyles =
    accent === "orange"
      ? {
          wrapper:
            "from-orange-500/10 via-red-500/5 to-transparent border-orange-500/20 hover:border-orange-400/40",
          iconWrap:
            "bg-orange-500/10 text-orange-300 group-hover:bg-orange-400 group-hover:text-black",
          glow: "group-hover:shadow-[0_0_35px_rgba(249,115,22,0.18)]",
        }
      : {
          wrapper:
            "from-sky-500/10 via-cyan-500/5 to-transparent border-sky-500/20 hover:border-sky-400/40",
          iconWrap:
            "bg-sky-500/10 text-sky-300 group-hover:bg-cyan-400 group-hover:text-black",
          glow: "group-hover:shadow-[0_0_35px_rgba(56,189,248,0.18)]",
        };

  return (
    <motion.div
      variants={fadeUp}
      whileHover={cardHover}
      className={`group relative overflow-hidden rounded-3xl border bg-linear-to-br ${accentStyles.wrapper} bg-[#0b1220]/80 p-6 backdrop-blur-xl transition-all duration-300 ${accentStyles.glow}`}
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.08),transparent_45%)] opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
      <div className="relative flex min-w-0 items-start gap-4">
        <div
          className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl transition-all duration-300 ${accentStyles.iconWrap}`}
        >
          <feature.icon className="h-6 w-6" />
        </div>

        <div className="min-w-0">
          <h4 className="mb-2 wrap-break-word text-xl font-semibold text-white">
            {feature.title}
          </h4>
          <p className="wrap-break-word leading-7 text-slate-400">
            {feature.description}
          </p>
        </div>
      </div>
    </motion.div>
  );
};

const Features = () => {
  return (
    <motion.section
      initial={{ opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.7, ease: "easeOut" }}
      className="relative overflow-x-clip overflow-y-hidden bg-transparent py-24"
    >
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -left-20 top-20 h-72 w-72 rounded-full bg-sky-500/10 blur-3xl" />
        <div className="absolute bottom-10 right-0 h-80 w-80 rounded-full bg-orange-500/10 blur-3xl" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 md:px-8 lg:px-12">
        <motion.div
          initial={{ opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="mx-auto mb-16 max-w-3xl text-center"
        >
          <div className="mb-4 inline-flex items-center rounded-full border border-sky-400/20 bg-sky-500/10 px-4 py-1.5 text-sm font-medium text-sky-300">
            Powerful tools for both sides
          </div>

          <h2 className="text-4xl font-bold tracking-tight text-white md:text-5xl">
            Everything you need to
            <span className="mt-2 block bg-linear-to-r from-sky-400 to-teal-400 bg-clip-text text-transparent">
              grow faster
            </span>
          </h2>

          <p className="mt-5 text-lg leading-8 text-slate-400">
            From discovering the right opportunity to hiring the right talent,
            every feature is designed to feel modern, fast, and professional.
          </p>
        </motion.div>

        <div className="grid gap-10 lg:grid-cols-2 lg:gap-12">
          <motion.div
            variants={sectionVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="min-w-0"
          >
            <motion.div variants={fadeUp} className="mb-8">
              <h3 className="text-3xl font-bold text-white">For Job Seekers</h3>
              <div className="mt-3 h-1 w-24 rounded-full bg-linear-to-r from-sky-400 to-cyan-400" />
            </motion.div>

            <div className="space-y-5">
              {jobSeekerFeatures.map((feature, index) => (
                <FeatureCard key={index} feature={feature} accent="blue" />
              ))}
            </div>
          </motion.div>

          <motion.div
            variants={sectionVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="min-w-0"
          >
            <motion.div variants={fadeUp} className="mb-8">
              <h3 className="text-3xl font-bold text-white">For Employers</h3>
              <div className="mt-3 h-1 w-24 rounded-full bg-linear-to-r from-orange-400 to-red-400" />
            </motion.div>

            <div className="space-y-5">
              {employerFeatures.map((feature, index) => (
                <FeatureCard key={index} feature={feature} accent="orange" />
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </motion.section>
  );
};

export default Features;