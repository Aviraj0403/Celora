import React, { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import notFoundBg from "../../image/celora/hero-2.jpg";

const NotFoundPage = () => {
  const navigate = useNavigate();

  // Auto redirect after 10 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      navigate("/");
    }, 10000);
    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div
      className="relative min-h-[85vh] flex items-center justify-center px-4 py-12 bg-cover bg-center bg-surface-plum"
      style={{ backgroundImage: `linear-gradient(rgba(43,28,38,0.62), rgba(43,28,38,0.8)), url(${notFoundBg})` }}
    >
      <div className="relative z-10 w-full max-w-md rounded-2xl bg-surface/95 backdrop-blur-md border border-border p-8 text-center shadow-2xl">
        <p className="celora-eyebrow mb-2">Error 404</p>
        <h1 className="font-serif text-3xl sm:text-4xl font-medium text-brand-text mb-3">
          Page Not Found
        </h1>
        <p className="text-sm text-text-secondary leading-relaxed mb-7">
          We couldn&apos;t find that page. Don&apos;t worry, we&apos;ll take you back to Celora in a few seconds.
        </p>
        <Link to="/" className="celora-btn-primary w-full py-3 text-xs uppercase tracking-wider">
          <ArrowLeft size={15} /> Back to Home
        </Link>
      </div>
    </div>
  );
};

export default NotFoundPage;
