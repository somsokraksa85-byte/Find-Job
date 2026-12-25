import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const Pagination = ({ currentPage, totalPages, onPageChange }) => {
  if (totalPages <= 1) return null;

  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = 5;
    const half = Math.floor(maxVisible / 2);

    let start = Math.max(1, currentPage - half);
    let end = Math.min(totalPages, currentPage + half);

    if (end - start + 1 < maxVisible) {
      if (start === 1) end = Math.min(totalPages, start + maxVisible - 1);
      else start = Math.max(1, end - maxVisible + 1);
    }

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    return pages;
  };

  return (
    <div className="flex items-center justify-center gap-1.5 sm:gap-2 mt-8">

      {/* ប៊ូតុងត្រឡប់ក្រោយ */}
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="size-11 grid place-items-center rounded-full border border-slate-200 bg-white text-slate-700 hover:border-blue-300 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
        aria-label="ទំព័រមុន"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      {/* លេខទំព័រ */}
      {getPageNumbers().map((page) => (
        <button
          key={page}
          aria-current={currentPage === page ? "page" : undefined}
          onClick={() => onPageChange(page)}
          className={`min-w-11 h-11 px-3 rounded-full font-semibold cursor-pointer transition-colors ${
            currentPage === page
              ? "bg-[#1b1340] text-white"
              : "text-slate-700 hover:bg-slate-100"
          }`}
        >
          {page}
        </button>
      ))}

      {/* ប៊ូតុងទៅមុខ */}
      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="size-11 grid place-items-center rounded-full border border-slate-200 bg-white text-slate-700 hover:border-blue-300 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
        aria-label="ទំព័របន្ទាប់"
      >
        <ChevronRight className="w-5 h-5" />
      </button>
    </div>
  );
};

export default Pagination;
