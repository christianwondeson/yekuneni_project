import { createAuthPlugin } from "@agent-native/core/server";

// Email/password auth with optional Google OAuth (enabled automatically when
// GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET are set). No marketing copy — a
// blank app defines its own brand on the login page when it needs one by setting loginHtml in this config.
export default createAuthPlugin({
  rootAuth: false, // auth is not served on / by default
  workspaceAppAudience: "public",
  workspaceAppPublicPaths: [
    "/",
    "/about",
    "/categories",
    "/contact",
    "/faq",
    "/privacy",
    "/process",
    "/products",
    "/quality",
    "/terms",
  ],
  publicPaths: [
    "/_agent-native/actions/get-actions-batch",
    "/_agent-native/actions/list-products",
    "/_agent-native/actions/list-categories",
    "/_agent-native/actions/get-product",
    "/_agent-native/actions/create-inquiry",
    "/_agent-native/actions/ask-assistant",
  ],
});
