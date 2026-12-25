import React, { useCallback, useEffect, useRef, useState } from "react";
import { Info } from "lucide-react";
import toast from "react-hot-toast";
import ErrorState from "@/components/common/ErrorState";
import { SettingsCard } from "@/components/settings/parts";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { errorText } from "@/hooks/useAdminList";
import { notificationStyle } from "@/lib/notifications";
import { auth } from "@/services/api";

/** Which notifications this person wants. Every switch is saved at once. kinds: [{ type, label, description }] */
const NotificationsTab = ({ kinds }) => {
  const [on, setOn] = useState(null);
  const [failed, setFailed] = useState(false);
  // One save after the other, so fast clicks cannot overwrite each other
  const queue = useRef(Promise.resolve());

  const load = useCallback(async () => {
    setFailed(false);
    try {
      setOn((await auth.getNotifications()).data.data);
    } catch {
      setFailed(true);
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  const change = (values) => {
    setOn((prev) => ({ ...prev, ...values }));
    queue.current = queue.current.then(async () => {
      try {
        await auth.updateNotifications(values);
        toast.success("បានរក្សាទុក", { id: "notifications" });
      } catch (err) {
        toast.error(errorText(err, "មិនអាចរក្សាទុកបានទេ"), { id: "notifications" });
        await load();
      }
    });
  };

  if (failed) return <ErrorState message="មិនអាចទាញយកការកំណត់បានទេ" onRetry={load} />;
  if (!on) return <Skeleton className="h-96 rounded-2xl" />;

  const allOn = kinds.every(({ type }) => on[type]);
  return (
    <SettingsCard
      title="ការជូនដំណឹង"
      description="ជ្រើសរើសអ្វីដែលអ្នកចង់ដឹងភ្លាមៗ។ រក្សាទុកដោយស្វ័យប្រវត្តិ"
      aside={
        <Label className="shrink-0 h-8 gap-2.5 font-semibold text-slate-600 cursor-pointer">
          ទាំងអស់
          <Switch
            checked={allOn}
            onCheckedChange={(value) => change(Object.fromEntries(kinds.map(({ type }) => [type, value])))}
            className="data-checked:bg-emerald-600"
          />
        </Label>
      }
    >
      <div className="grid sm:grid-cols-2 gap-3">
        {kinds.map(({ type, label, description }) => {
          const { icon: Icon, className } = notificationStyle(type);
          return (
            <Label
              key={type}
              className={`flex items-start gap-3.5 p-4 rounded-2xl border transition-colors cursor-pointer ${
                on[type] ? "border-blue-200 bg-blue-50/50" : "border-slate-200 hover:bg-slate-50"
              }`}
            >
              <span className={`size-11 shrink-0 grid place-items-center rounded-xl ${on[type] ? className : "bg-slate-100 text-slate-400"}`}>
                <Icon className="size-5" />
              </span>
              <span className="flex-1 min-w-0">
                <span className="block text-base font-semibold text-slate-900">{label}</span>
                <span className="block mt-1 text-sm font-normal leading-relaxed text-slate-500">{description}</span>
              </span>
              <Switch
                aria-label={label}
                checked={on[type]}
                onCheckedChange={(value) => change({ [type]: value })}
                className="mt-1 data-checked:bg-emerald-600"
              />
            </Label>
          );
        })}
      </div>
      <p className="flex gap-2.5 text-sm leading-relaxed text-slate-600">
        <Info className="size-5 shrink-0 text-slate-400" />
        ពេលបិទ អ្នកនឹងមិនឃើញផ្ទាំងលោត និងកណ្តឹងទេ ប៉ុន្តែព័ត៌មានថ្មីៗនៅតែមកដល់ក្នុងទំព័ររបស់វា។
      </p>
    </SettingsCard>
  );
};

export default NotificationsTab;
