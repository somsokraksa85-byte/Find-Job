import React from "react";
import FormField from "@/components/common/FormField";
import { AnnouncementText } from "@/components/common/AnnouncementBar";
import { SettingsCard, SwitchRow } from "@/components/settings/parts";

const WebsiteTab = ({ form, set, field }) => (
  <>
    <SettingsCard title="អត្តសញ្ញាណ" description="បង្ហាញលើផ្ទាំង Browser និងផ្នែកខាងក្រោមនៃគ្រប់ទំព័រ">
      <FormField label="ឈ្មោះគេហទំព័រ" maxLength={60} {...field("site_name")} />
      <div>
        <FormField label="ការពិពណ៌នា" type="textarea" maxLength={300} {...field("site_description")} />
        <p className="text-xs text-slate-500 text-right mt-1.5 tabular-nums">{(form.site_description || "").length}/300</p>
      </div>
    </SettingsCard>

    <SettingsCard title="សេចក្តីប្រកាស" description="បន្ទាត់ពណ៌លឿងនៅខាងលើគេហទំព័រ សម្រាប់ដំណឹងសំខាន់">
      <SwitchRow
        name="announcement_enabled"
        label="បង្ហាញសេចក្តីប្រកាស"
        description="អ្នកទស្សនាអាចបិទវាបាន ហើយវានឹងបង្ហាញម្តងទៀតពេលអ្នកប្តូរអត្ថបទ"
        form={form}
        set={set}
      >
        <FormField label="អត្ថបទ" maxLength={120} placeholder="ឧ. ពិព័រណ៍ការងារថ្ងៃទី ១៥ មករា" {...field("announcement_text")} />
        <FormField label="តំណ" optional placeholder="/jobs ឬ https://..." {...field("announcement_link")} />
        {form.announcement_text && (
          <div>
            <p className="text-sm font-medium mb-2">មើលជាមុន</p>
            <div className="min-h-11 px-4 py-2 rounded-xl flex items-center justify-center bg-[#ffc629] text-[#1b1340] pointer-events-none">
              <AnnouncementText text={form.announcement_text} />
            </div>
          </div>
        )}
      </SwitchRow>
    </SettingsCard>
  </>
);

export default WebsiteTab;
