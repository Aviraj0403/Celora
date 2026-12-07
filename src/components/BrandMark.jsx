import React from "react";
import { Link } from "react-router-dom";

/**
 * Celora brand mark (crescent "C" medallion + wordmark).
 * variant "light" is for dark backgrounds.
 */
export default function BrandMark({ variant = "dark", size = "md", to = "/", className = "" }) {
  const sizes = {
    sm: { mark: "h-9 w-9", title: "text-xl", cap: "text-[11px]" },
    md: { mark: "h-11 w-11", title: "text-2xl", cap: "text-[11px]" },
    lg: { mark: "h-14 w-14", title: "text-3xl", cap: "text-[11px]" },
  }[size];
  const light = variant === "light";

  const content = (
    <>
      <img src="/favicon.svg" alt="" aria-hidden="true" className={`shrink-0 ${sizes.mark}`} />
      <span className="leading-none">
        <strong
          className={`block font-serif font-semibold uppercase tracking-[0.18em] ${sizes.title} ${
            light ? "text-white" : "text-brand-text"
          }`}
        >
          Celora
        </strong>
        <small
          className={`mt-1 block whitespace-nowrap uppercase tracking-[0.2em] ${sizes.cap} ${
            light ? "text-secondary-200" : "text-primary-600"
          }`}
        >
          Your own shade
        </small>
      </span>
    </>
  );

  if (!to) return <span className={`flex items-center gap-3 ${className}`}>{content}</span>;
  return (
    <Link to={to} aria-label="Celora home" className={`flex items-center gap-3 ${className}`}>
      {content}
    </Link>
  );
}
