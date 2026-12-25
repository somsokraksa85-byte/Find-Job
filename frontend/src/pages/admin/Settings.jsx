import React, { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Briefcase, Globe, Phone, Server, ShieldCheck, UserCircle } from "lucide-react";
import toast from "react-hot-toast";
import { settings as settingsApi } from "../../services/api";
import { useSettings } from "../../context/SettingsContext";
import AccessTab from "../../components/admin/settings/AccessTab";
import AccountTab from "../../components/admin/settings/AccountTab";
import ContactTab from "../../components/admin/settings/ContactTab";
import JobsTab from "../../components/admin/settings/JobsTab";
import SystemTab from "../../components/admin/settings/SystemTab";
import WebsiteTab from "../../components/admin/settings/WebsiteTab";
import { confirmDialog } from "../../components/common/ConfirmDialog";
import ErrorState from "../../components/common/ErrorState";
import ListSkeleton from "../../components/common/ListSkeleton";
import PageHeader from "../../components/common/PageHeader";
import SaveBar from "../../components/common/SaveBar";
import SettingsNav from "../../components/settings/SettingsNav";

// `keys` are the settings in a tab. Tabs without them save on their own.
const TABS = [
  {
    id: "website",
    label: "គេហទំព័រ",
    icon: Globe,
    content: WebsiteTab,
    keys: ["site_name", "site_description", "announcement_enabled", "announcement_text", "announcement_link"],
  },
  {
    id: "contact",
    label: "ទំនាក់ទំនង",
    icon: Phone,
    content: ContactTab,
    keys: ["contact_email", "contact_phone", "address", "facebook_url", "telegram_url", "linkedin_url", "instagram_url"],
  },
  {
    id: "jobs",
    label: "ការងារ និងក្រុមហ៊ុន",
    icon: Briefcase,
    content: JobsTab,
    keys: ["auto_approve_companies", "allow_reviews", "jobs_per_page", "featured_jobs_limit"],
  },
  {
    id: "access",
    label: "ការចូលប្រើ",
    icon: ShieldCheck,
    content: AccessTab,
    keys: ["enable_registration", "allow_employer_registration", "maintenance_mode", "maintenance_message"],
  },
  { id: "account", label: "គណនីរបស់ខ្ញុំ", icon: UserCircle, content: AccountTab },
  { id: "system", label: "ប្រព័ន្ធ", icon: Server, content: SystemTab },
];

const AdminSettings = () => {
  const { reload: reloadSite } = useSettings();
  const [params, setParams] = useSearchParams();
  const [form, setForm] = useState(null);
  const [saved, setSaved] = useState(null);
  const [error, setError] = useState(false);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setError(false);
    try {
      const { data } = (await settingsApi.getPublic()).data;
      setForm(data);
      setSaved(data);
    } catch (err) {
      console.error("Error loading settings:", err);
      setError(true);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const isChanged = (key) => String(form[key] ?? "") !== String(saved[key] ?? "");
  const changed = form ? Object.keys(form).filter(isChanged) : [];
  const unsaved = changed.length > 0;

  // The browser asks before closing the page with unsaved changes
  useEffect(() => {
    if (!unsaved) return undefined;
    const ask = (e) => e.preventDefault();
    window.addEventListener("beforeunload", ask);
    return () => window.removeEventListener("beforeunload", ask);
  }, [unsaved]);

  if (error) return <ErrorState message="មិនអាចទាញយកការកំណត់បានទេ" onRetry={load} />;
  if (!form) return <ListSkeleton />;

  const tab = TABS.find(({ id }) => id === params.get("tab")) || TABS[0];
  const openTab = (id) => {
    setParams({ tab: id }, { replace: true });
    window.scrollTo({ top: 0 });
  };
  const set = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };
  const field = (name) => ({
    name,
    value: form[name] ?? "",
    error: errors[name]?.[0],
    onChange: (e) => set(name, e.target.value),
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (
      form.maintenance_mode &&
      !saved.maintenance_mode &&
      !(await confirmDialog("គេហទំព័រនឹងបិទសម្រាប់គ្រប់គ្នា លើកលែងតែអ្នកគ្រប់គ្រង។ តើអ្នកចង់បន្តមែនទេ?", {
        action: "បិទគេហទំព័រ",
      }))
    )
      return;

    setSaving(true);
    setErrors({});
    try {
      const { data } = (await settingsApi.updateAll(form)).data;
      setForm(data);
      setSaved(data);
      reloadSite();
      toast.success("បានរក្សាទុកការកំណត់");
    } catch (err) {
      const found = err.response?.data?.errors || {};
      setErrors(found);
      const first = TABS.find(({ keys }) => keys?.some((key) => found[key]));
      if (first) {
        // Show the tab with the mistake
        if (!tab.keys?.some((key) => found[key])) openTab(first.id);
        toast.error("សូមពិនិត្យប្រអប់ដែលមានពណ៌ក្រហម");
      } else {
        toast.error(err.response?.data?.message || "មិនអាចរក្សាទុកការកំណត់បានទេ");
      }
    } finally {
      setSaving(false);
    }
  };

  const Content = tab.content;
  const content = (
    <div className="space-y-5">
      <Content form={form} set={set} field={field} />
    </div>
  );

  return (
    <div className="max-w-5xl">
      <PageHeader title="ការកំណត់" description="ការផ្លាស់ប្តូរបង្ហាញលើគេហទំព័រភ្លាមៗបន្ទាប់ពីរក្សាទុក" />

      <div className="lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-8 lg:items-start">
        <SettingsNav
          tabs={TABS}
          openId={tab.id}
          onOpen={openTab}
          dotOf={({ keys }) => {
            if (keys?.some((key) => errors[key])) return "wrong";
            return keys?.some((key) => changed.includes(key)) ? "edited" : null;
          }}
        />

        <div className="min-w-0">
          {/* The save bar stays while other tabs are open, so nothing is lost */}
          {tab.keys && (
            <form id="settings-form" onSubmit={handleSubmit} noValidate>
              {content}
            </form>
          )}
          {!tab.keys && content}

          {unsaved && (
            <SaveBar
              count={changed.length}
              saving={saving}
              onSave={handleSubmit}
              onCancel={() => {
                setForm(saved);
                setErrors({});
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminSettings;
