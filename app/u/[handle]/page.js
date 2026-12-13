import Link from "next/link";
import Logo from "@/components/Logo";
import { buildFicha } from "@/lib/ficha";

// Ficha de nível pública. Renderizada no servidor a partir da função public_profile do banco.
async function getProfile(handle) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key || !/^[a-z0-9-]{3,30}$/.test(handle)) return null;
  try {
    const r = await fetch(`${url}/rest/v1/rpc/public_profile`, {
      method: "POST",
      headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ p_handle: handle }),
      next: { revalidate: 60 },
    });
    if (!r.ok) return null;
    const data = await r.json();
    return data && data.profile ? data : null;
  } catch {
    return null;
  }
}

const safe = (u) => (typeof u === "string" && /^https:\/\/\S+$/.test(u) ? u : "");
const fmt = (n, d = 1) => (n === null || n === undefined ? "–" : n.toLocaleString("pt-BR", { maximumFractionDigits: d, minimumFractionDigits: d }));
const HEAT = ["#F4F2EC", "#FFE7A3", "#FFD25C", "#C99400"];
const initials = (n) => String(n || "?").trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("");

export async function generateMetadata({ params }) {
  const { handle } = await params;
  const raw = await getProfile(handle);
  if (!raw) return { title: "Perfil não encontrado · Level Zero" };
  const f = buildFicha(raw);
  const name = raw.profile.name || handle;
  const description = `${f.hours}h de prática em projetos reais, ${f.completed} missões concluídas. ${raw.profile.headline || ""}`.slice(0, 200);
  return { title: `${name} · Level Zero`, description, openGraph: { title: `${name} no Level Zero`, description, type: "profile" } };
}

export default async function Ficha({ params }) {
  const { handle } = await params;
  const raw = await getProfile(handle);
  if (!raw) {
    return (
      <div className="empty">
        <Logo size={48} />
        <h2>Perfil não encontrado</h2>
        <p>O endereço pode estar errado, ou a pessoa ainda não deixou o Level dela público.</p>
        <Link className="btn gold" href="/">Conhecer o Level Zero</Link>
      </div>
    );
  }
  const p = raw.profile;
  const f = buildFicha(raw);
  const name = p.name || handle;
  const first = name.split(/\s+/)[0];
  const since = p.since ? new Date(p.since).toLocaleDateString("pt-BR", { month: "long", year: "numeric" }) : "";
  const areaText = Object.entries(f.areas).map(([a, n]) => `${n} ${a}`).join(" · ") || "nenhuma ainda";
  const pl = (n, one, many) => (n === 1 ? one : many);
  const stats = [
    [`${f.hours}h`, "de prática em projetos", `${f.verified} ${pl(f.verified, "missão concluída e verificada", "missões concluídas e verificadas")}`],
    [String(f.completed), pl(f.completed, "missão concluída", "missões concluídas"), areaText],
    [f.firstTryPct === null ? "–" : `${f.firstTryPct}%`, "de acerto de primeira", `${f.firstTries} ${pl(f.firstTries, "pergunta", "perguntas")} sobre os dados`],
    [String(f.repos), pl(f.repos, "repositório verificado", "repositórios verificados"), "públicos, com README, no GitHub"],
    [String(f.twists), pl(f.twists, "mudança de requisito", "mudanças de requisito"), "resolvidas no meio da missão"],
    [String(f.aiFound), pl(f.aiFound, "erro de IA encontrado", "erros de IA encontrados"), "em análises que pareciam certas"],
  ];
  const contact = safe(p.contact_url);

  return (
    <div className="ficha">
      <section className="fhero">
        {safe(raw.profile.avatar_url)
          ? <img className="avatar" src={safe(raw.profile.avatar_url)} alt={`Foto de ${name}`} />
          : <div className="avatar" aria-hidden="true">{initials(name)}</div>}
        <div className="fhero-txt">
          <div className="row">
            <span className="lvl">Nível {f.level}</span>
            <span className="saved">{since && `No Level Zero desde ${since}`}{f.activeDays ? ` · ${f.activeDays} dias ativos nas últimas 12 semanas` : ""}</span>
          </div>
          <h1>{name}</h1>
          {p.headline && <p className="lead">{p.headline}</p>}
          {p.seeking && <p className="seek"><b>Procura:</b> {p.seeking}</p>}
          <div className="xpline">
            <div className="bar"><i style={{ width: `${f.pct}%` }} /></div>
            <span>{f.xp.toLocaleString("pt-BR")} XP · faltam {f.toNext} para o nível {f.level + 1}</span>
          </div>
        </div>
        {contact && <a className="btn gold" href={contact} target="_blank" rel="noopener noreferrer nofollow">Falar com {first}</a>}
      </section>

      <section className="fstats" aria-label="Números verificados">
        {stats.map(([v, t, d]) => (
          <div key={t}><b>{v}</b><span className="t">{t}</span><span className="d">{d}</span></div>
        ))}
      </section>
      <p className="saved fnote">Horas de prática = soma do tempo estimado (o menor valor) das missões concluídas e verificadas. Não é cronômetro nem autodeclaração.</p>

      <section className="fcols">
        <div className="box">
          <div className="fhead"><h2>Competências com evidência</h2><span className="saved">Só aparece o que foi usado numa missão concluída</span></div>
          {f.skills.length ? (
            <ul className="skills">{f.skills.map((s) => <li key={s.t}><b>{s.t}</b><span>{s.ms.join(" · ")}</span></li>)}</ul>
          ) : <p className="saved">As competências aparecem quando a primeira missão for concluída e verificada.</p>}
        </div>
        <div className="fside">
          <div className="box">
            <h2>Constância</h2>
            <div className="heat" role="img" aria-label={`${f.activeDays} dias com atividade nas últimas 12 semanas`}>
              {f.heat.map((w, i) => <div key={i}>{w.map((c, j) => <i key={j} style={{ background: HEAT[c] }} />)}</div>)}
            </div>
            <p className="saved">Níveis concluídos por dia nas últimas 12 semanas. Mais escuro, mais níveis no dia.</p>
          </div>
          {f.evolution && (
            <div className="box">
              <h2>Evolução</h2>
              <table className="evo">
                <thead><tr><th></th><th>1ª missão</th><th>Última</th></tr></thead>
                <tbody>
                  <tr><td>Tentativas por pergunta</td><td className="n">{fmt(f.evolution.first.tries)}</td><td className="n hi">{fmt(f.evolution.last.tries)}</td></tr>
                  <tr><td>Nota na autoavaliação</td><td className="n">{fmt(f.evolution.first.rubric)}</td><td className="n hi">{fmt(f.evolution.last.rubric)}</td></tr>
                  <tr><td>Itens no escopo</td><td className="n">{fmt(f.evolution.first.feats, 0)}</td><td className="n hi">{fmt(f.evolution.last.feats, 0)}</td></tr>
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      {f.projects.length > 0 && (
        <section className="fproj">
          <div className="fhead"><h2>Projetos</h2><span className="saved">{f.completed} concluído{f.completed === 1 ? "" : "s"} · mostrando {f.projects.length}</span></div>
          <div className="grid">
            {f.projects.map((s) => (
              <Link key={s.slug} className="card" href={`/p/${s.slug}`}>
                <span className="area">{s.data.area}</span>
                <h3>{s.data.titulo}</h3>
                <p>{s.data.problema}</p>
                {s.data.metrica && <div className="imp"><span>{s.data.metrica} · estimado</span><b>{s.data.antes} → {s.data.depois}</b></div>}
                <div className="badges">
                  <span className="badge">✓ {s.data.selos?.checkpoints || 3}/{s.data.selos?.checkpoints || 3} análises</span>
                  {s.verifiedRepo && <span className="badge">✓ Repositório</span>}
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {f.twistItems.length > 0 && (
        <section className="fchange">
          <h2>Como {first} lida com mudança</h2>
          <p>Respostas quando o cliente mudou um requisito no meio da missão.</p>
          <div className="two">
            {f.twistItems.map((t) => (
              <blockquote key={t.mission}><span>{t.mission} · {t.twist}</span><p>“{t.resp}”</p></blockquote>
            ))}
          </div>
        </section>
      )}

      <footer className="ffoot">
        <span>Números, competências e projetos vêm do que {first} fez no Level Zero, em cenários simulados. Só a apresentação é escrita pela pessoa.</span>
        <Link href="/">Conhecer o Level Zero</Link>
      </footer>
    </div>
  );
}
