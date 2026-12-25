import React from "react";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

/** White box with a title. `aside` sits next to the title. */
export const SettingsCard = ({ title, description, aside, children }) => (
  <section className="bg-white border border-slate-200 rounded-2xl">
    <header className="flex items-start justify-between gap-4 px-5 md:px-6 pt-5 md:pt-6">
      <div>
        <h2 className="text-lg font-bold text-slate-900">{title}</h2>
        {description && <p className="text-sm text-slate-500 mt-0.5">{description}</p>}
      </div>
      {aside}
    </header>
    <div className="p-5 md:p-6 space-y-5">{children}</div>
  </section>
);

/** One on/off setting. `children` show under it while it is on. */
export const SwitchRow = ({ name, label, description, form, set, danger, children }) => (
  <div className="[&+&]:pt-5 [&+&]:border-t [&+&]:border-slate-100">
    <div className="flex items-center justify-between gap-6">
      <div>
        <Label htmlFor={name} className="text-base font-semibold">
          {label}
        </Label>
        <p className="text-sm text-slate-500 mt-1">{description}</p>
      </div>
      <Switch
        id={name}
        checked={Boolean(form[name])}
        onCheckedChange={(value) => set(name, value)}
        className={danger ? "data-checked:bg-rose-600" : "data-checked:bg-emerald-600"}
      />
    </div>
    {children && form[name] && <div className="mt-4 space-y-5">{children}</div>}
  </div>
);
