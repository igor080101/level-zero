"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { supabase, supabaseConfigured } from "@/lib/supabase";

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

const PROFILE_COLS = "id,email,name,is_admin,handle,is_public,headline,seeking,contact_url,featured";
const AVATAR_COLS = `${PROFILE_COLS},avatar_url`;
const BASE_COLS = "id,email,name,is_admin";

// Carrega o perfil e diz em que estado ele está:
// ok, missing (a linha não existe), outdated (o banco não tem as colunas novas) ou error.
async function fetchProfile(uid) {
  // Com foto de perfil. Se o banco ainda não tem a coluna avatar_url, segue sem foto (profile.avatar_url fica undefined).
  const withPhoto = await supabase.from("profiles").select(AVATAR_COLS).eq("id", uid).maybeSingle();
  if (!withPhoto.error) return { data: withPhoto.data, state: withPhoto.data ? "ok" : "missing" };
  const full = await supabase.from("profiles").select(PROFILE_COLS).eq("id", uid).maybeSingle();
  if (!full.error) return { data: full.data, state: full.data ? "ok" : "missing" };
  console.error("Level Zero: erro ao carregar perfil", full.error);
  if (full.error.code === "42703" || /column/i.test(full.error.message || "")) {
    const base = await supabase.from("profiles").select(BASE_COLS).eq("id", uid).maybeSingle();
    if (!base.error) return { data: base.data, state: "outdated" };
  }
  return { data: null, state: "error" };
}
const empty = () => ({ done: [false, false, false, false], fields: {}, cur: 0 });

export default function AppProvider({ children }) {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [profileState, setProfileState] = useState("loading");
  const [ready, setReady] = useState(!supabaseConfigured);
  const [progress, setProgress] = useState({});
  const [loaded, setLoaded] = useState(false);
  const [saveState, setSaveState] = useState("idle");
  const [lastSaved, setLastSaved] = useState(0);
  const timers = useRef({});
  const latest = useRef({});

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setReady(true); });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  const uid = session?.user?.id;

  useEffect(() => {
    if (!supabase || !uid) { setProfile(null); setProfileState("loading"); setProgress({}); setLoaded(false); return; }
    let alive = true;
    setLoaded(false);
    setProfileState("loading");
    fetchProfile(uid).then(({ data, state }) => { if (alive) { setProfile(data); setProfileState(state); } });
    supabase.from("progress").select("mission_id,done,fields,cur").eq("user_id", uid)
      .then(({ data, error }) => {
        if (!alive) return;
        if (error) console.error("Level Zero: erro ao carregar progresso", error);
        const map = {};
        for (const r of data || []) map[r.mission_id] = { done: r.done, fields: r.fields || {}, cur: r.cur || 0 };
        setProgress(map);
        setLoaded(true);
      });
    return () => { alive = false; };
  }, [uid]);

  const flush = useCallback(async (missionId) => {
    const row = latest.current[missionId];
    if (!row || !uid) return;
    setSaveState("saving");
    const { error } = await supabase.from("progress").upsert({
      user_id: uid, mission_id: missionId, done: row.done, fields: row.fields, cur: row.cur, updated_at: new Date().toISOString(),
    });
    if (error) console.error("Level Zero: erro ao salvar progresso", error);
    setSaveState(error ? "error" : "saved");
    if (!error) setLastSaved(Date.now());
  }, [uid]);

  // Atualiza na tela na hora e grava no banco 700 ms depois da última mudança.
  const update = useCallback((missionId, fn, immediate = false) => {
    setProgress((prev) => {
      const next = fn(structuredClone(prev[missionId] || empty()));
      latest.current[missionId] = next;
      return { ...prev, [missionId]: next };
    });
    clearTimeout(timers.current[missionId]);
    timers.current[missionId] = setTimeout(() => flush(missionId), immediate ? 0 : 700);
  }, [flush]);

  const saveFeedback = useCallback(async (missionId, rating, comment) => {
    if (!uid) return { error: "sem sessão" };
    return supabase.from("feedback").upsert({ user_id: uid, mission_id: missionId, rating: rating || null, comment: comment || null, updated_at: new Date().toISOString() });
  }, [uid]);

  // Cria ou atualiza a página pública do projeto. O slug é estável por pessoa e missão.
  const publishShowcase = useCallback(async (missionId, slug, data) => {
    if (!uid) return { error: "sem sessão" };
    const { error } = await supabase.from("showcases").upsert(
      { user_id: uid, mission_id: missionId, slug, data, updated_at: new Date().toISOString() },
      { onConflict: "user_id,mission_id" },
    );
    if (error) console.error("Level Zero: erro ao publicar", error);
    return { slug, error };
  }, [uid]);

  const reloadProfile = useCallback(async () => {
    if (!uid) return;
    const { data, state } = await fetchProfile(uid);
    setProfile(data);
    setProfileState(state);
  }, [uid]);

  const signOut = useCallback(() => supabase?.auth.signOut(), []);

  const xp = Object.values(progress).reduce((t, p) => t + p.done.filter(Boolean).length * 250, 0);

  return (
    <Ctx.Provider value={{ session, profile, profileState, ready, loaded, progress, update, saveFeedback, publishShowcase, reloadProfile, saveState, lastSaved, signOut, xp, configured: supabaseConfigured, empty }}>
      {children}
    </Ctx.Provider>
  );
}
