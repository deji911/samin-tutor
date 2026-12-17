"use client";

import { useState } from "react";
import { AlertCircle, CheckCircle2, Key, Mail, ShieldCheck, Trash2 } from "lucide-react";
import { API_ENDPOINTS } from "@/app/constants/endpoints";

type DataWipeTabProps = {
  currentUserEmail?: string | null;
  getBackendApiUrl: () => string;
  showToast: (msg: string) => void;
  onWipeComplete: () => void;
  onReturnOverview: () => void;
};

export default function DataWipeTab({
  currentUserEmail,
  getBackendApiUrl,
  showToast,
  onWipeComplete,
  onReturnOverview,
}: DataWipeTabProps) {
  const [dataWipeStep, setDataWipeStep] = useState<"initial" | "code_sent" | "wiped">("initial");
  const [isRequestingWipeCode, setIsRequestingWipeCode] = useState(false);
  const [requestCodeEmail, setRequestCodeEmail] = useState<string | null>(null);
  const [requestCodeExpiry, setRequestCodeExpiry] = useState<number | null>(null);
  const [wipeCode, setWipeCode] = useState("");
  const [wipeConfirmText, setWipeConfirmText] = useState("");
  const [wipeStorage, setWipeStorage] = useState(true);
  const [isWipingData, setIsWipingData] = useState(false);
  const [wipeError, setWipeError] = useState<string | null>(null);
  const [wipeSuccessSummary, setWipeSuccessSummary] = useState<any | null>(null);

  const handleResetWipeState = () => {
    setDataWipeStep("initial");
    setWipeCode("");
    setWipeConfirmText("");
    setWipeError(null);
    setWipeSuccessSummary(null);
  };

  const handleRequestWipeCode = async () => {
    setWipeError(null);
    setIsRequestingWipeCode(true);
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("samin_auth_token") : null;
      const baseUrl = getBackendApiUrl();
      const res = await fetch(`${baseUrl}${API_ENDPOINTS.ADMIN.DATA_WIPE_REQUEST_CODE}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        if (res.status === 429) {
          setWipeError(data?.message || "Too many requests — please wait before requesting another verification code.");
        } else if (res.status === 403) {
          setWipeError("Forbidden — only Administrators have permission to wipe operational data.");
        } else {
          setWipeError(data?.message || `Failed to request verification code (HTTP ${res.status}).`);
        }
        return;
      }

      setRequestCodeEmail(data?.email || null);
      setRequestCodeExpiry(data?.expires_in_minutes || 15);
      setDataWipeStep("code_sent");
      showToast("Verification code sent to your admin email!");
    } catch (err) {
      console.error("Error requesting wipe code:", err);
      setWipeError("Network error. Unable to connect to backend server.");
    } finally {
      setIsRequestingWipeCode(false);
    }
  };

  const handleExecuteDataWipe = async () => {
    setWipeError(null);
    if (!wipeCode || wipeCode.trim().length !== 6) {
      setWipeError("Please enter the 6-digit verification code sent to your email.");
      return;
    }
    if (wipeConfirmText.trim() !== "WIPE_DATA") {
      setWipeError('You must type "WIPE_DATA" in uppercase to confirm.');
      return;
    }

    setIsWipingData(true);
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("samin_auth_token") : null;
      const baseUrl = getBackendApiUrl();
      const res = await fetch(`${baseUrl}${API_ENDPOINTS.ADMIN.DATA_WIPE}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          confirm: "WIPE_DATA",
          code: wipeCode.trim(),
          wipe_storage: wipeStorage,
        }),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        if (res.status === 400) {
          setWipeError(data?.message || 'Missing or invalid confirmation string. Must be "WIPE_DATA".');
        } else if (res.status === 422) {
          const firstErr = data?.errors ? (Object.values(data.errors).flat()[0] as string) : null;
          setWipeError(firstErr || data?.message || "Invalid or expired verification code.");
        } else if (res.status === 403) {
          setWipeError("Forbidden — only Administrators have permission to wipe data.");
        } else {
          setWipeError(data?.message || `Failed to wipe data (HTTP ${res.status}).`);
        }
        return;
      }

      setWipeSuccessSummary(data);
      setDataWipeStep("wiped");
      showToast("Operational data wiped successfully! Admin accounts preserved.");
      onWipeComplete();
    } catch (err) {
      console.error("Error executing data wipe:", err);
      setWipeError("Network error. Unable to connect to backend server.");
    } finally {
      setIsWipingData(false);
    }
  };

  return (
    <div className="page-enter" style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
      {/* Header Banner */}
      <div
        style={{
          background: "#fff",
          borderRadius: "12px",
          border: "1px solid #e2e8f0",
          padding: "1.35rem 1.6rem",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "1rem",
          boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
        }}
      >
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
            <div
              style={{
                width: "36px",
                height: "36px",
                borderRadius: "8px",
                background: "#fef2f2",
                border: "1px solid #fecaca",
                color: "#dc2626",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Trash2 size={20} />
            </div>
            <div>
              <h2 style={{ fontSize: "1.15rem", fontWeight: 800, color: "#0f172a", margin: 0 }}>
                Admin Operational Data Wipe
              </h2>
              <p style={{ fontSize: "0.78rem", color: "#64748b", margin: "0.2rem 0 0 0" }}>
                Clean out entered operational business data with 2-step email code verification while permanently preserving all administrator accounts.
              </p>
            </div>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.35rem",
              background: "#ecfdf5",
              color: "#059669",
              border: "1px solid #a7f3d0",
              fontSize: "0.74rem",
              fontWeight: 700,
              padding: "0.3rem 0.65rem",
              borderRadius: "6px",
            }}
          >
            <ShieldCheck size={14} />
            <span>Admin Accounts Preserved</span>
          </span>
        </div>
      </div>

      {/* Two Column Layout: Scope & Execution */}
      <div style={{ display: "grid", gridTemplateColumns: "1.1fr 1.3fr", gap: "1.25rem", alignItems: "start" }}>
        {/* Left Card: Scope & Protection Guarantee */}
        <div
          style={{
            background: "#fff",
            borderRadius: "12px",
            border: "1px solid #e2e8f0",
            padding: "1.5rem",
            boxShadow: "0 1px 3px rgba(0,0,0,0.03)",
          }}
        >
          <h3 style={{ fontSize: "0.95rem", fontWeight: 800, color: "#0f172a", margin: "0 0 1rem 0" }}>
            Data Wipe Scope & Policy
          </h3>

          {/* Guaranteed Safe */}
          <div
            style={{
              background: "#f0fdf4",
              border: "1px solid #bbf7d0",
              borderRadius: "8px",
              padding: "0.85rem 1rem",
              marginBottom: "1.25rem",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "0.45rem", color: "#166534", fontWeight: 700, fontSize: "0.82rem", marginBottom: "0.35rem" }}>
              <CheckCircle2 size={16} />
              <span>Permanently Preserved (Never Deleted)</span>
            </div>
            <ul style={{ margin: 0, paddingLeft: "1.25rem", fontSize: "0.78rem", color: "#15803d", lineHeight: 1.6 }}>
              <li><strong>Your Administrator account</strong> (credentials &amp; login remain active)</li>
              <li>All other Admin and Super Admin accounts</li>
              <li>System configuration, core tables, and authentication secrets</li>
            </ul>
          </div>

          {/* What is Deleted */}
          <div
            style={{
              background: "#fff1f2",
              border: "1px solid #fecdd3",
              borderRadius: "8px",
              padding: "0.85rem 1rem",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "0.45rem", color: "#9f1239", fontWeight: 700, fontSize: "0.82rem", marginBottom: "0.35rem" }}>
              <AlertCircle size={16} />
              <span>Operational Data Deleted (Irreversible)</span>
            </div>
            <ul style={{ margin: 0, paddingLeft: "1.25rem", fontSize: "0.78rem", color: "#be123c", lineHeight: 1.6 }}>
              <li><strong>Tutors:</strong> User accounts, profiles, qualifications &amp; subjects</li>
              <li><strong>Students:</strong> User accounts, registrations, profiles &amp; parent links</li>
              <li><strong>Parents:</strong> Associated guardian user accounts</li>
              <li><strong>Timetables:</strong> Schedules, session history, attendances &amp; change requests</li>
              <li><strong>Reports:</strong> Lesson progress reports &amp; session feedback</li>
              <li><strong>Assignments:</strong> Homework tasks, submissions &amp; grading</li>
              <li><strong>Chats:</strong> Conversations, messages, attachments &amp; reactions</li>
              <li><strong>Notifications:</strong> In-app alerts and notifications</li>
              <li><strong>Uploaded Storage:</strong> Photos and documents (optional)</li>
            </ul>
          </div>
        </div>

        {/* Right Card: Multi-Step Verification & Trigger */}
        <div
          style={{
            background: "#fff",
            borderRadius: "12px",
            border: "1px solid #e2e8f0",
            padding: "1.5rem",
            boxShadow: "0 1px 3px rgba(0,0,0,0.03)",
          }}
        >
          {/* Step 1: Request Code */}
          {dataWipeStep === "initial" && (
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.75rem" }}>
                <span style={{ width: "24px", height: "24px", borderRadius: "50%", background: "#0d9488", color: "#fff", fontSize: "0.78rem", fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>1</span>
                <h3 style={{ fontSize: "0.95rem", fontWeight: 800, color: "#0f172a", margin: 0 }}>
                  Request Verification Code
                </h3>
              </div>

              <p style={{ fontSize: "0.82rem", color: "#64748b", lineHeight: 1.5, margin: "0 0 1.25rem 0" }}>
                To protect against unauthorized or accidental deletions, a secure 6-digit one-time code will be dispatched to your registered administrator email address.
              </p>

              {wipeError && (
                <div style={{ background: "#fef2f2", border: "1px solid #fecaca", borderRadius: "8px", padding: "0.75rem", color: "#dc2626", fontSize: "0.8rem", marginBottom: "1rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <AlertCircle size={16} style={{ flexShrink: 0 }} />
                  <span>{wipeError}</span>
                </div>
              )}

              <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "8px", padding: "0.85rem 1rem", marginBottom: "1.25rem", display: "flex", alignItems: "center", gap: "0.6rem" }}>
                <Mail size={18} color="#0d9488" />
                <div>
                  <div style={{ fontSize: "0.72rem", color: "#64748b", fontWeight: 600 }}>Destination Admin Email</div>
                  <div style={{ fontSize: "0.86rem", fontWeight: 700, color: "#0f172a" }}>
                    {currentUserEmail || "Authenticated Admin Email"}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleRequestWipeCode}
                disabled={isRequestingWipeCode}
                style={{
                  width: "100%",
                  padding: "0.75rem 1.25rem",
                  borderRadius: "8px",
                  border: "none",
                  background: isRequestingWipeCode ? "#94a3b8" : "#0d9488",
                  color: "#fff",
                  fontWeight: 700,
                  fontSize: "0.88rem",
                  cursor: isRequestingWipeCode ? "not-allowed" : "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "0.45rem",
                  transition: "background 0.15s ease",
                }}
              >
                <Key size={16} />
                <span>{isRequestingWipeCode ? "Requesting Code..." : "Send Verification Code to Admin Email"}</span>
              </button>
            </div>
          )}

          {/* Step 2: Enter Code & Confirm */}
          {dataWipeStep === "code_sent" && (
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.75rem" }}>
                <span style={{ width: "24px", height: "24px", borderRadius: "50%", background: "#dc2626", color: "#fff", fontSize: "0.78rem", fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>2</span>
                <h3 style={{ fontSize: "0.95rem", fontWeight: 800, color: "#0f172a", margin: 0 }}>
                  Confirm Operational Wipe
                </h3>
              </div>

              <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: "8px", padding: "0.75rem 0.9rem", marginBottom: "1.25rem", fontSize: "0.8rem", color: "#166534" }}>
                <div style={{ fontWeight: 700, marginBottom: "0.2rem" }}>
                  ✓ Verification code sent!
                </div>
                <div>
                  Check your email inbox ({requestCodeEmail || "registered address"}). The 6-digit code expires in {requestCodeExpiry || 15} minutes.
                </div>
              </div>

              {wipeError && (
                <div style={{ background: "#fef2f2", border: "1px solid #fecaca", borderRadius: "8px", padding: "0.75rem", color: "#dc2626", fontSize: "0.8rem", marginBottom: "1rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <AlertCircle size={16} style={{ flexShrink: 0 }} />
                  <span>{wipeError}</span>
                </div>
              )}

              <div style={{ marginBottom: "1rem" }}>
                <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#334155", marginBottom: "0.35rem" }}>
                  6-Digit Verification Code *
                </label>
                <input
                  type="text"
                  maxLength={6}
                  placeholder="e.g. 123456"
                  value={wipeCode}
                  onChange={(e) => setWipeCode(e.target.value.replace(/\D/g, ""))}
                  style={{
                    width: "100%",
                    padding: "0.65rem 0.9rem",
                    borderRadius: "7px",
                    border: "1.5px solid #cbd5e1",
                    fontSize: "1.1rem",
                    fontWeight: 700,
                    letterSpacing: "0.25em",
                    textAlign: "center",
                    outline: "none",
                    boxSizing: "border-box",
                    fontFamily: "monospace",
                  }}
                />
              </div>

              <div style={{ marginBottom: "1rem" }}>
                <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#334155", marginBottom: "0.35rem" }}>
                  Type <span style={{ color: "#dc2626" }}>&quot;WIPE_DATA&quot;</span> to confirm *
                </label>
                <input
                  type="text"
                  placeholder="WIPE_DATA"
                  value={wipeConfirmText}
                  onChange={(e) => setWipeConfirmText(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "0.6rem 0.85rem",
                    borderRadius: "7px",
                    border: "1.5px solid #cbd5e1",
                    fontSize: "0.9rem",
                    fontWeight: 700,
                    outline: "none",
                    boxSizing: "border-box",
                  }}
                />
              </div>

              <div style={{ marginBottom: "1.5rem" }}>
                <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.82rem", color: "#334155", cursor: "pointer", fontWeight: 600 }}>
                  <input
                    type="checkbox"
                    checked={wipeStorage}
                    onChange={(e) => setWipeStorage(e.target.checked)}
                    style={{ width: "16px", height: "16px", accentColor: "#dc2626" }}
                  />
                  <span>Also delete uploaded avatars, files, and stored attachments</span>
                </label>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
                <button
                  type="button"
                  onClick={handleExecuteDataWipe}
                  disabled={isWipingData || wipeCode.length !== 6 || wipeConfirmText.trim() !== "WIPE_DATA"}
                  style={{
                    width: "100%",
                    padding: "0.75rem 1.25rem",
                    borderRadius: "8px",
                    border: "none",
                    background: isWipingData || wipeCode.length !== 6 || wipeConfirmText.trim() !== "WIPE_DATA" ? "#94a3b8" : "#dc2626",
                    color: "#fff",
                    fontWeight: 700,
                    fontSize: "0.88rem",
                    cursor: isWipingData || wipeCode.length !== 6 || wipeConfirmText.trim() !== "WIPE_DATA" ? "not-allowed" : "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "0.45rem",
                  }}
                >
                  <Trash2 size={16} />
                  <span>{isWipingData ? "Wiping Operational Data..." : "Permanently Wipe Operational Data"}</span>
                </button>

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "0.25rem" }}>
                  <button
                    type="button"
                    onClick={handleRequestWipeCode}
                    disabled={isRequestingWipeCode}
                    style={{ background: "none", border: "none", color: "#0d9488", fontSize: "0.78rem", fontWeight: 600, cursor: "pointer", padding: 0 }}
                  >
                    Resend code
                  </button>
                  <button
                    type="button"
                    onClick={handleResetWipeState}
                    style={{ background: "none", border: "none", color: "#64748b", fontSize: "0.78rem", fontWeight: 600, cursor: "pointer", padding: 0 }}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Success Summary */}
          {dataWipeStep === "wiped" && (
            <div style={{ textAlign: "center", padding: "1rem 0" }}>
              <div
                style={{
                  width: "52px",
                  height: "52px",
                  borderRadius: "50%",
                  background: "#ecfdf5",
                  border: "2px solid #a7f3d0",
                  color: "#059669",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  margin: "0 auto 1rem",
                }}
              >
                <CheckCircle2 size={32} />
              </div>

              <h3 style={{ fontSize: "1.15rem", fontWeight: 800, color: "#0f172a", margin: "0 0 0.35rem" }}>
                Data Wiped Successfully!
              </h3>
              <p style={{ fontSize: "0.82rem", color: "#64748b", margin: "0 0 1.25rem 0" }}>
                All operational data has been deleted from the database. Administrator accounts were safely preserved.
              </p>

              {wipeSuccessSummary?.summary && (
                <div
                  style={{
                    background: "#f8fafc",
                    border: "1px solid #e2e8f0",
                    borderRadius: "10px",
                    padding: "1rem",
                    marginBottom: "1.25rem",
                    textAlign: "left",
                  }}
                >
                  <div style={{ fontSize: "0.74rem", fontWeight: 800, color: "#475569", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.75rem" }}>
                    Deletion Summary
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.6rem", fontSize: "0.8rem" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px dashed #e2e8f0", paddingBottom: "0.25rem" }}>
                      <span style={{ color: "#64748b" }}>Tutors Deleted:</span>
                      <strong>{wipeSuccessSummary.summary.tutors_deleted ?? 0}</strong>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px dashed #e2e8f0", paddingBottom: "0.25rem" }}>
                      <span style={{ color: "#64748b" }}>Students Deleted:</span>
                      <strong>{wipeSuccessSummary.summary.students_deleted ?? 0}</strong>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px dashed #e2e8f0", paddingBottom: "0.25rem" }}>
                      <span style={{ color: "#64748b" }}>Parents Deleted:</span>
                      <strong>{wipeSuccessSummary.summary.parents_deleted ?? 0}</strong>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px dashed #e2e8f0", paddingBottom: "0.25rem" }}>
                      <span style={{ color: "#64748b" }}>Sessions Deleted:</span>
                      <strong>{wipeSuccessSummary.summary.sessions_deleted ?? 0}</strong>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px dashed #e2e8f0", paddingBottom: "0.25rem" }}>
                      <span style={{ color: "#64748b" }}>Assignments:</span>
                      <strong>{wipeSuccessSummary.summary.assignments_deleted ?? 0}</strong>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px dashed #e2e8f0", paddingBottom: "0.25rem" }}>
                      <span style={{ color: "#64748b" }}>Messages:</span>
                      <strong>{wipeSuccessSummary.summary.messages_deleted ?? 0}</strong>
                    </div>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  handleResetWipeState();
                  onReturnOverview();
                }}
                style={{
                  padding: "0.65rem 1.5rem",
                  borderRadius: "8px",
                  border: "none",
                  background: "#0d9488",
                  color: "#fff",
                  fontWeight: 700,
                  fontSize: "0.85rem",
                  cursor: "pointer",
                }}
              >
                Return to Overview Dashboard
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
