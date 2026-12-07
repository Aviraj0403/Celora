import React, { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import notFoundBg from "../../image/celora/hero-2.jpg";

const NotFoundPage = () => {
  const navigate = useNavigate();

  // Auto redirect after 10 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      navigate("/");
    }, 10000); // Redirect after 10 seconds
    return () => clearTimeout(timer); // cleanup
  }, [navigate]);

  return (
    <div style={styles.container}>
      {/* Dark overlay for readability */}
      <div style={styles.overlay}></div>
      <div style={styles.content}>
        <h1 style={styles.title}>404 - Page Not Found</h1>
        <p style={styles.message}>
          We couldn't find that page.
          <br />
          Don't worry, we'll take you back to Celora in a few seconds.
        </p>
        <Link to="/" style={styles.button}>
          Back to Home
        </Link>
      </div>
    </div>
  );
};

const styles = {
  container: {
    minHeight: "100vh", // Full-screen height
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    textAlign: "center",
    backgroundImage: `url(${notFoundBg})`,
    backgroundSize: "cover",
    backgroundPosition: "center",
    backgroundRepeat: "no-repeat",
    position: "relative",
    padding: "20px",
  },
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    backgroundColor: "rgba(0, 0, 0, 0.6)", // Dark overlay for readability
    zIndex: 1,
  },
  content: {
    position: "relative",
    zIndex: 2, // Ensure content is above the overlay
    color: "#ffffff", // White text for better contrast
    padding: "20px",
    maxWidth: "500px",
    textAlign: "center",
    backgroundColor: "#7d2c5f", // Plum content box
    borderRadius: "10px", // Rounded corners for content box
    boxShadow: "0px 4px 10px rgba(0, 0, 0, 0.3)", // Shadow for better separation
  },
  title: {
    fontSize: "2.4rem",
    fontWeight: "700", // Bold title for visibility
    marginBottom: "15px",
    fontFamily: "'Cormorant Garamond', serif",
  },
  message: {
    fontSize: "1.2rem",
    fontWeight: "bold", // Bold message text for emphasis
    maxWidth: "400px",
    margin: "0 auto 20px auto",
  },
  button: {
    display: "inline-block",
    padding: "12px 24px",
    background: "#c4446a", // Button color for consistency
    color: "#fff",
    textDecoration: "none",
    borderRadius: "8px",
    fontWeight: "600",
    transition: "background 0.3s ease",
  },
};

// Hover effect for the button
styles.button["&:hover"] = {
  background: "#aa3659", // Darker rose on hover
};

export default NotFoundPage;
