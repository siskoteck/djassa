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
        href="/connexion"
        aria-label="Notifications"
        title="Connectez-vous pour voir vos notifications"
        className="relative inline-flex items-center justify-center w-9 h-9 shrink-0 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-[#1e293b] hover:bg-emerald-50 dark:hover:bg-slate-800 text-gray-600 dark:text-slate-300 hover:text-[#15803D] transition"
      >
        <Bell className="w-4 h-4" />
      </Link>
    );
  }

  return (
    <div className="relative shrink-0" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Notifications"
        className="relative inline-flex items-center justify-center w-9 h-9 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-[#1e293b] hover:bg-emerald-50 dark:hover:bg-slate-800 text-[#1F2937] dark:text-slate-100 hover:text-[#15803D] transition cursor-pointer"
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#15803D] px-1 text-[10px] font-bold text-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="fixed inset-x-3 top-16 sm:absolute sm:inset-x-auto sm:right-0 sm:top-auto sm:mt-2 sm:w-96 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-[#1e293b] shadow-xl z-50 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-slate-700 bg-gray-50 dark:bg-[#111827]">
            <span className="font-bold text-sm text-gray-900 dark:text-slate-100">
              Notifications {unreadCount > 0 && `(${unreadCount})`}
            </span>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllAsRead}
                className="flex items-center gap-1 text-xs font-semibold text-[#15803D] dark:text-[#34D399] hover:underline cursor-pointer"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                Tout marquer lu
              </button>
            )}
          </div>

          {permission === "default" && (
            <div className="px-4 py-2.5 bg-emerald-50 dark:bg-emerald-500/15 border-b border-emerald-200/70 dark:border-emerald-500/30 flex items-center justify-between gap-2">
              <p className="text-xs text-emerald-900 dark:text-emerald-300 leading-snug">
                Soyez alerté quand un acheteur s&apos;intéresse ou pour republier votre annonce.
              </p>
              <button
                type="button"
                onClick={handleEnable}
                className="shrink-0 inline-flex items-center gap-1 rounded-lg bg-[#15803D] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#166534] cursor-pointer"
              >
                <BellRing className="w-3.5 h-3.5" />
                Activer
              </button>
            </div>
          )}

          <div className="max-h-[70vh] sm:max-h-96 overflow-y-auto divide-y divide-gray-100 dark:divide-slate-700/70">
            {notifs.length === 0 ? (
              <div className="py-10 text-center text-sm text-gray-500 dark:text-slate-400">
                Aucune notification pour le moment.
              </div>
            ) : (
              notifs.map((n) => (
                <Link
                  key={n.id}
                  href={n.link || "/mon-compte"}
                  onClick={() => setOpen(false)}
                  className={`block px-4 py-3 hover:bg-gray-50 dark:hover:bg-slate-800/60 transition-colors ${
                    !n.read_at ? "bg-emerald-50/50 dark:bg-emerald-500/10" : ""
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold text-gray-900 dark:text-slate-100">
                      {n.title}
                    </p>
                    {!n.read_at && (
                      <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#15803D]" />
                    )}
                  </div>
                  {n.body && (
                    <p className="mt-0.5 text-xs text-gray-600 dark:text-slate-300 line-clamp-2">
                      {n.body}
                    </p>
                  )}
                  <p className="mt-1 text-[11px] text-gray-400 dark:text-slate-500">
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
