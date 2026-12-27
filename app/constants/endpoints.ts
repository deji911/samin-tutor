// Centralized API endpoint paths for Samin Tutors

export const API_ENDPOINTS = {
  AUTH: {
    USER: "/api/user",
    LOGIN: "/api/login",
    AUTH_LOGIN: "/api/auth/login",
    LOGOUT: "/api/logout",
    CHANGE_PASSWORD: "/api/change-password",
    FORGOT_PASSWORD: "/api/forgot-password",
    RESET_PASSWORD: "/api/reset-password",
    STUDENTS_REGISTER: "/api/students/register",
    TUTORS_REGISTER: "/api/tutors/register",
    PARENTS_REGISTER: "/api/parents/register",
  },

  PUBLIC: {
    TUTORS: "/api/public/tutors",
    TUTORS_SEARCH: "/api/public/tutors/search",
    TUTOR_BY_ID: (id: number | string) => `/api/public/tutors/${id}`,
  },

  NOTIFICATIONS: {
    LIST: "/api/notifications",
    UNREAD_COUNT: "/api/notifications/unread-count",
    MARK_READ: (id: number | string) => `/api/notifications/${id}/read`,
    MARK_UNREAD: (id: number | string) => `/api/notifications/${id}/unread`,
    MARK_ALL_READ: "/api/notifications/mark-all-read",
    BY_ID: (id: number | string) => `/api/notifications/${id}`,
  },

  CHAT: {
    CONVERSATIONS: "/api/chat/conversations",
    MESSAGES: (conversationId: number | string) =>
      `/api/chat/conversations/${conversationId}/messages`,
    MESSAGE_BY_ID: (conversationId: number | string, messageId: number | string) =>
      `/api/chat/conversations/${conversationId}/messages/${messageId}`,
    MESSAGE_REACT: (conversationId: number | string, messageId: number | string) =>
      `/api/chat/conversations/${conversationId}/messages/${messageId}/react`,
    MARK_READ: (conversationId: number | string) =>
      `/api/chat/conversations/${conversationId}/read`,
    TYPING: (conversationId: number | string) =>
      `/api/chat/conversations/${conversationId}/typing`,
    UNREAD_COUNT: "/api/chat/unread-count",
    BROADCASTING_AUTH: "/api/broadcasting/auth",
  },

  SESSIONS: {
    JOIN: (sessionId: number | string) => `/api/sessions/${sessionId}/join`,
    LEAVE: (sessionId: number | string) => `/api/sessions/${sessionId}/leave`,
  },

  ASSIGNMENTS: {
    LIST: "/api/assignments",
    SUBMIT: (assignmentId: number | string) => `/api/assignments/${assignmentId}/submit`,
    GRADE: (assignmentId: number | string) => `/api/assignments/${assignmentId}/grade`,
  },

  PARENT: {
    DASHBOARD: "/api/parent/dashboard",
    CHILDREN: "/api/parent/children",
    CHILD_REPORTS: (studentId: number | string) =>
      `/api/parent/children/${studentId}/reports`,
    MONTHLY_REPORTS: "/api/parent/monthly-reports",
    CHILD_MONTHLY_REPORTS: (studentId: number | string) =>
      `/api/parent/children/${studentId}/monthly-reports`,
    CHILD_MONTHLY_REPORT_BY_ID: (studentId: number | string, reportId: number | string) =>
      `/api/parent/children/${studentId}/monthly-reports/${reportId}`,
    CHILD_ASSIGNMENTS: (studentId: number | string) =>
      `/api/parent/children/${studentId}/assignments`,
    CHILD_ATTENDANCE: (studentId: number | string) =>
      `/api/parent/children/${studentId}/attendance`,
    CHILD_CREDENTIALS: (studentId: number | string) =>
      `/api/parent/children/${studentId}/credentials`,
    CHAT_CONTACTS: "/api/parent/chat-contacts",
  },

  STUDENT: {
    DASHBOARD: "/api/student/dashboard",
    TIMETABLE: "/api/student/timetable",
    TUTORS: "/api/student/tutors",
    SESSIONS: "/api/student/sessions",
    SESSION_REQUEST_CHANGE: (sessionId: number | string) =>
      `/api/student/sessions/${sessionId}/request-change`,
    CHANGE_REQUESTS: "/api/student/change-requests",
    REPORTS: "/api/student/reports",
    PROGRESS: "/api/student/progress",
    CHAT_CONTACTS: "/api/student/chat-contacts",
  },

  TUTOR: {
    DASHBOARD: "/api/tutor/dashboard",
    SCHEDULE: "/api/tutor/schedule",
    STUDENTS: "/api/tutor/students",
    SESSIONS: "/api/tutor/sessions",
    SESSION_BY_ID: (sessionId: number | string) => `/api/tutor/sessions/${sessionId}`,
    SESSION_REPORT: (sessionId: number | string) =>
      `/api/tutor/sessions/${sessionId}/report`,
    SESSION_REQUEST_CHANGE: (sessionId: number | string) =>
      `/api/tutor/sessions/${sessionId}/request-change`,
    STUDENT_REPORTS: (studentId: number | string) =>
      `/api/tutor/students/${studentId}/reports`,
    STUDENT_MONTHLY_REPORTS: (studentId: number | string) =>
      `/api/tutor/students/${studentId}/monthly-reports`,
    MONTHLY_REPORTS: "/api/tutor/monthly-reports",
    MONTHLY_REPORT_BY_ID: (reportId: number | string) =>
      `/api/tutor/monthly-reports/${reportId}`,
    CHANGE_REQUESTS: "/api/tutor/change-requests",
    PAYOUTS: "/api/tutor/payouts",
    PROFILE_PHOTO: "/api/tutor/profile-photo",
    CHAT_CONTACTS: "/api/tutor/chat-contacts",
  },

  ADMIN: {
    TUTORS: "/api/admin/tutors",
    TUTORS_STATS: "/api/admin/tutors/stats",
    TUTORS_ENROLL: "/api/admin/tutors/enroll",
    TUTOR_BY_ID: (tutorId: number | string) => `/api/admin/tutors/${tutorId}`,
    TUTOR_ONBOARD: (tutorId: number | string) => `/api/admin/tutors/${tutorId}/onboard`,
    TUTOR_STATUS: (tutorId: number | string) => `/api/admin/tutors/${tutorId}/status`,
    TUTOR_VERIFY_PUBLIC: (tutorId: number | string) =>
      `/api/admin/tutors/${tutorId}/verify-public`,
    TUTOR_PAYOUTS: (tutorId: number | string) => `/api/admin/tutors/${tutorId}/payouts`,
    TUTOR_RATE: (tutorId: number | string) => `/api/admin/tutors/${tutorId}/rate`,
    STUDENTS: "/api/admin/students",
    STUDENTS_STATS: "/api/admin/students/stats",
    STUDENTS_LINK_PARENT: "/api/admin/students/link-parent",
    STUDENT_BY_ID: (studentId: number | string) => `/api/admin/students/${studentId}`,
    STUDENT_STATUS: (studentId: number | string) =>
      `/api/admin/students/${studentId}/status`,
    STUDENT_MATCH_TUTORS: (studentId: number | string) =>
      `/api/admin/students/${studentId}/match-tutors`,
    STUDENT_TIMETABLE: (studentId: number | string) =>
      `/api/admin/students/${studentId}/timetable`,
    STUDENT_SESSIONS: (studentId: number | string) =>
      `/api/admin/students/${studentId}/sessions`,
    STUDENT_GENERATE_SESSIONS: (studentId: number | string) =>
      `/api/admin/students/${studentId}/generate-sessions`,
    STUDENT_ASSIGNMENTS: (studentId: number | string) =>
      `/api/admin/students/${studentId}/assignments`,
    STUDENT_ACTIVITY: (studentId: number | string) =>
      `/api/admin/students/${studentId}/activity`,
    STUDENT_REPORTS: (studentId: number | string) =>
      `/api/admin/students/${studentId}/reports`,
    STUDENT_ONBOARD_GUARDIAN: (studentId: number | string) =>
      `/api/admin/students/${studentId}/onboard-guardian`,
    TIMETABLE_SLOT: (slotId: number | string) => `/api/admin/timetable/${slotId}`,
    SESSION_BY_ID: (sessionId: number | string) => `/api/admin/sessions/${sessionId}`,
    REPORTS: "/api/admin/reports",
    MONTHLY_REPORTS: "/api/admin/monthly-reports",
    STUDENT_MONTHLY_REPORTS: (studentId: number | string) =>
      `/api/admin/students/${studentId}/monthly-reports`,
    MONTHLY_REPORT_BY_ID: (reportId: number | string) =>
      `/api/admin/monthly-reports/${reportId}`,
    MONTHLY_REPORT_PUBLISH: (reportId: number | string) =>
      `/api/admin/monthly-reports/${reportId}/publish`,
    MONTHLY_REPORT_UNPUBLISH: (reportId: number | string) =>
      `/api/admin/monthly-reports/${reportId}/unpublish`,
    CHANGE_REQUESTS: "/api/admin/change-requests",
    CHANGE_REQUEST_BY_ID: (id: number | string) => `/api/admin/change-requests/${id}`,
    CHAT_CONVERSATIONS: "/api/admin/chat/conversations",
    CHAT_CONVERSATION_BY_ID: (convId: number | string) =>
      `/api/admin/chat/conversations/${convId}`,
    CHAT_CONTACTS: "/api/admin/chat/contacts",
    CHAT_BROADCAST: "/api/admin/chat/broadcast",
    DATA_WIPE: "/api/admin/data-wipe",
    DATA_WIPE_REQUEST_CODE: "/api/admin/data-wipe/request-code",
  },
} as const;
