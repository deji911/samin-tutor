"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  GraduationCap,
  Briefcase,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  X,
} from "lucide-react";
import { getBackendApiUrl } from "../utils/auth";
import { QUALIFICATIONS_LIST } from "../constants/qualifications";
import { API_ENDPOINTS } from "../constants/endpoints";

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

export default function RegisterPage() {
  const [activeTab, setActiveTab] = useState<"student" | "tutor">("student");
  const [studentStep, setStudentStep] = useState<1 | 2>(1);
  const [tutorStep, setTutorStep] = useState<1 | 2>(1);

  /* ─── Student Form State ─── */
  const [studentForm, setStudentForm] = useState({
    studentName: "",
    parentName: "",
    email: "",
    phone: "",
    level: "Year 1-6",
    subjects: ["Mathematics"] as string[],
    notes: "",
  });
  const [studentLoading, setStudentLoading] = useState(false);
  const [studentError, setStudentError] = useState<string | null>(null);
  const [studentSuccess, setStudentSuccess] = useState(false);

  /* ─── Tutor Form State ─── */
  const [tutorForm, setTutorForm] = useState({
    name: "",
    email: "",
    phone: "",
    degree: "",
    experience: "",
    subjects: ["Mathematics"] as string[],
    levels: ["Year 1-6"] as string[],
    notes: "",
  });
  const [tutorLoading, setTutorLoading] = useState(false);
  const [tutorError, setTutorError] = useState<string | null>(null);
  const [tutorSuccess, setTutorSuccess] = useState(false);
  const [tutorSuccessMsg, setTutorSuccessMsg] = useState("");

  const toggleStudentSubject = (s: string) => {
    setStudentForm((prev) => ({
      ...prev,
      subjects: prev.subjects.includes(s)
        ? prev.subjects.filter((sub) => sub !== s)
        : [...prev.subjects, s],
    }));
  };

  const toggleTutorSubject = (s: string) => {
    setTutorForm((prev) => ({
      ...prev,
      subjects: prev.subjects.includes(s)
        ? prev.subjects.filter((sub) => sub !== s)
        : [...prev.subjects, s],
    }));
  };

  const toggleTutorLevel = (lvl: string) => {
    setTutorForm((prev) => ({
      ...prev,
      levels: prev.levels.includes(lvl)
        ? prev.levels.filter((l) => l !== lvl)
        : [...prev.levels, lvl],
    }));
  };

  /* ─── Handle Student Submit ─── */
  const handleStudentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (studentLoading) return;
    setStudentError(null);

    if (!studentForm.studentName.trim()) {
      setStudentError("Please enter the student's name.");
      return;
    }
    if (!studentForm.email.trim() && !studentForm.phone.trim()) {
      setStudentError("Please provide an email or phone number.");
      return;
    }
    if (studentForm.subjects.length === 0) {
      setStudentError("Please select at least one subject.");
      return;
    }

    setStudentLoading(true);

    const payload = {
      student_name: studentForm.studentName.trim(),
      parent_name: studentForm.parentName.trim() || undefined,
      parent_email: studentForm.email.trim() || undefined,
      phone: studentForm.phone.trim() || undefined,
      subjects: studentForm.subjects,
      level: studentForm.level || "Year 1-6",
      notes: studentForm.notes.trim() || undefined,
    };

    try {
      const baseUrl = getBackendApiUrl();
      const res = await fetch(`${baseUrl}${API_ENDPOINTS.AUTH.STUDENTS_REGISTER}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        let msg = data?.message || "Failed to register student. Please check your information.";
        if (data?.errors) {
          const detail = Object.values(data.errors).flat().join(" ");
          if (detail) msg = detail;
        }
        setStudentError(msg);
        return;
      }

      setStudentSuccess(true);
      setStudentStep(1);
      setStudentForm({
        studentName: "",
        parentName: "",
        email: "",
        phone: "",
        level: "Year 1-6",
        subjects: ["Mathematics"],
        notes: "",
      });
    } catch (err: any) {
      console.error("Student registration error:", err);
      setStudentError("Unable to connect to the backend server. Please try again.");
    } finally {
      setStudentLoading(false);
    }
  };

  /* ─── Handle Tutor Submit ─── */
  const handleTutorSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (tutorLoading) return;
    setTutorError(null);

    const trimmedName = tutorForm.name.trim();
    const trimmedEmail = tutorForm.email.trim();
    const trimmedDegree = tutorForm.degree.trim();

    if (!trimmedName || !trimmedEmail || !trimmedDegree) {
      setTutorError("Please fill in your name, email, and highest qualification.");
      return;
    }
    if (tutorForm.subjects.length === 0) {
      setTutorError("Please select at least one subject you can teach.");
      return;
    }

    setTutorLoading(true);

    const payload: any = {
      name: trimmedName,
      email: trimmedEmail,
      qualification: trimmedDegree,
      subjects: tutorForm.subjects,
      levels: tutorForm.levels.length ? tutorForm.levels : ["Year 1-6"],
    };

    if (tutorForm.phone.trim()) payload.phone = tutorForm.phone.trim();
    if (tutorForm.experience.trim()) {
      payload.years_of_experience = tutorForm.experience.trim();
    }
    if (tutorForm.notes.trim()) payload.bio = tutorForm.notes.trim();

    try {
      const baseUrl = getBackendApiUrl();
      const res = await fetch(`${baseUrl}${API_ENDPOINTS.AUTH.TUTORS_REGISTER}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        let msg = data?.message || `Application submission failed (HTTP ${res.status})`;
        if (data?.errors && typeof data.errors === "object") {
          const firstField = Object.keys(data.errors)[0];
          if (firstField && Array.isArray(data.errors[firstField]) && data.errors[firstField].length > 0) {
            msg = data.errors[firstField][0];
          }
        }
        setTutorError(msg);
        return;
      }

      setTutorSuccessMsg(
        data?.message ||
          "Tutor application submitted successfully. If your application is accepted, our admin team will reach out to you with your login details."
      );
      setTutorSuccess(true);
      setTutorStep(1);
      setTutorForm({
        name: "",
        email: "",
        phone: "",
        degree: "",
        experience: "",
        subjects: ["Mathematics"],
        levels: ["Year 1-6"],
        notes: "",
      });
    } catch (err: any) {
      console.error("Tutor registration error:", err);
      setTutorError("Unable to connect to the backend server. Please try again.");
    } finally {
      setTutorLoading(false);
    }
  };

  const handleStudentNext = () => {
    setStudentError(null);
    if (!studentForm.studentName.trim()) {
      setStudentError("Please enter the student's name.");
      return;
    }
    if (!studentForm.email.trim() && !studentForm.phone.trim()) {
      setStudentError("Please provide an email or phone number.");
      return;
    }
    setStudentStep(2);
  };

  const handleTutorNext = () => {
    setTutorError(null);
    if (!tutorForm.name.trim() || !tutorForm.email.trim() || !tutorForm.degree.trim()) {
      setTutorError("Please fill in your name, email, and highest qualification.");
      return;
    }
    setTutorStep(2);
  };

  const activeError = activeTab === "student" ? studentError : tutorError;

  return (
    <div
      style={{
        position: "relative",
        minHeight: "100vh",
        background: "#070f2b",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "1.5rem 1rem",
        color: "#0f172a",
        fontFamily: "'Plus Jakarta Sans', 'Inter', system-ui, sans-serif",
      }}
    >
      <div className="register-bg-photo" aria-hidden="true" />

      {activeError && (
        <div
          role="alert"
          style={{
            position: "fixed",
            top: "1rem",
            left: "50%",
            transform: "translateX(-50%)",
            width: "min(450px, calc(100% - 2rem))",
            zIndex: 30,
            background: "#fef2f2",
            border: "1.5px solid #fca5a5",
            color: "#991b1b",
            padding: "0.6rem 0.85rem",
            borderRadius: "10px",
            fontSize: "0.8rem",
            fontWeight: 600,
            boxShadow: "0 14px 32px rgba(2, 6, 23, 0.35)",
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
          }}
        >
          <AlertCircle size={15} style={{ flexShrink: 0, color: "#dc2626" }} />
          <span style={{ flex: 1, lineHeight: 1.35 }}>{activeError}</span>
          <button
            type="button"
            onClick={() => (activeTab === "student" ? setStudentError(null) : setTutorError(null))}
            aria-label="Dismiss error"
            style={{
              background: "none",
              border: "none",
              color: "#991b1b",
              cursor: "pointer",
              padding: "0.1rem",
              display: "flex",
              alignItems: "center",
            }}
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Main Container Card — Compact size matching /login */}
      <div
        style={{
          position: "relative",
          zIndex: 1,
          maxWidth: "450px",
          width: "100%",
          boxShadow: "0 32px 80px -12px rgba(2, 6, 23, 0.65), 0 10px 30px -8px rgba(13, 148, 136, 0.25)",
          borderRadius: "18px",
          border: "1.5px solid rgba(255, 255, 255, 0.9)",
          background: "#fff",
          overflow: "hidden",
        }}
      >
        {/* Top Brand + Role Segmented Toggle */}
        <div
          style={{
            background: "#ffffff",
            color: "#0f172a",
            borderBottom: "1px solid #f1f5f9",
            padding: "1.25rem 1.5rem 0.95rem",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "0.75rem",
          }}
        >
          <Link
            href="/"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.55rem",
              textDecoration: "none",
              color: "#0f172a",
            }}
          >
            <div
              style={{
                width: "36px",
                height: "36px",
                borderRadius: "50%",
                overflow: "hidden",
                border: "2px solid #20b2a4",
                background: "#ffffff",
              }}
            >
              <Image
                src="/images/samin_logo.jpeg"
                alt="Samin Home Tutors"
                width={36}
                height={36}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
                priority
              />
            </div>
            <span style={{ fontSize: "1.25rem", fontWeight: 800, letterSpacing: "-0.02em" }}>
              <span style={{ color: "#20b2a4" }}>Samin</span>Tutors
            </span>
          </Link>

          <div style={{ textAlign: "center" }}>
            <h1 style={{ margin: 0, fontSize: "1.2rem", fontWeight: 800, color: "#0f172a", letterSpacing: "-0.02em" }}>
              {activeTab === "student" ? "Create a Student Account" : "Apply as a Tutor"}
            </h1>
            <p style={{ margin: "0.2rem 0 0", fontSize: "0.78rem", color: "#64748b" }}>
              {activeTab === "student"
                ? `Step ${studentStep} of 2 • ${studentStep === 1 ? "Student & Parent Details" : "Subjects & Notes"}`
                : `Step ${tutorStep} of 2 • ${tutorStep === 1 ? "Profile & Qualification" : "Subjects, Levels & Bio"}`}
            </p>
          </div>

          {/* Segmented Pill Track */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              width: "100%",
              background: "#f1f5f9",
              padding: "3px",
              borderRadius: "10px",
              border: "1px solid #e2e8f0",
              gap: "4px",
            }}
          >
            <button
              type="button"
              onClick={() => {
                setActiveTab("student");
                setStudentSuccess(false);
                setStudentError(null);
              }}
              style={{
                padding: "0.42rem 0.65rem",
                borderRadius: "8px",
                border: "none",
                background: activeTab === "student" ? "#0d9488" : "transparent",
                color: activeTab === "student" ? "#ffffff" : "#475569",
                fontWeight: 700,
                fontSize: "0.78rem",
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "0.35rem",
                transition: "all 0.15s ease",
              }}
            >
              <GraduationCap size={14} />
              <span>Student / Parent</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab("tutor");
                setTutorSuccess(false);
                setTutorError(null);
              }}
              style={{
                padding: "0.42rem 0.65rem",
                borderRadius: "8px",
                border: "none",
                background: activeTab === "tutor" ? "#0d9488" : "transparent",
                color: activeTab === "tutor" ? "#ffffff" : "#475569",
                fontWeight: 700,
                fontSize: "0.78rem",
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "0.35rem",
                transition: "all 0.15s ease",
              }}
            >
              <Briefcase size={14} />
              <span>Apply as Tutor</span>
            </button>
          </div>
        </div>

        {/* ═══════════════════ STUDENT TAB ═══════════════════ */}
        {activeTab === "student" && (
          <div style={{ padding: "1.1rem 1.5rem 1.25rem" }}>
            {studentSuccess ? (
              <div style={{ textAlign: "center", padding: "1.1rem 0" }}>
                <div
                  style={{
                    width: "3.2rem",
                    height: "3.2rem",
                    borderRadius: "50%",
                    background: "#f0fdfa",
                    border: "2px solid #20b2a4",
                    color: "#20b2a4",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    margin: "0 auto 0.85rem",
                  }}
                >
                  <CheckCircle2 size={28} />
                </div>
                <h3 style={{ color: "#0f172a", fontSize: "1.1rem", fontWeight: 800, marginBottom: "0.35rem" }}>
                  Registration Submitted!
                </h3>
                <p style={{ color: "#64748b", fontSize: "0.82rem", lineHeight: 1.5, margin: "0 auto 1.15rem" }}>
                  Thank you for registering with Samin Home Tutors! Our team will contact you shortly regarding tutor matching.
                </p>
                <div style={{ display: "flex", gap: "0.55rem", justifyContent: "center" }}>
                  <Link href="/" className="btn-enroll" style={{ padding: "0.48rem 1.15rem", fontSize: "0.82rem", textDecoration: "none" }}>
                    Homepage
                  </Link>
                  <Link href="/login" className="btn-enroll" style={{ padding: "0.48rem 1.15rem", fontSize: "0.82rem", background: "#0f172a", textDecoration: "none" }}>
                    Sign In
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleStudentSubmit}>
                {studentStep === 1 ? (
                  <div style={{ height: "248px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                    <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.6rem" }}>
                        <div className="form-group" style={{ marginBottom: 0 }}>
                          <label htmlFor="student-name" style={{ fontSize: "0.76rem", marginBottom: "0.2rem" }}>Student Name *</label>
                          <input
                            id="student-name"
                            className="form-control"
                            required
                            placeholder="Student full name"
                            value={studentForm.studentName}
                            onChange={(e) => setStudentForm({ ...studentForm, studentName: e.target.value })}
                            style={{ height: "36px", padding: "0.38rem 0.7rem", fontSize: "0.84rem" }}
                          />
                        </div>
                        <div className="form-group" style={{ marginBottom: 0 }}>
                          <label htmlFor="parent-name" style={{ fontSize: "0.76rem", marginBottom: "0.2rem" }}>Guardian Name</label>
                          <input
                            id="parent-name"
                            className="form-control"
                            placeholder="Parent full name"
                            value={studentForm.parentName}
                            onChange={(e) => setStudentForm({ ...studentForm, parentName: e.target.value })}
                            style={{ height: "36px", padding: "0.38rem 0.7rem", fontSize: "0.84rem" }}
                          />
                        </div>
                      </div>

                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label htmlFor="student-email" style={{ fontSize: "0.76rem", marginBottom: "0.2rem" }}>Parent Email *</label>
                        <input
                          id="student-email"
                          type="email"
                          required
                          className="form-control"
                          placeholder="parent@email.com"
                          value={studentForm.email}
                          onChange={(e) => setStudentForm({ ...studentForm, email: e.target.value })}
                          style={{ height: "36px", padding: "0.38rem 0.7rem", fontSize: "0.84rem" }}
                        />
                      </div>

                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.6rem" }}>
                        <div className="form-group" style={{ marginBottom: 0 }}>
                          <label htmlFor="student-phone" style={{ fontSize: "0.76rem", marginBottom: "0.2rem" }}>Phone / WhatsApp</label>
                          <input
                            id="student-phone"
                            className="form-control"
                            placeholder="+44 / +234..."
                            value={studentForm.phone}
                            onChange={(e) => setStudentForm({ ...studentForm, phone: e.target.value })}
                            style={{ height: "36px", padding: "0.38rem 0.7rem", fontSize: "0.84rem" }}
                          />
                        </div>
                        <div className="form-group" style={{ marginBottom: 0 }}>
                          <label htmlFor="student-level" style={{ fontSize: "0.76rem", marginBottom: "0.2rem" }}>Level / Grade *</label>
                          <select
                            id="student-level"
                            className="form-control"
                            required
                            value={studentForm.level}
                            onChange={(e) => setStudentForm({ ...studentForm, level: e.target.value })}
                            style={{ height: "36px", padding: "0.38rem 0.65rem", fontSize: "0.83rem" }}
                          >
                            {AVAILABLE_LEVELS.map((lvl) => (
                              <option key={lvl} value={lvl}>
                                {lvl}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleStudentNext}
                      className="btn-submit"
                      style={{
                        marginTop: "0.65rem",
                        padding: "0.65rem 1rem",
                        fontSize: "0.88rem",
                        fontWeight: 700,
                        borderRadius: "9px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "0.45rem",
                      }}
                    >
                      <span>Continue</span>
                      <ArrowRight size={15} />
                    </button>
                  </div>
                ) : (
                  <div style={{ height: "248px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                    <div className="register-scroll-area" style={{ flex: 1, overflowY: "auto", paddingRight: "0.2rem", display: "flex", flexDirection: "column", gap: "0.65rem" }}>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.28rem" }}>
                          <label style={{ margin: 0, fontSize: "0.76rem" }}>
                            Subjects Needed * <span style={{ fontWeight: 400, color: "#94a3b8" }}>(tap to select)</span>
                          </label>
                          <span style={{ fontSize: "0.72rem", color: "#0d9488", fontWeight: 700 }}>
                            {studentForm.subjects.length} selected
                          </span>
                        </div>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.28rem" }}>
                          {AVAILABLE_SUBJECTS.map((s) => {
                            const checked = studentForm.subjects.includes(s);
                            return (
                              <button
                                type="button"
                                key={s}
                                onClick={() => toggleStudentSubject(s)}
                                className={`tag-badge ${checked ? "selected" : ""}`}
                                aria-pressed={checked}
                                style={{
                                  padding: "0.22rem 0.52rem",
                                  fontSize: "0.74rem",
                                  borderRadius: "6px",
                                  borderWidth: "1px",
                                }}
                              >
                                <span className="checkbox-indicator" style={{ width: "13px", height: "13px", fontSize: "9px" }}>
                                  {checked ? "✓" : ""}
                                </span>
                                <span>{s}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label htmlFor="student-notes" style={{ fontSize: "0.76rem", marginBottom: "0.2rem" }}>Additional Notes</label>
                        <textarea
                          id="student-notes"
                          className="form-control"
                          rows={2}
                          placeholder="Target grades, exam boards, availability..."
                          value={studentForm.notes}
                          onChange={(e) => setStudentForm({ ...studentForm, notes: e.target.value })}
                          style={{ padding: "0.42rem 0.7rem", fontSize: "0.82rem", lineHeight: 1.4 }}
                        />
                      </div>
                    </div>

                    <div style={{ display: "flex", gap: "0.55rem", marginTop: "0.65rem" }}>
                      <button
                        type="button"
                        onClick={() => {
                          setStudentError(null);
                          setStudentStep(1);
                        }}
                        style={{
                          padding: "0.65rem 0.9rem",
                          borderRadius: "9px",
                          border: "1px solid #cbd5e1",
                          background: "#ffffff",
                          color: "#475569",
                          fontSize: "0.84rem",
                          fontWeight: 700,
                          cursor: "pointer",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "0.3rem",
                        }}
                      >
                        <ArrowLeft size={14} />
                        <span>Back</span>
                      </button>

                      <button
                        type="submit"
                        className="btn-submit"
                        disabled={studentLoading}
                        style={{
                          flex: 1,
                          padding: "0.65rem 1rem",
                          fontSize: "0.86rem",
                          fontWeight: 700,
                          borderRadius: "9px",
                          opacity: studentLoading ? 0.7 : 1,
                          cursor: studentLoading ? "not-allowed" : "pointer",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: "0.4rem",
                        }}
                      >
                        {studentLoading ? (
                          <>
                            <span
                              style={{
                                display: "inline-block",
                                width: "0.95rem",
                                height: "0.95rem",
                                border: "2px solid rgba(255,255,255,0.3)",
                                borderTopColor: "#fff",
                                borderRadius: "50%",
                                animation: "spin 0.8s linear infinite",
                              }}
                            />
                            <span>Registering...</span>
                          </>
                        ) : (
                          <>
                            <GraduationCap size={15} />
                            <span>Complete Registration</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </form>
            )}
          </div>
        )}

        {/* ═══════════════════ TUTOR TAB ═══════════════════ */}
        {activeTab === "tutor" && (
          <div style={{ padding: "1.1rem 1.5rem 1.25rem" }}>
            {tutorSuccess ? (
              <div style={{ textAlign: "center", padding: "1.1rem 0" }}>
                <div
                  style={{
                    width: "3.2rem",
                    height: "3.2rem",
                    borderRadius: "50%",
                    background: "#f0fdfa",
                    border: "2px solid #20b2a4",
                    color: "#20b2a4",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    margin: "0 auto 0.85rem",
                  }}
                >
                  <CheckCircle2 size={28} />
                </div>
                <h3 style={{ color: "#0f172a", fontSize: "1.1rem", fontWeight: 800, marginBottom: "0.35rem" }}>
                  Application Submitted!
                </h3>
                <p style={{ color: "#64748b", fontSize: "0.82rem", margin: "0 auto 1.15rem", lineHeight: 1.5 }}>
                  {tutorSuccessMsg ||
                    "Tutor application submitted successfully. Our admin team will reach out with your login details if approved."}
                </p>
                <div style={{ display: "flex", gap: "0.55rem", justifyContent: "center" }}>
                  <Link href="/" className="btn-enroll" style={{ padding: "0.48rem 1.15rem", fontSize: "0.82rem", textDecoration: "none" }}>
                    Homepage
                  </Link>
                  <Link href="/login" className="btn-enroll" style={{ padding: "0.48rem 1.15rem", fontSize: "0.82rem", background: "#0f172a", textDecoration: "none" }}>
                    Sign In
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleTutorSubmit}>
                {tutorStep === 1 ? (
                  <div style={{ height: "248px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                    <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.6rem" }}>
                        <div className="form-group" style={{ marginBottom: 0 }}>
                          <label htmlFor="tutor-name" style={{ fontSize: "0.76rem", marginBottom: "0.2rem" }}>Full Name *</label>
                          <input
                            id="tutor-name"
                            className="form-control"
                            required
                            placeholder="Your full name"
                            value={tutorForm.name}
                            onChange={(e) => setTutorForm({ ...tutorForm, name: e.target.value })}
                            style={{ height: "36px", padding: "0.38rem 0.7rem", fontSize: "0.84rem" }}
                          />
                        </div>
                        <div className="form-group" style={{ marginBottom: 0 }}>
                          <label htmlFor="tutor-phone" style={{ fontSize: "0.76rem", marginBottom: "0.2rem" }}>Phone / WhatsApp</label>
                          <input
                            id="tutor-phone"
                            className="form-control"
                            placeholder="+44 / +234..."
                            value={tutorForm.phone}
                            onChange={(e) => setTutorForm({ ...tutorForm, phone: e.target.value })}
                            style={{ height: "36px", padding: "0.38rem 0.7rem", fontSize: "0.84rem" }}
                          />
                        </div>
                      </div>

                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label htmlFor="tutor-email" style={{ fontSize: "0.76rem", marginBottom: "0.2rem" }}>Email Address *</label>
                        <input
                          id="tutor-email"
                          type="email"
                          className="form-control"
                          required
                          placeholder="you@email.com"
                          value={tutorForm.email}
                          onChange={(e) => setTutorForm({ ...tutorForm, email: e.target.value })}
                          style={{ height: "36px", padding: "0.38rem 0.7rem", fontSize: "0.84rem" }}
                        />
                      </div>

                      <div style={{ display: "grid", gridTemplateColumns: "1.35fr 1fr", gap: "0.6rem" }}>
                        <div className="form-group" style={{ marginBottom: 0 }}>
                          <label htmlFor="tutor-degree" style={{ fontSize: "0.76rem", marginBottom: "0.2rem" }}>Qualification *</label>
                          <select
                            id="tutor-degree"
                            className="form-control"
                            required
                            value={tutorForm.degree}
                            onChange={(e) => setTutorForm({ ...tutorForm, degree: e.target.value })}
                            style={{ height: "36px", padding: "0.38rem 0.6rem", fontSize: "0.82rem" }}
                          >
                            <option value="">— Select degree —</option>
                            {QUALIFICATIONS_LIST.map((q) => (
                              <option key={q.code} value={q.code}>
                                {q.code} — {q.name}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="form-group" style={{ marginBottom: 0 }}>
                          <label htmlFor="tutor-exp" style={{ fontSize: "0.76rem", marginBottom: "0.2rem" }}>Years Exp.</label>
                          <input
                            id="tutor-exp"
                            type="number"
                            min="0"
                            max="60"
                            step="1"
                            className="form-control"
                            placeholder="e.g. 3"
                            value={tutorForm.experience}
                            onChange={(e) => setTutorForm({ ...tutorForm, experience: e.target.value.replace(/\D/g, "") })}
                            style={{ height: "36px", padding: "0.38rem 0.7rem", fontSize: "0.84rem" }}
                          />
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleTutorNext}
                      className="btn-submit"
                      style={{
                        marginTop: "0.65rem",
                        padding: "0.65rem 1rem",
                        fontSize: "0.88rem",
                        fontWeight: 700,
                        borderRadius: "9px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "0.45rem",
                      }}
                    >
                      <span>Continue</span>
                      <ArrowRight size={15} />
                    </button>
                  </div>
                ) : (
                  <div style={{ height: "248px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                    <div className="register-scroll-area" style={{ flex: 1, overflowY: "auto", paddingRight: "0.2rem", display: "flex", flexDirection: "column", gap: "0.55rem" }}>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label style={{ fontSize: "0.76rem", marginBottom: "0.2rem" }}>
                          Subjects You Can Teach * <span style={{ fontWeight: 400, color: "#94a3b8" }}>(tap to select)</span>
                        </label>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.26rem" }}>
                          {AVAILABLE_SUBJECTS.map((sub) => {
                            const checked = tutorForm.subjects.includes(sub);
                            return (
                              <button
                                key={sub}
                                type="button"
                                onClick={() => toggleTutorSubject(sub)}
                                style={{
                                  padding: "0.18rem 0.48rem",
                                  borderRadius: "14px",
                                  fontSize: "0.72rem",
                                  fontWeight: 600,
                                  cursor: "pointer",
                                  border: checked ? "1.5px solid var(--teal)" : "1px solid var(--border)",
                                  background: checked ? "var(--teal-light)" : "#fff",
                                  color: checked ? "var(--teal-dark)" : "var(--text-muted)",
                                  transition: "all 0.15s",
                                }}
                              >
                                {checked ? "✓ " : ""}
                                {sub}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label style={{ fontSize: "0.76rem", marginBottom: "0.2rem" }}>
                          Levels You Can Teach <span style={{ fontWeight: 400, color: "#94a3b8" }}>(tap to select)</span>
                        </label>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.26rem" }}>
                          {AVAILABLE_LEVELS.map((lvl) => {
                            const checked = tutorForm.levels.includes(lvl);
                            return (
                              <button
                                key={lvl}
                                type="button"
                                onClick={() => toggleTutorLevel(lvl)}
                                style={{
                                  padding: "0.18rem 0.48rem",
                                  borderRadius: "14px",
                                  fontSize: "0.72rem",
                                  fontWeight: 600,
                                  cursor: "pointer",
                                  border: checked ? "1.5px solid var(--teal)" : "1px solid var(--border)",
                                  background: checked ? "var(--teal-light)" : "#fff",
                                  color: checked ? "var(--teal-dark)" : "var(--text-muted)",
                                  transition: "all 0.15s",
                                }}
                              >
                                {checked ? "✓ " : ""}
                                {lvl}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label htmlFor="tutor-bio" style={{ fontSize: "0.76rem", marginBottom: "0.2rem" }}>About Yourself</label>
                        <textarea
                          id="tutor-bio"
                          className="form-control"
                          rows={2}
                          placeholder="Teaching experience, exam boards, availability..."
                          value={tutorForm.notes}
                          onChange={(e) => setTutorForm({ ...tutorForm, notes: e.target.value })}
                          style={{ padding: "0.4rem 0.65rem", fontSize: "0.8rem", lineHeight: 1.35 }}
                        />
                      </div>
                    </div>

                    <div style={{ display: "flex", gap: "0.55rem", marginTop: "0.65rem" }}>
                      <button
                        type="button"
                        onClick={() => {
                          setTutorError(null);
                          setTutorStep(1);
                        }}
                        style={{
                          padding: "0.65rem 0.9rem",
                          borderRadius: "9px",
                          border: "1px solid #cbd5e1",
                          background: "#ffffff",
                          color: "#475569",
                          fontSize: "0.84rem",
                          fontWeight: 700,
                          cursor: "pointer",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "0.3rem",
                        }}
                      >
                        <ArrowLeft size={14} />
                        <span>Back</span>
                      </button>

                      <button
                        type="submit"
                        className="btn-submit"
                        disabled={tutorLoading}
                        style={{
                          flex: 1,
                          padding: "0.65rem 1rem",
                          fontSize: "0.86rem",
                          fontWeight: 700,
                          borderRadius: "9px",
                          opacity: tutorLoading ? 0.75 : 1,
                          cursor: tutorLoading ? "not-allowed" : "pointer",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: "0.4rem",
                        }}
                      >
                        {tutorLoading ? (
                          <>
                            <span
                              style={{
                                display: "inline-block",
                                width: "0.95rem",
                                height: "0.95rem",
                                border: "2px solid rgba(255,255,255,0.3)",
                                borderTopColor: "#fff",
                                borderRadius: "50%",
                                animation: "spin 0.8s linear infinite",
                              }}
                            />
                            <span>Submitting...</span>
                          </>
                        ) : (
                          <>
                            <span>Submit Application</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </form>
            )}
          </div>
        )}

        {/* Card Footer: Switch to Login */}
        <div
          style={{
            padding: "0.85rem 1.25rem",
            background: "#f8fafc",
            borderTop: "1px solid #e2e8f0",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "0.6rem",
            fontSize: "0.82rem",
            color: "var(--text-muted)",
          }}
        >
          <div>
            <span>Already have an account? </span>
            <Link
              href="/login"
              style={{
                color: "var(--teal)",
                fontWeight: 700,
                textDecoration: "none",
              }}
            >
              Sign in here
            </Link>
          </div>
          <Link href="/" style={{ color: "#475569", textDecoration: "none", fontWeight: 600 }}>
            ← Back to Website
          </Link>
        </div>
      </div>

      <style jsx global>{`
        .register-bg-photo {
          position: fixed;
          inset: 0;
          background-image: url('/images/login_bg.jpg');
          background-size: cover;
          background-position: center;
          background-repeat: no-repeat;
          z-index: 0;
        }
        .register-scroll-area {
          scrollbar-width: thin;
          scrollbar-color: #cbd5e1 transparent;
        }
        .register-scroll-area::-webkit-scrollbar {
          width: 4px;
        }
        .register-scroll-area::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 4px;
        }
        @keyframes spin {
          0% {
            transform: rotate(0deg);
          }
          100% {
            transform: rotate(360deg);
          }
        }
      `}</style>
    </div>
  );
}
