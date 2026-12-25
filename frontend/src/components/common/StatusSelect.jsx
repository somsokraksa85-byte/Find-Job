import React from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

/** Dropdown for changing a status. `map` is one of the maps in lib/status.js */
const StatusSelect = ({ map, value, onChange, label = "ស្ថានភាព", className = "", disabled }) => (
  <Select value={value} onValueChange={onChange} disabled={disabled}>
    <SelectTrigger aria-label={label} className={`bg-white data-[size=default]:h-10 ${className}`}>
      <SelectValue />
    </SelectTrigger>
    <SelectContent position="popper" align="end">
      {Object.entries(map).map(([key, item]) => (
        <SelectItem key={key} value={key}>
          {item.label}
        </SelectItem>
      ))}
    </SelectContent>
  </Select>
);

export default StatusSelect;
