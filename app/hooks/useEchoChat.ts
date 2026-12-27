"use client";

import { useCallback, useEffect, useRef } from "react";
import { getEchoClient } from "@/app/utils/echo";
import { getBackendApiUrl, getStoredToken } from "@/app/utils/auth";
import { API_ENDPOINTS } from "@/app/constants/endpoints";

export type EchoTypingUser = {
  user_id: number;
  name: string;
};

type EchoChatMessageBase = {
  id: number;
  conversation_id?: number;
  send_status?: string;
  reactions?: any;
  is_deleted?: boolean;
};

type UseEchoChatOptions<TMessage extends EchoChatMessageBase> = {
  enabled: boolean;
  conversationId?: number | null;
  currentUserId?: number | null;
  setMessages: React.Dispatch<React.SetStateAction<TMessage[]>>;
  setTypingUsers?: React.Dispatch<React.SetStateAction<EchoTypingUser[]>>;
  onRefreshConversations?: () => void;
  onRefreshUnreadCount?: () => void;
  onRefreshMessages?: (convId: number) => void;
};

/**
 * Subscribes to Laravel Echo (Pusher) private channels for real-time chat messages,
 * edits, deletions, reactions, and typing indicators.
 */
export function useEchoChat<TMessage extends EchoChatMessageBase>({
  enabled,
  conversationId,
  currentUserId,
  setMessages,
  setTypingUsers,
  onRefreshConversations,
  onRefreshUnreadCount,
  onRefreshMessages,
}: UseEchoChatOptions<TMessage>) {
  const callbacksRef = useRef({
    setMessages,
    setTypingUsers,
    onRefreshConversations,
    onRefreshUnreadCount,
    onRefreshMessages,
  });

  useEffect(() => {
    callbacksRef.current = {
      setMessages,
      setTypingUsers,
      onRefreshConversations,
      onRefreshUnreadCount,
      onRefreshMessages,
    };
  });

  const typingTimersRef = useRef<Record<number, ReturnType<typeof setTimeout>>>({});
  const lastTypingSentRef = useRef<{ convId: number; ts: number } | null>(null);

  useEffect(() => {
    lastTypingSentRef.current = null;
  }, [conversationId]);

  const sendTyping = useCallback(() => {
    if (!enabled || !conversationId) return;
    const token = getStoredToken();
    if (!token) return;

    const now = Date.now();
    const last = lastTypingSentRef.current;
    if (last && last.convId === conversationId && now - last.ts < 2000) {
      return;
    }
    lastTypingSentRef.current = { convId: conversationId, ts: now };

    const baseUrl = getBackendApiUrl();
    void fetch(`${baseUrl}${API_ENDPOINTS.CHAT.TYPING(conversationId)}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
        "Content-Type": "application/json",
      },
    }).catch(() => {});
  }, [enabled, conversationId]);

  // Subscribe to the active conversation private channel
  useEffect(() => {
    if (!enabled || !conversationId) return;

    const echo = getEchoClient();
    if (!echo) return;

    const channelName = `conversation.${conversationId}`;
    const channel = echo.private(channelName);

    const handleNewMessage = (payload: any) => {
      const incoming: TMessage | undefined = payload?.message || (payload?.id ? payload : undefined);
      if (!incoming || typeof incoming.id !== "number") {
        callbacksRef.current.onRefreshMessages?.(conversationId);
        return;
      }

      callbacksRef.current.setMessages((prev) => {
        if (prev.some((m) => m.id === incoming.id)) {
          return prev.map((m) => (m.id === incoming.id ? { ...m, ...incoming, send_status: "sent" } : m));
        }
        const pendingOrFailed = prev.filter(
          (m) => m.send_status === "sending" || m.send_status === "failed"
        );
        const committed = prev.filter(
          (m) => m.send_status !== "sending" && m.send_status !== "failed"
        );
        return [...committed, { ...incoming, send_status: "sent" }, ...pendingOrFailed];
      });

      const incomingSenderId = Number((incoming as any)?.sender?.id ?? (incoming as any)?.user_id);
      if (incomingSenderId && callbacksRef.current.setTypingUsers) {
        if (typingTimersRef.current[incomingSenderId]) {
          clearTimeout(typingTimersRef.current[incomingSenderId]);
          delete typingTimersRef.current[incomingSenderId];
        }
        callbacksRef.current.setTypingUsers((prev) =>
          prev.filter((u) => Number(u.user_id) !== incomingSenderId)
        );
      }

      callbacksRef.current.onRefreshConversations?.();
      callbacksRef.current.onRefreshUnreadCount?.();
    };

    const handleUpdatedMessage = (payload: any) => {
      const updated: TMessage | undefined = payload?.message || (payload?.id ? payload : undefined);
      if (!updated || typeof updated.id !== "number") {
        callbacksRef.current.onRefreshMessages?.(conversationId);
        return;
      }
      callbacksRef.current.setMessages((prev) =>
        prev.map((m) => (m.id === updated.id ? { ...m, ...updated } : m))
      );
      callbacksRef.current.onRefreshConversations?.();
    };

    const handleDeletedMessage = (payload: any) => {
      const deletedId = Number(payload?.message_id ?? payload?.message?.id ?? payload?.id);
      if (!deletedId) {
        callbacksRef.current.onRefreshMessages?.(conversationId);
        return;
      }
      callbacksRef.current.setMessages((prev) =>
        prev.map((m) => (m.id === deletedId ? { ...m, is_deleted: true, ...(payload?.message || {}) } : m))
      );
      callbacksRef.current.onRefreshConversations?.();
    };

    const handleReaction = (payload: any) => {
      const targetId = Number(payload?.message_id ?? payload?.message?.id ?? payload?.id);
      const reactions = payload?.reactions ?? payload?.message?.reactions;
      if (targetId && reactions !== undefined) {
        callbacksRef.current.setMessages((prev) =>
          prev.map((m) => (m.id === targetId ? { ...m, reactions } : m))
        );
      } else {
        callbacksRef.current.onRefreshMessages?.(conversationId);
      }
    };

    const handleTyping = (payload: any) => {
      const typingSetter = callbacksRef.current.setTypingUsers;
      if (!typingSetter) return;
      if (payload?.conversation_id && Number(payload.conversation_id) !== Number(conversationId)) {
        return;
      }
      const uid = Number(payload?.user_id ?? payload?.user?.id);
      const uname = String(payload?.name ?? payload?.user_name ?? payload?.user?.name ?? "Someone");
      if (!uid || (currentUserId && Number(uid) === Number(currentUserId))) return;

      const isTyping = payload?.is_typing !== false;
      if (!isTyping) {
        typingSetter((prev) => prev.filter((u) => u.user_id !== uid));
        return;
      }

      typingSetter((prev) =>
        prev.some((u) => u.user_id === uid) ? prev : [...prev, { user_id: uid, name: uname }]
      );

      if (typingTimersRef.current[uid]) {
        clearTimeout(typingTimersRef.current[uid]);
      }
      typingTimersRef.current[uid] = setTimeout(() => {
        typingSetter((prev) => prev.filter((u) => u.user_id !== uid));
        delete typingTimersRef.current[uid];
      }, 3500);
    };

    const newMsgEvents = [".message.sent"];
    const editMsgEvents = [".message.updated"];
    const deleteMsgEvents = [".message.deleted"];
    const reactionEvents = [".message.reaction"];
    const typingEvents = [".user.typing"];

    newMsgEvents.forEach((ev) => channel.listen(ev, handleNewMessage));
    editMsgEvents.forEach((ev) => channel.listen(ev, handleUpdatedMessage));
    deleteMsgEvents.forEach((ev) => channel.listen(ev, handleDeletedMessage));
    reactionEvents.forEach((ev) => channel.listen(ev, handleReaction));
    typingEvents.forEach((ev) => channel.listen(ev, handleTyping));

    return () => {
      newMsgEvents.forEach((ev) => channel.stopListening(ev));
      editMsgEvents.forEach((ev) => channel.stopListening(ev));
      deleteMsgEvents.forEach((ev) => channel.stopListening(ev));
      reactionEvents.forEach((ev) => channel.stopListening(ev));
      typingEvents.forEach((ev) => channel.stopListening(ev));
      echo.leave(channelName);
      Object.values(typingTimersRef.current).forEach(clearTimeout);
      typingTimersRef.current = {};
      callbacksRef.current.setTypingUsers?.([]);
    };
  }, [enabled, conversationId, currentUserId]);

  // Subscribe to the user's private channel for conversation list & unread badge updates
  useEffect(() => {
    if (!enabled || !currentUserId) return;

    const echo = getEchoClient();
    if (!echo) return;

    const userChannels = [`user.${currentUserId}`];
    const subscriptions = userChannels.map((chName) => {
      const ch = echo.private(chName);
      const refreshAll = () => {
        callbacksRef.current.onRefreshConversations?.();
        callbacksRef.current.onRefreshUnreadCount?.();
      };
      ch.listen(".message.sent", refreshAll);
      return { chName, ch };
    });

    return () => {
      subscriptions.forEach(({ chName, ch }) => {
        ch.stopListening(".message.sent");
        echo.leave(chName);
      });
    };
  }, [enabled, currentUserId]);

  return { sendTyping };
}
