import React from "react";

/** Small row of buttons where one is selected. options: [{ value, label }] */
const Segments = ({ label, options, value, onChange }) => (
  <div role="group" aria-label={label} className="flex max-w-full overflow-x-auto p-1 rounded-xl bg-slate-100">
    {options.map((option) => (
      <button
        key={option.value}
        type="button"
        aria-pressed={value === option.value}
        onClick={() => onChange(option.value)}
        className={`h-8 px-3 rounded-lg text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
          value === option.value ? "bg-white text-blue-700 shadow-sm" : "text-slate-600 hover:text-slate-900"
        }`}
      >
        {option.label}
      </button>
    ))}
  </div>
);

export default Segments;
