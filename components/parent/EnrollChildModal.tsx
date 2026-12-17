"use client";

import { useState } from "react";
import { AlertCircle, Check, Plus, UserPlus, X } from "lucide-react";
import { API_ENDPOINTS } from "@/app/constants/endpoints";

const AVAILABLE_SUBJECTS = [
  "Mathematics",
  "Physics",
  "Chemistry",
  "Biology",
  "Science",
  "English",
  "Economics",
  "Geography",
  "Computer Science",
];

const AVAILABLE_LEVELS = [
  "Year 1-6",
  "11 Plus preparation",
  "Sat preparation",
  "Year 7-11",
  "GCSE preparation",
  "A level preparation",
  "National 5 preparation",
];

export type EnrolledChildResponse = {
  id: number;
  parent_name?: string;
  guardian_email?: string;
  student_name: string;
  username?: string | null;
  email?: string | null;
  phone?: string | null;
  subjects: string[];
  level: string;
  notes?: string | null;
  status: string;
  is_onboarded?: boolean;
  onboarded_at?: string | null;
  relationship?: string | null;
  created_at?: string;
};

type EnrollChildModalProps = {
  onClose: () => void;
  getBackendApiUrl: () => string;
  getAuthHeaders: () => Record<string, string>;
  onEnrolled: (child: EnrolledChildResponse | null, message: string, relationship: string) => void;
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "0.58rem 0.8rem",
  borderRadius: "8px",
  border: "1px solid #cbd5e1",
  background: "#ffffff",
  color: "#0f172a",
  fontSize: "0.85rem",
  outline: "none",
  boxSizing: "border-box",
};

const labelStyle: React.CSSProperties = {
  display: "block",
  fontSize: "0.78rem",
  fontWeight: 700,
  color: "#334155",
  marginBottom: "0.35rem",
};

export default function EnrollChildModal({
  onClose,
  getBackendApiUrl,
  getAuthHeaders,
  onEnrolled,
}: EnrollChildModalProps) {
  const [studentName, setStudentName] = useState("");
  const [relationship, setRelationship] = useState("son");
  const [level, setLevel] = useState("GCSE preparation");
  const [subjects, setSubjects] = useState<string[]>(["Mathematics"]);
  const [customSubject, setCustomSubject] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  const toggleSubject = (subj: string) => {
    setSubjects((prev) =>
      prev.includes(subj) ? prev.filter((s) => s !== subj) : [...prev, subj]
    );
  };

  const addCustomSubject = () => {
    const trimmed = customSubject.trim();
    if (!trimmed) return;
    if (!subjects.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
      setSubjects((prev) => [...prev, trimmed]);
    }
    setCustomSubject("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setError(null);
    setFieldErrors({});

    const trimmedName = studentName.trim();
    if (!trimmedName) {
      setError("Please enter your child's full name.");
      return;
    }
    if (subjects.length === 0) {
      setError("Please select at least one subject.");
      return;
    }

    const payload: Record<string, unknown> = {
      student_name: trimmedName,
      subjects,
      level,
      relationship,
    };
    if (email.trim()) payload.email = email.trim();
    if (phone.trim()) payload.phone = phone.trim();
    if (notes.trim()) payload.notes = notes.trim();

    setIsSubmitting(true);
    try {
      const baseUrl = getBackendApiUrl();
      const res = await fetch(`${baseUrl}${API_ENDPOINTS.PARENT.CHILDREN}`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => null);
      if (!res.ok) {
        if (res.status === 422 && data?.errors) {
          setFieldErrors(data.errors);
          const firstErr = Object.values(data.errors).flat()[0] as string | undefined;
          setError(firstErr || data?.message || "Please check the highlighted fields.");
        } else {
          setError(data?.message || `Unable to enroll child (HTTP ${res.status}).`);
        }
        return;
      }

      onEnrolled(
        data?.child || null,
        data?.message || "Child enrolled and linked successfully. Pending admin approval and onboarding.",
        relationship
      );
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Network error while enrolling child.";
      setError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      onClick={() => !isSubmitting && onClose()}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(15, 23, 42, 0.5)",
        backdropFilter: "blur(3px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1100,
        padding: "1rem",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "#ffffff",
          border: "1px solid #e2e8f0",
          borderRadius: "14px",
          width: "100%",
          maxWidth: "560px",
          maxHeight: "92vh",
          overflowY: "auto",
          padding: "1.6rem",
          boxShadow: "0 20px 45px -12px rgba(15, 23, 42, 0.22)",
        }}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: "1rem",
            marginBottom: "1.1rem",
            paddingBottom: "0.9rem",
            borderBottom: "1px solid #f1f5f9",
          }}
        >
          <div>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.35rem",
                color: "#0d9488",
                fontSize: "0.72rem",
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.04em",
                marginBottom: "0.25rem",
              }}
            >
              <UserPlus size={14} />
              <span>New Student Enrollment</span>
            </div>
            <h3 style={{ fontSize: "1.15rem", fontWeight: 800, color: "#0f172a", margin: 0 }}>
              Enroll &amp; Link a Student
            </h3>
            <p style={{ fontSize: "0.8rem", color: "#64748b", margin: "0.2rem 0 0" }}>
              Your child will be linked to your guardian account and submitted for admin approval and onboarding.
            </p>
          </div>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            style={{
              background: "#f8fafc",
              border: "1px solid #e2e8f0",
              borderRadius: "8px",
              padding: "0.35rem",
              color: "#64748b",
              cursor: "pointer",
              display: "flex",
            }}
          >
            <X size={16} />
          </button>
        </div>

        {error && (
          <div
            style={{
              background: "#fef2f2",
              border: "1px solid #fecaca",
              borderRadius: "8px",
              padding: "0.65rem 0.85rem",
              color: "#b91c1c",
              fontSize: "0.82rem",
              marginBottom: "1rem",
              display: "flex",
              alignItems: "center",
              gap: "0.45rem",
            }}
          >
            <AlertCircle size={15} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "0.95rem" }}>
          {/* Name & Relationship */}
          <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: "0.8rem" }}>
            <div>
              <label style={labelStyle}>Student Full Name *</label>
              <input
                type="text"
                required
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="e.g. Tobias Ogemdi"
                style={{
                  ...inputStyle,
                  border: fieldErrors.student_name ? "1px solid #ef4444" : "1px solid #cbd5e1",
                }}
              />
              {fieldErrors.student_name && (
                <p style={{ color: "#dc2626", fontSize: "0.72rem", margin: "0.2rem 0 0" }}>
                  {fieldErrors.student_name[0]}
                </p>
              )}
            </div>

            <div>
              <label style={labelStyle}>Relationship</label>
              <select
                value={relationship}
                onChange={(e) => setRelationship(e.target.value)}
                style={inputStyle}
              >
                <option value="son">Son</option>
                <option value="daughter">Daughter</option>
                <option value="ward">Ward</option>
                <option value="child">Child</option>
                <option value="sibling">Sibling</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>

          {/* Email & Phone */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.8rem" }}>
            <div>
              <label style={labelStyle}>
                Student Email <span style={{ color: "#94a3b8", fontWeight: 500 }}>(Optional)</span>
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g. tobias@gmail.com"
                style={{
                  ...inputStyle,
                  border: fieldErrors.email ? "1px solid #ef4444" : "1px solid #cbd5e1",
                }}
              />
              {fieldErrors.email && (
                <p style={{ color: "#dc2626", fontSize: "0.72rem", margin: "0.2rem 0 0" }}>
                  {fieldErrors.email[0]}
                </p>
              )}
            </div>

            <div>
              <label style={labelStyle}>
                Student Phone <span style={{ color: "#94a3b8", fontWeight: 500 }}>(Optional)</span>
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. +447911000333"
                style={{
                  ...inputStyle,
                  border: fieldErrors.phone ? "1px solid #ef4444" : "1px solid #cbd5e1",
                }}
              />
            </div>
          </div>

          {/* Curriculum / Level */}
          <div>
            <label style={labelStyle}>Study Level / Curriculum *</label>
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              style={{
                ...inputStyle,
                border: fieldErrors.level ? "1px solid #ef4444" : "1px solid #cbd5e1",
              }}
            >
              {AVAILABLE_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          {/* Subjects */}
          <div>
            <label style={labelStyle}>
              Subjects Needed * <span style={{ color: "#64748b", fontWeight: 500 }}>({subjects.length} selected)</span>
            </label>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", marginBottom: "0.55rem" }}>
              {Array.from(new Set([...AVAILABLE_SUBJECTS, ...subjects])).map((subj) => {
                const selected = subjects.includes(subj);
                return (
                  <button
                    key={subj}
                    type="button"
                    onClick={() => toggleSubject(subj)}
                    style={{
                      padding: "0.32rem 0.7rem",
                      borderRadius: "999px",
                      border: selected ? "1px solid #0d9488" : "1px solid #cbd5e1",
                      background: selected ? "#f0fdfa" : "#f8fafc",
                      color: selected ? "#0f766e" : "#475569",
                      fontSize: "0.76rem",
                      fontWeight: 600,
                      cursor: "pointer",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "0.3rem",
                    }}
                  >
                    {selected && <Check size={12} />}
                    <span>{subj}</span>
                  </button>
                );
              })}
            </div>

            <div style={{ display: "flex", gap: "0.45rem" }}>
              <input
                type="text"
                value={customSubject}
                onChange={(e) => setCustomSubject(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addCustomSubject();
                  }
                }}
                placeholder="Add another subject (e.g. Statistics)"
                style={{
                  flex: 1,
                  padding: "0.48rem 0.75rem",
                  borderRadius: "8px",
                  border: "1px solid #cbd5e1",
                  background: "#ffffff",
                  color: "#0f172a",
                  fontSize: "0.8rem",
                  outline: "none",
                }}
              />
              <button
                type="button"
                onClick={addCustomSubject}
                style={{
                  padding: "0.48rem 0.85rem",
                  borderRadius: "8px",
                  border: "1px solid #cbd5e1",
                  background: "#f8fafc",
                  color: "#334155",
                  fontSize: "0.78rem",
                  fontWeight: 700,
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.25rem",
                }}
              >
                <Plus size={13} />
                <span>Add</span>
              </button>
            </div>
            {fieldErrors.subjects && (
              <p style={{ color: "#dc2626", fontSize: "0.72rem", margin: "0.25rem 0 0" }}>
                {fieldErrors.subjects[0]}
              </p>
            )}
          </div>

          {/* Learning Notes */}
          <div>
            <label style={labelStyle}>
              Learning Goals / Notes <span style={{ color: "#94a3b8", fontWeight: 500 }}>(Optional)</span>
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Needs assistance with organic chemistry and exam technique"
              style={{
                ...inputStyle,
                fontFamily: "inherit",
                resize: "vertical",
              }}
            />
          </div>

          <div
            style={{
              background: "#f0fdfa",
              border: "1px solid #99f6e4",
              borderRadius: "8px",
              padding: "0.65rem 0.85rem",
              fontSize: "0.76rem",
              color: "#115e59",
              lineHeight: 1.45,
            }}
          >
            After submitting, our admin team will approve and onboard your child&apos;s student portal account before matching tutors and setting up lessons.
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.6rem", marginTop: "0.25rem" }}>
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onClose}
              style={{
                padding: "0.52rem 1rem",
                borderRadius: "8px",
                border: "1px solid #cbd5e1",
                background: "#ffffff",
                color: "#475569",
                fontSize: "0.82rem",
                fontWeight: 600,
                cursor: isSubmitting ? "not-allowed" : "pointer",
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              style={{
                padding: "0.52rem 1.15rem",
                borderRadius: "8px",
                border: "none",
                background: "#0d9488",
                color: "#ffffff",
                fontSize: "0.82rem",
                fontWeight: 700,
                cursor: isSubmitting ? "wait" : "pointer",
                opacity: isSubmitting ? 0.75 : 1,
                display: "inline-flex",
                alignItems: "center",
                gap: "0.35rem",
              }}
            >
              <UserPlus size={15} />
              <span>{isSubmitting ? "Enrolling..." : "Enroll Student"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
