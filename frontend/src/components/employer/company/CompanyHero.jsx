import React, { useRef, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { Building2, Camera, ExternalLink, ImagePlus, Link2, Loader2, Trash2 } from "lucide-react";
import { confirmDialog } from "@/components/common/ConfirmDialog";
import StatusBadge from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { errorText } from "@/hooks/useAdminList";
import { checkImage } from "@/hooks/useManagedRows";
import { shrinkImage } from "@/lib/image";
import { copyCompanyLink } from "@/lib/share";
import { COMPANY_STATUS } from "@/lib/status";
import { companies } from "@/services/api";

const IMAGES = {
  logo: { label: "ឡូហ្គោ", side: 512, type: "image/png", upload: companies.uploadLogo },
  cover: { label: "រូបគម្រប", side: 1920, type: "image/jpeg", upload: companies.uploadCover },
};

/** Pictures, name and status on top of the page. Pictures are saved at once, without the save bar. */
const CompanyHero = ({ company, name, industry, onChanged }) => {
  const input = useRef(null);
  const target = useRef("logo");
  const [busy, setBusy] = useState(null);
  const [dragging, setDragging] = useState(false);

  const pick = (image) => {
    target.current = image;
    input.current.click();
  };
  const run = async (image, work, message) => {
    setBusy(image);
    try {
      await work();
      await onChanged();
      toast.success(message);
    } catch (err) {
      toast.error(errorText(err, "មិនអាចប្តូររូបភាពបានទេ"));
    } finally {
      setBusy(null);
    }
  };
  const upload = (image, file) => {
    if (!file || !checkImage(file)) return;
    const { label, side, type, upload: send } = IMAGES[image];
    run(image, async () => send(company.id, await shrinkImage(file, side, type)), `បានប្តូរ${label}`);
  };
  const remove = async (image) => {
    const { label } = IMAGES[image];
    if (!(await confirmDialog(`តើអ្នកចង់លុប${label}មែនទេ?`, { action: "លុប" }))) return;
    run(image, () => companies.removeImage(company.id, image), `បានលុប${label}`);
  };

  const drop = company && {
    onDragOver: (event) => {
      event.preventDefault();
      setDragging(true);
    },
    onDragLeave: () => setDragging(false),
    onDrop: (event) => {
      event.preventDefault();
      setDragging(false);
      upload("cover", event.dataTransfer.files[0]);
    },
  };

  return (
    <section className="bg-white border border-slate-200 rounded-3xl overflow-hidden">
      <input
        ref={input}
        type="file"
        accept="image/*"
        hidden
        aria-label="ជ្រើសរើសរូបភាព"
        onChange={(event) => {
          upload(target.current, event.target.files[0]);
          event.target.value = "";
        }}
      />

      <div {...drop} className="relative h-36 md:h-52 bg-[#1b1340]">
        {company?.cover_image_url ? (
          <img src={company.cover_image_url} alt="រូបគម្រប" className="size-full object-cover" />
        ) : (
          <div className="size-full bg-[radial-gradient(circle,#3b2f70_1.5px,transparent_1.5px)] bg-size-[22px_22px]" />
        )}
        {(dragging || busy === "cover") && (
          <div className="absolute inset-0 flex items-center justify-center gap-2 bg-[#1b1340]/80 text-white font-semibold pointer-events-none">
            {busy ? <Loader2 className="size-6 animate-spin" /> : "ទម្លាក់រូបគម្របនៅទីនេះ"}
          </div>
        )}
        {company && (
          <div className="absolute top-3 right-3 flex gap-2">
            <Button
              type="button"
              disabled={Boolean(busy)}
              onClick={() => pick("cover")}
              className="h-10 px-4 rounded-full bg-white text-slate-900 hover:bg-slate-100"
            >
              <ImagePlus /> {company.cover_image_url ? "ប្តូររូបគម្រប" : "ដាក់រូបគម្រប"}
            </Button>
            {company.cover_image_url && (
              <Button
                type="button"
                disabled={Boolean(busy)}
                onClick={() => remove("cover")}
                aria-label="លុបរូបគម្រប"
                title="លុបរូបគម្រប"
                className="size-10 rounded-full bg-white text-rose-600 hover:bg-rose-50"
              >
                <Trash2 />
              </Button>
            )}
          </div>
        )}
      </div>

      <div className="px-5 md:px-7 pb-5 md:pb-6 flex flex-col md:flex-row md:items-end gap-4">
        <DropdownMenu>
          <DropdownMenuTrigger
            disabled={!company || Boolean(busy)}
            aria-label="ប្តូរឡូហ្គោ"
            className="group relative size-28 -mt-14 shrink-0 rounded-3xl bg-white border-4 border-white shadow-md outline-none focus-visible:ring-3 focus-visible:ring-blue-600 cursor-pointer disabled:cursor-default"
          >
            <span className="size-full rounded-2xl overflow-hidden bg-slate-50 flex items-center justify-center">
              {company?.logo_url ? (
                <img src={company.logo_url} alt="ឡូហ្គោ" className="size-full object-contain" />
              ) : (
                <Building2 className="size-10 text-slate-400" />
              )}
            </span>
            {company && (
              <span className="absolute -bottom-1.5 -right-1.5 size-10 rounded-full bg-blue-600 text-white border-3 border-white flex items-center justify-center transition-transform motion-safe:group-hover:scale-110">
                {busy === "logo" ? <Loader2 className="size-5 animate-spin" /> : <Camera className="size-5" />}
              </span>
            )}
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-48 p-1.5 rounded-xl">
            <DropdownMenuItem onSelect={() => pick("logo")} className="px-3 py-2.5 gap-3 cursor-pointer">
              <ImagePlus /> {company?.logo_url ? "ប្តូរឡូហ្គោ" : "ដាក់ឡូហ្គោ"}
            </DropdownMenuItem>
            {company?.logo_url && (
              <DropdownMenuItem variant="destructive" onSelect={() => remove("logo")} className="px-3 py-2.5 gap-3 cursor-pointer">
                <Trash2 /> លុបឡូហ្គោ
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h1 className="text-2xl font-bold text-slate-900 wrap-anywhere">{name || "ក្រុមហ៊ុនរបស់អ្នក"}</h1>
            {company && <StatusBadge map={COMPANY_STATUS} status={company.status} />}
          </div>
          <p className="mt-1 text-sm text-slate-500">
            {company ? industry || "មិនទាន់មានវិស័យ" : "រក្សាទុកព័ត៌មានជាមុនសិន បន្ទាប់មកអ្នកអាចដាក់ឡូហ្គោ និងរូបគម្រប"}
          </p>
        </div>

        {company?.status === "approved" && (
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={() => copyCompanyLink(company.id)} className="h-10 px-4 rounded-xl">
              <Link2 /> ចម្លងតំណ
            </Button>
            <Button asChild variant="outline" className="h-10 px-4 rounded-xl">
              <Link to={`/companies/${company.id}`} target="_blank">
                <ExternalLink /> មើលទំព័រ
              </Link>
            </Button>
          </div>
        )}
      </div>
    </section>
  );
};

export default CompanyHero;
