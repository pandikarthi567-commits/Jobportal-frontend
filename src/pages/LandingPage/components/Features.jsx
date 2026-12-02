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
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: "easeOut" },
  },
};

const cardHover = {
  y: -3,
  transition: { duration: 0.25, ease: "easeOut" },
};

const FeatureCard = ({ feature, employer = false }) => {
  return (
    <motion.div
      variants={fadeUp}
      whileHover={cardHover}
      className="portal-card group rounded-2xl border border-line bg-panel p-6 transition-colors hover:border-accent/50"
    >
      <div className="relative flex min-w-0 items-start gap-4">
        <div
          className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-raised ${employer ? "text-caution" : "text-accent"}`}
        >
          <feature.icon className="h-6 w-6" />
        </div>

        <div className="min-w-0">
          <h4 className="mb-2 wrap-break-word text-xl font-semibold text-fg">
            {feature.title}
          </h4>
          <p className="wrap-break-word leading-7 text-muted">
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
      transition={{ duration: 0.38, ease: "easeOut" }}
      className="relative overflow-x-clip overflow-y-hidden bg-transparent py-24"
    >
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -left-20 top-20 h-72 w-72 rounded-full bg-brand-500/10 blur-3xl" />
        <div className="absolute bottom-10 right-0 h-80 w-80 rounded-full bg-brand-500/10 blur-3xl" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 md:px-8 lg:px-12">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.38 }}
          className="mx-auto mb-16 max-w-3xl text-center"
        >
          <div className="mb-4 inline-flex items-center rounded-full border border-brand-400/20 bg-brand-500/10 px-4 py-1.5 text-sm font-medium text-accent">
            Powerful tools for both sides
          </div>

          <h2 className="text-4xl font-bold tracking-tight text-fg md:text-5xl">
            Everything you need to
            <span className="mt-2 block text-accent">
              grow faster
            </span>
          </h2>

          <p className="mt-5 text-lg leading-8 text-muted">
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
              <h3 className="text-3xl font-bold text-fg">For Job Seekers</h3>
              <div className="mt-3 h-1 w-24 rounded-full bg-action/55" />
            </motion.div>

            <div className="space-y-5">
              {jobSeekerFeatures.map((feature, index) => (
                <FeatureCard key={index} feature={feature} />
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
              <h3 className="text-3xl font-bold text-fg">For Employers</h3>
              <div className="mt-3 h-1 w-24 rounded-full bg-caution/55" />
            </motion.div>

            <div className="space-y-5">
              {employerFeatures.map((feature, index) => (
                <FeatureCard key={index} feature={feature} employer />
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </motion.section>
  );
};

export default Features;