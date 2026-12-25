import React, { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { AlertTriangle } from "lucide-react";
import ErrorState from "../../components/common/ErrorState";
import ListSkeleton from "../../components/common/ListSkeleton";
import SaveBar from "../../components/common/SaveBar";
import CompanyForm from "../../components/employer/company/CompanyForm";
import CompanyHero from "../../components/employer/company/CompanyHero";
import CompanySide from "../../components/employer/company/CompanySide";
import { useAuth } from "../../context/AuthContext";
import { goToField } from "../../lib/form";
import { companies } from "../../services/api";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

const FIELDS = ["name", "industry", "company_size", "description", "email", "phone", "website", "province", "city", "address", "country"];
const toForm = (company) =>
  Object.fromEntries(FIELDS.map((field) => [field, company?.[field] || (company || field !== "country" ? "" : "កម្ពុជា")]));

const NOTICES = {
  pending: ["កំពុងរង់ចាំការអនុម័ត", "អ្នកគ្រប់គ្រងនឹងពិនិត្យក្រុមហ៊ុនរបស់អ្នក។ ព័ត៌មានពេញលេញជួយឱ្យអនុម័តបានលឿន។"],
  rejected: ["ក្រុមហ៊ុនមិនត្រូវបានអនុម័តទេ", "សូមពិនិត្យព័ត៌មានខាងក្រោម ហើយទាក់ទងអ្នកគ្រប់គ្រង។"],
  suspended: ["ក្រុមហ៊ុនត្រូវបានផ្អាក", "ទំព័រ និងការងាររបស់អ្នកមិនបង្ហាញលើគេហទំព័រទេ។ សូមទាក់ទងអ្នកគ្រប់គ្រង។"],
};

// The server answers in English
const SERVER_ERRORS = {
  name: "ឈ្មោះនេះមានក្រុមហ៊ុនផ្សេងប្រើហើយ",
  email: "អ៊ីមែលមិនត្រឹមត្រូវ",
  website: "គេហទំព័រមិនត្រឹមត្រូវ ឧទាហរណ៍៖ https://company.com",
};
const findErrors = (form) => {
  const errors = {};
  if (!form.name.trim()) errors.name = "សូមសរសេរឈ្មោះក្រុមហ៊ុន";
  if (!form.email.trim()) errors.email = "សូមសរសេរអ៊ីមែល";
  else if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) errors.email = SERVER_ERRORS.email;
  if (form.website && !/^https?:\/\/[^\s/]+\.[^\s]+$/i.test(form.website.trim())) errors.website = SERVER_ERRORS.website;
  return errors;
};

const EmployerCompanyProfile = () => {
  const { fetchUser } = useAuth();
  // undefined while loading, null when there is no company yet
  const [company, setCompany] = useState(undefined);
  const [form, setForm] = useState(null);
  const [failed, setFailed] = useState(false);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setFailed(false);
    try {
      const found = (await companies.getEmployerCompany()).data.data || null;
      setCompany(found);
      setForm(toForm(found));
    } catch (err) {
      if (err.response?.status === 404) {
        setCompany(null);
        setForm(toForm(null));
      } else {
        console.error("Error fetching company:", err);
        setFailed(true);
      }
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const saved = toForm(company);
  const changed = form ? FIELDS.filter((field) => form[field] !== saved[field]) : [];
  const unsaved = changed.length > 0;

  // The browser asks before closing the page with unsaved changes
  useEffect(() => {
    if (!unsaved) return undefined;
    const ask = (event) => event.preventDefault();
    window.addEventListener("beforeunload", ask);
    return () => window.removeEventListener("beforeunload", ask);
  }, [unsaved]);

  if (failed) return <ErrorState message="មិនអាចទាញយកព័ត៌មានក្រុមហ៊ុនបានទេ" onRetry={load} />;
  if (!form) return <ListSkeleton />;

  const set = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };
  const field = (name) => ({
    name,
    value: form[name],
    error: errors[name],
    onChange: (event) => set(name, event.target.value),
  });
  const showErrors = (found) => {
    setErrors(found);
    toast.error("សូមពិនិត្យប្រអប់ដែលមានពណ៌ក្រហម");
    goToField(FIELDS.find((name) => found[name]));
  };

  // Pictures are saved on their own: what is written in the form stays
  const refreshImages = async () => {
    const fresh = (await companies.getEmployerCompany()).data.data;
    setCompany((prev) => ({
      ...prev,
      logo: fresh.logo,
      logo_url: fresh.logo_url,
      cover_image: fresh.cover_image,
      cover_image_url: fresh.cover_image_url,
    }));
    // The logo is also in the sidebar and the navbar
    fetchUser();
  };

  const save = async (event) => {
    event?.preventDefault();
    if (saving) return;
    const values = Object.fromEntries(FIELDS.map((name) => [name, form[name].trim()]));
    const found = findErrors(values);
    if (Object.keys(found).length) return showErrors(found);

    setSaving(true);
    setErrors({});
    try {
      const next = (await (company ? companies.update(company.id, values) : companies.create(values))).data.data;
      setCompany(next);
      setForm(toForm(next));
      toast.success(company ? "បានរក្សាទុកព័ត៌មានក្រុមហ៊ុន" : "បានបង្កើតក្រុមហ៊ុន");
      fetchUser();
    } catch (err) {
      const wrong = err.response?.data?.errors;
      if (wrong) showErrors(Object.fromEntries(Object.entries(wrong).map(([name, [text]]) => [name, SERVER_ERRORS[name] || text])));
      else toast.error("មិនអាចរក្សាទុកបានទេ សូមព្យាយាមម្តងទៀត");
    } finally {
      setSaving(false);
    }
  };

  const notice = NOTICES[company?.status];
  return (
    <div className="space-y-5">
      <CompanyHero company={company} name={form.name} industry={form.industry} onChanged={refreshImages} />

      {notice && (
        <Alert className="border-amber-200 bg-amber-50 text-amber-900">
          <AlertTriangle />
          <AlertTitle className="font-bold">{notice[0]}</AlertTitle>
          <AlertDescription className="text-amber-900">{notice[1]}</AlertDescription>
        </Alert>
      )}

      <div className="grid xl:grid-cols-[minmax(0,1fr)_340px] gap-5 items-start">
        <form onSubmit={save} noValidate className="min-w-0">
          <CompanyForm form={form} set={set} field={field} />
          {unsaved && (
            <SaveBar
              count={changed.length}
              saving={saving}
              action={company ? undefined : "បង្កើតក្រុមហ៊ុន"}
              onSave={save}
              onCancel={() => {
                setForm(saved);
                setErrors({});
              }}
            />
          )}
          <button type="submit" hidden aria-hidden="true" tabIndex={-1} />
        </form>
        <CompanySide
          values={{ ...company, ...form }}
          onOpen={(name) => {
            if (name === "logo" || name === "cover_image") window.scrollTo({ top: 0, behavior: "smooth" });
            else goToField(name);
          }}
        />
      </div>
    </div>
  );
};

export default EmployerCompanyProfile;
