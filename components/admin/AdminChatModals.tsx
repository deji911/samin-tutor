"use client";

import { Paperclip, Radio, RefreshCw, Search, Send, Users, X } from "lucide-react";

type AdminChatContactsModalProps = {
  showAdminContactsModal: boolean;
  setShowAdminContactsModal: (open: boolean) => void;
  adminContactsRoleFilter: string;
  setAdminContactsRoleFilter: (role: string) => void;
  adminContactsSearch: string;
  setAdminContactsSearch: (val: string) => void;
  fetchAdminChatContacts: (page?: number, opts?: { role?: string; search?: string }) => void;
  adminContactsLoading: boolean;
  adminContacts: any[];
  startingChatWithUserId: number | null;
  startChatWithContact: (contact: any) => void;
  adminContactsTotal: number;
  adminContactsPage: number;
  adminContactsLastPage: number;
  showBroadcastModal: boolean;
  setShowBroadcastModal: (open: boolean) => void;
  isSubmittingBroadcast: boolean;
  submitAdminBroadcast: (e: React.FormEvent) => void;
  broadcastTarget: string;
  setBroadcastTarget: (target: string) => void;
  broadcastRecipientIds: number[];
  setBroadcastRecipientIds: React.Dispatch<React.SetStateAction<number[]>>;
  broadcastCustomSearch: string;
  setBroadcastCustomSearch: (s: string) => void;
  broadcastSubject: string;
  setBroadcastSubject: (s: string) => void;
  broadcastMessage: string;
  setBroadcastMessage: (s: string) => void;
  broadcastAttachment: File | null;
  setBroadcastAttachment: (f: File | null) => void;
};

export default function AdminChatModals({
  showAdminContactsModal,
  setShowAdminContactsModal,
  adminContactsRoleFilter,
  setAdminContactsRoleFilter,
  adminContactsSearch,
  setAdminContactsSearch,
  fetchAdminChatContacts,
  adminContactsLoading,
  adminContacts,
  startingChatWithUserId,
  startChatWithContact,
  adminContactsTotal,
  adminContactsPage,
  adminContactsLastPage,
  showBroadcastModal,
  setShowBroadcastModal,
  isSubmittingBroadcast,
  submitAdminBroadcast,
  broadcastTarget,
  setBroadcastTarget,
  broadcastRecipientIds,
  setBroadcastRecipientIds,
  broadcastCustomSearch,
  setBroadcastCustomSearch,
  broadcastSubject,
  setBroadcastSubject,
  broadcastMessage,
  setBroadcastMessage,
  broadcastAttachment,
  setBroadcastAttachment,
}: AdminChatContactsModalProps) {
  return (
    <>
      {showAdminContactsModal && (
        <div
          className="modal-overlay"
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15, 23, 42, 0.75)",
            backdropFilter: "blur(6px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
            padding: "1rem",
          }}
          onClick={() => setShowAdminContactsModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "#fff",
              borderRadius: "16px",
              width: "100%",
              maxWidth: "680px",
              maxHeight: "85vh",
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
              <div>
                <h3 style={{ fontSize: "1.05rem", fontWeight: 800, color: "#0f172a", margin: 0 }}>
                  Platform Chat Contacts
                </h3>
                <p style={{ fontSize: "0.75rem", color: "#64748b", margin: "0.2rem 0 0 0" }}>
                  Browse tutors, parents, and students to view conversations or initiate 1-on-1 direct messaging.
                </p>
              </div>
              <button
                onClick={() => setShowAdminContactsModal(false)}
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  color: "#94a3b8",
                  padding: "0.4rem",
                  borderRadius: "6px",
                  display: "flex",
                  alignItems: "center",
                }}
              >
                <X size={18} />
              </button>
            </div>

            <div
              style={{
                padding: "1rem 1.5rem",
                borderBottom: "1px solid #f1f5f9",
                display: "flex",
                flexDirection: "column",
                gap: "0.6rem",
                background: "#fff",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", flexWrap: "wrap" }}>
                <span style={{ fontSize: "0.72rem", fontWeight: 700, color: "#475569", marginRight: "0.2rem" }}>
                  Role:
                </span>
                {[
                  { id: "all", label: "All Contacts" },
                  { id: "tutor", label: "Tutors" },
                  { id: "parent", label: "Parents" },
                  { id: "student", label: "Students" },
                ].map((rf) => {
                  const isActive = adminContactsRoleFilter === rf.id;
                  return (
                    <button
                      key={rf.id}
                      onClick={() => {
                        setAdminContactsRoleFilter(rf.id);
                        fetchAdminChatContacts(1, { role: rf.id });
                      }}
                      style={{
                        padding: "0.25rem 0.65rem",
                        borderRadius: "15px",
                        fontSize: "0.72rem",
                        fontWeight: isActive ? 700 : 500,
                        cursor: "pointer",
                        border: isActive ? "1px solid #0d9488" : "1px solid #e2e8f0",
                        background: isActive ? "#0d9488" : "#f8fafc",
                        color: isActive ? "#ffffff" : "#475569",
                      }}
                    >
                      {rf.label}
                    </button>
                  );
                })}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  fetchAdminChatContacts(1);
                }}
                style={{ display: "flex", gap: "0.5rem" }}
              >
                <div style={{ flex: 1, position: "relative", display: "flex", alignItems: "center" }}>
                  <Search size={14} color="#94a3b8" style={{ position: "absolute", left: "0.75rem", pointerEvents: "none" }} />
                  <input
                    type="text"
                    placeholder="Search by name or email..."
                    value={adminContactsSearch}
                    onChange={(e) => setAdminContactsSearch(e.target.value)}
                    style={{
                      width: "100%",
                      padding: "0.45rem 0.75rem 0.45rem 2.1rem",
                      borderRadius: "8px",
                      border: "1px solid #cbd5e1",
                      fontSize: "0.78rem",
                      background: "#fff",
                      color: "#0f172a",
                    }}
                  />
                </div>
                <button
                  type="submit"
                  style={{
                    padding: "0.45rem 0.9rem",
                    borderRadius: "8px",
                    background: "#0d9488",
                    color: "#fff",
                    border: "none",
                    fontSize: "0.76rem",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  Search
                </button>
              </form>
            </div>

            <div style={{ flex: 1, overflowY: "auto", maxHeight: "420px", padding: "0.5rem 1.5rem" }}>
              {adminContactsLoading ? (
                <div style={{ textAlign: "center", padding: "3rem", color: "#94a3b8" }}>
                  <RefreshCw size={24} className="spin" style={{ margin: "0 auto 0.75rem auto", display: "block" }} />
                  <p style={{ fontSize: "0.8rem", margin: 0 }}>Loading contacts...</p>
                </div>
              ) : adminContacts.length === 0 ? (
                <div style={{ textAlign: "center", padding: "3rem", color: "#94a3b8" }}>
                  <Users size={32} style={{ margin: "0 auto 0.75rem auto", display: "block", color: "#cbd5e1" }} />
                  <p style={{ fontSize: "0.85rem", fontWeight: 600, color: "#64748b", margin: "0 0 0.25rem 0" }}>
                    No contacts found
                  </p>
                  <p style={{ fontSize: "0.75rem", margin: 0 }}>
                    Try searching with another name or filter by a different role.
                  </p>
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                  {adminContacts.map((contact) => {
                    const isStartingThis = startingChatWithUserId === contact.user_id;
                    const roleColor =
                      contact.role === "tutor"
                        ? { bg: "#ccfbf1", text: "#0f766e" }
                        : contact.role === "parent"
                        ? { bg: "#f3e8ff", text: "#7e22ce" }
                        : { bg: "#e0f2fe", text: "#0369a1" };

                    return (
                      <div
                        key={contact.user_id}
                        style={{
                          padding: "0.75rem 0.9rem",
                          borderRadius: "10px",
                          border: "1px solid #e2e8f0",
                          background: "#fff",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: "0.75rem",
                          transition: "box-shadow 0.15s ease",
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                          <div
                            style={{
                              width: "38px",
                              height: "38px",
                              borderRadius: "50%",
                              background: roleColor.bg,
                              color: roleColor.text,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              fontSize: "0.85rem",
                              fontWeight: 800,
                              flexShrink: 0,
                              overflow: "hidden",
                            }}
                          >
                            {(contact.profile_photo_url || contact.photo) ? (
                              <img
                                src={(contact.profile_photo_url || contact.photo) as string}
                                alt={contact.name}
                                style={{ width: "100%", height: "100%", objectFit: "cover" }}
                              />
                            ) : (
                              contact.name?.charAt(0) || "U"
                            )}
                          </div>
                          <div>
                            <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                              <span style={{ fontSize: "0.82rem", fontWeight: 700, color: "#0f172a" }}>
                                {contact.name}
                              </span>
                              <span
                                style={{
                                  fontSize: "0.62rem",
                                  fontWeight: 700,
                                  textTransform: "uppercase",
                                  padding: "0.08rem 0.4rem",
                                  borderRadius: "4px",
                                  background: roleColor.bg,
                                  color: roleColor.text,
                                }}
                              >
                                {contact.role}
                              </span>
                            </div>
                            <div style={{ fontSize: "0.72rem", color: "#64748b", marginTop: "0.1rem" }}>
                              {contact.email}
                            </div>
                          </div>
                        </div>

                        <button
                          onClick={() => startChatWithContact(contact)}
                          disabled={isStartingThis}
                          style={{
                            padding: "0.4rem 0.85rem",
                            borderRadius: "8px",
                            border: contact.has_existing_conversation ? "1px solid #0d9488" : "none",
                            background: contact.has_existing_conversation ? "#f0fdfa" : "#0d9488",
                            color: contact.has_existing_conversation ? "#0d9488" : "#ffffff",
                            fontSize: "0.74rem",
                            fontWeight: 700,
                            cursor: isStartingThis ? "not-allowed" : "pointer",
                            opacity: isStartingThis ? 0.6 : 1,
                            whiteSpace: "nowrap",
                          }}
                        >
                          {isStartingThis
                            ? "Opening..."
                            : contact.has_existing_conversation
                            ? "Open Existing Chat"
                            : "Start Chat"}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div
              style={{
                padding: "0.85rem 1.5rem",
                borderTop: "1px solid #e2e8f0",
                background: "#f8fafc",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                fontSize: "0.74rem",
                color: "#64748b",
              }}
            >
              <span>Total: {adminContactsTotal} contacts</span>
              {adminContactsLastPage > 1 && (
                <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                  <button
                    disabled={adminContactsPage <= 1}
                    onClick={() => fetchAdminChatContacts(adminContactsPage - 1)}
                    style={{
                      padding: "0.25rem 0.6rem",
                      borderRadius: "6px",
                      border: "1px solid #cbd5e1",
                      background: "#fff",
                      cursor: adminContactsPage <= 1 ? "not-allowed" : "pointer",
                    }}
                  >
                    Prev
                  </button>
                  <span>
                    Page {adminContactsPage} / {adminContactsLastPage}
                  </span>
                  <button
                    disabled={adminContactsPage >= adminContactsLastPage}
                    onClick={() => fetchAdminChatContacts(adminContactsPage + 1)}
                    style={{
                      padding: "0.25rem 0.6rem",
                      borderRadius: "6px",
                      border: "1px solid #cbd5e1",
                      background: "#fff",
                      cursor: adminContactsPage >= adminContactsLastPage ? "not-allowed" : "pointer",
                    }}
                  >
                    Next
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {showBroadcastModal && (
        <div
          className="modal-overlay"
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15, 23, 42, 0.75)",
            backdropFilter: "blur(6px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
            padding: "1rem",
          }}
          onClick={() => !isSubmittingBroadcast && setShowBroadcastModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "#fff",
              borderRadius: "16px",
              width: "100%",
              maxWidth: "640px",
              maxHeight: "90vh",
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
                    width: "36px",
                    height: "36px",
                    borderRadius: "50%",
                    background: "#f0fdfa",
                    color: "#0d9488",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Radio size={18} />
                </div>
                <div>
                  <h3 style={{ fontSize: "1.05rem", fontWeight: 800, color: "#0f172a", margin: 0 }}>
                    Broadcast Announcement
                  </h3>
                  <p style={{ fontSize: "0.74rem", color: "#64748b", margin: "0.15rem 0 0 0" }}>
                    Send an individual 1-on-1 direct message from Admin to a platform group.
                  </p>
                </div>
              </div>
              <button
                disabled={isSubmittingBroadcast}
                onClick={() => setShowBroadcastModal(false)}
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  color: "#94a3b8",
                  padding: "0.4rem",
                  borderRadius: "6px",
                }}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={submitAdminBroadcast} style={{ display: "flex", flexDirection: "column", flex: 1, overflowY: "auto" }}>
              <div style={{ padding: "1.25rem 1.5rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
                <div>
                  <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#334155", marginBottom: "0.4rem" }}>
                    Target Audience *
                  </label>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(110px, 1fr))", gap: "0.5rem" }}>
                    {[
                      { id: "all_tutors", label: "All Tutors" },
                      { id: "all_parents", label: "All Parents" },
                      { id: "all_students", label: "All Students" },
                      { id: "all", label: "All Users" },
                      { id: "custom", label: "Custom Group" },
                    ].map((tg) => {
                      const isSelected = broadcastTarget === tg.id;
                      return (
                        <button
                          key={tg.id}
                          type="button"
                          onClick={() => setBroadcastTarget(tg.id)}
                          style={{
                            padding: "0.55rem 0.5rem",
                            borderRadius: "8px",
                            border: isSelected ? "2px solid #0d9488" : "1px solid #e2e8f0",
                            background: isSelected ? "#f0fdfa" : "#fff",
                            color: isSelected ? "#0d9488" : "#475569",
                            fontSize: "0.76rem",
                            fontWeight: isSelected ? 800 : 500,
                            cursor: "pointer",
                            textAlign: "center",
                          }}
                        >
                          {tg.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {broadcastTarget === "custom" && (
                  <div
                    style={{
                      border: "1px solid #e2e8f0",
                      borderRadius: "10px",
                      padding: "0.85rem",
                      background: "#f8fafc",
                      display: "flex",
                      flexDirection: "column",
                      gap: "0.6rem",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <span style={{ fontSize: "0.76rem", fontWeight: 700, color: "#334155" }}>
                        Selected Recipients: {broadcastRecipientIds.length}
                      </span>
                      <div style={{ display: "flex", gap: "0.4rem" }}>
                        <button
                          type="button"
                          onClick={() => setBroadcastRecipientIds(adminContacts.map((c) => c.user_id))}
                          style={{
                            background: "none",
                            border: "none",
                            color: "#0d9488",
                            fontSize: "0.72rem",
                            fontWeight: 700,
                            cursor: "pointer",
                          }}
                        >
                          Select All Visible
                        </button>
                        <span style={{ color: "#cbd5e1" }}>|</span>
                        <button
                          type="button"
                          onClick={() => setBroadcastRecipientIds([])}
                          style={{
                            background: "none",
                            border: "none",
                            color: "#dc2626",
                            fontSize: "0.72rem",
                            fontWeight: 700,
                            cursor: "pointer",
                          }}
                        >
                          Clear
                        </button>
                      </div>
                    </div>

                    <input
                      type="text"
                      placeholder="Filter visible contacts..."
                      value={broadcastCustomSearch}
                      onChange={(e) => setBroadcastCustomSearch(e.target.value)}
                      style={{
                        padding: "0.4rem 0.65rem",
                        borderRadius: "6px",
                        border: "1px solid #cbd5e1",
                        fontSize: "0.75rem",
                        background: "#fff",
                      }}
                    />

                    <div style={{ maxHeight: "160px", overflowY: "auto", display: "flex", flexDirection: "column", gap: "0.3rem" }}>
                      {adminContacts
                        .filter((c) =>
                          broadcastCustomSearch
                            ? c.name.toLowerCase().includes(broadcastCustomSearch.toLowerCase()) ||
                              c.email.toLowerCase().includes(broadcastCustomSearch.toLowerCase())
                            : true
                        )
                        .map((contact) => {
                          const isChecked = broadcastRecipientIds.includes(contact.user_id);
                          return (
                            <label
                              key={contact.user_id}
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "0.6rem",
                                padding: "0.35rem 0.5rem",
                                borderRadius: "6px",
                                background: isChecked ? "#f0fdfa" : "#fff",
                                border: isChecked ? "1px solid #ccfbf1" : "1px solid #f1f5f9",
                                cursor: "pointer",
                                fontSize: "0.74rem",
                              }}
                            >
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    setBroadcastRecipientIds((prev) => [...prev, contact.user_id]);
                                  } else {
                                    setBroadcastRecipientIds((prev) => prev.filter((id) => id !== contact.user_id));
                                  }
                                }}
                              />
                              <span style={{ fontWeight: 600, color: "#1e293b" }}>{contact.name}</span>
                              <span style={{ color: "#64748b" }}>({contact.role})</span>
                              <span style={{ color: "#94a3b8", marginLeft: "auto", fontSize: "0.68rem" }}>{contact.email}</span>
                            </label>
                          );
                        })}
                    </div>
                  </div>
                )}

                <div>
                  <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#334155", marginBottom: "0.4rem" }}>
                    Subject (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Schedule Update / Term 2 Notice / Exam Preparation"
                    value={broadcastSubject}
                    onChange={(e) => setBroadcastSubject(e.target.value)}
                    style={{
                      width: "100%",
                      padding: "0.55rem 0.8rem",
                      borderRadius: "8px",
                      border: "1px solid #cbd5e1",
                      fontSize: "0.8rem",
                      background: "#fff",
                      color: "#0f172a",
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#334155", marginBottom: "0.4rem" }}>
                    Broadcast Message *
                  </label>
                  <textarea
                    rows={4}
                    required
                    placeholder="Type the message that will be sent to all selected recipients..."
                    value={broadcastMessage}
                    onChange={(e) => setBroadcastMessage(e.target.value)}
                    style={{
                      width: "100%",
                      padding: "0.6rem 0.8rem",
                      borderRadius: "8px",
                      border: "1px solid #cbd5e1",
                      fontSize: "0.8rem",
                      background: "#fff",
                      color: "#0f172a",
                      resize: "vertical",
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#334155", marginBottom: "0.4rem" }}>
                    Attach Worksheet or Announcement File (Optional)
                  </label>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
                    <label
                      style={{
                        padding: "0.45rem 0.85rem",
                        borderRadius: "8px",
                        border: "1px solid #cbd5e1",
                        background: "#f8fafc",
                        fontSize: "0.76rem",
                        fontWeight: 600,
                        color: "#334155",
                        cursor: "pointer",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.4rem",
                      }}
                    >
                      <Paperclip size={14} />
                      Choose File
                      <input
                        type="file"
                        style={{ display: "none" }}
                        onChange={(e) => {
                          if (e.target.files && e.target.files[0]) {
                            setBroadcastAttachment(e.target.files[0]);
                          }
                        }}
                      />
                    </label>

                    {broadcastAttachment && (
                      <div style={{ display: "flex", alignItems: "center", gap: "0.3rem", fontSize: "0.75rem", color: "#0d9488" }}>
                        <span>{broadcastAttachment.name}</span>
                        <button
                          type="button"
                          onClick={() => setBroadcastAttachment(null)}
                          style={{ background: "none", border: "none", cursor: "pointer", color: "#94a3b8" }}
                        >
                          <X size={13} />
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div
                  style={{
                    background: "#f0fdfa",
                    border: "1px solid #ccfbf1",
                    borderRadius: "8px",
                    padding: "0.7rem 0.85rem",
                    fontSize: "0.73rem",
                    color: "#0f766e",
                    lineHeight: 1.45,
                  }}
                >
                  Each recipient receives an individual, private 1-on-1 direct message from Admin and an in-app activity notification. Replies remain confidential between Admin and each user.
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
                  disabled={isSubmittingBroadcast}
                  onClick={() => setShowBroadcastModal(false)}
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
                  disabled={isSubmittingBroadcast || !broadcastMessage.trim()}
                  style={{
                    padding: "0.55rem 1.25rem",
                    borderRadius: "8px",
                    border: "none",
                    background: isSubmittingBroadcast || !broadcastMessage.trim() ? "#94a3b8" : "#0d9488",
                    color: "#fff",
                    fontSize: "0.78rem",
                    fontWeight: 700,
                    cursor: isSubmittingBroadcast || !broadcastMessage.trim() ? "not-allowed" : "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.4rem",
                    boxShadow: "0 2px 4px rgba(13,148,136,0.25)",
                  }}
                >
                  {isSubmittingBroadcast ? (
                    <>
                      <RefreshCw size={14} className="spin" />
                      Broadcasting...
                    </>
                  ) : (
                    <>
                      <Send size={14} />
                      Send Broadcast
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
