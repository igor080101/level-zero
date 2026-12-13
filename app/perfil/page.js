"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import Guard from "@/components/Guard";
import Logo from "@/components/Logo";
import { useApp } from "@/components/AppProvider";
import { supabase } from "@/lib/supabase";
import { MISSIONS } from "@/lib/missions";

// "Meu Level": os projetos da pessoa e a página pública dela, num lugar só.
export default function MeuLevel() {
  return <Guard><Page /></Guard>;
}

const slugify = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 30);
// Recorta a foto no centro, em quadrado, e reduz para 400 × 400 em JPEG: fica leve e igual em todo lugar.
async function squarePhoto(file, size = 400) {
  const img = await createImageBitmap(file);
  const side = Math.min(img.width, img.height);
  const canvas = document.createElement("canvas");
  canvas.width = size; canvas.height = size;
  canvas.getContext("2d").drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, size, size);
  img.close?.();
  return new Promise((ok, fail) => canvas.toBlob((b) => (b ? ok(b) : fail(new Error("Não foi possível ler a imagem."))), "image/jpeg", 0.86));
}
const storagePath = (url) => String(url || "").split("/storage/v1/object/public/avatars/")[1] || "";

const initials = (n) => String(n || "?").trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("");

function Page() {
  const { session, profile, profileState, reloadProfile, progress, xp } = useApp();
  const [form, setForm] = useState(null);
  const [shows, setShows] = useState([]);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState("");
  const photoInput = useRef(null);

  useEffect(() => {
    if (form || profileState === "loading" || profileState === "error") return;
    // Perfil sem linha no banco ("missing") ou banco desatualizado: começa com o que houver.
    setForm({
      name: profile?.name || "",
      handle: profile?.handle || slugify(profile?.name || session.user.email.split("@")[0]),
      headline: profile?.headline || "",
      seeking: profile?.seeking || "",
      contact_url: profile?.contact_url || "",
      featured: profile?.featured || [],
      is_public: Boolean(profile?.is_public),
    });
  }, [profile, profileState, form, session]);

  useEffect(() => {
    supabase.from("showcases").select("mission_id,slug").eq("user_id", session.user.id).then(({ data }) => setShows(data || []));
  }, [session]);

  if (profileState === "error") {
    return (
      <div className="empty">
        <p>Não foi possível carregar seu perfil agora.</p>
        <button className="btn gold" type="button" onClick={reloadProfile}>Tentar de novo</button>
      </div>
    );
  }
  if (!form) return <p className="loading">Carregando…</p>;
  const outdated = profileState === "outdated";

  const set = (k, v) => { setForm((f) => ({ ...f, [k]: v })); setMsg(""); setErr(""); };
  const save = async (next = form, okMsg) => {
    setErr(""); setMsg("");
    if (!next.name.trim()) { setErr("Escreva seu nome."); return false; }
    if (!/^[a-z0-9-]{3,30}$/.test(next.handle)) { setErr("O endereço precisa ter de 3 a 30 caracteres: letras minúsculas, números e hífen."); return false; }
    if (next.contact_url && !/^https:\/\/\S+$/.test(next.contact_url)) { setErr("O link de contato precisa começar com https://"); return false; }
    const uid = session.user.id;
    // Banco sem as colunas do perfil público: dá para salvar pelo menos o nome.
    const row = outdated
      ? { name: next.name.trim() }
      : {
          name: next.name.trim(), handle: next.handle, headline: next.headline.trim() || null, seeking: next.seeking.trim() || null,
          contact_url: next.contact_url.trim() || null, featured: next.featured, is_public: next.is_public,
        };
    setBusy(true);
    // Atualiza só as colunas que a pessoa pode editar. Um upsert também tentaria regravar id e e-mail,
    // que o banco não deixa alterar, e o salvamento inteiro falhava.
    let { data, error } = await supabase.from("profiles").update(row).eq("id", uid).select("id");
    // Conta criada antes do gatilho de perfil: a linha ainda não existe, então cria.
    if (!error && (!data || data.length === 0)) ({ error } = await supabase.from("profiles").insert({ id: uid, email: session.user.email, ...row }));
    setBusy(false);
    if (error) {
      console.error("Level Zero: erro ao salvar perfil", error);
      setErr(error.code === "23505" ? "Esse endereço já está em uso. Escolha outro."
        : error.code === "23514" ? "Algum campo passou do limite: a apresentação tem até 280 caracteres, o que você busca até 120, e o contato precisa começar com https://."
        : `Não foi possível salvar agora. Tente de novo.${profile?.is_admin ? ` (${error.code || "erro"}: ${error.message})` : ""}`);
      return false;
    }
    if (outdated) { await reloadProfile(); setMsg("Nome salvo. O restante do perfil público fica disponível quando o banco for atualizado."); return true; }
    await reloadProfile();
    setMsg(okMsg || "Salvo.");
    return true;
  };

  // Destacar um projeto salva na hora: é um clique, não um formulário.
  const toggleFeat = async (id) => {
    const on = form.featured.includes(id);
    if (!on && form.featured.length >= 3) { setErr("Você já tem 3 projetos em destaque. Tire um antes de escolher outro."); return; }
    const next = { ...form, featured: on ? form.featured.filter((x) => x !== id) : [...form.featured, id] };
    setForm(next);
    await save(next, on ? "Projeto tirado do destaque." : "Projeto em destaque.");
  };

  const togglePublic = async () => {
    const next = { ...form, is_public: !form.is_public };
    setForm(next);
    const ok = await save(next, next.is_public ? "Seu Level está público." : "Seu Level voltou a ser privado.");
    if (!ok) setForm(form);
  };

  // Foto de perfil: vai para o bucket "avatars", na pasta com o id da pessoa, e o link fica em profiles.avatar_url.
  const photoReady = profile && "avatar_url" in profile;
  const photoError = (e) => {
    const m = String(e?.message || e?.error || "");
    if (/bucket not found|not found|row-level security|policy/i.test(m)) {
      return profile?.is_admin ? "O espaço de fotos ainda não existe no banco. Rode de novo o supabase/schema.sql no SQL Editor do Supabase." : "A foto de perfil ainda não está disponível. Tente de novo mais tarde.";
    }
    if (/exceeded|too large|size/i.test(m)) return "A foto ficou grande demais. Tente outra imagem.";
    return `Não foi possível enviar a foto agora.${profile?.is_admin && m ? ` (${m})` : ""}`;
  };
  const pickPhoto = () => {
    setErr(""); setMsg("");
    if (!photoReady) {
      setErr(profile?.is_admin
        ? "A foto de perfil precisa de uma atualização no banco: rode de novo o arquivo supabase/schema.sql no SQL Editor do Supabase e recarregue esta página."
        : "A foto de perfil ainda não está disponível. Tente de novo mais tarde.");
      return;
    }
    photoInput.current?.click();
  };
  const onPhoto = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) { setErr("Use uma foto em JPG, PNG ou WebP."); return; }
    if (file.size > 15 * 1024 * 1024) { setErr("A foto pode ter até 15 MB."); return; }
    setErr(""); setMsg(""); setBusy(true);
    const uid = session.user.id;
    try {
      const blob = await squarePhoto(file);
      const path = `${uid}/${Date.now()}.jpg`;
      const up = await supabase.storage.from("avatars").upload(path, blob, { contentType: "image/jpeg", cacheControl: "31536000" });
      if (up.error) throw up.error;
      const { data } = supabase.storage.from("avatars").getPublicUrl(path);
      const { error } = await supabase.from("profiles").update({ avatar_url: data.publicUrl }).eq("id", uid);
      if (error) throw error;
      const old = storagePath(profile?.avatar_url);
      if (old.startsWith(`${uid}/`)) supabase.storage.from("avatars").remove([old]);
      await reloadProfile();
      setMsg("Foto atualizada.");
    } catch (x) {
      console.error("Level Zero: erro ao enviar foto", x);
      setErr(photoError(x));
    } finally {
      setBusy(false);
    }
  };
  const removePhoto = async () => {
    setErr(""); setMsg(""); setBusy(true);
    const uid = session.user.id;
    const { error } = await supabase.from("profiles").update({ avatar_url: null }).eq("id", uid);
    if (!error) {
      const old = storagePath(profile?.avatar_url);
      if (old.startsWith(`${uid}/`)) await supabase.storage.from("avatars").remove([old]);
      await reloadProfile();
      setMsg("Foto removida.");
    } else setErr(photoError(error));
    setBusy(false);
  };

  const host = typeof window !== "undefined" ? window.location.host : "";
  const publicUrl = typeof window !== "undefined" ? `${window.location.origin}/u/${profile?.handle || form.handle}` : "";
  const isLive = Boolean(profile?.is_public && profile?.handle);
  const copyLink = async () => {
    try { await navigator.clipboard.writeText(publicUrl); setCopied("Link copiado."); } catch { setCopied("Selecione o link e copie."); }
  };

  const completed = Object.keys(progress).filter((k) => progress[k].done.every(Boolean));
  const inProgress = Object.keys(progress).filter((k) => !progress[k].done.every(Boolean) && progress[k].done.some(Boolean));
  const level = Math.floor(xp / 1000);

  return (
    <div className="meulevel">
      <section className="ml-head">
        <div className="ml-photo">
          {profile?.avatar_url
            ? <img className="avatar" src={profile.avatar_url} alt={`Foto de ${profile?.name || "perfil"}`} />
            : <div className="avatar" aria-hidden="true">{initials(form.name || session.user.email)}</div>}
          {(
            <div className="photo-actions">
              <button className="btn sm line" type="button" onClick={pickPhoto} disabled={busy}>{profile?.avatar_url ? "Trocar foto" : "Adicionar foto"}</button>
              {profile?.avatar_url && <button className="linkish" type="button" onClick={removePhoto} disabled={busy}>Remover</button>}
              <input ref={photoInput} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={onPhoto} />
            </div>
          )}
        </div>
        <div className="ml-id">
          <div className="row"><span className="lvl">Nível {level}</span><span className="saved">{xp.toLocaleString("pt-BR")} XP · {completed.length} {completed.length === 1 ? "missão concluída" : "missões concluídas"}</span></div>
          <h1>{profile?.name || "Meu Level"}</h1>
          {profile?.headline && <p className="saved">{profile.headline}</p>}
        </div>
        <div className={`ml-status ${isLive ? "on" : ""}`}>
          <b>{isLive ? "Público" : "Privado"}</b>
          <span>{isLive ? `${host}/u/${profile?.handle}` : "Só você vê. Deixe público para mandar a recrutadores."}</span>
          <div className="actions">
            <button className={`btn sm ${isLive ? "line" : "gold"}`} type="button" onClick={togglePublic} disabled={busy}>{isLive ? "Deixar privado" : "Deixar público"}</button>
            {isLive && <a className="btn sm" href={`/u/${profile?.handle}`} target="_blank" rel="noopener">Ver como recrutador</a>}
            {isLive && <button className="btn sm line" type="button" onClick={copyLink}>Copiar link</button>}
          </div>
          <span className="copied-dark" aria-live="polite">{copied}</span>
        </div>
      </section>

      {outdated && (
        <p className="tip">{profile?.is_admin
          ? <><b>O banco está desatualizado.</b> Rode de novo o arquivo supabase/schema.sql no SQL Editor do Supabase para liberar o perfil público.</>
          : "O perfil público está sendo atualizado. Seus projetos aparecem normalmente."}</p>
      )}
      <p className="warn" role="alert">{err}</p>
      {msg && <p className="ok" role="status" style={{ marginTop: -18 }}>{msg}</p>}

      <section className="ml-sec">
        <div className="fhead"><h2>Projetos</h2><span className="saved">Marque até 3 com ★ para aparecerem em destaque no seu Level público</span></div>
        {completed.length ? (
          <div className="grid">
            {completed.map((id) => {
              const m = MISSIONS.find((x) => x.id === id);
              if (!m) return null;
              const f = progress[id].fields;
              const show = shows.find((s) => s.mission_id === id);
              const star = form.featured.includes(id);
              return (
                <article key={id} className="card ml-card">
                  <div className="meta"><span className="area">{m.area}</span>
                    {show ? (
                      <button type="button" className={`star ${star ? "on" : ""}`} aria-pressed={star} onClick={() => toggleFeat(id)} disabled={busy}
                        aria-label={star ? `Tirar ${m.t} do destaque` : `Destacar ${m.t}`}>★</button>
                    ) : <span className="saved">não publicado</span>}
                  </div>
                  <h3>{m.t}</h3>
                  <p>{f.prob}</p>
                  {f.met && <div className="imp"><span>{f.met}</span><b>{f.antes} → {f.depois}</b></div>}
                  <div className="actions">
                    {show ? <a className="btn sm" href={`/p/${show.slug}`} target="_blank" rel="noopener">Página do projeto</a>
                      : <Link className="btn sm gold" href={`/missoes/${id}`}>Publicar projeto</Link>}
                    <Link className="btn sm line" href={`/missoes/${id}`}>Abrir missão</Link>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="empty">
            <Logo size={48} />
            <p>Nenhuma missão concluída ainda. Seu Level começa do zero, e tudo bem.</p>
            <Link className="btn gold" href="/missoes">Escolher uma missão</Link>
          </div>
        )}
        {inProgress.length > 0 && (
          <p className="saved">Em andamento: {inProgress.map((id) => MISSIONS.find((x) => x.id === id)).filter(Boolean).map((m, i) => (
            <span key={m.id}>{i > 0 && " · "}<Link href={`/missoes/${m.id}`}>{m.t}</Link></span>
          ))}</p>
        )}
      </section>

      <form className="box ml-form" onSubmit={(e) => { e.preventDefault(); save(form, "Perfil salvo."); }}>
        <h2>Como você aparece</h2>
        <p className="saved">Isto é o que você escreve. Os números, as competências e os projetos vêm das suas missões e ninguém edita.</p>
        <div className="two">
          <label><span>Nome</span><input value={form.name} onChange={(e) => set("name", e.target.value)} autoComplete="name" /></label>
          <label><span>Endereço</span>
            <div className="row"><span className="saved">/u/</span><input value={form.handle} onChange={(e) => set("handle", slugify(e.target.value))} aria-describedby="handle-hint" /></div>
            <small id="handle-hint" className="saved">Letras minúsculas, números e hífen.</small>
          </label>
        </div>
        <label><span>Apresentação <small>{form.headline.length}/280</small></span>
          <textarea maxLength={280} value={form.headline} onChange={(e) => set("headline", e.target.value)} placeholder="Ex.: estudante de ADS que gosta de transformar planilhas bagunçadas em decisões." />
        </label>
        <div className="two">
          <label><span>O que você procura <small>{form.seeking.length}/120</small></span>
            <input maxLength={120} value={form.seeking} onChange={(e) => set("seeking", e.target.value)} placeholder="Ex.: estágio em Dados, São Paulo ou remoto" />
          </label>
          <label><span>Link de contato <small>LinkedIn, portfólio…</small></span>
            <input type="url" value={form.contact_url} onChange={(e) => set("contact_url", e.target.value)} placeholder="https://www.linkedin.com/in/…" />
          </label>
        </div>
        <div className="actions"><button className="btn gold" type="submit" disabled={busy}>{busy ? "Salvando…" : "Salvar perfil"}</button></div>
      </form>
    </div>
  );
}
