/* eslint-disable no-unused-vars */
import React from "react";
import { motion } from "framer-motion";
import {
  Check,
  FilePlus2,
  ArrowRight,
  Sparkles,
  LayoutTemplate,
  Eye,
  Star,
} from "lucide-react";

const cardVariants = {
  initial: { opacity: 0, y: 18, scale: 0.98 },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.35, ease: "easeOut" },
  },
  hover: {
    y: -8,
    transition: { duration: 0.22, ease: "easeOut" },
  },
};

const TemplateCard = ({ template, onChoose }) => {
  return (
    <motion.div
      variants={cardVariants}
      initial="initial"
      animate="animate"
      whileHover="hover"
      className="group relative overflow-hidden rounded-[30px] border border-line/65 bg-raised/65 shadow-[0_18px_60px_rgba(0,0,0,0.28)] backdrop-blur-xl transition hover:border-brand-400/20"
    >
      <div className="absolute inset-0 bg-linear-to-br from-fg/3 via-transparent to-brand-500/3" />

      <div className="relative h-97.5 overflow-hidden bg-canvas">
        {template.isBlank ? (
          <div className="flex h-full items-center justify-center bg-linear-to-br from-canvas via-panel to-raised p-8">
            <motion.div
              whileHover={{ scale: 1.02 }}
              className="flex h-full w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-fg/15 bg-raised/65 text-center"
            >
              <div className="mb-5 rounded-full bg-fg/10 p-5 text-secondary shadow-lg">
                <FilePlus2 size={34} />
              </div>

              <h3 className="text-2xl font-bold text-fg">
                Create Blank Resume
              </h3>

              <p className="mt-3 max-w-xs text-sm leading-6 text-secondary">
                Start with a clean empty page and add every section exactly the
                way you want.
              </p>

              <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-line/65 bg-raised/65 px-4 py-2 text-xs font-medium text-secondary">
                <LayoutTemplate size={14} />
                Full manual editing
              </div>
            </motion.div>
          </div>
        ) : (
          <>
            <img
              src={template.preview}
              alt={template.name}
              className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-[1.06]"
            />

            <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/10 to-transparent opacity-90" />

            <div className="pointer-events-none absolute inset-x-0 bottom-0 p-5">
              <div className="translate-y-4 opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                <div className="rounded-2xl border border-line/65 bg-black/45 p-4 backdrop-blur-md">
                  <div className="mb-2 flex items-center gap-2 text-accent">
                    <Eye size={14} />
                    <span className="text-xs font-semibold uppercase tracking-[0.2em]">
                      Preview
                    </span>
                  </div>

                  <p className="text-sm leading-6 text-secondary">
                    {template.description}
                  </p>
                </div>
              </div>
            </div>
          </>
        )}

        <div className="absolute left-4 top-4 rounded-full border border-line/65 bg-black/65 px-3 py-1 text-xs font-semibold text-fg shadow-sm backdrop-blur">
          {template.isBlank ? "Blank" : "Template"}
        </div>

        {template.recommendedFor && (
          <motion.div
            animate={{
              y: [0, -2, 0],
            }}
            transition={{
              duration: 2.2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-full bg-brand-500/90 px-3 py-1 text-[11px] font-semibold text-fg shadow-lg"
          >
            <Star size={12} className="fill-white" />
            {template.recommendedFor}
          </motion.div>
        )}
      </div>

      <div className="relative p-6">
        <div className="mb-3 flex items-start gap-3">
          <div className="rounded-full bg-brand-500/10 p-2.5 text-accent shadow-inner">
            {template.isBlank ? (
              <LayoutTemplate size={16} />
            ) : (
              <Sparkles size={16} />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <h3 className="text-xl font-bold leading-tight text-fg">
              {template.name}
            </h3>

            <p className="mt-1 text-sm text-muted">
              {template.category || "Professional"}
            </p>
          </div>
        </div>

        <p className="min-h-18 text-sm leading-6 text-secondary">
          {template.description}
        </p>

        <div className="mt-5 flex flex-wrap gap-2">
          {template.features.map((feature) => (
            <span
              key={feature}
              className="inline-flex items-center gap-1 rounded-full border border-line/65 bg-raised/65 px-3 py-1.5 text-xs font-medium text-secondary"
            >
              <Check size={12} className="text-accent" />
              {feature}
            </span>
          ))}
        </div>

        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={onChoose}
          className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-linear-to-r from-brand-600 to-brand-500 px-4 py-3.5 text-sm font-semibold text-white shadow-lg transition hover:from-brand-500 hover:to-brand-400"
        >
          {template.isBlank ? "Start Blank Resume" : "Use This Template"}
          <ArrowRight size={16} />
        </motion.button>
      </div>
    </motion.div>
  );
};

export default TemplateCard;