import Mascot from "@/components/common/Mascot";
import { confirmDialog } from "@/components/common/ConfirmDialog";
import React, { useState, useEffect } from "react";
import { reports } from "../../services/api";
import {
  Flag,
  AlertCircle,
  CheckCircle,
  Clock,
  Trash2,
  Filter,
  Eye,
  XCircle,
  Loader2,
  ShieldAlert,
} from "lucide-react";
import toast from "react-hot-toast";

const AdminReports = () => {
  const [reportList, setReportList] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    resolved: 0,
    dismissed: 0,
  });
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterType, setFilterType] = useState("all");

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const [listRes, statsRes] = await Promise.all([
        reports.getAll().catch(() => ({ data: { data: [] } })),
        reports.getStats().catch(() => ({ data: { data: {} } })),
      ]);

      const raw = listRes?.data;
      let list = [];
      if (Array.isArray(raw)) {
        list = raw;
      } else if (Array.isArray(raw?.data)) {
        list = raw.data;
      } else if (Array.isArray(raw?.data?.data)) {
        list = raw.data.data;
      }

      const statsData = statsRes?.data?.data || statsRes?.data || {};

      setReportList(list);

      setStats({
        total: statsData.total ?? (raw?.data?.total || list.length),
        pending:
          statsData.pending ??
          list.filter((r) => r.status === "pending").length,
        resolved:
          statsData.resolved ??
          list.filter((r) => r.status === "resolved").length,
        dismissed:
          statsData.dismissed ??
          list.filter((r) => r.status === "dismissed").length,
      });
    } catch (err) {
      console.error("Error fetching reports:", err);
      toast.error("បរាជ័យក្នុងការទាញយករបាយការណ៍");
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await reports.updateStatus(id, status);
      toast.success(`របាយការណ៍ត្រូវបានប្តូរទៅជា ${getStatusLabel(status)}`);
      fetchReports();
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
          "បរាជ័យក្នុងការធ្វើបច្ចុប្បន្នភាពស្ថានភាពរបាយការណ៍",
      );
    }
  };

  const handleDelete = async (id) => {
    if (!(await confirmDialog("តើអ្នកពិតជាចង់លុបរបាយការណ៍នេះមែនទេ?", { action: "លុប" }))) return;
    try {
      await reports.delete(id);
      toast.success("លុបរបាយការណ៍បានជោគជ័យ");
      fetchReports();
    } catch (err) {
      toast.error(err.response?.data?.message || "បរាជ័យក្នុងការលុបរបាយការណ៍");
    }
  };

  const filteredReports = reportList
    .filter((r) => filterStatus === "all" || r.status === filterStatus)
    .filter((r) => {
      if (filterType === "all") return true;
      const type = (
        r.reportable_type ||
        (r.job_id ? "job" : r.company_id ? "company" : "general")
      ).toLowerCase();
      return type === filterType.toLowerCase();
    });

  const getStatusLabel = (status) => {
    switch (status) {
      case "pending":
        return "រង់ចាំការពិនិត្យ";
      case "resolved":
        return "ដោះស្រាយរួច";
      case "dismissed":
        return "បដិសេធ";
      default:
        return status;
    }
  };

  const getTypeLabel = (type) => {
    if (!type) return "ធាតុ";
    const lowerType = type.toLowerCase();
    if (lowerType.includes("job")) return "ការងារ";
    if (lowerType.includes("company")) return "ក្រុមហ៊ុន";
    if (lowerType.includes("user")) return "អ្នកប្រើប្រាស់";
    return type;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 font-kantrumruy">
        <Mascot mood="search" className="w-24 h-24" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6 font-kantrumruy">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            ការសម្រួលរបាយការណ៍
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            ពិនិត្យមើលការរាយការណ៍ការងារ ក្រុមហ៊ុន
            និងការបំពានផ្សេងៗពីអ្នកប្រើប្រាស់
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500 font-medium">របាយការណ៍សរុប</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">
                {stats.total}
              </p>
            </div>
            <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600">
              <Flag className="w-5 h-5" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500 font-medium">
                រង់ចាំការពិនិត្យ
              </p>
              <p className="text-2xl font-bold text-amber-600 mt-1">
                {stats.pending}
              </p>
            </div>
            <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600">
              <Clock className="w-5 h-5" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500 font-medium">ដោះស្រាយរួច</p>
              <p className="text-2xl font-bold text-emerald-600 mt-1">
                {stats.resolved}
              </p>
            </div>
            <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600">
              <CheckCircle className="w-5 h-5" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500 font-medium">បដិសេធ</p>
              <p className="text-2xl font-bold text-gray-600 mt-1">
                {stats.dismissed}
              </p>
            </div>
            <div className="p-2.5 rounded-xl bg-gray-100 text-gray-600">
              <XCircle className="w-5 h-5" />
            </div>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white rounded-2xl p-4 border border-gray-100">
        <div className="flex flex-wrap gap-2">
          {[
            { key: "all", label: "ទាំងអស់" },
            { key: "pending", label: "រង់ចាំការពិនិត្យ" },
            { key: "resolved", label: "ដោះស្រាយរួច" },
            { key: "dismissed", label: "បដិសេធ" },
          ].map((st) => (
            <button
              key={st.key}
              onClick={() => setFilterStatus(st.key)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                filterStatus === st.key
                  ? "bg-blue-600 text-white shadow-sm"
                  : "bg-gray-50 text-gray-600 hover:bg-gray-100"
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="text-gray-400">ប្រភេទ៖</span>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none bg-white font-medium"
          >
            <option value="all">គ្រប់ប្រភេទទាំងអស់</option>
            <option value="job">ការងារ</option>
            <option value="company">ក្រុមហ៊ុន</option>
            <option value="user">អ្នកប្រើប្រាស់</option>
          </select>
        </div>
      </div>

      {/* Reports Table / List */}
      {filteredReports.length === 0 ? (
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-12 text-center">
          <Mascot mood="happy" className="w-24 h-24 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-gray-900 mb-1">
            មិនរកឃើញរបាយការណ៍ឡើយ
          </h3>
          <p className="text-sm text-gray-500">
            {filterStatus !== "all"
              ? `មិនមានរបាយការណ៍ដែលស្ថិតក្នុងស្ថានភាព "${getStatusLabel(filterStatus)}" ឡើយ។`
              : "ល្អណាស់! រាល់របាយការណ៍ និងការរាយការណ៍ទាំងអស់ត្រូវបានពិនិត្យ និងសម្រួលរួចរាល់។"}
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 border-b border-gray-100 text-xs uppercase font-semibold text-gray-500 tracking-wider">
                <tr>
                  <th className="px-6 py-4">ធាតុ និង មូលហេតុ</th>
                  <th className="px-6 py-4">ប្រភេទ</th>
                  <th className="px-6 py-4">អ្នករាយការណ៍</th>
                  <th className="px-6 py-4">ស្ថានភាព</th>
                  <th className="px-6 py-4">កាលបរិច្ឆេទ</th>
                  <th className="px-6 py-4 text-right">សកម្មភាព</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredReports.map((report) => (
                  <tr
                    key={report.id}
                    className="hover:bg-gray-50/50 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div>
                        {report.job?.title && (
                          <div className="flex items-center gap-1.5 mb-1">
                            <span className="text-xs px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 font-medium">
                              ការងារ: {report.job.title}
                            </span>
                          </div>
                        )}
                        {report.company?.name && (
                          <div className="flex items-center gap-1.5 mb-1">
                            <span className="text-xs px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 font-medium">
                              ក្រុមហ៊ុន: {report.company.name}
                            </span>
                          </div>
                        )}
                        <p className="font-semibold text-gray-900 text-sm">
                          {report.reason || "ការបំពានទូទៅ"}
                        </p>
                        <p className="text-xs text-gray-500 mt-0.5 max-w-md line-clamp-2">
                          {report.details ||
                            report.description ||
                            "មិនមានព័ត៌មានលម្អិតបន្ថែមឡើយ។"}
                        </p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-50 text-purple-700">
                        {getTypeLabel(
                          report.reportable_type ||
                            (report.job_id
                              ? "job"
                              : report.company_id
                                ? "company"
                                : "general"),
                        )}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs text-gray-600">
                      {report.user?.name ||
                        report.user?.email ||
                        "មិនបញ្ជាក់ឈ្មោះ"}
                    </td>
                    <td className="px-6 py-4">
                      <select
                        value={report.status || "pending"}
                        onChange={(e) =>
                          handleStatusChange(report.id, e.target.value)
                        }
                        className={`text-xs px-2.5 py-1 rounded-lg border font-medium outline-none ${
                          report.status === "resolved"
                            ? "bg-green-50 text-green-700 border-green-200"
                            : report.status === "dismissed"
                              ? "bg-gray-50 text-gray-600 border-gray-200"
                              : "bg-amber-50 text-amber-700 border-amber-200"
                        }`}
                      >
                        <option value="pending">រង់ចាំការពិនិត្យ</option>
                        <option value="resolved">ដោះស្រាយរួច</option>
                        <option value="dismissed">បដិសេធ</option>
                      </select>
                    </td>
                    <td className="px-6 py-4 text-xs text-gray-400">
                      {report.created_at
                        ? new Date(report.created_at).toLocaleDateString(
                            "km-KH",
                          )
                        : "ថ្មីៗនេះ"}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleDelete(report.id)}
                        className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="លុបរបាយការណ៍"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminReports;
