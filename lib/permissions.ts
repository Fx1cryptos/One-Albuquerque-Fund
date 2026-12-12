export const roles = [
  "SUPER_ADMIN",
  "EXECUTIVE_DIRECTOR",
  "FINANCE_MANAGER",
  "GRANT_MANAGER",
  "GRANT_REVIEWER",
  "EVENT_MANAGER",
  "COMMUNICATIONS_MANAGER",
  "VOLUNTEER_MANAGER",
  "CONTENT_EDITOR",
  "READ_ONLY_AUDITOR",
] as const;
export type Role = (typeof roles)[number];
const access: Record<Role, readonly string[]> = {
  SUPER_ADMIN: ["*"],
  EXECUTIVE_DIRECTOR: [
    "overview",
    "finance",
    "approve",
    "directory",
    "communications",
    "content",
    "opportunities",
    "audit",
    "fundraising",
  ],
  FINANCE_MANAGER: ["overview", "finance", "fundraising"],
  GRANT_MANAGER: ["overview", "opportunities"],
  GRANT_REVIEWER: ["overview", "opportunities"],
  EVENT_MANAGER: ["overview", "opportunities"],
  COMMUNICATIONS_MANAGER: ["overview", "communications", "directory"],
  VOLUNTEER_MANAGER: ["overview", "opportunities"],
  CONTENT_EDITOR: ["overview", "content"],
  READ_ONLY_AUDITOR: ["overview", "audit"],
};
export function permits(role: string, p: string) {
  const a = Object.hasOwn(access, role) ? access[role as Role] : [];
  return a.includes("*") || a.includes(p);
}
export function kinds(role: string) {
  if (role === "SUPER_ADMIN" || role === "EXECUTIVE_DIRECTOR")
    return ["Grant", "Volunteer", "Event", "Sponsorship"];
  if (role === "GRANT_MANAGER" || role === "GRANT_REVIEWER") return ["Grant"];
  if (role === "EVENT_MANAGER") return ["Event"];
  if (role === "VOLUNTEER_MANAGER") return ["Volunteer"];
  return [];
}
