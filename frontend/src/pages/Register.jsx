import React, { useState } from "react";
import { Link, Navigate, useLocation, useNavigate, useOutletContext, useSearchParams } from "react-router-dom";
import { Building2, Check, UserSearch } from "lucide-react";
import { AuthAlert, AuthHead, EmailField, NewPassword, SubmitButton, textLink } from "@/components/auth/parts";
import EmptyState from "@/components/common/EmptyState";
import FormField from "@/components/common/FormField";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/context/AuthContext";
import { useSettings } from "@/context/SettingsContext";
import { useAccountForm } from "@/hooks/useAccountForm";
import { accountError, afterSignIn, emailError, newPasswordErrors } from "@/lib/account";

const ROLES = [
  { value: "seeker", label: "ស្វែងរកការងារ", text: "ដាក់ CV និងដាក់ពាក្យ", icon: UserSearch },
  { value: "employer", label: "ជ្រើសរើសបុគ្គលិក", text: "ប្រកាសការងារ", icon: Building2 },
];

const Register = () => {
  const { user, register } = useAuth();
  const { enable_registration: open, allow_employer_registration: employersWelcome } = useSettings();
  const { state } = useLocation();
  const navigate = useNavigate();
  const setFace = useOutletContext();
  // The role is in the address, so a link can open the right form and the other half of the page follows
  const [params, setParams] = useSearchParams();
  const role = employersWelcome && params.get("role") === "employer" ? "employer" : "seeker";
  const [agreed, setAgreed] = useState(false);
  const { form, values, errors, problem, busy, set, field, setProblem, showErrors, onSubmit } = useAccountForm({
    name: "",
    company_name: "",
    email: state?.email || "",
    phone: "",
    password: "",
    password_confirmation: "",
  });

  if (user) return <Navigate to={afterSignIn(user, state?.from)} replace />;
  if (!open)
    return (
      <EmptyState
        title="ការចុះឈ្មោះត្រូវបានបិទបណ្តោះអាសន្ន"
        description="សូមព្យាយាមម្តងទៀតនៅពេលក្រោយ។"
        actionText="ត្រឡប់ទៅទំព័រដើម"
        onAction={() => navigate("/")}
      />
    );

  const check = (now) => ({
    name: now.name.trim().length < 2 ? "សូមបញ្ចូលឈ្មោះពេញរបស់អ្នក" : undefined,
    company_name: role === "employer" && !now.company_name.trim() ? "សូមបញ្ចូលឈ្មោះក្រុមហ៊ុន" : undefined,
    email: emailError(now.email),
    ...newPasswordErrors(now),
    agreed: agreed ? undefined : "សូមយល់ព្រមជាមុនសិន",
  });

  const send = async ({ company_name, ...now }) => {
    const result = await register({
      ...now,
      name: now.name.trim(),
      email: now.email.trim(),
      role,
      ...(role === "employer" && { company_name: company_name.trim() }),
    });
    if (result.success) return;
    const wrong = result.errors || {};
    if (wrong.email) showErrors({ email: /taken/i.test(wrong.email[0]) ? "មានគណនីប្រើអ៊ីមែលនេះរួចហើយ" : "អ៊ីមែលមិនត្រឹមត្រូវទេ" });
    else if (wrong.phone) showErrors({ phone: "លេខទូរសព្ទវែងពេក" });
    else setProblem(accountError(result.error));
  };

  return (
    <>
      <AuthHead title="បង្កើតគណនី">បំពេញព័ត៌មានខ្លីៗ រួចចាប់ផ្តើមបានភ្លាម</AuthHead>
      <form ref={form} onSubmit={onSubmit(check, send)} noValidate className="mt-6 space-y-5">
        <AuthAlert text={problem} />
        {employersWelcome && (
          <fieldset>
            <legend className="text-sm font-medium mb-2">ខ្ញុំចង់</legend>
            <div className="grid grid-cols-2 gap-3">
              {ROLES.map(({ value, label, text, icon: Icon }) => (
                <label
                  key={value}
                  className="group relative flex max-sm:flex-col sm:items-center gap-x-3.5 gap-y-2.5 p-4 rounded-2xl border-2 border-slate-200 cursor-pointer transition-colors hover:border-blue-300 has-checked:border-blue-600 has-checked:bg-blue-50 has-focus-visible:ring-3 has-focus-visible:ring-blue-400"
                >
                  <input
                    type="radio"
                    name="role"
                    value={value}
                    checked={role === value}
                    onChange={() => setParams(value === "employer" ? { role: value } : {}, { replace: true, state })}
                    className="sr-only"
                  />
                  <span className="size-11 shrink-0 grid place-items-center rounded-xl bg-slate-100 text-slate-600 group-has-checked:bg-blue-600 group-has-checked:text-white transition-colors">
                    <Icon className="size-6" />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-bold leading-relaxed text-slate-900">{label}</span>
                    <span className="block text-sm text-slate-600">{text}</span>
                  </span>
                  <Check className="hidden group-has-checked:block absolute top-3 right-3 size-5 p-0.5 rounded-full bg-blue-600 text-white" />
                </label>
              ))}
            </div>
          </fieldset>
        )}

        <div className="grid sm:grid-cols-2 gap-5">
          <FormField label="ឈ្មោះពេញ" autoComplete="name" maxLength={255} {...field("name")} />
          <FormField label="លេខទូរសព្ទ" type="tel" autoComplete="tel" optional maxLength={20} {...field("phone")} />
        </div>
        {role === "employer" && <FormField label="ឈ្មោះក្រុមហ៊ុន" autoComplete="organization" maxLength={255} {...field("company_name")} />}
        <div>
          <EmailField {...field("email")} setFace={setFace} onMeant={(email) => set("email", email)} />
          {/រួចហើយ$/.test(errors.email) && (
            <Link to="/login" state={{ ...state, email: values.email.trim() }} className={`${textLink} inline-block mt-1 text-sm`}>
              ចូលគណនីនោះ
            </Link>
          )}
        </div>
        <NewPassword field={field} values={values} setFace={setFace} />

        <div>
          <Label htmlFor="agreed" className="flex items-start gap-3 font-normal leading-relaxed cursor-pointer">
            <Checkbox
              id="agreed"
              name="agreed"
              checked={agreed}
              onCheckedChange={(checked) => {
                setAgreed(checked === true);
                if (errors.agreed) showErrors({ ...errors, agreed: undefined });
              }}
              aria-invalid={Boolean(errors.agreed)}
              className="size-5 mt-0.5"
            />
            {/* A new tab, so nothing typed is lost */}
            <span>
              ខ្ញុំយល់ព្រមតាម{" "}
              <a href="/terms" target="_blank" rel="noreferrer" className={textLink}>
                លក្ខខណ្ឌ
              </a>{" "}
              និង{" "}
              <a href="/privacy" target="_blank" rel="noreferrer" className={textLink}>
                គោលការណ៍ឯកជនភាព
              </a>
            </span>
          </Label>
          {errors.agreed && <p className="mt-2 text-sm text-destructive">{errors.agreed}</p>}
        </div>
        <SubmitButton busy={busy} busyText="កំពុងបង្កើត…">
          {role === "employer" ? "បង្កើតគណនីនិយោជក" : "បង្កើតគណនី"}
        </SubmitButton>
      </form>
      <p className="mt-6 text-center text-slate-600">
        មានគណនីរួចហើយ?{" "}
        <Link to="/login" state={state} className={textLink}>
          ចូលគណនី
        </Link>
      </p>
    </>
  );
};

export default Register;
