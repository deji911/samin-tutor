"use client";

import { AlertCircle, Check, CheckCircle2, Copy, Link2, RefreshCw, ShieldCheck, Sparkles, X } from "lucide-react";

type GuardianFormState = {
  guardian_name: string;
  guardian_email: string;
  guardian_phone: string;
  relationship: string;
  ward_username: string;
  reset_ward_password: boolean;
  send_email: boolean;
};

type GuardianOnboardingModalProps = {
  isOpen: boolean;
  onClose: () => void;
  student: any | null;
  isSubmitting: boolean;
  error: string | null;
  fieldErrors: Record<string, string[]>;
  result: {
    parent?: { name: string; email: string; temporary_password?: string; must_change_password?: boolean };
    ward?: { name: string; username: string; temporary_password?: string; must_change_password?: boolean };
  } | null;
  form: GuardianFormState;
  setForm: React.Dispatch<React.SetStateAction<GuardianFormState>>;
  copiedKey: string | null;
  setCopiedKey: (key: string | null) => void;
  onSubmit: (e: React.FormEvent) => void;
  onSwitchToLinkExisting: (student: any) => void;
};

export default function GuardianOnboardingModal({
  isOpen,
  onClose,
  student,
  isSubmitting,
  error,
  fieldErrors,
  result,
  form,
  setForm,
  copiedKey,
  setCopiedKey,
  onSubmit,
  onSwitchToLinkExisting,
}: GuardianOnboardingModalProps) {
  if (!isOpen || !student) return null;

  return (
    <div
      className="modal-overlay"
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(15, 23, 42, 0.75)",
        backdropFilter: "blur(6px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
        padding: "1rem",
      }}
      onClick={() => {
        if (!isSubmitting) onClose();
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "#fff",
          borderRadius: "16px",
          width: "100%",
          maxWidth: "560px",
          maxHeight: "90vh",
          overflowY: "auto",
          boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.3)",
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: "1.25rem 1.5rem",
            borderBottom: "1px solid #e2e8f0",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            background: "linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)",
            borderRadius: "16px 16px 0 0",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
            <div
              style={{
                width: "2.2rem",
                height: "2.2rem",
                borderRadius: "8px",
                background: "rgba(99, 102, 241, 0.12)",
                color: "#4f46e5",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <ShieldCheck size={20} />
            </div>
            <div>
              <h3 style={{ fontSize: "1.1rem", fontWeight: 800, color: "#0f172a", margin: 0 }}>
                Onboard Guardian
              </h3>
              <p style={{ fontSize: "0.78rem", color: "#64748b", margin: 0 }}>
                Student: <strong>{student.student_name || student.student || "Student"}</strong>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: "none",
              border: "none",
              color: "#94a3b8",
              cursor: "pointer",
              padding: "0.25rem",
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: "1.5rem" }}>
          {result ? (
            <div>
              <div
                style={{
                  textAlign: "center",
                  marginBottom: "1.25rem",
                  padding: "1rem",
                  background: "#f0fdf4",
                  border: "1px solid #bbf7d0",
                  borderRadius: "10px",
                }}
              >
                <CheckCircle2 size={32} color="#16a34a" style={{ margin: "0 auto 0.4rem" }} />
                <h4 style={{ fontSize: "1.05rem", fontWeight: 800, color: "#166534", margin: "0 0 0.2rem" }}>
                  Guardian Linked Successfully!
                </h4>
                <p style={{ fontSize: "0.82rem", color: "#15803d", margin: 0 }}>
                  Temporary login credentials have been generated and optionally emailed.
                </p>
              </div>

              {result.parent && (
                <div
                  style={{
                    background: "#f8fafc",
                    border: "1.5px solid #cbd5e1",
                    borderRadius: "10px",
                    padding: "1rem",
                    marginBottom: "1rem",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
                    <span style={{ fontSize: "0.8rem", fontWeight: 800, color: "#4f46e5", textTransform: "uppercase" }}>
                      Parent / Guardian Credentials
                    </span>
                    <span style={{ fontSize: "0.72rem", background: "#e0e7ff", color: "#3730a3", padding: "0.15rem 0.45rem", borderRadius: "4px", fontWeight: 700 }}>
                      Role: Parent
                    </span>
                  </div>
                  <div style={{ fontSize: "0.85rem", color: "#334155", marginBottom: "0.25rem" }}>
                    <strong>Name:</strong> {result.parent.name}
                  </div>
                  <div style={{ fontSize: "0.85rem", color: "#334155", marginBottom: "0.5rem" }}>
                    <strong>Login Email:</strong> <code>{result.parent.email}</code>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "0.5rem 0.75rem",
                      background: "#ffffff",
                      border: "1px solid #e2e8f0",
                      borderRadius: "6px",
                    }}
                  >
                    <div>
                      <span style={{ fontSize: "0.72rem", color: "#64748b", display: "block" }}>Temporary Password</span>
                      <code style={{ fontSize: "0.95rem", fontWeight: 800, color: "#d97706" }}>
                        {result.parent.temporary_password || "••••••••"}
                      </code>
                    </div>
                    {result.parent.temporary_password && (
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(result.parent?.temporary_password || "");
                          setCopiedKey("parent_pw");
                          setTimeout(() => setCopiedKey(null), 2000);
                        }}
                        style={{
                          padding: "0.3rem 0.6rem",
                          background: copiedKey === "parent_pw" ? "#dcfce7" : "#f1f5f9",
                          color: copiedKey === "parent_pw" ? "#166534" : "#475569",
                          border: "1px solid #cbd5e1",
                          borderRadius: "6px",
                          cursor: "pointer",
                          fontSize: "0.75rem",
                          fontWeight: 700,
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "0.3rem",
                        }}
                      >
                        {copiedKey === "parent_pw" ? <Check size={12} /> : <Copy size={12} />}
                        <span>{copiedKey === "parent_pw" ? "Copied" : "Copy"}</span>
                      </button>
                    )}
                  </div>
                </div>
              )}

              {result.ward && (
                <div
                  style={{
                    background: "#f8fafc",
                    border: "1.5px solid #cbd5e1",
                    borderRadius: "10px",
                    padding: "1rem",
                    marginBottom: "1.25rem",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
                    <span style={{ fontSize: "0.8rem", fontWeight: 800, color: "#0d9488", textTransform: "uppercase" }}>
                      Student / Ward Credentials
                    </span>
                    <span style={{ fontSize: "0.72rem", background: "#ccfbf1", color: "#115e59", padding: "0.15rem 0.45rem", borderRadius: "4px", fontWeight: 700 }}>
                      Role: Student
                    </span>
                  </div>
                  <div style={{ fontSize: "0.85rem", color: "#334155", marginBottom: "0.25rem" }}>
                    <strong>Name:</strong> {result.ward.name}
                  </div>
                  <div style={{ fontSize: "0.85rem", color: "#334155", marginBottom: "0.5rem" }}>
                    <strong>Username:</strong> <code>{result.ward.username}</code>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "0.5rem 0.75rem",
                      background: "#ffffff",
                      border: "1px solid #e2e8f0",
                      borderRadius: "6px",
                    }}
                  >
                    <div>
                      <span style={{ fontSize: "0.72rem", color: "#64748b", display: "block" }}>Temporary Password</span>
                      <code style={{ fontSize: "0.95rem", fontWeight: 800, color: "#d97706" }}>
                        {result.ward.temporary_password || "••••••••"}
                      </code>
                    </div>
                    {result.ward.temporary_password && (
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(result.ward?.temporary_password || "");
                          setCopiedKey("ward_pw");
                          setTimeout(() => setCopiedKey(null), 2000);
                        }}
                        style={{
                          padding: "0.3rem 0.6rem",
                          background: copiedKey === "ward_pw" ? "#dcfce7" : "#f1f5f9",
                          color: copiedKey === "ward_pw" ? "#166534" : "#475569",
                          border: "1px solid #cbd5e1",
                          borderRadius: "6px",
                          cursor: "pointer",
                          fontSize: "0.75rem",
                          fontWeight: 700,
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "0.3rem",
                        }}
                      >
                        {copiedKey === "ward_pw" ? <Check size={12} /> : <Copy size={12} />}
                        <span>{copiedKey === "ward_pw" ? "Copied" : "Copy"}</span>
                      </button>
                    )}
                  </div>
                </div>
              )}

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.75rem" }}>
                <button
                  type="button"
                  onClick={onClose}
                  style={{
                    padding: "0.6rem 1.25rem",
                    background: "#0f172a",
                    color: "#fff",
                    border: "none",
                    borderRadius: "8px",
                    fontWeight: 700,
                    fontSize: "0.85rem",
                    cursor: "pointer",
                  }}
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={onSubmit}>
              <div
                style={{
                  padding: "0.75rem 0.9rem",
                  background: "#f0fdfa",
                  borderRadius: "8px",
                  border: "1px solid #99f6e4",
                  marginBottom: "0.85rem",
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "0.5rem",
                }}
              >
                <Sparkles size={16} color="#0d9488" style={{ flexShrink: 0, marginTop: "2px" }} />
                <p style={{ margin: 0, fontSize: "0.8rem", color: "#115e59", lineHeight: 1.45 }}>
                  <strong>Auto-Generated Credentials:</strong> You do not need to provide passwords. Secure temporary credentials for the parent and ward will be automatically generated and emailed to the guardian upon onboarding.
                </p>
              </div>

              <div
                style={{
                  padding: "0.6rem 0.85rem",
                  background: "#eff6ff",
                  border: "1px solid #bfdbfe",
                  borderRadius: "8px",
                  marginBottom: "1rem",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  gap: "0.5rem",
                }}
              >
                <span style={{ fontSize: "0.78rem", color: "#1e40af", fontWeight: 600 }}>
                  Guardian already has a parent account?
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onSwitchToLinkExisting(student);
                  }}
                  style={{
                    background: "#fff",
                    border: "1px solid #93c5fd",
                    color: "#1d4ed8",
                    borderRadius: "6px",
                    padding: "0.3rem 0.65rem",
                    fontSize: "0.75rem",
                    fontWeight: 700,
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.3rem",
                  }}
                >
                  <Link2 size={12} /> Link Existing Parent Instead
                </button>
              </div>

              {error && (
                <div
                  style={{
                    padding: "0.65rem 0.85rem",
                    background: "#fef2f2",
                    border: "1px solid #fca5a5",
                    borderRadius: "8px",
                    color: "#b91c1c",
                    fontSize: "0.82rem",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem",
                    marginBottom: "1rem",
                  }}
                >
                  <AlertCircle size={15} style={{ flexShrink: 0 }} />
                  <span>{error}</span>
                </div>
              )}

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.85rem", marginBottom: "0.85rem" }}>
                <div>
                  <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, color: "#334155", marginBottom: "0.3rem" }}>
                    Guardian Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Sarah Jenkins"
                    value={form.guardian_name}
                    onChange={(e) => setForm({ ...form, guardian_name: e.target.value })}
                    style={{
                      width: "100%",
                      padding: "0.55rem 0.75rem",
                      borderRadius: "6px",
                      border: fieldErrors.guardian_name ? "1px solid #ef4444" : "1px solid #cbd5e1",
                      fontSize: "0.85rem",
                      outline: "none",
                    }}
                  />
                  {fieldErrors.guardian_name && (
                    <p style={{ color: "#ef4444", fontSize: "0.75rem", marginTop: "0.2rem" }}>
                      {fieldErrors.guardian_name[0]}
                    </p>
                  )}
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, color: "#334155", marginBottom: "0.3rem" }}>
                    Guardian Email *
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="sarah.jenkins@example.com"
                    value={form.guardian_email}
                    onChange={(e) => setForm({ ...form, guardian_email: e.target.value })}
                    style={{
                      width: "100%",
                      padding: "0.55rem 0.75rem",
                      borderRadius: "6px",
                      border: fieldErrors.guardian_email ? "1px solid #ef4444" : "1px solid #cbd5e1",
                      fontSize: "0.85rem",
                      outline: "none",
                    }}
                  />
                  {fieldErrors.guardian_email && (
                    <p style={{ color: "#ef4444", fontSize: "0.75rem", marginTop: "0.2rem" }}>
                      {fieldErrors.guardian_email[0]}
                    </p>
                  )}
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.85rem", marginBottom: "0.85rem" }}>
                <div>
                  <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, color: "#334155", marginBottom: "0.3rem" }}>
                    Guardian Phone
                  </label>
                  <input
                    type="text"
                    placeholder="+44 7911 123456"
                    value={form.guardian_phone}
                    onChange={(e) => setForm({ ...form, guardian_phone: e.target.value })}
                    style={{
                      width: "100%",
                      padding: "0.55rem 0.75rem",
                      borderRadius: "6px",
                      border: "1px solid #cbd5e1",
                      fontSize: "0.85rem",
                      outline: "none",
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, color: "#334155", marginBottom: "0.3rem" }}>
                    Relationship
                  </label>
                  <select
                    value={form.relationship}
                    onChange={(e) => setForm({ ...form, relationship: e.target.value })}
                    style={{
                      width: "100%",
                      padding: "0.55rem 0.75rem",
                      borderRadius: "6px",
                      border: "1px solid #cbd5e1",
                      fontSize: "0.85rem",
                      outline: "none",
                      background: "#fff",
                    }}
                  >
                    <option value="Mother">Mother</option>
                    <option value="Father">Father</option>
                    <option value="Legal Guardian">Legal Guardian</option>
                    <option value="Aunt / Uncle">Aunt / Uncle</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div style={{ marginBottom: "1rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.3rem" }}>
                  <label style={{ fontSize: "0.8rem", fontWeight: 700, color: "#334155", margin: 0 }}>
                    Ward Username (Student Login Identifier)
                  </label>
                  <span style={{ fontSize: "0.72rem", color: "#64748b", background: "#f1f5f9", padding: "0.1rem 0.45rem", borderRadius: "4px", fontWeight: 600 }}>
                    Auto-generated • Read-only
                  </span>
                </div>
                <input
                  type="text"
                  readOnly
                  placeholder="e.g. liam.jenkins"
                  value={form.ward_username}
                  style={{
                    width: "100%",
                    padding: "0.55rem 0.75rem",
                    borderRadius: "6px",
                    border: "1px solid #e2e8f0",
                    background: "#f8fafc",
                    color: "#475569",
                    fontSize: "0.85rem",
                    fontWeight: 600,
                    cursor: "not-allowed",
                    outline: "none",
                  }}
                />
              </div>

              <div style={{ padding: "0.75rem", background: "#f8fafc", borderRadius: "8px", border: "1px solid #e2e8f0", marginBottom: "1.25rem" }}>
                <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.82rem", color: "#334155", cursor: "pointer", marginBottom: "0.4rem" }}>
                  <input
                    type="checkbox"
                    checked={form.reset_ward_password}
                    onChange={(e) => setForm({ ...form, reset_ward_password: e.target.checked })}
                  />
                  <span>Reset student temporary password and require change on next login</span>
                </label>
                <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.82rem", color: "#334155", cursor: "pointer" }}>
                  <input
                    type="checkbox"
                    checked={form.send_email}
                    onChange={(e) => setForm({ ...form, send_email: e.target.checked })}
                  />
                  <span>Send onboarding notification emails with portal link to guardian</span>
                </label>
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.75rem" }}>
                <button
                  type="button"
                  onClick={onClose}
                  disabled={isSubmitting}
                  style={{
                    padding: "0.55rem 1rem",
                    background: "#fff",
                    border: "1.5px solid #cbd5e1",
                    borderRadius: "8px",
                    color: "#475569",
                    fontWeight: 600,
                    fontSize: "0.85rem",
                    cursor: "pointer",
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  style={{
                    padding: "0.55rem 1.25rem",
                    background: "linear-gradient(135deg,#6366f1,#4f46e5)",
                    border: "none",
                    borderRadius: "8px",
                    color: "#fff",
                    fontWeight: 700,
                    fontSize: "0.85rem",
                    cursor: isSubmitting ? "not-allowed" : "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.4rem",
                    boxShadow: "0 2px 8px rgba(99,102,241,0.3)",
                    opacity: isSubmitting ? 0.75 : 1,
                  }}
                >
                  {isSubmitting ? (
                    <>
                      <RefreshCw size={14} className="spin" />
                      <span>Onboarding...</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck size={15} />
                      <span>Complete Guardian Onboarding</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
