import React, { useState } from "react";
import toast from "react-hot-toast";
import FormField from "@/components/common/FormField";
import { useAuth } from "@/context/AuthContext";
import { errorText } from "@/hooks/useAdminList";
import { auth } from "@/services/api";
import { SettingsCard } from "./parts";
import SubmitButton from "./SubmitButton";

const NO_PASSWORD = { current_password: "", new_password: "", new_password_confirmation: "" };

const PasswordCard = () => {
  const { user } = useAuth();
  const [form, setForm] = useState(NO_PASSWORD);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const field = (name) => ({
    name,
    type: "password",
    required: true,
    value: form[name],
    error: errors[name],
    onChange: (e) => setForm({ ...form, [name]: e.target.value }),
  });

  const submit = async (e) => {
    e.preventDefault();
    const found = {};
    if (form.new_password.length < 8) found.new_password = "យ៉ាងហោចណាស់ 8 តួអក្សរ";
    if (form.new_password !== form.new_password_confirmation)
      found.new_password_confirmation = "ពាក្យសម្ងាត់ទាំងពីរមិនដូចគ្នាទេ";
    setErrors(found);
    if (Object.keys(found).length) return;

    setBusy(true);
    try {
      await auth.changePassword(form);
      setForm(NO_PASSWORD);
      toast.success("បានប្តូរពាក្យសម្ងាត់");
    } catch (err) {
      if (err.response?.status === 422) setErrors({ current_password: "ពាក្យសម្ងាត់បច្ចុប្បន្នមិនត្រឹមត្រូវ" });
      else toast.error(errorText(err, "មិនអាចប្តូរពាក្យសម្ងាត់បានទេ"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <SettingsCard title="ពាក្យសម្ងាត់" description="ប្រើពាក្យសម្ងាត់ដែលអ្នកមិនប្រើនៅកន្លែងផ្សេង">
      <form onSubmit={submit} className="space-y-5">
        <input type="text" value={user.email} autoComplete="username" readOnly hidden />
        <FormField label="ពាក្យសម្ងាត់បច្ចុប្បន្ន" autoComplete="current-password" {...field("current_password")} />
        <div className="grid sm:grid-cols-2 gap-5">
          <FormField label="ពាក្យសម្ងាត់ថ្មី" autoComplete="new-password" {...field("new_password")} />
          <FormField label="បញ្ជាក់ពាក្យសម្ងាត់ថ្មី" autoComplete="new-password" {...field("new_password_confirmation")} />
        </div>
        <SubmitButton busy={busy} disabled={!form.current_password || !form.new_password}>
          ប្តូរពាក្យសម្ងាត់
        </SubmitButton>
      </form>
    </SettingsCard>
  );
};

export default PasswordCard;
