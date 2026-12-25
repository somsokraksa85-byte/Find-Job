import React from "react";
import { Link, Navigate, useLocation, useOutletContext } from "react-router-dom";
import { AuthAlert, AuthHead, EmailField, PasswordField, SubmitButton, textLink } from "@/components/auth/parts";
import { useAuth } from "@/context/AuthContext";
import { useSettings } from "@/context/SettingsContext";
import { useAccountForm } from "@/hooks/useAccountForm";
import { accountError, afterSignIn, emailError } from "@/lib/account";

const check = ({ email, password }) => ({
  email: emailError(email),
  password: password ? undefined : "សូមបញ្ចូលពាក្យសម្ងាត់",
});

const Login = () => {
  const { user, login } = useAuth();
  const { enable_registration: canRegister } = useSettings();
  const { state } = useLocation();
  const setFace = useOutletContext();
  const { form, values, problem, busy, set, field, setProblem, onSubmit } = useAccountForm({ email: state?.email || "", password: "" });

  // Just signed in, or signed in already
  if (user) return <Navigate to={afterSignIn(user, state?.from)} replace />;

  const send = async ({ email, password }) => {
    const result = await login(email.trim(), password);
    if (result.success) return;
    setProblem(accountError(result.error));
    form.current?.elements.password.select();
  };

  return (
    <div className="max-w-md mx-auto">
      <AuthHead title="សូមស្វាគមន៍មកវិញ">{state?.from ? "ចូលគណនីសិន រួចយើងនាំអ្នកត្រឡប់ទៅកន្លែងដដែល" : "ចូលគណនី ដើម្បីបន្តពីកន្លែងដែលអ្នកឈប់"}</AuthHead>
      <form ref={form} onSubmit={onSubmit(check, send)} noValidate className="mt-7 space-y-5">
        <AuthAlert text={problem} />
        <EmailField {...field("email")} setFace={setFace} onMeant={(email) => set("email", email)} />
        <div>
          <PasswordField label="ពាក្យសម្ងាត់" autoComplete="current-password" setFace={setFace} {...field("password")} />
          <p className="mt-2.5 text-right">
            <Link to="/forgot-password" state={{ email: values.email }} className={`${textLink} text-sm`}>
              ភ្លេចពាក្យសម្ងាត់?
            </Link>
          </p>
        </div>
        <SubmitButton busy={busy} busyText="កំពុងចូល…">
          ចូលគណនី
        </SubmitButton>
      </form>
      {canRegister && (
        <p className="mt-7 text-center text-slate-600">
          មិនទាន់មានគណនី?{" "}
          <Link to="/register" state={state} className={textLink}>
            បង្កើតគណនី
          </Link>
        </p>
      )}
    </div>
  );
};

export default Login;
