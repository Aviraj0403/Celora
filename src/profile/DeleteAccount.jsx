import React from "react";
import { Trash2 } from "lucide-react";

export default function DeleteAccount() {
  return (
    <div className="max-w-xl">
      <h1 className="font-serif text-2xl sm:text-3xl font-medium text-brand-text mb-2">Delete Account</h1>
      <p className="text-text-secondary text-sm mb-6">
        Permanently delete your account and all related data. This action cannot be undone.
      </p>

      <div className="celora-card p-6 sm:p-8 bg-danger-bg/45 border-danger-border flex flex-col items-center text-center">
        <div className="w-12 h-12 rounded-full bg-danger-bg border border-danger-border flex items-center justify-center text-danger-text mb-4">
          <Trash2 size={22} />
        </div>
        <p className="text-brand-text text-sm font-medium mb-5">
          Are you sure you want to delete your account?
        </p>
        <button className="bg-danger-text hover:opacity-90 text-white px-6 py-2.5 rounded-xl text-xs font-semibold uppercase tracking-wider transition">
          Delete Account
        </button>
      </div>
    </div>
  );
}
