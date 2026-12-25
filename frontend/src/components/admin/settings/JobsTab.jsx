import React from "react";
import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SettingsCard, SwitchRow } from "@/components/settings/parts";

const NumberRow = ({ label, description, min, max, step = 1, field }) => {
  const { name, value, error, onChange } = field;
  const change = (by) =>
    onChange({ target: { value: Math.min(max, Math.max(min, (Number(value) || min) + by)) } });
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 [&+&]:pt-5 [&+&]:border-t [&+&]:border-slate-100">
      <div>
        <Label htmlFor={name} className="text-base font-semibold">
          {label}
        </Label>
        <p className="text-sm text-slate-500 mt-1">{description}</p>
        {error && <p className="text-sm text-destructive mt-1">{error}</p>}
      </div>
      <div className="flex items-center gap-2">
        <Button type="button" variant="outline" size="icon-lg" disabled={Number(value) <= min} onClick={() => change(-step)} aria-label={`បន្ថយ ${label}`}>
          <Minus />
        </Button>
        <Input
          id={name}
          name={name}
          type="number"
          required
          min={min}
          max={max}
          value={value}
          onChange={onChange}
          aria-invalid={Boolean(error)}
          className="h-11 w-20 text-center font-semibold tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
        />
        <Button type="button" variant="outline" size="icon-lg" disabled={Number(value) >= max} onClick={() => change(step)} aria-label={`បន្ថែម ${label}`}>
          <Plus />
        </Button>
      </div>
    </div>
  );
};

const JobsTab = ({ form, set, field }) => (
  <>
    <SettingsCard title="ក្រុមហ៊ុន" description="ក្រុមហ៊ុនថ្មី និងការវាយតម្លៃ">
      <SwitchRow
        name="auto_approve_companies"
        label="អនុម័តក្រុមហ៊ុនថ្មីដោយស្វ័យប្រវត្តិ"
        description="បើបិទ អ្នកត្រូវពិនិត្យ និងអនុម័តក្រុមហ៊ុននីមួយៗ មុនពេលវាអាចបង្ហោះការងារ"
        form={form}
        set={set}
      />
      <SwitchRow
        name="allow_reviews"
        label="អនុញ្ញាតឱ្យវាយតម្លៃក្រុមហ៊ុន"
        description="បើបិទ គ្មាននរណាអាចសរសេរថ្មីបានទេ តែការវាយតម្លៃចាស់នៅតែបង្ហាញ"
        form={form}
        set={set}
      />
    </SettingsCard>

    <SettingsCard title="បញ្ជីការងារ" description="ចំនួនការងារដែលបង្ហាញលើគេហទំព័រ">
      <NumberRow label="ការងារក្នុងមួយទំព័រ" description="លើទំព័រស្វែងរកការងារ (3–60)" min={3} max={60} step={3} field={field("jobs_per_page")} />
      <NumberRow label="ការងារពិសេស" description="លើទំព័រដើម (1–24)" min={1} max={24} field={field("featured_jobs_limit")} />
    </SettingsCard>
  </>
);

export default JobsTab;
