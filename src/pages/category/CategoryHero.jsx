import React from "react";

/**
 * Collection heading. When the admin uploaded a category banner it fills the card (wide image on desktop, the
 * mobile image on phones); a scrim keeps the white text readable. Without images it stays the plain card.
 */
export default function CategoryHero({ eyebrow, title, subtitle, images = [] }) {
  const [wide, narrow] = Array.isArray(images) ? images : [];
  const desktop = wide || narrow;
  const mobile = narrow || wide;
  const hasImage = Boolean(desktop || mobile);

  if (!hasImage) {
    return (
      <div className="mb-7 rounded-2xl border border-border bg-surface px-5 py-6 text-center shadow-xs sm:mb-9 sm:py-7">
        {eyebrow && <p className="celora-eyebrow mb-1.5">{eyebrow}</p>}
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-brand-text">{title}</h1>
        {subtitle && <p className="mt-2 text-xs font-medium text-text-muted">{subtitle}</p>}
      </div>
    );
  }

  return (
    <div className="relative mb-7 flex min-h-[11rem] items-end overflow-hidden rounded-2xl bg-surface-plum sm:mb-9 sm:min-h-[15rem] md:min-h-[18rem]">
      <picture className="absolute inset-0">
        {mobile && <source media="(max-width: 767px)" srcSet={mobile} />}
        <img src={desktop || mobile} alt="" className="h-full w-full object-cover" loading="eager" />
      </picture>
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-black/5" aria-hidden="true" />
      <div className="relative w-full px-5 py-6 text-center sm:px-8 sm:py-8 md:text-left">
        {eyebrow && <p className="mb-1.5 text-xs font-medium uppercase tracking-[0.14em] text-white/80">{eyebrow}</p>}
        <h1 className="font-serif text-3xl font-semibold text-white sm:text-4xl md:text-5xl">{title}</h1>
        {subtitle && <p className="mt-2 text-xs font-medium text-white/80">{subtitle}</p>}
      </div>
    </div>
  );
}
