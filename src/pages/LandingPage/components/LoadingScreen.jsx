/* eslint-disable no-unused-vars */
import { motion } from "framer-motion";
import { useEffect } from "react";
import Logo from "../../images/Job-portal.png";

const LoadingScreen = ({ onFinish }) => {
  useEffect(() => {
    const hasSeenLoader = sessionStorage.getItem("hasSeenLoader");

    if (hasSeenLoader) {
      onFinish();
      return;
    }

    const timer = setTimeout(() => {
      sessionStorage.setItem("hasSeenLoader", "true");
      onFinish();
    }, 2800);

    return () => clearTimeout(timer);
  }, [onFinish]);

  return (
    <div className="fixed inset-0 z-999 flex items-center justify-center overflow-hidden bg-dark-2">
      <div className="absolute inset-0">
        <div className="absolute left-10 top-20 h-40 w-40 rounded-full bg-coral-500/15 blur-3xl" />
        <div className="absolute bottom-10 right-10 h-52 w-52 rounded-full bg-teal-500/15 blur-3xl" />
      </div>

      <div className="relative z-10 flex flex-col items-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.82 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.1, ease: "easeOut" }}
          className="rounded-4xl border border-white/10 bg-white/4 p-6 shadow-[0_20px_60px_rgba(0,0,0,0.35)] backdrop-blur-xl"
        >
          <motion.img
            src={Logo}
            alt="Loading Logo"
            className="w-55 md:w-70"
            animate={{
              y: [0, -10, 0],
            }}
            transition={{
              duration: 2.2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-6 h-1.5 w-40 overflow-hidden rounded-full bg-white/10"
        >
          <motion.div
            className="h-full rounded-full bg-linear-to-r from-coral-400 to-teal-400"
            initial={{ x: "-100%" }}
            animate={{ x: "100%" }}
            transition={{
              duration: 1.3,
              repeat: Infinity,
              ease: "linear",
            }}
          />
        </motion.div>
      </div>
    </div>
  );
};

export default LoadingScreen;