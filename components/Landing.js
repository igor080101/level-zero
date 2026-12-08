import Link from "next/link";
import Logo from "./Logo";

// Landing para visitantes. Fala do resultado para a pessoa, não do funcionamento interno,
// e não cita quantidades nem categorias de missões: o catálogo pode mudar sem mexer aqui.
const contactEmail = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "";
const LINKEDIN = "https://www.linkedin.com/in/igor-oliveira-brito1/";

const PILLARS = [
  { t: "Problemas de negócio, não tutoriais", d: "Cenários simulados a partir de dores que empresas de verdade têm, com cliente, dados e restrições. O mesmo ponto de partida de um time de verdade." },
  { t: "Seu raciocínio à mostra", d: "Como você entendeu o problema, o que decidiu construir, o que deixou de fora e como mediria o resultado. É isso que a entrevista quer ouvir." },
  { t: "Uma história para contar", d: "Cada projeto sai com o problema, a decisão e o impacto organizados, prontos para o currículo, o LinkedIn e a entrevista." },
];

export default function Landing() {
  return (
    <div className="landing">
      <section className="lband lhero">
        <div className="lwrap lhero-grid">
          <div className="lhero-txt">
            <h1>Experiência prática para quem está começando em tecnologia.</h1>
            <p>Resolva problemas de negócio em cenários realistas, construa projetos que se explicam sozinhos e chegue à entrevista mostrando como você pensa.</p>
            <div className="cta">
              <Link className="btn gold" href="/entrar">Começar agora</Link>
              <a className="btn line" href="#por-que">Saiba mais</a>
            </div>
          </div>

          <div className="lshot" aria-label="Tela do Level Zero">
            <div className="lshot-bar"><Logo size={18} color="#F4F2EC" /><span>Estoque que avisa antes de acabar</span><span className="xpmini"><i /></span></div>
            <div className="lshot-body">
              <div className="lshot-mail"><b>Lúcia, dona da cantina</b><p>Duas ou três vezes por semana descubro, na hora de cozinhar, que acabou um ingrediente…</p></div>
              <div className="lshot-check done"><span>Consumo médio diário de tomate</span><b>✓ Correto</b></div>
              <div className="lshot-check done"><span>Qual ingrediente acaba primeiro?</span><b>✓ Correto</b></div>
              <div className="lshot-check"><span>Em quantos dias ele acaba?</span><em>Conferir</em></div>
            </div>
            <p className="lshot-cap">Exemplo ilustrativo</p>
          </div>
        </div>
      </section>

      <section className="lband lsoft" id="por-que">
        <div className="lwrap">
          <h2>O mercado não quer saber o que você estudou. Quer saber o que você resolveu.</h2>
          <div className="lpillars">
            {PILLARS.map((p) => (
              <div key={p.t}><h3>{p.t}</h3><p>{p.d}</p></div>
            ))}
          </div>
        </div>
      </section>

      <section className="lband ldark">
        <div className="lwrap lgive">
          <div>
            <h2>Um portfólio que mostra como você pensa</h2>
            <p className="llead">Cada projeto mostra o problema, as decisões e o impacto esperado, deixando claro que o cenário é simulado. O que você entrega é conferido, e os números do perfil vêm do seu trabalho.</p>
            <ul className="lchecks">
              <li>Uma página pública para cada projeto</li>
              <li>Um perfil com o que você já provou</li>
              <li>A história de cada projeto pronta para compartilhar</li>
            </ul>
          </div>
          <div className="lprofile" aria-label="Exemplo de perfil">
            <div className="row"><span className="lvl">Nível 3</span><span className="lmut">Perfil de exemplo</span></div>
            <b className="lname">Ana Souza</b>
            <div className="lstats">
              <div><b>42h</b><span>de prática</span></div>
              <div><b>83%</b><span>acerto de primeira</span></div>
              <div><b>4</b><span>repositórios verificados</span></div>
            </div>
            <div className="lproj"><span>Estoque que avisa antes de acabar</span><b>Compras de emergência: 3 → 1 (estimado)</b></div>
          </div>
        </div>
      </section>

      <section className="lband">
        <div className="lwrap lstory">
          <img src="/igor.jpg" alt="Igor Brito, criador do Level Zero, sorrindo, de óculos e camisa polo, em preto e branco" width="240" height="428" />
          <div>
            <p className="eyebrow-l">Por que o Level Zero existe</p>
            <h2>Eu só consegui o primeiro emprego em produto no penúltimo mês da faculdade.</h2>
            <p>E não foi pelo diploma: foi por um trabalho voluntário de produto, que me deu um problema real para contar na entrevista. Hoje, com mais de 5 anos em produto digital, estou do outro lado da mesa e vejo a mesma coisa: quem mostra o problema que resolveu sai na frente.</p>
            <p>O Level Zero existe para que isso não dependa de sorte.</p>
            <p className="lsign">Igor Brito</p>
            <a className="btn line sm lin" href={LINKEDIN} target="_blank" rel="noopener noreferrer">Ver perfil no LinkedIn</a>
          </div>
        </div>
      </section>

      {contactEmail && (
        <section className="lband lsoft">
          <div className="lwrap lcompany">
            <div>
              <h2>Para empresas</h2>
              <p className="llead">Tem um problema real que poderia virar um desafio? Conheça quem resolveu melhor.</p>
            </div>
            <a className="btn line" href={`mailto:${contactEmail}?subject=Level%20Zero%20para%20empresas`}>Falar com a gente</a>
          </div>
        </section>
      )}

      <section className="lband lgold">
        <div className="lwrap lfinal">
          <h2>Seu próximo projeto começa com um problema.</h2>
          <Link className="btn" href="/entrar">Começar agora</Link>
        </div>
      </section>

      <footer className="lfoot">
        <div className="lwrap lfoot-in">
          <span className="logo-l"><Logo size={22} /><b>levelzero</b></span>
          <nav aria-label="Rodapé"><Link href="/entrar">Entrar</Link><a href="#por-que">Sobre</a></nav>
          <span>© {new Date().getFullYear()} Level Zero</span>
        </div>
      </footer>
    </div>
  );
}
