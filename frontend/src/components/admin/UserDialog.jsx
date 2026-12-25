import React, { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { users } from "../../services/api";
import { errorText } from "../../hooks/useAdminList";
import FormField from "../common/FormField";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ROLE_LABEL } from "@/lib/status";

const EMPTY = { name: "", email: "", phone: "", role: "seeker", password: "" };

/** Create or edit an account. `user` is null when closed and {} for a new account. */
const UserDialog = ({ user, isSelf, onClose, onSaved }) => {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const isNew = !user?.id;

  useEffect(() => {
    if (!user) return;
    setErrors({});
    setForm({
      name: user.name || "",
      email: user.email || "",
      phone: user.phone || "",
      role: user.role || "seeker",
      password: "",
    });
  }, [user]);

  const field = (name) => ({
    name,
    value: form[name],
    error: errors[name]?.[0],
    onChange: (e) => setForm({ ...form, [name]: e.target.value }),
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    try {
      const res = isNew ? await users.create(form) : await users.update(user.id, form);
      toast.success(isNew ? "បានបង្កើតគណនី" : "បានកែប្រែគណនី");
      onSaved(res.data.data, isNew);
    } catch (err) {
      setErrors(err.response?.data?.errors || {});
      toast.error(errorText(err, "មិនអាចរក្សាទុកគណនីបានទេ"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={Boolean(user)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-lg max-h-[90dvh] overflow-y-auto p-6">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">{isNew ? "បន្ថែមអ្នកប្រើ" : "កែប្រែអ្នកប្រើ"}</DialogTitle>
          <DialogDescription>
            {isNew ? "ប្រាប់ពាក្យសម្ងាត់ទៅម្ចាស់គណនីដោយខ្លួនឯង" : "ទុកពាក្យសម្ងាត់ឱ្យនៅទទេ បើមិនចង់ប្តូរ"}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4" autoComplete="off">
          <FormField label="ឈ្មោះ" required {...field("name")} />
          <FormField label="អ៊ីមែល" type="email" required {...field("email")} />
          <FormField label="លេខទូរសព្ទ" type="tel" optional {...field("phone")} />
          <div className="space-y-2">
            <Label htmlFor="user-role">តួនាទី</Label>
            <Select value={form.role} disabled={isSelf} onValueChange={(role) => setForm({ ...form, role })}>
              <SelectTrigger id="user-role" className="w-full px-4 data-[size=default]:h-12">
                <SelectValue />
              </SelectTrigger>
              <SelectContent position="popper">
                {Object.entries(ROLE_LABEL).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {form.role === "admin" && !isSelf && (
              <p className="text-sm text-amber-700">អ្នកគ្រប់គ្រងអាចមើល និងផ្លាស់ប្តូរអ្វីៗទាំងអស់។</p>
            )}
          </div>
          <FormField
            label={isNew ? "ពាក្យសម្ងាត់" : "ពាក្យសម្ងាត់ថ្មី"}
            type="password"
            autoComplete="new-password"
            placeholder="យ៉ាងហោចណាស់ ៨ តួអក្សរ"
            required={isNew}
            optional={!isNew}
            minLength={8}
            {...field("password")}
          />
          <Button type="submit" size="xl" disabled={saving} className="w-full">
            {saving && <Loader2 className="animate-spin" />}
            រក្សាទុក
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default UserDialog;
