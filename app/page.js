"use client";
import Link from "next/link";
import Landing from "@/components/Landing";
import { useApp } from "@/components/AppProvider";
import { LEVELS, MISSIONS } from "@/lib/missions";

// Visitante vê a landing; quem está logado vê de onde parou.
export default function Home() {
  const { session, ready, configured } = useApp();
  if (configured && !ready) return <p className="loading">Carregando…</p>;
  return session ? <Dashboard /> : <Landing />;
}

function Dashboard() {
  const { profile, progress, xp, loaded, session } = useApp();
  if (!loaded) return <p className="loading">Carregando seu progresso…</p>;

  const first = (profile?.name || session.user.email.split("@")[0]).split(/\s+/)[0];
  const level = Math.floor(xp / 1000);
  const toNext = 1000 - (xp % 1000);
  const entries = Object.entries(progress).filter(([id]) => MISSIONS.some((m) => m.id === id));
  const ongoing = entries.filter(([, p]) => !p.done.every(Boolean));
  const done = entries.filter(([, p]) => p.done.every(Boolean));
  const current = ongoing[0];
  const started = new Set(entries.map(([id]) => id));
  const doneAreas = new Set(done.map(([id]) => MISSIONS.find((m) => m.id === id).area));
  const suggestions = [...MISSIONS].filter((m) => !started.has(m.id))
    .sort((a, b) => Number(doneAreas.has(a.area)) - Number(doneAreas.has(b.area))).slice(0, 3);

  return (
    <div className="dash">
      <section className="dash-head">
        <div>
          <h1>Olá, {first}.</h1>
          <p className="saved">Nível {level} · {xp.toLocaleString("pt-BR")} XP · faltam {toNext} para o nível {level + 1}</p>
        </div>
        <div className="dash-bar" aria-hidden="true"><i style={{ width: `${(xp % 1000) / 10}%` }} /></div>
      </section>

      {current ? (() => {
        const [id, p] = current;
        const m = MISSIONS.find((x) => x.id === id);
        const next = p.done.findIndex((d) => !d);
        return (
          <section className="dash-continue">
            <p className="eyebrow">Continue de onde parou</p>
            <h2>{m.t}</h2>
            <p>Próximo: <b>Nível {next} · {LEVELS[next].t}</b> · cerca de {m.time[next]}</p>
            <div className="pips" aria-label={`${p.done.filter(Boolean).length} de 4 níveis`}>{p.done.map((d, i) => <i key={i} className={d ? "on" : ""} />)}</div>
            <Link className="btn" href={`/missoes/${id}`}>Continuar missão</Link>
          </section>
        );
      })() : (
        <section className="dash-continue">
          <p className="eyebrow">{done.length ? "Nenhuma missão em andamento" : "Sua primeira missão"}</p>
          <h2>{done.length ? "Pronto para o próximo problema?" : "Escolha um problema para resolver."}</h2>
          <p>Cada missão traz um cliente, um kit de dados e quatro níveis até o projeto publicado.</p>
          <Link className="btn" href="/missoes">Ver missões</Link>
        </section>
      )}

      {suggestions.length > 0 && (
        <section className="dash-sec">
          <div className="fhead"><h2>Sugestões para você</h2><Link href="/missoes">Ver todas</Link></div>
          <div className="grid">
            {suggestions.map((m) => (
              <Link key={m.id} className="card" href={`/missoes/${m.id}`}>
                <div className="meta"><span className="area">{m.area}</span><span>{m.h}</span></div>
                <h3>{m.t}</h3>
                <p>{m.cli}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="dash-sec dash-level">
        <div>
          <h2>Meu Level</h2>
          <p className="saved">{done.length} {done.length === 1 ? "missão concluída" : "missões concluídas"}. {profile?.is_public ? "Seu perfil está público." : "Seu perfil ainda está privado."}</p>
        </div>
        <Link className="btn line" href="/perfil">Abrir Meu Level</Link>
      </section>
    </div>
  );
}
