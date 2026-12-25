import React, { useState } from "react";
import { Briefcase, GraduationCap } from "lucide-react";
import ErrorState from "@/components/common/ErrorState";
import ListSkeleton from "@/components/common/ListSkeleton";
import PageHeader from "@/components/common/PageHeader";
import HistoryCard from "@/components/seeker/HistoryCard";
import HistoryDialog from "@/components/seeker/HistoryDialog";
import ProfileSide from "@/components/seeker/ProfileSide";
import SkillsCard from "@/components/seeker/SkillsCard";
import ProfileCard from "@/components/settings/ProfileCard";
import { useSeekerProfile } from "@/hooks/useSeekerProfile";

const SeekerProfile = () => {
  const { profile, failed, reload } = useSeekerProfile();
  // { kind, item } while a job or a school is written
  const [editing, setEditing] = useState(null);

  if (failed && !profile) return <ErrorState message="មិនអាចទាញយកព័ត៌មានបានទេ" onRetry={reload} />;
  if (!profile) return <ListSkeleton />;

  const history = (kind, icon) => (
    <HistoryCard kind={kind} icon={icon} items={profile[kind]} onChanged={reload} onEdit={(item) => setEditing({ kind, item })} />
  );
  return (
    <div className="max-w-6xl mx-auto">
      <PageHeader title="Profile របស់ខ្ញុំ" description="ក្រុមហ៊ុនអានទំព័រនេះ ពេលអ្នកដាក់ពាក្យសុំការងារ" />
      <div className="grid lg:grid-cols-[minmax(0,1fr)_320px] gap-5 items-start">
        <div className="min-w-0 space-y-5">
          <ProfileCard seeker onSaved={reload} />
          {history("experiences", Briefcase)}
          {history("educations", GraduationCap)}
          <SkillsCard items={profile.skills} onChanged={reload} />
        </div>
        <ProfileSide profile={profile} />
      </div>
      <HistoryDialog open={editing} onClose={() => setEditing(null)} onSaved={reload} />
    </div>
  );
};

export default SeekerProfile;
