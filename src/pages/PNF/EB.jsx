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
        <div style={styles.container}>
          <div style={styles.overlay}>
            <img
              src={errorBg}
              alt=""
              style={styles.backgroundImage}
            />
          </div>
          <div style={styles.content}>
            <h2 style={styles.title}>Oops! Something Went Wrong!</h2>
            <p style={styles.message}>
              Sorry, this page didn't load as it should.
            </p>
            <p style={styles.message}>
              Head back home and try again.
            </p>
            {/* Fallback: Use a standard <a> tag if Link is causing issues */}
            <a href="/" style={styles.button}>Return to Celora home</a>
          </div>
        </div>
      );
    }

    // Render the children when there's no error
    return this.props.children;
  }
}

const styles = {
  container: {
    position: "relative",
    minHeight: "100vh", // Ensures full screen height
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    textAlign: "center",
    overflow: "hidden", // Prevents overflow if background image is too large
  },
  overlay: {
    position: "absolute", // Positions the overlay behind the content
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    zIndex: -1, // Ensures the image stays behind the text
  },
  backgroundImage: {
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%", // Full width of the container
    height: "100%", // Full height of the container
    objectFit: "cover", // Ensures the image covers the entire container while maintaining aspect ratio
  },
  content: {
    zIndex: 1, // Makes sure the content stays on top of the background image
    position: "relative",
    padding: "20px",
    maxWidth: "600px", // Prevents text from getting too wide on larger screens
    background: "rgba(255, 255, 255, 0.9)",
    borderRadius: "12px",
  },
  title: {
    fontSize: "2rem", // Larger font size for emphasis
    fontWeight: "700",
    color: "#7d2c5f", // Plum title
    marginBottom: "15px",
    fontFamily: "'Cormorant Garamond', serif",
  },
  message: {
    fontSize: "1.2rem", // Slightly larger text for better readability
    color: "#551c40", // Maroon/Purple for the text
    maxWidth: "750px",
    marginBottom: "25px",
  },
  button: {
    display: "inline-block",
    padding: "12px 24px",
    background: "#7d2c5f", // Plum button
    color: "#fff",
    textDecoration: "none",
    borderRadius: "8px",
    fontWeight: "600",
    transition: "background 0.3s ease",
  },
};

// Add hover effect manually to the button
styles.button["&:hover"] = {
  background: "#551c40", // Darker purple on hover
};

export default EB;
