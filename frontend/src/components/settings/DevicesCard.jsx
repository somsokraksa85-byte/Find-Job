import React, { useCallback, useEffect, useState } from "react";
import { Loader2, LogOut, Monitor, Smartphone } from "lucide-react";
import toast from "react-hot-toast";
import { confirmDialog } from "@/components/common/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { errorText } from "@/hooks/useAdminList";
import { useSignOut } from "@/hooks/useSignOut";
import { timeAgo } from "@/lib/date";
import { readDevice } from "@/lib/device";
import { auth } from "@/services/api";
import { SettingsCard } from "./parts";

const SHORT = 5;

/** Every place where this account is signed in. Each one can be signed out. */
const DevicesCard = () => {
  const signOutHere = useSignOut();
  const [devices, setDevices] = useState(null);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(null);
  const [all, setAll] = useState(false);

  const load = useCallback(async () => {
    setFailed(false);
    try {
      setDevices((await auth.getDevices()).data.data);
    } catch {
      setFailed(true);
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  const run = async (id, question, work) => {
    if (!(await confirmDialog(question, { action: "ចាកចេញ" }))) return;
    setBusy(id);
    try {
      toast.success(await work());
    } catch (err) {
      toast.error(errorText(err, "មិនអាចចាកចេញបានទេ"));
    } finally {
      await load();
      setBusy(null);
    }
  };
  const signOut = ({ id }, name) =>
    run(id, `គណនីរបស់អ្នកនឹងចាកចេញពី «${name}»។`, async () => {
      await auth.signOutDevice(id);
      return `បានចាកចេញពី ${name}`;
    });
  const signOutOthers = () =>
    run("others", "គណនីរបស់អ្នកនឹងចាកចេញពីទូរសព្ទ និងកុំព្យូទ័រផ្សេងទាំងអស់។ អ្នកនៅតែប្រើនៅទីនេះបាន។", async () => {
      const { count } = (await auth.logoutOthers()).data.data;
      return `បានចាកចេញពី ${count} កន្លែង`;
    });

  const shown = all ? devices : devices?.slice(0, SHORT);
  return (
    <SettingsCard title="ឧបករណ៍ដែលបានចូល" description="បើអ្នកមិនស្គាល់ឧបករណ៍ណាមួយ សូមចាកចេញពីវា រួចប្តូរពាក្យសម្ងាត់">
      {failed && !devices && (
        <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-slate-600">
          មិនអាចទាញយកបញ្ជីឧបករណ៍បានទេ
          <Button type="button" variant="outline" size="lg" onClick={load}>
            ព្យាយាមម្តងទៀត
          </Button>
        </div>
      )}
      {!failed && !devices && <Skeleton className="h-16 rounded-xl" />}
      {devices && (
        <>
          <ul className="divide-y divide-slate-100">
            {shown.map((device) => {
              const { name, mobile } = readDevice(device.name);
              const title = name || "ឧបករណ៍មិនស្គាល់";
              const Icon = mobile ? Smartphone : Monitor;
              return (
                <li key={device.id} className="flex items-center gap-3 sm:gap-4 py-3.5 first:pt-0 last:pb-0">
                  <span
                    className={`size-11 shrink-0 grid place-items-center rounded-xl ${
                      device.current ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    <Icon className="size-5" />
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-slate-900 truncate">{title}</p>
                    <p className={`text-sm ${device.current ? "font-semibold text-emerald-700" : "text-slate-500"}`}>
                      {device.current ? "ឧបករណ៍នេះ" : `ប្រើចុងក្រោយ ${timeAgo(device.last_used_at)}`}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="lg"
                    disabled={busy !== null}
                    aria-label={`ចាកចេញពី ${title}`}
                    onClick={() => (device.current ? signOutHere() : signOut(device, title))}
                  >
                    {busy === device.id ? <Loader2 className="animate-spin" /> : <LogOut />}
                    <span className="hidden sm:inline">ចាកចេញ</span>
                  </Button>
                </li>
              );
            })}
          </ul>
          {devices.length > 1 && (
            <div className="flex flex-wrap gap-2 pt-5 border-t border-slate-100">
              {devices.length > SHORT && (
                <Button type="button" variant="ghost" size="lg" onClick={() => setAll(!all)}>
                  {all ? "បង្ហាញតិច" : `បង្ហាញទាំងអស់ (${devices.length})`}
                </Button>
              )}
              <Button
                type="button"
                variant="destructive"
                size="lg"
                disabled={busy !== null}
                onClick={signOutOthers}
                className="sm:ml-auto"
              >
                {busy === "others" ? <Loader2 className="animate-spin" /> : <LogOut />} ចាកចេញពីឧបករណ៍ផ្សេងទាំងអស់
              </Button>
            </div>
          )}
        </>
      )}
    </SettingsCard>
  );
};

export default DevicesCard;
