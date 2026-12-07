import React from "react";
import { Link } from "react-router-dom";

// The API has no "my reviews" list, so this explains where reviews are written instead of showing sample ones.
export default function Reviews() {
  return (
    <section>
      <h2 className="text-2xl">Reviews</h2>
      <p className="lede mt-2">To review something you bought, open the product and go to Reviews.</p>
      <Link to="/new-products" className="text-link">Browse products</Link>
    </section>
  );
}
