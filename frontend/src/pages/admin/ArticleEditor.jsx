import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { ArrowLeft, Heading2, ImagePlus, List, Loader2, Trash2 } from "lucide-react";
import ArticleBody from "@/components/articles/ArticleBody";
import ArticleCover from "@/components/articles/ArticleCover";
import { confirmDialog } from "@/components/common/ConfirmDialog";
import EmptyState from "@/components/common/EmptyState";
import ErrorState from "@/components/common/ErrorState";
import FormField from "@/components/common/FormField";
import ListSkeleton from "@/components/common/ListSkeleton";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { errorText } from "@/hooks/useAdminList";
import { adminArticles } from "@/services/api";

const EMPTY = { title: "", summary: "", body: "", status: "draft", cover_url: null };
const MAX = { title: 150, summary: 300, body: 20000 };
const MISSING = { title: "សូមសរសេរចំណងជើង", summary: "សូមសរសេរសេចក្តីសង្ខេប", body: "សូមសរសេរអត្ថបទ" };
const PICTURES = ["image/jpeg", "image/png", "image/webp"];

/** Puts `mark` in front of every line that is selected, or takes it away when all of them have it */
const markLines = (text, from, to, mark) => {
  const start = text.lastIndexOf("\n", from - 1) + 1;
  const next = text.indexOf("\n", to);
  const end = next === -1 ? text.length : next;
  const lines = text.slice(start, end).split("\n");
  const marked = lines.every((line) => line.startsWith(mark));
  const changed = lines.map((line) => (marked ? line.slice(mark.length) : mark + line.replace(/^(## |- )/, ""))).join("\n");
  return { text: text.slice(0, start) + changed + text.slice(end), cursor: start + changed.length };
};

const Editor = ({ article }) => {
  const navigate = useNavigate();
  const [form, setForm] = useState(article);
  const [picture, setPicture] = useState(null); // { file, url } of a new cover
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(null); // the status that is being saved
  const [preview, setPreview] = useState(false);
  const text = useRef(null);
  const file = useRef(null);
  const changed = Boolean(picture) || ["title", "summary", "body", "cover_url"].some((key) => form[key] !== article[key]);

  useEffect(() => {
    if (!changed) return undefined;
    const ask = (event) => event.preventDefault();
    window.addEventListener("beforeunload", ask);
    return () => window.removeEventListener("beforeunload", ask);
  }, [changed]);
  useEffect(() => () => picture && URL.revokeObjectURL(picture.url), [picture]);

  const set = (key, value) => {
    setForm((now) => ({ ...now, [key]: value }));
    setErrors((now) => ({ ...now, [key]: undefined }));
  };
  const mark = (sign) => {
    const area = text.current;
    const next = markLines(form.body, area.selectionStart, area.selectionEnd, sign);
    if (next.text.length > MAX.body) return;
    set("body", next.text);
    requestAnimationFrame(() => {
      area.focus();
      area.setSelectionRange(next.cursor, next.cursor);
    });
  };
  const choose = (event) => {
    const chosen = event.target.files[0];
    event.target.value = "";
    if (!chosen) return;
    if (!PICTURES.includes(chosen.type)) toast.error("សូមជ្រើសរើសរូបភាព JPG, PNG ឬ WebP");
    else if (chosen.size > 5 * 1024 * 1024) toast.error("រូបភាពត្រូវតូចជាង 5 MB");
    else setPicture({ file: chosen, url: URL.createObjectURL(chosen) });
  };
  const leave = async () => {
    if (changed && !(await confirmDialog("អ្វីដែលអ្នកទើបសរសេរនឹងបាត់បង់។", { title: "ចេញដោយមិនរក្សាទុក?", action: "ចេញ", cancel: "សរសេរបន្ត" }))) return;
    navigate("/admin/articles");
  };

  const save = async (status) => {
    const wrong = Object.fromEntries(Object.keys(MISSING).filter((key) => !form[key].trim()).map((key) => [key, MISSING[key]]));
    setErrors(wrong);
    if (Object.keys(wrong).length) {
      setPreview(false);
      toast.error("សូមបំពេញកន្លែងដែលនៅខ្វះ");
      return;
    }
    const values = { title: form.title.trim(), summary: form.summary.trim(), body: form.body.trim(), status };
    if (picture) values.cover = picture.file;
    else if (article.cover_url && !form.cover_url) values.remove_cover = 1;
    setSaving(status);
    try {
      await (article.id ? adminArticles.update(article.id, values) : adminArticles.create(values));
      toast.success(status === "published" ? "កំពុងបង្ហាញលើគេហទំព័រ" : "បានរក្សាទុក ដោយមិនបង្ហាញ");
      navigate("/admin/articles");
    } catch (err) {
      toast.error(errorText(err, "មិនអាចរក្សាទុកបានទេ សូមព្យាយាមម្តងទៀត"));
      setSaving(null);
    }
  };

  const cover = picture?.url || form.cover_url;
  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-2 min-w-0">
          <Button variant="ghost" className="size-11 rounded-full" aria-label="ត្រឡប់ក្រោយ" onClick={leave}>
            <ArrowLeft />
          </Button>
          <h1 className="text-2xl font-bold text-slate-900">{article.id ? "កែប្រែអត្ថបទ" : "អត្ថបទថ្មី"}</h1>
        </div>
        <Button variant="outline" size="xl" aria-pressed={preview} onClick={() => setPreview(!preview)}>
          {preview ? "សរសេរបន្ត" : "មើលជាមុន"}
        </Button>
      </div>

      {preview ? (
        <div className="p-5 md:p-10 bg-white border border-slate-200 rounded-3xl">
          <h2 className="text-2xl md:text-4xl font-bold leading-[1.5]! text-slate-900 break-words">{form.title || "ចំណងជើង"}</h2>
          <ArticleCover src={cover} className="mt-5 rounded-3xl" />
          <p className="my-6 text-lg md:text-xl leading-relaxed font-semibold text-slate-900 break-words">{form.summary}</p>
          <ArticleBody body={form.body} />
        </div>
      ) : (
        <div className="p-5 md:p-7 space-y-6 bg-white border border-slate-200 rounded-3xl">
          <div className="grid sm:grid-cols-[16rem_minmax(0,1fr)] items-center gap-4">
            <ArticleCover src={cover} className="rounded-2xl" />
            <div>
              <p className="font-semibold text-slate-900">រូបភាពគម្រប</p>
              <p className="mt-1 mb-3 text-sm text-slate-500">រូបភាពផ្តេក JPG, PNG ឬ WebP តូចជាង 5 MB</p>
              <input ref={file} type="file" accept={PICTURES.join()} onChange={choose} className="hidden" aria-label="រូបភាពគម្រប" />
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" className="h-11 px-4" onClick={() => file.current.click()}>
                  <ImagePlus /> {cover ? "ប្តូររូបភាព" : "ជ្រើសរើសរូបភាព"}
                </Button>
                {cover && (
                  <Button
                    variant="ghost"
                    className="h-11 px-4 text-rose-600"
                    onClick={() => {
                      setPicture(null);
                      set("cover_url", null);
                    }}
                  >
                    <Trash2 /> ដករូបភាព
                  </Button>
                )}
              </div>
            </div>
          </div>
          <FormField label="ចំណងជើង" name="title" value={form.title} maxLength={MAX.title} error={errors.title} onChange={(e) => set("title", e.target.value)} />
          <FormField
            label="សេចក្តីសង្ខេប"
            name="summary"
            type="textarea"
            value={form.summary}
            maxLength={MAX.summary}
            error={errors.summary}
            placeholder="មួយ ឬពីរប្រយោគ ដែលប្រាប់ថាអត្ថបទនេះជួយអ្វី"
            onChange={(e) => set("summary", e.target.value)}
          />
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Label htmlFor="body">អត្ថបទ</Label>
              <div className="flex gap-2">
                <Button variant="outline" className="h-10 px-3" onClick={() => mark("## ")}>
                  <Heading2 /> ចំណងជើងរង
                </Button>
                <Button variant="outline" className="h-10 px-3" onClick={() => mark("- ")}>
                  <List /> បញ្ជី
                </Button>
              </div>
            </div>
            <Textarea
              ref={text}
              id="body"
              value={form.body}
              maxLength={MAX.body}
              aria-invalid={Boolean(errors.body)}
              aria-describedby="body-help"
              onChange={(e) => set("body", e.target.value)}
              className="min-h-96 px-4 py-3 md:text-base leading-relaxed"
            />
            <p id="body-help" className={`text-sm ${errors.body ? "text-destructive" : "text-slate-500"}`}>
              {errors.body || "ទុកបន្ទាត់ទទេមួយ ដើម្បីចាប់ផ្តើមកថាខណ្ឌថ្មី"}
            </p>
          </div>
        </div>
      )}

      <div className="flex max-sm:flex-col-reverse sm:justify-end gap-2 mt-5">
        <Button variant="outline" size="xl" disabled={Boolean(saving)} onClick={() => save("draft")}>
          {saving === "draft" && <Loader2 className="animate-spin" />} រក្សាទុក ដោយមិនបង្ហាញ
        </Button>
        <Button size="xl" disabled={Boolean(saving)} onClick={() => save("published")}>
          {saving === "published" && <Loader2 className="animate-spin" />} រក្សាទុក និងបង្ហាញ
        </Button>
      </div>
    </div>
  );
};

/** Writes a new article, or changes the one in the address */
const ArticleEditor = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [article, setArticle] = useState(id ? null : EMPTY);
  const [error, setError] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!id) return undefined;
    let active = true;
    adminArticles
      .getAll()
      .then((res) => {
        if (!active) return;
        const found = res.data.data.find((item) => String(item.id) === id);
        setArticle(found || null);
        setError(found ? null : "missing");
      })
      .catch(() => active && setError("failed"));
    return () => {
      active = false;
    };
  }, [id, attempt]);

  if (error === "missing")
    return <EmptyState mood="search" title="រកមិនឃើញអត្ថបទនេះទេ" description="វាអាចត្រូវបានលុបហើយ" actionText="ត្រឡប់ទៅបញ្ជី" onAction={() => navigate("/admin/articles")} />;
  if (error) return <ErrorState message="មិនអាចទាញយកអត្ថបទបានទេ" onRetry={() => setAttempt(attempt + 1)} />;
  if (!article) return <ListSkeleton />;
  return <Editor key={article.id || "new"} article={article} />;
};

export default ArticleEditor;
