import React, { useState } from "react";
import { Star, CheckCircle2, Loader2 } from "lucide-react";
import { toast } from '../../utils/toast';
import { createReview } from "../../services/reviewApi";
import { useAuth } from "../../context/AuthContext";

// Review Form Component for submitting a new review
const ReviewForm = ({ productId, reviews, setReviews }) => {
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const { user } = useAuth();
  const handleSiginin = () => {
    window.location.href = "/signin";
  };
  if (!user) {
    return (
      <div className="mt-8 text-center py-10 bg-surface-muted/45 rounded-2xl border border-dashed border-border-strong">
        <div className="max-w-md mx-auto px-4">
          <div className="w-14 h-14 bg-primary-50 border border-primary-100 rounded-full flex items-center justify-center mx-auto mb-3.5 text-primary-600">
            <Star size={24} strokeWidth={1.6} />
          </div>
          <h3 className="font-serif text-2xl font-medium text-brand-text mb-1.5">Share Your Experience</h3>
          <p className="text-sm text-text-secondary mb-5">Sign in to write a review and help others make informed decisions.</p>
          <button className="celora-btn-primary text-xs uppercase tracking-wider" onClick={handleSiginin}>
            Sign In to Review
          </button>
        </div>
      </div>
    );
  }
  const hasUserReviewed = reviews?.some((review) => review.user._id === user?._id);
  if (hasUserReviewed) {
    return (
      <div className="mt-8 text-center py-10 bg-surface-muted/50 rounded-2xl border border-border">
        <div className="max-w-md mx-auto px-4">
          <div className="w-14 h-14 bg-success-bg border border-success-border text-success-text rounded-full flex items-center justify-center mx-auto mb-3.5">
            <CheckCircle2 size={24} strokeWidth={1.8} />
          </div>
          <h3 className="font-serif text-2xl font-medium text-brand-text mb-1.5">You've Already Reviewed</h3>
          <p className="text-sm text-text-secondary">Thank you for sharing your feedback. You can submit one review per product.</p>
          <p className="text-xs text-text-muted mt-3">Want to update your review? Contact our support team.</p>
        </div>
      </div>
    );
  }

  const handleSubmitReview = async () => {
    if (rating === 0) {
      toast.error("Please select a rating", {
        position: "top-right",
        autoClose: 2000,
      });
      return;
    }
    if (!comment.trim() || comment.trim().length < 20) {
      toast.error("Please write at least 20 characters", {
        position: "top-right",
        autoClose: 2000,
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const newReview = await createReview(productId, { rating, comment });
      if (newReview.success) {
        // Add the new review to the list immediately
        setReviews((prev) => [newReview.review, ...prev]);
        
        // Show success state
        setIsSubmitted(true);
        
        toast.success("Review submitted successfully!", {
          position: "top-right",
          autoClose: 2000,
        });

        // Reset form after 3 seconds
        setTimeout(() => {
          setRating(0);
          setComment("");
          setIsSubmitted(false);
        }, 3000);
      } else {
        toast.error("Failed to submit review", {
          position: "top-right",
          autoClose: 2000,
        });
      }
    } catch (error) {
      toast.error("An error occurred. Please try again.", {
        position: "top-right",
        autoClose: 2000,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Success state
  if (isSubmitted) {
    return (
      <div className="mt-8 bg-success-bg rounded-2xl p-8 border border-success-border">
        <div className="text-center max-w-md mx-auto">
          <div className="w-14 h-14 bg-surface border border-success-border text-success-text rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 size={28} strokeWidth={1.8} />
          </div>
          <h3 className="font-serif text-2xl font-medium text-brand-text mb-1.5">Thank You</h3>
          <p className="text-text-secondary text-sm mb-1">Your review has been submitted successfully.</p>
          <p className="text-xs text-text-muted">Your feedback helps others make better choices.</p>
          
          <div className="mt-5 flex justify-center gap-1">
            {Array.from({ length: 5 }, (_, i) => (
              <Star
                key={i}
                size={20}
                className={i < rating ? "fill-secondary-500 text-secondary-500" : "text-border-strong"}
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Form state
  return (
    <div className="mt-8 celora-card overflow-hidden">
      <div className="bg-surface-plum px-6 py-4 text-white">
        <h3 className="font-serif text-xl font-medium text-white">Write Your Review</h3>
        <p className="text-white/75 text-xs mt-0.5">Share your thoughts with other customers</p>
      </div>
      
      <div className="p-5 sm:p-6">
        <div className="mb-5">
          <label className="block text-xs font-semibold uppercase tracking-wider text-text-secondary mb-2.5">
            How would you rate this product?
          </label>
          <div className="flex items-center gap-2">
            {Array.from({ length: 5 }, (_, i) => (
              <button
                key={i}
                type="button"
                onMouseEnter={() => setHoveredRating(i + 1)}
                onMouseLeave={() => setHoveredRating(0)}
                onClick={() => setRating(i + 1)}
                disabled={isSubmitting}
                aria-label={`Rate ${i + 1} star`}
                className="transition-transform duration-150 hover:scale-110 disabled:opacity-50"
              >
                <Star
                  size={28}
                  className={
                    i < (hoveredRating || rating)
                      ? "fill-secondary-500 text-secondary-500"
                      : "text-border-strong"
                  }
                />
              </button>
            ))}
            {rating > 0 && (
              <span className="ml-2 text-sm font-semibold text-brand-text">
                {rating} {rating === 1 ? "Star" : "Stars"}
              </span>
            )}
          </div>
        </div>

        <div className="mb-5">
          <label className="block text-xs font-semibold uppercase tracking-wider text-text-secondary mb-2.5">
            Share your experience
          </label>
          <textarea
            className="celora-input resize-none"
            rows="4"
            placeholder="Tell us what you loved about this product, or what could be improved..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            disabled={isSubmitting}
          />
          <div className="flex justify-between items-center mt-2">
            <span className="text-xs text-text-muted">
              {comment.length} characters
            </span>
            {comment.length > 0 && comment.length < 20 && (
              <span className="text-xs text-primary-600 font-medium">
                Please write at least 20 characters
              </span>
            )}
          </div>
        </div>

        <div className="flex justify-end">
          <button
            onClick={handleSubmitReview}
            disabled={isSubmitting || rating === 0 || comment.trim().length < 20}
            className="celora-btn-primary px-7 text-xs uppercase tracking-wider"
          >
            {isSubmitting ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Submitting...
              </>
            ) : (
              "Submit Review"
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

// Review List Component (Displays all reviews for the product)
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
                        className={
                          i < review.rating ? "fill-secondary-500 text-secondary-500" : "text-border-strong"
                        }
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

const ReviewTab = ({ productId, reviews, setReviews }) => {
  return (
    <div className="py-6">
      {/* Review List */}
      <ReviewList reviews={reviews} />

      {/* Review Form */}
      <ReviewForm productId={productId} setReviews={setReviews} reviews={reviews} />
    </div>
  );
};

export default ReviewTab;
