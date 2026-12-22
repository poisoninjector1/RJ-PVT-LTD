// Supabase > Project Settings > API theke ei duita boshan.
// Khali rakhle DEMO MODE: data shudhu apnar nijer browser e thakbe.
window.RJ_CONFIG = {
  SUPABASE_URL: "https://djyqvflyiidlujwtdmjb.supabase.co",       // https://xxxx.supabase.co
  SUPABASE_ANON_KEY: "sb_publishable__dV27BgEHqglEqzqCtQ7Fg_Bg7J5FqR"   // anon / publishable key (service_role key KOKHONO na)
};

/* RJ Game Store - Copyright (c) 2026 RJ Game Store. All rights reserved. */
(function () {
  const cfg = window.RJ_CONFIG || {};
  const URL_ = (cfg.SUPABASE_URL || "").replace(/\/+$/, "");
  const KEY = cfg.SUPABASE_ANON_KEY || "";
  const demo = !URL_ || !KEY;
  const TKEY = "rj_admin_session";

  const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const write = (k, v) => localStorage.setItem(k, JSON.stringify(v));
  const session = () => { try { return JSON.parse(sessionStorage.getItem(TKEY)); } catch { return null; } };

  async function api(path, { method = "GET", body, admin = false, prefer } = {}) {
    const headers = { apikey: KEY, "Content-Type": "application/json" };
    const s = admin ? session() : null;
    if (admin && !s) throw new Error("Abar login korun");
    if (s) headers.Authorization = "Bearer " + s.access_token;
    else if (KEY.startsWith("eyJ")) headers.Authorization = "Bearer " + KEY;
    if (prefer) headers.Prefer = prefer;
    const res = await fetch(URL_ + path, { method, headers, body: body && JSON.stringify(body) });
    const text = await res.text();
    const data = text ? JSON.parse(text) : null;
    if (!res.ok) {
      if (res.status === 401 && admin) sessionStorage.removeItem(TKEY);
      throw new Error((data && (data.message || data.msg || data.error_description)) || "Error " + res.status);
    }
    return data;
  }

  const supa = {
    listGames: () => api("/rest/v1/games?select=id,name,category,icon,created_at&order=created_at.desc"),
    async getGame(id) {
      return (await api("/rest/v1/games?select=*&id=eq." + encodeURIComponent(id)))[0];
    },
    async saveGame(game, id) {
      const rows = await api("/rest/v1/games" + (id ? "?id=eq." + encodeURIComponent(id) : ""), {
        method: id ? "PATCH" : "POST", body: game, admin: true, prefer: "return=representation"
      });
      if (!rows.length) throw new Error("Permission nai: admins table check korun");
    },
    async deleteGame(id) {
      const rows = await api("/rest/v1/games?id=eq." + encodeURIComponent(id), { method: "DELETE", admin: true, prefer: "return=representation" });
      if (!rows.length) throw new Error("Delete hoy nai: admins table check korun");
    },
    logVisit: v => api("/rest/v1/rpc/log_visit", {
      method: "POST",
      body: { p_id: v.id, p_name: v.name, p_ip: v.ip, p_country: v.country, p_city: v.city, p_ua: v.user_agent, p_info: v.info }
    }),
    listVisits: () => api("/rest/v1/visits?select=*&order=last_seen.desc&limit=500", { admin: true }),
    clearVisits: () => api("/rest/v1/visits?id=not.is.null", { method: "DELETE", admin: true }),
    async login(email, password) {
      const s = await api("/auth/v1/token?grant_type=password", { method: "POST", body: { email, password } });
      sessionStorage.setItem(TKEY, JSON.stringify(s));
      if (!(await api("/rest/v1/rpc/is_admin", { method: "POST", body: {}, admin: true }))) {
        sessionStorage.removeItem(TKEY);
        throw new Error("Ei account admin na");
      }
    },
    logout: () => sessionStorage.removeItem(TKEY),
    loggedIn: () => !!session()
  };

  const local = {
    async listGames() { return read("rj_games", []); },
    async getGame(id) { return read("rj_games", []).find(g => g.id === id); },
    async saveGame(game, id) {
      const all = read("rj_games", []);
      const i = all.findIndex(g => g.id === id);
      if (i >= 0) all[i] = { ...all[i], ...game };
      else all.unshift({ ...game, id: crypto.randomUUID(), created_at: new Date().toISOString() });
      write("rj_games", all);
    },
    async deleteGame(id) { write("rj_games", read("rj_games", []).filter(g => g.id !== id)); },
    async logVisit(v) {
      const all = read("rj_visits", []);
      const old = all.find(x => x.id === v.id);
      const now = new Date().toISOString();
      if (old) Object.assign(old, v, { last_seen: now });
      else all.unshift({ ...v, created_at: now, last_seen: now });
      write("rj_visits", all.slice(0, 200));
    },
    async listVisits() { return read("rj_visits", []); },
    async clearVisits() { write("rj_visits", []); },
    async login() {},
    logout() {},
    loggedIn: () => true
  };

  window.DB = Object.assign(demo ? local : supa, { demo });
})();
