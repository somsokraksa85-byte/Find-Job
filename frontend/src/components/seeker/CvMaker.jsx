import React, { useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { Check, Pencil, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useSeekerProfile } from "@/hooks/useSeekerProfile";
import CvPaper from "./CvPaper";

const COLORS = [
  ["#1b1340", "ខៀវចាស់"],
  ["#4b369d", "ស្វាយ"],
  ["#0f5c4a", "បៃតង"],
  ["#9f1239", "ក្រហម"],
  ["#1f2937", "ខ្មៅ"],
];

const Maker = () => {
  const { profile, failed } = useSeekerProfile();
  const [color, setColor] = useState(COLORS[0][0]);
  if (failed) return <p className="text-sm text-destructive">មិនអាចទាញយក Profile បានទេ សូមបិទ ហើយសាកម្តងទៀត</p>;
  if (!profile) return <Skeleton className="h-96 rounded-2xl" />;

  const empty = !profile.experiences.length && !profile.educations.length && !profile.skills.length;
  // The browser uses the title of the page as the name of the PDF
  const print = () => {
    const title = document.title;
    document.title = `CV ${profile.name}`;
    window.print();
    document.title = title;
  };
  return (
    <>
      {empty && (
        <p className="p-4 rounded-2xl bg-amber-50 text-sm font-medium text-amber-950">
          CV នេះនៅទទេ។ បន្ថែមបទពិសោធន៍ ការសិក្សា និងជំនាញក្នុង Profile របស់អ្នកជាមុនសិន។
        </p>
      )}
      <div role="group" aria-label="ពណ៌" className="flex gap-2">
        {COLORS.map(([value, name]) => (
          <button
            key={value}
            type="button"
            aria-label={name}
            title={name}
            aria-pressed={color === value}
            onClick={() => setColor(value)}
            className="size-10 grid place-items-center rounded-full text-white cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
            style={{ backgroundColor: value }}
          >
            {color === value && <Check className="size-5" />}
          </button>
        ))}
      </div>
      <div className="max-h-[50dvh] overflow-y-auto rounded-2xl border border-slate-200 shadow-inner">
        <CvPaper profile={profile} color={color} />
      </div>
      <p className="text-sm text-slate-600">ក្នុងផ្ទាំងបោះពុម្ព សូមជ្រើសរើស “Save as PDF”។ បន្ទាប់មក បង្ហោះឯកសារនោះនៅទីនេះ ដើម្បីប្រើពេលដាក់ពាក្យ។</p>
      <div className="flex flex-wrap justify-end gap-2">
        <Button asChild variant="outline" size="xl" className="max-sm:flex-1">
          <Link to="/seeker/profile">
            <Pencil /> កែ Profile
          </Link>
        </Button>
        <Button size="xl" className="max-sm:flex-1" disabled={empty} onClick={print}>
          <Printer /> រក្សាទុកជា PDF
        </Button>
      </div>
      {/* Only this part is printed, see index.css */}
      {createPortal(
        <div id="print-root">
          <CvPaper profile={profile} color={color} />
        </div>,
        document.body,
      )}
    </>
  );
};

/** Makes a CV from the profile, to save as PDF */
const CvMaker = ({ open, onClose }) => (
  <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
    <DialogContent className="sm:max-w-3xl max-h-[94dvh] overflow-y-auto rounded-3xl p-5 sm:p-7 gap-4">
      <div className="pr-8">
        <DialogTitle className="text-xl font-bold">CV ពី Profile របស់អ្នក</DialogTitle>
        <DialogDescription className="mt-1">ជ្រើសរើសពណ៌ រួចរក្សាទុកជា PDF</DialogDescription>
      </div>
      <Maker />
    </DialogContent>
  </Dialog>
);

export default CvMaker;
