import { ADMIN_ROLES } from "@/constants/status";
export type AdminRole = (typeof ADMIN_ROLES)[keyof typeof ADMIN_ROLES];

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

export type SessionPrincipal =
  | { kind: "admin"; id: string; role: AdminRole; permissions: string[] }
  | { kind: "user"; id: string }
  | { kind: "agent"; id: string };

export function hasAdminPermission(role: AdminRole, permissions: string[], required: AdminPermission) {
  return role === ADMIN_ROLES.SUPER_ADMIN || permissions.includes(required);
}
