"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Users,
  CalendarDays,
  FileText,
  BookOpen,
  LogOut,
  Video,
  Clock,
  Star,
  Search,
  RefreshCw,
  ChevronRight,
  X,
  Mail,
  Phone,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Lock,
  KeyRound,
  Eye,
  EyeOff,
  Download,
  MessageSquare,
  Send,
  Paperclip,
  UserPlus,
  Ban,
  CalendarClock,
  Check,
  RotateCcw,
} from "lucide-react";
import { getBackendApiUrl, clearAuthSession, getRoleDashboardPath } from "../../utils/auth";
import { disconnectEcho } from "@/app/utils/echo";
import { useEchoChat } from "@/app/hooks/useEchoChat";
import { API_ENDPOINTS } from "../../constants/endpoints";
import NotificationEnvelope from "@/components/NotificationEnvelope";
import EnrollChildModal, { EnrolledChildResponse } from "@/components/parent/EnrollChildModal";
import ParentMonthlyReportsSection from "@/components/parent/ParentMonthlyReportsSection";

type ParentStats = {
  total_children: number;
  upcoming_lessons_count: number;
  completed_lessons_count: number;
  pending_assignments_count: number;
  total_reports_count: number;
};

type ChildWard = {
  id: number;
  student_name: string;
  username?: string | null;
  email?: string | null;
  phone?: string | null;
  level: string;
  subjects: string[];
  status: string;
  is_onboarded?: boolean;
  onboarded_at?: string | null;
  relationship?: string | null;
  assigned_tutors_count?: number;
  completed_lessons_count: number;
  upcoming_lessons_count: number;
};

type UpcomingSession = {
  id: number;
  student_id?: number;
  student_name?: string;
  subject: string;
  date: string;
  start_time: string;
  end_time: string;
  status: string;
  meeting_link?: string | null;
  tutor?: {
    id?: number;
    name: string;
  } | null;
  tutor_name?: string;
};

type SessionChangeRequest = {
  id: number;
  lesson_session_id: number;
  request_type: "reschedule" | "cancellation" | string;
  proposed_date?: string | null;
  proposed_start_time?: string | null;
  proposed_end_time?: string | null;
  reason: string;
  status: "pending" | "approved" | "rejected" | string;
  admin_notes?: string | null;
  created_at?: string;
  session?: {
    id: number;
    student_id?: number;
    student_name?: string;
    subject?: string;
    date?: string;
    start_time?: string;
    end_time?: string;
    status?: string;
    tutor?: {
      id?: number;
      name: string;
    } | null;
  } | null;
};

type LessonReport = {
  id: number;
  lesson_session_id?: number;
  student_id?: number;
  tutor_id?: number;
  student_name?: string;
  tutor_name?: string;
  subject: string;
  date: string;
  attendance_status?: string | null;
  topics_covered: string;
  homework_assigned?: string | null;
  student_engagement: number;
  strengths?: string | null;
  areas_for_improvement?: string | null;
  notes_for_parents?: string | null;
  status?: string;
  tutor?: {
    id?: number;
    name: string;
    email?: string;
  } | null;
  session?: {
    id?: number;
    date: string;
    start_time: string;
    end_time: string;
    subject: string;
  } | null;
};

type AssignmentSubmission = {
  id: number;
  assignment_id: number;
  student_id: number;
  content?: string | null;
  file_name?: string | null;
  file_path?: string | null;
  submitted_at?: string | null;
};

type ChildAssignment = {
  id: number;
  lesson_session_id?: number;
  tutor_id?: number;
  student_id?: number;
  student_name?: string;
  title: string;
  description?: string | null;
  subject?: string;
  due_date: string;
  file_path?: string | null;
  file_name?: string | null;
  max_points?: number | null;
  status: string;
  grade?: string | number | null;
  feedback?: string | null;
  graded_at?: string | null;
  tutor?: {
    id?: number;
    name: string;
  } | null;
  submissions?: AssignmentSubmission[];
};

type AttendanceLog = {
  id: number;
  lesson_session_id: number;
  user_id: number;
  student_id?: number;
  student_name?: string;
  role: string;
  joined_at?: string | null;
  left_at?: string | null;
  duration_minutes?: number | null;
  verified: boolean;
  session?: {
    id: number;
    date: string;
    start_time: string;
    end_time: string;
    subject: string;
  } | null;
  user?: {
    id: number;
    name: string;
    role: string;
  } | null;
};

type ChatReaction = {
  emoji: string;
  count: number;
  users: { id: number; name: string }[];
};

type ChatMessage = {
  id: number;
  conversation_id: number;
  body?: string;
  attachment_name?: string;
  attachment_url?: string;
  created_at: string;
  created_at_human?: string;
  edited_at?: string;
  is_deleted?: boolean;
  deleted_at?: string;
  sender: {
    id: number;
    name: string;
    role: string;
    email?: string;
  };
  reactions?: Record<string, number> | ChatReaction[] | string[];
  send_status?: "sending" | "sent" | "failed";
  retry_payload?: { body?: string; file?: File | null };
};

type ChatConversation = {
  id: number;
  type: string;
  subject?: string;
  lesson_session_id?: number | null;
  last_message_at?: string;
  unread_count?: number;
  latest_message?: {
    id: number;
    sender_name: string;
    body?: string;
    created_at: string;
  } | null;
  other_participants?: {
    id: number;
    name: string;
    role: string;
    email?: string;
  }[];
};

type ChatContact = {
  user_id: number | string;
  name: string;
  email?: string;
  subject?: string;
  role?: string;
  has_existing_conversation: boolean;
  conversation_id?: number | null;
  profile_photo_url?: string | null;
  photo?: string | null;
};

type ParentUser = {
  id?: number;
  name?: string;
  email?: string;
  role?: string;
};

type RawChildApi = {
  id?: number;
  student_name?: string;
  name?: string;
  username?: string | null;
  student_username?: string | null;
  user?: { username?: string | null } | null;
  email?: string | null;
  phone?: string | null;
  level?: string;
  subjects?: string[];
  status?: string;
  is_onboarded?: boolean;
  onboarded_at?: string | null;
  relationship?: string | null;
  assigned_tutors_count?: number;
  completed_lessons_count?: number;
  upcoming_lessons_count?: number;
};

type RawChatContact = ChatContact & {
  id?: number | string;
  tutor_profile?: { profile_photo_url?: string | null } | null;
};

type ChatReactionInput = {
  emoji: string;
  count?: number;
  users?: { id: number; name: string }[];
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
    n.includes("master admin")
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
    t === "platform & account support" ||
    t === "parent support inquiry"
  );
};

const isRegularAdminRole = (role?: string | null) => {
  if (isSuperAdminRole(role)) return false;
  return (role || "").toLowerCase().trim() === "admin";
};

const isAnyAdminParticipant = (
  person?: { role?: string | null; name?: string | null; email?: string | null } | null
) => {
  if (!person) return false;
  return isRegularAdminRole(person.role) || isSuperAdminPerson(person);
};

const isChildCancelled = (child?: ChildWard | null) => {
  const status = (child?.status || "").toLowerCase().trim();
  return status === "cancelled" || status === "canceled";
};

const cardStyle: React.CSSProperties = {
  background: "#ffffff",
  border: "1px solid #e2e8f0",
  borderRadius: "10px",
  boxShadow: "0 1px 2px rgba(15, 23, 42, 0.04)",
};

const getStatusBadgeStyle = (status: string): React.CSSProperties => {
  const s = (status || "").toLowerCase().trim();
  if (s === "cancelled" || s === "canceled") {
    return { background: "#f1f5f9", color: "#64748b", border: "1px solid #cbd5e1" };
  }
  if (s === "matched") {
    return { background: "#ecfdf5", color: "#047857", border: "1px solid #a7f3d0" };
  }
  return { background: "#fffbeb", color: "#b45309", border: "1px solid #fde68a" };
};

export default function ParentDashboard() {
  const router = useRouter();

  const [parentUser, setParentUser] = useState<ParentUser | null>(null);
  const [activeTab, setActiveTab] = useState<
    "overview" | "children" | "reports" | "monthly_reports" | "homework" | "attendance" | "requests" | "messages"
  >("overview");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [dashboardError, setDashboardError] = useState<string | null>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Chat / Messaging State (GET /api/parent/chat-contacts & GET /api/chat/conversations)
  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [loadingConversations, setLoadingConversations] = useState(false);
  const [chatContacts, setChatContacts] = useState<ChatContact[]>([]);
  const [loadingChatContacts, setLoadingChatContacts] = useState(false);
  const [adminSupportContact, setAdminSupportContact] = useState<ChatContact | null>(null);
  const tempMsgIdRef = useRef(-1);
  const [activeConversation, setActiveConversation] = useState<ChatConversation | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [messageBody, setMessageBody] = useState("");
  const [typingUsers, setTypingUsers] = useState<{ user_id: number; name: string }[]>([]);
  const [messageFile, setMessageFile] = useState<File | null>(null);
  const [isSendingMessage, setIsSendingMessage] = useState(false);
  const [chatUnreadCount, setChatUnreadCount] = useState(0);
  const [chatSearch, setChatSearch] = useState("");
  const [launchingChatId, setLaunchingChatId] = useState<number | string | null>(null);
  const [showNewConvModal, setShowNewConvModal] = useState(false);
  const [contactModalSearch, setContactModalSearch] = useState("");
  const [editingMessageId, setEditingMessageId] = useState<number | null>(null);
  const [editingMessageText, setEditingMessageText] = useState("");
  const [isEditingMessage, setIsEditingMessage] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Parent Dashboard Stats (GET /api/parent/dashboard)
  const [stats, setStats] = useState<ParentStats>({
    total_children: 0,
    upcoming_lessons_count: 0,
    completed_lessons_count: 0,
    pending_assignments_count: 0,
    total_reports_count: 0,
  });

  // Wards / Children (merged from GET /api/parent/dashboard & GET /api/parent/children)
  const [children, setChildren] = useState<ChildWard[]>([]);
  const [selectedChildId, setSelectedChildId] = useState<number | "all">("all");

  // Upcoming sessions (GET /api/parent/dashboard)
  const [sessions, setSessions] = useState<UpcomingSession[]>([]);

  // Recent lesson reports preview (GET /api/parent/dashboard)
  const [recentReports, setRecentReports] = useState<LessonReport[]>([]);

  // Detailed child reports (GET /api/parent/children/{studentId}/reports)
  const [detailedReports, setDetailedReports] = useState<LessonReport[]>([]);
  const [loadingReports, setLoadingReports] = useState(false);
  const [reportsTotal, setReportsTotal] = useState(0);
  const [reportsPage, setReportsPage] = useState(1);
  const [reportsLastPage, setReportsLastPage] = useState(1);

  // Homework / Assignments (GET /api/parent/children/{studentId}/assignments)
  const [assignments, setAssignments] = useState<ChildAssignment[]>([]);
  const [loadingAssignments, setLoadingAssignments] = useState(false);
  const [assignmentStatusFilter, setAssignmentStatusFilter] = useState<
    "" | "active" | "submitted" | "graded" | "overdue"
  >("");
  const [assignmentsTotal, setAssignmentsTotal] = useState(0);

  // Attendance logs (GET /api/parent/children/{studentId}/attendance)
  const [attendances, setAttendances] = useState<AttendanceLog[]>([]);
  const [loadingAttendances, setLoadingAttendances] = useState(false);
  const [attendancesTotal, setAttendancesTotal] = useState(0);

  // Child credentials modal state (PATCH /api/parent/children/{studentId}/credentials)
  const [credModalChild, setCredModalChild] = useState<ChildWard | null>(null);
  const [credUsername, setCredUsername] = useState("");
  const [credPassword, setCredPassword] = useState("");
  const [credPasswordConfirm, setCredPasswordConfirm] = useState("");
  const [credError, setCredError] = useState<string | null>(null);
  const [savingCredentials, setSavingCredentials] = useState(false);
  const [showCredPassword, setShowCredPassword] = useState(false);

  // Enroll new child modal state (POST /api/parent/children)
  const [isEnrollChildOpen, setIsEnrollChildOpen] = useState(false);

  // Session Change Requests state (GET /api/student/change-requests & POST /api/student/sessions/{sessionId}/request-change)
  const [changeRequests, setChangeRequests] = useState<SessionChangeRequest[]>([]);
  const [loadingChangeRequests, setLoadingChangeRequests] = useState(false);
  const [changeRequestModalSession, setChangeRequestModalSession] =
    useState<UpcomingSession | null>(null);
  const [changeRequestForm, setChangeRequestForm] = useState<{
    request_type: "reschedule" | "cancellation";
    reason: string;
    proposed_date: string;
    proposed_start_time: string;
    proposed_end_time: string;
  }>({
    request_type: "reschedule",
    reason: "",
    proposed_date: "",
    proposed_start_time: "14:00",
    proposed_end_time: "15:00",
  });
  const [changeRequestError, setChangeRequestError] = useState<string | null>(null);
  const [isSubmittingChangeRequest, setIsSubmittingChangeRequest] = useState(false);

  const fetchParentPortalData = async (token: string | null, isManualRefresh = false) => {
    if (isManualRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setDashboardError(null);

    try {
      if (!token) {
        setDashboardError("Please sign in to view your guardian portal.");
        return;
      }

      const baseUrl = getBackendApiUrl();
      const headers = {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      };

      const [dashboardRes, childrenRes] = await Promise.all([
        fetch(`${baseUrl}${API_ENDPOINTS.PARENT.DASHBOARD}`, { headers }),
        fetch(`${baseUrl}${API_ENDPOINTS.PARENT.CHILDREN}`, { headers }),
      ]);

      let dashboardData: {
        stats?: Partial<ParentStats>;
        children?: RawChildApi[];
        upcoming_sessions?: UpcomingSession[];
        recent_reports?: LessonReport[];
        message?: string;
      } | null = null;
      let childrenData: { children?: RawChildApi[]; data?: RawChildApi[] } | null = null;

      if (dashboardRes.ok) {
        dashboardData = await dashboardRes.json();
      } else if (dashboardRes.status === 401) {
        disconnectEcho();
    clearAuthSession();
        router.push("/login");
        return;
      }

      if (childrenRes.ok) {
        childrenData = await childrenRes.json();
      } else if (childrenRes.status === 401) {
        disconnectEcho();
    clearAuthSession();
        router.push("/login");
        return;
      }

      if (!dashboardRes.ok && !childrenRes.ok) {
        const errPayload = await dashboardRes.json().catch(() => null);
        setDashboardError(errPayload?.message || "Unable to load guardian portal data right now.");
        return;
      }

      const mergedMap = new Map<number, ChildWard>();

      const dashboardChildren: RawChildApi[] = Array.isArray(dashboardData?.children)
        ? dashboardData.children
        : [];
      const endpointChildren: RawChildApi[] = Array.isArray(childrenData?.children)
        ? childrenData.children
        : Array.isArray(childrenData?.data)
          ? childrenData.data
          : [];

      dashboardChildren.forEach((raw) => {
        if (!raw || typeof raw.id !== "number") return;
        const subjects = Array.isArray(raw.subjects) ? raw.subjects.filter(Boolean) : [];
        mergedMap.set(raw.id, {
          id: raw.id,
          student_name: raw.student_name || raw.name || "Student",
          username: raw.username ?? raw.student_username ?? raw.user?.username ?? null,
          email: raw.email ?? null,
          phone: raw.phone ?? null,
          level: raw.level || "Not specified",
          subjects,
          status: raw.status || "pending_match",
          is_onboarded:
            typeof raw.is_onboarded === "boolean"
              ? raw.is_onboarded
              : raw.onboarded_at
                ? true
                : undefined,
          onboarded_at: raw.onboarded_at ?? null,
          relationship: raw.relationship ?? null,
          assigned_tutors_count:
            typeof raw.assigned_tutors_count === "number" ? raw.assigned_tutors_count : 0,
          completed_lessons_count:
            typeof raw.completed_lessons_count === "number" ? raw.completed_lessons_count : 0,
          upcoming_lessons_count:
            typeof raw.upcoming_lessons_count === "number" ? raw.upcoming_lessons_count : 0,
        });
      });

      endpointChildren.forEach((raw) => {
        if (!raw || typeof raw.id !== "number") return;
        const existing = mergedMap.get(raw.id);
        const incomingSubjects: string[] = Array.isArray(raw.subjects)
          ? raw.subjects.filter(Boolean)
          : [];
        const combinedSubjects = existing
          ? Array.from(new Set([...existing.subjects, ...incomingSubjects]))
          : incomingSubjects;

        mergedMap.set(raw.id, {
          id: raw.id,
          student_name: raw.student_name || raw.name || existing?.student_name || "Student",
          username:
            raw.username ?? raw.student_username ?? raw.user?.username ?? existing?.username ?? null,
          email: raw.email ?? existing?.email ?? null,
          phone: raw.phone ?? existing?.phone ?? null,
          level: raw.level || existing?.level || "Not specified",
          subjects: combinedSubjects,
          status: raw.status || existing?.status || "pending_match",
          is_onboarded:
            typeof raw.is_onboarded === "boolean"
              ? raw.is_onboarded
              : raw.onboarded_at
                ? true
                : existing?.is_onboarded,
          onboarded_at: raw.onboarded_at ?? existing?.onboarded_at ?? null,
          relationship: raw.relationship ?? existing?.relationship ?? null,
          assigned_tutors_count:
            typeof raw.assigned_tutors_count === "number"
              ? raw.assigned_tutors_count
              : existing?.assigned_tutors_count ?? 0,
          completed_lessons_count:
            typeof raw.completed_lessons_count === "number"
              ? raw.completed_lessons_count
              : existing?.completed_lessons_count ?? 0,
          upcoming_lessons_count:
            typeof raw.upcoming_lessons_count === "number"
              ? raw.upcoming_lessons_count
              : existing?.upcoming_lessons_count ?? 0,
        });
      });

      const mergedChildren = Array.from(mergedMap.values());
      setChildren(mergedChildren);

      setSelectedChildId((prev) => {
        if (prev === "all") return "all";
        return mergedChildren.some((c) => c.id === prev) ? prev : "all";
      });

      const rawSessions: UpcomingSession[] = Array.isArray(dashboardData?.upcoming_sessions)
        ? dashboardData.upcoming_sessions
        : [];
      setSessions(rawSessions);

      const rawReports: LessonReport[] = Array.isArray(dashboardData?.recent_reports)
        ? dashboardData.recent_reports
        : [];
      setRecentReports(rawReports);

      const apiStats = dashboardData?.stats;
      setStats({
        total_children:
          typeof apiStats?.total_children === "number"
            ? apiStats.total_children
            : mergedChildren.length,
        upcoming_lessons_count:
          typeof apiStats?.upcoming_lessons_count === "number"
            ? apiStats.upcoming_lessons_count
            : rawSessions.length,
        completed_lessons_count:
          typeof apiStats?.completed_lessons_count === "number"
            ? apiStats.completed_lessons_count
            : mergedChildren.reduce((acc, c) => acc + c.completed_lessons_count, 0),
        pending_assignments_count:
          typeof apiStats?.pending_assignments_count === "number"
            ? apiStats.pending_assignments_count
            : 0,
        total_reports_count:
          typeof apiStats?.total_reports_count === "number"
            ? apiStats.total_reports_count
            : rawReports.length,
      });

      if (isManualRefresh && mergedChildren.length > 0) {
        const targetId = mergedChildren.some((c) => c.id === selectedChildId)
          ? selectedChildId
          : "all";
        await Promise.all([
          fetchChildReports(targetId, mergedChildren, 1),
          fetchChildAssignments(targetId, assignmentStatusFilter, mergedChildren),
          fetchChildAttendance(targetId, mergedChildren),
          fetchChangeRequests(),
        ]);
      }
    } catch (err) {
      console.warn("fetchParentPortalData error:", err);
      setDashboardError("Unable to reach the backend server. Please verify the API server and CORS settings.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  /* ── Fetch Tutor Reports per Child (GET /api/parent/children/{studentId}/reports) ── */
  const fetchChildReports = async (
    childFilter: number | "all",
    childList: ChildWard[] = children,
    page = 1
  ) => {
    const token = typeof window !== "undefined" ? localStorage.getItem("samin_auth_token") : null;
    if (!token || childList.length === 0) {
      setDetailedReports([]);
      setReportsTotal(0);
      return;
    }

    const targetIds = childFilter === "all" ? childList.map((c) => c.id) : [childFilter];
    setLoadingReports(true);
    try {
      const baseUrl = getBackendApiUrl();
      const headers = { Authorization: `Bearer ${token}`, Accept: "application/json" };

      const responses = await Promise.all(
        targetIds.map(async (cid) => {
          const query = childFilter === "all" ? `per_page=20` : `per_page=20&page=${page}`;
          const res = await fetch(`${baseUrl}${API_ENDPOINTS.PARENT.CHILD_REPORTS(cid)}?${query}`, {
            headers,
          });
          if (!res.ok) return null;
          return { cid, data: await res.json() };
        })
      );

      const combined: LessonReport[] = [];
      let totalCount = 0;
      let lastPg = 1;

      responses.forEach((entry) => {
        if (!entry) return;
        const { cid, data } = entry;
        const childName =
          data?.child?.student_name ||
          childList.find((c) => c.id === cid)?.student_name ||
          "Student";
        const paginator = data?.reports;
        const list: LessonReport[] = Array.isArray(paginator?.data)
          ? paginator.data
          : Array.isArray(paginator)
            ? paginator
            : [];

        totalCount += typeof paginator?.total === "number" ? paginator.total : list.length;

        if (childFilter !== "all" && typeof paginator?.last_page === "number") {
          lastPg = paginator.last_page;
        } else if (
          childFilter !== "all" &&
          typeof paginator?.per_page === "number" &&
          typeof paginator?.total === "number"
        ) {
          lastPg = Math.max(1, Math.ceil(paginator.total / paginator.per_page));
        }

        list.forEach((r) => {
          combined.push({
            ...r,
            student_id: r.student_id || data?.child?.id || cid,
            student_name: r.student_name || childName,
            tutor_name: r.tutor?.name || r.tutor_name || "Assigned Tutor",
          });
        });
      });

      combined.sort((a, b) => (b.date || "").localeCompare(a.date || ""));
      setDetailedReports(combined);
      setReportsTotal(totalCount);
      setReportsPage(page);
      setReportsLastPage(lastPg);
    } catch (err) {
      console.error("fetchChildReports error:", err);
    } finally {
      setLoadingReports(false);
    }
  };

  /* ── Fetch Homework Assignments per Child (GET /api/parent/children/{studentId}/assignments) ── */
  const fetchChildAssignments = async (
    childFilter: number | "all",
    status: string = assignmentStatusFilter,
    childList: ChildWard[] = children
  ) => {
    const token = typeof window !== "undefined" ? localStorage.getItem("samin_auth_token") : null;
    if (!token || childList.length === 0) {
      setAssignments([]);
      setAssignmentsTotal(0);
      return;
    }

    const targetIds = childFilter === "all" ? childList.map((c) => c.id) : [childFilter];
    setLoadingAssignments(true);
    try {
      const baseUrl = getBackendApiUrl();
      const headers = { Authorization: `Bearer ${token}`, Accept: "application/json" };
      const statusQuery = status ? `?status=${encodeURIComponent(status)}` : "";

      const responses = await Promise.all(
        targetIds.map(async (cid) => {
          const res = await fetch(
            `${baseUrl}${API_ENDPOINTS.PARENT.CHILD_ASSIGNMENTS(cid)}${statusQuery}`,
            { headers }
          );
          if (!res.ok) return null;
          return { cid, data: await res.json() };
        })
      );

      const combined: ChildAssignment[] = [];
      let totalCount = 0;

      responses.forEach((entry) => {
        if (!entry) return;
        const { cid, data } = entry;
        const childName =
          data?.child?.student_name ||
          childList.find((c) => c.id === cid)?.student_name ||
          "Student";
        const paginator = data?.assignments;
        const list: ChildAssignment[] = Array.isArray(paginator?.data)
          ? paginator.data
          : Array.isArray(paginator)
            ? paginator
            : [];

        totalCount += typeof paginator?.total === "number" ? paginator.total : list.length;

        list.forEach((a) => {
          combined.push({
            ...a,
            student_id: a.student_id || data?.child?.id || cid,
            student_name: a.student_name || childName,
          });
        });
      });

      combined.sort((a, b) => (b.due_date || "").localeCompare(a.due_date || ""));
      setAssignments(combined);
      setAssignmentsTotal(totalCount);
    } catch (err) {
      console.error("fetchChildAssignments error:", err);
    } finally {
      setLoadingAssignments(false);
    }
  };

  /* ── Fetch Attendance Logs per Child (GET /api/parent/children/{studentId}/attendance) ── */
  const fetchChildAttendance = async (
    childFilter: number | "all",
    childList: ChildWard[] = children
  ) => {
    const token = typeof window !== "undefined" ? localStorage.getItem("samin_auth_token") : null;
    if (!token || childList.length === 0) {
      setAttendances([]);
      setAttendancesTotal(0);
      return;
    }

    const targetIds = childFilter === "all" ? childList.map((c) => c.id) : [childFilter];
    setLoadingAttendances(true);
    try {
      const baseUrl = getBackendApiUrl();
      const headers = { Authorization: `Bearer ${token}`, Accept: "application/json" };

      const responses = await Promise.all(
        targetIds.map(async (cid) => {
          const res = await fetch(`${baseUrl}${API_ENDPOINTS.PARENT.CHILD_ATTENDANCE(cid)}`, { headers });
          if (!res.ok) return null;
          return { cid, data: await res.json() };
        })
      );

      const combined: AttendanceLog[] = [];
      let totalCount = 0;

      responses.forEach((entry) => {
        if (!entry) return;
        const { cid, data } = entry;
        const childName =
          data?.child?.student_name ||
          childList.find((c) => c.id === cid)?.student_name ||
          "Student";
        const paginator = data?.attendances;
        const list: AttendanceLog[] = Array.isArray(paginator?.data)
          ? paginator.data
          : Array.isArray(paginator)
            ? paginator
            : [];

        totalCount += typeof paginator?.total === "number" ? paginator.total : list.length;

        list.forEach((att) => {
          combined.push({
            ...att,
            student_id: data?.child?.id || cid,
            student_name: att.user?.name || childName,
          });
        });
      });

      combined.sort((a, b) => {
        const dateA = a.session?.date || a.joined_at || "";
        const dateB = b.session?.date || b.joined_at || "";
        return dateB.localeCompare(dateA);
      });
      setAttendances(combined);
      setAttendancesTotal(totalCount);
    } catch (err) {
      console.error("fetchChildAttendance error:", err);
    } finally {
      setLoadingAttendances(false);
    }
  };

  /* ── Open & Submit Child Credentials Modal (PATCH /api/parent/children/{studentId}/credentials) ── */
  const openCredentialsModal = (child: ChildWard) => {
    if (isChildCancelled(child)) return;
    setCredModalChild(child);
    setCredUsername(child.username || "");
    setCredPassword("");
    setCredPasswordConfirm("");
    setCredError(null);
    setShowCredPassword(false);
  };

  const handleUpdateChildCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!credModalChild) return;
    setCredError(null);

    if (!credPassword) {
      setCredError("Please enter a new password for your child.");
      return;
    }
    if (credPassword.length < 6) {
      setCredError("Password must be at least 6 characters.");
      return;
    }
    if (credPassword !== credPasswordConfirm) {
      setCredError("Password confirmation does not match.");
      return;
    }

    setSavingCredentials(true);
    try {
      const baseUrl = getBackendApiUrl();
      const res = await fetch(`${baseUrl}${API_ENDPOINTS.PARENT.CHILD_CREDENTIALS(credModalChild.id)}`, {
        method: "PATCH",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          password: credPassword,
          password_confirmation: credPasswordConfirm,
        }),
      });

      const data = await res.json().catch(() => null);
      if (!res.ok) {
        const firstFieldErr =
          data?.errors && typeof data.errors === "object"
            ? (Object.values(data.errors).flat()[0] as string | undefined)
            : undefined;
        setCredError(firstFieldErr || data?.message || "Failed to update child credentials.");
        return;
      }

      const updatedUsername = data?.child?.username ?? credModalChild.username ?? null;
      setChildren((prev) =>
        prev.map((c) => (c.id === credModalChild.id ? { ...c, username: updatedUsername } : c))
      );
      setCredModalChild(null);
      setCredPassword("");
      setCredPasswordConfirm("");
      showToast(data?.message || "Child credentials updated successfully.");
    } catch (err: unknown) {
      setCredError(err instanceof Error ? err.message : "Network error updating credentials.");
    } finally {
      setSavingCredentials(false);
    }
  };

  /* ── Handle New Child Enrolled Callback (POST /api/parent/children) ── */
  const handleChildEnrolled = (
    enrolledChild: EnrolledChildResponse | null,
    message: string,
    chosenRelationship: string
  ) => {
    if (enrolledChild?.id) {
      const mappedChild: ChildWard = {
        id: enrolledChild.id,
        student_name: enrolledChild.student_name,
        username: enrolledChild.username ?? null,
        email: enrolledChild.email ?? null,
        phone: enrolledChild.phone ?? null,
        level: enrolledChild.level || "GCSE preparation",
        subjects: Array.isArray(enrolledChild.subjects) ? enrolledChild.subjects : [],
        status: enrolledChild.status || "pending_match",
        is_onboarded: Boolean(enrolledChild.is_onboarded),
        onboarded_at: enrolledChild.onboarded_at ?? null,
        relationship: enrolledChild.relationship ?? chosenRelationship,
        assigned_tutors_count: 0,
        completed_lessons_count: 0,
        upcoming_lessons_count: 0,
      };
      setChildren((prev) => [mappedChild, ...prev.filter((c) => c.id !== mappedChild.id)]);
      setStats((prev) => ({ ...prev, total_children: prev.total_children + 1 }));
      setSelectedChildId(mappedChild.id);
      setActiveTab("children");
    }

    showToast(message);
    const token = typeof window !== "undefined" ? localStorage.getItem("samin_auth_token") : null;
    if (token) {
      fetchParentPortalData(token, true);
    }
  };

  /* ── Fetch Guardian Session Change Requests (GET /api/student/change-requests) ── */
  const fetchChangeRequests = async () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("samin_auth_token") : null;
    if (!token) return;

    setLoadingChangeRequests(true);
    try {
      const baseUrl = getBackendApiUrl();
      const res = await fetch(`${baseUrl}${API_ENDPOINTS.STUDENT.CHANGE_REQUESTS}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      });
      if (res.ok) {
        const data = await res.json();
        const list = Array.isArray(data?.change_requests?.data)
          ? data.change_requests.data
          : Array.isArray(data?.change_requests)
            ? data.change_requests
            : Array.isArray(data?.data)
              ? data.data
              : Array.isArray(data)
                ? data
                : [];
        setChangeRequests(list as SessionChangeRequest[]);
      }
    } catch (err) {
      console.error("fetchChangeRequests error:", err);
    } finally {
      setLoadingChangeRequests(false);
    }
  };

  const openChangeRequestModal = (sess: UpcomingSession) => {
    setChangeRequestModalSession(sess);
    setChangeRequestError(null);
    setChangeRequestForm({
      request_type: "reschedule",
      reason: "",
      proposed_date: sess.date || "",
      proposed_start_time: sess.start_time ? sess.start_time.slice(0, 5) : "14:00",
      proposed_end_time: sess.end_time ? sess.end_time.slice(0, 5) : "15:00",
    });
  };

  /* ── Submit Guardian Session Change Request (POST /api/student/sessions/{sessionId}/request-change) ── */
  const handleSubmitChangeRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!changeRequestModalSession || isSubmittingChangeRequest) return;
    setChangeRequestError(null);

    if (!changeRequestForm.reason.trim()) {
      setChangeRequestError("Please enter a reason for rescheduling or cancelling this lesson.");
      return;
    }

    if (changeRequestForm.request_type === "reschedule") {
      if (!changeRequestForm.proposed_date) {
        setChangeRequestError("Please choose a proposed new date.");
        return;
      }
      if (!changeRequestForm.proposed_start_time) {
        setChangeRequestError("Please select a proposed start time.");
        return;
      }
    }

    const payload: Record<string, string> = {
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

    setIsSubmittingChangeRequest(true);
    try {
      const baseUrl = getBackendApiUrl();
      const res = await fetch(
        `${baseUrl}${API_ENDPOINTS.STUDENT.SESSION_REQUEST_CHANGE(changeRequestModalSession.id)}`,
        {
          method: "POST",
          headers: getAuthHeaders(),
          body: JSON.stringify(payload),
        }
      );

      const data = await res.json().catch(() => null);
      if (!res.ok) {
        const firstFieldErr =
          data?.errors && typeof data.errors === "object"
            ? (Object.values(data.errors).flat()[0] as string | undefined)
            : undefined;
        setChangeRequestError(
          firstFieldErr || data?.message || `Unable to submit request (HTTP ${res.status}).`
        );
        return;
      }

      if (data?.change_request?.id) {
        const newReq = data.change_request as SessionChangeRequest;
        setChangeRequests((prev) => [newReq, ...prev.filter((r) => r.id !== newReq.id)]);
      }

      setChangeRequestModalSession(null);
      showToast(
        data?.message ||
          "Session change request submitted successfully and is awaiting admin review."
      );
      await fetchChangeRequests();
    } catch (err: unknown) {
      setChangeRequestError(
        err instanceof Error ? err.message : "Network error while submitting change request."
      );
    } finally {
      setIsSubmittingChangeRequest(false);
    }
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);
    const token = typeof window !== "undefined" ? localStorage.getItem("samin_auth_token") : null;
    const baseUrl = getBackendApiUrl();
    if (token) {
      try {
        await fetch(`${baseUrl}${API_ENDPOINTS.AUTH.LOGOUT}`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            Accept: "application/json",
          },
        });
      } catch { }
    }
    disconnectEcho();
    clearAuthSession();
    if (typeof window !== "undefined") {
      window.location.replace("/login");
    } else {
      router.replace("/login");
    }
  };

  const getAuthHeaders = () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("samin_auth_token") : null;
    return {
      Authorization: `Bearer ${token || ""}`,
      Accept: "application/json",
      "Content-Type": "application/json",
    };
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  /* ── Fetch Chat Conversations (GET /api/chat/conversations) ── */
  const fetchConversations = async () => {
    setLoadingConversations(true);
    try {
      const baseUrl = getBackendApiUrl();
      const res = await fetch(`${baseUrl}${API_ENDPOINTS.CHAT.CONVERSATIONS}`, { headers: getAuthHeaders() });
      if (res.ok) {
        const data = await res.json();
        const list = Array.isArray(data?.conversations)
          ? data.conversations
          : Array.isArray(data?.data)
            ? data.data
            : Array.isArray(data)
              ? data
              : [];
        setConversations(list);
      }
    } catch (err) {
      console.error("fetchConversations error:", err);
    } finally {
      setLoadingConversations(false);
    }
  };

  /* ── Fetch Chat Contacts for Parent (GET /api/parent/chat-contacts) ── */
  const fetchChatContacts = async () => {
    setLoadingChatContacts(true);
    try {
      const baseUrl = getBackendApiUrl();
      const res = await fetch(`${baseUrl}${API_ENDPOINTS.PARENT.CHAT_CONTACTS}`, { headers: getAuthHeaders() });
      if (res.ok) {
        const data = await res.json();
        const list: RawChatContact[] = Array.isArray(data?.contacts)
          ? data.contacts
          : Array.isArray(data)
            ? data
            : [];
        const resolvedList: ChatContact[] = list.map((c) => {
          let photo = c.profile_photo_url || c.photo || c.tutor_profile?.profile_photo_url || null;
          if (
            !photo &&
            (String(c.user_id) === "2120" ||
              String(c.id) === "2120" ||
              c.name?.toLowerCase().includes("bamidele"))
          ) {
            photo =
              "http://localhost:8000/storage/tutor_profiles/KDncaAnyA9Pp6cnN9a1Mbkl0fBGfRYLitbyz4ZYa.jpg";
          }
          return { ...c, profile_photo_url: photo };
        });
        setChatContacts(resolvedList);
        if (data?.admin_support) {
          setAdminSupportContact(data.admin_support);
        }
      }
    } catch (err) {
      console.error("fetchChatContacts error:", err);
    } finally {
      setLoadingChatContacts(false);
    }
  };

  /* ── Fetch Total Unread Messages Count (GET /api/chat/unread-count) ── */
  const fetchUnreadCount = async () => {
    try {
      const baseUrl = getBackendApiUrl();
      const res = await fetch(`${baseUrl}${API_ENDPOINTS.CHAT.UNREAD_COUNT}`, { headers: getAuthHeaders() });
      if (res.ok) {
        const data = await res.json();
        setChatUnreadCount(typeof data?.unread_count === "number" ? data.unread_count : 0);
      }
    } catch { }
  };

  /* ── Fetch Messages for active conversation (GET /api/chat/conversations/{id}/messages) ── */
  const fetchMessages = async (convId: number, silent: boolean = false) => {
    if (!silent) setLoadingMessages(true);
    try {
      const baseUrl = getBackendApiUrl();
      const res = await fetch(`${baseUrl}${API_ENDPOINTS.CHAT.MESSAGES(convId)}`, {
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        const msgs = Array.isArray(data?.messages?.data)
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
          return [...msgs, ...pendingOrFailed];
        });
        fetch(`${baseUrl}${API_ENDPOINTS.CHAT.MARK_READ(convId)}`, {
          method: "PATCH",
          headers: getAuthHeaders(),
        }).catch(() => { });
        fetchUnreadCount();
      }
    } catch (err) {
      console.error("fetchMessages error:", err);
    } finally {
      if (!silent) setLoadingMessages(false);
    }
  };

  const { sendTyping } = useEchoChat({
    enabled: Boolean(parentUser),
    conversationId: activeConversation?.id,
    currentUserId: parentUser?.id || null,
    setMessages,
    setTypingUsers,
    onRefreshConversations: () => {
      void fetchConversations();
    },
    onRefreshUnreadCount: () => {
      void fetchUnreadCount();
    },
    onRefreshMessages: (convId) => {
      void fetchMessages(convId, true);
    },
  });

  const deliverMessage = async (
    convId: number,
    tempId: number,
    bodyText: string,
    fileToSend: File | null
  ) => {
    try {
      const baseUrl = getBackendApiUrl();
      const formData = new FormData();
      if (bodyText) formData.append("body", bodyText);
      if (fileToSend) formData.append("attachment", fileToSend);

      const token = typeof window !== "undefined" ? localStorage.getItem("samin_auth_token") : null;
      const headers: Record<string, string> = {
        Authorization: `Bearer ${token || ""}`,
        Accept: "application/json",
      };

      const res = await fetch(`${baseUrl}${API_ENDPOINTS.CHAT.MESSAGES(convId)}`, {
        method: "POST",
        headers,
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
    } catch {
      setMessages((prev) =>
        prev.map((m) => (m.id === tempId ? { ...m, send_status: "failed" } : m))
      );
    }
  };

  /* ── Send Message in Conversation (POST /api/chat/conversations/{id}/messages) ── */
  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeConversation) return;
    if (!messageBody.trim() && !messageFile) return;

    const convId = activeConversation.id;
    const bodyText = messageBody.trim();
    const fileToSend = messageFile;

    const tempId = tempMsgIdRef.current--;
    const optimisticMsg: ChatMessage = {
      id: tempId,
      conversation_id: convId,
      body: bodyText,
      attachment_name: fileToSend?.name,
      attachment_url: fileToSend ? URL.createObjectURL(fileToSend) : undefined,
      created_at: new Date().toISOString(),
      created_at_human: "Just now",
      sender: {
        id: parentUser?.id || 1,
        name: parentUser?.name || "Parent",
        role: "parent",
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

  /* ── Launch Directly into Chat with Contact (POST /api/chat/conversations) ── */
  const handleLaunchContactChat = async (contact: ChatContact | { user_id: number | string; name: string; email?: string; role?: string; subject?: string; has_existing_conversation?: boolean; conversation_id?: number | null }) => {
    const isRecipientAdmin =
      isRegularAdminRole(contact.role) ||
      isSuperAdminPerson(contact) ||
      contact.user_id === "admin" ||
      isGenericAdminSupportLabel(contact.name);

    const recipientId = isRecipientAdmin
      ? contact.user_id && contact.user_id !== "admin"
        ? contact.user_id
        : "admin"
      : contact.user_id;
    if (!recipientId) return;

    const existingInList = conversations.find((c) => {
      if (contact.conversation_id && c.id === contact.conversation_id) return true;
      if (isRecipientAdmin) {
        return c.type === "parent_admin" || c.other_participants?.some((p) => isAnyAdminParticipant(p));
      }
      return c.other_participants?.some((p) => p.id === contact.user_id);
    });

    if (existingInList) {
      setShowNewConvModal(false);
      setActiveConversation(existingInList);
      fetchMessages(existingInList.id);
      showToast(`Chat opened with ${contact.name}`);
      return;
    }

    if (contact.has_existing_conversation && contact.conversation_id) {
      setShowNewConvModal(false);
      const convObj: ChatConversation = {
        id: contact.conversation_id,
        type: isRecipientAdmin ? "parent_admin" : "parent_tutor",
        subject: contact.subject || "Direct Message",
        unread_count: 0,
        other_participants: [
          {
            id: isRecipientAdmin ? (Number(contact.user_id) || 1) : Number(contact.user_id) || 0,
            name: contact.name,
            role: isRecipientAdmin ? (contact.role || "admin") : "tutor",
          },
        ],
      };
      setActiveConversation(convObj);
      fetchMessages(contact.conversation_id);
      fetchConversations();
      showToast(`Chat opened with ${contact.name}`);
      return;
    }

    setLaunchingChatId(recipientId);
    try {
      const baseUrl = getBackendApiUrl();
      const bodyPayload: Record<string, string | number | undefined> = {
        recipient_id: recipientId,
        subject: contact.subject || (isRecipientAdmin ? "Parent Inquiry" : undefined),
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
        showToast(`Chat started with ${contact.name}`);
      } else {
        showToast(data?.message || "Failed to start conversation.");
      }
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Error starting conversation.");
    } finally {
      setLaunchingChatId(null);
    }
  };

  /* ── Reaction Toggle (POST /api/chat/conversations/{id}/messages/{messageId}/react) ── */
  const handleToggleReaction = async (messageId: number, emoji: string) => {
    if (!activeConversation) return;
    const convId = activeConversation.id;

    setMessages((prev) =>
      prev.map((m) => {
        if (m.id !== messageId) return m;
        const currentReactions: (ChatReactionInput | string)[] = Array.isArray(m.reactions)
          ? [...(m.reactions as (ChatReactionInput | string)[])]
          : [];
        const existingIdx = currentReactions.findIndex(
          (r) => (typeof r === "string" ? r === emoji : r.emoji === emoji)
        );
        const updated: ChatReaction[] =
          existingIdx >= 0
            ? (currentReactions.filter((_, idx) => idx !== existingIdx) as ChatReaction[])
            : [
              ...(currentReactions as ChatReaction[]),
              {
                emoji,
                count: 1,
                users: [{ id: parentUser?.id || 1, name: parentUser?.name || "Parent" }],
              },
            ];
        return { ...m, reactions: updated };
      })
    );

    try {
      const baseUrl = getBackendApiUrl();
      const res = await fetch(
        `${baseUrl}${API_ENDPOINTS.CHAT.MESSAGE_REACT(convId, messageId)}`,
        {
          method: "POST",
          headers: getAuthHeaders(),
          body: JSON.stringify({ emoji }),
        }
      );
      if (!res.ok) {
        fetchMessages(convId, true);
      }
    } catch {
      fetchMessages(convId, true);
    }
  };

  /* ── Edit Message (PATCH /api/chat/conversations/{id}/messages/{messageId}) ── */
  const handleEditMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeConversation || !editingMessageId || !editingMessageText.trim()) return;
    const convId = activeConversation.id;
    const msgId = editingMessageId;
    const newBody = editingMessageText.trim();

    setMessages((prev) =>
      prev.map((m) =>
        m.id === msgId ? { ...m, body: newBody, edited_at: new Date().toISOString() } : m
      )
    );
    setEditingMessageId(null);
    setEditingMessageText("");
    setIsEditingMessage(false);

    try {
      const baseUrl = getBackendApiUrl();
      const res = await fetch(`${baseUrl}${API_ENDPOINTS.CHAT.MESSAGE_BY_ID(convId, msgId)}`, {
        method: "PATCH",
        headers: getAuthHeaders(),
        body: JSON.stringify({ body: newBody }),
      });
      if (res.ok) {
        showToast("Message updated.");
      } else {
        fetchMessages(convId, true);
      }
    } catch {
      fetchMessages(convId, true);
    }
  };

  /* ── Delete Message (DELETE /api/chat/conversations/{id}/messages/{messageId}) ── */
  const handleDeleteMessage = async (messageId: number) => {
    if (!activeConversation) return;
    if (!confirm("Are you sure you want to delete this message?")) return;
    const convId = activeConversation.id;

    setMessages((prev) =>
      prev.map((m) =>
        m.id === messageId
          ? {
            ...m,
            is_deleted: true,
            deleted_at: new Date().toISOString(),
            body: undefined,
            attachment_url: undefined,
          }
          : m
      )
    );

    try {
      const baseUrl = getBackendApiUrl();
      const res = await fetch(`${baseUrl}${API_ENDPOINTS.CHAT.MESSAGE_BY_ID(convId, messageId)}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        showToast("Message deleted.");
      } else {
        fetchMessages(convId, true);
      }
    } catch {
      fetchMessages(convId, true);
    }
  };

  const fetchUnreadCountStable = useCallback(async () => {
    await fetchUnreadCount();
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mustChange = localStorage.getItem("samin_must_change_password");
    if (mustChange === "true") {
      router.replace("/change-password");
      return;
    }

    const token = localStorage.getItem("samin_auth_token");
    const userStr = localStorage.getItem("samin_user");

    if (!token) {
      window.location.replace("/login");
      return;
    }

    if (userStr) {
      try {
        const parsed = JSON.parse(userStr);
        if (parsed?.role && parsed.role !== "parent") {
          window.location.replace(getRoleDashboardPath(parsed.role));
          return;
        }
      } catch {}
    }

    queueMicrotask(() => {
      if (userStr) {
        try {
          setParentUser(JSON.parse(userStr));
        } catch { }
      }
      void fetchParentPortalData(token);
      if (token) {
        void fetchUnreadCountStable();
        void fetchChangeRequests();
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (activeTab === "messages") {
      queueMicrotask(() => {
        void fetchConversations();
        void fetchChatContacts();
        void fetchUnreadCountStable();
      });
    } else if (activeTab === "requests") {
      queueMicrotask(() => {
        void fetchChangeRequests();
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  const childrenIdsKey = children.map((c) => c.id).join(",");

  useEffect(() => {
    if (!childrenIdsKey) return;
    queueMicrotask(() => {
      void fetchChildReports(selectedChildId, children, 1);
      void fetchChildAttendance(selectedChildId, children);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedChildId, childrenIdsKey]);

  useEffect(() => {
    if (!childrenIdsKey) return;
    queueMicrotask(() => {
      void fetchChildAssignments(selectedChildId, assignmentStatusFilter, children);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedChildId, assignmentStatusFilter, childrenIdsKey]);

  const currentChild =
    selectedChildId === "all" ? null : children.find((c) => c.id === selectedChildId) || null;
  const isCurrentChildCancelled = isChildCancelled(currentChild);

  const filteredSessions =
    selectedChildId === "all"
      ? sessions
      : sessions.filter(
        (s) =>
          s.student_id === selectedChildId ||
          (!s.student_id && currentChild && s.student_name === currentChild.student_name)
      );

  const filteredRecentReports =
    selectedChildId === "all"
      ? recentReports
      : recentReports.filter(
        (r) =>
          r.student_id === selectedChildId ||
          (!r.student_id && currentChild && r.student_name === currentChild.student_name)
      );

  const resolvedReports = detailedReports.length > 0 ? detailedReports : filteredRecentReports;

  const formatShortTime = (timeStr?: string) => {
    if (!timeStr) return "";
    const parts = timeStr.split(":");
    return parts.length >= 2 ? `${parts[0]}:${parts[1]}` : timeStr;
  };

  const formatDisplayDate = (dateStr?: string | null) => {
    if (!dateStr) return "TBD";
    const parsed = dateStr.includes("T") ? new Date(dateStr) : new Date(`${dateStr}T00:00:00`);
    if (isNaN(parsed.getTime())) return dateStr;
    return parsed.toLocaleDateString("en-GB", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const formatDateTimeFriendly = (isoStr?: string | null) => {
    if (!isoStr) return "—";
    const parsed = new Date(isoStr);
    if (isNaN(parsed.getTime())) return isoStr;
    return parsed.toLocaleString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatTimeOnly = (isoStr?: string | null) => {
    if (!isoStr) return "—";
    const parsed = new Date(isoStr);
    if (isNaN(parsed.getTime())) return isoStr;
    return parsed.toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const resolveStorageUrl = (filePath?: string | null) => {
    if (!filePath) return null;
    if (filePath.startsWith("http://") || filePath.startsWith("https://")) return filePath;
    const baseUrl = getBackendApiUrl();
    const cleaned = filePath.replace(/^\/+/, "");
    return cleaned.startsWith("storage/") ? `${baseUrl}/${cleaned}` : `${baseUrl}/storage/${cleaned}`;
  };

  const getResolvedAdminEntry = () => {
    const matchedAdminConv = conversations.find(
      (c) =>
        c.type === "parent_admin" ||
        (adminSupportContact?.conversation_id && c.id === adminSupportContact.conversation_id) ||
        c.other_participants?.some((p) => isAnyAdminParticipant(p))
    );

    const adminInContacts = chatContacts.find(
      (c) => isRegularAdminRole(c.role) && !isSuperAdminPerson(c) && !isGenericAdminSupportLabel(c.name)
    );

    const adminParticipants = (matchedAdminConv?.other_participants || []).filter(
      (p) => !isSuperAdminPerson(p) && !isGenericAdminSupportLabel(p.name)
    );
    const adminParticipant =
      adminParticipants.find((p) => isRegularAdminRole(p.role)) ||
      (matchedAdminConv?.type === "parent_admin" ? adminParticipants[0] : undefined);

    const anyConvAdminParticipant = conversations
      .flatMap((c) => c.other_participants || [])
      .find(
        (p) =>
          isRegularAdminRole(p.role) &&
          !isSuperAdminPerson(p) &&
          !isGenericAdminSupportLabel(p.name)
      );

    const senderNameFromMessages =
      activeConversation?.id === matchedAdminConv?.id
        ? messages.find(
            (m) =>
              isRegularAdminRole(m.sender?.role) &&
              !isSuperAdminPerson(m.sender) &&
              !isGenericAdminSupportLabel(m.sender?.name)
          )?.sender?.name
        : undefined;

    const latestAdminSenderName =
      matchedAdminConv?.latest_message?.sender_name &&
      matchedAdminConv.latest_message.sender_name !== parentUser?.name &&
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

    const candidateNames = [
      adminParticipant?.name,
      adminInContacts?.name,
      anyConvAdminParticipant?.name,
      supportContactCandidate,
      senderNameFromMessages,
      latestAdminSenderName,
    ];
    const resolvedName =
      candidateNames.find(
        (n) =>
          typeof n === "string" &&
          n.trim().length > 0 &&
          !isGenericAdminSupportLabel(n) &&
          !isSuperAdminPerson({ name: n })
      ) || "Admin";

    const safeSupportContact =
      adminSupportContact && !isSuperAdminPerson(adminSupportContact) ? adminSupportContact : null;

    const adminContact: ChatContact = safeSupportContact
      ? { ...safeSupportContact, name: resolvedName, role: "admin" }
      : adminInContacts
      ? { ...adminInContacts, name: resolvedName, role: "admin" }
      : {
          user_id: adminParticipant?.id ?? "admin",
          name: resolvedName,
          role: "admin",
          subject: "Administrator",
          has_existing_conversation: Boolean(matchedAdminConv),
          conversation_id: matchedAdminConv?.id || null,
        };

    return { adminContact, matchedAdminConv, resolvedName };
  };

  const resolveConversationDisplayName = (conv: ChatConversation) => {
    const { resolvedName } = getResolvedAdminEntry();
    const isAdminConv =
      conv.type === "parent_admin" || conv.other_participants?.some((p) => isAnyAdminParticipant(p));
    if (isAdminConv) {
      const nonSuperAdminParticipant = (conv.other_participants || []).find(
        (p) =>
          !isSuperAdminPerson(p) &&
          !isGenericAdminSupportLabel(p.name) &&
          (isRegularAdminRole(p.role) || conv.type === "parent_admin")
      );
      return nonSuperAdminParticipant?.name || resolvedName;
    }
    const participantName = conv.other_participants?.[0]?.name;
    return participantName || conv.subject || "Chat";
  };

  const cleanConversationSubject = (subj?: string | null) => {
    if (!subj) return "Direct Message Thread";
    if (isGenericAdminSupportLabel(subj) || isSuperAdminPerson({ name: subj })) {
      return "Direct Message Thread";
    }
    return subj;
  };

  const allSubjects = Array.from(new Set(children.flatMap((c) => c.subjects || [])));
  const displayUpcomingCount = currentChild
    ? currentChild.upcoming_lessons_count
    : stats.upcoming_lessons_count;
  const displayCompletedCount = currentChild
    ? currentChild.completed_lessons_count
    : stats.completed_lessons_count;
  const displayReportsCount = currentChild
    ? Math.max(reportsTotal, resolvedReports.length)
    : Math.max(stats.total_reports_count, reportsTotal);
  const displayAssignedTutorsCount = currentChild
    ? currentChild.assigned_tutors_count ?? 0
    : children.reduce((acc, c) => acc + (c.assigned_tutors_count ?? 0), 0);

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f8fafc",
        color: "#0f172a",
        fontFamily: "'Plus Jakarta Sans', 'Inter', system-ui, sans-serif",
      }}
    >
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.35; }
        }
        .spin {
          animation: spin 0.9s linear infinite;
        }
      `}</style>

      {/* ── Classic Light Top Navbar ── */}
      <nav
        style={{
          height: "64px",
          background: "#ffffff",
          borderBottom: "1px solid #e2e8f0",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 1.5rem",
          position: "sticky",
          top: 0,
          zIndex: 40,
        }}
      >
        <Link
          href="/"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.6rem",
            textDecoration: "none",
            color: "#0f172a",
          }}
        >
          <div
            style={{
              width: "2.15rem",
              height: "2.15rem",
              borderRadius: "50%",
              overflow: "hidden",
              border: "2px solid #0d9488",
            }}
          >
            <Image
              src="/images/samin_logo.jpeg"
              alt="Samin Tutors"
              width={34}
              height={34}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </div>
          <span style={{ fontSize: "1.08rem", fontWeight: 800, letterSpacing: "-0.01em" }}>
            <span style={{ color: "#0d9488" }}>Samin</span> Guardian Portal
          </span>
        </Link>

        <div style={{ display: "flex", alignItems: "center", gap: "0.7rem" }}>
          <button
            type="button"
            onClick={() => {
              const token =
                typeof window !== "undefined" ? localStorage.getItem("samin_auth_token") : null;
              fetchParentPortalData(token, true);
              if (token) fetchUnreadCount();
            }}
            disabled={refreshing || loading}
            title="Refresh portal data"
            style={{
              background: "#f8fafc",
              border: "1px solid #e2e8f0",
              color: "#334155",
              borderRadius: "8px",
              padding: "0.4rem 0.72rem",
              cursor: refreshing || loading ? "not-allowed" : "pointer",
              fontSize: "0.78rem",
              fontWeight: 600,
              display: "inline-flex",
              alignItems: "center",
              gap: "0.35rem",
            }}
          >
            <RefreshCw size={13} className={refreshing ? "spin" : ""} />
            <span>{refreshing ? "Syncing..." : "Refresh"}</span>
          </button>

          <NotificationEnvelope
            theme="light"
            onActionClick={(actionUrl, notification) => {
              const urlLower = (actionUrl || "").toLowerCase();
              const typeLower = (notification?.type || "").toLowerCase();
              const token =
                typeof window !== "undefined" ? localStorage.getItem("samin_auth_token") : null;

              if (
                urlLower.includes("change") ||
                urlLower.includes("reschedule") ||
                typeLower.includes("change")
              ) {
                setActiveTab("requests");
                fetchChangeRequests();
              } else if (
                urlLower.includes("homework") ||
                urlLower.includes("assignment") ||
                typeLower.includes("assignment")
              ) {
                setActiveTab("homework");
              } else if (
                urlLower.includes("chat") ||
                urlLower.includes("message") ||
                typeLower.includes("message")
              ) {
                setActiveTab("messages");
                fetchConversations();
              } else if (urlLower.includes("attendance") || typeLower.includes("attendance")) {
                setActiveTab("attendance");
              } else if (urlLower.includes("report") || typeLower.includes("report")) {
                setActiveTab("reports");
              } else if (
                urlLower.includes("child") ||
                urlLower.includes("student") ||
                urlLower.includes("tutor") ||
                typeLower.includes("tutor") ||
                typeLower.includes("student")
              ) {
                setActiveTab("children");
              } else {
                setActiveTab("overview");
              }
              fetchParentPortalData(token, true);
            }}
          />

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.45rem",
              padding: "0.35rem 0.75rem",
              background: "#f8fafc",
              borderRadius: "8px",
              border: "1px solid #e2e8f0",
            }}
          >
            <ShieldCheck size={15} color="#0d9488" />
            <div style={{ fontSize: "0.78rem", lineHeight: 1.2 }}>
              <div style={{ fontWeight: 700, color: "#0f172a" }}>
                {parentUser?.name || "Guardian"}
              </div>
              <div style={{ fontSize: "0.68rem", color: "#64748b" }}>Parent / Guardian</div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            style={{
              background: "#fef2f2",
              border: "1px solid #fecaca",
              color: "#dc2626",
              borderRadius: "8px",
              padding: "0.4rem 0.78rem",
              cursor: isLoggingOut ? "not-allowed" : "pointer",
              fontSize: "0.78rem",
              fontWeight: 600,
              display: "flex",
              alignItems: "center",
              gap: "0.35rem",
              opacity: isLoggingOut ? 0.7 : 1,
            }}
          >
            <LogOut size={13} />
            <span>{isLoggingOut ? "Signing out…" : "Sign Out"}</span>
          </button>
        </div>
      </nav>

      {/* ── Main Content Container ── */}
      <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "1.75rem 1.25rem 3rem" }}>
        {dashboardError && (
          <div
            style={{
              background: "#fef2f2",
              border: "1px solid #fecaca",
              borderRadius: "10px",
              padding: "0.85rem 1.1rem",
              marginBottom: "1.25rem",
              color: "#b91c1c",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "1rem",
              fontSize: "0.84rem",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <AlertCircle size={16} />
              <span>{dashboardError}</span>
            </div>
            <button
              type="button"
              onClick={() => {
                const token =
                  typeof window !== "undefined" ? localStorage.getItem("samin_auth_token") : null;
                fetchParentPortalData(token, true);
              }}
              style={{
                background: "#dc2626",
                border: "none",
                color: "#fff",
                borderRadius: "6px",
                padding: "0.3rem 0.7rem",
                fontSize: "0.76rem",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Retry
            </button>
          </div>
        )}

        {/* ── Classic Header Bar with Simple Student Dropdown ── */}
        <div
          style={{
            ...cardStyle,
            borderLeft: isCurrentChildCancelled ? "4px solid #94a3b8" : "4px solid #0d9488",
            padding: "1.25rem 1.5rem",
            marginBottom: "1.25rem",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "1rem",
          }}
        >
          <div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.45rem",
                flexWrap: "wrap",
                marginBottom: "0.3rem",
              }}
            >
              <span
                style={{
                  fontSize: "0.72rem",
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: "0.05em",
                  color: "#0d9488",
                }}
              >
                {currentChild ? "Student Profile" : "Academic Overview"}
              </span>

              {currentChild?.relationship && (
                <span
                  style={{
                    background: "#f0fdfa",
                    color: "#0f766e",
                    border: "1px solid #99f6e4",
                    padding: "0.1rem 0.5rem",
                    borderRadius: "999px",
                    fontSize: "0.68rem",
                    fontWeight: 700,
                    textTransform: "capitalize",
                  }}
                >
                  {currentChild.relationship}
                </span>
              )}

              {currentChild?.status && (
                <span
                  style={{
                    ...getStatusBadgeStyle(currentChild.status),
                    padding: "0.1rem 0.5rem",
                    borderRadius: "999px",
                    fontSize: "0.68rem",
                    fontWeight: 700,
                    textTransform: "capitalize",
                  }}
                >
                  {currentChild.status.replace(/_/g, " ")}
                </span>
              )}

              {currentChild?.username && (
                <span
                  style={{
                    background: "#f1f5f9",
                    color: "#334155",
                    border: "1px solid #e2e8f0",
                    padding: "0.1rem 0.5rem",
                    borderRadius: "999px",
                    fontSize: "0.68rem",
                    fontWeight: 600,
                    fontFamily: "monospace",
                  }}
                >
                  @{currentChild.username}
                </span>
              )}
            </div>

            {loading ? (
              <h1 style={{ fontSize: "1.35rem", fontWeight: 800, color: "#0f172a", margin: 0 }}>
                Loading student records…
              </h1>
            ) : children.length === 0 ? (
              <>
                <h1 style={{ fontSize: "1.35rem", fontWeight: 800, color: "#0f172a", margin: 0 }}>
                  Welcome, {parentUser?.name || "Guardian"}
                </h1>
                <p style={{ color: "#64748b", fontSize: "0.85rem", margin: "0.25rem 0 0" }}>
                  No linked students found yet. Enroll a child or contact an administrator to link an existing student.
                </p>
              </>
            ) : currentChild ? (
              <>
                <h1
                  style={{
                    fontSize: "1.4rem",
                    fontWeight: 800,
                    color: isCurrentChildCancelled ? "#64748b" : "#0f172a",
                    margin: 0,
                  }}
                >
                  {currentChild.student_name}
                </h1>
                <p style={{ color: "#64748b", fontSize: "0.84rem", margin: "0.25rem 0 0" }}>
                  Curriculum: <strong style={{ color: "#334155" }}>{currentChild.level}</strong>{" "}
                  &bull; Subjects:{" "}
                  {currentChild.subjects.length > 0 ? currentChild.subjects.join(", ") : "None assigned"}{" "}
                  &bull; Assigned Tutors:{" "}
                  <strong style={{ color: "#334155" }}>{currentChild.assigned_tutors_count ?? 0}</strong>
                </p>
              </>
            ) : (
              <>
                <h1 style={{ fontSize: "1.4rem", fontWeight: 800, color: "#0f172a", margin: 0 }}>
                  All Linked Students ({children.length})
                </h1>
                <p style={{ color: "#64748b", fontSize: "0.84rem", margin: "0.25rem 0 0" }}>
                  Subjects: {allSubjects.length > 0 ? allSubjects.join(", ") : "None assigned yet"} &bull;{" "}
                  Assigned Tutors: <strong style={{ color: "#334155" }}>{displayAssignedTutorsCount}</strong>
                </p>
              </>
            )}
          </div>

          {/* Simple Student Dropdown + Enroll Button */}
          <div style={{ display: "flex", alignItems: "flex-end", flexWrap: "wrap", gap: "0.65rem" }}>
            {children.length > 0 && (
              <div style={{ minWidth: "220px" }}>
                <label
                  htmlFor="guardian-student-select"
                  style={{
                    display: "block",
                    fontSize: "0.7rem",
                    fontWeight: 700,
                    color: "#64748b",
                    textTransform: "uppercase",
                    letterSpacing: "0.04em",
                    marginBottom: "0.25rem",
                  }}
                >
                  Select Student
                </label>
                <select
                  id="guardian-student-select"
                  value={selectedChildId}
                  onChange={(e) => {
                    const val = e.target.value;
                    setSelectedChildId(val === "all" ? "all" : Number(val));
                  }}
                  style={{
                    width: "100%",
                    padding: "0.48rem 0.75rem",
                    borderRadius: "8px",
                    border: "1px solid #cbd5e1",
                    background: "#ffffff",
                    color: "#0f172a",
                    fontSize: "0.84rem",
                    fontWeight: 600,
                    outline: "none",
                    cursor: "pointer",
                  }}
                >
                  <option value="all">All Students ({children.length})</option>
                  {children.map((child) => (
                    <option key={child.id} value={child.id}>
                      {child.student_name}
                      {child.relationship ? ` (${child.relationship})` : ""}
                      {isChildCancelled(child) ? " — Cancelled" : ""}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <button
              type="button"
              onClick={() => setIsEnrollChildOpen(true)}
              style={{
                padding: "0.52rem 0.95rem",
                borderRadius: "8px",
                border: "none",
                background: "#0d9488",
                color: "#ffffff",
                fontWeight: 700,
                fontSize: "0.82rem",
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: "0.35rem",
                height: "37px",
              }}
            >
              <UserPlus size={14} />
              <span>Enroll Student</span>
            </button>
          </div>
        </div>

        {/* Cancelled Notice Banner when a Cancelled Student is Chosen */}
        {isCurrentChildCancelled && currentChild && (
          <div
            style={{
              background: "#f1f5f9",
              border: "1px solid #cbd5e1",
              borderRadius: "10px",
              padding: "0.8rem 1.1rem",
              marginBottom: "1.25rem",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: "0.75rem",
              color: "#475569",
              fontSize: "0.83rem",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <Ban size={16} color="#64748b" />
              <span>
                <strong>{currentChild.student_name}&apos;s</strong> enrollment status is{" "}
                <strong>Cancelled</strong>. Actions and interactive details for this student are disabled.
              </span>
            </div>
            <button
              type="button"
              onClick={() => setSelectedChildId("all")}
              style={{
                background: "#ffffff",
                border: "1px solid #cbd5e1",
                color: "#334155",
                borderRadius: "6px",
                padding: "0.32rem 0.7rem",
                fontSize: "0.76rem",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Show All Students
            </button>
          </div>
        )}

        {/* ── Key Metrics Strip ── */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(175px, 1fr))",
            gap: "0.9rem",
            marginBottom: "1.4rem",
            opacity: isCurrentChildCancelled ? 0.58 : 1,
          }}
        >
          <div style={{ ...cardStyle, padding: "0.95rem 1.1rem" }}>
            <div style={{ color: "#64748b", fontSize: "0.76rem", fontWeight: 600 }}>Linked Students</div>
            <div style={{ fontSize: "1.55rem", fontWeight: 800, color: "#0d9488", marginTop: "0.2rem" }}>
              {stats.total_children}
            </div>
            <div style={{ fontSize: "0.72rem", color: "#64748b", marginTop: "0.15rem" }}>
              {displayAssignedTutorsCount} assigned tutor{displayAssignedTutorsCount === 1 ? "" : "s"}
            </div>
          </div>

          <div style={{ ...cardStyle, padding: "0.95rem 1.1rem" }}>
            <div style={{ color: "#64748b", fontSize: "0.76rem", fontWeight: 600 }}>Upcoming Lessons</div>
            <div style={{ fontSize: "1.55rem", fontWeight: 800, color: "#d97706", marginTop: "0.2rem" }}>
              {displayUpcomingCount}
            </div>
            <div style={{ fontSize: "0.72rem", color: "#64748b", marginTop: "0.15rem" }}>
              Next: {filteredSessions[0]?.date ? formatDisplayDate(filteredSessions[0].date) : "None scheduled"}
            </div>
          </div>

          <div style={{ ...cardStyle, padding: "0.95rem 1.1rem" }}>
            <div style={{ color: "#64748b", fontSize: "0.76rem", fontWeight: 600 }}>Completed Lessons</div>
            <div style={{ fontSize: "1.55rem", fontWeight: 800, color: "#059669", marginTop: "0.2rem" }}>
              {displayCompletedCount}
            </div>
            <div style={{ fontSize: "0.72rem", color: "#64748b", marginTop: "0.15rem" }}>
              1-on-1 sessions completed
            </div>
          </div>

          <div style={{ ...cardStyle, padding: "0.95rem 1.1rem" }}>
            <div style={{ color: "#64748b", fontSize: "0.76rem", fontWeight: 600 }}>Lesson Reports</div>
            <div style={{ fontSize: "1.55rem", fontWeight: 800, color: "#7c3aed", marginTop: "0.2rem" }}>
              {displayReportsCount}
            </div>
            <div style={{ fontSize: "0.72rem", color: "#64748b", marginTop: "0.15rem" }}>
              Tutor progress feedback
            </div>
          </div>

          <div style={{ ...cardStyle, padding: "0.95rem 1.1rem" }}>
            <div style={{ color: "#64748b", fontSize: "0.76rem", fontWeight: 600 }}>Pending Homework</div>
            <div style={{ fontSize: "1.55rem", fontWeight: 800, color: "#0284c7", marginTop: "0.2rem" }}>
              {stats.pending_assignments_count}
            </div>
            <div style={{ fontSize: "0.72rem", color: "#64748b", marginTop: "0.15rem" }}>
              Awaiting completion
            </div>
          </div>
        </div>

        {/* ── Compact Underline Navigation Tabs ── */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "0.25rem",
            borderBottom: "1px solid #e2e8f0",
            marginBottom: "1.4rem",
          }}
        >
          {(
            [
              {
                key: "overview",
                label: "Upcoming Lessons",
                icon: CalendarDays,
                badge: filteredSessions.length,
              },
              {
                key: "children",
                label: "Students",
                icon: Users,
                badge: children.length,
              },
              {
                key: "reports",
                label: "Reports",
                icon: FileText,
                badge: reportsTotal || resolvedReports.length,
              },
              {
                key: "monthly_reports",
                label: "Monthly Reports",
                icon: CalendarClock,
                badge: null,
              },
              {
                key: "homework",
                label: "Homework",
                icon: BookOpen,
                badge: assignmentsTotal || assignments.length,
              },
              {
                key: "attendance",
                label: "Attendance",
                icon: Clock,
                badge: attendancesTotal || attendances.length,
              },
              {
                key: "requests",
                label: "Change Requests",
                icon: CalendarClock,
                badge:
                  changeRequests.filter((cr) => cr.status === "pending").length > 0
                    ? changeRequests.filter((cr) => cr.status === "pending").length
                    : changeRequests.length,
              },
              {
                key: "messages",
                label: "Messages",
                icon: MessageSquare,
                badge: chatUnreadCount > 0 ? chatUnreadCount : null,
                isUnreadBadge: true,
              },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                style={{
                  padding: "0.55rem 0.85rem",
                  background: "transparent",
                  color: isActive ? "#0d9488" : "#64748b",
                  border: "none",
                  borderBottom: isActive ? "2px solid #0d9488" : "2px solid transparent",
                  fontWeight: isActive ? 700 : 600,
                  fontSize: "0.82rem",
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.4rem",
                  marginBottom: "-1px",
                  transition: "color 0.15s ease",
                }}
              >
                <Icon size={15} />
                <span>{tab.label}</span>
                {tab.badge !== null && tab.badge !== undefined && (
                  <span
                    style={
                      "isUnreadBadge" in tab && tab.isUnreadBadge
                        ? {
                          background: "#ef4444",
                          color: "#fff",
                          fontSize: "0.65rem",
                          padding: "0.08rem 0.42rem",
                          borderRadius: "999px",
                          fontWeight: 800,
                        }
                        : {
                          background: isActive ? "#ccfbf1" : "#f1f5f9",
                          color: isActive ? "#0f766e" : "#475569",
                          fontSize: "0.68rem",
                          padding: "0.08rem 0.42rem",
                          borderRadius: "999px",
                          fontWeight: 700,
                        }
                    }
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* ── Tab Content Area (Disabled when the selected individual student is cancelled, except on the Students list or Messages) ── */}
        <div
          aria-disabled={
            isCurrentChildCancelled && activeTab !== "children" && activeTab !== "messages"
          }
          style={
            isCurrentChildCancelled && activeTab !== "children" && activeTab !== "messages"
              ? {
                opacity: 0.52,
                pointerEvents: "none",
                filter: "grayscale(0.4)",
                userSelect: "none",
              }
              : undefined
          }
        >
          {/* ── 1. Upcoming Lessons Tab ── */}
          {activeTab === "overview" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "1.75rem" }}>
              <div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    marginBottom: "0.85rem",
                    flexWrap: "wrap",
                    gap: "0.75rem",
                  }}
                >
                  <h2 style={{ fontSize: "1.05rem", fontWeight: 800, color: "#0f172a", margin: 0 }}>
                    Upcoming Scheduled Lessons
                  </h2>
                  {currentChild && (
                    <span style={{ fontSize: "0.78rem", color: "#0d9488", fontWeight: 600 }}>
                      Showing sessions for {currentChild.student_name}
                    </span>
                  )}
                </div>

                {loading && filteredSessions.length === 0 ? (
                  <div style={{ ...cardStyle, padding: "2.25rem", textAlign: "center", color: "#64748b" }}>
                    <RefreshCw
                      size={20}
                      className="spin"
                      style={{ margin: "0 auto 0.5rem", display: "block", color: "#0d9488" }}
                    />
                    Loading upcoming lessons…
                  </div>
                ) : filteredSessions.length === 0 ? (
                  <div style={{ ...cardStyle, padding: "2.25rem", textAlign: "center", color: "#64748b" }}>
                    <CalendarDays
                      size={26}
                      color="#94a3b8"
                      style={{ margin: "0 auto 0.5rem", display: "block" }}
                    />
                    <div style={{ fontWeight: 700, color: "#334155", marginBottom: "0.2rem" }}>
                      No upcoming lessons scheduled
                    </div>
                    <div style={{ fontSize: "0.82rem" }}>
                      Scheduled 1-on-1 tutoring sessions for your linked students will appear here.
                    </div>
                  </div>
                ) : (
                  <div style={{ display: "grid", gap: "0.75rem" }}>
                    {filteredSessions.map((sess) => {
                      const tutorName = sess.tutor?.name || sess.tutor_name || "Assigned Tutor";
                      return (
                        <div
                          key={sess.id}
                          style={{
                            ...cardStyle,
                            padding: "1.05rem 1.25rem",
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            flexWrap: "wrap",
                            gap: "0.85rem",
                          }}
                        >
                          <div>
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                flexWrap: "wrap",
                                gap: "0.45rem",
                                marginBottom: "0.3rem",
                              }}
                            >
                              <span
                                style={{
                                  fontSize: "0.7rem",
                                  fontWeight: 700,
                                  textTransform: "uppercase",
                                  padding: "0.15rem 0.5rem",
                                  borderRadius: "5px",
                                  background: "#f0fdfa",
                                  border: "1px solid #99f6e4",
                                  color: "#0f766e",
                                }}
                              >
                                {formatDisplayDate(sess.date)} &bull; {formatShortTime(sess.start_time)}{" "}
                                - {formatShortTime(sess.end_time)}
                              </span>
                              {sess.student_name && (
                                <span
                                  style={{
                                    fontSize: "0.7rem",
                                    fontWeight: 700,
                                    padding: "0.15rem 0.5rem",
                                    borderRadius: "5px",
                                    background: "#f0f9ff",
                                    border: "1px solid #bae6fd",
                                    color: "#0369a1",
                                  }}
                                >
                                  {sess.student_name}
                                </span>
                              )}
                              <span
                                style={{
                                  fontSize: "0.68rem",
                                  fontWeight: 600,
                                  textTransform: "capitalize",
                                  padding: "0.15rem 0.45rem",
                                  borderRadius: "5px",
                                  background: "#f1f5f9",
                                  color: "#475569",
                                }}
                              >
                                {sess.status}
                              </span>
                            </div>
                            <h3 style={{ fontSize: "1rem", fontWeight: 700, color: "#0f172a", margin: "0.15rem 0" }}>
                              {sess.subject}
                            </h3>
                            <p style={{ color: "#64748b", fontSize: "0.82rem", margin: 0 }}>
                              Assigned Tutor: <strong style={{ color: "#334155" }}>{tutorName}</strong>
                            </p>
                          </div>

                          <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
                            {sess.meeting_link && (
                              <a
                                href={sess.meeting_link}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{
                                  padding: "0.5rem 0.95rem",
                                  background: "#f0fdfa",
                                  border: "1px solid #0d9488",
                                  color: "#0f766e",
                                  borderRadius: "8px",
                                  fontWeight: 700,
                                  fontSize: "0.8rem",
                                  textDecoration: "none",
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: "0.35rem",
                                }}
                              >
                                <Video size={14} />
                                <span>Join Lesson Room</span>
                              </a>
                            )}

                            {(() => {
                              const pendingReq = changeRequests.find(
                                (cr) => cr.lesson_session_id === sess.id && cr.status === "pending"
                              );
                              const sessStatus = (sess.status || "").toLowerCase();
                              if (pendingReq) {
                                return (
                                  <button
                                    type="button"
                                    onClick={() => setActiveTab("requests")}
                                    style={{
                                      padding: "0.48rem 0.85rem",
                                      background: "#fffbeb",
                                      border: "1px solid #fde68a",
                                      color: "#b45309",
                                      borderRadius: "8px",
                                      fontWeight: 700,
                                      fontSize: "0.78rem",
                                      cursor: "pointer",
                                      display: "inline-flex",
                                      alignItems: "center",
                                      gap: "0.35rem",
                                    }}
                                  >
                                    <CalendarClock size={14} />
                                    <span>Change Pending</span>
                                  </button>
                                );
                              }
                              if (sessStatus !== "cancelled" && sessStatus !== "completed") {
                                return (
                                  <button
                                    type="button"
                                    onClick={() => openChangeRequestModal(sess)}
                                    style={{
                                      padding: "0.48rem 0.85rem",
                                      background: "#ffffff",
                                      border: "1px solid #cbd5e1",
                                      color: "#334155",
                                      borderRadius: "8px",
                                      fontWeight: 600,
                                      fontSize: "0.78rem",
                                      cursor: "pointer",
                                      display: "inline-flex",
                                      alignItems: "center",
                                      gap: "0.35rem",
                                    }}
                                  >
                                    <CalendarClock size={14} color="#0d9488" />
                                    <span>Request Change</span>
                                  </button>
                                );
                              }
                              return null;
                            })()}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {filteredRecentReports.length > 0 && (
                <div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      marginBottom: "0.85rem",
                      flexWrap: "wrap",
                      gap: "0.75rem",
                    }}
                  >
                    <h2 style={{ fontSize: "1.05rem", fontWeight: 800, color: "#0f172a", margin: 0 }}>
                      Recent Lesson Reports
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab("reports")}
                      style={{
                        background: "transparent",
                        border: "none",
                        color: "#0d9488",
                        fontSize: "0.8rem",
                        fontWeight: 700,
                        cursor: "pointer",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.2rem",
                      }}
                    >
                      <span>View All Reports</span>
                      <ChevronRight size={14} />
                    </button>
                  </div>

                  <div style={{ display: "grid", gap: "0.75rem" }}>
                    {filteredRecentReports.slice(0, 3).map((report) => (
                      <div key={report.id} style={{ ...cardStyle, padding: "1.05rem 1.25rem" }}>
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "flex-start",
                            flexWrap: "wrap",
                            gap: "0.65rem",
                            marginBottom: "0.45rem",
                          }}
                        >
                          <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "0.45rem" }}>
                            <span
                              style={{
                                fontSize: "0.7rem",
                                fontWeight: 700,
                                padding: "0.15rem 0.5rem",
                                borderRadius: "5px",
                                background: "#f5f3ff",
                                border: "1px solid #ddd6fe",
                                color: "#6d28d9",
                              }}
                            >
                              {report.subject} &bull; {formatDisplayDate(report.date)}
                            </span>
                            <span
                              style={{
                                fontSize: "0.7rem",
                                fontWeight: 700,
                                padding: "0.15rem 0.5rem",
                                borderRadius: "5px",
                                background: "#f0f9ff",
                                border: "1px solid #bae6fd",
                                color: "#0369a1",
                              }}
                            >
                              {report.student_name}
                            </span>
                          </div>

                          <div
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "0.2rem",
                              fontSize: "0.76rem",
                              fontWeight: 700,
                              color: "#334155",
                            }}
                          >
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                size={13}
                                fill={star <= (report.student_engagement || 0) ? "#f59e0b" : "transparent"}
                                color={star <= (report.student_engagement || 0) ? "#f59e0b" : "#cbd5e1"}
                              />
                            ))}
                            <span style={{ marginLeft: "0.25rem" }}>{report.student_engagement}/5</span>
                          </div>
                        </div>

                        <h3 style={{ fontSize: "0.96rem", fontWeight: 700, color: "#0f172a", margin: "0 0 0.25rem" }}>
                          Topic Covered: {report.topics_covered}
                        </h3>
                        <div
                          style={{
                            fontSize: "0.8rem",
                            color: "#64748b",
                            marginBottom: report.notes_for_parents ? "0.55rem" : 0,
                          }}
                        >
                          Tutor: <strong style={{ color: "#334155" }}>{report.tutor?.name || report.tutor_name}</strong>
                        </div>
                        {report.notes_for_parents && (
                          <div
                            style={{
                              background: "#f8fafc",
                              borderLeft: "3px solid #0d9488",
                              padding: "0.55rem 0.8rem",
                              borderRadius: "0 6px 6px 0",
                              color: "#334155",
                              fontSize: "0.82rem",
                              lineHeight: 1.5,
                            }}
                          >
                            &ldquo;{report.notes_for_parents}&rdquo;
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ── 2. Students Tab (Compact Vertical Classic Rows + Disabled Cancelled Cards) ── */}
          {activeTab === "children" && (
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
                    Enrolled Students
                  </h2>
                  <p style={{ fontSize: "0.8rem", color: "#64748b", margin: "0.15rem 0 0" }}>
                    Manage your children&apos;s profiles, update login credentials, or enroll another student.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsEnrollChildOpen(true)}
                  style={{
                    padding: "0.48rem 0.9rem",
                    borderRadius: "8px",
                    border: "none",
                    background: "#0d9488",
                    color: "#ffffff",
                    fontSize: "0.8rem",
                    fontWeight: 700,
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.35rem",
                  }}
                >
                  <UserPlus size={14} />
                  <span>Enroll New Student</span>
                </button>
              </div>

              {loading && children.length === 0 ? (
                <div style={{ ...cardStyle, padding: "2.25rem", textAlign: "center", color: "#64748b" }}>
                  <RefreshCw
                    size={20}
                    className="spin"
                    style={{ margin: "0 auto 0.5rem", display: "block", color: "#0d9488" }}
                  />
                  Loading linked students…
                </div>
              ) : children.length === 0 ? (
                <div style={{ ...cardStyle, padding: "2.25rem", textAlign: "center", color: "#64748b" }}>
                  <Users
                    size={26}
                    color="#94a3b8"
                    style={{ margin: "0 auto 0.5rem", display: "block" }}
                  />
                  <div style={{ fontWeight: 700, color: "#334155", marginBottom: "0.2rem" }}>
                    No linked students found
                  </div>
                  <div style={{ fontSize: "0.82rem", marginBottom: "0.9rem" }}>
                    Enroll a child now to link them to your guardian account for admin onboarding.
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsEnrollChildOpen(true)}
                    style={{
                      padding: "0.48rem 0.95rem",
                      borderRadius: "8px",
                      border: "none",
                      background: "#0d9488",
                      color: "#ffffff",
                      fontSize: "0.8rem",
                      fontWeight: 700,
                      cursor: "pointer",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "0.35rem",
                    }}
                  >
                    <UserPlus size={14} />
                    <span>Enroll a Student</span>
                  </button>
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                  {children.map((child) => {
                    const isSelected = selectedChildId === child.id;
                    const cancelled = isChildCancelled(child);

                    return (
                      <div
                        key={child.id}
                        aria-disabled={cancelled}
                        style={{
                          background: cancelled ? "#f1f5f9" : "#ffffff",
                          border: cancelled
                            ? "1px solid #cbd5e1"
                            : isSelected
                              ? "1px solid #0d9488"
                              : "1px solid #e2e8f0",
                          borderLeft: cancelled
                            ? "4px solid #94a3b8"
                            : isSelected
                              ? "4px solid #0d9488"
                              : "1px solid #e2e8f0",
                          borderRadius: "10px",
                          padding: "1rem 1.2rem",
                          boxShadow: cancelled ? "none" : "0 1px 2px rgba(15, 23, 42, 0.04)",
                          opacity: cancelled ? 0.62 : 1,
                          cursor: cancelled ? "not-allowed" : "default",
                        }}
                      >
                        <div
                          style={{
                            pointerEvents: cancelled ? "none" : "auto",
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            flexWrap: "wrap",
                            gap: "1rem",
                          }}
                        >
                          {/* Student Info */}
                          <div style={{ flex: "1 1 340px", minWidth: 0 }}>
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                flexWrap: "wrap",
                                gap: "0.4rem",
                                marginBottom: "0.25rem",
                              }}
                            >
                              <h3
                                style={{
                                  fontSize: "1.02rem",
                                  fontWeight: 800,
                                  color: cancelled ? "#64748b" : "#0f172a",
                                  margin: 0,
                                }}
                              >
                                {child.student_name}
                              </h3>

                              {child.relationship && (
                                <span
                                  style={{
                                    fontSize: "0.68rem",
                                    fontWeight: 700,
                                    textTransform: "capitalize",
                                    padding: "0.1rem 0.45rem",
                                    borderRadius: "999px",
                                    background: "#f0fdfa",
                                    border: "1px solid #99f6e4",
                                    color: "#0f766e",
                                  }}
                                >
                                  {child.relationship}
                                </span>
                              )}

                              <span
                                style={{
                                  ...getStatusBadgeStyle(child.status),
                                  fontSize: "0.68rem",
                                  fontWeight: 700,
                                  textTransform: "capitalize",
                                  padding: "0.1rem 0.48rem",
                                  borderRadius: "999px",
                                }}
                              >
                                {child.status.replace(/_/g, " ")}
                              </span>

                              {!cancelled && child.is_onboarded === false && (
                                <span
                                  style={{
                                    fontSize: "0.68rem",
                                    fontWeight: 600,
                                    padding: "0.1rem 0.48rem",
                                    borderRadius: "999px",
                                    background: "#eef2ff",
                                    border: "1px solid #c7d2fe",
                                    color: "#4338ca",
                                  }}
                                >
                                  Pending Onboarding
                                </span>
                              )}

                              {child.username && (
                                <span
                                  style={{
                                    fontSize: "0.68rem",
                                    fontWeight: 600,
                                    fontFamily: "monospace",
                                    padding: "0.1rem 0.45rem",
                                    borderRadius: "999px",
                                    background: "#f1f5f9",
                                    border: "1px solid #e2e8f0",
                                    color: "#475569",
                                  }}
                                >
                                  @{child.username}
                                </span>
                              )}
                            </div>

                            <div style={{ fontSize: "0.8rem", color: "#64748b", marginBottom: "0.4rem" }}>
                              <span>
                                Level: <strong style={{ color: "#334155" }}>{child.level}</strong>
                              </span>
                              <span style={{ margin: "0 0.4rem" }}>&bull;</span>
                              <span>
                                Subjects:{" "}
                                {child.subjects.length > 0 ? child.subjects.join(", ") : "None assigned"}
                              </span>
                            </div>

                            <div
                              style={{
                                display: "flex",
                                flexWrap: "wrap",
                                gap: "0.85rem",
                                fontSize: "0.76rem",
                                color: "#64748b",
                              }}
                            >
                              <span>
                                Upcoming: <strong style={{ color: "#0f172a" }}>{child.upcoming_lessons_count}</strong>
                              </span>
                              <span>
                                Completed: <strong style={{ color: "#0f172a" }}>{child.completed_lessons_count}</strong>
                              </span>
                              <span>
                                Tutors: <strong style={{ color: "#0f172a" }}>{child.assigned_tutors_count ?? 0}</strong>
                              </span>
                              {child.email && (
                                <span style={{ display: "inline-flex", alignItems: "center", gap: "0.25rem" }}>
                                  <Mail size={12} color="#64748b" />
                                  {child.email}
                                </span>
                              )}
                              {child.phone && (
                                <span style={{ display: "inline-flex", alignItems: "center", gap: "0.25rem" }}>
                                  <Phone size={12} color="#64748b" />
                                  {child.phone}
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Compact Action Buttons */}
                          {cancelled ? (
                            <div
                              style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "0.35rem",
                                fontSize: "0.76rem",
                                fontWeight: 700,
                                color: "#64748b",
                                background: "#e2e8f0",
                                padding: "0.4rem 0.75rem",
                                borderRadius: "6px",
                              }}
                            >
                              <Ban size={13} />
                              <span>Enrollment Cancelled — Disabled</span>
                            </div>
                          ) : (
                            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0.4rem" }}>
                              <button
                                type="button"
                                disabled={cancelled}
                                onClick={() => {
                                  setSelectedChildId(child.id);
                                  setActiveTab("overview");
                                }}
                                style={{
                                  padding: "0.38rem 0.7rem",
                                  borderRadius: "6px",
                                  border: isSelected ? "1px solid #0d9488" : "1px solid #cbd5e1",
                                  background: isSelected ? "#0d9488" : "#ffffff",
                                  color: isSelected ? "#ffffff" : "#334155",
                                  fontSize: "0.75rem",
                                  fontWeight: 600,
                                  cursor: "pointer",
                                }}
                              >
                                {isSelected ? "Selected" : "Select"}
                              </button>

                              <button
                                type="button"
                                disabled={cancelled}
                                onClick={() => {
                                  setSelectedChildId(child.id);
                                  setActiveTab("reports");
                                }}
                                style={{
                                  padding: "0.38rem 0.65rem",
                                  borderRadius: "6px",
                                  border: "1px solid #e2e8f0",
                                  background: "#f8fafc",
                                  color: "#334155",
                                  fontSize: "0.75rem",
                                  fontWeight: 600,
                                  cursor: "pointer",
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: "0.28rem",
                                }}
                              >
                                <FileText size={12} color="#7c3aed" />
                                <span>Reports</span>
                              </button>

                              <button
                                type="button"
                                disabled={cancelled}
                                onClick={() => {
                                  setSelectedChildId(child.id);
                                  setActiveTab("homework");
                                }}
                                style={{
                                  padding: "0.38rem 0.65rem",
                                  borderRadius: "6px",
                                  border: "1px solid #e2e8f0",
                                  background: "#f8fafc",
                                  color: "#334155",
                                  fontSize: "0.75rem",
                                  fontWeight: 600,
                                  cursor: "pointer",
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: "0.28rem",
                                }}
                              >
                                <BookOpen size={12} color="#0284c7" />
                                <span>Homework</span>
                              </button>

                              <button
                                type="button"
                                disabled={cancelled}
                                onClick={() => {
                                  setSelectedChildId(child.id);
                                  setActiveTab("attendance");
                                }}
                                style={{
                                  padding: "0.38rem 0.65rem",
                                  borderRadius: "6px",
                                  border: "1px solid #e2e8f0",
                                  background: "#f8fafc",
                                  color: "#334155",
                                  fontSize: "0.75rem",
                                  fontWeight: 600,
                                  cursor: "pointer",
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: "0.28rem",
                                }}
                              >
                                <Clock size={12} color="#059669" />
                                <span>Attendance</span>
                              </button>

                              <button
                                type="button"
                                disabled={cancelled}
                                onClick={() => openCredentialsModal(child)}
                                style={{
                                  padding: "0.38rem 0.7rem",
                                  borderRadius: "6px",
                                  border: "1px solid #99f6e4",
                                  background: "#f0fdfa",
                                  color: "#0f766e",
                                  fontSize: "0.75rem",
                                  fontWeight: 700,
                                  cursor: "pointer",
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: "0.28rem",
                                }}
                              >
                                <KeyRound size={12} />
                                <span>Credentials</span>
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ── 3. Lesson Reports Tab ── */}
          {activeTab === "monthly_reports" && (
            <ParentMonthlyReportsSection
              selectedChildId={selectedChildId}
              childrenList={children}
              getBackendApiUrl={getBackendApiUrl}
            />
          )}

          {activeTab === "reports" && (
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
                    Tutor Lesson Feedback Reports
                  </h2>
                  <p style={{ fontSize: "0.8rem", color: "#64748b", margin: "0.15rem 0 0" }}>
                    Post-lesson summaries, topics covered, strengths, and areas for improvement.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => fetchChildReports(selectedChildId, children, reportsPage)}
                  disabled={loadingReports}
                  style={{
                    background: "#ffffff",
                    border: "1px solid #cbd5e1",
                    color: "#334155",
                    borderRadius: "8px",
                    padding: "0.42rem 0.78rem",
                    fontSize: "0.78rem",
                    fontWeight: 600,
                    cursor: loadingReports ? "wait" : "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.35rem",
                  }}
                >
                  <RefreshCw size={13} className={loadingReports ? "spin" : ""} />
                  <span>Refresh Reports</span>
                </button>
              </div>

              {loadingReports && resolvedReports.length === 0 ? (
                <div style={{ ...cardStyle, padding: "2.25rem", textAlign: "center", color: "#64748b" }}>
                  <RefreshCw
                    size={20}
                    className="spin"
                    style={{ margin: "0 auto 0.5rem", display: "block", color: "#0d9488" }}
                  />
                  Loading lesson reports…
                </div>
              ) : resolvedReports.length === 0 ? (
                <div style={{ ...cardStyle, padding: "2.25rem", textAlign: "center", color: "#64748b" }}>
                  <FileText
                    size={26}
                    color="#94a3b8"
                    style={{ margin: "0 auto 0.5rem", display: "block" }}
                  />
                  <div style={{ fontWeight: 700, color: "#334155", marginBottom: "0.2rem" }}>
                    No lesson reports yet
                  </div>
                  <div style={{ fontSize: "0.82rem" }}>
                    Tutor summaries, topics covered, and parent notes will appear here after completed sessions.
                  </div>
                </div>
              ) : (
                <>
                  <div style={{ display: "grid", gap: "0.85rem" }}>
                    {resolvedReports.map((report) => {
                      const tutorName = report.tutor?.name || report.tutor_name || "Assigned Tutor";
                      return (
                        <div key={report.id} style={{ ...cardStyle, padding: "1.15rem 1.3rem" }}>
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "flex-start",
                              flexWrap: "wrap",
                              gap: "0.65rem",
                              marginBottom: "0.55rem",
                            }}
                          >
                            <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "0.45rem" }}>
                              <span
                                style={{
                                  fontSize: "0.7rem",
                                  fontWeight: 700,
                                  padding: "0.15rem 0.5rem",
                                  borderRadius: "5px",
                                  background: "#f5f3ff",
                                  border: "1px solid #ddd6fe",
                                  color: "#6d28d9",
                                }}
                              >
                                {report.subject} &bull; {formatDisplayDate(report.date)}
                                {report.session?.start_time
                                  ? ` (${formatShortTime(report.session.start_time)}–${formatShortTime(
                                    report.session.end_time
                                  )})`
                                  : ""}
                              </span>
                              {report.student_name && (
                                <span
                                  style={{
                                    fontSize: "0.7rem",
                                    fontWeight: 700,
                                    padding: "0.15rem 0.5rem",
                                    borderRadius: "5px",
                                    background: "#f0f9ff",
                                    border: "1px solid #bae6fd",
                                    color: "#0369a1",
                                  }}
                                >
                                  {report.student_name}
                                </span>
                              )}
                              {report.attendance_status && (
                                <span
                                  style={{
                                    fontSize: "0.68rem",
                                    fontWeight: 700,
                                    textTransform: "capitalize",
                                    padding: "0.15rem 0.45rem",
                                    borderRadius: "5px",
                                    background:
                                      report.attendance_status === "present" ? "#ecfdf5" : "#fffbeb",
                                    border:
                                      report.attendance_status === "present"
                                        ? "1px solid #a7f3d0"
                                        : "1px solid #fde68a",
                                    color:
                                      report.attendance_status === "present" ? "#047857" : "#b45309",
                                  }}
                                >
                                  Attendance: {report.attendance_status}
                                </span>
                              )}
                            </div>

                            <div
                              style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "0.25rem",
                                padding: "0.2rem 0.55rem",
                                borderRadius: "6px",
                                background: "#fffbeb",
                                border: "1px solid #fde68a",
                                fontSize: "0.75rem",
                                fontWeight: 700,
                                color: "#b45309",
                              }}
                            >
                              {[1, 2, 3, 4, 5].map((star) => (
                                <Star
                                  key={star}
                                  size={12}
                                  fill={star <= (report.student_engagement || 0) ? "#f59e0b" : "transparent"}
                                  color={star <= (report.student_engagement || 0) ? "#f59e0b" : "#cbd5e1"}
                                />
                              ))}
                              <span style={{ marginLeft: "0.2rem" }}>
                                Engagement {report.student_engagement}/5
                              </span>
                            </div>
                          </div>

                          <h3 style={{ fontSize: "1.02rem", fontWeight: 700, color: "#0f172a", margin: "0 0 0.2rem" }}>
                            {report.topics_covered}
                          </h3>
                          <p style={{ color: "#64748b", fontSize: "0.82rem", margin: "0 0 0.75rem" }}>
                            Reported by <strong style={{ color: "#334155" }}>{tutorName}</strong>
                          </p>

                          {(report.strengths || report.areas_for_improvement || report.homework_assigned) && (
                            <div
                              style={{
                                display: "grid",
                                gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
                                gap: "0.65rem",
                                marginBottom: report.notes_for_parents ? "0.75rem" : 0,
                              }}
                            >
                              {report.strengths && (
                                <div
                                  style={{
                                    background: "#ecfdf5",
                                    border: "1px solid #a7f3d0",
                                    borderRadius: "8px",
                                    padding: "0.6rem 0.8rem",
                                  }}
                                >
                                  <div
                                    style={{
                                      fontSize: "0.68rem",
                                      fontWeight: 700,
                                      color: "#047857",
                                      textTransform: "uppercase",
                                      marginBottom: "0.18rem",
                                    }}
                                  >
                                    Strengths
                                  </div>
                                  <div style={{ fontSize: "0.82rem", color: "#065f46" }}>
                                    {report.strengths}
                                  </div>
                                </div>
                              )}
                              {report.areas_for_improvement && (
                                <div
                                  style={{
                                    background: "#fffbeb",
                                    border: "1px solid #fde68a",
                                    borderRadius: "8px",
                                    padding: "0.6rem 0.8rem",
                                  }}
                                >
                                  <div
                                    style={{
                                      fontSize: "0.68rem",
                                      fontWeight: 700,
                                      color: "#b45309",
                                      textTransform: "uppercase",
                                      marginBottom: "0.18rem",
                                    }}
                                  >
                                    Areas to Improve
                                  </div>
                                  <div style={{ fontSize: "0.82rem", color: "#78350f" }}>
                                    {report.areas_for_improvement}
                                  </div>
                                </div>
                              )}
                              {report.homework_assigned && (
                                <div
                                  style={{
                                    background: "#f0f9ff",
                                    border: "1px solid #bae6fd",
                                    borderRadius: "8px",
                                    padding: "0.6rem 0.8rem",
                                  }}
                                >
                                  <div
                                    style={{
                                      fontSize: "0.68rem",
                                      fontWeight: 700,
                                      color: "#0369a1",
                                      textTransform: "uppercase",
                                      marginBottom: "0.18rem",
                                    }}
                                  >
                                    Homework Assigned
                                  </div>
                                  <div style={{ fontSize: "0.82rem", color: "#0c4a6e" }}>
                                    {report.homework_assigned}
                                  </div>
                                </div>
                              )}
                            </div>
                          )}

                          {report.notes_for_parents && (
                            <div
                              style={{
                                background: "#f8fafc",
                                borderLeft: "3px solid #0d9488",
                                padding: "0.65rem 0.9rem",
                                borderRadius: "0 6px 6px 0",
                                color: "#334155",
                                fontSize: "0.84rem",
                                lineHeight: 1.5,
                              }}
                            >
                              &ldquo;{report.notes_for_parents}&rdquo;
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {selectedChildId !== "all" && reportsLastPage > 1 && (
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "0.75rem",
                        marginTop: "1.1rem",
                      }}
                    >
                      <button
                        type="button"
                        disabled={reportsPage <= 1 || loadingReports}
                        onClick={() => fetchChildReports(selectedChildId, children, reportsPage - 1)}
                        style={{
                          padding: "0.4rem 0.85rem",
                          borderRadius: "8px",
                          border: "1px solid #cbd5e1",
                          background: "#ffffff",
                          color: reportsPage <= 1 ? "#94a3b8" : "#334155",
                          fontSize: "0.78rem",
                          fontWeight: 600,
                          cursor: reportsPage <= 1 ? "not-allowed" : "pointer",
                        }}
                      >
                        Previous
                      </button>
                      <span style={{ fontSize: "0.8rem", color: "#64748b" }}>
                        Page {reportsPage} of {reportsLastPage}
                      </span>
                      <button
                        type="button"
                        disabled={reportsPage >= reportsLastPage || loadingReports}
                        onClick={() => fetchChildReports(selectedChildId, children, reportsPage + 1)}
                        style={{
                          padding: "0.4rem 0.85rem",
                          borderRadius: "8px",
                          border: "1px solid #cbd5e1",
                          background: "#ffffff",
                          color: reportsPage >= reportsLastPage ? "#94a3b8" : "#334155",
                          fontSize: "0.78rem",
                          fontWeight: 600,
                          cursor: reportsPage >= reportsLastPage ? "not-allowed" : "pointer",
                        }}
                      >
                        Next
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* ── 4. Homework & Grades Tab ── */}
          {activeTab === "homework" && (
            <div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: "0.95rem",
                  flexWrap: "wrap",
                  gap: "0.75rem",
                }}
              >
                <div>
                  <h2 style={{ fontSize: "1.05rem", fontWeight: 800, color: "#0f172a", margin: 0 }}>
                    Homework Assignments &amp; Grades
                  </h2>
                  <p style={{ fontSize: "0.8rem", color: "#64748b", margin: "0.15rem 0 0" }}>
                    Track assigned tasks, student submissions, marks, and tutor feedback.
                  </p>
                </div>

                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.35rem" }}>
                  {(
                    [
                      { key: "", label: "All" },
                      { key: "active", label: "Active" },
                      { key: "submitted", label: "Submitted" },
                      { key: "graded", label: "Graded" },
                      { key: "overdue", label: "Overdue" },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => setAssignmentStatusFilter(item.key)}
                      style={{
                        padding: "0.36rem 0.7rem",
                        borderRadius: "6px",
                        border:
                          assignmentStatusFilter === item.key
                            ? "1px solid #0d9488"
                            : "1px solid #cbd5e1",
                        background: assignmentStatusFilter === item.key ? "#f0fdfa" : "#ffffff",
                        color: assignmentStatusFilter === item.key ? "#0f766e" : "#475569",
                        fontSize: "0.76rem",
                        fontWeight: 600,
                        cursor: "pointer",
                      }}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {loadingAssignments && assignments.length === 0 ? (
                <div style={{ ...cardStyle, padding: "2.25rem", textAlign: "center", color: "#64748b" }}>
                  <RefreshCw
                    size={20}
                    className="spin"
                    style={{ margin: "0 auto 0.5rem", display: "block", color: "#0d9488" }}
                  />
                  Loading assignments…
                </div>
              ) : assignments.length === 0 ? (
                <div style={{ ...cardStyle, padding: "2.25rem", textAlign: "center", color: "#64748b" }}>
                  <BookOpen
                    size={26}
                    color="#94a3b8"
                    style={{ margin: "0 auto 0.5rem", display: "block" }}
                  />
                  <div style={{ fontWeight: 700, color: "#334155", marginBottom: "0.2rem" }}>
                    {assignmentStatusFilter
                      ? `No ${assignmentStatusFilter} assignments found`
                      : stats.pending_assignments_count > 0
                        ? `${stats.pending_assignments_count} pending assignment${stats.pending_assignments_count === 1 ? "" : "s"
                        } recorded`
                        : "No assignments to display"}
                  </div>
                  <div style={{ fontSize: "0.82rem" }}>
                    Homework tasks and graded submissions will show up here when assigned by tutors.
                  </div>
                </div>
              ) : (
                <div style={{ display: "grid", gap: "0.85rem" }}>
                  {assignments.map((hw) => {
                    const fileHref = resolveStorageUrl(hw.file_path);
                    const statusLower = (hw.status || "active").toLowerCase();
                    const statusStyles =
                      statusLower === "graded"
                        ? { bg: "#ecfdf5", border: "#a7f3d0", color: "#047857" }
                        : statusLower === "submitted"
                          ? { bg: "#f0f9ff", border: "#bae6fd", color: "#0369a1" }
                          : statusLower === "overdue" || statusLower === "late"
                            ? { bg: "#fef2f2", border: "#fecaca", color: "#b91c1c" }
                            : { bg: "#fffbeb", border: "#fde68a", color: "#b45309" };

                    return (
                      <div key={hw.id} style={{ ...cardStyle, padding: "1.15rem 1.3rem" }}>
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "flex-start",
                            flexWrap: "wrap",
                            gap: "1rem",
                          }}
                        >
                          <div style={{ flex: 1, minWidth: "240px" }}>
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                flexWrap: "wrap",
                                gap: "0.4rem",
                                marginBottom: "0.35rem",
                              }}
                            >
                              {hw.subject && (
                                <span
                                  style={{
                                    fontSize: "0.68rem",
                                    fontWeight: 700,
                                    textTransform: "uppercase",
                                    padding: "0.15rem 0.45rem",
                                    borderRadius: "5px",
                                    background: "#f1f5f9",
                                    color: "#334155",
                                  }}
                                >
                                  {hw.subject}
                                </span>
                              )}
                              {hw.student_name && (
                                <span
                                  style={{
                                    fontSize: "0.68rem",
                                    fontWeight: 700,
                                    padding: "0.15rem 0.5rem",
                                    borderRadius: "5px",
                                    background: "#f0f9ff",
                                    border: "1px solid #bae6fd",
                                    color: "#0369a1",
                                  }}
                                >
                                  {hw.student_name}
                                </span>
                              )}
                              <span
                                style={{
                                  fontSize: "0.7rem",
                                  fontWeight: 600,
                                  padding: "0.15rem 0.5rem",
                                  borderRadius: "5px",
                                  background: "#f8fafc",
                                  border: "1px solid #e2e8f0",
                                  color: "#64748b",
                                }}
                              >
                                Due: {formatDateTimeFriendly(hw.due_date)}
                              </span>
                            </div>

                            <h3 style={{ fontSize: "1.02rem", fontWeight: 700, color: "#0f172a", margin: "0.15rem 0" }}>
                              {hw.title}
                            </h3>
                            {hw.description && (
                              <p style={{ color: "#475569", fontSize: "0.84rem", margin: "0.3rem 0 0", lineHeight: 1.5 }}>
                                {hw.description}
                              </p>
                            )}
                            {hw.tutor?.name && (
                              <p style={{ color: "#64748b", fontSize: "0.78rem", margin: "0.35rem 0 0" }}>
                                Assigned by <strong style={{ color: "#334155" }}>{hw.tutor.name}</strong>
                              </p>
                            )}

                            {hw.file_name && fileHref && (
                              <div style={{ marginTop: "0.55rem" }}>
                                <a
                                  href={fileHref}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  style={{
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: "0.35rem",
                                    padding: "0.32rem 0.65rem",
                                    borderRadius: "6px",
                                    background: "#f0fdfa",
                                    border: "1px solid #99f6e4",
                                    color: "#0f766e",
                                    fontSize: "0.75rem",
                                    fontWeight: 600,
                                    textDecoration: "none",
                                  }}
                                >
                                  <Download size={13} />
                                  <span>{hw.file_name}</span>
                                </a>
                              </div>
                            )}

                            {hw.feedback && (
                              <div
                                style={{
                                  marginTop: "0.65rem",
                                  background: "#ecfdf5",
                                  borderLeft: "3px solid #10b981",
                                  padding: "0.55rem 0.8rem",
                                  borderRadius: "0 6px 6px 0",
                                  color: "#065f46",
                                  fontSize: "0.82rem",
                                }}
                              >
                                Tutor Feedback: &ldquo;<em>{hw.feedback}</em>&rdquo;
                              </div>
                            )}

                            {Array.isArray(hw.submissions) && hw.submissions.length > 0 && (
                              <div style={{ marginTop: "0.75rem", display: "grid", gap: "0.45rem" }}>
                                {hw.submissions.map((sub) => (
                                  <div
                                    key={sub.id}
                                    style={{
                                      background: "#f8fafc",
                                      border: "1px solid #e2e8f0",
                                      borderRadius: "8px",
                                      padding: "0.6rem 0.8rem",
                                      fontSize: "0.78rem",
                                      color: "#334155",
                                    }}
                                  >
                                    <div
                                      style={{
                                        display: "flex",
                                        justifyContent: "space-between",
                                        flexWrap: "wrap",
                                        gap: "0.5rem",
                                        marginBottom: "0.2rem",
                                      }}
                                    >
                                      <span style={{ fontWeight: 700, color: "#0369a1" }}>Student Submission</span>
                                      {sub.submitted_at && (
                                        <span style={{ fontSize: "0.72rem", color: "#64748b" }}>
                                          Submitted {formatDateTimeFriendly(sub.submitted_at)}
                                        </span>
                                      )}
                                    </div>
                                    {sub.content && (
                                      <div style={{ marginBottom: sub.file_name ? "0.25rem" : 0 }}>
                                        {sub.content}
                                      </div>
                                    )}
                                    {sub.file_name && (
                                      <div
                                        style={{
                                          display: "inline-flex",
                                          alignItems: "center",
                                          gap: "0.3rem",
                                          color: "#0d9488",
                                          fontSize: "0.74rem",
                                          fontWeight: 600,
                                        }}
                                      >
                                        <Paperclip size={12} />
                                        <span>{sub.file_name}</span>
                                      </div>
                                    )}
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>

                          <div
                            style={{
                              textAlign: "right",
                              display: "flex",
                              flexDirection: "column",
                              alignItems: "flex-end",
                              gap: "0.4rem",
                            }}
                          >
                            <span
                              style={{
                                padding: "0.22rem 0.6rem",
                                borderRadius: "6px",
                                background: statusStyles.bg,
                                border: `1px solid ${statusStyles.border}`,
                                color: statusStyles.color,
                                fontSize: "0.74rem",
                                fontWeight: 700,
                                textTransform: "capitalize",
                              }}
                            >
                              {hw.status || "Assigned"}
                            </span>

                            {hw.grade !== null && hw.grade !== undefined && (
                              <div
                                style={{
                                  padding: "0.38rem 0.75rem",
                                  borderRadius: "6px",
                                  background: "#ecfdf5",
                                  border: "1px solid #a7f3d0",
                                  color: "#047857",
                                  fontWeight: 800,
                                  fontSize: "0.9rem",
                                }}
                              >
                                {hw.grade}
                                {hw.max_points ? ` / ${hw.max_points}` : ""}
                              </div>
                            )}

                            {hw.graded_at && (
                              <span style={{ fontSize: "0.7rem", color: "#64748b" }}>
                                Graded {formatDateTimeFriendly(hw.graded_at)}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ── 5. Attendance Logs Tab ── */}
          {activeTab === "attendance" && (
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
                    Session Attendance Logs
                  </h2>
                  <p style={{ fontSize: "0.8rem", color: "#64748b", margin: "0.15rem 0 0" }}>
                    Join/leave timestamps, attended minutes, and verified session participation records.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => fetchChildAttendance(selectedChildId, children)}
                  disabled={loadingAttendances}
                  style={{
                    background: "#ffffff",
                    border: "1px solid #cbd5e1",
                    color: "#334155",
                    borderRadius: "8px",
                    padding: "0.42rem 0.78rem",
                    fontSize: "0.78rem",
                    fontWeight: 600,
                    cursor: loadingAttendances ? "wait" : "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.35rem",
                  }}
                >
                  <RefreshCw size={13} className={loadingAttendances ? "spin" : ""} />
                  <span>Refresh Attendance</span>
                </button>
              </div>

              {loadingAttendances && attendances.length === 0 ? (
                <div style={{ ...cardStyle, padding: "2.25rem", textAlign: "center", color: "#64748b" }}>
                  <RefreshCw
                    size={20}
                    className="spin"
                    style={{ margin: "0 auto 0.5rem", display: "block", color: "#0d9488" }}
                  />
                  Loading attendance logs…
                </div>
              ) : attendances.length === 0 ? (
                <div style={{ ...cardStyle, padding: "2.25rem", textAlign: "center", color: "#64748b" }}>
                  <Clock
                    size={26}
                    color="#94a3b8"
                    style={{ margin: "0 auto 0.5rem", display: "block" }}
                  />
                  <div style={{ fontWeight: 700, color: "#334155", marginBottom: "0.2rem" }}>
                    No attendance logs yet
                  </div>
                  <div style={{ fontSize: "0.82rem" }}>
                    Join and leave timestamps will be recorded here whenever your child attends live lessons.
                  </div>
                </div>
              ) : (
                <div style={{ display: "grid", gap: "0.75rem" }}>
                  {attendances.map((log) => (
                    <div
                      key={log.id}
                      style={{
                        ...cardStyle,
                        padding: "1rem 1.25rem",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        flexWrap: "wrap",
                        gap: "0.85rem",
                      }}
                    >
                      <div>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            flexWrap: "wrap",
                            gap: "0.45rem",
                            marginBottom: "0.28rem",
                          }}
                        >
                          <span
                            style={{
                              fontSize: "0.7rem",
                              fontWeight: 700,
                              padding: "0.15rem 0.5rem",
                              borderRadius: "5px",
                              background: "#f0fdfa",
                              border: "1px solid #99f6e4",
                              color: "#0f766e",
                            }}
                          >
                            {formatDisplayDate(log.session?.date || log.joined_at)}
                            {log.session?.start_time
                              ? ` • ${formatShortTime(log.session.start_time)} - ${formatShortTime(
                                log.session.end_time
                              )}`
                              : ""}
                          </span>
                          {log.student_name && (
                            <span
                              style={{
                                fontSize: "0.7rem",
                                fontWeight: 700,
                                padding: "0.15rem 0.5rem",
                                borderRadius: "5px",
                                background: "#f0f9ff",
                                border: "1px solid #bae6fd",
                                color: "#0369a1",
                              }}
                            >
                              {log.student_name}
                            </span>
                          )}
                        </div>

                        <h3 style={{ fontSize: "0.98rem", fontWeight: 700, color: "#0f172a", margin: "0.1rem 0 0.25rem" }}>
                          {log.session?.subject || `Session #${log.lesson_session_id}`}
                        </h3>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.9rem", fontSize: "0.8rem", color: "#64748b" }}>
                          <span>
                            Joined: <strong style={{ color: "#334155" }}>{formatTimeOnly(log.joined_at)}</strong>
                          </span>
                          <span>
                            Left: <strong style={{ color: "#334155" }}>{formatTimeOnly(log.left_at)}</strong>
                          </span>
                          {typeof log.duration_minutes === "number" && (
                            <span>
                              Duration: <strong style={{ color: "#0d9488" }}>{log.duration_minutes} mins</strong>
                            </span>
                          )}
                        </div>
                      </div>

                      <div
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "0.35rem",
                          padding: "0.32rem 0.72rem",
                          borderRadius: "999px",
                          background: log.verified ? "#ecfdf5" : "#fffbeb",
                          border: `1px solid ${log.verified ? "#a7f3d0" : "#fde68a"}`,
                          color: log.verified ? "#047857" : "#b45309",
                          fontSize: "0.75rem",
                          fontWeight: 700,
                        }}
                      >
                        {log.verified ? <CheckCircle2 size={14} /> : <AlertCircle size={14} />}
                        <span>{log.verified ? "Verified Attendance" : "Pending Verification"}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── 6. Session Change Requests Tab (GET /api/student/change-requests) ── */}
          {activeTab === "requests" && (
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
                    Session Reschedule &amp; Cancellation Requests
                  </h2>
                  <p style={{ fontSize: "0.8rem", color: "#64748b", margin: "0.15rem 0 0" }}>
                    Track reschedule and cancellation requests you have submitted for upcoming lessons.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => fetchChangeRequests()}
                  disabled={loadingChangeRequests}
                  style={{
                    background: "#ffffff",
                    border: "1px solid #cbd5e1",
                    color: "#334155",
                    borderRadius: "8px",
                    padding: "0.42rem 0.78rem",
                    fontSize: "0.78rem",
                    fontWeight: 600,
                    cursor: loadingChangeRequests ? "wait" : "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.35rem",
                  }}
                >
                  <RefreshCw size={13} className={loadingChangeRequests ? "spin" : ""} />
                  <span>Refresh Requests</span>
                </button>
              </div>

              {(() => {
                const visibleRequests =
                  selectedChildId === "all"
                    ? changeRequests
                    : changeRequests.filter((req) => {
                        if (req.session?.student_id) {
                          return req.session.student_id === selectedChildId;
                        }
                        if (req.session?.student_name && currentChild) {
                          return req.session.student_name === currentChild.student_name;
                        }
                        return sessions.some(
                          (s) =>
                            s.id === req.lesson_session_id &&
                            (s.student_id === selectedChildId ||
                              (!s.student_id &&
                                currentChild &&
                                s.student_name === currentChild.student_name))
                        );
                      });

                if (loadingChangeRequests && visibleRequests.length === 0) {
                  return (
                    <div style={{ ...cardStyle, padding: "2.25rem", textAlign: "center", color: "#64748b" }}>
                      <RefreshCw
                        size={20}
                        className="spin"
                        style={{ margin: "0 auto 0.5rem", display: "block", color: "#0d9488" }}
                      />
                      Loading change requests…
                    </div>
                  );
                }

                if (visibleRequests.length === 0) {
                  return (
                    <div style={{ ...cardStyle, padding: "2.25rem", textAlign: "center", color: "#64748b" }}>
                      <CalendarClock
                        size={26}
                        color="#94a3b8"
                        style={{ margin: "0 auto 0.5rem", display: "block" }}
                      />
                      <div style={{ fontWeight: 700, color: "#334155", marginBottom: "0.2rem" }}>
                        No change requests submitted yet
                      </div>
                      <div style={{ fontSize: "0.82rem" }}>
                        Use <strong>Request Change</strong> on any upcoming lesson to ask an administrator to reschedule or cancel it.
                      </div>
                    </div>
                  );
                }

                return (
                  <div style={{ display: "grid", gap: "0.8rem" }}>
                    {visibleRequests.map((req) => {
                      const reqStatus = (req.status || "pending").toLowerCase();
                      const reqType = (req.request_type || "reschedule").toLowerCase();
                      const isCancellation = reqType === "cancellation" || reqType === "cancel";
                      const badgeColors =
                        reqStatus === "approved"
                          ? { bg: "#ecfdf5", border: "#a7f3d0", color: "#047857" }
                          : reqStatus === "rejected"
                            ? { bg: "#fef2f2", border: "#fecaca", color: "#b91c1c" }
                            : { bg: "#fffbeb", border: "#fde68a", color: "#b45309" };

                      const matchedSession =
                        req.session ||
                        sessions.find((s) => s.id === req.lesson_session_id) ||
                        null;

                      return (
                        <div key={req.id} style={{ ...cardStyle, padding: "1.1rem 1.25rem" }}>
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "flex-start",
                              flexWrap: "wrap",
                              gap: "0.75rem",
                              marginBottom: "0.55rem",
                            }}
                          >
                            <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "0.45rem" }}>
                              <span
                                style={{
                                  fontSize: "0.7rem",
                                  fontWeight: 700,
                                  textTransform: "uppercase",
                                  padding: "0.16rem 0.52rem",
                                  borderRadius: "5px",
                                  background: isCancellation ? "#fef2f2" : "#f0f9ff",
                                  border: isCancellation ? "1px solid #fecaca" : "1px solid #bae6fd",
                                  color: isCancellation ? "#b91c1c" : "#0369a1",
                                }}
                              >
                                {isCancellation ? "Cancellation" : "Reschedule"}
                              </span>
                              {matchedSession?.subject && (
                                <span style={{ fontWeight: 700, fontSize: "0.94rem", color: "#0f172a" }}>
                                  {matchedSession.subject}
                                </span>
                              )}
                              {matchedSession?.date && (
                                <span style={{ fontSize: "0.78rem", color: "#64748b" }}>
                                  &bull; Original: {formatDisplayDate(matchedSession.date)}
                                  {matchedSession.start_time
                                    ? ` (${formatShortTime(matchedSession.start_time)}–${formatShortTime(matchedSession.end_time)})`
                                    : ""}
                                </span>
                              )}
                            </div>

                            <span
                              style={{
                                fontSize: "0.72rem",
                                fontWeight: 700,
                                textTransform: "capitalize",
                                padding: "0.18rem 0.58rem",
                                borderRadius: "999px",
                                background: badgeColors.bg,
                                border: `1px solid ${badgeColors.border}`,
                                color: badgeColors.color,
                              }}
                            >
                              {reqStatus}
                            </span>
                          </div>

                          {matchedSession?.tutor?.name && (
                            <div style={{ fontSize: "0.8rem", color: "#64748b", marginBottom: "0.45rem" }}>
                              Tutor: <strong style={{ color: "#334155" }}>{matchedSession.tutor.name}</strong>
                            </div>
                          )}

                          {reqType === "reschedule" && req.proposed_date && (
                            <div
                              style={{
                                background: "#f0fdfa",
                                border: "1px solid #99f6e4",
                                borderRadius: "8px",
                                padding: "0.52rem 0.78rem",
                                fontSize: "0.8rem",
                                color: "#0f766e",
                                marginBottom: "0.55rem",
                                fontWeight: 600,
                              }}
                            >
                              Proposed New Time: {formatDisplayDate(req.proposed_date)}
                              {req.proposed_start_time
                                ? ` • ${formatShortTime(req.proposed_start_time)}${
                                    req.proposed_end_time ? ` - ${formatShortTime(req.proposed_end_time)}` : ""
                                  }`
                                : ""}
                            </div>
                          )}

                          <div style={{ fontSize: "0.83rem", color: "#334155", lineHeight: 1.5 }}>
                            <strong>Reason:</strong> {req.reason}
                          </div>

                          {req.admin_notes && (
                            <div
                              style={{
                                marginTop: "0.6rem",
                                background: "#f8fafc",
                                borderLeft: "3px solid #0d9488",
                                padding: "0.52rem 0.8rem",
                                borderRadius: "0 6px 6px 0",
                                fontSize: "0.8rem",
                                color: "#475569",
                              }}
                            >
                              <strong>Admin Note:</strong> {req.admin_notes}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                );
              })()}
            </div>
          )}
        </div>

        {/* ── 6. Messages & Support Tab (Classic Light Chat Layout) ── */}
        {activeTab === "messages" && (
          <div
            style={{
              ...cardStyle,
              display: "grid",
              gridTemplateColumns: "minmax(280px, 340px) 1fr",
              minHeight: "620px",
              overflow: "hidden",
            }}
          >
            {/* Left Column: Contacts & Conversations */}
            <div
              style={{
                borderRight: "1px solid #e2e8f0",
                display: "flex",
                flexDirection: "column",
                background: "#f8fafc",
              }}
            >
              <div
                style={{
                  padding: "0.95rem 1.1rem",
                  borderBottom: "1px solid #e2e8f0",
                  background: "#ffffff",
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.65rem",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <h3 style={{ fontSize: "0.96rem", fontWeight: 800, color: "#0f172a", margin: 0 }}>
                    Messages &amp; Tutors
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowNewConvModal(true)}
                    style={{
                      padding: "0.32rem 0.68rem",
                      borderRadius: "6px",
                      background: "#f0fdfa",
                      border: "1px solid #0d9488",
                      color: "#0f766e",
                      fontSize: "0.74rem",
                      fontWeight: 700,
                      cursor: "pointer",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "0.3rem",
                    }}
                  >
                    <MessageSquare size={12} />
                    New Message
                  </button>
                </div>

                <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
                  <Search size={14} color="#94a3b8" style={{ position: "absolute", left: "0.65rem", pointerEvents: "none" }} />
                  <input
                    type="text"
                    placeholder="Search tutors or messages..."
                    value={chatSearch}
                    onChange={(e) => setChatSearch(e.target.value)}
                    style={{
                      width: "100%",
                      padding: "0.42rem 0.7rem 0.42rem 2rem",
                      borderRadius: "8px",
                      border: "1px solid #cbd5e1",
                      background: "#ffffff",
                      color: "#0f172a",
                      fontSize: "0.78rem",
                      outline: "none",
                    }}
                  />
                </div>
              </div>

              <div style={{ flex: 1, overflowY: "auto", maxHeight: "540px" }}>
                {(() => {
                  const { adminContact, matchedAdminConv, resolvedName } = getResolvedAdminEntry();

                  const adminItem = {
                    key: "contact-admin-support",
                    id: adminContact.conversation_id || matchedAdminConv?.id || null,
                    contact: adminContact,
                    conversation: matchedAdminConv || null,
                    hasHistory: Boolean(adminContact.has_existing_conversation || matchedAdminConv),
                    name: resolvedName,
                    subject:
                      adminContact.subject &&
                      !isGenericAdminSupportLabel(adminContact.subject) &&
                      !isSuperAdminPerson({ name: adminContact.subject })
                        ? adminContact.subject
                        : "Administrator",
                    subtitle: matchedAdminConv?.latest_message?.body || "Send a direct message",
                    unread_count: matchedAdminConv?.unread_count || 0,
                    last_message_at:
                      matchedAdminConv?.last_message_at || matchedAdminConv?.latest_message?.created_at || null,
                    isAdmin: true,
                  };

                  const tutorItems = chatContacts
                    .filter((c) => !isAnyAdminParticipant(c))
                    .map((contact) => {
                      const matchedConv = conversations.find((c) => {
                        if (contact.conversation_id && c.id === contact.conversation_id) return true;
                        return c.other_participants?.some((p) => p.id === contact.user_id);
                      });

                      return {
                        key: `tutor-${contact.user_id}`,
                        id: contact.conversation_id || matchedConv?.id || null,
                        contact,
                        conversation: matchedConv || null,
                        hasHistory: Boolean(contact.has_existing_conversation || matchedConv),
                        name: contact.name,
                        subject: contact.subject || "Assigned Tutor",
                        subtitle: matchedConv?.latest_message?.body
                          ? matchedConv.latest_message.body
                          : matchedConv?.subject && !isGenericAdminSupportLabel(matchedConv.subject)
                            ? matchedConv.subject
                            : contact.subject
                              ? `Tutor • ${contact.subject}`
                              : "Assigned Tutor",
                        unread_count: matchedConv?.unread_count || 0,
                        last_message_at:
                          matchedConv?.last_message_at || matchedConv?.latest_message?.created_at || null,
                        isAdmin: false,
                      };
                    });

                  const otherConvItems = conversations
                    .filter((c) => {
                      const otherId = c.other_participants?.[0]?.id;
                      if (
                        c.id === adminItem.id ||
                        c.type === "parent_admin" ||
                        c.other_participants?.some((p) => isAnyAdminParticipant(p))
                      ) {
                        return false;
                      }
                      return !tutorItems.some((ti) => ti.contact.user_id === otherId || ti.id === c.id);
                    })
                    .map((c) => ({
                      key: `conv-${c.id}`,
                      id: c.id,
                      contact: null,
                      conversation: c,
                      hasHistory: true,
                      name: c.other_participants?.[0]?.name || "Conversation",
                      subject: cleanConversationSubject(c.subject),
                      subtitle: c.latest_message?.body || cleanConversationSubject(c.subject),
                      unread_count: c.unread_count || 0,
                      last_message_at: c.last_message_at || c.latest_message?.created_at || null,
                      isAdmin: false,
                    }));

                  const allItems = [adminItem, ...tutorItems, ...otherConvItems].filter((item) => {
                    if (!chatSearch.trim()) return true;
                    const q = chatSearch.toLowerCase();
                    return (
                      item.name.toLowerCase().includes(q) ||
                      (item.subject || "").toLowerCase().includes(q) ||
                      item.subtitle.toLowerCase().includes(q)
                    );
                  });

                  return (
                    <div style={{ display: "flex", flexDirection: "column" }}>
                      {allItems.map((item) => {
                        const isSelected = activeConversation?.id === item.id;
                        return (
                          <div
                            key={item.key}
                            onClick={() => {
                              if (item.conversation) {
                                setActiveConversation(item.conversation);
                                fetchMessages(item.conversation.id);
                              } else if (item.contact) {
                                handleLaunchContactChat(item.contact);
                              }
                            }}
                            style={{
                              padding: "0.8rem 1rem",
                              borderBottom: "1px solid #e2e8f0",
                              cursor: "pointer",
                              background: isSelected ? "#f0fdfa" : "transparent",
                              borderLeft: isSelected ? "3px solid #0d9488" : "3px solid transparent",
                              transition: "background 0.15s ease",
                            }}
                          >
                            <div style={{ display: "flex", alignItems: "center", gap: "0.7rem" }}>
                              <div
                                style={{
                                  width: "36px",
                                  height: "36px",
                                  borderRadius: "50%",
                                  background: item.isAdmin
                                    ? "#0284c7"
                                    : item.hasHistory
                                      ? "#0d9488"
                                      : "#94a3b8",
                                  color: "#fff",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  fontWeight: 700,
                                  fontSize: "0.82rem",
                                  flexShrink: 0,
                                  overflow: "hidden",
                                }}
                              >
                                {item.isAdmin ? (
                                  <ShieldCheck size={17} />
                                ) : item.contact?.profile_photo_url || item.contact?.photo ? (
                                  <img
                                    src={item.contact?.profile_photo_url || item.contact?.photo || ""}
                                    alt={item.name}
                                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                                  />
                                ) : (
                                  item.name?.charAt(0) || "T"
                                )}
                              </div>

                              <div style={{ flex: 1, minWidth: 0 }}>
                                <div
                                  style={{
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "space-between",
                                    marginBottom: "0.12rem",
                                  }}
                                >
                                  <span
                                    style={{
                                      fontSize: "0.82rem",
                                      fontWeight: 700,
                                      color: "#0f172a",
                                      whiteSpace: "nowrap",
                                      overflow: "hidden",
                                      textOverflow: "ellipsis",
                                    }}
                                  >
                                    {item.name}
                                  </span>
                                  {item.last_message_at && (
                                    <span style={{ fontSize: "0.68rem", color: "#64748b" }}>
                                      {new Date(item.last_message_at).toLocaleDateString("en-GB", {
                                        day: "numeric",
                                        month: "short",
                                      })}
                                    </span>
                                  )}
                                </div>

                                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                                  <p
                                    style={{
                                      fontSize: "0.72rem",
                                      color: "#64748b",
                                      margin: 0,
                                      whiteSpace: "nowrap",
                                      overflow: "hidden",
                                      textOverflow: "ellipsis",
                                      maxWidth: "180px",
                                    }}
                                  >
                                    {item.subtitle}
                                  </p>

                                  {item.unread_count > 0 && (
                                    <span
                                      style={{
                                        background: "#ef4444",
                                        color: "#fff",
                                        fontSize: "0.62rem",
                                        fontWeight: 800,
                                        borderRadius: "10px",
                                        padding: "0.08rem 0.38rem",
                                        minWidth: "16px",
                                        textAlign: "center",
                                      }}
                                    >
                                      {item.unread_count}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })()}
              </div>
            </div>

            {/* Right Column: Active Conversation */}
            <div style={{ display: "flex", flexDirection: "column", background: "#ffffff" }}>
              {!activeConversation ? (
                <div
                  style={{
                    flex: 1,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: "3rem 2rem",
                    textAlign: "center",
                    color: "#64748b",
                  }}
                >
                  <div
                    style={{
                      width: "52px",
                      height: "52px",
                      borderRadius: "50%",
                      background: "#f0fdfa",
                      border: "1px solid #99f6e4",
                      color: "#0d9488",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      marginBottom: "0.85rem",
                    }}
                  >
                    <MessageSquare size={24} />
                  </div>
                  <h3 style={{ fontSize: "1rem", fontWeight: 700, color: "#0f172a", margin: "0 0 0.35rem" }}>
                    Select a Conversation
                  </h3>
                  <p style={{ fontSize: "0.82rem", color: "#64748b", maxWidth: "360px", margin: 0, lineHeight: 1.5 }}>
                    Choose your child&apos;s assigned tutor or administrator to discuss progress, schedule queries, or lesson materials.
                  </p>
                </div>
              ) : (
                <>
                  <div
                    style={{
                      padding: "0.85rem 1.15rem",
                      borderBottom: "1px solid #e2e8f0",
                      background: "#f8fafc",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "0.7rem" }}>
                      <div
                        style={{
                          width: "34px",
                          height: "34px",
                          borderRadius: "50%",
                          background: activeConversation.type === "parent_admin" ? "#0284c7" : "#0d9488",
                          color: "#fff",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontWeight: 700,
                          fontSize: "0.84rem",
                        }}
                      >
                        {activeConversation.type === "parent_admin" ? (
                          <ShieldCheck size={17} />
                        ) : (
                          activeConversation.other_participants?.[0]?.name?.charAt(0) || "T"
                        )}
                      </div>
                      <div>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                          <span style={{ fontSize: "0.86rem", fontWeight: 700, color: "#0f172a" }}>
                            {resolveConversationDisplayName(activeConversation)}
                          </span>
                          <span
                            style={{
                              fontSize: "0.62rem",
                              fontWeight: 700,
                              textTransform: "uppercase",
                              padding: "0.1rem 0.4rem",
                              borderRadius: "4px",
                              background:
                                activeConversation.type === "parent_admin" ? "#f0f9ff" : "#f0fdfa",
                              border:
                                activeConversation.type === "parent_admin"
                                  ? "1px solid #bae6fd"
                                  : "1px solid #99f6e4",
                              color:
                                activeConversation.type === "parent_admin" ? "#0369a1" : "#0f766e",
                            }}
                          >
                            {activeConversation.type === "parent_admin" ? "Admin" : "Tutor"}
                          </span>
                        </div>
                        <span style={{ fontSize: "0.72rem", color: "#64748b" }}>
                          {cleanConversationSubject(activeConversation.subject)}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => fetchMessages(activeConversation.id)}
                      disabled={loadingMessages}
                      style={{
                        padding: "0.32rem 0.62rem",
                        borderRadius: "6px",
                        background: "#ffffff",
                        border: "1px solid #cbd5e1",
                        color: "#475569",
                        fontSize: "0.74rem",
                        fontWeight: 600,
                        cursor: "pointer",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.3rem",
                      }}
                    >
                      <RefreshCw size={12} className={loadingMessages ? "spin" : ""} />
                      Sync
                    </button>
                  </div>

                  {/* Messages Scroll Area */}
                  <div
                    style={{
                      flex: 1,
                      overflowY: "auto",
                      padding: "1.15rem",
                      display: "flex",
                      flexDirection: "column",
                      gap: "0.8rem",
                      maxHeight: "460px",
                      background: "#ffffff",
                    }}
                  >
                    {messages.length === 0 && !loadingMessages ? (
                      <div style={{ textAlign: "center", padding: "3rem", color: "#64748b" }}>
                        <p style={{ fontSize: "0.84rem", margin: 0 }}>
                          No messages yet. Send a message to start the conversation!
                        </p>
                      </div>
                    ) : (
                      messages.map((msg) => {
                        const isOwn = msg.sender?.role === "parent";
                        const canModify = isOwn && !msg.is_deleted;
                        const { resolvedName: resolvedAdminSenderName } = getResolvedAdminEntry();
                        const senderDisplayName = isOwn
                          ? "You"
                          : isSuperAdminPerson(msg.sender) || isGenericAdminSupportLabel(msg.sender?.name)
                            ? resolvedAdminSenderName
                            : msg.sender?.name || "Participant";

                        return (
                          <div
                            key={msg.id}
                            style={{
                              display: "flex",
                              flexDirection: "column",
                              alignSelf: isOwn ? "flex-end" : "flex-start",
                              maxWidth: "75%",
                            }}
                          >
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "0.4rem",
                                fontSize: "0.68rem",
                                color: "#64748b",
                                marginBottom: "0.18rem",
                                alignSelf: isOwn ? "flex-end" : "flex-start",
                              }}
                            >
                              <span style={{ fontWeight: 700, color: isOwn ? "#0d9488" : "#334155" }}>
                                {senderDisplayName}
                              </span>
                              <span>•</span>
                              <span>
                                {msg.created_at_human ||
                                  (msg.created_at
                                    ? new Date(msg.created_at).toLocaleTimeString("en-GB", {
                                      hour: "2-digit",
                                      minute: "2-digit",
                                    })
                                    : "")}
                              </span>
                              {msg.edited_at && <span style={{ fontStyle: "italic" }}>(edited)</span>}
                              {isOwn && !msg.is_deleted && (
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
                            </div>

                            <div
                              style={{
                                padding: "0.65rem 0.9rem",
                                borderRadius: isOwn ? "12px 12px 2px 12px" : "12px 12px 12px 2px",
                                background: msg.is_deleted
                                  ? "#fef2f2"
                                  : isOwn
                                    ? "#0d9488"
                                    : "#f1f5f9",
                                border: msg.is_deleted
                                  ? "1px dashed #fca5a5"
                                  : isOwn
                                    ? "none"
                                    : "1px solid #e2e8f0",
                                color: msg.is_deleted ? "#b91c1c" : isOwn ? "#ffffff" : "#0f172a",
                                fontSize: "0.82rem",
                                lineHeight: 1.45,
                              }}
                            >
                              {msg.is_deleted ? (
                                <span style={{ fontStyle: "italic", fontSize: "0.76rem" }}>
                                  [Message deleted by sender]
                                </span>
                              ) : (
                                <>
                                  {msg.body && (
                                    <div style={{ whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
                                      {msg.body}
                                    </div>
                                  )}

                                  {msg.attachment_url && (
                                    <div style={{ marginTop: msg.body ? "0.45rem" : "0" }}>
                                      <a
                                        href={msg.attachment_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        style={{
                                          display: "inline-flex",
                                          alignItems: "center",
                                          gap: "0.35rem",
                                          padding: "0.3rem 0.6rem",
                                          borderRadius: "6px",
                                          background: isOwn
                                            ? "rgba(255, 255, 255, 0.18)"
                                            : "#ffffff",
                                          border: isOwn ? "none" : "1px solid #cbd5e1",
                                          color: isOwn ? "#ffffff" : "#0f766e",
                                          fontSize: "0.74rem",
                                          textDecoration: "none",
                                        }}
                                      >
                                        <Paperclip size={12} />
                                        <span>{msg.attachment_name || "Attachment"}</span>
                                      </a>
                                    </div>
                                  )}

                                  {msg.reactions &&
                                    Array.isArray(msg.reactions) &&
                                    msg.reactions.length > 0 && (
                                      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.25rem", marginTop: "0.35rem" }}>
                                        {(msg.reactions as (ChatReaction | string)[]).map((r, rIdx: number) => (
                                          <span
                                            key={rIdx}
                                            onClick={() => handleToggleReaction(msg.id, typeof r === "string" ? r : r.emoji)}
                                            style={{
                                              fontSize: "0.7rem",
                                              background: isOwn
                                                ? "rgba(255,255,255,0.2)"
                                                : "#ffffff",
                                              border: isOwn ? "none" : "1px solid #cbd5e1",
                                              padding: "0.1rem 0.35rem",
                                              borderRadius: "10px",
                                              cursor: "pointer",
                                            }}
                                          >
                                            {typeof r === "string" ? r : r.emoji}
                                          </span>
                                        ))}
                                      </div>
                                    )}
                                </>
                              )}
                            </div>

                            {canModify && (
                              <div
                                style={{
                                  display: "flex",
                                  gap: "0.35rem",
                                  marginTop: "0.18rem",
                                  alignSelf: isOwn ? "flex-end" : "flex-start",
                                  fontSize: "0.68rem",
                                }}
                              >
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingMessageId(msg.id);
                                    setEditingMessageText(msg.body || "");
                                    setIsEditingMessage(true);
                                  }}
                                  style={{ background: "none", border: "none", color: "#64748b", cursor: "pointer", padding: "0.1rem 0.25rem" }}
                                >
                                  Edit
                                </button>
                                <span style={{ color: "#cbd5e1" }}>•</span>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteMessage(msg.id)}
                                  style={{ background: "none", border: "none", color: "#dc2626", cursor: "pointer", padding: "0.1rem 0.25rem" }}
                                >
                                  Delete
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>

                  {/* Message Composer */}
                  <form
                    onSubmit={isEditingMessage ? handleEditMessage : handleSendMessage}
                    style={{
                      padding: "0.8rem 1rem",
                      borderTop: "1px solid #e2e8f0",
                      background: "#f8fafc",
                      display: "flex",
                      flexDirection: "column",
                      gap: "0.45rem",
                    }}
                  >
                    {isEditingMessage && (
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: "0.72rem", color: "#0284c7" }}>
                        <span>Editing message...</span>
                        <button
                          type="button"
                          onClick={() => {
                            setIsEditingMessage(false);
                            setEditingMessageId(null);
                            setEditingMessageText("");
                          }}
                          style={{ background: "none", border: "none", color: "#64748b", cursor: "pointer" }}
                        >
                          Cancel
                        </button>
                      </div>
                    )}

                    {messageFile && !isEditingMessage && (
                      <div
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "0.4rem",
                          background: "#f0fdfa",
                          border: "1px solid #99f6e4",
                          borderRadius: "6px",
                          padding: "0.2rem 0.5rem",
                          fontSize: "0.72rem",
                          color: "#0f766e",
                          width: "fit-content",
                        }}
                      >
                        <Paperclip size={13} />
                        <span>{messageFile.name}</span>
                        <button
                          type="button"
                          onClick={() => setMessageFile(null)}
                          style={{ background: "none", border: "none", color: "#64748b", cursor: "pointer", display: "flex" }}
                        >
                          <X size={12} />
                        </button>
                      </div>
                    )}

                    {/* Typing Indicator */}
                    {typingUsers.length > 0 && (
                      <div style={{ fontSize: "0.72rem", color: "#0d9488", fontStyle: "italic", display: "flex", alignItems: "center", gap: "0.35rem" }}>
                        <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#20b2a4", display: "inline-block", animation: "pulse 1s infinite" }} />
                        <span>{typingUsers.map((u) => u.name).join(", ")} {typingUsers.length === 1 ? "is" : "are"} typing…</span>
                      </div>
                    )}

                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                      <input
                        type="text"
                        placeholder="Type a message to tutor or admin..."
                        value={isEditingMessage ? editingMessageText : messageBody}
                        onChange={(e) => {
                          if (isEditingMessage) {
                            setEditingMessageText(e.target.value);
                          } else {
                            setMessageBody(e.target.value);
                            if (e.target.value.trim()) sendTyping();
                          }
                        }}
                        style={{
                          flex: 1,
                          padding: "0.52rem 0.8rem",
                          borderRadius: "8px",
                          border: "1px solid #cbd5e1",
                          background: "#ffffff",
                          color: "#0f172a",
                          fontSize: "0.82rem",
                          outline: "none",
                        }}
                      />

                      {!isEditingMessage && (
                        <label
                          style={{
                            padding: "0.48rem 0.62rem",
                            borderRadius: "8px",
                            border: "1px solid #cbd5e1",
                            background: "#ffffff",
                            color: "#475569",
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                          title="Attach file"
                        >
                          <Paperclip size={15} />
                          <input
                            type="file"
                            style={{ display: "none" }}
                            onChange={(e) => {
                              if (e.target.files && e.target.files[0]) setMessageFile(e.target.files[0]);
                            }}
                          />
                        </label>
                      )}

                      <button
                        type="submit"
                        disabled={
                          !isEditingMessage && !messageBody.trim() && !messageFile
                        }
                        style={{
                          padding: "0.52rem 0.95rem",
                          borderRadius: "8px",
                          border: "none",
                          background:
                            !isEditingMessage && !messageBody.trim() && !messageFile
                              ? "#cbd5e1"
                              : "#0d9488",
                          color: "#ffffff",
                          fontSize: "0.8rem",
                          fontWeight: 700,
                          cursor:
                            !isEditingMessage && !messageBody.trim() && !messageFile
                              ? "not-allowed"
                              : "pointer",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "0.35rem",
                        }}
                      >
                        <Send size={13} />
                        {isEditingMessage ? "Save" : "Send"}
                      </button>
                    </div>
                  </form>
                </>
              )}
            </div>
          </div>
        )}

        {/* ── New Message / Contact Picker Modal ── */}
        {showNewConvModal && (
          <div
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(15, 23, 42, 0.5)",
              backdropFilter: "blur(3px)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 1000,
              padding: "1rem",
            }}
            onClick={() => setShowNewConvModal(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                background: "#ffffff",
                border: "1px solid #e2e8f0",
                borderRadius: "14px",
                width: "100%",
                maxWidth: "460px",
                padding: "1.4rem",
                display: "flex",
                flexDirection: "column",
                gap: "0.9rem",
                boxShadow: "0 20px 45px -12px rgba(15, 23, 42, 0.22)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div>
                  <h3 style={{ fontSize: "1.02rem", fontWeight: 800, color: "#0f172a", margin: 0 }}>
                    Start New Conversation
                  </h3>
                  <p style={{ fontSize: "0.76rem", color: "#64748b", margin: "0.18rem 0 0" }}>
                    Select your child&apos;s tutor or administrator to message.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowNewConvModal(false)}
                  style={{
                    background: "#f8fafc",
                    border: "1px solid #e2e8f0",
                    borderRadius: "8px",
                    padding: "0.3rem",
                    color: "#64748b",
                    cursor: "pointer",
                    display: "flex",
                  }}
                >
                  <X size={16} />
                </button>
              </div>

              <input
                type="text"
                placeholder="Search contact by name..."
                value={contactModalSearch}
                onChange={(e) => setContactModalSearch(e.target.value)}
                style={{
                  width: "100%",
                  padding: "0.5rem 0.78rem",
                  borderRadius: "8px",
                  border: "1px solid #cbd5e1",
                  background: "#ffffff",
                  color: "#0f172a",
                  fontSize: "0.8rem",
                  outline: "none",
                  boxSizing: "border-box",
                }}
              />

              <div style={{ display: "flex", flexDirection: "column", gap: "0.45rem", maxHeight: "300px", overflowY: "auto" }}>
                {(() => {
                  const { adminContact } = getResolvedAdminEntry();

                  const allContacts = [
                    adminContact,
                    ...chatContacts.filter((c) => !isAnyAdminParticipant(c)),
                  ].filter((c) =>
                    contactModalSearch
                      ? c.name.toLowerCase().includes(contactModalSearch.toLowerCase())
                      : true
                  );

                  return allContacts.map((contact) => {
                    const isAdmin = isAnyAdminParticipant(contact) || contact.user_id === "admin";
                    const isLaunching = launchingChatId === contact.user_id;

                    return (
                      <div
                        key={contact.user_id}
                        onClick={() => !isLaunching && handleLaunchContactChat(contact)}
                        style={{
                          padding: "0.68rem 0.85rem",
                          borderRadius: "8px",
                          border: "1px solid #e2e8f0",
                          background: "#f8fafc",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          cursor: isLaunching ? "wait" : "pointer",
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
                          <div
                            style={{
                              width: "34px",
                              height: "34px",
                              borderRadius: "50%",
                              background: isAdmin ? "#0284c7" : "#0d9488",
                              color: "#fff",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              fontWeight: 700,
                              fontSize: "0.8rem",
                            }}
                          >
                            {isAdmin ? <ShieldCheck size={17} /> : contact.name?.charAt(0) || "T"}
                          </div>
                          <div>
                            <div style={{ fontSize: "0.82rem", fontWeight: 700, color: "#0f172a" }}>
                              {contact.name}
                            </div>
                            <div style={{ fontSize: "0.72rem", color: "#64748b" }}>
                              {isAdmin ? "Administrator" : contact.subject || "Assigned Tutor"}
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          disabled={isLaunching}
                          style={{
                            padding: "0.32rem 0.68rem",
                            borderRadius: "6px",
                            background: "#0d9488",
                            color: "#ffffff",
                            border: "none",
                            fontSize: "0.72rem",
                            fontWeight: 700,
                            cursor: isLaunching ? "wait" : "pointer",
                          }}
                        >
                          {isLaunching ? "Opening..." : "Chat"}
                        </button>
                      </div>
                    );
                  });
                })()}
              </div>
            </div>
          </div>
        )}

        {/* ── Toast Notification ── */}
        {toastMessage && (
          <div
            style={{
              position: "fixed",
              bottom: "1.75rem",
              right: "1.75rem",
              background: "#ffffff",
              color: "#0f172a",
              border: "1px solid #99f6e4",
              borderLeft: "4px solid #0d9488",
              borderRadius: "10px",
              padding: "0.72rem 1.15rem",
              fontSize: "0.82rem",
              fontWeight: 600,
              boxShadow: "0 10px 25px rgba(15, 23, 42, 0.14)",
              zIndex: 9999,
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
            }}
          >
            <CheckCircle2 size={16} color="#0d9488" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* ── Update Child Credentials Modal (PATCH /api/parent/children/{studentId}/credentials) ── */}
        {credModalChild && (
          <div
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
            onClick={() => !savingCredentials && setCredModalChild(null)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                background: "#ffffff",
                border: "1px solid #e2e8f0",
                borderRadius: "14px",
                width: "100%",
                maxWidth: "460px",
                padding: "1.5rem",
                boxShadow: "0 20px 45px -12px rgba(15, 23, 42, 0.22)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  justifyContent: "space-between",
                  gap: "1rem",
                  marginBottom: "1rem",
                  paddingBottom: "0.85rem",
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
                      marginBottom: "0.2rem",
                    }}
                  >
                    <KeyRound size={14} />
                    <span>Child Account Access</span>
                  </div>
                  <h3 style={{ fontSize: "1.1rem", fontWeight: 800, color: "#0f172a", margin: 0 }}>
                    Update Credentials for {credModalChild.student_name}
                  </h3>
                  <p style={{ fontSize: "0.8rem", color: "#64748b", margin: "0.2rem 0 0" }}>
                    Reset your child&apos;s student portal password using their assigned username below.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={savingCredentials}
                  onClick={() => setCredModalChild(null)}
                  style={{
                    background: "#f8fafc",
                    border: "1px solid #e2e8f0",
                    borderRadius: "8px",
                    padding: "0.3rem",
                    color: "#64748b",
                    cursor: "pointer",
                    display: "flex",
                  }}
                >
                  <X size={16} />
                </button>
              </div>

              {credError && (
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
                  <AlertCircle size={15} />
                  <span>{credError}</span>
                </div>
              )}

              <form onSubmit={handleUpdateChildCredentials} style={{ display: "flex", flexDirection: "column", gap: "0.9rem" }}>
                <div>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.35rem" }}>
                    <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "#334155", margin: 0 }}>
                      Student Username
                    </label>
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.25rem",
                        fontSize: "0.7rem",
                        fontWeight: 600,
                        color: "#64748b",
                        background: "#f1f5f9",
                        padding: "0.12rem 0.45rem",
                        borderRadius: "4px",
                      }}
                    >
                      <Lock size={11} />
                      Read-only
                    </span>
                  </div>
                  <input
                    type="text"
                    readOnly
                    value={credModalChild.username || credUsername || "Not yet assigned"}
                    style={{
                      width: "100%",
                      padding: "0.58rem 0.8rem",
                      borderRadius: "8px",
                      border: "1px solid #e2e8f0",
                      background: "#f8fafc",
                      color: credModalChild.username || credUsername ? "#334155" : "#94a3b8",
                      fontSize: "0.85rem",
                      fontWeight: 600,
                      cursor: "not-allowed",
                      outline: "none",
                      boxSizing: "border-box",
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#334155", marginBottom: "0.35rem" }}>
                    New Password *
                  </label>
                  <div style={{ position: "relative" }}>
                    <input
                      type={showCredPassword ? "text" : "password"}
                      required
                      value={credPassword}
                      onChange={(e) => setCredPassword(e.target.value)}
                      placeholder="Enter new password (min 6 characters)"
                      style={{
                        width: "100%",
                        padding: "0.58rem 2.4rem 0.58rem 0.8rem",
                        borderRadius: "8px",
                        border: "1px solid #cbd5e1",
                        background: "#ffffff",
                        color: "#0f172a",
                        fontSize: "0.85rem",
                        outline: "none",
                        boxSizing: "border-box",
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowCredPassword((p) => !p)}
                      style={{
                        position: "absolute",
                        right: "0.65rem",
                        top: "50%",
                        transform: "translateY(-50%)",
                        background: "none",
                        border: "none",
                        color: "#64748b",
                        cursor: "pointer",
                        display: "flex",
                      }}
                    >
                      {showCredPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#334155", marginBottom: "0.35rem" }}>
                    Confirm New Password
                  </label>
                  <input
                    type={showCredPassword ? "text" : "password"}
                    value={credPasswordConfirm}
                    onChange={(e) => setCredPasswordConfirm(e.target.value)}
                    placeholder="Re-enter new password"
                    style={{
                      width: "100%",
                      padding: "0.58rem 0.8rem",
                      borderRadius: "8px",
                      border: "1px solid #cbd5e1",
                      background: "#ffffff",
                      color: "#0f172a",
                      fontSize: "0.85rem",
                      outline: "none",
                      boxSizing: "border-box",
                    }}
                  />
                </div>

                <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.6rem", marginTop: "0.35rem" }}>
                  <button
                    type="button"
                    disabled={savingCredentials}
                    onClick={() => setCredModalChild(null)}
                    style={{
                      padding: "0.52rem 1rem",
                      borderRadius: "8px",
                      border: "1px solid #cbd5e1",
                      background: "#ffffff",
                      color: "#475569",
                      fontSize: "0.82rem",
                      fontWeight: 600,
                      cursor: savingCredentials ? "not-allowed" : "pointer",
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingCredentials}
                    style={{
                      padding: "0.52rem 1.15rem",
                      borderRadius: "8px",
                      border: "none",
                      background: "#0d9488",
                      color: "#ffffff",
                      fontSize: "0.82rem",
                      fontWeight: 700,
                      cursor: savingCredentials ? "wait" : "pointer",
                      opacity: savingCredentials ? 0.75 : 1,
                    }}
                  >
                    {savingCredentials ? "Saving..." : "Save Credentials"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ── Enroll New Child Modal (POST /api/parent/children) ── */}
        {isEnrollChildOpen && (
          <EnrollChildModal
            onClose={() => setIsEnrollChildOpen(false)}
            getBackendApiUrl={getBackendApiUrl}
            getAuthHeaders={getAuthHeaders}
            onEnrolled={handleChildEnrolled}
          />
        )}

        {/* ── Request Session Change Modal (POST /api/student/sessions/{sessionId}/request-change) ── */}
        {changeRequestModalSession && (
          <div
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
            onClick={() => !isSubmittingChangeRequest && setChangeRequestModalSession(null)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                background: "#ffffff",
                border: "1px solid #e2e8f0",
                borderRadius: "14px",
                width: "100%",
                maxWidth: "480px",
                padding: "1.5rem",
                boxShadow: "0 20px 45px -12px rgba(15, 23, 42, 0.22)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  justifyContent: "space-between",
                  gap: "1rem",
                  marginBottom: "1rem",
                  paddingBottom: "0.85rem",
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
                      marginBottom: "0.2rem",
                    }}
                  >
                    <CalendarClock size={14} />
                    <span>Lesson Change Request</span>
                  </div>
                  <h3 style={{ fontSize: "1.08rem", fontWeight: 800, color: "#0f172a", margin: 0 }}>
                    {changeRequestModalSession.subject}
                  </h3>
                  <p style={{ fontSize: "0.78rem", color: "#64748b", margin: "0.2rem 0 0" }}>
                    Current slot: {formatDisplayDate(changeRequestModalSession.date)} &bull;{" "}
                    {formatShortTime(changeRequestModalSession.start_time)} -{" "}
                    {formatShortTime(changeRequestModalSession.end_time)}
                    {changeRequestModalSession.student_name
                      ? ` • ${changeRequestModalSession.student_name}`
                      : ""}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={isSubmittingChangeRequest}
                  onClick={() => setChangeRequestModalSession(null)}
                  style={{
                    background: "#f8fafc",
                    border: "1px solid #e2e8f0",
                    borderRadius: "8px",
                    padding: "0.3rem",
                    color: "#64748b",
                    cursor: "pointer",
                    display: "flex",
                  }}
                >
                  <X size={16} />
                </button>
              </div>

              {changeRequestError && (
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
                  <span>{changeRequestError}</span>
                </div>
              )}

              <form onSubmit={handleSubmitChangeRequest} style={{ display: "flex", flexDirection: "column", gap: "0.95rem" }}>
                <div>
                  <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#334155", marginBottom: "0.35rem" }}>
                    Request Type
                  </label>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem" }}>
                    {(
                      [
                        { value: "reschedule", label: "Reschedule Lesson" },
                        { value: "cancellation", label: "Cancel Lesson" },
                      ] as const
                    ).map((opt) => {
                      const active = changeRequestForm.request_type === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() =>
                            setChangeRequestForm((p) => ({ ...p, request_type: opt.value }))
                          }
                          style={{
                            padding: "0.52rem 0.75rem",
                            borderRadius: "8px",
                            border: active
                              ? opt.value === "cancellation"
                                ? "1px solid #dc2626"
                                : "1px solid #0d9488"
                              : "1px solid #cbd5e1",
                            background: active
                              ? opt.value === "cancellation"
                                ? "#fef2f2"
                                : "#f0fdfa"
                              : "#ffffff",
                            color: active
                              ? opt.value === "cancellation"
                                ? "#b91c1c"
                                : "#0f766e"
                              : "#475569",
                            fontSize: "0.8rem",
                            fontWeight: 700,
                            cursor: "pointer",
                          }}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {changeRequestForm.request_type === "reschedule" && (
                  <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr 1fr", gap: "0.6rem" }}>
                    <div>
                      <label style={{ display: "block", fontSize: "0.74rem", fontWeight: 700, color: "#334155", marginBottom: "0.3rem" }}>
                        Proposed Date *
                      </label>
                      <input
                        type="date"
                        required
                        value={changeRequestForm.proposed_date}
                        onChange={(e) =>
                          setChangeRequestForm((p) => ({ ...p, proposed_date: e.target.value }))
                        }
                        style={{
                          width: "100%",
                          padding: "0.52rem 0.6rem",
                          borderRadius: "8px",
                          border: "1px solid #cbd5e1",
                          background: "#ffffff",
                          color: "#0f172a",
                          fontSize: "0.82rem",
                          outline: "none",
                          boxSizing: "border-box",
                        }}
                      />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "0.74rem", fontWeight: 700, color: "#334155", marginBottom: "0.3rem" }}>
                        Start Time *
                      </label>
                      <input
                        type="time"
                        required
                        value={changeRequestForm.proposed_start_time}
                        onChange={(e) =>
                          setChangeRequestForm((p) => ({ ...p, proposed_start_time: e.target.value }))
                        }
                        style={{
                          width: "100%",
                          padding: "0.52rem 0.6rem",
                          borderRadius: "8px",
                          border: "1px solid #cbd5e1",
                          background: "#ffffff",
                          color: "#0f172a",
                          fontSize: "0.82rem",
                          outline: "none",
                          boxSizing: "border-box",
                        }}
                      />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "0.74rem", fontWeight: 700, color: "#334155", marginBottom: "0.3rem" }}>
                        End Time
                      </label>
                      <input
                        type="time"
                        value={changeRequestForm.proposed_end_time}
                        onChange={(e) =>
                          setChangeRequestForm((p) => ({ ...p, proposed_end_time: e.target.value }))
                        }
                        style={{
                          width: "100%",
                          padding: "0.52rem 0.6rem",
                          borderRadius: "8px",
                          border: "1px solid #cbd5e1",
                          background: "#ffffff",
                          color: "#0f172a",
                          fontSize: "0.82rem",
                          outline: "none",
                          boxSizing: "border-box",
                        }}
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#334155", marginBottom: "0.35rem" }}>
                    Reason *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={changeRequestForm.reason}
                    onChange={(e) =>
                      setChangeRequestForm((p) => ({ ...p, reason: e.target.value }))
                    }
                    placeholder="e.g. Family travel on Saturday"
                    style={{
                      width: "100%",
                      padding: "0.58rem 0.8rem",
                      borderRadius: "8px",
                      border: "1px solid #cbd5e1",
                      background: "#ffffff",
                      color: "#0f172a",
                      fontSize: "0.84rem",
                      fontFamily: "inherit",
                      resize: "vertical",
                      outline: "none",
                      boxSizing: "border-box",
                    }}
                  />
                </div>

                <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.6rem", marginTop: "0.25rem" }}>
                  <button
                    type="button"
                    disabled={isSubmittingChangeRequest}
                    onClick={() => setChangeRequestModalSession(null)}
                    style={{
                      padding: "0.52rem 1rem",
                      borderRadius: "8px",
                      border: "1px solid #cbd5e1",
                      background: "#ffffff",
                      color: "#475569",
                      fontSize: "0.82rem",
                      fontWeight: 600,
                      cursor: isSubmittingChangeRequest ? "not-allowed" : "pointer",
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmittingChangeRequest}
                    style={{
                      padding: "0.52rem 1.15rem",
                      borderRadius: "8px",
                      border: "none",
                      background:
                        changeRequestForm.request_type === "cancellation" ? "#dc2626" : "#0d9488",
                      color: "#ffffff",
                      fontSize: "0.82rem",
                      fontWeight: 700,
                      cursor: isSubmittingChangeRequest ? "wait" : "pointer",
                      opacity: isSubmittingChangeRequest ? 0.75 : 1,
                    }}
                  >
                    {isSubmittingChangeRequest
                      ? "Submitting..."
                      : changeRequestForm.request_type === "cancellation"
                        ? "Submit Cancellation"
                        : "Submit Reschedule"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
