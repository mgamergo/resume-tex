import { afterEach, describe, expect, test } from "bun:test";
import { allowedEmails, mcpAllowed } from "../../lib/core/mcp-access";

const keys = ["MCP_OWNER_CLERK_ID", "MCP_ALLOWED_EMAILS"] as const;
const saved = keys.map((key) => process.env[key]);
afterEach(() =>
  keys.forEach((key, index) => {
    if (saved[index] === undefined) delete process.env[key];
    else process.env[key] = saved[index];
  }),
);

describe("MCP access allowlist", () => {
  test("parses comma-separated emails case-insensitively and skips blanks", () => {
    expect([...allowedEmails(" A@x.com,, b@Y.com ,")]).toEqual([
      "a@x.com",
      "b@y.com",
    ]);
    expect(allowedEmails(undefined).size).toBe(0);
  });
  test("allows the owner ID or a verified allowlisted email only", () => {
    process.env.MCP_OWNER_CLERK_ID = "user_owner";
    process.env.MCP_ALLOWED_EMAILS = "friend@example.com";
    expect(mcpAllowed({ subject: "user_owner" })).toBe(true);
    expect(
      mcpAllowed({
        subject: "user_friend",
        email: "Friend@Example.com",
        emailVerified: true,
      }),
    ).toBe(true);
    expect(
      mcpAllowed({
        subject: "user_friend",
        email: "friend@example.com",
        emailVerified: false,
      }),
    ).toBe(false);
    expect(
      mcpAllowed({
        subject: "user_other",
        email: "x@example.com",
        emailVerified: true,
      }),
    ).toBe(false);
    process.env.MCP_OWNER_CLERK_ID = "";
    process.env.MCP_ALLOWED_EMAILS = "";
    expect(mcpAllowed({ subject: "" })).toBe(false);
  });
});
