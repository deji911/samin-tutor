"use client";

import { useState, useEffect, useCallback } from "react";
import {
  CalendarClock,
  CheckCircle2,
  Edit3,
  Eye,
  FileText,
  Filter,
  Lock,
  RefreshCw,
  Save,
  Send,
  Star,
  Undo2,
  X,
  AlertCircle,
} from "lucide-react";
import { API_ENDPOINTS } from "@/app/constants/endpoints";

export type AdminMonthlyReport = {
  id: number;
  student_id: number;
  tutor_id: number;
  published_by?: number | null;
  report_month: string;
  subject: string;
  overall_progress?: string | null;
  topics_covered?: string | null;
  strengths?: string | null;
  areas_for_improvement?: string | null;
  homework_completion?: string | null;
  overall_rating?: number | null;
  goals_for_next_month?: string | null;
  notes_for_parents?: string | null;
  admin_notes?: string | null;
  status: "draft" | "submitted" | "published" | string;
  submitted_at?: string | null;
  published_at?: string | null;
  student?: {
    id: number;
    student_name: string;
    parent_name?: string | null;
    guardian_email?: string | null;
    level?: string | null;
  } | null;
  tutor?: {
    id: number;
    name: string;
    email?: string | null;
    phone?: string | null;
  } | null;
  publisher?: {
    id: number;
    name: string;
    email?: string | null;
  } | null;
};

export type AdminMonthlyReportMetrics = {
  total_sessions: number;
  completed_sessions: number;
  lesson_reports_count: number;
};

type Props = {
  getBackendApiUrl: () => string;
  getAuthHeaders: () => Record<string, string>;
  students: { id: number | string; student_name: string }[];
  tutors: { id: number | string; name: string }[];
  showToast: (msg: string) => void;
  onCountsChange?: (counts: { total: number; submitted: number; published: number; draft: number }) => void;
};

const statusBadgeStyle = (status: string) => {
  if (status === "published") return { bg: "#dcfce7", color: "#15803d", label: "Published" };
  if (status === "submitted") return { bg: "#dbeafe", color: "#1d4ed8", label: "Submitted (Awaiting Review)" };
  return { bg: "#f1f5f9", color: "#475569", label: "Draft" };
};

export function AdminMonthlyReportDetailModal({
  report,
  metrics,
  loadingDetail,
  getBackendApiUrl,
  getAuthHeaders,
  onClose,
  onUpdated,
  showToast,
}: {
  report: AdminMonthlyReport;
  metrics: AdminMonthlyReportMetrics | null;
  loadingDetail: boolean;
  getBackendApiUrl: () => string;
  getAuthHeaders: () => Record<string, string>;
  onClose: () => void;
  onUpdated: (updated: AdminMonthlyReport) => void;
  showToast: (msg: string) => void;
}) {
  const [adminNotes, setAdminNotes] = useState(report.admin_notes || "");
  const [submittingAction, setSubmittingAction] = useState<"publish" | "unpublish" | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isSavingEdit, setIsSavingEdit] = useState(false);
  const [editForm, setEditForm] = useState({
    subject: report.subject || "",
    overall_progress: report.overall_progress || "",
    topics_covered: report.topics_covered || "",
    strengths: report.strengths || "",
    areas_for_improvement: report.areas_for_improvement || "",
    homework_completion: report.homework_completion || "good",
    overall_rating: Number(report.overall_rating ?? 5),
    goals_for_next_month: report.goals_for_next_month || "",
    notes_for_parents: report.notes_for_parents || "",
    admin_notes: report.admin_notes || "",
  });

  useEffect(() => {
    setAdminNotes(report.admin_notes || "");
    setActionError(null);
    setIsEditing(false);
    setEditForm({
      subject: report.subject || "",
      overall_progress: report.overall_progress || "",
      topics_covered: report.topics_covered || "",
      strengths: report.strengths || "",
      areas_for_improvement: report.areas_for_improvement || "",
      homework_completion: report.homework_completion || "good",
      overall_rating: Number(report.overall_rating ?? 5),
      goals_for_next_month: report.goals_for_next_month || "",
      notes_for_parents: report.notes_for_parents || "",
      admin_notes: report.admin_notes || "",
    });
  }, [report]);

  const badge = statusBadgeStyle(report.status);

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (report.status === "published") {
      setActionError("Published monthly reports cannot be edited. Unpublish it first before making changes.");
      return;
    }
    setIsSavingEdit(true);
    setActionError(null);
    try {
      const baseUrl = getBackendApiUrl();
      const res = await fetch(`${baseUrl}${API_ENDPOINTS.ADMIN.MONTHLY_REPORT_BY_ID(report.id)}`, {
        method: "PATCH",
        headers: {
          ...getAuthHeaders(),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          subject: editForm.subject.trim(),
          overall_progress: editForm.overall_progress.trim(),
          topics_covered: editForm.topics_covered.trim() || null,
          strengths: editForm.strengths.trim() || null,
          areas_for_improvement: editForm.areas_for_improvement.trim() || null,
          homework_completion: editForm.homework_completion,
          overall_rating: Number(editForm.overall_rating),
          goals_for_next_month: editForm.goals_for_next_month.trim() || null,
          notes_for_parents: editForm.notes_for_parents.trim() || null,
          admin_notes: editForm.admin_notes.trim() || null,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const firstErr = data?.errors
          ? (Object.values(data.errors).flat()[0] as string | undefined)
          : undefined;
        setActionError(firstErr || data?.message || "Failed to update monthly report.");
        return;
      }
      const updatedReport: AdminMonthlyReport = data?.monthly_report || {
        ...report,
        ...editForm,
      };
      onUpdated(updatedReport);
      setIsEditing(false);
      showToast(data?.message || "Monthly report updated successfully.");
    } catch (err: any) {
      setActionError(err?.message || "Network error occurred.");
    } finally {
      setIsSavingEdit(false);
    }
  };

  const handlePublishToggle = async (action: "publish" | "unpublish") => {
    setSubmittingAction(action);
    setActionError(null);
    try {
      const baseUrl = getBackendApiUrl();
      const endpoint =
        action === "publish"
          ? API_ENDPOINTS.ADMIN.MONTHLY_REPORT_PUBLISH(report.id)
          : API_ENDPOINTS.ADMIN.MONTHLY_REPORT_UNPUBLISH(report.id);

      const res = await fetch(`${baseUrl}${endpoint}`, {
        method: "PATCH",
        headers: {
          ...getAuthHeaders(),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          admin_notes: adminNotes.trim() || null,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setActionError(data?.message || `Failed to ${action} monthly report.`);
        return;
      }
      const updatedReport: AdminMonthlyReport = data?.monthly_report || {
        ...report,
        status: action === "publish" ? "published" : "submitted",
        admin_notes: adminNotes.trim() || null,
      };
      onUpdated(updatedReport);
      showToast(
        data?.message ||
          (action === "publish"
            ? "Monthly report published to parent(s)."
            : "Monthly report unpublished.")
      );
    } catch (err: any) {
      setActionError(err?.message || "Network error occurred.");
    } finally {
      setSubmittingAction(null);
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(15, 23, 42, 0.58)",
        backdropFilter: "blur(4px)",
        zIndex: 9999,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1rem",
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "#fff",
          borderRadius: "16px",
          width: "100%",
          maxWidth: "740px",
          maxHeight: "90vh",
          overflowY: "auto",
          boxShadow: "0 24px 55px rgba(15, 23, 42, 0.25)",
          border: "1px solid #e2e8f0",
        }}
      >
        <div
          style={{
            padding: "1.15rem 1.4rem",
            background: "linear-gradient(135deg, #0f172a, #1e293b)",
            color: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            position: "sticky",
            top: 0,
            zIndex: 2,
          }}
        >
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
              <span style={{ fontSize: "1rem", fontWeight: 800 }}>
                Monthly Report — {report.report_month}
              </span>
              <span
                style={{
                  fontSize: "0.7rem",
                  fontWeight: 700,
                  padding: "0.18rem 0.55rem",
                  borderRadius: "999px",
                  background: badge.bg,
                  color: badge.color,
                }}
              >
                {badge.label}
              </span>
            </div>
            <div style={{ fontSize: "0.76rem", color: "#cbd5e1", marginTop: "0.2rem" }}>
              {report.student?.student_name || `Student #${report.student_id}`} • {report.subject} • Tutor:{" "}
              {report.tutor?.name || `Tutor #${report.tutor_id}`}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: "rgba(255,255,255,0.14)",
              border: "none",
              color: "#fff",
              width: "30px",
              height: "30px",
              borderRadius: "50%",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <X size={16} />
          </button>
        </div>

        <div style={{ padding: "1.25rem 1.4rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
          {loadingDetail && (
            <div style={{ fontSize: "0.78rem", color: "#64748b", display: "flex", alignItems: "center", gap: "0.4rem" }}>
              <RefreshCw size={13} className="spin" /> Loading full report metrics...
            </div>
          )}

          {/* Metrics Row */}
          {metrics && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "0.75rem" }}>
              <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "10px", padding: "0.75rem" }}>
                <div style={{ fontSize: "0.7rem", fontWeight: 700, color: "#64748b", textTransform: "uppercase" }}>Total Sessions</div>
                <div style={{ fontSize: "1.3rem", fontWeight: 800, color: "#0f172a" }}>{metrics.total_sessions}</div>
              </div>
              <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: "10px", padding: "0.75rem" }}>
                <div style={{ fontSize: "0.7rem", fontWeight: 700, color: "#15803d", textTransform: "uppercase" }}>Completed</div>
                <div style={{ fontSize: "1.3rem", fontWeight: 800, color: "#166534" }}>{metrics.completed_sessions}</div>
              </div>
              <div style={{ background: "#eff6ff", border: "1px solid #bfdbfe", borderRadius: "10px", padding: "0.75rem" }}>
                <div style={{ fontSize: "0.7rem", fontWeight: 700, color: "#1d4ed8", textTransform: "uppercase" }}>Lesson Reports</div>
                <div style={{ fontSize: "1.3rem", fontWeight: 800, color: "#1e40af" }}>{metrics.lesson_reports_count}</div>
              </div>
            </div>
          )}

          {/* Summary Badges */}
          <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", fontSize: "0.78rem" }}>
            {report.overall_rating != null && (
              <span style={{ background: "#fef3c7", color: "#92400e", padding: "0.28rem 0.65rem", borderRadius: "8px", fontWeight: 700, display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
                <Star size={13} fill="#f59e0b" color="#f59e0b" /> Rating: {report.overall_rating}/5
              </span>
            )}
            {report.homework_completion && (
              <span style={{ background: "#f1f5f9", color: "#334155", padding: "0.28rem 0.65rem", borderRadius: "8px", fontWeight: 700, textTransform: "capitalize" }}>
                Homework: {report.homework_completion.replace(/_/g, " ")}
              </span>
            )}
            {report.student?.parent_name && (
              <span style={{ background: "#f0fdfa", color: "#0f766e", padding: "0.28rem 0.65rem", borderRadius: "8px", fontWeight: 600 }}>
                Parent: {report.student.parent_name}
              </span>
            )}
            {report.publisher?.name && (
              <span style={{ background: "#f8fafc", color: "#475569", padding: "0.28rem 0.65rem", borderRadius: "8px", fontWeight: 600 }}>
                Published by: {report.publisher.name}
              </span>
            )}
          </div>

          {/* Narrative Sections OR Edit Form */}
          {isEditing ? (
            <form onSubmit={handleSaveEdit} style={{ display: "flex", flexDirection: "column", gap: "0.85rem", borderTop: "1px solid #e2e8f0", paddingTop: "0.85rem" }}>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "0.75rem" }}>
                <div>
                  <label style={{ display: "block", fontSize: "0.74rem", fontWeight: 700, color: "#334155", marginBottom: "0.25rem" }}>Subject *</label>
                  <input
                    type="text"
                    required
                    value={editForm.subject}
                    onChange={(e) => setEditForm((p) => ({ ...p, subject: e.target.value }))}
                    style={{ width: "100%", padding: "0.5rem 0.7rem", borderRadius: "8px", border: "1.5px solid #cbd5e1", fontSize: "0.83rem" }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "0.74rem", fontWeight: 700, color: "#334155", marginBottom: "0.25rem" }}>Homework Completion</label>
                  <select
                    value={editForm.homework_completion}
                    onChange={(e) => setEditForm((p) => ({ ...p, homework_completion: e.target.value }))}
                    style={{ width: "100%", padding: "0.5rem 0.7rem", borderRadius: "8px", border: "1.5px solid #cbd5e1", fontSize: "0.83rem", background: "#fff" }}
                  >
                    <option value="excellent">Excellent</option>
                    <option value="good">Good</option>
                    <option value="satisfactory">Satisfactory</option>
                    <option value="needs_improvement">Needs Improvement</option>
                    <option value="not_applicable">Not Applicable</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "0.74rem", fontWeight: 700, color: "#334155", marginBottom: "0.25rem" }}>Overall Rating (1–5)</label>
                  <select
                    value={editForm.overall_rating}
                    onChange={(e) => setEditForm((p) => ({ ...p, overall_rating: Number(e.target.value) }))}
                    style={{ width: "100%", padding: "0.5rem 0.7rem", borderRadius: "8px", border: "1.5px solid #cbd5e1", fontSize: "0.83rem", background: "#fff" }}
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>{n} / 5</option>
                    ))}
                  </select>
                </div>
              </div>

              {[
                { key: "overall_progress", label: "Overall Progress *", required: true, rows: 3 },
                { key: "topics_covered", label: "Topics Covered", required: false, rows: 2 },
                { key: "strengths", label: "Strengths", required: false, rows: 2 },
                { key: "areas_for_improvement", label: "Areas for Improvement", required: false, rows: 2 },
                { key: "goals_for_next_month", label: "Goals for Next Month", required: false, rows: 2 },
                { key: "notes_for_parents", label: "Notes for Parents", required: false, rows: 2 },
                { key: "admin_notes", label: "Admin Review Notes", required: false, rows: 2 },
              ].map((field) => (
                <div key={field.key}>
                  <label style={{ display: "block", fontSize: "0.74rem", fontWeight: 700, color: "#334155", marginBottom: "0.25rem" }}>
                    {field.label}
                  </label>
                  <textarea
                    rows={field.rows}
                    required={field.required}
                    value={(editForm as any)[field.key]}
                    onChange={(e) => setEditForm((p) => ({ ...p, [field.key]: e.target.value }))}
                    style={{ width: "100%", padding: "0.52rem 0.75rem", borderRadius: "8px", border: "1.5px solid #cbd5e1", fontSize: "0.83rem", fontFamily: "inherit", resize: "vertical" }}
                  />
                </div>
              ))}

              {actionError && (
                <div
                  style={{
                    background: "#fef2f2",
                    border: "1px solid #fecaca",
                    color: "#b91c1c",
                    padding: "0.55rem 0.8rem",
                    borderRadius: "8px",
                    fontSize: "0.8rem",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.4rem",
                  }}
                >
                  <AlertCircle size={14} /> {actionError}
                </div>
              )}

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.55rem" }}>
                <button
                  type="button"
                  disabled={isSavingEdit}
                  onClick={() => { setIsEditing(false); setActionError(null); }}
                  style={{ padding: "0.5rem 0.95rem", borderRadius: "8px", border: "1px solid #cbd5e1", background: "#fff", color: "#475569", fontSize: "0.82rem", fontWeight: 600, cursor: "pointer" }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingEdit}
                  style={{ padding: "0.5rem 1.05rem", borderRadius: "8px", border: "none", background: "#0d9488", color: "#fff", fontSize: "0.82rem", fontWeight: 700, cursor: isSavingEdit ? "wait" : "pointer", display: "inline-flex", alignItems: "center", gap: "0.35rem" }}
                >
                  <Save size={14} /> {isSavingEdit ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          ) : (
            <>
              {[
                { label: "Overall Progress", value: report.overall_progress },
                { label: "Topics Covered", value: report.topics_covered },
                { label: "Strengths", value: report.strengths },
                { label: "Areas for Improvement", value: report.areas_for_improvement },
                { label: "Goals for Next Month", value: report.goals_for_next_month },
                { label: "Notes for Parents", value: report.notes_for_parents },
              ]
                .filter((item) => item.value)
                .map((item) => (
                  <div key={item.label} style={{ background: "#f8fafc", borderRadius: "10px", padding: "0.8rem 1rem", border: "1px solid #e2e8f0" }}>
                    <div style={{ fontSize: "0.72rem", fontWeight: 800, color: "#475569", textTransform: "uppercase", marginBottom: "0.25rem" }}>
                      {item.label}
                    </div>
                    <div style={{ fontSize: "0.85rem", color: "#0f172a", lineHeight: 1.5, whiteSpace: "pre-wrap" }}>
                      {item.value}
                    </div>
                  </div>
                ))}

              {/* Admin Notes & Publish Controls */}
              <div style={{ borderTop: "1px solid #e2e8f0", paddingTop: "0.95rem" }}>
                <label style={{ display: "block", fontSize: "0.76rem", fontWeight: 700, color: "#334155", marginBottom: "0.35rem" }}>
                  Admin Review Notes (visible to parents when published)
                </label>
                <textarea
                  rows={2}
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  placeholder="Optional academic team review notes..."
                  style={{
                    width: "100%",
                    padding: "0.55rem 0.75rem",
                    borderRadius: "8px",
                    border: "1.5px solid #cbd5e1",
                    fontSize: "0.83rem",
                    fontFamily: "inherit",
                    resize: "vertical",
                    outline: "none",
                  }}
                />

                {actionError && (
                  <div
                    style={{
                      marginTop: "0.65rem",
                      background: "#fef2f2",
                      border: "1px solid #fecaca",
                      color: "#b91c1c",
                      padding: "0.55rem 0.8rem",
                      borderRadius: "8px",
                      fontSize: "0.8rem",
                      display: "flex",
                      alignItems: "center",
                      gap: "0.4rem",
                    }}
                  >
                    <AlertCircle size={14} /> {actionError}
                  </div>
                )}

                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.75rem", marginTop: "0.9rem", flexWrap: "wrap" }}>
                  <div style={{ fontSize: "0.75rem", color: "#64748b", display: "flex", alignItems: "center", gap: "0.35rem" }}>
                    <Lock size={13} />
                    {report.status === "draft"
                      ? "Draft report — waiting for tutor submission before publishing."
                      : report.status === "published"
                        ? "Published reports cannot be edited directly — unpublish first."
                        : "Submitted by tutor — ready for admin review, editing & publishing."}
                  </div>

                  <div style={{ display: "flex", gap: "0.55rem", flexWrap: "wrap" }}>
                    {report.status !== "published" && (
                      <button
                        type="button"
                        disabled={submittingAction !== null}
                        onClick={() => { setIsEditing(true); setActionError(null); }}
                        style={{
                          padding: "0.52rem 0.95rem",
                          borderRadius: "8px",
                          border: "1px solid #cbd5e1",
                          background: "#f8fafc",
                          color: "#0f172a",
                          fontSize: "0.82rem",
                          fontWeight: 700,
                          cursor: "pointer",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "0.35rem",
                        }}
                      >
                        <Edit3 size={14} /> Edit Report
                      </button>
                    )}

                    {report.status === "published" ? (
                      <button
                        type="button"
                        disabled={submittingAction !== null}
                        onClick={() => handlePublishToggle("unpublish")}
                        style={{
                          padding: "0.52rem 1rem",
                          borderRadius: "8px",
                          border: "1px solid #f59e0b",
                          background: "#fffbeb",
                          color: "#b45309",
                          fontSize: "0.82rem",
                          fontWeight: 700,
                          cursor: submittingAction ? "wait" : "pointer",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "0.4rem",
                        }}
                      >
                        <Undo2 size={14} />
                        {submittingAction === "unpublish" ? "Unpublishing..." : "Unpublish from Parent Portal"}
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={submittingAction !== null || report.status === "draft"}
                        onClick={() => handlePublishToggle("publish")}
                        style={{
                          padding: "0.52rem 1.1rem",
                          borderRadius: "8px",
                          border: "none",
                          background: report.status === "draft" ? "#cbd5e1" : "#0d9488",
                          color: "#fff",
                          fontSize: "0.82rem",
                          fontWeight: 700,
                          cursor:
                            report.status === "draft"
                              ? "not-allowed"
                              : submittingAction
                                ? "wait"
                                : "pointer",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "0.4rem",
                        }}
                      >
                        <Send size={14} />
                        {submittingAction === "publish" ? "Publishing..." : "Publish to Parent(s)"}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AdminMonthlyReportsSection({
  getBackendApiUrl,
  getAuthHeaders,
  students,
  tutors,
  showToast,
  onCountsChange,
}: Props) {
  const [reports, setReports] = useState<AdminMonthlyReport[]>([]);
  const [counts, setCounts] = useState({ total: 0, submitted: 0, published: 0, draft: 0 });
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);

  const [studentFilter, setStudentFilter] = useState("");
  const [tutorFilter, setTutorFilter] = useState("");
  const [monthFilter, setMonthFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [selectedReport, setSelectedReport] = useState<AdminMonthlyReport | null>(null);
  const [selectedMetrics, setSelectedMetrics] = useState<AdminMonthlyReportMetrics | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const fetchMonthlyReports = useCallback(
    async (targetPage = 1) => {
      setLoading(true);
      try {
        const baseUrl = getBackendApiUrl();
        const params = new URLSearchParams();
        params.append("page", String(targetPage));
        params.append("per_page", "20");
        if (studentFilter) params.append("student_id", studentFilter);
        if (tutorFilter) params.append("tutor_id", tutorFilter);
        if (monthFilter) params.append("report_month", monthFilter);
        if (statusFilter) params.append("status", statusFilter);

        const res = await fetch(`${baseUrl}${API_ENDPOINTS.ADMIN.MONTHLY_REPORTS}?${params.toString()}`, {
          headers: getAuthHeaders(),
        });
        if (res.ok) {
          const data = await res.json();
          if (data?.counts) {
            setCounts(data.counts);
            onCountsChange?.(data.counts);
          }
          const paginator = data?.monthly_reports;
          const list = Array.isArray(paginator?.data)
            ? paginator.data
            : Array.isArray(paginator)
              ? paginator
              : [];
          setReports(list);
          setPage(paginator?.current_page || targetPage);
          setLastPage(paginator?.last_page || 1);
        }
      } catch (err) {
        console.error("Failed to fetch admin monthly reports:", err);
      } finally {
        setLoading(false);
      }
    },
    [getBackendApiUrl, getAuthHeaders, studentFilter, tutorFilter, monthFilter, statusFilter, onCountsChange]
  );

  useEffect(() => {
    void fetchMonthlyReports(1);
  }, [fetchMonthlyReports]);

  const openReportDetail = async (report: AdminMonthlyReport) => {
    setSelectedReport(report);
    setSelectedMetrics(null);
    setLoadingDetail(true);
    try {
      const baseUrl = getBackendApiUrl();
      const res = await fetch(`${baseUrl}${API_ENDPOINTS.ADMIN.MONTHLY_REPORT_BY_ID(report.id)}`, {
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.monthly_report) setSelectedReport(data.monthly_report);
        if (data?.month_metrics) setSelectedMetrics(data.month_metrics);
      }
    } catch (err) {
      console.error("Failed to fetch monthly report detail:", err);
    } finally {
      setLoadingDetail(false);
    }
  };

  return (
    <div className="page-enter" style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
      {/* Summary Stat Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1rem" }}>
        {[
          { label: "Total Monthly Reports", value: counts.total, color: "#0d9488", bg: "rgba(32,178,164,0.12)", icon: <CalendarClock size={20} /> },
          { label: "Submitted (Awaiting Review)", value: counts.submitted, color: "#1d4ed8", bg: "#dbeafe", icon: <FileText size={20} /> },
          { label: "Published to Parents", value: counts.published, color: "#15803d", bg: "#dcfce7", icon: <CheckCircle2 size={20} /> },
          { label: "Tutor Drafts", value: counts.draft, color: "#475569", bg: "#f1f5f9", icon: <Lock size={20} /> },
        ].map((card) => (
          <div key={card.label} className="dash-card" style={{ padding: "1rem 1.2rem", borderLeft: `4px solid ${card.color}` }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div>
                <div style={{ fontSize: "0.7rem", fontWeight: 700, color: "#64748b", textTransform: "uppercase" }}>{card.label}</div>
                <div style={{ fontSize: "1.65rem", fontWeight: 800, color: "#0f172a", marginTop: "0.18rem" }}>{card.value}</div>
              </div>
              <div style={{ width: "40px", height: "40px", borderRadius: "10px", background: card.bg, color: card.color, display: "flex", alignItems: "center", justifyContent: "center" }}>
                {card.icon}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="dash-card" style={{ padding: "1rem 1.25rem", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.75rem", flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.65rem", flexWrap: "wrap", flex: 1 }}>
          <Filter size={15} color="#64748b" />
          <select
            value={studentFilter}
            onChange={(e) => setStudentFilter(e.target.value)}
            style={{ padding: "0.48rem 0.75rem", borderRadius: "8px", border: "1.5px solid #e2e8f0", fontSize: "0.82rem", fontWeight: 600, background: "#fff" }}
          >
            <option value="">All Students</option>
            {students.map((st) => (
              <option key={st.id} value={String(st.id)}>
                {st.student_name}
              </option>
            ))}
          </select>

          <select
            value={tutorFilter}
            onChange={(e) => setTutorFilter(e.target.value)}
            style={{ padding: "0.48rem 0.75rem", borderRadius: "8px", border: "1.5px solid #e2e8f0", fontSize: "0.82rem", fontWeight: 600, background: "#fff" }}
          >
            <option value="">All Tutors</option>
            {tutors.map((t) => (
              <option key={t.id} value={String(t.id)}>
                {t.name}
              </option>
            ))}
          </select>

          <input
            type="month"
            value={monthFilter}
            onChange={(e) => setMonthFilter(e.target.value)}
            style={{ padding: "0.44rem 0.7rem", borderRadius: "8px", border: "1.5px solid #e2e8f0", fontSize: "0.82rem", fontWeight: 600, background: "#fff" }}
          />

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{ padding: "0.48rem 0.75rem", borderRadius: "8px", border: "1.5px solid #e2e8f0", fontSize: "0.82rem", fontWeight: 600, background: "#fff" }}
          >
            <option value="">All Statuses</option>
            <option value="submitted">Submitted</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>
        </div>

        <button
          type="button"
          onClick={() => fetchMonthlyReports(page)}
          disabled={loading}
          style={{
            padding: "0.48rem 0.9rem",
            borderRadius: "8px",
            border: "1px solid #cbd5e1",
            background: "#fff",
            color: "#334155",
            fontSize: "0.8rem",
            fontWeight: 700,
            cursor: "pointer",
            display: "inline-flex",
            alignItems: "center",
            gap: "0.35rem",
          }}
        >
          <RefreshCw size={14} className={loading ? "spin" : ""} /> Refresh
        </button>
      </div>

      {/* Table */}
      <div className="dash-card" style={{ overflow: "hidden" }}>
        {loading && reports.length === 0 ? (
          <div style={{ padding: "3rem", textAlign: "center", color: "#64748b" }}>
            <RefreshCw size={22} className="spin" style={{ marginBottom: "0.5rem" }} />
            <p style={{ fontWeight: 600, fontSize: "0.88rem", margin: 0 }}>Loading monthly reports...</p>
          </div>
        ) : reports.length === 0 ? (
          <div style={{ padding: "3rem", textAlign: "center", color: "#64748b" }}>
            <CalendarClock size={34} color="#94a3b8" style={{ marginBottom: "0.5rem" }} />
            <p style={{ fontWeight: 700, color: "#0f172a", margin: "0 0 0.2rem" }}>No Monthly Reports Found</p>
            <p style={{ fontSize: "0.82rem", margin: 0 }}>
              Tutors can create and submit monthly progress reports for their assigned students.
            </p>
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.83rem" }}>
              <thead>
                <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0", textAlign: "left", color: "#64748b", fontSize: "0.73rem", textTransform: "uppercase" }}>
                  <th style={{ padding: "0.85rem 1rem" }}>Month &amp; Subject</th>
                  <th style={{ padding: "0.85rem 1rem" }}>Student</th>
                  <th style={{ padding: "0.85rem 1rem" }}>Tutor</th>
                  <th style={{ padding: "0.85rem 1rem" }}>Rating</th>
                  <th style={{ padding: "0.85rem 1rem" }}>Status</th>
                  <th style={{ padding: "0.85rem 1rem", textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {reports.map((r) => {
                  const badge = statusBadgeStyle(r.status);
                  return (
                    <tr key={r.id} className="table-row" style={{ borderBottom: "1px solid #f1f5f9" }}>
                      <td style={{ padding: "0.85rem 1rem" }}>
                        <div style={{ fontWeight: 700, color: "#0f172a" }}>{r.report_month}</div>
                        <div style={{ fontSize: "0.75rem", color: "#0d9488", fontWeight: 600 }}>{r.subject}</div>
                      </td>
                      <td style={{ padding: "0.85rem 1rem" }}>
                        <div style={{ fontWeight: 700, color: "#0f172a" }}>{r.student?.student_name || `Student #${r.student_id}`}</div>
                        <div style={{ fontSize: "0.74rem", color: "#64748b" }}>{r.student?.parent_name || "—"}</div>
                      </td>
                      <td style={{ padding: "0.85rem 1rem", color: "#334155", fontWeight: 600 }}>
                        {r.tutor?.name || `Tutor #${r.tutor_id}`}
                      </td>
                      <td style={{ padding: "0.85rem 1rem" }}>
                        {r.overall_rating != null ? (
                          <span style={{ display: "inline-flex", alignItems: "center", gap: "0.25rem", fontWeight: 700, color: "#b45309" }}>
                            <Star size={13} fill="#f59e0b" color="#f59e0b" /> {r.overall_rating}/5
                          </span>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td style={{ padding: "0.85rem 1rem" }}>
                        <span style={{ fontSize: "0.72rem", fontWeight: 700, padding: "0.2rem 0.55rem", borderRadius: "999px", background: badge.bg, color: badge.color }}>
                          {badge.label}
                        </span>
                      </td>
                      <td style={{ padding: "0.85rem 1rem", textAlign: "right" }}>
                        <button
                          type="button"
                          onClick={() => openReportDetail(r)}
                          className="action-btn"
                          style={{ background: "#f1f5f9", color: "#0f172a" }}
                        >
                          <Eye size={13} /> Review
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {lastPage > 1 && (
          <div style={{ padding: "0.85rem 1rem", borderTop: "1px solid #e2e8f0", display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: "0.8rem" }}>
            <span style={{ color: "#64748b" }}>
              Page {page} of {lastPage}
            </span>
            <div style={{ display: "flex", gap: "0.5rem" }}>
              <button
                type="button"
                disabled={page <= 1 || loading}
                onClick={() => fetchMonthlyReports(page - 1)}
                style={{ padding: "0.35rem 0.75rem", borderRadius: "6px", border: "1px solid #cbd5e1", background: "#fff", cursor: page <= 1 ? "not-allowed" : "pointer" }}
              >
                Previous
              </button>
              <button
                type="button"
                disabled={page >= lastPage || loading}
                onClick={() => fetchMonthlyReports(page + 1)}
                style={{ padding: "0.35rem 0.75rem", borderRadius: "6px", border: "1px solid #cbd5e1", background: "#fff", cursor: page >= lastPage ? "not-allowed" : "pointer" }}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {selectedReport && (
        <AdminMonthlyReportDetailModal
          report={selectedReport}
          metrics={selectedMetrics}
          loadingDetail={loadingDetail}
          getBackendApiUrl={getBackendApiUrl}
          getAuthHeaders={getAuthHeaders}
          onClose={() => setSelectedReport(null)}
          onUpdated={(updated) => {
            setSelectedReport(updated);
            void fetchMonthlyReports(page);
          }}
          showToast={showToast}
        />
      )}
    </div>
  );
}

export function AdminStudentMonthlyReportsTab({
  studentId,
  getBackendApiUrl,
  getAuthHeaders,
  showToast,
}: {
  studentId: number | string;
  getBackendApiUrl: () => string;
  getAuthHeaders: () => Record<string, string>;
  showToast: (msg: string) => void;
}) {
  const [reports, setReports] = useState<AdminMonthlyReport[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedReport, setSelectedReport] = useState<AdminMonthlyReport | null>(null);
  const [selectedMetrics, setSelectedMetrics] = useState<AdminMonthlyReportMetrics | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const loadStudentMonthlyReports = useCallback(async () => {
    setLoading(true);
    try {
      const baseUrl = getBackendApiUrl();
      const res = await fetch(`${baseUrl}${API_ENDPOINTS.ADMIN.STUDENT_MONTHLY_REPORTS(studentId)}`, {
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        setReports(Array.isArray(data?.monthly_reports) ? data.monthly_reports : []);
      }
    } catch (err) {
      console.error("Failed to fetch student monthly reports:", err);
    } finally {
      setLoading(false);
    }
  }, [studentId, getBackendApiUrl, getAuthHeaders]);

  useEffect(() => {
    void loadStudentMonthlyReports();
  }, [loadStudentMonthlyReports]);

  const openDetail = async (report: AdminMonthlyReport) => {
    setSelectedReport(report);
    setSelectedMetrics(null);
    setLoadingDetail(true);
    try {
      const baseUrl = getBackendApiUrl();
      const res = await fetch(`${baseUrl}${API_ENDPOINTS.ADMIN.MONTHLY_REPORT_BY_ID(report.id)}`, {
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.monthly_report) setSelectedReport(data.monthly_report);
        if (data?.month_metrics) setSelectedMetrics(data.month_metrics);
      }
    } catch (err) {
      console.error("Failed to fetch monthly report detail:", err);
    } finally {
      setLoadingDetail(false);
    }
  };

  if (loading && reports.length === 0) {
    return (
      <div style={{ padding: "2rem", textAlign: "center", color: "#64748b", fontSize: "0.85rem" }}>
        Loading monthly reports...
      </div>
    );
  }

  if (reports.length === 0) {
    return (
      <div style={{ padding: "2rem", textAlign: "center", color: "#64748b", fontSize: "0.85rem" }}>
        No monthly progress reports recorded for this student yet.
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
      {reports.map((r) => {
        const badge = statusBadgeStyle(r.status);
        return (
          <div
            key={r.id}
            style={{
              border: "1px solid #e2e8f0",
              borderRadius: "10px",
              padding: "0.85rem 1rem",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "0.75rem",
              background: "#fff",
            }}
          >
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                <span style={{ fontWeight: 700, color: "#0f172a", fontSize: "0.88rem" }}>
                  {r.report_month} — {r.subject}
                </span>
                <span style={{ fontSize: "0.7rem", fontWeight: 700, padding: "0.15rem 0.5rem", borderRadius: "999px", background: badge.bg, color: badge.color }}>
                  {badge.label}
                </span>
              </div>
              <div style={{ fontSize: "0.76rem", color: "#64748b", marginTop: "0.2rem" }}>
                Tutor: {r.tutor?.name || `Tutor #${r.tutor_id}`}
                {r.overall_rating != null ? ` • Rating: ${r.overall_rating}/5` : ""}
              </div>
            </div>
            <button
              type="button"
              onClick={() => openDetail(r)}
              style={{
                padding: "0.42rem 0.8rem",
                borderRadius: "8px",
                border: "1px solid #cbd5e1",
                background: "#f8fafc",
                color: "#0f172a",
                fontSize: "0.78rem",
                fontWeight: 700,
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: "0.35rem",
              }}
            >
              <Eye size={13} /> Review
            </button>
          </div>
        );
      })}

      {selectedReport && (
        <AdminMonthlyReportDetailModal
          report={selectedReport}
          metrics={selectedMetrics}
          loadingDetail={loadingDetail}
          getBackendApiUrl={getBackendApiUrl}
          getAuthHeaders={getAuthHeaders}
          onClose={() => setSelectedReport(null)}
          onUpdated={(updated) => {
            setSelectedReport(updated);
            void loadStudentMonthlyReports();
          }}
          showToast={showToast}
        />
      )}
    </div>
  );
}
