"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { Bell, CheckCheck, BellRing } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import { activerPushDjassa } from "@/lib/pushDjassa";

interface NotificationItem {
  id: string;
  title: string;
  body: string | null;
  link: string | null;
  read_at: string | null;
  created_at: string;
}

export function NotificationBell({ userId }: { userId?: string }) {
  const [open, setOpen] = useState(false);
  const [notifs, setNotifs] = useState<NotificationItem[]>([]);
  const [permission, setPermission] = useState<NotificationPermission | "unsupported">("default");
  const dropdownRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifs.filter((n) => !n.read_at).length;

  useEffect(() => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      setPermission("unsupported");
    } else {
      setPermission(Notification.permission);
    }
  }, []);

  useEffect(() => {
    if (!userId) return;

    supabase
      .from("notifications")
      .select("id, title, body, link, read_at, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(20)
      .then(({ data }) => {
        if (data) setNotifs(data);
      });

    const channel = supabase
      .channel(`djassa-notifs-${userId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "notifications",
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          const n = payload.new as NotificationItem;
          setNotifs((prev) => [n, ...prev].slice(0, 20));
          toast(n.title, { description: n.body || undefined });

          if ("Notification" in window && Notification.permission === "granted") {
            new Notification(n.title, {
              body: n.body || undefined,
              icon: "/logo-djassa.png",
            });
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  async function markAllAsRead() {
    if (!userId || unreadCount === 0) return;
    const now = new Date().toISOString();
    setNotifs((prev) => prev.map((n) => ({ ...n, read_at: n.read_at ?? now })));

    await supabase
      .from("notifications")
      .update({ read_at: now })
      .eq("user_id", userId)
      .is("read_at", null);
  }

  async function handleEnable() {
    if (!userId) return;
    const res = await activerPushDjassa(userId);
    if ("Notification" in window) setPermission(Notification.permission);

    if (res.ok) {
      toast.success("Notifications activées !");
    } else if (res.reason === "ios_install_required") {
      toast.info("Sur iPhone : appuyez sur Partager → Sur l'écran d'accueil pour activer les alertes.");
    } else if (res.reason === "denied") {
      toast.error("Notifications bloquées dans votre navigateur.");
    }
  }

  if (!userId) {
    return (
      <Link
        href="/auth/login"
        aria-label="Notifications"
        title="Connectez-vous pour voir vos notifications"
        className="relative inline-flex items-center justify-center w-9 h-9 rounded-xl border border-gray-200 bg-white hover:bg-emerald-50 text-gray-500 hover:text-emerald-600 transition"
      >
        <Bell className="w-4 h-4" />
      </Link>
    );
  }

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Notifications"
        className="relative inline-flex items-center justify-center w-9 h-9 rounded-xl border border-gray-200 bg-white hover:bg-emerald-50 text-gray-800 hover:text-emerald-600 transition cursor-pointer"
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-emerald-600 px-1 text-[10px] font-bold text-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-xl border border-gray-200 bg-white shadow-xl z-50 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 bg-gray-50">
            <span className="font-bold text-sm text-gray-900">
              Notifications {unreadCount > 0 && `(${unreadCount})`}
            </span>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllAsRead}
                className="flex items-center gap-1 text-xs font-semibold text-emerald-600 hover:underline cursor-pointer"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                Tout marquer lu
              </button>
            )}
          </div>

          {permission === "default" && (
            <div className="px-4 py-2.5 bg-emerald-50 border-b border-emerald-100 flex items-center justify-between gap-2">
              <p className="text-xs text-emerald-900 leading-snug">
                Soyez alerté quand un acheteur s&apos;intéresse ou pour republier votre annonce.
              </p>
              <button
                type="button"
                onClick={handleEnable}
                className="shrink-0 inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
              >
                <BellRing className="w-3.5 h-3.5" />
                Activer
              </button>
            </div>
          )}

          <div className="max-h-96 overflow-y-auto divide-y divide-gray-100">
            {notifs.length === 0 ? (
              <div className="py-10 text-center text-sm text-gray-500">
                Aucune notification pour le moment.
              </div>
            ) : (
              notifs.map((n) => (
                <Link
                  key={n.id}
                  href={n.link || "/mon-profil"}
                  onClick={() => setOpen(false)}
                  className={`block px-4 py-3 hover:bg-gray-50 transition-colors ${
                    !n.read_at ? "bg-emerald-50/50" : ""
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold text-gray-900">{n.title}</p>
                    {!n.read_at && (
                      <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-emerald-600" />
                    )}
                  </div>
                  {n.body && (
                    <p className="mt-0.5 text-xs text-gray-600 line-clamp-2">{n.body}</p>
                  )}
                  <p className="mt-1 text-[11px] text-gray-400">
                    {new Date(n.created_at).toLocaleDateString("fr-FR", {
                      day: "numeric",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </Link>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
