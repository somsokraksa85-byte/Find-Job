import { useRef, useState } from "react";
import { focusFirst, onlyErrors } from "@/lib/account";

/** Values, errors and the busy state of login, register and the password pages */
export const useAccountForm = (start) => {
  const [values, setValues] = useState(start);
  const [errors, setErrors] = useState({});
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);
  const form = useRef(null);

  const set = (name, value) => {
    setValues((now) => ({ ...now, [name]: value }));
    setErrors((now) => ({ ...now, [name]: undefined }));
  };
  const showErrors = (found) => {
    const real = onlyErrors(found);
    setErrors(real);
    focusFirst(form.current, real);
    return Object.keys(real).length > 0;
  };
  const field = (name) => ({ name, value: values[name], error: errors[name], onChange: (event) => set(name, event.target.value) });

  /** check(values) gives the errors; send(values) does the work */
  const onSubmit = (check, send) => async (event) => {
    event.preventDefault();
    if (busy) return;
    setProblem("");
    if (showErrors(check(values))) return;
    setBusy(true);
    try {
      await send(values);
    } finally {
      setBusy(false);
    }
  };

  return { form, values, errors, problem, busy, set, field, setProblem, showErrors, onSubmit };
};
