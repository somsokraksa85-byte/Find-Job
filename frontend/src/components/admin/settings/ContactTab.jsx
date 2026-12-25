import React from "react";
import FormField from "@/components/common/FormField";
import { SOCIALS } from "@/components/common/SocialIcons";
import { SettingsCard } from "@/components/settings/parts";

const ContactTab = ({ field }) => (
  <>
    <SettingsCard title="ព័ត៌មានទំនាក់ទំនង" description="បង្ហាញលើទំព័រទំនាក់ទំនង និងផ្នែកខាងក្រោម">
      <div className="grid sm:grid-cols-2 gap-5">
        <FormField label="អ៊ីមែល" type="email" {...field("contact_email")} />
        <FormField label="លេខទូរសព្ទ" type="tel" maxLength={30} {...field("contact_phone")} />
      </div>
      <FormField label="អាសយដ្ឋាន" {...field("address")} />
    </SettingsCard>

    <SettingsCard title="បណ្តាញសង្គម" description="ទុកទទេ ដើម្បីលាក់ប៊ូតុងពីគេហទំព័រ">
      {SOCIALS.map(({ key, label, icon: Icon, example }) => (
        <div key={key} className="flex items-start gap-3">
          <span className="mt-[21px] size-12 shrink-0 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
            <Icon className="size-5" />
          </span>
          <div className="flex-1 min-w-0">
            <FormField label={label} type="url" placeholder={example} {...field(key)} />
          </div>
        </div>
      ))}
    </SettingsCard>
  </>
);

export default ContactTab;
