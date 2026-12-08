import React from "react";

import { addressKey } from "./addressKey";

/** Saved-address cards plus a "use a new address" choice (fast checkout). Purely presentational. */
export default function SavedAddressPicker({ addresses, selectedId, mode, onPick, onNew }) {
  const cardCls = (active) =>
    `block border rounded-xl p-3.5 cursor-pointer transition focus-within:ring-2 focus-within:ring-primary-300 ${
      active ? "border-primary-600 bg-primary-50/60" : "border-border bg-surface hover:border-border-strong"
    }`;
  return (
    <fieldset className="space-y-3 mb-4">
      <legend className="sr-only">Delivery address</legend>
      {addresses.map((addr) => {
        const key = addressKey(addr);
        const active = mode === "saved" && selectedId === key;
        return (
          <label key={key} className={cardCls(active)}>
            <div className="flex items-start gap-3">
              <input type="radio" name="address" checked={active} onChange={() => onPick(addr)} className="mt-1 accent-primary-600" />
              <div className="min-w-0">
                <p className="font-semibold text-sm text-brand-text">
                  {addr.label || addr.type || "Address"} ({addr.phoneNumber})
                  {addr.isDefault && <span className="text-[11px] font-medium text-primary-700 bg-primary-50 border border-primary-200 px-2 py-0.5 rounded-full ml-2">Default</span>}
                </p>
                <p className="text-xs sm:text-sm text-text-secondary break-words mt-0.5">
                  {addr.street || addr.flat}, {addr.city}, {addr.state} - {addr.pincode || addr.postalCode}
                </p>
              </div>
            </div>
          </label>
        );
      })}
      <label className={cardCls(mode === "new")}>
        <div className="flex items-center gap-3">
          <input type="radio" name="address" checked={mode === "new"} onChange={onNew} className="accent-primary-600" />
          <p className="font-semibold text-sm text-brand-text">Use a new address</p>
        </div>
      </label>
    </fieldset>
  );
}
