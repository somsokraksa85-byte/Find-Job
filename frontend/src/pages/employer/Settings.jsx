import React from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Bell, Building2, Eye, ShieldCheck, UserCircle } from "lucide-react";
import PageHeader from "@/components/common/PageHeader";
import AccountHero, { LIGHT_BUTTON } from "@/components/settings/AccountHero";
import NotificationsTab from "@/components/settings/NotificationsTab";
import DevicesCard from "@/components/settings/DevicesCard";
import PasswordCard from "@/components/settings/PasswordCard";
import ProfileCard from "@/components/settings/ProfileCard";
import SettingsNav from "@/components/settings/SettingsNav";
import StatusBadge from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { COMPANY_STATUS } from "@/lib/status";

const TABS = [
  { id: "account", label: "គណនីរបស់ខ្ញុំ", icon: UserCircle },
  { id: "notifications", label: "ការជូនដំណឹង", icon: Bell },
  { id: "security", label: "សុវត្ថិភាព", icon: ShieldCheck },
];

const KINDS = [
  { type: "application", label: "ពាក្យសុំការងារ", description: "ពេលមានអ្នកដាក់ពាក្យ ឬដកពាក្យសុំ" },
  { type: "message", label: "សារ", description: "ពេលបេក្ខជនផ្ញើសារមកអ្នក" },
  { type: "interview", label: "ការសម្ភាសន៍", description: "ពេលការណាត់សម្ភាសន៍ត្រូវបានបង្កើត" },
  { type: "review", label: "ការវាយតម្លៃ", description: "ពេលមានអ្នកវាយតម្លៃក្រុមហ៊ុនរបស់អ្នក" },
];

const EmployerSettings = () => {
  const { user } = useAuth();
  const { company } = user;
  const [params, setParams] = useSearchParams();
  const tab = TABS.find(({ id }) => id === params.get("tab")) || TABS[0];

  return (
    <div className="max-w-5xl">
      <PageHeader title="ការកំណត់" description="គ្រប់គ្រងគណនី ការជូនដំណឹង និងសុវត្ថិភាពរបស់អ្នក" />
      <AccountHero
        user={user}
        line={
          company && (
            <>
              <span className="truncate">{company.name}</span>
              <StatusBadge map={COMPANY_STATUS} status={company.status} />
            </>
          )
        }
      >
        <Button asChild className={LIGHT_BUTTON}>
          <Link to="/employer/company">
            <Building2 /> ព័ត៌មានក្រុមហ៊ុន
          </Link>
        </Button>
        {company?.status === "approved" && (
          <Button asChild className={LIGHT_BUTTON}>
            <Link to={`/companies/${company.id}`}>
              <Eye /> ទំព័រសាធារណៈ
            </Link>
          </Button>
        )}
      </AccountHero>

      <div className="lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-8 lg:items-start">
        <SettingsNav tabs={TABS} openId={tab.id} onOpen={(id) => setParams({ tab: id }, { replace: true })} />
        <div className="min-w-0 space-y-5">
          {tab.id === "account" && (
            <ProfileCard
              note={!user.avatar && user.company?.logo_url ? "ឥឡូវនេះប្រើឡូហ្គោក្រុមហ៊ុន ព្រោះអ្នកមិនទាន់មានរូបភាព" : undefined}
            />
          )}
          {tab.id === "notifications" && <NotificationsTab kinds={KINDS} />}
          {tab.id === "security" && (
            <>
              <PasswordCard />
              <DevicesCard />
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default EmployerSettings;
