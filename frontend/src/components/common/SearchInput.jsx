import React from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";

const SearchInput = ({ value, onChange, placeholder }) => (
  <div className="relative mb-4">
    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
    <Input
      type="search"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label={placeholder}
      placeholder={placeholder}
      className="h-12 pl-11 bg-white rounded-xl"
    />
  </div>
);

export default SearchInput;
