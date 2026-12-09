import React from "react";
import { Sparkles } from "lucide-react";

const stripItems = [
  "100% Authentic Beauty",
  "Makeup",
  "Velvet Lips",
  "Skincare Rituals",
  "Haircare",
  "Signature Fragrance",
];

export default function FloatingNewArrival() {
  return (
    <>
      <style>{`
        @keyframes beauty-strip-scroll {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
      `}</style>
      <div className="w-full overflow-hidden border-b border-primary-100 bg-primary-50 py-2">
        <div className="flex w-max items-center whitespace-nowrap animate-[beauty-strip-scroll_38s_linear_infinite] hover:[animation-play-state:paused] motion-reduce:animate-none">
          {[0, 1].map((copy) => (
            <div
              key={copy}
              aria-hidden={copy === 1 ? true : undefined}
              className="flex min-w-[100vw] shrink-0 items-center justify-around gap-8 px-4"
            >
              {stripItems.map((item) => (
                <span
                  key={item}
                  className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-primary-800 md:text-[12.5px]"
                >
                  <Sparkles size={12} aria-hidden="true" className="text-primary-600" />
                  {item}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
