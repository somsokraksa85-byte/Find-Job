import { storageUrl } from "../../services/api";
import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import api from "../../services/api";
import {
  Building2,
  Mail,
  Plus,
  X,
  Save,
  Globe,
  Phone,
  MapPin,
  Camera,
} from "lucide-react";
import toast from "react-hot-toast";
import CompaniesManager from "../../components/companies/manage/CompaniesManager";
import Loading from "../../components/common/Loading";
import ErrorState from "../../components/common/ErrorState";

const AdminCompanies = () => {
  const location = useLocation();
  const [companyList, setCompanyList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [showForm, setShowForm] = useState(Boolean(location.state?.create));
  const [editingCompany, setEditingCompany] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    industry: "",
    company_size: "",
    website: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    province: "",
    country: "",
    status: "approved",
  });

  useEffect(() => {
    fetchCompanies();
  }, []);

  const fetchCompanies = async () => {
    try {
      setError(null);
      const response = await api.get("/admin/companies");
      const rawData = response?.data?.data;
      const data = Array.isArray(rawData)
        ? rawData
        : Array.isArray(rawData?.data)
        ? rawData.data
        : Array.isArray(response?.data)
        ? response.data
        : [];
      setCompanyList(data);
    } catch (err) {
      console.error("Error fetching companies:", err);
      setError("មិនអាចទាញយកក្រុមហ៊ុនបានទេ");
      setCompanyList([]);
    } finally {
      setLoading(false);
    }
  };

  const getLogoUrl = (company) => {
    if (!company) return null;

    // If logo_url exists, use it
    if (company.logo_url) {
      return company.logo_url;
    }

    // If logo exists, construct URL
    if (company.logo) {
      if (company.logo.startsWith("http")) {
        return company.logo;
      }
      if (company.logo.startsWith("/storage/")) {
        return company.logo;
      }
      return storageUrl(company.logo);
    }

    return null;
  };

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      industry: "",
      company_size: "",
      website: "",
      email: "",
      phone: "",
      address: "",
      city: "",
      province: "",
      country: "",
      status: "approved",
    });
    setLogoFile(null);
    setLogoPreview(null);
    setEditingCompany(null);
  };

  const handleLogoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        toast.error("សូមជ្រើសរើសឯកសាររូបភាព");
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        toast.error("រូបភាពត្រូវតូចជាង 5MB");
        return;
      }
      setLogoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEdit = (company) => {
    setEditingCompany(company);
    setFormData({
      name: company.name || "",
      description: company.description || "",
      industry: company.industry || "",
      company_size: company.company_size || "",
      website: company.website || "",
      email: company.email || "",
      phone: company.phone || "",
      address: company.address || "",
      city: company.city || "",
      province: company.province || "",
      country: company.country || "",
      status: company.status || "pending",
    });
    setLogoPreview(getLogoUrl(company));
    setLogoFile(null);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const companyData = { ...formData };

      let response;
      if (editingCompany) {
        response = await api.put(
          `/admin/companies/${editingCompany.id}`,
          companyData,
        );
        toast.success("បានកែប្រែក្រុមហ៊ុន");
      } else {
        response = await api.post("/admin/companies", companyData);
        toast.success("បានបង្កើតក្រុមហ៊ុន");
      }

      const companyId = response.data.data.id;

      // Upload logo if selected
      if (logoFile) {
        try {
          const uploadFormData = new FormData();
          uploadFormData.append("logo", logoFile);
          const uploadResponse = await api.post(
            `/admin/companies/${companyId}/logo`,
            uploadFormData,
          );

          if (uploadResponse.data?.success) {
            toast.success("បានបង្ហោះឡូហ្គោ!");
          } else {
            toast.error(uploadResponse.data?.message || "មិនអាចបង្ហោះឡូហ្គោបានទេ");
          }
        } catch (err) {
          console.error("Logo upload error:", err);
          const errMsg =
            err.response?.data?.errors?.logo?.[0] ||
            err.response?.data?.message ||
            "បានរក្សាទុកក្រុមហ៊ុន ប៉ុន្តែមិនអាចបង្ហោះឡូហ្គោបានទេ";
          toast.error(errMsg);
        }
      }

      setShowForm(false);
      resetForm();
      fetchCompanies();
    } catch (err) {
      console.error("Error saving company:", err);
      toast.error(err.response?.data?.message || "មិនអាចរក្សាទុកក្រុមហ៊ុនបានទេ");
    } finally {
      setSubmitting(false);
    }
  };

  const sizeOptions = [
    { value: "", label: "ជ្រើសរើសទំហំ" },
    { value: "1-10", label: "1-10 នាក់" },
    { value: "11-50", label: "11-50 នាក់" },
    { value: "51-200", label: "51-200 នាក់" },
    { value: "201-500", label: "201-500 នាក់" },
    { value: "501-1000", label: "501-1000 នាក់" },
    { value: "1000+", label: "1000+ នាក់" },
  ];

  if (loading) {
    return <Loading message="កំពុងផ្ទុកក្រុមហ៊ុន..." />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={fetchCompanies} />;
  }

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">ក្រុមហ៊ុន</h1>
          <p className="text-gray-500 text-sm mt-1">
            ក្រុមហ៊ុនសរុប {companyList.length}
          </p>
        </div>
        <button
          onClick={() => {
            resetForm();
            setShowForm(!showForm);
            if (!showForm) window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          className="mt-4 sm:mt-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-medium hover:shadow-lg hover:shadow-blue-500/25 transition-all"
        >
          {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showForm ? "បោះបង់" : "បន្ថែមក្រុមហ៊ុន"}
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6 border border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900 mb-2">
            {editingCompany ? "កែប្រែក្រុមហ៊ុន" : "បង្កើតក្រុមហ៊ុនថ្មី (សម្រាប់អតិថិជន)"}
          </h2>
          <div className="p-3.5 mb-4 rounded-xl bg-blue-50 border border-blue-100 flex items-start gap-2.5 text-blue-800 text-xs leading-relaxed">
            <Building2 className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
            <p>
              <strong>ក្រុមហ៊ុនសម្រាប់អតិថិជន៖</strong> អ្នកអាចបង្កើតក្រុមហ៊ុនសម្រាប់ម្ចាស់អាជីវកម្មដែលមិនបានចុះឈ្មោះផ្ទាល់។ ក្រុមហ៊ុនដែលបង្កើតដោយ Admin នេះ នឹងអាចជ្រើសរើសបាននៅពេល Admin បង្កើតការងារថ្មីនៅលើទំព័រ <strong>គ្រប់គ្រងការងារ</strong>។
            </p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Logo Upload */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                ឡូហ្គោ
              </label>
              <div className="flex items-center gap-4">
                <div className="relative">
                  <div className="w-24 h-24 rounded-xl border-2 border-dashed border-gray-300 flex items-center justify-center overflow-hidden bg-gray-50 hover:bg-gray-100 transition-colors">
                    {logoPreview ? (
                      <img
                        src={logoPreview}
                        alt="Logo preview"
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.style.display = "none";
                          const parent = e.target.parentElement;
                          parent.innerHTML = `<div class="text-center"><Building2 class="w-8 h-8 text-gray-400 mx-auto" /><span class="text-xs text-gray-400">No logo</span></div>`;
                        }}
                      />
                    ) : (
                      <div className="text-center">
                        <Building2 className="w-8 h-8 text-gray-400 mx-auto" />
                        <span className="text-xs text-gray-400">No logo</span>
                      </div>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleLogoChange}
                      className="absolute inset-0 opacity-0 cursor-pointer"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const input =
                        document.querySelector('input[type="file"]');
                      if (input) input.click();
                    }}
                    className="absolute -bottom-2 -right-2 p-1.5 rounded-full bg-blue-600 text-white hover:bg-blue-700 shadow-lg"
                  >
                    <Camera className="w-4 h-4" />
                  </button>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Upload company logo</p>
                  <p className="text-xs text-gray-400">
                    PNG, JPG, SVG, WEBP, AVIF (Max 5MB)
                  </p>
                  {logoFile && (
                    <p className="text-xs text-green-600 mt-1">
                      ✓ {logoFile.name}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  ឈ្មោះក្រុមហ៊ុន <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  placeholder="ឈ្មោះក្រុមហ៊ុន"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  វិស័យ
                </label>
                <input
                  type="text"
                  value={formData.industry}
                  onChange={(e) =>
                    setFormData({ ...formData, industry: e.target.value })
                  }
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  placeholder="e.g., Technology"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                ការពិពណ៌នា
              </label>
              <textarea
                rows="3"
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none"
                placeholder="ការពិពណ៌នា..."
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  ទំហំក្រុមហ៊ុន
                </label>
                <select
                  value={formData.company_size}
                  onChange={(e) =>
                    setFormData({ ...formData, company_size: e.target.value })
                  }
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white"
                >
                  {sizeOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  គេហទំព័រ
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Globe className="w-4 h-4 text-gray-400" />
                  </div>
                  <input
                    type="url"
                    value={formData.website}
                    onChange={(e) =>
                      setFormData({ ...formData, website: e.target.value })
                    }
                    className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    placeholder="https://example.com"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  អ៊ីមែល <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="w-4 h-4 text-gray-400" />
                  </div>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    placeholder="company@example.com"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  ទូរសព្ទ
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Phone className="w-4 h-4 text-gray-400" />
                  </div>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value })
                    }
                    className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    placeholder="+1 234 567 890"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                អាសយដ្ឋាន
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <MapPin className="w-4 h-4 text-gray-400" />
                </div>
                <input
                  type="text"
                  value={formData.address}
                  onChange={(e) =>
                    setFormData({ ...formData, address: e.target.value })
                  }
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  placeholder="អាសយដ្ឋាន"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  ទីក្រុង
                </label>
                <input
                  type="text"
                  value={formData.city}
                  onChange={(e) =>
                    setFormData({ ...formData, city: e.target.value })
                  }
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  placeholder="ទីក្រុង"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  ខេត្ត
                </label>
                <input
                  type="text"
                  value={formData.province}
                  onChange={(e) =>
                    setFormData({ ...formData, province: e.target.value })
                  }
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  placeholder="ខេត្ត"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  ប្រទេស
                </label>
                <input
                  type="text"
                  value={formData.country}
                  onChange={(e) =>
                    setFormData({ ...formData, country: e.target.value })
                  }
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  placeholder="ប្រទេស"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                ស្ថានភាព
              </label>
              <select
                value={formData.status}
                onChange={(e) =>
                  setFormData({ ...formData, status: e.target.value })
                }
                className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white"
              >
                <option value="pending">រង់ចាំ</option>
                <option value="approved">បានអនុម័ត</option>
                <option value="rejected">បានបដិសេធ</option>
                <option value="suspended">បានផ្អាក</option>
              </select>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  resetForm();
                }}
                className="px-4 py-2.5 rounded-xl border border-gray-300 text-gray-700 hover:bg-gray-50 transition-all font-medium"
              >
                បោះបង់
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-medium hover:shadow-lg hover:shadow-blue-500/25 transition-all disabled:opacity-50 flex items-center gap-2"
              >
                {submitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    កំពុងរក្សាទុក...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    {editingCompany ? "រក្សាទុក" : "បង្កើតក្រុមហ៊ុន"}
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      <CompaniesManager companies={companyList} setCompanies={setCompanyList} onEdit={handleEdit} />
    </div>
  );
};

export default AdminCompanies;
