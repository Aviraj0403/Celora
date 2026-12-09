import React from "react";
import { Link } from "react-router-dom";

/**
 * Celora brand mark (crescent "C" medallion + wordmark).
 * variant "light" is for dark backgrounds.
 */
export default function BrandMark({ variant = "dark", size = "md", to = "/", className = "" }) {
  const sizes = {
    sm: { mark: "h-8 w-8 sm:h-9 sm:w-9", title: "text-lg sm:text-xl", cap: "text-[9.5px] sm:text-[10px]" },
    md: { mark: "h-10 w-10 sm:h-11 sm:w-11", title: "text-xl sm:text-2xl", cap: "text-[10px]" },
    lg: { mark: "h-12 w-12 sm:h-14 sm:w-14", title: "text-2xl sm:text-3xl", cap: "text-[11px]" },
  }[size];
  const light = variant === "light";

  const content = (
    <>
      <img src="/favicon.svg" alt="" aria-hidden="true" className={`shrink-0 ${sizes.mark}`} />
      <span className="leading-none">
        <strong
          className={`block font-serif font-semibold uppercase tracking-[0.16em] ${sizes.title} ${
            light ? "text-white" : "text-brand-text"
          }`}
        >
          Celora
        </strong>
        <small
          className={`mt-0.5 block whitespace-nowrap font-sans font-semibold uppercase tracking-[0.18em] ${sizes.cap} ${
            light ? "text-secondary-200" : "text-primary-600"
          }`}
        >
          Beauty Store
        </small>
      </span>
    </>
  );

  if (!to) return <span className={`flex items-center gap-2.5 ${className}`}>{content}</span>;
  return (
    <Link to={to} aria-label="Celora home" className={`flex items-center gap-2.5 ${className}`}>
      {content}
    </Link>
  );
}
