/* Chelsea accounts — one Supabase Auth client for the whole site (no SDK, works on GitHub Pages).
   Sign-in: Discord (OAuth with PKCE) or email + password. Sessions are kept in localStorage ("remember me")
   or sessionStorage (this tab only). Nothing here can grant a role: the database decides every permission. */
(() => {
  const TEAM = (window.CLUB_DATA || {}).TEAM || {};
  const cfg = () => { const c = TEAM.footyflow || {}; return /^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(c.url || "") && c.anonKey ? c : null; };
  const K = "cfc:auth", MEK = "cfc:me", VK = "cfc:pkce", RK = "cfc:auth-return", RECK = "cfc:recovering";
  const ls = { get: (st, k) => { try { return JSON.parse(st.getItem(k)); } catch (e) { return null; } }, set: (st, k, v) => { try { v == null ? st.removeItem(k) : st.setItem(k, JSON.stringify(v)); } catch (e) {} } };
  let s = ls.get(localStorage, K) || ls.get(sessionStorage, K), me = s ? ls.get(sessionStorage, MEK) : null;
  const subs = new Set(), emit = () => { subs.forEach(f => { try { f(s, me); } catch (e) {} }); dispatchEvent(new Event("cfc:auth")); };
  const save = v => { s = v; ls.set(localStorage, K, null); ls.set(sessionStorage, K, null); if (v) ls.set(v.remember ? localStorage : sessionStorage, K, v); if (!v) { me = null; ls.set(sessionStorage, MEK, null); } emit(); };
  const keep = (t, remember, mfa) => save({ mfa: mfa || undefined, token: t.access_token, refresh: t.refresh_token, exp: Date.now() + (t.expires_in - 60) * 1000, uid: t.user.id, email: t.user.email, provider: (t.user.app_metadata || {}).provider || "email", remember: remember !== false });
  const nice = (j, st) => { const m = j.error_description || j.msg || j.message || j.error || ""; if (/Invalid login credentials/i.test(m)) return "Wrong email or password.";
    if (/Email not confirmed/i.test(m)) return "Please confirm your email first (check your inbox)."; if (/rate limit|too many/i.test(m) || st === 429) return "Too many attempts. Please wait a minute and try again.";
    if (/already registered/i.test(m)) return "An account with this email already exists. Try signing in."; if (/Password should be/i.test(m)) return m; return m || "Something went wrong (" + st + ")."; };
  async function auth(path, body, method = "POST", tok) { const c = cfg(); if (!c) throw new Error("Accounts aren't set up on this site yet.");
    const r = await fetch(`${c.url}/auth/v1/${path}`, { method, headers: { apikey: c.anonKey, "Content-Type": "application/json", ...(tok ? { Authorization: "Bearer " + tok } : {}) }, body: body && method !== "GET" ? JSON.stringify(body) : undefined });
    const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(nice(j, r.status)); return j; }
  async function fresh() { if (!s) return null; if (Date.now() < s.exp) return s;
    try { const t = await auth("token?grant_type=refresh_token", { refresh_token: s.refresh }); keep(t, s.remember); return s; } catch (e) { save(null); return null; } }
  async function req(method, path, body, prefer) { const ss = await fresh(), c = cfg(); if (!c) throw new Error("Accounts aren't set up on this site yet.");
    const r = await fetch(`${c.url}/rest/v1/${path}`, { method, headers: { apikey: c.anonKey, Authorization: "Bearer " + (ss ? ss.token : c.anonKey), "Content-Type": "application/json", ...(prefer ? { Prefer: prefer } : {}) }, body: body ? JSON.stringify(body) : undefined });
    if (!r.ok) { const j = await r.json().catch(() => ({})); throw new Error(r.status === 401 || r.status === 403 || /row-level security|permission denied/.test(j.message || "") ? "Your account isn't allowed to do that." : j.message || "Request failed (" + r.status + ")"); }
    return r.status === 204 ? null : r.json().catch(() => null); }
  const rpc = (fn, args) => req("POST", "rpc/" + fn, args || {});
  const b64u = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  async function pkce() { const v = b64u(crypto.getRandomValues(new Uint8Array(32))), ch = b64u(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(v))); ls.set(localStorage, VK, v); return ch; }
  const home = () => location.origin + location.pathname;
  const jwt = t => { try { return JSON.parse(atob(t.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))); } catch (e) { return {}; } };

  // Second step still needed for this fresh token? (checked before the session is stored, so nothing treats it as signed in)
  async function needs(t) { try { const u = await auth("user", null, "GET", t.access_token); const v = (u.factors || []).filter(x => x.factor_type === "totp" && x.status === "verified"); return v.length && jwt(t.access_token).aal !== "aal2" ? v[0].id : false; } catch (e) { return false; } }
  // Who am I: profile, role, permissions (read from the database; used only to show/hide UI — the database enforces).
  async function loadMe() { if (!s) return null;
    try { let p = (await req("GET", `cfc_profiles?select=*&user_id=eq.${s.uid}`) || [])[0];
      if (!p) { await rpc("cfc_ensure_profile").catch(() => {}); p = (await req("GET", `cfc_profiles?select=*&user_id=eq.${s.uid}`) || [])[0]; }
      const [legacy, roles, rp] = await Promise.all([rpc("ff_role").catch(() => null), req("GET", "cfc_roles?select=key,label,rank").catch(() => []), p ? req("GET", `cfc_role_perms?select=perm&role=eq.${p.role}`).catch(() => []) : []]);
      const role = (roles || []).find(r => p && r.key === p.role) || null;
      me = p ? { ...p, legacy: legacy || null, roleLabel: role ? role.label : p.role, rank: role ? role.rank : 0, perms: p.suspended ? [] : p.role === "owner" ? ["*"] : (rp || []).map(x => x.perm), aal: jwt(s.token).aal || "aal1" } : null;
      ls.set(sessionStorage, MEK, me); emit(); return me;
    } catch (e) { return me; } }

  const A = {
    configured: () => !!cfg(), session: () => (cfg() && s && !s.mfa ? s : null), pending: () => (cfg() && s && s.mfa ? s : null), me: () => (cfg() && s && !s.mfa ? me : null), sub: f => { subs.add(f); return () => subs.delete(f); },
    has: p => !!(me && !me.suspended && (me.perms.includes("*") || me.perms.includes(p))), loadMe, req, rpc, fresh,
    async signUp(email, password, remember, name) { const ch = await pkce();
      const t = await auth(`signup?redirect_to=${encodeURIComponent(home())}`, { email, password, data: name ? { full_name: name } : {}, code_challenge: ch, code_challenge_method: "s256" });
      if (t.access_token) { keep(t, remember); await loadMe(); return "in"; } return "confirm"; },
    async signIn(email, password, remember) { const t = await auth("token?grant_type=password", { email, password }), f = await needs(t); keep(t, remember, f); if (!f) await loadMe(); return f; },
    async discord(remember) { if (!cfg()) throw new Error("Accounts aren't set up on this site yet."); const ch = await pkce();
      ls.set(localStorage, RK, { hash: location.hash && !/^#(login|register)/.test(location.hash) ? location.hash : "#account", remember: remember !== false });
      location.assign(`${cfg().url}/auth/v1/authorize?provider=discord&redirect_to=${encodeURIComponent(home())}&code_challenge=${ch}&code_challenge_method=s256&scopes=identify%20email`); },
    async recover(email) { const ch = await pkce(); ls.set(localStorage, RECK, Date.now()); await auth(`recover?redirect_to=${encodeURIComponent(home())}`, { email, code_challenge: ch, code_challenge_method: "s256" }); },
    recovering: () => { const t = ls.get(localStorage, RECK); return !!(t && Date.now() - t < 3600e3 && s); },
    async updatePassword(password) { const ss = await fresh(); if (!ss) throw new Error("Please sign in again."); await auth("user", { password }, "PUT", ss.token); ls.set(localStorage, RECK, null); },
    async updateEmail(email) { const ss = await fresh(); await auth(`user?redirect_to=${encodeURIComponent(home())}`, { email }, "PUT", ss.token); },
    async signOut(everywhere) { const ss = s; save(null); if (ss) auth(`logout${everywhere ? "?scope=global" : ""}`, {}, "POST", ss.token).catch(() => {}); },
    async deleteAccount() { const r = await rpc("cfc_delete_my_account"); if (!r || !r.ok) throw new Error((r && r.error) || "Couldn't delete the account."); save(null); },
    // two-step codes (TOTP authenticator apps)
    async factors() { const ss = await fresh(); const u = await auth("user", null, "GET", ss.token); return (u.factors || []).filter(f => f.factor_type === "totp"); },
    async mfaEnroll() { const ss = await fresh(); return auth("factors", { factor_type: "totp", friendly_name: "Authenticator " + new Date().toISOString().slice(0, 10) }, "POST", ss.token); },
    async mfaVerify(factorId, code) { const ss = await fresh(); const c = await auth(`factors/${factorId}/challenge`, {}, "POST", ss.token);
      const t = await auth(`factors/${factorId}/verify`, { challenge_id: c.id, code: String(code).replace(/\D/g, "") }, "POST", ss.token); keep(t, s.remember); await loadMe(); }, // keep() drops the pending-MFA flag
    async mfaRemove(factorId) { const ss = await fresh(); await auth(`factors/${factorId}`, null, "DELETE", ss.token); },
    async mfaNeeded() { if (!s) return false; try { const f = (await A.factors()).filter(x => x.status === "verified"); return f.length && jwt(s.token).aal !== "aal2" ? f[0].id : false; } catch (e) { return false; } },
    redirectError: null,
    // Back from Discord / an email link: ?code=… (PKCE) or ?error=…
    async handleRedirect() { const u = new URL(location.href), code = u.searchParams.get("code"), err = u.searchParams.get("error_description") || u.searchParams.get("error");
      if (!code && !err) return false; const back = ls.get(localStorage, RK) || {}; ls.set(localStorage, RK, null);
      ["code", "error", "error_code", "error_description", "type"].forEach(k => u.searchParams.delete(k));
      if (err) { A.redirectError = err.replace(/\+/g, " "); history.replaceState(null, "", u.pathname + u.search + "#login"); return true; }
      try { const t = await auth("token?grant_type=pkce", { auth_code: code, code_verifier: ls.get(localStorage, VK) }); ls.set(localStorage, VK, null); { const f = await needs(t); keep(t, back.remember !== false, f); if (f) { history.replaceState(null, "", u.pathname + u.search + "#login"); dispatchEvent(new HashChangeEvent("hashchange")); return true; } } await loadMe();
        history.replaceState(null, "", u.pathname + u.search + (A.recovering() ? "#account~security" : back.hash || "#account"));
      } catch (e) { A.redirectError = /code verifier|flow state/i.test(e.message) ? "That link was opened in a different browser. Please sign in here instead." : e.message; history.replaceState(null, "", u.pathname + u.search + "#login"); }
      dispatchEvent(new HashChangeEvent("hashchange")); return true; }
  };
  window.CFC_AUTH = A;
  if (cfg()) { A.handleRedirect().then(done => { if (!done && s && !s.mfa) loadMe(); }); }
})();
