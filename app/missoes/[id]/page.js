"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Guard from "@/components/Guard";
import Logo from "@/components/Logo";
import { useApp } from "@/components/AppProvider";
import { supabase } from "@/lib/supabase";
import { LEVELS, MISSIONS, TECH, XP_PER_LEVEL, checkLevel, stories } from "@/lib/missions";

export default function MissionPage() {
  return <Guard><Mission /></Guard>;
}

function Mission() {
  const { id } = useParams();
  const router = useRouter();
  const m = MISSIONS.find((x) => x.id === id);
  const { progress, update, saveState, empty } = useApp();
  const p = progress[id] || empty();
  const f = p.fields;
  const unlocked = (i) => i === 0 || p.done[i - 1];
  const L = unlocked(p.cur) ? p.cur : 0;
  const done = p.done.every(Boolean);
  const [warn, setWarn] = useState("");

  if (!m) return <div className="empty"><p>Missão não encontrada.</p><Link className="btn gold" href="/missoes">Ver missões</Link></div>;

  const setField = (k, v) => update(id, (s) => { s.fields[k] = v; return s; });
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
    if (L === 3 && done) { router.push("/portfolio"); return; }
    update(id, (s) => { s.done[L] = true; if (L < 3) s.cur = L + 1; return s; }, true);
    setWarn("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const liveWarn = L === 0 && TECH.test(f.prob || "") ? "Sua frase cita tecnologia. Tente descrever só a dor do cliente." :
    L === 1 && (f.feats || []).length > 3 ? "Mais de 3 itens: tem certeza que tudo isso é essencial?" : "";

  return (
    <div className="ws">
      <aside>
        <Link className="back" href="/missoes">← Todas as missões</Link>
        <div className="rail">
          {LEVELS.map((l, i) => (
            <button key={i} type="button" className={`step ${p.done[i] ? "done" : ""}`} disabled={!unlocked(i)} aria-current={i === L ? "step" : undefined} onClick={() => go(i)}>
              <span className="n">{p.done[i] ? "✓" : i}</span>
              <span className="t">{l.t}<small>{l.s}</small></span>
            </button>
          ))}
        </div>
      </aside>
      <section className="panel">
        <div className="head">
          <div className="meta"><span className="area">{m.area}</span><span>~{m.h}</span><span>Nível {L} de 3</span>
            <span className="saved" aria-live="polite">{saveState === "saving" ? "Salvando…" : saveState === "saved" ? "Salvo" : saveState === "error" ? "Erro ao salvar, tente de novo" : ""}</span>
          </div>
          <h1>{m.t}</h1>
        </div>
        {done && L === 3 && (
          <div className="win"><Logo size={56} color="#16141A" /><h2>Missão concluída. +1000 XP</h2><p>Copie a história, publique e coloque no currículo.</p></div>
        )}
        {L === 0 && <Level0 m={m} f={f} setField={setField} />}
        {L === 1 && <Level1 m={m} f={f} setField={setField} toggle={toggle} />}
        {L === 2 && <Level2 m={m} f={f} setField={setField} />}
        {L === 3 && <Level3 m={m} f={f} id={id} />}
        <p className="warn" role="alert">{warn || liveWarn}</p>
        <div className="actions">
          {L > 0 && <button className="btn line" type="button" onClick={() => go(L - 1)}>Voltar</button>}
          <button className="btn gold" type="button" onClick={next}>
            {L === 3 ? (done ? "Ver no portfólio" : "Concluir missão") : `Concluir nível ${L} · +${XP_PER_LEVEL} XP`}
          </button>
        </div>
      </section>
    </div>
  );
}

const Field = ({ k, f, setField, label, hint, area, ph }) => (
  <label>
    <span>{label} {hint && <small>{hint}</small>}</span>
    {area
      ? <textarea value={f[k] || ""} placeholder={ph} onChange={(e) => setField(k, e.target.value)} />
      : <input value={f[k] || ""} placeholder={ph} onChange={(e) => setField(k, e.target.value)} />}
  </label>
);

function Level0({ m, f, setField }) {
  return (
    <>
      <div className="brief">
        <h3>Briefing do cliente</h3>
        <dl>
          <dt>Cliente</dt><dd>{m.cli}</dd>
          <dt>Contexto</dt><dd>{m.ctx}</dd>
          <dt>A dor</dt><dd>{m.dor}</dd>
          <dt>Dados</dt><dd>{m.dados}</dd>
          <dt>Restrições</dt><dd>{m.rest}</dd>
        </dl>
      </div>
      <div className="box">
        <h3>Escreva o problema em uma frase</h3>
        <Field k="prob" f={f} setField={setField} label="Qual é o problema?" hint="Fale da dor, não da tecnologia" area ph="Ex.: o cliente perde X porque Y, e isso custa Z." />
        <Field k="quem" f={f} setField={setField} label="Quem sofre com isso?" ph="Ex.: a dona, que faz as compras" />
        <p className="tip"><b>Dica de entrevistador:</b> se a sua frase tem nome de linguagem ou ferramenta, ela descreve a solução, não o problema.</p>
      </div>
    </>
  );
}

function Level1({ m, f, setField, toggle }) {
  return (
    <>
      <div className="box">
        <h3>O que entra no MVP? <span>Escolha só o essencial</span></h3>
        <div className="opts">
          {m.feats.map((x, i) => (
            <label key={i} className="opt"><input type="checkbox" checked={(f.feats || []).includes(i)} onChange={() => toggle("feats", i)} />{x}</label>
          ))}
        </div>
        <p className="tip"><b>Regra do jogo:</b> o MVP é o menor produto que resolve a dor. Mais de 3 itens geralmente é escopo demais para um primeiro projeto.</p>
      </div>
      <div className="box">
        <h3>Critérios de aceite <span>Marque quando funcionar</span></h3>
        <div className="opts">
          {m.crit.map((x, i) => (
            <label key={i} className="opt"><input type="checkbox" checked={(f.crit || []).includes(i)} onChange={() => toggle("crit", i)} />{x}</label>
          ))}
        </div>
        <div className="two">
          <Field k="stack" f={f} setField={setField} label="Tecnologias" ph="Ex.: Python, SQL e Streamlit" />
          <Field k="repo" f={f} setField={setField} label="Link do repositório" hint="opcional" ph="https://github.com/..." />
        </div>
      </div>
    </>
  );
}

function Level2({ m, f, setField }) {
  return (
    <div className="box">
      <h3>Qual número prova que funcionou?</h3>
      <div className="opts">
        {m.mets.map((x) => (
          <label key={x} className="opt"><input type="radio" name="met" checked={f.met === x} onChange={() => setField("met", x)} />{x}</label>
        ))}
      </div>
      <div className="two">
        <Field k="antes" f={f} setField={setField} label="Antes" ph="Ex.: 3 por semana" />
        <Field k="depois" f={f} setField={setField} label="Depois" hint="ou o esperado" ph="Ex.: 1 por semana" />
      </div>
      <Field k="como" f={f} setField={setField} label="Como você mediu ou mediria?" area ph="Ex.: simulei 4 semanas com os dados de vendas e contei quantas vezes o estoque zerou." />
      <p className="tip"><b>Sem cliente real?</b> Tudo bem. Use os dados de exemplo da missão e deixe claro que é uma simulação. Recrutador valoriza quem pensa em medir.</p>
    </div>
  );
}

function Level3({ m, f, id }) {
  const { saveFeedback, session } = useApp();
  const T = useMemo(() => stories(m, f), [m, f]);
  const [tab, setTab] = useState("readme");
  const [copied, setCopied] = useState("");
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [fbMsg, setFbMsg] = useState("");

  useEffect(() => {
    supabase.from("feedback").select("rating,comment").eq("user_id", session.user.id).eq("mission_id", id).maybeSingle()
      .then(({ data }) => { if (data) { setRating(data.rating || 0); setComment(data.comment || ""); } });
  }, [id, session]);

  const copy = async () => {
    try { await navigator.clipboard.writeText(T[tab]); setCopied("Copiado."); }
    catch { setCopied("Selecione o texto e copie."); }
  };
  const sendFb = async (r = rating) => {
    const { error } = await saveFeedback(id, r, comment);
    setFbMsg(error ? "Não deu para salvar agora." : "Obrigado! Sua resposta foi salva.");
  };

  return (
    <>
      <div className="story">
        <div className="tabs" role="tablist">
          {[["readme", "README"], ["linkedin", "LinkedIn"], ["star", "Entrevista (STAR)"]].map(([k, n]) => (
            <button key={k} className="tab" role="tab" aria-selected={k === tab} type="button" onClick={() => { setTab(k); setCopied(""); }}>{n}</button>
          ))}
        </div>
        <div className="txt" role="tabpanel">{T[tab]}</div>
        <div className="actions" style={{ marginTop: 16 }}>
          <button className="btn gold" type="button" onClick={copy}>Copiar texto</button>
          <span className="copied" aria-live="polite">{copied}</span>
        </div>
      </div>
      <div className="box">
        <h3>Perguntas que vão te fazer sobre esse projeto</h3>
        <ol className="qs">{m.qs.map((q) => <li key={q}>{q}</li>)}</ol>
      </div>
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
