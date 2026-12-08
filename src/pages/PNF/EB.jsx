import React, { Component } from "react";
import errorBg from "../../image/celora/about-hero.jpg";

class EB extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, info: null };
  }

  static getDerivedStateFromError(error) {
    // Update state to indicate that an error has occurred
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    // Log the error to the console for debugging
    this.setState({ error, info });
    console.error("Error caught by Error Boundary: ", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          className="relative min-h-screen flex items-center justify-center px-4 py-12 bg-cover bg-center bg-surface-plum"
          style={{ backgroundImage: `linear-gradient(rgba(43,28,38,0.6), rgba(43,28,38,0.82)), url(${errorBg})` }}
        >
          <div className="relative z-10 w-full max-w-md rounded-2xl bg-surface/95 backdrop-blur-md border border-border p-8 text-center shadow-2xl">
            <p className="celora-eyebrow mb-2">Unexpected Error</p>
            <h2 className="font-serif text-3xl font-medium text-brand-text mb-3">
              Something Went Wrong
            </h2>
            <p className="text-sm text-text-secondary leading-relaxed mb-7">
              Sorry, this page didn&apos;t load as expected. Head back home and try again.
            </p>
            {/* Fallback: Use a standard <a> tag if Link is causing issues */}
            <a href="/" className="celora-btn-primary w-full py-3 text-xs uppercase tracking-wider">
              Return to Celora Home
            </a>
          </div>
        </div>
      );
    }

    // Render the children when there's no error
    return this.props.children;
  }
}

export default EB;
