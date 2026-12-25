import React from "react";
import { Link } from "react-router-dom";
import Confetti from "../common/Confetti";
import Mascot from "../common/Mascot";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

/** Celebration after a job application was sent */
const ApplySuccessDialog = ({ open, onOpenChange, job }) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="sm:max-w-md overflow-hidden rounded-3xl p-8 text-center">
      <Confetti />
      <Mascot mood="party" className="w-32 h-32 mx-auto" />
      <DialogTitle className="text-2xl font-bold">ដាក់ពាក្យជោគជ័យ!</DialogTitle>
      <DialogDescription className="text-base leading-relaxed">
        ពាក្យសុំការងារ <b className="text-slate-900">{job?.title}</b> ត្រូវបានផ្ញើទៅ {job?.company?.name} ហើយ។
        សូមសំណាងល្អ!
      </DialogDescription>
      <div className="grid sm:grid-cols-2 gap-2 mt-2">
        <Button asChild size="xl" variant="outline">
          <Link to="/jobs">រកការងារទៀត</Link>
        </Button>
        <Button asChild size="xl">
          <Link to="/seeker/applications">មើលពាក្យសុំ</Link>
        </Button>
      </div>
    </DialogContent>
  </Dialog>
);

export default ApplySuccessDialog;
