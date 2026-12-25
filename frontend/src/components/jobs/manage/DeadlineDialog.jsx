import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { dayFromToday, isOver, lastDay } from "@/lib/jobs";

const QUICK = [7, 30, 60];

/** Picks a last day. request: { jobs, open } where open means "turn on as well" */
const DeadlineDialog = ({ request, onClose, onSave }) => {
  const [date, setDate] = useState("");
  const [saving, setSaving] = useState(false);
  const jobs = request?.jobs || [];

  useEffect(() => {
    if (request) setDate(isOver(request.jobs[0]) ? dayFromToday(30) : lastDay(request.jobs[0]));
  }, [request]);

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    await onSave(request, date);
    setSaving(false);
  };

  return (
    <Dialog open={Boolean(request)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={submit} className="space-y-5">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold">
              {request?.open ? "បើកការងារឡើងវិញ" : "ប្តូរថ្ងៃផុតកំណត់"}
            </DialogTitle>
            <DialogDescription>
              {jobs.length === 1 ? jobs[0].title : `ការងារ ${jobs.length}`}
              {request?.open && " ផុតកំណត់ហើយ។ សូមជ្រើសរើសថ្ងៃផុតកំណត់ថ្មី។"}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="job-deadline">ថ្ងៃចុងក្រោយដែលអាចដាក់ពាក្យ</Label>
            <Input
              id="job-deadline"
              type="date"
              required
              min={dayFromToday()}
              value={date}
              onChange={(event) => setDate(event.target.value)}
              className="h-11"
            />
            <div className="flex gap-2 pt-1">
              {QUICK.map((days) => (
                <Button
                  key={days}
                  type="button"
                  size="lg"
                  variant={date === dayFromToday(days) ? "secondary" : "outline"}
                  onClick={() => setDate(dayFromToday(days))}
                >
                  +{days} ថ្ងៃ
                </Button>
              ))}
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" size="xl" onClick={onClose}>
              បោះបង់
            </Button>
            <Button type="submit" size="xl" disabled={saving}>
              {request?.open ? "បើកការងារ" : "រក្សាទុក"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default DeadlineDialog;
