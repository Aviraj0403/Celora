import React from "react";
import { Star } from "lucide-react";

const ReviewList = ({ reviews }) => {
  const safeReviews = Array.isArray(reviews) ? reviews : [];

  if (safeReviews.length === 0) {
    return (
      <div className="text-center py-10 bg-surface-muted/40 rounded-2xl border border-dashed border-border-strong">
        <div className="max-w-md mx-auto px-4">
          <div className="w-14 h-14 bg-surface border border-border rounded-full flex items-center justify-center mx-auto mb-3.5 text-text-muted">
            <Star size={24} strokeWidth={1.6} />
          </div>
          <h3 className="font-serif text-xl font-medium text-brand-text mb-1">No Reviews Yet</h3>
          <p className="text-sm text-text-secondary">Be the first to share your experience with this product.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h4 className="font-serif text-xl font-medium text-brand-text">
        Customer Reviews ({safeReviews.length})
      </h4>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {safeReviews.map((review) => (
          <div
            key={review._id}
            className="celora-card celora-card-interactive p-5"
          >
            <div className="flex items-start gap-3 mb-3">
              <img
                src={review?.user?.avatar || "/favicon.svg"}
                alt={review?.user?.userName || "Customer"}
                className="w-11 h-11 rounded-full object-cover border border-border-strong bg-surface-muted"
                loading="lazy"
                decoding="async"
              />
              <div className="flex-1 min-w-0">
                <h5 className="font-sans text-sm font-semibold text-brand-text truncate">
                  {review?.user?.userName || "Customer"}
                </h5>
                <div className="flex items-center gap-2 mt-1">
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: 5 }, (_, i) => (
                      <Star
                        key={i}
                        size={13}
                        className={i < review.rating ? "fill-secondary-500 text-secondary-500" : "text-border-strong"}
                      />
                    ))}
                  </div>
                  <span className="text-xs text-text-muted">
                    {new Date(review.createdAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric"
                    })}
                  </span>
                </div>
              </div>
            </div>
            <p className="text-text-secondary text-sm leading-relaxed">
              {review.comment}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ReviewList;
