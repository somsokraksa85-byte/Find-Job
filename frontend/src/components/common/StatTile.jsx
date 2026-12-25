import React from "react";
import CountUp from "@/components/CountUp";

/** One number with an icon. With `onClick` it is a button. `className` colors the icon. */
const StatTile = ({ icon: Icon, label, value, suffix, note, className, onClick }) => {
  const Box = onClick ? "button" : "div";
  return (
    <Box
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className={`min-w-0 text-left bg-white border border-slate-200 rounded-2xl p-4 ${onClick ? "hover:border-blue-300 transition-colors cursor-pointer" : ""}`}
    >
      <span className={`size-9 grid place-items-center rounded-xl ${className}`}>
        <Icon className="size-[18px]" />
      </span>
      <span className="flex items-baseline mt-3 text-2xl font-bold leading-none text-slate-900">
        <CountUp to={value} duration={0.8} />
        {suffix}
      </span>
      <span className="block mt-2 text-sm font-medium text-slate-700">{label}</span>
      <span className="block text-xs text-slate-500 mt-0.5">{note}</span>
    </Box>
  );
};

export default StatTile;
