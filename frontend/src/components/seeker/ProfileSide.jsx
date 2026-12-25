import React from "react";
import { Link } from "react-router-dom";
import { Check, ChevronRight, CircleCheck, FileText } from "lucide-react";
import CountUp from "@/components/CountUp";
import Panel from "@/components/overview/Panel";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { goToField } from "@/lib/form";
import { PROFILE_PARTS, completeness } from "@/lib/seekerProfile";

const row = "w-full min-h-10 px-3 flex items-center gap-2.5 rounded-xl bg-amber-50 text-left text-sm font-semibold text-amber-950 hover:bg-amber-100 transition-colors cursor-pointer";

/** How complete the profile is, and what to do with it */
const ProfileSide = ({ profile }) => {
  const percent = completeness(profile);
  return (
    <div className="space-y-5 lg:sticky lg:top-24">
      <Panel title="ភាពពេញលេញ" note="Profile ពេញលេញជួយឱ្យក្រុមហ៊ុនជ្រើសរើសអ្នក">
        <div className="flex items-center gap-4">
          <span className="flex items-baseline text-4xl font-bold text-slate-900 leading-none">
            <CountUp to={percent} duration={0.8} />%
          </span>
          <Progress value={percent} aria-label="ភាពពេញលេញ" className={`h-2.5 ${percent === 100 ? "[&>*]:bg-emerald-600" : ""}`} />
        </div>
        {percent === 100 ? (
          <p className="flex items-center gap-2 mt-4 text-sm font-semibold text-emerald-700">
            <CircleCheck className="size-5 shrink-0" /> ល្អណាស់! អ្នករួចរាល់សម្រាប់ដាក់ពាក្យ
          </p>
        ) : (
          <ul className="grid grid-cols-2 lg:grid-cols-1 gap-1 mt-4">
            {PROFILE_PARTS.map(({ id, label, done, to }) => (
              <li key={id}>
                {done(profile) ? (
                  <span className="min-h-10 px-3 flex items-center gap-2.5 text-sm text-slate-500">
                    <Check className="size-4 shrink-0 text-emerald-600" aria-label="រួចរាល់" /> {label}
                  </span>
                ) : to ? (
                  <Link to={to} className={row}>
                    <span className="flex-1">{label}</span> <ChevronRight className="size-4 text-amber-700" />
                  </Link>
                ) : (
                  <button type="button" className={row} onClick={() => goToField(id)}>
                    <span className="flex-1">{label}</span> <ChevronRight className="size-4 text-amber-700" />
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </Panel>
      <Panel title="បង្កើត CV ពី Profile" note="យើងរៀបចំ CV ស្អាតពីព័ត៌មាននេះ ហើយអ្នករក្សាទុកជា PDF">
        <Button asChild size="xl" className="w-full">
          <Link to="/seeker/resume?make=1">
            <FileText /> បង្កើត CV
          </Link>
        </Button>
      </Panel>
    </div>
  );
};

export default ProfileSide;
