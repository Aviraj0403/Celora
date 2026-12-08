import React from "react";
import { createPortal } from "react-dom";
import { motion as Motion, AnimatePresence } from "framer-motion";
import { CheckCircle2 } from "lucide-react";

export default function AddedToBagModal({ open, productName, subtitle, onViewBag, onClose }) {
  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <Motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
          className="fixed inset-0 z-[9999] flex items-center justify-center p-4 backdrop-blur-sm bg-surface-plum/45"
        >
          <Motion.div
            initial={{ opacity: 0, scale: 0.94, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 8 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-surface rounded-2xl p-6 sm:p-7 shadow-2xl max-w-sm w-full text-center border border-border"
          >
            <div className="w-14 h-14 rounded-full bg-success-bg text-success-text border border-success-border flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 size={26} strokeWidth={1.8} />
            </div>
            <h4 className="font-serif text-2xl font-medium text-brand-text mb-1.5 leading-tight">
              Added to Bag
            </h4>
            <p className="text-sm text-text-secondary mb-6 px-2 line-clamp-2">
              {subtitle || `"${productName}" has been added to your bag.`}
            </p>
            <div className="flex gap-3 w-full">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onViewBag();
                }}
                className="flex-1 celora-btn-primary h-11 text-xs uppercase tracking-wider"
              >
                View Bag
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onClose();
                }}
                className="flex-1 celora-btn-secondary h-11 text-xs uppercase tracking-wider"
              >
                Continue
              </button>
            </div>
          </Motion.div>
        </Motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
