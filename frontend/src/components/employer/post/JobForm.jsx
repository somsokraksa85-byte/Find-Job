import React from "react";
import { Minus, Plus } from "lucide-react";
import ChoiceChips from "@/components/common/ChoiceChips";
import FormField from "@/components/common/FormField";
import Segments from "@/components/common/Segments";
import SkillPicker from "@/components/common/SkillPicker";
import { SettingsCard } from "@/components/settings/parts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PROVINCES } from "@/lib/companyProfile";
import { EDUCATION_LEVELS, EXPERIENCE_LEVELS, dayFromToday, daysLeft } from "@/lib/jobs";
import FieldError from "./FieldError";
import ImageField from "./ImageField";
import ListField from "./ListField";

const PAY = [
  { value: "range", label: "បង្ហាញប្រាក់ខែ" },
  { value: "talk", label: "ចរចា" },
];
const PERIODS = [
  { value: "monthly", label: "ក្នុងមួយខែ" },
  { value: "hourly", label: "ក្នុងមួយម៉ោង" },
  { value: "yearly", label: "ក្នុងមួយឆ្នាំ" },
];
const RANGES = [[200, 300], [300, 500], [500, 800], [800, 1200], [1200, 2000]].map(([min, max]) => ({
  value: `${min}-${max}`,
  label: `$${min} – $${max}`,
}));
const PLACES = ["ភ្នំពេញ", "សៀមរាប", "ព្រះសីហនុ", "បាត់ដំបង", "ធ្វើការពីផ្ទះ"];
const DAYS = [7, 14, 30, 60].map((days) => ({ value: days, label: `${days} ថ្ងៃ` }));

/** Everything the employer writes. field(name) gives value, error and onChange of an input. */
const JobForm = ({ form, errors, set, field, lists, place, imageUrl, onImage }) => {
  const left = form.deadline ? daysLeft(form) : null;
  const places = [...new Set([place, ...PLACES])].filter(Boolean);
  // A level that was written before stays possible
  const schools = [...new Set([...EDUCATION_LEVELS, form.education])].filter(Boolean);
  const vacancies = Number(form.vacancies) || 1;

  return (
    <div className="space-y-5">
      <SettingsCard title="ព័ត៌មានមូលដ្ឋាន" description="អ្វីដែលអ្នកស្វែងរកការងារឃើញមុនគេ">
        <FormField label="ចំណងជើងការងារ *" required maxLength={255} placeholder="ឧទាហរណ៍៖ គណនេយ្យករ" {...field("title")} />

        <div className="grid sm:grid-cols-[minmax(0,1fr)_auto] gap-5">
          <div className="space-y-2 min-w-0">
            <Label htmlFor="category_id">ប្រភេទការងារ *</Label>
            <Select value={form.category_id} onValueChange={(value) => set("category_id", value)}>
              <SelectTrigger
                id="category_id"
                aria-invalid={Boolean(errors.category_id)}
                aria-describedby={errors.category_id ? "category_id-error" : undefined}
                className="w-full px-4 bg-white data-[size=default]:h-12"
              >
                <SelectValue placeholder="ជ្រើសរើសប្រភេទ" />
              </SelectTrigger>
              <SelectContent position="popper" className="max-h-72">
                {lists.categories.map((category) => (
                  <SelectItem key={category.id} value={String(category.id)}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FieldError id="category_id">{errors.category_id}</FieldError>
          </div>

          <div className="space-y-2">
            <Label htmlFor="vacancies">ចំនួនជ្រើសរើស</Label>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                className="size-12 rounded-xl"
                aria-label="បន្ថយមួយ"
                disabled={vacancies <= 1}
                onClick={() => set("vacancies", String(vacancies - 1))}
              >
                <Minus />
              </Button>
              <Input
                id="vacancies"
                inputMode="numeric"
                maxLength={4}
                value={form.vacancies}
                aria-invalid={Boolean(errors.vacancies)}
                onChange={(event) => set("vacancies", event.target.value.replace(/\D/g, ""))}
                className="w-16 h-12 text-center font-semibold"
              />
              <Button
                type="button"
                variant="outline"
                className="size-12 rounded-xl"
                aria-label="បន្ថែមមួយ"
                onClick={() => set("vacancies", String(vacancies + 1))}
              >
                <Plus />
              </Button>
            </div>
            <FieldError id="vacancies">{errors.vacancies}</FieldError>
          </div>
        </div>

        <div className="space-y-2">
          <Label>ទម្រង់ការងារ</Label>
          <ChoiceChips
            id="job_type_id"
            label="ទម្រង់ការងារ"
            options={lists.types.map((type) => ({ value: String(type.id), label: type.name }))}
            value={form.job_type_id}
            onChange={(value) => set("job_type_id", value)}
          />
        </div>
      </SettingsCard>

      <SettingsCard
        title="ប្រាក់ខែ និងទីតាំង"
        description="ការងារដែលបង្ហាញប្រាក់ខែ ងាយឱ្យអ្នកស្វែងរកការងារសម្រេចចិត្ត"
      >
        <div className="flex flex-wrap gap-3">
          <Segments label="របៀបបង្ហាញប្រាក់ខែ" options={PAY} value={form.pay} onChange={(value) => set("pay", value)} />
          {form.pay === "range" && (
            <Segments label="រយៈពេលប្រាក់ខែ" options={PERIODS} value={form.salary_type} onChange={(value) => set("salary_type", value)} />
          )}
        </div>
        {form.pay === "range" ? (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3 sm:gap-5">
              <FormField label="ចាប់ពី ($)" type="number" min={0} inputMode="decimal" placeholder="300" {...field("salary_min")} />
              <FormField label="រហូតដល់ ($)" type="number" min={0} inputMode="decimal" placeholder="500" {...field("salary_max")} />
            </div>
            {form.salary_type === "monthly" && (
              <ChoiceChips
                label="ប្រាក់ខែពេញនិយម"
                options={RANGES}
                value={`${form.salary_min}-${form.salary_max}`}
                onChange={(value) => {
                  const [min, max] = value.split("-");
                  set("salary_min", min);
                  set("salary_max", max);
                }}
              />
            )}
          </div>
        ) : (
          <p id="salary_min" tabIndex={-1} className="text-sm text-slate-600 outline-none">
            អ្នកស្វែងរកការងារនឹងឃើញពាក្យ “ចរចា” ជំនួសចំនួនប្រាក់។
          </p>
        )}

        <div className="space-y-3 pt-5 border-t border-slate-100">
          <FormField
            label="ទីតាំង *"
            required
            maxLength={255}
            list="provinces"
            placeholder="ជ្រើសរើសខាងក្រោម ឬសរសេរផ្ទាល់"
            {...field("location")}
          />
          <datalist id="provinces">
            {PROVINCES.map((province) => (
              <option key={province} value={province} />
            ))}
          </datalist>
          <ChoiceChips label="ទីតាំងពេញនិយម" options={places} value={form.location} onChange={(value) => set("location", value)} />
        </div>
      </SettingsCard>

      <SettingsCard title="អំពីការងារ" description="សរសេរខ្លី និងច្បាស់។ ចុច Enter ដើម្បីចាប់ផ្តើមចំណុចថ្មី។">
        <FormField
          label="ការពិពណ៌នា *"
          type="textarea"
          required
          maxLength={5000}
          placeholder="ការងារនេះធ្វើអ្វី? ហេតុអ្វីគួរមកធ្វើការជាមួយអ្នក?"
          {...field("description")}
        />
        <ListField label="ភារកិច្ច" placeholder="• អ្វីដែលបុគ្គលិកធ្វើប្រចាំថ្ងៃ" {...field("responsibilities")} />
        <ListField label="លក្ខខណ្ឌ" placeholder="• អ្វីដែលបេក្ខជនត្រូវមាន" {...field("requirements")} />
      </SettingsCard>

      <SettingsCard title="បេក្ខជនដែលអ្នកចង់បាន" description="ជួយឱ្យមនុស្សត្រូវគ្នានឹងការងាររកឃើញអ្នក">
        <div className="space-y-2">
          <Label>បទពិសោធន៍</Label>
          <ChoiceChips
            id="experience_level"
            label="បទពិសោធន៍"
            clearable
            options={EXPERIENCE_LEVELS}
            value={form.experience_level}
            onChange={(value) => set("experience_level", value)}
          />
        </div>
        <div className="space-y-2">
          <Label>កម្រិតសិក្សា</Label>
          <ChoiceChips
            id="education"
            label="កម្រិតសិក្សា"
            clearable
            options={schools}
            value={form.education}
            onChange={(value) => set("education", value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="skills">ជំនាញ</Label>
          <SkillPicker skills={lists.skills} value={form.skills} onChange={(value) => set("skills", value)} />
          <FieldError id="skills">{errors.skills}</FieldError>
        </div>
      </SettingsCard>

      <SettingsCard title="ថ្ងៃផុតកំណត់ និងរូបភាព" description="ការងារបិទដោយខ្លួនឯង បន្ទាប់ពីថ្ងៃផុតកំណត់">
        <div className="space-y-3">
          <div className="sm:max-w-xs">
            <FormField label="ថ្ងៃផុតកំណត់ *" type="date" required min={dayFromToday()} {...field("deadline")} />
          </div>
          <ChoiceChips label="រយៈពេលផ្សាយ" options={DAYS} value={left} onChange={(days) => set("deadline", dayFromToday(days))} />
          {left !== null && left >= 0 && (
            <p className="text-sm text-slate-600">
              {left === 0 ? "បិទនៅចុងថ្ងៃនេះ" : `បើកទទួលពាក្យសុំ ${left} ថ្ងៃទៀត`}
            </p>
          )}
        </div>
        <div className="space-y-2 pt-5 border-t border-slate-100">
          <Label htmlFor="image">
            រូបភាព <span className="font-normal text-muted-foreground">(មិនបង្ខំ)</span>
          </Label>
          <ImageField url={imageUrl} onChange={onImage} />
        </div>
      </SettingsCard>
    </div>
  );
};

export default JobForm;
