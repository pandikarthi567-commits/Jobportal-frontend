/* eslint-disable no-unused-vars */
import React, { useState } from "react";
import {
  Briefcase,
  Facebook,
  Instagram,
  Linkedin,
  Twitter,
  Mail,
  Phone,
  MapPin,
  Clock3,
  ChevronRight,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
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
      staggerChildren: 0.12,
    },
  },
};

const fadeUp = {
  hidden: { opacity: 0, y: 26 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.65,
      ease: "easeOut",
    },
  },
};

const slideLeft = {
  hidden: { opacity: 0, x: -30, y: 10 },
  visible: {
    opacity: 1,
    x: 0,
    y: 0,
    transition: {
      duration: 0.6,
      ease: "easeOut",
    },
  },
};

const slideRight = {
  hidden: { opacity: 0, x: 30, y: 10 },
  visible: {
    opacity: 1,
    x: 0,
    y: 0,
    transition: {
      duration: 0.6,
      ease: "easeOut",
    },
  },
};

const detailContent = {
  contact: {
    title: "Contact Us",
    content: (
      <div className="space-y-4">
        <div className="flex items-start gap-3">
          <MapPin className="w-5 h-5 mt-0.5 text-coral-300 shrink-0" />
          <div>
            <p className="font-medium text-white">Office Address</p>
            <p className="text-sm leading-6 text-slate-400">
              JobPortal, Virudhunagar,
              Tamil Nadu, India.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <Mail className="w-5 h-5 mt-0.5 text-coral-300 shrink-0" />
          <div>
            <p className="font-medium text-white">Email</p>
            <p className="text-sm leading-6 text-slate-400">
              karthikp152005@gmail.com
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <Phone className="w-5 h-5 mt-0.5 text-coral-300 shrink-0" />
          <div>
            <p className="font-medium text-white">Phone</p>
            <p className="text-sm leading-6 text-slate-400">
              +91 98765 43210
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <Clock3 className="w-5 h-5 mt-0.5 text-coral-300 shrink-0" />
          <div>
            <p className="font-medium text-white">Working Hours</p>
            <p className="text-sm leading-6 text-slate-400">
              Monday - Sunday
              <br />
              9:00 AM - 10:00 PM
            </p>
          </div>
        </div>
      </div>
    ),
  },

  about: {
    title: "About Us",
    content: (
      <div className="space-y-3 text-sm leading-7 text-slate-400">
        <p>
          JobPortal is a modern hiring platform designed to connect talented job
          seekers with trusted companies in a fast, simple, and professional
          way.
        </p>
        <p>
          Our mission is to make job searching and recruitment easier, smarter,
          and more accessible for everyone.
        </p>
      </div>
    ),
  },

  careers: {
    title: "Careers",
    content: (
      <div className="space-y-3 text-sm leading-7 text-slate-400">
        <p>
          We are always looking for passionate people to join our growing team.
        </p>
        <p>
          Open roles may include Frontend Developer, Backend Developer, UI/UX
          Designer, HR Specialist, and Marketing Executive.
        </p>
        <p>
          Send your resume to <span className="text-coral-300">careers@jobportal.com</span>
        </p>
      </div>
    ),
  },

  terms: {
    title: "Terms & Conditions",
    content: (
      <div className="space-y-3 text-sm leading-7 text-slate-400">
        <p>
          By using JobPortal, users agree to provide accurate information while
          creating accounts, applying for jobs, or posting jobs.
        </p>
        <p>
          Companies must ensure that job postings are genuine and lawful.
          Misleading or fraudulent postings are not allowed.
        </p>
        <p>
          JobPortal reserves the right to update services, policies, and access
          rules whenever required.
        </p>
      </div>
    ),
  },
};

const Footer = () => {
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState("contact");

  const menuButtonClass = (key) =>
    `group flex w-full items-center justify-between rounded-xl px-3 py-3 text-left text-sm transition ${
      activeSection === key
        ? "bg-coral-500/10 text-coral-300 border border-coral-400/20"
        : "border border-transparent text-slate-400 hover:bg-white/5 hover:text-white"
    }`;

  return (
    <motion.footer
      variants={sectionReveal}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.12 }}
      className="relative overflow-x-hidden overflow-y-hidden border-t border-white/10 bg-dark-2 text-gray-300"
    >
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="absolute top-0 left-0 w-40 h-40 rounded-full bg-coral-500/10 blur-3xl"
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1, delay: 0.15, ease: "easeOut" }}
          className="absolute bottom-0 right-0 w-48 h-48 rounded-full bg-teal-500/10 blur-3xl"
        />
      </div>

      <motion.div
        initial={{ width: 0 }}
        whileInView={{ width: "100%" }}
        viewport={{ once: true }}
        transition={{ duration: 1.2, ease: "easeOut" }}
        className="h-0.5 bg-linear-to-r from-coral-400 to-teal-400"
      />

      <div className="relative z-10 w-full px-5 mx-auto max-w-7xl py-14">
        <div className="grid gap-10 lg:grid-cols-[1.1fr_0.85fr_1.35fr]">
          <motion.div variants={slideLeft} className="min-w-0">
            <div
              onClick={() => navigate("/")}
              className="flex items-center min-w-0 gap-3 mb-5 cursor-pointer"
            >
              <div className="flex items-center justify-center w-12 h-12 shadow-lg shrink-0 rounded-2xl bg-linear-to-r from-coral-400 to-teal-400">
                <Briefcase className="w-6 h-6 text-black" />
              </div>
              <div className="min-w-0">
                <h3 className="text-2xl font-bold text-white truncate">
                  JobPortal
                </h3>
                <p className="text-sm truncate text-slate-400">
                  Professional Hiring Platform
                </p>
              </div>
            </div>

            <p className="max-w-sm text-sm leading-7 wrap-break-word text-slate-400">
              Connecting talented professionals with innovative companies through
              a fast, reliable, and beautifully crafted hiring experience.
            </p>

            <div className="mt-6">
              <p className="mb-3 text-sm font-medium text-white">Connect with us</p>
              <div className="flex items-center gap-3">
                {[Facebook, Instagram, Twitter, Linkedin].map((Icon, index) => (
                  <motion.button
                    key={index}
                    whileHover={{ scale: 1.06, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                    className="flex items-center justify-center w-10 h-10 transition border shrink-0 rounded-xl border-white/10 bg-white/5 text-slate-300 hover:border-coral-400/30 hover:text-coral-300"
                  >
                    <Icon className="w-4 h-4" />
                  </motion.button>
                ))}
              </div>
            </div>
          </motion.div>

          <motion.div variants={fadeUp} className="min-w-0">
            <h4 className="mb-4 text-lg font-semibold text-white">Company</h4>

            <div className="space-y-2">
              <button
                onClick={() => setActiveSection("about")}
                className={menuButtonClass("about")}
              >
                <span>About us</span>
                <ChevronRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => setActiveSection("careers")}
                className={menuButtonClass("careers")}
              >
                <span>Careers</span>
                <ChevronRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => setActiveSection("terms")}
                className={menuButtonClass("terms")}
              >
                <span>Terms & Conditions</span>
                <ChevronRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => setActiveSection("contact")}
                className={menuButtonClass("contact")}
              >
                <span>Contact us</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>

          <motion.div variants={slideRight} className="min-w-0">
            <div className="h-full rounded-3xl border border-white/10 bg-white/4 p-6 shadow-[0_10px_40px_rgba(0,0,0,0.25)]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeSection}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -18 }}
                  transition={{ duration: 0.35, ease: "easeOut" }}
                >
                  <h4 className="mb-4 text-xl font-semibold text-white">
                    {detailContent[activeSection].title}
                  </h4>

                  {detailContent[activeSection].content}
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        </div>

        <motion.div
          variants={fadeUp}
          className="pt-6 mt-12 border-t border-white/10">
          <div className="flex items-center justify-center text-center">
          <motion.p
            initial={{ opacity: 0.6 }}
            animate={{ opacity: 1 }}
            transition={{
            repeat: Infinity,
            repeatType: "reverse",
            duration: 2,
          }}
          className="text-sm font-medium bg-linear-to-r from-coral-400 via-teal-300 to-coral-400 bg-clip-text text-transparent drop-shadow-[0_0_8px_rgba(255,75,50,0.5)]">
              © {new Date().getFullYear()} Time To Program. All rights reserved.
          </motion.p>
          </div>
        </motion.div>
      </div>
    </motion.footer>
  );
};

export default Footer;