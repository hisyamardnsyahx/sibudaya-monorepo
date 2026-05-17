export type DashboardNavIcon = "home" | "apply" | "settings" | "history" | "users";

export type DashboardNavItem = {
  href: string;
  label: string;
  icon: DashboardNavIcon;
  isActive: boolean;
};

type DashboardRole = "USER" | "LEMBAGA" | "ADMIN" | "SUPER_ADMIN" | string | null | undefined;

export function isAdminDashboardRole(role: DashboardRole) {
  return role === "ADMIN" || role === "SUPER_ADMIN";
}

export function getDashboardNavItems(pathname: string, role: DashboardRole): DashboardNavItem[] {
  const isAdminRole = isAdminDashboardRole(role);

  if (!isAdminRole) {
    return [
      {
        href: "/dashboard",
        label: "Beranda",
        icon: "home",
        isActive: pathname === "/dashboard" || pathname.startsWith("/dashboard/status"),
      },
      {
        href: "/dashboard/ajukan-fasilitasi",
        label: "Ajukan Fasilitasi",
        icon: "apply",
        isActive: pathname.startsWith("/dashboard/ajukan-fasilitasi"),
      },
    ];
  }

  return [
    {
      href: "/dashboard/admin",
      label: "Beranda",
      icon: "home",
      isActive: pathname === "/dashboard/admin" || pathname.startsWith("/dashboard/admin/status"),
    },
    {
      href: "/dashboard/admin/pengaturan-fasilitasi",
      label: "Pengaturan Fasilitasi",
      icon: "settings",
      isActive: pathname.startsWith("/dashboard/admin/pengaturan-fasilitasi"),
    },
    {
      href: "/dashboard/admin/lembaga-budaya",
      label: "Lembaga Budaya",
      icon: "users",
      isActive: pathname.startsWith("/dashboard/admin/lembaga-budaya"),
    },
    {
      href: "/dashboard/admin/riwayat-fasilitasi",
      label: "Riwayat Fasilitasi",
      icon: "history",
      isActive: pathname.startsWith("/dashboard/admin/riwayat-fasilitasi"),
    },
    ...(role === "SUPER_ADMIN"
      ? [
          {
            href: "/dashboard/admin/pengaturan-akun",
            label: "Manajemen Pengguna",
            icon: "users" as const,
            isActive: pathname.startsWith("/dashboard/admin/pengaturan-akun"),
          },
        ]
      : []),
  ];
}
