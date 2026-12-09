"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useRef, useEffect, useCallback, useMemo, type ComponentType } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/app/lib/auth-context";
import { lembagaApi, notifikasiApi } from "@/app/lib/api";
import { withBasePath } from "@/app/lib/base-path";
import { getNotificationDisplayMessage } from "@/app/lib/notification-display";
import type { Lembaga, Notifikasi, SafeUser } from "@/app/lib/types";
import { getDashboardNavItems, type DashboardNavIcon } from "./dashboard-nav-items";

function BellIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M14 21H10"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M17 8C17 5.23858 14.7614 3 12 3C9.23858 3 7 5.23858 7 8V10.7639C7 11.3274 6.8415 11.8796 6.54281 12.3575L5.37988 14.2179C4.54971 15.5462 5.50472 17.25 7.07087 17.25H16.9291C18.4953 17.25 19.4503 15.5462 18.6201 14.2179L17.4572 12.3575C17.1585 11.8796 17 11.3274 17 10.7639V8Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function LogoutIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <polyline points="16,17 21,12 16,7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="21" y1="12" x2="9" y2="12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ProfileIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M12 12C14.7614 12 17 9.76142 17 7C17 4.23858 14.7614 2 12 2C9.23858 2 7 4.23858 7 7C7 9.76142 9.23858 12 12 12Z" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M20.59 22C20.59 18.13 16.74 15 12 15C7.26 15 3.41 18.13 3.41 22" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function InboxIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M3 7L12 13L21 7" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M19 4H5C3.9 4 3 4.9 3 6V18C3 19.1 3.9 20 5 20H19C20.1 20 21 19.1 21 18V6C21 4.9 20.1 4 19 4Z" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function MobileHomeIcon({ active }: { active: boolean }) {
  const color = active ? "currentColor" : "#c23513";
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M3 10.5L12 3L21 10.5" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M6 9.8V20H18V9.8" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function MobileApplyIcon({ active }: { active: boolean }) {
  const color = active ? "currentColor" : "#c23513";
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 19V5" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M6 11L12 5L18 11" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M4 19H20" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function MobileSettingsIcon({ active }: { active: boolean }) {
  const color = active ? "currentColor" : "#c23513";
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 8H20" stroke={color} strokeWidth="2" strokeLinecap="round" />
      <path d="M4 16H20" stroke={color} strokeWidth="2" strokeLinecap="round" />
      <circle cx="9" cy="8" r="2" fill={color} />
      <circle cx="15" cy="16" r="2" fill={color} />
    </svg>
  );
}

function MobileHistoryIcon({ active }: { active: boolean }) {
  const color = active ? "currentColor" : "#c23513";
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 8V12L15 15" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function MobileUsersIcon({ active }: { active: boolean }) {
  const color = active ? "currentColor" : "#c23513";
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M17 21V19C17 16.7909 15.2091 15 13 15H5C2.79086 15 1 16.7909 1 19V21" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M9 11C11.2091 11 13 9.20914 13 7C13 4.79086 11.2091 3 9 3C6.79086 3 5 4.79086 5 7C5 9.20914 6.79086 11 9 11Z" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M23 21V19C22.9993 17.1771 21.765 15.5857 20 15.13" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M16 3.13C17.7699 3.58317 19.0078 5.17799 19.0078 7.005C19.0078 8.83201 17.7699 10.4268 16 10.88" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const mobileNavIcons: Record<DashboardNavIcon, ComponentType<{ active: boolean }>> = {
  home: MobileHomeIcon,
  apply: MobileApplyIcon,
  settings: MobileSettingsIcon,
  history: MobileHistoryIcon,
  users: MobileUsersIcon,
};

function getLembagaFallbackName(lembaga: Lembaga | null) {
  const kepala = lembaga?.kepala_lembaga;
  return [
    kepala?.nama_depan ?? lembaga?.kepala_nama_depan,
    kepala?.nama_belakang ?? lembaga?.kepala_nama_belakang,
  ]
    .filter(Boolean)
    .join(" ")
    .trim();
}

function getDisplayName(user: SafeUser | null | undefined, lembaga: Lembaga | null) {
  const authName = `${user?.first_name ?? ""} ${user?.last_name ?? ""}`.trim();
  if (user?.role === "LEMBAGA") {
    const lembagaName = lembaga?.nama_lembaga?.trim() || getLembagaFallbackName(lembaga);
    return lembagaName || authName || user.email || "User";
  }

  return authName || user?.email || "User";
}

function UserAvatar({ name }: { name: string }) {
  const initial = name.trim().charAt(0).toUpperCase() || "U";

  return (
    <div className="flex size-10 items-center justify-center rounded-full bg-[#c23513] text-[15px] font-semibold text-white">
      {initial}
    </div>
  );
}

function normalizeNotificationsResponse(response: Notifikasi[] | { data?: unknown }): Notifikasi[] {
  if (Array.isArray(response)) return response;
  return Array.isArray(response.data) ? response.data : [];
}

export function DashboardTopbar() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const mobileNotifRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const mobileMenuToggleRef = useRef<HTMLButtonElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const [notifications, setNotifications] = useState<Notifikasi[]>([]);
  const [lembagaProfile, setLembagaProfile] = useState<{ userId: string; data: Lembaga } | null>(null);

  const currentLembagaProfile =
    lembagaProfile && lembagaProfile.userId === user?.user_id ? lembagaProfile.data : null;
  const displayName = useMemo(() => getDisplayName(user, currentLembagaProfile), [user, currentLembagaProfile]);
  const roleLabel =
    user?.role === "SUPER_ADMIN"
      ? "Super Admin"
      : user?.role === "ADMIN"
        ? "Admin"
        : user?.role === "LEMBAGA"
          ? "Lembaga Budaya"
          : "User";
  const mobileNavItems = getDashboardNavItems(pathname, user?.role);

  const unreadCount = Array.isArray(notifications)
    ? notifications.filter((n) => !n.status_baca).length
    : 0;

  const fetchNotifications = useCallback(() => {
    notifikasiApi.getAll()
      .then((res) => setNotifications(normalizeNotificationsResponse(res)))
      .catch(() => setNotifications([]));
  }, []);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  useEffect(() => {
    let ignore = false;

    if (user?.role !== "LEMBAGA" || !user.user_id) return;

    lembagaApi.getMe()
      .then((lembaga) => {
        if (!ignore) setLembagaProfile({ userId: user.user_id, data: lembaga });
      })
      .catch(() => {
        if (!ignore) setLembagaProfile((current) => (current?.userId === user.user_id ? null : current));
      });

    return () => {
      ignore = true;
    };
  }, [user?.role, user?.user_id]);

  async function handleMarkAllAsRead() {
    try {
      await notifikasiApi.markAllAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, status_baca: true })));
    } catch { /* ignore */ }
  }

  async function handleMarkAsRead(id: string) {
    try {
      await notifikasiApi.markAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.notifikasi_id === id ? { ...n, status_baca: true } : n)),
      );
    } catch { /* ignore */ }
  }

  // Click-outside untuk tutup dropdown
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      const target = e.target as Node;
      const clickedNotification =
        Boolean(notifRef.current?.contains(target)) ||
        Boolean(mobileNotifRef.current?.contains(target));

      if (!clickedNotification) {
        setShowNotifications(false);
      }
      if (menuRef.current && !menuRef.current.contains(target)) {
        setShowMenu(false);
      }
      if (
        mobileMenuRef.current &&
        !mobileMenuRef.current.contains(target) &&
        mobileMenuToggleRef.current &&
        !mobileMenuToggleRef.current.contains(target)
      ) {
        setShowMobileMenu(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-20 h-16 border-b border-[rgba(38,43,67,0.12)] bg-white px-4 sm:px-6">
      <div className="relative flex h-full items-center justify-between gap-3">
        <div className="flex items-center gap-3 lg:hidden">
          <Image
            src={withBasePath("/figma/logo-diy-1.png")}
            alt="Dinas Kebudayaan Daerah Istimewa Yogyakarta"
            width={149}
            height={42}
            priority
            className="h-9 w-auto object-contain"
          />
        </div>

        <div className="flex items-center gap-1 lg:hidden">
          <div ref={mobileNotifRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setShowNotifications((value) => !value);
                setShowMobileMenu(false);
                setShowMenu(false);
              }}
              className="relative flex size-10 items-center justify-center rounded-lg text-[rgba(38,43,67,0.9)]"
              aria-label="Notifikasi"
              aria-expanded={showNotifications}
            >
              <BellIcon />
              {unreadCount > 0 ? (
                <span className="absolute right-2 top-2 size-1.75 rounded-full bg-[#cc3e15]" />
              ) : null}
            </button>

            {showNotifications ? (
              <div className="fixed inset-x-4 top-16 z-30 flex max-h-[calc(100dvh-5rem)] flex-col overflow-hidden rounded-[14px] border border-[rgba(38,43,67,0.12)] bg-white shadow-[0_18px_48px_-20px_rgba(22,35,71,0.45)] sm:absolute sm:inset-x-auto sm:right-0 sm:top-[calc(100%+8px)] sm:w-105 sm:max-h-120">
                <div className="flex items-center justify-between px-5 py-4">
                  <h3 className="text-[18px] font-semibold text-[#3c4358]">Notifications</h3>
                  <div className="flex items-center gap-3">
                    <span className="rounded-[999px] bg-[#f1ddd8] px-3 py-1 text-[14px] font-medium text-[#cc3e15]">
                      {unreadCount} New
                    </span>
                    <button type="button" onClick={handleMarkAllAsRead} className="text-[#4a5066]">
                      <InboxIcon />
                    </button>
                  </div>
                </div>

                <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
                  {notifications.length === 0 ? (
                    <div className="border-t border-[rgba(60,67,88,0.14)] px-5 py-8 text-center">
                      <p className="text-[14px] text-[#646b7d]">Tidak ada notifikasi</p>
                    </div>
                  ) : notifications.map((item) => (
                    <button
                      type="button"
                      key={item.notifikasi_id}
                      className="w-full border-t border-[rgba(60,67,88,0.14)] px-5 py-4 text-left"
                      onClick={() => handleMarkAsRead(item.notifikasi_id)}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <h4 className="text-[16px] font-semibold leading-7 text-[#3c4358]">{item.judul}</h4>
                        {!item.status_baca ? <span className="mt-2 size-3 rounded-full bg-[#cc3e15]" /> : null}
                      </div>
                      <p className="mt-1 max-w-85 text-[14px] leading-6 text-[#646b7d]">
                        {getNotificationDisplayMessage(item)}
                      </p>
                      <p className="mt-2 text-[14px] text-[#a0a6b5]">
                        {new Date(item.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          <button
            ref={mobileMenuToggleRef}
            type="button"
            onClick={() => {
              setShowMobileMenu((current) => !current);
              setShowNotifications(false);
              setShowMenu(false);
            }}
            className="flex size-10 items-center justify-center rounded-lg text-[rgba(38,43,67,0.9)]"
            aria-label="Buka menu"
            aria-expanded={showMobileMenu}
            aria-controls="mobile-dashboard-menu"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <path d="M3 4H21V6H3V4ZM3 11H21V13H3V11ZM3 18H21V20H3V18Z" fill="currentColor" />
            </svg>
          </button>
        </div>

        <div className="hidden items-center gap-3 lg:ml-auto lg:flex">
          {/* Notifikasi */}
        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setShowNotifications((v) => !v);
              setShowMenu(false);
            }}
            className="relative flex h-10 w-9.5 items-center justify-center rounded-[48px] text-[rgba(38,43,67,0.9)]"
            aria-label="Notifikasi"
          >
            <BellIcon />
            {unreadCount > 0 ? (
              <span className="absolute right-1.75 top-2.25 size-1.75 rounded-full bg-[#cc3e15]" />
            ) : null}
          </button>

          {showNotifications ? (
            <div className="fixed inset-x-4 top-16 z-30 flex max-h-[calc(100dvh-5rem)] flex-col overflow-hidden rounded-[14px] border border-[rgba(38,43,67,0.12)] bg-white shadow-[0_18px_48px_-20px_rgba(22,35,71,0.45)] sm:absolute sm:inset-x-auto sm:right-0 sm:top-[calc(100%+8px)] sm:w-105 sm:max-h-120">
              <div className="flex items-center justify-between px-5 py-4">
                <h3 className="text-[18px] font-semibold text-[#3c4358]">Notifications</h3>
                <div className="flex items-center gap-3">
                  <span className="rounded-[999px] bg-[#f1ddd8] px-3 py-1 text-[14px] font-medium text-[#cc3e15]">
                    {unreadCount} New
                  </span>
                  <button type="button" onClick={handleMarkAllAsRead} className="text-[#4a5066]">
                    <InboxIcon />
                  </button>
                </div>
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
                {notifications.length === 0 ? (
                  <div className="border-t border-[rgba(60,67,88,0.14)] px-5 py-8 text-center">
                    <p className="text-[14px] text-[#646b7d]">Tidak ada notifikasi</p>
                  </div>
                ) : notifications.map((item) => (
                  <button
                    type="button"
                    key={item.notifikasi_id}
                    className="w-full border-t border-[rgba(60,67,88,0.14)] px-5 py-4 text-left"
                    onClick={() => handleMarkAsRead(item.notifikasi_id)}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <h4 className="text-[16px] font-semibold leading-7 text-[#3c4358]">{item.judul}</h4>
                      {!item.status_baca ? <span className="mt-2 size-3 rounded-full bg-[#cc3e15]" /> : null}
                    </div>
                    <p className="mt-1 max-w-85 text-[14px] leading-6 text-[#646b7d]">
                      {getNotificationDisplayMessage(item)}
                    </p>
                    <p className="mt-2 text-[14px] text-[#a0a6b5]">
                      {new Date(item.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </div>

        {/* Avatar + Dropdown */}
        <div ref={menuRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setShowMenu((v) => !v);
              setShowNotifications(false);
            }}
            className="cursor-pointer rounded-full focus:outline-none focus:ring-2 focus:ring-[#c23513] focus:ring-offset-2"
            aria-label="Menu profil"
          >
            <UserAvatar name={displayName} />
          </button>

          {showMenu && (
            <div className="absolute right-0 top-[calc(100%+8px)] z-30 w-67.5 overflow-hidden rounded-[14px] border border-[rgba(38,43,67,0.12)] bg-[#f9f9fb] p-3 shadow-[0_18px_48px_-20px_rgba(22,35,71,0.45)]">
              <div className="rounded-[10px] bg-white">
                <div className="flex items-center gap-3 px-4 py-4">
                  <UserAvatar name={displayName} />
                  <div className="min-w-0">
                    <p className="truncate text-[15px] font-semibold leading-5.5 text-[#3c4358]">
                      {displayName}
                    </p>
                    <p className="text-[12px] leading-5 text-[#8a90a5]">{roleLabel}</p>
                  </div>
                </div>

                <div className="h-px w-full bg-[rgba(60,67,88,0.14)]" />

                <button
                  type="button"
                  onClick={() => {
                    setShowMenu(false);
                    router.push("/dashboard/my-profile");
                  }}
                  className="flex w-full items-center gap-3 px-4 py-3 text-left text-[#3c4358] transition-colors hover:bg-[rgba(60,67,88,0.06)]"
                >
                  <ProfileIcon />
                  <span className="text-[16px] leading-6">My Profile</span>
                </button>

                <div className="h-px w-full bg-[rgba(60,67,88,0.14)]" />

                <div className="p-3">
                  <button
                    type="button"
                    onClick={() => {
                      setShowMenu(false);
                      logout();
                    }}
                    className="flex h-11.5 w-full items-center justify-center gap-2 rounded-[10px] bg-[#ff4d4f] px-4 text-[15px] font-medium leading-6 text-white transition-colors hover:bg-[#ee4346]"
                  >
                    <span>Logout</span>
                    <LogoutIcon />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
        </div>
      </div>

      {showMobileMenu ? (
        <div className="absolute right-0 top-full z-30 mt-2 w-85 max-w-[calc(100vw-2rem)] overflow-hidden rounded-[14px] border border-[rgba(38,43,67,0.12)] bg-[#f9f9fb] shadow-[0_18px_48px_-20px_rgba(22,35,71,0.45)] lg:hidden">
          <div id="mobile-dashboard-menu" ref={mobileMenuRef} className="flex flex-col">
            <Link
              href="/dashboard/my-profile"
              className="flex items-center gap-3 border-b border-[rgba(38,43,67,0.12)] bg-white px-4 py-3.5 text-left transition-colors hover:bg-[rgba(194,53,19,0.04)]"
              onClick={() => setShowMobileMenu(false)}
              aria-label="Buka profil saya"
            >
              <UserAvatar name={displayName} />
              <div className="min-w-0">
                <p className="truncate text-[14px] font-semibold leading-5.5 text-[#3c4358]">
                  {displayName}
                </p>
                <p className="text-[13px] leading-5 text-[#8a90a5]">
                  {roleLabel}
                </p>
              </div>
            </Link>

            <div className="space-y-2 bg-[#f9f9fb] p-4">
              {mobileNavItems.map((item) => {
                const Icon = mobileNavIcons[item.icon];

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex h-11 items-center justify-center gap-2 rounded-[10px] px-4 text-[14px] font-medium leading-6 transition-colors ${
                      item.isActive
                        ? "bg-[#c23513] text-white"
                        : "bg-white text-[#c23513] hover:bg-[rgba(194,53,19,0.06)]"
                    }`}
                    onClick={() => setShowMobileMenu(false)}
                  >
                    <Icon active={item.isActive} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                setShowMobileMenu(false);
                setShowMenu(false);
                logout();
              }}
              className="border-t border-[rgba(38,43,67,0.12)] bg-white px-4 py-3 text-center text-[14px] font-medium text-[#c23513]"
            >
              Logout
            </button>
          </div>
        </div>
      ) : null}
    </header>
  );
}
