import React from "react";
import { Loader2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * Always at the bottom of the screen: save, and put online.
 * saving: null, "save" or "publish". publish is the label of the yellow button, empty when the job is online already.
 */
const PostBar = ({ note, saving, save, canSave, onSave, publish, canPublish, onPublish, onCancel }) => (
  <div className="sticky bottom-20 md:bottom-4 z-20 mt-5 flex flex-wrap items-center justify-between gap-3 p-3 md:pl-5 rounded-2xl bg-[#1b1340] text-white shadow-lg">
    <p role="status" className="hidden md:block text-sm text-white/80">
      {note}
    </p>
    <div className="flex gap-2 w-full md:w-auto">
      {onCancel && (
        <Button type="button" variant="ghost" size="xl" disabled={Boolean(saving)} onClick={onCancel} className="max-md:px-3 text-white hover:bg-white/10 hover:text-white">
          បោះបង់
        </Button>
      )}
      <Button
        type="button"
        size="xl"
        disabled={Boolean(saving) || !canSave}
        onClick={onSave}
        className={`max-md:flex-1 max-md:px-3 ${publish ? "bg-white/10 text-white hover:bg-white/20" : "bg-[#ffc629] text-[#1b1340] hover:bg-[#ffd45c]"}`}
      >
        {saving === "save" && <Loader2 className="animate-spin" />}
        {save}
      </Button>
      {publish && (
        <Button
          type="button"
          size="xl"
          disabled={Boolean(saving) || !canPublish}
          onClick={onPublish}
          className="max-md:flex-1 max-md:px-3 bg-[#ffc629] text-[#1b1340] hover:bg-[#ffd45c]"
        >
          {saving === "publish" ? <Loader2 className="animate-spin" /> : <Send />}
          {publish}
        </Button>
      )}
    </div>
  </div>
);

export default PostBar;
