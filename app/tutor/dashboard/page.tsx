"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  LayoutDashboard,
  Calendar,
  Users,
  Video,
  LogOut,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Search,
  ChevronRight,
  Mail,
  Phone,
  RefreshCw,
  Clock,
  ExternalLink,
  Edit3,
  Filter,
  Check,
  CalendarDays,
  Menu,
  X,
  BookOpen,
  GraduationCap,
  Award,
  Sparkles,
  AlertCircle,
  ArrowRight,
  FileText,
  Star,
  Send,
  MessageSquare,
  Key,
  RotateCcw,
  CalendarClock,
  DollarSign,
  CreditCard,
  Paperclip,
  Download,
  Plus,
  UserCheck,
  Smile,
  Trash2,
  Camera,
  Upload,
  Eye,
  EyeOff,
} from "lucide-react";
import NotificationEnvelope from "@/components/NotificationEnvelope";
import { API_ENDPOINTS } from "@/app/constants/endpoints";
import { isDateInCurrentWeek } from "@/app/utils/lessonWindow";
import { clearAuthSession, getRoleDashboardPath, saveAuthSession } from "@/app/utils/auth";

/* ─── Types based on API responses ────────────────────────── */
type TutorProfile = {
  id: number;
  name: string;
  email: string;
  phone: string;
  qualification: string;
  subjects: string[];
  levels: string[];
  approval_status: "approved" | "pending" | "rejected" | string;
  profile_photo_url?: string | null;
  photo?: string | null;
};

type TutorStats = {
  total_students: number;
  upcoming_sessions_count: number;
  completed_sessions_count: number;
};

type StudentMini = {
  id: number;
  student_name: string;
  parent_name?: string;
  email?: string;
  phone?: string;
  level?: string;
};

type WeeklyTimetableSlot = {
  id: number;
  student_id: number;
  tutor_id: number;
  subject: string;
  day_of_week: string;
  start_time: string;
  end_time: string;
  meeting_link?: string;
  status: string;
  notes?: string;
  created_at?: string;
  updated_at?: string;
  student?: StudentMini;
};

type UpcomingSession = {
  id: number;
  student_id: number;
  tutor_id: number;
  lesson_schedule_id?: number;
  subject: string;
  date: string;
  start_time: string;
  end_time: string;
  meeting_link?: string;
  status: "scheduled" | "completed" | "cancelled" | "rescheduled" | string;
  notes?: string;
  created_at?: string;
  updated_at?: string;
  student?: StudentMini;
};

type AssignedStudent = {
  id: number;
  student_name: string;
  parent_name?: string;
  email: string;
  phone?: string;
  level?: string;
  subject?: string;
  pivot_notes?: string;
  timetable_slots?: WeeklyTimetableSlot[];
  total_completed_lessons?: number;
};

type SessionsPagination = {
  current_page: number;
  data: UpcomingSession[];
  from: number | null;
  last_page: number;
  per_page: number;
  to: number | null;
  total: number;
  links?: { url: string | null; label: string; page: number | null; active: boolean }[];
};

type LessonReport = {
  id: number;
  lesson_session_id?: number;
  student_id: number;
  tutor_id: number;
  subject: string;
  date: string;
  attendance_status: "present" | "absent" | "late" | string;
  topics_covered: string;
  student_engagement: number;
  homework_assigned?: string;
  strengths?: string;
  areas_for_improvement?: string;
  notes_for_parents?: string;
  status: "submitted" | "draft" | string;
  created_at?: string;
  updated_at?: string;
  student?: StudentMini;
  session?: {
    id: number;
    date: string;
    start_time: string;
    end_time: string;
    status: string;
    subject?: string;
  };
};

type ChangeRequest = {
  id: number;
  lesson_session_id: number;
  requested_by?: number;
  request_type: "reschedule" | "cancellation" | string;
  proposed_date?: string;
  proposed_start_time?: string;
  proposed_end_time?: string;
  reason: string;
  status: "pending" | "approved" | "rejected" | string;
  admin_notes?: string;
  created_at?: string;
  updated_at?: string;
  session?: {
    id: number;
    subject?: string;
    date?: string;
    start_time?: string;
    end_time?: string;
    student?: {
      id?: number;
      student_name?: string;
      parent_name?: string;
    };
  };
};

type TutorPayoutSession = {
  session_id: number;
  date: string;
  start_time: string;
  end_time: string;
  duration_hours: number;
  subject: string;
  student_name: string;
  status: string;
  attendance_status: string;
  report_submitted: boolean;
  earnings: number;
};

type TutorPayoutResponse = {
  month: string;
  hourly_rate: number;
  summary: {
    total_scheduled?: number;
    total_sessions?: number;
    completed_sessions: number;
    total_hours: number;
    total_earnings: number;
  };
  sessions: TutorPayoutSession[];
};

type NavTab = "overview" | "schedule" | "students" | "sessions" | "reports" | "monthly_reports" | "requests" | "payouts" | "homework" | "chat" | "profile";

type MonthlyReport = {
  id: number;
  student_id: number;
  tutor_id?: number;
  report_month: string;
  subject: string;
  overall_progress: string;
  topics_covered?: string | null;
  strengths?: string | null;
  areas_for_improvement?: string | null;
  homework_completion?: "excellent" | "good" | "satisfactory" | "needs_improvement" | string | null;
  overall_rating?: number | null;
  goals_for_next_month?: string | null;
  notes_for_parents?: string | null;
  admin_notes?: string | null;
  status: "draft" | "submitted" | "published" | string;
  submitted_at?: string | null;
  published_at?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
  student?: {
    id: number;
    student_name: string;
    parent_name?: string;
    level?: string;
  };
  publisher?: {
    id: number;
    name: string;
  } | null;
};

type MonthlyReportMetrics = {
  total_sessions: number;
  completed_sessions: number;
  lesson_reports_count: number;
};

type AssignmentSubmission = {
  id: number;
  assignment_id: number;
  student_id: number;
  content?: string;
  file_name?: string;
  file_url?: string;
  submitted_at: string;
  student?: { id: number; name?: string; student_name?: string };
};

type Assignment = {
  id: number;
  tutor_id?: number;
  student_id: number;
  lesson_session_id?: number;
  title: string;
  description: string;
  due_date: string;
  due_date_formatted?: string;
  is_overdue?: boolean;
  status: "assigned" | "submitted" | "graded" | "overdue" | string;
  max_points: number;
  grade?: number | null;
  feedback?: string | null;
  graded_at?: string | null;
  file_name?: string | null;
  file_url?: string | null;
  created_at?: string;
  student?: { id: number; name?: string; student_name?: string; email?: string } | null;
  tutor?: { id: number; name?: string } | null;
  latest_submission?: {
    id: number;
    submitted_by?: string;
    submitted_at?: string;
    file_name?: string | null;
    file_url?: string | null;
    content?: string;
  } | null;
  submissions?: AssignmentSubmission[];
};

type ChatContact = {
  user_id: number;
  student_id?: number;
  name: string;
  subject?: string;
  level?: string;
  has_existing_conversation: boolean;
  conversation_id: number | null;
};

type ChatParticipant = {
  id: number;
  name: string;
  email?: string;
  role: string;
};

type ChatConversation = {
  id: number;
  type: string;
  subject?: string;
  last_message_at?: string;
  unread_count: number;
  other_participants: ChatParticipant[];
  latest_message?: {
    id: number;
    sender_name: string;
    body?: string;
    has_attachment: boolean;
    created_at: string;
  } | null;
};

type ChatReaction = {
  emoji: string;
  count: number;
  users?: { id: number; name: string }[];
  user_ids?: number[];
  reacted_by_me?: boolean;
};

type ChatMessage = {
  id: number;
  conversation_id: number;
  body?: string;
  attachment_name?: string;
  attachment_url?: string;
  created_at: string;
  created_at_human?: string;
  edited_at?: string | null;
  is_deleted?: boolean;
  deleted_at?: string | null;
  sender: { id: number; name: string; role: string };
  reactions?: Record<string, number> | ChatReaction[] | { emoji: string; user_id: number }[];
  send_status?: "sending" | "sent" | "failed";
  retry_payload?: { body?: string; file?: File | null };
};

const isSuperAdminRole = (role?: string | null) => {
  const r = (role || "").toLowerCase().replace(/[\s_-]+/g, "");
  return r === "superadmin" || r.includes("superadmin") || r === "super";
};

const isSuperAdminPerson = (
  person?: { role?: string | null; name?: string | null; email?: string | null } | null
) => {
  if (!person) return false;
  if (isSuperAdminRole(person.role)) return true;
  const n = (person.name || "").trim().toLowerCase();
  if (
    n.includes("super admin") ||
    n.includes("superadmin") ||
    n.includes("super_admin") ||
    n.includes("master admin") ||
    n.includes("developer team")
  ) {
    return true;
  }
  const email = (person.email || "").trim().toLowerCase();
  return email === "saminhometutors@gmail.com" || email === "admin@samin.edu";
};

const isGenericAdminSupportLabel = (text?: string | null) => {
  const t = (text || "").trim().toLowerCase();
  return (
    t === "admin support" ||
    t === "samin admin support" ||
    t === "platform support" ||
    t === "platform & lesson support" ||
    t === "platform & account support" ||
    t === "direct line to samin admin support"
  );
};

const isRegularAdminRole = (role?: string | null) => {
  if (isSuperAdminRole(role)) return false;
  const r = (role || "").toLowerCase().trim();
  return r === "admin" || r === "administrator" || r === "staff" || r === "coordinator" || r === "support";
};

const isAnyAdminParticipant = (
  person?: { role?: string | null; name?: string | null; email?: string | null } | null
) => {
  if (!person) return false;
  return isRegularAdminRole(person.role) || isSuperAdminPerson(person);
};

const statusStyle: Record<string, { bg: string; color: string; border: string; label: string }> = {
  scheduled: { bg: "#eff6ff", color: "#1d4ed8", border: "#bfdbfe", label: "Scheduled" },
  completed: { bg: "#ecfdf5", color: "#065f46", border: "#a7f3d0", label: "Completed" },
  cancelled: { bg: "#fef2f2", color: "#991b1b", border: "#fecaca", label: "Cancelled" },
  rescheduled: { bg: "#fffbeb", color: "#b45309", border: "#fde68a", label: "Rescheduled" },
  active: { bg: "#ecfdf5", color: "#065f46", border: "#a7f3d0", label: "Active" },
  pending: { bg: "#fffbeb", color: "#b45309", border: "#fde68a", label: "Pending" },
  approved: { bg: "#ecfdf5", color: "#065f46", border: "#a7f3d0", label: "Approved" },
  rejected: { bg: "#fef2f2", color: "#991b1b", border: "#fecaca", label: "Rejected" },
  assigned: { bg: "#eff6ff", color: "#1d4ed8", border: "#bfdbfe", label: "Assigned" },
  submitted: { bg: "#fffbeb", color: "#b45309", border: "#fde68a", label: "Submitted" },
  graded: { bg: "#ecfdf5", color: "#065f46", border: "#a7f3d0", label: "Graded" },
  overdue: { bg: "#fef2f2", color: "#991b1b", border: "#fecaca", label: "Overdue" },
  draft: { bg: "#f1f5f9", color: "#475569", border: "#cbd5e1", label: "Draft" },
  published: { bg: "#ecfdf5", color: "#065f46", border: "#a7f3d0", label: "Published" },
};

export default function TutorDashboard() {
  const [checking, setChecking] = useState(true);
  const [isAuthed, setIsAuthed] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  // Navigation
  const [activeTab, setActiveTab] = useState<NavTab>("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Dashboard state (from GET /api/tutor/dashboard)
  const [tutorProfile, setTutorProfile] = useState<TutorProfile | null>(null);

  // Profile Photo state (POST/DELETE /api/tutor/profile-photo)
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [isDeletingPhoto, setIsDeletingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  // Change Password inline state
  const [cpCurrentPassword, setCpCurrentPassword] = useState("");
  const [cpNewPassword, setCpNewPassword] = useState("");
  const [cpConfirmPassword, setCpConfirmPassword] = useState("");
  const [cpShowCurrent, setCpShowCurrent] = useState(false);
  const [cpShowNew, setCpShowNew] = useState(false);
  const [cpShowConfirm, setCpShowConfirm] = useState(false);
  const [cpLoading, setCpLoading] = useState(false);
  const [cpError, setCpError] = useState<string | null>(null);
  const [cpSuccess, setCpSuccess] = useState(false);
  const [stats, setStats] = useState<TutorStats>({
    total_students: 0,
    upcoming_sessions_count: 0,
    completed_sessions_count: 0,
  });
  const [weeklyTimetable, setWeeklyTimetable] = useState<WeeklyTimetableSlot[]>([]);
  const [upcomingSessions, setUpcomingSessions] = useState<UpcomingSession[]>([]);

  // Students state (from GET /api/tutor/students)
  const [students, setStudents] = useState<AssignedStudent[]>([]);
  const [isLoadingStudents, setIsLoadingStudents] = useState(false);
  const [searchStudent, setSearchStudent] = useState("");

  // Sessions state (from GET /api/tutor/sessions)
  const [sessionsData, setSessionsData] = useState<SessionsPagination | null>(null);
  const [isLoadingSessions, setIsLoadingSessions] = useState(false);
  const [sessionFilterStatus, setSessionFilterStatus] = useState<string>("all");
  const [sessionFromDate, setSessionFromDate] = useState<string>("");
  const [sessionToDate, setSessionToDate] = useState<string>("");
  const [sessionStudentId, setSessionStudentId] = useState<string>("all");
  const [sessionPage, setSessionPage] = useState<number>(1);

  // Edit / Update Session modal state (PATCH /api/tutor/sessions/{id})
  const [editingSession, setEditingSession] = useState<UpcomingSession | null>(null);
  const [editStatus, setEditStatus] = useState<string>("scheduled");
  const [editMeetingLink, setEditMeetingLink] = useState<string>("");
  const [editNotes, setEditNotes] = useState<string>("");
  const [isUpdatingSession, setIsUpdatingSession] = useState(false);

  // Lesson Report Modal State (POST/GET /api/tutor/sessions/{sessionId}/report)
  const [reportModalSession, setReportModalSession] = useState<UpcomingSession | null>(null);
  const [reportForm, setReportForm] = useState({
    attendance_status: "present",
    topics_covered: "",
    student_engagement: 5,
    homework_assigned: "",
    strengths: "",
    areas_for_improvement: "",
    notes_for_parents: "",
    status: "submitted",
  });
  const [isSubmittingReport, setIsSubmittingReport] = useState(false);
  const [reportError, setReportError] = useState<string | null>(null);

  // Student Past Reports Modal (GET /api/tutor/students/{studentId}/reports)
  const [viewingStudentReports, setViewingStudentReports] = useState<{
    student: AssignedStudent | StudentMini;
    reports: LessonReport[];
    loading: boolean;
  } | null>(null);

  // View Single Report Modal
  const [selectedReportView, setSelectedReportView] = useState<LessonReport | null>(null);

  // Tutor Reports Tab List
  const [tutorReports, setTutorReports] = useState<LessonReport[]>([]);
  const [loadingTutorReports, setLoadingTutorReports] = useState(false);
  const [reportSearchQuery, setReportSearchQuery] = useState("");

  // Monthly Progress Reports State
  const [monthlyReports, setMonthlyReports] = useState<MonthlyReport[]>([]);
  const [loadingMonthlyReports, setLoadingMonthlyReports] = useState(false);
  const [monthlyReportsPage, setMonthlyReportsPage] = useState(1);
  const [monthlyReportsLastPage, setMonthlyReportsLastPage] = useState(1);
  const [monthlyReportsTotal, setMonthlyReportsTotal] = useState(0);
  const [monthlyFilterStudentId, setMonthlyFilterStudentId] = useState<string>("all");
  const [monthlyFilterMonth, setMonthlyFilterMonth] = useState<string>("");
  const [monthlyFilterStatus, setMonthlyFilterStatus] = useState<string>("all");
  const [showMonthlyReportModal, setShowMonthlyReportModal] = useState(false);
  const [editingMonthlyReport, setEditingMonthlyReport] = useState<MonthlyReport | null>(null);
  const [monthlyForm, setMonthlyForm] = useState({
    student_id: "",
    report_month: new Date().toISOString().slice(0, 7),
    subject: "",
    overall_progress: "",
    topics_covered: "",
    strengths: "",
    areas_for_improvement: "",
    homework_completion: "good",
    overall_rating: 5,
    goals_for_next_month: "",
    notes_for_parents: "",
  });
  const [isSubmittingMonthlyReport, setIsSubmittingMonthlyReport] = useState(false);
  const [monthlyReportError, setMonthlyReportError] = useState<string | null>(null);
  const [viewingMonthlyReport, setViewingMonthlyReport] = useState<{
    report: MonthlyReport;
    metrics: MonthlyReportMetrics | null;
    loading: boolean;
  } | null>(null);
  const [viewingStudentMonthlyReports, setViewingStudentMonthlyReports] = useState<{
    student: AssignedStudent | StudentMini;
    reports: MonthlyReport[];
    loading: boolean;
  } | null>(null);

  // Change Requests State (GET /api/tutor/change-requests & POST /api/tutor/sessions/{sessionId}/request-change)
  const [changeRequests, setChangeRequests] = useState<ChangeRequest[]>([]);
  const [loadingChangeRequests, setLoadingChangeRequests] = useState(false);
  const [changeRequestFilter, setChangeRequestFilter] = useState<"all" | "pending" | "approved" | "rejected">("all");
  const [changeRequestModalSession, setChangeRequestModalSession] = useState<UpcomingSession | null>(null);
  const [changeRequestForm, setChangeRequestForm] = useState({
    request_type: "reschedule" as "reschedule" | "cancellation",
    reason: "",
    proposed_date: "",
    proposed_start_time: "10:00",
    proposed_end_time: "11:00",
  });
  const [isSubmittingChangeRequest, setIsSubmittingChangeRequest] = useState(false);
  const [changeRequestError, setChangeRequestError] = useState<string | null>(null);

  // Payouts State (GET /api/tutor/payouts?month=YYYY-MM)
  const [payoutMonth, setPayoutMonth] = useState<string>(new Date().toISOString().slice(0, 7));
  const [payoutData, setPayoutData] = useState<TutorPayoutResponse | null>(null);
  const [loadingPayoutData, setLoadingPayoutData] = useState(false);

  // Homework / Assignments State
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loadingAssignments, setLoadingAssignments] = useState(false);
  const [assignmentFilter, setAssignmentFilter] = useState<string>("all");
  const [assignmentStudentFilter, setAssignmentStudentFilter] = useState<string>("all");
  const [assignmentSearch, setAssignmentSearch] = useState<string>("");
  const [showAssignmentModal, setShowAssignmentModal] = useState(false);
  const [assignmentForm, setAssignmentForm] = useState({
    student_id: "",
    lesson_session_id: "",
    title: "",
    description: "",
    due_date: "",
    max_points: "100",
  });
  const [assignmentFile, setAssignmentFile] = useState<File | null>(null);
  const [isSubmittingAssignment, setIsSubmittingAssignment] = useState(false);
  const [assignmentError, setAssignmentError] = useState<string | null>(null);
  const [gradeModalAssignment, setGradeModalAssignment] = useState<Assignment | null>(null);
  const [gradeForm, setGradeForm] = useState({ grade: "", feedback: "" });
  const [isGrading, setIsGrading] = useState(false);
  const [gradeError, setGradeError] = useState<string | null>(null);

  // Chat / Messaging State
  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [loadingConversations, setLoadingConversations] = useState(false);
  const [chatContacts, setChatContacts] = useState<ChatContact[]>([]);
  const [loadingChatContacts, setLoadingChatContacts] = useState(false);
  const [adminSupportContact, setAdminSupportContact] = useState<any | null>(null);
  const [resolvedAdminNameHint, setResolvedAdminNameHint] = useState<string | null>(null);
  const [activeConversation, setActiveConversation] = useState<ChatConversation | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [messageBody, setMessageBody] = useState("");
  const [messageFile, setMessageFile] = useState<File | null>(null);
  const [isSendingMessage, setIsSendingMessage] = useState(false);
  const [chatUnreadCount, setChatUnreadCount] = useState(0);
  const [editingMessageId, setEditingMessageId] = useState<number | null>(null);
  const [editingMessageText, setEditingMessageText] = useState("");
  const [isEditingMessage, setIsEditingMessage] = useState(false);
  const [activeReactionMessageId, setActiveReactionMessageId] = useState<number | null>(null);
  const [typingUsers, setTypingUsers] = useState<{ user_id: number; name: string }[]>([]);
  const [showNewConvModal, setShowNewConvModal] = useState(false);
  const [studentModalSearch, setStudentModalSearch] = useState("");
  const [launchingChatId, setLaunchingChatId] = useState<number | string | null>(null);
  const [newConvForm, setNewConvForm] = useState({ recipient_id: "", subject: "", initial_message: "" });
  const [newConvFile, setNewConvFile] = useState<File | null>(null);
  const [isStartingConv, setIsStartingConv] = useState(false);
  const [chatSearch, setChatSearch] = useState("");

  // Attendance tracking state: sessionId -> { joined: boolean, joinedAt?: string, leftAt?: string, duration?: number }
  const [sessionAttendance, setSessionAttendance] = useState<Record<number, { joined: boolean; joinedAt?: string; leftAt?: string; duration?: number }>>({});
  const [attendanceLoadingId, setAttendanceLoadingId] = useState<number | null>(null);

  // Join Meet & Class confirmation dialog: step 1 = select (test vs begin), step 2 = double-sure confirm begin
  const [meetModalSession, setMeetModalSession] = useState<{ id: number; meeting_link: string; subject?: string; student_name?: string } | null>(null);
  const [meetModalStep, setMeetModalStep] = useState<"choose" | "confirm">("choose");

  // Logout confirmation modal
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const getBackendApiUrl = () => {
    if (process.env.NEXT_PUBLIC_API_URL) {
      return process.env.NEXT_PUBLIC_API_URL.replace(/\/$/, "");
    }
    if (typeof window !== "undefined") {
      const hostname = window.location.hostname;
      if (hostname === "localhost" || hostname === "127.0.0.1") {
        return "http://localhost:8000";
      }
    }
    return "https://online-lesson-backend.onrender.com";
  };

  const getAuthHeaders = () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("samin_auth_token") : null;
    return {
      "Content-Type": "application/json",
      Accept: "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  };

  const getAuthHeadersNoContentType = () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("samin_auth_token") : null;
    return {
      Accept: "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  };

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  /* ── Open Report Modal for a Session (GET existing report if any) ── */
  const openReportModal = async (session: UpcomingSession) => {
    setReportModalSession(session);
    setReportError(null);
    setReportForm({
      attendance_status: "present",
      topics_covered: session.notes || "",
      student_engagement: 5,
      homework_assigned: "",
      strengths: "",
      areas_for_improvement: "",
      notes_for_parents: "",
      status: "submitted",
    });

    try {
      const baseUrl = getBackendApiUrl();
      const res = await fetch(`${baseUrl}${API_ENDPOINTS.TUTOR.SESSION_REPORT(session.id)}`, {
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.report) {
          setReportForm({
            attendance_status: data.report.attendance_status || "present",
            topics_covered: data.report.topics_covered || "",
            student_engagement: Number(data.report.student_engagement) || 5,
            homework_assigned: data.report.homework_assigned || "",
            strengths: data.report.strengths || "",
            areas_for_improvement: data.report.areas_for_improvement || "",
            notes_for_parents: data.report.notes_for_parents || "",
            status: data.report.status || "submitted",
          });
        }
      }
    } catch {
      // New report
    }
  };

  /* ── Submit Report: POST /api/tutor/sessions/{sessionId}/report ── */
  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportModalSession) return;

    if (!reportForm.topics_covered.trim()) {
      setReportError("Please enter the topics covered during the lesson.");
      return;
    }

    setIsSubmittingReport(true);
    setReportError(null);

    try {
      const baseUrl = getBackendApiUrl();
      const payload = {
        topics_covered: reportForm.topics_covered.trim(),
        attendance_status: reportForm.attendance_status,
        student_engagement: Number(reportForm.student_engagement) || 5,
        homework_assigned: reportForm.homework_assigned.trim() || undefined,
        strengths: reportForm.strengths.trim() || undefined,
        areas_for_improvement: reportForm.areas_for_improvement.trim() || undefined,
        notes_for_parents: reportForm.notes_for_parents.trim() || undefined,
        status: reportForm.status || "submitted",
      };

      const res = await fetch(`${baseUrl}${API_ENDPOINTS.TUTOR.SESSION_REPORT(reportModalSession.id)}`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        setReportError(data?.message || `Failed to submit report (HTTP ${res.status}).`);
        return;
      }

      showToast("Lesson report saved successfully!");
      setReportModalSession(null);

      // Refresh data
      fetchDashboardData();
      fetchSessions(sessionPage);
      if (activeTab === "reports") {
        fetchTutorReports();
      }
    } catch (err: any) {
      console.error("Submit report error:", err);
      setReportError(err?.message || "An unexpected error occurred while saving report.");
    } finally {
      setIsSubmittingReport(false);
    }
  };

  /* ── Open Student Reports Modal: GET /api/tutor/students/{studentId}/reports ── */
  const openStudentReportsModal = async (student: AssignedStudent | StudentMini) => {
    setViewingStudentReports({
      student,
      reports: [],
      loading: true,
    });

    try {
      const baseUrl = getBackendApiUrl();
      const res = await fetch(`${baseUrl}${API_ENDPOINTS.TUTOR.STUDENT_REPORTS(student.id)}`, {
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        setViewingStudentReports({
          student,
          reports: Array.isArray(data.reports) ? data.reports : [],
          loading: false,
        });
      } else {
        setViewingStudentReports((prev) => (prev ? { ...prev, loading: false } : null));
      }
    } catch (err) {
      console.error("Failed to fetch student reports:", err);
      setViewingStudentReports((prev) => (prev ? { ...prev, loading: false } : null));
    }
  };

  /* ── Fetch Tutor's Reports for Reports Tab ── */
  const fetchTutorReports = async () => {
    setLoadingTutorReports(true);
    try {
      const baseUrl = getBackendApiUrl();
      const reportPromises = students.map((st) =>
        fetch(`${baseUrl}${API_ENDPOINTS.TUTOR.STUDENT_REPORTS(st.id)}`, {
          headers: getAuthHeaders(),
        })
          .then((r) => (r.ok ? r.json() : { reports: [] }))
          .then((d) => (Array.isArray(d.reports) ? d.reports : []))
          .catch(() => [])
      );

      const studentReportArrays = await Promise.all(reportPromises);
      const allReports = studentReportArrays.flat();

      const uniqueMap = new Map<number, LessonReport>();
      allReports.forEach((rep: LessonReport) => {
        if (rep?.id) uniqueMap.set(rep.id, rep);
      });
      setTutorReports(Array.from(uniqueMap.values()).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    } catch (err) {
      console.error("Error gathering tutor reports:", err);
    } finally {
      setLoadingTutorReports(false);
    }
  };

  /* ── Monthly Progress Reports Handlers ── */
  const fetchMonthlyReports = async (opts?: {
    student_id?: string;
    report_month?: string;
    status?: string;
    page?: number;
  }) => {
    const token = typeof window !== "undefined" ? localStorage.getItem("samin_auth_token") : null;
    if (!token) return;

    setLoadingMonthlyReports(true);
    try {
      const baseUrl = getBackendApiUrl();
      const params = new URLSearchParams();
      const stId = opts?.student_id ?? monthlyFilterStudentId;
      const month = opts?.report_month ?? monthlyFilterMonth;
      const statusVal = opts?.status ?? monthlyFilterStatus;
      const pageVal = opts?.page ?? monthlyReportsPage;

      if (stId && stId !== "all") params.append("student_id", stId);
      if (month) params.append("report_month", month);
      if (statusVal && statusVal !== "all") params.append("status", statusVal);
      params.append("per_page", "20");
      params.append("page", String(pageVal));

      const res = await fetch(`${baseUrl}${API_ENDPOINTS.TUTOR.MONTHLY_REPORTS}?${params.toString()}`, {
        headers: getAuthHeaders(),
        cache: "no-store",
      });
      if (res.ok) {
        const data = await res.json();
        const mr = data?.monthly_reports;
        const list = Array.isArray(mr?.data)
          ? mr.data
          : Array.isArray(mr)
            ? mr
            : Array.isArray(data?.data)
              ? data.data
              : [];
        setMonthlyReports(list);
        setMonthlyReportsPage(Number(mr?.current_page || pageVal || 1));
        setMonthlyReportsLastPage(Number(mr?.last_page || 1));
        setMonthlyReportsTotal(Number(mr?.total ?? list.length));
      }
    } catch (err) {
      console.error("Error fetching monthly reports:", err);
    } finally {
      setLoadingMonthlyReports(false);
    }
  };

  const openStudentMonthlyReportsModal = async (student: AssignedStudent | StudentMini) => {
    setViewingStudentMonthlyReports({
      student,
      reports: [],
      loading: true,
    });

    try {
      const baseUrl = getBackendApiUrl();
      const res = await fetch(`${baseUrl}${API_ENDPOINTS.TUTOR.STUDENT_MONTHLY_REPORTS(student.id)}`, {
        headers: getAuthHeaders(),
        cache: "no-store",
      });
      if (res.ok) {
        const data = await res.json();
        const list = Array.isArray(data?.monthly_reports)
          ? data.monthly_reports
          : Array.isArray(data?.data)
            ? data.data
            : [];
        setViewingStudentMonthlyReports({
          student,
          reports: list,
          loading: false,
        });
      } else {
        setViewingStudentMonthlyReports((prev) => (prev ? { ...prev, loading: false } : null));
      }
    } catch (err) {
      console.error("Failed to fetch student monthly reports:", err);
      setViewingStudentMonthlyReports((prev) => (prev ? { ...prev, loading: false } : null));
    }
  };

  const openCreateMonthlyReportModal = (preselectedStudentId?: number | string, existingReport?: MonthlyReport) => {
    setMonthlyReportError(null);
    if (existingReport) {
      if (existingReport.status === "published") {
        showToast("Published monthly reports cannot be edited.");
        return;
      }
      setEditingMonthlyReport(existingReport);
      setMonthlyForm({
        student_id: String(existingReport.student_id),
        report_month: existingReport.report_month || new Date().toISOString().slice(0, 7),
        subject: existingReport.subject || "",
        overall_progress: existingReport.overall_progress || "",
        topics_covered: existingReport.topics_covered || "",
        strengths: existingReport.strengths || "",
        areas_for_improvement: existingReport.areas_for_improvement || "",
        homework_completion: existingReport.homework_completion || "good",
        overall_rating: Number(existingReport.overall_rating) || 5,
        goals_for_next_month: existingReport.goals_for_next_month || "",
        notes_for_parents: existingReport.notes_for_parents || "",
      });
    } else {
      setEditingMonthlyReport(null);
      const targetId = preselectedStudentId
        ? String(preselectedStudentId)
        : students.length > 0
          ? String(students[0].id)
          : "";
      const matchedStudent = students.find((s) => String(s.id) === targetId);
      const defaultSubject = matchedStudent?.subject || tutorProfile?.subjects?.[0] || "";
      setMonthlyForm({
        student_id: targetId,
        report_month: new Date().toISOString().slice(0, 7),
        subject: defaultSubject,
        overall_progress: "",
        topics_covered: "",
        strengths: "",
        areas_for_improvement: "",
        homework_completion: "good",
        overall_rating: 5,
        goals_for_next_month: "",
        notes_for_parents: "",
      });
    }
    setShowMonthlyReportModal(true);
  };

  const handleSubmitMonthlyReport = async (targetStatus: "draft" | "submitted") => {
    if (!monthlyForm.student_id) {
      setMonthlyReportError("Please select a student.");
      return;
    }
    if (!monthlyForm.report_month) {
      setMonthlyReportError("Please select a report month (YYYY-MM).");
      return;
    }
    if (!monthlyForm.subject.trim()) {
      setMonthlyReportError("Please enter the subject.");
      return;
    }
    if (!monthlyForm.overall_progress.trim()) {
      setMonthlyReportError("Please enter an overall progress summary.");
      return;
    }

    setMonthlyReportError(null);
    setIsSubmittingMonthlyReport(true);

    try {
      const baseUrl = getBackendApiUrl();
      const payload = {
        report_month: monthlyForm.report_month,
        subject: monthlyForm.subject.trim(),
        overall_progress: monthlyForm.overall_progress.trim(),
        topics_covered: monthlyForm.topics_covered.trim() || undefined,
        strengths: monthlyForm.strengths.trim() || undefined,
        areas_for_improvement: monthlyForm.areas_for_improvement.trim() || undefined,
        homework_completion: monthlyForm.homework_completion || undefined,
        overall_rating: Number(monthlyForm.overall_rating) || 5,
        goals_for_next_month: monthlyForm.goals_for_next_month.trim() || undefined,
        notes_for_parents: monthlyForm.notes_for_parents.trim() || undefined,
        status: targetStatus,
      };

      const res = await fetch(
        `${baseUrl}${API_ENDPOINTS.TUTOR.STUDENT_MONTHLY_REPORTS(monthlyForm.student_id)}`,
        {
          method: "POST",
          headers: getAuthHeaders(),
          body: JSON.stringify(payload),
        }
      );

      const data = await res.json().catch(() => null);
      if (!res.ok) {
        let msg = data?.message || `Failed to save monthly report (HTTP ${res.status}).`;
        if (data?.errors && typeof data.errors === "object") {
          const first = Object.values(data.errors).flat()[0];
          if (typeof first === "string" && first) msg = first;
        }
        setMonthlyReportError(msg);
        return;
      }

      showToast(
        data?.message ||
        (targetStatus === "submitted"
          ? "Monthly report submitted to admin for review."
          : "Monthly report saved as draft.")
      );
      setShowMonthlyReportModal(false);
      setEditingMonthlyReport(null);
      fetchMonthlyReports({ page: 1 });
      if (viewingStudentMonthlyReports && String(viewingStudentMonthlyReports.student.id) === String(monthlyForm.student_id)) {
        openStudentMonthlyReportsModal(viewingStudentMonthlyReports.student);
      }
    } catch (err: any) {
      setMonthlyReportError(err?.message || "Network error saving monthly report.");
    } finally {
      setIsSubmittingMonthlyReport(false);
    }
  };

  const openViewMonthlyReport = async (report: MonthlyReport) => {
    setViewingMonthlyReport({
      report,
      metrics: null,
      loading: true,
    });

    try {
      const baseUrl = getBackendApiUrl();
      const res = await fetch(`${baseUrl}${API_ENDPOINTS.TUTOR.MONTHLY_REPORT_BY_ID(report.id)}`, {
        headers: getAuthHeaders(),
        cache: "no-store",
      });
      if (res.ok) {
        const data = await res.json();
        const freshReport: MonthlyReport = data?.monthly_report || report;
        setViewingMonthlyReport({
          report: freshReport,
          metrics: data?.month_metrics || null,
          loading: false,
        });
        setMonthlyReports((prev) => prev.map((r) => (r.id === freshReport.id ? { ...r, ...freshReport } : r)));
        setViewingStudentMonthlyReports((prev) =>
          prev
            ? {
                ...prev,
                reports: prev.reports.map((r) => (r.id === freshReport.id ? { ...r, ...freshReport } : r)),
              }
            : null
        );
      } else {
        setViewingMonthlyReport((prev) => (prev ? { ...prev, loading: false } : null));
      }
    } catch {
      setViewingMonthlyReport((prev) => (prev ? { ...prev, loading: false } : null));
    }
  };

  // Auto-refresh monthly reports when tutor returns to the tab/window so admin publish/unpublish changes appear immediately
  useEffect(() => {
    if (!isAuthed || activeTab !== "monthly_reports") return;
    const handleFocusOrVisible = () => {
      if (document.visibilityState === "visible") {
        void fetchMonthlyReports({ page: monthlyReportsPage });
      }
    };
    window.addEventListener("focus", handleFocusOrVisible);
    document.addEventListener("visibilitychange", handleFocusOrVisible);
    return () => {
      window.removeEventListener("focus", handleFocusOrVisible);
      document.removeEventListener("visibilitychange", handleFocusOrVisible);
    };
  }, [isAuthed, activeTab, monthlyReportsPage]);

  /* ── Fetch Tutor Change Requests: GET /api/tutor/change-requests ── */
  const fetchChangeRequests = async () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("samin_auth_token") : null;
    if (!token) return;

    setLoadingChangeRequests(true);
    try {
      const baseUrl = getBackendApiUrl();
      const res = await fetch(`${baseUrl}${API_ENDPOINTS.TUTOR.CHANGE_REQUESTS}`, {
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        const list =
          data.change_requests?.data ||
          data.change_requests ||
          data.data ||
          (Array.isArray(data) ? data : []);
        setChangeRequests(Array.isArray(list) ? list : []);
      }
    } catch (err) {
      console.error("Error fetching change requests:", err);
    } finally {
      setLoadingChangeRequests(false);
    }
  };

  /* ── Open Change Request Modal for an Upcoming Session ── */
  const openChangeRequestModal = (session: UpcomingSession) => {
    setChangeRequestModalSession(session);
    setChangeRequestError(null);
    setChangeRequestForm({
      request_type: "reschedule",
      reason: "",
      proposed_date: session.date || "",
      proposed_start_time: session.start_time ? session.start_time.slice(0, 5) : "10:00",
      proposed_end_time: session.end_time ? session.end_time.slice(0, 5) : "11:00",
    });
  };

  /* ── Submit Change Request: POST /api/tutor/sessions/{sessionId}/request-change ── */
  const handleSubmitChangeRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!changeRequestModalSession) return;
    setChangeRequestError(null);

    if (!changeRequestForm.reason.trim()) {
      setChangeRequestError("Please specify a reason for this reschedule/cancellation request.");
      return;
    }

    if (changeRequestForm.request_type === "reschedule") {
      if (!changeRequestForm.proposed_date) {
        setChangeRequestError("Please select a proposed new date.");
        return;
      }
      if (!changeRequestForm.proposed_start_time) {
        setChangeRequestError("Please select a proposed start time.");
        return;
      }
    }

    setIsSubmittingChangeRequest(true);
    try {
      const baseUrl = getBackendApiUrl();
      const payload: any = {
        request_type: changeRequestForm.request_type,
        reason: changeRequestForm.reason.trim(),
      };

      if (changeRequestForm.request_type === "reschedule") {
        payload.proposed_date = changeRequestForm.proposed_date;
        payload.proposed_start_time = changeRequestForm.proposed_start_time;
        if (changeRequestForm.proposed_end_time) {
          payload.proposed_end_time = changeRequestForm.proposed_end_time;
        }
      }

      const res = await fetch(`${baseUrl}${API_ENDPOINTS.TUTOR.SESSION_REQUEST_CHANGE(changeRequestModalSession.id)}`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        throw new Error(data?.message || `Failed to submit request (HTTP ${res.status})`);
      }

      showToast(data?.message || "✅ Session change request submitted successfully and is awaiting admin review.");
      setChangeRequestModalSession(null);
      fetchChangeRequests();
      fetchDashboardData();
      fetchSessions(sessionPage);
    } catch (err: any) {
      console.error("Change request error:", err);
      setChangeRequestError(err.message || "Failed to submit change request.");
    } finally {
      setIsSubmittingChangeRequest(false);
    }
  };

  const getSessionPendingRequest = (sessionId: number) => {
    return changeRequests.find((cr) => cr.lesson_session_id === sessionId && cr.status === "pending");
  };

  /* ── Fetch Tutor Payouts: GET /api/tutor/payouts?month=YYYY-MM ── */
  const fetchTutorPayouts = async (month: string) => {
    const token = typeof window !== "undefined" ? localStorage.getItem("samin_auth_token") : null;
    if (!token) return;

    setLoadingPayoutData(true);
    try {
      const baseUrl = getBackendApiUrl();
      const res = await fetch(`${baseUrl}${API_ENDPOINTS.TUTOR.PAYOUTS}?month=${month}`, {
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        setPayoutData(data);
      } else {
        setPayoutData(null);
      }
    } catch (err) {
      console.error("Failed to fetch tutor payouts:", err);
      setPayoutData(null);
    } finally {
      setLoadingPayoutData(false);
    }
  };

  const resolveTutorPhotoUrl = (raw?: string | null, baseUrl = getBackendApiUrl()): string | null => {
    if (!raw || typeof raw !== "string") return null;
    const trimmed = raw.trim();
    if (!trimmed) return null;
    if (
      trimmed.startsWith("http://") ||
      trimmed.startsWith("https://") ||
      trimmed.startsWith("blob:") ||
      trimmed.startsWith("data:")
    ) {
      return trimmed;
    }
    const cleanBase = baseUrl.replace(/\/+$/, "");
    if (trimmed.startsWith("/storage/")) return `${cleanBase}${trimmed}`;
    const cleanPath = trimmed.replace(/^\/?(storage\/)?/, "");
    return `${cleanBase}/storage/${cleanPath}`;
  };

  /* ── 1. Fetch Dashboard: GET /api/tutor/dashboard ── */
  const fetchDashboardData = async () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("samin_auth_token") : null;
    if (!token) return;

    try {
      const baseUrl = getBackendApiUrl();
      const res = await fetch(`${baseUrl}${API_ENDPOINTS.TUTOR.DASHBOARD}`, {
        headers: getAuthHeaders(),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.tutor) {
          const rawBackendPhoto =
            data.tutor.tutor_profile?.profile_photo_url ||
            data.tutor.profile_photo_url ||
            data.tutor.profile_photo ||
            data.tutor.avatar ||
            data.tutor.photo_url ||
            data.tutor.photo ||
            data.profile_photo_url ||
            data.tutor_profile?.profile_photo_url ||
            data.tutor.tutor_profile?.profile_photo_path ||
            data.tutor.profile_photo_path ||
            null;
          const resolvedBackendPhoto = resolveTutorPhotoUrl(rawBackendPhoto, baseUrl);

          let storedPhoto: string | null = null;
          if (typeof window !== "undefined") {
            try {
              const rawUser = localStorage.getItem("samin_user");
              if (rawUser) {
                const u = JSON.parse(rawUser);
                storedPhoto = resolveTutorPhotoUrl(
                  u?.tutor_profile?.profile_photo_url ||
                    u?.profile_photo_url ||
                    u?.tutor_profile?.profile_photo_path ||
                    u?.profile_photo_path,
                  baseUrl
                );
              }
            } catch {
              // ignore storage parse error
            }
          }

          setTutorProfile((prev) => {
            const finalPhoto =
              resolvedBackendPhoto ||
              prev?.profile_photo_url ||
              storedPhoto ||
              null;

            if (typeof window !== "undefined" && finalPhoto) {
              try {
                const rawUser = localStorage.getItem("samin_user");
                if (rawUser) {
                  const u = JSON.parse(rawUser);
                  u.profile_photo_url = finalPhoto;
                  u.tutor_profile = { ...(u.tutor_profile || {}), profile_photo_url: finalPhoto };
                  localStorage.setItem("samin_user", JSON.stringify(u));
                }
              } catch {
                // ignore
              }
            }

            return {
              ...prev,
              ...data.tutor,
              profile_photo_url: finalPhoto,
            };
          });

          if (!resolvedBackendPhoto && data.tutor.id) {
            fetch(`${baseUrl}${API_ENDPOINTS.PUBLIC.TUTOR_BY_ID(data.tutor.id)}`, {
              headers: { Accept: "application/json" },
            })
              .then((r) => (r.ok ? r.json() : null))
              .then((pub) => {
                const pubRaw =
                  pub?.tutor?.profile_photo_url ||
                  pub?.profile_photo_url ||
                  pub?.data?.profile_photo_url ||
                  pub?.tutor?.tutor_profile?.profile_photo_url ||
                  null;
                const pubPhoto = resolveTutorPhotoUrl(pubRaw, baseUrl);
                if (pubPhoto) {
                  setTutorProfile((prev) =>
                    prev && !prev.profile_photo_url ? { ...prev, profile_photo_url: pubPhoto } : prev
                  );
                }
              })
              .catch(() => {});
          }
        }
        if (data.stats) setStats(data.stats);
        if (Array.isArray(data.weekly_timetable)) setWeeklyTimetable(data.weekly_timetable);
        if (Array.isArray(data.upcoming_sessions)) setUpcomingSessions(data.upcoming_sessions);
      } else if (res.status === 401) {
        console.warn("Unauthorized /api/tutor/dashboard");
        clearAuthSession();
        setIsAuthed(false);
        if (typeof window !== "undefined") {
          window.location.replace("/login");
        }
      }
    } catch (err) {
      console.error("Error fetching tutor dashboard:", err);
    }
  };

  /* ── 2. Fetch Schedule: GET /api/tutor/schedule ── */
  const fetchScheduleData = async () => {
    try {
      const baseUrl = getBackendApiUrl();
      const res = await fetch(`${baseUrl}${API_ENDPOINTS.TUTOR.SCHEDULE}`, {
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.weekly_timetable)) setWeeklyTimetable(data.weekly_timetable);
        if (Array.isArray(data.upcoming_sessions)) setUpcomingSessions(data.upcoming_sessions);
      }
    } catch (err) {
      console.error("Error fetching schedule:", err);
    }
  };

  /* ── 3. Fetch Students: GET /api/tutor/students ── */
  const fetchStudents = async () => {
    setIsLoadingStudents(true);
    try {
      const baseUrl = getBackendApiUrl();
      const res = await fetch(`${baseUrl}${API_ENDPOINTS.TUTOR.STUDENTS}`, {
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        const list = Array.isArray(data.students) ? data.students : [];
        setStudents(list);
      }
    } catch (err) {
      console.error("Error fetching students:", err);
    } finally {
      setIsLoadingStudents(false);
    }
  };

  /* ── 4. Fetch Sessions: GET /api/tutor/sessions with filters ── */
  const fetchSessions = async (page = 1) => {
    setIsLoadingSessions(true);
    try {
      const baseUrl = getBackendApiUrl();
      const params = new URLSearchParams();
      params.append("page", String(page));
      params.append("per_page", "20");

      if (sessionFilterStatus && sessionFilterStatus !== "all") {
        params.append("status", sessionFilterStatus);
      }
      if (sessionFromDate) {
        params.append("from_date", sessionFromDate);
      }
      if (sessionToDate) {
        params.append("to_date", sessionToDate);
      }
      if (sessionStudentId && sessionStudentId !== "all") {
        params.append("student_id", sessionStudentId);
      }

      const res = await fetch(`${baseUrl}${API_ENDPOINTS.TUTOR.SESSIONS}?${params.toString()}`, {
        headers: getAuthHeaders(),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.sessions) {
          setSessionsData(data.sessions);
          setSessionPage(data.sessions.current_page || page);
        }
      }
    } catch (err) {
      console.error("Error fetching tutor sessions:", err);
    } finally {
      setIsLoadingSessions(false);
    }
  };

  /* ── 5. Update Session: PATCH /api/tutor/sessions/{id} ── */
  const handleUpdateSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSession) return;
    setIsUpdatingSession(true);

    try {
      const baseUrl = getBackendApiUrl();
      const payload: { status?: string; meeting_link?: string; notes?: string } = {
        status: editStatus,
        meeting_link: editMeetingLink.trim(),
        notes: editNotes.trim(),
      };

      const res = await fetch(`${baseUrl}${API_ENDPOINTS.TUTOR.SESSION_BY_ID(editingSession.id)}`, {
        method: "PATCH",
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        throw new Error(data?.message || `Failed to update session (HTTP ${res.status})`);
      }

      showToast(data?.message || `✅ Session #${editingSession.id} updated successfully.`);

      // Update local state in upcomingSessions and sessionsData
      const updatedSession = data?.session || {
        ...editingSession,
        status: editStatus,
        meeting_link: editMeetingLink.trim(),
        notes: editNotes.trim(),
      };

      setUpcomingSessions((prev) =>
        prev.map((s) => (s.id === editingSession.id ? { ...s, ...updatedSession } : s))
      );

      if (sessionsData) {
        setSessionsData({
          ...sessionsData,
          data: sessionsData.data.map((s) => (s.id === editingSession.id ? { ...s, ...updatedSession } : s)),
        });
      }

      // Refresh stats and schedule in background
      fetchDashboardData();

      setEditingSession(null);
    } catch (err: any) {
      console.error("Update session error:", err);
      showToast(`⚠️ ${err.message || "Failed to update session."}`);
    } finally {
      setIsUpdatingSession(false);
    }
  };

  const quickMarkCompleted = async (session: UpcomingSession) => {
    try {
      const baseUrl = getBackendApiUrl();
      const res = await fetch(`${baseUrl}${API_ENDPOINTS.TUTOR.SESSION_BY_ID(session.id)}`, {
        method: "PATCH",
        headers: getAuthHeaders(),
        body: JSON.stringify({ status: "completed" }),
      });

      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(data?.message || `Failed to complete session (HTTP ${res.status})`);
      }

      showToast(`✅ Session #${session.id} marked as completed!`);
      setUpcomingSessions((prev) =>
        prev.map((s) => (s.id === session.id ? { ...s, status: "completed" } : s))
      );
      if (sessionsData) {
        setSessionsData({
          ...sessionsData,
          data: sessionsData.data.map((s) => (s.id === session.id ? { ...s, status: "completed" } : s)),
        });
      }
      fetchDashboardData();
    } catch (err: any) {
      console.error("Quick complete error:", err);
      showToast(`⚠️ ${err.message || "Failed to update status."}`);
    }
  };

  const openEditModal = (session: UpcomingSession) => {
    setEditingSession(session);
    setEditStatus(session.status || "scheduled");
    setEditMeetingLink(session.meeting_link || "");
    setEditNotes(session.notes || "");
  };

  /* ── Fetch Assignments (GET /api/assignments?status=...&student_id=...) ── */
  const fetchAssignments = async (status?: string, studentId?: string) => {
    setLoadingAssignments(true);
    try {
      const baseUrl = getBackendApiUrl();
      const currentStatus = status !== undefined ? status : assignmentFilter;
      const currentStudentId = studentId !== undefined ? studentId : assignmentStudentFilter;

      const params = new URLSearchParams();
      if (currentStatus && currentStatus !== "all") {
        params.append("status", currentStatus);
      }
      if (currentStudentId && currentStudentId !== "all") {
        params.append("student_id", currentStudentId);
      }

      const query = params.toString();
      const url = query ? `${baseUrl}${API_ENDPOINTS.ASSIGNMENTS.LIST}?${query}` : `${baseUrl}${API_ENDPOINTS.ASSIGNMENTS.LIST}`;
      const res = await fetch(url, { headers: getAuthHeaders() });
      if (res.ok) {
        const data = await res.json();
        let list: Assignment[] = [];
        if (Array.isArray(data)) {
          list = data;
        } else if (Array.isArray(data?.assignments?.data)) {
          list = data.assignments.data;
        } else if (Array.isArray(data?.assignments)) {
          list = data.assignments;
        } else if (Array.isArray(data?.data)) {
          list = data.data;
        }
        setAssignments(list);
      }
    } catch (err) {
      console.error("fetchAssignments error:", err);
    } finally {
      setLoadingAssignments(false);
    }
  };

  /* ── Create Assignment (POST /api/assignments) ── */
  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignmentForm.student_id || !assignmentForm.title.trim() || !assignmentForm.description.trim() || !assignmentForm.due_date) {
      setAssignmentError("Please complete all required fields (student, title, description, due date).");
      return;
    }
    setAssignmentError(null);
    setIsSubmittingAssignment(true);
    try {
      const baseUrl = getBackendApiUrl();
      const formData = new FormData();
      formData.append("student_id", assignmentForm.student_id);
      if (assignmentForm.lesson_session_id) {
        formData.append("lesson_session_id", assignmentForm.lesson_session_id);
      }
      formData.append("title", assignmentForm.title.trim());
      formData.append("description", assignmentForm.description.trim());
      formData.append("due_date", assignmentForm.due_date);
      formData.append("max_points", assignmentForm.max_points || "100");
      if (assignmentFile) {
        formData.append("attachment", assignmentFile);
      }

      const res = await fetch(`${baseUrl}${API_ENDPOINTS.ASSIGNMENTS.LIST}`, {
        method: "POST",
        headers: getAuthHeadersNoContentType(),
        body: formData,
      });
      const data = await res.json().catch(() => null);
      if (res.ok) {
        showToast(data?.message || "Homework assigned successfully!");
        setShowAssignmentModal(false);
        setAssignmentForm({ student_id: "", lesson_session_id: "", title: "", description: "", due_date: "", max_points: "100" });
        setAssignmentFile(null);
        fetchAssignments();
      } else {
        setAssignmentError(data?.message || "Failed to create assignment.");
      }
    } catch (err: any) {
      setAssignmentError(err?.message || "An unexpected error occurred.");
    } finally {
      setIsSubmittingAssignment(false);
    }
  };

  /* ── Grade Assignment (POST /api/assignments/{id}/grade) ── */
  const handleGradeAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!gradeModalAssignment) return;
    if (gradeForm.grade === "" || isNaN(Number(gradeForm.grade))) {
      setGradeError("Please enter a valid numeric grade.");
      return;
    }
    setGradeError(null);
    setIsGrading(true);
    try {
      const baseUrl = getBackendApiUrl();
      const res = await fetch(`${baseUrl}${API_ENDPOINTS.ASSIGNMENTS.GRADE(gradeModalAssignment.id)}`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          grade: Number(gradeForm.grade),
          feedback: gradeForm.feedback.trim() || undefined,
        }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok) {
        showToast(data?.message || "Assignment graded successfully!");
        setGradeModalAssignment(null);
        setGradeForm({ grade: "", feedback: "" });
        fetchAssignments();
      } else {
        setGradeError(data?.message || "Failed to submit grade.");
      }
    } catch (err: any) {
      setGradeError(err?.message || "An unexpected error occurred while grading.");
    } finally {
      setIsGrading(false);
    }
  };

  const pickValidAdminName = (...candidates: (string | null | undefined)[]): string | null => {
    const found = candidates.find(
      (n) =>
        typeof n === "string" &&
        n.trim().length > 0 &&
        n.trim().toLowerCase() !== "admin" &&
        !isGenericAdminSupportLabel(n) &&
        !isSuperAdminPerson({ name: n })
    );
    return found ? found.trim() : null;
  };

  /* ── Fetch Chat Conversations (GET /api/chat/conversations) ── */
  const fetchConversations = async () => {
    setLoadingConversations(true);
    try {
      const baseUrl = getBackendApiUrl();
      const res = await fetch(`${baseUrl}${API_ENDPOINTS.CHAT.CONVERSATIONS}`, { headers: getAuthHeaders() });
      if (res.ok) {
        const data = await res.json();
        const list = Array.isArray(data)
          ? data
          : Array.isArray(data?.conversations)
            ? data.conversations
            : Array.isArray(data?.data)
              ? data.data
              : [];
        setConversations(list);

        // Extract any regular admin name across conversations / participants / latest_message
        const participantCandidate = list
          .flatMap((c: any) => [...(c.other_participants || []), ...(c.participants || [])])
          .find((p: any) => isRegularAdminRole(p?.role) && !isSuperAdminPerson(p) && !isGenericAdminSupportLabel(p?.name));
        const latestMsgAdminName = list
          .filter((c: any) => isPureAdminConversation(c))
          .map((c: any) =>
            c.latest_message?.sender && !isSuperAdminPerson(c.latest_message.sender)
              ? c.latest_message.sender.name
              : c.latest_message?.sender_name
          )
          .find((n: any) => n && n !== tutorProfile?.name && !isSuperAdminPerson({ name: n }) && !isGenericAdminSupportLabel(n));

        const discovered = pickValidAdminName(participantCandidate?.name, latestMsgAdminName);
        if (discovered) {
          setResolvedAdminNameHint(discovered);
        } else {
          // Silently check admin conversation messages in case a regular admin replied earlier in thread history
          const adminConvs = list.filter((c: any) => isPureAdminConversation(c));
          for (const adminConv of adminConvs) {
            if (!adminConv?.id) continue;
            try {
              const msgRes = await fetch(`${baseUrl}${API_ENDPOINTS.CHAT.MESSAGES(adminConv.id)}`, {
                headers: getAuthHeaders(),
              });
              if (!msgRes.ok) continue;
              const msgData = await msgRes.json();
              const convParticipants = [
                ...(msgData?.conversation?.other_participants || []),
                ...(msgData?.conversation?.participants || []),
                ...(msgData?.participants || []),
              ];
              const convAdmin = convParticipants.find(
                (p: any) => isRegularAdminRole(p?.role) && !isSuperAdminPerson(p) && !isGenericAdminSupportLabel(p?.name)
              );
              const msgList = Array.isArray(msgData?.messages?.data)
                ? msgData.messages.data
                : Array.isArray(msgData?.messages)
                  ? msgData.messages
                  : Array.isArray(msgData?.data)
                    ? msgData.data
                    : Array.isArray(msgData)
                      ? msgData
                      : [];
              const msgAdmin = msgList.find(
                (m: any) =>
                  m?.sender &&
                  m.sender.id !== tutorProfile?.id &&
                  m.sender.role !== "tutor" &&
                  !isSuperAdminPerson(m.sender) &&
                  !isGenericAdminSupportLabel(m.sender.name) &&
                  (isRegularAdminRole(m.sender.role) || isPureAdminConversation(adminConv))
              );
              const hint = pickValidAdminName(convAdmin?.name, msgAdmin?.sender?.name);
              if (hint) {
                setResolvedAdminNameHint(hint);
                break;
              }
            } catch {
              // ignore silent probe failure
            }
          }
        }
      }
    } catch (err) {
      console.error("fetchConversations error:", err);
    } finally {
      setLoadingConversations(false);
    }
  };

  /* ── Fetch Chat Contacts for Tutor (GET /api/tutor/chat-contacts) ── */
  const fetchChatContacts = async () => {
    setLoadingChatContacts(true);
    try {
      const baseUrl = getBackendApiUrl();
      const res = await fetch(`${baseUrl}${API_ENDPOINTS.TUTOR.CHAT_CONTACTS}`, { headers: getAuthHeaders() });
      if (res.ok) {
        const data = await res.json();
        const list = Array.isArray(data?.contacts)
          ? data.contacts
          : Array.isArray(data)
            ? data
            : [];
        setChatContacts(list);
        if (data?.admin_support) {
          setAdminSupportContact(data.admin_support);
        }
        const adminsArr = Array.isArray(data?.admins) ? data.admins : [];
        const contactAdmin = list.find((c: any) => isRegularAdminRole(c?.role) && !isSuperAdminPerson(c));
        const arrayAdmin = adminsArr.find((a: any) => !isSuperAdminPerson(a) && !isGenericAdminSupportLabel(a?.name));
        const singleAdmin = data?.admin && !isSuperAdminPerson(data.admin) ? data.admin : data?.support_admin && !isSuperAdminPerson(data.support_admin) ? data.support_admin : null;
        const supportObj = data?.admin_support && !isSuperAdminPerson(data.admin_support) ? data.admin_support : null;
        const discovered = pickValidAdminName(
          arrayAdmin?.name,
          singleAdmin?.name,
          contactAdmin?.name,
          supportObj?.admin_name,
          supportObj?.display_name,
          supportObj?.user?.name,
          supportObj?.name
        );
        if (discovered) {
          setResolvedAdminNameHint(discovered);
        }
      }
    } catch (err) {
      console.error("fetchChatContacts error:", err);
    } finally {
      setLoadingChatContacts(false);
    }
  };

  /* ── Fetch Messages for active conversation (GET /api/chat/conversations/{id}/messages) ── */
  const fetchMessages = async (convId: number, silent: boolean = false) => {
    if (!silent) setLoadingMessages(true);
    try {
      const baseUrl = getBackendApiUrl();
      const res = await fetch(`${baseUrl}${API_ENDPOINTS.CHAT.MESSAGES(convId)}`, { headers: getAuthHeaders() });
      if (res.ok) {
        const data = await res.json();
        const list = Array.isArray(data)
          ? data
          : Array.isArray(data?.messages?.data)
            ? data.messages.data
            : Array.isArray(data?.messages)
              ? data.messages
              : Array.isArray(data?.data)
                ? data.data
                : [];
        setMessages((prev) => {
          const pendingOrFailed = prev.filter(
            (m) => m.conversation_id === convId && (m.send_status === "sending" || m.send_status === "failed")
          );
          return [...list, ...pendingOrFailed];
        });
        const convParticipants = [
          ...(data?.conversation?.other_participants || []),
          ...(data?.conversation?.participants || []),
          ...(data?.participants || []),
        ];
        const convAdmin = convParticipants.find(
          (p: any) => isRegularAdminRole(p?.role) && !isSuperAdminPerson(p) && !isGenericAdminSupportLabel(p?.name)
        );
        const msgAdmin = list.find(
          (m: any) =>
            m?.sender &&
            m.sender.id !== tutorProfile?.id &&
            m.sender.role !== "tutor" &&
            !isSuperAdminPerson(m.sender) &&
            !isGenericAdminSupportLabel(m.sender.name) &&
            isRegularAdminRole(m.sender.role)
        );
        const discovered = pickValidAdminName(convAdmin?.name, msgAdmin?.sender?.name);
        if (discovered) {
          setResolvedAdminNameHint(discovered);
        }
        // Mark as read
        fetch(`${baseUrl}${API_ENDPOINTS.CHAT.MARK_READ(convId)}`, {
          method: "PATCH",
          headers: getAuthHeaders(),
        }).then(() => fetchChatUnreadCount()).catch(() => { });
      }
    } catch (err) {
      console.error("fetchMessages error:", err);
    } finally {
      if (!silent) setLoadingMessages(false);
    }
  };

  /* ── Fetch Chat Unread Count (GET /api/chat/unread-count) ── */
  const fetchChatUnreadCount = async () => {
    try {
      const baseUrl = getBackendApiUrl();
      const res = await fetch(`${baseUrl}${API_ENDPOINTS.CHAT.UNREAD_COUNT}`, { headers: getAuthHeaders() });
      if (res.ok) {
        const data = await res.json();
        setChatUnreadCount(Number(data?.unread_count ?? data?.count ?? 0));
      }
    } catch (err) {
      console.error("fetchChatUnreadCount error:", err);
    }
  };

  /* ── Chat Actions: Edit, Delete, React, Typing ── */
  const handleEditMessage = async (messageId: number) => {
    if (!activeConversation || !editingMessageText.trim()) return;
    const newText = editingMessageText.trim();
    setIsEditingMessage(true);

    // Optimistically update message body in state immediately
    setMessages((prev) =>
      prev.map((m) => (m.id === messageId ? { ...m, body: newText, edited_at: new Date().toISOString() } : m))
    );
    setEditingMessageId(null);
    setEditingMessageText("");

    try {
      const baseUrl = getBackendApiUrl();
      const res = await fetch(`${baseUrl}${API_ENDPOINTS.CHAT.MESSAGE_BY_ID(activeConversation.id, messageId)}`, {
        method: "PATCH",
        headers: getAuthHeaders(),
        body: JSON.stringify({ body: newText }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok) {
        showToast("Message updated.");
        // Optimistic update already applied — no refetch needed; update sidebar
        fetchConversations();
      } else {
        showToast(data?.message || "Failed to update message.");
        fetchMessages(activeConversation.id, true);
      }
    } catch {
      showToast("Error updating message.");
      fetchMessages(activeConversation.id, true);
    } finally {
      setIsEditingMessage(false);
    }
  };

  const handleDeleteMessage = async (messageId: number) => {
    if (!activeConversation) return;
    if (!confirm("Are you sure you want to delete this message?")) return;

    // Optimistically mark message as deleted in state immediately
    setMessages((prev) =>
      prev.map((m) =>
        m.id === messageId
          ? {
            ...m,
            is_deleted: true,
            body: "This message was deleted.",
            attachment_name: undefined,
            attachment_url: undefined,
            deleted_at: new Date().toISOString(),
          }
          : m
      )
    );

    try {
      const baseUrl = getBackendApiUrl();
      const res = await fetch(`${baseUrl}${API_ENDPOINTS.CHAT.MESSAGE_BY_ID(activeConversation.id, messageId)}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });
      const data = await res.json().catch(() => null);
      if (res.ok) {
        showToast("Message deleted.");
        // Optimistic update already applied — no refetch needed; update sidebar
        fetchConversations();
      } else {
        showToast(data?.message || "Failed to delete message.");
        fetchMessages(activeConversation.id, true);
      }
    } catch {
      showToast("Error deleting message.");
      fetchMessages(activeConversation.id, true);
    }
  };

  const handleToggleReaction = async (messageId: number, emoji: string) => {
    if (!activeConversation) return;

    // Close emoji reaction picker immediately
    setActiveReactionMessageId(null);

    // Optimistically toggle emoji reaction in state immediately
    setMessages((prev) =>
      prev.map((m) => {
        if (m.id !== messageId) return m;
        const currentReactions: any[] = Array.isArray(m.reactions) ? [...m.reactions] : [];
        const existingIdx = currentReactions.findIndex((r) => r.emoji === emoji);

        if (existingIdx >= 0) {
          const existing = currentReactions[existingIdx];
          if (existing.reacted_by_me) {
            if (existing.count <= 1) {
              currentReactions.splice(existingIdx, 1);
            } else {
              currentReactions[existingIdx] = {
                ...existing,
                count: existing.count - 1,
                reacted_by_me: false,
              };
            }
          } else {
            currentReactions[existingIdx] = {
              ...existing,
              count: existing.count + 1,
              reacted_by_me: true,
            };
          }
        } else {
          currentReactions.push({
            emoji,
            count: 1,
            reacted_by_me: true,
          });
        }

        return { ...m, reactions: currentReactions };
      })
    );

    try {
      const baseUrl = getBackendApiUrl();
      const res = await fetch(`${baseUrl}${API_ENDPOINTS.CHAT.MESSAGE_REACT(activeConversation.id, messageId)}`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({ emoji }),
      });
      if (res.ok) {
        // Optimistic update already applied — no refetch needed
      } else {
        // Rollback on failure
        fetchMessages(activeConversation.id, true);
      }
    } catch (err) {
      console.error("handleToggleReaction error:", err);
      fetchMessages(activeConversation.id, true);
    }
  };

  const sendTypingSignal = async () => {
    if (!activeConversation) return;
    try {
      const baseUrl = getBackendApiUrl();
      await fetch(`${baseUrl}${API_ENDPOINTS.CHAT.TYPING(activeConversation.id)}`, {
        method: "POST",
        headers: getAuthHeaders(),
      });
    } catch { }
  };

  const pollTypingUsers = async (convId: number) => {
    try {
      const baseUrl = getBackendApiUrl();
      const res = await fetch(`${baseUrl}${API_ENDPOINTS.CHAT.TYPING(convId)}`, {
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        const typingList = Array.isArray(data?.typing) ? data.typing : [];
        setTypingUsers(typingList.filter((u: any) => u.user_id !== tutorProfile?.id));
      }
    } catch { }
  };

  const deliverMessage = async (
    convId: number,
    tempId: number,
    bodyText: string,
    fileToSend: File | null
  ) => {
    try {
      const baseUrl = getBackendApiUrl();
      const formData = new FormData();
      if (bodyText) {
        formData.append("body", bodyText);
      }
      if (fileToSend) {
        formData.append("attachment", fileToSend);
      }

      const res = await fetch(`${baseUrl}${API_ENDPOINTS.CHAT.MESSAGES(convId)}`, {
        method: "POST",
        headers: getAuthHeadersNoContentType(),
        body: formData,
      });
      if (res.ok) {
        const data = await res.json().catch(() => null);
        const saved = data?.message || data?.data;
        setMessages((prev) =>
          prev.map((m) =>
            m.id === tempId
              ? {
                ...(saved && typeof saved === "object" ? saved : m),
                id: saved?.id ?? m.id,
                send_status: "sent",
                retry_payload: undefined,
              }
              : m
          )
        );
        fetchMessages(convId, true);
        fetchConversations();
      } else {
        setMessages((prev) =>
          prev.map((m) => (m.id === tempId ? { ...m, send_status: "failed" } : m))
        );
      }
    } catch (err) {
      console.error("handleSendMessage error:", err);
      setMessages((prev) =>
        prev.map((m) => (m.id === tempId ? { ...m, send_status: "failed" } : m))
      );
    }
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeConversation) return;
    const bodyText = messageBody.trim();
    const fileToSend = messageFile;
    if (!bodyText && !fileToSend) return;

    const convId = activeConversation.id;
    const tempId = -Date.now() - Math.floor(Math.random() * 1000);
    const optimisticMsg: ChatMessage = {
      id: tempId,
      conversation_id: convId,
      body: bodyText,
      attachment_name: fileToSend?.name,
      attachment_url: fileToSend ? URL.createObjectURL(fileToSend) : undefined,
      created_at: new Date().toISOString(),
      created_at_human: "Just now",
      sender: {
        id: tutorProfile?.id || 0,
        name: tutorProfile?.name || "You",
        role: "tutor",
      },
      send_status: "sending",
      retry_payload: { body: bodyText, file: fileToSend },
    };

    setMessageBody("");
    setMessageFile(null);
    setMessages((prev) => [...prev, optimisticMsg]);
    void deliverMessage(convId, tempId, bodyText, fileToSend);
  };

  const handleRetryMessage = (msg: ChatMessage) => {
    const convId = msg.conversation_id || activeConversation?.id;
    if (!convId) return;
    const bodyText = msg.retry_payload?.body ?? msg.body ?? "";
    const fileToSend = msg.retry_payload?.file ?? null;
    setMessages((prev) =>
      prev.map((m) => (m.id === msg.id ? { ...m, send_status: "sending" } : m))
    );
    void deliverMessage(convId, msg.id, bodyText, fileToSend);
  };

  /* ── Resolve Regular Admin Contact & Clean Chat Names (Never Expose super_admin) ── */
  const isPureAdminConversation = (conv?: ChatConversation | null) => {
    if (!conv) return false;
    const typeLower = (conv.type || "").toLowerCase();
    if (typeLower === "tutor_admin" || typeLower === "admin_tutor" || typeLower === "support") {
      return true;
    }
    if (adminSupportContact?.conversation_id && conv.id === adminSupportContact.conversation_id) {
      return true;
    }
    const participants = conv.other_participants || [];
    return participants.length > 0 && participants.every((p) => isAnyAdminParticipant(p));
  };

  const getResolvedAdminEntry = () => {
    const adminConvs = conversations.filter((c) => isPureAdminConversation(c));
    const matchedAdminConv =
      adminConvs.find((c) =>
        [...(c.other_participants || []), ...((c as any).participants || [])].some(
          (p: any) => isRegularAdminRole(p?.role) && !isSuperAdminPerson(p) && !isGenericAdminSupportLabel(p?.name)
        )
      ) ||
      adminConvs.find((c) => Boolean(c.latest_message)) ||
      adminConvs[0];

    const adminInContacts = chatContacts.find(
      (c: any) => isRegularAdminRole(c.role) && !isSuperAdminPerson(c) && !isGenericAdminSupportLabel(c.name)
    );

    const adminParticipants = [
      ...(matchedAdminConv?.other_participants || []),
      ...((matchedAdminConv as any)?.participants || []),
    ].filter((p: any) => !isSuperAdminPerson(p) && !isGenericAdminSupportLabel(p?.name));

    const adminParticipant =
      adminParticipants.find((p: any) => isRegularAdminRole(p?.role)) ||
      (matchedAdminConv ? adminParticipants[0] : undefined);

    const anyConvAdminParticipant = conversations
      .flatMap((c: any) => [...(c.other_participants || []), ...(c.participants || [])])
      .find(
        (p: any) =>
          isRegularAdminRole(p?.role) &&
          !isSuperAdminPerson(p) &&
          !isGenericAdminSupportLabel(p?.name)
      );

    const senderNameFromMessages =
      activeConversation && isPureAdminConversation(activeConversation)
        ? messages.find(
          (m) =>
            m.sender?.id !== tutorProfile?.id &&
            m.sender?.role !== "tutor" &&
            isRegularAdminRole(m.sender?.role) &&
            !isSuperAdminPerson(m.sender) &&
            !isGenericAdminSupportLabel(m.sender?.name)
        )?.sender?.name
        : undefined;

    const latestAdminSenderName =
      matchedAdminConv?.latest_message?.sender_name &&
        matchedAdminConv.latest_message.sender_name !== tutorProfile?.name &&
        !isSuperAdminPerson({ name: matchedAdminConv.latest_message.sender_name }) &&
        !isGenericAdminSupportLabel(matchedAdminConv.latest_message.sender_name)
        ? matchedAdminConv.latest_message.sender_name
        : undefined;

    const supportContactCandidate =
      adminSupportContact &&
        !isSuperAdminPerson(adminSupportContact) &&
        !isGenericAdminSupportLabel(adminSupportContact.name)
        ? adminSupportContact.name
        : undefined;

    const resolvedName =
      pickValidAdminName(
        adminParticipant?.name,
        adminInContacts?.name,
        anyConvAdminParticipant?.name,
        supportContactCandidate,
        adminSupportContact?.admin_name,
        adminSupportContact?.display_name,
        adminSupportContact?.user?.name,
        senderNameFromMessages,
        latestAdminSenderName,
        resolvedAdminNameHint
      ) || "Admin";

    const safeSupportContact =
      adminSupportContact && !isSuperAdminPerson(adminSupportContact) ? adminSupportContact : null;

    const adminContact = safeSupportContact
      ? { ...safeSupportContact, user_id: safeSupportContact.user_id ?? "admin", student_id: safeSupportContact.student_id ?? "admin", name: resolvedName, role: "admin" }
      : adminInContacts
        ? { ...adminInContacts, name: resolvedName, role: "admin" }
        : {
          user_id: adminParticipant?.id ?? "admin",
          student_id: adminParticipant?.id ?? "admin",
          name: resolvedName,
          role: "admin",
          subject: "Administrator",
          has_existing_conversation: Boolean(matchedAdminConv),
          conversation_id: matchedAdminConv?.id || null,
        };

    return { adminContact, matchedAdminConv, resolvedName };
  };

  const getVisibleConversationParticipants = (conv?: ChatConversation | null) => {
    if (!conv) return [];
    return (conv.other_participants || []).filter((p) => !isSuperAdminPerson(p));
  };

  const resolveConversationDisplayName = (conv?: ChatConversation | null) => {
    if (!conv) return "Conversation";
    const { resolvedName } = getResolvedAdminEntry();
    if (isPureAdminConversation(conv)) {
      const nonSuperAdminParticipant = (conv.other_participants || []).find(
        (p) =>
          !isSuperAdminPerson(p) &&
          !isGenericAdminSupportLabel(p.name) &&
          isRegularAdminRole(p.role)
      );
      return nonSuperAdminParticipant?.name || resolvedName;
    }
    const visible = getVisibleConversationParticipants(conv);
    return visible[0]?.name || conv.subject || "Student";
  };

  const cleanConversationSubject = (subj?: string | null) => {
    if (!subj) return "Direct Message";
    if (isGenericAdminSupportLabel(subj) || isSuperAdminPerson({ name: subj })) {
      return "Direct Message";
    }
    return subj;
  };

  /* ── Launch Directly into Student Chat (POST /api/chat/conversations or switch active) ── */
  const handleLaunchStudentChat = async (contact: any) => {
    const isRecipientAdmin =
      isRegularAdminRole(contact.role) ||
      isSuperAdminPerson(contact) ||
      contact.user_id === "admin" ||
      contact.student_id === "admin" ||
      isGenericAdminSupportLabel(contact.name);

    const recipientId = isRecipientAdmin
      ? "admin"
      : (contact.user_id || contact.student_id);
    if (!recipientId) return;

    const { resolvedName } = getResolvedAdminEntry();
    const displayContactName = isRecipientAdmin ? resolvedName : contact.name;

    // 1. If an existing conversation is already known in the loaded conversations list
    const existingInList = conversations.find((c) => {
      if (contact.conversation_id && c.id === contact.conversation_id) return true;
      if (isRecipientAdmin) {
        return isPureAdminConversation(c);
      }
      return c.other_participants?.some((p) => p.id === contact.user_id || p.id === contact.student_id);
    });

    if (existingInList) {
      setShowNewConvModal(false);
      setActiveConversation(existingInList);
      fetchMessages(existingInList.id);
      showToast(`Chat opened with ${displayContactName}`);
      return;
    }

    if (contact.has_existing_conversation && contact.conversation_id) {
      setShowNewConvModal(false);
      const convObj: ChatConversation = {
        id: contact.conversation_id,
        type: isRecipientAdmin ? "tutor_admin" : "student_tutor",
        subject: cleanConversationSubject(contact.subject),
        unread_count: 0,
        other_participants: [{ id: isRecipientAdmin ? 1 : contact.user_id, name: displayContactName, role: isRecipientAdmin ? "admin" : "student" }],
      };
      setActiveConversation(convObj);
      fetchMessages(contact.conversation_id);
      fetchConversations();
      showToast(`Chat opened with ${displayContactName}`);
      return;
    }

    // 2. Otherwise create/retrieve the conversation directly via POST /api/chat/conversations
    setLaunchingChatId(recipientId);
    try {
      const baseUrl = getBackendApiUrl();
      const bodyPayload: any = {
        recipient_id: isRecipientAdmin ? "admin" : recipientId,
        subject: isRecipientAdmin ? "Direct Message" : (contact.subject || undefined),
      };
      if (isRecipientAdmin) {
        bodyPayload.recipient_role = "admin";
      }

      const res = await fetch(`${baseUrl}${API_ENDPOINTS.CHAT.CONVERSATIONS}`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify(bodyPayload),
      });
      const data = await res.json().catch(() => null);
      if (res.ok) {
        setShowNewConvModal(false);
        const convObj = data?.conversation || data?.data || data;
        await fetchConversations();
        fetchChatContacts();
        if (convObj?.id) {
          setActiveConversation(convObj);
          fetchMessages(convObj.id);
        }
        showToast(`Chat started with ${displayContactName}`);
      } else {
        showToast(data?.message || "Failed to start conversation.");
      }
    } catch (err: any) {
      showToast(err?.message || "Error starting conversation.");
    } finally {
      setLaunchingChatId(null);
    }
  };

  /* ── Upload Profile Photo: POST /api/tutor/profile-photo ── */
  const handleUploadPhoto = async (fileToUpload?: File) => {
    const file = fileToUpload || photoFile;
    if (!file) {
      setPhotoError("Please select an image file to upload.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setPhotoError("Image size must be less than 5MB.");
      return;
    }

    const validTypes = ["image/jpeg", "image/png", "image/jpg", "image/webp"];
    if (!validTypes.includes(file.type)) {
      setPhotoError("Invalid image format. Allowed formats: JPEG, PNG, JPG, WEBP.");
      return;
    }

    setIsUploadingPhoto(true);
    setPhotoError(null);

    try {
      const baseUrl = getBackendApiUrl();
      const formData = new FormData();
      formData.append("photo", file);

      const token = typeof window !== "undefined" ? localStorage.getItem("samin_auth_token") : null;
      const headers: Record<string, string> = {
        Authorization: `Bearer ${token || ""}`,
        Accept: "application/json",
      };

      const res = await fetch(`${baseUrl}${API_ENDPOINTS.TUTOR.PROFILE_PHOTO}`, {
        method: "POST",
        headers,
        body: formData,
      });

      const data = await res.json().catch(() => null);

      if (res.ok) {
        const rawUploaded =
          data?.profile_photo_url ||
          data?.tutor_profile?.profile_photo_url ||
          data?.tutor?.profile_photo_url ||
          data?.tutor?.tutor_profile?.profile_photo_url ||
          data?.photo_url ||
          data?.url ||
          data?.profile_photo_path ||
          data?.tutor_profile?.profile_photo_path ||
          null;
        const newPhotoUrl = resolveTutorPhotoUrl(rawUploaded, baseUrl) || photoPreview;
        setTutorProfile((prev) => (prev ? { ...prev, profile_photo_url: newPhotoUrl } : prev));

        if (typeof window !== "undefined") {
          const storedUser = localStorage.getItem("samin_user");
          if (storedUser) {
            try {
              const u = JSON.parse(storedUser);
              u.profile_photo_url = newPhotoUrl;
              u.tutor_profile = { ...(u.tutor_profile || {}), profile_photo_url: newPhotoUrl };
              localStorage.setItem("samin_user", JSON.stringify(u));
            } catch { }
          }
        }

        showToast(data?.message || "Profile photo updated successfully!");
        setPhotoFile(null);
        setPhotoPreview(null);
      } else {
        setPhotoError(data?.message || data?.errors?.photo?.[0] || "Failed to update profile photo.");
      }
    } catch (err: any) {
      setPhotoError(err?.message || "Network error uploading photo.");
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  /* ── Remove Profile Photo: DELETE /api/tutor/profile-photo ── */
  const handleDeletePhoto = async () => {
    if (!confirm("Are you sure you want to remove your profile photo?")) return;

    setIsDeletingPhoto(true);
    setPhotoError(null);

    try {
      const baseUrl = getBackendApiUrl();
      const res = await fetch(`${baseUrl}${API_ENDPOINTS.TUTOR.PROFILE_PHOTO}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });

      const data = await res.json().catch(() => null);

      if (res.ok) {
        setTutorProfile((prev) => (prev ? { ...prev, profile_photo_url: null } : prev));

        if (typeof window !== "undefined") {
          const storedUser = localStorage.getItem("samin_user");
          if (storedUser) {
            try {
              const u = JSON.parse(storedUser);
              u.profile_photo_url = null;
              if (u.tutor_profile) u.tutor_profile.profile_photo_url = null;
              localStorage.setItem("samin_user", JSON.stringify(u));
            } catch { }
          }
        }

        showToast(data?.message || "Profile photo removed successfully.");
        setPhotoFile(null);
        setPhotoPreview(null);
      } else {
        setPhotoError(data?.message || "Failed to remove profile photo.");
      }
    } catch (err: any) {
      setPhotoError(err?.message || "Network error removing photo.");
    } finally {
      setIsDeletingPhoto(false);
    }
  };

  /* ── Change Password Inline ── */
  const handleChangePasswordInline = async (e: React.FormEvent) => {
    e.preventDefault();
    setCpError(null);
    setCpSuccess(false);
    if (!cpCurrentPassword) { setCpError("Please enter your current password."); return; }
    if (!cpNewPassword || cpNewPassword.length < 8) { setCpError("New password must be at least 8 characters."); return; }
    if (cpNewPassword !== cpConfirmPassword) { setCpError("Passwords do not match."); return; }
    setCpLoading(true);
    try {
      const baseUrl = getBackendApiUrl();
      const res = await fetch(`${baseUrl}${API_ENDPOINTS.AUTH.CHANGE_PASSWORD}`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({ current_password: cpCurrentPassword, password: cpNewPassword, password_confirmation: cpConfirmPassword }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok) {
        setCpSuccess(true);
        setCpCurrentPassword("");
        setCpNewPassword("");
        setCpConfirmPassword("");
      } else {
        setCpError(data?.message || "Failed to update password.");
      }
    } catch (err: any) {
      setCpError(err?.message || "Network error.");
    } finally {
      setCpLoading(false);
    }
  };

  /* ── Start New Conversation (fallback) ── */
  const handleStartConversation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newConvForm.recipient_id) {
      showToast("Please choose a student to message.");
      return;
    }
    const chosenContact = chatContacts.find(
      (c) => String(c.user_id) === newConvForm.recipient_id || String(c.student_id) === newConvForm.recipient_id
    ) || { user_id: Number(newConvForm.recipient_id), name: "Student" };
    handleLaunchStudentChat(chosenContact);
  };

  /* ── Attendance Tracking (POST /api/sessions/{sessionId}/join & leave) ── */
  const handleJoinSession = async (sessionId: number, meetingLink?: string) => {
    setAttendanceLoadingId(sessionId);
    try {
      const baseUrl = getBackendApiUrl();
      const res = await fetch(`${baseUrl}${API_ENDPOINTS.SESSIONS.JOIN(sessionId)}`, {
        method: "POST",
        headers: getAuthHeaders(),
      });
      const data = await res.json().catch(() => null);
      if (res.ok) {
        const link = data?.meeting_link || meetingLink;
        setSessionAttendance((prev) => ({
          ...prev,
          [sessionId]: { joined: true, joinedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) },
        }));
        showToast("Attendance logged! You have checked in to this session.");
        if (link && typeof window !== "undefined") {
          window.open(link, "_blank", "noreferrer");
        }
      } else {
        showToast(data?.message || "Unable to join session.");
      }
    } catch (err: any) {
      showToast("Error marking session attendance.");
    } finally {
      setAttendanceLoadingId(null);
    }
  };

  const handleLeaveSession = async (sessionId: number) => {
    setAttendanceLoadingId(sessionId);
    try {
      const baseUrl = getBackendApiUrl();
      const res = await fetch(`${baseUrl}${API_ENDPOINTS.SESSIONS.LEAVE(sessionId)}`, {
        method: "POST",
        headers: getAuthHeaders(),
      });
      const data = await res.json().catch(() => null);
      if (res.ok) {
        const duration = data?.attendance?.duration_minutes;
        setSessionAttendance((prev) => ({
          ...prev,
          [sessionId]: { joined: false, leftAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), duration },
        }));
        showToast(`Checked out of session.${duration ? ` Duration: ${duration} mins.` : ""}`);
        fetchSessions(sessionPage);
      } else {
        showToast(data?.message || "Unable to record session checkout.");
      }
    } catch (err: any) {
      showToast("Error checking out of session.");
    } finally {
      setAttendanceLoadingId(null);
    }
  };

  /* ── Auth checking & initial load ── */
  useEffect(() => {
    const initTutorAuth = async () => {
      const mustChange = typeof window !== "undefined" ? localStorage.getItem("samin_must_change_password") : null;
      if (mustChange === "true") {
        window.location.replace("/change-password");
        return;
      }

      const token = typeof window !== "undefined" ? localStorage.getItem("samin_auth_token") : null;
      const storedUser = typeof window !== "undefined" ? localStorage.getItem("samin_user") : null;

      if (!token) {
        setIsAuthed(false);
        setInitialLoading(false);
        setChecking(false);
        if (typeof window !== "undefined") {
          window.location.replace("/login");
        }
        return;
      }

      let parsedUser: any = null;
      if (storedUser) {
        try {
          parsedUser = JSON.parse(storedUser);
        } catch {
          parsedUser = null;
        }
      }

      if (parsedUser?.role && parsedUser.role !== "tutor") {
        window.location.replace(getRoleDashboardPath(parsedUser.role));
        return;
      }

      const syncUserFromApi = async () => {
        try {
          const baseUrl = getBackendApiUrl();
          const res = await fetch(`${baseUrl}${API_ENDPOINTS.AUTH.USER}`, { headers: getAuthHeaders() });
          if (res.ok) {
            const freshUser = await res.json();
            const userObj = freshUser?.user || freshUser;
            const freshPhoto = resolveTutorPhotoUrl(
              userObj?.tutor_profile?.profile_photo_url ||
                userObj?.profile_photo_url ||
                userObj?.profile_photo ||
                userObj?.avatar ||
                userObj?.photo_url ||
                userObj?.tutor_profile?.profile_photo_path ||
                userObj?.profile_photo_path,
              baseUrl
            );
            if (userObj) {
              let existingPhoto: string | null = null;
              if (typeof window !== "undefined") {
                try {
                  const rawStored = localStorage.getItem("samin_user");
                  if (rawStored) {
                    const parsed = JSON.parse(rawStored);
                    existingPhoto = resolveTutorPhotoUrl(
                      parsed?.tutor_profile?.profile_photo_url || parsed?.profile_photo_url,
                      baseUrl
                    );
                  }
                } catch {
                  // ignore
                }
              }
              const effectivePhoto = freshPhoto || existingPhoto || null;
              saveAuthSession({
                user: effectivePhoto
                  ? {
                      ...userObj,
                      profile_photo_url: effectivePhoto,
                      tutor_profile: { ...(userObj.tutor_profile || {}), profile_photo_url: effectivePhoto },
                    }
                  : userObj,
                must_change_password: userObj?.must_change_password,
              });
              if (userObj?.must_change_password) {
                window.location.replace("/change-password");
                return;
              }
              if (userObj?.role && userObj.role !== "tutor") {
                window.location.replace(getRoleDashboardPath(userObj.role));
                return;
              }
              if (freshPhoto) {
                setTutorProfile((prev) =>
                  prev ? { ...prev, profile_photo_url: freshPhoto } : prev
                );
              }
            }
          } else if (res.status === 401) {
            clearAuthSession();
            setIsAuthed(false);
            setInitialLoading(false);
            setChecking(false);
            if (typeof window !== "undefined") {
              window.location.replace("/login");
            }
            return;
          }
        } catch {
          // continue cleanly
        }
      };

      // Verify /api/user if storedUser wasn't cached yet
      if (!parsedUser) {
        await syncUserFromApi();
        const refreshed = typeof window !== "undefined" ? localStorage.getItem("samin_user") : null;
        if (refreshed) {
          try {
            parsedUser = JSON.parse(refreshed);
          } catch {
            parsedUser = null;
          }
        }
      }

      setIsAuthed(true);
      if (parsedUser?.name) {
        setTutorProfile((prev) => ({
          id: parsedUser.id || 0,
          name: parsedUser.name,
          email: parsedUser.email,
          phone: parsedUser.phone || "",
          qualification: parsedUser.tutor_profile?.qualification || prev?.qualification || "Verified Tutor",
          subjects: Array.isArray(parsedUser.tutor_profile?.subjects) ? parsedUser.tutor_profile.subjects : prev?.subjects || ["General"],
          levels: Array.isArray(parsedUser.tutor_profile?.levels) ? parsedUser.tutor_profile.levels : prev?.levels || ["All Levels"],
          approval_status: parsedUser.tutor_profile?.approval_status || "approved",
          profile_photo_url:
            resolveTutorPhotoUrl(
              parsedUser.tutor_profile?.profile_photo_url ||
                parsedUser.profile_photo_url ||
                parsedUser.tutor_profile?.profile_photo_path ||
                parsedUser.profile_photo_path
            ) || prev?.profile_photo_url || null,
        }));
      }

      setChecking(false);

      Promise.all([
        syncUserFromApi(),
        fetchDashboardData(),
        fetchStudents(),
        fetchSessions(1),
        fetchChangeRequests(),
        fetchAssignments(),
        fetchChatUnreadCount(),
        fetchConversations(),
        fetchChatContacts(),
      ]).finally(() => {
        setInitialLoading(false);
      });
    };

    void initTutorAuth();
  }, []);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    const token = typeof window !== "undefined" ? localStorage.getItem("samin_auth_token") : null;
    const baseUrl = getBackendApiUrl();

    if (token) {
      try {
        await fetch(`${baseUrl}${API_ENDPOINTS.AUTH.LOGOUT}`, {
          method: "POST",
          headers: getAuthHeaders(),
        });
      } catch (err) {
        console.error("Logout error (/api/logout):", err);
      }
    }

    clearAuthSession();
    if (typeof window !== "undefined") {
      window.location.replace("/login");
    }
  };

  /* ── Filtered students for Students tab ── */
  const filteredStudents = students.filter((s) => {
    if (!searchStudent.trim()) return true;
    const q = searchStudent.toLowerCase();
    return (
      s.student_name.toLowerCase().includes(q) ||
      (s.parent_name && s.parent_name.toLowerCase().includes(q)) ||
      (s.email && s.email.toLowerCase().includes(q)) ||
      (s.subject && s.subject.toLowerCase().includes(q)) ||
      (s.level && s.level.toLowerCase().includes(q))
    );
  });

  /* ── Group weekly timetable by day ── */
  const daysOfWeek = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
  const groupedTimetable: Record<string, WeeklyTimetableSlot[]> = {};
  daysOfWeek.forEach((d) => (groupedTimetable[d] = []));
  weeklyTimetable.forEach((slot) => {
    const day = (slot.day_of_week || "").toLowerCase();
    if (groupedTimetable[day]) {
      groupedTimetable[day].push(slot);
    } else {
      groupedTimetable[day] = [slot];
    }
  });

  const isUpcomingActiveStatus = (status?: string) =>
    status === "scheduled" || status === "rescheduled";

  const getSessionTimestamp = (date?: string, time?: string) => {
    const normalizedTime = time ? (time.length === 5 ? `${time}:00` : time) : "00:00:00";
    const parsed = Date.parse(`${date || ""}T${normalizedTime}`);
    return Number.isNaN(parsed) ? Number.MAX_SAFE_INTEGER : parsed;
  };

  const sortedUpcomingSessions = [...upcomingSessions].sort((a, b) => {
    const diff = getSessionTimestamp(a.date, a.start_time) - getSessionTimestamp(b.date, b.start_time);
    if (diff !== 0) return diff;
    return `${a.date || ""} ${a.start_time || ""}`.localeCompare(`${b.date || ""} ${b.start_time || ""}`);
  });

  // Next upcoming session
  const nextSession = sortedUpcomingSessions.find((s) => isUpcomingActiveStatus(s.status));

  /* ── Redirect to unified /login if not authenticated ── */
  if (checking || !isAuthed) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#f8fafc", fontFamily: "'Inter',system-ui,sans-serif", color: "#475569", padding: "1.5rem" }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: "0.95rem", fontWeight: 700, marginBottom: "0.5rem" }}>
            {checking ? "Verifying session…" : "Redirecting to sign in…"}
          </div>
          {!checking && (
            <Link href="/login" style={{ color: "#0d9488", fontWeight: 700, fontSize: "0.86rem", textDecoration: "none" }}>
              Go to Login →
            </Link>
          )}
        </div>
      </div>
    );
  }

  /* ── Nav items for Tutor Portal (ONLY tutor features, NO admin features) ── */
  const pendingRequestsCount = changeRequests.filter((r) => r.status === "pending").length;
  const navTabs: { tab: NavTab; icon: React.ReactNode; label: string; badge?: number }[] = [
    { tab: "overview", icon: <LayoutDashboard size={18} />, label: "Overview" },
    { tab: "schedule", icon: <Calendar size={18} />, label: "My Schedule", badge: stats.upcoming_sessions_count || undefined },
    { tab: "students", icon: <Users size={18} />, label: "My Students", badge: stats.total_students || undefined },
    { tab: "sessions", icon: <CalendarDays size={18} />, label: "All Sessions" },
    { tab: "reports", icon: <FileText size={18} />, label: "Lesson Reports" },
    { tab: "monthly_reports", icon: <CalendarClock size={18} />, label: "Monthly Reports" },
    { tab: "requests", icon: <RotateCcw size={18} />, label: "Change Requests", badge: pendingRequestsCount || undefined },
    { tab: "payouts", icon: <Clock size={18} />, label: "Teaching Log & Hours" },
    { tab: "homework", icon: <BookOpen size={18} />, label: "Homework", badge: assignments.filter((a) => a.status === "submitted").length || undefined },
    { tab: "chat", icon: <MessageSquare size={18} />, label: "Messages", badge: chatUnreadCount || undefined },
    { tab: "profile", icon: <Award size={18} />, label: "My Profile" },
  ];

  return (
    <div style={{ display: "flex", minHeight: "100vh", fontFamily: "'Inter',system-ui,sans-serif", background: "#f8fafc" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
        *{box-sizing:border-box}
        .dash-card{background:#fff;border-radius:12px;box-shadow:0 1px 3px rgba(0,0,0,0.06),0 4px 12px rgba(0,0,0,0.03);border:1px solid #e2e8f0}
        .nav-btn{display:flex;align-items:center;gap:0.65rem;width:100%;padding:0.72rem 1rem;border-radius:8px;border:none;cursor:pointer;font-size:0.87rem;font-weight:600;transition:all 0.15s;text-align:left;background:none}
        .nav-btn:hover{background:rgba(32,178,164,0.1);color:#0d9488}
        .nav-btn.active{background:rgba(32,178,164,0.15);color:#0d9488}
        .action-btn{padding:0.42rem 0.9rem;border-radius:8px;font-size:0.8rem;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:0.35rem;transition:all 0.15s;text-decoration:none;border:none}
        .action-btn:hover{opacity:0.88;transform:translateY(-1px)}
        .search-box{display:flex;align-items:center;gap:0.5rem;background:#fff;border:1.5px solid #e2e8f0;border-radius:8px;padding:0.5rem 0.85rem}
        .search-box:focus-within{border-color:#20b2a4}
        .search-box input{border:none;outline:none;font-size:0.87rem;background:transparent;width:100%;font-family:inherit}
        .table-row:hover{background:#f8fafc}
        @keyframes fadeUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
        .page-enter{animation:fadeUp 0.25s ease}
        @keyframes spin{to{transform:rotate(360deg)}}
        .toast{position:fixed;bottom:1.5rem;right:1.5rem;background:#0f172a;color:#fff;padding:0.8rem 1.3rem;border-radius:10px;font-size:0.85rem;font-weight:600;z-index:9999;box-shadow:0 8px 24px rgba(0,0,0,0.2);animation:fadeUp 0.3s ease}
        @media(max-width:768px){
          .sidebar{position:fixed!important;left:0;top:0;z-index:200;height:100vh;transform:translateX(-100%);transition:transform 0.3s}
          .sidebar.open{transform:translateX(0)!important}
          .mob-menu{display:flex!important}
        }
      `}</style>

      {/* Toast Notification */}
      {toast && <div className="toast">{toast}</div>}

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div onClick={() => setSidebarOpen(false)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", zIndex: 199 }} />
      )}

      {/* ── Sidebar ── */}
      <aside
        className={`sidebar${sidebarOpen ? " open" : ""}`}
        style={{
          width: "245px",
          minWidth: "245px",
          background: "#fff",
          borderRight: "1px solid #e2e8f0",
          display: "flex",
          flexDirection: "column",
          padding: "1.25rem 0.95rem",
        }}
      >
        {/* Brand */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.5rem", padding: "0 0.15rem 1rem", borderBottom: "1px solid #f1f5f9" }}>
          <Link href="/" style={{ display: "flex", alignItems: "center", gap: "0.55rem", textDecoration: "none" }}>
            <div style={{ width: "2rem", height: "2rem", borderRadius: "50%", overflow: "hidden", border: "2px solid #20b2a4", flexShrink: 0 }}>
              <Image src="/images/samin_logo.jpeg" alt="Samin" width={32} height={32} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
            <div>
              <span style={{ fontWeight: 800, fontSize: "0.95rem", color: "#0f172a", display: "block", lineHeight: 1.2 }}>
                <span style={{ color: "#20b2a4" }}>Samin</span> Tutor
              </span>
              <span style={{ fontSize: "0.68rem", color: "#64748b", fontWeight: 600 }}>Tutor Portal</span>
            </div>
          </Link>
          <button onClick={() => setSidebarOpen(false)} style={{ display: "none", background: "none", border: "none", cursor: "pointer", color: "#64748b" }}>
            <X size={17} />
          </button>
        </div>

        {/* Navigation Tabs */}
        <nav style={{ flex: 1, display: "flex", flexDirection: "column", gap: "0.2rem" }}>
          {navTabs.map(({ tab, icon, label, badge }) => (
            <button
              key={tab}
              onClick={() => {
                setActiveTab(tab);
                setSidebarOpen(false);
                if (tab === "sessions") fetchSessions(1);
                if (tab === "students") fetchStudents();
                if (tab === "reports") fetchTutorReports();
                if (tab === "monthly_reports") fetchMonthlyReports({ page: 1 });
                if (tab === "requests") fetchChangeRequests();
                if (tab === "payouts") fetchTutorPayouts(payoutMonth);
                if (tab === "homework") fetchAssignments();
                if (tab === "chat") {
                  fetchConversations();
                  fetchChatContacts();
                  fetchChatUnreadCount();
                }
              }}
              className={`nav-btn${activeTab === tab ? " active" : ""}`}
              style={{ color: activeTab === tab ? "#0d9488" : "#4b5563" }}
            >
              {icon}
              <span style={{ flex: 1 }}>{label}</span>
              {badge !== undefined && badge > 0 && (
                <span style={{ background: "#e8f8f7", color: "#0d9488", fontSize: "0.7rem", fontWeight: 800, padding: "0.1rem 0.5rem", borderRadius: "10px" }}>
                  {badge}
                </span>
              )}
            </button>
          ))}
        </nav>

        {/* Bottom Profile card & Sign out */}
        <div style={{ borderTop: "1px solid #f1f5f9", paddingTop: "0.85rem", display: "flex", flexDirection: "column", gap: "0.35rem" }}>
          {tutorProfile && (
            <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "10px", padding: "0.75rem", marginBottom: "0.25rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
                {/* Avatar with Verified Badge Overlay */}
                <div
                  style={{
                    position: "relative",
                    width: "36px",
                    height: "36px",
                    borderRadius: "50%",
                    background: "linear-gradient(135deg,#20b2a4,#0d9488)",
                    color: "#fff",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: 800,
                    fontSize: "0.85rem",
                    flexShrink: 0,
                    boxShadow: "0 2px 6px rgba(13,148,136,0.25)",
                    overflow: "hidden",
                  }}
                >
                  {tutorProfile.profile_photo_url ? (
                    <img
                      src={tutorProfile.profile_photo_url}
                      alt={tutorProfile.name}
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                  ) : (
                    tutorProfile.name?.charAt(0) || "T"
                  )}
                  {tutorProfile.approval_status === "approved" && (
                    <div
                      style={{
                        position: "absolute",
                        bottom: "-1px",
                        right: "-1px",
                        background: "#10b981",
                        borderRadius: "50%",
                        width: "14px",
                        height: "14px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        border: "2px solid #fff",
                        color: "#fff",
                        boxShadow: "0 1px 3px rgba(0,0,0,0.15)",
                        zIndex: 2,
                      }}
                      title="Verified & Approved Tutor"
                    >
                      <Check size={9} strokeWidth={3} />
                    </div>
                  )}
                </div>

                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ fontSize: "0.82rem", fontWeight: 700, color: "#0f172a", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {tutorProfile.name}
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.3rem", marginTop: "0.1rem" }}>
                    <span
                      style={{
                        fontSize: "0.68rem",
                        fontWeight: 700,
                        color: tutorProfile.approval_status === "approved" ? "#059669" : "#b45309",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.2rem",
                      }}
                    >
                      {tutorProfile.approval_status === "approved" ? (
                        <>
                          <CheckCircle2 size={11} color="#059669" /> Verified Tutor
                        </>
                      ) : (
                        "Pending Approval"
                      )}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
          <button
            onClick={() => { setActiveTab("profile"); setSidebarOpen(false); }}
            style={{ display: "flex", alignItems: "center", gap: "0.6rem", width: "100%", padding: "0.6rem 0.85rem", borderRadius: "8px", border: "none", background: "none", color: "#4b5563", fontSize: "0.82rem", fontWeight: 600, cursor: "pointer", textAlign: "left" }}
          >
            <Key size={15} /> Change Password
          </button>
          <Link href="/" style={{ display: "flex", alignItems: "center", gap: "0.6rem", padding: "0.6rem 0.85rem", borderRadius: "8px", color: "#4b5563", textDecoration: "none", fontSize: "0.82rem", fontWeight: 600 }}>
            <BookOpen size={15} /> Public Website
          </Link>
          <button
            onClick={() => setShowLogoutConfirm(true)}
            style={{ display: "flex", alignItems: "center", gap: "0.6rem", width: "100%", padding: "0.6rem 0.85rem", borderRadius: "8px", border: "none", background: "none", color: "#ef4444", fontSize: "0.82rem", fontWeight: 600, cursor: "pointer", textAlign: "left" }}
          >
            <LogOut size={15} /> Sign Out
          </button>
        </div>
      </aside>

      {/* ── Main Panel ── */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        {/* Top Header */}
        <header style={{ background: "#fff", borderBottom: "1px solid #e2e8f0", padding: "0.85rem 1.5rem", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "1rem", flexShrink: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.85rem" }}>
            <button onClick={() => setSidebarOpen(true)} className="mob-menu" style={{ display: "none", background: "none", border: "1px solid #e2e8f0", borderRadius: "6px", padding: "0.45rem", cursor: "pointer", alignItems: "center" }}>
              <Menu size={18} color="#374151" />
            </button>
            <div>
              <h1 style={{ fontSize: "1.05rem", fontWeight: 800, color: "#0f172a", margin: 0 }}>
                {activeTab === "overview" && "Tutor Dashboard"}
                {activeTab === "schedule" && "Weekly Timetable & Schedule"}
                {activeTab === "students" && "My Assigned Students"}
                {activeTab === "sessions" && "Lesson Sessions"}
                {activeTab === "reports" && "Lesson Reports & Feedback"}
                {activeTab === "monthly_reports" && "Monthly Progress Reports"}
                {activeTab === "requests" && "Session Change Requests"}
                {activeTab === "payouts" && "Teaching Log & Hours"}
                {activeTab === "homework" && "Homework & Assignments"}
                {activeTab === "chat" && "In-App Student Messages"}
                {activeTab === "profile" && "Tutor Profile"}
              </h1>
              <p style={{ fontSize: "0.72rem", color: "#94a3b8", margin: 0 }}>
                {new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
              </p>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
            <button
              onClick={() => {
                fetchDashboardData();
                fetchStudents();
                fetchSessions(sessionPage);
                fetchChangeRequests();
                fetchAssignments();
                fetchChatUnreadCount();
              }}
              title="Sync latest sessions and timetable from server"
              style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem", padding: "0.4rem 0.75rem", borderRadius: "8px", border: "1px solid #e2e8f0", background: "#fff", color: "#475569", fontSize: "0.76rem", fontWeight: 600, cursor: "pointer" }}
            >
              <RefreshCw size={13} />
              <span>Refresh</span>
            </button>

            {/* Notifications Envelope */}
            <NotificationEnvelope
              onActionClick={(actionUrl, notification) => {
                const urlLower = (actionUrl || "").toLowerCase();
                const typeLower = (notification?.type || "").toLowerCase();

                if (urlLower.includes("payout") || typeLower.includes("payout")) {
                  setActiveTab("payouts");
                  fetchTutorPayouts(payoutMonth);
                } else if (urlLower.includes("session") || typeLower.includes("session")) {
                  setActiveTab("sessions");
                  fetchSessions(1);
                } else if (urlLower.includes("schedule") || urlLower.includes("timetable") || typeLower.includes("schedule")) {
                  setActiveTab("schedule");
                  fetchScheduleData();
                } else if (urlLower.includes("student") || typeLower.includes("student")) {
                  setActiveTab("students");
                  fetchStudents();
                } else if (urlLower.includes("report") || typeLower.includes("report")) {
                  setActiveTab("reports");
                  fetchTutorReports();
                } else if (urlLower.includes("change") || urlLower.includes("request") || typeLower.includes("change_request")) {
                  setActiveTab("requests");
                  fetchChangeRequests();
                } else if (urlLower.includes("assignment") || urlLower.includes("homework") || typeLower.includes("assignment")) {
                  setActiveTab("homework");
                  fetchAssignments();
                } else if (urlLower.includes("chat") || urlLower.includes("message") || typeLower.includes("message")) {
                  setActiveTab("chat");
                  fetchConversations();
                } else {
                  fetchDashboardData();
                }
              }}
            />
          </div>
        </header>

        {/* Content Area */}
        <main style={{ flex: 1, overflowY: "auto", padding: "1.5rem" }} className="page-enter">
          {initialLoading ? (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "55vh", gap: "1rem" }}>
              <div style={{ width: "36px", height: "36px", border: "3px solid #20b2a4", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.75s linear infinite" }} />
              <p style={{ fontSize: "0.85rem", color: "#64748b", fontWeight: 600 }}>Loading your tutor schedule & sessions…</p>
            </div>
          ) : (
            <>
              {/* ══════════════ OVERVIEW TAB ══════════════ */}
              {activeTab === "overview" && (
                <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
                  {/* Tutor Welcome Banner */}
                  <div
                    style={{
                      background: "linear-gradient(135deg, #0d9488 0%, #20b2a4 100%)",
                      borderRadius: "14px",
                      padding: "1.5rem 1.75rem",
                      color: "#fff",
                      boxShadow: "0 6px 20px rgba(13,148,136,0.2)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      flexWrap: "wrap",
                      gap: "1rem",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "1.25rem", flexWrap: "wrap" }}>
                      {/* Non-clickable Profile Photo Avatar */}
                      <div style={{ position: "relative", width: "68px", height: "68px", borderRadius: "50%", background: "rgba(255,255,255,0.25)", border: "3px solid rgba(255,255,255,0.8)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 12px rgba(0,0,0,0.15)", overflow: "hidden", flexShrink: 0 }}>
                        {tutorProfile?.profile_photo_url ? (
                          <img src={tutorProfile.profile_photo_url} alt={tutorProfile.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                        ) : (
                          <span style={{ fontSize: "1.6rem", fontWeight: 800 }}>{tutorProfile?.name?.charAt(0) || "T"}</span>
                        )}
                      </div>

                      <div>
                        <div style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", background: "rgba(255,255,255,0.2)", padding: "0.2rem 0.65rem", borderRadius: "20px", fontSize: "0.72rem", fontWeight: 700, marginBottom: "0.4rem" }}>
                          <Sparkles size={12} /> Samin Verified Educator
                        </div>
                        <h2 style={{ fontSize: "1.45rem", fontWeight: 800, margin: "0 0 0.25rem", letterSpacing: "-0.02em" }}>
                          Welcome back, {tutorProfile?.name || "Tutor"}!
                        </h2>
                        <p style={{ fontSize: "0.84rem", opacity: 0.92, margin: "0 0 0.4rem 0", maxWidth: "580px" }}>
                          {tutorProfile?.qualification ? `${tutorProfile.qualification} • ` : ""}
                          Teaching: {tutorProfile?.subjects?.join(", ") || "General Tutoring"} ({tutorProfile?.levels?.join(", ") || "All Levels"})
                        </p>
                      </div>
                    </div>

                    <div style={{ display: "flex", gap: "0.6rem" }}>
                      <button
                        onClick={() => setActiveTab("schedule")}
                        style={{ padding: "0.6rem 1.1rem", borderRadius: "8px", background: "#fff", color: "#0d9488", fontWeight: 700, fontSize: "0.84rem", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: "0.4rem" }}
                      >
                        <Calendar size={15} /> View Schedule
                      </button>
                      <button
                        onClick={() => setActiveTab("students")}
                        style={{ padding: "0.6rem 1.1rem", borderRadius: "8px", background: "rgba(255,255,255,0.2)", color: "#fff", fontWeight: 700, fontSize: "0.84rem", border: "1px solid rgba(255,255,255,0.4)", cursor: "pointer", display: "flex", alignItems: "center", gap: "0.4rem" }}
                      >
                        <Users size={15} /> My Students ({stats.total_students})
                      </button>
                    </div>
                  </div>

                  {/* Tutor Stats Row */}
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "1.1rem" }}>
                    {[
                      { icon: <Users size={24} color="#20b2a4" />, label: "Assigned Students", value: stats.total_students, bg: "#f0fdf9", border: "#99f6e4" },
                      { icon: <CalendarDays size={24} color="#3b82f6" />, label: "Upcoming Sessions", value: stats.upcoming_sessions_count, bg: "#eff6ff", border: "#bfdbfe" },
                      { icon: <CheckCircle2 size={24} color="#10b981" />, label: "Completed Lessons", value: stats.completed_sessions_count, bg: "#ecfdf5", border: "#a7f3d0" },
                    ].map(({ icon, label, value, bg, border }) => (
                      <div key={label} className="dash-card" style={{ padding: "1.2rem 1.4rem", display: "flex", alignItems: "center", gap: "1.1rem", border: `1.5px solid ${border}`, background: bg }}>
                        <div style={{ width: "3.2rem", height: "3.2rem", borderRadius: "12px", background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }}>
                          {icon}
                        </div>
                        <div>
                          <div style={{ fontSize: "1.7rem", fontWeight: 800, color: "#0f172a", lineHeight: 1 }}>{value}</div>
                          <div style={{ fontSize: "0.78rem", color: "#64748b", fontWeight: 600, marginTop: "0.2rem" }}>{label}</div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Next Up Session Card (Spotlight) */}
                  {nextSession && (
                    <div className="dash-card" style={{ padding: "1.4rem 1.6rem", borderLeft: "4px solid #20b2a4" }}>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.8rem", marginBottom: "0.75rem" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                          <span style={{ background: "#e8f8f7", color: "#0d9488", padding: "0.25rem 0.65rem", borderRadius: "20px", fontSize: "0.75rem", fontWeight: 800, display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
                            <Clock size={13} /> Next Upcoming Lesson
                          </span>
                          <span style={{ fontSize: "0.85rem", color: "#64748b", fontWeight: 600 }}>
                            {new Date(nextSession.date).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" })} • {nextSession.start_time?.slice(0, 5)} - {nextSession.end_time?.slice(0, 5)}
                          </span>
                        </div>
                        <span style={{ fontSize: "0.72rem", fontWeight: 800, padding: "0.2rem 0.6rem", borderRadius: "20px", ...statusStyle[nextSession.status] }}>
                          {nextSession.status}
                        </span>
                      </div>

                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "1rem" }}>
                        <div>
                          <div style={{ fontSize: "1.1rem", fontWeight: 800, color: "#0f172a" }}>
                            {nextSession.student?.student_name || "Assigned Student"} — {nextSession.subject}
                          </div>
                          <div style={{ fontSize: "0.8rem", color: "#64748b", marginTop: "0.15rem" }}>
                            Parent: {nextSession.student?.parent_name || "—"} {nextSession.student?.phone ? `• Phone: ${nextSession.student.phone}` : ""} {nextSession.student?.level ? `• Level: ${nextSession.student.level}` : ""}
                          </div>
                          {nextSession.notes && (
                            <div style={{ fontSize: "0.78rem", color: "#475569", background: "#f8fafc", padding: "0.45rem 0.75rem", borderRadius: "6px", marginTop: "0.5rem", borderLeft: "3px solid #cbd5e1" }}>
                              📌 <strong>Notes:</strong> {nextSession.notes}
                            </div>
                          )}
                        </div>

                        <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap", alignItems: "center" }}>
                          {sessionAttendance[nextSession.id]?.joined ? (
                            <div style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem" }}>
                              {nextSession.meeting_link && (
                                <a
                                  href={nextSession.meeting_link}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="action-btn"
                                  style={{ background: "#20b2a4", color: "#fff", padding: "0.55rem 1rem", fontSize: "0.82rem" }}
                                  title="Re-open Google Meet room"
                                >
                                  <Video size={15} /> Open Meet
                                </a>
                              )}
                              <span style={{ fontSize: "0.76rem", fontWeight: 700, padding: "0.3rem 0.65rem", borderRadius: "14px", background: "#ecfdf5", color: "#065f46", border: "1px solid #a7f3d0", display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
                                <CheckCircle2 size={13} color="#059669" /> In Session ({sessionAttendance[nextSession.id].joinedAt})
                              </span>
                              <button
                                onClick={() => handleLeaveSession(nextSession.id)}
                                disabled={attendanceLoadingId === nextSession.id}
                                className="action-btn"
                                style={{ background: "#dc2626", color: "#fff", padding: "0.45rem 0.85rem", fontSize: "0.78rem" }}
                                title="Check out of session and record duration"
                              >
                                <LogOut size={13} /> Leave
                              </button>
                            </div>
                          ) : nextSession.meeting_link ? (
                            (() => {
                              const canJoinThisWeek = isDateInCurrentWeek(nextSession.date);
                              return (
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (!canJoinThisWeek) return;
                                    setMeetModalSession({
                                      id: nextSession.id,
                                      meeting_link: nextSession.meeting_link!,
                                      subject: nextSession.subject,
                                      student_name: nextSession.student?.student_name,
                                    });
                                    setMeetModalStep("choose");
                                  }}
                                  disabled={!canJoinThisWeek || attendanceLoadingId === nextSession.id || nextSession.status === "completed"}
                                  className="action-btn"
                                  style={{
                                    background: canJoinThisWeek ? "#20b2a4" : "#e2e8f0",
                                    color: canJoinThisWeek ? "#fff" : "#94a3b8",
                                    border: canJoinThisWeek ? "none" : "1.5px solid #cbd5e1",
                                    padding: "0.55rem 1.1rem",
                                    fontSize: "0.84rem",
                                    cursor: canJoinThisWeek ? "pointer" : "not-allowed",
                                    opacity: canJoinThisWeek ? 1 : 0.75,
                                  }}
                                  title={canJoinThisWeek ? "Join Google Meet (Test room or begin class)" : "Available during the week of the lesson"}
                                >
                                  <Video size={16} /> {canJoinThisWeek ? "Join Lesson Room" : "Join Available Week of Lesson"}
                                </button>
                              );
                            })()
                          ) : null}
                          <button
                            onClick={() => openEditModal(nextSession)}
                            className="action-btn"
                            style={{ background: "#fff", color: "#0f172a", border: "1.5px solid #cbd5e1", padding: "0.55rem 1rem" }}
                          >
                            <Edit3 size={15} /> Update Link / Notes
                          </button>
                          {(() => {
                            const hasStarted = Boolean(sessionAttendance[nextSession.id]?.joined || nextSession.status === "completed");
                            return (
                              <button
                                type="button"
                                onClick={() => {
                                  if (!hasStarted) return;
                                  quickMarkCompleted(nextSession);
                                }}
                                disabled={!hasStarted}
                                className="action-btn"
                                style={{
                                  background: hasStarted ? "#ecfdf5" : "#f1f5f9",
                                  color: hasStarted ? "#065f46" : "#94a3b8",
                                  border: hasStarted ? "1.5px solid #a7f3d0" : "1.5px solid #e2e8f0",
                                  padding: "0.55rem 1rem",
                                  cursor: hasStarted ? "pointer" : "not-allowed",
                                  opacity: hasStarted ? 1 : 0.75,
                                }}
                                title={hasStarted ? "Mark as completed" : "Available once you start or complete class"}
                              >
                                <Check size={15} /> Mark Completed
                              </button>
                            );
                          })()}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Upcoming Sessions List */}
                  <div className="dash-card" style={{ padding: "1.4rem 1.6rem" }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.1rem" }}>
                      <div>
                        <h3 style={{ fontSize: "0.95rem", fontWeight: 800, color: "#0f172a", margin: 0 }}>Upcoming Dated Sessions</h3>
                        <p style={{ fontSize: "0.75rem", color: "#64748b", margin: "0.15rem 0 0" }}>Chronological list of next scheduled lessons</p>
                      </div>
                      <button
                        onClick={() => setActiveTab("sessions")}
                        style={{ background: "none", border: "none", color: "#20b2a4", fontWeight: 700, fontSize: "0.82rem", cursor: "pointer", display: "flex", alignItems: "center", gap: "0.2rem" }}
                      >
                        View all sessions <ChevronRight size={14} />
                      </button>
                    </div>

                    {upcomingSessions.length === 0 ? (
                      <div style={{ padding: "2.5rem 1rem", textAlign: "center", color: "#94a3b8", fontSize: "0.85rem" }}>
                        No upcoming sessions currently scheduled.
                      </div>
                    ) : (
                      <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                        {sortedUpcomingSessions.slice(0, 5).map((session) => (
                          <div
                            key={session.id}
                            className="table-row"
                            style={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                              gap: "1rem",
                              padding: "0.85rem 1rem",
                              borderRadius: "10px",
                              border: "1px solid #f1f5f9",
                              flexWrap: "wrap",
                            }}
                          >
                            <div style={{ display: "flex", alignItems: "center", gap: "0.9rem", minWidth: "220px" }}>
                              <div style={{ width: "38px", height: "38px", borderRadius: "10px", background: "#f0fdf9", color: "#0d9488", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: "0.9rem", flexShrink: 0 }}>
                                <Calendar size={18} />
                              </div>
                              <div>
                                <div style={{ fontWeight: 700, fontSize: "0.88rem", color: "#0f172a" }}>
                                  {session.student?.student_name || "Student"} • {session.subject}
                                </div>
                                <div style={{ fontSize: "0.75rem", color: "#64748b", marginTop: "0.1rem" }}>
                                  {new Date(session.date).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })} • {session.start_time?.slice(0, 5)} - {session.end_time?.slice(0, 5)}
                                </div>
                              </div>
                            </div>

                            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
                              <span style={{ fontSize: "0.72rem", fontWeight: 700, padding: "0.2rem 0.55rem", borderRadius: "20px", ...statusStyle[session.status] }}>
                                {session.status}
                              </span>

                              {/* Attendance & Google Meet Action */}
                              {session.status !== "cancelled" && (
                                <>
                                  {sessionAttendance[session.id]?.joined ? (
                                    <div style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem" }}>
                                      {session.meeting_link && (
                                        <a
                                          href={session.meeting_link}
                                          target="_blank"
                                          rel="noreferrer"
                                          className="action-btn"
                                          style={{ background: "#20b2a4", color: "#fff", padding: "0.32rem 0.65rem", fontSize: "0.75rem" }}
                                          title="Re-open Google Meet room"
                                        >
                                          <Video size={13} /> Open Meet
                                        </a>
                                      )}
                                      <span style={{ fontSize: "0.72rem", fontWeight: 700, padding: "0.2rem 0.5rem", borderRadius: "14px", background: "#ecfdf5", color: "#065f46", border: "1px solid #a7f3d0", display: "inline-flex", alignItems: "center", gap: "0.25rem" }}>
                                        <CheckCircle2 size={12} color="#059669" /> In Session ({sessionAttendance[session.id].joinedAt})
                                      </span>
                                      <button
                                        onClick={() => handleLeaveSession(session.id)}
                                        disabled={attendanceLoadingId === session.id}
                                        className="action-btn"
                                        style={{ background: "#dc2626", color: "#fff", padding: "0.32rem 0.65rem", fontSize: "0.75rem" }}
                                        title="Check out of session and record duration"
                                      >
                                        <LogOut size={12} /> Leave
                                      </button>
                                    </div>
                                  ) : session.meeting_link ? (
                                    (() => {
                                      const canJoinThisWeek = isDateInCurrentWeek(session.date);
                                      return (
                                        <button
                                          type="button"
                                          onClick={() => {
                                            if (!canJoinThisWeek) return;
                                            setMeetModalSession({
                                              id: session.id,
                                              meeting_link: session.meeting_link!,
                                              subject: session.subject,
                                              student_name: session.student?.student_name,
                                            });
                                            setMeetModalStep("choose");
                                          }}
                                          disabled={!canJoinThisWeek || attendanceLoadingId === session.id || session.status === "completed"}
                                          className="action-btn"
                                          style={{
                                            background: canJoinThisWeek ? "linear-gradient(135deg, #20b2a4 0%, #0d9488 100%)" : "#e2e8f0",
                                            color: canJoinThisWeek ? "#fff" : "#94a3b8",
                                            border: canJoinThisWeek ? "none" : "1px solid #cbd5e1",
                                            padding: "0.35rem 0.8rem",
                                            fontSize: "0.76rem",
                                            cursor: canJoinThisWeek ? "pointer" : "not-allowed",
                                            opacity: canJoinThisWeek ? 1 : 0.75,
                                          }}
                                          title={canJoinThisWeek ? "Join Google Meet (Test room or begin class)" : "Available during the week of this lesson"}
                                        >
                                          <Video size={13} /> {attendanceLoadingId === session.id ? "Connecting…" : canJoinThisWeek ? "Join Google Meet" : "Join (Locked Until Lesson Week)"}
                                        </button>
                                      );
                                    })()
                                  ) : null}
                                </>
                              )}

                              <button
                                onClick={() => openEditModal(session)}
                                className="action-btn"
                                style={{ background: "#fff", color: "#475569", border: "1px solid #cbd5e1", padding: "0.35rem 0.7rem", fontSize: "0.76rem" }}
                                title="Edit meeting link and notes"
                              >
                                <Edit3 size={13} /> Edit
                              </button>

                              {getSessionPendingRequest(session.id) ? (
                                <span
                                  style={{
                                    fontSize: "0.72rem",
                                    fontWeight: 700,
                                    padding: "0.25rem 0.6rem",
                                    borderRadius: "20px",
                                    background: "#fffbeb",
                                    color: "#b45309",
                                    border: "1px solid #fde68a",
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: "0.3rem",
                                  }}
                                  title="Change request submitted and awaiting admin approval"
                                >
                                  <RotateCcw size={11} /> Change Pending
                                </span>
                              ) : isUpcomingActiveStatus(session.status) ? (
                                <button
                                  onClick={() => openChangeRequestModal(session)}
                                  className="action-btn"
                                  style={{ background: "#fff", color: "#d97706", border: "1px solid #fde68a", padding: "0.35rem 0.7rem", fontSize: "0.76rem" }}
                                  title="Request reschedule or cancellation for this session"
                                >
                                  <RotateCcw size={12} /> Reschedule
                                </button>
                              ) : null}

                              {isUpcomingActiveStatus(session.status) && (
                                (() => {
                                  const hasStarted = Boolean(sessionAttendance[session.id]?.joined);
                                  return (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        if (!hasStarted) return;
                                        quickMarkCompleted(session);
                                      }}
                                      disabled={!hasStarted}
                                      className="action-btn"
                                      style={{
                                        background: hasStarted ? "#ecfdf5" : "#f1f5f9",
                                        color: hasStarted ? "#065f46" : "#94a3b8",
                                        border: hasStarted ? "1px solid #a7f3d0" : "1px solid #e2e8f0",
                                        padding: "0.35rem 0.7rem",
                                        fontSize: "0.76rem",
                                        cursor: hasStarted ? "pointer" : "not-allowed",
                                        opacity: hasStarted ? 1 : 0.75,
                                      }}
                                      title={hasStarted ? "Mark as completed" : "Available once you start or complete class"}
                                    >
                                      <Check size={13} /> Complete
                                    </button>
                                  );
                                })()
                              )}

                              {(() => {
                                const canReport = Boolean(sessionAttendance[session.id]?.joined || session.status === "completed");
                                return (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (!canReport) return;
                                      openReportModal(session);
                                    }}
                                    disabled={!canReport}
                                    className="action-btn"
                                    style={{
                                      background: !canReport ? "#f1f5f9" : session.status === "completed" ? "#f0fdf9" : "#eff6ff",
                                      color: !canReport ? "#94a3b8" : session.status === "completed" ? "#0d9488" : "#1d4ed8",
                                      border: !canReport ? "1px solid #e2e8f0" : session.status === "completed" ? "1px solid #99f6e4" : "1px solid #bfdbfe",
                                      padding: "0.35rem 0.7rem",
                                      fontSize: "0.76rem",
                                      cursor: canReport ? "pointer" : "not-allowed",
                                      opacity: canReport ? 1 : 0.75,
                                    }}
                                    title={canReport ? "Submit post-lesson report for this session" : "Available once class begins or ends"}
                                  >
                                    <FileText size={13} /> Report
                                  </button>
                                );
                              })()}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Weekly Recurring Timetable Preview */}
                  <div className="dash-card" style={{ padding: "1.4rem 1.6rem" }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1rem" }}>
                      <div>
                        <h3 style={{ fontSize: "0.95rem", fontWeight: 800, color: "#0f172a", margin: 0 }}>Weekly Recurring Timetable</h3>
                        <p style={{ fontSize: "0.75rem", color: "#64748b", margin: "0.15rem 0 0" }}>Your standard weekly slots assigned to students</p>
                      </div>
                      <button
                        onClick={() => setActiveTab("schedule")}
                        style={{ background: "none", border: "none", color: "#20b2a4", fontWeight: 700, fontSize: "0.82rem", cursor: "pointer" }}
                      >
                        Open full timetable →
                      </button>
                    </div>

                    {weeklyTimetable.length === 0 ? (
                      <div style={{ padding: "2rem 1rem", textAlign: "center", color: "#94a3b8", fontSize: "0.85rem" }}>
                        No weekly timetable slots assigned yet.
                      </div>
                    ) : (
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "0.85rem" }}>
                        {weeklyTimetable.map((slot) => (
                          <div key={slot.id} style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "10px", padding: "1rem" }}>
                            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.4rem" }}>
                              <span style={{ fontSize: "0.75rem", fontWeight: 800, textTransform: "uppercase", background: "#e0f2fe", color: "#0369a1", padding: "0.15rem 0.5rem", borderRadius: "6px" }}>
                                {slot.day_of_week}
                              </span>
                              <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "#334155" }}>
                                {slot.start_time?.slice(0, 5)} - {slot.end_time?.slice(0, 5)}
                              </span>
                            </div>
                            <div style={{ fontWeight: 800, fontSize: "0.92rem", color: "#0f172a" }}>
                              {slot.student?.student_name || "Student"}
                            </div>
                            <div style={{ fontSize: "0.75rem", color: "#64748b" }}>
                              {slot.subject} {slot.student?.level ? `• ${slot.student.level}` : ""}
                            </div>
                            {slot.notes && (
                              <div style={{ fontSize: "0.72rem", color: "#475569", marginTop: "0.4rem", fontStyle: "italic" }}>
                                "{slot.notes}"
                              </div>
                            )}
                            {slot.meeting_link && (
                              <button
                                type="button"
                                onClick={() => {
                                  setMeetModalSession({
                                    id: slot.id,
                                    meeting_link: slot.meeting_link!,
                                    subject: slot.subject,
                                    student_name: slot.student?.student_name,
                                  });
                                  setMeetModalStep("choose");
                                }}
                                style={{ display: "inline-flex", alignItems: "center", gap: "0.3rem", fontSize: "0.74rem", color: "#20b2a4", background: "none", border: "none", padding: 0, fontWeight: 700, textDecoration: "none", marginTop: "0.6rem", cursor: "pointer" }}
                                title="Join Google Meet (Test room or begin class)"
                              >
                                <Video size={13} /> Open Meeting Room
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* ══════════════ SCHEDULE / TIMETABLE TAB ══════════════ */}
              {activeTab === "schedule" && (
                <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }} className="page-enter">
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.8rem" }}>
                    <div>
                      <h2 style={{ fontSize: "1.15rem", fontWeight: 800, color: "#0f172a", margin: 0 }}>
                        Weekly Recurring Schedule & Upcoming Lessons
                      </h2>
                      <p style={{ fontSize: "0.78rem", color: "#64748b", margin: "0.15rem 0 0" }}>
                        View your regular teaching schedule by day of the week and all upcoming calendar sessions
                      </p>
                    </div>
                    <button
                      onClick={fetchScheduleData}
                      style={{ padding: "0.45rem 0.85rem", borderRadius: "8px", background: "#fff", border: "1px solid #cbd5e1", fontSize: "0.8rem", fontWeight: 600, color: "#475569", cursor: "pointer", display: "flex", alignItems: "center", gap: "0.35rem" }}
                    >
                      <RefreshCw size={13} /> Refresh Schedule
                    </button>
                  </div>

                  {/* Day-of-week breakdown */}
                  <div className="dash-card" style={{ padding: "1.4rem" }}>
                    <h3 style={{ fontSize: "0.92rem", fontWeight: 800, color: "#0f172a", marginBottom: "1rem" }}>
                      Weekly Timetable Slots
                    </h3>

                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "1rem" }}>
                      {daysOfWeek.map((day) => {
                        const slots = groupedTimetable[day] || [];
                        const isToday = new Date().toLocaleDateString("en-US", { weekday: "long" }).toLowerCase() === day;

                        return (
                          <div
                            key={day}
                            style={{
                              background: isToday ? "#f0fdf9" : "#ffffff",
                              border: isToday ? "2px solid #20b2a4" : "1px solid #e2e8f0",
                              borderRadius: "12px",
                              padding: "1rem",
                              display: "flex",
                              flexDirection: "column",
                              gap: "0.6rem",
                            }}
                          >
                            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid #f1f5f9", paddingBottom: "0.5rem" }}>
                              <span style={{ fontWeight: 800, fontSize: "0.85rem", textTransform: "capitalize", color: isToday ? "#0d9488" : "#0f172a" }}>
                                {day} {isToday && "• Today"}
                              </span>
                              <span style={{ fontSize: "0.72rem", color: "#64748b", fontWeight: 600 }}>
                                {slots.length} lesson{slots.length === 1 ? "" : "s"}
                              </span>
                            </div>

                            {slots.length === 0 ? (
                              <div style={{ fontSize: "0.75rem", color: "#94a3b8", padding: "1rem 0", textAlign: "center" }}>
                                No slots scheduled
                              </div>
                            ) : (
                              slots.map((slot) => (
                                <div key={slot.id} style={{ background: isToday ? "#fff" : "#f8fafc", padding: "0.75rem", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
                                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.2rem" }}>
                                    <span style={{ fontSize: "0.74rem", fontWeight: 700, color: "#0d9488", background: "#e8f8f7", padding: "0.15rem 0.45rem", borderRadius: "4px" }}>
                                      {slot.start_time?.slice(0, 5)} - {slot.end_time?.slice(0, 5)}
                                    </span>
                                    <span style={{ fontSize: "0.72rem", color: "#64748b" }}>{slot.subject}</span>
                                  </div>
                                  <div style={{ fontWeight: 700, fontSize: "0.86rem", color: "#0f172a" }}>
                                    {slot.student?.student_name || "Student"}
                                  </div>
                                  <div style={{ fontSize: "0.72rem", color: "#64748b" }}>
                                    Parent: {slot.student?.parent_name || "—"} {slot.student?.phone ? `• ${slot.student.phone}` : ""}
                                  </div>
                                  {slot.notes && (
                                    <div style={{ fontSize: "0.72rem", color: "#475569", marginTop: "0.3rem", fontStyle: "italic" }}>
                                      "{slot.notes}"
                                    </div>
                                  )}
                                  {slot.meeting_link && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setMeetModalSession({
                                          id: slot.id,
                                          meeting_link: slot.meeting_link!,
                                          subject: slot.subject,
                                          student_name: slot.student?.student_name,
                                        });
                                        setMeetModalStep("choose");
                                      }}
                                      style={{ display: "inline-flex", alignItems: "center", gap: "0.3rem", fontSize: "0.74rem", color: "#20b2a4", background: "none", border: "none", padding: 0, fontWeight: 700, marginTop: "0.45rem", cursor: "pointer" }}
                                      title="Join Google Meet (Test room or begin class)"
                                    >
                                      <Video size={13} /> Meeting Room
                                    </button>
                                  )}
                                </div>
                              ))
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Upcoming Sessions List */}
                  <div className="dash-card" style={{ padding: "1.4rem" }}>
                    <h3 style={{ fontSize: "0.92rem", fontWeight: 800, color: "#0f172a", marginBottom: "1rem" }}>
                      Upcoming Calendar Sessions
                    </h3>

                    {upcomingSessions.length === 0 ? (
                      <div style={{ padding: "2.5rem 1rem", textAlign: "center", color: "#94a3b8", fontSize: "0.85rem" }}>
                        No upcoming sessions found.
                      </div>
                    ) : (
                      <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                        {sortedUpcomingSessions.map((session) => (
                          <div
                            key={session.id}
                            className="table-row"
                            style={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                              gap: "1rem",
                              padding: "0.85rem 1rem",
                              borderRadius: "10px",
                              border: "1px solid #f1f5f9",
                              flexWrap: "wrap",
                            }}
                          >
                            <div>
                              <div style={{ fontWeight: 700, fontSize: "0.88rem", color: "#0f172a" }}>
                                {session.student?.student_name || "Student"} — {session.subject}
                              </div>
                              <div style={{ fontSize: "0.76rem", color: "#64748b", marginTop: "0.15rem" }}>
                                📅 {new Date(session.date).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" })} • 🕒 {session.start_time?.slice(0, 5)} - {session.end_time?.slice(0, 5)}
                              </div>
                              {session.notes && (
                                <div style={{ fontSize: "0.74rem", color: "#475569", marginTop: "0.25rem" }}>
                                  📌 Notes: {session.notes}
                                </div>
                              )}
                            </div>

                            <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", flexWrap: "wrap" }}>
                              <span style={{ fontSize: "0.72rem", fontWeight: 700, padding: "0.2rem 0.55rem", borderRadius: "20px", ...statusStyle[session.status] }}>
                                {session.status}
                              </span>

                              {/* Attendance & Google Meet Action */}
                              {session.status !== "cancelled" && (
                                <>
                                  {sessionAttendance[session.id]?.joined ? (
                                    <div style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem" }}>
                                      {session.meeting_link && (
                                        <a
                                          href={session.meeting_link}
                                          target="_blank"
                                          rel="noreferrer"
                                          className="action-btn"
                                          style={{ background: "#20b2a4", color: "#fff", padding: "0.32rem 0.65rem", fontSize: "0.75rem" }}
                                          title="Re-open Google Meet room"
                                        >
                                          <Video size={13} /> Open Meet
                                        </a>
                                      )}
                                      <span style={{ fontSize: "0.72rem", fontWeight: 700, padding: "0.2rem 0.5rem", borderRadius: "14px", background: "#ecfdf5", color: "#065f46", border: "1px solid #a7f3d0", display: "inline-flex", alignItems: "center", gap: "0.25rem" }}>
                                        <CheckCircle2 size={12} color="#059669" /> In Session ({sessionAttendance[session.id].joinedAt})
                                      </span>
                                      <button
                                        onClick={() => handleLeaveSession(session.id)}
                                        disabled={attendanceLoadingId === session.id}
                                        className="action-btn"
                                        style={{ background: "#dc2626", color: "#fff", padding: "0.32rem 0.65rem", fontSize: "0.75rem" }}
                                        title="Check out of session and record duration"
                                      >
                                        <LogOut size={12} /> Leave
                                      </button>
                                    </div>
                                  ) : session.meeting_link ? (
                                    (() => {
                                      const canJoinThisWeek = isDateInCurrentWeek(session.date);
                                      return (
                                        <button
                                          type="button"
                                          onClick={() => {
                                            if (!canJoinThisWeek) return;
                                            setMeetModalSession({
                                              id: session.id,
                                              meeting_link: session.meeting_link!,
                                              subject: session.subject,
                                              student_name: session.student?.student_name,
                                            });
                                            setMeetModalStep("choose");
                                          }}
                                          disabled={!canJoinThisWeek || attendanceLoadingId === session.id || session.status === "completed"}
                                          className="action-btn"
                                          style={{
                                            background: canJoinThisWeek ? "linear-gradient(135deg, #20b2a4 0%, #0d9488 100%)" : "#e2e8f0",
                                            color: canJoinThisWeek ? "#fff" : "#94a3b8",
                                            border: canJoinThisWeek ? "none" : "1px solid #cbd5e1",
                                            padding: "0.32rem 0.75rem",
                                            fontSize: "0.75rem",
                                            cursor: canJoinThisWeek ? "pointer" : "not-allowed",
                                            opacity: canJoinThisWeek ? 1 : 0.75,
                                          }}
                                          title={canJoinThisWeek ? "Join Google Meet (Test room or begin class)" : "Available during the week of this lesson"}
                                        >
                                          <Video size={13} /> {attendanceLoadingId === session.id ? "Connecting…" : canJoinThisWeek ? "Join Google Meet" : "Join (Locked)"}
                                        </button>
                                      );
                                    })()
                                  ) : null}
                                </>
                              )}

                              <button
                                onClick={() => openEditModal(session)}
                                className="action-btn"
                                style={{ background: "#fff", color: "#475569", border: "1px solid #cbd5e1" }}
                              >
                                <Edit3 size={13} /> Notes
                              </button>

                              {getSessionPendingRequest(session.id) ? (
                                <span
                                  style={{
                                    fontSize: "0.72rem",
                                    fontWeight: 700,
                                    padding: "0.25rem 0.6rem",
                                    borderRadius: "20px",
                                    background: "#fffbeb",
                                    color: "#b45309",
                                    border: "1px solid #fde68a",
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: "0.3rem",
                                  }}
                                  title="Change request submitted and awaiting admin approval"
                                >
                                  <RotateCcw size={11} /> Change Pending
                                </span>
                              ) : isUpcomingActiveStatus(session.status) ? (
                                <button
                                  onClick={() => openChangeRequestModal(session)}
                                  className="action-btn"
                                  style={{ background: "#fff", color: "#d97706", border: "1px solid #fde68a" }}
                                  title="Request reschedule or cancellation for this session"
                                >
                                  <RotateCcw size={12} /> Reschedule
                                </button>
                              ) : null}

                              {isUpcomingActiveStatus(session.status) && (
                                (() => {
                                  const hasStarted = Boolean(sessionAttendance[session.id]?.joined);
                                  return (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        if (!hasStarted) return;
                                        quickMarkCompleted(session);
                                      }}
                                      disabled={!hasStarted}
                                      className="action-btn"
                                      style={{
                                        background: hasStarted ? "#ecfdf5" : "#f1f5f9",
                                        color: hasStarted ? "#065f46" : "#94a3b8",
                                        border: hasStarted ? "1px solid #a7f3d0" : "1px solid #e2e8f0",
                                        cursor: hasStarted ? "pointer" : "not-allowed",
                                        opacity: hasStarted ? 1 : 0.75,
                                      }}
                                      title={hasStarted ? "Mark as completed" : "Available once you start or complete class"}
                                    >
                                      <Check size={13} /> Complete
                                    </button>
                                  );
                                })()
                              )}

                              {(() => {
                                const canReport = Boolean(sessionAttendance[session.id]?.joined || session.status === "completed");
                                return (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (!canReport) return;
                                      openReportModal(session);
                                    }}
                                    disabled={!canReport}
                                    className="action-btn"
                                    style={{
                                      background: !canReport ? "#f1f5f9" : session.status === "completed" ? "#f0fdf9" : "#eff6ff",
                                      color: !canReport ? "#94a3b8" : session.status === "completed" ? "#0d9488" : "#1d4ed8",
                                      border: !canReport ? "1px solid #e2e8f0" : session.status === "completed" ? "1px solid #99f6e4" : "1px solid #bfdbfe",
                                      cursor: canReport ? "pointer" : "not-allowed",
                                      opacity: canReport ? 1 : 0.75,
                                    }}
                                    title={canReport ? "Submit post-lesson report for this session" : "Available once class begins or ends"}
                                  >
                                    <FileText size={13} /> Report
                                  </button>
                                );
                              })()}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* ══════════════ STUDENTS TAB ══════════════ */}
              {activeTab === "students" && (
                <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }} className="page-enter">
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.8rem" }}>
                    <div>
                      <h2 style={{ fontSize: "1.15rem", fontWeight: 800, color: "#0f172a", margin: 0 }}>
                        My Assigned Students ({students.length})
                      </h2>
                      <p style={{ fontSize: "0.78rem", color: "#64748b", margin: "0.15rem 0 0" }}>
                        Students currently learning with you on Samin Home Tutors
                      </p>
                    </div>

                    <div className="search-box" style={{ width: "100%", maxWidth: "320px" }}>
                      <Search size={15} color="#94a3b8" />
                      <input
                        placeholder="Search student, parent, or subject…"
                        value={searchStudent}
                        onChange={(e) => setSearchStudent(e.target.value)}
                      />
                    </div>
                  </div>

                  {isLoadingStudents ? (
                    <div style={{ padding: "3rem", textAlign: "center", color: "#64748b" }}>
                      <div style={{ width: "28px", height: "28px", border: "2.5px solid #20b2a4", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.7s linear infinite", margin: "0 auto 0.6rem" }} />
                      <span style={{ fontSize: "0.82rem" }}>Loading students…</span>
                    </div>
                  ) : filteredStudents.length === 0 ? (
                    <div className="dash-card" style={{ padding: "3rem 1.5rem", textAlign: "center", color: "#94a3b8" }}>
                      <Users size={36} color="#cbd5e1" style={{ margin: "0 auto 0.8rem" }} />
                      <div style={{ fontSize: "0.95rem", fontWeight: 700, color: "#475569" }}>No students found</div>
                      <div style={{ fontSize: "0.78rem", color: "#94a3b8", marginTop: "0.25rem" }}>
                        {searchStudent ? "Try a different search term" : "No students currently assigned to your timetable"}
                      </div>
                    </div>
                  ) : (
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "1.1rem" }}>
                      {filteredStudents.map((st) => (
                        <div key={st.id} className="dash-card" style={{ padding: "1.3rem", display: "flex", flexDirection: "column", gap: "0.85rem" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "0.85rem" }}>
                            <div style={{ width: "42px", height: "42px", borderRadius: "50%", background: "linear-gradient(135deg,#20b2a4,#0d9488)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: "1.05rem", flexShrink: 0 }}>
                              {st.student_name?.charAt(0) || "S"}
                            </div>
                            <div style={{ minWidth: 0, flex: 1 }}>
                              <div style={{ fontWeight: 800, fontSize: "0.98rem", color: "#0f172a" }}>
                                {st.student_name}
                              </div>
                              <div style={{ fontSize: "0.75rem", color: "#0d9488", fontWeight: 600 }}>
                                {st.subject || "Subject"} • {st.level || "Standard Level"}
                              </div>
                            </div>
                            <span style={{ background: "#ecfdf5", color: "#065f46", fontSize: "0.7rem", fontWeight: 800, padding: "0.2rem 0.55rem", borderRadius: "12px", border: "1px solid #a7f3d0" }}>
                              {st.total_completed_lessons || 0} Lessons
                            </span>
                          </div>

                          <div style={{ background: "#f8fafc", borderRadius: "8px", padding: "0.75rem", border: "1px solid #f1f5f9", display: "flex", flexDirection: "column", gap: "0.35rem", fontSize: "0.78rem" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "#475569" }}>
                              <Users size={14} color="#94a3b8" />
                              <span>Parent: <strong>{st.parent_name || "—"}</strong></span>
                            </div>
                            {st.email && (
                              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "#475569" }}>
                                <Mail size={14} color="#94a3b8" />
                                <a href={`mailto:${st.email}`} style={{ color: "#20b2a4", textDecoration: "none" }}>{st.email}</a>
                              </div>
                            )}
                            {st.phone && (
                              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "#475569" }}>
                                <Phone size={14} color="#94a3b8" />
                                <a href={`tel:${st.phone}`} style={{ color: "#475569", textDecoration: "none" }}>{st.phone}</a>
                              </div>
                            )}
                          </div>

                          {/* Timetable slots */}
                          {st.timetable_slots && st.timetable_slots.length > 0 && (
                            <div style={{ borderTop: "1px solid #f1f5f9", paddingTop: "0.65rem" }}>
                              <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "#64748b", textTransform: "uppercase", marginBottom: "0.35rem" }}>
                                Weekly Slots:
                              </div>
                              <div style={{ display: "flex", flexDirection: "column", gap: "0.3rem" }}>
                                {st.timetable_slots.map((sl) => (
                                  <div key={sl.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: "0.75rem", background: "#f1f5f9", padding: "0.25rem 0.55rem", borderRadius: "5px" }}>
                                    <span style={{ fontWeight: 700, textTransform: "capitalize", color: "#0f172a" }}>{sl.day_of_week}</span>
                                    <span style={{ color: "#475569" }}>{sl.start_time?.slice(0, 5)} - {sl.end_time?.slice(0, 5)}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {st.pivot_notes && (
                            <div style={{ fontSize: "0.73rem", color: "#64748b", fontStyle: "italic", background: "#fffbeb", padding: "0.4rem 0.6rem", borderRadius: "6px", border: "1px solid #fde68a" }}>
                              📌 {st.pivot_notes}
                            </div>
                          )}

                          <div style={{ display: "flex", gap: "0.5rem", marginTop: "auto", flexWrap: "wrap" }}>
                            <button
                              onClick={() => {
                                setSessionStudentId(String(st.id));
                                setActiveTab("sessions");
                                fetchSessions(1);
                              }}
                              className="action-btn"
                              style={{ flex: 1, minWidth: "130px", justifyContent: "center", background: "#f0fdf9", color: "#0d9488", border: "1.5px solid #99f6e4" }}
                            >
                              <CalendarDays size={14} /> Sessions
                            </button>
                            <button
                              onClick={() => openStudentReportsModal(st)}
                              className="action-btn"
                              style={{ flex: 1, minWidth: "110px", justifyContent: "center", background: "#f8fafc", color: "#0284c7", border: "1.5px solid #bae6fd" }}
                            >
                              <FileText size={14} /> Reports
                            </button>
                            <button
                              onClick={() => openStudentMonthlyReportsModal(st)}
                              className="action-btn"
                              style={{ flex: 1, minWidth: "110px", justifyContent: "center", background: "#eff6ff", color: "#1d4ed8", border: "1.5px solid #bfdbfe" }}
                            >
                              <CalendarClock size={14} /> Monthly
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* ══════════════ SESSIONS TAB (FULL FILTERS & PAGINATION) ══════════════ */}
              {activeTab === "sessions" && (
                <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }} className="page-enter">
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.8rem" }}>
                    <div>
                      <h2 style={{ fontSize: "1.15rem", fontWeight: 800, color: "#0f172a", margin: 0 }}>
                        All Lesson Sessions
                      </h2>
                      <p style={{ fontSize: "0.78rem", color: "#64748b", margin: "0.15rem 0 0" }}>
                        Filter, track, update notes, and join live online lesson sessions
                      </p>
                    </div>

                    <button
                      onClick={() => fetchSessions(sessionPage)}
                      style={{ padding: "0.45rem 0.85rem", borderRadius: "8px", background: "#fff", border: "1px solid #cbd5e1", fontSize: "0.8rem", fontWeight: 600, color: "#475569", cursor: "pointer", display: "flex", alignItems: "center", gap: "0.35rem" }}
                    >
                      <RefreshCw size={13} /> Refresh List
                    </button>
                  </div>

                  {/* Filter Toolbar */}
                  <div className="dash-card" style={{ padding: "1rem 1.25rem", display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0.75rem" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
                      <Filter size={15} color="#64748b" />
                      <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "#334155" }}>Status:</span>
                    </div>

                    {["all", "scheduled", "completed", "cancelled", "rescheduled"].map((st) => (
                      <button
                        key={st}
                        onClick={() => {
                          setSessionFilterStatus(st);
                          // will re-fetch
                        }}
                        style={{
                          padding: "0.32rem 0.75rem",
                          borderRadius: "20px",
                          border: sessionFilterStatus === st ? "1.5px solid #20b2a4" : "1px solid #e2e8f0",
                          background: sessionFilterStatus === st ? "#e8f8f7" : "#fff",
                          color: sessionFilterStatus === st ? "#0d9488" : "#475569",
                          fontSize: "0.76rem",
                          fontWeight: 700,
                          cursor: "pointer",
                          textTransform: "capitalize",
                        }}
                      >
                        {st}
                      </button>
                    ))}

                    <div style={{ height: "20px", width: "1px", background: "#e2e8f0", margin: "0 0.25rem" }} />

                    {/* Student selector */}
                    <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                      <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "#334155" }}>Student:</span>
                      <select
                        value={sessionStudentId}
                        onChange={(e) => setSessionStudentId(e.target.value)}
                        style={{ padding: "0.32rem 0.65rem", borderRadius: "6px", border: "1.5px solid #cbd5e1", fontSize: "0.78rem", outline: "none", background: "#fff" }}
                      >
                        <option value="all">All Students</option>
                        {students.map((s) => (
                          <option key={s.id} value={String(s.id)}>
                            {s.student_name}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* From Date */}
                    <div style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
                      <span style={{ fontSize: "0.76rem", color: "#64748b" }}>From:</span>
                      <input
                        type="date"
                        value={sessionFromDate}
                        onChange={(e) => setSessionFromDate(e.target.value)}
                        style={{ padding: "0.28rem 0.5rem", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "0.75rem" }}
                      />
                    </div>

                    {/* To Date */}
                    <div style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
                      <span style={{ fontSize: "0.76rem", color: "#64748b" }}>To:</span>
                      <input
                        type="date"
                        value={sessionToDate}
                        onChange={(e) => setSessionToDate(e.target.value)}
                        style={{ padding: "0.28rem 0.5rem", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "0.75rem" }}
                      />
                    </div>

                    <button
                      onClick={() => fetchSessions(1)}
                      style={{ padding: "0.38rem 0.95rem", borderRadius: "6px", background: "#0d9488", color: "#fff", border: "none", fontWeight: 700, fontSize: "0.78rem", cursor: "pointer", marginLeft: "auto" }}
                    >
                      Apply Filters
                    </button>
                    {(sessionFilterStatus !== "all" || sessionStudentId !== "all" || sessionFromDate || sessionToDate) && (
                      <button
                        onClick={() => {
                          setSessionFilterStatus("all");
                          setSessionStudentId("all");
                          setSessionFromDate("");
                          setSessionToDate("");
                          fetchSessions(1);
                        }}
                        style={{ padding: "0.38rem 0.65rem", borderRadius: "6px", background: "#f1f5f9", color: "#475569", border: "none", fontWeight: 600, fontSize: "0.75rem", cursor: "pointer" }}
                      >
                        Clear
                      </button>
                    )}
                  </div>

                  {/* Sessions Table */}
                  <div className="dash-card" style={{ overflow: "hidden" }}>
                    {isLoadingSessions ? (
                      <div style={{ padding: "3rem", textAlign: "center", color: "#64748b" }}>
                        <div style={{ width: "28px", height: "28px", border: "2.5px solid #20b2a4", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.7s linear infinite", margin: "0 auto 0.6rem" }} />
                        <span style={{ fontSize: "0.82rem" }}>Loading sessions…</span>
                      </div>
                    ) : !sessionsData || sessionsData.data.length === 0 ? (
                      <div style={{ padding: "3.5rem 1rem", textAlign: "center", color: "#94a3b8" }}>
                        <CalendarDays size={38} color="#cbd5e1" style={{ margin: "0 auto 0.8rem" }} />
                        <div style={{ fontSize: "0.95rem", fontWeight: 700, color: "#475569" }}>No sessions found</div>
                        <div style={{ fontSize: "0.78rem", color: "#94a3b8", marginTop: "0.25rem" }}>
                          Try adjusting your status or date filters
                        </div>
                      </div>
                    ) : (
                      <div style={{ overflowX: "auto" }}>
                        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.82rem", textAlign: "left" }}>
                          <thead>
                            <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0", color: "#475569", fontWeight: 700 }}>
                              <th style={{ padding: "0.85rem 1rem" }}>Date & Time</th>
                              <th style={{ padding: "0.85rem 1rem" }}>Student</th>
                              <th style={{ padding: "0.85rem 1rem" }}>Subject</th>
                              <th style={{ padding: "0.85rem 1rem" }}>Status</th>
                              <th style={{ padding: "0.85rem 1rem" }}>Lesson Notes</th>
                              <th style={{ padding: "0.85rem 1rem" }}>Meeting Link</th>
                              <th style={{ padding: "0.85rem 1rem", textAlign: "right" }}>Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {sessionsData.data.map((sess) => (
                              <tr key={sess.id} className="table-row" style={{ borderBottom: "1px solid #f1f5f9" }}>
                                <td style={{ padding: "0.85rem 1rem", whiteSpace: "nowrap" }}>
                                  <div style={{ fontWeight: 700, color: "#0f172a" }}>
                                    {new Date(sess.date).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" })}
                                  </div>
                                  <div style={{ fontSize: "0.74rem", color: "#64748b" }}>
                                    {sess.start_time?.slice(0, 5)} - {sess.end_time?.slice(0, 5)}
                                  </div>
                                </td>
                                <td style={{ padding: "0.85rem 1rem" }}>
                                  <div style={{ fontWeight: 700, color: "#0f172a" }}>
                                    {sess.student?.student_name || "Student"}
                                  </div>
                                  <div style={{ fontSize: "0.72rem", color: "#64748b" }}>
                                    Parent: {sess.student?.parent_name || "—"} {sess.student?.level ? `(${sess.student.level})` : ""}
                                  </div>
                                </td>
                                <td style={{ padding: "0.85rem 1rem", fontWeight: 600, color: "#334155" }}>
                                  {sess.subject}
                                </td>
                                <td style={{ padding: "0.85rem 1rem" }}>
                                  <span style={{ fontSize: "0.72rem", fontWeight: 800, padding: "0.2rem 0.55rem", borderRadius: "20px", ...statusStyle[sess.status] }}>
                                    {sess.status}
                                  </span>
                                </td>
                                <td style={{ padding: "0.85rem 1rem", maxWidth: "220px" }}>
                                  {sess.notes ? (
                                    <span style={{ fontSize: "0.75rem", color: "#475569", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }} title={sess.notes}>
                                      {sess.notes}
                                    </span>
                                  ) : (
                                    <span style={{ fontSize: "0.72rem", color: "#94a3b8", fontStyle: "italic" }}>No notes added</span>
                                  )}
                                </td>
                                <td style={{ padding: "0.85rem 1rem", whiteSpace: "nowrap" }}>
                                  <div style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem" }}>
                                    {sess.status !== "cancelled" && (
                                      sessionAttendance[sess.id]?.joined ? (
                                        <div style={{ display: "inline-flex", alignItems: "center", gap: "0.25rem" }}>
                                          {sess.meeting_link && (
                                            <a
                                              href={sess.meeting_link}
                                              target="_blank"
                                              rel="noreferrer"
                                              style={{ display: "inline-flex", alignItems: "center", gap: "0.2rem", background: "#e8f8f7", color: "#0d9488", padding: "0.25rem 0.5rem", borderRadius: "6px", fontWeight: 700, fontSize: "0.72rem", textDecoration: "none" }}
                                              title="Re-open Google Meet"
                                            >
                                              <Video size={11} /> Meet
                                            </a>
                                          )}
                                          <button
                                            onClick={() => handleLeaveSession(sess.id)}
                                            disabled={attendanceLoadingId === sess.id}
                                            className="action-btn"
                                            style={{ background: "#dc2626", color: "#fff", padding: "0.25rem 0.55rem", fontSize: "0.72rem" }}
                                            title="Check out of session and record duration"
                                          >
                                            <LogOut size={12} /> Leave
                                          </button>
                                        </div>
                                      ) : sess.meeting_link ? (
                                        (() => {
                                          const canJoinThisWeek = isDateInCurrentWeek(sess.date);
                                          return (
                                            <button
                                              type="button"
                                              onClick={() => {
                                                if (!canJoinThisWeek) return;
                                                setMeetModalSession({
                                                  id: sess.id,
                                                  meeting_link: sess.meeting_link!,
                                                  subject: sess.subject,
                                                  student_name: sess.student?.student_name,
                                                });
                                                setMeetModalStep("choose");
                                              }}
                                              disabled={!canJoinThisWeek || attendanceLoadingId === sess.id || sess.status === "completed"}
                                              className="action-btn"
                                              style={{
                                                display: "inline-flex",
                                                alignItems: "center",
                                                gap: "0.3rem",
                                                background: canJoinThisWeek ? "linear-gradient(135deg, #20b2a4 0%, #0d9488 100%)" : "#e2e8f0",
                                                color: canJoinThisWeek ? "#fff" : "#94a3b8",
                                                padding: "0.25rem 0.6rem",
                                                borderRadius: "6px",
                                                fontWeight: 700,
                                                fontSize: "0.74rem",
                                                border: canJoinThisWeek ? "none" : "1px solid #cbd5e1",
                                                opacity: canJoinThisWeek ? 1 : 0.75,
                                                cursor: canJoinThisWeek ? "pointer" : "not-allowed",
                                              }}
                                              title={canJoinThisWeek ? "Join Google Meet (Test room or begin class)" : "Available during the week of this lesson"}
                                            >
                                              <Video size={12} /> {attendanceLoadingId === sess.id ? "…" : canJoinThisWeek ? "Join Meet" : "Locked"}
                                            </button>
                                          );
                                        })()
                                      ) : (
                                        <span style={{ fontSize: "0.72rem", color: "#94a3b8" }}>—</span>
                                      )
                                    )}
                                  </div>
                                </td>
                                <td style={{ padding: "0.85rem 1rem", textAlign: "right", whiteSpace: "nowrap" }}>
                                  <div style={{ display: "inline-flex", gap: "0.4rem" }}>
                                    <button
                                      onClick={() => openEditModal(sess)}
                                      className="action-btn"
                                      style={{ background: "#f8fafc", color: "#334155", border: "1px solid #cbd5e1", padding: "0.3rem 0.65rem", fontSize: "0.75rem" }}
                                      title="Update meeting link or lesson notes"
                                    >
                                      <Edit3 size={13} /> Notes
                                    </button>
                                    {getSessionPendingRequest(sess.id) ? (
                                      <span
                                        style={{
                                          fontSize: "0.72rem",
                                          fontWeight: 700,
                                          padding: "0.2rem 0.5rem",
                                          borderRadius: "16px",
                                          background: "#fffbeb",
                                          color: "#b45309",
                                          border: "1px solid #fde68a",
                                          display: "inline-flex",
                                          alignItems: "center",
                                          gap: "0.25rem",
                                        }}
                                        title="Change request awaiting admin review"
                                      >
                                        <RotateCcw size={10} /> Pending
                                      </span>
                                    ) : isUpcomingActiveStatus(sess.status) ? (
                                      <button
                                        onClick={() => openChangeRequestModal(sess)}
                                        className="action-btn"
                                        style={{ background: "#fff", color: "#d97706", border: "1px solid #fde68a", padding: "0.3rem 0.65rem", fontSize: "0.75rem" }}
                                        title="Request to reschedule or cancel this session"
                                      >
                                        <RotateCcw size={12} /> Reschedule
                                      </button>
                                    ) : null}
                                    {isUpcomingActiveStatus(sess.status) && (
                                      (() => {
                                        const hasStarted = Boolean(sessionAttendance[sess.id]?.joined);
                                        return (
                                          <button
                                            type="button"
                                            onClick={() => {
                                              if (!hasStarted) return;
                                              quickMarkCompleted(sess);
                                            }}
                                            disabled={!hasStarted}
                                            className="action-btn"
                                            style={{
                                              background: hasStarted ? "#ecfdf5" : "#f1f5f9",
                                              color: hasStarted ? "#065f46" : "#94a3b8",
                                              border: hasStarted ? "1px solid #a7f3d0" : "1px solid #e2e8f0",
                                              padding: "0.3rem 0.65rem",
                                              fontSize: "0.75rem",
                                              cursor: hasStarted ? "pointer" : "not-allowed",
                                              opacity: hasStarted ? 1 : 0.75,
                                            }}
                                            title={hasStarted ? "Mark session as completed" : "Available once you start or complete class"}
                                          >
                                            <Check size={13} /> Complete
                                          </button>
                                        );
                                      })()
                                    )}
                                    {(() => {
                                      const canReport = Boolean(sessionAttendance[sess.id]?.joined || sess.status === "completed");
                                      return (
                                        <button
                                          type="button"
                                          onClick={() => {
                                            if (!canReport) return;
                                            openReportModal(sess);
                                          }}
                                          disabled={!canReport}
                                          className="action-btn"
                                          style={{
                                            background: !canReport ? "#f1f5f9" : sess.status === "completed" ? "#f0fdf9" : "#eff6ff",
                                            color: !canReport ? "#94a3b8" : sess.status === "completed" ? "#0d9488" : "#1d4ed8",
                                            border: !canReport ? "1px solid #e2e8f0" : sess.status === "completed" ? "1px solid #99f6e4" : "1px solid #bfdbfe",
                                            padding: "0.3rem 0.65rem",
                                            fontSize: "0.75rem",
                                            cursor: canReport ? "pointer" : "not-allowed",
                                            opacity: canReport ? 1 : 0.75,
                                          }}
                                          title={canReport ? "Submit or edit post-lesson report" : "Available once class begins or ends"}
                                        >
                                          <FileText size={13} /> Report
                                        </button>
                                      );
                                    })()}
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}

                    {/* Pagination */}
                    {sessionsData && sessionsData.last_page > 1 && (
                      <div style={{ padding: "0.85rem 1.25rem", borderTop: "1px solid #e2e8f0", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem" }}>
                        <div style={{ fontSize: "0.76rem", color: "#64748b" }}>
                          Showing <strong>{sessionsData.from || 0}</strong> to <strong>{sessionsData.to || 0}</strong> of <strong>{sessionsData.total}</strong> sessions
                        </div>
                        <div style={{ display: "flex", gap: "0.35rem" }}>
                          <button
                            disabled={sessionsData.current_page <= 1}
                            onClick={() => fetchSessions(sessionsData.current_page - 1)}
                            style={{ padding: "0.32rem 0.65rem", borderRadius: "6px", border: "1px solid #cbd5e1", background: "#fff", fontSize: "0.75rem", cursor: sessionsData.current_page <= 1 ? "not-allowed" : "pointer", opacity: sessionsData.current_page <= 1 ? 0.5 : 1 }}
                          >
                            Previous
                          </button>
                          {Array.from({ length: sessionsData.last_page }).map((_, i) => (
                            <button
                              key={i + 1}
                              onClick={() => fetchSessions(i + 1)}
                              style={{
                                padding: "0.32rem 0.65rem",
                                borderRadius: "6px",
                                border: sessionsData.current_page === i + 1 ? "1.5px solid #20b2a4" : "1px solid #cbd5e1",
                                background: sessionsData.current_page === i + 1 ? "#20b2a4" : "#fff",
                                color: sessionsData.current_page === i + 1 ? "#fff" : "#334155",
                                fontWeight: 700,
                                fontSize: "0.75rem",
                                cursor: "pointer",
                              }}
                            >
                              {i + 1}
                            </button>
                          ))}
                          <button
                            disabled={sessionsData.current_page >= sessionsData.last_page}
                            onClick={() => fetchSessions(sessionsData.current_page + 1)}
                            style={{ padding: "0.32rem 0.65rem", borderRadius: "6px", border: "1px solid #cbd5e1", background: "#fff", fontSize: "0.75rem", cursor: sessionsData.current_page >= sessionsData.last_page ? "not-allowed" : "pointer", opacity: sessionsData.current_page >= sessionsData.last_page ? 0.5 : 1 }}
                          >
                            Next
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* ══════════════ LESSON REPORTS TAB (Tutor Portal) ══════════════ */}
              {activeTab === "reports" && (
                <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }} className="page-enter">
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.8rem" }}>
                    <div>
                      <h2 style={{ fontSize: "1.15rem", fontWeight: 800, color: "#0f172a", margin: 0 }}>
                        Lesson Reports &amp; Feedback
                      </h2>
                      <p style={{ fontSize: "0.78rem", color: "#64748b", margin: "0.15rem 0 0" }}>
                        Post-lesson academic reports, student engagement metrics, and feedback for parents
                      </p>
                    </div>

                    <button
                      onClick={fetchTutorReports}
                      style={{ padding: "0.45rem 0.85rem", borderRadius: "8px", background: "#fff", border: "1px solid #cbd5e1", fontSize: "0.8rem", fontWeight: 600, color: "#475569", cursor: "pointer", display: "flex", alignItems: "center", gap: "0.35rem" }}
                    >
                      <RefreshCw size={13} className={loadingTutorReports ? "spin" : ""} /> Refresh Reports
                    </button>
                  </div>

                  {/* Search and Guidance Card */}
                  <div className="dash-card" style={{ padding: "1.1rem 1.25rem", background: "linear-gradient(135deg,#f0fdf9,#e0f2fe)", border: "1.5px solid #ccfbf1", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "1rem", flexWrap: "wrap" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                      <div style={{ width: "40px", height: "40px", borderRadius: "10px", background: "#20b2a4", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                        <FileText size={20} />
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: "0.9rem", color: "#0f172a" }}>Why Lesson Reports Matter</div>
                        <div style={{ fontSize: "0.76rem", color: "#475569" }}>
                          Submitting a post-lesson report marks the session as <strong>completed</strong> and keeps parents informed on topics covered, engagement, and homework.
                        </div>
                      </div>
                    </div>

                    <div className="search-box" style={{ width: "100%", maxWidth: "280px", background: "#fff" }}>
                      <Search size={15} color="#94a3b8" />
                      <input
                        placeholder="Search reports…"
                        value={reportSearchQuery}
                        onChange={(e) => setReportSearchQuery(e.target.value)}
                      />
                    </div>
                  </div>

                  {/* Reports List */}
                  {loadingTutorReports ? (
                    <div style={{ padding: "3rem", textAlign: "center", color: "#64748b" }}>
                      <div style={{ width: "28px", height: "28px", border: "2.5px solid #20b2a4", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.7s linear infinite", margin: "0 auto 0.6rem" }} />
                      <span style={{ fontSize: "0.82rem" }}>Loading lesson reports…</span>
                    </div>
                  ) : tutorReports.length === 0 ? (
                    <div className="dash-card" style={{ padding: "3rem 1.5rem", textAlign: "center", color: "#94a3b8" }}>
                      <FileText size={38} color="#cbd5e1" style={{ margin: "0 auto 0.8rem" }} />
                      <div style={{ fontSize: "0.95rem", fontWeight: 700, color: "#475569" }}>No Lesson Reports Submitted Yet</div>
                      <div style={{ fontSize: "0.78rem", color: "#94a3b8", marginTop: "0.25rem", maxWidth: "450px", margin: "0.25rem auto 1rem" }}>
                        Click the <strong>Report</strong> button next to any completed or scheduled session in your Timetable or Sessions tab to submit your first report.
                      </div>
                      <button
                        onClick={() => setActiveTab("sessions")}
                        className="action-btn"
                        style={{ background: "#20b2a4", color: "#fff", padding: "0.5rem 1.25rem", margin: "0 auto" }}
                      >
                        Go to Lesson Sessions
                      </button>
                    </div>
                  ) : (
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "1rem" }}>
                      {tutorReports
                        .filter((rep) => {
                          if (!reportSearchQuery) return true;
                          const q = reportSearchQuery.toLowerCase();
                          return (
                            rep.subject?.toLowerCase().includes(q) ||
                            rep.topics_covered?.toLowerCase().includes(q) ||
                            rep.student?.student_name?.toLowerCase().includes(q)
                          );
                        })
                        .map((rep) => (
                          <div key={rep.id} className="dash-card" style={{ padding: "1.2rem", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                              <div>
                                <span style={{ fontWeight: 800, color: "#0f172a", fontSize: "0.95rem" }}>{rep.subject}</span>
                                <div style={{ fontSize: "0.74rem", color: "#64748b" }}>
                                  📅 {rep.date} • {rep.student?.student_name || "Student"}
                                </div>
                              </div>
                              <span style={{ fontSize: "0.8rem", color: "#f59e0b", fontWeight: 700 }}>
                                {"★".repeat(Math.min(5, Math.max(1, Number(rep.student_engagement) || 5)))}
                              </span>
                            </div>

                            <div style={{ background: "#f8fafc", padding: "0.65rem 0.8rem", borderRadius: "8px", fontSize: "0.8rem", color: "#334155", lineHeight: 1.5 }}>
                              <strong>Topics:</strong> {rep.topics_covered}
                            </div>

                            {rep.notes_for_parents && (
                              <div style={{ fontSize: "0.75rem", color: "#0369a1", background: "#f0f9ff", padding: "0.4rem 0.65rem", borderRadius: "6px" }}>
                                💬 {rep.notes_for_parents}
                              </div>
                            )}

                            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "auto" }}>
                              <button
                                onClick={() => setSelectedReportView(rep)}
                                className="action-btn"
                                style={{ background: "#f0fdf9", color: "#0d9488", border: "1px solid #99f6e4", fontSize: "0.75rem" }}
                              >
                                View Details
                              </button>
                            </div>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              )}

              {/* ══════════════ MONTHLY PROGRESS REPORTS TAB ══════════════ */}
              {activeTab === "monthly_reports" && (
                <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }} className="page-enter">
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.8rem" }}>
                    <div>
                      <h2 style={{ fontSize: "1.15rem", fontWeight: 800, color: "#0f172a", margin: 0 }}>
                        Monthly Progress Reports
                      </h2>
                      <p style={{ fontSize: "0.78rem", color: "#64748b", margin: "0.15rem 0 0" }}>
                        Draft or submit monthly progress summaries for admin review before they are published to parents
                      </p>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: "0.55rem", flexWrap: "wrap" }}>
                      <button
                        type="button"
                        onClick={() => fetchMonthlyReports({ page: monthlyReportsPage })}
                        disabled={loadingMonthlyReports}
                        style={{ padding: "0.45rem 0.85rem", borderRadius: "8px", background: "#fff", border: "1px solid #cbd5e1", fontSize: "0.8rem", fontWeight: 600, color: "#475569", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "0.35rem" }}
                      >
                        <RefreshCw size={13} className={loadingMonthlyReports ? "spin" : ""} /> Refresh
                      </button>
                      <button
                        type="button"
                        onClick={() => openCreateMonthlyReportModal()}
                        className="action-btn"
                        style={{ background: "linear-gradient(135deg,#20b2a4,#0d9488)", color: "#fff", padding: "0.5rem 1rem", fontSize: "0.82rem" }}
                      >
                        <Plus size={15} /> Write Monthly Report
                      </button>
                    </div>
                  </div>

                  {/* Filter Bar */}
                  <div className="dash-card" style={{ padding: "0.95rem 1.2rem", display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0.75rem", justifyContent: "space-between" }}>
                    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0.6rem" }}>
                      <select
                        value={monthlyFilterStudentId}
                        onChange={(e) => {
                          const val = e.target.value;
                          setMonthlyFilterStudentId(val);
                          setMonthlyReportsPage(1);
                          fetchMonthlyReports({ student_id: val, page: 1 });
                        }}
                        style={{ padding: "0.4rem 0.7rem", borderRadius: "8px", border: "1.5px solid #e2e8f0", fontSize: "0.8rem", fontWeight: 600, color: "#0f172a", background: "#fff", outline: "none" }}
                      >
                        <option value="all">All Assigned Students</option>
                        {students.map((st) => (
                          <option key={st.id} value={String(st.id)}>
                            {st.student_name}
                          </option>
                        ))}
                      </select>

                      <div style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem" }}>
                        <input
                          type="month"
                          value={monthlyFilterMonth}
                          onChange={(e) => {
                            const val = e.target.value;
                            setMonthlyFilterMonth(val);
                            setMonthlyReportsPage(1);
                            fetchMonthlyReports({ report_month: val, page: 1 });
                          }}
                          style={{ padding: "0.36rem 0.65rem", borderRadius: "8px", border: "1.5px solid #e2e8f0", fontSize: "0.8rem", color: "#0f172a", background: "#fff", outline: "none" }}
                        />
                        {monthlyFilterMonth && (
                          <button
                            type="button"
                            onClick={() => {
                              setMonthlyFilterMonth("");
                              setMonthlyReportsPage(1);
                              fetchMonthlyReports({ report_month: "", page: 1 });
                            }}
                            style={{ background: "#f1f5f9", border: "none", borderRadius: "6px", padding: "0.35rem 0.55rem", fontSize: "0.72rem", fontWeight: 700, color: "#475569", cursor: "pointer" }}
                          >
                            Clear
                          </button>
                        )}
                      </div>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", flexWrap: "wrap" }}>
                      {(["all", "draft", "submitted", "published"] as const).map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => {
                            setMonthlyFilterStatus(st);
                            setMonthlyReportsPage(1);
                            fetchMonthlyReports({ status: st, page: 1 });
                          }}
                          style={{
                            padding: "0.32rem 0.75rem",
                            borderRadius: "20px",
                            border: monthlyFilterStatus === st ? "1.5px solid #20b2a4" : "1px solid #e2e8f0",
                            background: monthlyFilterStatus === st ? "#e8f8f7" : "#fff",
                            color: monthlyFilterStatus === st ? "#0d9488" : "#475569",
                            fontSize: "0.75rem",
                            fontWeight: 700,
                            textTransform: "capitalize",
                            cursor: "pointer",
                          }}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Reports List */}
                  {loadingMonthlyReports ? (
                    <div style={{ padding: "3rem", textAlign: "center", color: "#64748b" }}>
                      <div style={{ width: "28px", height: "28px", border: "2.5px solid #20b2a4", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.7s linear infinite", margin: "0 auto 0.6rem" }} />
                      <span style={{ fontSize: "0.82rem" }}>Loading monthly reports…</span>
                    </div>
                  ) : monthlyReports.length === 0 ? (
                    <div className="dash-card" style={{ padding: "3rem 1.5rem", textAlign: "center", color: "#94a3b8" }}>
                      <CalendarClock size={38} color="#cbd5e1" style={{ margin: "0 auto 0.8rem" }} />
                      <div style={{ fontSize: "0.95rem", fontWeight: 700, color: "#475569" }}>No Monthly Reports Found</div>
                      <div style={{ fontSize: "0.78rem", color: "#94a3b8", marginTop: "0.25rem", maxWidth: "450px", margin: "0.25rem auto 1rem" }}>
                        Create a monthly progress report to summarize a student&apos;s achievements, strengths, and goals for next month.
                      </div>
                      <button
                        type="button"
                        onClick={() => openCreateMonthlyReportModal()}
                        className="action-btn"
                        style={{ background: "#20b2a4", color: "#fff", padding: "0.5rem 1.25rem", margin: "0 auto" }}
                      >
                        <Plus size={14} /> Write Monthly Report
                      </button>
                    </div>
                  ) : (
                    <>
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(330px, 1fr))", gap: "1rem" }}>
                        {monthlyReports.map((rep) => {
                          const stBadge = statusStyle[rep.status] || statusStyle.draft;
                          const isPublished = rep.status === "published";
                          return (
                            <div key={rep.id} className="dash-card" style={{ padding: "1.2rem", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                              <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "0.5rem" }}>
                                <div>
                                  <div style={{ display: "flex", alignItems: "center", gap: "0.45rem", flexWrap: "wrap" }}>
                                    <span style={{ fontWeight: 800, color: "#0f172a", fontSize: "0.95rem" }}>{rep.subject}</span>
                                    <span style={{ fontSize: "0.68rem", fontWeight: 700, padding: "0.14rem 0.5rem", borderRadius: "20px", background: stBadge.bg, color: stBadge.color, border: `1px solid ${stBadge.border}`, textTransform: "capitalize" }}>
                                      {stBadge.label}
                                    </span>
                                  </div>
                                  <div style={{ fontSize: "0.75rem", color: "#64748b", marginTop: "0.2rem" }}>
                                    📅 {rep.report_month} • <strong>{rep.student?.student_name || `Student #${rep.student_id}`}</strong>
                                    {rep.student?.level ? ` (${rep.student.level})` : ""}
                                  </div>
                                </div>

                                {rep.overall_rating && (
                                  <span style={{ fontSize: "0.78rem", color: "#f59e0b", fontWeight: 800, whiteSpace: "nowrap" }}>
                                    {"★".repeat(Math.min(5, Math.max(1, Number(rep.overall_rating) || 5)))}
                                  </span>
                                )}
                              </div>

                              <div style={{ background: "#f8fafc", padding: "0.65rem 0.8rem", borderRadius: "8px", fontSize: "0.8rem", color: "#334155", lineHeight: 1.5 }}>
                                {rep.overall_progress}
                              </div>

                              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem", flexWrap: "wrap", fontSize: "0.72rem", color: "#64748b" }}>
                                {rep.homework_completion && (
                                  <span style={{ background: "#f0fdf9", color: "#0d9488", border: "1px solid #99f6e4", padding: "0.12rem 0.5rem", borderRadius: "12px", fontWeight: 700, textTransform: "capitalize" }}>
                                    Homework: {rep.homework_completion.replace(/_/g, " ")}
                                  </span>
                                )}
                                <span>
                                  {rep.status === "published" && rep.published_at
                                    ? `Published ${new Date(rep.published_at).toLocaleDateString()}`
                                    : rep.submitted_at
                                      ? `Submitted ${new Date(rep.submitted_at).toLocaleDateString()}`
                                      : "Saved as draft"}
                                </span>
                              </div>

                              <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.5rem", marginTop: "auto", borderTop: "1px solid #f1f5f9", paddingTop: "0.7rem" }}>
                                {!isPublished && (
                                  <button
                                    type="button"
                                    onClick={() => openCreateMonthlyReportModal(rep.student_id, rep)}
                                    className="action-btn"
                                    style={{ background: "#fff", color: "#475569", border: "1px solid #cbd5e1", fontSize: "0.75rem" }}
                                  >
                                    <Edit3 size={12} /> Edit
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => openViewMonthlyReport(rep)}
                                  className="action-btn"
                                  style={{ background: "#f0fdf9", color: "#0d9488", border: "1px solid #99f6e4", fontSize: "0.75rem" }}
                                >
                                  View Full Report
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {monthlyReportsLastPage > 1 && (
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: "0.8rem", color: "#64748b" }}>
                          <span>Total: {monthlyReportsTotal} report{monthlyReportsTotal === 1 ? "" : "s"}</span>
                          <div style={{ display: "flex", gap: "0.4rem" }}>
                            <button
                              type="button"
                              disabled={monthlyReportsPage <= 1}
                              onClick={() => fetchMonthlyReports({ page: monthlyReportsPage - 1 })}
                              style={{ padding: "0.35rem 0.75rem", borderRadius: "6px", border: "1px solid #cbd5e1", background: "#fff", cursor: monthlyReportsPage <= 1 ? "not-allowed" : "pointer" }}
                            >
                              Previous
                            </button>
                            <button
                              type="button"
                              disabled={monthlyReportsPage >= monthlyReportsLastPage}
                              onClick={() => fetchMonthlyReports({ page: monthlyReportsPage + 1 })}
                              style={{ padding: "0.35rem 0.75rem", borderRadius: "6px", border: "1px solid #cbd5e1", background: "#fff", cursor: monthlyReportsPage >= monthlyReportsLastPage ? "not-allowed" : "pointer" }}
                            >
                              Next
                            </button>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}

              {/* ══════════════ CHANGE REQUESTS TAB ══════════════ */}
              {activeTab === "requests" && (
                <div style={{ display: "flex", flexDirection: "column", gap: "1.35rem" }} className="page-enter">
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.8rem" }}>
                    <div>
                      <h2 style={{ fontSize: "1.15rem", fontWeight: 800, color: "#0f172a", margin: 0 }}>
                        Session Change Requests
                      </h2>
                      <p style={{ fontSize: "0.78rem", color: "#64748b", margin: "0.15rem 0 0" }}>
                        Track your reschedule and cancellation requests submitted for admin review
                      </p>
                    </div>

                    <button
                      onClick={fetchChangeRequests}
                      disabled={loadingChangeRequests}
                      style={{
                        padding: "0.45rem 0.85rem",
                        borderRadius: "8px",
                        background: "#fff",
                        border: "1px solid #cbd5e1",
                        fontSize: "0.8rem",
                        fontWeight: 600,
                        color: "#475569",
                        cursor: loadingChangeRequests ? "not-allowed" : "pointer",
                        display: "flex",
                        alignItems: "center",
                        gap: "0.35rem",
                      }}
                    >
                      <RefreshCw size={13} style={{ animation: loadingChangeRequests ? "spin 0.8s linear infinite" : "none" }} />
                      <span>Refresh</span>
                    </button>
                  </div>

                  {/* Summary Metric Cards */}
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "0.85rem" }}>
                    <div className="dash-card" style={{ padding: "1rem 1.2rem", borderLeft: "4px solid #0d9488" }}>
                      <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "#64748b", textTransform: "uppercase" }}>Total Requests</div>
                      <div style={{ fontSize: "1.5rem", fontWeight: 800, color: "#0f172a", marginTop: "0.2rem" }}>
                        {changeRequests.length}
                      </div>
                    </div>

                    <div className="dash-card" style={{ padding: "1rem 1.2rem", borderLeft: "4px solid #f59e0b", background: "#fffdfa" }}>
                      <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "#b45309", textTransform: "uppercase" }}>Awaiting Review</div>
                      <div style={{ fontSize: "1.5rem", fontWeight: 800, color: "#b45309", marginTop: "0.2rem" }}>
                        {changeRequests.filter((r) => r.status === "pending").length}
                      </div>
                    </div>

                    <div className="dash-card" style={{ padding: "1rem 1.2rem", borderLeft: "4px solid #10b981", background: "#fafffd" }}>
                      <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "#047857", textTransform: "uppercase" }}>Approved</div>
                      <div style={{ fontSize: "1.5rem", fontWeight: 800, color: "#047857", marginTop: "0.2rem" }}>
                        {changeRequests.filter((r) => r.status === "approved").length}
                      </div>
                    </div>

                    <div className="dash-card" style={{ padding: "1rem 1.2rem", borderLeft: "4px solid #ef4444", background: "#fffafa" }}>
                      <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "#b91c1c", textTransform: "uppercase" }}>Declined</div>
                      <div style={{ fontSize: "1.5rem", fontWeight: 800, color: "#b91c1c", marginTop: "0.2rem" }}>
                        {changeRequests.filter((r) => r.status === "rejected").length}
                      </div>
                    </div>
                  </div>

                  {/* Filter tabs */}
                  <div style={{ display: "flex", gap: "0.45rem", flexWrap: "wrap", alignItems: "center" }}>
                    {(["all", "pending", "approved", "rejected"] as const).map((st) => {
                      const count = st === "all" ? changeRequests.length : changeRequests.filter((r) => r.status === st).length;
                      const isActive = changeRequestFilter === st;
                      return (
                        <button
                          key={st}
                          onClick={() => setChangeRequestFilter(st)}
                          style={{
                            padding: "0.4rem 0.85rem",
                            borderRadius: "20px",
                            border: isActive ? "1.5px solid #20b2a4" : "1px solid #e2e8f0",
                            background: isActive ? "#e8f8f7" : "#fff",
                            color: isActive ? "#0d9488" : "#475569",
                            fontSize: "0.78rem",
                            fontWeight: 700,
                            cursor: "pointer",
                            textTransform: "capitalize",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "0.35rem",
                          }}
                        >
                          <span>{st}</span>
                          <span style={{ fontSize: "0.7rem", opacity: 0.85 }}>({count})</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Requests List */}
                  {loadingChangeRequests ? (
                    <div className="dash-card" style={{ padding: "3rem", textAlign: "center", color: "#64748b" }}>
                      <div style={{ width: "28px", height: "28px", border: "2.5px solid #20b2a4", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.7s linear infinite", margin: "0 auto 0.6rem" }} />
                      <span style={{ fontSize: "0.82rem" }}>Loading change requests…</span>
                    </div>
                  ) : changeRequests.filter((r) => changeRequestFilter === "all" || r.status === changeRequestFilter).length === 0 ? (
                    <div className="dash-card" style={{ padding: "3.5rem 1.5rem", textAlign: "center", color: "#94a3b8" }}>
                      <RotateCcw size={38} color="#cbd5e1" style={{ margin: "0 auto 0.8rem" }} />
                      <div style={{ fontSize: "0.95rem", fontWeight: 700, color: "#475569" }}>No change requests found</div>
                      <div style={{ fontSize: "0.8rem", color: "#94a3b8", marginTop: "0.3rem", maxWidth: "420px", margin: "0.3rem auto 0" }}>
                        {changeRequestFilter !== "all"
                          ? `There are no change requests with '${changeRequestFilter}' status.`
                          : "You haven't submitted any reschedule or cancellation requests yet. You can request changes directly from your 'My Schedule' or 'All Sessions' tabs."}
                      </div>
                    </div>
                  ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: "0.9rem" }}>
                      {changeRequests
                        .filter((r) => changeRequestFilter === "all" || r.status === changeRequestFilter)
                        .map((req) => {
                          const isReschedule = req.request_type === "reschedule";
                          const isPending = req.status === "pending";
                          const isApproved = req.status === "approved";
                          const isRejected = req.status === "rejected";

                          return (
                            <div
                              key={req.id}
                              className="dash-card"
                              style={{
                                padding: "1.25rem 1.4rem",
                                display: "flex",
                                flexDirection: "column",
                                gap: "0.85rem",
                                borderLeft: isPending ? "4px solid #f59e0b" : isApproved ? "4px solid #10b981" : "4px solid #ef4444",
                              }}
                            >
                              {/* Header row */}
                              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem" }}>
                                <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
                                  <span
                                    style={{
                                      fontSize: "0.74rem",
                                      fontWeight: 800,
                                      padding: "0.2rem 0.6rem",
                                      borderRadius: "6px",
                                      background: isReschedule ? "#e0f2fe" : "#fee2e2",
                                      color: isReschedule ? "#0369a1" : "#991b1b",
                                      textTransform: "uppercase",
                                      letterSpacing: "0.03em",
                                    }}
                                  >
                                    {isReschedule ? "Reschedule Request" : "Cancellation Request"}
                                  </span>

                                  <span style={{ fontSize: "0.78rem", color: "#64748b", fontWeight: 600 }}>
                                    Request #{req.id} • Session #{req.lesson_session_id}
                                  </span>
                                </div>

                                <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
                                  <span
                                    style={{
                                      fontSize: "0.72rem",
                                      fontWeight: 800,
                                      padding: "0.22rem 0.65rem",
                                      borderRadius: "20px",
                                      ...statusStyle[req.status],
                                      display: "inline-flex",
                                      alignItems: "center",
                                      gap: "0.3rem",
                                    }}
                                  >
                                    {isPending && <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#b45309" }} />}
                                    {isApproved && "✓ "}
                                    {isRejected && "✕ "}
                                    {isPending ? "Awaiting Admin Review" : req.status}
                                  </span>

                                  {req.created_at && (
                                    <span style={{ fontSize: "0.72rem", color: "#94a3b8" }}>
                                      {new Date(req.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                                    </span>
                                  )}
                                </div>
                              </div>

                              {/* Lesson and Proposed Details */}
                              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "0.85rem", background: "#f8fafc", padding: "0.85rem 1rem", borderRadius: "10px", border: "1px solid #f1f5f9" }}>
                                <div>
                                  <div style={{ fontSize: "0.7rem", fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.03em" }}>Original Lesson Session</div>
                                  <div style={{ fontWeight: 800, fontSize: "0.92rem", color: "#0f172a", marginTop: "0.15rem" }}>
                                    {req.session?.student?.student_name || "Student"} • {req.session?.subject || "Subject"}
                                  </div>
                                  <div style={{ fontSize: "0.76rem", color: "#475569", marginTop: "0.1rem" }}>
                                    📅 {req.session?.date ? new Date(req.session.date).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }) : "Scheduled Session"} • 🕒 {req.session?.start_time?.slice(0, 5)} - {req.session?.end_time?.slice(0, 5)}
                                  </div>
                                </div>

                                {isReschedule && (
                                  <div>
                                    <div style={{ fontSize: "0.7rem", fontWeight: 700, color: "#0369a1", textTransform: "uppercase", letterSpacing: "0.03em" }}>Proposed New Schedule</div>
                                    <div style={{ fontWeight: 800, fontSize: "0.92rem", color: "#0369a1", marginTop: "0.15rem" }}>
                                      📅 {req.proposed_date ? new Date(req.proposed_date).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" }) : "—"}
                                    </div>
                                    <div style={{ fontSize: "0.76rem", color: "#0284c7", fontWeight: 700, marginTop: "0.1rem" }}>
                                      🕒 {req.proposed_start_time?.slice(0, 5)} {req.proposed_end_time ? `- ${req.proposed_end_time.slice(0, 5)}` : ""}
                                    </div>
                                  </div>
                                )}
                              </div>

                              {/* Reason provided by tutor */}
                              <div style={{ fontSize: "0.82rem", color: "#334155" }}>
                                <strong style={{ color: "#0f172a" }}>Reason: </strong>
                                <span style={{ fontStyle: "italic", color: "#475569" }}>"{req.reason}"</span>
                              </div>

                              {/* Admin notes if provided */}
                              {req.admin_notes && (
                                <div style={{ background: isApproved ? "#f0fdf9" : "#fef2f2", border: isApproved ? "1px solid #99f6e4" : "1px solid #fecaca", borderRadius: "8px", padding: "0.6rem 0.85rem", fontSize: "0.78rem", color: isApproved ? "#065f46" : "#991b1b" }}>
                                  <strong>Admin Feedback: </strong> {req.admin_notes}
                                </div>
                              )}
                            </div>
                          );
                        })}
                    </div>
                  )}
                </div>
              )}

              {/* ══════════════ TEACHING LOG & HOURS TAB ══════════════ */}
              {activeTab === "payouts" && (
                <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }} className="page-enter">
                  {/* Header */}
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.75rem" }}>
                    <div>
                      <h2 style={{ fontSize: "1.1rem", fontWeight: 800, color: "#0f172a", margin: 0, display: "flex", alignItems: "center", gap: "0.5rem" }}>
                        <Clock size={20} color="#0d9488" />
                        Monthly Teaching Log & Hours
                      </h2>
                      <p style={{ fontSize: "0.78rem", color: "#64748b", margin: "0.15rem 0 0" }}>
                        Summary of your completed lesson sessions and recorded teaching duration
                      </p>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
                      <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "#334155" }}>Month:</span>
                      <input
                        type="month"
                        value={payoutMonth}
                        onChange={(e) => {
                          const m = e.target.value;
                          setPayoutMonth(m);
                          fetchTutorPayouts(m);
                        }}
                        style={{
                          padding: "0.4rem 0.65rem",
                          borderRadius: "8px",
                          border: "1.5px solid #cbd5e1",
                          fontSize: "0.82rem",
                          fontWeight: 700,
                          color: "#0f172a",
                          cursor: "pointer",
                          outline: "none",
                        }}
                      />
                      <button
                        onClick={() => fetchTutorPayouts(payoutMonth)}
                        disabled={loadingPayoutData}
                        style={{
                          background: "#f1f5f9",
                          border: "1px solid #e2e8f0",
                          borderRadius: "6px",
                          padding: "0.4rem 0.7rem",
                          fontSize: "0.76rem",
                          fontWeight: 600,
                          color: "#475569",
                          cursor: loadingPayoutData ? "not-allowed" : "pointer",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "0.35rem",
                        }}
                      >
                        <RefreshCw size={13} className={loadingPayoutData ? "spin" : ""} /> Refresh
                      </button>
                    </div>
                  </div>

                  {/* Summary Stat Cards */}
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1rem" }}>
                    <div className="dash-card" style={{ padding: "1.1rem 1.25rem", borderLeft: "4px solid #0284c7" }}>
                      <div style={{ fontSize: "0.68rem", fontWeight: 700, color: "#64748b", textTransform: "uppercase" }}>Total Hours</div>
                      <div style={{ fontSize: "1.55rem", fontWeight: 800, color: "#0284c7", marginTop: "0.2rem" }}>
                        {payoutData?.summary?.total_hours ?? 0}
                      </div>
                      <div style={{ fontSize: "0.7rem", color: "#94a3b8", marginTop: "0.25rem" }}>completed this month</div>
                    </div>
                    <div className="dash-card" style={{ padding: "1.1rem 1.25rem", borderLeft: "4px solid #10b981" }}>
                      <div style={{ fontSize: "0.68rem", fontWeight: 700, color: "#64748b", textTransform: "uppercase" }}>Completed Sessions</div>
                      <div style={{ fontSize: "1.55rem", fontWeight: 800, color: "#059669", marginTop: "0.2rem" }}>
                        {payoutData?.summary?.completed_sessions ?? 0}
                      </div>
                      <div style={{ fontSize: "0.7rem", color: "#94a3b8", marginTop: "0.25rem" }}>
                        of {payoutData?.summary?.total_sessions ?? payoutData?.summary?.total_scheduled ?? 0} scheduled
                      </div>
                    </div>
                  </div>

                  {/* Itemised Sessions Table */}
                  <div className="dash-card" style={{ overflow: "hidden" }}>
                    <div style={{ padding: "1rem 1.25rem", borderBottom: "1px solid #f1f5f9", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <h3 style={{ margin: 0, fontSize: "0.9rem", fontWeight: 800, color: "#0f172a", display: "flex", alignItems: "center", gap: "0.4rem" }}>
                        <Clock size={16} color="#0d9488" />
                        Session Log Breakdown
                        <span style={{ fontSize: "0.72rem", background: "#f0fdf9", color: "#0d9488", border: "1px solid #99f6e4", padding: "0.1rem 0.45rem", borderRadius: "10px", fontWeight: 700 }}>
                          {payoutData?.sessions?.length ?? 0} sessions
                        </span>
                      </h3>
                    </div>

                    {loadingPayoutData ? (
                      <div style={{ padding: "3rem", textAlign: "center", color: "#64748b" }}>
                        <div style={{ width: "28px", height: "28px", border: "2.5px solid #20b2a4", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.7s linear infinite", margin: "0 auto 0.6rem" }} />
                        <span style={{ fontSize: "0.82rem" }}>Loading session log for {payoutMonth}…</span>
                      </div>
                    ) : !payoutData?.sessions || payoutData.sessions.length === 0 ? (
                      <div style={{ padding: "3.5rem 1.5rem", textAlign: "center" }}>
                        <Clock size={38} color="#cbd5e1" style={{ margin: "0 auto 0.75rem", display: "block" }} />
                        <div style={{ fontSize: "0.95rem", fontWeight: 700, color: "#475569" }}>No sessions recorded for {payoutMonth}</div>
                        <div style={{ fontSize: "0.8rem", color: "#94a3b8", marginTop: "0.3rem" }}>
                          Sessions appear here once completed with recorded attendance.
                        </div>
                      </div>
                    ) : (
                      <div style={{ overflowX: "auto" }}>
                        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.8rem" }}>
                          <thead>
                            <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
                              {["Date & Time", "Duration", "Student & Subject", "Status", "Attendance", "Report"].map((h) => (
                                <th key={h} style={{ padding: "0.65rem 1rem", textAlign: "left", fontSize: "0.68rem", fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.04em", whiteSpace: "nowrap" }}>
                                  {h}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {payoutData.sessions.map((sess, idx) => (
                              <tr
                                key={sess.session_id || idx}
                                style={{ borderBottom: idx < payoutData.sessions.length - 1 ? "1px solid #f1f5f9" : "none" }}
                              >
                                <td style={{ padding: "0.75rem 1rem" }}>
                                  <div style={{ fontWeight: 700, color: "#0f172a" }}>{sess.date}</div>
                                  <div style={{ fontSize: "0.7rem", color: "#64748b", marginTop: "0.1rem" }}>
                                    {sess.start_time?.slice(0, 5)} – {sess.end_time?.slice(0, 5)}
                                  </div>
                                </td>
                                <td style={{ padding: "0.75rem 1rem", fontWeight: 700, color: "#334155" }}>
                                  {sess.duration_hours} hr{Number(sess.duration_hours) !== 1 ? "s" : ""}
                                </td>
                                <td style={{ padding: "0.75rem 1rem" }}>
                                  <div style={{ fontWeight: 700, color: "#0f172a" }}>{sess.student_name}</div>
                                  <div style={{ fontSize: "0.7rem", color: "#0d9488", marginTop: "0.1rem" }}>{sess.subject}</div>
                                </td>
                                <td style={{ padding: "0.75rem 1rem" }}>
                                  <span style={{
                                    fontSize: "0.68rem",
                                    fontWeight: 700,
                                    padding: "0.15rem 0.5rem",
                                    borderRadius: "10px",
                                    background: sess.status === "completed" ? "#dcfce7" : "#f1f5f9",
                                    color: sess.status === "completed" ? "#15803d" : "#475569",
                                    textTransform: "capitalize",
                                  }}>
                                    {sess.status}
                                  </span>
                                </td>
                                <td style={{ padding: "0.75rem 1rem" }}>
                                  <span style={{
                                    fontSize: "0.72rem",
                                    fontWeight: 700,
                                    color: sess.attendance_status === "present" ? "#059669" : sess.attendance_status === "absent" ? "#dc2626" : "#b45309",
                                    textTransform: "capitalize",
                                  }}>
                                    {sess.attendance_status || "—"}
                                  </span>
                                </td>
                                <td style={{ padding: "0.75rem 1rem" }}>
                                  {sess.report_submitted ? (
                                    <span style={{ color: "#059669", fontWeight: 700, fontSize: "0.74rem", display: "flex", alignItems: "center", gap: "0.25rem" }}>
                                      <CheckCircle2 size={13} /> Submitted
                                    </span>
                                  ) : (
                                    <span style={{ color: "#94a3b8", fontSize: "0.74rem" }}>Pending</span>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                          {/* Totals row */}
                          <tfoot>
                            <tr style={{ background: "#f0fdf9", borderTop: "2px solid #a7f3d0" }}>
                              <td colSpan={1} style={{ padding: "0.75rem 1rem", fontWeight: 800, color: "#0f172a", fontSize: "0.82rem" }}>
                                Month Total
                              </td>
                              <td style={{ padding: "0.75rem 1rem", fontWeight: 800, color: "#0284c7" }}>
                                {payoutData.summary.total_hours} hrs
                              </td>
                              <td colSpan={4} style={{ padding: "0.75rem 1rem", fontSize: "0.74rem", color: "#64748b" }}>
                                {payoutData.summary.completed_sessions} completed sessions
                              </td>
                            </tr>
                          </tfoot>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* ══════════════ HOMEWORK TAB ══════════════ */}
              {activeTab === "homework" && (
                <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }} className="page-enter">
                  {/* Top Bar */}
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "1rem" }}>
                    <div>
                      <h2 style={{ fontSize: "1.15rem", fontWeight: 800, color: "#0f172a", margin: 0 }}>
                        Homework &amp; Assignments
                      </h2>
                      <p style={{ fontSize: "0.78rem", color: "#64748b", margin: "0.15rem 0 0" }}>
                        Assign homework tasks to your students, review submissions, and provide scores and feedback
                      </p>
                    </div>

                    <button
                      onClick={() => {
                        setAssignmentError(null);
                        setShowAssignmentModal(true);
                      }}
                      className="action-btn"
                      style={{ background: "#20b2a4", color: "#fff", padding: "0.55rem 1.1rem", fontSize: "0.85rem", boxShadow: "0 2px 6px rgba(32,178,164,0.3)" }}
                    >
                      <Plus size={16} /> Assign New Homework
                    </button>
                  </div>

                  {/* Summary Metric Cards */}
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1rem" }}>
                    <div className="dash-card" style={{ padding: "1.1rem 1.25rem" }}>
                      <span style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: 600 }}>Total Assignments</span>
                      <div style={{ fontSize: "1.5rem", fontWeight: 800, color: "#0f172a", marginTop: "0.2rem" }}>{assignments.length}</div>
                    </div>
                    <div className="dash-card" style={{ padding: "1.1rem 1.25rem" }}>
                      <span style={{ fontSize: "0.75rem", color: "#b45309", fontWeight: 600 }}>Awaiting Grading</span>
                      <div style={{ fontSize: "1.5rem", fontWeight: 800, color: "#b45309", marginTop: "0.2rem" }}>
                        {assignments.filter((a) => a.status === "submitted").length}
                      </div>
                    </div>
                    <div className="dash-card" style={{ padding: "1.1rem 1.25rem" }}>
                      <span style={{ fontSize: "0.75rem", color: "#065f46", fontWeight: 600 }}>Graded</span>
                      <div style={{ fontSize: "1.5rem", fontWeight: 800, color: "#065f46", marginTop: "0.2rem" }}>
                        {assignments.filter((a) => a.status === "graded").length}
                      </div>
                    </div>
                    <div className="dash-card" style={{ padding: "1.1rem 1.25rem" }}>
                      <span style={{ fontSize: "0.75rem", color: "#1d4ed8", fontWeight: 600 }}>Pending Student Submission</span>
                      <div style={{ fontSize: "1.5rem", fontWeight: 800, color: "#1d4ed8", marginTop: "0.2rem" }}>
                        {assignments.filter((a) => a.status === "assigned").length}
                      </div>
                    </div>
                  </div>

                  {/* Filters Bar */}
                  <div className="dash-card" style={{ padding: "0.75rem 1rem", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.75rem" }}>
                    <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", alignItems: "center" }}>
                      {/* Status Pills */}
                      <div style={{ display: "flex", gap: "0.35rem", flexWrap: "wrap" }}>
                        {(["all", "assigned", "submitted", "graded", "overdue"] as const).map((st) => (
                          <button
                            key={st}
                            onClick={() => {
                              setAssignmentFilter(st);
                              fetchAssignments(st);
                            }}
                            style={{
                              padding: "0.35rem 0.8rem",
                              borderRadius: "6px",
                              border: "none",
                              background: assignmentFilter === st ? "#20b2a4" : "#f1f5f9",
                              color: assignmentFilter === st ? "#fff" : "#475569",
                              fontSize: "0.76rem",
                              fontWeight: 700,
                              cursor: "pointer",
                              textTransform: "capitalize",
                            }}
                          >
                            {st === "all" ? "All Assignments" : st}
                          </button>
                        ))}
                      </div>

                      {/* Student Filter Dropdown */}
                      <select
                        value={assignmentStudentFilter}
                        onChange={(e) => {
                          const sId = e.target.value;
                          setAssignmentStudentFilter(sId);
                          fetchAssignments(undefined, sId);
                        }}
                        style={{
                          padding: "0.35rem 0.65rem",
                          borderRadius: "6px",
                          border: "1px solid #cbd5e1",
                          background: "#fff",
                          color: "#334155",
                          fontSize: "0.76rem",
                          fontWeight: 600,
                          cursor: "pointer",
                          outline: "none",
                        }}
                      >
                        <option value="all">All Students</option>
                        {students.map((st) => (
                          <option key={st.id} value={st.id}>
                            {st.student_name} (#{st.id})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                      <input
                        type="text"
                        placeholder="Search title, student..."
                        value={assignmentSearch}
                        onChange={(e) => setAssignmentSearch(e.target.value)}
                        style={{
                          padding: "0.35rem 0.65rem",
                          borderRadius: "6px",
                          border: "1px solid #cbd5e1",
                          fontSize: "0.76rem",
                          outline: "none",
                          width: "160px",
                        }}
                      />
                      <button
                        onClick={() => fetchAssignments()}
                        style={{ background: "none", border: "1px solid #e2e8f0", borderRadius: "6px", padding: "0.35rem 0.75rem", fontSize: "0.76rem", color: "#64748b", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "0.35rem" }}
                      >
                        <RefreshCw size={13} /> Refresh
                      </button>
                    </div>
                  </div>

                  {/* Assignment Cards List */}
                  {loadingAssignments ? (
                    <div className="dash-card" style={{ padding: "3rem", textAlign: "center", color: "#64748b" }}>
                      <div style={{ width: "24px", height: "24px", border: "3px solid #20b2a4", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.8s linear infinite", margin: "0 auto 0.75rem" }} />
                      Loading homework assignments…
                    </div>
                  ) : assignments.length === 0 ? (
                    <div className="dash-card" style={{ padding: "3.5rem 1.5rem", textAlign: "center" }}>
                      <div style={{ width: "56px", height: "56px", borderRadius: "50%", background: "#e8f8f7", color: "#0d9488", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 1rem" }}>
                        <BookOpen size={26} />
                      </div>
                      <h3 style={{ fontSize: "1.05rem", fontWeight: 800, color: "#0f172a", margin: "0 0 0.35rem" }}>
                        No assignments found
                      </h3>
                      <p style={{ fontSize: "0.82rem", color: "#64748b", maxWidth: "420px", margin: "0 auto 1.25rem" }}>
                        {assignmentFilter !== "all"
                          ? `No assignments currently in "${assignmentFilter}" status.`
                          : assignmentStudentFilter !== "all"
                            ? "No assignments found for the selected student."
                            : "You haven't assigned any homework yet. Click below to create your first assignment."}
                      </p>
                      <button
                        onClick={() => {
                          setAssignmentError(null);
                          setShowAssignmentModal(true);
                        }}
                        className="action-btn"
                        style={{ background: "#20b2a4", color: "#fff", padding: "0.5rem 1.1rem" }}
                      >
                        <Plus size={15} /> Assign Homework
                      </button>
                    </div>
                  ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                      {assignments
                        .filter((item) => {
                          if (!assignmentSearch.trim()) return true;
                          const q = assignmentSearch.toLowerCase();
                          const title = (item.title || "").toLowerCase();
                          const desc = (item.description || "").toLowerCase();
                          const stName = (item.student?.student_name || item.student?.name || "").toLowerCase();
                          return title.includes(q) || desc.includes(q) || stName.includes(q);
                        })
                        .map((item) => {
                          const studentName = item.student?.student_name || item.student?.name || "Student #" + item.student_id;
                          const isOverdue = item.is_overdue || item.status === "overdue" || (item.status === "assigned" && new Date(item.due_date) < new Date());
                          const displayStatus = isOverdue && item.status === "assigned" ? "overdue" : item.status;
                          const submission = item.latest_submission || (item.submissions && item.submissions[0]);

                          return (
                            <div key={item.id} className="dash-card" style={{ padding: "1.35rem", display: "flex", flexDirection: "column", gap: "0.85rem" }}>
                              <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: "0.75rem" }}>
                                <div>
                                  <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", flexWrap: "wrap" }}>
                                    <span style={{ fontSize: "0.72rem", fontWeight: 800, padding: "0.2rem 0.55rem", borderRadius: "14px", ...statusStyle[displayStatus] }}>
                                      {displayStatus.toUpperCase()}
                                    </span>
                                    <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "#0d9488", background: "#e8f8f7", padding: "0.2rem 0.6rem", borderRadius: "12px" }}>
                                      Student: {studentName}
                                    </span>
                                    <span style={{ fontSize: "0.75rem", color: "#64748b" }}>
                                      Max Points: <strong>{item.max_points}</strong>
                                    </span>
                                  </div>
                                  <h3 style={{ fontSize: "1.05rem", fontWeight: 800, color: "#0f172a", margin: "0.4rem 0 0.2rem" }}>
                                    {item.title}
                                  </h3>
                                </div>

                                <div style={{ textAlign: "right", fontSize: "0.76rem" }}>
                                  <span style={{ color: isOverdue ? "#dc2626" : "#64748b", fontWeight: 600 }}>
                                    Due: {item.due_date_formatted || new Date(item.due_date).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                                  </span>
                                </div>
                              </div>

                              {/* Description */}
                              <p style={{ fontSize: "0.84rem", color: "#334155", margin: 0, lineHeight: 1.55, background: "#f8fafc", padding: "0.75rem", borderRadius: "8px", border: "1px solid #f1f5f9" }}>
                                {item.description}
                              </p>

                              {/* Tutor Attachment */}
                              {item.file_url && (
                                <div style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem" }}>
                                  <a
                                    href={item.file_url}
                                    target="_blank"
                                    rel="noreferrer"
                                    download
                                    style={{
                                      display: "inline-flex",
                                      alignItems: "center",
                                      gap: "0.35rem",
                                      padding: "0.35rem 0.75rem",
                                      borderRadius: "6px",
                                      background: "#e2e8f0",
                                      color: "#0f172a",
                                      fontSize: "0.76rem",
                                      fontWeight: 700,
                                      textDecoration: "none",
                                    }}
                                  >
                                    <Download size={13} /> Attached Worksheet ({item.file_name || "Download"})
                                  </a>
                                </div>
                              )}

                              {/* Submissions Section */}
                              {submission && (
                                <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: "8px", padding: "0.85rem", marginTop: "0.2rem" }}>
                                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem", marginBottom: "0.4rem" }}>
                                    <span style={{ fontSize: "0.78rem", fontWeight: 800, color: "#166534", display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
                                      <CheckCircle2 size={14} color="#16a34a" /> Student Submission Received
                                    </span>
                                    {submission.submitted_at && (
                                      <span style={{ fontSize: "0.72rem", color: "#15803d" }}>
                                        Submitted at: {new Date(submission.submitted_at).toLocaleString("en-GB")}
                                      </span>
                                    )}
                                  </div>
                                  {submission.content && (
                                    <p style={{ fontSize: "0.82rem", color: "#14532d", margin: "0.25rem 0 0.5rem", whiteSpace: "pre-wrap" }}>
                                      &ldquo;{submission.content}&rdquo;
                                    </p>
                                  )}
                                  {submission.file_url && (
                                    <a
                                      href={submission.file_url}
                                      target="_blank"
                                      rel="noreferrer"
                                      download
                                      style={{
                                        display: "inline-flex",
                                        alignItems: "center",
                                        gap: "0.35rem",
                                        padding: "0.3rem 0.7rem",
                                        borderRadius: "6px",
                                        background: "#16a34a",
                                        color: "#fff",
                                        fontSize: "0.75rem",
                                        fontWeight: 700,
                                        textDecoration: "none",
                                      }}
                                    >
                                      <Download size={13} /> Download Student Work ({submission.file_name || "Attachment"})
                                    </a>
                                  )}
                                </div>
                              )}

                              {/* Graded Feedback Box */}
                              {item.status === "graded" && item.grade != null && (
                                <div style={{ background: "#f8fafc", border: "1.5px solid #cbd5e1", borderRadius: "8px", padding: "0.85rem" }}>
                                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem" }}>
                                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                                      <span style={{ fontSize: "0.82rem", fontWeight: 800, color: "#065f46" }}>
                                        Score: {item.grade} / {item.max_points}
                                      </span>
                                      <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "#0d9488", background: "#e8f8f7", padding: "0.15rem 0.5rem", borderRadius: "10px" }}>
                                        {Math.round((Number(item.grade) / Number(item.max_points || 100)) * 100)}%
                                      </span>
                                    </div>
                                    {item.graded_at && (
                                      <span style={{ fontSize: "0.72rem", color: "#64748b" }}>
                                        Graded on: {new Date(item.graded_at).toLocaleDateString("en-GB")}
                                      </span>
                                    )}
                                  </div>
                                  {item.feedback && (
                                    <p style={{ fontSize: "0.82rem", color: "#475569", margin: "0.4rem 0 0", fontStyle: "italic" }}>
                                      Feedback: &ldquo;{item.feedback}&rdquo;
                                    </p>
                                  )}
                                </div>
                              )}

                              {/* Action Buttons */}
                              <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: "0.5rem", borderTop: "1px solid #f1f5f9", paddingTop: "0.75rem" }}>
                                {(item.status === "submitted" || (submission && item.status !== "graded")) && (
                                  <button
                                    onClick={() => {
                                      setGradeModalAssignment(item);
                                      setGradeForm({ grade: String(item.grade ?? ""), feedback: item.feedback || "" });
                                      setGradeError(null);
                                    }}
                                    className="action-btn"
                                    style={{ background: "#059669", color: "#fff", padding: "0.4rem 0.9rem" }}
                                  >
                                    <Award size={14} /> Grade Submission
                                  </button>
                                )}
                                {item.status === "graded" && (
                                  <button
                                    onClick={() => {
                                      setGradeModalAssignment(item);
                                      setGradeForm({ grade: String(item.grade ?? ""), feedback: item.feedback || "" });
                                      setGradeError(null);
                                    }}
                                    className="action-btn"
                                    style={{ background: "#fff", color: "#475569", border: "1px solid #cbd5e1", padding: "0.4rem 0.85rem" }}
                                  >
                                    <Edit3 size={13} /> Update Grade
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  )}
                </div>
              )}

              {/* ══════════════ CHAT / MESSAGES TAB ══════════════ */}
              {activeTab === "chat" && (
                <div style={{ display: "flex", flexDirection: "column", gap: "1rem", height: "calc(100vh - 170px)", minHeight: "560px" }} className="page-enter">
                  <div className="dash-card" style={{ flex: 1, display: "flex", overflow: "hidden" }}>
                    {/* Left Column: Conversations List */}
                    <div style={{ width: "320px", minWidth: "300px", borderRight: "1px solid #e2e8f0", display: "flex", flexDirection: "column", background: "#fff" }}>
                      {/* Left Header */}
                      <div style={{ padding: "1rem", borderBottom: "1px solid #f1f5f9", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                        <div>
                          <h3 style={{ fontSize: "0.95rem", fontWeight: 800, color: "#0f172a", margin: 0 }}>Messages</h3>
                          <span style={{ fontSize: "0.72rem", color: "#64748b" }}>Direct messaging with students</span>
                        </div>
                        <button
                          onClick={() => {
                            setShowNewConvModal(true);
                            setStudentModalSearch("");
                            fetchChatContacts();
                          }}
                          className="action-btn"
                          style={{ background: "#20b2a4", color: "#fff", padding: "0.35rem 0.65rem", fontSize: "0.75rem" }}
                          title="Start conversation with a student"
                        >
                          <Plus size={14} /> New Chat
                        </button>
                      </div>

                      {/* Search & Filter Header */}
                      <div style={{ padding: "0.65rem 0.85rem", borderBottom: "1px solid #f1f5f9", display: "flex", flexDirection: "column", gap: "0.45rem" }}>
                        <div className="search-box" style={{ padding: "0.35rem 0.65rem" }}>
                          <Search size={14} color="#94a3b8" />
                          <input
                            type="text"
                            placeholder="Search conversation..."
                            value={chatSearch}
                            onChange={(e) => setChatSearch(e.target.value)}
                            style={{ fontSize: "0.8rem" }}
                          />
                        </div>
                      </div>

                      {/* Conversation and Students list */}
                      <div style={{ flex: 1, overflowY: "auto" }}>
                        {(() => {
                          const contactList = chatContacts.length > 0
                            ? chatContacts
                            : students.map((s) => ({
                              user_id: s.id,
                              student_id: s.id,
                              name: s.student_name,
                              subject: (s as any).subject || (Array.isArray((s as any).subjects) ? (s as any).subjects.join(", ") : ""),
                              level: s.level || "",
                              has_existing_conversation: false,
                              conversation_id: null,
                            }));

                          const studentItems = contactList
                            .filter((contact: any) => !isAnyAdminParticipant(contact) && !isGenericAdminSupportLabel(contact.name))
                            .map((contact) => {
                              const matchedConv = conversations.find((c) => {
                                if (contact.conversation_id && c.id === contact.conversation_id) return true;
                                return c.other_participants?.some((p) => p.id === contact.user_id || p.id === contact.student_id);
                              });

                              return {
                                key: `contact-${contact.user_id || contact.student_id}`,
                                id: contact.conversation_id || matchedConv?.id || null,
                                contact,
                                conversation: matchedConv || null,
                                hasHistory: Boolean(contact.has_existing_conversation || matchedConv),
                                name: contact.name,
                                subject: contact.subject,
                                subtitle: matchedConv?.latest_message?.body
                                  ? matchedConv.latest_message.body
                                  : matchedConv?.subject
                                    ? matchedConv.subject
                                    : contact.subject
                                      ? `${contact.subject}${contact.level ? ` • ${contact.level}` : ""}`
                                      : "Assigned Student",
                                unread_count: matchedConv?.unread_count || 0,
                                last_message_at: matchedConv?.last_message_at || matchedConv?.latest_message?.created_at || null,
                              };
                            });

                          const { adminContact, matchedAdminConv, resolvedName } = getResolvedAdminEntry();

                          const latestAdminMsgPreview = matchedAdminConv?.latest_message?.body || "Direct line to admin";

                          const adminItem = {
                            key: "contact-admin-support",
                            id: adminContact.conversation_id || matchedAdminConv?.id || null,
                            contact: adminContact,
                            conversation: matchedAdminConv || null,
                            hasHistory: Boolean(adminContact.has_existing_conversation || matchedAdminConv),
                            name: resolvedName,
                            subject: "Administrator",
                            subtitle: latestAdminMsgPreview,
                            unread_count: matchedAdminConv?.unread_count || 0,
                            last_message_at: matchedAdminConv?.last_message_at || matchedAdminConv?.latest_message?.created_at || null,
                            isAdmin: true,
                          };

                          const otherConvItems = conversations
                            .filter((c) => {
                              if (c.id === adminItem.id || c.id === matchedAdminConv?.id || isPureAdminConversation(c)) return false;
                              const visible = getVisibleConversationParticipants(c);
                              if (visible.length === 0) return false;
                              const otherId = visible[0]?.id;
                              return !studentItems.some((si) => si.contact.user_id === otherId || si.contact.student_id === otherId || si.id === c.id);
                            })
                            .map((c) => ({
                              key: `conv-${c.id}`,
                              id: c.id,
                              contact: null,
                              conversation: c,
                              hasHistory: true,
                              name: resolveConversationDisplayName(c),
                              subject: cleanConversationSubject(c.subject),
                              subtitle: c.latest_message?.body || cleanConversationSubject(c.subject) || "Direct Message",
                              unread_count: c.unread_count || 0,
                              last_message_at: c.last_message_at || c.latest_message?.created_at || null,
                              isAdmin: false,
                            }));

                          const allItems = [adminItem, ...studentItems, ...otherConvItems]
                            .filter((item) => {
                              if (!chatSearch.trim()) return true;
                              const q = chatSearch.toLowerCase();
                              return (
                                item.name.toLowerCase().includes(q) ||
                                (item.subject || "").toLowerCase().includes(q) ||
                                item.subtitle.toLowerCase().includes(q)
                              );
                            })
                            .sort((a, b) => {
                              if (a.hasHistory && !b.hasHistory) return -1;
                              if (!a.hasHistory && b.hasHistory) return 1;
                              if (a.last_message_at && b.last_message_at) {
                                return new Date(b.last_message_at).getTime() - new Date(a.last_message_at).getTime();
                              }
                              return 0;
                            });

                          if (allItems.length === 0) {
                            return (
                              <div style={{ padding: "2.5rem 1rem", textAlign: "center", color: "#94a3b8" }}>
                                <MessageSquare size={28} style={{ margin: "0 auto 0.5rem", opacity: 0.5 }} />
                                <p style={{ fontSize: "0.82rem", margin: 0, fontWeight: 600 }}>No students found</p>
                                <span style={{ fontSize: "0.72rem" }}>
                                  {chatSearch ? "No students match your search filter" : "No assigned students available"}
                                </span>
                              </div>
                            );
                          }

                          return allItems.map((item) => {
                            const isSelected =
                              activeConversation?.id === item.id ||
                              (item.contact &&
                                activeConversation?.other_participants?.some(
                                  (p) => p.id === item.contact?.user_id || p.id === item.contact?.student_id
                                ));

                            return (
                              <div
                                key={item.key}
                                onClick={() => {
                                  if (item.conversation) {
                                    setActiveConversation(item.conversation);
                                    fetchMessages(item.conversation.id);
                                  } else if (item.contact?.has_existing_conversation && item.contact.conversation_id) {
                                    const convObj: ChatConversation = {
                                      id: item.contact.conversation_id,
                                      type: "student_tutor",
                                      subject: item.contact.subject || "Direct Message",
                                      unread_count: 0,
                                      other_participants: [{ id: item.contact.user_id, name: item.contact.name, role: "student" }],
                                    };
                                    setActiveConversation(convObj);
                                    fetchMessages(item.contact.conversation_id);
                                  } else if (item.contact) {
                                    handleLaunchStudentChat(item.contact);
                                  }
                                }}
                                style={{
                                  padding: "0.85rem 1rem",
                                  borderBottom: "1px solid #f8fafc",
                                  cursor: "pointer",
                                  background: isSelected ? "#e8f8f7" : "#fff",
                                  borderLeft: isSelected ? "3px solid #20b2a4" : "3px solid transparent",
                                  transition: "background 0.15s",
                                }}
                              >
                                <div style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
                                  <div
                                    style={{
                                      width: "36px",
                                      height: "36px",
                                      borderRadius: "50%",
                                      background: (item as any).isAdmin
                                        ? "linear-gradient(135deg,#0284c7,#0369a1)"
                                        : item.hasHistory
                                          ? "linear-gradient(135deg,#20b2a4,#0d9488)"
                                          : "linear-gradient(135deg,#64748b,#475569)",
                                      color: "#fff",
                                      display: "flex",
                                      alignItems: "center",
                                      justifyContent: "center",
                                      fontWeight: 800,
                                      fontSize: "0.85rem",
                                      flexShrink: 0,
                                    }}
                                  >
                                    {(item as any).isAdmin ? (
                                      <ShieldCheck size={18} />
                                    ) : (
                                      item.name?.charAt(0) || "S"
                                    )}
                                  </div>
                                  <div style={{ flex: 1, minWidth: 0 }}>
                                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                                      <span
                                        style={{
                                          fontSize: "0.84rem",
                                          fontWeight: 700,
                                          color: "#0f172a",
                                          whiteSpace: "nowrap",
                                          overflow: "hidden",
                                          textOverflow: "ellipsis",
                                        }}
                                      >
                                        {item.name}
                                      </span>
                                      {item.unread_count > 0 ? (
                                        <span
                                          style={{
                                            background: "#20b2a4",
                                            color: "#fff",
                                            borderRadius: "10px",
                                            fontSize: "0.68rem",
                                            fontWeight: 800,
                                            padding: "0.1rem 0.45rem",
                                          }}
                                        >
                                          {item.unread_count}
                                        </span>
                                      ) : item.hasHistory ? (
                                        <span style={{ fontSize: "0.65rem", color: "#0d9488", fontWeight: 700 }}>Chat</span>
                                      ) : null}
                                    </div>
                                    <div
                                      style={{
                                        fontSize: "0.72rem",
                                        color: "#64748b",
                                        whiteSpace: "nowrap",
                                        overflow: "hidden",
                                        textOverflow: "ellipsis",
                                        marginTop: "0.15rem",
                                      }}
                                    >
                                      {item.subtitle}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            );
                          });
                        })()}
                      </div>
                    </div>

                    {/* Right Column: Chat Messages Thread */}
                    <div style={{ flex: 1, display: "flex", flexDirection: "column", background: "#f8fafc" }}>
                      {activeConversation ? (
                        <>
                          {/* Chat Thread Header */}
                          {(() => {
                            const isAdminThread = isPureAdminConversation(activeConversation);
                            const headerDisplayName = resolveConversationDisplayName(activeConversation);
                            const visibleOther = getVisibleConversationParticipants(activeConversation);
                            const isParentThread = !isAdminThread && visibleOther.some((p) => (p.role || "").toLowerCase() === "parent");
                            const cleanHeaderSubject = cleanConversationSubject(activeConversation.subject);
                            const portalLabel = isAdminThread ? "Admin" : isParentThread ? "Parent Portal" : "Student Portal";
                            return (
                              <div style={{ padding: "0.85rem 1.25rem", background: "#fff", borderBottom: "1px solid #e2e8f0", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                                <div style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
                                  <div style={{ width: "34px", height: "34px", borderRadius: "50%", background: isAdminThread ? "#e0f2fe" : "#e8f8f7", color: isAdminThread ? "#0369a1" : "#0d9488", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: "0.85rem" }}>
                                    {isAdminThread ? <ShieldCheck size={17} /> : (headerDisplayName?.charAt(0) || "S")}
                                  </div>
                                  <div>
                                    <h4 style={{ fontSize: "0.92rem", fontWeight: 800, color: "#0f172a", margin: 0, display: "flex", alignItems: "center", gap: "0.4rem" }}>
                                      {headerDisplayName}
                                    </h4>
                                    <span style={{ fontSize: "0.7rem", color: "#64748b" }}>
                                      {cleanHeaderSubject} • {portalLabel}
                                    </span>
                                  </div>
                                </div>

                                <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                                  <button
                                    onClick={() => fetchMessages(activeConversation.id, true)}
                                    style={{ background: "none", border: "1px solid #e2e8f0", borderRadius: "6px", padding: "0.3rem 0.6rem", fontSize: "0.74rem", color: "#64748b", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "0.3rem" }}
                                  >
                                    <RefreshCw size={12} /> Sync
                                  </button>
                                </div>
                              </div>
                            );
                          })()}

                          {/* Messages Thread Body */}
                          <div style={{ flex: 1, overflowY: "auto", padding: "1.25rem", display: "flex", flexDirection: "column", gap: "0.85rem" }}>
                            {messages.length === 0 && !loadingMessages ? (
                              <div style={{ textAlign: "center", padding: "3rem 1rem", color: "#94a3b8" }}>
                                <MessageSquare size={32} style={{ margin: "0 auto 0.5rem", opacity: 0.5 }} />
                                <p style={{ fontSize: "0.85rem", margin: 0 }}>Start the conversation below</p>
                              </div>
                            ) : (
                              messages.map((msg) => {
                                const isMe = msg.sender?.role === "tutor" || msg.sender?.id === tutorProfile?.id;
                                const isDeleted = msg.is_deleted || msg.body === "This message was deleted." || !!msg.deleted_at;
                                const isEditingThis = editingMessageId === msg.id;

                                // Helper: check if message was created within last 24h
                                const isWithin24Hours = (() => {
                                  try {
                                    const createdMs = new Date(msg.created_at).getTime();
                                    return Date.now() - createdMs < 24 * 60 * 60 * 1000;
                                  } catch {
                                    return false;
                                  }
                                })();

                                // Normalise reactions
                                const reactionCounts: { emoji: string; count: number }[] = [];
                                if (Array.isArray(msg.reactions)) {
                                  msg.reactions.forEach((r: any) => {
                                    if (r.emoji && r.count) {
                                      reactionCounts.push({ emoji: r.emoji, count: r.count });
                                    } else if (typeof r === "object" && r.emoji) {
                                      const existing = reactionCounts.find((x) => x.emoji === r.emoji);
                                      if (existing) existing.count++;
                                      else reactionCounts.push({ emoji: r.emoji, count: 1 });
                                    }
                                  });
                                } else if (msg.reactions && typeof msg.reactions === "object") {
                                  Object.entries(msg.reactions).forEach(([emoji, count]) => {
                                    reactionCounts.push({ emoji, count: Number(count) });
                                  });
                                }

                                return (
                                  <div
                                    key={msg.id}
                                    style={{
                                      display: "flex",
                                      flexDirection: "column",
                                      alignItems: isMe ? "flex-end" : "flex-start",
                                      position: "relative",
                                    }}
                                  >
                                    <span style={{ fontSize: "0.68rem", color: "#94a3b8", marginBottom: "0.2rem", display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
                                      <span>
                                        {isMe
                                          ? "You"
                                          : isSuperAdminPerson(msg.sender) || isGenericAdminSupportLabel(msg.sender?.name)
                                            ? getResolvedAdminEntry().resolvedName
                                            : msg.sender?.name} • {msg.created_at_human || new Date(msg.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                                      </span>
                                      {msg.edited_at && <span style={{ fontStyle: "italic" }}>(edited)</span>}
                                      {isMe && !isDeleted && (
                                        msg.send_status === "sending" ? (
                                          <span title="Sending..." style={{ display: "inline-flex", alignItems: "center", color: "#94a3b8" }}>
                                            <Clock size={11} />
                                          </span>
                                        ) : msg.send_status === "failed" ? (
                                          <span style={{ display: "inline-flex", alignItems: "center", gap: "0.3rem", color: "#dc2626", fontWeight: 700 }}>
                                            <span>Unsent</span>
                                            <button
                                              type="button"
                                              onClick={() => handleRetryMessage(msg)}
                                              style={{ background: "#fef2f2", border: "1px solid #fecaca", color: "#dc2626", borderRadius: "4px", padding: "0.05rem 0.35rem", fontSize: "0.66rem", fontWeight: 700, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "0.2rem" }}
                                            >
                                              <RotateCcw size={10} /> Retry
                                            </button>
                                          </span>
                                        ) : (
                                          <span title="Sent" style={{ display: "inline-flex", alignItems: "center", color: "#0d9488" }}>
                                            <Check size={12} />
                                          </span>
                                        )
                                      )}
                                    </span>

                                    {/* Message Bubble */}
                                    <div
                                      style={{
                                        maxWidth: "75%",
                                        padding: "0.7rem 0.95rem",
                                        borderRadius: isMe ? "14px 14px 2px 14px" : "14px 14px 14px 2px",
                                        background: isDeleted ? "#f1f5f9" : isMe ? "#20b2a4" : "#fff",
                                        color: isDeleted ? "#94a3b8" : isMe ? "#fff" : "#0f172a",
                                        boxShadow: isDeleted ? "none" : isMe ? "0 2px 6px rgba(32,178,164,0.25)" : "0 1px 3px rgba(0,0,0,0.06)",
                                        border: isDeleted ? "1px dashed #cbd5e1" : isMe ? "none" : "1px solid #e2e8f0",
                                        fontSize: "0.85rem",
                                        lineHeight: 1.5,
                                        wordBreak: "break-word",
                                        fontStyle: isDeleted ? "italic" : "normal",
                                      }}
                                    >
                                      {isDeleted ? (
                                        <span>🚫 This message was deleted</span>
                                      ) : isEditingThis ? (
                                        <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", minWidth: "240px" }}>
                                          <input
                                            type="text"
                                            value={editingMessageText}
                                            onChange={(e) => setEditingMessageText(e.target.value)}
                                            style={{
                                              width: "100%",
                                              padding: "0.4rem 0.6rem",
                                              borderRadius: "6px",
                                              border: "1px solid #cbd5e1",
                                              fontSize: "0.82rem",
                                              color: "#0f172a",
                                              background: "#fff",
                                              outline: "none",
                                            }}
                                            autoFocus
                                            onKeyDown={(e) => {
                                              if (e.key === "Enter") handleEditMessage(msg.id);
                                              if (e.key === "Escape") setEditingMessageId(null);
                                            }}
                                          />
                                          <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.4rem" }}>
                                            <button
                                              type="button"
                                              onClick={() => setEditingMessageId(null)}
                                              style={{ background: "rgba(0,0,0,0.1)", border: "none", borderRadius: "4px", padding: "0.25rem 0.5rem", fontSize: "0.72rem", color: isMe ? "#fff" : "#475569", cursor: "pointer" }}
                                            >
                                              Cancel
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() => handleEditMessage(msg.id)}
                                              disabled={isEditingMessage}
                                              style={{ background: "#fff", border: "none", borderRadius: "4px", padding: "0.25rem 0.6rem", fontSize: "0.72rem", color: "#0d9488", fontWeight: 700, cursor: "pointer" }}
                                            >
                                              Save
                                            </button>
                                          </div>
                                        </div>
                                      ) : (
                                        <>
                                          {msg.body && <div style={{ whiteSpace: "pre-wrap" }}>{msg.body}</div>}
                                          {msg.attachment_url && (
                                            <div style={{ marginTop: msg.body ? "0.5rem" : 0 }}>
                                              <a
                                                href={msg.attachment_url}
                                                target="_blank"
                                                rel="noreferrer"
                                                download
                                                style={{
                                                  display: "inline-flex",
                                                  alignItems: "center",
                                                  gap: "0.35rem",
                                                  padding: "0.3rem 0.6rem",
                                                  borderRadius: "6px",
                                                  background: isMe ? "rgba(255,255,255,0.2)" : "#f1f5f9",
                                                  color: isMe ? "#fff" : "#0f172a",
                                                  fontSize: "0.75rem",
                                                  fontWeight: 600,
                                                  textDecoration: "none",
                                                }}
                                              >
                                                <Paperclip size={12} /> {msg.attachment_name || "Download File"}
                                              </a>
                                            </div>
                                          )}
                                        </>
                                      )}
                                    </div>

                                    {/* Action row below message: Reactions & Edit/Delete for sender within 24h */}
                                    {!isDeleted && (
                                      <div style={{ display: "flex", alignItems: "center", gap: "0.35rem", marginTop: "0.25rem", flexWrap: "wrap" }}>
                                        {/* Existing Reactions */}
                                        {reactionCounts.map((r) => (
                                          <button
                                            key={r.emoji}
                                            type="button"
                                            onClick={() => handleToggleReaction(msg.id, r.emoji)}
                                            style={{
                                              background: "#fff",
                                              border: "1px solid #e2e8f0",
                                              borderRadius: "12px",
                                              padding: "0.1rem 0.4rem",
                                              fontSize: "0.72rem",
                                              cursor: "pointer",
                                              display: "inline-flex",
                                              alignItems: "center",
                                              gap: "0.25rem",
                                            }}
                                            title="Click to toggle reaction"
                                          >
                                            <span>{r.emoji}</span>
                                            <span style={{ fontSize: "0.68rem", fontWeight: 700, color: "#64748b" }}>{r.count}</span>
                                          </button>
                                        ))}

                                        {/* Add Reaction Button */}
                                        <div style={{ position: "relative" }}>
                                          <button
                                            type="button"
                                            onClick={() => setActiveReactionMessageId(activeReactionMessageId === msg.id ? null : msg.id)}
                                            style={{ background: "none", border: "none", color: "#94a3b8", cursor: "pointer", padding: "0.15rem", display: "inline-flex", alignItems: "center" }}
                                            title="Add reaction"
                                          >
                                            <Smile size={13} />
                                          </button>
                                          {activeReactionMessageId === msg.id && (
                                            <div
                                              style={{
                                                position: "absolute",
                                                bottom: "100%",
                                                [isMe ? "right" : "left"]: 0,
                                                marginBottom: "4px",
                                                background: "#fff",
                                                border: "1px solid #e2e8f0",
                                                borderRadius: "20px",
                                                padding: "0.25rem 0.5rem",
                                                display: "flex",
                                                gap: "0.35rem",
                                                boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                                                zIndex: 50,
                                              }}
                                            >
                                              {["👍", "❤️", "👏", "🙌", "💡", "🎯"].map((emoji) => (
                                                <button
                                                  key={emoji}
                                                  type="button"
                                                  onClick={() => handleToggleReaction(msg.id, emoji)}
                                                  style={{ background: "none", border: "none", cursor: "pointer", fontSize: "0.95rem", padding: "0.1rem 0.2rem" }}
                                                >
                                                  {emoji}
                                                </button>
                                              ))}
                                            </div>
                                          )}
                                        </div>

                                        {/* Edit & Delete for sender within 24h */}
                                        {isMe && isWithin24Hours && (
                                          <>
                                            <button
                                              type="button"
                                              onClick={() => {
                                                setEditingMessageId(msg.id);
                                                setEditingMessageText(msg.body || "");
                                              }}
                                              style={{ background: "none", border: "none", color: "#94a3b8", cursor: "pointer", fontSize: "0.68rem", padding: "0.1rem 0.25rem" }}
                                              title="Edit message (within 24h)"
                                            >
                                              <Edit3 size={11} />
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() => handleDeleteMessage(msg.id)}
                                              style={{ background: "none", border: "none", color: "#f87171", cursor: "pointer", fontSize: "0.68rem", padding: "0.1rem 0.25rem" }}
                                              title="Delete message (within 24h)"
                                            >
                                              <Trash2 size={11} />
                                            </button>
                                          </>
                                        )}
                                      </div>
                                    )}
                                  </div>
                                );
                              })
                            )}
                          </div>

                          {/* Message Compose Form */}
                          <form
                            onSubmit={handleSendMessage}
                            style={{ padding: "0.85rem 1rem", background: "#fff", borderTop: "1px solid #e2e8f0" }}
                          >
                            {messageFile && (
                              <div style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", background: "#e8f8f7", color: "#0d9488", padding: "0.25rem 0.6rem", borderRadius: "6px", fontSize: "0.75rem", fontWeight: 700, marginBottom: "0.5rem" }}>
                                <Paperclip size={12} /> {messageFile.name}
                                <button
                                  type="button"
                                  onClick={() => setMessageFile(null)}
                                  style={{ background: "none", border: "none", color: "#0d9488", cursor: "pointer", padding: "0 0.15rem" }}
                                >
                                  ×
                                </button>
                              </div>
                            )}

                            {/* Typing Indicator */}
                            {typingUsers.length > 0 && (
                              <div style={{ fontSize: "0.72rem", color: "#0d9488", fontStyle: "italic", marginBottom: "0.35rem", display: "flex", alignItems: "center", gap: "0.3rem" }}>
                                <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#20b2a4", display: "inline-block", animation: "pulse 1s infinite" }} />
                                <span>{typingUsers.map((u) => u.name).join(", ")} {typingUsers.length === 1 ? "is" : "are"} typing…</span>
                              </div>
                            )}

                            <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
                              <label
                                style={{
                                  display: "inline-flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  width: "36px",
                                  height: "36px",
                                  borderRadius: "8px",
                                  background: "#f1f5f9",
                                  color: "#64748b",
                                  cursor: "pointer",
                                  flexShrink: 0,
                                }}
                                title="Attach worksheet or file"
                              >
                                <Paperclip size={16} />
                                <input
                                  type="file"
                                  onChange={(e) => setMessageFile(e.target.files?.[0] || null)}
                                  style={{ display: "none" }}
                                />
                              </label>

                              <input
                                type="text"
                                placeholder="Write a message to your student… (Press Enter to send)"
                                value={messageBody}
                                onChange={(e) => {
                                  setMessageBody(e.target.value);
                                  sendTypingSignal();
                                }}
                                style={{
                                  flex: 1,
                                  padding: "0.6rem 0.9rem",
                                  borderRadius: "8px",
                                  border: "1.5px solid #e2e8f0",
                                  outline: "none",
                                  fontSize: "0.85rem",
                                }}
                              />

                              <button
                                type="submit"
                                disabled={!messageBody.trim() && !messageFile}
                                className="action-btn"
                                style={{
                                  background: "#20b2a4",
                                  color: "#fff",
                                  padding: "0.6rem 1rem",
                                  fontSize: "0.85rem",
                                  opacity: !messageBody.trim() && !messageFile ? 0.6 : 1,
                                  cursor: !messageBody.trim() && !messageFile ? "not-allowed" : "pointer",
                                }}
                              >
                                <Send size={15} /> Send
                              </button>
                            </div>
                          </form>
                        </>
                      ) : (
                        <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: "#94a3b8", padding: "2rem" }}>
                          <div style={{ width: "64px", height: "64px", borderRadius: "50%", background: "#f1f5f9", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "1rem" }}>
                            <MessageSquare size={32} color="#cbd5e1" />
                          </div>
                          <h4 style={{ fontSize: "1rem", fontWeight: 700, color: "#334155", margin: "0 0 0.35rem" }}>
                            Select a Conversation
                          </h4>
                          <p style={{ fontSize: "0.82rem", color: "#64748b", margin: 0, maxWidth: "340px", textAlign: "center" }}>
                            Choose an existing chat thread from the left or click New Chat to message one of your students.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* ══════════════ PROFILE TAB ══════════════ */}
              {activeTab === "profile" && (
                <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem", maxWidth: "800px" }} className="page-enter">
                  <div>
                    <h2 style={{ fontSize: "1.15rem", fontWeight: 800, color: "#0f172a", margin: 0 }}>
                      My Tutor Profile &amp; Credentials
                    </h2>
                    <p style={{ fontSize: "0.78rem", color: "#64748b", margin: "0.15rem 0 0" }}>
                      Manage your profile photo, credentials, and account security
                    </p>
                  </div>

                  {/* ── Profile Info Card ── */}
                  <div className="dash-card" style={{ padding: "1.75rem" }}>
                    {/* Photo + name header */}
                    <div style={{ display: "flex", alignItems: "center", gap: "1.5rem", borderBottom: "1px solid #f1f5f9", paddingBottom: "1.5rem", marginBottom: "1.5rem", flexWrap: "wrap" }}>
                      {/* Avatar + upload controls */}
                      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.6rem", flexShrink: 0 }}>
                        <div style={{ position: "relative", width: "90px", height: "90px", borderRadius: "50%", background: "linear-gradient(135deg,#20b2a4,#0d9488)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: "2rem", overflow: "hidden", boxShadow: "0 4px 12px rgba(13,148,136,0.25)", border: "3px solid #e0f2fe" }}>
                          {photoPreview ? (
                            <img src={photoPreview} alt="Preview" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                          ) : tutorProfile?.profile_photo_url ? (
                            <img src={tutorProfile.profile_photo_url} alt={tutorProfile.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                          ) : (
                            tutorProfile?.name?.charAt(0) || "T"
                          )}
                        </div>
                        <div style={{ display: "flex", gap: "0.4rem" }}>
                          <label style={{ padding: "0.3rem 0.7rem", borderRadius: "6px", background: "#f0fdf9", border: "1px solid #0d9488", color: "#0d9488", fontSize: "0.72rem", fontWeight: 700, cursor: isUploadingPhoto || isDeletingPhoto ? "not-allowed" : "pointer", display: "inline-flex", alignItems: "center", gap: "0.3rem", opacity: isUploadingPhoto || isDeletingPhoto ? 0.6 : 1 }}>
                            <Camera size={12} /> Upload
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/jpg,image/webp"
                              style={{ display: "none" }}
                              disabled={isUploadingPhoto || isDeletingPhoto}
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (!f) return;
                                setPhotoFile(f);
                                setPhotoError(null);
                                setPhotoPreview(URL.createObjectURL(f));
                                e.target.value = "";
                              }}
                            />
                          </label>
                          {tutorProfile?.profile_photo_url && !photoFile && (
                            <button
                              type="button"
                              onClick={handleDeletePhoto}
                              disabled={isUploadingPhoto || isDeletingPhoto}
                              style={{ padding: "0.3rem 0.7rem", borderRadius: "6px", background: "#fef2f2", border: "1px solid #fecaca", color: "#dc2626", fontSize: "0.72rem", fontWeight: 700, cursor: isDeletingPhoto ? "not-allowed" : "pointer", display: "inline-flex", alignItems: "center", gap: "0.3rem" }}
                            >
                              {isDeletingPhoto ? <RefreshCw size={11} className="spin" /> : <Trash2 size={11} />}
                              {isDeletingPhoto ? "Removing…" : "Remove"}
                            </button>
                          )}
                        </div>
                        {photoFile && (
                          <div style={{ display: "flex", gap: "0.4rem" }}>
                            <button
                              type="button"
                              onClick={() => handleUploadPhoto()}
                              disabled={isUploadingPhoto}
                              style={{ padding: "0.3rem 0.8rem", borderRadius: "6px", background: isUploadingPhoto ? "#94a3b8" : "linear-gradient(135deg,#0d9488,#0f766e)", color: "#fff", border: "none", fontSize: "0.72rem", fontWeight: 700, cursor: isUploadingPhoto ? "not-allowed" : "pointer", display: "inline-flex", alignItems: "center", gap: "0.3rem" }}
                            >
                              {isUploadingPhoto ? <><RefreshCw size={11} className="spin" /> Saving…</> : <><Check size={11} /> Save Photo</>}
                            </button>
                            <button
                              type="button"
                              onClick={() => { setPhotoFile(null); setPhotoPreview(null); setPhotoError(null); }}
                              disabled={isUploadingPhoto}
                              style={{ padding: "0.3rem 0.6rem", borderRadius: "6px", background: "#f8fafc", border: "1px solid #cbd5e1", color: "#64748b", fontSize: "0.72rem", fontWeight: 600, cursor: "pointer" }}
                            >
                              Cancel
                            </button>
                          </div>
                        )}
                        {photoError && (
                          <div style={{ fontSize: "0.72rem", color: "#dc2626", textAlign: "center", maxWidth: "140px" }}>{photoError}</div>
                        )}
                        <div style={{ fontSize: "0.68rem", color: "#94a3b8", textAlign: "center" }}>JPEG, PNG, WEBP · max 5MB</div>
                      </div>

                      {/* Name / status */}
                      <div>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", flexWrap: "wrap" }}>
                          <h3 style={{ fontSize: "1.25rem", fontWeight: 800, color: "#0f172a", margin: 0 }}>{tutorProfile?.name}</h3>
                          <span style={{ background: "#ecfdf5", color: "#065f46", fontSize: "0.72rem", fontWeight: 800, padding: "0.2rem 0.6rem", borderRadius: "20px", border: "1px solid #a7f3d0", textTransform: "capitalize" }}>
                            {tutorProfile?.approval_status || "Approved"}
                          </span>
                        </div>
                        <div style={{ fontSize: "0.85rem", color: "#0d9488", fontWeight: 600, marginTop: "0.2rem" }}>{tutorProfile?.qualification || "Registered Tutor"}</div>
                        <div style={{ fontSize: "0.75rem", color: "#94a3b8", marginTop: "0.1rem" }}>Tutor ID: #{tutorProfile?.id}</div>
                      </div>
                    </div>

                    {/* Info grid */}
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "1.2rem" }}>
                      <div>
                        <label style={{ display: "block", fontSize: "0.74rem", fontWeight: 700, color: "#64748b", textTransform: "uppercase", marginBottom: "0.25rem" }}>Email Address</label>
                        <div style={{ fontSize: "0.9rem", fontWeight: 600, color: "#0f172a" }}>{tutorProfile?.email || "—"}</div>
                      </div>
                      <div>
                        <label style={{ display: "block", fontSize: "0.74rem", fontWeight: 700, color: "#64748b", textTransform: "uppercase", marginBottom: "0.25rem" }}>Phone Number</label>
                        <div style={{ fontSize: "0.9rem", fontWeight: 600, color: "#0f172a" }}>{tutorProfile?.phone || "—"}</div>
                      </div>
                      <div>
                        <label style={{ display: "block", fontSize: "0.74rem", fontWeight: 700, color: "#64748b", textTransform: "uppercase", marginBottom: "0.25rem" }}>Degree / Qualification</label>
                        <div style={{ fontSize: "0.9rem", fontWeight: 600, color: "#0f172a" }}>{tutorProfile?.qualification || "—"}</div>
                      </div>
                      <div>
                        <label style={{ display: "block", fontSize: "0.74rem", fontWeight: 700, color: "#64748b", textTransform: "uppercase", marginBottom: "0.25rem" }}>Teaching Subjects</label>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.35rem", marginTop: "0.2rem" }}>
                          {tutorProfile?.subjects?.map((s) => (
                            <span key={s} style={{ background: "#e0f2fe", color: "#0369a1", fontSize: "0.75rem", fontWeight: 700, padding: "0.2rem 0.55rem", borderRadius: "6px" }}>{s}</span>
                          ))}
                        </div>
                      </div>
                      <div>
                        <label style={{ display: "block", fontSize: "0.74rem", fontWeight: 700, color: "#64748b", textTransform: "uppercase", marginBottom: "0.25rem" }}>Levels Taught</label>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.35rem", marginTop: "0.2rem" }}>
                          {tutorProfile?.levels?.map((lvl) => (
                            <span key={lvl} style={{ background: "#f1f5f9", color: "#334155", fontSize: "0.75rem", fontWeight: 700, padding: "0.2rem 0.55rem", borderRadius: "6px" }}>{lvl}</span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* ── Change Password Card ── */}
                  <div className="dash-card" style={{ padding: "1.75rem" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1.25rem" }}>
                      <div style={{ width: "36px", height: "36px", borderRadius: "10px", background: "#f0fdf9", border: "1px solid #ccfbf1", color: "#0d9488", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <Key size={18} />
                      </div>
                      <div>
                        <h3 style={{ fontSize: "1rem", fontWeight: 800, color: "#0f172a", margin: 0 }}>Change Password</h3>
                        <p style={{ fontSize: "0.75rem", color: "#64748b", margin: "0.1rem 0 0" }}>Keep your account secure with a strong password</p>
                      </div>
                    </div>

                    {cpSuccess && (
                      <div style={{ background: "#ecfdf5", border: "1px solid #a7f3d0", borderRadius: "8px", padding: "0.75rem 1rem", display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1rem", fontSize: "0.82rem", color: "#065f46", fontWeight: 600 }}>
                        <CheckCircle2 size={16} color="#059669" /> Password updated successfully!
                      </div>
                    )}
                    {cpError && (
                      <div style={{ background: "#fef2f2", border: "1px solid #fecaca", borderRadius: "8px", padding: "0.75rem 1rem", display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1rem", fontSize: "0.82rem", color: "#dc2626" }}>
                        <AlertCircle size={15} color="#dc2626" /> {cpError}
                      </div>
                    )}

                    <form onSubmit={handleChangePasswordInline} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1rem" }}>
                      <div>
                        <label style={{ display: "block", fontSize: "0.74rem", fontWeight: 700, color: "#334155", marginBottom: "0.3rem" }}>Current Password</label>
                        <div style={{ position: "relative" }}>
                          <input
                            type={cpShowCurrent ? "text" : "password"}
                            value={cpCurrentPassword}
                            onChange={(e) => setCpCurrentPassword(e.target.value)}
                            placeholder="Your current password"
                            style={{ width: "100%", padding: "0.6rem 2.2rem 0.6rem 0.75rem", borderRadius: "7px", border: "1.5px solid #cbd5e1", fontSize: "0.85rem", outline: "none", boxSizing: "border-box" }}
                          />
                          <button type="button" onClick={() => setCpShowCurrent(!cpShowCurrent)} style={{ position: "absolute", right: "8px", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "#94a3b8", padding: "4px" }}>
                            {cpShowCurrent ? <EyeOff size={14} /> : <Eye size={14} />}
                          </button>
                        </div>
                      </div>
                      <div>
                        <label style={{ display: "block", fontSize: "0.74rem", fontWeight: 700, color: "#334155", marginBottom: "0.3rem" }}>New Password</label>
                        <div style={{ position: "relative" }}>
                          <input
                            type={cpShowNew ? "text" : "password"}
                            value={cpNewPassword}
                            onChange={(e) => setCpNewPassword(e.target.value)}
                            placeholder="Min 8 characters"
                            style={{ width: "100%", padding: "0.6rem 2.2rem 0.6rem 0.75rem", borderRadius: "7px", border: "1.5px solid #cbd5e1", fontSize: "0.85rem", outline: "none", boxSizing: "border-box" }}
                          />
                          <button type="button" onClick={() => setCpShowNew(!cpShowNew)} style={{ position: "absolute", right: "8px", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "#94a3b8", padding: "4px" }}>
                            {cpShowNew ? <EyeOff size={14} /> : <Eye size={14} />}
                          </button>
                        </div>
                        <div style={{ fontSize: "0.69rem", color: cpNewPassword.length >= 8 ? "#059669" : "#94a3b8", marginTop: "0.25rem" }}>
                          {cpNewPassword.length >= 8 ? "✓ 8+ characters" : "Min 8 characters"}
                        </div>
                      </div>
                      <div>
                        <label style={{ display: "block", fontSize: "0.74rem", fontWeight: 700, color: "#334155", marginBottom: "0.3rem" }}>Confirm New Password</label>
                        <div style={{ position: "relative" }}>
                          <input
                            type={cpShowConfirm ? "text" : "password"}
                            value={cpConfirmPassword}
                            onChange={(e) => setCpConfirmPassword(e.target.value)}
                            placeholder="Re-enter new password"
                            style={{ width: "100%", padding: "0.6rem 2.2rem 0.6rem 0.75rem", borderRadius: "7px", border: cpConfirmPassword && cpNewPassword !== cpConfirmPassword ? "1.5px solid #ef4444" : "1.5px solid #cbd5e1", fontSize: "0.85rem", outline: "none", boxSizing: "border-box" }}
                          />
                          <button type="button" onClick={() => setCpShowConfirm(!cpShowConfirm)} style={{ position: "absolute", right: "8px", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "#94a3b8", padding: "4px" }}>
                            {cpShowConfirm ? <EyeOff size={14} /> : <Eye size={14} />}
                          </button>
                        </div>
                        {cpConfirmPassword && (
                          <div style={{ fontSize: "0.69rem", marginTop: "0.25rem", color: cpNewPassword === cpConfirmPassword ? "#059669" : "#ef4444" }}>
                            {cpNewPassword === cpConfirmPassword ? "✓ Passwords match" : "Passwords do not match"}
                          </div>
                        )}
                      </div>
                      <div style={{ display: "flex", alignItems: "flex-end" }}>
                        <button
                          type="submit"
                          disabled={cpLoading}
                          style={{ width: "100%", padding: "0.65rem 1rem", borderRadius: "8px", border: "none", background: cpLoading ? "#94a3b8" : "linear-gradient(135deg,#0d9488,#0f766e)", color: "#fff", fontWeight: 700, fontSize: "0.85rem", cursor: cpLoading ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.4rem", boxShadow: "0 2px 8px rgba(13,148,136,0.2)" }}
                        >
                          {cpLoading ? <><RefreshCw size={13} className="spin" /> Updating…</> : <><Check size={14} /> Update Password</>}
                        </button>
                      </div>
                    </form>

                    <div style={{ marginTop: "1.25rem", borderTop: "1px solid #f1f5f9", paddingTop: "1rem", display: "flex", justifyContent: "flex-end" }}>
                      <button
                        onClick={handleLogout}
                        style={{ padding: "0.5rem 1rem", borderRadius: "8px", background: "#fef2f2", border: "1px solid #fecaca", color: "#dc2626", fontSize: "0.82rem", fontWeight: 700, cursor: "pointer" }}
                      >
                        Sign Out
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* ── Modal: Update Session Status, Notes & Meeting Link (PATCH /api/tutor/sessions/{id}) ── */}
      {editingSession && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem" }}>
          <div style={{ width: "100%", maxWidth: "520px", background: "#fff", borderRadius: "16px", padding: "1.75rem", boxShadow: "0 20px 40px rgba(0,0,0,0.15)", border: "1px solid #e2e8f0" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.25rem", borderBottom: "1px solid #f1f5f9", paddingBottom: "0.75rem" }}>
              <div>
                <h3 style={{ fontSize: "1.1rem", fontWeight: 800, color: "#0f172a", margin: 0 }}>
                  Update Lesson Session #{editingSession.id}
                </h3>
                <p style={{ fontSize: "0.75rem", color: "#64748b", margin: "0.15rem 0 0" }}>
                  {editingSession.student?.student_name} • {editingSession.subject} (📅 {editingSession.date})
                </p>
              </div>
              <button onClick={() => setEditingSession(null)} style={{ background: "none", border: "none", cursor: "pointer", color: "#94a3b8" }}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleUpdateSession} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div>
                <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#334155", marginBottom: "0.35rem" }}>
                  Session Status
                </label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value)}
                  style={{ width: "100%", padding: "0.6rem 0.8rem", borderRadius: "8px", border: "1.5px solid #cbd5e1", outline: "none", fontSize: "0.85rem" }}
                >
                  <option value="scheduled">Scheduled</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                  <option value="rescheduled">Rescheduled</option>
                </select>
              </div>

              <div>
                <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#334155", marginBottom: "0.35rem" }}>
                  Meeting Link (Google Meet / Zoom URL)
                </label>
                <input
                  type="url"
                  placeholder="https://meet.google.com/abc-defg-hij"
                  value={editMeetingLink}
                  onChange={(e) => setEditMeetingLink(e.target.value)}
                  style={{ width: "100%", padding: "0.6rem 0.8rem", borderRadius: "8px", border: "1.5px solid #cbd5e1", outline: "none", fontSize: "0.85rem" }}
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#334155", marginBottom: "0.35rem" }}>
                  Lesson Notes & Student Feedback
                </label>
                <textarea
                  rows={4}
                  placeholder="e.g. Covered quadratic equations. Completed worksheet #3. Homework: practice exercises on page 42."
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  style={{ width: "100%", padding: "0.6rem 0.8rem", borderRadius: "8px", border: "1.5px solid #cbd5e1", outline: "none", fontSize: "0.85rem", resize: "vertical" }}
                />
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.6rem", marginTop: "0.5rem" }}>
                <button
                  type="button"
                  onClick={() => setEditingSession(null)}
                  style={{ padding: "0.55rem 1rem", borderRadius: "8px", background: "#f1f5f9", border: "none", color: "#475569", fontWeight: 600, fontSize: "0.82rem", cursor: "pointer" }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUpdatingSession}
                  style={{ padding: "0.55rem 1.25rem", borderRadius: "8px", background: "#0d9488", border: "none", color: "#fff", fontWeight: 700, fontSize: "0.82rem", cursor: isUpdatingSession ? "not-allowed" : "pointer" }}
                >
                  {isUpdatingSession ? "Saving…" : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Submit / Edit Lesson Report Modal (POST /api/tutor/sessions/{sessionId}/report) ── */}
      {reportModalSession && (
        <div
          onClick={() => !isSubmittingReport && setReportModalSession(null)}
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
              maxHeight: "92vh",
              overflow: "hidden",
              boxShadow: "0 25px 60px rgba(0,0,0,0.3)",
              display: "flex",
              flexDirection: "column",
            }}
          >
            {/* Header */}
            <div style={{ background: "linear-gradient(135deg,#20b2a4,#0d9488)", padding: "1.2rem 1.5rem", color: "#fff", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ fontSize: "0.72rem", textTransform: "uppercase", letterSpacing: "0.05em", color: "#ccfbf1", fontWeight: 700 }}>
                  Post-Lesson Session Report
                </div>
                <h3 style={{ margin: "0.2rem 0 0", fontSize: "1.1rem", fontWeight: 800 }}>
                  {reportModalSession.subject} with {reportModalSession.student?.student_name || "Student"}
                </h3>
                <div style={{ fontSize: "0.74rem", color: "#e0f2fe", marginTop: "0.15rem" }}>
                  📅 {reportModalSession.date} • {reportModalSession.start_time?.slice(0, 5)} - {reportModalSession.end_time?.slice(0, 5)}
                </div>
              </div>
              <button
                type="button"
                onClick={() => !isSubmittingReport && setReportModalSession(null)}
                style={{ background: "rgba(255,255,255,0.2)", border: "none", color: "#fff", width: "30px", height: "30px", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}
              >
                <X size={16} />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmitReport} style={{ display: "flex", flexDirection: "column", flex: 1, overflow: "hidden" }}>
              <div style={{ padding: "1.25rem 1.5rem", overflowY: "auto", display: "flex", flexDirection: "column", gap: "1rem", flex: 1 }}>
                {reportError && (
                  <div style={{ background: "#fee2e2", border: "1px solid #fecaca", color: "#dc2626", borderRadius: "8px", padding: "0.75rem", fontSize: "0.82rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <AlertCircle size={16} /> {reportError}
                  </div>
                )}

                {/* 2-column: Attendance & Engagement Rating */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.85rem" }}>
                  <div>
                    <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#374151", marginBottom: "0.35rem" }}>
                      Attendance Status <span style={{ color: "#ef4444" }}>*</span>
                    </label>
                    <select
                      value={reportForm.attendance_status}
                      onChange={(e) => setReportForm({ ...reportForm, attendance_status: e.target.value })}
                      style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "8px", border: "1.5px solid #cbd5e1", fontSize: "0.85rem", outline: "none", background: "#fff" }}
                    >
                      <option value="present">Present (Attended)</option>
                      <option value="late">Late (Joined delayed)</option>
                      <option value="absent">Absent (No-show)</option>
                    </select>
                  </div>

                  <div>
                    <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#374151", marginBottom: "0.35rem" }}>
                      Student Engagement (1–5) <span style={{ color: "#ef4444" }}>*</span>
                    </label>
                    <div style={{ display: "flex", gap: "0.35rem" }}>
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setReportForm({ ...reportForm, student_engagement: star })}
                          style={{
                            flex: 1,
                            padding: "0.5rem 0",
                            borderRadius: "6px",
                            border: reportForm.student_engagement >= star ? "1.5px solid #f59e0b" : "1.5px solid #cbd5e1",
                            background: reportForm.student_engagement >= star ? "#fef3c7" : "#fff",
                            color: reportForm.student_engagement >= star ? "#b45309" : "#94a3b8",
                            fontWeight: 800,
                            fontSize: "0.85rem",
                            cursor: "pointer",
                          }}
                        >
                          ★ {star}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Topics Covered */}
                <div>
                  <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#374151", marginBottom: "0.35rem" }}>
                    Topics Covered &amp; Material Studied <span style={{ color: "#ef4444" }}>*</span>
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={reportForm.topics_covered}
                    onChange={(e) => setReportForm({ ...reportForm, topics_covered: e.target.value })}
                    placeholder="e.g. Quadratic equations and graph factorization. Completed worksheet 4B."
                    style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "8px", border: "1.5px solid #cbd5e1", fontSize: "0.85rem", outline: "none", resize: "vertical", boxSizing: "border-box", fontFamily: "inherit" }}
                  />
                </div>

                {/* Strengths & Improvement */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.85rem" }}>
                  <div>
                    <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#065f46", marginBottom: "0.35rem" }}>
                      Student Strengths (Optional)
                    </label>
                    <textarea
                      rows={2}
                      value={reportForm.strengths}
                      onChange={(e) => setReportForm({ ...reportForm, strengths: e.target.value })}
                      placeholder="e.g. Quick grasp of factorization and completing the square."
                      style={{ width: "100%", padding: "0.5rem 0.7rem", borderRadius: "8px", border: "1.5px solid #cbd5e1", fontSize: "0.82rem", outline: "none", resize: "vertical", boxSizing: "border-box", fontFamily: "inherit" }}
                    />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#9a3412", marginBottom: "0.35rem" }}>
                      Areas for Improvement (Optional)
                    </label>
                    <textarea
                      rows={2}
                      value={reportForm.areas_for_improvement}
                      onChange={(e) => setReportForm({ ...reportForm, areas_for_improvement: e.target.value })}
                      placeholder="e.g. Needs more practice with negative coefficients."
                      style={{ width: "100%", padding: "0.5rem 0.7rem", borderRadius: "8px", border: "1.5px solid #cbd5e1", fontSize: "0.82rem", outline: "none", resize: "vertical", boxSizing: "border-box", fontFamily: "inherit" }}
                    />
                  </div>
                </div>

                {/* Homework Assigned */}
                <div>
                  <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#0369a1", marginBottom: "0.35rem" }}>
                    Homework Assigned (Optional)
                  </label>
                  <input
                    value={reportForm.homework_assigned}
                    onChange={(e) => setReportForm({ ...reportForm, homework_assigned: e.target.value })}
                    placeholder="e.g. Exercise 4B, questions 1-8"
                    style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "8px", border: "1.5px solid #cbd5e1", fontSize: "0.85rem", outline: "none", boxSizing: "border-box" }}
                  />
                </div>

                {/* Notes for Parents */}
                <div>
                  <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#374151", marginBottom: "0.35rem" }}>
                    Notes for Parents / Feedback
                  </label>
                  <textarea
                    rows={2}
                    value={reportForm.notes_for_parents}
                    onChange={(e) => setReportForm({ ...reportForm, notes_for_parents: e.target.value })}
                    placeholder="e.g. Liam was very engaged and attentive throughout the lesson."
                    style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "8px", border: "1.5px solid #cbd5e1", fontSize: "0.85rem", outline: "none", resize: "vertical", boxSizing: "border-box", fontFamily: "inherit" }}
                  />
                </div>
              </div>

              {/* Footer */}
              <div style={{ padding: "1rem 1.5rem", borderTop: "1px solid #e2e8f0", background: "#f8fafc", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <button
                  type="button"
                  onClick={() => setReportModalSession(null)}
                  style={{ padding: "0.55rem 1rem", borderRadius: "8px", background: "#f1f5f9", border: "none", color: "#475569", fontWeight: 600, fontSize: "0.82rem", cursor: "pointer" }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingReport}
                  style={{
                    padding: "0.55rem 1.35rem",
                    borderRadius: "8px",
                    background: isSubmittingReport ? "#94a3b8" : "linear-gradient(135deg,#20b2a4,#0d9488)",
                    border: "none",
                    color: "#fff",
                    fontWeight: 700,
                    fontSize: "0.84rem",
                    cursor: isSubmittingReport ? "not-allowed" : "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.35rem",
                  }}
                >
                  <Send size={14} /> {isSubmittingReport ? "Saving Report…" : "Submit Lesson Report"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Viewing Student Reports Modal (GET /api/tutor/students/{studentId}/reports) ── */}
      {viewingStudentReports && (
        <div
          onClick={() => setViewingStudentReports(null)}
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
              maxHeight: "88vh",
              overflow: "hidden",
              boxShadow: "0 25px 60px rgba(0,0,0,0.3)",
              display: "flex",
              flexDirection: "column",
            }}
          >
            {/* Header */}
            <div style={{ background: "linear-gradient(135deg,#0284c7,#0369a1)", padding: "1.2rem 1.5rem", color: "#fff", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ fontSize: "0.72rem", textTransform: "uppercase", letterSpacing: "0.05em", color: "#e0f2fe", fontWeight: 700 }}>
                  Student Progress History
                </div>
                <h3 style={{ margin: "0.2rem 0 0", fontSize: "1.1rem", fontWeight: 800 }}>
                  Reports for {viewingStudentReports.student.student_name}
                </h3>
              </div>
              <button
                onClick={() => setViewingStudentReports(null)}
                style={{ background: "rgba(255,255,255,0.2)", border: "none", color: "#fff", width: "30px", height: "30px", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}
              >
                <X size={16} />
              </button>
            </div>

            {/* List */}
            <div style={{ padding: "1.25rem 1.5rem", overflowY: "auto", display: "flex", flexDirection: "column", gap: "0.85rem", flex: 1 }}>
              {viewingStudentReports.loading ? (
                <div style={{ padding: "2.5rem", textAlign: "center", color: "#64748b" }}>
                  <div style={{ width: "24px", height: "24px", border: "2.5px solid #0284c7", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.7s linear infinite", margin: "0 auto 0.5rem" }} />
                  <span style={{ fontSize: "0.82rem" }}>Loading student reports…</span>
                </div>
              ) : viewingStudentReports.reports.length === 0 ? (
                <div style={{ padding: "2.5rem 1rem", textAlign: "center", color: "#94a3b8" }}>
                  <FileText size={32} color="#cbd5e1" style={{ margin: "0 auto 0.5rem" }} />
                  <div style={{ fontSize: "0.9rem", fontWeight: 700, color: "#475569" }}>No reports found for this student</div>
                </div>
              ) : (
                viewingStudentReports.reports.map((rep) => (
                  <div key={rep.id} style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "10px", padding: "0.9rem", display: "flex", flexDirection: "column", gap: "0.45rem" }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <div>
                        <span style={{ fontWeight: 800, color: "#0f172a", fontSize: "0.88rem" }}>{rep.subject}</span>
                        <span style={{ fontSize: "0.74rem", color: "#64748b", marginLeft: "0.5rem" }}>📅 {rep.date}</span>
                      </div>
                      <span style={{ fontSize: "0.8rem", color: "#f59e0b", fontWeight: 700 }}>
                        {"★".repeat(Math.min(5, Math.max(1, Number(rep.student_engagement) || 5)))}
                      </span>
                    </div>

                    <div style={{ fontSize: "0.8rem", color: "#334155" }}>
                      <strong>Topics:</strong> {rep.topics_covered}
                    </div>

                    {rep.strengths && (
                      <div style={{ fontSize: "0.75rem", color: "#065f46" }}>
                        ✓ <strong>Strengths:</strong> {rep.strengths}
                      </div>
                    )}

                    {rep.homework_assigned && (
                      <div style={{ fontSize: "0.75rem", color: "#0369a1" }}>
                        📚 <strong>Homework:</strong> {rep.homework_assigned}
                      </div>
                    )}

                    {rep.notes_for_parents && (
                      <div style={{ fontSize: "0.74rem", color: "#475569", background: "#fff", padding: "0.4rem 0.6rem", borderRadius: "6px", border: "1px solid #f1f5f9" }}>
                        💬 {rep.notes_for_parents}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            <div style={{ padding: "0.85rem 1.5rem", borderTop: "1px solid #e2e8f0", background: "#f8fafc", display: "flex", justifyContent: "flex-end" }}>
              <button
                onClick={() => setViewingStudentReports(null)}
                style={{ padding: "0.5rem 1.25rem", borderRadius: "8px", background: "#0f172a", border: "none", color: "#fff", fontWeight: 700, fontSize: "0.82rem", cursor: "pointer" }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Single Report View Modal ── */}
      {selectedReportView && (
        <div
          onClick={() => setSelectedReportView(null)}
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
              maxWidth: "540px",
              maxHeight: "88vh",
              overflow: "hidden",
              boxShadow: "0 25px 60px rgba(0,0,0,0.3)",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <div style={{ background: "linear-gradient(135deg,#20b2a4,#0d9488)", padding: "1.2rem 1.5rem", color: "#fff", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ fontSize: "0.72rem", textTransform: "uppercase", letterSpacing: "0.05em", color: "#ccfbf1", fontWeight: 700 }}>
                  Lesson Report #{selectedReportView.id}
                </div>
                <h3 style={{ margin: "0.2rem 0 0", fontSize: "1.05rem", fontWeight: 800 }}>
                  {selectedReportView.subject} • {selectedReportView.date}
                </h3>
              </div>
              <button
                onClick={() => setSelectedReportView(null)}
                style={{ background: "rgba(255,255,255,0.2)", border: "none", color: "#fff", width: "28px", height: "28px", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}
              >
                <X size={15} />
              </button>
            </div>

            <div style={{ padding: "1.25rem 1.5rem", overflowY: "auto", display: "flex", flexDirection: "column", gap: "0.85rem", flex: 1, fontSize: "0.85rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", background: "#f8fafc", padding: "0.75rem", borderRadius: "8px" }}>
                <div>
                  <div style={{ fontSize: "0.7rem", color: "#64748b", fontWeight: 700 }}>STUDENT</div>
                  <div style={{ fontWeight: 700, color: "#0f172a" }}>{selectedReportView.student?.student_name || "Student"}</div>
                </div>
                <div>
                  <div style={{ fontSize: "0.7rem", color: "#64748b", fontWeight: 700 }}>ENGAGEMENT</div>
                  <div style={{ color: "#f59e0b", fontWeight: 700 }}>
                    {"★".repeat(Math.min(5, Math.max(1, Number(selectedReportView.student_engagement) || 5)))} ({selectedReportView.student_engagement}/5)
                  </div>
                </div>
              </div>

              <div>
                <div style={{ fontSize: "0.72rem", color: "#64748b", fontWeight: 700, textTransform: "uppercase" }}>Topics Covered</div>
                <div style={{ background: "#f8fafc", padding: "0.7rem", borderRadius: "8px", marginTop: "0.2rem", color: "#0f172a" }}>
                  {selectedReportView.topics_covered}
                </div>
              </div>

              {selectedReportView.strengths && (
                <div>
                  <div style={{ fontSize: "0.72rem", color: "#065f46", fontWeight: 700, textTransform: "uppercase" }}>Strengths</div>
                  <div style={{ background: "#ecfdf5", padding: "0.6rem 0.75rem", borderRadius: "8px", marginTop: "0.2rem", color: "#065f46" }}>
                    {selectedReportView.strengths}
                  </div>
                </div>
              )}

              {selectedReportView.homework_assigned && (
                <div>
                  <div style={{ fontSize: "0.72rem", color: "#0369a1", fontWeight: 700, textTransform: "uppercase" }}>Homework</div>
                  <div style={{ background: "#f0f9ff", padding: "0.6rem 0.75rem", borderRadius: "8px", marginTop: "0.2rem", color: "#0369a1" }}>
                    📚 {selectedReportView.homework_assigned}
                  </div>
                </div>
              )}

              {selectedReportView.notes_for_parents && (
                <div>
                  <div style={{ fontSize: "0.72rem", color: "#475569", fontWeight: 700, textTransform: "uppercase" }}>Notes for Parents</div>
                  <div style={{ background: "#fdf4ff", padding: "0.6rem 0.75rem", borderRadius: "8px", marginTop: "0.2rem", color: "#86198f" }}>
                    💬 {selectedReportView.notes_for_parents}
                  </div>
                </div>
              )}
            </div>

            <div style={{ padding: "0.85rem 1.5rem", borderTop: "1px solid #e2e8f0", background: "#f8fafc", display: "flex", justifyContent: "flex-end" }}>
              <button
                onClick={() => setSelectedReportView(null)}
                style={{ padding: "0.5rem 1.25rem", borderRadius: "8px", background: "#0f172a", border: "none", color: "#fff", fontWeight: 700, fontSize: "0.82rem", cursor: "pointer" }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Request Session Change Modal (POST /api/tutor/sessions/{sessionId}/request-change) ── */}
      {changeRequestModalSession && (
        <div
          onClick={() => !isSubmittingChangeRequest && setChangeRequestModalSession(null)}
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
              maxWidth: "540px",
              maxHeight: "92vh",
              overflow: "hidden",
              boxShadow: "0 25px 60px rgba(0,0,0,0.3)",
              display: "flex",
              flexDirection: "column",
            }}
          >
            {/* Header */}
            <div style={{ background: "linear-gradient(135deg,#0d9488,#0f766e)", padding: "1.2rem 1.5rem", color: "#fff", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ fontSize: "0.72rem", textTransform: "uppercase", letterSpacing: "0.05em", color: "#ccfbf1", fontWeight: 700 }}>
                  Session Change Request
                </div>
                <h3 style={{ margin: "0.2rem 0 0", fontSize: "1.1rem", fontWeight: 800 }}>
                  {changeRequestModalSession.student?.student_name || "Student"} • {changeRequestModalSession.subject}
                </h3>
                <div style={{ fontSize: "0.74rem", color: "#e0f2fe", marginTop: "0.15rem" }}>
                  Current: 📅 {changeRequestModalSession.date} • 🕒 {changeRequestModalSession.start_time?.slice(0, 5)} - {changeRequestModalSession.end_time?.slice(0, 5)}
                </div>
              </div>
              <button
                type="button"
                onClick={() => !isSubmittingChangeRequest && setChangeRequestModalSession(null)}
                style={{ background: "rgba(255,255,255,0.2)", border: "none", color: "#fff", width: "30px", height: "30px", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}
              >
                <X size={16} />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmitChangeRequest} style={{ display: "flex", flexDirection: "column", flex: 1, overflow: "hidden" }}>
              <div style={{ padding: "1.25rem 1.5rem", overflowY: "auto", display: "flex", flexDirection: "column", gap: "1rem", flex: 1 }}>
                {changeRequestError && (
                  <div style={{ background: "#fee2e2", border: "1px solid #fecaca", color: "#dc2626", borderRadius: "8px", padding: "0.75rem", fontSize: "0.82rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <AlertCircle size={16} /> {changeRequestError}
                  </div>
                )}

                {/* Request Type Selector (Segmented) */}
                <div>
                  <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#374151", marginBottom: "0.35rem" }}>
                    Request Type <span style={{ color: "#ef4444" }}>*</span>
                  </label>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.6rem" }}>
                    <button
                      type="button"
                      onClick={() => setChangeRequestForm({ ...changeRequestForm, request_type: "reschedule" })}
                      style={{
                        padding: "0.65rem 0.85rem",
                        borderRadius: "8px",
                        border: changeRequestForm.request_type === "reschedule" ? "2px solid #0d9488" : "1.5px solid #cbd5e1",
                        background: changeRequestForm.request_type === "reschedule" ? "#f0fdf9" : "#fff",
                        color: changeRequestForm.request_type === "reschedule" ? "#0f766e" : "#475569",
                        fontWeight: 700,
                        fontSize: "0.85rem",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "0.4rem",
                      }}
                    >
                      <RotateCcw size={15} /> Propose Reschedule
                    </button>

                    <button
                      type="button"
                      onClick={() => setChangeRequestForm({ ...changeRequestForm, request_type: "cancellation" })}
                      style={{
                        padding: "0.65rem 0.85rem",
                        borderRadius: "8px",
                        border: changeRequestForm.request_type === "cancellation" ? "2px solid #ef4444" : "1.5px solid #cbd5e1",
                        background: changeRequestForm.request_type === "cancellation" ? "#fef2f2" : "#fff",
                        color: changeRequestForm.request_type === "cancellation" ? "#b91c1c" : "#475569",
                        fontWeight: 700,
                        fontSize: "0.85rem",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "0.4rem",
                      }}
                    >
                      <XCircle size={15} /> Request Cancellation
                    </button>
                  </div>
                </div>

                {/* If Reschedule: Proposed Date and Times */}
                {changeRequestForm.request_type === "reschedule" && (
                  <div style={{ background: "#f8fafc", padding: "0.9rem", borderRadius: "10px", border: "1px solid #e2e8f0", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                    <div style={{ fontSize: "0.75rem", fontWeight: 700, color: "#0369a1", textTransform: "uppercase" }}>
                      Proposed New Date & Time
                    </div>

                    <div>
                      <label style={{ display: "block", fontSize: "0.76rem", fontWeight: 700, color: "#475569", marginBottom: "0.25rem" }}>
                        Proposed Date <span style={{ color: "#ef4444" }}>*</span>
                      </label>
                      <input
                        type="date"
                        required
                        value={changeRequestForm.proposed_date}
                        onChange={(e) => setChangeRequestForm({ ...changeRequestForm, proposed_date: e.target.value })}
                        style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "8px", border: "1.5px solid #cbd5e1", fontSize: "0.85rem", outline: "none", background: "#fff" }}
                      />
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.65rem" }}>
                      <div>
                        <label style={{ display: "block", fontSize: "0.76rem", fontWeight: 700, color: "#475569", marginBottom: "0.25rem" }}>
                          Start Time <span style={{ color: "#ef4444" }}>*</span>
                        </label>
                        <input
                          type="time"
                          required
                          value={changeRequestForm.proposed_start_time}
                          onChange={(e) => setChangeRequestForm({ ...changeRequestForm, proposed_start_time: e.target.value })}
                          style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "8px", border: "1.5px solid #cbd5e1", fontSize: "0.85rem", outline: "none", background: "#fff" }}
                        />
                      </div>

                      <div>
                        <label style={{ display: "block", fontSize: "0.76rem", fontWeight: 700, color: "#475569", marginBottom: "0.25rem" }}>
                          End Time (Optional)
                        </label>
                        <input
                          type="time"
                          value={changeRequestForm.proposed_end_time}
                          onChange={(e) => setChangeRequestForm({ ...changeRequestForm, proposed_end_time: e.target.value })}
                          style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "8px", border: "1.5px solid #cbd5e1", fontSize: "0.85rem", outline: "none", background: "#fff" }}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Reason for change */}
                <div>
                  <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#374151", marginBottom: "0.35rem" }}>
                    Reason for Request <span style={{ color: "#ef4444" }}>*</span>
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={changeRequestForm.reason}
                    onChange={(e) => setChangeRequestForm({ ...changeRequestForm, reason: e.target.value })}
                    placeholder="e.g. Doctor appointment on Tuesday morning, student exam preparation conflict, etc."
                    style={{ width: "100%", padding: "0.6rem 0.8rem", borderRadius: "8px", border: "1.5px solid #cbd5e1", fontSize: "0.85rem", outline: "none", resize: "vertical", fontFamily: "inherit" }}
                  />
                  <span style={{ fontSize: "0.72rem", color: "#64748b" }}>
                    This reason is sent to the admin team to coordinate with the student's parents.
                  </span>
                </div>

                {/* Notice */}
                <div style={{ background: "#fffbeb", border: "1px solid #fde68a", borderRadius: "8px", padding: "0.7rem 0.85rem", fontSize: "0.76rem", color: "#b45309", display: "flex", gap: "0.5rem", alignItems: "flex-start" }}>
                  <AlertCircle size={15} style={{ flexShrink: 0, marginTop: "0.1rem" }} />
                  <div>
                    Once submitted, this request will be marked as <strong>Awaiting Admin Review</strong>. The session will remain scheduled until an administrator approves the change.
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div style={{ padding: "1rem 1.5rem", borderTop: "1px solid #e2e8f0", background: "#f8fafc", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <button
                  type="button"
                  onClick={() => !isSubmittingChangeRequest && setChangeRequestModalSession(null)}
                  style={{ padding: "0.55rem 1rem", borderRadius: "8px", background: "#f1f5f9", border: "none", color: "#475569", fontWeight: 600, fontSize: "0.82rem", cursor: "pointer" }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingChangeRequest}
                  style={{
                    padding: "0.55rem 1.35rem",
                    borderRadius: "8px",
                    background: isSubmittingChangeRequest
                      ? "#94a3b8"
                      : changeRequestForm.request_type === "cancellation"
                        ? "#dc2626"
                        : "linear-gradient(135deg,#0d9488,#0f766e)",
                    border: "none",
                    color: "#fff",
                    fontWeight: 700,
                    fontSize: "0.84rem",
                    cursor: isSubmittingChangeRequest ? "not-allowed" : "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.35rem",
                  }}
                >
                  <Send size={14} />{" "}
                  {isSubmittingChangeRequest
                    ? "Submitting…"
                    : changeRequestForm.request_type === "cancellation"
                      ? "Submit Cancellation"
                      : "Submit Request"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Assign Homework Modal ── */}
      {showAssignmentModal && (
        <div
          onClick={() => setShowAssignmentModal(false)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15,23,42,0.65)",
            backdropFilter: "blur(4px)",
            zIndex: 1050,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "1rem",
            animation: "fadeUp 0.15s ease",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "#fff",
              borderRadius: "16px",
              width: "100%",
              maxWidth: "540px",
              padding: "1.75rem",
              boxShadow: "0 25px 60px rgba(0,0,0,0.3)",
              display: "flex",
              flexDirection: "column",
              gap: "1rem",
              maxHeight: "90vh",
              overflowY: "auto",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid #f1f5f9", paddingBottom: "0.75rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <div style={{ width: "32px", height: "32px", borderRadius: "8px", background: "#e8f8f7", color: "#0d9488", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <BookOpen size={18} />
                </div>
                <div>
                  <h3 style={{ fontSize: "1.05rem", fontWeight: 800, color: "#0f172a", margin: 0 }}>
                    Assign Homework Task
                  </h3>
                  <span style={{ fontSize: "0.72rem", color: "#64748b" }}>Create a task for an assigned student</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAssignmentModal(false)}
                style={{ background: "none", border: "none", cursor: "pointer", color: "#64748b" }}
              >
                <X size={18} />
              </button>
            </div>

            {assignmentError && (
              <div style={{ background: "#fee2e2", border: "1px solid #fecaca", color: "#dc2626", borderRadius: "8px", padding: "0.7rem", fontSize: "0.8rem", display: "flex", alignItems: "center", gap: "0.4rem" }}>
                <AlertCircle size={15} /> {assignmentError}
              </div>
            )}

            <form onSubmit={handleCreateAssignment} style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
              <div>
                <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#374151", marginBottom: "0.3rem" }}>
                  Select Student <span style={{ color: "#dc2626" }}>*</span>
                </label>
                <select
                  value={assignmentForm.student_id}
                  onChange={(e) => setAssignmentForm({ ...assignmentForm, student_id: e.target.value })}
                  required
                  style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "8px", border: "1.5px solid #e2e8f0", fontSize: "0.85rem", background: "#fff", outline: "none" }}
                >
                  <option value="">-- Choose Assigned Student --</option>
                  {students.map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.student_name} ({st.email || "No email"})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#374151", marginBottom: "0.3rem" }}>
                  Assignment Title <span style={{ color: "#dc2626" }}>*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Quadratic Equations Practice Worksheet 3"
                  value={assignmentForm.title}
                  onChange={(e) => setAssignmentForm({ ...assignmentForm, title: e.target.value })}
                  required
                  style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "8px", border: "1.5px solid #e2e8f0", fontSize: "0.85rem", outline: "none" }}
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#374151", marginBottom: "0.3rem" }}>
                  Task Description &amp; Instructions <span style={{ color: "#dc2626" }}>*</span>
                </label>
                <textarea
                  placeholder="Provide detailed instructions for the student (e.g. Complete questions 1 to 15 on page 42, show full working steps)..."
                  rows={4}
                  value={assignmentForm.description}
                  onChange={(e) => setAssignmentForm({ ...assignmentForm, description: e.target.value })}
                  required
                  style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "8px", border: "1.5px solid #e2e8f0", fontSize: "0.85rem", resize: "vertical", outline: "none" }}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                <div>
                  <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#374151", marginBottom: "0.3rem" }}>
                    Due Date &amp; Time <span style={{ color: "#dc2626" }}>*</span>
                  </label>
                  <input
                    type="datetime-local"
                    value={assignmentForm.due_date}
                    onChange={(e) => setAssignmentForm({ ...assignmentForm, due_date: e.target.value })}
                    required
                    style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "8px", border: "1.5px solid #e2e8f0", fontSize: "0.82rem", outline: "none" }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#374151", marginBottom: "0.3rem" }}>
                    Max Points
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="1000"
                    value={assignmentForm.max_points}
                    onChange={(e) => setAssignmentForm({ ...assignmentForm, max_points: e.target.value })}
                    style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "8px", border: "1.5px solid #e2e8f0", fontSize: "0.85rem", outline: "none" }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#374151", marginBottom: "0.3rem" }}>
                  Attach Worksheet or PDF (Optional)
                </label>
                <input
                  type="file"
                  onChange={(e) => setAssignmentFile(e.target.files?.[0] || null)}
                  style={{ width: "100%", padding: "0.45rem", borderRadius: "8px", border: "1.5px dashed #cbd5e1", fontSize: "0.8rem", background: "#f8fafc" }}
                />
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.75rem", marginTop: "0.5rem" }}>
                <button
                  type="button"
                  onClick={() => setShowAssignmentModal(false)}
                  style={{ padding: "0.55rem 1rem", borderRadius: "8px", border: "1px solid #cbd5e1", background: "#fff", color: "#475569", fontSize: "0.82rem", fontWeight: 600, cursor: "pointer" }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingAssignment}
                  className="action-btn"
                  style={{ background: "#20b2a4", color: "#fff", padding: "0.55rem 1.25rem", fontSize: "0.82rem" }}
                >
                  {isSubmittingAssignment ? "Assigning…" : "Assign Homework"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Grade Submission Modal ── */}
      {gradeModalAssignment && (
        <div
          onClick={() => setGradeModalAssignment(null)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15,23,42,0.65)",
            backdropFilter: "blur(4px)",
            zIndex: 1050,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "1rem",
            animation: "fadeUp 0.15s ease",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "#fff",
              borderRadius: "16px",
              width: "100%",
              maxWidth: "480px",
              padding: "1.75rem",
              boxShadow: "0 25px 60px rgba(0,0,0,0.3)",
              display: "flex",
              flexDirection: "column",
              gap: "1rem",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid #f1f5f9", paddingBottom: "0.75rem" }}>
              <div>
                <h3 style={{ fontSize: "1.05rem", fontWeight: 800, color: "#0f172a", margin: 0 }}>
                  Grade Submission
                </h3>
                <span style={{ fontSize: "0.72rem", color: "#64748b" }}>
                  {gradeModalAssignment.title} (Max: {gradeModalAssignment.max_points} pts)
                </span>
              </div>
              <button
                type="button"
                onClick={() => setGradeModalAssignment(null)}
                style={{ background: "none", border: "none", cursor: "pointer", color: "#64748b" }}
              >
                <X size={18} />
              </button>
            </div>

            {gradeError && (
              <div style={{ background: "#fee2e2", border: "1px solid #fecaca", color: "#dc2626", borderRadius: "8px", padding: "0.65rem", fontSize: "0.8rem", display: "flex", alignItems: "center", gap: "0.4rem" }}>
                <AlertCircle size={15} /> {gradeError}
              </div>
            )}

            <form onSubmit={handleGradeAssignment} style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
              <div>
                <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#374151", marginBottom: "0.3rem" }}>
                  Score Earned (0 - {gradeModalAssignment.max_points}) <span style={{ color: "#dc2626" }}>*</span>
                </label>
                <input
                  type="number"
                  min="0"
                  max={gradeModalAssignment.max_points}
                  step="0.5"
                  placeholder={`Score out of ${gradeModalAssignment.max_points}`}
                  value={gradeForm.grade}
                  onChange={(e) => setGradeForm({ ...gradeForm, grade: e.target.value })}
                  required
                  style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "8px", border: "1.5px solid #e2e8f0", fontSize: "0.9rem", fontWeight: 700, outline: "none" }}
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#374151", marginBottom: "0.3rem" }}>
                  Feedback &amp; Constructive Remarks (Optional)
                </label>
                <textarea
                  placeholder="Provide personalized commentary, areas where the student excelled, and steps for improvement..."
                  rows={4}
                  value={gradeForm.feedback}
                  onChange={(e) => setGradeForm({ ...gradeForm, feedback: e.target.value })}
                  style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "8px", border: "1.5px solid #e2e8f0", fontSize: "0.85rem", resize: "vertical", outline: "none" }}
                />
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.75rem", marginTop: "0.5rem" }}>
                <button
                  type="button"
                  onClick={() => setGradeModalAssignment(null)}
                  style={{ padding: "0.55rem 1rem", borderRadius: "8px", border: "1px solid #cbd5e1", background: "#fff", color: "#475569", fontSize: "0.82rem", fontWeight: 600, cursor: "pointer" }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isGrading}
                  className="action-btn"
                  style={{ background: "#059669", color: "#fff", padding: "0.55rem 1.25rem", fontSize: "0.82rem" }}
                >
                  {isGrading ? "Saving…" : "Save Grade & Feedback"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Start New Conversation Modal: Pick Student & Launch Direct ── */}
      {showNewConvModal && (
        <div
          onClick={() => setShowNewConvModal(false)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15,23,42,0.65)",
            backdropFilter: "blur(4px)",
            zIndex: 1050,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "1rem",
            animation: "fadeUp 0.15s ease",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "#fff",
              borderRadius: "16px",
              width: "100%",
              maxWidth: "520px",
              padding: "1.75rem",
              boxShadow: "0 25px 60px rgba(0,0,0,0.3)",
              display: "flex",
              flexDirection: "column",
              gap: "1rem",
              maxHeight: "85vh",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid #f1f5f9", paddingBottom: "0.75rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <div style={{ width: "34px", height: "34px", borderRadius: "8px", background: "#e8f8f7", color: "#0d9488", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <MessageSquare size={18} />
                </div>
                <div>
                  <h3 style={{ fontSize: "1.05rem", fontWeight: 800, color: "#0f172a", margin: 0 }}>
                    New Student Message
                  </h3>
                  <p style={{ fontSize: "0.74rem", color: "#64748b", margin: "0.15rem 0 0 0" }}>
                    Select an assigned student to launch directly into chat
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowNewConvModal(false)}
                style={{ background: "none", border: "none", cursor: "pointer", color: "#64748b", padding: "0.25rem" }}
              >
                <X size={18} />
              </button>
            </div>

            {/* Student Search */}
            <div className="search-box" style={{ padding: "0.45rem 0.75rem" }}>
              <Search size={14} color="#94a3b8" />
              <input
                type="text"
                placeholder="Search assigned students by name or subject..."
                value={studentModalSearch}
                onChange={(e) => setStudentModalSearch(e.target.value)}
                style={{ fontSize: "0.82rem" }}
              />
            </div>

            {/* Student Selection List */}
            <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: "0.5rem", minHeight: "160px", maxHeight: "360px", paddingRight: "0.25rem" }}>
              {loadingChatContacts ? (
                <div style={{ padding: "2.5rem 1rem", textAlign: "center", color: "#64748b", fontSize: "0.82rem" }}>
                  <div style={{ width: "22px", height: "22px", border: "2px solid #20b2a4", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.8s linear infinite", margin: "0 auto 0.6rem" }} />
                  Loading your assigned students…
                </div>
              ) : (() => {
                const { adminContact } = getResolvedAdminEntry();

                const baseContacts = chatContacts.length > 0
                  ? chatContacts
                  : students.map((s) => ({
                    user_id: s.id,
                    student_id: s.id,
                    name: s.student_name,
                    subject: (s as any).subject || (Array.isArray((s as any).subjects) ? (s as any).subjects.join(", ") : ""),
                    level: s.level || "",
                    has_existing_conversation: false,
                    conversation_id: null,
                  }));

                const allContacts = [adminContact, ...baseContacts].filter((c) => {
                  if (!studentModalSearch.trim()) return true;
                  const q = studentModalSearch.toLowerCase();
                  return (c.name || "").toLowerCase().includes(q) || (c.subject || "").toLowerCase().includes(q);
                });

                if (allContacts.length === 0) {
                  return (
                    <div style={{ padding: "2.5rem 1rem", textAlign: "center", color: "#94a3b8" }}>
                      <Users size={28} style={{ margin: "0 auto 0.5rem", opacity: 0.5 }} />
                      <p style={{ fontSize: "0.84rem", margin: 0, fontWeight: 600 }}>No students found</p>
                      <span style={{ fontSize: "0.72rem" }}>No assigned students match your search</span>
                    </div>
                  );
                }

                return allContacts.map((contact) => {
                  const idKey = contact.user_id || contact.student_id;
                  const isLaunching = launchingChatId === idKey;
                  return (
                    <div
                      key={idKey}
                      onClick={() => !isLaunching && handleLaunchStudentChat(contact)}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "0.75rem 1rem",
                        borderRadius: "10px",
                        border: "1.5px solid #e2e8f0",
                        background: "#fff",
                        cursor: isLaunching ? "wait" : "pointer",
                        transition: "all 0.15s ease",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.borderColor = "#20b2a4";
                        e.currentTarget.style.background = "#f0fdf9";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.borderColor = "#e2e8f0";
                        e.currentTarget.style.background = "#fff";
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                        <div style={{
                          width: "38px",
                          height: "38px",
                          borderRadius: "50%",
                          background: (contact as any).role === "admin"
                            ? "linear-gradient(135deg,#0284c7,#0369a1)"
                            : "linear-gradient(135deg,#0d9488,#0f766e)",
                          color: "#fff",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontWeight: 800,
                          fontSize: "0.9rem",
                          flexShrink: 0,
                        }}>
                          {(contact as any).role === "admin" ? (
                            <ShieldCheck size={18} />
                          ) : (
                            contact.name?.charAt(0) || "S"
                          )}
                        </div>
                        <div>
                          <div style={{ display: "flex", alignItems: "center", gap: "0.45rem" }}>
                            <span style={{ fontSize: "0.88rem", fontWeight: 700, color: "#0f172a" }}>
                              {contact.name}
                            </span>
                            {contact.has_existing_conversation && (
                              <span style={{ fontSize: "0.65rem", background: "#f0fdf4", color: "#16a34a", padding: "0.1rem 0.4rem", borderRadius: "4px", fontWeight: 700 }}>
                                Active Chat
                              </span>
                            )}
                          </div>
                          <div style={{ fontSize: "0.74rem", color: "#64748b", marginTop: "0.1rem" }}>
                            {contact.subject ? contact.subject : "Assigned Student"}
                            {contact.level ? ` • ${contact.level}` : ""}
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={isLaunching}
                        style={{
                          background: "#20b2a4",
                          color: "#fff",
                          border: "none",
                          borderRadius: "8px",
                          padding: "0.4rem 0.85rem",
                          fontSize: "0.76rem",
                          fontWeight: 700,
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "0.35rem",
                          cursor: isLaunching ? "wait" : "pointer",
                          pointerEvents: "none",
                        }}
                      >
                        {isLaunching ? (
                          "Opening…"
                        ) : (
                          <>
                            <Send size={12} />
                            <span>Message</span>
                          </>
                        )}
                      </button>
                    </div>
                  );
                });
              })()}
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", borderTop: "1px solid #f1f5f9", paddingTop: "0.75rem" }}>
              <button
                type="button"
                onClick={() => setShowNewConvModal(false)}
                style={{ padding: "0.5rem 1rem", borderRadius: "8px", border: "1px solid #cbd5e1", background: "#fff", color: "#475569", fontSize: "0.8rem", fontWeight: 600, cursor: "pointer" }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Sign Out Confirmation Dialog ── */}
      {showLogoutConfirm && (
        <div
          onClick={() => !isLoggingOut && setShowLogoutConfirm(false)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15,23,42,0.65)",
            backdropFilter: "blur(4px)",
            zIndex: 1100,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "1rem",
            animation: "fadeUp 0.15s ease",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "#fff",
              borderRadius: "16px",
              width: "100%",
              maxWidth: "400px",
              padding: "1.75rem 1.5rem",
              boxShadow: "0 25px 60px rgba(0,0,0,0.3)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              textAlign: "center",
            }}
          >
            <div
              style={{
                width: "56px",
                height: "56px",
                borderRadius: "50%",
                background: "#fee2e2",
                color: "#dc2626",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                marginBottom: "1rem",
              }}
            >
              <LogOut size={26} />
            </div>

            <h3 style={{ fontSize: "1.1rem", fontWeight: 800, color: "#0f172a", margin: "0 0 0.4rem" }}>
              Confirm Sign Out
            </h3>
            <p style={{ fontSize: "0.84rem", color: "#64748b", margin: "0 0 1.5rem", lineHeight: 1.55 }}>
              Are you sure you want to sign out of the Tutor Portal? Your session data is safe.
            </p>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", width: "100%" }}>
              <button
                type="button"
                onClick={() => !isLoggingOut && setShowLogoutConfirm(false)}
                disabled={isLoggingOut}
                style={{
                  padding: "0.6rem 1rem",
                  borderRadius: "8px",
                  border: "1.5px solid #cbd5e1",
                  background: "#fff",
                  color: isLoggingOut ? "#94a3b8" : "#475569",
                  fontSize: "0.84rem",
                  fontWeight: 600,
                  cursor: isLoggingOut ? "not-allowed" : "pointer",
                  opacity: isLoggingOut ? 0.6 : 1,
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleLogout}
                disabled={isLoggingOut}
                style={{
                  padding: "0.6rem 1rem",
                  borderRadius: "8px",
                  border: "none",
                  background: isLoggingOut ? "#991b1b" : "#dc2626",
                  color: "#fff",
                  fontSize: "0.84rem",
                  fontWeight: 700,
                  cursor: isLoggingOut ? "not-allowed" : "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "0.4rem",
                  boxShadow: "0 2px 6px rgba(220,38,38,0.3)",
                  opacity: isLoggingOut ? 0.85 : 1,
                }}
              >
                {isLoggingOut ? (
                  <>
                    <span
                      style={{
                        display: "inline-block",
                        width: "0.85rem",
                        height: "0.85rem",
                        border: "2px solid rgba(255,255,255,0.3)",
                        borderTopColor: "#fff",
                        borderRadius: "50%",
                        animation: "spin 0.8s linear infinite",
                      }}
                    />
                    Signing out…
                  </>
                ) : (
                  <>
                    <LogOut size={15} /> Yes, Sign Out
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Join Google Meet Dialogue (Test vs Begin Class Confirmation) ── */}
      {meetModalSession && (
        <div
          onClick={() => {
            if (!attendanceLoadingId) setMeetModalSession(null);
          }}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15,23,42,0.7)",
            backdropFilter: "blur(4px)",
            zIndex: 1100,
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
              padding: "1.75rem",
              width: "100%",
              maxWidth: "460px",
              boxShadow: "0 25px 50px -12px rgba(0,0,0,0.25)",
              textAlign: "center",
            }}
          >
            {meetModalStep === "choose" ? (
              <>
                <div
                  style={{
                    width: "3.5rem",
                    height: "3.5rem",
                    borderRadius: "50%",
                    background: "#f0fdfa",
                    border: "2px solid #20b2a4",
                    color: "#0d9488",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    margin: "0 auto 1rem",
                  }}
                >
                  <Video size={26} />
                </div>

                <h3 style={{ fontSize: "1.2rem", fontWeight: 800, color: "#0f172a", margin: "0 0 0.35rem" }}>
                  Join Google Meet
                </h3>
                <p style={{ fontSize: "0.86rem", color: "#64748b", margin: "0 0 1.5rem", lineHeight: 1.5 }}>
                  {meetModalSession.subject ? (
                    <strong>{meetModalSession.subject}</strong>
                  ) : (
                    "Lesson Session"
                  )}
                  {meetModalSession.student_name && ` with ${meetModalSession.student_name}`}.
                  <br />
                  Would you like to test your room or begin the class now?
                </p>

                <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                  <button
                    type="button"
                    onClick={() => {
                      if (meetModalSession.meeting_link && typeof window !== "undefined") {
                        window.open(meetModalSession.meeting_link, "_blank", "noreferrer");
                      }
                      showToast("Opened Google Meet room for audio/video check.");
                      setMeetModalSession(null);
                    }}
                    style={{
                      padding: "0.8rem 1rem",
                      borderRadius: "10px",
                      border: "1.5px solid #cbd5e1",
                      background: "#f8fafc",
                      color: "#0f172a",
                      fontSize: "0.88rem",
                      fontWeight: 700,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      transition: "all 0.15s",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", textAlign: "left" }}>
                      <span style={{ fontSize: "1.1rem" }}>🧪</span>
                      <div>
                        <div style={{ fontWeight: 800 }}>Test Audio &amp; Video</div>
                        <div style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: 400 }}>Preview room only (does not record attendance)</div>
                      </div>
                    </div>
                    <span style={{ fontSize: "0.85rem", color: "#20b2a4", fontWeight: 800 }}>›</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setMeetModalStep("confirm")}
                    style={{
                      padding: "0.85rem 1rem",
                      borderRadius: "10px",
                      border: "none",
                      background: "linear-gradient(135deg, #20b2a4 0%, #0d9488 100%)",
                      color: "#fff",
                      fontSize: "0.88rem",
                      fontWeight: 800,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      boxShadow: "0 4px 12px rgba(32,178,164,0.3)",
                      transition: "all 0.15s",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", textAlign: "left" }}>
                      <span style={{ fontSize: "1.1rem" }}>🚀</span>
                      <div>
                        <div style={{ fontWeight: 800 }}>Begin Class Now</div>
                        <div style={{ fontSize: "0.75rem", color: "#ccfbf1", fontWeight: 400 }}>Check in, track attendance &amp; launch Meet</div>
                      </div>
                    </div>
                    <span style={{ fontSize: "0.85rem", color: "#fff", fontWeight: 800 }}>›</span>
                  </button>
                </div>

                <div style={{ marginTop: "1.25rem" }}>
                  <button
                    type="button"
                    onClick={() => setMeetModalSession(null)}
                    style={{
                      background: "none",
                      border: "none",
                      color: "#94a3b8",
                      fontSize: "0.82rem",
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </>
            ) : (
              <>
                <div
                  style={{
                    width: "3.5rem",
                    height: "3.5rem",
                    borderRadius: "50%",
                    background: "#ecfdf5",
                    border: "2px solid #10b981",
                    color: "#059669",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    margin: "0 auto 1rem",
                  }}
                >
                  <CheckCircle2 size={26} />
                </div>

                <h3 style={{ fontSize: "1.2rem", fontWeight: 800, color: "#0f172a", margin: "0 0 0.35rem" }}>
                  Ready to Start Class?
                </h3>
                <p style={{ fontSize: "0.86rem", color: "#475569", margin: "0 0 1.5rem", lineHeight: 1.55 }}>
                  Are you double-sure you want to begin this lesson right now?
                  <br />
                  <span style={{ fontSize: "0.78rem", color: "#059669", fontWeight: 600, display: "block", marginTop: "0.35rem" }}>
                    ✓ This will log your attendance, start the lesson timer, and open Google Meet.
                  </span>
                </p>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                  <button
                    type="button"
                    onClick={() => setMeetModalStep("choose")}
                    disabled={attendanceLoadingId === meetModalSession.id}
                    style={{
                      padding: "0.7rem 1rem",
                      borderRadius: "8px",
                      border: "1.5px solid #cbd5e1",
                      background: "#fff",
                      color: "#475569",
                      fontSize: "0.85rem",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    Go Back
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      const sid = meetModalSession.id;
                      const link = meetModalSession.meeting_link;
                      setMeetModalSession(null);
                      await handleJoinSession(sid, link);
                    }}
                    disabled={attendanceLoadingId === meetModalSession.id}
                    style={{
                      padding: "0.7rem 1rem",
                      borderRadius: "8px",
                      border: "none",
                      background: "linear-gradient(135deg, #059669 0%, #047857 100%)",
                      color: "#fff",
                      fontSize: "0.85rem",
                      fontWeight: 800,
                      cursor: "pointer",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "0.4rem",
                      boxShadow: "0 4px 12px rgba(5,150,105,0.3)",
                    }}
                  >
                    <Check size={16} /> Yes, Begin Class
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* ══════════════ CREATE / EDIT MONTHLY REPORT MODAL ══════════════ */}
      {showMonthlyReportModal && (
        <div
          style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,0.7)", backdropFilter: "blur(4px)", zIndex: 1050, display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem", animation: "fadeUp 0.2s ease" }}
          onClick={() => !isSubmittingMonthlyReport && setShowMonthlyReportModal(false)}
        >
          <div
            style={{ background: "#fff", borderRadius: "16px", width: "100%", maxWidth: "620px", maxHeight: "92vh", overflowY: "auto", boxShadow: "0 25px 60px -15px rgba(0,0,0,0.3)", border: "1px solid #e2e8f0", display: "flex", flexDirection: "column" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ background: "linear-gradient(135deg,#0f172a,#1e293b)", color: "#fff", padding: "1.15rem 1.4rem", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div>
                <h3 style={{ margin: 0, fontSize: "1.02rem", fontWeight: 800 }}>
                  {editingMonthlyReport ? "Edit Monthly Progress Report" : "Write Monthly Progress Report"}
                </h3>
                <div style={{ fontSize: "0.74rem", color: "#94a3b8", marginTop: "0.15rem" }}>
                  Submitted reports are reviewed by Admin before becoming visible to parents
                </div>
              </div>
              <button
                type="button"
                onClick={() => !isSubmittingMonthlyReport && setShowMonthlyReportModal(false)}
                style={{ background: "rgba(255,255,255,0.15)", border: "none", color: "#fff", width: "28px", height: "28px", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}
              >
                <X size={15} />
              </button>
            </div>

            <div style={{ padding: "1.35rem", display: "flex", flexDirection: "column", gap: "0.85rem" }}>
              {monthlyReportError && (
                <div style={{ background: "#fef2f2", border: "1px solid #fecaca", color: "#b91c1c", borderRadius: "8px", padding: "0.65rem 0.85rem", fontSize: "0.8rem", display: "flex", alignItems: "center", gap: "0.45rem" }}>
                  <AlertCircle size={15} style={{ flexShrink: 0 }} />
                  <span>{monthlyReportError}</span>
                </div>
              )}

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                <div>
                  <label style={{ display: "block", fontSize: "0.76rem", fontWeight: 700, color: "#334155", marginBottom: "0.25rem" }}>Student *</label>
                  <select
                    value={monthlyForm.student_id}
                    disabled={Boolean(editingMonthlyReport)}
                    onChange={(e) => {
                      const val = e.target.value;
                      const st = students.find((s) => String(s.id) === val);
                      const sub = st?.subject || monthlyForm.subject;
                      setMonthlyForm({ ...monthlyForm, student_id: val, subject: sub });
                    }}
                    style={{ width: "100%", padding: "0.52rem 0.7rem", borderRadius: "8px", border: "1.5px solid #cbd5e1", fontSize: "0.84rem", background: editingMonthlyReport ? "#f1f5f9" : "#fff" }}
                  >
                    <option value="">— Select Student —</option>
                    {students.map((st) => (
                      <option key={st.id} value={String(st.id)}>
                        {st.student_name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "0.76rem", fontWeight: 700, color: "#334155", marginBottom: "0.25rem" }}>Report Month *</label>
                  <input
                    type="month"
                    value={monthlyForm.report_month}
                    onChange={(e) => setMonthlyForm({ ...monthlyForm, report_month: e.target.value })}
                    style={{ width: "100%", padding: "0.5rem 0.7rem", borderRadius: "8px", border: "1.5px solid #cbd5e1", fontSize: "0.84rem" }}
                  />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.75rem" }}>
                <div>
                  <label style={{ display: "block", fontSize: "0.76rem", fontWeight: 700, color: "#334155", marginBottom: "0.25rem" }}>Subject *</label>
                  <input
                    type="text"
                    placeholder="e.g. Mathematics"
                    value={monthlyForm.subject}
                    onChange={(e) => setMonthlyForm({ ...monthlyForm, subject: e.target.value })}
                    style={{ width: "100%", padding: "0.52rem 0.7rem", borderRadius: "8px", border: "1.5px solid #cbd5e1", fontSize: "0.84rem" }}
                  />
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "0.76rem", fontWeight: 700, color: "#334155", marginBottom: "0.25rem" }}>Homework</label>
                  <select
                    value={monthlyForm.homework_completion}
                    onChange={(e) => setMonthlyForm({ ...monthlyForm, homework_completion: e.target.value })}
                    style={{ width: "100%", padding: "0.52rem 0.7rem", borderRadius: "8px", border: "1.5px solid #cbd5e1", fontSize: "0.84rem", background: "#fff" }}
                  >
                    <option value="excellent">Excellent</option>
                    <option value="good">Good</option>
                    <option value="satisfactory">Satisfactory</option>
                    <option value="needs_improvement">Needs Improvement</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "0.76rem", fontWeight: 700, color: "#334155", marginBottom: "0.25rem" }}>Overall Rating</label>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.25rem", height: "36px" }}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setMonthlyForm({ ...monthlyForm, overall_rating: star })}
                        style={{ background: "none", border: "none", cursor: "pointer", padding: "0.1rem", fontSize: "1.2rem", color: star <= monthlyForm.overall_rating ? "#f59e0b" : "#cbd5e1" }}
                      >
                        ★
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label style={{ display: "block", fontSize: "0.76rem", fontWeight: 700, color: "#334155", marginBottom: "0.25rem" }}>Overall Progress Summary *</label>
                <textarea
                  rows={3}
                  placeholder="Summarize the student's monthly academic progress..."
                  value={monthlyForm.overall_progress}
                  onChange={(e) => setMonthlyForm({ ...monthlyForm, overall_progress: e.target.value })}
                  style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "8px", border: "1.5px solid #cbd5e1", fontSize: "0.84rem", fontFamily: "inherit", resize: "vertical" }}
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: "0.76rem", fontWeight: 700, color: "#334155", marginBottom: "0.25rem" }}>Topics Covered</label>
                <input
                  type="text"
                  placeholder="e.g. Quadratic factorization, completing the square"
                  value={monthlyForm.topics_covered}
                  onChange={(e) => setMonthlyForm({ ...monthlyForm, topics_covered: e.target.value })}
                  style={{ width: "100%", padding: "0.52rem 0.7rem", borderRadius: "8px", border: "1.5px solid #cbd5e1", fontSize: "0.84rem" }}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                <div>
                  <label style={{ display: "block", fontSize: "0.76rem", fontWeight: 700, color: "#334155", marginBottom: "0.25rem" }}>Strengths</label>
                  <textarea
                    rows={2}
                    placeholder="Key strengths shown this month..."
                    value={monthlyForm.strengths}
                    onChange={(e) => setMonthlyForm({ ...monthlyForm, strengths: e.target.value })}
                    style={{ width: "100%", padding: "0.5rem 0.7rem", borderRadius: "8px", border: "1.5px solid #cbd5e1", fontSize: "0.82rem", fontFamily: "inherit" }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "0.76rem", fontWeight: 700, color: "#334155", marginBottom: "0.25rem" }}>Areas for Improvement</label>
                  <textarea
                    rows={2}
                    placeholder="Skills or topics needing extra focus..."
                    value={monthlyForm.areas_for_improvement}
                    onChange={(e) => setMonthlyForm({ ...monthlyForm, areas_for_improvement: e.target.value })}
                    style={{ width: "100%", padding: "0.5rem 0.7rem", borderRadius: "8px", border: "1.5px solid #cbd5e1", fontSize: "0.82rem", fontFamily: "inherit" }}
                  />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                <div>
                  <label style={{ display: "block", fontSize: "0.76rem", fontWeight: 700, color: "#334155", marginBottom: "0.25rem" }}>Goals for Next Month</label>
                  <textarea
                    rows={2}
                    placeholder="Targets for next month..."
                    value={monthlyForm.goals_for_next_month}
                    onChange={(e) => setMonthlyForm({ ...monthlyForm, goals_for_next_month: e.target.value })}
                    style={{ width: "100%", padding: "0.5rem 0.7rem", borderRadius: "8px", border: "1.5px solid #cbd5e1", fontSize: "0.82rem", fontFamily: "inherit" }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "0.76rem", fontWeight: 700, color: "#334155", marginBottom: "0.25rem" }}>Notes for Parents</label>
                  <textarea
                    rows={2}
                    placeholder="Message for parents once published..."
                    value={monthlyForm.notes_for_parents}
                    onChange={(e) => setMonthlyForm({ ...monthlyForm, notes_for_parents: e.target.value })}
                    style={{ width: "100%", padding: "0.5rem 0.7rem", borderRadius: "8px", border: "1.5px solid #cbd5e1", fontSize: "0.82rem", fontFamily: "inherit" }}
                  />
                </div>
              </div>
            </div>

            <div style={{ padding: "0.9rem 1.35rem", borderTop: "1px solid #e2e8f0", background: "#f8fafc", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.6rem", flexWrap: "wrap" }}>
              <button
                type="button"
                disabled={isSubmittingMonthlyReport}
                onClick={() => setShowMonthlyReportModal(false)}
                style={{ padding: "0.5rem 1rem", borderRadius: "8px", border: "1px solid #cbd5e1", background: "#fff", color: "#475569", fontSize: "0.8rem", fontWeight: 600, cursor: "pointer" }}
              >
                Cancel
              </button>
              <div style={{ display: "flex", gap: "0.55rem" }}>
                <button
                  type="button"
                  disabled={isSubmittingMonthlyReport}
                  onClick={() => handleSubmitMonthlyReport("draft")}
                  style={{ padding: "0.5rem 1rem", borderRadius: "8px", border: "1.5px solid #cbd5e1", background: "#fff", color: "#0f172a", fontSize: "0.8rem", fontWeight: 700, cursor: isSubmittingMonthlyReport ? "not-allowed" : "pointer" }}
                >
                  Save as Draft
                </button>
                <button
                  type="button"
                  disabled={isSubmittingMonthlyReport}
                  onClick={() => handleSubmitMonthlyReport("submitted")}
                  style={{ padding: "0.5rem 1.15rem", borderRadius: "8px", border: "none", background: isSubmittingMonthlyReport ? "#94a3b8" : "linear-gradient(135deg,#20b2a4,#0d9488)", color: "#fff", fontSize: "0.8rem", fontWeight: 700, cursor: isSubmittingMonthlyReport ? "not-allowed" : "pointer", display: "inline-flex", alignItems: "center", gap: "0.35rem" }}
                >
                  <Send size={13} /> {isSubmittingMonthlyReport ? "Saving…" : "Submit to Admin"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════ VIEW SINGLE MONTHLY REPORT MODAL ══════════════ */}
      {viewingMonthlyReport && (
        <div
          style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,0.7)", backdropFilter: "blur(4px)", zIndex: 1060, display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem", animation: "fadeUp 0.2s ease" }}
          onClick={() => setViewingMonthlyReport(null)}
        >
          <div
            style={{ background: "#fff", borderRadius: "16px", width: "100%", maxWidth: "600px", maxHeight: "90vh", overflowY: "auto", boxShadow: "0 25px 60px -15px rgba(0,0,0,0.3)", border: "1px solid #e2e8f0" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ background: "linear-gradient(135deg,#0f172a,#1e293b)", color: "#fff", padding: "1.15rem 1.4rem", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div>
                <div style={{ fontSize: "0.7rem", fontWeight: 700, color: "#5eead4", textTransform: "uppercase" }}>
                  Monthly Progress Report • {viewingMonthlyReport.report.report_month}
                </div>
                <h3 style={{ margin: "0.15rem 0 0", fontSize: "1.05rem", fontWeight: 800 }}>
                  {viewingMonthlyReport.report.student?.student_name || `Student #${viewingMonthlyReport.report.student_id}`} — {viewingMonthlyReport.report.subject}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setViewingMonthlyReport(null)}
                style={{ background: "rgba(255,255,255,0.15)", border: "none", color: "#fff", width: "28px", height: "28px", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}
              >
                <X size={15} />
              </button>
            </div>

            <div style={{ padding: "1.35rem", display: "flex", flexDirection: "column", gap: "0.9rem" }}>
              {viewingMonthlyReport.metrics && (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "0.6rem" }}>
                  <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "8px", padding: "0.6rem", textAlign: "center" }}>
                    <div style={{ fontSize: "1.1rem", fontWeight: 800, color: "#0f172a" }}>{viewingMonthlyReport.metrics.total_sessions}</div>
                    <div style={{ fontSize: "0.68rem", color: "#64748b", fontWeight: 600 }}>Total Sessions</div>
                  </div>
                  <div style={{ background: "#f0fdf9", border: "1px solid #a7f3d0", borderRadius: "8px", padding: "0.6rem", textAlign: "center" }}>
                    <div style={{ fontSize: "1.1rem", fontWeight: 800, color: "#065f46" }}>{viewingMonthlyReport.metrics.completed_sessions}</div>
                    <div style={{ fontSize: "0.68rem", color: "#047857", fontWeight: 600 }}>Completed</div>
                  </div>
                  <div style={{ background: "#eff6ff", border: "1px solid #bfdbfe", borderRadius: "8px", padding: "0.6rem", textAlign: "center" }}>
                    <div style={{ fontSize: "1.1rem", fontWeight: 800, color: "#1d4ed8" }}>{viewingMonthlyReport.metrics.lesson_reports_count}</div>
                    <div style={{ fontSize: "0.68rem", color: "#1e40af", fontWeight: 600 }}>Lesson Reports</div>
                  </div>
                </div>
              )}

              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem" }}>
                <span style={{ fontSize: "0.72rem", fontWeight: 700, padding: "0.18rem 0.6rem", borderRadius: "20px", ...(statusStyle[viewingMonthlyReport.report.status] || statusStyle.draft), textTransform: "capitalize" }}>
                  {(statusStyle[viewingMonthlyReport.report.status] || statusStyle.draft).label}
                </span>
                {viewingMonthlyReport.report.overall_rating && (
                  <span style={{ color: "#f59e0b", fontWeight: 800, fontSize: "0.9rem" }}>
                    {"★".repeat(Math.min(5, Math.max(1, Number(viewingMonthlyReport.report.overall_rating) || 5)))} ({viewingMonthlyReport.report.overall_rating}/5)
                  </span>
                )}
              </div>

              <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "8px", padding: "0.8rem" }}>
                <div style={{ fontSize: "0.7rem", fontWeight: 700, color: "#64748b", textTransform: "uppercase", marginBottom: "0.25rem" }}>Overall Progress</div>
                <div style={{ fontSize: "0.84rem", color: "#0f172a", lineHeight: 1.5 }}>{viewingMonthlyReport.report.overall_progress}</div>
              </div>

              {viewingMonthlyReport.report.topics_covered && (
                <div style={{ fontSize: "0.82rem", color: "#334155" }}>
                  <strong>Topics Covered:</strong> {viewingMonthlyReport.report.topics_covered}
                </div>
              )}
              {viewingMonthlyReport.report.strengths && (
                <div style={{ fontSize: "0.82rem", color: "#065f46", background: "#f0fdf4", padding: "0.6rem 0.75rem", borderRadius: "8px" }}>
                  <strong>Strengths:</strong> {viewingMonthlyReport.report.strengths}
                </div>
              )}
              {viewingMonthlyReport.report.areas_for_improvement && (
                <div style={{ fontSize: "0.82rem", color: "#9a3412", background: "#fff7ed", padding: "0.6rem 0.75rem", borderRadius: "8px" }}>
                  <strong>Areas for Improvement:</strong> {viewingMonthlyReport.report.areas_for_improvement}
                </div>
              )}
              {viewingMonthlyReport.report.goals_for_next_month && (
                <div style={{ fontSize: "0.82rem", color: "#1e3a8a", background: "#eff6ff", padding: "0.6rem 0.75rem", borderRadius: "8px" }}>
                  <strong>Goals for Next Month:</strong> {viewingMonthlyReport.report.goals_for_next_month}
                </div>
              )}
              {viewingMonthlyReport.report.notes_for_parents && (
                <div style={{ fontSize: "0.82rem", color: "#0f172a", background: "#f8fafc", borderLeft: "3px solid #20b2a4", padding: "0.6rem 0.75rem", borderRadius: "0 8px 8px 0" }}>
                  <strong>Notes for Parents:</strong> {viewingMonthlyReport.report.notes_for_parents}
                </div>
              )}
              {viewingMonthlyReport.report.admin_notes && (
                <div style={{ fontSize: "0.8rem", color: "#475569", background: "#f1f5f9", padding: "0.6rem 0.75rem", borderRadius: "8px" }}>
                  <strong>Admin Notes:</strong> {viewingMonthlyReport.report.admin_notes}
                  {viewingMonthlyReport.report.publisher?.name && ` — ${viewingMonthlyReport.report.publisher.name}`}
                </div>
              )}
            </div>

            <div style={{ padding: "0.9rem 1.35rem", borderTop: "1px solid #e2e8f0", background: "#f8fafc", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              {viewingMonthlyReport.report.status !== "published" ? (
                <button
                  type="button"
                  onClick={() => {
                    const rep = viewingMonthlyReport.report;
                    setViewingMonthlyReport(null);
                    openCreateMonthlyReportModal(rep.student_id, rep);
                  }}
                  style={{ padding: "0.48rem 0.95rem", borderRadius: "8px", border: "1px solid #cbd5e1", background: "#fff", color: "#0f172a", fontSize: "0.8rem", fontWeight: 700, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "0.3rem" }}
                >
                  <Edit3 size={13} /> Edit Report
                </button>
              ) : (
                <span style={{ fontSize: "0.75rem", color: "#059669", fontWeight: 700 }}>
                  ✓ Published (Read-only)
                </span>
              )}
              <button
                type="button"
                onClick={() => setViewingMonthlyReport(null)}
                style={{ padding: "0.48rem 1.1rem", borderRadius: "8px", border: "none", background: "#0f172a", color: "#fff", fontSize: "0.8rem", fontWeight: 700, cursor: "pointer" }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════ STUDENT MONTHLY REPORTS LIST MODAL ══════════════ */}
      {viewingStudentMonthlyReports && (
        <div
          style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,0.7)", backdropFilter: "blur(4px)", zIndex: 1050, display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem", animation: "fadeUp 0.2s ease" }}
          onClick={() => setViewingStudentMonthlyReports(null)}
        >
          <div
            style={{ background: "#fff", borderRadius: "16px", width: "100%", maxWidth: "560px", maxHeight: "88vh", overflowY: "auto", boxShadow: "0 25px 60px -15px rgba(0,0,0,0.3)", border: "1px solid #e2e8f0" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ background: "linear-gradient(135deg,#0f172a,#1e293b)", color: "#fff", padding: "1.1rem 1.35rem", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div>
                <h3 style={{ margin: 0, fontSize: "1rem", fontWeight: 800 }}>
                  Monthly Reports — {viewingStudentMonthlyReports.student.student_name}
                </h3>
                <div style={{ fontSize: "0.73rem", color: "#94a3b8", marginTop: "0.15rem" }}>
                  Monthly progress summaries written for this student
                </div>
              </div>
              <button
                type="button"
                onClick={() => setViewingStudentMonthlyReports(null)}
                style={{ background: "rgba(255,255,255,0.15)", border: "none", color: "#fff", width: "28px", height: "28px", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}
              >
                <X size={15} />
              </button>
            </div>

            <div style={{ padding: "1.25rem", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              {viewingStudentMonthlyReports.loading ? (
                <div style={{ padding: "2rem", textAlign: "center", color: "#64748b", fontSize: "0.82rem" }}>
                  Loading student monthly reports…
                </div>
              ) : viewingStudentMonthlyReports.reports.length === 0 ? (
                <div style={{ padding: "2rem 1rem", textAlign: "center", color: "#64748b" }}>
                  <p style={{ fontSize: "0.84rem", margin: "0 0 0.85rem" }}>No monthly reports written for this student yet.</p>
                </div>
              ) : (
                viewingStudentMonthlyReports.reports.map((rep) => {
                  const stBadge = statusStyle[rep.status] || statusStyle.draft;
                  return (
                    <div key={rep.id} style={{ border: "1px solid #e2e8f0", borderRadius: "10px", padding: "0.85rem 1rem", display: "flex", flexDirection: "column", gap: "0.45rem" }}>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem" }}>
                        <div style={{ fontWeight: 800, fontSize: "0.88rem", color: "#0f172a" }}>
                          {rep.report_month} • {rep.subject}
                        </div>
                        <span style={{ fontSize: "0.68rem", fontWeight: 700, padding: "0.12rem 0.48rem", borderRadius: "20px", background: stBadge.bg, color: stBadge.color, border: `1px solid ${stBadge.border}`, textTransform: "capitalize" }}>
                          {stBadge.label}
                        </span>
                      </div>
                      <div style={{ fontSize: "0.78rem", color: "#475569", lineHeight: 1.45 }}>{rep.overall_progress}</div>
                      <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.45rem", marginTop: "0.2rem" }}>
                        {rep.status !== "published" && (
                          <button
                            type="button"
                            onClick={() => openCreateMonthlyReportModal(rep.student_id, rep)}
                            style={{ padding: "0.3rem 0.65rem", borderRadius: "6px", border: "1px solid #cbd5e1", background: "#fff", color: "#334155", fontSize: "0.73rem", fontWeight: 700, cursor: "pointer" }}
                          >
                            Edit
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => openViewMonthlyReport(rep)}
                          style={{ padding: "0.3rem 0.65rem", borderRadius: "6px", border: "1px solid #99f6e4", background: "#f0fdf9", color: "#0d9488", fontSize: "0.73rem", fontWeight: 700, cursor: "pointer" }}
                        >
                          View Details
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div style={{ padding: "0.85rem 1.25rem", borderTop: "1px solid #e2e8f0", background: "#f8fafc", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <button
                type="button"
                onClick={() => openCreateMonthlyReportModal(viewingStudentMonthlyReports.student.id)}
                style={{ padding: "0.48rem 0.95rem", borderRadius: "8px", border: "none", background: "linear-gradient(135deg,#20b2a4,#0d9488)", color: "#fff", fontSize: "0.8rem", fontWeight: 700, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "0.35rem" }}
              >
                <Plus size={14} /> Write Monthly Report
              </button>
              <button
                type="button"
                onClick={() => setViewingStudentMonthlyReports(null)}
                style={{ padding: "0.48rem 1rem", borderRadius: "8px", border: "1px solid #cbd5e1", background: "#fff", color: "#475569", fontSize: "0.8rem", fontWeight: 600, cursor: "pointer" }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
