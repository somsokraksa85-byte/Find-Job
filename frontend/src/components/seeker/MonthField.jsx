import React from "react";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";

const NAMES = ["មករា", "កុម្ភៈ", "មីនា", "មេសា", "ឧសភា", "មិថុនា", "កក្កដា", "សីហា", "កញ្ញា", "តុលា", "វិច្ឆិកា", "ធ្នូ"];
const THIS_YEAR = new Date().getFullYear();
const select = "w-full [&_select]:h-12 [&_select]:pl-3 [&_select]:rounded-lg [&_select]:bg-white";

/** Month and year, because nobody remembers the day. value: { month: "05", year: "2025" }. future: years to come are possible. */
const MonthField = ({ id, label, value, onChange, error, disabled, future = 0 }) => (
  <div className="space-y-2">
    <Label htmlFor={id}>{label}</Label>
    <div className="grid grid-cols-2 gap-2">
      <NativeSelect id={id} aria-label={`${label} ខែ`} aria-invalid={Boolean(error)} disabled={disabled} value={value.month} onChange={(e) => onChange({ ...value, month: e.target.value })} className={select}>
        <option value="">ខែ</option>
        {NAMES.map((name, index) => (
          <option key={name} value={String(index + 1).padStart(2, "0")}>
            {name}
          </option>
        ))}
      </NativeSelect>
      <NativeSelect aria-label={`${label} ឆ្នាំ`} aria-invalid={Boolean(error)} disabled={disabled} value={value.year} onChange={(e) => onChange({ ...value, year: e.target.value })} className={select}>
        <option value="">ឆ្នាំ</option>
        {Array.from({ length: 60 + future }, (_, index) => String(THIS_YEAR + future - index)).map((year) => (
          <option key={year}>{year}</option>
        ))}
      </NativeSelect>
    </div>
    {error && <p className="text-sm text-destructive">{error}</p>}
  </div>
);

export default MonthField;
