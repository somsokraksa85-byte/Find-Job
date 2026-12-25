import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { confirmDialog } from "../../components/common/ConfirmDialog";
import EmptyState from "../../components/common/EmptyState";
import ErrorState from "../../components/common/ErrorState";
import ListSkeleton from "../../components/common/ListSkeleton";
import Mascot from "../../components/common/Mascot";
import JobForm from "../../components/employer/post/JobForm";
import JobPreview from "../../components/employer/post/JobPreview";
import JobSide from "../../components/employer/post/JobSide";
import PostBar from "../../components/employer/post/PostBar";
import PostedDialog from "../../components/employer/post/PostedDialog";
import { EditHero, NewHero } from "../../components/employer/post/PostHero";
import { useAuth } from "../../context/AuthContext";
import { goToField } from "../../lib/form";
import { FIELD_ORDER, findErrors, toData, toForm } from "../../lib/jobForm";
import { dayFromToday, jobStatus } from "../../lib/jobs";
import { categories, companies, jobs, jobTypes, skills } from "../../services/api";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const data = async (request) => (await request).data.data;
/** Nothing there is a normal answer, for example before the company is made */
const orNull = (request) => data(request).catch((err) => (err.response?.status === 404 ? null : Promise.reject(err)));

// The server answers in English
const SERVER_ERRORS = {
  category_id: "ប្រភេទនេះលែងមានទៀតហើយ សូមជ្រើសរើសមួយទៀត",
  skills: "ជំនាញមួយលែងមានទៀតហើយ សូមដកវាចេញ",
  salary_max: "ត្រូវតែស្មើ ឬច្រើនជាងប្រាក់ខែទាបបំផុត",
};

const readDraft = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
};

const JobEditor = ({ id }) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  // /employer/post-job?copy=12 starts with the texts of job 12
  const [copyId] = useState(() => (id ? null : params.get("copy")));
  const draftKey = `orkas:new-job:${user?.id}`;

  const [page, setPage] = useState(null);
  const [failed, setFailed] = useState(null);
  const [job, setJob] = useState(null);
  const [base, setBase] = useState(null);
  const [form, setForm] = useState(null);
  const [restored, setRestored] = useState(false);
  // undefined: as it was, null: take it away, otherwise the new { file, url }
  const [image, setImage] = useState(undefined);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(null);
  const [previewing, setPreviewing] = useState(false);
  const [posted, setPosted] = useState({ open: false, job: null });

  const lastLoad = useRef(0);
  const load = useCallback(async () => {
    // Only the newest load may fill the form
    const turn = ++lastLoad.current;
    let draft = id ? null : readDraft(draftKey);
    setFailed(null);
    try {
      const [company, categoryList, types, skillList, found, oldJobs, source] = await Promise.all([
        orNull(companies.getEmployerCompany()),
        data(categories.getAll()),
        data(jobTypes.getAll()),
        data(skills.getAll()),
        id ? data(jobs.getEmployerJob(id)) : null,
        id ? [] : data(jobs.getEmployerJobs()),
        copyId ? orNull(jobs.getEmployerJob(copyId)) : null,
      ]);
      const start = id ? toForm(found) : { ...toForm(null), location: company?.province || company?.city || "" };
      if (turn !== lastLoad.current) return;
      const copied =
        source &&
        (!draft || (await confirmDialog("អ្នកមានការងារមួយដែលសរសេរមិនទាន់ចប់។ វានឹងត្រូវជំនួស។", { action: "ជំនួស" })));
      if (turn !== lastLoad.current) return;
      if (copied) draft = { ...toForm(source), deadline: dayFromToday(30) };
      setPage({ company, oldJobs, lists: { categories: categoryList, types, skills: skillList } });
      setJob(found);
      setBase(start);
      setForm({ ...start, ...draft });
      setRestored(Boolean(draft) && !copied);
      if (copyId) setParams({}, { replace: true });
    } catch (err) {
      console.error("Error loading the job form:", err);
      setFailed(err.response?.status === 404 ? "missing" : "error");
    }
    // setParams changes with every address, and must not load the page again
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, draftKey, copyId]);

  useEffect(() => {
    load();
  }, [load]);

  const changed = Boolean(form) && !same(form, base);
  const unsaved = changed || image !== undefined;

  // What is written for a new job stays in this browser until it is saved
  useEffect(() => {
    if (id || !form) return;
    if (changed) localStorage.setItem(draftKey, JSON.stringify(form));
    else localStorage.removeItem(draftKey);
  }, [id, form, changed, draftKey]);

  // The browser asks before closing a page with changes that would be lost
  const losing = id ? unsaved : Boolean(image);
  useEffect(() => {
    if (!losing) return undefined;
    const ask = (event) => event.preventDefault();
    window.addEventListener("beforeunload", ask);
    return () => window.removeEventListener("beforeunload", ask);
  }, [losing]);

  useEffect(() => () => image?.url && URL.revokeObjectURL(image.url), [image]);

  const shown = useMemo(() => {
    if (!form) return null;
    const { lists, company } = page;
    const pay = form.pay === "range";
    return {
      ...form,
      id: job?.id || 0,
      title: form.title.trim() || "ចំណងជើងការងារ",
      location: form.location.trim() || "ទីតាំង",
      salary_min: pay ? form.salary_min : null,
      salary_max: pay ? form.salary_max : null,
      image_url: image === undefined ? job?.image_url : image?.url,
      created_at: job?.created_at,
      company,
      category: lists.categories.find((item) => String(item.id) === form.category_id),
      job_type: lists.types.find((item) => String(item.id) === form.job_type_id),
      skills: lists.skills.filter((skill) => form.skills.includes(skill.id)),
    };
  }, [form, page, job, image]);

  if (failed === "missing")
    return (
      <EmptyState
        mood="search"
        title="រកមិនឃើញការងារនេះទេ"
        description="ការងារនេះប្រហែលជាត្រូវបានលុបហើយ។"
        actionText="ការងាររបស់ខ្ញុំ"
        onAction={() => navigate("/employer/jobs")}
      />
    );
  if (failed) return <ErrorState message="មិនអាចបើកទំព័រនេះបានទេ" onRetry={load} />;
  if (!form) return <ListSkeleton />;

  const { company, oldJobs, lists } = page;
  if (!company)
    return (
      <section className="flex flex-col items-center px-5 py-14 bg-white border border-slate-200 rounded-3xl text-center">
        <Mascot className="size-28" />
        <h1 className="mt-4 text-xl font-bold text-slate-900">បង្កើតក្រុមហ៊ុនជាមុនសិន</h1>
        <p className="mt-2 max-w-md leading-relaxed text-slate-600">
          អ្នកស្វែងរកការងារចង់ដឹងថាពួកគេនឹងធ្វើការជាមួយអ្នកណា។ បំពេញព័ត៌មានក្រុមហ៊ុន រួចត្រឡប់មកប្រកាសការងារ។
        </p>
        <Button asChild size="xl" className="mt-6">
          <Link to="/employer/company">បង្កើតក្រុមហ៊ុន</Link>
        </Button>
      </section>
    );

  const approved = company.status === "approved";
  const online = Boolean(job) && jobStatus(job) === "published";

  const set = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    // The two pay fields are checked together
    const cleared = /^(pay|salary)/.test(name) ? { salary_min: undefined, salary_max: undefined } : { [name]: undefined };
    setErrors((prev) => ({ ...prev, ...cleared }));
  };
  const field = (name) => ({
    name,
    value: form[name],
    error: errors[name],
    onChange: (event) => set(name, event.target.value),
  });
  const showErrors = (found) => {
    setErrors(found);
    toast.error("សូមពិនិត្យប្រអប់ដែលមានពណ៌ក្រហម");
    goToField(FIELD_ORDER.find((name) => found[name]));
  };

  const reset = (next = base) => {
    setForm(next);
    setImage(undefined);
    setErrors({});
    setRestored(false);
  };
  /** Asks first when texts would be lost */
  const replace = async (next, message) => {
    const written = ["title", "description", "responsibilities", "requirements"].some((name) => form[name].trim());
    if (written && !(await confirmDialog("អត្ថបទដែលអ្នកបានសរសេរនឹងត្រូវជំនួស។", { action: "ជំនួស" }))) return;
    setForm((prev) => ({ ...prev, ...next }));
    setErrors({});
    setRestored(false);
    toast.success(message);
  };
  const applyTemplate = ({ label, category, ...texts }) => {
    const found = lists.categories.find((item) => item.slug === category);
    replace({ ...texts, category_id: found ? String(found.id) : form.category_id }, `បានដាក់គំរូ “${label}”`);
  };
  const copyJob = async ({ id: oldId }) => {
    try {
      const old = await data(jobs.getEmployerJob(oldId));
      replace({ ...toForm(old), deadline: dayFromToday(30) }, "បានចម្លងការងារ");
    } catch {
      toast.error("មិនអាចចម្លងការងារនេះបានទេ");
    }
  };
  const startAgain = async () => {
    if (await confirmDialog("អ្វីដែលអ្នកបានសរសេរនឹងត្រូវលុប។", { action: "ចាប់ផ្តើមថ្មី" })) reset();
  };

  /** Sends the picture after the job. Gives what changed in the job, or null when it failed. */
  const saveImage = async (jobId) => {
    if (image === undefined) return {};
    try {
      return await data(image ? jobs.uploadImage(jobId, image.file) : jobs.removeImage(jobId));
    } catch {
      toast.error("ការងារបានរក្សាទុក ប៉ុន្តែរូបភាពមិនបានទេ សូមព្យាយាមដាក់រូបភាពម្តងទៀត");
      return null;
    }
  };

  const save = async (publish) => {
    if (saving) return;
    const found = findErrors(form, publish || online);
    if (Object.keys(found).length) return showErrors(found);

    setSaving(publish ? "publish" : "save");
    setErrors({});
    try {
      const values = toData(form);
      if (!id) {
        const next = await data(jobs.create({ ...values, status: publish ? "published" : "draft" }));
        await saveImage(next.id);
        localStorage.removeItem(draftKey);
        reset();
        if (publish) {
          setPosted({ open: true, job: next });
          setPage((prev) => ({ ...prev, oldJobs: [next, ...prev.oldJobs] }));
        } else {
          toast.success("បានរក្សាទុកជាព្រាង");
          navigate(`/employer/jobs/${next.id}/edit`);
        }
        return;
      }
      const next = await data(jobs.update(id, publish ? { ...values, status: "published" } : values));
      const picture = await saveImage(id);
      setJob((prev) => ({ ...prev, ...next, ...picture }));
      setBase(toForm(next));
      setForm(toForm(next));
      if (picture) setImage(undefined);
      if (publish) setPosted({ open: true, job: next });
      else toast.success("បានរក្សាទុកការងារ");
    } catch (err) {
      const wrong = err.response?.data?.errors;
      if (wrong) {
        // "skills.0" is about the skills
        showErrors(
          Object.fromEntries(
            Object.entries(wrong).map(([name, [text]]) => {
              const key = name.split(".")[0];
              return [key, SERVER_ERRORS[key] || text];
            }),
          ),
        );
      } else if (err.response?.status === 403) toast.error("ក្រុមហ៊ុនរបស់អ្នកមិនទាន់បានអនុម័តទេ");
      else toast.error("មិនអាចរក្សាទុកបានទេ សូមព្យាយាមម្តងទៀត");
    } finally {
      setSaving(null);
    }
  };

  const closeJob = async () => {
    if (!(await confirmDialog("អ្នកស្វែងរកការងារនឹងលែងឃើញការងារនេះ។ អ្នកអាចបើកវាវិញនៅពេលណាក៏បាន។", { action: "បិទការងារ" }))) return;
    setSaving("close");
    try {
      await jobs.updateStatus(id, { status: "closed" });
      setJob((prev) => ({ ...prev, status: "closed" }));
      toast.success("បានបិទការងារ");
    } catch {
      toast.error("មិនអាចបិទការងារបានទេ សូមព្យាយាមម្តងទៀត");
    } finally {
      setSaving(null);
    }
  };

  const draft = job?.status === "draft";
  const bar = id
    ? {
        note: unsaved ? "មានការកែប្រែមិនទាន់រក្សាទុក" : "បានរក្សាទុកទាំងអស់",
        save: "រក្សាទុក",
        canSave: unsaved,
        publish: online ? "" : draft ? "ផ្សាយការងារ" : "បើកការងារឡើងវិញ",
        canPublish: approved,
        onCancel: unsaved ? () => reset() : undefined,
      }
    : {
        note: changed ? "រក្សាទុកបណ្តោះអាសន្នក្នុងកម្មវិធីនេះ" : "ប្រអប់ដែលមាន * ត្រូវតែបំពេញ",
        save: "ទុកជាព្រាង",
        canSave: approved,
        publish: "ផ្សាយការងារ",
        canPublish: approved,
      };

  return (
    <div className="space-y-5">
      {id ? (
        <EditHero job={job} busy={Boolean(saving)} onClose={closeJob} />
      ) : (
        <NewHero oldJobs={oldJobs} onTemplate={applyTemplate} onCopy={copyJob} />
      )}

      {!approved && (
        <Alert className="border-amber-200 bg-amber-50 text-amber-900">
          <AlertTriangle />
          <AlertTitle className="font-bold">ក្រុមហ៊ុនរបស់អ្នកមិនទាន់បានអនុម័តទេ</AlertTitle>
          <AlertDescription className="text-amber-900">
            អ្នកអាចផ្សាយការងារបាន បន្ទាប់ពីអ្នកគ្រប់គ្រងអនុម័ត។ {!id && "អ្វីដែលអ្នកសរសេរនៅទីនេះ នឹងរក្សាទុកក្នុងកម្មវិធីនេះ។"}
          </AlertDescription>
        </Alert>
      )}

      {restored && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 rounded-2xl border border-blue-200 bg-blue-50">
          <p className="text-sm font-semibold text-blue-900">យើងបានយកអ្វីដែលអ្នកសរសេរមុននេះមកវិញ។</p>
          <Button type="button" variant="outline" size="lg" onClick={startAgain}>
            <RotateCcw /> ចាប់ផ្តើមថ្មី
          </Button>
        </div>
      )}

      <div className="grid xl:grid-cols-[minmax(0,1fr)_340px] gap-5 items-start">
        {/* Enter in a field must not put a half written job online */}
        <form onSubmit={(event) => event.preventDefault()} noValidate className="min-w-0">
          <JobForm
            form={form}
            errors={errors}
            set={set}
            field={field}
            lists={lists}
            place={company.province || company.city}
            imageUrl={shown.image_url}
            onImage={(file) =>
              // Taking away a picture that was never sent changes nothing
              setImage(file ? { file, url: URL.createObjectURL(file) } : job?.image_url ? null : undefined)
            }
          />
          <PostBar {...bar} saving={saving} onSave={() => save(false)} onPublish={() => save(true)} />
        </form>
        <JobSide form={form} job={shown} onPreview={() => setPreviewing(true)} />
      </div>

      <JobPreview open={previewing} onOpenChange={setPreviewing} job={shown} />
      <PostedDialog
        {...posted}
        edited={Boolean(id)}
        onClose={() => {
          setPosted((prev) => ({ ...prev, open: false }));
          if (!id) window.scrollTo({ top: 0 });
        }}
      />
    </div>
  );
};

/** New job, or changing one. The key starts a fresh form for every job. */
const EmployerPostJob = () => {
  const { id } = useParams();
  return <JobEditor key={id || "new"} id={id} />;
};

export default EmployerPostJob;
