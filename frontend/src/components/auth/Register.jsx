import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { Building2, Loader2, UserSearch } from "lucide-react";
import EmptyState from "../common/EmptyState";
import FormField from "../common/FormField";
import { useSettings } from "../../context/SettingsContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

const roles = [
  { value: "seeker", label: "ស្វែងរកការងារ", icon: UserSearch },
  { value: "employer", label: "ជ្រើសរើសបុគ្គលិក", icon: Building2 },
];

const Register = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    password_confirmation: "",
    phone: "",
    role: "seeker",
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [agreed, setAgreed] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();
  const { enable_registration: registrationOpen, allow_employer_registration: employersWelcome } = useSettings();

  const validate = () => {
    const newErrors = {};
    if (!formData.name) {
      newErrors.name = "សូមបញ្ចូលឈ្មោះពេញរបស់អ្នក";
    } else if (formData.name.length < 2) {
      newErrors.name = "ឈ្មោះត្រូវមានយ៉ាងហោចណាស់ ២ តួអក្សរ";
    }

    if (!formData.email) {
      newErrors.email = "សូមបញ្ចូលអាសយដ្ឋានអ៊ីមែល";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "ទម្រង់អ៊ីមែលមិនត្រឹមត្រូវទេ";
    }

    if (!formData.password) {
      newErrors.password = "សូមបញ្ចូលពាក្យសម្ងាត់";
    } else if (formData.password.length < 8) {
      newErrors.password = "ពាក្យសម្ងាត់ត្រូវមានយ៉ាងហោចណាស់ ៨ តួអក្សរ";
    }

    if (!formData.password_confirmation) {
      newErrors.password_confirmation = "សូមបញ្ជាក់ពាក្យសម្ងាត់របស់អ្នក";
    } else if (formData.password !== formData.password_confirmation) {
      newErrors.password_confirmation = "ពាក្យសម្ងាត់ទាំងពីរមិនត្រូវគ្នាទេ";
    }

    if (!agreed) {
      newErrors.agreed = "អ្នកត្រូវតែយល់ព្រមតាមលក្ខខណ្ឌប្រើប្រាស់";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: "" });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    const result = await register(formData);
    setLoading(false);

    if (result.success) {
      const role = result.user?.role;
      if (role === "admin") navigate("/admin");
      else if (role === "employer") navigate("/employer");
      else navigate("/jobs");
    }
  };

  const field = (name) => ({
    name,
    value: formData[name],
    error: errors[name],
    onChange: handleChange,
  });

  if (!registrationOpen) {
    return (
      <EmptyState
        title="ការចុះឈ្មោះត្រូវបានបិទបណ្តោះអាសន្ន"
        description="សូមព្យាយាមម្តងទៀតនៅពេលក្រោយ។"
        actionText="ត្រឡប់ទៅទំព័រដើម"
        onAction={() => navigate("/")}
      />
    );
  }

  return (
    <div className="flex justify-center">
      <Card className="w-full max-w-lg rounded-3xl shadow-xl [--card-spacing:--spacing(6)] sm:[--card-spacing:--spacing(8)]">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold">បង្កើតគណនី</CardTitle>
          <CardDescription>ឥតគិតថ្លៃ ចំណាយពេលតែ ១ នាទី</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            {employersWelcome && (
            <fieldset>
              <legend className="text-sm font-medium mb-2">ខ្ញុំចង់</legend>
              <div className="grid grid-cols-2 gap-3">
                {roles.map(({ value, label, icon: Icon }) => (
                  <label
                    key={value}
                    className="flex flex-col items-center gap-2 p-4 rounded-xl border-2 border-slate-200 text-center text-sm font-semibold cursor-pointer transition-colors has-checked:border-blue-600 has-checked:bg-blue-50 has-checked:text-blue-700 has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
                  >
                    <input
                      type="radio"
                      name="role"
                      value={value}
                      checked={formData.role === value}
                      onChange={handleChange}
                      className="sr-only"
                    />
                    <Icon className="w-6 h-6" />
                    {label}
                  </label>
                ))}
              </div>
            </fieldset>
            )}

            <FormField label="ឈ្មោះពេញ" autoComplete="name" {...field("name")} />
            <FormField label="អ៊ីមែល" type="email" autoComplete="email" {...field("email")} />
            <FormField label="លេខទូរសព្ទ" type="tel" autoComplete="tel" optional {...field("phone")} />
            <FormField
              label="ពាក្យសម្ងាត់"
              type="password"
              autoComplete="new-password"
              placeholder="យ៉ាងហោចណាស់ ៨ តួអក្សរ"
              {...field("password")}
            />
            <FormField
              label="បញ្ជាក់ពាក្យសម្ងាត់"
              type="password"
              autoComplete="new-password"
              {...field("password_confirmation")}
            />

            <div>
              <Label htmlFor="agreed" className="flex items-center gap-3 font-normal leading-relaxed">
                <Checkbox
                  id="agreed"
                  checked={agreed}
                  onCheckedChange={(checked) => setAgreed(checked === true)}
                  aria-invalid={Boolean(errors.agreed)}
                  className="size-5"
                />
                ខ្ញុំយល់ព្រមតាមលក្ខខណ្ឌ និងគោលការណ៍ឯកជនភាព
              </Label>
              {errors.agreed && <p className="text-sm text-destructive mt-2">{errors.agreed}</p>}
            </div>

            <Button type="submit" size="xl" disabled={loading} className="w-full h-12 text-base">
              {loading && <Loader2 className="animate-spin" />}
              បង្កើតគណនី
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            មានគណនីរួចហើយ?{" "}
            <Link to="/login" className="font-semibold text-primary hover:underline">
              ចូលប្រើប្រាស់
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default Register;
