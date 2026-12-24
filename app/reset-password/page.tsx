"use client";

import { Suspense, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
} from "lucide-react";
import { getBackendApiUrl } from "../utils/auth";
import { API_ENDPOINTS } from "../constants/endpoints";

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const token = searchParams.get("token") || "";
  const emailParam = searchParams.get("email") || "";

  const [email, setEmail] = useState(emailParam);
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setErrorMsg(null);

    if (!token) {
      setErrorMsg("Reset token is missing or invalid. Please request a new password reset link.");
      return;
    }
    if (!email.trim()) {
      setErrorMsg("Email address is required.");
      return;
    }
    if (password.length < 8) {
      setErrorMsg("Password must be at least 8 characters.");
      return;
    }
    if (password !== passwordConfirmation) {
      setErrorMsg("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const baseUrl = getBackendApiUrl();
      const res = await fetch(`${baseUrl}${API_ENDPOINTS.AUTH.RESET_PASSWORD}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          email: email.trim(),
          token,
          password,
          password_confirmation: passwordConfirmation,
        }),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        const firstFieldErr = data?.errors
          ? (Object.values(data.errors).flat()[0] as string | undefined)
          : undefined;
        setErrorMsg(
          firstFieldErr ||
            data?.message ||
            "Invalid or expired reset token. Please request a new link."
        );
        return;
      }

      setSuccessMsg(data?.message || "Password reset successfully.");
      setTimeout(() => {
        router.replace("/login?reset=1");
      }, 1500);
    } catch {
      setErrorMsg("Network error. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rp-card">
      <div className="rp-card-top">
        <Link href="/" className="rp-brand-logo">
          <div className="rp-logo-ring">
            <Image
              src="/images/samin_logo.jpeg"
              alt="Samin Home Tutors"
              width={40}
              height={40}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
              priority
            />
          </div>
          <span className="rp-brand-title">
            <span style={{ color: "#20b2a4" }}>Samin</span>Tutors
          </span>
        </Link>
      </div>

      <div className="rp-panel">
        {successMsg ? (
          <div style={{ textAlign: "center", padding: "1.2rem 0.4rem" }}>
            <div className="rp-success-badge">
              <CheckCircle2 size={32} />
            </div>
            <h2 style={{ fontSize: "1.25rem", fontWeight: 800, color: "#0f172a", margin: "0 0 0.4rem" }}>
              Password Reset!
            </h2>
            <p style={{ fontSize: "0.85rem", color: "#64748b", margin: "0 auto 1.25rem", lineHeight: 1.5 }}>
              {successMsg} Redirecting you to the login page…
            </p>
            <Link href="/login?reset=1" className="rp-submit-btn" style={{ textDecoration: "none" }}>
              <span>Go to Login</span>
            </Link>
          </div>
        ) : (
          <>
            <div style={{ marginBottom: "1.15rem", textAlign: "center" }}>
              <h1 style={{ fontSize: "1.3rem", fontWeight: 800, color: "#0f172a", margin: "0 0 0.25rem", letterSpacing: "-0.02em" }}>
                Create a new password
              </h1>
              <p style={{ fontSize: "0.81rem", color: "#64748b", margin: 0 }}>
                Enter your new password below to regain access to your account.
              </p>
            </div>

            {!token && (
              <div className="rp-error-box">
                <AlertCircle size={16} style={{ flexShrink: 0, marginTop: "1px" }} />
                <span>
                  Invalid or missing reset token.{" "}
                  <Link href="/forgot-password" style={{ color: "#b91c1c", fontWeight: 700, textDecoration: "underline" }}>
                    Request a new reset link
                  </Link>
                </span>
              </div>
            )}

            {errorMsg && (
              <div className="rp-error-box">
                <AlertCircle size={16} style={{ flexShrink: 0, marginTop: "1px" }} />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "0.95rem" }}>
              <div>
                <label htmlFor="reset-email" className="rp-label">
                  Email Address
                </label>
                <div className="rp-input-wrap">
                  <Mail size={16} className="rp-input-icon" />
                  <input
                    id="reset-email"
                    type="email"
                    required
                    readOnly={Boolean(emailParam)}
                    className="rp-input rp-input-with-icon"
                    style={emailParam ? { background: "#f1f5f9", color: "#475569" } : undefined}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="reset-password" className="rp-label">
                  New Password
                </label>
                <div className="rp-input-wrap">
                  <Lock size={16} className="rp-input-icon" />
                  <input
                    id="reset-password"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    className="rp-input rp-input-with-icon"
                    style={{ paddingRight: "2.6rem" }}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 8 characters"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="rp-eye-btn"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="reset-password-confirm" className="rp-label">
                  Confirm New Password
                </label>
                <div className="rp-input-wrap">
                  <Lock size={16} className="rp-input-icon" />
                  <input
                    id="reset-password-confirm"
                    type={showConfirm ? "text" : "password"}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    className="rp-input rp-input-with-icon"
                    style={{ paddingRight: "2.6rem" }}
                    value={passwordConfirmation}
                    onChange={(e) => setPasswordConfirmation(e.target.value)}
                    placeholder="Re-enter your new password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((v) => !v)}
                    className="rp-eye-btn"
                    aria-label={showConfirm ? "Hide password" : "Show password"}
                  >
                    {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button type="submit" disabled={loading || !token} className="rp-submit-btn">
                {loading ? "Resetting Password…" : "Reset Password"}
              </button>
            </form>

            <div style={{ marginTop: "1rem", textAlign: "center" }}>
              <Link
                href="/login"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.35rem",
                  fontSize: "0.8rem",
                  fontWeight: 600,
                  color: "#0f766e",
                  textDecoration: "none",
                }}
              >
                <ArrowLeft size={14} /> Back to Sign In
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="rp-shell">
      <style>{`
        .rp-shell {
          min-height: 100vh;
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 1.5rem 1rem;
          overflow: hidden;
          font-family: var(--font-sans, 'Plus Jakarta Sans', system-ui, sans-serif);
        }
        .rp-bg-photo {
          position: fixed;
          inset: 0;
          background-image: url('/images/login_bg.jpg');
          background-size: cover;
          background-position: center;
          background-repeat: no-repeat;
          z-index: 0;
        }
        .rp-container {
          position: relative;
          z-index: 1;
          width: 100%;
          max-width: 430px;
        }
        .rp-card {
          background: rgba(255, 255, 255, 0.96);
          border-radius: 18px;
          box-shadow: 0 24px 60px rgba(15, 23, 42, 0.28);
          border: 1px solid rgba(226, 232, 240, 0.9);
          overflow: hidden;
        }
        .rp-card-top {
          padding: 1.35rem 1.5rem 0.75rem;
          display: flex;
          justify-content: center;
          border-bottom: 1px solid #f1f5f9;
        }
        .rp-brand-logo {
          display: inline-flex;
          align-items: center;
          gap: 0.6rem;
          text-decoration: none;
        }
        .rp-logo-ring {
          width: 38px;
          height: 38px;
          border-radius: 10px;
          overflow: hidden;
          border: 2px solid #20b2a4;
        }
        .rp-brand-title {
          font-size: 1.25rem;
          font-weight: 800;
          color: #0f172a;
          letter-spacing: -0.02em;
        }
        .rp-panel {
          padding: 1.35rem 1.6rem 1.6rem;
        }
        .rp-label {
          display: block;
          font-size: 0.78rem;
          font-weight: 700;
          color: #334155;
          margin-bottom: 0.32rem;
        }
        .rp-input-wrap {
          position: relative;
        }
        .rp-input-icon {
          position: absolute;
          left: 0.85rem;
          top: 50%;
          transform: translateY(-50%);
          color: #94a3b8;
          pointer-events: none;
        }
        .rp-input {
          width: 100%;
          padding: 0.65rem 0.85rem;
          border-radius: 10px;
          border: 1.5px solid #cbd5e1;
          font-size: 0.86rem;
          color: #0f172a;
          background: #fff;
          outline: none;
          transition: border-color 0.15s;
          box-sizing: border-box;
        }
        .rp-input:focus {
          border-color: #20b2a4;
        }
        .rp-input-with-icon {
          padding-left: 2.5rem;
        }
        .rp-eye-btn {
          position: absolute;
          right: 0.7rem;
          top: 50%;
          transform: translateY(-50%);
          border: none;
          background: transparent;
          color: #64748b;
          cursor: pointer;
          display: flex;
          padding: 0.2rem;
        }
        .rp-submit-btn {
          width: 100%;
          padding: 0.74rem 1rem;
          border-radius: 10px;
          border: none;
          background: linear-gradient(135deg, #20b2a4, #0d9488);
          color: #fff;
          font-size: 0.88rem;
          font-weight: 700;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.45rem;
          box-shadow: 0 6px 18px rgba(13, 148, 136, 0.25);
        }
        .rp-submit-btn:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }
        .rp-error-box {
          background: #fef2f2;
          border: 1px solid #fecaca;
          color: #b91c1c;
          padding: 0.65rem 0.85rem;
          border-radius: 10px;
          font-size: 0.8rem;
          display: flex;
          align-items: flex-start;
          gap: 0.45rem;
          margin-bottom: 0.9rem;
        }
        .rp-success-badge {
          width: 58px;
          height: 58px;
          border-radius: 50%;
          background: #dcfce7;
          color: #16a34a;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 0.75rem;
        }
      `}</style>
      <div className="rp-bg-photo" aria-hidden="true" />
      <div className="rp-container">
        <Suspense
          fallback={
            <div className="rp-card" style={{ padding: "2rem", textAlign: "center", color: "#64748b", fontSize: "0.86rem" }}>
              Loading reset form…
            </div>
          }
        >
          <ResetPasswordForm />
        </Suspense>
      </div>
    </div>
  );
}
