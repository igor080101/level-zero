"use client";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import Guard from "@/components/Guard";
import Chat from "@/components/Chat";
import { useApp } from "@/components/AppProvider";
import { supabase } from "@/lib/supabase";
import { BUILD, CLIENT_FAQ, MISSIONS, RUBRIC, XP_PER_LEVEL, clientName, stories, variantOf } from "@/lib/missions";
import { newSeed } from "@/lib/kits";
import KitLinks from "@/components/KitLinks";
import { LEVEL_TITLES, buildSteps } from "@/lib/conversa";
import { verifyRepo } from "@/lib/verify";

export default function MissionPage() {
  return <Guard><Mission /></Guard>;
}

// A missão acontece numa conversa com o cliente. O histórico fica em fields.log;
// o passo atual sai do que a pessoa já cumpriu (lib/conversa.js).
function Mission() {
  const { id } = useParams();
  const m = MISSIONS.find((x) => x.id === id);
  const { progress, update, saveState, lastSaved, empty, loaded, profile, session } = useApp();
  const p = progress[id] || empty();
  const f = p.fields;
  const v = useMemo(() => (m ? variantOf(m, f.seed) : null), [m, f.seed]);
  const steps = useMemo(() => (m ? buildSteps(m, v) : []), [m, v]);
  // Passos de um nível já concluído não voltam a ser pedidos (ex.: passos novos em missões antigas).
  const current = steps.find((s) => !p.done[s.level] && !s.done(f));
  const allDone = p.done.every(Boolean);
  const [busy, setBusy] = useState(false);
  const [working, setWorking] = useState(false);
  const [xpPop, setXpPop] = useState(0);
  const [, tick] = useState(0);
  useEffect(() => { const t = setInterval(() => tick((n) => n + 1), 5000); return () => clearInterval(t); }, []);
  const first = (profile?.name || session?.user?.email?.split("@")[0] || "").split(/\s+/)[0];
  const client = m ? clientName(m) : "";

  // Avança a conversa: saudação, níveis concluídos, mudança de requisito e a pergunta do passo atual.
  useEffect(() => {
    if (!m || !loaded) return;
    // Primeira visita: sorteia os dados desta pessoa antes de qualquer mensagem.
    if (!f.startedAt) {
      update(id, (s) => { s.fields.startedAt = new Date().toISOString(); if (s.fields.seed == null) s.fields.seed = newSeed(); return s; }, true);
      return;
    }
    const log = f.log || [];
    const has = (k) => log.some((e) => e.k === k);
    const add = [];
    const t0 = Date.now();
    const push = (e) => add.push({ ...e, id: `${t0}-${add.length}`, at: new Date(t0 + add.length).toISOString() });
    if (!has("greet")) {
      push({ k: "greet", from: "client", t: `${first ? `Oi, ${first}!` : "Oi!"} ${m.email.corpo}` });
      push({ k: "files", from: "client", kind: "files" });
      push({ k: "rest", from: "client", t: `Ah, um detalhe importante: ${m.rest.charAt(0).toLowerCase()}${m.rest.slice(1)}` });
    }
    const newDone = [...p.done];
    for (let L = 0; L < 4; L++) {
      const levelSteps = steps.filter((s) => s.level === L);
      if (!newDone[L] && levelSteps.every((s) => s.done(f)) && (L === 0 || newDone[L - 1])) {
        newDone[L] = true;
        push({ k: `done${L}`, from: "sys", kind: "divider", t: L < 3 ? `Nível ${L} concluído · +${XP_PER_LEVEL} XP · agora: ${LEVEL_TITLES[L + 1]}` : `Missão concluída · +${XP_PER_LEVEL} XP` });
        if (L === 1 && !has("twist")) push({ k: "twist", from: "client", kind: "twist", t: `Ah, uma coisa mudou por aqui. ${v.twist.d}` });
        if (L === 3 && !has("finish")) push({ k: "finish", from: "client", t: `Valeu${first ? ", " + first : ""}! Vou mostrar o resultado para todo mundo aqui.` });
      }
    }
    const cur = steps.find((s) => !newDone[s.level] && !s.done(f));
    if (cur && !has(`ask:${cur.id}`) && newDone.slice(0, cur.level).every(Boolean)) {
      cur.ask.forEach((a, i) => {
        const k = i === cur.ask.length - 1 ? `ask:${cur.id}` : `ask:${cur.id}:${i}`;
        push(typeof a === "string" ? { k, from: cur.sys ? "sys" : "client", t: a } : { k, from: "sys", ...a });
      });
    }
    const levelsChanged = newDone.some((d, i) => d !== p.done[i]);
    if (!add.length && !levelsChanged) return;
    if (levelsChanged) setXpPop(Date.now());
    update(id, (s) => {
      s.fields.log = [...(s.fields.log || []), ...add.filter((e) => e.kind !== "hidden")];
      s.fields.doneAt = { ...(s.fields.doneAt || {}) };
      newDone.forEach((d, L) => { if (d && !s.done[L]) { s.done[L] = true; s.fields.doneAt[L] = new Date(t0).toISOString(); } });
      s.cur = Math.max(0, newDone.findIndex((d) => !d));
      if (newDone.every(Boolean)) s.cur = 3;
      return s;
    }, true);
  }, [m, v, loaded, f, p.done, steps, first, id, update]);

  const say = useCallback((me, replies, patch) => {
    const t0 = Date.now();
    const add = [];
    if (me) add.push({ id: `${t0}-me`, from: "me", t: me, at: new Date(t0).toISOString() });
    (replies || []).forEach((r, i) => add.push({ id: `${t0}-r${i}`, from: "client", t: r, at: new Date(t0 + i + 1).toISOString() }));
    update(id, (s) => {
      Object.assign(s.fields, patch || {});
      s.fields.log = [...(s.fields.log || []), ...add];
      return s;
    }, true);
  }, [id, update]);

  const submit = async (value) => {
    if (!current) return;
    if (current.input.kind === "repo") {
      setWorking(true);
      const r = await verifyRepo(value, f.startedAt);
      setWorking(false);
      say(value, [r.ok ? "Recebi! Vi o README e os commits. Tudo certo." : r.msg], r.ok ? { repo: value.trim(), repoCheck: { ok: true, repo: r.repo, at: r.at, msg: r.msg } } : { repo: value.trim() });
      return;
    }
    const res = current.answer(value, f);
    say(res.me, res.replies, res.patch);
  };

  const ask = (q, a) => say(q, [a], { asked: [...(f.asked || []), q] });

  // "Estou travado": primeiro uma dica específica do passo; depois, um empurrão genérico.
  const stuck = () => {
    if (!current?.hint) return;
    const used = (f.hintUsed || {})[current.id];
    say("Estou travado nesta parte.", [used
      ? "Tenta quebrar em pedaços menores: resolve só a primeira parte, confere e depois segue. Se ajudar, me conta onde exatamente parou."
      : `Calma, acontece. Uma dica: ${current.hint}`], { hints: (f.hints || 0) + 1, hintUsed: { ...(f.hintUsed || {}), [current.id]: true } });
  };

  if (!m) return <div className="empty"><p>Missão não encontrada.</p><Link className="btn gold" href="/missoes">Ver missões</Link></div>;
  if (!loaded) return <p className="loading">Carregando sua missão…</p>;

  const entries = (f.log || []).map((e, i) => ({ ...e, id: e.id || `e${i}` }));
  const faq = (CLIENT_FAQ[m.id] || []).filter(([q]) => !(f.asked || []).includes(q));
  const levelNow = allDone ? 3 : Math.max(0, p.done.findIndex((d) => !d));
  const levelSteps = steps.filter((s) => s.level === levelNow);
  const stepsDone = levelSteps.filter((s) => s.done(f)).length;

  return (
    <div className="mission">
      <section className="chat" aria-label={`Conversa com ${client}`}>
        <header className="chat-head">
          <span className="av" aria-hidden="true">{client.replace(/^(Dra?\.|Seu|Dona)\s+/i, "")[0]}</span>
          <div><b>{client}</b><small>{busy ? "digitando…" : m.cli.split(",")[0]}</small></div>
          <span className="chat-level">{allDone ? "Missão concluída" : `Nível ${levelNow} · ${LEVEL_TITLES[levelNow]}`}</span>
        </header>
        <Chat entries={entries} client={client} m={m} v={v} f={f} onBusy={setBusy}
          footer={allDone ? <Final m={m} v={v} f={f} id={id} /> : null} />
        {!allDone && current && !busy && (
          <footer className="composer">
            {(faq.length > 0 || current.hint) && (
              <div className="chips" aria-label={`Perguntar para ${client}`}>
                {current.hint && <button type="button" className="chip-q stuck" onClick={stuck}>Estou travado</button>}
                {faq.map(([q, a]) => <button key={q} type="button" className="chip-q" onClick={() => ask(q, a)}>{q}</button>)}
              </div>
            )}
            <Composer key={current.id + (f.log || []).length} step={current} f={f} working={working} onSubmit={submit} onRubric={(r) => say(null, [], { rubric: r })} />
          </footer>
        )}
      </section>

      <aside className="desk" aria-label="Sua mesa de trabalho">
        <Link className="back" href="/missoes">← Todas as missões</Link>
        <div className="box">
          <h3>Progresso</h3>
          <div className="segs" aria-hidden="true">{p.done.map((d, i) => <i key={i} className={d ? "on" : i === levelNow ? "now" : ""} />)}</div>
          <p className="saved">{allDone ? "Todos os níveis concluídos" : `${LEVEL_TITLES[levelNow]} · ${stepsDone} de ${levelSteps.length} passos · ~${m.time[levelNow]}`}</p>
          <p className="saved">{savedLabel(saveState, lastSaved)}</p>
        </div>
        <div className="box">
          <h3>Arquivos</h3>
          <KitLinks m={m} v={v} list />
          {!v.legacy && <p className="saved">Estes dados são só seus: cada pessoa recebe números diferentes.</p>}
        </div>
        {levelNow >= 1 && (BUILD[m.id] || []).length > 0 && (
          <div className="box">
            <h3>Etapas de construção</h3>
            <ul className="checks">{BUILD[m.id].map(([t], i) => <li key={t} className={((f.build || {})[i] || "").length >= 20 ? "ok" : ""}>{t}</li>)}</ul>
          </div>
        )}
        <div className="box">
          <h3>Entregas</h3>
          <ul className="checks">
            {!(p.done[0] && !f.aiWhy) && <li className={(f.aiWhy || "").length >= 40 ? "ok" : ""}>Erro da análise da IA encontrado</li>}
            <li className={f.prob ? "ok" : ""}>Problema em uma frase</li>
            {m.deliver === "product" || m.deliver === "design"
              ? m.links.map((l, i) => <li key={l} className={f[`link${i + 1}`] ? "ok" : ""}>{l}</li>)
              : <li className={f.repoCheck?.ok ? "ok" : ""}>Repositório verificado</li>}
            {m.deliver === "web" && <li className={f.demo ? "ok" : ""}>Site publicado</li>}
            <li className={f.twistResp ? "ok" : ""}>Resposta à mudança de requisito</li>
            <li className={f.depois ? "ok" : ""}>Métrica de impacto</li>
          </ul>
        </div>
        {allDone && <Material m={m} v={v} f={f} id={id} />}
      </aside>

      {xpPop > 0 && <span key={xpPop} className="xppop" aria-hidden="true">+{XP_PER_LEVEL} XP</span>}
    </div>
  );
}

function savedLabel(state, last) {
  if (state === "saving") return "Salvando…";
  if (state === "error") return "Erro ao salvar";
  if (!last) return "";
  const min = Math.floor((Date.now() - last) / 60000);
  return min < 1 ? "Salvo agora" : `Salvo há ${min} min`;
}

// Caixa de resposta: muda conforme o que o passo atual pede.
function Composer({ step, f, working, onSubmit, onRubric }) {
  const k = step.input.kind;
  const [v, setV] = useState("");
  const [sel, setSel] = useState(k === "multi" ? (f.feats || []) : k === "checklist" ? (f.crit || []) : []);
  const [rub, setRub] = useState(f.rubric || {});
  const send = (e) => { e?.preventDefault(); const val = String(v).trim(); if (!val) return; onSubmit(val); };
  const toggle = (i) => setSel((s) => (s.includes(i) ? s.filter((x) => x !== i) : [...s, i].sort((a, b) => a - b)));

  if (k === "pick") {
    return <div className="pick-claims">{step.input.opts.map((o, i) => <button key={i} type="button" className="claim-btn" onClick={() => onSubmit(i)}><span>{i + 1}</span>{o}</button>)}</div>;
  }
  if (k === "choice") {
    return <div className="opts-row">{step.input.opts.map((o) => <button key={o} type="button" className="opt-btn" onClick={() => onSubmit(o)}>{o}</button>)}</div>;
  }
  if (k === "multi" || k === "checklist") {
    return (
      <div className="pick">
        {step.input.opts.map((o, i) => (
          <label key={i} className="opt"><input type="checkbox" checked={sel.includes(i)} onChange={() => toggle(i)} />{o}</label>
        ))}
        <button className="btn gold" type="button" onClick={() => onSubmit(sel)}>{k === "multi" ? `Enviar escopo (${sel.length})` : `Confirmar (${sel.length} de ${step.input.opts.length})`}</button>
      </div>
    );
  }
  if (k === "rubric") {
    const ready = RUBRIC.every((r) => rub[r.k]);
    return (
      <div className="pick">
        {RUBRIC.map((r) => (
          <div key={r.k} className="rub">
            <div><b>{r.t}</b><p className="saved">{r.d}</p></div>
            <div className="stars" role="group" aria-label={`${r.t}, nota de 1 a 5`}>
              {[1, 2, 3, 4, 5].map((n) => <button key={n} type="button" aria-pressed={rub[r.k] === n} onClick={() => setRub((x) => ({ ...x, [r.k]: n }))}>{n}</button>)}
            </div>
          </div>
        ))}
        <button className="btn gold" type="button" disabled={!ready} onClick={() => onRubric(rub)}>Ver a resposta modelo</button>
      </div>
    );
  }
  if (k === "ack") return <button className="btn gold" type="button" onClick={() => onSubmit(step.input.label)}>{step.input.label}</button>;

  const area = k === "textarea" || k === "milestone";
  return (
    <form className="reply" onSubmit={send}>
      {area
        ? <textarea value={v} onChange={(e) => setV(e.target.value)} placeholder={step.input.ph} aria-label="Sua resposta"
            onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) send(e); }} />
        : <span className="unit-in"><input value={v} onChange={(e) => setV(e.target.value)} placeholder={step.input.ph || (k === "num" ? "0" : "")} inputMode={k === "num" ? "decimal" : undefined} type={k === "url" || k === "repo" ? "url" : "text"} aria-label="Sua resposta" />{step.input.unit && <small>{step.input.unit}</small>}</span>}
      <button className="btn gold" type="submit" disabled={working}>{working ? "Verificando…" : k === "repo" ? "Enviar e verificar" : k === "milestone" ? "Concluí esta etapa" : "Enviar"}</button>
      {k === "milestone" && <small className="hint-key">Etapa: {step.input.title}</small>}
      {area && <small className="hint-key">Ctrl + Enter para enviar</small>}
    </form>
  );
}

// Fim da missão: publicar a página do projeto e levar ao LinkedIn.
function Final({ m, v, f, id }) {
  const { publishShowcase, profile, update } = useApp();
  const slug = f.slug;
  const publicUrl = slug && typeof window !== "undefined" ? `${window.location.origin}/p/${slug}` : "";
  const T = useMemo(() => stories(m, f, publicUrl, v), [m, f, publicUrl, v]);
  const [name, setName] = useState(f.author || profile?.name || "");
  const [post, setPost] = useState(f.post || "");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const setField = (k, v) => update(id, (s) => { s.fields[k] = v; return s; });
  const postText = post || T.linkedin;

  const publish = async () => {
    if (!name.trim()) { setMsg("Diga como seu nome vai aparecer na página."); return; }
    setBusy(true); setMsg("Publicando…");
    const s = slug || `${id}-${Math.random().toString(36).slice(2, 8)}`;
    const data = {
      autor: name.trim(), titulo: m.t, area: m.area, cliente: m.cli,
      problema: f.prob, quem: f.quem, solucao: (f.feats || []).map((i) => m.feats[i]), stack: f.stack || "",
      metrica: f.met, antes: f.antes, depois: f.depois, como: f.como,
      reviravolta: { titulo: v.twist.t, descricao: v.twist.d, resposta: f.twistResp },
      revisaoIA: f.aiWhy ? { frase: v.ai.claims[v.ai.wrong], explicacao: f.aiWhy } : null,
      links: { repo: f.repo || "", demo: f.demo || "", link1: f.link1 || "", link2: f.link2 || "", rotulos: m.links || [] },
      selos: { checkpoints: v.checks.length, repo: Boolean(f.repoCheck?.ok), reviravolta: true, ia: Boolean(f.aiWhy), dadosProprios: !v.legacy },
    };
    const { error } = await publishShowcase(id, s, data);
    setBusy(false);
    if (error) { setMsg("Não foi possível publicar agora. Tente de novo."); return; }
    update(id, (st) => { Object.assign(st.fields, { slug: s, author: name.trim(), publishedAt: new Date().toISOString() }); return st; }, true);
    setMsg("Página publicada.");
  };

  const share = () => {
    const copying = navigator.clipboard?.writeText(postText);
    window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(publicUrl)}`, "_blank", "noopener");
    Promise.resolve(copying).then(() => setMsg("Texto copiado. No LinkedIn, cole e publique.")).catch(() => setMsg("Selecione o texto e copie."));
    setField("sharedAt", new Date().toISOString());
  };

  return (
    <div className="final">
      <div className="win">
        <svg className="assemble" width="64" height="67" viewBox="-0.5 -0.8 8.2 8.6" aria-hidden="true"><path fill="#16141A" d="M2 0h3v1H2zM1 1h1v5H1zM5 2h1v4H5zM2 6h3v1H2z" /><rect className="piece" x="5" y="1" width="1" height="1" fill="#16141A" /></svg>
        <h2>Missão concluída</h2>
        <p>A peça que faltava entrou no lugar. Agora mostre o que você fez.</p>
      </div>
      <div className="box">
        <h3>1. Publique a página do projeto</h3>
        <label><span>Seu nome na página</span><input value={name} onChange={(e) => setName(e.target.value)} placeholder="Como você assina no LinkedIn" /></label>
        <div className="actions">
          <button className="btn gold" type="button" onClick={publish} disabled={busy}>{slug ? "Atualizar página" : "Publicar página"}</button>
          {slug && <a className="btn line" href={`/p/${slug}`} target="_blank" rel="noopener">Ver página</a>}
        </div>
      </div>
      <div className="box">
        <h3>2. Leve para o LinkedIn</h3>
        <textarea className="post-light" value={postText} onChange={(e) => { setPost(e.target.value); setField("post", e.target.value); }} aria-label="Texto do post, editável" />
        <div className="actions">
          <button className="btn gold" type="button" onClick={share} disabled={!slug}>Publicar no LinkedIn</button>
          {!slug && <span className="saved">Publique a página primeiro: o post leva o link dela.</span>}
        </div>
      </div>
      <p className="saved" aria-live="polite">{msg}</p>
    </div>
  );
}

// Material para depois da missão: README, resposta STAR, perguntas e avaliação.
function Material({ m, v, f, id }) {
  const { saveFeedback, session } = useApp();
  const T = useMemo(() => stories(m, f, f.slug && typeof window !== "undefined" ? `${window.location.origin}/p/${f.slug}` : "", v), [m, f, v]);
  const [tab, setTab] = useState("readme");
  const [copied, setCopied] = useState("");
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [fb, setFb] = useState("");
  useEffect(() => {
    supabase.from("feedback").select("rating,comment").eq("user_id", session.user.id).eq("mission_id", id).maybeSingle()
      .then(({ data }) => { if (data) { setRating(data.rating || 0); setComment(data.comment || ""); } });
  }, [id, session]);
  const copy = async () => { try { await navigator.clipboard.writeText(T[tab]); setCopied("Copiado."); } catch { setCopied("Selecione e copie."); } };
  const send = async (r = rating) => { const { error } = await saveFeedback(id, r, comment); setFb(error ? "Não deu para salvar." : "Obrigado!"); };
  return (
    <>
      <div className="box">
        <h3>Para o repositório e a entrevista</h3>
        <div className="tabs light" role="tablist">
          {[["readme", "README"], ["star", "Entrevista"]].map(([k, n]) => <button key={k} className="tab" role="tab" aria-selected={k === tab} type="button" onClick={() => { setTab(k); setCopied(""); }}>{n}</button>)}
        </div>
        <pre className="txt small">{T[tab]}</pre>
        <div className="actions"><button className="btn line sm" type="button" onClick={copy}>Copiar</button><span className="saved">{copied}</span></div>
        <h3>Vão te perguntar</h3>
        <ol className="qs">{m.qs.map((q) => <li key={q}>{q}</li>)}</ol>
      </div>
      <div className="box">
        <h3>Essa missão te ajudou?</h3>
        <div className="stars" role="group" aria-label="Nota de 1 a 5">
          {[1, 2, 3, 4, 5].map((n) => <button key={n} type="button" aria-pressed={rating === n} onClick={() => { setRating(n); send(n); }}>{n}</button>)}
        </div>
        <textarea value={comment} placeholder="O que faltou? (opcional)" onChange={(e) => setComment(e.target.value)} onBlur={() => send()} aria-label="Comentário" />
        <p className="saved" aria-live="polite">{fb}</p>
      </div>
    </>
  );
}
