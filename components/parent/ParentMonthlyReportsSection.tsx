"use client";

import { useState, useEffect, useCallback } from "react";
import { CalendarClock, Eye, RefreshCw, Star, X } from "lucide-react";
import { API_ENDPOINTS } from "@/app/constants/endpoints";

export type ParentMonthlyReport = {
  id: number;
  student_id: number;
  tutor_id: number;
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
  status: string;
  published_at?: string | null;
  student?: {
    id: number;
    student_name: string;
    level?: string | null;
  } | null;
  tutor?: {
    id: number;
    name: string;
    email?: string | null;
  } | null;
};

type MonthMetrics = {
  total_sessions: number;
  completed_sessions: number;
  lesson_reports_count: number;
};

type Props = {
  selectedChildId: number | "all";
  childrenList: { id: number; student_name: string }[];
  getBackendApiUrl: () => string;
};

export default function ParentMonthlyReportsSection({
  selectedChildId,
  childrenList,
  getBackendApiUrl,
}: Props) {
  const [reports, setReports] = useState<ParentMonthlyReport[]>([]);
  const [loading, setLoading] = useState(false);
  const [monthFilter, setMonthFilter] = useState("");
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);

  const [viewingReport, setViewingReport] = useState<ParentMonthlyReport | null>(null);
  const [viewingMetrics, setViewingMetrics] = useState<MonthMetrics | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const fetchMonthlyReports = useCallback(
    async (targetPage = 1) => {
      const token = typeof window !== "undefined" ? localStorage.getItem("samin_auth_token") : null;
      if (!token) return;
      setLoading(true);
      try {
        const baseUrl = getBackendApiUrl();
        const params = new URLSearchParams();
        params.append("per_page", "20");
        params.append("page", String(targetPage));
        if (monthFilter) params.append("report_month", monthFilter);

        const endpoint =
          selectedChildId === "all"
            ? `${API_ENDPOINTS.PARENT.MONTHLY_REPORTS}?${params.toString()}`
            : `${API_ENDPOINTS.PARENT.CHILD_MONTHLY_REPORTS(selectedChildId)}?${params.toString()}`;

        const res = await fetch(`${baseUrl}${endpoint}`, {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        });
        if (res.ok) {
          const data = await res.json();
          const paginator = data?.monthly_reports;
          const list: ParentMonthlyReport[] = Array.isArray(paginator?.data)
            ? paginator.data
            : Array.isArray(paginator)
              ? paginator
              : [];

          const fallbackChildName =
            data?.child?.student_name ||
            (selectedChildId !== "all"
              ? childrenList.find((c) => c.id === selectedChildId)?.student_name
              : undefined);

          const normalized = list.map((r) => ({
            ...r,
            student:
              r.student ||
              (fallbackChildName ? { id: r.student_id, student_name: fallbackChildName } : null),
          }));

          setReports(normalized);
          setPage(paginator?.current_page || targetPage);
          setLastPage(paginator?.last_page || 1);
        }
      } catch (err) {
        console.error("Failed to fetch parent monthly reports:", err);
      } finally {
        setLoading(false);
      }
    },
    [selectedChildId, monthFilter, getBackendApiUrl, childrenList]
  );

  useEffect(() => {
    void fetchMonthlyReports(1);
  }, [fetchMonthlyReports]);

  const openReportDetail = async (report: ParentMonthlyReport) => {
    setViewingReport(report);
    setViewingMetrics(null);
    const token = typeof window !== "undefined" ? localStorage.getItem("samin_auth_token") : null;
    if (!token) return;

    setLoadingDetail(true);
    try {
      const baseUrl = getBackendApiUrl();
      const res = await fetch(
        `${baseUrl}${API_ENDPOINTS.PARENT.CHILD_MONTHLY_REPORT_BY_ID(report.student_id, report.id)}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );
      if (res.ok) {
        const data = await res.json();
        if (data?.monthly_report) {
          setViewingReport({
            ...data.monthly_report,
            student: data.monthly_report.student || data.child || report.student,
          });
        }
        if (data?.month_metrics) {
          setViewingMetrics(data.month_metrics);
        }
      }
    } catch (err) {
      console.error("Failed to fetch parent monthly report detail:", err);
    } finally {
      setLoadingDetail(false);
    }
  };

  return (
    <div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: "0.9rem",
          flexWrap: "wrap",
          gap: "0.75rem",
        }}
      >
        <div>
          <h2 style={{ fontSize: "1.05rem", fontWeight: 800, color: "#0f172a", margin: 0 }}>
            Published Monthly Progress Reports
          </h2>
          <p style={{ fontSize: "0.8rem", color: "#64748b", margin: "0.15rem 0 0" }}>
            Admin-reviewed monthly summaries of your child&apos;s academic progress, goals, and attendance.
          </p>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "0.55rem", flexWrap: "wrap" }}>
          <input
            type="month"
            value={monthFilter}
            onChange={(e) => setMonthFilter(e.target.value)}
            style={{
              padding: "0.4rem 0.65rem",
              borderRadius: "8px",
              border: "1px solid #cbd5e1",
              fontSize: "0.78rem",
              fontWeight: 600,
              background: "#fff",
              color: "#334155",
            }}
          />
          <button
            type="button"
            onClick={() => fetchMonthlyReports(page)}
            disabled={loading}
            style={{
              background: "#ffffff",
              border: "1px solid #cbd5e1",
              color: "#334155",
              borderRadius: "8px",
              padding: "0.42rem 0.78rem",
              fontSize: "0.78rem",
              fontWeight: 600,
              cursor: loading ? "wait" : "pointer",
              display: "inline-flex",
              alignItems: "center",
              gap: "0.35rem",
            }}
          >
            <RefreshCw size={13} className={loading ? "spin" : ""} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {loading && reports.length === 0 ? (
        <div
          style={{
            background: "#fff",
            borderRadius: "14px",
            border: "1px solid #e2e8f0",
            padding: "2.25rem",
            textAlign: "center",
            color: "#64748b",
          }}
        >
          <RefreshCw size={20} className="spin" style={{ margin: "0 auto 0.5rem", display: "block", color: "#0d9488" }} />
          Loading monthly reports…
        </div>
      ) : reports.length === 0 ? (
        <div
          style={{
            background: "#fff",
            borderRadius: "14px",
            border: "1px solid #e2e8f0",
            padding: "2.25rem",
            textAlign: "center",
            color: "#64748b",
          }}
        >
          <CalendarClock size={28} color="#94a3b8" style={{ margin: "0 auto 0.5rem", display: "block" }} />
          <div style={{ fontWeight: 700, color: "#334155", marginBottom: "0.2rem" }}>
            No published monthly reports yet
          </div>
          <div style={{ fontSize: "0.82rem" }}>
            Monthly progress reports appear here once your child&apos;s tutor submits them and the Academic Team publishes them.
          </div>
        </div>
      ) : (
        <div style={{ display: "grid", gap: "0.85rem" }}>
          {reports.map((report) => {
            const childName =
              report.student?.student_name ||
              childrenList.find((c) => c.id === report.student_id)?.student_name ||
              "Student";
            return (
              <div
                key={report.id}
                style={{
                  background: "#fff",
                  borderRadius: "14px",
                  border: "1px solid #e2e8f0",
                  padding: "1.15rem 1.3rem",
                  boxShadow: "0 1px 3px rgba(15, 23, 42, 0.04)",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "0.75rem", flexWrap: "wrap" }}>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                      <span style={{ fontWeight: 800, color: "#0f172a", fontSize: "0.95rem" }}>
                        {report.report_month} • {report.subject}
                      </span>
                      <span style={{ fontSize: "0.7rem", fontWeight: 700, padding: "0.16rem 0.55rem", borderRadius: "999px", background: "#dcfce7", color: "#15803d" }}>
                        Published
                      </span>
                    </div>
                    <div style={{ fontSize: "0.78rem", color: "#64748b", marginTop: "0.2rem" }}>
                      Student: <strong>{childName}</strong> • Tutor: {report.tutor?.name || "Assigned Tutor"}
                    </div>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: "0.55rem" }}>
                    {report.overall_rating != null && (
                      <span style={{ background: "#fef3c7", color: "#92400e", padding: "0.25rem 0.6rem", borderRadius: "8px", fontSize: "0.76rem", fontWeight: 700, display: "inline-flex", alignItems: "center", gap: "0.25rem" }}>
                        <Star size={12} fill="#f59e0b" color="#f59e0b" /> {report.overall_rating}/5
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => openReportDetail(report)}
                      style={{
                        padding: "0.42rem 0.82rem",
                        borderRadius: "8px",
                        border: "1px solid #0d9488",
                        background: "#f0fdfa",
                        color: "#0f766e",
                        fontSize: "0.78rem",
                        fontWeight: 700,
                        cursor: "pointer",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.35rem",
                      }}
                    >
                      <Eye size={13} /> View Full Report
                    </button>
                  </div>
                </div>

                {report.overall_progress && (
                  <p style={{ fontSize: "0.84rem", color: "#334155", margin: "0.75rem 0 0", lineHeight: 1.5 }}>
                    {report.overall_progress}
                  </p>
                )}
              </div>
            );
          })}

          {lastPage > 1 && (
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: "0.4rem", fontSize: "0.8rem" }}>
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
      )}

      {viewingReport && (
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
          onClick={() => setViewingReport(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "#fff",
              borderRadius: "16px",
              width: "100%",
              maxWidth: "700px",
              maxHeight: "90vh",
              overflowY: "auto",
              boxShadow: "0 24px 55px rgba(15, 23, 42, 0.25)",
              border: "1px solid #e2e8f0",
            }}
          >
            <div
              style={{
                padding: "1.1rem 1.35rem",
                background: "linear-gradient(135deg, #0f766e, #0d9488)",
                color: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                position: "sticky",
                top: 0,
              }}
            >
              <div>
                <div style={{ fontSize: "1rem", fontWeight: 800 }}>
                  Monthly Progress Report — {viewingReport.report_month}
                </div>
                <div style={{ fontSize: "0.76rem", color: "#ccfbf1", marginTop: "0.18rem" }}>
                  {viewingReport.student?.student_name || "Student"} • {viewingReport.subject} • Tutor:{" "}
                  {viewingReport.tutor?.name || "Assigned Tutor"}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setViewingReport(null)}
                style={{
                  background: "rgba(255,255,255,0.16)",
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

            <div style={{ padding: "1.25rem 1.35rem", display: "flex", flexDirection: "column", gap: "0.9rem" }}>
              {loadingDetail && (
                <div style={{ fontSize: "0.78rem", color: "#64748b", display: "flex", alignItems: "center", gap: "0.4rem" }}>
                  <RefreshCw size={13} className="spin" /> Loading monthly session summary...
                </div>
              )}

              {viewingMetrics && (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "0.75rem" }}>
                  <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "10px", padding: "0.75rem" }}>
                    <div style={{ fontSize: "0.68rem", fontWeight: 700, color: "#64748b", textTransform: "uppercase" }}>Total Sessions</div>
                    <div style={{ fontSize: "1.25rem", fontWeight: 800, color: "#0f172a" }}>{viewingMetrics.total_sessions}</div>
                  </div>
                  <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: "10px", padding: "0.75rem" }}>
                    <div style={{ fontSize: "0.68rem", fontWeight: 700, color: "#15803d", textTransform: "uppercase" }}>Completed</div>
                    <div style={{ fontSize: "1.25rem", fontWeight: 800, color: "#166534" }}>{viewingMetrics.completed_sessions}</div>
                  </div>
                  <div style={{ background: "#eff6ff", border: "1px solid #bfdbfe", borderRadius: "10px", padding: "0.75rem" }}>
                    <div style={{ fontSize: "0.68rem", fontWeight: 700, color: "#1d4ed8", textTransform: "uppercase" }}>Lesson Reports</div>
                    <div style={{ fontSize: "1.25rem", fontWeight: 800, color: "#1e40af" }}>{viewingMetrics.lesson_reports_count}</div>
                  </div>
                </div>
              )}

              <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap", fontSize: "0.76rem" }}>
                {viewingReport.overall_rating != null && (
                  <span style={{ background: "#fef3c7", color: "#92400e", padding: "0.25rem 0.65rem", borderRadius: "8px", fontWeight: 700, display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
                    <Star size={12} fill="#f59e0b" color="#f59e0b" /> Rating: {viewingReport.overall_rating}/5
                  </span>
                )}
                {viewingReport.homework_completion && (
                  <span style={{ background: "#f1f5f9", color: "#334155", padding: "0.25rem 0.65rem", borderRadius: "8px", fontWeight: 700, textTransform: "capitalize" }}>
                    Homework: {viewingReport.homework_completion.replace(/_/g, " ")}
                  </span>
                )}
              </div>

              {[
                { label: "Overall Progress", value: viewingReport.overall_progress },
                { label: "Topics Covered", value: viewingReport.topics_covered },
                { label: "Strengths", value: viewingReport.strengths },
                { label: "Areas for Improvement", value: viewingReport.areas_for_improvement },
                { label: "Goals for Next Month", value: viewingReport.goals_for_next_month },
                { label: "Tutor Notes for Parents", value: viewingReport.notes_for_parents },
                { label: "Academic Team Notes", value: viewingReport.admin_notes },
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
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
