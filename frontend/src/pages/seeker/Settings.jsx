import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  Bookmark,
  Building2,
  ChevronRight,
  Eye,
  EyeOff,
  FileText,
  Info,
  Loader2,
  Lock,
  LogOut,
  MessageSquare,
  PhoneCall,
  ScrollText,
  UserCircle,
} from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";
import { useSignOut } from "@/hooks/useSignOut";
import { auth } from "../../services/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const emptyPassword = {
  current_password: "",
  new_password: "",
  new_password_confirmation: "",
};

const groups = [
  {
    title: "គណនីរបស់ខ្ញុំ",
    items: [
      { to: "/seeker/profile", label: "កែប្រែព័ត៌មានផ្ទាល់ខ្លួន", icon: UserCircle },
      { to: "/seeker/resume", label: "ប្រវត្តិរូបសង្ខេប (CV)", icon: ScrollText },
    ],
  },
  {
    title: "ការងាររបស់ខ្ញុំ",
    items: [
      { to: "/seeker/applications", label: "ការងារដែលបានដាក់ពាក្យ", icon: FileText },
      { to: "/seeker/saved-jobs", label: "ការងារដែលបានរក្សាទុក", icon: Bookmark },
      { to: "/seeker/messages", label: "សារជាមួយនិយោជក", icon: MessageSquare },
    ],
  },
  {
    title: "អំពី Orkas",
    items: [
      { to: "/companies", label: "ក្រុមហ៊ុនទាំងអស់", icon: Building2 },
      { to: "/about", label: "អំពីយើង", icon: Info },
      { to: "/contact", label: "ទំនាក់ទំនងយើង", icon: PhoneCall },
    ],
  },
];

const PasswordInput = ({ id, label, value, onChange, autoComplete, hint }) => {
  const [visible, setVisible] = useState(false);
  return (
    <div>
      <Label htmlFor={id} className="mb-2">
        {label}
      </Label>
      <div className="relative">
        <Input
          id={id}
          type={visible ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={autoComplete}
          placeholder={hint}
          required
          className="h-11 pl-4 pr-12"
        />
        <button
          type="button"
          onClick={() => setVisible(!visible)}
          aria-label={visible ? "លាក់ពាក្យសម្ងាត់" : "បង្ហាញពាក្យសម្ងាត់"}
          className="absolute inset-y-0 right-0 px-4 text-slate-400 hover:text-slate-600"
        >
          {visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
};

const SeekerSettings = () => {
  const { user } = useAuth();
  const signOut = useSignOut();
  const [form, setForm] = useState(emptyPassword);
  const [saving, setSaving] = useState(false);
  const setField = (key) => (value) => setForm((prev) => ({ ...prev, [key]: value }));

  const handlePassword = async (e) => {
    e.preventDefault();
    if (form.new_password.length < 8) {
      toast.error("ពាក្យសម្ងាត់ថ្មីត្រូវមានយ៉ាងហោចណាស់ ៨ តួអក្សរ");
      return;
    }
    if (form.new_password !== form.new_password_confirmation) {
      toast.error("ពាក្យសម្ងាត់ថ្មីមិនត្រូវគ្នាទេ");
      return;
    }
    setSaving(true);
    try {
      await auth.changePassword(form);
      toast.success("បានផ្លាស់ប្តូរពាក្យសម្ងាត់ដោយជោគជ័យ!");
      setForm(emptyPassword);
    } catch (err) {
      toast.error(err.response?.data?.message || "បរាជ័យក្នុងការផ្លាស់ប្តូរពាក្យសម្ងាត់");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto">
      <h1 className="text-2xl font-black text-slate-900 mb-5">គណនី និងការកំណត់</h1>

      <div className="grid md:grid-cols-2 gap-5 items-start">
        <div className="space-y-5">
          <Link
            to="/seeker/profile"
            className="flex items-center gap-4 p-4 bg-white border border-slate-200 rounded-2xl"
          >
            <span className="w-14 h-14 rounded-full bg-blue-600 text-white text-xl font-bold flex items-center justify-center overflow-hidden shrink-0">
              {user?.avatar ? (
                <img src={user.avatar} alt="" className="w-full h-full object-cover" />
              ) : (
                user?.name?.charAt(0) || "U"
              )}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-bold text-slate-900 truncate">{user?.name}</span>
              <span className="block text-sm text-slate-500 truncate">{user?.email}</span>
            </span>
            <ChevronRight className="w-5 h-5 text-slate-400 shrink-0" />
          </Link>

          {groups.map((group) => (
            <section key={group.title}>
              <h2 className="text-sm font-bold text-slate-500 mb-2 px-1">{group.title}</h2>
              <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100 overflow-hidden">
                {group.items.map(({ to, label, icon: Icon }) => (
                  <Link
                    key={to}
                    to={to}
                    className="flex items-center gap-3 px-4 py-3.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 active:bg-slate-100"
                  >
                    <Icon className="w-5 h-5 text-blue-600 shrink-0" />
                    <span className="flex-1">{label}</span>
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>

        <div className="space-y-5">
          <section className="bg-white border border-slate-200 rounded-2xl p-5">
            <h2 className="font-bold text-slate-900 flex items-center gap-2 mb-4">
              <Lock className="w-5 h-5 text-blue-600" />
              ផ្លាស់ប្តូរពាក្យសម្ងាត់
            </h2>
            <form onSubmit={handlePassword} className="space-y-4">
              <input
                type="text"
                value={user?.email || ""}
                autoComplete="username"
                className="hidden"
                readOnly
              />
              <PasswordInput
                id="current-password"
                label="ពាក្យសម្ងាត់បច្ចុប្បន្ន"
                value={form.current_password}
                onChange={setField("current_password")}
                autoComplete="current-password"
              />
              <PasswordInput
                id="new-password"
                label="ពាក្យសម្ងាត់ថ្មី"
                hint="យ៉ាងហោចណាស់ ៨ តួអក្សរ"
                value={form.new_password}
                onChange={setField("new_password")}
                autoComplete="new-password"
              />
              <PasswordInput
                id="confirm-password"
                label="បញ្ជាក់ពាក្យសម្ងាត់ថ្មី"
                value={form.new_password_confirmation}
                onChange={setField("new_password_confirmation")}
                autoComplete="new-password"
              />
              <Button type="submit" size="xl" disabled={saving} className="w-full">
                {saving && <Loader2 className="animate-spin" />}
                រក្សាទុកពាក្យសម្ងាត់
              </Button>
            </form>
          </section>

          <button
            type="button"
            onClick={signOut}
            className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-white border border-rose-200 text-rose-600 text-sm font-bold hover:bg-rose-50"
          >
            <LogOut className="w-4 h-4" />
            ចាកចេញពីគណនី
          </button>
        </div>
      </div>
    </div>
  );
};

export default SeekerSettings;
