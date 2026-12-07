import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { FcGoogle } from "react-icons/fc";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { toast } from "../../utils/toast";
import { safeRedirect } from "../../utils/Axios";
import OtpInput from "../../components/OtpInput";
import { Phone, Lock, User, Mail, ChevronRight } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { getPublicSettings } from "../../services/settingsApi";


const OTP_LENGTH = 6;

const SignInPage = () => {
  const [loginType, setLoginType] = useState("mobile");
  const [emailOrUsername, setEmailOrUsername] = useState("");
  const [password, setPassword] = useState("");
  
  const [mobile, setMobile] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSessionId, setOtpSessionId] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    login,
    googleLogin,
    sendPhoneOTP,
    verifyPhoneOTP,
    phoneDirectLogin,
  } = useAuth();

  // Per-store option: "direct" = phone number only (no SMS OTP), "otp" = 6-digit OTP (default).
  const { data: storeSettings } = useQuery({ queryKey: ["publicSettings"], queryFn: getPublicSettings, staleTime: 5 * 60 * 1000 });
  const directPhoneLogin = storeSettings?.phoneLoginMode === "direct";

  const navigate = useNavigate();
  const location = useLocation();

  // Only same-site relative paths are honoured (open-redirect protection).
  const redirectTo = safeRedirect(
    location.state?.from?.pathname ||
      (typeof location.state?.from === "string" ? location.state.from : null) ||
      new URLSearchParams(location.search).get("redirect"),
    "/"
  );

  /* ---------------- EMAIL LOGIN ---------------- */
  const handleCustomSignIn = async () => {
    if (!emailOrUsername || !password) {
      toast.error("Please fill all fields");
      return;
    }

    setIsSubmitting(true);
    try {
      await login({
        email: emailOrUsername.includes("@") ? emailOrUsername : undefined,
        userName: !emailOrUsername.includes("@") ? emailOrUsername : undefined,
        password,
      });
      toast.success("Successfully logged in");
      navigate(redirectTo, { replace: true });
    } catch (err) {
      toast.error(err?.message || "Invalid login details");
    } finally {
      setIsSubmitting(false);
    }
  };

  /* ---------------- PHONE OTP LOGIN ---------------- */
  const handleSendOtp = async () => {
    if (mobile.length !== 10) {
      toast.error("Please enter a 10-digit number");
      return;
    }
    setIsSubmitting(true);
    try {
      const response = await sendPhoneOTP(`+91${mobile}`, otpSessionId);
      setOtpSessionId(response.sessionId || otpSessionId);
      setOtp("");
      toast.success(response.message || "OTP sent");
    } catch (err) {
      toast.error(err?.response?.data?.message || err?.message || "Could not send OTP");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDirectPhoneLogin = async () => {
    if (mobile.length !== 10) {
      toast.error("Please enter a 10-digit number");
      return;
    }
    setIsSubmitting(true);
    try {
      const response = await phoneDirectLogin(`+91${mobile}`);
      toast.success(response?.message?.replace(/\s*\(.*\)/, "") || "Login successful");
      navigate(redirectTo, { replace: true });
    } catch (err) {
      toast.error(err?.response?.data?.message || err?.message || "Login failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (otp.length !== OTP_LENGTH) {
      toast.error(`Enter the ${OTP_LENGTH}-digit OTP`);
      return;
    }
    setIsSubmitting(true);
    try {
      await verifyPhoneOTP(otpSessionId, otp);
      toast.success("Login successful");
      navigate(redirectTo, { replace: true });
    } catch (err) {
      toast.error(err?.response?.data?.message || err?.message || "OTP verification failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  /* ---------------- GOOGLE LOGIN ---------------- */
  const handleGoogleLogin = async () => {
    setIsSubmitting(true);
    try {
      await googleLogin();
      toast.success("Logged in with Google");
      navigate(redirectTo, { replace: true });
    } catch (err) {
      toast.error(err?.message || "Google login failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputCls = "h-12 w-full border border-brand-text/25 bg-white pl-12 pr-4 text-base outline-none focus:border-accent";
  const primaryBtn = "btn btn-solid w-full disabled:opacity-50";

  return (
    <div
      className="section flex min-h-[80vh] items-start justify-center px-5"
    >
      <div className="w-full max-w-sm">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl">Sign in</h1>
          <p className="text-sm text-brand-text mt-1">Your orders, wishlist and addresses.</p>
        </div>

        {/* Login Type Toggle */}
        <div className="mb-6 flex border-b border-brand-text/10">
          <button
            onClick={() => setLoginType("mobile")}
            className={`-mb-px flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-2 border-b-2 text-sm font-medium ${loginType === "mobile" ? "border-accent text-accent" : "border-transparent text-brand-text/60"}`}
          >
            <Phone size={16} /> Phone
          </button>
          <button
            onClick={() => setLoginType("email")}
            className={`-mb-px flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-2 border-b-2 text-sm font-medium ${loginType === "email" ? "border-accent text-accent" : "border-transparent text-brand-text/60"}`}
          >
            <Mail size={16} /> Email
          </button>
        </div>

        {/* Form Content */}
        <div className="space-y-5">
          {loginType === "email" ? (
            <div className="space-y-5">
              <div>
                <label htmlFor="signin-identifier" className="block text-sm font-medium text-brand-text mb-1.5">Email or Username</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input
                    id="signin-identifier"
                    autoComplete="username"
                    placeholder="you@example.com"
                    className={inputCls}
                    value={emailOrUsername}
                    onChange={(e) => setEmailOrUsername(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleCustomSignIn()}
                  />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="signin-password" className="block text-sm font-medium text-brand-text">Password</label>
                  <Link to="/forgot-password" className="text-sm font-medium text-primary-700 hover:text-primary-800 transition-colors">
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input
                    id="signin-password"
                    autoComplete="current-password"
                    type="password"
                    placeholder="••••••••"
                    className={inputCls}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleCustomSignIn()}
                  />
                </div>
              </div>
              <button onClick={handleCustomSignIn} disabled={isSubmitting} className={`${primaryBtn} mt-2`}>
                {isSubmitting ? "Processing..." : "Sign In"}
                {!isSubmitting && <ChevronRight size={18} />}
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              <div>
                <label htmlFor="signin-mobile" className="block text-sm font-medium text-brand-text mb-1.5">Mobile Number</label>
                <div className="flex border border-brand-text/25 bg-white focus-within:border-accent">
                  <span className="flex items-center justify-center border-r border-brand-text/15 px-4 font-medium">+91</span>
                  <input
                    id="signin-mobile"
                    autoComplete="tel-national"
                    inputMode="numeric"
                    disabled={!!otpSessionId}
                    type="tel"
                    maxLength="10"
                    className="flex-1 w-full px-4 py-3 outline-none bg-transparent text-base"
                    placeholder="Enter 10 digit number"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value.replace(/\D/g, ""))}
                    onKeyDown={(e) => e.key === 'Enter' && !otpSessionId && (directPhoneLogin ? handleDirectPhoneLogin() : handleSendOtp())}
                  />
                </div>
              </div>
              {directPhoneLogin ? (
                <button onClick={handleDirectPhoneLogin} disabled={isSubmitting || mobile.length !== 10} className={primaryBtn}>
                  {isSubmitting ? "Signing in..." : "Continue"}
                  {!isSubmitting && <ChevronRight size={18} />}
                </button>
              ) : !otpSessionId ? (
                <button onClick={handleSendOtp} disabled={isSubmitting || mobile.length !== 10} className={primaryBtn}>
                  {isSubmitting ? "Sending OTP..." : "Send OTP"}
                  {!isSubmitting && <ChevronRight size={18} />}
                </button>
              ) : (
                <div className="space-y-4">
                  <label className="block text-sm font-medium text-brand-text text-center">
                    Enter the {OTP_LENGTH}-digit OTP sent to +91 {mobile}
                  </label>
                  <OtpInput length={OTP_LENGTH} value={otp} onChange={setOtp} />
                  <button onClick={handleVerifyOtp} disabled={isSubmitting || otp.length !== OTP_LENGTH} className={primaryBtn}>
                    {isSubmitting ? "Verifying..." : "Verify & Sign In"}
                    {!isSubmitting && <ChevronRight size={18} />}
                  </button>
                  <div className="flex justify-between text-sm text-brand-text/60">
                    <button type="button" onClick={handleSendOtp} disabled={isSubmitting} className="hover:text-accent underline">Resend OTP</button>
                    <button type="button" onClick={() => { setOtpSessionId(null); setOtp(""); }} className="hover:text-accent underline">Change number</button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="mt-8">
          <div className="relative">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-brand-text/15"></div></div>
            <div className="relative flex justify-center text-sm">
              <span className="bg-brand-bg px-4 text-brand-text/60">Or continue with</span>
            </div>
          </div>
          <div className="mt-6">
            <button
              onClick={handleGoogleLogin}
              disabled={isSubmitting}
              className="flex h-12 w-full cursor-pointer items-center justify-center gap-3 border border-brand-text/25 bg-white text-sm font-medium disabled:opacity-50"
            >
              <FcGoogle size={22} />
              Continue with Google
            </button>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-brand-text/60">
          By continuing you agree to our{" "}
          <Link to="/terms-and-conditions" className="underline hover:text-accent">Terms</Link> and{" "}
          <Link to="/privacy-policy" className="underline hover:text-accent">Privacy Policy</Link>.
        </p>

        <p className="mt-4 text-center text-sm text-brand-text/70">
          Don't have an account?{" "}
          <Link to="/signup" className="text-primary-700 font-semibold hover:text-primary-800 transition-colors">
            Create an account
          </Link>
        </p>
      </div>

    </div>
  );
};

export default SignInPage;
