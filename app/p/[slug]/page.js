import Link from "next/link";
import Logo from "@/components/Logo";

// Página pública de um projeto publicado. Renderizada no servidor para o LinkedIn ler o título e a descrição.
async function getShowcase(slug) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key || !/^[a-z0-9-]{3,80}$/.test(slug)) return null;
  try {
    const r = await fetch(`${url}/rest/v1/showcases?slug=eq.${encodeURIComponent(slug)}&select=slug,data,created_at,updated_at`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
      next: { revalidate: 60 },
    });
    if (!r.ok) return null;
    const rows = await r.json();
    return rows[0] || null;
  } catch {
    return null;
  }
}

const safe = (u) => (typeof u === "string" && /^https:\/\/\S+$/.test(u) ? u : "");

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const s = await getShowcase(slug);
  if (!s) return { title: "Projeto não encontrado · Level Zero" };
  const d = s.data;
  const title = `${d.titulo} · projeto de ${d.autor}`;
  const description = `Cenário simulado. ${d.problema || ""}`.slice(0, 200);
  return { title, description, openGraph: { title, description, type: "article", siteName: "Level Zero" } };
}

export default async function Showcase({ params }) {
  const { slug } = await params;
  const s = await getShowcase(slug);
  if (!s) {
    return (
      <div className="empty">
        <Logo size={48} />
        <h2>Projeto não encontrado</h2>
        <p>O link pode estar errado ou o projeto foi removido.</p>
        <Link className="btn gold" href="/">Conhecer o Level Zero</Link>
      </div>
    );
  }
  const d = s.data;
  const L = d.links || {};
  const links = [
    [safe(L.repo), "Repositório no GitHub"],
    [safe(L.demo), "Site publicado"],
    [safe(L.link1), L.rotulos?.[0] || "Documento"],
    [safe(L.link2), L.rotulos?.[1] || "Documento"],
  ].filter(([u]) => u);

  return (
    <article className="pub">
      <header className="hero2">
        <div className="meta" style={{ justifyContent: "flex-start", gap: 14, color: "#B5AFBF" }}>
          <span className="area">{d.area}</span><span>Projeto de {d.autor}</span>
        </div>
        <h1>{d.titulo}</h1>
        <p style={{ color: "#D9D4E0" }}>Cenário simulado · cliente fictício: {d.cliente}</p>
        <div className="badges">
          <span className="badge">✓ {d.selos?.checkpoints || 3} análises dos dados conferidas</span>
          {d.selos?.repo && <span className="badge">✓ Repositório verificado no GitHub</span>}
          <span className="badge">✓ Adaptou-se a uma mudança de requisito</span>
          {d.selos?.ia && <span className="badge">✓ Encontrou o erro numa análise feita por IA</span>}
          {d.selos?.dadosProprios && <span className="badge">✓ Dados próprios, diferentes dos de outras pessoas</span>}
        </div>
      </header>

      {d.metrica && (
        <section className="kv" aria-label="Impacto">
          <div><span>Métrica</span><b style={{ fontSize: 17 }}>{d.metrica}</b></div>
          <div><span>Antes</span><b>{d.antes}</b></div>
          <div><span>Depois (estimado)</span><b>{d.depois}</b></div>
        </section>
      )}

      <section className="box">
        <h2>O problema</h2>
        <p>{d.problema}</p>
        {d.quem && <p className="saved">Quem sofre: {d.quem}</p>}
      </section>

      <section className="box">
        <h2>O que foi construído</h2>
        <ul style={{ margin: 0, paddingLeft: 20, display: "grid", gap: 6 }}>
          {(d.solucao || []).map((x) => <li key={x}>{x}</li>)}
        </ul>
        {d.stack && <p className="saved">Tecnologias: {d.stack}</p>}
      </section>

      {d.revisaoIA?.explicacao && (
        <section className="box">
          <h2>Revisão de uma análise feita por IA</h2>
          <p className="saved">O cliente recebeu uma análise gerada por IA, com um erro escondido. A frase errada era:</p>
          <blockquote>“{d.revisaoIA.frase}”</blockquote>
          <p>{d.revisaoIA.explicacao}</p>
        </section>
      )}

      {d.reviravolta?.resposta && (
        <section className="box">
          <h2>Quando o cliente mudou de ideia</h2>
          <p className="saved">{d.reviravolta.descricao}</p>
          <p>{d.reviravolta.resposta}</p>
        </section>
      )}

      {d.como && (
        <section className="box">
          <h2>Como o impacto foi estimado</h2>
          <p>{d.como}</p>
        </section>
      )}

      {links.length > 0 && (
        <section className="box">
          <h2>Links</h2>
          <div className="actions">
            {links.map(([u, t]) => <a key={u} className="btn line" href={u} target="_blank" rel="noopener noreferrer nofollow">{t}</a>)}
          </div>
        </section>
      )}

      <p className="sample" style={{ textAlign: "center" }}>
        Projeto feito num cenário simulado do <Link href="/">Level Zero</Link>. Cliente e dados são fictícios; o problema, as decisões e o código são da pessoa.
      </p>
    </article>
  );
}
