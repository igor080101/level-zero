"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Guard from "@/components/Guard";
import Logo from "@/components/Logo";
import { useApp } from "@/components/AppProvider";
import { supabase } from "@/lib/supabase";
import { LEVELS, MISSIONS, RUBRIC, TECH, XP_PER_LEVEL, buildThread, checkAnswer, checkLevel, clientName, kitUrl, stories } from "@/lib/missions";
import Thread, { when } from "@/components/Thread";
import { verifyRepo } from "@/lib/verify";

export default function MissionPage() {
  return <Guard><Mission /></Guard>;
}

function Mission() {
  const { id } = useParams();
  const router = useRouter();
  const m = MISSIONS.find((x) => x.id === id);
  const { progress, update, saveState, lastSaved, empty, loaded, profile, session } = useApp();
  const p = progress[id] || empty();
  const f = p.fields;
  const unlocked = (i) => i === 0 || p.done[i - 1];
  const L = unlocked(p.cur) ? p.cur : 0;
  const done = p.done.every(Boolean);
  const [warn, setWarn] = useState("");
  const [xpPop, setXpPop] = useState(0);
  const [, tick] = useState(0);
  useEffect(() => { const t = setInterval(() => tick((n) => n + 1), 5000); return () => clearInterval(t); }, []);
  const userFirst = (profile?.name || session?.user?.email?.split("@")[0] || "").split(/\s+/)[0] || "";

  // Eventos da conversa com o cliente: cada um é registrado uma vez, quando a ação acontece.
  useEffect(() => {
    if (!m || !loaded) return;
    const ev = f.events || {};
    const t0 = Date.now();
    const at = (ms = 0) => new Date(t0 + ms).toISOString();
    const add = {};
    if (!ev.greet) { add.greet = at(); add.kit = at(1); }
    if (!ev.checks && m.checks.every((c, i) => checkAnswer(c, (f.answers || {})[i]))) { add.checks = at(); add.checksReply = at(1); }
    if (!ev.problem && p.done[0]) add.problem = at(2);
    if (!ev.scope && (f.feats || []).length > 3) add.scope = at();
    const delivered = m.deliver === "product"
      ? /^https:\/\/\S+$/.test(f.link1 || "") && /^https:\/\/\S+$/.test(f.link2 || "")
      : Boolean(f.repoCheck?.ok) && (m.deliver !== "web" || /^https:\/\/\S+$/.test(f.demo || ""));
    if (!ev.deliver && delivered) { add.deliver = at(); add.deliverReply = at(1); add.twist = at(2); }
    if (!ev.twistAck && p.done[2]) add.twistAck = at();
    if (!ev.finish && p.done.every(Boolean)) add.finish = at(1);
    if (Object.keys(add).length) update(id, (s) => { s.fields.events = { ...(s.fields.events || {}), ...add }; return s; });
  }, [m, loaded, f, p.done, id, update]);

  // Marca o início da missão uma única vez, depois que o progresso salvo carregou.
  useEffect(() => {
    if (m && loaded && !f.startedAt) update(id, (s) => { s.fields.startedAt = new Date().toISOString(); return s; }, true);
  }, [m, loaded, f.startedAt, id, update]);

  if (!m) return <div className="empty"><p>Missão não encontrada.</p><Link className="btn gold" href="/missoes">Ver missões</Link></div>;
  if (!loaded) return <p className="loading">Carregando sua missão…</p>;

  const setField = (k, v) => update(id, (s) => { s.fields[k] = v; return s; });
  const setFields = (obj) => update(id, (s) => { Object.assign(s.fields, obj); return s; });
  const toggle = (k, i) => update(id, (s) => {
    const arr = new Set(s.fields[k] || []);
    arr.has(i) ? arr.delete(i) : arr.add(i);
    s.fields[k] = [...arr].sort((a, b) => a - b);
    return s;
  });
  const go = (i) => { setWarn(""); update(id, (s) => { s.cur = i; return s; }, true); window.scrollTo({ top: 0, behavior: "smooth" }); };

  const next = () => {
    const e = checkLevel(L, m, f);
    if (e) { setWarn(e); return; }
    if (L === 3 && done) { router.push("/perfil"); return; }
    setXpPop(Date.now());
    update(id, (s) => {
      s.done[L] = true;
      s.fields.doneAt = { ...(s.fields.doneAt || {}), [L]: new Date().toISOString() };
      if (L < 3) s.cur = L + 1;
      return s;
    }, true);
    setWarn("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const liveWarn = L === 0 && TECH.test(f.prob || "") ? "Sua frase cita tecnologia ou ferramenta. Descreva só a dor do cliente." :
    L === 1 && (f.feats || []).length > 3 ? "Mais de 3 itens: tem certeza de que tudo isso é essencial?" : "";

  return (
    <div className="ws ws3">
      <aside>
        <Link className="back" href="/missoes">← Todas as missões</Link>
        <div className="rail">
          {LEVELS.map((l, i) => (
            <button key={i} type="button" className={`step ${p.done[i] ? "done" : ""}`} disabled={!unlocked(i)} aria-current={i === L ? "step" : undefined} onClick={() => go(i)}>
              <span className="n">{p.done[i] ? "✓" : i}</span>
              <span className="t">{l.t}<small>{l.s} · {m.time[i]}</small></span>
            </button>
          ))}
        </div>
      </aside>
      <section className="panel appear" key={L}>
        <div className="head">
          <div className="meta"><span className="area">{m.area}</span><span>{m.h} no total</span><span>Nível {L} de 3 · ~{m.time[L]}</span>
            <span className="saved" aria-live="polite">{savedLabel(saveState, lastSaved)}</span>
          </div>
          <h1>{m.t}</h1>
        </div>
        {done && L === 3 && (
          <div className="win"><svg className="assemble" width="64" height="67" viewBox="-0.5 -0.8 8.2 8.6" aria-hidden="true"><path fill="#16141A" d="M2 0h4v1H2zM1 1h1v5H1zM5 2h1v4H5zM2 6h3v1H2z" /><rect className="piece" x="5" y="1" width="1" height="1" fill="#16141A" /></svg><h2>Missão concluída. +1000 XP</h2><p>A peça que faltava entrou no lugar. Publique o projeto e compartilhe no LinkedIn abaixo.</p></div>
        )}
        {L === 0 && <Level0 m={m} f={f} setField={setField} setFields={setFields} />}
        {L === 1 && <Level1 m={m} f={f} setField={setField} setFields={setFields} toggle={toggle} />}
        {L === 2 && <Level2 m={m} f={f} setField={setField} />}
        {L === 3 && <Level3 m={m} f={f} id={id} setField={setField} setFields={setFields} done={done} />}
        {L === 1 && (f.events || {}).twist && !p.done[1] && (
          <a className="notice" href="#conversa"><b>Nova mensagem de {clientName(m)}</b><span>Uma mudança de requisito. Ela vale para o próximo nível.</span></a>
        )}
        <p className="warn" role="alert">{warn || liveWarn}</p>
        {xpPop > 0 && <span key={xpPop} className="xppop" aria-hidden="true">+{XP_PER_LEVEL} XP</span>}
        <div className="actions">
          {L > 0 && <button className="btn line" type="button" onClick={() => go(L - 1)}>Voltar</button>}
          {!(L === 3 && done) && (
            <button className="btn gold" type="button" onClick={next}>
              {L === 3 ? "Concluir missão · +" + XP_PER_LEVEL + " XP" : `Concluir nível ${L} · +${XP_PER_LEVEL} XP`}
            </button>
          )}
        </div>
      </section>
      <aside className="thread-col">
        <Thread id="conversa" {...buildThread(m, f, userFirst)} />
      </aside>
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

const Field = ({ k, f, setField, label, hint, area, ph, type = "text" }) => (
  <label>
    <span>{label} {hint && <small>{hint}</small>}</span>
    {area
      ? <textarea value={f[k] || ""} placeholder={ph} onChange={(e) => setField(k, e.target.value)} />
      : <input type={type} value={f[k] || ""} placeholder={ph} onChange={(e) => setField(k, e.target.value)} />}
  </label>
);

// ---------------------------------------------------------------- Nível 0
function Level0({ m, f, setField, setFields }) {
  const answers = f.answers || {};
  const allOk = m.checks.every((c, i) => checkAnswer(c, answers[i]));
  return (
    <>
      <p className="tip"><b>Restrição do cliente:</b> {m.rest} O pedido completo está na conversa ao lado.</p>
      <div className="box">
        <h3>Kit da missão <span>Baixe e analise com a ferramenta que preferir</span></h3>
        <ul className="kit">
          {m.kit.map((k) => (
            <li key={k.f}><a className="btn line sm" href={kitUrl(m, k.f)} download>⬇ {k.f}</a><span>{k.d}</span></li>
          ))}
        </ul>
      </div>
      <div className="box">
        <h3>Perguntas de verificação <span>Só dá para responder analisando os dados</span></h3>
        {m.checks.map((c, i) => <Check key={i} c={c} i={i} f={f} setFields={setFields} />)}
      </div>
      <div className={`box ${allOk ? "" : "locked"}`} aria-disabled={!allOk}>
        <h3>Escreva o problema em uma frase {!allOk && <span>Libera quando as três respostas estiverem certas</span>}</h3>
        <fieldset disabled={!allOk} style={{ border: 0, padding: 0, margin: 0, display: "grid", gap: 16 }}>
          <Field k="prob" f={f} setField={setField} label="Qual é o problema?" hint="Use os números que você encontrou. Sem citar tecnologia." area ph="Ex.: a cantina faz 3 compras de emergência por semana porque só descobre a falta na hora de cozinhar." />
          <Field k="quem" f={f} setField={setField} label="Quem sofre com isso?" ph="Ex.: a dona, que faz as compras de cabeça" />
        </fieldset>
        <p className="tip"><b>Dica de entrevistador:</b> uma frase de problema com um número (quanto, quantas vezes, quanto custa) vale mais do que um parágrafo genérico.</p>
      </div>
    </>
  );
}

function Check({ c, i, f, setFields }) {
  const saved = (f.answers || {})[i];
  const tries = (f.tries || {})[i] || 0;
  const [val, setVal] = useState(saved ?? "");
  const ok = checkAnswer(c, saved);
  const submit = (e) => {
    e.preventDefault();
    if (val === "") return;
    const correct = checkAnswer(c, val);
    const firstTry = { ...(f.firstTry || {}) };
    if (correct && firstTry[i] === undefined) firstTry[i] = tries === 0;
    setFields({ answers: { ...(f.answers || {}), [i]: val }, tries: { ...(f.tries || {}), [i]: tries + 1 }, firstTry });
  };
  return (
    <form className={`check ${ok ? "ok" : ""}`} onSubmit={submit}>
      <p><b>{i + 1}.</b> {c.q}</p>
      <div className="row">
        {c.type === "choice" ? (
          <select value={val} onChange={(e) => setVal(e.target.value)} disabled={ok} aria-label={`Resposta da pergunta ${i + 1}`}>
            <option value="">Escolha…</option>
            {c.opts.map((o) => <option key={o} value={o}>{o}</option>)}
          </select>
        ) : (
          <span className="unit"><input inputMode="decimal" value={val} onChange={(e) => setVal(e.target.value)} disabled={ok} aria-label={`Resposta da pergunta ${i + 1}`} placeholder="0" /><small>{c.unit}</small></span>
        )}
        {!ok && <button className="btn sm" type="submit">Conferir</button>}
        <span className="res" aria-live="polite">
          {ok ? "✓ Correto" : saved !== undefined && saved !== "" ? `Ainda não. Tentativa ${tries}.` : ""}
        </span>
      </div>
    </form>
  );
}

// ---------------------------------------------------------------- Nível 1
function Level1({ m, f, setField, setFields, toggle }) {
  const [checking, setChecking] = useState(false);
  const [msg, setMsg] = useState(f.repoCheck?.msg || "");
  const check = async () => {
    setChecking(true); setMsg("Consultando o GitHub…");
    const r = await verifyRepo(f.repo, f.startedAt);
    setChecking(false); setMsg(r.msg);
    setFields({ repoCheck: r.ok ? { ok: true, repo: r.repo, at: r.at, msg: r.msg } : null });
  };
  return (
    <>
      <div className="box">
        <h3>O que entra no MVP? <span>Escolha só o essencial</span></h3>
        <div className="opts">
          {m.feats.map((x, i) => (
            <label key={i} className="opt"><input type="checkbox" checked={(f.feats || []).includes(i)} onChange={() => toggle("feats", i)} />{x}</label>
          ))}
        </div>
      </div>
      <div className="box">
        <h3>Entrega <span>{m.deliver === "product" ? "Links abertos para quem tiver o link" : "O link é verificado no GitHub"}</span></h3>
        {m.deliver === "product" ? (
          <>
            <Field k="link1" f={f} setField={setField} label={m.links[0]} hint="Google Sheets, Notion, Docs…" ph="https://" type="url" />
            <Field k="link2" f={f} setField={setField} label={m.links[1]} ph="https://" type="url" />
          </>
        ) : (
          <>
            <label>
              <span>Repositório no GitHub <small>público, com README</small></span>
              <div className="row">
                <input type="url" value={f.repo || ""} placeholder="https://github.com/usuario/repositorio" onChange={(e) => { setFields({ repo: e.target.value.trim(), repoCheck: null }); setMsg(""); }} />
                <button className="btn sm" type="button" onClick={check} disabled={checking || !f.repo}>{checking ? "Verificando…" : "Verificar"}</button>
              </div>
            </label>
            <p className={f.repoCheck?.ok ? "ok" : "saved"} aria-live="polite">{f.repoCheck?.ok ? "✓ " + f.repoCheck.msg : msg}</p>
            <Field k="demo" f={f} setField={setField} label="Link do site publicado" hint={m.deliver === "web" ? "obrigatório: Vercel, Netlify, GitHub Pages…" : "opcional"} ph="https://" type="url" />
            <Field k="stack" f={f} setField={setField} label="Tecnologias" ph="Ex.: Python, pandas e Streamlit" />
          </>
        )}
      </div>
      <div className="box">
        <h3>Critérios de aceite <span>Marque quando estiver atendido</span></h3>
        <div className="opts">
          {m.crit.map((x, i) => (
            <label key={i} className="opt"><input type="checkbox" checked={(f.crit || []).includes(i)} onChange={() => toggle("crit", i)} />{x}</label>
          ))}
        </div>
        <Field k="testes" f={f} setField={setField} label="Como você testou esses critérios?" area ph="Ex.: rodei com os dados de outubro e conferi à mão três ingredientes; abri a lista num celular Android antigo." />
      </div>
    </>
  );
}

// ---------------------------------------------------------------- Nível 2
function Level2({ m, f, setField }) {
  return (
    <>
      <div className="twist" role="note">
        <p className="eyebrow">Mensagem de {clientName(m)}{(f.events || {}).twist ? " · " + when(f.events.twist) : ""}</p>
        <h3>{m.twist.t}</h3>
        <p>{m.twist.d}</p>
      </div>
      <div className="box">
        <Field k="twistResp" f={f} setField={setField} label="O que você mudou por causa disso?" hint="Na solução e, se for código, em qual commit" area ph="Ex.: tirei a regra fixa de 2 dias e passei a calcular a data da próxima entrega…" />
      </div>
      <div className="box">
        <h3>Qual número prova que funcionou?</h3>
        <div className="opts">
          {m.mets.map((x) => (
            <label key={x} className="opt"><input type="radio" name="met" checked={f.met === x} onChange={() => setField("met", x)} />{x}</label>
          ))}
        </div>
        <div className="two">
          <Field k="antes" f={f} setField={setField} label="Antes" hint="dos dados do kit" ph="Ex.: 3 por semana" />
          <Field k="depois" f={f} setField={setField} label="Depois" hint="medido ou simulado" ph="Ex.: 1 por semana" />
        </div>
        <Field k="como" f={f} setField={setField} label="Como você mediu ou simulou?" area ph="Ex.: rodei o alerta nas últimas 4 semanas do arquivo e contei em quantos dias ele teria avisado antes de zerar." />
        <p className="tip"><b>Sem cliente real?</b> Simule com os dados do kit e diga que é uma simulação. Recrutador valoriza quem pensa em medir.</p>
      </div>
    </>
  );
}

// ---------------------------------------------------------------- Nível 3
function Level3({ m, f, id, setField, setFields, done }) {
  const { saveFeedback, session, publishShowcase, profile } = useApp();
  const rubric = f.rubric || {};
  const rated = RUBRIC.every((r) => rubric[r.k]);
  const slug = f.slug;
  const publicUrl = slug && typeof window !== "undefined" ? `${window.location.origin}/p/${slug}` : "";
  const T = useMemo(() => stories(m, f, publicUrl), [m, f, publicUrl]);
  const [post, setPost] = useState(f.post || "");
  const [tab, setTab] = useState("readme");
  const [copied, setCopied] = useState("");
  const [pubMsg, setPubMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [fbMsg, setFbMsg] = useState("");
  const [name, setName] = useState(f.author || profile?.name || "");

  useEffect(() => {
    supabase.from("feedback").select("rating,comment").eq("user_id", session.user.id).eq("mission_id", id).maybeSingle()
      .then(({ data }) => { if (data) { setRating(data.rating || 0); setComment(data.comment || ""); } });
  }, [id, session]);

  const postText = post || T.linkedin;

  const copy = async (text, label) => {
    try { await navigator.clipboard.writeText(text); setCopied(label); }
    catch { setCopied("Não deu para copiar: selecione o texto e copie."); }
  };

  const publish = async () => {
    if (!name.trim()) { setPubMsg("Diga como seu nome vai aparecer na página."); return; }
    setBusy(true); setPubMsg("Publicando…");
    const s = slug || `${id}-${Math.random().toString(36).slice(2, 8)}`;
    const feats = (f.feats || []).map((i) => m.feats[i]);
    const data = {
      autor: name.trim(), titulo: m.t, area: m.area, cliente: m.cli,
      problema: f.prob, quem: f.quem, solucao: feats, stack: f.stack || "",
      metrica: f.met, antes: f.antes, depois: f.depois, como: f.como,
      reviravolta: { titulo: m.twist.t, descricao: m.twist.d, resposta: f.twistResp },
      links: { repo: f.repo || "", demo: f.demo || "", link1: f.link1 || "", link2: f.link2 || "", rotulos: m.links || [] },
      selos: { checkpoints: m.checks.length, repo: Boolean(f.repoCheck?.ok), reviravolta: true },
    };
    const { error } = await publishShowcase(id, s, data);
    setBusy(false);
    if (error) { setPubMsg("Não foi possível publicar agora. Tente de novo."); return; }
    setFields({ slug: s, author: name.trim(), publishedAt: new Date().toISOString() });
    setPubMsg("Página publicada.");
  };

  // A cópia começa antes de abrir a aba, ainda com a página em foco; a aba abre no mesmo clique para não ser bloqueada.
  const shareLinkedIn = () => {
    const copying = navigator.clipboard?.writeText(postText);
    window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(publicUrl)}`, "_blank", "noopener");
    Promise.resolve(copying)
      .then(() => setCopied("Texto do post copiado. No LinkedIn, cole e publique."))
      .catch(() => setCopied("Não deu para copiar: selecione o texto acima e copie."));
    setField("sharedAt", new Date().toISOString());
  };

  const sendFb = async (r = rating) => {
    const { error } = await saveFeedback(id, r, comment);
    setFbMsg(error ? "Não deu para salvar agora." : "Obrigado! Sua resposta foi salva.");
  };

  return (
    <>
      <div className="box">
        <h3>Autoavaliação <span>Antes de ver a resposta modelo</span></h3>
        {RUBRIC.map((r) => (
          <div key={r.k} className="rub">
            <div><b>{r.t}</b><p className="saved">{r.d}</p></div>
            <div className="stars" role="group" aria-label={`${r.t}, nota de 1 a 5`}>
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} type="button" aria-pressed={rubric[r.k] === n} onClick={() => setField("rubric", { ...rubric, [r.k]: n })}>{n}</button>
              ))}
            </div>
          </div>
        ))}
      </div>

      {rated ? (
        <div className="box">
          <h3>Resposta modelo <span>Compare com o que você fez</span></h3>
          <div className="cmp">
            {[["Problema", f.prob, m.model.prob], ["Escopo", (f.feats || []).map((i) => m.feats[i]).join("; "), m.model.escopo], ["Métrica", f.met ? `${f.met}: ${f.antes} → ${f.depois}` : "", m.model.metrica], ["Reviravolta", f.twistResp, m.model.twist]].map(([t, mine, model]) => (
              <div key={t} className="cmprow">
                <b>{t}</b>
                <div><small>Você</small><p>{mine || "—"}</p></div>
                <div><small>Modelo</small><p>{model}</p></div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <p className="tip">A resposta modelo libera depois da autoavaliação nos quatro critérios.</p>
      )}

      {done && (
        <>
          <div className="box">
            <h3>Publicar o projeto <span>Uma página pública com problema, solução e links</span></h3>
            <label><span>Seu nome na página</span><input value={name} onChange={(e) => setName(e.target.value)} placeholder="Como você assina no LinkedIn" /></label>
            <div className="actions">
              <button className="btn gold" type="button" onClick={publish} disabled={busy}>{slug ? "Atualizar página pública" : "Publicar página do projeto"}</button>
              {slug && <a className="btn line" href={`/p/${slug}`} target="_blank" rel="noopener">Ver página</a>}
              <span className="saved" aria-live="polite">{pubMsg}</span>
            </div>
          </div>
          <div className="story">
            <h3 style={{ marginBottom: 12 }}>Post para o LinkedIn</h3>
            <textarea className="post" value={postText} onChange={(e) => { setPost(e.target.value); setField("post", e.target.value); }} aria-label="Texto do post, editável" />
            <div className="actions" style={{ marginTop: 14 }}>
              <button className="btn gold" type="button" onClick={shareLinkedIn} disabled={!slug}>Publicar no LinkedIn</button>
              {post && <button className="btn sm" type="button" onClick={() => { setPost(""); setField("post", ""); }}>Restaurar texto sugerido</button>}
              <span className="copied" aria-live="polite">{slug ? copied : "Publique a página primeiro: o post leva o link dela."}</span>
            </div>
            <p className="hint">O botão copia o texto e abre o LinkedIn com o link da página. No LinkedIn, cole o texto (Ctrl+V) e publique.</p>
          </div>
          <div className="box">
            <h3>Para o repositório e a entrevista</h3>
            <div className="tabs light" role="tablist">
              {[["readme", "README"], ["star", "Entrevista (STAR)"]].map(([k, n]) => (
                <button key={k} className="tab" role="tab" aria-selected={k === tab} type="button" onClick={() => { setTab(k); setCopied(""); }}>{n}</button>
              ))}
            </div>
            <pre className="txt">{T[tab]}</pre>
            <div className="actions"><button className="btn line sm" type="button" onClick={() => copy(T[tab], "Copiado.")}>Copiar</button></div>
            <h3 style={{ marginTop: 8 }}>Perguntas que vão te fazer</h3>
            <ol className="qs">{m.qs.map((q) => <li key={q}>{q}</li>)}</ol>
          </div>
        </>
      )}

      <div className="box">
        <h3>Essa missão te ajudou? <span>Sua nota melhora o Level Zero</span></h3>
        <div className="stars" role="group" aria-label="Nota de 1 a 5">
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button" aria-pressed={rating === n} onClick={() => { setRating(n); sendFb(n); }}>{n}</button>
          ))}
        </div>
        <label>O que faltou? <textarea value={comment} placeholder="Opcional" onChange={(e) => setComment(e.target.value)} onBlur={() => sendFb()} /></label>
        <p className="saved" aria-live="polite">{fbMsg}</p>
      </div>
    </>
  );
}
