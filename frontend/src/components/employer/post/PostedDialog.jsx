import React from "react";
import { Link } from "react-router-dom";
import { ExternalLink, Link2 } from "lucide-react";
import Confetti from "@/components/common/Confetti";
import Mascot from "@/components/common/Mascot";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { copyJobLink } from "@/lib/share";

/** Celebration after a job went online. edited: it was changed, not new. */
const PostedDialog = ({ open, job, edited, onClose }) => (
  <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
    <DialogContent className="sm:max-w-md overflow-hidden rounded-3xl p-8 text-center">
      <Confetti />
      <Mascot mood="party" className="w-32 h-32 mx-auto" />
      <DialogTitle className="text-2xl font-bold">ការងាររបស់អ្នកផ្សាយហើយ!</DialogTitle>
      <DialogDescription className="text-base leading-relaxed">
        <b className="text-slate-900">{job?.title}</b> អាចឱ្យអ្នកស្វែងរកការងារឃើញ និងដាក់ពាក្យបានហើយ។ ចែករំលែកតំណ ដើម្បីទទួលបានបេក្ខជនលឿន។
      </DialogDescription>
      <div className="grid grid-cols-2 gap-2 mt-2">
        <Button size="xl" onClick={() => copyJobLink(job.id)}>
          <Link2 /> ចម្លងតំណ
        </Button>
        <Button asChild size="xl" variant="outline">
          <Link to={`/jobs/${job?.id}`} target="_blank">
            <ExternalLink /> មើលការងារ
          </Link>
        </Button>
        <Button size="xl" variant="ghost" onClick={onClose}>
          {edited ? "បិទ" : "ប្រកាសមួយទៀត"}
        </Button>
        <Button asChild size="xl" variant="ghost">
          <Link to="/employer/jobs">ការងាររបស់ខ្ញុំ</Link>
        </Button>
      </div>
    </DialogContent>
  </Dialog>
);

export default PostedDialog;
