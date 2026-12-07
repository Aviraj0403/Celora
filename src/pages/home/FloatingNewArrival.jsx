import React from "react";
import { Sparkles } from "lucide-react";

const stripItems = ["Glow, in your own shade.", "Makeup", "Lips", "Skincare", "Haircare", "Fragrance"];

export default function FloatingNewArrival() {
  return (
    <>
      <style>{`
        @keyframes beauty-strip-scroll {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
      `}</style>
      <div className="w-full overflow-hidden border-y-2 border-secondary bg-[#2b1c26] py-2">
        <div className="flex w-max items-center whitespace-nowrap animate-[beauty-strip-scroll_40s_linear_infinite] hover:[animation-play-state:paused] motion-reduce:animate-none">
          {[0, 1].map((copy) => (
            <div key={copy} aria-hidden={copy === 1 ? true : undefined} className="flex min-w-[100vw] shrink-0 items-center justify-around gap-8 px-4">
              {stripItems.map((item) => (
                <span key={item} className="flex items-center gap-2 font-serif text-sm font-semibold tracking-wide text-secondary-200 md:text-base">
                  <Sparkles size={13} aria-hidden="true" className="text-secondary-300" />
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
