import React from "react";
import { Check, ChevronDown, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

const isOn = (filters, { param, many }, value) => (many ? filters[param].includes(value) : filters[param] === value);
/** The filters after a click: one of many is added or taken away, a single one is changed or turned off */
const toggled = (filters, { param, many }, value) => {
  const on = isOn(filters, { param, many }, value);
  if (!many) return { ...filters, [param]: on ? "" : value };
  return { ...filters, [param]: on ? filters[param].filter((item) => item !== value) : [...filters[param], value] };
};
const countOf = (filters, { param }) => [filters[param]].flat().filter(Boolean).length;

/** Computers: one menu for each filter. A group with `toggle` is a button that is on or off. */
export const FilterMenus = ({ groups, filters, onChange }) => (
  <div className="max-lg:hidden flex flex-wrap gap-2">
    {groups.map((group) => {
      const count = countOf(filters, group);
      if (group.toggle) {
        return (
          <button
            key={group.param}
            type="button"
            aria-pressed={count > 0}
            onClick={() => onChange(toggled(filters, group, group.options[0].value))}
            className={`h-11 px-4 inline-flex items-center gap-2 rounded-full border font-semibold cursor-pointer transition-colors outline-none focus-visible:ring-3 focus-visible:ring-blue-300 ${
              count ? "border-[#1b1340] bg-[#1b1340] text-white" : "border-slate-200 bg-white text-slate-700 hover:border-blue-300"
            }`}
          >
            {count > 0 && <Check className="size-4 text-[#ffc629]" strokeWidth={3} />} {group.label}
          </button>
        );
      }
      return (
        <Popover key={group.param}>
          <PopoverTrigger
            className={`group h-11 px-4 inline-flex items-center gap-2 rounded-full border font-semibold cursor-pointer transition-colors outline-none focus-visible:ring-3 focus-visible:ring-blue-300 ${
              count ? "border-[#1b1340] bg-[#1b1340] text-white" : "border-slate-200 bg-white text-slate-700 hover:border-blue-300"
            }`}
          >
            {group.label}
            {count > 0 && group.many && <span className="min-w-5 h-5 px-1 grid place-items-center rounded-full bg-[#ffc629] text-xs font-bold text-[#1b1340]">{count}</span>}
            <ChevronDown className="size-4 opacity-70 transition-transform group-data-[state=open]:rotate-180" />
          </PopoverTrigger>
          <PopoverContent align="start" sideOffset={8} className="w-72 max-h-96 overflow-y-auto gap-0.5 p-2 rounded-2xl shadow-xl">
            {group.options.map(({ value, label, count: jobs }) => {
              const on = isOn(filters, group, value);
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={on}
                  onClick={() => onChange(toggled(filters, group, value))}
                  className="shrink-0 min-h-11 px-3 flex items-center gap-3 rounded-xl text-left text-[15px] text-slate-800 hover:bg-slate-100 cursor-pointer outline-none focus-visible:bg-slate-100"
                >
                  <span className={`size-5 shrink-0 grid place-items-center border ${group.many ? "rounded-md" : "rounded-full"} ${on ? "bg-blue-600 border-blue-600 text-white" : "border-slate-300"}`}>
                    {on && <Check className="size-3.5" strokeWidth={3} />}
                  </span>
                  <span className={`flex-1 ${on ? "font-semibold" : ""}`}>{label}</span>
                  {jobs !== undefined && <span className="text-sm text-slate-500 tabular-nums">{jobs}</span>}
                </button>
              );
            })}
          </PopoverContent>
        </Popover>
      );
    })}
  </div>
);

/** Phones and tablets: all filters in a sheet from below */
export const FilterSheet = ({ groups, filters, onChange, onClear, total, unit = "ការងារ" }) => {
  const count = groups.reduce((sum, group) => sum + countOf(filters, group), 0);
  return (
    <Sheet>
      <SheetTrigger className="lg:hidden h-11 px-4 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white font-semibold text-slate-800 cursor-pointer outline-none focus-visible:ring-3 focus-visible:ring-blue-300">
        <SlidersHorizontal className="size-4" /> តម្រង
        {count > 0 && <span className="min-w-5 h-5 px-1 grid place-items-center rounded-full bg-[#ffc629] text-xs font-bold text-[#1b1340]">{count}</span>}
      </SheetTrigger>
      <SheetContent side="bottom" className="max-h-[88dvh]! rounded-t-3xl gap-0">
        <SheetHeader className="p-5 pb-3">
          <SheetTitle className="text-lg font-bold">តម្រង</SheetTitle>
          <SheetDescription className="sr-only">ជ្រើសរើស{unit}ដែលអ្នកចង់ឃើញ</SheetDescription>
        </SheetHeader>
        <div className="flex-1 min-h-0 px-5 pb-6 space-y-6 overflow-y-auto">
          {groups.map((group) => (
            <section key={group.param} role="group" aria-label={group.label}>
              {!group.toggle && <h3 className="mb-2.5 font-bold text-slate-900">{group.label}</h3>}
              <div className="flex flex-wrap gap-2">
                {group.options.map(({ value, label }) => {
                  const on = isOn(filters, group, value);
                  return (
                    <button
                      key={value}
                      type="button"
                      aria-pressed={on}
                      onClick={() => onChange(toggled(filters, group, value))}
                      className={`h-11 px-4 rounded-full border text-[15px] font-semibold cursor-pointer transition-colors outline-none focus-visible:ring-3 focus-visible:ring-blue-300 ${
                        on ? "border-[#1b1340] bg-[#1b1340] text-white" : "border-slate-200 bg-white text-slate-700"
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
        <SheetFooter className="flex-row gap-3 p-4 border-t border-slate-200 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <Button variant="outline" size="xl" className="flex-1" disabled={!count} onClick={onClear}>
            សម្អាត
          </Button>
          <SheetTrigger asChild>
            <Button size="xl" className="flex-1">
              បង្ហាញ {total} {unit}
            </Button>
          </SheetTrigger>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
};
