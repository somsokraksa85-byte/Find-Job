import React, { useState } from "react";
import { Archive, CheckCheck, Mail, Trash2 } from "lucide-react";
import { contacts } from "../../services/api";
import { useAdminList } from "../../hooks/useAdminList";
import { confirmDialog } from "../../components/common/ConfirmDialog";
import EmptyState from "../../components/common/EmptyState";
import ErrorState from "../../components/common/ErrorState";
import FilterChips from "../../components/common/FilterChips";
import ListSkeleton from "../../components/common/ListSkeleton";
import PageHeader from "../../components/common/PageHeader";
import SearchInput from "../../components/common/SearchInput";
import StatusBadge from "../../components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { CONTACT_STATUS } from "@/lib/status";

const formatDate = (date) =>
  new Date(date).toLocaleString("km-KH", { dateStyle: "medium", timeStyle: "short" });

const mailto = (item) =>
  `mailto:${item.email}?subject=${encodeURIComponent(`Re: ${item.subject}`)}&body=${encodeURIComponent(
    `\n\n----\n${item.name}:\n${item.message}`,
  )}`;

const AdminContactMessages = () => {
  const { list, error, reload, act } = useAdminList(async () => {
    const res = await contacts.getAll({ per_page: 500 });
    return res.data?.data?.data;
  });
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [openId, setOpenId] = useState(null);

  if (error) return <ErrorState message="មិនអាចទាញយកសារបានទេ" onRetry={reload} />;
  if (!list) return <ListSkeleton />;

  const term = search.trim().toLowerCase();
  const visible = list.filter(
    (item) =>
      (filter === "all" ? item.status !== "archived" : item.status === filter) &&
      `${item.name} ${item.email} ${item.subject} ${item.message}`.toLowerCase().includes(term),
  );
  const current = list.find((item) => item.id === openId);

  const open = (item) => {
    setOpenId(item.id);
    if (item.status === "unread") act(() => contacts.markAsRead(item.id), item.id, { status: "read" });
  };

  const handleDelete = async (item) => {
    if (!(await confirmDialog(`តើអ្នកចង់លុបសាររបស់ "${item.name}" មែនទេ?`, { action: "លុប" }))) return;
    if (await act(() => contacts.delete(item.id), item.id, null, "បានលុបសារ")) setOpenId(null);
  };

  return (
    <div>
      <PageHeader title="សារទំនាក់ទំនង" description="សារដែលផ្ញើពីទំព័រ «ទំនាក់ទំនង» របស់គេហទំព័រ" />
      <SearchInput value={search} onChange={setSearch} placeholder="ស្វែងរកឈ្មោះ អ៊ីមែល ឬសារ" />
      <FilterChips
        value={filter}
        onChange={setFilter}
        options={[
          { value: "all", label: "ទាំងអស់", count: list.filter((item) => item.status !== "archived").length },
          ...Object.entries(CONTACT_STATUS).map(([value, { label }]) => ({
            value,
            label,
            count: list.filter((item) => item.status === value).length,
          })),
        ]}
      />

      {visible.length === 0 ? (
        <EmptyState
          mood={term ? "search" : "sleepy"}
          title={term ? "រកមិនឃើញសារ" : "មិនមានសារ"}
          description="សារថ្មីពីអ្នកចូលមើលគេហទំព័រនឹងបង្ហាញនៅទីនេះ"
        />
      ) : (
        <ul className="mt-5 bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100 overflow-hidden">
          {visible.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => open(item)}
                className="w-full flex items-start gap-4 px-5 py-4 text-left hover:bg-slate-50"
              >
                <span
                  className={`mt-2 size-2.5 rounded-full shrink-0 ${
                    item.status === "unread" ? "bg-rose-500" : "bg-transparent"
                  }`}
                />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-3">
                    <span className={`truncate text-slate-900 ${item.status === "unread" ? "font-bold" : "font-medium"}`}>
                      {item.name}
                    </span>
                    <span className="ml-auto text-xs text-slate-500 shrink-0">{formatDate(item.created_at)}</span>
                  </span>
                  <span className="block text-sm font-medium text-slate-700 truncate">{item.subject}</span>
                  <span className="block text-sm text-slate-500 truncate">{item.message}</span>
                </span>
                <span className="hidden sm:block">
                  <StatusBadge map={CONTACT_STATUS} status={item.status} />
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <Sheet open={Boolean(current)} onOpenChange={(next) => !next && setOpenId(null)}>
        <SheetContent className="w-full! sm:max-w-lg! gap-0">
          {current && (
            <>
              <SheetHeader className="p-6 border-b border-slate-100">
                <SheetTitle className="text-xl font-bold pr-8 leading-snug">{current.subject}</SheetTitle>
                <SheetDescription>
                  {current.name} · {current.email}
                  <br />
                  {formatDate(current.created_at)}
                </SheetDescription>
              </SheetHeader>
              <p className="flex-1 overflow-y-auto p-6 text-base leading-relaxed whitespace-pre-wrap break-words">
                {current.message}
              </p>
              <div className="p-6 border-t border-slate-100 grid grid-cols-2 gap-2">
                <Button asChild size="xl" className="col-span-2">
                  <a href={mailto(current)}>
                    <Mail /> ឆ្លើយតាមអ៊ីមែល
                  </a>
                </Button>
                {current.status !== "replied" && (
                  <Button
                    size="xl"
                    variant="outline"
                    className="col-span-2"
                    onClick={() =>
                      act(
                        () => contacts.reply(current.id, { reply: "email" }),
                        current.id,
                        { status: "replied" },
                        "បានសម្គាល់ថាឆ្លើយរួច",
                      )
                    }
                  >
                    <CheckCheck /> សម្គាល់ថាបានឆ្លើយរួច
                  </Button>
                )}
                <Button
                  size="xl"
                  variant="outline"
                  disabled={current.status === "archived"}
                  onClick={() =>
                    act(() => contacts.archive(current.id), current.id, { status: "archived" }, "បានរក្សាទុកក្នុងប័ណ្ណសារ")
                  }
                >
                  <Archive /> ប័ណ្ណសារ
                </Button>
                <Button size="xl" variant="destructive" onClick={() => handleDelete(current)}>
                  <Trash2 /> លុប
                </Button>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
};

export default AdminContactMessages;
