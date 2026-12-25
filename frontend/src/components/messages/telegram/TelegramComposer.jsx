import React, { useEffect, useRef } from "react";
import { Check, FileText, Image, Paperclip, Pencil, Reply, SendHorizontal, Smile, X, Zap } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { EMOJIS, FILE_ACCEPT, messageLine } from "@/lib/chat";

const ICON = "size-11 shrink-0 grid place-items-center rounded-full text-slate-500 hover:text-blue-700 data-[state=open]:text-blue-700 cursor-pointer transition-colors outline-none focus-visible:ring-2 focus-visible:ring-blue-600";
const stay = (event) => event.preventDefault();

/**
 * Where a message is written. `about` is { mode: "reply" | "edit", item, name } while a message is answered or corrected.
 * `onFiles` gets chosen or pasted files, `onEditLast` runs on arrow-up in an empty box.
 */
const TelegramComposer = ({ value, onChange, onSend, onFiles, onEditLast, about, onCancel, quickReplies, fileLabel }) => {
  const input = useRef(null);
  const photos = useRef(null);
  const files = useRef(null);
  const editing = about?.mode === "edit";
  const ready = value.trim().length > 0;

  // Answering or correcting starts with the cursor in the box
  useEffect(() => {
    if (!about) return;
    input.current?.focus();
    const end = input.current?.value.length;
    input.current?.setSelectionRange(end, end);
  }, [about]);

  const insert = (text) => {
    const { selectionStart: start, selectionEnd: end } = input.current;
    onChange(value.slice(0, start) + text + value.slice(end));
    requestAnimationFrame(() => input.current?.setSelectionRange(start + text.length, start + text.length));
  };
  const submit = () => {
    if (ready || editing) onSend(value.trim());
    input.current?.focus();
  };
  const handleKey = (event) => {
    if (event.key === "ArrowUp" && !value && !about) {
      event.preventDefault();
      onEditLast();
    }
    // On a touch keyboard, Enter starts a new line
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
    if (window.matchMedia("(pointer: coarse)").matches) return;
    event.preventDefault();
    submit();
  };
  const choose = (event) => {
    onFiles([...event.target.files]);
    event.target.value = "";
  };

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
      className="shrink-0 bg-white border-t border-slate-200 pb-[env(safe-area-inset-bottom)]"
    >
      {about && (
        <div className="flex items-center gap-3 pl-4 pr-2 pt-2 motion-safe:animate-in slide-in-from-bottom-2 fade-in duration-150">
          {editing ? <Pencil className="size-5 shrink-0 text-blue-600" /> : <Reply className="size-5 shrink-0 text-blue-600" />}
          <div className="min-w-0 flex-1 pl-2.5 border-l-2 border-blue-600 text-sm leading-snug">
            <p className="font-semibold text-blue-700 truncate">{editing ? "កែសារ" : `ឆ្លើយតបទៅ ${about.name}`}</p>
            <p className="text-slate-500 truncate">{messageLine(about.item)}</p>
          </div>
          <button type="button" aria-label="បោះបង់" onClick={onCancel} className={ICON}>
            <X className="size-5" />
          </button>
        </div>
      )}
      <div className="flex items-end gap-0.5 p-1.5 md:px-3">
        <input ref={photos} type="file" accept="image/*" multiple hidden onChange={choose} data-kind="photo" />
        <input ref={files} type="file" accept={FILE_ACCEPT} multiple hidden onChange={choose} data-kind="file" />
        {!editing && (
          <DropdownMenu>
            <DropdownMenuTrigger aria-label="ភ្ជាប់ឯកសារ" title="ភ្ជាប់" className={ICON}>
              <Paperclip className="size-6" />
            </DropdownMenuTrigger>
            <DropdownMenuContent side="top" align="start" className="w-56 p-1.5 rounded-2xl" onCloseAutoFocus={stay}>
              <DropdownMenuItem onSelect={() => photos.current.click()} className="px-3 py-3 gap-3 cursor-pointer">
                <Image className="text-blue-600" /> រូបភាព
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => files.current.click()} className="px-3 py-3 gap-3 cursor-pointer">
                <FileText className="text-blue-600" /> {fileLabel}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
        <textarea
          ref={input}
          rows={1}
          maxLength={5000}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={handleKey}
          onPaste={(event) => {
            if (!event.clipboardData.files.length || editing) return;
            event.preventDefault();
            onFiles([...event.clipboardData.files]);
          }}
          aria-label="សាររបស់អ្នក"
          placeholder="សរសេរសារ..."
          className="flex-1 min-w-0 field-sizing-content min-h-11 max-h-44 px-2 py-2.5 resize-none bg-transparent outline-none text-base leading-normal placeholder:text-slate-500"
        />
        {!editing && (
          <DropdownMenu>
            <DropdownMenuTrigger aria-label="សាររហ័ស" title="សាររហ័ស" className={ICON}>
              <Zap className="size-6" />
            </DropdownMenuTrigger>
            <DropdownMenuContent side="top" align="end" className="w-80 max-w-[calc(100vw-2rem)] p-1.5 rounded-2xl" onCloseAutoFocus={stay}>
              <DropdownMenuLabel>ចុចដើម្បីដាក់ក្នុងប្រអប់សារ</DropdownMenuLabel>
              {quickReplies.map((text) => (
                <DropdownMenuItem key={text} onSelect={() => insert(text)} className="px-3 py-2.5 leading-relaxed cursor-pointer">
                  {text}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
        <Popover>
          <PopoverTrigger aria-label="រូបអារម្មណ៍" title="រូបអារម្មណ៍" className={ICON}>
            <Smile className="size-6" />
          </PopoverTrigger>
          {/* Stays open, so more than one can be chosen */}
          <PopoverContent side="top" align="end" className="w-80 max-w-[calc(100vw-1rem)] p-2 rounded-2xl" onCloseAutoFocus={stay}>
            <div className="grid grid-cols-6">
              {EMOJIS.map((emoji) => (
                <button key={emoji} type="button" onClick={() => insert(emoji)} className="h-12 rounded-xl text-3xl hover:bg-slate-100 cursor-pointer">
                  {emoji}
                </button>
              ))}
            </div>
          </PopoverContent>
        </Popover>
        <button
          type="submit"
          aria-disabled={!ready && !editing}
          aria-label={editing ? "រក្សាទុក" : "ផ្ញើសារ"}
          className="size-11 ml-1 shrink-0 grid place-items-center rounded-full bg-blue-600 text-white hover:bg-blue-700 aria-disabled:bg-slate-200 aria-disabled:text-slate-500 aria-disabled:cursor-default cursor-pointer transition motion-safe:active:scale-90 outline-none focus-visible:ring-3 focus-visible:ring-blue-400"
        >
          {editing ? <Check className="size-6" /> : <SendHorizontal className="size-5" />}
        </button>
      </div>
    </form>
  );
};

export default TelegramComposer;
