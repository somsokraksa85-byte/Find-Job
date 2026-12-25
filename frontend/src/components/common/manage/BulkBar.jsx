import React from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Buttons for the selected rows. actions: [{ label, icon, onClick, danger }] */
const BulkBar = ({ count, actions, onClear }) =>
  count > 0 && (
    <div className="sticky top-20 z-20 flex flex-wrap items-center gap-2 mb-4 p-2 pl-4 rounded-2xl bg-[#1b1340] text-white shadow-lg">
      <span className="text-sm font-semibold mr-auto">បានជ្រើស {count}</span>
      {actions.map(({ label, icon: Icon, onClick, danger }) => (
        <Button
          key={label}
          variant="ghost"
          size="lg"
          className={`hover:bg-white/15 ${danger ? "text-rose-300 hover:text-rose-200" : "hover:text-white"}`}
          onClick={onClick}
        >
          <Icon /> {label}
        </Button>
      ))}
      <Button variant="ghost" size="icon-lg" className="hover:bg-white/15 hover:text-white" aria-label="ឈប់ជ្រើស" onClick={onClear}>
        <X />
      </Button>
    </div>
  );

export default BulkBar;
