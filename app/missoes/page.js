"use client";
import Link from "next/link";
import { useState } from "react";
import Guard from "@/components/Guard";
import { useApp } from "@/components/AppProvider";
import { AREAS, LEVELS, MISSIONS } from "@/lib/missions";

export default function Missoes() {
  return <Guard><Catalog /></Guard>;
}

function Catalog() {
  const { progress } = useApp();
  const [area, setArea] = useState("Todas");
  const list = MISSIONS.filter((m) => area === "Todas" || m.area === area);
  return (
    <>
      <section className="intro">
        <div>
          <h1>Escolha um problema para resolver</h1>
          <p>Cada missão traz um cliente, um kit de dados e um problema de verdade. Você analisa, constrói, se adapta quando o cliente muda de ideia e publica o projeto no LinkedIn.</p>
        </div>
        <div className="how">{LEVELS.map((l, i) => <div key={i}><strong>Nível {i}</strong>{l.t}</div>)}</div>
      </section>
      <div className="filters" role="group" aria-label="Filtrar por área">
        {AREAS.map((a) => <button key={a} className="chip" type="button" aria-pressed={a === area} onClick={() => setArea(a)}>{a}</button>)}
      </div>
      <div className="grid">
        {list.map((m) => {
          const p = progress[m.id];
          const n = p ? p.done.filter(Boolean).length : 0;
          return (
            <Link key={m.id} className="card" href={`/missoes/${m.id}`}>
              <div className="meta"><span className="area">{m.area}</span><span>{m.h} · kit com {m.kit.length} arquivo{m.kit.length > 1 ? "s" : ""}</span></div>
              <h3>{m.t}</h3>
              <p>{m.email.corpo.length > 150 ? m.email.corpo.slice(0, 150).replace(/\s+\S*$/, "") + "…" : m.email.corpo}</p>
              <div className="pips" aria-label={`${n} de 4 níveis`}>
                {[0, 1, 2, 3].map((i) => <i key={i} className={p?.done[i] ? "on" : ""} />)}
                <span>{n === 4 ? "Concluída" : n ? "Em andamento" : "Começar"}</span>
              </div>
            </Link>
          );
        })}
      </div>
      <p className="sample">Clientes e dados das missões são fictícios, criados para o exercício.</p>
    </>
  );
}
