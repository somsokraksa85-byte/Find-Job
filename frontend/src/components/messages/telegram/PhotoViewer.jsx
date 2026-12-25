import React from "react";
import { Download, X } from "lucide-react";
import { Dialog as DialogPrimitive } from "radix-ui";

const BUTTON = "size-11 grid place-items-center rounded-full bg-white/10 text-white hover:bg-white/25 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-white";

/** A photo of a chat on the whole screen */
const PhotoViewer = ({ file, onClose }) => (
  <DialogPrimitive.Root open onOpenChange={(open) => !open && onClose()}>
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/90 animate-in fade-in duration-150" />
      <DialogPrimitive.Content aria-describedby={undefined} onClick={onClose} className="fixed inset-0 z-50 grid place-items-center p-3 md:p-16 outline-none">
        <DialogPrimitive.Title className="sr-only">{file.name}</DialogPrimitive.Title>
        <img src={file.url} alt={file.name} onClick={(event) => event.stopPropagation()} className="max-w-full max-h-[calc(100dvh-7rem)] object-contain rounded-lg motion-safe:animate-in zoom-in-90 duration-200" />
        <div className="absolute top-3 right-3 flex gap-2" onClick={(event) => event.stopPropagation()}>
          {!file.url.startsWith("blob:") && (
            <a href={`${file.url}&download=1`} aria-label="ទាញយក" title="ទាញយក" className={BUTTON}>
              <Download className="size-5" />
            </a>
          )}
          <DialogPrimitive.Close aria-label="បិទ" className={BUTTON}>
            <X className="size-5" />
          </DialogPrimitive.Close>
        </div>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  </DialogPrimitive.Root>
);

export default PhotoViewer;
