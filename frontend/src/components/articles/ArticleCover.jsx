import React, { useState } from "react";
import { Lightbulb } from "lucide-react";

/** The picture of an article, or a yellow light bulb when there is none */
const ArticleCover = ({ src, className = "" }) => {
  const [broken, setBroken] = useState(null);
  return (
    <span className={`block aspect-video overflow-hidden bg-slate-100 ${className}`}>
      {src && broken !== src ? (
        <img src={src} alt="" onError={() => setBroken(src)} className="size-full object-cover" />
      ) : (
        <span className="size-full flex items-center justify-center bg-[#ffc629]">
          <Lightbulb className="size-1/4 text-[#1b1340]" strokeWidth={1.5} />
        </span>
      )}
    </span>
  );
};

export default ArticleCover;
