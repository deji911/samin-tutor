"use client";

import { useState, useEffect } from "react";
import { AlertCircle, BookOpen, GraduationCap, Link2, Mail, Phone, ShieldCheck, User, X } from "lucide-react";
import { API_ENDPOINTS } from "@/app/constants/endpoints";

export type LinkParentStudentOption = {
  id: string | number;
  student_id?: string | number;
  student: string;
  parent?: string;
  username?: string;
  level: string;
  subject?: string;
  subjects?: string[];
  phone?: string;
  email?: string;
  guardian_email?: string;
  status?: string;
  is_onboarded?: boolean;
};

export type LinkedChildPayload = {
  id: number | string;
  parent_name?: string;
  guardian_email?: string | null;
  student_name?: string;
  username?: string | null;
  email?: string | null;
  phone?: string;
  subjects?: string[];
  level?: string;
  status?: string;
  is_onboarded?: boolean;
  onboarded_at?: string | null;
};

export type LinkParentTargetStudent = {
  id?: string | number;
  student_id?: string | number;
  email?: string | null;
  guardian_email?: string | null;
};

type ParentContactOption = {
  user_id: number;
  name: string;
  email: string;
  phone?: string | null;
  role?: string;
};

type LinkParentModalProps = {
  onClose: () => void;
  student: LinkParentTargetStudent | null;
  bookings: LinkParentStudentOption[];
  resolveStudentId: (id: string | number | undefined | null) => string | number;
  getBackendApiUrl: () => string;
  getAuthHeaders: () => Record<string, string>;
  onLinkedSuccess: (linkedChild: LinkedChildPayload | null, message: string) => void;
};

export default function LinkParentModal({
  onClose,
  student,
  bookings,
  resolveStudentId,
  getBackendApiUrl,
  getAuthHeaders,
  onLinkedSuccess,
}: LinkParentModalProps) {
  const initialStudentId = student ? String(resolveStudentId(student.student_id ?? student.id) || "") : "";

  const [selectedStudentId, setSelectedStudentId] = useState<string>(initialStudentId);
  const [selectedParentId, setSelectedParentId] = useState<string>("");
  const [relationship, setRelationship] = useState<string>("son");
  const [parentDirectory, setParentDirectory] = useState<ParentContactOption[]>([]);
  const [loadingDirectory, setLoadingDirectory] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const baseUrl = getBackendApiUrl();
    const headers = getAuthHeaders();

    fetch(`${baseUrl}${API_ENDPOINTS.ADMIN.CHAT_CONTACTS}?role=parent&per_page=100`, { headers })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data) return;
        const rawList: ParentContactOption[] = Array.isArray(data?.data)
          ? data.data
          : Array.isArray(data)
          ? data
          : [];
        const parentsOnly = rawList.filter((c) => c.role === "parent" || !c.role);
        setParentDirectory(parentsOnly);

        if (student?.guardian_email) {
          const matchedParent = parentsOnly.find(
            (p) => p.email?.toLowerCase() === student.guardian_email?.toLowerCase()
          );
          if (matchedParent) {
            setSelectedParentId(String(matchedParent.user_id));
          }
        }
      })
      .catch((err) => {
        console.error("Error fetching parent accounts:", err);
      })
      .finally(() => {
        if (!cancelled) setLoadingDirectory(false);
      });

    return () => {
      cancelled = true;
    };
    // Run once when modal mounts
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectedStudentObj = bookings.find(
    (b) => String(b.student_id ?? b.id) === String(selectedStudentId)
  );
  const selectedParentObj = parentDirectory.find(
    (p) => String(p.user_id) === String(selectedParentId)
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setError(null);

    if (!selectedStudentId) {
      setError("Please select a student to link.");
      return;
    }
    if (!selectedParentId) {
      setError("Please select an existing parent account to link with.");
      return;
    }

    const payload: Record<string, string | number> = {
      student_id: Number(selectedStudentId) || selectedStudentId,
      parent_id: Number(selectedParentId) || selectedParentId,
      relationship: relationship.trim() || "child",
    };
    if (selectedParentObj?.email) {
      payload.parent_email = selectedParentObj.email;
    }

    setIsSubmitting(true);
    try {
      const baseUrl = getBackendApiUrl();
      const res = await fetch(`${baseUrl}${API_ENDPOINTS.ADMIN.STUDENTS_LINK_PARENT}`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => null);
      if (!res.ok) {
        const firstErr =
          data?.errors && typeof data.errors === "object"
            ? (Object.values(data.errors).flat()[0] as string | undefined)
            : undefined;
        setError(firstErr || data?.message || `Failed to link student with parent (HTTP ${res.status}).`);
        return;
      }

      onLinkedSuccess(
        data?.child || null,
        data?.message || "✅ Student linked with parent account successfully."
      );
      onClose();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Network error while linking student with parent.";
      console.error("handleLinkParentSubmit error:", err);
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      onClick={() => {
        if (!isSubmitting) onClose();
      }}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(15, 23, 42, 0.72)",
        backdropFilter: "blur(4px)",
        zIndex: 1120,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1rem",
        animation: "fadeUp 0.2s ease",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "#fff",
          borderRadius: "16px",
          width: "100%",
          maxWidth: "540px",
          maxHeight: "90vh",
          overflowY: "auto",
          boxShadow: "0 25px 60px rgba(0, 0, 0, 0.3)",
        }}
      >
        {/* Header */}
        <div
          style={{
            background: "linear-gradient(135deg, #1d4ed8, #1e40af)",
            padding: "1.2rem 1.5rem",
            color: "#fff",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderRadius: "16px 16px 0 0",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
            <Link2 size={20} />
            <div>
              <h3 style={{ margin: 0, fontSize: "1.05rem", fontWeight: 800 }}>
                Link Student with Existing Parent
              </h3>
              <p style={{ margin: "0.15rem 0 0", fontSize: "0.76rem", color: "#dbeafe" }}>
                Select an existing student and pair them with a registered parent account
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            style={{
              background: "rgba(255,255,255,0.2)",
              border: "none",
              color: "#fff",
              width: "28px",
              height: "28px",
              borderRadius: "50%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
            }}
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ padding: "1.4rem 1.5rem", display: "flex", flexDirection: "column", gap: "1.05rem" }}>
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
              }}
            >
              <AlertCircle size={15} style={{ flexShrink: 0 }} />
              <span>{error}</span>
            </div>
          )}

          {/* Section 1: Select Existing Student */}
          <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "10px", padding: "1rem" }}>
            <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 800, color: "#0f172a", marginBottom: "0.45rem" }}>
              Select Existing Student
            </label>
            <select
              value={selectedStudentId}
              onChange={(e) => setSelectedStudentId(e.target.value)}
              style={{
                width: "100%",
                padding: "0.55rem 0.75rem",
                borderRadius: "8px",
                border: "1.5px solid #cbd5e1",
                fontSize: "0.86rem",
                background: "#fff",
                color: "#0f172a",
                fontWeight: 600,
              }}
            >
              <option value="">— Choose a student —</option>
              {bookings.map((b) => {
                const sid = String(b.student_id ?? b.id);
                return (
                  <option key={sid} value={sid}>
                    {b.student} ({b.level})
                  </option>
                );
              })}
            </select>

            {selectedStudentObj && (
              <div
                style={{
                  marginTop: "0.75rem",
                  background: "#fff",
                  border: "1px solid #dbeafe",
                  borderRadius: "8px",
                  padding: "0.8rem 0.9rem",
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.35rem",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem", flexWrap: "wrap" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.45rem" }}>
                    <User size={15} color="#1d4ed8" />
                    <span style={{ fontWeight: 800, fontSize: "0.88rem", color: "#0f172a" }}>
                      {selectedStudentObj.student}
                    </span>
                    {selectedStudentObj.username && (
                      <span style={{ fontSize: "0.74rem", color: "#64748b" }}>
                        (@{selectedStudentObj.username})
                      </span>
                    )}
                  </div>
                  <span
                    style={{
                      fontSize: "0.7rem",
                      fontWeight: 700,
                      padding: "0.15rem 0.5rem",
                      borderRadius: "999px",
                      background: selectedStudentObj.is_onboarded ? "#dcfce7" : "#eef2ff",
                      color: selectedStudentObj.is_onboarded ? "#166534" : "#4338ca",
                    }}
                  >
                    {selectedStudentObj.is_onboarded ? "Onboarded" : "Pending Onboarding"}
                  </span>
                </div>

                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", fontSize: "0.77rem", color: "#475569", marginTop: "0.15rem" }}>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
                    <GraduationCap size={13} color="#0d9488" />
                    <strong>{selectedStudentObj.level}</strong>
                  </span>
                  {(selectedStudentObj.subjects?.length || selectedStudentObj.subject) && (
                    <span style={{ display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
                      <BookOpen size={13} color="#0d9488" />
                      <span>
                        {selectedStudentObj.subjects && selectedStudentObj.subjects.length > 0
                          ? selectedStudentObj.subjects.join(", ")
                          : selectedStudentObj.subject}
                      </span>
                    </span>
                  )}
                </div>

                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.85rem", fontSize: "0.75rem", color: "#64748b", borderTop: "1px solid #f1f5f9", paddingTop: "0.45rem", marginTop: "0.2rem" }}>
                  {(selectedStudentObj.guardian_email || selectedStudentObj.email) && (
                    <span style={{ display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
                      <Mail size={12} color="#64748b" />
                      <span>{selectedStudentObj.guardian_email || selectedStudentObj.email}</span>
                    </span>
                  )}
                  {selectedStudentObj.phone && selectedStudentObj.phone !== "—" && (
                    <span style={{ display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
                      <Phone size={12} color="#64748b" />
                      <span>{selectedStudentObj.phone}</span>
                    </span>
                  )}
                  {selectedStudentObj.parent && (
                    <span>Listed parent: <strong>{selectedStudentObj.parent}</strong></span>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Section 2: Link With Existing Parent */}
          <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "10px", padding: "1rem" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.45rem" }}>
              <label style={{ fontSize: "0.8rem", fontWeight: 800, color: "#0f172a", margin: 0 }}>
                Link with Existing Parent
              </label>
              {loadingDirectory && (
                <span style={{ fontSize: "0.72rem", color: "#64748b" }}>Loading parents…</span>
              )}
            </div>

            <select
              value={selectedParentId}
              onChange={(e) => setSelectedParentId(e.target.value)}
              disabled={loadingDirectory && parentDirectory.length === 0}
              style={{
                width: "100%",
                padding: "0.55rem 0.75rem",
                borderRadius: "8px",
                border: "1.5px solid #cbd5e1",
                fontSize: "0.86rem",
                background: "#fff",
                color: "#0f172a",
                fontWeight: 600,
              }}
            >
              <option value="">
                {loadingDirectory
                  ? "Loading registered parents…"
                  : parentDirectory.length === 0
                  ? "No registered parent accounts found"
                  : "— Choose a registered parent —"}
              </option>
              {parentDirectory.map((p) => (
                <option key={p.user_id} value={String(p.user_id)}>
                  {p.name} ({p.email})
                </option>
              ))}
            </select>

            {selectedParentObj && (
              <div
                style={{
                  marginTop: "0.75rem",
                  background: "#fff",
                  border: "1px solid #d1fae5",
                  borderRadius: "8px",
                  padding: "0.8rem 0.9rem",
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.35rem",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.45rem" }}>
                    <ShieldCheck size={15} color="#0d9488" />
                    <span style={{ fontWeight: 800, fontSize: "0.88rem", color: "#0f172a" }}>
                      {selectedParentObj.name}
                    </span>
                  </div>
                  <span
                    style={{
                      fontSize: "0.7rem",
                      fontWeight: 700,
                      padding: "0.15rem 0.5rem",
                      borderRadius: "999px",
                      background: "#dcfce7",
                      color: "#166534",
                    }}
                  >
                    Verified Guardian Account
                  </span>
                </div>

                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.85rem", fontSize: "0.76rem", color: "#475569", marginTop: "0.15rem" }}>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
                    <Mail size={12} color="#0d9488" />
                    <span>{selectedParentObj.email}</span>
                  </span>
                  {selectedParentObj.phone && (
                    <span style={{ display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
                      <Phone size={12} color="#0d9488" />
                      <span>{selectedParentObj.phone}</span>
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Section 3: Relationship */}
          <div>
            <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, color: "#334155", marginBottom: "0.35rem" }}>
              Relationship to Parent
            </label>
            <select
              value={relationship}
              onChange={(e) => setRelationship(e.target.value)}
              style={{
                width: "100%",
                padding: "0.55rem 0.75rem",
                borderRadius: "8px",
                border: "1.5px solid #cbd5e1",
                fontSize: "0.85rem",
                background: "#fff",
                color: "#0f172a",
                fontWeight: 600,
              }}
            >
              <option value="son">Son</option>
              <option value="daughter">Daughter</option>
              <option value="ward">Ward</option>
              <option value="child">Child</option>
              <option value="sibling">Sibling</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.75rem", paddingTop: "0.25rem" }}>
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onClose}
              style={{
                padding: "0.55rem 1rem",
                background: "#fff",
                border: "1.5px solid #cbd5e1",
                borderRadius: "8px",
                color: "#475569",
                fontWeight: 600,
                fontSize: "0.84rem",
                cursor: isSubmitting ? "not-allowed" : "pointer",
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !selectedStudentId || !selectedParentId}
              style={{
                padding: "0.55rem 1.25rem",
                background:
                  !selectedStudentId || !selectedParentId
                    ? "#94a3b8"
                    : "linear-gradient(135deg, #1d4ed8, #1e40af)",
                border: "none",
                borderRadius: "8px",
                color: "#fff",
                fontWeight: 700,
                fontSize: "0.84rem",
                cursor:
                  isSubmitting || !selectedStudentId || !selectedParentId
                    ? "not-allowed"
                    : "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: "0.4rem",
                opacity: isSubmitting ? 0.75 : 1,
              }}
            >
              <Link2 size={14} />
              <span>{isSubmitting ? "Linking..." : "Link with Parent"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
