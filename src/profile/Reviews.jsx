import React from "react";
import { Star } from "lucide-react";

export default function Reviews() {
  const reviews = [
    { id: 1, product: "Glow Radiance Face Cream", rating: 5, comment: "Amazing results!" },
    { id: 2, product: "Hydrating Lip Balm", rating: 4, comment: "Very smooth and soft." },
  ];

  return (
    <div className="max-w-2xl">
      <h1 className="font-serif text-2xl sm:text-3xl font-medium text-brand-text mb-6">My Reviews</h1>

      <div className="space-y-4">
        {reviews.map((rev) => (
          <div
            key={rev.id}
            className="celora-card celora-card-interactive p-5"
          >
            <h2 className="font-sans text-base font-semibold text-brand-text">{rev.product}</h2>
            <div className="flex items-center gap-1 mt-1.5">
              {[...Array(rev.rating)].map((_, i) => (
                <Star key={i} className="fill-secondary-500 text-secondary-500" size={15} />
              ))}
            </div>
            <p className="text-text-secondary text-sm mt-2">{rev.comment}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
