"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  GraduationCap,
  CheckCircle2,
  Star,
  Users,
  Award,
  Video,
  ChevronDown,
  X,
  Menu,
  TrendingUp,
  Mail,
  Phone,
  MapPin,
  ChevronLeft,
  ChevronRight,
  Send,
  BookOpen,
  Layers,
  Search,
  Lightbulb,
  ShieldCheck,
  Lock,
  LogOut,
  UserPlus,
  Eye,
  EyeOff,
  Sparkles,
  AlertCircle,
  Plus,
  Copy,
  Check,
} from "lucide-react";
import { QUALIFICATIONS_LIST } from "./constants/qualifications";
import { API_ENDPOINTS } from "./constants/endpoints";

// ─── Data ──────────────────────────────────────────────────────────────────

const heroSlides = [
  {
    img: "/images/samin-website.jpg",
    alt: "Samin Home Tutors live online learning",
    title: "Taking the lead for education quality",
    sub: "Educating the mind without educating the heart is no education at all.",
  },
  {
    img: "/images/samin-website1.jpg",
    alt: "Interactive 1-on-1 online tutoring session",
    title: "Empowering students to reach their full potential",
    sub: "World-class 1-on-1 live online tutoring for GCSE, A-Level, and beyond.",
  },
  {
    img: "/images/samin-website2.jpg",
    alt: "Dedicated online tutors and student support",
    title: "Access your lessons anytime, anywhere",
    sub: "Expert tutors matched to your child's needs — Canada, USA & UK.",
  },
  {
    img: "/images/samin-website3.jpg",
    alt: "Student thriving with online tuition",
    title: "Personalised 1-on-1 learning built around your child",
    sub: "Warm, supportive live online classes designed to boost confidence and grades.",
  },
  {
    img: "/images/hero-graduation.jpg",
    alt: "Graduation ceremony",
    title: "Helping students achieve top exam results",
    sub: "From school readiness to university admissions — guiding every milestone.",
  },
];

const courses = [
  {
    img: "/images/hero-student.jpg",
    title: "GCSE Mathematics & Science Mastery",
    desc: "Intensive 1-on-1 sessions with subject specialists covering all GCSE exam boards — AQA, Edexcel, OCR.",
    price: "£40",
    rating: 4.9,
    votes: 128,
  },
  {
    img: "/images/hero-lecture.jpg",
    title: "A-Level Physics & Maths Specialist",
    desc: "Advanced tutoring for A-Level students targeting A/A* grades, including Mechanics and Further Maths.",
    price: "£48",
    rating: 4.8,
    votes: 94,
  },
  {
    img: "/images/tutor-1.jpg",
    title: "11+ & Grammar School Preparation",
    desc: "Comprehensive preparation for 11+ exams, covering verbal reasoning, non-verbal reasoning, English and Maths.",
    price: "£36",
    rating: 5.0,
    votes: 76,
  },
  {
    img: "/images/tutor-2.jpg",
    title: "Primary School Fundamentals",
    desc: "Building strong foundations in Literacy and Numeracy for Reception through Year 6 students.",
    price: "£32",
    rating: 4.9,
    votes: 112,
  },
  {
    img: "/images/tutor-3.jpg",
    title: "Canadian Curriculum Support",
    desc: "Ontario & BC curriculum aligned tutoring for all grades, including IB and AP programmes.",
    price: "CAD 55",
    rating: 4.8,
    votes: 63,
  },
  {
    img: "/images/hero-graduation.jpg",
    title: "University Admissions & Interview Prep",
    desc: "Oxbridge, Ivy League and medical school admissions coaching, personal statement writing and interview prep.",
    price: "£65",
    rating: 5.0,
    votes: 45,
  },
];

export type PublicTutor = {
  id: number | string;
  name: string;
  headline?: string | null;
  qualification?: string | null;
  subjects?: string[];
  levels?: string[];
  years_of_experience?: string | null;
  bio?: string | null;
  hourly_rate?: number | string | null;
  profile_photo_url?: string | null;
  is_photo_verified?: boolean;
  role?: string;
  img?: string;
  isNew?: boolean;
};

const initialInstructors: PublicTutor[] = [];

type PendingApplicant = {
  id: string;
  name: string;
  email: string;
  phone: string;
  degree: string;
  curriculum: string;
  subjects: string[];
  levels: string[];
  rate: string;
  img: string;
  dbsVerified: boolean;
  appliedAt: string;
  notes: string;
};

const initialApplicants: PendingApplicant[] = [];

const stats = [
  { icon: "📚", number: "47+", label: "Free Resources" },
  { icon: "👩‍🏫", number: "105", label: "Expert Tutors" },
  { icon: "💡", number: "5k+", label: "Students Helped" },
  { icon: "😊", number: "98%", label: "Satisfaction Rate" },
  { icon: "🏆", number: "21", label: "Awards Won" },
];


const testimonials = [
  {
    text: "My daughter's GCSE Maths went from a Grade 4 to a Grade 8 in just 6 months. The tutor was patient, thorough, and really understood how she learns.",
    name: "Sarah Mitchell",
    role: "Parent, UK",
    img: "/images/tutor-1.jpg",
    stars: 5,
  },
  {
    text: "Samin Home Tutors changed everything. My son now loves Physics. His tutor makes it feel easy and his confidence has sky-rocketed.",
    name: "James Okafor",
    role: "Parent, Canada",
    img: "/images/tutor-2.jpg",
    stars: 5,
  },
  {
    text: "Excellent service from start to finish. The tutor matching was perfect and the online classroom tools are brilliant. Highly recommend!",
    name: "Priya Anand",
    role: "Parent, USA",
    img: "/images/tutor-3.jpg",
    stars: 5,
  },
];

const faqs = [
  {
    q: "How does the online tutoring work?",
    a: "All sessions are conducted via our HD virtual classroom. Tutors use interactive whiteboards, screen sharing, and breakout tools to deliver fully live 1-on-1 lessons. All you need is a device with a camera and internet connection.",
  },
  {
    q: "How are tutors vetted and selected?",
    a: "All tutors hold degrees from top universities and must pass our rigorous 5-stage screening process including subject knowledge tests, a mock lesson, and enhanced background checks. Only the top 3% are accepted.",
  },
  {
    q: "What curriculum do you cover?",
    a: "We cover UK (AQA, Edexcel, OCR, CIE), Canadian (Ontario, BC, AB) and US curricula across all key stages. This includes Reception through A-Level, IB, AP, and university preparation.",
  },
  {
    q: "Can I get a free trial lesson?",
    a: "Yes! We offer a free 30-minute diagnostic consultation and assessment session so you can meet your tutor, assess your child's current level, and plan a learning roadmap — all before committing.",
  },
  {
    q: "What happens if we are not happy with our tutor?",
    a: "We offer a 100% Tutor Match Guarantee. If you are not satisfied within the first two sessions, we will rematch you with another tutor at no extra cost.",
  },
];

const availableSubjects = [
  "Science",
  "English",
  "Mathematics",
  "Physics",
  "Chemistry",
  "Biology",
  "Economic",
  "Geography",
  "Computer science",
];

const availableLevels = [
  "Year 1-6",
  "11 Plus preparation",
  "Sat preparation",
  "Year 7-11",
  "GCSE preparation",
  "A level preparation",
  "National 5 preparation",
];

// ─── Component ──────────────────────────────────────────────────────────────

export default function Home() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeFaq, setActiveFaq] = useState<number | null>(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [bookingSuccessMsg, setBookingSuccessMsg] = useState("");
  const [bookingCredentials, setBookingCredentials] = useState<{ username?: string; temporary_password?: string } | null>(null);
  const [copiedBookingField, setCopiedBookingField] = useState<string | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const copyText = (text: string, label: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedField(label);
      setTimeout(() => setCopiedField(null), 2500);
    }
  };
  const [registerModalTab, setRegisterModalTab] = useState<"student" | "tutor">("student");
  const [searchKeyword, setSearchKeyword] = useState("");
  const [searchCategory, setSearchCategory] = useState("");
  const [form, setForm] = useState({
    parentName: "",
    studentName: "",
    email: "",
    phone: "",
    subjects: ["Mathematics"] as string[],
    level: "Year 1-6",
    notes: "",
  });

  // Public verified tutors state (GET /api/public/tutors & GET /api/public/tutors/search)
  const [tutorsList, setTutorsList] = useState<PublicTutor[]>([]);
  const [isLoadingPublicTutors, setIsLoadingPublicTutors] = useState(true);
  const [publicTutorSearch, setPublicTutorSearch] = useState("");
  const [publicTutorSubject, setPublicTutorSubject] = useState("");
  const [publicTutorQualification, setPublicTutorQualification] = useState("");
  const [publicTutorLevel, setPublicTutorLevel] = useState("");
  const [publicTutorTotal, setPublicTutorTotal] = useState<number | null>(null);
  const [publicTutorPage, setPublicTutorPage] = useState(1);
  const [publicTutorLastPage, setPublicTutorLastPage] = useState(1);
  const tutorSearchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [selectedPublicTutor, setSelectedPublicTutor] = useState<PublicTutor | null>(null);
  const [isPublicTutorModalOpen, setIsPublicTutorModalOpen] = useState(false);

  // Applicant queue (live pending tutor applications fetched from backend for admins)
  const [applicantsList, setApplicantsList] = useState<PendingApplicant[]>(initialApplicants);
  const [isLoadingApplicants, setIsLoadingApplicants] = useState(false);
  const [selectedApplicantId, setSelectedApplicantId] = useState<string | null>(null);

  // Public "Become a Tutor" application modal
  const [isApplyOpen, setIsApplyOpen] = useState(false);
  const [applySuccess, setApplySuccess] = useState(false);
  const [applyLoading, setApplyLoading] = useState(false);
  const [applyError, setApplyError] = useState<string | null>(null);
  const [applySuccessMsg, setApplySuccessMsg] = useState("");
  const [applyCredentials, setApplyCredentials] = useState<{ email?: string; temporary_password?: string } | null>(null);
  const [applyForm, setApplyForm] = useState({
    name: "",
    email: "",
    phone: "",
    subjects: ["Mathematics"] as string[],
    levels: ["Year 1-6"] as string[],
    degree: "",
    experience: "",
    notes: "",
  });

  // Admin & Tutor authentication state & dialogues
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState<string>("admin");
  const [isAdminLoginOpen, setIsAdminLoginOpen] = useState(false);
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [showAdminPassword, setShowAdminPassword] = useState(false);
  const [adminLoginLoading, setAdminLoginLoading] = useState(false);
  const [adminLoginError, setAdminLoginError] = useState<string | null>(null);
  const [adminLoginSuccess, setAdminLoginSuccess] = useState(false);

  // Admin "Approve & Onboard" tutor dialogue state
  const [isOnboardOpen, setIsOnboardOpen] = useState(false);
  const [isOnboardingSubmitting, setIsOnboardingSubmitting] = useState(false);
  const [onboardSuccess, setOnboardSuccess] = useState(false);
  const [onboardError, setOnboardError] = useState<string | null>(null);
  const [onboardedTutorName, setOnboardedTutorName] = useState("");
  const [tutorForm, setTutorForm] = useState({
    name: "",
    email: "",
    phone: "",
    subjects: ["Mathematics"] as string[],
    degree: "B.Sc.",
    curriculum: "UK GCSE & A-Level 🇬🇧",
    levels: ["GCSE preparation", "A level preparation"] as string[],
    rate: "£45 / hour",
    img: "/images/tutor-1.jpg",
    dbsVerified: true,
    notes: "Specialist in pure mathematics and step-by-step problem solving for exam excellence.",
  });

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

  /* ── Fetch / Search Public Verified Tutors (GET /api/public/tutors & /api/public/tutors/search) ── */
  const fetchPublicTutors = useCallback(async (opts?: {
    keyword?: string;
    subject?: string;
    qualification?: string;
    level?: string;
    page?: number;
  }) => {
    const keyword = (opts?.keyword ?? "").trim();
    const subject = (opts?.subject ?? "").trim();
    const qualification = (opts?.qualification ?? "").trim();
    const level = (opts?.level ?? "").trim();
    const page = opts?.page ?? 1;
    const isSearching = Boolean(keyword || subject || qualification || level);

    setIsLoadingPublicTutors(true);
    try {
      const baseUrl = getBackendApiUrl();
      const params = new URLSearchParams();

      let endpoint = `${baseUrl}${API_ENDPOINTS.PUBLIC.TUTORS}`;
      if (isSearching) {
        endpoint = `${baseUrl}${API_ENDPOINTS.PUBLIC.TUTORS_SEARCH}`;
        params.append("per_page", "12");
        params.append("page", String(page));
        if (keyword) params.append("keyword", keyword);
        if (subject) params.append("subject", subject);
        if (qualification) params.append("qualification", qualification);
        if (level) params.append("level", level);
      } else {
        params.append("per_page", "50");
      }

      const res = await fetch(`${endpoint}?${params.toString()}`, {
        cache: "no-store",
        headers: {
          "Cache-Control": "no-cache",
          Accept: "application/json",
        },
      });
      if (res.ok) {
        const json = await res.json();
        const rawList = json.data || (Array.isArray(json) ? json : []);
        // Display ONLY tutors where is_photo_verified is true
        const verifiedOnly: PublicTutor[] = rawList
          .filter((t: any) => Boolean(t.is_photo_verified))
          .map((t: any) => ({
            id: t.id,
            name: t.name,
            headline: t.headline || t.qualification || null,
            qualification: t.qualification || null,
            subjects: Array.isArray(t.subjects) ? t.subjects : [],
            levels: Array.isArray(t.levels) ? t.levels : [],
            years_of_experience: t.years_of_experience || null,
            bio: t.bio || null,
            hourly_rate: t.hourly_rate || null,
            profile_photo_url: t.profile_photo_url || null,
            is_photo_verified: Boolean(t.is_photo_verified),
          }));
        setTutorsList(verifiedOnly);
        setPublicTutorTotal(typeof json.total === "number" ? json.total : verifiedOnly.length);
        setPublicTutorPage(typeof json.current_page === "number" ? json.current_page : 1);
        setPublicTutorLastPage(typeof json.last_page === "number" ? json.last_page : 1);
      }
    } catch (err) {
      console.warn("Could not fetch public tutors from API:", err);
    } finally {
      setIsLoadingPublicTutors(false);
    }
  }, []);

  const schedulePublicTutorSearch = (next: {
    keyword?: string;
    subject?: string;
    qualification?: string;
    level?: string;
  }) => {
    if (tutorSearchTimerRef.current) {
      clearTimeout(tutorSearchTimerRef.current);
    }
    tutorSearchTimerRef.current = setTimeout(() => {
      fetchPublicTutors({ ...next, page: 1 });
    }, 280);
  };

  const handleEnrollWithTutor = (tutor: PublicTutor) => {
    const tutorSubjects = Array.isArray(tutor.subjects) ? tutor.subjects : [];
    const matchedSubjects = tutorSubjects
      .map((ts) => availableSubjects.find((as) => as.toLowerCase() === ts.toLowerCase() || (ts.toLowerCase() === "economics" && as.toLowerCase() === "economic")))
      .filter((s): s is string => Boolean(s));

    const tutorLevels = Array.isArray(tutor.levels) ? tutor.levels : [];
    const matchedLevel = tutorLevels
      .map((tl) => availableLevels.find((al) => al.toLowerCase().includes(tl.toLowerCase()) || tl.toLowerCase().includes(al.toLowerCase())))
      .find((l): l is string => Boolean(l));

    setForm((prev) => ({
      ...prev,
      subjects: matchedSubjects.length > 0 ? matchedSubjects : prev.subjects,
      level: matchedLevel || prev.level,
      notes: `Preferred Tutor: ${tutor.name}${tutor.qualification ? ` (${tutor.qualification})` : ""}`,
    }));
    setIsPublicTutorModalOpen(false);
    openStudentRegisterModal();
  };

  const openPublicTutorDetail = async (tutor: PublicTutor) => {
    setSelectedPublicTutor(tutor);
    setIsPublicTutorModalOpen(true);
    try {
      const baseUrl = getBackendApiUrl();
      const cleanId = String(tutor.id).replace(/^(APP-|TUT-)/, "");
      const res = await fetch(`${baseUrl}${API_ENDPOINTS.PUBLIC.TUTOR_BY_ID(cleanId)}`);
      if (res.ok) {
        const data = await res.json();
        if (data?.tutor) {
          setSelectedPublicTutor((prev) => ({
            ...(prev || tutor),
            ...data.tutor,
          }));
        }
      }
    } catch (err) {
      console.warn("Could not fetch single public tutor profile:", err);
    }
  };

  /* ── Fetch Live Pending Applicants for Admin (GET /api/admin/tutors?per_page=all) ── */
  const fetchPendingApplicants = useCallback(async () => {
    if (typeof window === "undefined") return;
    const token = localStorage.getItem("samin_auth_token");
    if (!token) return;

    let role = "";
    try {
      const u = JSON.parse(localStorage.getItem("samin_user") || "{}");
      role = u?.role || "";
    } catch {}
    if (role !== "admin" && role !== "super_admin") return;

    setIsLoadingApplicants(true);
    try {
      const baseUrl = getBackendApiUrl();
      const res = await fetch(`${baseUrl}${API_ENDPOINTS.ADMIN.TUTORS}?per_page=all`, {
        cache: "no-store",
        headers: {
          "Cache-Control": "no-cache",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      if (!res.ok) return;

      const json = await res.json();
      const list = json.tutors?.data || (Array.isArray(json.tutors) ? json.tutors : []);
      if (Array.isArray(list)) {
        const pending: PendingApplicant[] = list
          .filter((item: any) => (item?.tutor_profile?.approval_status || "pending") === "pending")
          .map((item: any) => {
            const profile = item.tutor_profile || {};
            const photoUrl = profile.profile_photo_url || profile.public_profile_photo_url || item.profile_photo_url || "/images/tutor-1.jpg";
            return {
              id: `APP-${item.id}`,
              name: item.name || "Unnamed Applicant",
              email: item.email || "",
              phone: item.phone || "",
              degree: profile.qualification || "B.Sc.",
              curriculum: "UK GCSE & A-Level 🇬🇧",
              subjects: Array.isArray(profile.subjects) && profile.subjects.length > 0 ? profile.subjects : ["Mathematics"],
              levels: Array.isArray(profile.levels) && profile.levels.length > 0 ? profile.levels : ["Year 1-6"],
              rate: profile.hourly_rate ? `£${Number(profile.hourly_rate).toFixed(0)} / hour` : "£45 / hour",
              img: photoUrl,
              dbsVerified: false,
              appliedAt: item.created_at
                ? new Date(item.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })
                : "Recent",
              notes: profile.bio || (profile.years_of_experience ? `Experience: ${profile.years_of_experience}` : ""),
            };
          });
        setApplicantsList(pending);
      }
    } catch (err) {
      console.warn("Could not fetch pending applicants from API:", err);
    } finally {
      setIsLoadingApplicants(false);
    }
  }, []);

  // Restore login session from localStorage & fetch public tutors
  useEffect(() => {
    if (typeof window !== "undefined") {
      const mustChange = localStorage.getItem("samin_must_change_password");
      if (mustChange === "true") {
        window.location.href = "/change-password";
        return;
      }
      const saved = localStorage.getItem("samin_admin_logged_in");
      if (saved === "true") {
        setIsAdminLoggedIn(true);
        try {
          const u = JSON.parse(localStorage.getItem("samin_user") || "{}");
          if (u.role) setUserRole(u.role);
          if (u.role === "admin" || u.role === "super_admin") {
            fetchPendingApplicants();
          }
        } catch {}
      }
    }
    fetchPublicTutors();
  }, [fetchPublicTutors, fetchPendingApplicants]);

  const handleAdminLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminLoginError(null);
    setAdminLoginLoading(true);

    const cleanEmail = adminEmail.trim();
    const cleanPassword = adminPassword;

    try {
      const baseUrl = getBackendApiUrl();
      const res = await fetch(`${baseUrl}${API_ENDPOINTS.AUTH.LOGIN}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          login: cleanEmail,
          email: cleanEmail,
          password: cleanPassword,
        }),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        // Fallback for hardcoded master credentials if backend is offline/mock
        if (
          (cleanEmail.toLowerCase() === "saminhometutors@gmail.com" || cleanEmail.toLowerCase() === "admin@samin.edu") &&
          cleanPassword === "SaminMaster2026"
        ) {
          setIsAdminLoggedIn(true);
          if (typeof window !== "undefined") {
            localStorage.setItem("samin_admin_logged_in", "true");
            localStorage.removeItem("samin_must_change_password");
            window.location.href = "/admin/dashboard";
          }
          return;
        }

        const msg = data?.message || "Invalid email, username, or password.";
        setAdminLoginError(msg);
        setAdminLoginLoading(false);
        return;
      }

      // Successful login from backend
      setIsAdminLoggedIn(true);
      setAdminLoginSuccess(true);
      if (typeof window !== "undefined") {
        localStorage.setItem("samin_admin_logged_in", "true");
        if (data?.token) {
          localStorage.setItem("samin_auth_token", data.token);
        }
        if (data?.user) {
          localStorage.setItem("samin_user", JSON.stringify(data.user));
          if (data.user.role) setUserRole(data.user.role);
        }

        // Check if user is required to change their temporary password
        if (data?.must_change_password === true || data?.user?.must_change_password === true) {
          localStorage.setItem("samin_must_change_password", "true");
          window.location.href = "/change-password";
          return;
        } else {
          localStorage.removeItem("samin_must_change_password");
          if (data?.user?.role === "tutor") {
            window.location.href = "/tutor/dashboard";
          } else if (data?.user?.role === "student") {
            window.location.href = "/student/dashboard";
          } else if (data?.user?.role === "parent") {
            window.location.href = "/parent/dashboard";
          } else {
            window.location.href = "/admin/dashboard";
          }
        }
      }
    } catch (err: any) {
      console.error("Login request error:", err);
      // Fallback for hardcoded master credentials if backend is offline/mock
      if (
        (cleanEmail.toLowerCase() === "saminhometutors@gmail.com" || cleanEmail.toLowerCase() === "admin@samin.edu") &&
        cleanPassword === "SaminMaster2026"
      ) {
        setIsAdminLoggedIn(true);
        if (typeof window !== "undefined") {
          localStorage.setItem("samin_admin_logged_in", "true");
          window.location.href = "/admin/dashboard";
        }
        return;
      }

      const isNetworkError =
        err?.message?.includes("Failed to fetch") ||
        err?.message?.includes("NetworkError") ||
        err?.name === "TypeError";

      setAdminLoginError(
        isNetworkError
          ? `Unable to connect to backend server (${getBackendApiUrl()}). Please ensure it is running.`
          : (err?.message || "Login failed. Please try again.")
      );
    } finally {
      setAdminLoginLoading(false);
    }
  };


  const handleAdminLogout = async () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("samin_auth_token") : null;
    const baseUrl = getBackendApiUrl();

    if (token) {
      try {
        await fetch(`${baseUrl}${API_ENDPOINTS.AUTH.LOGOUT}`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        });
      } catch (err) {
        console.error("Logout error (/api/logout):", err);
      }
    }

    setIsAdminLoggedIn(false);
    if (typeof window !== "undefined") {
      localStorage.removeItem("samin_admin_logged_in");
      localStorage.removeItem("samin_auth_token");
      localStorage.removeItem("samin_user");
    }
  };

  const resetOnboardForm = () => {
    setTutorForm({
      name: "",
      email: "",
      phone: "",
      subjects: ["Mathematics"],
      degree: "B.Sc.",
      curriculum: "UK GCSE & A-Level 🇬🇧",
      levels: ["GCSE preparation", "A level preparation"],
      rate: "£45 / hour",
      img: "/images/tutor-1.jpg",
      dbsVerified: true,
      notes: "Specialist in pure mathematics and step-by-step problem solving for exam excellence.",
    });
    setOnboardSuccess(false);
    setOnboardError(null);
    setSelectedApplicantId(null);
  };

  const handleOnboardTutorSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isOnboardingSubmitting) return;

    const trimmedName = tutorForm.name.trim();
    const trimmedEmail = tutorForm.email.trim();
    if (!trimmedName || !trimmedEmail) {
      setOnboardError("Please provide both full name and contact email.");
      return;
    }

    setOnboardError(null);
    setIsOnboardingSubmitting(true);

    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("samin_auth_token") : null;
      const baseUrl = getBackendApiUrl();

      if (token) {
        if (selectedApplicantId) {
          const cleanId = String(selectedApplicantId).replace(/^(APP-|TUT-)/, "");
          let res = await fetch(`${baseUrl}${API_ENDPOINTS.ADMIN.TUTOR_ONBOARD(cleanId)}`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({}),
          });
          if (res.status === 404 || res.status === 405) {
            res = await fetch(`${baseUrl}${API_ENDPOINTS.ADMIN.TUTOR_STATUS(cleanId)}`, {
              method: "PATCH",
              headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify({ status: "approved" }),
            });
          }
          if (!res.ok) {
            const errData = await res.json().catch(() => null);
            throw new Error(errData?.message || `Failed to onboard tutor (HTTP ${res.status}).`);
          }
        } else {
          const numericRate = Number(String(tutorForm.rate).replace(/[^0-9.]/g, "")) || undefined;
          let res = await fetch(`${baseUrl}${API_ENDPOINTS.ADMIN.TUTORS}`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              name: trimmedName,
              email: trimmedEmail,
              phone: tutorForm.phone.trim(),
              qualification: tutorForm.degree,
              subjects: tutorForm.subjects,
              levels: tutorForm.levels,
              hourly_rate: numericRate,
              bio: tutorForm.notes,
            }),
          });
          if (res.status === 404 || res.status === 405) {
            res = await fetch(`${baseUrl}${API_ENDPOINTS.ADMIN.TUTORS_ENROLL}`, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify({
                name: trimmedName,
                email: trimmedEmail,
                phone: tutorForm.phone.trim(),
                qualification: tutorForm.degree,
                subjects: tutorForm.subjects,
                levels: tutorForm.levels,
                hourly_rate: numericRate,
                bio: tutorForm.notes,
              }),
            });
          }
          if (!res.ok) {
            const errData = await res.json().catch(() => null);
            const firstErr = errData?.errors ? (Object.values(errData.errors).flat()[0] as string) : null;
            throw new Error(firstErr || errData?.message || `Failed to enroll tutor (HTTP ${res.status}).`);
          }
        }
      }

      if (selectedApplicantId) {
        setApplicantsList((prev) => prev.filter((a) => a.id !== selectedApplicantId));
      }
      setOnboardedTutorName(trimmedName);
      setOnboardSuccess(true);
      await fetchPublicTutors({
        keyword: publicTutorSearch,
        subject: publicTutorSubject,
        qualification: publicTutorQualification,
        level: publicTutorLevel,
      });
      await fetchPendingApplicants();
    } catch (err: any) {
      console.error("Onboard tutor error:", err);
      setOnboardError(err?.message || "Failed to onboard tutor. Please try again.");
    } finally {
      setIsOnboardingSubmitting(false);
    }
  };

  const handleApplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setApplyError(null);

    const trimmedName = applyForm.name.trim();
    const trimmedEmail = applyForm.email.trim();
    const trimmedDegree = applyForm.degree.trim();

    if (!trimmedName || !trimmedEmail) {
      setApplyError("Please provide your full name and email address.");
      return;
    }

    if (!trimmedDegree) {
      setApplyError("Please enter your highest qualification.");
      return;
    }

    if (!applyForm.subjects.length) {
      setApplyError("Please select at least one subject you can teach.");
      return;
    }

    if (applyForm.experience.trim() && !/^\d+$/.test(applyForm.experience.trim())) {
      setApplyError("Years of experience must be a valid number (e.g. 3).");
      return;
    }

    const payload: any = {
      name: trimmedName,
      email: trimmedEmail,
      phone: applyForm.phone.trim() || undefined,
      qualification: trimmedDegree,
      subjects: applyForm.subjects,
      levels: applyForm.levels.length ? applyForm.levels : ["Year 1-6"],
      years_of_experience: applyForm.experience.trim() || undefined,
      bio: applyForm.notes.trim() || undefined,
    };

    setApplyLoading(true);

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
        let errorMsg = data?.message || `Application submission failed (HTTP ${res.status})`;
        if (data?.errors && typeof data.errors === "object") {
          const firstField = Object.keys(data.errors)[0];
          if (firstField && Array.isArray(data.errors[firstField]) && data.errors[firstField].length > 0) {
            errorMsg = data.errors[firstField][0];
          }
        }
        setApplyError(errorMsg);
        setApplyLoading(false);
        return;
      }

      setApplySuccessMsg(data?.message || "Tutor application submitted successfully. If your application is accepted, our admin team will reach out to you with your login details.");

      // Sync with local applicants list so applicant is visible immediately in the admin dashboard
      const newApp = {
        id: data?.user?.id ? `APP-${data.user.id}` : `APP-${Date.now()}`,
        name: data?.user?.name || trimmedName,
        email: data?.user?.email || trimmedEmail,
        phone: data?.user?.phone || applyForm.phone,
        degree: data?.tutor_profile?.qualification || trimmedDegree,
        curriculum: "To be discussed",
        subjects: data?.tutor_profile?.subjects || applyForm.subjects,
        levels: data?.tutor_profile?.levels || (applyForm.levels.length ? applyForm.levels : ["Year 1-6"]),
        rate: "To be agreed",
        img: "/images/tutor-1.jpg",
        dbsVerified: false,
        appliedAt: new Date().toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }),
        notes: data?.tutor_profile?.bio || applyForm.notes,
      };
      setApplicantsList((prev) => [newApp, ...prev]);

      // Note: We do NOT store tokens or log in applicants upon registration.
      // Tutor applications are pending review until approved and onboarded by admin.
      setApplySuccess(true);
    } catch (err: any) {
      console.error("Tutor registration error:", err);
      const isNetworkError =
        err?.message?.includes("Failed to fetch") ||
        err?.message?.includes("NetworkError") ||
        err?.name === "TypeError";

      setApplyError(
        isNetworkError
          ? `Unable to connect to the backend server (${getBackendApiUrl()}). Please ensure the server is running.`
          : (err?.message || "An unexpected network error occurred. Please try again.")
      );
    } finally {
      setApplyLoading(false);
    }
  };

  const toggleApplySubject = (sub: string) => {
    setApplyForm((prev) => {
      const exists = prev.subjects.includes(sub);
      return { ...prev, subjects: exists ? prev.subjects.filter((s) => s !== sub) : [...prev.subjects, sub] };
    });
  };

  const toggleApplyLevel = (lvl: string) => {
    setApplyForm((prev) => {
      const exists = prev.levels.includes(lvl);
      return {
        ...prev,
        levels: exists ? prev.levels.filter((l) => l !== lvl) : [...prev.levels, lvl],
      };
    });
  };

  const toggleBookingSubject = (sub: string) => {
    setForm((prev) => {
      const exists = prev.subjects.includes(sub);
      return {
        ...prev,
        subjects: exists ? prev.subjects.filter((s) => s !== sub) : [...prev.subjects, sub],
      };
    });
  };

  const toggleTutorSubject = (sub: string) => {
    setTutorForm((prev) => {
      const exists = prev.subjects.includes(sub);
      return {
        ...prev,
        subjects: exists ? prev.subjects.filter((s) => s !== sub) : [...prev.subjects, sub],
      };
    });
  };

  const toggleTutorLevel = (lvl: string) => {
    setTutorForm((prev) => {
      const exists = prev.levels.includes(lvl);
      return {
        ...prev,
        levels: exists ? prev.levels.filter((l) => l !== lvl) : [...prev.levels, lvl],
      };
    });
  };

  // Auto-slide
  const nextSlide = useCallback(() => {
    setCurrentSlide((p) => (p + 1) % heroSlides.length);
  }, []);
  const prevSlide = () =>
    setCurrentSlide((p) => (p - 1 + heroSlides.length) % heroSlides.length);

  useEffect(() => {
    const t = setInterval(nextSlide, 5000);
    return () => clearInterval(t);
  }, [nextSlide]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBookingError(null);
    setBookingLoading(true);

    const payload: any = {
      student_name: form.studentName.trim(),
      parent_name: form.parentName.trim(),
      parent_email: form.email.trim(),
      phone: form.phone.trim(),
      subjects: form.subjects.length > 0 ? form.subjects : ["Mathematics"],
      level: form.level || "GCSE preparation",
      notes: form.notes.trim() || undefined,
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
        setBookingError(msg);
        return;
      }

      // Clear any credentials and do not store student session on public registration
      setBookingCredentials(null);
      setBookingSuccessMsg("Registration successful! Our admin will contact you on the progress of your registration.");
      setBookingSuccess(true);
      setForm({
        parentName: "",
        studentName: "",
        email: "",
        phone: "",
        subjects: ["Mathematics"],
        level: "Year 1-6",
        notes: "",
      });
    } catch (err: any) {
      console.error("Student registration error:", err);
      const isNetworkError =
        err?.message?.includes("Failed to fetch") ||
        err?.message?.includes("NetworkError") ||
        err?.name === "TypeError";

      setBookingError(
        isNetworkError
          ? `Unable to connect to backend server (${getBackendApiUrl()}). Please ensure it is running.`
          : (err?.message || "Registration failed. Please try again.")
      );
    } finally {
      setBookingLoading(false);
    }
  };

  const StarRow = ({ count }: { count: number }) => (
    <span className="stars">
      {[...Array(5)].map((_, i) => (
        <span key={i}>{i < Math.floor(count) ? "★" : "☆"}</span>
      ))}
    </span>
  );

  const openStudentRegisterModal = () => {
    setRegisterModalTab("student");
    setBookingSuccess(false);
    setBookingError(null);
    setApplySuccess(false);
    setApplyError(null);
    setIsModalOpen(true);
  };

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#fff" }}>

      {/* ── Top Bar ── */}
      <div className="top-bar">
        <div className="container" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem" }}>
          <span>🎓 Welcome to Samin Home Tutors — World-Class Live Online Tutoring</span>
          <div style={{ display: "flex", alignItems: "center", gap: "1rem", flexWrap: "wrap" }}>
            {isAdminLoggedIn ? (
              <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", flexWrap: "wrap" }}>
                <a
                  href={
                    userRole === "tutor"
                      ? "/tutor/dashboard"
                      : userRole === "student"
                      ? "/student/dashboard"
                      : userRole === "parent"
                      ? "/parent/dashboard"
                      : "/admin/dashboard"
                  }
                  style={{ background: "#ffd56b", color: "#070f2b", border: "none", borderRadius: "4px", padding: "0.22rem 0.65rem", fontSize: "0.78rem", fontWeight: 700, textDecoration: "none", display: "inline-flex", alignItems: "center", gap: "0.3rem" }}
                  title="Open Portal Dashboard"
                >
                  <ShieldCheck size={13} />
                  <span>
                    {userRole === "tutor"
                      ? "Tutor Portal"
                      : userRole === "student"
                      ? "Student Portal"
                      : userRole === "parent"
                      ? "Guardian Portal"
                      : "Admin Dashboard"}
                  </span>
                </a>
                <button
                  onClick={handleAdminLogout}
                  style={{ background: "rgba(255,255,255,0.15)", border: "1px solid rgba(255,255,255,0.3)", color: "#fff", borderRadius: "4px", padding: "0.2rem 0.5rem", fontSize: "0.75rem", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "0.25rem" }}
                  title="Sign out"
                >
                  <LogOut size={12} />
                  <span>Log Out</span>
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  setAdminLoginError(null);
                  setIsAdminLoginOpen(true);
                }}
                style={{ background: "none", border: "none", color: "#fff", cursor: "pointer", fontSize: "0.82rem", fontWeight: 600, display: "inline-flex", alignItems: "center", gap: "0.35rem", padding: 0 }}
                title="Click to open Login Dialogue"
              >
                <Lock size={13} /> <span>Login</span>
              </button>
            )}
            {!isAdminLoggedIn && (
              <button
                type="button"
                onClick={openStudentRegisterModal}
                style={{
                  background: "rgba(32, 178, 164, 0.25)",
                  border: "1px solid #20b2a4",
                  color: "#fff",
                  borderRadius: "4px",
                  padding: "0.22rem 0.65rem",
                  fontSize: "0.78rem",
                  fontWeight: 700,
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.3rem",
                }}
                title="Create a student or tutor account"
              >
                Register
              </button>
            )}
            <a href="https://wa.me/2347059655382?text=Hello%20Samin%20Home%20Tutors!%20%F0%9F%8E%93%0A%0AI%20found%20your%20website%20and%20I%E2%80%99m%20interested%20in%20booking%20a%20FREE%20trial%20lesson.%0A%0APlease%20could%20you%20help%20me%20with%20more%20information%20about%3A%0A%E2%80%A2%20Available%20tutors%0A%E2%80%A2%20Subjects%20%26%20levels%20covered%0A%E2%80%A2%20Pricing%20%26%20scheduling%0A%0AThank%20you!" target="_blank" rel="noopener noreferrer">💬 WhatsApp Us</a>
          </div>
        </div>
      </div>

      {/* ── Header ── */}
      <header className="site-header">
        <div className="container" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: "70px" }}>
          {/* Logo */}
          <a href="#" className="logo-text">
            <div style={{ width: "2.5rem", height: "2.5rem", borderRadius: "50%", overflow: "hidden", border: "2px solid var(--teal)", flexShrink: 0 }}>
              <Image
                src="/images/samin_logo.jpeg"
                alt="Samin Home Tutors Logo"
                width={40}
                height={40}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
                priority
              />
            </div>
            <span><span className="logo-edu">Samin</span>Tutors</span>
          </a>

          {/* Desktop nav with clean vertical square-edge dropdowns */}
          <ul className="nav-menu">
            {/* 1. Courses Dropdown */}
            <li className="nav-item">
              <a href="#courses" className="nav-link">
                <span>Courses</span>
                <ChevronDown size={14} className="dropdown-chevron" />
              </a>
              <div className="smart-dropdown">
                <a href="#courses" className="dropdown-item">Primary &amp; 11 Plus</a>
                <a href="#courses" className="dropdown-item">Key Stage 3</a>
                <a href="#courses" className="dropdown-item">GCSE Preparation</a>
                <a href="#courses" className="dropdown-item">A-Level Preparation</a>
                <a href="#courses" className="dropdown-item">Mathematics</a>
                <a href="#courses" className="dropdown-item">Sciences (Physics, Chem, Bio)</a>
                <a href="#courses" className="dropdown-item">English &amp; Coding</a>
              </div>
            </li>

            {/* 2. Tutor Dropdown (exactly 2 items: Meet our tutor & Become a tutor) */}
            <li className="nav-item">
              <a href="#instructors" className="nav-link">
                <span>Tutor</span>
                <ChevronDown size={14} className="dropdown-chevron" />
              </a>
              <div className="smart-dropdown">
                <a href="#instructors" className="dropdown-item">
                  Meet our tutor
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setApplySuccess(false);
                    setApplyError(null);
                    setApplyLoading(false);
                    setApplySuccessMsg("");
                    setRegisterModalTab("tutor");
                    setIsModalOpen(true);
                  }}
                  className="dropdown-item"
                >
                  Become a tutor
                </button>
              </div>
            </li>

            {/* 3. FAQs Dropdown */}
            <li className="nav-item">
              <a href="#faqs" className="nav-link">
                <span>FAQs</span>
                <ChevronDown size={14} className="dropdown-chevron" />
              </a>
              <div className="smart-dropdown">
                <a href="#faqs" className="dropdown-item">How Lessons Work</a>
                <button type="button" onClick={openStudentRegisterModal} className="dropdown-item">Create Account</button>
                <a href="#faqs" className="dropdown-item">Tutor Matching</a>
                <a href="#faqs" className="dropdown-item">Flexible Scheduling</a>
              </div>
            </li>

            {/* 4. Contact Dropdown */}
            <li className="nav-item">
              <a href="#contact" className="nav-link">
                <span>Contact</span>
                <ChevronDown size={14} className="dropdown-chevron" />
              </a>
              <div className="smart-dropdown">
                <a href="https://wa.me/2347059655382" target="_blank" rel="noopener noreferrer" className="dropdown-item">
                  WhatsApp Us
                </a>
                <a href="mailto:saminhometutors@gmail.com" className="dropdown-item">
                  Email Inquiries
                </a>
                <button type="button" onClick={openStudentRegisterModal} className="dropdown-item">
                  Request Diagnostic Call
                </button>
              </div>
            </li>
          </ul>

          {/* CTA + hamburger */}
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <button className="btn-enroll" onClick={openStudentRegisterModal}>
              Get Started
            </button>
            <button
              className="btn-enroll"
              style={{ background: "transparent", color: "var(--dark)", border: "1px solid var(--border)", display: "none" }}
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              id="hamburger-btn"
            >
              <Menu size={20} />
            </button>
            <button
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              style={{ background: "none", border: "1px solid var(--border)", borderRadius: "4px", padding: "0.45rem", cursor: "pointer", display: "flex", alignItems: "center" }}
              className="mobile-menu-btn"
            >
              <Menu size={20} color="var(--dark)" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile nav */}
      {mobileOpen && (
        <div className="mobile-overlay" onClick={() => setMobileOpen(false)}>
          <div className="mobile-drawer" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem", paddingBottom: "1rem", borderBottom: "1px solid var(--border)" }}>
              <span className="logo-text" style={{ fontSize: "1.1rem" }}><span className="logo-edu">Samin</span>Tutors</span>
              <button onClick={() => setMobileOpen(false)} style={{ background: "none", border: "none", cursor: "pointer" }}>
                <X size={20} />
              </button>
            </div>

            {/* Mobile Admin Box */}
            {isAdminLoggedIn ? (
              <div style={{ marginBottom: "1.25rem", padding: "0.85rem", background: "linear-gradient(135deg, #0a1435 0%, #152554 100%)", borderRadius: "8px", border: "1.5px solid #d4a017" }}>
                <div style={{ fontSize: "0.72rem", color: "#ffd56b", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.5rem", display: "flex", alignItems: "center", gap: "0.35rem" }}>
                  <ShieldCheck size={14} />
                  <span>{userRole === "tutor" ? "Tutor Session Active" : "Admin Session Active"}</span>
                </div>
                <a
                  href={userRole === "tutor" ? "/tutor/dashboard" : "/admin/dashboard"}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "0.5rem",
                    padding: "0.65rem 0.8rem",
                    background: "#ffd56b",
                    color: "#070f2b",
                    fontWeight: 700,
                    fontSize: "0.85rem",
                    borderRadius: "6px",
                    textDecoration: "none",
                    marginBottom: "0.6rem",
                  }}
                >
                  <ShieldCheck size={16} />
                  <span>{userRole === "tutor" ? "Tutor Portal" : "Admin Dashboard"}</span>
                </a>
                <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", fontSize: "0.75rem" }}>
                  <button
                    onClick={() => {
                      handleAdminLogout();
                      setMobileOpen(false);
                    }}
                    style={{ background: "none", border: "none", color: "#f87171", cursor: "pointer", display: "flex", alignItems: "center", gap: "0.25rem" }}
                  >
                    <LogOut size={12} />
                    Log Out
                  </button>
                </div>
              </div>
            ) : (
              <div style={{ marginBottom: "1rem" }}>
                <button
                  onClick={() => {
                    setMobileOpen(false);
                    setAdminLoginError(null);
                    setIsAdminLoginOpen(true);
                  }}
                  style={{
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "0.5rem",
                    padding: "0.6rem 0.8rem",
                    background: "#0a1435",
                    color: "#ffd56b",
                    fontWeight: 700,
                    fontSize: "0.85rem",
                    borderRadius: "6px",
                    border: "1px solid #d4a017",
                    cursor: "pointer",
                  }}
                >
                  <Lock size={14} />
                  <span>Login</span>
                </button>
                <a
                  href="/student/dashboard"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "0.5rem",
                    padding: "0.6rem 0.8rem",
                    background: "#f0fdf9",
                    color: "#0d9488",
                    fontWeight: 700,
                    fontSize: "0.85rem",
                    borderRadius: "6px",
                    border: "1px solid #99f6e4",
                    textDecoration: "none",
                    marginTop: "0.4rem",
                  }}
                >
                  <Users size={14} />
                  <span>Student &amp; Parent Portal</span>
                </a>
              </div>
            )}

            <nav style={{ display: "flex", flexDirection: "column", gap: "0.25rem", flex: 1 }}>
              <a href="#courses" onClick={() => setMobileOpen(false)}
                style={{ padding: "0.75rem 0.5rem", color: "var(--dark)", textDecoration: "none", borderBottom: "1px solid var(--border)", fontSize: "0.9rem", fontWeight: 500 }}>
                Courses
              </a>
              <a href="#instructors" onClick={() => setMobileOpen(false)}
                style={{ padding: "0.75rem 0.5rem", color: "var(--dark)", textDecoration: "none", borderBottom: "1px solid var(--border)", fontSize: "0.9rem", fontWeight: 500 }}>
                Meet our tutor
              </a>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  setRegisterModalTab("tutor");
                  setApplySuccess(false);
                  setApplyError(null);
                  setIsModalOpen(true);
                }}
                style={{ padding: "0.75rem 0.5rem", color: "var(--dark)", background: "none", border: "none", borderBottom: "1px solid var(--border)", fontSize: "0.9rem", fontWeight: 500, textAlign: "left", cursor: "pointer" }}
              >
                Become a tutor
              </button>
              <a href="#faqs" onClick={() => setMobileOpen(false)}
                style={{ padding: "0.75rem 0.5rem", color: "var(--dark)", textDecoration: "none", borderBottom: "1px solid var(--border)", fontSize: "0.9rem", fontWeight: 500 }}>
                FAQs
              </a>
              <a href="#contact" onClick={() => setMobileOpen(false)}
                style={{ padding: "0.75rem 0.5rem", color: "var(--dark)", textDecoration: "none", borderBottom: "1px solid var(--border)", fontSize: "0.9rem", fontWeight: 500 }}>
                Contact
              </a>
            </nav>
            <button className="btn-enroll" style={{ width: "100%", marginTop: "0.8rem", justifyContent: "center" }} onClick={() => { setMobileOpen(false); openStudentRegisterModal(); }}>
              Get Started
            </button>
          </div>
        </div>
      )}

      {/* ── Hero Slider ── */}
      <div className="hero-slider" id="home">
        {heroSlides.map((slide, i) => (
          <div key={i} className={`hero-slide ${i === currentSlide ? "active" : ""}`}>
            <Image src={slide.img} alt={slide.alt} fill style={{ objectFit: "cover", filter: "brightness(0.5)" }} priority={i === 0} />
            <div className="hero-content">
              <h1>{slide.title}</h1>
              <p>{slide.sub}</p>
              <button className="hero-btn" onClick={openStudentRegisterModal}>
                Start A Course &nbsp; ›
              </button>
            </div>
          </div>
        ))}

        {/* Arrows */}
        <button className="slider-arrow prev" onClick={prevSlide} aria-label="Previous slide">
          <ChevronLeft size={18} />
        </button>
        <button className="slider-arrow next" onClick={nextSlide} aria-label="Next slide">
          <ChevronRight size={18} />
        </button>

        {/* Dots */}
        <div className="slider-dots">
          {heroSlides.map((_, i) => (
            <button
              key={i}
              className={`slider-dot ${i === currentSlide ? "active" : ""}`}
              onClick={() => setCurrentSlide(i)}
              aria-label={`Go to slide ${i + 1}`}
            />
          ))}
        </div>
      </div>

      {/* ── Search Section ── */}
      <section className="search-section" id="search">
        <div className="container">
          <h2>Find your perfect tutor or course</h2>
          <p>Search from 47+ specialised tutoring programmes across every curriculum and level.</p>
          <form
            className="search-bar"
            onSubmit={(e) => {
              e.preventDefault();
              setPublicTutorSearch(searchKeyword);
              setPublicTutorSubject(searchCategory);
              fetchPublicTutors({
                keyword: searchKeyword,
                subject: searchCategory,
                qualification: publicTutorQualification,
                level: publicTutorLevel,
                page: 1,
              });
              if (typeof document !== "undefined") {
                document.getElementById("instructors")?.scrollIntoView({ behavior: "smooth" });
              }
            }}
          >
            <input
              type="text"
              placeholder="Type your keywords..."
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
            />
            <select value={searchCategory} onChange={(e) => setSearchCategory(e.target.value)}>
              <option value="">Choose Subject...</option>
              {availableSubjects.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
            <button type="submit">
              <Search size={16} style={{ display: "inline", marginRight: "0.4rem" }} />
              Search
            </button>
          </form>
        </div>
      </section>

      {/* ── Courses Section ── */}
      <section className="courses-section" id="courses">
        <div className="container">
          <div className="section-header">
            <h2>Our Tutoring Programmes</h2>
            <p>Hand-picked subject specialists from Oxford, Cambridge, Imperial and other top universities, delivering live 1-on-1 sessions tailored to your child&apos;s exact needs.</p>
          </div>
          <div className="grid-3" style={{ marginBottom: "2rem" }}>
            {courses.map((c, i) => (
              <div key={i} className="course-card">
                <Image src={c.img} alt={c.title} width={400} height={200} className="course-card-img" />
                <div className="course-card-body">
                  <h3>{c.title}</h3>
                  <p>{c.desc}</p>
                </div>
                <div className="course-card-footer">
                  <span className="course-price">{c.price} / hr</span>
                  <span className="course-rating">
                    <StarRow count={c.rating} /> ({c.votes} Reviews)
                  </span>
                </div>
              </div>
            ))}
          </div>
          <div style={{ textAlign: "center" }}>
            <button className="btn-enroll" onClick={openStudentRegisterModal}>
              Get Started
            </button>
          </div>
        </div>
      </section>

      {/* ── Features / Why Us ── */}
      <section className="features-section" id="features">
        <div className="container">
          <div className="two-col-layout">
            {/* Left: image with play overlay */}
            <div className="col-img">
              <Image
                src="/images/hero-lecture.jpg"
                alt="Samin virtual classroom"
                width={580}
                height={362}
                className="video-thumb"
              />
              <div className="play-btn" role="button" aria-label="Watch intro video">
                <div className="play-icon">▶</div>
              </div>
            </div>

            {/* Right: feature list */}
            <div>
              <div style={{ marginBottom: "1.5rem" }}>
                <h2 style={{ fontSize: "1.8rem", fontWeight: 700, color: "var(--dark)", marginBottom: "0.75rem" }}>
                  Why Choose Samin Home Tutors?
                </h2>
                <p style={{ color: "var(--text-muted)", lineHeight: 1.7 }}>
                  We deliver engaging, interactive 1-on-1 online classes paired with a warm, supportive teaching style to help every student build confidence and thrive from home.
                </p>
              </div>
              <div className="features-list">
                {[
                  { icon: <TrendingUp size={22} />, title: "Highest Rated", desc: "Consistently rated 4.9/5 by families across Canada, USA and the UK." },
                  { icon: <Video size={22} />, title: "Live Online Training", desc: "100% interactive HD sessions — not pre-recorded. Real tutors, real time." },
                  { icon: <BookOpen size={22} />, title: "Large Resource Library", desc: "Access to 500+ past papers, revision notes, and mock exams included free." },
                  { icon: <ShieldCheck size={22} />, title: "Verified & DBS Checked", desc: "Every tutor is background-checked, interview-assessed and test-approved." },
                  { icon: <Lightbulb size={22} />, title: "Personalised Learning Plans", desc: "Your child gets a bespoke roadmap built around their goals and schedule." },
                ].map((f, i) => (
                  <div key={i} className="feature-item">
                    <div className="feature-icon">{f.icon}</div>
                    <div>
                      <h4>{f.title}</h4>
                      <p>{f.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Stats ── */}
      <section className="stats-section">
        <div className="container">
          <div className="stats-grid">
            {stats.map((s, i) => (
              <div key={i} className="stat-item">
                <div className="stat-icon">{s.icon}</div>
                <div className="stat-number">{s.number}</div>
                <div className="stat-label">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Instructors ── */}
      <section className="instructors-section" id="instructors">
        <div className="container">
          <div className="section-header">
            <h2>Meet Our Expert Tutors</h2>
            <p>Every Samin tutor holds a degree from a world-leading university and has been personally vetted for academic excellence and teaching ability.</p>
            {/* Search / filter row (GET /api/public/tutors/search) */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (tutorSearchTimerRef.current) clearTimeout(tutorSearchTimerRef.current);
                fetchPublicTutors({
                  keyword: publicTutorSearch,
                  subject: publicTutorSubject,
                  qualification: publicTutorQualification,
                  level: publicTutorLevel,
                  page: 1,
                });
              }}
              style={{
                display: "flex",
                gap: "0.6rem",
                justifyContent: "center",
                alignItems: "center",
                flexWrap: "wrap",
                marginTop: "1.25rem",
              }}
            >
              <input
                type="text"
                placeholder="Search tutors…"
                value={publicTutorSearch}
                onChange={(e) => {
                  const val = e.target.value;
                  setPublicTutorSearch(val);
                  schedulePublicTutorSearch({
                    keyword: val,
                    subject: publicTutorSubject,
                    qualification: publicTutorQualification,
                    level: publicTutorLevel,
                  });
                }}
                style={{ padding: "0.52rem 0.85rem", borderRadius: "8px", border: "1px solid var(--border)", fontSize: "0.84rem", width: "190px", outline: "none" }}
              />
              <input
                type="text"
                placeholder="Subject (e.g. Mathematics)"
                value={publicTutorSubject}
                onChange={(e) => {
                  const val = e.target.value;
                  setPublicTutorSubject(val);
                  schedulePublicTutorSearch({
                    keyword: publicTutorSearch,
                    subject: val,
                    qualification: publicTutorQualification,
                    level: publicTutorLevel,
                  });
                }}
                style={{ padding: "0.52rem 0.85rem", borderRadius: "8px", border: "1px solid var(--border)", fontSize: "0.84rem", width: "190px", outline: "none" }}
              />
              <input
                type="text"
                placeholder="Qualification (e.g. PhD, BSc)"
                value={publicTutorQualification}
                onChange={(e) => {
                  const val = e.target.value;
                  setPublicTutorQualification(val);
                  schedulePublicTutorSearch({
                    keyword: publicTutorSearch,
                    subject: publicTutorSubject,
                    qualification: val,
                    level: publicTutorLevel,
                  });
                }}
                style={{ padding: "0.52rem 0.85rem", borderRadius: "8px", border: "1px solid var(--border)", fontSize: "0.84rem", width: "190px", outline: "none" }}
              />
              <select
                value={publicTutorLevel}
                onChange={(e) => {
                  const val = e.target.value;
                  setPublicTutorLevel(val);
                  if (tutorSearchTimerRef.current) clearTimeout(tutorSearchTimerRef.current);
                  fetchPublicTutors({
                    keyword: publicTutorSearch,
                    subject: publicTutorSubject,
                    qualification: publicTutorQualification,
                    level: val,
                    page: 1,
                  });
                }}
                style={{ padding: "0.52rem 0.85rem", borderRadius: "8px", border: "1px solid var(--border)", fontSize: "0.84rem", background: "#fff", color: publicTutorLevel ? "var(--dark)" : "#6b7280", minWidth: "165px", outline: "none" }}
              >
                <option value="">All Levels</option>
                {availableLevels.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                style={{
                  padding: "0.52rem 1rem",
                  borderRadius: "8px",
                  border: "none",
                  background: "var(--teal)",
                  color: "#fff",
                  fontSize: "0.84rem",
                  fontWeight: 700,
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.35rem",
                }}
              >
                <Search size={14} />
                <span>Search</span>
              </button>
              {(publicTutorSearch || publicTutorSubject || publicTutorQualification || publicTutorLevel) && (
                <button
                  type="button"
                  onClick={() => {
                    if (tutorSearchTimerRef.current) clearTimeout(tutorSearchTimerRef.current);
                    setPublicTutorSearch("");
                    setPublicTutorSubject("");
                    setPublicTutorQualification("");
                    setPublicTutorLevel("");
                    fetchPublicTutors({ page: 1 });
                  }}
                  style={{
                    padding: "0.52rem 0.8rem",
                    borderRadius: "8px",
                    border: "1px solid var(--border)",
                    background: "#fff",
                    color: "#64748b",
                    fontSize: "0.82rem",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  Clear
                </button>
              )}
              {isAdminLoggedIn && (userRole === "admin" || userRole === "super_admin") && (
                <button
                  type="button"
                  onClick={() => { resetOnboardForm(); fetchPendingApplicants(); setIsOnboardOpen(true); }}
                  className="admin-menu-item"
                  style={{ padding: "0.55rem 1.1rem", fontSize: "0.85rem" }}
                  id="instructors-enroll-btn"
                >
                  <UserPlus size={16} />
                  <span>Approve &amp; Onboard New Tutor</span>
                </button>
              )}
            </form>

            {(publicTutorSearch || publicTutorSubject || publicTutorQualification || publicTutorLevel) && !isLoadingPublicTutors && (
              <div style={{ marginTop: "0.85rem", fontSize: "0.82rem", color: "#475569", fontWeight: 600 }}>
                Showing {tutorsList.length}
                {publicTutorTotal !== null && publicTutorTotal > tutorsList.length ? ` of ${publicTutorTotal}` : ""} matching verified tutor{tutorsList.length === 1 ? "" : "s"}
              </div>
            )}
          </div>

          {isLoadingPublicTutors ? (
            <div style={{ textAlign: "center", padding: "3rem 0" }}>
              <div style={{ display: "inline-block", width: "32px", height: "32px", border: "3px solid var(--teal-light)", borderTopColor: "var(--teal)", borderRadius: "50%", animation: "spin 0.75s linear infinite", marginBottom: "0.75rem" }} />
              <p style={{ fontSize: "0.9rem", color: "var(--text-muted)" }}>Loading verified tutors…</p>
            </div>
          ) : tutorsList.length === 0 ? (
            <div style={{ textAlign: "center", padding: "3rem 1.5rem", background: "#f9fafb", borderRadius: "12px", border: "1px dashed var(--border)", margin: "1rem 0" }}>
              <div style={{ width: "48px", height: "48px", borderRadius: "50%", background: "rgba(10,147,150,0.1)", color: "var(--teal)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 0.75rem" }}>
                <GraduationCap size={24} />
              </div>
              <h3 style={{ fontSize: "1.05rem", fontWeight: 700, color: "var(--dark)", marginBottom: "0.35rem" }}>
                {publicTutorSearch || publicTutorSubject || publicTutorQualification || publicTutorLevel ? "No Tutors Found" : "No Verified Tutors Currently Available"}
              </h3>
              <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", maxWidth: "440px", margin: "0 auto 1rem", lineHeight: 1.5 }}>
                {publicTutorSearch || publicTutorSubject || publicTutorQualification || publicTutorLevel
                  ? "Try adjusting your keyword, subject, qualification, or level filter to find available faculty members."
                  : "Our verified faculty roster is updated in real time. Please check back shortly or book a consultation to match with a dedicated tutor."}
              </p>
              {(publicTutorSearch || publicTutorSubject || publicTutorQualification || publicTutorLevel) && (
                <button
                  type="button"
                  onClick={() => {
                    if (tutorSearchTimerRef.current) clearTimeout(tutorSearchTimerRef.current);
                    setPublicTutorSearch("");
                    setPublicTutorSubject("");
                    setPublicTutorQualification("");
                    setPublicTutorLevel("");
                    fetchPublicTutors({ page: 1 });
                  }}
                  style={{ padding: "0.45rem 1rem", borderRadius: "6px", border: "1px solid var(--teal)", background: "transparent", color: "var(--teal)", fontSize: "0.82rem", fontWeight: 600, cursor: "pointer" }}
                >
                  Clear Search Filters
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="grid-4">
                {tutorsList.map((t, i) => {
                  const photoUrl = t.profile_photo_url || null;
                  const initials = t.name ? t.name.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase() : "T";
                  const displayRole = t.headline || (Array.isArray(t.subjects) && t.subjects.length > 0 ? `${t.subjects.slice(0, 2).join(" & ")} • ${t.qualification || "Verified Tutor"}` : "Verified Educator");
                  const rawExp = t.years_of_experience;
                  const experience = rawExp ? (rawExp.toString().toLowerCase().includes("year") || rawExp.toString().toLowerCase().includes("yr") ? rawExp : `${rawExp} yrs exp`) : null;
                  const subjects = Array.isArray(t.subjects) ? t.subjects : [];
                  const levels = Array.isArray(t.levels) ? t.levels : [];

                  return (
                    <div
                      key={t.id ?? i}
                      className="instructor-card"
                      style={{
                        position: "relative",
                        cursor: "pointer",
                        padding: "1.5rem 1.1rem 1.15rem",
                        textAlign: "center",
                        borderRadius: "10px",
                        background: "#fff",
                        border: "1px solid var(--border)",
                        transition: "all 0.25s ease",
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                      }}
                      onClick={() => openPublicTutorDetail(t)}
                    >
                      <div>
                        {t.isNew && (
                          <span style={{ position: "absolute", top: "12px", right: "12px", background: "var(--teal)", color: "#fff", fontSize: "0.68rem", fontWeight: 700, padding: "0.2rem 0.55rem", borderRadius: "12px", boxShadow: "0 2px 6px rgba(0,0,0,0.15)", display: "flex", alignItems: "center", gap: "0.2rem" }}>
                            <Sparkles size={11} /> Newly Enrolled
                          </span>
                        )}

                        {/* Photo Avatar */}
                        <div style={{ width: "86px", height: "86px", borderRadius: "50%", overflow: "hidden", border: "3px solid var(--teal-light)", margin: "0 auto 0.9rem", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--teal-light)", color: "var(--teal)", fontWeight: 800, fontSize: "1.9rem" }}>
                          {photoUrl ? (
                            <img src={photoUrl} alt={t.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                          ) : (
                            initials
                          )}
                        </div>

                        {/* Name */}
                        <h3>{t.name}</h3>

                        {/* Headline / Specialty */}
                        <span className="instructor-role" style={{ display: "block", marginBottom: "0.45rem" }}>
                          {displayRole}
                        </span>

                        {/* Qualification badge */}
                        {t.qualification && (
                          <div style={{ fontSize: "0.73rem", color: "#475569", fontWeight: 600, marginBottom: "0.35rem" }}>
                            🎓 {t.qualification}
                          </div>
                        )}

                        {/* Subjects Taught (truncated safely so the card stays compact) */}
                        {subjects.length > 0 && (
                          <div
                            style={{
                              display: "flex",
                              flexWrap: "wrap",
                              justifyContent: "center",
                              alignItems: "center",
                              gap: "0.3rem",
                              marginTop: "0.35rem",
                            }}
                          >
                            {subjects.slice(0, 2).map((sub, sIdx) => (
                              <span
                                key={sIdx}
                                title={sub}
                                style={{
                                  fontSize: "0.72rem",
                                  background: "rgba(10,147,150,0.08)",
                                  color: "var(--teal)",
                                  padding: "0.15rem 0.45rem",
                                  borderRadius: "4px",
                                  fontWeight: 600,
                                  maxWidth: "130px",
                                  overflow: "hidden",
                                  textOverflow: "ellipsis",
                                  whiteSpace: "nowrap",
                                }}
                              >
                                {sub}
                              </span>
                            ))}
                            {subjects.length > 2 && (
                              <span
                                title={subjects.slice(2).join(", ")}
                                style={{
                                  fontSize: "0.7rem",
                                  background: "#f3f4f6",
                                  color: "#4b5563",
                                  padding: "0.15rem 0.4rem",
                                  borderRadius: "4px",
                                  fontWeight: 600,
                                  whiteSpace: "nowrap",
                                }}
                              >
                                +{subjects.length - 2} more
                              </span>
                            )}
                          </div>
                        )}

                        {/* Compact Meta Badges (Experience & Levels) */}
                        {(experience || levels.length > 0) && (
                          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0.35rem", marginTop: "0.45rem" }}>
                            {experience && (
                              <span style={{ fontSize: "0.7rem", background: "#f3f4f6", color: "#374151", padding: "0.15rem 0.45rem", borderRadius: "4px", fontWeight: 600 }}>
                                {experience}
                              </span>
                            )}
                            {levels.length > 0 && (
                              <span style={{ fontSize: "0.7rem", background: "#f9fafb", border: "1px solid #e5e7eb", color: "#6b7280", padding: "0.15rem 0.45rem", borderRadius: "4px", fontWeight: 500 }}>
                                {levels.slice(0, 2).join(" • ")}
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Card Action Bar: View Credentials & Enroll */}
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "0.5rem",
                          marginTop: "1rem",
                          paddingTop: "0.85rem",
                          borderTop: "1px solid #f1f5f9",
                        }}
                      >
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openPublicTutorDetail(t);
                          }}
                          style={{
                            flex: 1,
                            padding: "0.48rem 0.6rem",
                            borderRadius: "6px",
                            border: "1px solid #e2e8f0",
                            background: "#f8fafc",
                            color: "#475569",
                            fontSize: "0.76rem",
                            fontWeight: 600,
                            cursor: "pointer",
                            transition: "background 0.15s",
                          }}
                        >
                          Profile
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEnrollWithTutor(t);
                          }}
                          style={{
                            flex: 1.35,
                            padding: "0.48rem 0.75rem",
                            borderRadius: "6px",
                            border: "none",
                            background: "linear-gradient(135deg, #20b2a4 0%, #0d9488 100%)",
                            color: "#fff",
                            fontSize: "0.78rem",
                            fontWeight: 700,
                            cursor: "pointer",
                            display: "inline-flex",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: "0.35rem",
                            boxShadow: "0 2px 8px rgba(13,148,136,0.22)",
                            transition: "transform 0.15s, box-shadow 0.15s",
                          }}
                        >
                          <GraduationCap size={14} />
                          <span>Enroll</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Search Pagination */}
              {publicTutorLastPage > 1 && (
                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "0.6rem", marginTop: "1.75rem" }}>
                  <button
                    type="button"
                    disabled={publicTutorPage <= 1 || isLoadingPublicTutors}
                    onClick={() =>
                      fetchPublicTutors({
                        keyword: publicTutorSearch,
                        subject: publicTutorSubject,
                        qualification: publicTutorQualification,
                        level: publicTutorLevel,
                        page: publicTutorPage - 1,
                      })
                    }
                    style={{
                      padding: "0.45rem 0.9rem",
                      borderRadius: "6px",
                      border: "1px solid var(--border)",
                      background: "#fff",
                      color: publicTutorPage <= 1 ? "#cbd5e1" : "var(--dark)",
                      fontSize: "0.8rem",
                      fontWeight: 600,
                      cursor: publicTutorPage <= 1 ? "not-allowed" : "pointer",
                    }}
                  >
                    ‹ Previous
                  </button>
                  <span style={{ fontSize: "0.8rem", color: "#64748b", fontWeight: 600 }}>
                    Page {publicTutorPage} of {publicTutorLastPage}
                  </span>
                  <button
                    type="button"
                    disabled={publicTutorPage >= publicTutorLastPage || isLoadingPublicTutors}
                    onClick={() =>
                      fetchPublicTutors({
                        keyword: publicTutorSearch,
                        subject: publicTutorSubject,
                        qualification: publicTutorQualification,
                        level: publicTutorLevel,
                        page: publicTutorPage + 1,
                      })
                    }
                    style={{
                      padding: "0.45rem 0.9rem",
                      borderRadius: "6px",
                      border: "1px solid var(--border)",
                      background: "#fff",
                      color: publicTutorPage >= publicTutorLastPage ? "#cbd5e1" : "var(--dark)",
                      fontSize: "0.8rem",
                      fontWeight: 600,
                      cursor: publicTutorPage >= publicTutorLastPage ? "not-allowed" : "pointer",
                    }}
                  >
                    Next ›
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* ── Testimonials ── */}
      <section className="testimonials-section" id="testimonials">
        <div className="container">
          <div className="section-header">
            <h2>What Families Say About Us</h2>
            <p>Over 1,200 families across Canada, USA and the UK trust Samin Home Tutors to guide their children to academic excellence.</p>
          </div>
          <div className="grid-3">
            {testimonials.map((t, i) => (
              <div key={i} className="testimonial-card">
                <div style={{ marginBottom: "0.75rem" }}>
                  {[...Array(t.stars)].map((_, j) => (
                    <Star key={j} size={14} fill="#f5a623" color="#f5a623" style={{ display: "inline" }} />
                  ))}
                </div>
                <p className="testimonial-text">&ldquo;{t.text}&rdquo;</p>
                <div className="testimonial-author">
                  <Image src={t.img} alt={t.name} width={44} height={44} style={{ borderRadius: "50%", objectFit: "cover", border: "2px solid var(--teal-light)", flexShrink: 0 }} />
                  <div className="testimonial-author-info">
                    <h4>{t.name}</h4>
                    <span>{t.role}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── App Banner ── */}
      <section className="app-section">
        <Image src="/images/hero-conference.jpg" alt="Access anywhere" fill className="app-bg" style={{ objectFit: "cover", filter: "brightness(0.35)" }} />
        <div className="container app-content">
          <h2>Access your lessons anytime, anywhere.</h2>
          <div className="app-badges">
            <a href="#" className="app-badge" aria-label="Get it on Google Play">
              <span style={{ fontSize: "1.8rem" }}>▶</span>
              <div className="app-badge-text">
                <span>GET IT ON</span>
                <span>Google Play</span>
              </div>
            </a>
            <a href="#" className="app-badge" aria-label="Download on App Store">
              <span style={{ fontSize: "1.8rem" }}>📱</span>
              <div className="app-badge-text">
                <span>Available on the</span>
                <span>App Store</span>
              </div>
            </a>
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className="faq-section" id="faqs">
        <div className="container" style={{ maxWidth: "760px" }}>
          <div className="section-header">
            <h2>Frequently Asked Questions</h2>
            <p>Have a question? We have got you covered.</p>
          </div>
          {faqs.map((faq, i) => (
            <div key={i} className="faq-item">
              <button
                className={`faq-question ${activeFaq === i ? "open" : ""}`}
                onClick={() => setActiveFaq(activeFaq === i ? null : i)}
              >
                {faq.q}
                <ChevronDown size={18} className={`faq-chevron ${activeFaq === i ? "rotated" : ""}`} />
              </button>
              {activeFaq === i && (
                <div className="faq-answer">{faq.a}</div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="site-footer" id="contact">
        <div className="container">
          <div className="footer-grid">
            {/* About */}
            <div className="footer-col">
              <h4>About Samin Tutors</h4>
              <p>We are a world-class online tutoring platform connecting ambitious students across Canada, USA and the UK with elite subject specialists from top universities.</p>
              <p style={{ marginTop: "0.75rem" }}>Rated <strong style={{ color: "var(--teal)" }}>4.9 / 5</strong> by over 1,200 families.</p>
            </div>

            {/* Get in touch */}
            <div className="footer-col">
              <h4>Get In Touch</h4>
              <div className="footer-contact-item">
                <MapPin size={15} />
                <span>Serving Canada 🇨🇦, USA 🇺🇸 &amp; UK 🇬🇧 — fully online</span>
              </div>
              <div className="footer-contact-item">
                <Phone size={15} />
                <a href="https://wa.me/2347059655382?text=Hello%20Samin%20Home%20Tutors!%20%F0%9F%8E%93%0A%0AI%20found%20your%20website%20and%20I%E2%80%99m%20interested%20in%20booking%20a%20FREE%20trial%20lesson.%0A%0APlease%20could%20you%20help%20me%20with%20more%20information%20about%3A%0A%E2%80%A2%20Available%20tutors%0A%E2%80%A2%20Subjects%20%26%20levels%20covered%0A%E2%80%A2%20Pricing%20%26%20scheduling%0A%0AThank%20you!" target="_blank" rel="noopener noreferrer" style={{ color: "var(--text-muted)", textDecoration: "none" }}>WhatsApp: +234 705 965 5382</a>
              </div>
              <div className="footer-contact-item">
                <Mail size={15} />
                <a href="mailto:saminhometutors@gmail.com" style={{ color: "var(--text-muted)", textDecoration: "none" }}>saminhometutors@gmail.com</a>
              </div>
            </div>

            {/* Links */}
            <div className="footer-col">
              <h4>Useful Links</h4>
              <ul className="footer-links">
                {["#courses", "#instructors", "#faqs", "#contact"].map((href) => (
                  <li key={href}>
                    <a href={href}>› {href.replace("#", "").charAt(0).toUpperCase() + href.slice(2)}</a>
                  </li>
                ))}
                <li>
                  {isAdminLoggedIn ? (
                    <a href={userRole === "tutor" ? "/tutor/dashboard" : "/admin/dashboard"}>
                      › {userRole === "tutor" ? "Tutor Portal" : "Admin Portal"}
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setAdminLoginError(null);
                        setIsAdminLoginOpen(true);
                      }}
                    >
                      › Login
                    </button>
                  )}
                </li>
                <li>
                  <a href="/student/dashboard">› Student &amp; Parent Portal</a>
                </li>
              </ul>
              </div>

            {/* Newsletter */}
            <div className="footer-col">
              <h4>Subscribe Newsletter</h4>
              <p>Get the latest study tips, free resources and exclusive offers delivered to your inbox.</p>
              <div className="newsletter-input">
                <input type="email" placeholder="Enter Your E-mail" />
                <button aria-label="Subscribe">
                  <Send size={15} />
                </button>
              </div>
            </div>
          </div>

          <div className="footer-bottom">
            © {new Date().getFullYear()} Samin Home Tutors. All rights reserved. &nbsp;|&nbsp; Serving Canada, USA &amp; UK
          </div>
        </div>
      </footer>

      {/* ── Scroll to top ── */}
      <button className="scroll-top" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} aria-label="Scroll to top">
        ▲
      </button>

      {/* ── Register Modal (wide, dual-tab: Student & Tutor) ── */}
      {isModalOpen && (
        <div
          className="modal-overlay"
          onClick={() => { setIsModalOpen(false); setBookingError(null); setApplyError(null); }}
        >
          <div
            className="modal-box"
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: "680px", width: "95vw", maxHeight: "92vh", overflowY: "auto" }}
          >
            {/* ── Header with tab switcher ── */}
            <div
              className="modal-header"
              style={{
                background: "#ffffff",
                color: "#0f172a",
                borderBottom: "1.5px solid #e2e8f0",
                padding: "1.1rem 1.6rem",
                display: "flex",
                flexWrap: "wrap",
                gap: "1rem",
                alignItems: "center",
                justifyContent: "space-between",
                borderRadius: "8px 8px 0 0",
              }}
            >
              {/* Title & Description */}
              <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
                <div
                  style={{
                    width: "36px",
                    height: "36px",
                    borderRadius: "8px",
                    background: "rgba(32, 178, 164, 0.12)",
                    color: "#0d9488",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <Sparkles size={18} />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: "1.05rem", fontWeight: 800, color: "#0f172a" }}>
                    {registerModalTab === "student" ? "Register as Student / Parent" : "Apply to Become a Tutor"}
                  </h3>
                  <p style={{ margin: "0.15rem 0 0", fontSize: "0.78rem", color: "#64748b" }}>
                    {registerModalTab === "student"
                      ? "Book your 1-on-1 trial lesson with top university specialists"
                      : "Join our distinguished faculty of expert online tutors"}
                  </p>
                </div>
              </div>

              {/* Segmented Pill Control Track */}
              <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
                <div
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    background: "#f1f5f9",
                    padding: "4px",
                    borderRadius: "32px",
                    border: "1.5px solid #cbd5e1",
                    gap: "4px",
                    boxShadow: "inset 0 1px 3px rgba(0,0,0,0.06)",
                  }}
                >
                  {/* Tab 1: Student / Parent */}
                  <button
                    type="button"
                    onClick={() => {
                      setRegisterModalTab("student");
                      setBookingSuccess(false);
                      setBookingError(null);
                    }}
                    style={{
                      padding: registerModalTab === "student" ? "0.52rem 1.35rem" : "0.52rem 1.1rem",
                      borderRadius: "28px",
                      border: registerModalTab === "student" ? "none" : "1px solid #cbd5e1",
                      background:
                        registerModalTab === "student"
                          ? "linear-gradient(135deg, #0d9488 0%, #14b8a6 100%)"
                          : "#ffffff",
                      color: registerModalTab === "student" ? "#ffffff" : "#334155",
                      fontWeight: 700,
                      fontSize: "0.84rem",
                      cursor: "pointer",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "0.45rem",
                      boxShadow:
                        registerModalTab === "student"
                          ? "0 3px 10px rgba(13, 148, 136, 0.35)"
                          : "0 1px 2px rgba(0,0,0,0.06)",
                      transition: "all 0.2s ease",
                    }}
                    onMouseEnter={(e) => {
                      if (registerModalTab !== "student") {
                        e.currentTarget.style.borderColor = "#0d9488";
                        e.currentTarget.style.color = "#0d9488";
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (registerModalTab !== "student") {
                        e.currentTarget.style.borderColor = "#cbd5e1";
                        e.currentTarget.style.color = "#334155";
                      }
                    }}
                  >
                    <GraduationCap size={15} />
                    <span>Student / Parent</span>
                    {registerModalTab === "student" ? (
                      <span
                        style={{
                          fontSize: "0.68rem",
                          background: "rgba(255, 255, 255, 0.25)",
                          padding: "0.12rem 0.45rem",
                          borderRadius: "10px",
                          fontWeight: 700,
                          letterSpacing: "0.02em",
                        }}
                      >
                        Active
                      </span>
                    ) : (
                      <span
                        style={{
                          fontSize: "0.68rem",
                          background: "#f0fdfa",
                          color: "#0d9488",
                          border: "1px solid #99f6e4",
                          padding: "0.12rem 0.45rem",
                          borderRadius: "10px",
                          fontWeight: 700,
                        }}
                      >
                        Switch ⇄
                      </span>
                    )}
                  </button>

                  {/* Tab 2: Become a Tutor */}
                  <button
                    type="button"
                    onClick={() => {
                      setRegisterModalTab("tutor");
                      setApplySuccess(false);
                      setApplyError(null);
                    }}
                    style={{
                      padding: registerModalTab === "tutor" ? "0.52rem 1.35rem" : "0.52rem 1.1rem",
                      borderRadius: "28px",
                      border: registerModalTab === "tutor" ? "none" : "1px solid #cbd5e1",
                      background:
                        registerModalTab === "tutor"
                          ? "linear-gradient(135deg, #0d9488 0%, #14b8a6 100%)"
                          : "#ffffff",
                      color: registerModalTab === "tutor" ? "#ffffff" : "#334155",
                      fontWeight: 700,
                      fontSize: "0.84rem",
                      cursor: "pointer",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "0.45rem",
                      boxShadow:
                        registerModalTab === "tutor"
                          ? "0 3px 10px rgba(13, 148, 136, 0.35)"
                          : "0 1px 2px rgba(0,0,0,0.06)",
                      transition: "all 0.2s ease",
                    }}
                    onMouseEnter={(e) => {
                      if (registerModalTab !== "tutor") {
                        e.currentTarget.style.borderColor = "#0d9488";
                        e.currentTarget.style.color = "#0d9488";
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (registerModalTab !== "tutor") {
                        e.currentTarget.style.borderColor = "#cbd5e1";
                        e.currentTarget.style.color = "#334155";
                      }
                    }}
                  >
                    <UserPlus size={15} />
                    <span>Become a Tutor</span>
                    {registerModalTab === "tutor" ? (
                      <span
                        style={{
                          fontSize: "0.68rem",
                          background: "rgba(255, 255, 255, 0.25)",
                          padding: "0.12rem 0.45rem",
                          borderRadius: "10px",
                          fontWeight: 700,
                          letterSpacing: "0.02em",
                        }}
                      >
                        Active
                      </span>
                    ) : (
                      <span
                        style={{
                          fontSize: "0.68rem",
                          background: "#f0fdfa",
                          color: "#0d9488",
                          border: "1px solid #99f6e4",
                          padding: "0.12rem 0.45rem",
                          borderRadius: "10px",
                          fontWeight: 700,
                        }}
                      >
                        Switch ⇄
                      </span>
                    )}
                  </button>
                </div>

                {/* Close modal X button */}
                <button
                  className="modal-close"
                  onClick={() => {
                    setIsModalOpen(false);
                    setBookingError(null);
                    setApplyError(null);
                  }}
                  aria-label="Close modal"
                  style={{
                    background: "#f1f5f9",
                    border: "1px solid #cbd5e1",
                    color: "#475569",
                    borderRadius: "50%",
                    width: "32px",
                    height: "32px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "#e2e8f0";
                    e.currentTarget.style.color = "#0f172a";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "#f1f5f9";
                    e.currentTarget.style.color = "#475569";
                  }}
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* ═══════════════════ STUDENT TAB ═══════════════════ */}
            {registerModalTab === "student" && (
              <div className="modal-body" style={{ paddingBottom: "2rem" }}>
                {bookingSuccess ? (
                  <div style={{ textAlign: "center", padding: "2.5rem 1rem" }}>
                    <div style={{ fontSize: "3rem", marginBottom: "0.5rem" }}>🎉</div>
                    <h3 style={{ color: "#0f172a", marginBottom: "0.5rem", fontWeight: 800, fontSize: "1.35rem" }}>Registration Successful!</h3>
                    <p style={{ color: "#64748b", fontSize: "0.95rem", lineHeight: 1.6, maxWidth: "480px", margin: "0 auto 1.75rem" }}>
                      Thank you for registering with Samin Home Tutors! Your application has been received, and our admissions team will contact you shortly regarding the progress of your registration and tutor matching.
                    </p>

                    <div style={{ display: "flex", gap: "0.75rem", justifyContent: "center" }}>
                      <button
                        className="btn-enroll"
                        style={{ padding: "0.65rem 2rem", fontSize: "0.95rem", fontWeight: 700 }}
                        onClick={() => {
                          setIsModalOpen(false);
                          setBookingSuccess(false);
                          setBookingError(null);
                        }}
                      >
                        Close
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit}>
                    {bookingError && (
                      <div style={{ background: "#fef2f2", border: "1px solid #fecaca", color: "#991b1b", padding: "0.65rem 0.9rem", borderRadius: "8px", fontSize: "0.83rem", marginBottom: "1rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                        <AlertCircle size={15} style={{ flexShrink: 0 }} /><span>{bookingError}</span>
                      </div>
                    )}

                    {/* 2-column grid */}
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.8rem 1.2rem" }}>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label htmlFor="reg-studentName">Student Name *</label>
                        <input id="reg-studentName" className="form-control" required placeholder="Student's full name" value={form.studentName} onChange={(e) => setForm({ ...form, studentName: e.target.value })} />
                      </div>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label htmlFor="reg-parentName">Parent / Guardian Name</label>
                        <input id="reg-parentName" className="form-control" placeholder="Guardian's full name" value={form.parentName} onChange={(e) => setForm({ ...form, parentName: e.target.value })} />
                      </div>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label htmlFor="reg-email">Parent Email</label>
                        <input id="reg-email" type="email" className="form-control" placeholder="parent@email.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                      </div>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label htmlFor="reg-phone">Phone / WhatsApp</label>
                        <input id="reg-phone" className="form-control" placeholder="+1 / +44 / +234..." value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                      </div>
                      <div className="form-group" style={{ gridColumn: "span 2", marginBottom: 0 }}>
                        <label htmlFor="reg-level">Level / Grade *</label>
                        <select id="reg-level" className="form-control" required value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })}>
                          {availableLevels.map((lvl) => <option key={lvl} value={lvl}>{lvl}</option>)}
                        </select>
                      </div>
                    </div>

                    {/* Subjects row */}
                    <div className="form-group" style={{ marginTop: "0.8rem" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.4rem" }}>
                        <label style={{ margin: 0 }}>Subjects Needed * <span style={{ fontWeight: 400, color: "#94a3b8" }}>(tap to select)</span></label>
                        <span style={{ fontSize: "0.75rem", color: "#20b2a4", fontWeight: 700 }}>{form.subjects.length} selected</span>
                      </div>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
                        {availableSubjects.map((s) => {
                          const checked = form.subjects.includes(s);
                          return (
                            <button type="button" key={s} onClick={() => toggleBookingSubject(s)} className={`tag-badge ${checked ? "selected" : ""}`} aria-pressed={checked}>
                              <span className="checkbox-indicator">{checked ? "✓" : ""}</span><span>{s}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Notes row */}
                    <div className="form-group">
                      <label htmlFor="reg-notes">Additional Notes</label>
                      <textarea id="reg-notes" className="form-control" rows={2} placeholder="Current level, targets, specific concerns..." value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
                    </div>

                    <button type="submit" className="btn-submit" disabled={bookingLoading} style={{ opacity: bookingLoading ? 0.7 : 1, cursor: bookingLoading ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem" }}>
                      {bookingLoading ? (
                        <><span style={{ display: "inline-block", width: "1rem", height: "1rem", border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} /><span>Registering...</span></>
                      ) : (
                        <><GraduationCap size={16} /><span>🎓 Register as Student</span></>
                      )}
                    </button>
                  </form>
                )}
              </div>
            )}

            {/* ═══════════════════ TUTOR TAB ═══════════════════ */}
            {registerModalTab === "tutor" && (
              <div className="modal-body" style={{ paddingBottom: "2rem" }}>
                {applySuccess ? (
                  <div style={{ textAlign: "center", padding: "2rem 0" }}>
                    <div style={{ width: "4.5rem", height: "4.5rem", borderRadius: "50%", background: "#f0fdfa", border: "2px solid #20b2a4", color: "#20b2a4", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 1.2rem" }}>
                      <CheckCircle2 size={38} />
                    </div>
                    <h3 style={{ color: "#0f172a", fontSize: "1.25rem", fontWeight: 800, marginBottom: "0.4rem" }}>Application Submitted! 🎉</h3>
                    <p style={{ color: "#64748b", fontSize: "0.88rem", maxWidth: "440px", margin: "0 auto 1.5rem", lineHeight: 1.6 }}>
                      {applySuccessMsg || "Tutor application submitted successfully. If your application is accepted, our admin team will reach out to you with your login details."}
                    </p>
                    <div style={{ display: "flex", gap: "0.75rem", justifyContent: "center", flexWrap: "wrap" }}>
                      <button className="btn-enroll" style={{ background: "var(--teal)", color: "#fff", border: "none" }} onClick={() => { setIsModalOpen(false); setApplySuccess(false); setApplyError(null); }}>Done</button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleApplySubmit}>
                    {applyError && (
                      <div style={{ background: "#fef2f2", border: "1px solid #fca5a5", borderRadius: "8px", padding: "0.65rem 0.9rem", marginBottom: "1rem", fontSize: "0.83rem", color: "#b91c1c", display: "flex", alignItems: "flex-start", gap: "0.5rem" }}>
                        <span>⚠️</span><span style={{ flex: 1, lineHeight: 1.4 }}>{applyError}</span>
                      </div>
                    )}

                    {/* 2-column grid */}
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.6rem 1.2rem" }}>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label htmlFor="apply-name">Full Name *</label>
                        <input id="apply-name" className="form-control" required placeholder="Your full name" value={applyForm.name} onChange={(e) => setApplyForm({ ...applyForm, name: e.target.value })} />
                      </div>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label htmlFor="apply-email">Email Address *</label>
                        <input id="apply-email" type="email" className="form-control" required placeholder="you@email.com" value={applyForm.email} onChange={(e) => setApplyForm({ ...applyForm, email: e.target.value })} />
                      </div>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label htmlFor="apply-phone">Phone / WhatsApp</label>
                        <input id="apply-phone" className="form-control" placeholder="+1 / +44 / +234 ..." value={applyForm.phone} onChange={(e) => setApplyForm({ ...applyForm, phone: e.target.value })} />
                      </div>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label htmlFor="apply-degree">Highest Qualification *</label>
                        <select id="apply-degree" className="form-control" required value={applyForm.degree} onChange={(e) => setApplyForm({ ...applyForm, degree: e.target.value })}>
                          <option value="">— Select qualification —</option>
                          {QUALIFICATIONS_LIST.map((q) => <option key={q.code} value={q.code}>{q.code} — {q.name}</option>)}
                        </select>
                      </div>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label htmlFor="apply-exp">Years of Experience</label>
                        <input id="apply-exp" type="number" min="0" max="60" step="1" className="form-control" placeholder="e.g. 3" value={applyForm.experience} onChange={(e) => setApplyForm({ ...applyForm, experience: e.target.value.replace(/\D/g, "") })} />
                      </div>
                    </div>

                    {/* Subjects */}
                    <div className="form-group" style={{ marginTop: "0.8rem" }}>
                      <label>Subjects You Can Teach <span style={{ fontWeight: 400, color: "#94a3b8" }}>(tap to select)</span></label>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", marginTop: "0.35rem" }}>
                        {["Science","English","Mathematics","Physics","Chemistry","Biology","Economics","Geography","Computer Science"].map((sub) => (
                          <button key={sub} type="button" onClick={() => toggleApplySubject(sub)}
                            style={{ padding: "0.3rem 0.75rem", borderRadius: "20px", fontSize: "0.78rem", fontWeight: 600, cursor: "pointer", border: applyForm.subjects.includes(sub) ? "2px solid var(--teal)" : "1.5px solid var(--border)", background: applyForm.subjects.includes(sub) ? "var(--teal-light)" : "#fff", color: applyForm.subjects.includes(sub) ? "var(--teal-dark)" : "var(--text-muted)", transition: "all 0.15s" }}>
                            {applyForm.subjects.includes(sub) ? "✓ " : ""}{sub}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Levels */}
                    <div className="form-group">
                      <label>Levels You Can Teach <span style={{ fontWeight: 400, color: "#94a3b8" }}>(tap to select)</span></label>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", marginTop: "0.35rem" }}>
                        {availableLevels.map((lvl) => (
                          <button key={lvl} type="button" onClick={() => toggleApplyLevel(lvl)}
                            style={{ padding: "0.3rem 0.75rem", borderRadius: "20px", fontSize: "0.78rem", fontWeight: 600, cursor: "pointer", border: applyForm.levels.includes(lvl) ? "2px solid var(--teal)" : "1.5px solid var(--border)", background: applyForm.levels.includes(lvl) ? "var(--teal-light)" : "#fff", color: applyForm.levels.includes(lvl) ? "var(--teal-dark)" : "var(--text-muted)", transition: "all 0.15s" }}>
                            {applyForm.levels.includes(lvl) ? "✓ " : ""}{lvl}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Bio */}
                    <div className="form-group">
                      <label htmlFor="apply-bio">Tell Us About Yourself</label>
                      <textarea id="apply-bio" className="form-control" rows={2} placeholder="Teaching background, style, achievements, availability..." value={applyForm.notes} onChange={(e) => setApplyForm({ ...applyForm, notes: e.target.value })} />
                    </div>

                    <button type="submit" className="btn-submit" disabled={applyLoading} style={{ opacity: applyLoading ? 0.75 : 1, cursor: applyLoading ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem" }}>
                      {applyLoading ? (
                        <><span style={{ display: "inline-block", width: "1rem", height: "1rem", border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} /><span>Submitting...</span></>
                      ) : (
                        <><span>🎓</span><span>Submit My Application</span></>
                      )}
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Admin Login Dialogue ── */}
      {isAdminLoginOpen && (
        <div className="modal-overlay">
          <div className="modal-box" style={{ overflow: "hidden" }}>
            <div className="modal-header">
              <h2>
                <Lock size={18} style={{ display: "inline", marginRight: "0.5rem" }} />
                Login
              </h2>
              <button className="modal-close" onClick={() => setIsAdminLoginOpen(false)} aria-label="Close modal">
                <X size={15} />
              </button>
            </div>

            <div className="modal-body">
              {adminLoginSuccess ? (
                <div style={{ textAlign: "center", padding: "1.5rem 0" }}>
                  <div style={{ width: "3.5rem", height: "3.5rem", borderRadius: "50%", background: "var(--teal-light)", border: "2px solid var(--teal)", color: "var(--teal)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 1rem" }}>
                    <CheckCircle2 size={32} />
                  </div>
                  <h3 style={{ color: "var(--dark)", fontSize: "1.25rem", fontWeight: 800, marginBottom: "0.4rem" }}>
                    Authentication Successful!
                  </h3>
                  <p style={{ color: "var(--text-muted)", fontSize: "0.88rem", maxWidth: "420px", margin: "0 auto 1.5rem" }}>
                    Redirecting you to the <strong>Admin Dashboard</strong>...
                  </p>
                  <div style={{ display: "flex", gap: "0.75rem", justifyContent: "center", flexWrap: "wrap" }}>
                    <a
                      href="/admin/dashboard"
                      className="btn-enroll"
                      style={{ textDecoration: "none", display: "inline-flex", alignItems: "center", gap: "0.4rem" }}
                    >
                      <ShieldCheck size={16} />
                      <span>Open Admin Dashboard Now</span>
                    </a>
                  </div>
                </div>
              ) : (
                <div>

                  {adminLoginError && (
                    <div style={{ padding: "0.65rem 0.85rem", background: "#fef2f2", border: "1px solid #fca5a5", borderRadius: "6px", color: "#b91c1c", fontSize: "0.82rem", display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1rem" }}>
                      <AlertCircle size={15} style={{ flexShrink: 0 }} />
                      <span>{adminLoginError}</span>
                    </div>
                  )}

                  <form onSubmit={handleAdminLoginSubmit}>
                    <div className="form-group">
                      <label htmlFor="adminEmail">Username or Email</label>
                      <div className="password-input-wrap">
                        <input
                          id="adminEmail"
                          type="text"
                          required
                          placeholder="e.g. liam.jenkins or name@example.com"
                          className="form-control"
                          value={adminEmail}
                          onChange={(e) => setAdminEmail(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.4rem" }}>
                        <label htmlFor="adminPassword" style={{ margin: 0 }}>Password</label>
                        <Link
                          href="/forgot-password"
                          onClick={() => setIsAdminLoginOpen(false)}
                          style={{ fontSize: "0.78rem", color: "var(--teal)", textDecoration: "none", fontWeight: 600 }}
                        >
                          Forgot password?
                        </Link>
                      </div>
                      <div className="password-input-wrap">
                        <input
                          id="adminPassword"
                          type={showAdminPassword ? "text" : "password"}
                          required
                          placeholder="••••••••••••"
                          className="form-control"
                          value={adminPassword}
                          onChange={(e) => setAdminPassword(e.target.value)}
                        />
                        <button
                          type="button"
                          className="password-toggle-btn"
                          onClick={() => setShowAdminPassword(!showAdminPassword)}
                          aria-label={showAdminPassword ? "Hide password" : "Show password"}
                        >
                          {showAdminPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="btn-submit"
                      disabled={adminLoginLoading}
                      style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem" }}
                    >
                      {adminLoginLoading ? (
                        <>
                          <span style={{ display: "inline-block", width: "1rem", height: "1rem", border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
                          <span>Verifying Access...</span>
                        </>
                      ) : (
                        <>
                          <Lock size={15} />
                          <span>Sign In</span>
                        </>
                      )}
                    </button>

                    <div style={{ marginTop: "1rem", textAlign: "center", fontSize: "0.82rem", color: "var(--text-muted)" }}>
                      <span>New to Samin Tutors? </span>
                      <button
                        type="button"
                        onClick={() => {
                          setIsAdminLoginOpen(false);
                          openStudentRegisterModal();
                        }}
                        style={{
                          background: "none",
                          border: "none",
                          color: "var(--teal)",
                          fontWeight: 700,
                          cursor: "pointer",
                          padding: 0,
                          fontSize: "inherit",
                          textDecoration: "underline",
                        }}
                      >
                        Create an Account
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      {/* ── Approve & Onboard Tutor Dialogue (Admin) ── */}
      {isOnboardOpen && (
        <div className="modal-overlay" onClick={() => setIsOnboardOpen(false)}>
          <div className="modal-box modal-box-lg" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>
                <UserPlus size={18} style={{ display: "inline", marginRight: "0.5rem" }} />
                Approve &amp; Onboard Tutor
              </h2>
              <button className="modal-close" onClick={() => setIsOnboardOpen(false)} aria-label="Close modal">
                <X size={15} />
              </button>
            </div>

            <div className="modal-body">
              {onboardSuccess ? (
                <div style={{ textAlign: "center", padding: "1.5rem 0" }}>
                  <div style={{ width: "4rem", height: "4rem", borderRadius: "50%", background: "var(--teal-light)", border: "2px solid var(--teal)", color: "var(--teal)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 1rem" }}>
                    <CheckCircle2 size={36} />
                  </div>
                  <h3 style={{ color: "var(--dark)", fontSize: "1.3rem", fontWeight: 800, marginBottom: "0.4rem" }}>
                    Tutor Successfully Enrolled! 🎉
                  </h3>
                  <p style={{ color: "var(--text-muted)", fontSize: "0.9rem", maxWidth: "460px", margin: "0 auto 1.5rem" }}>
                    <strong>{onboardedTutorName}</strong> has been approved and added to the official live Samin Tutors roster.
                  </p>

                  <div style={{ background: "var(--bg-light)", border: "1px solid var(--border)", borderRadius: "10px", padding: "1.2rem", maxWidth: "440px", margin: "0 auto 1.5rem", textAlign: "left", display: "flex", alignItems: "center", gap: "1rem" }}>
                    <Image src={tutorForm.img} alt={onboardedTutorName} width={64} height={64} style={{ borderRadius: "50%", objectFit: "cover", border: "2px solid var(--teal)", flexShrink: 0 }} />
                    <div>
                      <div style={{ fontWeight: 800, fontSize: "0.95rem", color: "var(--dark)" }}>{onboardedTutorName}</div>
                      <div style={{ fontSize: "0.8rem", color: "var(--teal-dark)", fontWeight: 600 }}>{tutorForm.subjects.join(", ")}</div>
                      <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{tutorForm.degree} • {tutorForm.curriculum}</div>
                      <div style={{ marginTop: "0.35rem", display: "flex", flexWrap: "wrap", gap: "0.3rem" }}>
                        <span style={{ fontSize: "0.68rem", background: "var(--teal-light)", color: "var(--teal-dark)", padding: "0.15rem 0.45rem", borderRadius: "4px", fontWeight: 700 }}>✓ DBS Cleared</span>
                        <span style={{ fontSize: "0.68rem", background: "#fef3c7", color: "#b45309", padding: "0.15rem 0.45rem", borderRadius: "4px", fontWeight: 700 }}>{tutorForm.rate}</span>
                        {tutorForm.levels.map((lvl) => (
                          <span key={lvl} style={{ fontSize: "0.68rem", background: "#f1f5f9", color: "#475569", padding: "0.15rem 0.45rem", borderRadius: "4px", fontWeight: 600 }}>
                            {lvl}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: "flex", gap: "0.75rem", justifyContent: "center", flexWrap: "wrap" }}>
                    <a
                      href="#instructors"
                      onClick={() => setIsOnboardOpen(false)}
                      className="btn-enroll"
                    >
                      View on Live Website ›
                    </a>
                    <button
                      className="btn-enroll"
                      onClick={resetOnboardForm}
                      style={{ background: "transparent", color: "var(--dark)", border: "1px solid var(--border)" }}
                    >
                      <Plus size={15} />
                      <span>Onboard Another Tutor</span>
                    </button>
                    <button
                      onClick={() => setIsOnboardOpen(false)}
                      style={{ padding: "0.6rem 1.2rem", background: "transparent", border: "1px solid var(--border)", borderRadius: "4px", color: "var(--dark)", cursor: "pointer", fontWeight: 600, fontSize: "0.85rem" }}
                    >
                      Done
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleOnboardTutorSubmit}>
                  {onboardError && (
                    <div style={{ background: "#fef2f2", border: "1px solid #fca5a5", borderRadius: "8px", padding: "0.65rem 0.9rem", marginBottom: "1rem", fontSize: "0.83rem", color: "#b91c1c", display: "flex", alignItems: "flex-start", gap: "0.5rem" }}>
                      <span>⚠️</span><span style={{ flex: 1, lineHeight: 1.4 }}>{onboardError}</span>
                    </div>
                  )}

                  {/* Applicant Picker */}
                  {isLoadingApplicants ? (
                    <div style={{ marginBottom: "1.2rem", background: "#f8fafc", border: "1px solid var(--border)", borderRadius: "8px", padding: "0.9rem 1rem", fontSize: "0.82rem", color: "var(--text-muted)" }}>
                      Loading pending tutor applicants…
                    </div>
                  ) : applicantsList.length > 0 && (
                    <div style={{ marginBottom: "1.2rem", background: "linear-gradient(135deg,#f0fdf9,#e6f7f5)", border: "1px solid var(--teal)", borderRadius: "8px", padding: "0.9rem 1rem" }}>
                      <div style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--teal-dark)", marginBottom: "0.6rem", display: "flex", alignItems: "center", gap: "0.4rem" }}>
                        <span>📋</span>
                        <span>Pending Applicants ({applicantsList.length}) — Select to auto-fill form</span>
                      </div>
                      <div style={{ display: "flex", flexDirection: "column", gap: "0.45rem", maxHeight: "180px", overflowY: "auto" }}>
                        {applicantsList.map((app) => (
                          <button
                            key={app.id}
                            type="button"
                            onClick={() => {
                              setSelectedApplicantId(app.id);
                              setTutorForm({
                                name: app.name,
                                email: app.email,
                                phone: app.phone || "",
                                subjects: app.subjects,
                                degree: app.degree,
                                curriculum: app.curriculum || "UK GCSE & A-Level 🇬🇧",
                                levels: app.levels,
                                rate: app.rate || "£45 / hour",
                                img: app.img || "/images/tutor-1.jpg",
                                dbsVerified: false,
                                notes: app.notes || "",
                              });
                            }}
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "0.6rem",
                              padding: "0.5rem 0.7rem",
                              borderRadius: "6px",
                              border: selectedApplicantId === app.id ? "2px solid var(--teal)" : "1.5px solid var(--border)",
                              background: selectedApplicantId === app.id ? "rgba(32,178,164,0.12)" : "#fff",
                              cursor: "pointer",
                              textAlign: "left",
                            }}
                          >
                            <div style={{ width: "36px", height: "36px", borderRadius: "50%", background: "var(--teal)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: "0.9rem", flexShrink: 0 }}>
                              {app.name.charAt(0).toUpperCase()}
                            </div>
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div style={{ fontWeight: 700, fontSize: "0.85rem", color: "var(--dark)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{app.name}</div>
                              <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{app.email} · {app.subjects.join(", ")}</div>
                            </div>
                            {app.appliedAt && <span style={{ fontSize: "0.7rem", color: "var(--text-muted)", flexShrink: 0 }}>{app.appliedAt}</span>}
                            {selectedApplicantId === app.id && <span style={{ fontSize: "0.7rem", background: "var(--teal)", color: "#fff", padding: "0.1rem 0.4rem", borderRadius: "4px", fontWeight: 700, flexShrink: 0 }}>Selected</span>}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  {/* Row 1: Name and Email */}
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="tutorName">Full Name &amp; Academic Title *</label>
                      <input
                        id="tutorName"
                        className="form-control"
                        required
                        placeholder="e.g. Dr. David Sterling, PhD"
                        value={tutorForm.name}
                        onChange={(e) => setTutorForm({ ...tutorForm, name: e.target.value })}
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="tutorEmail">Official Contact Email *</label>
                      <input
                        id="tutorEmail"
                        type="email"
                        className="form-control"
                        required
                        placeholder="e.g. david.sterling@samin.edu"
                        value={tutorForm.email}
                        onChange={(e) => setTutorForm({ ...tutorForm, email: e.target.value })}
                      />
                    </div>
                  </div>

                  {/* Row 2: Phone and Hourly Rate */}
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="tutorPhone">Phone / WhatsApp Number *</label>
                      <input
                        id="tutorPhone"
                        className="form-control"
                        required
                        placeholder="e.g. +44 7911 123456"
                        value={tutorForm.phone}
                        onChange={(e) => setTutorForm({ ...tutorForm, phone: e.target.value })}
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="tutorRate">Hourly Tuition Rate *</label>
                      <input
                        id="tutorRate"
                        className="form-control"
                        required
                        placeholder="e.g. £45 / hour or $60 / hour"
                        value={tutorForm.rate}
                        onChange={(e) => setTutorForm({ ...tutorForm, rate: e.target.value })}
                      />
                    </div>
                  </div>

                  {/* Row 3: Multi-select Subjects */}
                  <div className="form-group">
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.4rem" }}>
                      <label style={{ margin: 0 }}>Subjects Taught * (Tick to select multiple)</label>
                      <span style={{ fontSize: "0.75rem", color: "var(--teal)", fontWeight: 700 }}>
                        {tutorForm.subjects.length} selected
                      </span>
                    </div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem", maxHeight: "140px", overflowY: "auto", padding: "0.2rem 0" }}>
                      {availableSubjects.map((s) => {
                        const checked = tutorForm.subjects.includes(s);
                        return (
                          <button
                            type="button"
                            key={s}
                            onClick={() => toggleTutorSubject(s)}
                            className={`tag-badge ${checked ? "selected" : ""}`}
                            aria-pressed={checked}
                          >
                            <span className="checkbox-indicator">{checked ? "✓" : ""}</span>
                            <span>{s}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Row 4: Multi-select Level / Grade Classifications */}
                  <div className="form-group">
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.4rem" }}>
                      <label style={{ margin: 0 }}>Teaching Level / Grade Classifications * (Tick to select multiple)</label>
                      <span style={{ fontSize: "0.75rem", color: "var(--teal)", fontWeight: 700 }}>
                        {tutorForm.levels.length} selected
                      </span>
                    </div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem", padding: "0.2rem 0" }}>
                      {availableLevels.map((lvl) => {
                        const checked = tutorForm.levels.includes(lvl);
                        return (
                          <button
                            type="button"
                            key={lvl}
                            onClick={() => toggleTutorLevel(lvl)}
                            className={`tag-badge ${checked ? "selected" : ""}`}
                            aria-pressed={checked}
                          >
                            <span className="checkbox-indicator">{checked ? "✓" : ""}</span>
                            <span>{lvl}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Row 5: Curriculum & Degree */}
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="tutorCurriculum">Target Curriculum &amp; Region *</label>
                      <select
                        id="tutorCurriculum"
                        className="form-control"
                        value={tutorForm.curriculum}
                        onChange={(e) => setTutorForm({ ...tutorForm, curriculum: e.target.value })}
                      >
                        <option>UK GCSE &amp; A-Level 🇬🇧</option>
                        <option>Canada (Ontario &amp; BC) 🇨🇦</option>
                        <option>USA (Common Core &amp; AP) 🇺🇸</option>
                        <option>International Baccalaureate (IB) 🌍</option>
                        <option>Scottish National 5 &amp; Highers 🏴󠁧󠁢󠁳󠁣󠁴󠁿</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label htmlFor="tutorDegree">Highest Qualification *</label>
                      <select
                        id="tutorDegree"
                        className="form-control"
                        required
                        value={tutorForm.degree}
                        onChange={(e) => setTutorForm({ ...tutorForm, degree: e.target.value })}
                      >
                        <option value="">— Select highest qualification —</option>
                        {QUALIFICATIONS_LIST.map((q) => (
                          <option key={q.code} value={q.code}>
                            {q.code} — {q.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Row 6: Profile Photo Selection */}
                  <div className="form-group">
                    <label>Profile Avatar Selection</label>
                    <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginTop: "0.4rem" }}>
                      {[
                        { src: "/images/tutor-1.jpg", label: "Tutor 1" },
                        { src: "/images/tutor-2.jpg", label: "Tutor 2" },
                        { src: "/images/tutor-3.jpg", label: "Tutor 3" },
                        { src: "/images/hero-student.jpg", label: "Tutor 4" },
                      ].map((av) => (
                        <div
                          key={av.src}
                          onClick={() => setTutorForm({ ...tutorForm, img: av.src })}
                          className={`avatar-option ${tutorForm.img === av.src ? "selected" : ""}`}
                          title={`Select ${av.label}`}
                        >
                          <Image src={av.src} alt={av.label} fill style={{ objectFit: "cover" }} />
                        </div>
                      ))}
                      <span style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>
                        Selected official faculty photo
                      </span>
                    </div>
                  </div>

                  {/* Row 7: Vetting Checkboxes */}
                  <div className="form-group" style={{ background: "var(--bg-light)", padding: "0.75rem 1rem", borderRadius: "6px", border: "1px solid var(--border)" }}>
                    <div style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--dark)", marginBottom: "0.35rem" }}>
                      Compliance &amp; Verification Checks:
                    </div>
                    <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.82rem", color: "var(--dark)", cursor: "pointer", marginBottom: "0.25rem" }}>
                      <input
                        type="checkbox"
                        checked={tutorForm.dbsVerified}
                        onChange={(e) => setTutorForm({ ...tutorForm, dbsVerified: e.target.checked })}
                      />
                      <span>Enhanced DBS / Criminal Record Background Check Verified</span>
                    </label>
                    <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.82rem", color: "var(--dark)", cursor: "pointer" }}>
                      <input type="checkbox" defaultChecked />
                      <span>Original University Degree Certificates &amp; Transcripts Authenticated</span>
                    </label>
                  </div>

                  {/* Row 8: Bio Notes */}
                  <div className="form-group">
                    <label htmlFor="tutorBio">Teaching Approach &amp; Bio</label>
                    <textarea
                      id="tutorBio"
                      className="form-control"
                      rows={2}
                      placeholder="Brief summary of teaching approach, student results, and availability..."
                      value={tutorForm.notes}
                      onChange={(e) => setTutorForm({ ...tutorForm, notes: e.target.value })}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isOnboardingSubmitting}
                    className="btn-submit"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "0.5rem",
                      cursor: isOnboardingSubmitting ? "not-allowed" : "pointer",
                      pointerEvents: isOnboardingSubmitting ? "none" : "auto",
                      opacity: isOnboardingSubmitting ? 0.7 : 1,
                    }}
                  >
                    <UserPlus size={16} />
                    <span>{isOnboardingSubmitting ? "Onboarding…" : "Complete Onboarding & Add to Faculty Roster"}</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── Public Tutor Profile Detail Modal ── */}
      {isPublicTutorModalOpen && selectedPublicTutor && (
        <div
          className="modal-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsPublicTutorModalOpen(false);
          }}
        >
          <div
            className="modal-box modal-box-lg"
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: "640px", borderRadius: "12px", overflow: "hidden" }}
          >
            <div className="modal-header" style={{ borderBottom: "1px solid var(--border)", padding: "1.2rem 1.5rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <span style={{ fontSize: "1.25rem" }}>🎓</span>
                <h2 style={{ fontSize: "1.15rem", fontWeight: 700, margin: 0, color: "var(--dark)" }}>
                  Tutor Profile
                </h2>
              </div>
              <button
                className="modal-close"
                onClick={() => setIsPublicTutorModalOpen(false)}
                aria-label="Close modal"
              >
                <X size={16} />
              </button>
            </div>

            <div className="modal-body" style={{ padding: "1.5rem", maxHeight: "80vh", overflowY: "auto" }}>
              {/* Header profile section */}
              <div style={{ display: "flex", gap: "1.25rem", alignItems: "center", flexWrap: "wrap", marginBottom: "1.5rem" }}>
                <div
                  style={{
                    width: "96px",
                    height: "96px",
                    borderRadius: "50%",
                    overflow: "hidden",
                    border: "3px solid var(--teal)",
                    flexShrink: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    background: "var(--teal-light)",
                    color: "var(--teal)",
                    fontWeight: 800,
                    fontSize: "2.2rem",
                  }}
                >
                  {selectedPublicTutor.profile_photo_url ? (
                    <img
                      src={selectedPublicTutor.profile_photo_url}
                      alt={selectedPublicTutor.name}
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                  ) : (
                    selectedPublicTutor.name
                      ?.split(" ")
                      .map((n) => n[0])
                      .slice(0, 2)
                      .join("")
                      .toUpperCase() || "T"
                  )}
                </div>

                <div style={{ flex: 1, minWidth: "220px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                    <h3 style={{ fontSize: "1.3rem", fontWeight: 800, color: "var(--dark)", margin: 0 }}>
                      {selectedPublicTutor.name}
                    </h3>
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.25rem",
                        color: "var(--teal)",
                        fontSize: "0.72rem",
                        fontWeight: 700,
                        background: "rgba(10,147,150,0.1)",
                        padding: "0.2rem 0.55rem",
                        borderRadius: "12px",
                      }}
                    >
                      <CheckCircle2 size={12} /> Verified Samin Tutor
                    </span>
                  </div>

                  {selectedPublicTutor.headline && (
                    <p style={{ fontSize: "0.9rem", color: "var(--teal-dark)", fontWeight: 600, margin: "0.3rem 0 0.5rem" }}>
                      {selectedPublicTutor.headline}
                    </p>
                  )}

                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", marginTop: "0.4rem" }}>
                    {selectedPublicTutor.qualification && (
                      <span
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "0.3rem",
                          fontSize: "0.76rem",
                          background: "#f3f4f6",
                          color: "#374151",
                          padding: "0.25rem 0.6rem",
                          borderRadius: "6px",
                          fontWeight: 600,
                        }}
                      >
                        <GraduationCap size={13} style={{ color: "var(--teal)" }} />
                        {selectedPublicTutor.qualification}
                      </span>
                    )}
                    {selectedPublicTutor.years_of_experience && (
                      <span
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "0.3rem",
                          fontSize: "0.76rem",
                          background: "#f3f4f6",
                          color: "#374151",
                          padding: "0.25rem 0.6rem",
                          borderRadius: "6px",
                          fontWeight: 600,
                        }}
                      >
                        <Award size={13} style={{ color: "#d97706" }} />
                        {selectedPublicTutor.years_of_experience.toString().toLowerCase().includes("year") ||
                        selectedPublicTutor.years_of_experience.toString().toLowerCase().includes("yr")
                          ? selectedPublicTutor.years_of_experience
                          : `${selectedPublicTutor.years_of_experience}+ Years Experience`}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Teaching Subjects */}
              {Array.isArray(selectedPublicTutor.subjects) && selectedPublicTutor.subjects.length > 0 && (
                <div style={{ marginBottom: "1.25rem" }}>
                  <h4 style={{ fontSize: "0.85rem", textTransform: "uppercase", letterSpacing: "0.04em", color: "var(--text-muted)", fontWeight: 700, marginBottom: "0.5rem" }}>
                    Teaching Subjects
                  </h4>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
                    {selectedPublicTutor.subjects.map((sub, sIdx) => (
                      <span
                        key={sIdx}
                        style={{
                          fontSize: "0.82rem",
                          background: "rgba(10,147,150,0.08)",
                          color: "var(--teal)",
                          padding: "0.25rem 0.7rem",
                          borderRadius: "6px",
                          fontWeight: 600,
                        }}
                      >
                        {sub}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Levels Covered */}
              {Array.isArray(selectedPublicTutor.levels) && selectedPublicTutor.levels.length > 0 && (
                <div style={{ marginBottom: "1.25rem" }}>
                  <h4 style={{ fontSize: "0.85rem", textTransform: "uppercase", letterSpacing: "0.04em", color: "var(--text-muted)", fontWeight: 700, marginBottom: "0.5rem" }}>
                    Curriculum &amp; Key Stages
                  </h4>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
                    {selectedPublicTutor.levels.map((lvl, lIdx) => (
                      <span
                        key={lIdx}
                        style={{
                          fontSize: "0.8rem",
                          background: "#f9fafb",
                          border: "1px solid #e5e7eb",
                          color: "#374151",
                          padding: "0.25rem 0.65rem",
                          borderRadius: "6px",
                          fontWeight: 500,
                        }}
                      >
                        {lvl}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Bio & Teaching Methodology */}
              {selectedPublicTutor.bio && (
                <div style={{ marginBottom: "1.5rem" }}>
                  <h4 style={{ fontSize: "0.85rem", textTransform: "uppercase", letterSpacing: "0.04em", color: "var(--text-muted)", fontWeight: 700, marginBottom: "0.5rem" }}>
                    About &amp; Teaching Philosophy
                  </h4>
                  <div
                    style={{
                      background: "#f9fafb",
                      border: "1px solid #e5e7eb",
                      borderRadius: "8px",
                      padding: "1rem",
                      fontSize: "0.88rem",
                      color: "#374151",
                      lineHeight: 1.6,
                      whiteSpace: "pre-line",
                    }}
                  >
                    {selectedPublicTutor.bio}
                  </div>
                </div>
              )}

              {/* Trust signals */}
              <div
                style={{
                  background: "rgba(10,147,150,0.05)",
                  border: "1px solid rgba(10,147,150,0.2)",
                  borderRadius: "8px",
                  padding: "0.85rem 1rem",
                  marginBottom: "1.5rem",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.75rem",
                }}
              >
                <ShieldCheck size={24} style={{ color: "var(--teal)", flexShrink: 0 }} />
                <div style={{ fontSize: "0.82rem", color: "#1f2937", lineHeight: 1.4 }}>
                  <strong>Enhanced Vetting Guarantee:</strong> Identity verified, degrees authenticated, and full background checks passed before faculty approval.
                </div>
              </div>

              {/* Actions */}
              <div style={{ display: "flex", gap: "0.75rem", justifyContent: "flex-end", flexWrap: "wrap" }}>
                <button
                  type="button"
                  onClick={() => setIsPublicTutorModalOpen(false)}
                  style={{
                    padding: "0.6rem 1.2rem",
                    borderRadius: "6px",
                    border: "1px solid var(--border)",
                    background: "#fff",
                    color: "var(--text)",
                    fontWeight: 600,
                    fontSize: "0.85rem",
                    cursor: "pointer",
                  }}
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => handleEnrollWithTutor(selectedPublicTutor)}
                  className="btn-enroll"
                  style={{
                    padding: "0.6rem 1.25rem",
                    fontSize: "0.85rem",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.4rem",
                  }}
                >
                  <GraduationCap size={15} />
                  <span>Enroll with {selectedPublicTutor.name.split(" ")[0]}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Become a Tutor (Public Application) Modal ── */}
      {isApplyOpen && (
        <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setIsApplyOpen(false); }}>
          <div className="modal-box modal-box-lg" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>
                <span style={{ marginRight: "0.5rem" }}>🎓</span>
                Apply to Become a Tutor
              </h2>
              <button className="modal-close" onClick={() => { setIsApplyOpen(false); setApplyError(null); }} aria-label="Close modal">
                <X size={15} />
              </button>
            </div>

            <div className="modal-body">
              {applySuccess ? (
                <div style={{ textAlign: "center", padding: "2rem 0" }}>
                  <div style={{ width: "4.5rem", height: "4.5rem", borderRadius: "50%", background: "var(--teal-light)", border: "2px solid var(--teal)", color: "var(--teal)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 1.2rem" }}>
                    <CheckCircle2 size={40} />
                  </div>
                  <h3 style={{ color: "var(--dark)", fontSize: "1.3rem", fontWeight: 800, marginBottom: "0.4rem" }}>Application Submitted! 🎉</h3>
                  <p style={{ color: "var(--text-muted)", fontSize: "0.9rem", maxWidth: "440px", margin: "0 auto 1.5rem", lineHeight: 1.6 }}>
                    {applySuccessMsg || "Tutor application submitted successfully. If your application is accepted, our admin team will reach out to you with your login details."}
                  </p>
                  <button
                    onClick={() => { setIsApplyOpen(false); setApplyError(null); }}
                    className="btn-enroll"
                  >
                    Back to Website
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplySubmit}>
                  {applyError && (
                    <div style={{ background: "#fef2f2", border: "1px solid #fca5a5", borderRadius: "8px", padding: "0.8rem 1rem", marginBottom: "1.2rem", fontSize: "0.85rem", color: "#b91c1c", display: "flex", alignItems: "flex-start", gap: "0.6rem" }}>
                      <span style={{ fontSize: "1rem" }}>⚠️</span>
                      <span style={{ flex: 1, lineHeight: 1.4 }}>{applyError}</span>
                    </div>
                  )}
                  <div style={{ background: "linear-gradient(135deg,#f0fdf9,#e6f7f5)", border: "1px solid var(--teal)", borderRadius: "8px", padding: "0.85rem 1rem", marginBottom: "1.2rem", fontSize: "0.82rem", color: "var(--teal-dark)", display: "flex", alignItems: "flex-start", gap: "0.6rem" }}>
                    <span style={{ fontSize: "1.1rem" }}>ℹ️</span>
                    <span>Fill in your details below. Our team will review your application and contact you if you are shortlisted. All applications are strictly confidential.</span>
                  </div>

                  {/* Row 1 */}
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="applyName">Full Name *</label>
                      <input
                        id="applyName"
                        className="form-control"
                        required
                        placeholder="Your full name"
                        value={applyForm.name}
                        onChange={(e) => setApplyForm({ ...applyForm, name: e.target.value })}
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="applyEmail">Email Address *</label>
                      <input
                        id="applyEmail"
                        type="email"
                        className="form-control"
                        required
                        placeholder="you@email.com"
                        value={applyForm.email}
                        onChange={(e) => setApplyForm({ ...applyForm, email: e.target.value })}
                      />
                    </div>
                  </div>

                  {/* Row 2 */}
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="applyPhone">Phone / WhatsApp</label>
                      <input
                        id="applyPhone"
                        className="form-control"
                        placeholder="+1 / +44 / +234 ..."
                        value={applyForm.phone}
                        onChange={(e) => setApplyForm({ ...applyForm, phone: e.target.value })}
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="applyDegree">Highest Qualification *</label>
                      <select
                        id="applyDegree"
                        className="form-control"
                        required
                        value={applyForm.degree}
                        onChange={(e) => setApplyForm({ ...applyForm, degree: e.target.value })}
                      >
                        <option value="">— Select your highest qualification —</option>
                        {QUALIFICATIONS_LIST.map((q) => (
                          <option key={q.code} value={q.code}>
                            {q.code} — {q.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Row 3: Subjects */}
                  <div className="form-group">
                    <label>Subjects You Can Teach (select all that apply)</label>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", marginTop: "0.35rem" }}>
                      {["Science","English","Mathematics","Physics","Chemistry","Biology","Economics","Geography","Computer Science"].map((sub) => (
                        <button
                          key={sub}
                          type="button"
                          onClick={() => toggleApplySubject(sub)}
                          style={{
                            padding: "0.35rem 0.8rem",
                            borderRadius: "20px",
                            fontSize: "0.8rem",
                            fontWeight: 600,
                            cursor: "pointer",
                            border: applyForm.subjects.includes(sub) ? "2px solid var(--teal)" : "1.5px solid var(--border)",
                            background: applyForm.subjects.includes(sub) ? "var(--teal-light)" : "#fff",
                            color: applyForm.subjects.includes(sub) ? "var(--teal-dark)" : "var(--text-muted)",
                            transition: "all 0.15s",
                          }}
                        >
                          {applyForm.subjects.includes(sub) ? "✓ " : ""}{sub}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Row 4: Level (Multi-select) */}
                  <div className="form-group">
                    <label>Level You Can Teach (select all that apply)</label>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", marginTop: "0.35rem" }}>
                      {availableLevels.map((lvl) => (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() => toggleApplyLevel(lvl)}
                          style={{
                            padding: "0.35rem 0.8rem",
                            borderRadius: "20px",
                            fontSize: "0.8rem",
                            fontWeight: 600,
                            cursor: "pointer",
                            border: applyForm.levels.includes(lvl) ? "2px solid var(--teal)" : "1.5px solid var(--border)",
                            background: applyForm.levels.includes(lvl) ? "var(--teal-light)" : "#fff",
                            color: applyForm.levels.includes(lvl) ? "var(--teal-dark)" : "var(--text-muted)",
                            transition: "all 0.15s",
                          }}
                        >
                          {applyForm.levels.includes(lvl) ? "✓ " : ""}{lvl}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Row 5: Experience */}
                  <div className="form-group">
                    <label htmlFor="applyExp">Years of Teaching Experience (numbers only)</label>
                    <input
                      id="applyExp"
                      type="number"
                      min="0"
                      max="60"
                      step="1"
                      className="form-control"
                      placeholder="e.g. 3"
                      value={applyForm.experience}
                      onChange={(e) => {
                        const val = e.target.value.replace(/\D/g, "");
                        setApplyForm({ ...applyForm, experience: val });
                      }}
                    />
                  </div>

                  {/* Row 5: Notes */}
                  <div className="form-group">
                    <label htmlFor="applyNotes">Tell Us About Yourself</label>
                    <textarea
                      id="applyNotes"
                      className="form-control"
                      rows={3}
                      placeholder="Brief background, teaching style, student achievements, availability..."
                      value={applyForm.notes}
                      onChange={(e) => setApplyForm({ ...applyForm, notes: e.target.value })}
                    />
                  </div>

                  <button
                    type="submit"
                    className="btn-submit"
                    disabled={applyLoading}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "0.5rem",
                      opacity: applyLoading ? 0.75 : 1,
                      cursor: applyLoading ? "not-allowed" : "pointer",
                    }}
                  >
                    {applyLoading ? (
                      <>
                        <span style={{ display: "inline-block", width: "1rem", height: "1rem", border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
                        <span>Submitting Application...</span>
                      </>
                    ) : (
                      <>
                        <span>🎓</span>
                        <span>Submit My Application</span>
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Hidden style to show hamburger only on mobile */}
      <style>{`
        .mobile-menu-btn { display: none !important; }
        @media (max-width: 768px) {
          .mobile-menu-btn { display: flex !important; }
          .reg-grid-2col { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
