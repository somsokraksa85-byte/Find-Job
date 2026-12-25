import React, { useEffect, useRef, useState } from "react";
import { Loader2, Send } from "lucide-react";
import toast from "react-hot-toast";
import ChoiceChips from "@/components/common/ChoiceChips";
import Confetti from "@/components/common/Confetti";
import FormField from "@/components/common/FormField";
import Mascot from "@/components/common/Mascot";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { contacts } from "@/services/api";

const OTHER = "ផ្សេងៗ";
const TOPICS = ["គណនីរបស់ខ្ញុំ", "ដាក់ពាក្យការងារ", "ប្រកាសការងារ", "រាយការណ៍បញ្ហា", OTHER];
const MAX = 2000;

const check = ({ name, email, subject, message }) => {
  const errors = {};
  if (!name.trim()) errors.name = "សូមបញ្ចូលឈ្មោះរបស់អ្នក";
  if (!email.trim()) errors.email = "សូមបញ្ចូលអ៊ីមែលរបស់អ្នក";
  else if (!/^\S+@\S+\.\S+$/.test(email.trim())) errors.email = "អ៊ីមែលមិនត្រឹមត្រូវទេ";
  if (!subject.trim()) errors.subject = "សូមបញ្ចូលប្រធានបទ";
  if (!message.trim()) errors.message = "សូមសរសេរសាររបស់អ្នក";
  return errors;
};

const Sent = ({ email, onAgain }) => {
  const title = useRef(null);
  useEffect(() => title.current.focus(), []);
  return (
    <div className="relative min-h-[28rem] flex flex-col items-center justify-center text-center overflow-hidden">
      <Confetti />
      <Mascot mood="party" className="size-28" />
      <h2 ref={title} tabIndex={-1} className="mt-4 text-2xl md:text-3xl font-bold leading-normal! text-slate-900 outline-none">
        យើងទទួលបានសាររបស់អ្នកហើយ
      </h2>
      <p className="mt-2 text-slate-600 leading-relaxed">
        យើងនឹងទាក់ទងទៅ <b className="text-slate-900 break-all">{email}</b>
      </p>
      <Button variant="outline" className="mt-6 h-12 px-6 rounded-full font-bold" onClick={onAgain}>
        ផ្ញើសារមួយទៀត
      </Button>
    </div>
  );
};

const ContactForm = () => {
  const { user } = useAuth();
  const [typed, setTyped] = useState({}); // name and email come from the account until they are changed
  const [topic, setTopic] = useState(TOPICS[0]);
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const [sentTo, setSentTo] = useState("");
  const form = useRef(null);

  const values = { name: user?.name || "", email: user?.email || "", subject: "", message: "", ...typed };
  if (topic !== OTHER) values.subject = topic;

  const showErrors = (found) => {
    setErrors(found);
    const first = ["name", "email", "subject", "message"].find((name) => found[name]);
    setTimeout(() => form.current?.elements[first]?.focus());
  };

  const submit = async (event) => {
    event.preventDefault();
    const found = check(values);
    if (Object.keys(found).length) return showErrors(found);
    setErrors({});
    setSending(true);
    try {
      await contacts.submit(values);
      toast.dismiss(); // an earlier «could not send»
      setSentTo(values.email);
      setTyped(({ message, subject, ...kept }) => kept);
    } catch (error) {
      if (error.response?.data?.errors?.email) showErrors({ email: "អ៊ីមែលមិនត្រឹមត្រូវទេ" });
      else toast.error("ផ្ញើសារមិនបានទេ។ សូមព្យាយាមម្តងទៀត");
    } finally {
      setSending(false);
    }
  };

  const field = (name) => ({
    name,
    value: values[name],
    error: errors[name],
    onChange: (event) => {
      setTyped({ ...typed, [name]: event.target.value });
      if (errors[name]) setErrors({ ...errors, [name]: undefined });
    },
  });

  return (
    <div className="bg-white border border-slate-200 rounded-3xl p-5 md:p-8 lg:p-10">
      {sentTo ? (
        <Sent email={sentTo} onAgain={() => setSentTo("")} />
      ) : (
        <form ref={form} onSubmit={submit} noValidate className="space-y-5 md:space-y-6">
          <h2 className="text-xl md:text-3xl font-bold leading-normal! text-slate-900">ផ្ញើសារមកយើង</h2>
          <div className="space-y-2.5">
            <p className="text-sm font-medium" id="topic-label">
              អ្នកចង់សួរអំពីអ្វី?
            </p>
            <ChoiceChips label="អ្នកចង់សួរអំពីអ្វី?" options={TOPICS} value={topic} onChange={setTopic} />
          </div>
          {topic === OTHER && <FormField label="ប្រធានបទ" maxLength={255} {...field("subject")} />}
          <div className="grid sm:grid-cols-2 gap-5">
            <FormField label="ឈ្មោះ" autoComplete="name" maxLength={255} {...field("name")} />
            <FormField label="អ៊ីមែល" type="email" autoComplete="email" maxLength={255} {...field("email")} />
          </div>
          <div>
            <FormField label="សាររបស់អ្នក" type="textarea" rows={6} maxLength={MAX} placeholder="ប្រាប់យើងឱ្យបានលម្អិត ដើម្បីយើងអាចជួយបានលឿន" {...field("message")} />
            <p className={`mt-1.5 text-right text-sm tabular-nums ${values.message.length >= MAX ? "font-bold text-rose-600" : "text-slate-500"}`}>
              {values.message.length} / {MAX}
            </p>
          </div>
          <Button type="submit" disabled={sending} className="h-13 px-8 max-sm:w-full rounded-full text-base font-bold">
            {sending ? <Loader2 className="size-5 animate-spin" /> : <Send className="size-5" />}
            {sending ? "កំពុងផ្ញើ…" : "ផ្ញើសារ"}
          </Button>
        </form>
      )}
    </div>
  );
};

export default ContactForm;
