import { createAuthPlugin } from "@agent-native/core/server";
import { signInJourneyInlineScript } from "@agent-native/core/shared";

const AUTH_STYLES = `
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  :root {
    color-scheme: dark;
    --bg: #0b1210;
    --panel: #101b17;
    --surface: #15231e;
    --border: rgba(242, 236, 224, 0.14);
    --copper: #c1834e;
    --ivory: #f2ece0;
    --sage: #9aa79c;
    --danger: #e26d6d;
  }
  body {
    min-height: 100vh;
    display: grid;
    place-items: center;
    padding: 20px;
    background: radial-gradient(circle at 20% 20%, rgba(193,131,78,0.09), transparent 55%), var(--bg);
    color: var(--ivory);
    font-family: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  }
  .card {
    width: 100%;
    max-width: 420px;
    background: var(--panel);
    border: 1px solid var(--border);
    border-radius: 14px;
    padding: 28px;
    box-shadow: 0 24px 60px rgba(0,0,0,0.45);
  }
  .eyebrow {
    font-size: 11px;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--copper);
    font-weight: 700;
  }
  h1 {
    margin-top: 8px;
    font-size: 26px;
    font-weight: 700;
    line-height: 1.2;
  }
  .sub {
    margin-top: 6px;
    font-size: 13px;
    color: var(--sage);
    line-height: 1.5;
  }
  .tabs {
    margin-top: 20px;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 6px;
    background: var(--bg);
    padding: 4px;
    border-radius: 8px;
    border: 1px solid var(--border);
  }
  .tab {
    border: 0;
    background: transparent;
    color: var(--sage);
    font-size: 12px;
    font-weight: 600;
    padding: 8px 10px;
    border-radius: 6px;
    cursor: pointer;
  }
  .tab.active {
    background: var(--copper);
    color: var(--bg);
  }
  form { margin-top: 18px; display: grid; gap: 14px; }
  label { display: block; font-size: 12px; font-weight: 600; margin-bottom: 6px; }
  input {
    width: 100%;
    min-height: 40px;
    border-radius: 8px;
    border: 1px solid var(--border);
    background: var(--bg);
    color: var(--ivory);
    padding: 0 12px;
    font-size: 14px;
    outline: none;
  }
  input:focus { border-color: var(--copper); }
  .pw-field { position: relative; }
  .pw-field input { padding-right: 42px; }
  .pw-eye {
    position: absolute;
    right: 6px;
    top: 50%;
    transform: translateY(-50%);
    width: 32px;
    height: 32px;
    border: 0;
    background: transparent;
    color: var(--sage);
    display: grid;
    place-items: center;
    cursor: pointer;
    border-radius: 6px;
  }
  .pw-eye:hover { color: var(--ivory); }
  .pw-rules {
    margin-top: 8px;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 4px 8px;
    font-size: 11px;
    color: var(--sage);
  }
  .pw-rule.pass { color: #7ac789; }
  .pw-meter {
    height: 4px;
    border-radius: 999px;
    background: rgba(255,255,255,0.08);
    overflow: hidden;
    margin-top: 8px;
  }
  .pw-meter-bar {
    height: 100%;
    width: 0%;
    background: var(--danger);
    transition: width 180ms ease, background 180ms ease;
  }
  .btn {
    min-height: 42px;
    border: 0;
    border-radius: 8px;
    background: var(--copper);
    color: var(--bg);
    font-size: 13px;
    font-weight: 700;
    cursor: pointer;
    margin-top: 4px;
  }
  .btn:hover { background: var(--ivory); }
  .btn:disabled { opacity: 0.6; cursor: wait; }
  .link-btn {
    background: none;
    border: 0;
    color: var(--copper);
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    padding: 0;
    text-align: left;
  }
  .msg {
    font-size: 12px;
    padding: 10px 12px;
    border-radius: 8px;
    display: none;
  }
  .msg.error { display: block; background: rgba(226,109,109,0.12); border: 1px solid var(--danger); color: var(--danger); }
  .msg.ok { display: block; background: rgba(193,131,78,0.12); border: 1px solid var(--copper); color: var(--ivory); }
  .foot { margin-top: 18px; padding-top: 14px; border-top: 1px solid var(--border); display: flex; justify-content: space-between; font-size: 12px; color: var(--sage); }
  .foot a { color: var(--sage); text-decoration: none; }
  .foot a:hover { color: var(--copper); }
`;

const loginHtml = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Admin Sign In — Yekuneni Import & Export PLC</title>
  <style>${AUTH_STYLES}</style>
</head>
<body>
  <main class="card">
    <p class="eyebrow">Yekuneni Export Console</p>
    <h1 id="heading">Admin Sign In</h1>
    <p class="sub" id="subheading">Sign in with your authorized Yekuneni account to manage export pricing, images, and revenue.</p>

    <div class="tabs" id="mode-tabs">
      <button type="button" class="tab active" data-mode="login">Sign In</button>
      <button type="button" class="tab" data-mode="signup">Create Account</button>
    </div>

    <form id="auth-form">
      <div>
        <label for="email">Admin Email</label>
        <input id="email" name="email" type="email" autocomplete="username" placeholder="Yekuneniplc@gmail.com" required />
      </div>
      <div id="pw-wrap">
        <label for="password">Password</label>
        <div class="pw-field">
          <input id="password" name="password" type="password" autocomplete="current-password" minlength="8" required />
          <button type="button" class="pw-eye" data-toggle-pw="password" aria-label="Show password" aria-pressed="false">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
          </button>
        </div>
        <div id="pw-strength" style="display:none;">
          <div class="pw-meter"><div class="pw-meter-bar" id="pw-bar"></div></div>
          <div class="pw-rules" id="pw-rules">
            <span class="pw-rule" data-rule="len">• 10+ characters</span>
            <span class="pw-rule" data-rule="up">• Uppercase (A-Z)</span>
            <span class="pw-rule" data-rule="low">• Lowercase (a-z)</span>
            <span class="pw-rule" data-rule="num">• Number &amp; symbol</span>
          </div>
        </div>
      </div>
      <div id="status" class="msg" role="alert"></div>
      <button type="submit" class="btn" id="submit-btn">Sign In</button>
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <button type="button" class="link-btn" id="forgot-toggle">Forgot password?</button>
      </div>
    </form>

    <div class="foot">
      <a href="/">← Back to website</a>
      <span>BetterAuth Secured</span>
    </div>
  </main>

  <script>${signInJourneyInlineScript()}</script>
  <script>
    (function () {
      var mode = "login";
      var journey = __anCreateSignInJourney("", "/admin");
      var resumeHref = journey.journeyForLocation(window.location).resumeHref || "/admin";

      var tabs = document.querySelectorAll(".tab");
      var heading = document.getElementById("heading");
      var subheading = document.getElementById("subheading");
      var pwWrap = document.getElementById("pw-wrap");
      var pwInput = document.getElementById("password");
      var pwStrength = document.getElementById("pw-strength");
      var pwBar = document.getElementById("pw-bar");
      var submitBtn = document.getElementById("submit-btn");
      var forgotBtn = document.getElementById("forgot-toggle");
      var statusEl = document.getElementById("status");
      var form = document.getElementById("auth-form");

      var EYE_OPEN = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>';
      var EYE_OFF = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M17.94 17.94A10.94 10.94 0 0 1 12 19c-6.5 0-10-7-10-7a21.78 21.78 0 0 1 5.06-5.94"/><path d="M9.9 4.24A10.94 10.94 0 0 1 12 4c6.5 0 10 7 10 7a21.8 21.8 0 0 1-2.16 3.19"/><line x1="2" y1="2" x2="22" y2="22"/></svg>';

      document.querySelectorAll("[data-toggle-pw]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var target = document.getElementById(btn.getAttribute("data-toggle-pw"));
          if (!target) return;
          var showing = target.type === "text";
          target.type = showing ? "password" : "text";
          btn.setAttribute("aria-pressed", String(!showing));
          btn.setAttribute("aria-label", showing ? "Show password" : "Hide password");
          btn.innerHTML = showing ? EYE_OPEN : EYE_OFF;
        });
      });

      function checkPasswordStrength(pw) {
        var rules = {
          len: pw.length >= 10,
          up: /[A-Z]/.test(pw),
          low: /[a-z]/.test(pw),
          num: /[0-9]/.test(pw) && /[^A-Za-z0-9]/.test(pw),
        };
        var score = (rules.len ? 1 : 0) + (rules.up ? 1 : 0) + (rules.low ? 1 : 0) + (rules.num ? 1 : 0);
        if (pwStrength) {
          Object.keys(rules).forEach(function (k) {
            var el = document.querySelector('[data-rule="' + k + '"]');
            if (el) el.className = "pw-rule" + (rules[k] ? " pass" : "");
          });
          pwBar.style.width = (score * 25) + "%";
          pwBar.style.background = score === 4 ? "#7ac789" : score >= 2 ? "#c1834e" : "#e26d6d";
        }
        return score === 4;
      }

      pwInput.addEventListener("input", function () {
        if (mode === "signup") checkPasswordStrength(pwInput.value);
      });

      function showMsg(kind, text) {
        statusEl.className = "msg " + kind;
        statusEl.textContent = text;
      }

      function setMode(next) {
        mode = next;
        statusEl.className = "msg";
        tabs.forEach(function (t) { t.classList.toggle("active", t.dataset.mode === next); });
        if (next === "login") {
          heading.textContent = "Admin Sign In";
          subheading.textContent = "Sign in with your authorized Yekuneni account to manage export pricing, images, and revenue.";
          pwWrap.style.display = "block";
          pwStrength.style.display = "none";
          pwInput.required = true;
          pwInput.minLength = 8;
          pwInput.autocomplete = "current-password";
          submitBtn.textContent = "Sign In";
          forgotBtn.textContent = "Forgot password?";
        } else if (next === "signup") {
          heading.textContent = "Create Admin Account";
          subheading.textContent = "Register using your authorized Yekuneni email with a strong password.";
          pwWrap.style.display = "block";
          pwStrength.style.display = "block";
          pwInput.required = true;
          pwInput.minLength = 10;
          pwInput.autocomplete = "new-password";
          checkPasswordStrength(pwInput.value);
          submitBtn.textContent = "Create Account";
          forgotBtn.textContent = "Forgot password?";
        } else {
          heading.textContent = "Reset Password";
          subheading.textContent = "Enter your admin email address to receive a password reset link.";
          pwWrap.style.display = "none";
          pwStrength.style.display = "none";
          pwInput.required = false;
          submitBtn.textContent = "Send Reset Link";
          forgotBtn.textContent = "Back to Sign In";
        }
      }

      tabs.forEach(function (t) {
        t.addEventListener("click", function () { setMode(t.dataset.mode); });
      });

      forgotBtn.addEventListener("click", function () {
        setMode(mode === "forgot" ? "login" : "forgot");
      });

      function postJson(url, body) {
        return fetch(url, {
          method: "POST",
          headers: { "content-type": "application/json" },
          credentials: "same-origin",
          body: JSON.stringify(body),
        }).then(function (r) {
          return r.json().catch(function () { return {}; }).then(function (d) {
            if (!r.ok || d.error) throw new Error(d.error || d.message || "Request failed");
            return d;
          });
        });
      }

      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var email = document.getElementById("email").value.trim();
        var password = pwInput.value;
        submitBtn.disabled = true;
        statusEl.className = "msg";

        var task;
        if (mode === "login") {
          task = postJson("/_agent-native/auth/login", { email: email, password: password })
            .then(function () { window.location.replace(resumeHref); });
        } else if (mode === "signup") {
          if (!checkPasswordStrength(password)) {
            showMsg("error", "Use 10+ characters with uppercase, lowercase, a number, and a symbol.");
            submitBtn.disabled = false;
            return;
          }
          task = postJson("/_agent-native/auth/register", { email: email, password: password })
            .then(function () { return postJson("/_agent-native/auth/login", { email: email, password: password }); })
            .then(function () { window.location.replace(resumeHref); });
        } else {
          task = postJson("/_agent-native/auth/ba/request-password-reset", {
            email: email,
            redirectTo: window.location.origin + "/reset-password",
          }).then(function () {
            showMsg("ok", "If that email is registered, a password reset link has been sent.");
          });
        }

        task.catch(function (err) {
          showMsg("error", err && err.message ? err.message : "Authentication failed.");
        }).finally(function () {
          submitBtn.disabled = false;
        });
      });
    })();
  </script>
</body>
</html>`;

export default createAuthPlugin({
  rootAuth: false, // auth is not served on / by default
  workspaceAppAudience: "public",
  workspaceAppProtectedPaths: ["/admin"],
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
  loginHtml,
  renderResetPasswordPage: () => `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Reset Password — Yekuneni Import & Export PLC</title>
  <style>${AUTH_STYLES}</style>
</head>
<body>
  <main class="card">
    <p class="eyebrow">Yekuneni Export Console</p>
    <h1>Set New Password</h1>
    <p class="sub">Enter a strong new password (10+ chars, uppercase, lowercase, number &amp; symbol).</p>
    <form id="reset-form">
      <div>
        <label for="newPassword">New Password</label>
        <div class="pw-field">
          <input id="newPassword" type="password" autocomplete="new-password" minlength="10" required />
          <button type="button" class="pw-eye" data-toggle-pw="newPassword" aria-label="Show password" aria-pressed="false">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
          </button>
        </div>
        <div class="pw-meter"><div class="pw-meter-bar" id="r-bar"></div></div>
      </div>
      <div>
        <label for="confirmPassword">Confirm Password</label>
        <div class="pw-field">
          <input id="confirmPassword" type="password" autocomplete="new-password" minlength="10" required />
          <button type="button" class="pw-eye" data-toggle-pw="confirmPassword" aria-label="Show password" aria-pressed="false">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
          </button>
        </div>
      </div>
      <div id="reset-status" class="msg" role="alert"></div>
      <button type="submit" class="btn" id="reset-btn">Update Password</button>
    </form>
    <div class="foot">
      <a href="/sign-in?c=JTJGYWRtaW4=">← Back to Sign In</a>
      <span>BetterAuth Secured</span>
    </div>
  </main>
  <script>
    (function () {
      var token = new URLSearchParams(window.location.search).get("token") || "";
      var form = document.getElementById("reset-form");
      var btn = document.getElementById("reset-btn");
      var status = document.getElementById("reset-status");
      var np = document.getElementById("newPassword");
      var rBar = document.getElementById("r-bar");

      var EYE_OPEN = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>';
      var EYE_OFF = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M17.94 17.94A10.94 10.94 0 0 1 12 19c-6.5 0-10-7-10-7a21.78 21.78 0 0 1 5.06-5.94"/><path d="M9.9 4.24A10.94 10.94 0 0 1 12 4c6.5 0 10 7 10 7a21.8 21.8 0 0 1-2.16 3.19"/><line x1="2" y1="2" x2="22" y2="22"/></svg>';

      document.querySelectorAll("[data-toggle-pw]").forEach(function (b) {
        b.addEventListener("click", function () {
          var t = document.getElementById(b.getAttribute("data-toggle-pw"));
          if (!t) return;
          var showing = t.type === "text";
          t.type = showing ? "password" : "text";
          b.setAttribute("aria-pressed", String(!showing));
          b.setAttribute("aria-label", showing ? "Show password" : "Hide password");
          b.innerHTML = showing ? EYE_OPEN : EYE_OFF;
        });
      });

      function isStrong(pw) {
        var score = (pw.length >= 10 ? 1 : 0) + (/[A-Z]/.test(pw) ? 1 : 0) + (/[a-z]/.test(pw) ? 1 : 0) + (/[0-9]/.test(pw) && /[^A-Za-z0-9]/.test(pw) ? 1 : 0);
        rBar.style.width = (score * 25) + "%";
        rBar.style.background = score === 4 ? "#7ac789" : score >= 2 ? "#c1834e" : "#e26d6d";
        return score === 4;
      }
      np.addEventListener("input", function () { isStrong(np.value); });

      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var p1 = np.value;
        var p2 = document.getElementById("confirmPassword").value;
        if (!isStrong(p1)) {
          status.className = "msg error";
          status.textContent = "Use 10+ characters with uppercase, lowercase, a number, and a symbol.";
          return;
        }
        if (p1 !== p2) {
          status.className = "msg error";
          status.textContent = "Passwords do not match.";
          return;
        }
        btn.disabled = true;
        fetch("/_agent-native/auth/ba/reset-password", {
          method: "POST",
          headers: { "content-type": "application/json" },
          credentials: "same-origin",
          body: JSON.stringify({ newPassword: p1, token: token }),
        }).then(function (r) {
          return r.json().catch(function () { return {}; }).then(function (d) {
            if (!r.ok || d.error) throw new Error(d.error || d.message || "Reset failed");
            status.className = "msg ok";
            status.textContent = "Password updated. Redirecting to sign in…";
            setTimeout(function () { window.location.replace("/admin"); }, 1200);
          });
        }).catch(function (err) {
          status.className = "msg error";
          status.textContent = err && err.message ? err.message : "Could not reset password.";
        }).finally(function () {
          btn.disabled = false;
        });
      });
    })();
  </script>
</body>
</html>`,
});
