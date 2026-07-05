import { useState } from "react";
import { authSendOtp, authVerifyOtp } from "../api/api";
import useAuth from "../hooks/useAuth";

export default function AuthScreen() {
  const auth = useAuth();
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const validateEmail = (emailStr) => {
    return emailStr && emailStr.includes("@") && emailStr.includes(".");
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMessage("");

    const trimmedEmail = email.trim();

    if (!validateEmail(trimmedEmail)) {
      setError("Valid email required");
      return;
    }

    setLoading(true);
    try {
      const response = await authSendOtp(trimmedEmail);
      setSuccessMessage(
        response.dev_mode
          ? "Dev mode: check your server terminal for OTP"
          : `OTP sent to ${trimmedEmail}`,
      );
      setCurrentStep(2);
      setOtp("");
      setError("");
    } catch (err) {
      setError(err.message || "Failed to send OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMessage("");

    if (!otp || otp.trim().length !== 6) {
      setError("Please enter a valid 6-digit OTP");
      return;
    }

    setLoading(true);
    try {
      const response = await authVerifyOtp(email.trim(), otp.trim());
      setSuccessMessage("Login successful! Redirecting...");
      auth.login(response.email || email.trim(), response.userId || null);
    } catch (err) {
      setError(err.message || "Failed to verify OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleBackToEmail = () => {
    setCurrentStep(1);
    setOtp("");
    setError("");
    setSuccessMessage("");
  };

  const handleEmailKeyPress = (e) => {
    if (e.key === "Enter") {
      handleSendOtp(e);
    }
  };

  const handleOtpKeyPress = (e) => {
    if (e.key === "Enter") {
      handleVerifyOtp(e);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f5f5f0] px-4 py-8 dark:bg-[#1c1c1a]">
      <div className="w-full max-w-sm rounded-2xl border border-black/10 bg-white p-6 shadow-sm sm:p-8 dark:border-white/10 dark:bg-[#252523]">
        <h1 className="text-xl font-medium text-[#1a1a18] dark:text-[#f0ede8]">
          AI Chatbot
        </h1>
        <p className="mt-1.5 mb-6 text-sm text-[#6b6b68] dark:text-[#8a8a86]">
          Enter your email to get a one-time login code
        </p>

        {currentStep === 1 && (
          <form onSubmit={handleSendOtp} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium tracking-wide text-[#6b6b68] uppercase dark:text-[#8a8a86]">
                Email address
              </label>
              <input
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyPress={handleEmailKeyPress}
                disabled={loading}
                className="w-full rounded-xl border border-black/10 bg-[#f0ede8] px-3 py-2.5 text-sm text-[#1a1a18] outline-none transition focus:border-[#5347b8] dark:border-white/10 dark:bg-[#2e2e2c] dark:text-[#f0ede8] dark:focus:border-[#7f77dd]"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-xl bg-[#5347b8] px-4 py-2.5 text-sm font-medium text-white transition hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[#7f77dd]"
              disabled={loading}
            >
              {loading ? "Sending..." : "Send OTP"}
            </button>
            {error && (
              <div className="min-h-4.5 text-sm text-red-500">{error}</div>
            )}
          </form>
        )}

        {currentStep === 2 && (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium tracking-wide text-[#6b6b68] uppercase dark:text-[#8a8a86]">
                6-digit OTP
              </label>
              <input
                type="text"
                placeholder="123456"
                maxLength={6}
                inputMode="numeric"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                onKeyPress={handleOtpKeyPress}
                disabled={loading}
                className="w-full rounded-xl border border-black/10 bg-[#f0ede8] px-3 py-2.5 text-sm text-[#1a1a18] outline-none transition focus:border-[#5347b8] dark:border-white/10 dark:bg-[#2e2e2c] dark:text-[#f0ede8] dark:focus:border-[#7f77dd]"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-xl bg-[#5347b8] px-4 py-2.5 text-sm font-medium text-white transition hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[#7f77dd]"
              disabled={loading}
            >
              {loading ? "Verifying..." : "Verify & Login"}
            </button>
            {error && (
              <div className="min-h-4.5 text-sm text-red-500">{error}</div>
            )}
            {successMessage && (
              <div className="text-center text-xs text-[#6b6b68] dark:text-[#8a8a86]">
                {successMessage}
              </div>
            )}
            <button
              type="button"
              className="mt-2 w-full text-center text-xs text-[#6b6b68] transition hover:text-[#5347b8] dark:text-[#8a8a86] dark:hover:text-[#7f77dd]"
              onClick={handleBackToEmail}
            >
              ← Use different email
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
