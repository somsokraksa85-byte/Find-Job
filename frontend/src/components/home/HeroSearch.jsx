import React, { useState } from "react";
import { Command } from "cmdk";
import { ArrowLeft, MapPin, Search, X } from "lucide-react";
import { CommandList } from "@/components/ui/command";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { PROVINCES } from "@/lib/companyProfile";
import SearchSuggestions from "./SearchSuggestions";
import { useJobSearch } from "./useJobSearch";

const PLACEHOLDER = "ឈ្មោះការងារ ជំនាញ ឬក្រុមហ៊ុន";
const yellow = "bg-[#ffc629] text-[#1b1340] font-bold hover:bg-[#ffd45c] transition-colors cursor-pointer outline-none focus-visible:ring-3 focus-visible:ring-[#ffc629]/50";

export const Place = ({ value, onChange, className }) => (
  <label className={`flex items-center gap-2.5 ${className}`}>
    <MapPin className="size-5 text-slate-400 shrink-0" />
    <select value={value} onChange={(e) => onChange(e.target.value)} aria-label="ទីតាំង" className="w-full h-full bg-transparent outline-none text-base cursor-pointer">
      <option value="">គ្រប់ទីតាំង</option>
      {PROVINCES.map((province) => (
        <option key={province}>{province}</option>
      ))}
    </select>
  </label>
);

const Clear = ({ search }) =>
  search.text && (
    <button type="button" aria-label="សម្អាត" onClick={() => search.setText("")} className="size-10 shrink-0 grid place-items-center rounded-full text-slate-500 hover:bg-slate-100 cursor-pointer">
      <X className="size-5" />
    </button>
  );

/** The search bar on computers and tablets, with suggestions under it */
const SearchBar = ({ search, categories }) => {
  const [open, setOpen] = useState(false);
  const { found } = search;
  return (
    <div
      className="hidden sm:block relative"
      onBlur={(event) => !event.currentTarget.contains(event.relatedTarget) && setOpen(false)}
      onKeyDown={(event) => event.key === "Escape" && setOpen(false)}
    >
      <form
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          search.search();
        }}
        className="flex items-center h-17 p-2 bg-white rounded-2xl text-slate-800 focus-within:ring-4 focus-within:ring-[#ffc629]/40 transition-shadow"
      >
        <Command shouldFilter={false} label="ស្វែងរកការងារ" className="flex-1 min-w-0 h-full">
          <div className="flex items-center gap-3 h-full pl-4 pr-1">
            <Search className="size-5 text-slate-400 shrink-0" />
            <Command.Input
              value={search.text}
              onValueChange={(value) => {
                search.setText(value);
                setOpen(true);
              }}
              onFocus={() => setOpen(true)}
              onClick={() => setOpen(true)}
              onKeyDown={(event) => event.key === "Enter" && !open && search.search()}
              aria-expanded={open}
              placeholder={PLACEHOLDER}
              className="w-full h-full bg-transparent outline-none text-base placeholder:text-slate-500"
            />
            <Clear search={search} />
          </div>
          {open && (
            // Keeps the focus in the field while the mouse is used on the list
            <div onMouseDown={(event) => event.preventDefault()} className="absolute z-20 top-full inset-x-0 mt-2 p-1.5 bg-white rounded-2xl border border-slate-200 shadow-2xl animate-in fade-in-0 slide-in-from-top-2 duration-200">
              <CommandList className="max-h-[clamp(11rem,calc(100svh-29.5rem),22rem)]">
                <SearchSuggestions search={search} categories={categories} />
              </CommandList>
            </div>
          )}
        </Command>
        <Place value={search.location} onChange={search.setLocation} className="h-full w-44 lg:max-xl:w-36 lg:max-xl:px-3 px-4 border-l border-slate-200" />
        <button type="submit" className={`h-full min-w-32 px-6 lg:max-xl:min-w-24 lg:max-xl:px-4 rounded-xl ${yellow}`}>
          {found.total > 0 ? `មើល ${found.total}` : "ស្វែងរក"}
        </button>
      </form>
    </div>
  );
};

/** On phones the search fills the screen, like in an app */
const SearchScreen = ({ search, categories }) => (
  <Sheet>
    <SheetTrigger className="sm:hidden w-full h-15 pl-5 pr-2 flex items-center gap-3 bg-white rounded-full text-left cursor-pointer outline-none focus-visible:ring-4 focus-visible:ring-[#ffc629]/60">
      <span className="flex-1 min-w-0 truncate text-base text-slate-600">{search.text || PLACEHOLDER}</span>
      <span className="size-11 shrink-0 grid place-items-center rounded-full bg-[#ffc629] text-[#1b1340]">
        <Search className="size-5" strokeWidth={2.5} />
      </span>
    </SheetTrigger>
    <SheetContent side="bottom" showCloseButton={false} className="h-dvh! gap-0 border-0">
      <SheetTitle className="sr-only">ស្វែងរកការងារ</SheetTitle>
      <SheetDescription className="sr-only">សរសេរឈ្មោះការងារ ជំនាញ ឬក្រុមហ៊ុន</SheetDescription>
      <Command shouldFilter={false} label="ស្វែងរកការងារ" className="flex-1 min-h-0 flex flex-col">
        <div className="flex items-center gap-1 h-16 px-2 border-b border-slate-200">
          <SheetClose aria-label="ត្រឡប់ក្រោយ" className="size-11 shrink-0 grid place-items-center rounded-full cursor-pointer">
            <ArrowLeft className="size-5" />
          </SheetClose>
          <Command.Input value={search.text} onValueChange={search.setText} autoFocus enterKeyHint="search" placeholder={PLACEHOLDER} className="flex-1 min-w-0 h-full bg-transparent outline-none text-base placeholder:text-slate-500" />
          <Clear search={search} />
        </div>
        <CommandList className="flex-1 max-h-none p-1.5">
          <SearchSuggestions search={search} categories={categories} />
        </CommandList>
      </Command>
      <div className="grid grid-cols-2 gap-2 p-3 border-t border-slate-200 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <Place value={search.location} onChange={search.setLocation} className="h-13 px-3 rounded-xl border border-slate-300 min-w-0" />
        <button type="button" onClick={() => search.search()} className={`h-13 rounded-xl ${yellow}`}>
          {search.found.total > 0 ? `មើល ${search.found.total} ការងារ` : "ស្វែងរក"}
        </button>
      </div>
    </SheetContent>
  </Sheet>
);

const HeroSearch = ({ categories }) => {
  const search = useJobSearch();
  return (
    <>
      <SearchBar search={search} categories={categories} />
      <SearchScreen search={search} categories={categories} />
    </>
  );
};

export default HeroSearch;
