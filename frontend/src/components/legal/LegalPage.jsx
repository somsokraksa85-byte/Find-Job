import React from "react";
import { Link } from "react-router-dom";
import { Check, ChevronDown, Printer } from "lucide-react";
import { useActiveSection } from "@/hooks/useActiveSection";

const PAGES = [
  { to: "/terms", label: "លក្ខខណ្ឌសេវាកម្ម" },
  { to: "/privacy", label: "គោលការណ៍ឯកជនភាព" },
];
const focus = "outline-none focus-visible:ring-3 focus-visible:ring-blue-400";

const Contents = ({ sections, active, className = "" }) => (
  <ol className={className}>
    {sections.map(({ id, title }, index) => (
      <li key={id}>
        <a
          href={`#${id}`}
          aria-current={active === id ? "true" : undefined}
          onClick={(event) => {
            event.preventDefault();
            document.getElementById(id).scrollIntoView({ behavior: "smooth" });
          }}
          className={`flex gap-3 px-4 py-2.5 rounded-xl leading-relaxed transition-colors ${focus} ${
            active === id ? "bg-blue-100 font-bold text-blue-800" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          }`}
        >
          <span className="tabular-nums">{index + 1}.</span> {title}
        </a>
      </li>
    ))}
  </ol>
);

/**
 * Terms and privacy.
 * summary: short lines; sections: [{ id, title, text: [paragraphs], list: [lines] }]
 */
const LegalPage = ({ path, title, intro, updated, summary, sections }) => {
  const active = useActiveSection(sections.map(({ id }) => id).join(), 0.2);
  return (
    <>
      <section className="-mt-16 md:-mt-20 pt-16 md:pt-20 bg-[#1b1340] text-white print:m-0 print:p-0 print:bg-white print:text-black">
        <div className="page-width pt-7 md:pt-12">
          <h1 className="text-[clamp(1.6rem,7.5vw,2.5rem)] lg:text-5xl font-bold leading-[1.45]!">{title}</h1>
          <p className="mt-2 md:text-lg text-white/80 leading-relaxed max-w-2xl print:text-black">{intro}</p>
          <p className="mt-3 text-sm text-white/70 print:text-black">កែចុងក្រោយ៖ {updated}</p>
          <nav aria-label="ឯកសារ" className="flex gap-6 sm:gap-8 mt-6 md:mt-9 print:hidden">
            {PAGES.map(({ to, label }) => (
              <Link
                key={to}
                to={to}
                aria-current={to === path ? "page" : undefined}
                className={`relative pb-3.5 pt-1 font-bold max-sm:text-[15px] transition-colors rounded-t outline-none focus-visible:ring-3 focus-visible:ring-[#ffc629] ${
                  to === path ? "text-[#ffc629]" : "text-white/75 hover:text-white"
                }`}
              >
                {label}
                {to === path && <span className="absolute inset-x-0 bottom-0 h-1 rounded-t-full bg-[#ffc629]" />}
              </Link>
            ))}
          </nav>
        </div>
      </section>

      <div className="page-width py-6 md:py-14 grid grid-cols-1 lg:grid-cols-[18rem_minmax(0,1fr)] gap-x-12 xl:gap-x-20 gap-y-5">
        <aside className="print:hidden">
          <details className="group lg:hidden bg-white border border-slate-200 rounded-2xl">
            <summary className={`px-5 h-13 flex items-center justify-between font-bold text-slate-900 cursor-pointer list-none rounded-2xl ${focus}`}>
              មាតិកា <ChevronDown className="size-5 transition-transform group-open:rotate-180" />
            </summary>
            <Contents sections={sections} className="px-2 pb-3" />
          </details>
          <nav aria-label="មាតិកា" className="max-lg:hidden sticky top-[calc(7rem+var(--bar))] max-h-[calc(100dvh-9rem)] overflow-y-auto">
            <Contents sections={sections} active={active} className="space-y-1" />
            <button type="button" onClick={() => window.print()} className={`mt-4 h-11 px-4 inline-flex items-center gap-2.5 rounded-xl font-bold text-blue-700 hover:bg-blue-50 cursor-pointer ${focus}`}>
              <Printer className="size-5" /> បោះពុម្ព
            </button>
          </nav>
        </aside>

        <article className="max-w-3xl text-slate-700 leading-[1.9]">
          <div className="rounded-3xl bg-[#ffc629] text-[#1b1340] p-5 md:p-8">
            <h2 className="text-xl md:text-2xl font-bold">សង្ខេប</h2>
            <ul className="mt-3 space-y-2.5">
              {summary.map((line) => (
                <li key={line} className="flex gap-3 md:text-lg leading-relaxed">
                  <Check className="size-6 p-1 mt-1 shrink-0 rounded-full bg-[#1b1340] text-white" /> {line}
                </li>
              ))}
            </ul>
          </div>
          {sections.map(({ id, title: heading, text = [], list }, index) => (
            <section key={id} id={id} className="pt-8 md:pt-11 scroll-mt-[calc(4rem+var(--bar))] md:scroll-mt-[calc(5rem+var(--bar))]">
              <h2 className="text-xl md:text-2xl font-bold leading-normal! text-slate-900">
                {index + 1}. {heading}
              </h2>
              {text.map((line) => (
                <p key={line} className="mt-3 md:text-lg md:leading-[1.9]">
                  {line}
                </p>
              ))}
              {list && (
                <ul className="mt-3 pl-6 space-y-1.5 list-disc marker:text-blue-600 md:text-lg md:leading-[1.9]">
                  {list.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
          <p className="mt-10 pt-6 border-t border-slate-200 md:text-lg print:hidden">
            មានចម្ងល់?{" "}
            <Link to="/contact" className={`font-bold text-blue-700 hover:underline underline-offset-4 rounded ${focus}`}>
              ទាក់ទងមកយើង
            </Link>
          </p>
        </article>
      </div>
    </>
  );
};

export default LegalPage;
