import React, { useRef, useState } from "react";
import { Trash2, Upload } from "lucide-react";
import toast from "react-hot-toast";
import FormField from "@/components/common/FormField";
import { UserAvatar } from "@/components/dashboard/AccountMenu";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { errorText } from "@/hooks/useAdminList";
import { checkImage } from "@/hooks/useManagedRows";
import { squareImage } from "@/lib/image";
import { auth } from "@/services/api";
import { SettingsCard } from "./parts";
import SubmitButton from "./SubmitButton";

const FIELDS = ["name", "phone", "headline", "about"];
const toForm = (user) => Object.fromEntries(FIELDS.map((key) => [key, user[key] || ""]));

/** Name, phone and picture of the signed-in person. `note` shows next to the picture. seeker: also what they do and who they are. */
const ProfileCard = ({ note, seeker = false, onSaved }) => {
  const { user, setUser } = useAuth();
  const file = useRef(null);
  const [form, setForm] = useState(() => toForm(user));
  const [busy, setBusy] = useState(false);
  const changed = FIELDS.some((key) => form[key] !== (user[key] || ""));

  const save = async (values, message) => {
    setBusy(true);
    try {
      const { data } = await auth.updateProfile(values);
      const next = { ...user, name: data.name, phone: data.phone, avatar: data.avatar, headline: data.headline, about: data.about };
      setUser(next);
      localStorage.setItem("user", JSON.stringify(next));
      toast.success(message);
      onSaved?.();
    } catch (err) {
      toast.error(errorText(err, "មិនអាចរក្សាទុកបានទេ"));
    } finally {
      setBusy(false);
    }
  };

  const pickPicture = async (event) => {
    const picked = event.target.files[0];
    event.target.value = "";
    if (!picked || !checkImage(picked)) return;
    let avatar;
    try {
      avatar = await squareImage(picked);
    } catch {
      toast.error("មិនអាចអានរូបភាពនេះបានទេ");
      return;
    }
    await save({ avatar }, "បានប្តូររូបភាព");
  };

  return (
    <SettingsCard title="ព័ត៌មានផ្ទាល់ខ្លួន" description={seeker ? "ក្រុមហ៊ុនឃើញព័ត៌មាននេះ ពេលអ្នកដាក់ពាក្យ" : "ឈ្មោះ និងរូបភាពរបស់អ្នកក្នុងផ្ទាំងគ្រប់គ្រង"}>
      <div className="flex flex-wrap items-center gap-4">
        <UserAvatar user={user} className="size-20 text-2xl" />
        <div>
          <div className="flex flex-wrap gap-2">
            <Button id="avatar" type="button" variant="outline" size="lg" disabled={busy} onClick={() => file.current.click()}>
              <Upload /> ប្តូររូបភាព
            </Button>
            {user.avatar && (
              <Button
                type="button"
                variant="ghost"
                size="lg"
                disabled={busy}
                onClick={() => save({ avatar: "" }, "បានលុបរូបភាព")}
              >
                <Trash2 /> លុប
              </Button>
            )}
          </div>
          {note && <p className="mt-2 text-sm text-slate-500">{note}</p>}
        </div>
        <input ref={file} type="file" accept="image/*" hidden aria-label="រូបភាពគណនី" onChange={pickPicture} />
      </div>
      <form
        className="space-y-5"
        onSubmit={(e) => {
          e.preventDefault();
          const { headline, about, ...account } = form;
          save(seeker ? form : account, "បានរក្សាទុកព័ត៌មាន");
        }}
      >
        <div className="grid sm:grid-cols-2 gap-5">
          <FormField
            label="ឈ្មោះ"
            name="name"
            required
            maxLength={255}
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <FormField
            label="លេខទូរសព្ទ"
            name="phone"
            type="tel"
            optional
            maxLength={20}
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
        </div>
        {seeker && (
          <>
            <FormField
              label="តួនាទីរបស់អ្នក"
              name="headline"
              maxLength={120}
              placeholder="ឧទាហរណ៍៖ គណនេយ្យករ មានបទពិសោធន៍ 3 ឆ្នាំ"
              value={form.headline}
              onChange={(e) => setForm({ ...form, headline: e.target.value })}
            />
            <div>
              <FormField
                label="អំពីខ្ញុំ"
                name="about"
                type="textarea"
                maxLength={1000}
                placeholder="អ្នកពូកែអ្វី? ចង់ធ្វើការងារបែបណា?"
                value={form.about}
                onChange={(e) => setForm({ ...form, about: e.target.value })}
              />
              <p className="mt-1.5 text-right text-sm text-slate-500 tabular-nums">{form.about.length} / 1000</p>
            </div>
          </>
        )}
        <FormField label="អ៊ីមែលសម្រាប់ចូល" name="login_email" value={user.email} disabled />
        <SubmitButton busy={busy} disabled={!changed}>
          រក្សាទុកព័ត៌មាន
        </SubmitButton>
      </form>
    </SettingsCard>
  );
};

export default ProfileCard;
