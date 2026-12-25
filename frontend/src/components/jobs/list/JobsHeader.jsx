import React, { useEffect, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import DotGrid from "@/components/DotGrid";
import { Place } from "@/components/home/HeroSearch";

/** Dark top of the lists of jobs and companies with the search. The list follows while typing. */
const JobsHeader = ({
  filters,
  onSearch,
  onPlace,
  title = "ស្វែងរកការងាររបស់អ្នក",
  note,
  label = "ស្វែងរកការងារ",
  placeholder = "ឈ្មោះការងារ ជំនាញ ឬក្រុមហ៊ុន",
}) => {
  const [text, setText] = useState(filters.search);
  const timer = useRef(null);
  // The search was changed somewhere else: back button, a label taken away, or the search in the navbar
  useEffect(() => setText(filters.search), [filters.search]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const search = (value, wait) => {
    setText(value);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => onSearch(value.trim()), wait);
  };

  return (
    <section className="relative isolate -mt-16 md:-mt-20 pt-16 md:pt-20 bg-[#1b1340] text-white overflow-hidden">
      <div className="absolute inset-0 -z-10 max-md:hidden" aria-hidden="true">
        <DotGrid dotSize={3} gap={30} baseColor="#2b2158" activeColor="#ffc629" proximity={130} />
      </div>
      <div className="page-width py-6 md:py-10">
        <h1 className="text-2xl md:text-4xl font-bold leading-normal!">{title}</h1>
        {note && <p className="mt-1 md:text-lg text-white/75">{note}</p>}
        <form
          role="search"
          onSubmit={(event) => {
            event.preventDefault();
            search(text, 0);
          }}
          className="flex max-sm:flex-col sm:items-center sm:h-17 sm:p-2 mt-4 md:mt-6 bg-white rounded-2xl text-slate-800 focus-within:ring-4 focus-within:ring-[#ffc629]/40 transition-shadow"
        >
          <label className="sm:flex-1 min-w-0 h-14 max-sm:shrink-0 sm:h-full flex items-center gap-3 pl-4 pr-2">
            <Search className="size-5 text-slate-400 shrink-0" />
            <input
              value={text}
              onChange={(event) => search(event.target.value, 350)}
              enterKeyHint="search"
              aria-label={label}
              placeholder={placeholder}
              className="w-full h-full bg-transparent outline-none text-base placeholder:text-slate-500"
            />
            {text && (
              <button type="button" aria-label="សម្អាត" onClick={() => search("", 0)} className="size-10 shrink-0 grid place-items-center rounded-full text-slate-500 hover:bg-slate-100 cursor-pointer">
                <X className="size-5" />
              </button>
            )}
          </label>
          <Place value={filters.location} onChange={onPlace} className="h-13 sm:h-full sm:w-56 px-4 max-sm:border-t sm:border-l border-slate-200" />
          <button type="submit" className="max-sm:hidden h-full px-8 rounded-xl bg-[#ffc629] text-[#1b1340] font-bold hover:bg-[#ffd45c] transition-colors cursor-pointer outline-none focus-visible:ring-3 focus-visible:ring-[#ffc629]/50">
            ស្វែងរក
          </button>
        </form>
      </div>
    </section>
  );
};

export default JobsHeader;
