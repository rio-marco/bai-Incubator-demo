export const ADMIN_ROLES = ["SUPER_ADMIN", "SUB_ADMIN"] as const;
export type AdminRole = (typeof ADMIN_ROLES)[number];

export const ADMIN_PERMISSIONS = [
  "admins.manage",
  "users.read",
  "users.manage",
  "agents.review",
  "agents.manage",
  "tokens.manage",
  "connectors.manage",
  "audit.read",
] as const;
export type AdminPermission = (typeof ADMIN_PERMISSIONS)[number];

export const USER_STATUS = ["ACTIVE", "SUSPENDED", "PENDING_VERIFICATION"] as const;
export type UserStatus = (typeof USER_STATUS)[number];

export const AGENT_PROVIDER_STATUS = [
  "PENDING_REVIEW",
  "APPROVED",
  "REJECTED",
  "SUSPENDED",
] as const;
export type AgentProviderStatus = (typeof AGENT_PROVIDER_STATUS)[number];

export const DEVELOPER_ROLES = ["OWNER", "MEMBER"] as const;
export type DeveloperRole = (typeof DEVELOPER_ROLES)[number];

export type SessionPrincipal =
  | { kind: "admin"; id: string; role: AdminRole; permissions: string[] }
  | { kind: "user"; id: string }
  | { kind: "agent"; id: string; developerId?: string; developerRole?: DeveloperRole };

export function hasAdminPermission(
  role: AdminRole,
  permissions: string[],
  required: AdminPermission
) {
  return role === "SUPER_ADMIN" || permissions.includes(required);
}
