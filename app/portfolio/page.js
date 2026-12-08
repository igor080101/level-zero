"use client";
import Link from "next/link";
import Guard from "@/components/Guard";
import Logo from "@/components/Logo";
import { useApp } from "@/components/AppProvider";
import { MISSIONS } from "@/lib/missions";

export default function Portfolio() {
  return <Guard><List /></Guard>;
}

function List() {
  const { progress } = useApp();
  const ids = Object.keys(progress).filter((k) => progress[k].done.every(Boolean));
  if (!ids.length) {
    return (
      <>
        <h1>Meu portfólio</h1>
        <div className="empty" style={{ marginTop: 22 }}>
          <Logo size={48} />
          <p>Nenhuma missão concluída ainda. Seu portfólio começa do zero, e tudo bem.</p>
          <Link className="btn gold" href="/missoes">Escolher uma missão</Link>
        </div>
      </>
    );
  }
  return (
    <>
      <h1>Meu portfólio</h1>
      <p style={{ margin: "10px 0 0" }}><Link href="/perfil">Configurar minha ficha de nível pública →</Link></p>
      <p style={{ color: "var(--mut)", margin: "10px 0 22px" }}>{ids.length} projeto{ids.length > 1 ? "s" : ""} contado{ids.length > 1 ? "s" : ""} como problema, solução e impacto.</p>
      <div style={{ display: "grid", gap: 18 }}>
        {ids.map((id) => {
          const m = MISSIONS.find((x) => x.id === id);
          if (!m) return null;
          const f = progress[id].fields;
          return (
            <article key={id} className="box">
              <div className="meta" style={{ justifyContent: "flex-start", gap: 14 }}>
                <span className="area">{m.area}</span><span>{f.met}: {f.antes} → {f.depois}</span>
              </div>
              <h2>{m.t}</h2>
              <p style={{ color: "var(--mut)" }}>{f.prob}</p>
              <div className="actions">{f.slug && <a className="btn gold" href={`/p/${f.slug}`} target="_blank" rel="noopener">Página pública</a>}<Link className="btn line" href={`/missoes/${id}`}>{f.slug ? "Abrir missão" : "Publicar projeto"}</Link></div>
            </article>
          );
        })}
      </div>
    </>
  );
}
