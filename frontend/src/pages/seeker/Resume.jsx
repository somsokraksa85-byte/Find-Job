import React, { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { Sparkles } from "lucide-react";
import { confirmDialog } from "@/components/common/ConfirmDialog";
import ErrorState from "@/components/common/ErrorState";
import ListSkeleton from "@/components/common/ListSkeleton";
import Mascot from "@/components/common/Mascot";
import PageHeader from "@/components/common/PageHeader";
import CvCard from "@/components/seeker/CvCard";
import CvMaker from "@/components/seeker/CvMaker";
import CvUpload from "@/components/seeker/CvUpload";
import { Button } from "@/components/ui/button";
import { errorText } from "@/hooks/useAdminList";
import { resumes } from "@/services/api";

const SeekerResume = () => {
  const [params, setParams] = useSearchParams();
  const [list, setList] = useState(null);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const found = (await resumes.getAll()).data.data;
      setList(found.sort((a, b) => Number(b.is_default) - Number(a.is_default)));
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  if (failed && !list) return <ErrorState message="មិនអាចទាញយក CV បានទេ" onRetry={load} />;
  if (!list) return <ListSkeleton />;

  const run = async (request, message) => {
    setBusy(true);
    try {
      await request();
      await load();
      if (message) toast.success(message);
      return true;
    } catch (err) {
      toast.error(errorText(err, "មិនអាចធ្វើបានទេ សូមព្យាយាមម្តងទៀត"));
      return false;
    } finally {
      setBusy(false);
    }
  };
  const actions = {
    rename: (cv, title) => run(() => resumes.update(cv.id, { title }), "បានប្តូរឈ្មោះ"),
    setDefault: (cv) => run(() => resumes.setDefault(cv.id), "បានដាក់ជា CV មេ"),
    download: (cv) =>
      run(async () => {
        const link = document.createElement("a");
        link.href = URL.createObjectURL((await resumes.download(cv.id)).data);
        link.download = `${cv.title}.${cv.file.split(".").pop()}`;
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 1000);
      }),
    remove: async (cv) => {
      const used = cv.applications_count ? ` ក្រុមហ៊ុនក្នុងពាក្យសុំ ${cv.applications_count} នឹងលែងអាចមើលវាបាន។` : "";
      if (await confirmDialog(`តើអ្នកចង់លុប "${cv.title}" មែនទេ?${used}`, { action: "លុប" })) run(() => resumes.delete(cv.id), "បានលុប CV");
    },
  };
  const making = params.has("make");
  const make = (open) => setParams(open ? { make: "1" } : {}, { replace: !open });

  return (
    <div className="max-w-6xl mx-auto">
      <PageHeader title="ប្រវត្តិរូបសង្ខេប (CV)" description="CV មេត្រូវបានជ្រើសរើសជាមុន ពេលអ្នកដាក់ពាក្យ" />

      <section className="flex flex-col sm:flex-row sm:items-center gap-5 p-5 md:p-7 mb-5 rounded-3xl bg-[#1b1340] text-white">
        <Mascot className="hidden sm:block size-24 shrink-0 p-3 rounded-full bg-white" />
        <div className="flex-1">
          <h2 className="text-xl font-bold">មិនទាន់មាន CV ស្អាត?</h2>
          <p className="mt-1.5 text-white/80 leading-relaxed">យើងបង្កើត CV ពី Profile របស់អ្នក។ ជ្រើសរើសពណ៌ ហើយរក្សាទុកជា PDF។</p>
        </div>
        <Button className="h-12 px-6 rounded-xl bg-[#ffc629] text-[#1b1340] font-bold hover:bg-[#ffd45c]" onClick={() => make(true)}>
          <Sparkles /> បង្កើត CV
        </Button>
      </section>

      <CvUpload onSaved={load} />
      {list.length > 0 && (
        <div className="grid md:grid-cols-2 gap-4 mt-5">
          {list.map((cv) => (
            <CvCard key={cv.id} cv={cv} busy={busy} actions={actions} />
          ))}
        </div>
      )}
      <CvMaker open={making} onClose={() => make(false)} />
    </div>
  );
};

export default SeekerResume;
