import React, { useRef, useState } from "react";
import toast from "react-hot-toast";
import { ImagePlus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { checkImage } from "@/hooks/useManagedRows";
import { shrinkImage } from "@/lib/image";

/** Picture on top of the job page. It is sent when the job is saved. onChange gets a file, or null to take it away. */
const ImageField = ({ url, onChange }) => {
  const input = useRef(null);
  const [dragging, setDragging] = useState(false);

  const take = async (file) => {
    if (!file || !checkImage(file)) return;
    try {
      onChange(await shrinkImage(file, 1600));
    } catch {
      toast.error("មិនអាចបើករូបភាពនេះបានទេ");
    }
  };
  const drop = {
    onDragOver: (event) => {
      event.preventDefault();
      setDragging(true);
    },
    onDragLeave: () => setDragging(false),
    onDrop: (event) => {
      event.preventDefault();
      setDragging(false);
      take(event.dataTransfer.files[0]);
    },
  };

  return (
    <div {...drop}>
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        hidden
        aria-label="ជ្រើសរើសរូបភាព"
        onChange={(event) => {
          take(event.target.files[0]);
          event.target.value = "";
        }}
      />
      {url ? (
        <div className="relative">
          <img src={url} alt="រូបភាពការងារ" className="w-full h-44 md:h-60 object-cover rounded-xl" />
          <div className="absolute top-3 right-3 flex gap-2">
            <Button id="image" type="button" onClick={() => input.current.click()} className="h-10 px-4 rounded-full bg-white shadow-md text-slate-900 hover:bg-slate-100">
              <ImagePlus /> ប្តូរ
            </Button>
            <Button
              type="button"
              onClick={() => onChange(null)}
              aria-label="លុបរូបភាព"
              title="លុបរូបភាព"
              className="size-10 rounded-full bg-white shadow-md text-rose-600 hover:bg-rose-50"
            >
              <Trash2 />
            </Button>
          </div>
        </div>
      ) : (
        <button
          id="image"
          type="button"
          onClick={() => input.current.click()}
          className={`w-full py-8 px-4 flex flex-col items-center gap-2 rounded-xl border-2 border-dashed text-center transition-colors cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
            dragging ? "border-blue-500 bg-blue-50" : "border-slate-300 hover:border-blue-400 hover:bg-slate-50"
          }`}
        >
          <ImagePlus className="size-7 text-blue-600" />
          <span className="text-sm font-semibold text-slate-900">ជ្រើសរើស ឬទម្លាក់រូបភាពនៅទីនេះ</span>
          <span className="text-sm text-slate-500">JPG, PNG ឬ WebP តូចជាង 5MB</span>
        </button>
      )}
    </div>
  );
};

export default ImageField;
