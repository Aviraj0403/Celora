import React, { useState, useEffect } from "react";
import { X } from "lucide-react";
import AddressSidebar from "../checkout/AddressSidebar";

export default function AddressModal({ isOpen, onClose, address, onSuccess }) {
  const [formMode, setFormMode] = useState("add");
  const [currentAddress, setCurrentAddress] = useState(null);

  useEffect(() => {
    if (address) {
      setFormMode("edit");
      setCurrentAddress(address);
    } else {
      setFormMode("add");
      setCurrentAddress(null);
    }
  }, [address]);

  const handleSidebarSuccess = () => {
    onSuccess();
    onClose();
  };

  if (!isOpen) return null;

return (
  <div
    className="fixed inset-0 z-[9999] flex items-center justify-center bg-surface-plum/50 backdrop-blur-sm p-3 sm:p-6"
    onClick={onClose}
  >
    <div
      onClick={(e) => e.stopPropagation()}
      className="bg-surface w-full max-w-xl rounded-2xl border border-border shadow-2xl max-h-[90vh] flex flex-col overflow-hidden"
      role="dialog"
      aria-modal="true"
    >
      {/* Modal Header */}
      <div className="sticky top-0 z-20 bg-surface border-b border-border px-5 py-4 flex items-center justify-between">
        <h2 className="font-serif text-xl font-medium text-brand-text">
          {formMode === "edit" ? "Edit Address" : "Add New Address"}
        </h2>
        <button
          onClick={onClose}
          aria-label="Close address dialog"
          className="w-8 h-8 rounded-full flex items-center justify-center text-text-muted hover:text-brand-text hover:bg-surface-muted transition-colors"
        >
          <X size={18} />
        </button>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto">
        <AddressSidebar
          isOpen={true}
          onClose={onClose}
          address={currentAddress}
          refreshAddresses={handleSidebarSuccess}
          embedded={true}
        />
      </div>
    </div>
  </div>
);

}
