import React from "react";
import Mascot from "./Mascot";

const Loading = ({ message = "កំពុងផ្ទុក...", fullScreen = true }) => (
  <div
    role="status"
    className={`flex flex-col items-center justify-center gap-3 ${fullScreen ? "min-h-[60vh]" : "py-12"}`}
  >
    <Mascot mood="search" className="w-24 h-24" />
    <p className="text-sm font-medium text-slate-500">{message}</p>
  </div>
);

export default Loading;
