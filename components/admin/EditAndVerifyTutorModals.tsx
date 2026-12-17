"use client";

import { AlertCircle, Check, Edit3, Globe, RefreshCw, X } from "lucide-react";

type EditAndVerifyTutorModalsProps = {
  selectedTutor: any | null;
  isEditTutorOpen: boolean;
  setIsEditTutorOpen: (open: boolean) => void;
  isUpdatingTutor: boolean;
  editTutorError: string | null;
  editTutorForm: {
    name: string;
    email: string;
    phone: string;
    qualification: string;
    subjects: string;
    levels: string;
    years_of_experience: string;
    bio: string;
    hourly_rate: string;
    approval_status: string;
  };
  setEditTutorForm: React.Dispatch<
    React.SetStateAction<{
      name: string;
      email: string;
      phone: string;
      qualification: string;
      subjects: string;
      levels: string;
      years_of_experience: string;
      bio: string;
      hourly_rate: string;
      approval_status: string;
    }>
  >;
  handleUpdateTutor: (e: React.FormEvent) => void;
  isVerifyPublicModalOpen: boolean;
  setIsVerifyPublicModalOpen: (open: boolean) => void;
  isUpdatingPublic: boolean;
  verifyPublicForm: {
    is_public: boolean;
    is_photo_verified: boolean;
    public_headline: string;
  };
  setVerifyPublicForm: React.Dispatch<
    React.SetStateAction<{
      is_public: boolean;
      is_photo_verified: boolean;
      public_headline: string;
    }>
  >;
  handleVerifyPublic: (e: React.FormEvent) => void;
};

export default function EditAndVerifyTutorModals({
  selectedTutor,
  isEditTutorOpen,
  setIsEditTutorOpen,
  isUpdatingTutor,
  editTutorError,
  editTutorForm,
  setEditTutorForm,
  handleUpdateTutor,
  isVerifyPublicModalOpen,
  setIsVerifyPublicModalOpen,
  isUpdatingPublic,
  verifyPublicForm,
  setVerifyPublicForm,
  handleVerifyPublic,
}: EditAndVerifyTutorModalsProps) {
  return (
    <>
      {/* ── Edit Tutor Details Modal (PUT/PATCH /api/admin/tutors/{id}) ── */}
      {isEditTutorOpen && selectedTutor && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15,23,42,0.6)",
            backdropFilter: "blur(4px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
            padding: "1rem",
          }}
          onClick={() => !isUpdatingTutor && setIsEditTutorOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "#fff",
              borderRadius: "16px",
              width: "100%",
              maxWidth: "680px",
              maxHeight: "92vh",
              display: "flex",
              flexDirection: "column",
              boxShadow: "0 25px 50px -12px rgba(0,0,0,0.25)",
              overflow: "hidden",
            }}
          >
            {/* Modal Header */}
            <div
              style={{
                padding: "1.25rem 1.5rem",
                borderBottom: "1px solid #e2e8f0",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                background: "#f8fafc",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
                <div
                  style={{
                    width: "38px",
                    height: "38px",
                    borderRadius: "50%",
                    background: "#f0fdfa",
                    color: "#0d9488",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Edit3 size={18} />
                </div>
                <div>
                  <h3 style={{ fontSize: "1.05rem", fontWeight: 800, color: "#0f172a", margin: 0 }}>
                    Edit Tutor Details
                  </h3>
                  <p style={{ fontSize: "0.74rem", color: "#64748b", margin: "0.15rem 0 0 0" }}>
                    Updating profile, qualifications, and billing rate for {selectedTutor.name} (ID: #{selectedTutor.id})
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={isUpdatingTutor}
                onClick={() => setIsEditTutorOpen(false)}
                style={{
                  background: "none",
                  border: "none",
                  cursor: isUpdatingTutor ? "not-allowed" : "pointer",
                  color: "#94a3b8",
                  padding: "0.4rem",
                  borderRadius: "6px",
                }}
              >
                <X size={18} />
              </button>
            </div>

            {editTutorError && (
              <div
                style={{
                  margin: "1rem 1.5rem 0",
                  padding: "0.75rem 1rem",
                  background: "#fef2f2",
                  border: "1px solid #fecaca",
                  borderRadius: "8px",
                  color: "#b91c1c",
                  fontSize: "0.8rem",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                }}
              >
                <AlertCircle size={16} style={{ flexShrink: 0 }} />
                <span>{editTutorError}</span>
              </div>
            )}

            <form onSubmit={handleUpdateTutor} style={{ display: "flex", flexDirection: "column", flex: 1, overflowY: "auto" }}>
              <div style={{ padding: "1.25rem 1.5rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.85rem" }}>
                  <div>
                    <label style={{ display: "block", fontSize: "0.76rem", fontWeight: 700, color: "#334155", marginBottom: "0.35rem" }}>
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={editTutorForm.name}
                      onChange={(e) => setEditTutorForm({ ...editTutorForm, name: e.target.value })}
                      placeholder="e.g. Dr. Jane Smith"
                      style={{
                        width: "100%",
                        padding: "0.55rem 0.8rem",
                        borderRadius: "8px",
                        border: "1px solid #cbd5e1",
                        fontSize: "0.82rem",
                        background: "#fff",
                      }}
                    />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "0.76rem", fontWeight: 700, color: "#334155", marginBottom: "0.35rem" }}>
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={editTutorForm.email}
                      onChange={(e) => setEditTutorForm({ ...editTutorForm, email: e.target.value })}
                      placeholder="e.g. jane.smith@example.com"
                      style={{
                        width: "100%",
                        padding: "0.55rem 0.8rem",
                        borderRadius: "8px",
                        border: "1px solid #cbd5e1",
                        fontSize: "0.82rem",
                        background: "#fff",
                      }}
                    />
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.85rem" }}>
                  <div>
                    <label style={{ display: "block", fontSize: "0.76rem", fontWeight: 700, color: "#334155", marginBottom: "0.35rem" }}>
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={editTutorForm.phone}
                      onChange={(e) => setEditTutorForm({ ...editTutorForm, phone: e.target.value })}
                      placeholder="e.g. +44 7700 900123"
                      style={{
                        width: "100%",
                        padding: "0.55rem 0.8rem",
                        borderRadius: "8px",
                        border: "1px solid #cbd5e1",
                        fontSize: "0.82rem",
                        background: "#fff",
                      }}
                    />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "0.76rem", fontWeight: 700, color: "#334155", marginBottom: "0.35rem" }}>
                      Highest Qualification
                    </label>
                    <input
                      type="text"
                      value={editTutorForm.qualification}
                      onChange={(e) => setEditTutorForm({ ...editTutorForm, qualification: e.target.value })}
                      placeholder="e.g. PhD in Mathematics (Imperial College)"
                      style={{
                        width: "100%",
                        padding: "0.55rem 0.8rem",
                        borderRadius: "8px",
                        border: "1px solid #cbd5e1",
                        fontSize: "0.82rem",
                        background: "#fff",
                      }}
                    />
                  </div>
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "0.76rem", fontWeight: 700, color: "#334155", marginBottom: "0.35rem" }}>
                    Teaching Subjects <span style={{ fontWeight: 400, color: "#64748b" }}>(comma-separated)</span>
                  </label>
                  <input
                    type="text"
                    value={editTutorForm.subjects}
                    onChange={(e) => setEditTutorForm({ ...editTutorForm, subjects: e.target.value })}
                    placeholder="e.g. Mathematics, Further Mathematics, Statistics"
                    style={{
                      width: "100%",
                      padding: "0.55rem 0.8rem",
                      borderRadius: "8px",
                      border: "1px solid #cbd5e1",
                      fontSize: "0.82rem",
                      background: "#fff",
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "0.76rem", fontWeight: 700, color: "#334155", marginBottom: "0.35rem" }}>
                    Teaching Levels <span style={{ fontWeight: 400, color: "#64748b" }}>(comma-separated)</span>
                  </label>
                  <input
                    type="text"
                    value={editTutorForm.levels}
                    onChange={(e) => setEditTutorForm({ ...editTutorForm, levels: e.target.value })}
                    placeholder="e.g. KS3, GCSE, A-Level, IB"
                    style={{
                      width: "100%",
                      padding: "0.55rem 0.8rem",
                      borderRadius: "8px",
                      border: "1px solid #cbd5e1",
                      fontSize: "0.82rem",
                      background: "#fff",
                    }}
                  />
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.85rem" }}>
                  <div>
                    <label style={{ display: "block", fontSize: "0.76rem", fontWeight: 700, color: "#334155", marginBottom: "0.35rem" }}>
                      Experience
                    </label>
                    <input
                      type="text"
                      value={editTutorForm.years_of_experience}
                      onChange={(e) => setEditTutorForm({ ...editTutorForm, years_of_experience: e.target.value })}
                      placeholder="e.g. 5 years"
                      style={{
                        width: "100%",
                        padding: "0.55rem 0.8rem",
                        borderRadius: "8px",
                        border: "1px solid #cbd5e1",
                        fontSize: "0.82rem",
                        background: "#fff",
                      }}
                    />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "0.76rem", fontWeight: 700, color: "#334155", marginBottom: "0.35rem" }}>
                      Hourly Rate (£/hr)
                    </label>
                    <div style={{ position: "relative" }}>
                      <span style={{ position: "absolute", left: "0.65rem", top: "50%", transform: "translateY(-50%)", color: "#64748b", fontWeight: 700, fontSize: "0.82rem" }}>
                        £
                      </span>
                      <input
                        type="number"
                        min="0"
                        step="0.5"
                        value={editTutorForm.hourly_rate}
                        onChange={(e) => setEditTutorForm({ ...editTutorForm, hourly_rate: e.target.value })}
                        placeholder="e.g. 45"
                        style={{
                          width: "100%",
                          padding: "0.55rem 0.8rem 0.55rem 1.6rem",
                          borderRadius: "8px",
                          border: "1px solid #cbd5e1",
                          fontSize: "0.82rem",
                          background: "#fff",
                        }}
                      />
                    </div>
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "0.76rem", fontWeight: 700, color: "#334155", marginBottom: "0.35rem" }}>
                      Approval Status
                    </label>
                    <select
                      value={editTutorForm.approval_status}
                      onChange={(e) => setEditTutorForm({ ...editTutorForm, approval_status: e.target.value })}
                      style={{
                        width: "100%",
                        padding: "0.55rem 0.8rem",
                        borderRadius: "8px",
                        border: "1px solid #cbd5e1",
                        fontSize: "0.82rem",
                        background: "#fff",
                        fontWeight: 600,
                      }}
                    >
                      <option value="approved">Approved</option>
                      <option value="pending">Pending</option>
                      <option value="rejected">Rejected</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "0.76rem", fontWeight: 700, color: "#334155", marginBottom: "0.35rem" }}>
                    Biography &amp; Teaching Philosophy
                  </label>
                  <textarea
                    rows={4}
                    value={editTutorForm.bio}
                    onChange={(e) => setEditTutorForm({ ...editTutorForm, bio: e.target.value })}
                    placeholder="Describe background, pedagogical approach, track record..."
                    style={{
                      width: "100%",
                      padding: "0.6rem 0.8rem",
                      borderRadius: "8px",
                      border: "1px solid #cbd5e1",
                      fontSize: "0.82rem",
                      background: "#fff",
                      fontFamily: "inherit",
                      resize: "vertical",
                    }}
                  />
                </div>
              </div>

              <div
                style={{
                  padding: "1rem 1.5rem",
                  borderTop: "1px solid #e2e8f0",
                  background: "#f8fafc",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "flex-end",
                  gap: "0.6rem",
                }}
              >
                <button
                  type="button"
                  disabled={isUpdatingTutor}
                  onClick={() => setIsEditTutorOpen(false)}
                  style={{
                    padding: "0.55rem 1rem",
                    borderRadius: "8px",
                    border: "1px solid #cbd5e1",
                    background: "#fff",
                    color: "#475569",
                    fontSize: "0.78rem",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUpdatingTutor}
                  style={{
                    padding: "0.55rem 1.25rem",
                    borderRadius: "8px",
                    border: "none",
                    background: isUpdatingTutor ? "#94a3b8" : "linear-gradient(135deg,#20b2a4,#0d9488)",
                    color: "#fff",
                    fontSize: "0.78rem",
                    fontWeight: 700,
                    cursor: isUpdatingTutor ? "not-allowed" : "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.4rem",
                    boxShadow: "0 2px 4px rgba(13,148,136,0.25)",
                  }}
                >
                  {isUpdatingTutor ? (
                    <>
                      <RefreshCw size={14} className="spin" />
                      Saving Changes...
                    </>
                  ) : (
                    <>
                      <Check size={14} />
                      Save Tutor Details
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Public Website Verification Modal (PATCH /api/admin/tutors/{id}/verify-public) ── */}
      {isVerifyPublicModalOpen && selectedTutor && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15,23,42,0.6)",
            backdropFilter: "blur(4px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
            padding: "1rem",
          }}
          onClick={() => !isUpdatingPublic && setIsVerifyPublicModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "#fff",
              borderRadius: "16px",
              width: "100%",
              maxWidth: "560px",
              maxHeight: "92vh",
              display: "flex",
              flexDirection: "column",
              boxShadow: "0 25px 50px -12px rgba(0,0,0,0.25)",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                padding: "1.25rem 1.5rem",
                borderBottom: "1px solid #e2e8f0",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                background: "#f8fafc",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
                <div
                  style={{
                    width: "38px",
                    height: "38px",
                    borderRadius: "50%",
                    background: "#eff6ff",
                    color: "#2563eb",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Globe size={18} />
                </div>
                <div>
                  <h3 style={{ fontSize: "1.05rem", fontWeight: 800, color: "#0f172a", margin: 0 }}>
                    Public Website Verification
                  </h3>
                  <p style={{ fontSize: "0.74rem", color: "#64748b", margin: "0.15rem 0 0 0" }}>
                    Configure directory visibility &amp; photo verification for {selectedTutor.name}
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={isUpdatingPublic}
                onClick={() => setIsVerifyPublicModalOpen(false)}
                style={{
                  background: "none",
                  border: "none",
                  cursor: isUpdatingPublic ? "not-allowed" : "pointer",
                  color: "#94a3b8",
                  padding: "0.4rem",
                  borderRadius: "6px",
                }}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleVerifyPublic} style={{ display: "flex", flexDirection: "column", flex: 1, overflowY: "auto" }}>
              <div style={{ padding: "1.25rem 1.5rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.85rem",
                    padding: "0.85rem 1rem",
                    borderRadius: "10px",
                    background: "#f8fafc",
                    border: "1px solid #e2e8f0",
                  }}
                >
                  <div
                    style={{
                      width: "48px",
                      height: "48px",
                      borderRadius: "50%",
                      background: "#e0f2fe",
                      color: "#0369a1",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "1.1rem",
                      fontWeight: 800,
                      flexShrink: 0,
                      overflow: "hidden",
                      border: "2px solid #bae6fd",
                    }}
                  >
                    {(selectedTutor.tutor_profile?.profile_photo_url || selectedTutor.profile_photo_url || selectedTutor.photo) ? (
                      <img
                        src={(selectedTutor.tutor_profile?.profile_photo_url || selectedTutor.profile_photo_url || selectedTutor.photo) as string}
                        alt={selectedTutor.name}
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      />
                    ) : (
                      selectedTutor.name?.charAt(0) || "T"
                    )}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: "0.88rem", fontWeight: 700, color: "#0f172a" }}>
                      {selectedTutor.name}
                    </div>
                    <div style={{ fontSize: "0.74rem", color: "#64748b" }}>
                      {selectedTutor.tutor_profile?.qualification || selectedTutor.qualification || "Registered Tutor"}
                    </div>
                    <div style={{ fontSize: "0.7rem", color: "#94a3b8", marginTop: "0.15rem" }}>
                      ID: #{selectedTutor.id} • Rate: £{selectedTutor.tutor_profile?.hourly_rate ?? selectedTutor.hourly_rate ?? 40}/hr
                    </div>
                  </div>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                  <label
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      gap: "0.85rem",
                      padding: "0.85rem 1rem",
                      borderRadius: "10px",
                      border: verifyPublicForm.is_public ? "1.5px solid #16a34a" : "1.5px solid #cbd5e1",
                      background: verifyPublicForm.is_public ? "#f0fdf4" : "#fff",
                      cursor: "pointer",
                      transition: "all 0.15s ease",
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={verifyPublicForm.is_public}
                      onChange={(e) => setVerifyPublicForm({ ...verifyPublicForm, is_public: e.target.checked })}
                      style={{ marginTop: "0.2rem", width: "16px", height: "16px", accentColor: "#16a34a" }}
                    />
                    <div style={{ flex: 1 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                        <span style={{ fontSize: "0.82rem", fontWeight: 700, color: verifyPublicForm.is_public ? "#15803d" : "#1e293b" }}>
                          Feature on Public Website
                        </span>
                        {verifyPublicForm.is_public && (
                          <span style={{ fontSize: "0.65rem", fontWeight: 700, background: "#dcfce7", color: "#166534", padding: "0.1rem 0.4rem", borderRadius: "4px" }}>
                            ACTIVE
                          </span>
                        )}
                      </div>
                      <p style={{ fontSize: "0.72rem", color: "#64748b", margin: "0.2rem 0 0 0", lineHeight: 1.45 }}>
                        Allows prospective parents and students to discover this tutor in the public search directory.
                      </p>
                    </div>
                  </label>

                  <label
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      gap: "0.85rem",
                      padding: "0.85rem 1rem",
                      borderRadius: "10px",
                      border: verifyPublicForm.is_photo_verified ? "1.5px solid #2563eb" : "1.5px solid #cbd5e1",
                      background: verifyPublicForm.is_photo_verified ? "#eff6ff" : "#fff",
                      cursor: "pointer",
                      transition: "all 0.15s ease",
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={verifyPublicForm.is_photo_verified}
                      onChange={(e) => setVerifyPublicForm({ ...verifyPublicForm, is_photo_verified: e.target.checked })}
                      style={{ marginTop: "0.2rem", width: "16px", height: "16px", accentColor: "#2563eb" }}
                    />
                    <div style={{ flex: 1 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                        <span style={{ fontSize: "0.82rem", fontWeight: 700, color: verifyPublicForm.is_photo_verified ? "#1d4ed8" : "#1e293b" }}>
                          Verify Profile Photo
                        </span>
                        {verifyPublicForm.is_photo_verified && (
                          <span style={{ fontSize: "0.65rem", fontWeight: 700, background: "#dbeafe", color: "#1e40af", padding: "0.1rem 0.4rem", borderRadius: "4px" }}>
                            VERIFIED
                          </span>
                        )}
                      </div>
                      <p style={{ fontSize: "0.72rem", color: "#64748b", margin: "0.2rem 0 0 0", lineHeight: 1.45 }}>
                        Confirms the uploaded photo is genuine, clear, and meets platform quality standards for public display.
                      </p>
                    </div>
                  </label>
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "0.76rem", fontWeight: 700, color: "#334155", marginBottom: "0.35rem" }}>
                    Public Headline (Directory Tagline)
                  </label>
                  <input
                    type="text"
                    value={verifyPublicForm.public_headline}
                    onChange={(e) => setVerifyPublicForm({ ...verifyPublicForm, public_headline: e.target.value })}
                    placeholder="e.g. Imperial College Graduate with 5+ yrs GCSE/A-Level experience"
                    style={{
                      width: "100%",
                      padding: "0.55rem 0.8rem",
                      borderRadius: "8px",
                      border: "1px solid #cbd5e1",
                      fontSize: "0.82rem",
                      background: "#fff",
                    }}
                  />
                  <p style={{ fontSize: "0.7rem", color: "#94a3b8", margin: "0.25rem 0 0 0" }}>
                    Displayed directly below the tutor&apos;s name on public search result cards.
                  </p>
                </div>
              </div>

              <div
                style={{
                  padding: "1rem 1.5rem",
                  borderTop: "1px solid #e2e8f0",
                  background: "#f8fafc",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "flex-end",
                  gap: "0.6rem",
                }}
              >
                <button
                  type="button"
                  disabled={isUpdatingPublic}
                  onClick={() => setIsVerifyPublicModalOpen(false)}
                  style={{
                    padding: "0.55rem 1rem",
                    borderRadius: "8px",
                    border: "1px solid #cbd5e1",
                    background: "#fff",
                    color: "#475569",
                    fontSize: "0.78rem",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUpdatingPublic}
                  style={{
                    padding: "0.55rem 1.25rem",
                    borderRadius: "8px",
                    border: "none",
                    background: isUpdatingPublic ? "#94a3b8" : "linear-gradient(135deg,#2563eb,#1d4ed8)",
                    color: "#fff",
                    fontSize: "0.78rem",
                    fontWeight: 700,
                    cursor: isUpdatingPublic ? "not-allowed" : "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.4rem",
                    boxShadow: "0 2px 4px rgba(37,99,235,0.25)",
                  }}
                >
                  {isUpdatingPublic ? (
                    <>
                      <RefreshCw size={14} className="spin" />
                      Saving Status...
                    </>
                  ) : (
                    <>
                      <Check size={14} />
                      Save Verification Status
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
