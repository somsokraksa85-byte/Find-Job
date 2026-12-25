import React from "react";
import { Link } from "react-router-dom";
import { ArrowDown, ArrowUp, Minus } from "lucide-react";

const Sparkline = ({ values }) => {
  const max = Math.max(...values, 1);
  const points = values.map((value, i) => `${(i / (values.length - 1)) * 100},${29 - (value / max) * 26}`).join(" ");
  return (
    <svg viewBox="0 0 100 32" preserveAspectRatio="none" className="w-20 h-8 shrink-0 text-blue-500" aria-hidden="true">
      <polyline
        points={points}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
};

/** One main number, how many are new, and the same count for the period before. Without `to` it is not a link. */
const KpiCard = ({ label, icon: Icon, to, totals, values, days }) => {
  const change = totals.new - totals.before;
  const Arrow = change > 0 ? ArrowUp : change < 0 ? ArrowDown : Minus;
  const color =
    change > 0 ? "bg-emerald-50 text-emerald-700" : change < 0 ? "bg-rose-50 text-rose-700" : "bg-slate-100 text-slate-600";

  const Card = to ? Link : "div";

  return (
    <Card
      to={to}
      className={`min-w-0 flex flex-col bg-white border border-slate-200 rounded-2xl p-4 md:p-5 ${to ? "hover:border-blue-300 transition-colors" : ""}`}
    >
      <span className="flex items-center gap-2.5 text-sm font-medium text-slate-600">
        <span className="size-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
          <Icon className="size-[18px]" />
        </span>
        <span className="truncate">{label}</span>
      </span>
      <span className="flex items-end justify-between gap-2 mt-3">
        <span className="text-3xl font-bold text-slate-900 leading-none">{totals.total.toLocaleString("en-US")}</span>
        <span className="hidden sm:block">
          <Sparkline values={values} />
        </span>
      </span>
      <span className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-3 text-xs text-slate-500">
        <span className={`inline-flex items-center gap-1 h-6 px-2 rounded-full font-semibold ${color}`}>
          <Arrow className="size-3" /> ថ្មី {totals.new}
        </span>
        <span>{`${days} ថ្ងៃមុននោះ៖ ${totals.before}`}</span>
      </span>
    </Card>
  );
};

export default KpiCard;
