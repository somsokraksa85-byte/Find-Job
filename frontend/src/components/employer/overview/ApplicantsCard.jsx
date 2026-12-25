import React, { useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { MessageSquare } from "lucide-react";
import { applications } from "@/services/api";
import StatusSelect from "@/components/common/StatusSelect";
import Panel from "@/components/overview/Panel";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { timeAgo } from "@/lib/date";
import { APPLICATION_STATUS } from "@/lib/status";

/** The newest people who applied. The status can be changed right here. */
const ApplicantsCard = ({ items, onChanged, className }) => {
  const [saving, setSaving] = useState(null);

  const changeStatus = async (id, status) => {
    setSaving(id);
    try {
      await applications.updateStatus(id, status);
      toast.success(`បានប្តូរទៅ «${APPLICATION_STATUS[status].label}» ហើយបានជូនដំណឹងបេក្ខជន`);
      await onChanged();
    } catch (err) {
      toast.error(err.response?.data?.message || "មិនអាចប្តូរស្ថានភាពបានទេ");
    } finally {
      setSaving(null);
    }
  };

  return (
    <Panel className={className} title="បេក្ខជនថ្មីៗ" to="/employer/applications">
      {items.length === 0 ? (
        <p className="py-10 text-center text-sm text-slate-500">មិនទាន់មានអ្នកដាក់ពាក្យទេ</p>
      ) : (
        <ul className="divide-y divide-slate-100 -my-3">
          {items.map((app) => (
            <li key={app.id} className="flex flex-wrap items-center gap-x-3 gap-y-2 py-3">
              <Avatar className="size-10">
                <AvatarImage src={app.user?.avatar || undefined} alt="" />
                <AvatarFallback className="bg-blue-100 text-blue-700 font-bold">{app.user?.name?.charAt(0)}</AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1 basis-40">
                <p className="font-semibold text-slate-900 truncate">{app.user?.name}</p>
                <p className="text-sm text-slate-500 truncate">
                  {app.job?.title} · {timeAgo(app.applied_at)}
                </p>
              </div>
              <div className="flex items-center gap-2 max-sm:w-full max-sm:pl-13">
                <StatusSelect
                  map={APPLICATION_STATUS}
                  label={`ស្ថានភាពរបស់ ${app.user?.name}`}
                  value={app.status}
                  disabled={saving === app.id}
                  onChange={(status) => changeStatus(app.id, status)}
                  className="w-40 max-sm:flex-1"
                />
                <Button asChild variant="secondary" className="size-10">
                  <Link
                    to={`/employer/messages?to=${app.user_id}`}
                    state={{ name: app.user?.name, logo: app.user?.avatar }}
                    aria-label={`ផ្ញើសារទៅ ${app.user?.name}`}
                    title="ផ្ញើសារ"
                  >
                    <MessageSquare />
                  </Link>
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
};

export default ApplicantsCard;
