import React from "react";
import Pagination from "@/components/common/Pagination";
import FilterSelect from "./FilterSelect";

/** "1–12 of 25", page numbers and rows per page. Takes `paging` from useManagedRows. */
const PageFooter = ({ total, start, count, current, pages, perPage, setPage, setPerPage }) => (
  <div className="flex flex-wrap items-center justify-between gap-3 mt-4 text-sm text-slate-500">
    <span>
      {start + 1}–{start + count} ក្នុងចំណោម {total}
    </span>
    <div className="[&>div]:mt-0">
      <Pagination currentPage={current} totalPages={pages} onPageChange={setPage} />
    </div>
    <FilterSelect
      label="ចំនួនក្នុងមួយទំព័រ"
      value={perPage}
      onChange={(value) => {
        setPerPage(Number(value));
        setPage(1);
      }}
      options={[12, 24, 48].map((size) => [size, `${size} ក្នុងមួយទំព័រ`])}
    />
  </div>
);

export default PageFooter;
