/** Shared numeric status and role constants. Keep database/API values aligned. */
export const USER_STATUS = {
  PENDING: 1,
  ACTIVE: 2,
  SUSPENDED: 3,
} as const;

export const AGENT_STATUS = {
  PENDING: 1,
  ACTIVE: 2,
  SUSPENDED: 3,
} as const;

export const ADMIN_ROLES = {
  SUPER_ADMIN: 1,
  SUB_ADMIN: 2,
} as const;

export const ADMIN_STATUS = {
  PENDING: 1,
  ACTIVE: 2,
  SUSPENDED: 3,
} as const;

export const OTP_TYPE = {
  REGISTER: 1,
  FORGOT_PASSWORD: 2,
} as const;

export const USER_TYPE = {
  USER: 1,
  AGENT: 2,
  SUB_ADMIN: 3,
} as const;

export type UserStatus = (typeof USER_STATUS)[keyof typeof USER_STATUS];
export type AgentStatus = (typeof AGENT_STATUS)[keyof typeof AGENT_STATUS];
export type AdminRole = (typeof ADMIN_ROLES)[keyof typeof ADMIN_ROLES];
export type AdminStatus = (typeof ADMIN_STATUS)[keyof typeof ADMIN_STATUS];
export type OtpType = (typeof OTP_TYPE)[keyof typeof OTP_TYPE];
export type UserType = (typeof USER_TYPE)[keyof typeof USER_TYPE];
