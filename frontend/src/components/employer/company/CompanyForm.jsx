import React from "react";
import { MapPin, Sparkles } from "lucide-react";
import { SettingsCard } from "@/components/settings/parts";
import ChoiceChips from "@/components/common/ChoiceChips";
import FormField from "@/components/common/FormField";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { COMPANY_SIZES, INDUSTRIES, PROVINCES } from "@/lib/companyProfile";

export const MAX_DESCRIPTION = 3000;

const EXAMPLE = `យើងជា...

អ្វីដែលយើងធ្វើ៖
•

ហេតុអ្វីត្រូវធ្វើការជាមួយយើង៖
•
•`;

/** All text about the company. field(name) gives value, error and onChange of an input. */
const CompanyForm = ({ form, set, field }) => {
  const provinces = !form.province || PROVINCES.includes(form.province) ? PROVINCES : [form.province, ...PROVINCES];
  const chooseProvince = (province) => {
    // The city follows, unless another one was written there
    if (!form.city || form.city === form.province) set("city", province);
    set("province", province);
  };
  const place = [...new Set([form.address, form.city, form.province, form.country])].filter(Boolean).join(", ");

  return (
    <div className="space-y-5">
      <SettingsCard title="អំពីក្រុមហ៊ុន" description="អ្វីដែលអ្នកស្វែងរកការងារអានមុនគេ">
        <FormField label="ឈ្មោះក្រុមហ៊ុន *" required maxLength={255} {...field("name")} />

        <div className="space-y-3">
          <FormField label="វិស័យ" maxLength={100} placeholder="ជ្រើសរើសខាងក្រោម ឬសរសេរផ្ទាល់" {...field("industry")} />
          <ChoiceChips label="វិស័យពេញនិយម" clearable options={INDUSTRIES} value={form.industry} onChange={(value) => set("industry", value)} />
        </div>

        <div className="space-y-2">
          <Label>ចំនួនបុគ្គលិក</Label>
          <ChoiceChips
            id="company_size"
            label="ចំនួនបុគ្គលិក"
            clearable
            options={COMPANY_SIZES}
            value={form.company_size}
            onChange={(value) => set("company_size", value)}
          />
        </div>

        <div className="space-y-2">
          <FormField
            label="ការពិពណ៌នា"
            type="textarea"
            maxLength={MAX_DESCRIPTION}
            placeholder="ក្រុមហ៊ុនរបស់អ្នកធ្វើអ្វី? ហេតុអ្វីមនុស្សចូលចិត្តធ្វើការនៅទីនេះ?"
            {...field("description")}
          />
          <div className="flex flex-wrap items-center justify-between gap-2 min-h-8">
            {form.description.trim() ? (
              <span className="text-sm text-slate-500">ការពិពណ៌នាល្អមានយ៉ាងតិច 100 តួអក្សរ</span>
            ) : (
              <Button type="button" variant="secondary" size="lg" onClick={() => set("description", EXAMPLE)}>
                <Sparkles /> ប្រើគំរូ
              </Button>
            )}
            <span className="text-sm text-slate-500 tabular-nums">
              {form.description.length} / {MAX_DESCRIPTION}
            </span>
          </div>
        </div>
      </SettingsCard>

      <SettingsCard title="ទំនាក់ទំនង" description="បង្ហាញនៅលើទំព័រក្រុមហ៊ុនរបស់អ្នក">
        <div className="grid sm:grid-cols-2 gap-5">
          <FormField label="អ៊ីមែល *" type="email" required maxLength={255} placeholder="hr@company.com" {...field("email")} />
          <FormField label="លេខទូរសព្ទ" type="tel" maxLength={20} placeholder="012 345 678" {...field("phone")} />
        </div>
        <FormField
          label="គេហទំព័រ"
          type="url"
          maxLength={255}
          placeholder="company.com"
          {...field("website")}
          onBlur={() => {
            const website = form.website.trim();
            if (website && !/^https?:\/\//i.test(website)) set("website", `https://${website}`);
          }}
        />
      </SettingsCard>

      <SettingsCard title="ទីតាំង" description="ជួយអ្នកស្វែងរកការងារដឹងថាត្រូវទៅធ្វើការនៅឯណា">
        <div className="grid sm:grid-cols-2 gap-5">
          <div className="space-y-2">
            <Label htmlFor="province">រាជធានី / ខេត្ត</Label>
            <Select value={form.province} onValueChange={chooseProvince}>
              <SelectTrigger id="province" className="w-full px-4 bg-white data-[size=default]:h-12">
                <SelectValue placeholder="ជ្រើសរើសខេត្ត" />
              </SelectTrigger>
              <SelectContent position="popper" className="max-h-72">
                {provinces.map((province) => (
                  <SelectItem key={province} value={province}>
                    {province}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <FormField label="ក្រុង / ស្រុក" maxLength={100} {...field("city")} />
        </div>
        <FormField label="អាសយដ្ឋាន" maxLength={500} placeholder="លេខផ្ទះ ផ្លូវ សង្កាត់" {...field("address")} />
        <FormField label="ប្រទេស" maxLength={100} {...field("country")} />
        {(form.address || form.city) && (
          <Button asChild variant="outline" className="h-10 px-4 rounded-xl">
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MapPin /> ពិនិត្យលើផែនទី
            </a>
          </Button>
        )}
      </SettingsCard>
    </div>
  );
};

export default CompanyForm;
