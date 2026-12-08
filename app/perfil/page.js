"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import Guard from "@/components/Guard";
import { useApp } from "@/components/AppProvider";
import { supabase } from "@/lib/supabase";
import { MISSIONS } from "@/lib/missions";

export default function Perfil() {
  return <Guard><Editor /></Guard>;
}

const slugify = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 30);

function Editor() {
  const { session, profile, reloadProfile } = useApp();
  const [form, setForm] = useState(null);
  const [shows, setShows] = useState([]);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!profile || form) return;
    setForm({
      name: profile.name || "",
      handle: profile.handle || slugify(profile.name || session.user.email.split("@")[0]),
      headline: profile.headline || "",
      seeking: profile.seeking || "",
      contact_url: profile.contact_url || "",
      featured: profile.featured || [],
      is_public: Boolean(profile.is_public),
    });
  }, [profile, form, session]);

  useEffect(() => {
    supabase.from("showcases").select("mission_id,slug").eq("user_id", session.user.id).then(({ data }) => setShows(data || []));
  }, [session]);

  if (!form) return <p className="loading">Carregando…</p>;
  const set = (k, v) => { setForm((f) => ({ ...f, [k]: v })); setMsg(""); setErr(""); };
  const toggleFeat = (id) => set("featured", form.featured.includes(id) ? form.featured.filter((x) => x !== id) : [...form.featured, id].slice(0, 3));

  const save = async (e) => {
    e.preventDefault();
    setErr(""); setMsg("");
    if (!form.name.trim()) return setErr("Escreva seu nome.");
    if (!/^[a-z0-9-]{3,30}$/.test(form.handle)) return setErr("O endereço precisa ter de 3 a 30 caracteres: letras minúsculas, números e hífen.");
    if (form.contact_url && !/^https:\/\/\S+$/.test(form.contact_url)) return setErr("O link de contato precisa começar com https://");
    setBusy(true);
    const { error } = await supabase.from("profiles").update({
      name: form.name.trim(), handle: form.handle, headline: form.headline.trim() || null, seeking: form.seeking.trim() || null,
      contact_url: form.contact_url.trim() || null, featured: form.featured, is_public: form.is_public,
    }).eq("id", session.user.id);
    setBusy(false);
    if (error) {
      setErr(error.code === "23505" ? "Esse endereço já está em uso. Escolha outro." : "Não foi possível salvar agora. Tente de novo.");
      return;
    }
    await reloadProfile();
    setMsg(form.is_public ? "Ficha salva e pública." : "Ficha salva. Ela está privada: só você vê esta configuração.");
  };

  const url = typeof window !== "undefined" ? `${window.location.origin}/u/${form.handle}` : `/u/${form.handle}`;

  return (
    <form className="perfil" onSubmit={save}>
      <div>
        <h1>Minha ficha de nível</h1>
        <p className="saved" style={{ marginTop: 8 }}>Uma página pública com o que você provou no Level Zero. Os números vêm das suas missões; aqui você só escolhe como se apresentar.</p>
      </div>

      <div className="box">
        <label className="opt" style={{ alignItems: "center" }}>
          <input type="checkbox" checked={form.is_public} onChange={(e) => set("is_public", e.target.checked)} />
          <span><b>Deixar minha ficha pública</b><br /><small className="saved">Qualquer pessoa com o link vê seu nome, sua apresentação, seus números e os projetos que você publicou.</small></span>
        </label>
        <label><span>Endereço da ficha</span>
          <div className="row"><span className="saved">{typeof window !== "undefined" ? window.location.host : ""}/u/</span><input value={form.handle} onChange={(e) => set("handle", slugify(e.target.value))} aria-describedby="handle-hint" /></div>
          <small id="handle-hint" className="saved">Letras minúsculas, números e hífen.</small>
        </label>
      </div>

      <div className="box">
        <h3>Como você se apresenta</h3>
        <label><span>Nome</span><input value={form.name} onChange={(e) => set("name", e.target.value)} autoComplete="name" /></label>
        <label><span>Apresentação <small>{form.headline.length}/280</small></span>
          <textarea maxLength={280} value={form.headline} onChange={(e) => set("headline", e.target.value)} placeholder="Ex.: estudante de ADS que gosta de transformar planilhas bagunçadas em decisões." />
        </label>
        <label><span>O que você procura <small>{form.seeking.length}/120</small></span>
          <input maxLength={120} value={form.seeking} onChange={(e) => set("seeking", e.target.value)} placeholder="Ex.: estágio em Dados, São Paulo ou remoto" />
        </label>
        <label><span>Link de contato <small>opcional: LinkedIn, portfólio…</small></span>
          <input type="url" value={form.contact_url} onChange={(e) => set("contact_url", e.target.value)} placeholder="https://www.linkedin.com/in/…" />
        </label>
      </div>

      <div className="box">
        <h3>Projetos em destaque <span>até 3, entre os que você publicou</span></h3>
        {shows.length ? (
          <div className="opts">
            {shows.map((s) => {
              const m = MISSIONS.find((x) => x.id === s.mission_id);
              return (
                <label key={s.slug} className="opt">
                  <input type="checkbox" checked={form.featured.includes(s.mission_id)} disabled={!form.featured.includes(s.mission_id) && form.featured.length >= 3} onChange={() => toggleFeat(s.mission_id)} />
                  {m ? m.t : s.mission_id}
                </label>
              );
            })}
          </div>
        ) : (
          <p className="saved">Você ainda não publicou nenhum projeto. Conclua uma missão e publique a página do projeto no último nível. <Link href="/missoes">Ver missões</Link></p>
        )}
      </div>

      <p className="warn" role="alert">{err}</p>
      <div className="actions">
        <button className="btn gold" type="submit" disabled={busy}>{busy ? "Salvando…" : "Salvar ficha"}</button>
        {profile?.is_public && profile?.handle && <a className="btn line" href={`/u/${profile.handle}`} target="_blank" rel="noopener">Ver minha ficha</a>}
        <span className="ok" role="status">{msg}</span>
      </div>
      {profile?.is_public && profile?.handle && <p className="saved">Link para compartilhar: {url}</p>}
    </form>
  );
}
