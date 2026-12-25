import React from "react";

/** Round buttons where one can be selected. options: texts or [{ value, label }]. clearable: a second click takes it away. */
const ChoiceChips = ({ id, label, options, value, onChange, clearable }) => (
  <div id={id} tabIndex={id ? -1 : undefined} role="group" aria-label={label} className="flex flex-wrap gap-2 outline-none">
    {options.map((option) => {
      const { value: own, label: text } = typeof option === "string" ? { value: option, label: option } : option;
      const selected = value === own;
      return (
        <button
          key={own}
          type="button"
          aria-pressed={selected}
          onClick={() => onChange(selected && clearable ? "" : own)}
          className={`min-h-10 px-4 rounded-full border text-sm font-semibold transition-colors cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 ${
            selected ? "bg-blue-600 border-blue-600 text-white" : "bg-white border-slate-200 text-slate-700 hover:border-blue-400"
          }`}
        >
          {text}
        </button>
      );
    })}
  </div>
);

export default ChoiceChips;
