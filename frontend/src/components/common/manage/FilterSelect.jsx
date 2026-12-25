import React from "react";
import { NativeSelect } from "@/components/ui/native-select";

/** options: [[value, name]]. `all` is the name of the "no filter" choice. */
const FilterSelect = ({ label, value, onChange, options, all }) => (
  <NativeSelect
    aria-label={label}
    value={value}
    onChange={(event) => onChange(event.target.value)}
    className="w-full sm:w-auto [&_select]:h-10 [&_select]:rounded-xl [&_select]:bg-white [&_select]:pl-3 sm:[&_select]:max-w-48"
  >
    {all && <option value="">{all}</option>}
    {options.map(([id, name]) => (
      <option key={id} value={id}>
        {name}
      </option>
    ))}
  </NativeSelect>
);

export default FilterSelect;
