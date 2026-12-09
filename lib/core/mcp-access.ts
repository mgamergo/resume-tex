export type McpIdentity = {
  subject: string;
  email?: string;
  emailVerified?: boolean;
};

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export function allowedEmails(raw = process.env.MCP_ALLOWED_EMAILS) {
  return new Set((raw ?? "").split(",").map(normalizeEmail).filter(Boolean));
}

/** Returns the verified allowlisted email that grants access, or null when access comes from the owner ID or is denied. */
export function allowlistedEmail(identity: McpIdentity) {
  if (!identity.email || identity.emailVerified !== true) return null;
  const email = normalizeEmail(identity.email);
  return allowedEmails().has(email) ? email : null;
}

export function isMcpOwner(subject: string) {
  const owner = process.env.MCP_OWNER_CLERK_ID;
  return Boolean(owner) && subject === owner;
}

export function mcpAllowed(identity: McpIdentity) {
  return isMcpOwner(identity.subject) || allowlistedEmail(identity) !== null;
}
