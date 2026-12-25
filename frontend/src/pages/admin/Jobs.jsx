import { storageUrl } from "../../services/api";
import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { categories, jobs } from "../../services/api";
import api from "../../services/api";
import {
  Briefcase,
  Plus,
  Building2,
  X,
  AlertCircle,
  ShieldAlert,
  ShieldCheck,
  CheckCircle,
  Camera,
  Image as ImageIcon,
} from "lucide-react";
import toast from "react-hot-toast";
import JobsManager from "../../components/jobs/manage/JobsManager";
import Loading from "../../components/common/Loading";
import ErrorState from "../../components/common/ErrorState";

const jobsApi = {
  setStatus: jobs.adminUpdateStatus,
  remove: jobs.adminDelete,
  setFeatured: (id, value) => jobs.adminUpdate(id, { is_featured: value }),
  uploadImage: async (id, file) => {
    const { image, image_url } = (await jobs.adminUploadImage(id, file)).data.data;
    return { image, image_url };
  },
};

const AdminJobs = () => {
  const location = useLocation();
  const [jobList, setJobList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [categoryList, setCategoryList] = useState([]);
  const [jobTypeList, setJobTypeList] = useState([]);
  const [adminCompanies, setAdminCompanies] = useState([]);
  const [loadingCompanies, setLoadingCompanies] = useState(false);

  const [showForm, setShowForm] = useState(Boolean(location.state?.create));
  const [editingJob, setEditingJob] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  const [formData, setFormData] = useState({
    company_id: "",
    title: "",
    description: "",
    requirements: "",
    responsibilities: "",
    category_id: "",
    job_type_id: "1",
    salary_min: "",
    salary_max: "",
    location: "",
    deadline: "",
    vacancies: 1,
    status: "published",
  });

  useEffect(() => {
    fetchJobs();
    fetchCategories();
    fetchJobTypes();
    fetchAdminCompanies();
  }, []);

  // If navigated with state from Companies page (e.g. click 'បង្កើតការងារ')
  useEffect(() => {
    if (location.state?.selectedCompanyId) {
      setFormData((prev) => ({
        ...prev,
        company_id: String(location.state.selectedCompanyId),
      }));
      setShowForm(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [location.state]);

  const fetchJobs = async () => {
    try {
      setError(null);
      const response = await api.get("/admin/jobs");

      const rawData = response?.data?.data;
      const data = Array.isArray(rawData)
        ? rawData
        : Array.isArray(rawData?.data)
          ? rawData.data
          : Array.isArray(response?.data)
            ? response.data
            : [];
      setJobList(data);
    } catch (err) {
      console.error("❌ Error fetching jobs:", err);
      setError("បរាជ័យក្នុងការទាញយកទិន្នន័យការងារ។ សូមព្យាយាមម្តងទៀត។");
      setJobList([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await categories.getAll();
      const data = response?.data?.data || response?.data || [];
      setCategoryList(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error fetching categories:", err);
      setCategoryList([]);
    }
  };

  const fetchJobTypes = async () => {
    try {
      const response = await api.get("/job-types");
      const data = response?.data?.data || response?.data || [];
      setJobTypeList(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error fetching job types:", err);
      setJobTypeList([]);
    }
  };

  const fetchAdminCompanies = async () => {
    try {
      setLoadingCompanies(true);
      // Fetch only admin-managed companies (created on behalf of clients)
      const response = await api.get("/admin/companies?managed=admin");
      const data = response?.data?.data || response?.data || [];
      setAdminCompanies(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error fetching admin companies:", err);
      setAdminCompanies([]);
    } finally {
      setLoadingCompanies(false);
    }
  };

  const isEmployerJob = (job) => {
    if (!job || !job.company) return false;
    // Employer jobs are NOT created by an admin
    return !job.company.is_admin_created && job.company?.user?.role !== "admin";
  };

  const getJobImageUrl = (job) => {
    if (!job) return null;
    if (job.image_url) return job.image_url;
    if (job.image) {
      if (job.image.startsWith("http") || job.image.startsWith("/storage/")) {
        return job.image;
      }
      return storageUrl(job.image);
    }
    return null;
  };

  const handleImageChange = (e) => {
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
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const resetForm = () => {
    setFormData({
      company_id: adminCompanies.length > 0 ? String(adminCompanies[0].id) : "",
      title: "",
      description: "",
      requirements: "",
      responsibilities: "",
      category_id: "",
      job_type_id: "1",
      salary_min: "",
      salary_max: "",
      location: "",
      deadline: "",
      vacancies: 1,
      status: "published",
    });
    setEditingJob(null);
    setImageFile(null);
    setImagePreview(null);
  };

  const handleEdit = (job) => {
    setEditingJob(job);

    let formattedDeadline = "";
    if (job?.deadline) {
      try {
        formattedDeadline = new Date(job.deadline).toISOString().split("T")[0];
      } catch (err) {
        formattedDeadline = job.deadline;
      }
    }

    setFormData({
      company_id: job?.company_id ? String(job.company_id) : "",
      title: job?.title || "",
      description: job?.description || "",
      requirements: job?.requirements || "",
      responsibilities: job?.responsibilities || "",
      category_id: job?.category_id || "",
      job_type_id: job?.job_type_id || "1",
      salary_min: job?.salary_min ?? "",
      salary_max: job?.salary_max ?? "",
      location: job?.location || "",
      deadline: formattedDeadline,
      vacancies: job?.vacancies || 1,
      status: job?.status || "published",
    });
    setImagePreview(getJobImageUrl(job));
    setImageFile(null);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // If creating, company_id is required
    if (!editingJob && !formData.company_id) {
      toast.error("សូមជ្រើសរើសក្រុមហ៊ុន (ដែល Admin បានបង្កើត) សម្រាប់បង្កើតការងារ");
      return;
    }

    setSubmitting(true);

    try {
      const jobData = {
        ...formData,
        company_id: parseInt(formData.company_id, 10),
        category_id: parseInt(formData.category_id, 10),
        job_type_id: parseInt(formData.job_type_id, 10) || 1,
        salary_min:
          formData.salary_min !== "" && formData.salary_min !== null
            ? parseFloat(formData.salary_min)
            : null,
        salary_max:
          formData.salary_max !== "" && formData.salary_max !== null
            ? parseFloat(formData.salary_max)
            : null,
        vacancies: parseInt(formData.vacancies, 10) || 1,
      };

      let savedJobId = editingJob ? editingJob.id : null;
      if (editingJob) {
        await api.put(`/admin/jobs/${editingJob.id}`, jobData);
        toast.success("ធ្វើបច្ចុប្បន្នភាពការងារបានជោគជ័យ");
      } else {
        const res = await api.post("/admin/jobs", jobData);
        savedJobId = res.data?.data?.id;
        toast.success("បង្កើតការងារថ្មីបានជោគជ័យ!");
      }

      // Upload image poster if selected
      if (imageFile && savedJobId) {
        try {
          const imgFormData = new FormData();
          imgFormData.append("image", imageFile);
          await api.post(`/admin/jobs/${savedJobId}/image`, imgFormData);
          toast.success("បាន Upload រូបភាពការងារជោគជ័យ!");
        } catch (imgErr) {
          console.error("Image upload error:", imgErr);
          const msg =
            imgErr.response?.data?.errors?.image?.[0] ||
            imgErr.response?.data?.message ||
            "ការងារបានរក្សាទុក ប៉ុន្តែបរាជ័យក្នុងការ Upload រូបភាព";
          toast.error(msg);
        }
      }

      setShowForm(false);
      resetForm();
      await fetchJobs();
    } catch (err) {
      console.error("❌ Error saving job:", err);
      const message =
        err.response?.data?.message ||
        err.message ||
        "បរាជ័យក្នុងការរក្សាទុកការងារ";
      toast.error(message);

      if (err.response?.data?.errors) {
        Object.values(err.response.data.errors).forEach((msgs) => {
          if (Array.isArray(msgs)) {
            msgs.forEach((msg) => toast.error(msg));
          }
        });
      }
    } finally {
      setSubmitting(false);
    }
  };

  // Stats calculation
  const totalJobsCount = jobList.length;
  const adminJobsCount = jobList.filter(
    (j) => j.company?.is_admin_created || j.company?.user?.role === "admin",
  ).length;
  const employerJobsCount = totalJobsCount - adminJobsCount;

  if (loading) {
    return <Loading message="កំពុងផ្ទុកទិន្នន័យការងារ..." />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={fetchJobs} />;
  }

  const isEditingEmployer = editingJob && isEmployerJob(editingJob);

  return (
    <div className="font-kantrumruy space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">គ្រប់គ្រងការងារ</h1>
          <p className="text-gray-500 text-sm mt-1">
            ការងារសរុប {totalJobsCount} (បង្កើតដោយ Admin: {adminJobsCount} |
            និយោជក: {employerJobsCount})
          </p>
        </div>
        <button
          onClick={() => {
            if (showForm) {
              resetForm();
            } else {
              // Ensure company_id is selected if companies exist
              if (adminCompanies.length > 0 && !formData.company_id) {
                setFormData((prev) => ({
                  ...prev,
                  company_id: String(adminCompanies[0].id),
                }));
              }
            }
            setShowForm(!showForm);
            if (!showForm) window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-medium hover:shadow-lg hover:shadow-blue-500/25 transition-all"
        >
          {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showForm ? "បោះបង់" : "បន្ថែមការងារថ្មី (សម្រាប់ Client)"}
        </button>
      </div>

      {/* Form Modal / Collapse */}
      {showForm && (
        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4 border-b border-gray-100 pb-3">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-blue-600" />
              {editingJob ? "កែប្រែការងារ" : "បង្កើតការងារថ្មី (សម្រាប់អតិថិជន)"}
            </h2>
            <button
              onClick={() => {
                setShowForm(false);
                resetForm();
              }}
              className="p-1 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Conditional Notice Box */}
          {isEditingEmployer ? (
            <div className="mb-5 p-4 rounded-xl bg-purple-50 border border-purple-200 flex items-start gap-3 text-purple-900">
              <ShieldAlert className="w-5 h-5 text-purple-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-semibold">
                  ការងារនេះជារបស់ក្រុមហ៊ុននិយោជក ({editingJob.company?.name})
                </p>
                <p className="text-purple-700 text-xs mt-1">
                  ក្រុមហ៊ុននេះត្រូវបានចុះឈ្មោះដោយនិយោជកផ្ទាល់ ({editingJob.company?.user?.name || "Employer"})។
                  អ្នកអាចកែប្រែខ្លឹមសារការងារបាន ប៉ុន្តែមិនអាចប្តូរក្រុមហ៊ុនបានទេ។ និយោជកនឹងឃើញការផ្លាស់ប្តូររបស់អ្នក។
                </p>
              </div>
            </div>
          ) : (
            <div className="mb-5 p-4 rounded-xl bg-blue-50 border border-blue-200 flex items-start gap-3 text-blue-900">
              <ShieldCheck className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-semibold">
                  {editingJob
                    ? "កែប្រែការងាររបស់អតិថិជន (បង្កើតដោយ Admin)"
                    : "បង្កើតការងារសម្រាប់អតិថិជនដែលមិនបានចុះឈ្មោះគណនី"}
                </p>
                <p className="text-blue-700 text-xs mt-1">
                  អ្នកអាចជ្រើសរើសបានតែក្រុមហ៊ុនដែល Admin បានបង្កើតសម្រាប់អតិថិជនប៉ុណ្ណោះ។ ក្រុមហ៊ុនដែលនិយោជកបានចុះឈ្មោះផ្ទាល់ មិនអាចជ្រើសរើសនៅទីនេះបានឡើយ ដើម្បីការពារសិទ្ធិរបស់និយោជក។
                </p>
              </div>
            </div>
          )}

          {/* Warning if no admin companies exist when creating a new job */}
          {!editingJob && adminCompanies.length === 0 && (
            <div className="mb-5 p-4 rounded-xl bg-amber-50 border border-amber-300 flex items-start gap-3 text-amber-900">
              <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-semibold">
                  មិនទាន់មានក្រុមហ៊ុនដែលបង្កើតដោយ Admin នៅឡើយទេ
                </p>
                <p className="text-amber-700 text-xs mt-1">
                  មុនពេលបង្កើតការងារ សូមទៅកាន់ទំព័រក្រុមហ៊ុនដើម្បីបង្កើតក្រុមហ៊ុនអតិថិជនជាមុនសិន។
                </p>
                <Link
                  to="/admin/companies"
                  className="inline-flex items-center gap-1.5 mt-2 text-xs font-semibold text-blue-700 hover:text-blue-900 underline"
                >
                  <Building2 className="w-3.5 h-3.5" />
                  ទៅកាន់ទំព័រគ្រប់គ្រងក្រុមហ៊ុន ដើម្បីបង្កើតក្រុមហ៊ុនថ្មី &rarr;
                </Link>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* ROW 1: COMPANY SELECTION (ADMIN CLIENTS ONLY) */}
            <div className="bg-gray-50/80 p-4 rounded-xl border border-gray-200">
              <label className="block text-sm font-semibold text-gray-800 mb-1.5">
                ក្រុមហ៊ុន (អតិថិជន) <span className="text-red-500">*</span>
              </label>

              {isEditingEmployer ? (
                <div className="flex items-center justify-between px-4 py-3 bg-white border border-purple-200 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-purple-100 flex items-center justify-center text-purple-700 font-semibold">
                      <Building2 className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">
                        {editingJob.company?.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {editingJob.company?.city || "មិនបញ្ជាក់ទីតាំង"}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs px-3 py-1 rounded-full bg-purple-100 text-purple-800 font-medium">
                    និយោជកផ្ទាល់ (មិនអាចប្តូរក្រុមហ៊ុនបានទេ)
                  </span>
                </div>
              ) : (
                <div className="space-y-2">
                  <select
                    required
                    disabled={adminCompanies.length === 0}
                    value={formData.company_id}
                    onChange={(e) =>
                      setFormData({ ...formData, company_id: e.target.value })
                    }
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white text-gray-900 disabled:bg-gray-100 disabled:cursor-not-allowed"
                  >
                    <option value="">-- ជ្រើសរើសក្រុមហ៊ុន (បង្កើតដោយ Admin) --</option>
                    {adminCompanies.map((comp) => (
                      <option key={comp.id} value={comp.id}>
                        🏢 {comp.name} {comp.city ? `(${comp.city})` : ""}
                      </option>
                    ))}
                  </select>
                  <p className="text-xs text-gray-500 flex items-center gap-1.5">
                    <CheckCircle className="w-3.5 h-3.5 text-green-600" />
                    បង្ហាញតែក្រុមហ៊ុនដែល Admin បានបង្កើត (Client)។ ក្រុមហ៊ុននិយោជកចុះឈ្មោះត្រូវបានការពារដោយសុវត្ថិភាព។
                  </p>
                </div>
              )}
            </div>

            {/* JOB IMAGE / POSTER UPLOAD */}
            <div className="bg-gray-50/80 p-4 rounded-xl border border-gray-200">
              <label className="block text-sm font-semibold text-gray-800 mb-2">
                រូបភាពការងារ / Poster (Banner)
              </label>
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                {/* Preview Box */}
                <div className="relative w-full sm:w-44 h-28 rounded-xl border-2 border-dashed border-gray-300 bg-white overflow-hidden flex items-center justify-center flex-shrink-0 group">
                  {imagePreview ? (
                    <>
                      <img
                        src={imagePreview}
                        alt="Job Poster preview"
                        className="w-full h-full object-cover"
                      />
                      <button
                          type="button"
                          onClick={() => {
                            setImageFile(null);
                            setImagePreview(null);
                          }}
                          className="absolute top-1.5 right-1.5 p-1 rounded-full bg-red-600 text-white hover:bg-red-700 shadow"
                          title="លុបរូបភាព"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                    </>
                  ) : (
                    <div className="text-center p-2">
                      <ImageIcon className="w-7 h-7 text-gray-400 mx-auto mb-1" />
                      <span className="text-xs text-gray-400">គ្មានរូបភាព</span>
                    </div>
                  )}
                  <label className="absolute inset-0 opacity-0 cursor-pointer">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="hidden"
                      />
                    </label>
                </div>

                {/* Upload Action & Guidance */}
                <div className="space-y-1.5 text-xs text-gray-600">
                  <div className="flex items-center gap-2">
                      <label className="px-3.5 py-2 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 font-medium cursor-pointer border border-blue-200 transition-colors inline-flex items-center gap-1.5 shadow-sm">
                        <Camera className="w-4 h-4" />
                        <span>{imagePreview ? "ប្តូររូបភាព Poster" : "ជ្រើសរើសរូបភាព Poster"}</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageChange}
                          className="hidden"
                        />
                      </label>
                      {imageFile && (
                        <span className="text-green-600 font-medium flex items-center gap-1">
                          <CheckCircle className="w-3.5 h-3.5" /> {imageFile.name}
                        </span>
                      )}
                    </div>
                  <p className="text-gray-400">
                    ប្រភេទដែលគាំទ្រ៖ PNG, JPG, JPEG, WEBP, AVIF (ទំហំអតិបរមា 5MB)
                  </p>
                  <p className="text-gray-500">
                    💡 រូបភាពនេះនឹងត្រូវបង្ហាញជា Poster/Banner លើទំព័រ Job Details និងក្នុងតារាងការងារ។
                  </p>
                </div>
              </div>
            </div>

            {/* ROW 2: Title, Category, Job Type */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  ចំណងជើងការងារ <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none disabled:bg-gray-100 disabled:cursor-not-allowed"
                  placeholder="ឧ. Senior Web Developer"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  ប្រភេទការងារ (Category) <span className="text-red-500">*</span>
                </label>
                <select
                  required
                  value={formData.category_id}
                  onChange={(e) =>
                    setFormData({ ...formData, category_id: e.target.value })
                  }
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white disabled:bg-gray-100 disabled:cursor-not-allowed"
                >
                  <option value="">ជ្រើសរើសប្រភេទការងារ</option>
                  {categoryList.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  ទម្រង់ការងារ (Job Type)
                </label>
                <select
                  value={formData.job_type_id}
                  onChange={(e) =>
                    setFormData({ ...formData, job_type_id: e.target.value })
                  }
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white disabled:bg-gray-100 disabled:cursor-not-allowed"
                >
                  {jobTypeList.length > 0 ? (
                    jobTypeList.map((type) => (
                      <option key={type.id} value={type.id}>
                        {type.name}
                      </option>
                    ))
                  ) : (
                    <>
                      <option value="1">ពេញម៉ោង (Full-time)</option>
                      <option value="2">ក្រៅម៉ោង (Part-time)</option>
                      <option value="3">កិច្ចសន្យា (Contract)</option>
                      <option value="4">ហាត់ការ (Internship)</option>
                    </>
                  )}
                </select>
              </div>
            </div>

            {/* ROW 3: Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                ការពិពណ៌នា <span className="text-red-500">*</span>
              </label>
              <textarea
                required
                rows="4"
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none disabled:bg-gray-100 disabled:cursor-not-allowed"
                placeholder="រៀបរាប់អំពីតួនាទីការងារ..."
              />
            </div>

            {/* ROW 4: Requirements & Responsibilities */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  តម្រូវការការងារ (Requirements)
                </label>
                <textarea
                  rows="3"
                  value={formData.requirements}
                  onChange={(e) =>
                    setFormData({ ...formData, requirements: e.target.value })
                  }
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none disabled:bg-gray-100 disabled:cursor-not-allowed"
                  placeholder="តម្រូវការផ្សេងៗ..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  ការទទួលខុសត្រូវ (Responsibilities)
                </label>
                <textarea
                  rows="3"
                  value={formData.responsibilities}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      responsibilities: e.target.value,
                    })
                  }
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none disabled:bg-gray-100 disabled:cursor-not-allowed"
                  placeholder="ការទទួលខុសត្រូវក្នុងតួនាទី..."
                />
              </div>
            </div>

            {/* ROW 5: Location, Salary Min, Salary Max */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  ទីតាំង <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.location}
                  onChange={(e) =>
                    setFormData({ ...formData, location: e.target.value })
                  }
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none disabled:bg-gray-100 disabled:cursor-not-allowed"
                  placeholder="រាជធានីភ្នំពេញ, កម្ពុជា"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  ប្រាក់បៀវត្សអប្បបរមា ($)
                </label>
                <input
                  type="number"
                  value={formData.salary_min}
                  onChange={(e) =>
                    setFormData({ ...formData, salary_min: e.target.value })
                  }
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none disabled:bg-gray-100 disabled:cursor-not-allowed"
                  placeholder="300"
                  min="0"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  ប្រាក់បៀវត្សអតិបរមា ($)
                </label>
                <input
                  type="number"
                  value={formData.salary_max}
                  onChange={(e) =>
                    setFormData({ ...formData, salary_max: e.target.value })
                  }
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none disabled:bg-gray-100 disabled:cursor-not-allowed"
                  placeholder="1000"
                  min="0"
                />
              </div>
            </div>

            {/* ROW 6: Deadline, Vacancies, Status */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  ថ្ងៃផុតកំណត់ <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  required
                  value={formData.deadline}
                  onChange={(e) =>
                    setFormData({ ...formData, deadline: e.target.value })
                  }
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none disabled:bg-gray-100 disabled:cursor-not-allowed"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  ចំនួនជ្រើសរើស
                </label>
                <input
                  type="number"
                  value={formData.vacancies}
                  onChange={(e) =>
                    setFormData({ ...formData, vacancies: e.target.value })
                  }
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none disabled:bg-gray-100 disabled:cursor-not-allowed"
                  min="1"
                  placeholder="1"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  ស្ថានភាព <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.status}
                  onChange={(e) =>
                    setFormData({ ...formData, status: e.target.value })
                  }
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white font-medium text-gray-800"
                >
                  <option value="published">🟢 បានផ្សព្វផ្សាយ (Published)</option>
                  <option value="draft">🟡 សេចក្តីព្រាង (Draft)</option>
                  <option value="closed">🔴 បានបិទ (Closed)</option>
                  <option value="expired">⚪ ផុតកំណត់ (Expired)</option>
                </select>
              </div>
            </div>

            {/* Actions */}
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
                disabled={submitting || (!editingJob && adminCompanies.length === 0)}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-medium hover:shadow-lg hover:shadow-blue-500/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {submitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    កំពុងរក្សាទុក...
                  </>
                ) : (
                  <>{editingJob ? "កែប្រែការងារ" : "បង្កើតការងារ"}</>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      <JobsManager
        isAdmin
        jobs={jobList}
        setJobs={setJobList}
        api={jobsApi}
        onEdit={handleEdit}
        applicationsPath="/admin/applications"
      />
    </div>
  );
};

export default AdminJobs;
