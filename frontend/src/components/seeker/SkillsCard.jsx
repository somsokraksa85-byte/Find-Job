import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { X } from "lucide-react";
import Segments from "@/components/common/Segments";
import SkillPicker from "@/components/common/SkillPicker";
import { SettingsCard } from "@/components/settings/parts";
import { Button } from "@/components/ui/button";
import { errorText } from "@/hooks/useAdminList";
import { SKILL_LEVELS } from "@/lib/seekerProfile";
import { skills as skillsApi } from "@/services/api";

/** Skills with a level. Every change is saved at once. */
const SkillsCard = ({ items, onChanged }) => {
  const [all, setAll] = useState([]);
  useEffect(() => {
    skillsApi
      .getAll()
      .then((res) => setAll(res.data.data))
      .catch(() => {});
  }, []);

  const run = async (request) => {
    try {
      await request();
      await onChanged();
    } catch (err) {
      toast.error(errorText(err, "មិនអាចរក្សាទុកបានទេ"));
    }
  };
  const add = (name, level = "intermediate") => run(() => skillsApi.addToProfile({ name, level }));
  const remove = (id) => run(() => skillsApi.removeFromProfile(id));

  const ids = items.map((skill) => skill.id);
  const change = (next) => {
    const added = all.find((skill) => next.includes(skill.id) && !ids.includes(skill.id));
    const removed = ids.find((id) => !next.includes(id));
    if (added) add(added.name);
    else if (removed) remove(removed);
  };

  return (
    <SettingsCard title="ជំនាញ" description="រក្សាទុកដោយស្វ័យប្រវត្តិ">
      {items.length > 0 && (
        <ul className="divide-y divide-slate-100 -mt-2">
          {items.map((skill) => (
            <li key={skill.id} className="flex flex-wrap items-center gap-x-3 gap-y-2 py-2.5">
              <span className="flex-1 min-w-32 font-semibold text-slate-900 break-words">{skill.name}</span>
              <Segments label={`កម្រិត ${skill.name}`} options={SKILL_LEVELS} value={skill.pivot?.level} onChange={(level) => add(skill.name, level)} />
              <Button type="button" variant="ghost" className="size-10 rounded-xl text-slate-500" aria-label={`ដក ${skill.name}`} onClick={() => remove(skill.id)}>
                <X />
              </Button>
            </li>
          ))}
        </ul>
      )}
      <SkillPicker skills={all} value={ids} onChange={change} onCreate={(name) => add(name)} showChosen={false} />
    </SettingsCard>
  );
};

export default SkillsCard;
