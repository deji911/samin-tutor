"use client";

import { AlertCircle, Check, Mail, UserPlus, X } from "lucide-react";
import { QUALIFICATIONS_LIST } from "../../app/constants/qualifications";

type EnrollTutorModalProps = {
  isAddTutorOpen: boolean;
  setIsAddTutorOpen: (open: boolean) => void;
  isEnrollingTutor: boolean;
  enrollTutorError: string | null;
  enrollTutorFieldErrors: Record<string, string[]>;
  enrollTutorForm: {
    name: string;
    email: string;
    phone: string;
    qualification: string;
    subjects: string[];
    levels: string[];
    years_of_experience: string;
    bio: string;
  };
  setEnrollTutorForm: React.Dispatch<
    React.SetStateAction<{
      name: string;
      email: string;
      phone: string;
      qualification: string;
      subjects: string[];
      levels: string[];
      years_of_experience: string;
      bio: string;
    }>
  >;
  enrollCustomSubject: string;
  setEnrollCustomSubject: (val: string) => void;
  handleEnrollTutorSubmit: (e: React.FormEvent) => void;
};

export default function EnrollTutorModal({
  isAddTutorOpen,
  setIsAddTutorOpen,
  isEnrollingTutor,
  enrollTutorError,
  enrollTutorFieldErrors,
  enrollTutorForm,
  setEnrollTutorForm,
  enrollCustomSubject,
  setEnrollCustomSubject,
  handleEnrollTutorSubmit,
}: EnrollTutorModalProps) {
  if (!isAddTutorOpen) return null;

  return (
    <div
      onClick={() => !isEnrollingTutor && setIsAddTutorOpen(false)}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(15,23,42,0.65)",
        backdropFilter: "blur(4px)",
        zIndex: 1000,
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
          maxWidth: "600px",
          maxHeight: "90vh",
          overflow: "hidden",
          boxShadow: "0 25px 60px rgba(0,0,0,0.3)",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div
          style={{
            background: "linear-gradient(135deg,#20b2a4,#0d9488)",
            padding: "1.2rem 1.5rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            color: "#fff",
            flexShrink: 0,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
            <div
              style={{
                width: "36px",
                height: "36px",
                borderRadius: "10px",
                background: "rgba(255,255,255,0.2)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <UserPlus size={20} color="#fff" />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: "1.1rem", fontWeight: 800 }}>Enroll New Tutor</h3>
              <p style={{ margin: 0, fontSize: "0.75rem", opacity: 0.9 }}>
                Onboard tutor &amp; auto-email temporary login credentials
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => !isEnrollingTutor && setIsAddTutorOpen(false)}
            disabled={isEnrollingTutor}
            style={{
              background: "rgba(255,255,255,0.15)",
              border: "none",
              borderRadius: "8px",
              color: "#fff",
              cursor: "pointer",
              padding: "0.4rem",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <X size={18} />
          </button>
        </div>

        <form
          onSubmit={handleEnrollTutorSubmit}
          style={{
            padding: "1.5rem",
            overflowY: "auto",
            display: "flex",
            flexDirection: "column",
            gap: "1.15rem",
            boxSizing: "border-box",
          }}
        >
          {enrollTutorError && (
            <div
              style={{
                background: "#fef2f2",
                border: "1px solid #fecaca",
                borderRadius: "8px",
                padding: "0.75rem 1rem",
                display: "flex",
                alignItems: "flex-start",
                gap: "0.5rem",
                fontSize: "0.82rem",
                color: "#991b1b",
              }}
            >
              <AlertCircle size={16} color="#ef4444" style={{ flexShrink: 0, marginTop: "2px" }} />
              <div>{enrollTutorError}</div>
            </div>
          )}

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.85rem" }}>
            <div>
              <label style={{ fontSize: "0.8rem", fontWeight: 700, color: "#374151", display: "block", marginBottom: "0.35rem" }}>
                Full Name <span style={{ color: "#ef4444" }}>*</span>
              </label>
              <input
                required
                placeholder="e.g. John Smith"
                value={enrollTutorForm.name}
                onChange={(e) => setEnrollTutorForm({ ...enrollTutorForm, name: e.target.value })}
                style={{
                  width: "100%",
                  padding: "0.55rem 0.75rem",
                  border: enrollTutorFieldErrors.name ? "1.5px solid #ef4444" : "1.5px solid #d1d5db",
                  borderRadius: "8px",
                  fontSize: "0.85rem",
                  outline: "none",
                  boxSizing: "border-box",
                }}
              />
              {enrollTutorFieldErrors.name && (
                <div style={{ fontSize: "0.73rem", color: "#dc2626", marginTop: "0.2rem" }}>
                  {enrollTutorFieldErrors.name[0]}
                </div>
              )}
            </div>

            <div>
              <label style={{ fontSize: "0.8rem", fontWeight: 700, color: "#374151", display: "block", marginBottom: "0.35rem" }}>
                Email Address <span style={{ color: "#ef4444" }}>*</span>
              </label>
              <input
                type="email"
                required
                placeholder="john.smith@example.com"
                value={enrollTutorForm.email}
                onChange={(e) => setEnrollTutorForm({ ...enrollTutorForm, email: e.target.value })}
                style={{
                  width: "100%",
                  padding: "0.55rem 0.75rem",
                  border: enrollTutorFieldErrors.email ? "1.5px solid #ef4444" : "1.5px solid #d1d5db",
                  borderRadius: "8px",
                  fontSize: "0.85rem",
                  outline: "none",
                  boxSizing: "border-box",
                }}
              />
              {enrollTutorFieldErrors.email && (
                <div style={{ fontSize: "0.73rem", color: "#dc2626", marginTop: "0.2rem" }}>
                  {enrollTutorFieldErrors.email[0]}
                </div>
              )}
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.85rem" }}>
            <div>
              <label style={{ fontSize: "0.8rem", fontWeight: 700, color: "#374151", display: "block", marginBottom: "0.35rem" }}>
                Phone / WhatsApp <span style={{ fontSize: "0.72rem", color: "#64748b", fontWeight: 400 }}>(Optional)</span>
              </label>
              <input
                type="tel"
                placeholder="e.g. +447911123456"
                value={enrollTutorForm.phone}
                onChange={(e) => setEnrollTutorForm({ ...enrollTutorForm, phone: e.target.value })}
                style={{
                  width: "100%",
                  padding: "0.55rem 0.75rem",
                  border: "1.5px solid #d1d5db",
                  borderRadius: "8px",
                  fontSize: "0.85rem",
                  outline: "none",
                  boxSizing: "border-box",
                }}
              />
            </div>

            <div>
              <label style={{ fontSize: "0.8rem", fontWeight: 700, color: "#374151", display: "block", marginBottom: "0.35rem" }}>
                Highest Qualification <span style={{ color: "#ef4444" }}>*</span>
              </label>
              <select
                required
                value={enrollTutorForm.qualification}
                onChange={(e) => setEnrollTutorForm({ ...enrollTutorForm, qualification: e.target.value })}
                style={{
                  width: "100%",
                  padding: "0.55rem 0.75rem",
                  border: enrollTutorFieldErrors.qualification ? "1.5px solid #ef4444" : "1.5px solid #d1d5db",
                  borderRadius: "8px",
                  fontSize: "0.85rem",
                  outline: "none",
                  boxSizing: "border-box",
                  backgroundColor: "#fff",
                  color: "#1e293b",
                }}
              >
                <option value="">— Select qualification —</option>
                {QUALIFICATIONS_LIST.map((q) => (
                  <option key={q.code} value={q.code}>
                    {q.code} — {q.name}
                  </option>
                ))}
              </select>
              {enrollTutorFieldErrors.qualification && (
                <div style={{ fontSize: "0.73rem", color: "#dc2626", marginTop: "0.2rem" }}>
                  {enrollTutorFieldErrors.qualification[0]}
                </div>
              )}
            </div>
          </div>

          <div>
            <label style={{ fontSize: "0.8rem", fontWeight: 700, color: "#374151", display: "block", marginBottom: "0.35rem" }}>
              Teaching Subjects <span style={{ color: "#ef4444" }}>*</span>
              <span style={{ fontSize: "0.73rem", color: "#64748b", fontWeight: 500, marginLeft: "0.4rem" }}>
                (Select all that apply)
              </span>
            </label>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", marginBottom: "0.5rem" }}>
              {[
                "Mathematics",
                "Science",
                "English",
                "Physics",
                "Chemistry",
                "Biology",
                "Economic",
                "Geography",
                "Computer science",
                "Further Maths",
              ].map((sub) => {
                const isSelected = enrollTutorForm.subjects.includes(sub);
                return (
                  <button
                    type="button"
                    key={sub}
                    onClick={() => {
                      setEnrollTutorForm((prev) => {
                        const next = isSelected
                          ? prev.subjects.filter((s) => s !== sub)
                          : [...prev.subjects, sub];
                        return { ...prev, subjects: next };
                      });
                    }}
                    style={{
                      padding: "0.3rem 0.65rem",
                      borderRadius: "20px",
                      fontSize: "0.76rem",
                      fontWeight: 700,
                      border: isSelected ? "1.5px solid #0d9488" : "1px solid #d1d5db",
                      background: isSelected ? "#f0fdf9" : "#fff",
                      color: isSelected ? "#0d9488" : "#475569",
                      cursor: "pointer",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "0.3rem",
                      transition: "all 0.15s ease",
                    }}
                  >
                    {isSelected && <Check size={12} color="#0d9488" />}
                    <span>{sub}</span>
                  </button>
                );
              })}
            </div>

            <div style={{ display: "flex", gap: "0.45rem" }}>
              <input
                type="text"
                placeholder="Add custom subject (e.g. Statistics)"
                value={enrollCustomSubject}
                onChange={(e) => setEnrollCustomSubject(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    const val = enrollCustomSubject.trim();
                    if (val && !enrollTutorForm.subjects.includes(val)) {
                      setEnrollTutorForm((prev) => ({ ...prev, subjects: [...prev.subjects, val] }));
                      setEnrollCustomSubject("");
                    }
                  }
                }}
                style={{
                  flex: 1,
                  padding: "0.45rem 0.65rem",
                  border: "1px solid #d1d5db",
                  borderRadius: "6px",
                  fontSize: "0.8rem",
                  outline: "none",
                }}
              />
              <button
                type="button"
                onClick={() => {
                  const val = enrollCustomSubject.trim();
                  if (val && !enrollTutorForm.subjects.includes(val)) {
                    setEnrollTutorForm((prev) => ({ ...prev, subjects: [...prev.subjects, val] }));
                    setEnrollCustomSubject("");
                  }
                }}
                style={{
                  background: "#f1f5f9",
                  border: "1px solid #cbd5e1",
                  borderRadius: "6px",
                  padding: "0.45rem 0.8rem",
                  fontSize: "0.78rem",
                  fontWeight: 700,
                  color: "#475569",
                  cursor: "pointer",
                }}
              >
                + Add
              </button>
            </div>

            {enrollTutorFieldErrors.subjects && (
              <div style={{ fontSize: "0.73rem", color: "#dc2626", marginTop: "0.3rem" }}>
                {enrollTutorFieldErrors.subjects[0]}
              </div>
            )}
          </div>

          <div>
            <label style={{ fontSize: "0.8rem", fontWeight: 700, color: "#374151", display: "block", marginBottom: "0.35rem" }}>
              Teaching Levels <span style={{ fontSize: "0.72rem", color: "#64748b", fontWeight: 400 }}>(Optional)</span>
            </label>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
              {[
                "Year 1-6",
                "11 Plus preparation",
                "Sat preparation",
                "Year 7-11",
                "GCSE preparation",
                "A level preparation",
                "National 5 preparation",
              ].map((lvl) => {
                const isSelected = enrollTutorForm.levels.includes(lvl);
                return (
                  <button
                    type="button"
                    key={lvl}
                    onClick={() => {
                      setEnrollTutorForm((prev) => {
                        const next = isSelected
                          ? prev.levels.filter((l) => l !== lvl)
                          : [...prev.levels, lvl];
                        return { ...prev, levels: next };
                      });
                    }}
                    style={{
                      padding: "0.3rem 0.65rem",
                      borderRadius: "20px",
                      fontSize: "0.75rem",
                      fontWeight: 700,
                      border: isSelected ? "1.5px solid #0284c7" : "1px solid #d1d5db",
                      background: isSelected ? "#f0f9ff" : "#fff",
                      color: isSelected ? "#0284c7" : "#475569",
                      cursor: "pointer",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "0.3rem",
                    }}
                  >
                    {isSelected && <Check size={12} color="#0284c7" />}
                    <span>{lvl}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label style={{ fontSize: "0.8rem", fontWeight: 700, color: "#374151", display: "block", marginBottom: "0.35rem" }}>
              Years of Experience <span style={{ fontSize: "0.72rem", color: "#64748b", fontWeight: 400 }}>(Optional, numbers only)</span>
            </label>
            <input
              type="number"
              min="0"
              max="60"
              step="1"
              placeholder="e.g. 5"
              value={enrollTutorForm.years_of_experience}
              onChange={(e) => {
                const val = e.target.value.replace(/\D/g, "");
                setEnrollTutorForm({ ...enrollTutorForm, years_of_experience: val });
              }}
              style={{
                width: "100%",
                padding: "0.55rem 0.75rem",
                border: "1.5px solid #d1d5db",
                borderRadius: "8px",
                fontSize: "0.85rem",
                outline: "none",
                boxSizing: "border-box",
              }}
            />
          </div>

          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.35rem" }}>
              <label style={{ fontSize: "0.8rem", fontWeight: 700, color: "#374151" }}>
                Short Bio <span style={{ fontSize: "0.72rem", color: "#64748b", fontWeight: 400 }}>(Optional, max 2000 characters)</span>
              </label>
              <span style={{ fontSize: "0.7rem", color: enrollTutorForm.bio.length > 1900 ? "#ef4444" : "#94a3b8" }}>
                {enrollTutorForm.bio.length}/2000
              </span>
            </div>
            <textarea
              maxLength={2000}
              rows={3}
              placeholder="Passionate STEM tutor with experience preparing students for GCSE exams."
              value={enrollTutorForm.bio}
              onChange={(e) => setEnrollTutorForm({ ...enrollTutorForm, bio: e.target.value })}
              style={{
                width: "100%",
                padding: "0.55rem 0.75rem",
                border: "1.5px solid #d1d5db",
                borderRadius: "8px",
                fontSize: "0.85rem",
                outline: "none",
                boxSizing: "border-box",
                fontFamily: "inherit",
                resize: "vertical",
              }}
            />
          </div>

          <div
            style={{
              background: "#eff6ff",
              border: "1px solid #bfdbfe",
              borderRadius: "8px",
              padding: "0.75rem 0.9rem",
              fontSize: "0.78rem",
              color: "#1e40af",
              lineHeight: 1.45,
              display: "flex",
              gap: "0.5rem",
            }}
          >
            <Mail size={16} color="#3b82f6" style={{ flexShrink: 0, marginTop: "2px" }} />
            <div>
              <strong>Automatic Welcome Email:</strong> When enrolled, the tutor will automatically receive an email with their login credentials and a temporary password. Upon their first login, they will be prompted to set their permanent secure password.
            </div>
          </div>

          <div style={{ display: "flex", gap: "0.75rem", marginTop: "0.5rem", flexShrink: 0 }}>
            <button
              type="submit"
              disabled={isEnrollingTutor}
              style={{
                flex: 1,
                padding: "0.75rem",
                background: isEnrollingTutor ? "#94a3b8" : "linear-gradient(135deg,#20b2a4,#0d9488)",
                color: "#fff",
                border: "none",
                borderRadius: "8px",
                fontWeight: 800,
                fontSize: "0.9rem",
                cursor: isEnrollingTutor ? "not-allowed" : "pointer",
                pointerEvents: isEnrollingTutor ? "none" : "auto",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "0.45rem",
                boxShadow: isEnrollingTutor ? "none" : "0 4px 12px rgba(32,178,164,0.3)",
                opacity: isEnrollingTutor ? 0.7 : 1,
              }}
            >
              {isEnrollingTutor ? (
                <>
                  <div
                    style={{
                      width: "16px",
                      height: "16px",
                      border: "2px solid #fff",
                      borderTopColor: "transparent",
                      borderRadius: "50%",
                      animation: "spin 0.7s linear infinite",
                    }}
                  />
                  <span>Enrolling Tutor…</span>
                </>
              ) : (
                <>
                  <UserPlus size={16} />
                  <span>Enroll Tutor &amp; Send Credentials</span>
                </>
              )}
            </button>
            <button
              type="button"
              disabled={isEnrollingTutor}
              onClick={() => setIsAddTutorOpen(false)}
              style={{
                padding: "0.75rem 1.25rem",
                background: "#f1f5f9",
                color: "#475569",
                border: "1px solid #e2e8f0",
                borderRadius: "8px",
                fontWeight: 700,
                fontSize: "0.88rem",
                cursor: isEnrollingTutor ? "not-allowed" : "pointer",
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
