import React, { useState } from "react";
import toast from "react-hot-toast";
import { Check, X } from "lucide-react";
import { companies } from "@/services/api";
import { errorText } from "@/hooks/useAdminList";
import { timeAgo } from "@/lib/date";
import { confirmDialog } from "@/components/common/ConfirmDialog";
import { Button } from "@/components/ui/button";
import CompanyLogo from "@/components/companies/CompanyLogo";
import Panel from "@/components/overview/Panel";

/** New companies, approved or rejected right here */
const PendingCompanies = ({ items, onDone }) => {
  const [busy, setBusy] = useState(null);

  const decide = async (company, status) => {
    if (status === "rejected" && !(await confirmDialog(`បដិសេធ ${company.name}?`, { action: "បដិសេធ" }))) return;
    setBusy(company.id);
    try {
      await companies.updateStatus(company.id, status);
      toast.success(status === "approved" ? `បានអនុម័ត ${company.name}` : `បានបដិសេធ ${company.name}`);
      await onDone();
    } catch (err) {
      toast.error(errorText(err, "មិនអាចរក្សាទុកការផ្លាស់ប្តូរបានទេ"));
    } finally {
      setBusy(null);
    }
  };

  return (
    <Panel title="រង់ចាំការអនុម័ត" note="ក្រុមហ៊ុនថ្មីមិនបង្ហាញលើគេហទំព័រទេ រហូតដល់អ្នកអនុម័ត" to="/admin/companies">
      <ul className="divide-y divide-slate-100 -my-3">
        {items.map((company) => (
          <li key={company.id} className="flex flex-wrap items-center gap-3 py-3">
            <CompanyLogo company={company} />
            <div className="min-w-0 flex-1 basis-40">
              <p className="font-semibold text-slate-900 truncate">{company.name}</p>
              <p className="text-sm text-slate-500 truncate">
                {company.user?.email} · {timeAgo(company.created_at)}
              </p>
            </div>
            <div className="flex gap-2">
              <Button size="lg" disabled={busy === company.id} onClick={() => decide(company, "approved")}>
                <Check /> អនុម័ត
              </Button>
              <Button variant="outline" size="lg" disabled={busy === company.id} onClick={() => decide(company, "rejected")}>
                <X /> បដិសេធ
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </Panel>
  );
};

export default PendingCompanies;
