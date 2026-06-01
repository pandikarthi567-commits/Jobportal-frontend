import React, { useEffect } from "react";
import Header from "./components/Header";
import Hero from "./components/Hero";
import Features from "./components/Features";
import RegisteredCompanies from "./components/RegisteredCompanies";
import CTASection from "./components/CTASection";
import Footer from "./components/Footer";

const LandingPage = () => {
  useEffect(() => {
    const prevHtmlOverflowX = document.documentElement.style.overflowX;
    const prevBodyOverflowX = document.body.style.overflowX;

    document.documentElement.style.overflowX = "clip";
    document.body.style.overflowX = "clip";

    return () => {
      document.documentElement.style.overflowX = prevHtmlOverflowX;
      document.body.style.overflowX = prevBodyOverflowX;
    };
  }, []);

  return (
    <div className="relative min-h-screen w-full overflow-x-clip bg-dark-2 text-white">

      <div className="relative z-10">
        <Header />

        <main className="overflow-x-clip">
          <Hero />
          <Features />
          <RegisteredCompanies />
          <CTASection />
        </main>

        <Footer />
      </div>
    </div>
  );
};

export default LandingPage;