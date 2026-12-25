import React, { useCallback, useEffect, useState } from "react";
import { CircleCheck, RefreshCw, TriangleAlert } from "lucide-react";
import ErrorState from "@/components/common/ErrorState";
import ListSkeleton from "@/components/common/ListSkeleton";
import { Button } from "@/components/ui/button";
import { settings } from "@/services/api";
import { SettingsCard } from "@/components/settings/parts";

const size = (bytes) => (bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.ceil(bytes / 1024)} KB`);

const checks = (info) => [
  {
    ok: !info.sample_password,
    label: "ពាក្យសម្ងាត់របស់អ្នក",
    good: "មិនមែនជាពាក្យសម្ងាត់គំរូ",
    bad: "អ្នកនៅតែប្រើពាក្យសម្ងាត់គំរូ។ សូមប្តូរវាក្នុងផ្ទាំង «គណនីរបស់ខ្ញុំ»",
  },
  {
    ok: info.sends_email,
    label: "ការផ្ញើអ៊ីមែល",
    good: "អ៊ីមែលត្រូវបានផ្ញើចេញ",
    bad: "អ៊ីមែលមិនត្រូវបានផ្ញើទេ (ឧ. ភ្លេចពាក្យសម្ងាត់)។ ត្រូវកំណត់ MAIL ក្នុងឯកសារ .env",
  },
  {
    ok: info.opcache,
    label: "ល្បឿន API (OPcache)",
    good: "កំពុងដំណើរការ",
    bad: "មិនទាន់បើក។ សូមបិទ ហើយបើក php artisan serve ម្តងទៀត",
  },
  {
    ok: !info.debug,
    label: "របៀបអ្នកអភិវឌ្ឍន៍ (Debug)",
    good: "បានបិទ",
    bad: "កំពុងបើក។ មិនអីទេលើកុំព្យូទ័ររបស់អ្នក តែត្រូវបិទមុនពេលដាក់លើអ៊ីនធឺណិត",
  },
];

const SystemTab = () => {
  const [info, setInfo] = useState(null);
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setError(false);
    setBusy(true);
    try {
      setInfo((await settings.getSystem()).data.data);
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (error) return <ErrorState message="មិនអាចទាញយកព័ត៌មានប្រព័ន្ធបានទេ" onRetry={load} />;
  if (!info) return <ListSkeleton />;

  const facts = [
    ["មូលដ្ឋានទិន្នន័យ", `${info.database.driver === "pgsql" ? "PostgreSQL" : info.database.driver} ${info.database.version}`],
    ["ទំហំទិន្នន័យ", info.database.size === null ? "—" : size(info.database.size)],
    ["រូបភាព និងឯកសារ", `${info.files.count} (${size(info.files.size)})`],
    ["PHP", info.php],
    ["Laravel", info.laravel],
  ];

  return (
    <>
      <SettingsCard
        title="ពិនិត្យមុនដាក់លើអ៊ីនធឺណិត"
        description="អ្វីដែលត្រូវកែ មុនពេលអ្នកប្រើពិតប្រាកដ"
        aside={
          <Button type="button" variant="outline" size="icon-lg" disabled={busy} onClick={load} aria-label="ពិនិត្យម្តងទៀត">
            <RefreshCw className={busy ? "animate-spin" : ""} />
          </Button>
        }
      >
        <ul className="space-y-4">
          {checks(info).map(({ ok, label, good, bad }) => (
            <li key={label} className="flex items-start gap-3">
              {ok ? (
                <CircleCheck className="size-5 mt-0.5 shrink-0 text-emerald-600" aria-label="ល្អ" />
              ) : (
                <TriangleAlert className="size-5 mt-0.5 shrink-0 text-amber-600" aria-label="ត្រូវកែ" />
              )}
              <div>
                <p className="font-semibold text-slate-900">{label}</p>
                <p className="text-sm text-slate-600 mt-0.5">{ok ? good : bad}</p>
              </div>
            </li>
          ))}
        </ul>
      </SettingsCard>

      <SettingsCard title="ព័ត៌មានប្រព័ន្ធ">
        <dl className="divide-y divide-slate-100 -my-3">
          {facts.map(([label, value]) => (
            <div key={label} className="flex items-center justify-between gap-4 py-3 text-sm">
              <dt className="text-slate-500">{label}</dt>
              <dd className="font-semibold text-slate-900 text-right break-words min-w-0">{value}</dd>
            </div>
          ))}
        </dl>
      </SettingsCard>
    </>
  );
};

export default SystemTab;
