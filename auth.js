/* ============================================================
   Haaraya — Auth wrapper (real Supabase authentication)
   ------------------------------------------------------------
   Requires supabase-client.js (window.HaarayaSupabase).
   Exposes window.HaarayaAuth with a small, app-friendly surface.

     await HaarayaAuth.signUp({ email, password, fullName, role })
     await HaarayaAuth.signIn({ email, password })
     await HaarayaAuth.signOut()
     await HaarayaAuth.getSession()   // null when logged out
     await HaarayaAuth.getUser()      // auth user (id, email) or null
     await HaarayaAuth.getProfile()   // public.users row for this user
     HaarayaAuth.onChange((event, session) => { ... })
   ============================================================ */
(function () {
  "use strict";

  var sb = window.HaarayaSupabase;
  if (!sb) {
    console.error("[Haaraya] HaarayaSupabase not ready — include supabase-client.js first");
    return;
  }

  // Cache the profile AGAINST the auth user it belongs to. An unkeyed cache
  // could hand back the previous account's row after a switch, which then got
  // written into children.parent_user_id and refused by RLS.
  var profileCache = null, profileCacheUid = null;

  async function signUp(opts) {
    var email = opts.email, password = opts.password;
    var firstName = opts.firstName || "", lastName = opts.lastName || "";
    var fullName = opts.fullName || [firstName, lastName].filter(Boolean).join(" ").trim();
    var role = opts.role || "parent";
    var res = await sb.auth.signUp({
      email: email,
      password: password,
      options: {
        data: { full_name: fullName, first_name: firstName, last_name: lastName, role: role },
        // Send the confirm link back to the page they signed up on (e.g. Haaraya Reviewer.html),
        // not Supabase's default Site URL (often localhost).
        emailRedirectTo: opts.redirectTo || (location.origin + location.pathname),
      },
    });
    if (res.error) throw res.error;
    clearProfile();
    return res.data;
  }

  async function signIn(opts) {
    var res = await sb.auth.signInWithPassword({
      email: opts.email,
      password: opts.password,
    });
    if (res.error) throw res.error;
    clearProfile();
    // Device allowance (device-guard.js). Absent on pages that do not load it,
    // and it never blocks on its own failure — only on a genuine refusal.
    if (window.HaarayaDeviceGuard && opts.skipDeviceGuard !== true) {
      var allowed = await window.HaarayaDeviceGuard.enforce();
      if (!allowed) {
        clearProfile();
        var err = new Error("Too many devices are signed in to this account. Remove one to carry on.");
        err.code = "device_limit";
        throw err;
      }
    }
    return res.data;
  }

  async function signOut() {
    await sb.auth.signOut();
    clearProfile();
  }

  function clearProfile() { profileCache = null; profileCacheUid = null; }

  async function getSession() {
    var res = await sb.auth.getSession();
    return res.data ? res.data.session : null;
  }

  async function getUser() {
    var res = await sb.auth.getUser();
    return res.data ? res.data.user : null;
  }

  // The public.users profile row for the signed-in user (via RLS).
  //  `force` skips the cache — use it before a write that depends on the id.
  async function getProfile(force) {
    var user = await getUser();
    if (!user) { clearProfile(); return null; }
    // Serve the cache only when it belongs to THIS auth user.
    if (!force && profileCache && profileCacheUid === user.id) return profileCache;

    var res = await sb
      .from("users")
      .select("*")
      .eq("auth_uid", user.id)
      .maybeSingle();
    if (res.error) throw res.error;

    // Never cache a miss: a null here is usually a profile that has not been
    // written yet (deferred email confirmation), and the caller may create it.
    if (res.data) { profileCache = res.data; profileCacheUid = user.id; }
    else clearProfile();
    return res.data;
  }

  function onChange(cb) {
    return sb.auth.onAuthStateChange(function (event, session) {
      clearProfile();
      cb(event, session);
    });
  }

  window.HaarayaAuth = {
    signUp: signUp,
    signIn: signIn,
    signOut: signOut,
    getSession: getSession,
    getUser: getUser,
    getProfile: getProfile,
    refreshProfile: function () { return getProfile(true); },
    clearProfileCache: clearProfile,
    onChange: onChange,
  };
})();

/* ============================================================
   Haaraya Test School switcher
   ------------------------------------------------------------
   Shown only when signed in as one of the three Haaraya Test School
   logins, or as a Haaraya admin. One tap moves between the test
   teacher, test school admin and test parent. The server function
   (test-school-switch) only ever switches between those three
   accounts, so no real school or pupil can be reached this way.
   ============================================================ */
(function () {
  "use strict";
  var sb = window.HaarayaSupabase;
  if (!sb || !window.HaarayaAuth) return;

  var TEST = {
    teacher: { id: "7e570000-0000-4000-8000-000000000002", label: "Teacher", hash: "teacher" },
    school:  { id: "7e570000-0000-4000-8000-000000000001", label: "School admin", hash: "school" },
    parent:  { id: "7e570000-0000-4000-8000-000000000003", label: "Parent", hash: "parent" },
  };
  var inGemmanti = /\/gemmanti\//.test(location.pathname);
  var HOME = inGemmanti ? "../Haaraya%20Home.html" : "Haaraya%20Home.html";
  var box = null, open = false, busy = false;

  function currentKey(uid) {
    for (var k in TEST) if (TEST[k].id === uid) return k;
    return null;
  }

  async function allowed(session) {
    if (!session) return false;
    if (currentKey(session.user.id)) return true;
    try { var p = await window.HaarayaAuth.getProfile(); return !!p && p.role === "haaraya_admin"; }
    catch (e) { return false; }
  }

  async function switchTo(key) {
    if (busy) return;
    busy = true; render(null);
    try {
      var r = await sb.functions.invoke("test-school-switch", { body: { to: key } });
      if (r.error || !r.data || !r.data.access_token) throw r.error || new Error("no session");
      var s = await sb.auth.setSession({ access_token: r.data.access_token, refresh_token: r.data.refresh_token });
      if (s.error) throw s.error;
      if (window.HaarayaAuth.clearProfileCache) window.HaarayaAuth.clearProfileCache();
      // Gemmanti is for school staff; a parent goes to the main site.
      if (inGemmanti && key !== "parent") { location.reload(); return; }
      var dest = HOME + "#" + TEST[key].hash;
      // Same page with a new #: set it, then reload so the site starts as the new account.
      if (/Haaraya(%20| )Home\.html$/.test(location.pathname)) { location.hash = TEST[key].hash; location.reload(); }
      else location.href = dest;
    } catch (e) {
      busy = false;
      alert("Couldn't switch just now. Please try again.");
      refresh();
    }
  }

  // The admin page's "Use a test account" buttons call this.
  window.HaarayaTestSwitch = function (key) { if (TEST[key]) switchTo(key); };

  function render(session) {
    if (!document.body) { document.addEventListener("DOMContentLoaded", function () { render(session); }); return; }
    if (!box) {
      box = document.createElement("div");
      box.setAttribute("data-test-switch", "");
      box.style.cssText = "position:fixed;left:10px;bottom:8px;z-index:2147483000;font:600 13px/1.2 system-ui,-apple-system,'Segoe UI',sans-serif;";
      document.body.appendChild(box);
    }
    var cur = session ? currentKey(session.user.id) : null;
    var btn = "border:0;border-radius:999px;cursor:pointer;font:inherit;";
    var html = '<button type="button" data-t="toggle" aria-expanded="' + open + '" style="' + btn +
      'background:#283593;color:#fff;padding:7px 12px;box-shadow:0 2px 8px rgba(0,0,0,.25)">' +
      (busy ? "Switching…" : "Test School" + (cur ? ": " + TEST[cur].label : "") + " ▴") + "</button>";
    if (open && !busy) {
      html += '<div role="menu" style="position:absolute;left:0;bottom:40px;background:#fff;border-radius:12px;box-shadow:0 6px 20px rgba(0,0,0,.25);padding:6px;min-width:170px">';
      ["teacher", "school", "parent"].forEach(function (k) {
        var on = k === cur;
        html += '<button type="button" role="menuitem" data-t="' + k + '"' + (on ? " disabled" : "") +
          ' style="display:block;width:100%;text-align:left;border:0;border-radius:8px;padding:9px 10px;font:inherit;cursor:' + (on ? "default" : "pointer") +
          ";background:" + (on ? "#E8EAF6" : "transparent") + ";color:#1F2A1F\">" + TEST[k].label + (on ? " (now)" : "") + "</button>";
      });
      html += "</div>";
    }
    box.innerHTML = html;
  }

  function hide() { if (box) { box.remove(); box = null; } open = false; }

  async function refresh() {
    var session = null;
    try { session = await window.HaarayaAuth.getSession(); } catch (e) {}
    if (await allowed(session)) render(session); else hide();
  }

  document.addEventListener("click", function (e) {
    if (!box) return;
    var t = e.target.closest && e.target.closest("[data-test-switch] [data-t]");
    if (!t) { if (open && !box.contains(e.target)) { open = false; refresh(); } return; }
    var k = t.getAttribute("data-t");
    if (k === "toggle") { open = !open; refresh(); }
    else if (TEST[k]) { open = false; switchTo(k); }
  });

  sb.auth.onAuthStateChange(function (ev) {
    if (ev === "SIGNED_IN" || ev === "SIGNED_OUT" || ev === "USER_UPDATED") setTimeout(refresh, 0);
  });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", refresh);
  else refresh();
})();
