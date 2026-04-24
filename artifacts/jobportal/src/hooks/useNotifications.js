import { useEffect, useState, useCallback } from "react";
import { listNotifications, unreadCount, markAllRead, isRead } from "@/services/notificationService.js";

export function useNotifications() {
  const [items, setItems] = useState(() => listNotifications());
  const [unread, setUnread] = useState(() => unreadCount());

  useEffect(() => {
    function refresh() {
      setItems(listNotifications());
      setUnread(unreadCount());
    }
    refresh();
    function handler(e) {
      if (!e.detail || e.detail.key === "notifications" || e.detail.key === "notifications:read") {
        refresh();
      }
    }
    window.addEventListener("jobportal:storage", handler);
    return () => window.removeEventListener("jobportal:storage", handler);
  }, []);

  const markRead = useCallback(() => {
    markAllRead();
  }, []);

  return { items, unread, markRead, isRead };
}
