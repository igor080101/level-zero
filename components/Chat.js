"use client";
import { useEffect, useRef, useState } from "react";
import KitLinks from "@/components/KitLinks";

const FRESH_MS = 15000; // mensagens mais novas que isso chegam com "digitando…"

export function when(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const now = new Date();
  const hm = d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  const day = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((day(now) - day(d)) / 86400000);
  if (diff === 0) return `hoje, ${hm}`;
  if (diff === 1) return `ontem, ${hm}`;
  return `${d.toLocaleDateString("pt-BR", { day: "numeric", month: "short" })}, ${hm}`;
}

// Histórico da missão. O que já existia aparece de uma vez; o que é novo chega uma mensagem
// por vez, com "digitando…" antes das mensagens do cliente.
export default function Chat({ entries, client, m, v, f, onBusy, footer }) {
  const [shown, setShown] = useState(() => new Set(entries.filter((x) => Date.now() - new Date(x.at).getTime() > FRESH_MS).map((x) => x.id)));
  const [typing, setTyping] = useState(false);
  const timer = useRef(null);
  const end = useRef(null);
  const pending = entries.filter((x) => !shown.has(x.id));

  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => { onBusy?.(pending.length > 0); }, [pending.length, onBusy]);

  // Uma mensagem por vez. O timer fica num ref para não ser cancelado quando "typing" muda.
  useEffect(() => {
    if (!pending.length || typing) return;
    const next = pending[0];
    if (next.from !== "client") {
      timer.current = setTimeout(() => setShown((s) => new Set(s).add(next.id)), next.from === "me" ? 0 : 250);
      return;
    }
    setTyping(true);
    timer.current = setTimeout(() => {
      setShown((s) => new Set(s).add(next.id));
      setTyping(false);
    }, 900 + Math.min(1300, String(next.t || "").length * 10));
  }, [pending.length, typing]); // eslint-disable-line react-hooks/exhaustive-deps

  // Rola só a conversa (não a página) até a última mensagem, também quando a caixa de resposta muda de tamanho.
  useEffect(() => {
    const box = end.current?.parentElement;
    if (box) box.scrollTo({ top: box.scrollHeight, behavior: "smooth" });
  }, [shown.size, typing, footer]);
  useEffect(() => {
    const box = end.current?.parentElement;
    if (!box || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => box.scrollTo({ top: box.scrollHeight }));
    ro.observe(box);
    return () => ro.disconnect();
  }, []);

  const visible = entries.filter((x) => shown.has(x.id));
  return (
    <div className="chat-body" aria-live="polite">
      {visible.map((x) => <Entry key={x.id} x={x} m={m} v={v} f={f} />)}
      {typing && <div className="bub client typing" aria-label={`${client} está digitando`}><i /><i /><i /></div>}
      {!pending.length && footer}
      <span ref={end} />
    </div>
  );
}

function Entry({ x, m, v, f }) {
  if (x.kind === "divider") return <div className="divider"><span>{x.t}</span></div>;
  if (x.kind === "files") {
    return <KitLinks m={m} v={v} />;
  }
  if (x.kind === "ai") {
    return (
      <div className="bub client ai-card">
        <span className="tag">Análise feita por IA</span>
        <ol>{v.ai.claims.map((c) => <li key={c}>{c}</li>)}</ol>
        <small>{when(x.at)}</small>
      </div>
    );
  }
  if (x.kind === "model") {
    const rows = [
      ["Problema", f.prob, v.model.prob],
      ...(f.aiWhy ? [["Erro da IA", f.aiWhy, v.ai.why]] : []),
      ["Escopo", (f.feats || []).map((i) => m.feats[i]).join("; "), v.model.escopo],
      ["Métrica", f.met ? `${f.met}: ${f.antes} → ${f.depois}` : "", v.model.metrica],
      ["Mudança de requisito", f.twistResp, v.model.twist],
    ];
    return (
      <div className="bub sys card">
        <b>Resposta modelo</b>
        <p className="saved">Compare com o que você fez. Não existe uma única resposta certa.</p>
        {rows.map(([t, mine, model]) => (
          <div key={t} className="cmprow"><b>{t}</b><div><small>Você</small><p>{mine || "—"}</p></div><div><small>Modelo</small><p>{model}</p></div></div>
        ))}
      </div>
    );
  }
  return (
    <div className={`bub ${x.from} ${x.kind === "twist" ? "twist-msg" : ""}`}>
      {x.kind === "twist" && <span className="tag">Mudança de requisito</span>}
      <p>{x.t}</p>
      {x.from !== "sys" && <small>{when(x.at)}</small>}
    </div>
  );
}
