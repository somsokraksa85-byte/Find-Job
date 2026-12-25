import React from "react";

/** Row of filters that scrolls sideways on phones. options: [{ value, label, count }] */
const FilterChips = ({ options, value, onChange, label = "តម្រង" }) => (
  <div
    role="group"
    aria-label={label}
    className="flex gap-2 overflow-x-auto -mx-4 px-4 md:mx-0 md:px-0 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
  >
    {options.map((option) => (
      <button
        key={option.value}
        type="button"
        aria-pressed={value === option.value}
        onClick={() => onChange(option.value)}
        className={`h-10 px-4 rounded-full border text-sm font-semibold whitespace-nowrap transition-colors ${
          value === option.value
            ? "bg-blue-600 border-blue-600 text-white"
            : "bg-white border-slate-200 text-slate-600 hover:border-slate-300"
        }`}
      >
        {option.label}
        {option.count !== undefined && <span className="ml-1.5 opacity-70">{option.count}</span>}
      </button>
    ))}
  </div>
);

export default FilterChips;
