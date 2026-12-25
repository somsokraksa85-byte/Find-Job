import React from "react";
import { Skeleton } from "@/components/ui/skeleton";

const ListSkeleton = ({ rows = 4 }) => (
  <div className="space-y-4" role="status" aria-label="កំពុងផ្ទុក">
    <Skeleton className="h-8 w-56 mb-6" />
    {Array.from({ length: rows }, (_, index) => (
      <div key={index} className="bg-white border border-slate-200 rounded-2xl p-5 flex gap-4">
        <Skeleton className="w-12 h-12 rounded-full shrink-0" />
        <div className="flex-1 space-y-2.5">
          <Skeleton className="h-5 w-1/2" />
          <Skeleton className="h-4 w-1/3" />
        </div>
      </div>
    ))}
  </div>
);

export default ListSkeleton;
