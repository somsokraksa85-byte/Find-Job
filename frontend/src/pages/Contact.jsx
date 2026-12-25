import React from "react";
import DotGrid from "@/components/DotGrid";
import Mascot from "@/components/common/Mascot";
import ContactForm from "@/components/contact/ContactForm";
import ContactWays from "@/components/contact/ContactWays";
import Faq from "@/components/contact/Faq";
import FindUs from "@/components/contact/FindUs";
import { useSettings } from "@/context/SettingsContext";

const Contact = () => {
  const site = useSettings();
  return (
    <>
      <section className="relative isolate -mt-16 md:-mt-20 pt-16 md:pt-20 bg-[#1b1340] text-white overflow-hidden">
        <div className="absolute inset-0 -z-10 max-md:hidden" aria-hidden="true">
          <DotGrid dotSize={3} gap={30} baseColor="#2b2158" activeColor="#ffc629" proximity={130} />
        </div>
        {/* The cards below reach over the lower edge */}
        <div className="page-width pt-6 pb-20 md:pt-12 md:pb-32 flex items-center justify-between gap-5">
          <div>
            <h1 className="text-[clamp(1.6rem,7.5vw,2.5rem)] lg:text-5xl font-bold leading-[1.45]!">
              មានសំណួរ? <span className="text-[#ffc629] sm:whitespace-nowrap">និយាយជាមួយយើង</span>
            </h1>
            <p className="mt-2 md:mt-3 md:text-lg text-white/80 leading-relaxed max-w-xl">
              ត្រូវការជំនួយ ឬមានមតិយោបល់? ទូរសព្ទ សរសេរ ឬមកជួបយើងផ្ទាល់។
            </p>
          </div>
          <span className="max-sm:hidden size-36 lg:size-44 shrink-0 grid place-items-center rounded-full bg-[#ffc629]" aria-hidden="true">
            <Mascot className="w-[62%] translate-x-[4%] translate-y-[4%]" />
          </span>
        </div>
      </section>

      <div className="relative page-width -mt-14 md:-mt-20 pb-10 md:pb-20 grid grid-cols-1 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] gap-4 md:gap-6">
        <ContactForm />
        <div className="flex flex-col gap-4 md:gap-6">
          <ContactWays site={site} />
          <FindUs address={site.address} />
        </div>
      </div>

      <Faq />
    </>
  );
};

export default Contact;
