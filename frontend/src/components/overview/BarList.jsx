import React from "react";

/** Names with a number and a bar, to compare them. items: [{ key, label, value, icon, note }] */
const BarList = ({ items, empty }) => {
  const max = Math.max(...items.map((item) => item.value), 1);
  if (items.every((item) => !item.value)) {
    return <p className="py-10 text-center text-sm text-slate-500">{empty}</p>;
  }
  return (
    <ul className="space-y-3.5">
      {items.map((item) => (
        <li key={item.key} className="flex items-center gap-3">
          {item.icon}
          <div className="min-w-0 flex-1">
            <p className="flex items-baseline justify-between gap-3 text-sm">
              <span className="truncate text-slate-700">{item.label}</span>
              <span className="shrink-0 font-semibold text-slate-900 tabular-nums">
                {item.value}
                {item.note && <span className="font-normal text-slate-500"> {item.note}</span>}
              </span>
            </p>
            <div className="h-2 mt-1.5 rounded-full bg-slate-100 overflow-hidden" aria-hidden="true">
              <div className="h-full rounded-full bg-blue-600" style={{ width: `${(item.value / max) * 100}%` }} />
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
};

export default BarList;
