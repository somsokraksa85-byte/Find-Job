import React from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Stays at the bottom of the screen while something is not saved yet */
const SaveBar = ({ count, saving, onSave, onCancel, action = "រក្សាទុក" }) => (
  <div
    role="status"
    className="sticky bottom-20 md:bottom-4 z-20 mt-5 flex flex-wrap items-center justify-between gap-3 p-3 pl-5 rounded-2xl bg-[#1b1340] text-white shadow-lg motion-safe:animate-in fade-in slide-in-from-bottom-6 duration-300"
  >
    <p className="text-sm font-semibold">មិនទាន់រក្សាទុក ({count})</p>
    <div className="flex gap-2">
      <Button
        type="button"
        variant="ghost"
        size="xl"
        disabled={saving}
        className="text-white hover:bg-white/10 hover:text-white"
        onClick={onCancel}
      >
        បោះបង់
      </Button>
      <Button
        type="button"
        size="xl"
        disabled={saving}
        onClick={onSave}
        className="bg-[#ffc629] text-[#1b1340] hover:bg-[#ffd45c]"
      >
        {saving && <Loader2 className="animate-spin" />}
        {action}
      </Button>
    </div>
  </div>
);

export default SaveBar;
