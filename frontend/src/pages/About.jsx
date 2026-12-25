import React from "react";
import { Link } from "react-router-dom";
import AboutHero from "@/components/about/AboutHero";
import Features from "@/components/about/Features";
import HowItWorks from "@/components/about/HowItWorks";
import Team from "@/components/about/Team";
import Mascot from "@/components/common/Mascot";
import { useAuth } from "@/context/AuthContext";

const About = () => {
  const { isAuthenticated } = useAuth();
  return (
    <>
      <AboutHero />
      <HowItWorks />
      <Features />
      <Team />

      <section className="page-width pb-10 md:pb-20">
        <div className="flex flex-col sm:flex-row items-center gap-x-8 gap-y-4 rounded-3xl bg-[#ffc629] text-[#1b1340] px-6 py-8 md:px-12 md:py-10 max-sm:text-center">
          <Mascot className="size-24 md:size-32 shrink-0" />
          <div className="flex-1">
            <h2 className="text-2xl md:text-4xl font-bold leading-normal!">ឱកាសបន្ទាប់កំពុងរង់ចាំអ្នក</h2>
            <p className="mt-1 md:text-lg">មានសំណួរ? យើងរីករាយជួយអ្នក។</p>
          </div>
          <div className="flex flex-wrap gap-3 max-sm:w-full">
            <Link
              to={isAuthenticated ? "/jobs" : "/register"}
              className="h-12 px-6 max-sm:grow inline-flex items-center justify-center rounded-full bg-[#1b1340] font-bold text-white hover:bg-blue-800 transition-colors outline-none focus-visible:ring-3 focus-visible:ring-white"
            >
              {isAuthenticated ? "ស្វែងរកការងារ" : "បង្កើតគណនី"}
            </Link>
            <Link
              to="/contact"
              className="h-12 px-6 max-sm:grow inline-flex items-center justify-center rounded-full border-2 border-[#1b1340] font-bold hover:bg-[#1b1340] hover:text-white transition-colors outline-none focus-visible:ring-3 focus-visible:ring-white"
            >
              សួរយើង
            </Link>
          </div>
        </div>
      </section>
    </>
  );
};

export default About;
