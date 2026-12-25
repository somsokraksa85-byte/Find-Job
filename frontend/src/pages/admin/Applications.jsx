import React, { useState } from "react";
import { FileText, Trash2 } from "lucide-react";
import { adminApplications } from "../../services/api";
import { useQueryText } from "../../hooks/useQueryText";
import { useAdminList } from "../../hooks/useAdminList";
import { confirmDialog } from "../../components/common/ConfirmDialog";
import EmptyState from "../../components/common/EmptyState";
import ErrorState from "../../components/common/ErrorState";
import FilterChips from "../../components/common/FilterChips";
import ListSkeleton from "../../components/common/ListSkeleton";
import PageHeader from "../../components/common/PageHeader";
import SearchInput from "../../components/common/SearchInput";
import StatusSelect from "../../components/common/StatusSelect";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { APPLICATION_STATUS } from "@/lib/status";

const AdminApplications = () => {
  const { list, error, reload, act } = useAdminList(async () => (await adminApplications.getAll()).data?.data);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useQueryText();

  if (error) return <ErrorState message="មិនអាចទាញយកពាក្យសុំបានទេ" onRetry={reload} />;
  if (!list) return <ListSkeleton />;

  const term = search.trim().toLowerCase();
  const visible = list.filter(
    (app) =>
      (filter === "all" || app.status === filter) &&
      `${app.user?.name} ${app.user?.email} ${app.job?.title} ${app.job?.company?.name}`.toLowerCase().includes(term),
  );

  const handleDelete = async (app) => {
    const question = `តើអ្នកចង់លុបពាក្យសុំរបស់ "${app.user?.name}" សម្រាប់ "${app.job?.title}" មែនទេ?`;
    if (!(await confirmDialog(question, { action: "លុប" }))) return;
    act(() => adminApplications.delete(app.id), app.id, null, "បានលុបពាក្យសុំ");
  };

  return (
    <div>
      <PageHeader title="ពាក្យសុំការងារ" description="ពាក្យសុំទាំងអស់ គ្រប់ក្រុមហ៊ុន" />
      <SearchInput value={search} onChange={setSearch} placeholder="ស្វែងរកបេក្ខជន ការងារ ឬក្រុមហ៊ុន" />
      <FilterChips
        value={filter}
        onChange={setFilter}
        options={[
          { value: "all", label: "ទាំងអស់", count: list.length },
          ...Object.entries(APPLICATION_STATUS).map(([value, { label }]) => ({
            value,
            label,
            count: list.filter((app) => app.status === value).length,
          })),
        ]}
      />

      {visible.length === 0 ? (
        <EmptyState
          mood={list.length ? "search" : "sleepy"}
          title="មិនមានពាក្យសុំ"
          description="ពាក្យសុំដែលបេក្ខជនផ្ញើនឹងបង្ហាញនៅទីនេះ"
        />
      ) : (
        <ul className="mt-5 bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100">
          {visible.map((app) => (
            <li key={app.id} className="flex flex-col lg:flex-row lg:items-center gap-4 px-5 py-4">
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <Avatar className="size-11">
                  <AvatarImage src={app.user?.avatar || undefined} alt="" />
                  <AvatarFallback className="bg-blue-100 text-blue-700 font-bold">
                    {app.user?.name?.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="font-semibold text-slate-900 truncate">{app.user?.name}</p>
                  <p className="text-sm text-slate-500 truncate">{app.user?.email}</p>
                </div>
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-medium text-slate-900 truncate">{app.job?.title}</p>
                <p className="text-sm text-slate-500 truncate">
                  {app.job?.company?.name} · {new Date(app.applied_at).toLocaleDateString("km-KH")}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <StatusSelect
                  map={APPLICATION_STATUS}
                  value={app.status}
                  onChange={(status) =>
                    act(
                      () => adminApplications.updateStatus(app.id, status),
                      app.id,
                      { status },
                      "បានប្តូរស្ថានភាព ហើយបានជូនដំណឹងបេក្ខជន",
                    )
                  }
                />
                {app.resume?.file_url && (
                  <Button asChild variant="outline" className="h-10 px-3">
                    <a href={app.resume.file_url} target="_blank" rel="noopener noreferrer">
                      <FileText /> CV
                    </a>
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="icon-lg"
                  aria-label="លុប"
                  className="ml-auto text-slate-500 hover:text-rose-600"
                  onClick={() => handleDelete(app)}
                >
                  <Trash2 />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default AdminApplications;
