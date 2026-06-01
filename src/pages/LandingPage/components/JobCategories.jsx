/* eslint-disable no-unused-vars */
import React from "react";
import { motion } from "framer-motion";
import {
  Code2,
  BarChart3,
  Megaphone,
  BriefcaseBusiness,
  Stethoscope,
  Landmark,
  Palette,
  ShieldCheck,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

const categories = [
  { title: "Software Development", jobs: "4,200+ Jobs", icon: Code2 },
  { title: "Marketing", jobs: "1,450+ Jobs", icon: Megaphone },
  { title: "Business & Sales", jobs: "2,300+ Jobs", icon: BriefcaseBusiness },
  { title: "Finance", jobs: "980+ Jobs", icon: Landmark },
  { title: "Healthcare", jobs: "1,120+ Jobs", icon: Stethoscope },
  { title: "Design & Creative", jobs: "860+ Jobs", icon: Palette },
  { title: "Data & Analytics", jobs: "1,050+ Jobs", icon: BarChart3 },
  { title: "Cyber Security", jobs: "640+ Jobs", icon: ShieldCheck },
];

const container = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const card = {
  hidden: { opacity: 0, y: 22 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: "easeOut" },
  },
};

const JobCategories = () => {
  const navigate = useNavigate();

  return (
    <section className="relative overflow-hidden bg-dark-2 py-24">
      <div className="container relative z-10 mx-auto px-4 md:px-8 lg:px-12">
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="mx-auto mb-14 max-w-3xl text-center"
        >
          <div className="mb-4 inline-flex rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-sm font-medium text-sky-300">
            Explore categories
          </div>
          <h2 className="text-4xl font-bold text-white md:text-5xl">
            Discover jobs by
            <span className="block bg-linear-to-r from-sky-400 to-cyan-400 bg-clip-text text-transparent">
              industry and role
            </span>
          </h2>
          <p className="mt-5 text-lg leading-8 text-slate-400">
            Browse the most in-demand categories and find opportunities that
            match your skills and career goals.
          </p>
        </motion.div>

        <motion.div
          variants={container}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
        >
          {categories.map((category, index) => {
            const Icon = category.icon;
            return (
              <motion.div
                key={index}
                variants={card}
                whileHover={{ y: -8, scale: 1.01 }}
                onClick={() =>
                  navigate(`/find-jobs?category=${encodeURIComponent(category.title)}`)
                }
                className="group cursor-pointer rounded-3xl border border-white/10 bg-white/4 p-6 backdrop-blur-xl transition-all duration-300 hover:border-sky-400/30 hover:shadow-[0_18px_50px_rgba(0,0,0,0.35)]"
              >
                <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-500/10 text-sky-300 transition-all duration-300 group-hover:bg-sky-400 group-hover:text-black">
                  <Icon className="h-6 w-6" />
                </div>

                <h3 className="text-lg font-semibold text-white">
                  {category.title}
                </h3>
                <p className="mt-2 text-sm text-slate-400">{category.jobs}</p>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
};

export default JobCategories;