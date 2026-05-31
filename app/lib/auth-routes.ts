export function getLoginPath(): string {
  return "/login";
}

export function getLogoutRedirectPath(): string {
  return getLoginPath();
}

export function getUserDashboardPath(): string {
  return "/dashboard";
}

export function getAdminDashboardPath(): string {
  return "/dashboard/admin";
}
