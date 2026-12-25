import React, { useState } from "react";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { categories, jobTypes, skills } from "../../services/api";
import { errorText, useAdminList } from "../../hooks/useAdminList";
import { confirmDialog } from "../../components/common/ConfirmDialog";
import EmptyState from "../../components/common/EmptyState";
import ErrorState from "../../components/common/ErrorState";
import FilterChips from "../../components/common/FilterChips";
import FormField from "../../components/common/FormField";
import ListSkeleton from "../../components/common/ListSkeleton";
import PageHeader from "../../components/common/PageHeader";
import SearchInput from "../../components/common/SearchInput";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { categoryStyle } from "@/lib/categoryIcons";

// `locked`: the server refuses to delete an item that jobs still use
const KINDS = {
  categories: { label: "ប្រភេទការងារ", one: "ប្រភេទការងារ", api: categories, max: 100, locked: true },
  jobTypes: { label: "ប្រភេទកិច្ចសន្យា", one: "ប្រភេទកិច្ចសន្យា", api: jobTypes, max: 50, locked: true },
  skills: { label: "ជំនាញ", one: "ជំនាញ", api: skills, max: 100, locked: false },
};

const CatalogList = ({ kind }) => {
  const { one, api, max, locked } = KINDS[kind];
  const { list, error, reload, act } = useAdminList(async () => (await api.getAll()).data?.data);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState(null); // {} for a new item
  const [name, setName] = useState("");
  const [nameError, setNameError] = useState("");
  const [saving, setSaving] = useState(false);

  if (error) return <ErrorState message="មិនអាចទាញយកបញ្ជីបានទេ" onRetry={reload} />;
  if (!list) return <ListSkeleton />;

  const visible = list.filter((item) => item.name.toLowerCase().includes(search.trim().toLowerCase()));

  const startEdit = (item) => {
    setEditing(item);
    setName(item.name || "");
    setNameError("");
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setNameError("សូមបញ្ចូលឈ្មោះ");
      return;
    }
    setSaving(true);
    try {
      if (editing.id) await api.update(editing.id, { name: name.trim() });
      else await api.create({ name: name.trim() });
      toast.success(editing.id ? "បានកែប្រែ" : "បានបន្ថែម");
      setEditing(null);
      reload();
    } catch (err) {
      setNameError(
        err.response?.data?.errors?.name ? "ឈ្មោះនេះមានរួចហើយ ឬវែងពេក" : errorText(err, "មិនអាចរក្សាទុកបានទេ"),
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item) => {
    const note = !locked && item.jobs_count ? ` ការងារ ${item.jobs_count} កំពុងប្រើវា។` : "";
    if (!(await confirmDialog(`តើអ្នកចង់លុប "${item.name}" មែនទេ?${note}`, { action: "លុប" }))) return;
    act(() => api.delete(item.id), item.id, null, "បានលុប");
  };

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:gap-3 mt-5">
        <div className="flex-1">
          <SearchInput value={search} onChange={setSearch} placeholder={`ស្វែងរក${one}`} />
        </div>
        <Button size="xl" className="h-12 mb-4" onClick={() => startEdit({})}>
          <Plus /> បន្ថែម{one}
        </Button>
      </div>

      {visible.length === 0 ? (
        <EmptyState mood={list.length ? "search" : "sleepy"} title={`រកមិនឃើញ${one}`} description="សូមសាកពាក្យផ្សេង ឬបន្ថែមថ្មី" />
      ) : (
        <ul className="grid sm:grid-cols-2 xl:grid-cols-3 gap-3">
          {visible.map((item) => {
            const { icon: Icon, className } = categoryStyle(item.slug);
            const inUse = locked && item.jobs_count > 0;
            return (
              <li key={item.id} className="flex items-center gap-3 bg-white border border-slate-200 rounded-2xl p-3">
                {kind === "categories" && (
                  <span className={`size-10 rounded-xl flex items-center justify-center shrink-0 ${className}`}>
                    <Icon className="w-5 h-5" />
                  </span>
                )}
                <div className="min-w-0 flex-1 pl-1">
                  <p className="font-semibold text-slate-900 truncate">{item.name}</p>
                  <p className="text-sm text-slate-500">{item.jobs_count || 0} ការងារ</p>
                </div>
                <Button variant="ghost" size="icon-lg" aria-label={`កែប្រែ ${item.name}`} onClick={() => startEdit(item)}>
                  <Pencil />
                </Button>
                <Button
                  variant="ghost"
                  size="icon-lg"
                  disabled={inUse}
                  title={inUse ? "មិនអាចលុបបានទេ ព្រោះមានការងារកំពុងប្រើ" : undefined}
                  aria-label={`លុប ${item.name}`}
                  className="text-slate-500 hover:text-rose-600"
                  onClick={() => handleDelete(item)}
                >
                  <Trash2 />
                </Button>
              </li>
            );
          })}
        </ul>
      )}

      <Dialog open={Boolean(editing)} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent className="sm:max-w-md p-6">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">
              {editing?.id ? "កែប្រែ" : "បន្ថែម"}
              {one}
            </DialogTitle>
            <DialogDescription>ឈ្មោះនេះបង្ហាញលើគេហទំព័រ</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-5">
            <FormField
              label="ឈ្មោះ"
              name="catalog-name"
              value={name}
              maxLength={max}
              error={nameError}
              onChange={(e) => {
                setName(e.target.value);
                setNameError("");
              }}
            />
            <Button type="submit" size="xl" disabled={saving} className="w-full">
              {saving && <Loader2 className="animate-spin" />}
              រក្សាទុក
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
};

const AdminCatalog = () => {
  const [kind, setKind] = useState("categories");

  return (
    <div>
      <PageHeader title="ប្រភេទ និងជំនាញ" description="ជម្រើសដែលនិយោជក និងបេក្ខជនអាចជ្រើសរើស" />
      <FilterChips
        value={kind}
        onChange={setKind}
        options={Object.entries(KINDS).map(([value, { label }]) => ({ value, label }))}
      />
      <CatalogList key={kind} kind={kind} />
    </div>
  );
};

export default AdminCatalog;
