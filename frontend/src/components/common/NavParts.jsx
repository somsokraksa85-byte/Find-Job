import React from "react";

/** Round button of the website navbar, on the white bar or on the see-through one */
export const navIconButton = (onDark) =>
  `relative size-10 md:size-11 shrink-0 rounded-full border flex items-center justify-center transition-colors outline-none focus-visible:ring-2 ${
    onDark
      ? "text-white border-white/25 bg-white/10 hover:bg-white/20 focus-visible:ring-[#ffc629]"
      : "text-slate-600 border-slate-200 bg-white hover:bg-slate-50 focus-visible:ring-blue-600"
  }`;

/** Red number on the corner of a round button */
export const NavBadge = ({ count }) =>
  count > 0 && (
    <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-rose-500 text-white text-[11px] font-bold flex items-center justify-center">
      {count > 9 ? "9+" : count}
    </span>
  );
