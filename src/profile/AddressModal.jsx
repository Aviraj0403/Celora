import React, { useState, useEffect } from "react";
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
  <div className="fixed inset-0 z-[9999] flex items-end justify-center bg-black/50 sm:items-center sm:p-4" onClick={onClose}>
    <div onClick={(e) => e.stopPropagation()} className="flex max-h-[92dvh] w-full max-w-2xl flex-col bg-brand-bg" role="dialog" aria-modal="true" aria-label={formMode === "edit" ? "Edit address" : "Add address"}>
      <div className="flex items-center justify-between border-b border-brand-text/10 pl-5 pr-2">
        <h2 className="py-4 text-xl">{formMode === "edit" ? "Edit address" : "Add address"}</h2>
        <button type="button" onClick={onClose} className="grid size-11 cursor-pointer place-items-center text-lg" aria-label="Close">✕</button>
      </div>
      <div className="flex-1 overflow-y-auto">
        <AddressSidebar isOpen={true} onClose={onClose} address={currentAddress} refreshAddresses={handleSidebarSuccess} embedded={true} />
      </div>
    </div>
  </div>
);

}
