import React from "react";
import { LayoutGrid, List, X } from "lucide-react";
import { Button } from "@/components/ui/button";

const VIEWS = [
  ["table", List, "តារាង"],
  ["grid", LayoutGrid, "កាត"],
];

/** Filters on the left (children), table or cards on the right. onClear is set while something is filtered. */
const FilterBar = ({ view, onView, onClear, children }) => (
  <div className="flex flex-wrap items-center gap-2 my-4">
    <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2 w-full sm:w-auto">{children}</div>
    {onClear && (
      <Button variant="ghost" className="h-10 px-3" onClick={onClear}>
        <X /> សម្អាត
      </Button>
    )}
    <div role="group" aria-label="របៀបបង្ហាញ" className="hidden xl:flex ml-auto p-1 rounded-xl bg-slate-100">
      {VIEWS.map(([value, Icon, label]) => (
        <button
          key={value}
          type="button"
          aria-pressed={view === value}
          onClick={() => onView(value)}
          className={`h-8 px-3 flex items-center gap-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
            view === value ? "bg-white text-blue-700 shadow-sm" : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <Icon className="size-4" /> {label}
        </button>
      ))}
    </div>
  </div>
);

export default FilterBar;
