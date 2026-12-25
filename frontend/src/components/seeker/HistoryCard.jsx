import React from "react";
import toast from "react-hot-toast";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { confirmDialog } from "@/components/common/ConfirmDialog";
import { SettingsCard } from "@/components/settings/parts";
import { Button } from "@/components/ui/button";
import { period } from "@/lib/seekerProfile";
import { KINDS } from "./HistoryDialog";

/** Work or school as a time line. onEdit(item) opens the form, without an item for a new one. */
const HistoryCard = ({ kind, icon: Icon, items, onEdit, onChanged }) => {
  const { api, title, empty, head } = KINDS[kind];
  const remove = async (item) => {
    if (!(await confirmDialog(`តើអ្នកចង់លុប "${head(item)[0]}" មែនទេ?`, { action: "លុប" }))) return;
    try {
      await api.delete(item.id);
      await onChanged();
      toast.success("បានលុប");
    } catch {
      toast.error("មិនអាចលុបបានទេ");
    }
  };

  return (
    <SettingsCard
      title={title}
      aside={
        <Button id={kind} type="button" variant="secondary" className="h-10 px-4 rounded-xl" onClick={() => onEdit()}>
          <Plus /> បន្ថែម
        </Button>
      }
    >
      {items.length === 0 ? (
        <p className="text-sm text-slate-500">{empty}</p>
      ) : (
        <ol className="space-y-6">
          {items.map((item, index) => {
            const [name, place] = head(item);
            return (
              <li key={item.id} className="relative flex gap-4">
                {index < items.length - 1 && <span aria-hidden="true" className="absolute left-5 top-12 -bottom-4 w-px bg-slate-200" />}
                <span className="size-10 shrink-0 grid place-items-center rounded-xl bg-blue-50 text-blue-700">
                  <Icon className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-slate-900 break-words">{name}</p>
                  <p className="text-sm text-slate-700 break-words">{place}</p>
                  <p className="mt-0.5 text-sm text-slate-500">{period(item)}</p>
                  {item.description && <p className="mt-2 text-sm leading-relaxed text-slate-600 whitespace-pre-line break-words">{item.description}</p>}
                </div>
                <div className="flex shrink-0">
                  <Button type="button" variant="ghost" className="size-10 rounded-xl" aria-label={`កែប្រែ ${name}`} onClick={() => onEdit(item)}>
                    <Pencil />
                  </Button>
                  <Button type="button" variant="ghost" className="size-10 rounded-xl text-rose-600 hover:bg-rose-50 hover:text-rose-700" aria-label={`លុប ${name}`} onClick={() => remove(item)}>
                    <Trash2 />
                  </Button>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </SettingsCard>
  );
};

export default HistoryCard;
