import React, { useEffect, useState } from "react";
import { Link, useLocation, useOutletContext } from "react-router-dom";
import { ArrowLeft, MailCheck } from "lucide-react";
import { AuthAlert, AuthHead, EmailField, SubmitButton, textLink } from "@/components/auth/parts";
import { Button } from "@/components/ui/button";
import { useAccountForm } from "@/hooks/useAccountForm";
import { accountError, emailError } from "@/lib/account";
import authService from "@/services/auth";

const WAIT = 60; // the server sends one email a minute

const ForgotPassword = () => {
  const { state } = useLocation();
  const setFace = useOutletContext();
  const [sentTo, setSentTo] = useState("");
  const [wait, setWait] = useState(0);
  const { form, problem, busy, set, field, setProblem, showErrors, onSubmit } = useAccountForm({ email: state?.email || "" });

  useEffect(() => {
    if (!wait) return undefined;
    const timer = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  const send = async ({ email }) => {
    try {
      await authService.forgotPassword({ email: email.trim() });
      setSentTo(email.trim());
      setWait(WAIT);
      setFace({ mood: "party" });
    } catch (error) {
      if (error.errors?.email) showErrors({ email: "រកមិនឃើញគណនីដែលប្រើអ៊ីមែលនេះទេ" });
      else setProblem(accountError(error.message));
    }
  };
  const submit = onSubmit(({ email }) => ({ email: emailError(email) }), send);

  return (
    <div className="max-w-md mx-auto">
      {sentTo ? (
        <>
          <span className="size-16 grid place-items-center rounded-2xl bg-emerald-100 text-emerald-700">
            <MailCheck className="size-8" />
          </span>
          <div className="mt-5" role="status">
            <AuthHead title="មើលអ៊ីមែលរបស់អ្នក">
              យើងបានផ្ញើតំណទៅ <b className="text-slate-900 break-all">{sentTo}</b>។ បើមិនឃើញ សូមមើលក្នុង Spam។
            </AuthHead>
          </div>
          <form onSubmit={submit} className="mt-7 space-y-4">
            <AuthAlert text={problem} />
            <Button type="submit" variant="outline" disabled={busy || wait > 0} className="w-full h-13 rounded-full text-base font-bold tabular-nums">
              {wait > 0 ? `ផ្ញើម្តងទៀតក្នុង ${wait} វិនាទី` : "ផ្ញើម្តងទៀត"}
            </Button>
            <button type="button" onClick={() => setSentTo("")} className={`${textLink} block mx-auto cursor-pointer`}>
              ប្រើអ៊ីមែលផ្សេង
            </button>
          </form>
        </>
      ) : (
        <>
          <AuthHead title="ភ្លេចពាក្យសម្ងាត់?">សរសេរអ៊ីមែលរបស់អ្នក យើងនឹងផ្ញើតំណសម្រាប់ដាក់ពាក្យសម្ងាត់ថ្មី</AuthHead>
          <form ref={form} onSubmit={submit} noValidate className="mt-7 space-y-5">
            <AuthAlert text={problem} />
            <EmailField {...field("email")} setFace={setFace} onMeant={(email) => set("email", email)} />
            <SubmitButton busy={busy} busyText="កំពុងផ្ញើ…">
              ផ្ញើតំណ
            </SubmitButton>
          </form>
        </>
      )}
      <p className="mt-7 text-center">
        <Link to="/login" className={`${textLink} inline-flex items-center gap-2`}>
          <ArrowLeft className="size-4" /> ត្រឡប់ទៅចូលគណនី
        </Link>
      </p>
    </div>
  );
};

export default ForgotPassword;
