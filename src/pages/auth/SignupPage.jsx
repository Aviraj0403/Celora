import React, { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { FcGoogle } from "react-icons/fc";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { toast } from "../../utils/toast";
import Axios, { storeToken, safeRedirect } from "../../utils/Axios";
import { User, Mail, Lock, Phone, Fingerprint, ChevronRight } from "lucide-react";

import BrandMark from "../../components/BrandMark";

const SignupPage = () => {
  const [form, setForm] = useState({
    userName: "",
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    phoneNumber: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { googleLogin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = safeRedirect(
    location.state?.from?.pathname || location.state?.from || new URLSearchParams(location.search).get("redirect"),
    "/"
  );

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password || !form.userName) {
      toast.error("Email, username and password are required");
      return;
    }

    setIsSubmitting(true);
    try {
      // ✅ Correct endpoint: /auth/customRegister (NOT /auth/register)
      const res = await Axios.post("/auth/customRegister", form, { withCredentials: true });

      // 🔑 Store token as Bearer fallback for cross-subdomain cookie blocking
      if (res.data?.token) storeToken(res.data.token);

      toast.success("Account created successfully!");
      navigate(redirectTo, { replace: true });
    } catch (err) {
      toast.error(err?.response?.data?.message || err?.response?.data?.error || "Registration failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    setIsSubmitting(true);
    try {
      await googleLogin();
      toast.success("Google signup successful");
      navigate(redirectTo, { replace: true });
    } catch (err) {
      toast.error(err?.message || "Google signup failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center px-4 py-8 pb-24 md:pb-10 bg-brand-bg font-sans">
      <div className="relative z-10 w-full max-w-2xl">
        {/* Branding */}
        <div className="text-center mb-6">
          <BrandMark size="lg" className="inline-flex" />
        </div>

        {/* Editorial Card */}
        <div className="celora-card px-5 py-7 sm:p-10 relative overflow-hidden">
          <div className="text-center mb-7">
            <p className="celora-eyebrow mb-1.5">Join Celora</p>
            <h1 className="text-3xl sm:text-4xl font-serif font-medium text-brand-text">Create Account</h1>
            <p className="mt-1.5 text-text-secondary text-sm">Discover shades tailored to you</p>
          </div>

          <div className="space-y-5">
            {/* Social Signup */}
            <button
              onClick={handleGoogle}
              disabled={isSubmitting}
              className="w-full celora-btn-secondary py-3 text-sm"
            >
              <FcGoogle size={20} />
              <span>Sign up with Google</span>
            </button>

            <div className="flex items-center gap-4">
              <div className="flex-1 h-px bg-border"></div>
              <span className="text-xs text-text-muted uppercase tracking-wider">or sign up with email</span>
              <div className="flex-1 h-px bg-border"></div>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 md:gap-4">
                <div className="relative group">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted transition-colors group-focus-within:text-primary-600" size={18} />
                  <input
                    name="userName"
                    type="text"
                    placeholder="Username *"
                    value={form.userName}
                    onChange={handleChange}
                    required
                    disabled={isSubmitting}
                    className="celora-input !pl-10 text-sm"
                  />
                </div>

                <div className="relative group">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted transition-colors group-focus-within:text-primary-600" size={18} />
                  <input
                    name="firstName"
                    type="text"
                    placeholder="First Name"
                    value={form.firstName}
                    onChange={handleChange}
                    disabled={isSubmitting}
                    className="celora-input !pl-10 text-sm"
                  />
                </div>

                <div className="relative group">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted transition-colors group-focus-within:text-primary-600" size={18} />
                  <input
                    name="lastName"
                    type="text"
                    placeholder="Last Name"
                    value={form.lastName}
                    onChange={handleChange}
                    disabled={isSubmitting}
                    className="celora-input !pl-10 text-sm"
                  />
                </div>

                <div className="relative group">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted transition-colors group-focus-within:text-primary-600" size={18} />
                  <input
                    name="email"
                    type="email"
                    placeholder="Email Address *"
                    value={form.email}
                    onChange={handleChange}
                    required
                    disabled={isSubmitting}
                    className="celora-input !pl-10 text-sm"
                  />
                </div>

                <div className="relative group">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted transition-colors group-focus-within:text-primary-600" size={18} />
                  <input
                    name="password"
                    type="password"
                    placeholder="Password *"
                    value={form.password}
                    onChange={handleChange}
                    required
                    disabled={isSubmitting}
                    className="celora-input !pl-10 text-sm"
                  />
                </div>

                <div className="relative group">
                  <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted transition-colors group-focus-within:text-primary-600" size={18} />
                  <input
                    name="phoneNumber"
                    type="tel"
                    placeholder="Phone Number"
                    value={form.phoneNumber}
                    onChange={handleChange}
                    disabled={isSubmitting}
                    className="celora-input !pl-10 text-sm"
                  />
                </div>
              </div>

              <p className="text-center text-xs text-text-muted pt-1">
                By creating an account you agree to our{" "}
                <Link to="/terms-and-conditions" className="font-medium text-primary-700 underline">Terms &amp; Conditions</Link>{" "}
                and{" "}
                <Link to="/privacy-policy" className="font-medium text-primary-700 underline">Privacy Policy</Link>.
              </p>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full celora-btn-primary py-3.5 text-xs uppercase tracking-wider"
              >
                <span>{isSubmitting ? "Creating account..." : "Create Account"}</span>
                {!isSubmitting && <ChevronRight size={16} />}
              </button>
            </form>

            <div className="text-center pt-1">
              <p className="text-xs text-text-secondary">
                Already have an account?{" "}
                <Link to="/signin" className="text-primary-700 font-semibold hover:underline ml-1">
                  Sign In
                </Link>
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-6 flex items-center justify-center gap-2 text-text-muted">
          <Fingerprint size={16} className="text-primary-600/60" />
          <p className="text-[11px] font-medium uppercase tracking-[0.2em]">Secure Registration</p>
        </div>
      </div>

    </div>
  );
};

export default SignupPage;
