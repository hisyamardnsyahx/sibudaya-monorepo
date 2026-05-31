import assert from "node:assert/strict";
import {
  getAdminDashboardPath,
  getLoginPath,
  getLogoutRedirectPath,
  getUserDashboardPath,
} from "../app/lib/auth-routes.ts";

assert.equal(getLoginPath(), "/login");
assert.equal(getLogoutRedirectPath(), "/login");
assert.equal(getUserDashboardPath(), "/dashboard");
assert.equal(getAdminDashboardPath(), "/dashboard/admin");
