import React from "react";
import FormField from "@/components/common/FormField";
import { MAINTENANCE_TEXT } from "@/components/common/MaintenanceGate";
import { SettingsCard, SwitchRow } from "@/components/settings/parts";

const AccessTab = ({ form, set, field }) => (
  <>
    <SettingsCard title="ការចុះឈ្មោះ" description="អ្នកណាអាចបង្កើតគណនីថ្មី">
      <SwitchRow
        name="enable_registration"
        label="អនុញ្ញាតឱ្យចុះឈ្មោះ"
        description="បើបិទ មានតែអ្នកគ្រប់គ្រងទេដែលអាចបង្កើតគណនីថ្មី"
        form={form}
        set={set}
      >
        <div className="p-4 rounded-xl bg-slate-50">
          <SwitchRow
            name="allow_employer_registration"
            label="និយោជកអាចចុះឈ្មោះ"
            description="បើបិទ មានតែអ្នកស្វែងរកការងារទេដែលអាចចុះឈ្មោះ"
            form={form}
            set={set}
          />
        </div>
      </SwitchRow>
    </SettingsCard>

    <SettingsCard title="របៀបថែទាំ" description="បិទគេហទំព័របណ្តោះអាសន្ន ពេលអ្នកកំពុងកែអ្វីមួយ">
      <SwitchRow
        name="maintenance_mode"
        label="បិទគេហទំព័រ"
        description="មានតែអ្នកគ្រប់គ្រងទេដែលអាចប្រើគេហទំព័រ"
        form={form}
        set={set}
        danger
      >
        <FormField
          label="សារសម្រាប់អ្នកទស្សនា"
          type="textarea"
          optional
          maxLength={200}
          placeholder={MAINTENANCE_TEXT}
          {...field("maintenance_message")}
        />
      </SwitchRow>
    </SettingsCard>
  </>
);

export default AccessTab;
