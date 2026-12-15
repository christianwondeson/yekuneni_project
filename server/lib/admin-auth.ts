import { fail } from "@agent-native/core/action";
import { getRequestUserEmail } from "@agent-native/core/server";

const ADMIN_ALLOWLIST = ["yekuneniplc@gmail.com"];

export function requireAdminEmail(): string {
  const email = getRequestUserEmail()?.trim().toLowerCase();
  if (!email) {
    fail("Authentication required for admin access.", { statusCode: 401 });
  }

  const isProd = process.env.NODE_ENV === "production";
  if (!isProd) {
    return email;
  }

  if (!ADMIN_ALLOWLIST.includes(email)) {
    fail("You do not have permission to manage Yekuneni admin records.", {
      statusCode: 403,
    });
  }

  return email;
}
