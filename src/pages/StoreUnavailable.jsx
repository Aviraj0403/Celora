import React from "react";
import { Store } from "lucide-react";

/**
 * Shown when the platform reports this store as suspended (API code TENANT_SUSPENDED).
 * Self-contained: makes no API calls, so it can't bounce back into the interceptor.
 */
const StoreUnavailable = () => {
  const retry = () => window.location.replace("/");

  return (
    <main
      className="flex min-h-screen items-center justify-center bg-brand-bg px-4 py-12"
      aria-labelledby="store-unavailable-title"
    >
      <section className="celora-card w-full max-w-md p-8 text-center">
        <div
          className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-warning-bg text-warning-text border border-warning-border"
          aria-hidden="true"
        >
          <Store size={26} strokeWidth={1.6} />
        </div>

        <h1 id="store-unavailable-title" className="font-serif text-3xl font-medium text-brand-text">
          We&apos;ll be back soon
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-text-secondary">
          This store is currently unavailable. Your account, orders and wallet are safe — please check back a little later.
        </p>

        <button
          type="button"
          onClick={retry}
          className="mt-7 celora-btn-primary w-full py-3 text-xs uppercase tracking-wider"
        >
          Try again
        </button>

        <p className="mt-5 text-xs text-text-muted">If you need help with an existing order, please contact the store directly.</p>
      </section>
    </main>
  );
};

export default StoreUnavailable;
