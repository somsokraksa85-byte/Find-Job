import React, { useCallback, useEffect, useState } from "react";
import { Pencil, Search, Trash2, UserPlus } from "lucide-react";
import { useLocation } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";
import { useManagedRows } from "../../hooks/useManagedRows";
import { useQueryText } from "../../hooks/useQueryText";
import { users } from "../../services/api";
import UserDialog from "../../components/admin/UserDialog";
import { confirmDialog } from "../../components/common/ConfirmDialog";
import EmptyState from "../../components/common/EmptyState";
import ErrorState from "../../components/common/ErrorState";
import PageFooter from "../../components/common/manage/PageFooter";
import FilterChips from "../../components/common/FilterChips";
import ListSkeleton from "../../components/common/ListSkeleton";
import PageHeader from "../../components/common/PageHeader";
import StatusSelect from "../../components/common/StatusSelect";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ROLE_LABEL, USER_STATUS } from "@/lib/status";

const Person = ({ user }) => (
  <div className="flex items-center gap-3 min-w-0">
    <Avatar className="size-10">
      <AvatarImage src={user.avatar || undefined} alt="" />
      <AvatarFallback className="bg-blue-100 text-blue-700 font-bold">{user.name?.charAt(0)}</AvatarFallback>
    </Avatar>
    <div className="min-w-0">
      <p className="font-semibold text-slate-900 truncate">{user.name}</p>
      <p className="text-sm text-slate-500 truncate">{user.email}</p>
    </div>
  </div>
);

const AdminUsers = () => {
  const location = useLocation();
  const { user: me } = useAuth();
  const [list, setList] = useState(null);
  const [error, setError] = useState(false);
  const [role, setRole] = useState("all");
  const [search, setSearch] = useQueryText();
  const [editing, setEditing] = useState(location.state?.create ? {} : null);

  const load = useCallback(async () => {
    setError(false);
    try {
      const res = await users.getAll();
      setList(res.data?.data || []);
    } catch (err) {
      console.error("Error fetching users:", err);
      setError(true);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleStatus = async (id, status) => {
    try {
      await users.updateStatus(id, status);
      setList((prev) => prev.map((user) => (user.id === id ? { ...user, status } : user)));
      toast.success("បានប្តូរស្ថានភាព");
    } catch (err) {
      toast.error(err.response?.data?.message || "មិនអាចប្តូរស្ថានភាពបានទេ");
    }
  };

  const handleDelete = async (user) => {
    if (!(await confirmDialog(`តើអ្នកចង់លុបគណនី "${user.name}" មែនទេ?`, { action: "លុប" }))) return;
    try {
      await users.delete(user.id);
      setList((prev) => prev.filter((item) => item.id !== user.id));
      toast.success("បានលុបអ្នកប្រើប្រាស់");
    } catch (err) {
      toast.error(err.response?.data?.message || "មិនអាចលុបបានទេ");
    }
  };

  const term = search.trim().toLowerCase();
  const visible = (list || []).filter(
    (user) =>
      (role === "all" || user.role === role) &&
      `${user.name} ${user.email}`.toLowerCase().includes(term),
  );
  const { rows, setPage, paging } = useManagedRows(visible, setList);

  if (error) return <ErrorState message="មិនអាចទាញយកអ្នកប្រើប្រាស់បានទេ" onRetry={load} />;
  if (!list) return <ListSkeleton />;

  // Admins cannot lock or delete themselves
  const controls = (user) => (
    <div className="flex items-center gap-1">
      <StatusSelect
        map={USER_STATUS}
        value={user.status}
        disabled={user.id === me?.id}
        onChange={(value) => handleStatus(user.id, value)}
      />
      <Button variant="ghost" size="icon-lg" aria-label={`កែប្រែ ${user.name}`} onClick={() => setEditing(user)}>
        <Pencil />
      </Button>
      <Button
        variant="ghost"
        size="icon-lg"
        disabled={user.id === me?.id}
        onClick={() => handleDelete(user)}
        aria-label={`លុប ${user.name}`}
        className="text-slate-500 hover:text-rose-600"
      >
        <Trash2 />
      </Button>
    </div>
  );

  return (
    <div>
      <PageHeader title="អ្នកប្រើប្រាស់">
        <Button size="xl" className="w-full sm:w-auto" onClick={() => setEditing({})}>
          <UserPlus /> បន្ថែមអ្នកប្រើ
        </Button>
      </PageHeader>
      <UserDialog
        user={editing}
        isSelf={editing?.id === me?.id}
        onClose={() => setEditing(null)}
        onSaved={(saved, isNew) => {
          setEditing(null);
          setList((prev) =>
            isNew ? [saved, ...prev] : prev.map((user) => (user.id === saved.id ? { ...user, ...saved } : user)),
          );
        }}
      />
      <div className="relative mb-4">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
        <Input
          type="search"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          aria-label="ស្វែងរកអ្នកប្រើប្រាស់"
          placeholder="ស្វែងរកឈ្មោះ ឬអ៊ីមែល"
          className="h-12 pl-11 bg-white rounded-xl"
        />
      </div>
      <FilterChips
        value={role}
        onChange={(value) => {
          setRole(value);
          setPage(1);
        }}
        options={[
          { value: "all", label: "ទាំងអស់", count: list.length },
          ...Object.entries(ROLE_LABEL).map(([value, label]) => ({
            value,
            label,
            count: list.filter((user) => user.role === value).length,
          })),
        ]}
      />

      {visible.length === 0 ? (
        <EmptyState mood="search" title="រកមិនឃើញអ្នកប្រើប្រាស់" description="សូមសាកពាក្យស្វែងរកផ្សេង" />
      ) : (
        <>
          <div className="hidden md:block bg-white border border-slate-200 rounded-2xl overflow-hidden mt-5">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="px-5 h-12">អ្នកប្រើប្រាស់</TableHead>
                  <TableHead>តួនាទី</TableHead>
                  <TableHead>ចុះឈ្មោះ</TableHead>
                  <TableHead>ស្ថានភាព</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell className="px-5 py-3 max-w-xs">
                      <Person user={user} />
                    </TableCell>
                    <TableCell>{ROLE_LABEL[user.role]}</TableCell>
                    <TableCell className="text-slate-500">
                      {new Date(user.created_at).toLocaleDateString("km-KH")}
                    </TableCell>
                    <TableCell>{controls(user)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <div className="md:hidden space-y-3 mt-5">
            {rows.map((user) => (
              <article key={user.id} className="bg-white border border-slate-200 rounded-2xl p-4">
                <Person user={user} />
                <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-100">
                  <span className="text-sm text-slate-600">{ROLE_LABEL[user.role]}</span>
                  {controls(user)}
                </div>
              </article>
            ))}
          </div>
          <PageFooter {...paging} />
        </>
      )}
    </div>
  );
};

export default AdminUsers;
