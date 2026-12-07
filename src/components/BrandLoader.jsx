import React from "react";

export default function BrandLoader({ fullScreen = true }) {
  return (
    <div className={`celora-loader ${fullScreen ? "celora-loader--screen" : ""}`} role="status" aria-live="polite" aria-label="Loading Celora">
      <div className="celora-loader__content" aria-hidden="true">
        <img src="/celora-loader.svg" width="240" height="190" className="celora-loader__art" alt="" fetchPriority="high" />
        <span className="celora-loader__brand">Celora</span>
        <span className="celora-loader__caption">Glow, in your own shade.</span>
        <span className="celora-loader__status">Setting up your vanity…</span>
      </div>
    </div>
  );
}
