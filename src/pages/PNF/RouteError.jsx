import React, { useEffect } from "react";
import { useRouteError } from "react-router-dom";
import { isChunkError, reloadOnce } from "../../utils/chunkReload";

/** Shown when a page fails to load. A stale build after a deploy refreshes itself once; anything else gets a plain message. */
export default function RouteError() {
  const error = useRouteError();
  const stale = isChunkError(error);

  useEffect(() => {
    if (stale) reloadOnce();
    else console.error("Route error:", error);
  }, [stale, error]);

  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-brand-bg px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-8 text-center">
        <h1 className="font-serif text-2xl font-medium text-brand-text">
          {stale ? "Updating the store" : "This page did not load"}
        </h1>
        <p className="mt-2 text-sm text-text-secondary">
          {stale ? "We just released an update. Refreshing now." : "Something went wrong on our side. Please try again."}
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <button type="button" onClick={() => window.location.reload()} className="celora-btn-primary px-6 text-xs uppercase tracking-wider">
            Reload
          </button>
          <a href="/" className="inline-flex min-h-12 items-center px-4 text-xs font-semibold uppercase tracking-wider text-text-secondary hover:text-brand-text">
            Home
          </a>
        </div>
      </div>
    </div>
  );
}
