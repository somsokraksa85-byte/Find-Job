import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Building2, FileText, MessageSquare, Megaphone, Search, UserPlus, Users } from "lucide-react";
import { motion, MotionConfig } from "motion/react";
import { Tabs } from "radix-ui";
import { useAuth } from "@/context/AuthContext";

const SIDES = [
  {
    value: "seeker",
    label: "អ្នកស្វែងរកការងារ",
    steps: [
      { icon: UserPlus, title: "បង្កើតគណនី", text: "បំពេញឈ្មោះ អ៊ីមែល និងពាក្យសម្ងាត់ ជាការស្រេច។" },
      { icon: FileText, title: "ដាក់ CV របស់អ្នក", text: "ដាក់ឯកសារ PDF ឬ Word ម្តង រួចប្រើវាបានច្រើនដង។" },
      { icon: Search, title: "រកឃើញ និងដាក់ពាក្យ", text: "ត្រងតាមទីតាំង ប្រាក់ខែ និងបទពិសោធន៍ ហើយដាក់ពាក្យ។" },
      { icon: MessageSquare, title: "ជជែក និងសម្ភាសន៍", text: "ផ្ញើសារទៅនិយោជក និងមើលថ្ងៃណាត់សម្ភាសន៍។" },
    ],
  },
  {
    value: "employer",
    label: "និយោជក",
    steps: [
      { icon: UserPlus, title: "បង្កើតគណនីនិយោជក", text: "ជ្រើសរើស «និយោជក» នៅពេលចុះឈ្មោះ។" },
      { icon: Building2, title: "បង្ហាញក្រុមហ៊ុន", text: "ដាក់ឡូហ្គោ និងព័ត៌មាន រួចរង់ចាំការអនុម័តពីយើង។" },
      { icon: Megaphone, title: "ប្រកាសការងារ", text: "អ្នកដែលតាមដានក្រុមហ៊ុន នឹងទទួលបានដំណឹងភ្លាម។" },
      { icon: Users, title: "ជ្រើសរើសបេក្ខជន", text: "មើល CV ផ្ញើសារ និងណាត់សម្ភាសន៍ នៅកន្លែងតែមួយ។" },
    ],
  },
];

/** Where the button under the steps goes. Someone with the other kind of account gets no button. */
const nextStep = (side, user) => {
  if (side === "seeker") return { to: "/jobs", label: "មើលការងារទាំងអស់" };
  if (!user) return { to: "/register?role=employer", label: "បង្កើតគណនីនិយោជក" };
  if (user.role === "employer") return { to: "/employer/post-job", label: "ប្រកាសការងារ" };
  return null;
};

const HowItWorks = () => {
  const { user } = useAuth();
  const [side, setSide] = useState("seeker");
  const next = nextStep(side, user);

  return (
    <section className="py-10 md:py-20" aria-labelledby="how-title">
      <MotionConfig reducedMotion="user">
        <Tabs.Root value={side} onValueChange={setSide} className="page-width">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
            <div>
              <h2 id="how-title" className="text-[1.375rem] md:text-4xl font-bold leading-normal! text-slate-900">
                ចាប់ផ្តើមក្នុង ៤ ជំហាន
              </h2>
              <p className="md:mt-1 text-[15px] md:text-lg text-slate-600">តើអ្នកមក Orkas ដើម្បីអ្វី?</p>
            </div>
            <Tabs.List aria-label="ប្រភេទអ្នកប្រើ" className="grid grid-cols-2 p-1.5 rounded-full bg-blue-100 max-lg:w-full lg:min-w-md">
              {SIDES.map(({ value, label }) => (
                <Tabs.Trigger
                  key={value}
                  value={value}
                  className="relative h-11 px-3 sm:px-6 rounded-full font-bold max-sm:text-sm whitespace-nowrap text-blue-800 data-[state=active]:text-white cursor-pointer transition-colors outline-none focus-visible:ring-3 focus-visible:ring-blue-400"
                >
                  {side === value && (
                    <motion.span layoutId="about-side" transition={{ type: "spring", stiffness: 380, damping: 34 }} className="absolute inset-0 rounded-full bg-[#1b1340]" />
                  )}
                  <span className="relative">{label}</span>
                </Tabs.Trigger>
              ))}
            </Tabs.List>
          </div>

          {SIDES.map(({ value, steps }) => (
            <Tabs.Content key={value} value={value} className="mt-7 md:mt-12 rounded-2xl outline-none focus-visible:ring-3 focus-visible:ring-blue-400">
              <ol className="grid lg:grid-cols-4 lg:gap-8">
                {steps.map(({ icon: Icon, title, text }, index) => (
                  <motion.li
                    key={title}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.07, duration: 0.35 }}
                    className="relative flex lg:block gap-4 max-lg:pb-7 max-lg:last:pb-0"
                  >
                    {/* The line to the next step */}
                    {index < steps.length - 1 && (
                      <span aria-hidden="true" className="absolute bg-blue-200 max-lg:left-7 max-lg:-translate-x-1/2 max-lg:top-14 max-lg:bottom-0 max-lg:w-0.5 lg:left-16 lg:-right-8 lg:top-8 lg:h-0.5" />
                    )}
                    <span
                      className={`relative size-14 lg:size-16 shrink-0 grid place-items-center rounded-2xl ${
                        index === steps.length - 1 ? "bg-[#ffc629] text-[#1b1340]" : "bg-[#1b1340] text-white"
                      }`}
                    >
                      <Icon className="size-6 lg:size-7" />
                    </span>
                    <div className="min-w-0 lg:mt-5">
                      <h3 className="text-lg lg:text-xl font-bold leading-normal! text-slate-900">
                        {index + 1}. {title}
                      </h3>
                      <p className="mt-0.5 lg:mt-1 text-slate-600 leading-relaxed">{text}</p>
                    </div>
                  </motion.li>
                ))}
              </ol>
            </Tabs.Content>
          ))}

          {next && (
            <Link
              to={next.to}
              className="mt-7 md:mt-10 h-12 px-6 max-sm:w-full inline-flex items-center justify-center gap-2 rounded-full bg-blue-600 font-bold text-white hover:bg-blue-700 transition-colors outline-none focus-visible:ring-3 focus-visible:ring-blue-400"
            >
              {next.label} <ArrowRight className="size-5" />
            </Link>
          )}
        </Tabs.Root>
      </MotionConfig>
    </section>
  );
};

export default HowItWorks;
