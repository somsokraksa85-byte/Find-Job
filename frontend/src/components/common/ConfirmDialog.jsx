import React, { useEffect, useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import Mascot from "./Mascot";

let openDialog = null;

/**
 * Styled replacement for window.confirm: `if (!(await confirmDialog("..."))) return;`
 * friend: shows the Orkas friend, with everything in the middle
 */
export const confirmDialog = (
  message,
  { title = "សូមបញ្ជាក់", action = "យល់ព្រម", cancel = "បោះបង់", friend = false } = {},
) =>
  new Promise((resolve) => {
    if (openDialog) openDialog({ message, title, action, cancel, friend, resolve });
    else resolve(window.confirm(message));
  });

// Rendered once in App.jsx
const ConfirmDialog = () => {
  const [open, setOpen] = useState(false);
  const [request, setRequest] = useState(null);

  useEffect(() => {
    openDialog = (next) => {
      setRequest(next);
      setOpen(true);
    };
    return () => {
      openDialog = null;
    };
  }, []);

  const close = (answer) => {
    request?.resolve(answer);
    setOpen(false);
  };

  const friend = request?.friend;

  return (
    <AlertDialog open={open} onOpenChange={(next) => !next && close(false)}>
      {/* Jumps up softly from below. Without movement for people who turned animations off. */}
      <AlertDialogContent className="max-w-[calc(100%-2rem)] rounded-2xl duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] data-open:zoom-in-75 data-open:slide-in-from-bottom-10 data-closed:duration-150 data-closed:ease-in motion-reduce:animate-none!">
        {friend && <Mascot className="size-24 mx-auto mt-2" />}
        <AlertDialogHeader className={friend ? "place-items-center! text-center!" : ""}>
          <AlertDialogTitle className="text-lg font-bold">{request?.title}</AlertDialogTitle>
          <AlertDialogDescription className="leading-relaxed">
            {request?.message}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className={`rounded-b-2xl ${friend ? "sm:*:flex-1" : ""}`}>
          <AlertDialogCancel size="xl">{request?.cancel}</AlertDialogCancel>
          <AlertDialogAction size="xl" variant="destructive" onClick={() => close(true)}>
            {request?.action}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default ConfirmDialog;
