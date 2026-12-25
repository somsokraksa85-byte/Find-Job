import React from "react";
import { X } from "lucide-react";

const Modal = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[9999] bg-black/70 flex items-center justify-center p-5">

      {/* Backdrop overlay click handler (Optional overlay backdrop) */}
      <div className="fixed inset-0" onClick={onClose} />

      {/* Modal Box */}
      <div className="relative bg-white rounded-2xl max-w-2xl w-full max-h-[80vh] overflow-y-auto p-6 shadow-2xl z-10 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex justify-between items-center mb-5 pb-3 border-b border-gray-200">
          <h3 className="text-xl font-bold text-gray-900 leading-snug">
            {title}
          </h3>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors border-0 bg-transparent cursor-pointer"
            aria-label="បិទ"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Body */}
        <div className="text-gray-700 text-sm leading-relaxed">{children}</div>
      </div>
    </div>
  );
};

export default Modal;
