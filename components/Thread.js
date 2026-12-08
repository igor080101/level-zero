"use client";
import { useEffect, useRef, useState } from "react";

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

// Conversa com o cliente. O histórico aparece de uma vez; mensagens novas chegam uma a uma,
// depois de "digitando…", para a missão parecer viva.
export default function Thread({ client, messages, id }) {
  const [shown, setShown] = useState(() => new Set(messages.filter((x) => Date.now() - new Date(x.at).getTime() > FRESH_MS).map((x) => x.id)));
  const [typing, setTyping] = useState(false);
  const end = useRef(null);
  const pending = messages.filter((x) => !shown.has(x.id));

  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  // Uma mensagem por vez. O timer fica num ref para não ser cancelado quando "typing" muda.
  useEffect(() => {
    if (!pending.length || typing) return;
    const nextMsg = pending[0];
    if (nextMsg.from === "me") { setShown((s) => new Set(s).add(nextMsg.id)); return; }
    setTyping(true);
    timer.current = setTimeout(() => {
      setShown((s) => new Set(s).add(nextMsg.id));
      setTyping(false);
    }, 1100 + Math.min(1400, nextMsg.text.length * 12));
  }, [pending.length, typing]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { end.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }); }, [shown.size, typing]);

  const visible = messages.filter((x) => shown.has(x.id));
  return (
    <section className="thread" id={id} aria-label={`Conversa com ${client}`}>
      <header className="thread-head">
        <span className="av" aria-hidden="true">{client.replace(/^(Dra?\.|Seu|Dona)\s+/i, "")[0]}</span>
        <div><b>{client}</b><small>{typing ? "digitando…" : "cliente"}</small></div>
      </header>
      <div className="thread-body" aria-live="polite">
        {visible.map((x) => (
          <div key={x.id} className={`msg ${x.from} ${x.twist ? "twist-msg" : ""}`}>
            {x.twist && <span className="tag">Mudança de requisito</span>}
            <p>{x.text}</p>
            <small>{when(x.at)}</small>
          </div>
        ))}
        {typing && <div className="msg client typing" aria-label={`${client} está digitando`}><i /><i /><i /></div>}
        <span ref={end} />
      </div>
    </section>
  );
}
