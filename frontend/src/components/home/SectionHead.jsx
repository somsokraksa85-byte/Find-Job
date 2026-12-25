import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

/** Title of a home page section with a link to everything (a round arrow on phones). `children` are more buttons. */
const SectionHead = ({ id, title, text, to, link, children }) => (
  <div className="flex items-center sm:items-end justify-between gap-x-4 sm:gap-x-6 mb-5 md:mb-9">
    <div className="min-w-0">
      <h2 id={id} className="text-[1.375rem] md:text-4xl font-bold leading-normal! text-slate-900">
        {title}
      </h2>
      <p className="md:mt-1 text-[15px] md:text-lg text-slate-600">{text}</p>
    </div>
    <div className="shrink-0 flex items-center gap-5">
      <Link
        to={to}
        className="min-h-11 inline-flex items-center gap-2 font-bold text-blue-700 sm:hover:underline underline-offset-4 max-sm:size-11 max-sm:justify-center max-sm:rounded-full max-sm:bg-blue-100 outline-none focus-visible:ring-3 focus-visible:ring-blue-400"
      >
        <span className="max-sm:sr-only">{link}</span> <ArrowRight className="size-5" />
      </Link>
      {children}
    </div>
  </div>
);

export default SectionHead;
