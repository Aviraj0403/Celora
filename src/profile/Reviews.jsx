import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Star, Pencil, Trash2 } from "lucide-react";
import Axios from "../utils/Axios";
import { createReview, updateReview, deleteReview, getUserReviews } from "../services/reviewApi";
import { productPath } from "../utils/productPath";
import { toast } from "react-hot-toast";

const LABELS = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];
const day = (d) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
const errText = (e, fallback) => e?.response?.data?.message || fallback;

function Stars({ value, size = 15 }) {
  return (
    <span className="inline-flex gap-0.5" role="img" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} size={size} className={n <= value ? "fill-secondary-500 text-secondary-500" : "text-border-strong"} />
      ))}
    </span>
  );
}

function StarInput({ value, onChange }) {
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  return (
    <div className="flex items-center gap-3">
      <div className="flex" onMouseLeave={() => setHover(0)} role="radiogroup" aria-label="Your rating">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            aria-label={`${n} star${n > 1 ? "s" : ""}`}
            onMouseEnter={() => setHover(n)}
            onClick={() => onChange(n)}
            className="grid h-10 w-10 place-items-center transition-transform active:scale-90"
          >
            <Star size={24} className={n <= shown ? "fill-secondary-500 text-secondary-500" : "text-border-strong"} />
          </button>
        ))}
      </div>
      <span className="text-xs font-medium text-text-muted">{LABELS[shown] || "Tap to rate"}</span>
    </div>
  );
}

/** Rating + comment form, used both to write a new review and to edit one. */
function ReviewForm({ initial, submitLabel, onSubmit, onCancel }) {
  const [rating, setRating] = useState(initial?.rating || 0);
  const [comment, setComment] = useState(initial?.comment || "");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!rating) return toast.error("Choose a star rating first.");
    if (!comment.trim()) return toast.error("Write a few words about the product.");
    setBusy(true);
    try {
      await onSubmit({ rating, comment: comment.trim() });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="mt-3 space-y-3">
      <StarInput value={rating} onChange={setRating} />
      <textarea
        rows={3}
        maxLength={2000}
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        aria-label="Your review"
        placeholder="How did it feel on your skin? Shade, finish, how long it lasted."
        className="w-full rounded-lg border border-border bg-surface px-3 py-2.5 text-sm text-brand-text placeholder:text-text-muted"
      />
      <div className="flex gap-2">
        <button type="submit" disabled={busy} className="celora-btn-primary px-5 text-xs uppercase tracking-wider">
          {busy ? "Saving..." : submitLabel}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="min-h-10 rounded-lg px-4 text-xs font-medium text-text-secondary hover:text-brand-text">
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

const Thumb = ({ product }) => (
  <img
    src={product?.pimages?.[0] || product?.image || "/placeholder-product.png"}
    alt=""
    loading="lazy"
    className="h-16 w-16 shrink-0 rounded-xl border border-border bg-surface-muted object-cover"
  />
);

export default function Reviews() {
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [mine, setMine] = useState([]);
  const [orders, setOrders] = useState([]);
  const [writing, setWriting] = useState(null); // product id being reviewed
  const [editing, setEditing] = useState(null); // review id being edited

  const load = useCallback(async () => {
    try {
      const [rv, od] = await Promise.all([getUserReviews(), Axios.get("/orders/myorders")]);
      setMine(rv.data.reviews || []);
      setOrders(od.data.orders || []);
      setFailed(false);
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Products from delivered orders the customer has not reviewed yet (each product once).
  const toReview = useMemo(() => {
    const done = new Set(mine.map((r) => String(r.product?._id)));
    const seen = new Set();
    const list = [];
    for (const o of orders) {
      if (o.orderStatus !== "Delivered") continue;
      for (const line of o.items || []) {
        const p = line.product || line.productId;
        const id = String(p?._id || "");
        if (!id || done.has(id) || seen.has(id)) continue;
        seen.add(id);
        list.push({ id, product: p, deliveredAt: o.updatedAt || o.placedAt });
      }
    }
    return list;
  }, [orders, mine]);

  const submitNew = async (productId, data) => {
    try {
      await createReview(productId, data);
      toast.success("Thank you, your review is live.");
      setWriting(null);
      await load();
    } catch (e) {
      toast.error(errText(e, "Could not save your review."));
    }
  };

  const saveEdit = async (reviewId, data) => {
    try {
      await updateReview(reviewId, data);
      toast.success("Review updated.");
      setEditing(null);
      await load();
    } catch (e) {
      toast.error(errText(e, "Could not update your review."));
    }
  };

  const remove = async (review) => {
    if (!window.confirm("Delete this review?")) return;
    try {
      await deleteReview(review.product._id, review._id);
      toast.success("Review deleted.");
      await load();
    } catch (e) {
      toast.error(errText(e, "Could not delete your review."));
    }
  };

  if (loading) {
    return (
      <div className="space-y-4" role="status" aria-label="Loading reviews">
        {[1, 2].map((i) => <div key={i} className="h-32 animate-pulse rounded-2xl border border-border bg-surface" />)}
      </div>
    );
  }

  if (failed) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-border bg-surface px-6 py-14 text-center">
        <h2 className="font-serif text-2xl font-medium text-brand-text">We could not load your reviews</h2>
        <p className="mt-2 text-sm text-text-secondary">Check your connection and try again.</p>
        <button type="button" onClick={() => { setLoading(true); load(); }} className="celora-btn-primary mt-5 px-6 text-xs uppercase tracking-wider">Try again</button>
      </div>
    );
  }

  return (
    <section className="max-w-3xl space-y-8">
      <div>
        <h1 className="font-serif text-2xl font-medium text-brand-text sm:text-3xl">Your reviews</h1>
        <p className="mt-1 text-sm text-text-secondary">Reviews help other shoppers pick their shade. You can review what has been delivered to you.</p>
      </div>

      {toReview.length > 0 && (
        <div>
          <h2 className="mb-3 text-sm font-semibold text-brand-text">Waiting for your review <span className="font-normal text-text-muted">({toReview.length})</span></h2>
          <div className="space-y-3">
            {toReview.map(({ id, product }) => (
              <div key={id} className="rounded-2xl border border-border bg-surface p-4 sm:p-5">
                <div className="flex items-center gap-3.5">
                  <Thumb product={product} />
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-sm font-medium text-brand-text">{product?.name || "Product"}</p>
                    <p className="mt-0.5 text-xs text-text-muted">Delivered</p>
                  </div>
                  {writing !== id && (
                    <button type="button" onClick={() => setWriting(id)} className="min-h-10 shrink-0 rounded-lg bg-surface-plum px-4 text-xs font-semibold text-white transition-colors hover:bg-primary-700">
                      Write review
                    </button>
                  )}
                </div>
                {writing === id && <ReviewForm submitLabel="Post review" onSubmit={(d) => submitNew(id, d)} onCancel={() => setWriting(null)} />}
              </div>
            ))}
          </div>
        </div>
      )}

      <div>
        <h2 className="mb-3 text-sm font-semibold text-brand-text">Reviews you have written <span className="font-normal text-text-muted">({mine.length})</span></h2>
        {mine.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border px-6 py-12 text-center">
            <Star size={26} strokeWidth={1.5} className="mx-auto text-text-muted" aria-hidden="true" />
            <p className="mt-3 text-sm font-medium text-brand-text">No reviews yet</p>
            <p className="mt-1 text-sm text-text-secondary">
              {toReview.length > 0 ? "Pick something from the list above to start." : "Once an order is delivered, you can review it here."}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {mine.map((r) => {
              const status = r.moderation?.status;
              return (
                <article key={r._id} className="rounded-2xl border border-border bg-surface p-4 sm:p-5">
                  <div className="flex gap-3.5">
                    <Thumb product={r.product} />
                    <div className="min-w-0 flex-1">
                      <Link to={productPath(r.product)} className="line-clamp-2 text-sm font-medium text-brand-text hover:text-primary-700">{r.product?.name}</Link>
                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                        <Stars value={r.rating} />
                        <span className="text-xs text-text-muted">{day(r.createdAt)}</span>
                        {status === "pending" && <span className="text-xs font-semibold text-amber-700">Awaiting approval</span>}
                        {status === "rejected" && <span className="text-xs font-semibold text-rose-700">Not published</span>}
                      </div>
                    </div>
                    {editing !== r._id && (
                      <div className="flex shrink-0 items-start">
                        <button type="button" onClick={() => setEditing(r._id)} aria-label="Edit review" className="grid h-10 w-10 place-items-center rounded-lg text-text-muted transition-colors hover:text-primary-600">
                          <Pencil size={16} />
                        </button>
                        <button type="button" onClick={() => remove(r)} aria-label="Delete review" className="grid h-10 w-10 place-items-center rounded-lg text-text-muted transition-colors hover:text-danger-text">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    )}
                  </div>
                  {editing === r._id ? (
                    <ReviewForm initial={r} submitLabel="Save changes" onSubmit={(d) => saveEdit(r._id, d)} onCancel={() => setEditing(null)} />
                  ) : (
                    <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-text-secondary">{r.comment}</p>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
