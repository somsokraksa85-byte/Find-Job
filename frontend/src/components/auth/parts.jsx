import React, { useState } from "react";
import { AlertCircle, ArrowBigUpDash, Check, Loader2 } from "lucide-react";
import FormField from "@/components/common/FormField";
import { Button } from "@/components/ui/button";
import { meantEmail, passwordStrength } from "@/lib/account";

export const textLink = "font-bold text-blue-700 hover:underline underline-offset-4 rounded outline-none focus-visible:ring-3 focus-visible:ring-blue-400";

export const AuthHead = ({ title, children }) => (
  <header>
    <h1 className="text-2xl md:text-4xl font-bold leading-normal! text-slate-900">{title}</h1>
    <p className="mt-1 text-slate-600 md:text-lg leading-relaxed">{children}</p>
  </header>
);

/** What went wrong, read aloud by screen readers. `children` is a way forward. */
export const AuthAlert = ({ text, children }) => (
  <div role="alert" className="empty:hidden">
    {text && (
      <div className="flex gap-3 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800">
        <AlertCircle className="size-5 shrink-0 mt-0.5" />
        <div className="font-semibold leading-relaxed">
          {text} {children}
        </div>
      </div>
    )}
  </div>
);

export const SubmitButton = ({ busy, busyText, children }) => (
  <Button type="submit" disabled={busy} className="w-full h-13 rounded-full text-base font-bold">
    {busy && <Loader2 className="size-5 animate-spin" />}
    {busy ? busyText : children}
  </Button>
);

/** Looks where the text is. The friend beside the form follows it. */
const lookAt = (event) => ({ mood: "look", look: Math.min(1, event.target.value.length / 14 - 1) });

export const EmailField = ({ setFace, onMeant, ...props }) => {
  const meant = meantEmail(props.value);
  return (
    <div>
      <FormField
        label="អ៊ីមែល"
        type="email"
        name="email"
        inputMode="email"
        autoComplete="email"
        autoCapitalize="none"
        spellCheck={false}
        placeholder="name@gmail.com"
        maxLength={255}
        {...props}
        onFocus={(event) => setFace(lookAt(event))}
        onChange={(event) => {
          setFace(lookAt(event));
          props.onChange(event);
        }}
        onBlur={() => setFace({})}
      />
      {meant && (
        <p className="mt-2 text-sm text-slate-600">
          អ្នកចង់សរសេរ{" "}
          <button type="button" onClick={() => onMeant(meant)} className={`${textLink} cursor-pointer break-all`}>
            {meant}
          </button>{" "}
          មែនទេ?
        </p>
      )}
    </div>
  );
};

/** The friend closes its eyes while a password is typed, and peeks when it is visible */
export const PasswordField = ({ setFace, ...props }) => {
  const [caps, setCaps] = useState(false);
  const [visible, setVisible] = useState(false);
  const checkCaps = (event) => setCaps(Boolean(event.getModifierState?.("CapsLock")));
  return (
    <div>
      <FormField
        type="password"
        {...props}
        onVisible={(next) => {
          setVisible(next);
          setFace({ mood: next ? "peek" : "shy" });
        }}
        onFocus={() => setFace({ mood: visible ? "peek" : "shy" })}
        onBlur={() => {
          setCaps(false);
          setFace({});
        }}
        onKeyDown={checkCaps}
        onKeyUp={checkCaps}
      />
      {caps && (
        <p role="status" className="mt-2 flex items-center gap-1.5 text-sm font-semibold text-amber-800">
          <ArrowBigUpDash className="size-4" /> Caps Lock កំពុងបើក
        </p>
      )}
    </div>
  );
};

const LEVELS = [
  null,
  { text: "ខ្សោយ", bar: "bg-rose-500", color: "text-rose-700" },
  { text: "ល្មម", bar: "bg-amber-400", color: "text-amber-800" },
  { text: "ខ្លាំង", bar: "bg-emerald-600", color: "text-emerald-700" },
];

export const Strength = ({ password }) => {
  const level = passwordStrength(password);
  const { text, bar, color } = LEVELS[level] || {};
  return (
    <div className="mt-2.5 flex items-center gap-1.5">
      {[1, 2, 3].map((step) => (
        <span key={step} className={`h-1.5 flex-1 rounded-full transition-colors ${step <= level ? bar : "bg-slate-200"}`} />
      ))}
      <span role="status" className={`ml-1.5 text-sm font-semibold ${color || "text-slate-500"}`}>
        {text || "8 តួឡើងទៅ"}
      </span>
    </div>
  );
};

/** A new password and the same again. `field` gives the props of an input by its name. */
export const NewPassword = ({ field, values, setFace }) => {
  const same = values.password.length >= 8 && values.password === values.password_confirmation;
  return (
    <div className="grid sm:grid-cols-2 gap-5">
      <div>
        <PasswordField label="ពាក្យសម្ងាត់" autoComplete="new-password" setFace={setFace} {...field("password")} />
        <Strength password={values.password} />
      </div>
      <div>
        <PasswordField label="វាយម្តងទៀត" autoComplete="new-password" setFace={setFace} {...field("password_confirmation")} />
        <p role="status" className="mt-2 flex items-center gap-1.5 text-sm font-semibold text-emerald-700 empty:hidden">
          {same && (
            <>
              <Check className="size-4" /> ដូចគ្នាហើយ
            </>
          )}
        </p>
      </div>
    </div>
  );
};
