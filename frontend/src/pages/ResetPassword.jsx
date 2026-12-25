import React, { useState } from "react";
import { Link, useOutletContext, useParams, useSearchParams } from "react-router-dom";
import { AuthAlert, AuthHead, EmailField, NewPassword, SubmitButton } from "@/components/auth/parts";
import { Button } from "@/components/ui/button";
import { useAccountForm } from "@/hooks/useAccountForm";
import { accountError, emailError, newPasswordErrors } from "@/lib/account";
import authService from "@/services/auth";

const ResetPassword = () => {
  const { token } = useParams();
  const [params] = useSearchParams();
  const setFace = useOutletContext();
  const [done, setDone] = useState(false);
  const { form, values, problem, busy, set, field, setProblem, showErrors, onSubmit } = useAccountForm({
    email: params.get("email") || "",
    password: "",
    password_confirmation: "",
  });

  const send = async (now) => {
    try {
      await authService.resetPassword({ ...now, email: now.email.trim(), token });
      setDone(true);
      setFace({ mood: "party" });
    } catch (error) {
      if (error.errors?.email) showErrors({ email: "រកមិនឃើញគណនីដែលប្រើអ៊ីមែលនេះទេ" });
      else setProblem(accountError(error.message));
    }
  };

  if (done)
    return (
      <div className="max-w-md mx-auto" role="status">
        <AuthHead title="ប្តូររួចរាល់ហើយ">ឥឡូវអ្នកអាចចូលគណនីដោយពាក្យសម្ងាត់ថ្មី។</AuthHead>
        <Button asChild className="mt-7 w-full h-13 rounded-full text-base font-bold">
          <Link to="/login" state={{ email: values.email.trim() }}>
            ចូលគណនី
          </Link>
        </Button>
      </div>
    );

  return (
    <>
      <AuthHead title="ពាក្យសម្ងាត់ថ្មី">ជ្រើសរើសពាក្យសម្ងាត់ដែលអ្នកមិនប្រើនៅកន្លែងផ្សេង</AuthHead>
      <form ref={form} onSubmit={onSubmit((now) => ({ email: emailError(now.email), ...newPasswordErrors(now) }), send)} noValidate className="mt-7 space-y-5">
        <AuthAlert text={problem}>
          <Link to="/forgot-password" state={{ email: values.email }} className="underline underline-offset-4">
            សុំតំណថ្មី
          </Link>
        </AuthAlert>
        <EmailField {...field("email")} setFace={setFace} onMeant={(email) => set("email", email)} />
        <NewPassword field={field} values={values} setFace={setFace} />
        <SubmitButton busy={busy} busyText="កំពុងរក្សាទុក…">
          រក្សាទុកពាក្យសម្ងាត់ថ្មី
        </SubmitButton>
      </form>
    </>
  );
};

export default ResetPassword;
