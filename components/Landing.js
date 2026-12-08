import Link from "next/link";
import Logo from "./Logo";
import { MISSIONS } from "@/lib/missions";

const AREAS = ["Dados", "Front-end", "Back-end", "Produto"];
const contactEmail = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "";

const STEPS = [
  { t: "Recebe o problema", d: "Um e-mail do cliente e um kit com os dados de verdade para baixar.", v: "kit" },
  { t: "Prova que entendeu", d: "Três perguntas que só saem analisando os dados. O app confere.", v: "check" },
  { t: "Constrói e entrega", d: "Repositório no GitHub verificado pelo app, ou documentos em Produto.", v: "repo" },
  { t: "Se adapta", d: "No meio do caminho o cliente muda um requisito, como no trabalho real.", v: "twist" },
  { t: "Publica", d: "Página pública do projeto e post pronto para o LinkedIn.", v: "pub" },
];

const FAQ = [
  ["É grátis?", "Sim. Nesta fase de testes, todas as missões são gratuitas."],
  ["Preciso saber programar?", "Para as missões de Dados, Front-end e Back-end, o básico da área ajuda. As de Produto pedem análise e escrita, não código."],
  ["Os clientes são reais?", "Os clientes e os dados são fictícios, criados para cada missão. Os problemas são os mesmos que empresas de verdade têm, e os números dos dados são coerentes entre si."],
  ["Quanto tempo leva uma missão?", "De 4 a 14 horas, conforme a área. Cada nível mostra quanto tempo costuma levar, e o progresso fica salvo."],
  ["Como vocês sabem que eu fiz mesmo?", "As perguntas do primeiro nível só se respondem com os dados do kit, e o repositório é conferido no GitHub: público, com README e com commits feitos durante a missão."],
  ["O que aparece para o recrutador?", "Uma página por projeto e o seu perfil no Meu Level, com horas de prática, competências e projetos. Os números saem das missões; você só escreve a sua apresentação."],
];

function StepVisual({ v }) {
  if (v === "kit") return <div className="lv-mini"><span className="file">⬇ vendas.csv</span><span className="file">⬇ estoque_atual.csv</span></div>;
  if (v === "check") return <div className="lv-mini"><span className="q">Qual ingrediente acaba primeiro?</span><span className="okline">✓ Correto</span></div>;
  if (v === "repo") return <div className="lv-mini"><span className="q">github.com/ana/estoque</span><span className="okline">✓ Repositório verificado</span></div>;
  if (v === "twist") return <div className="lv-mini gold"><span className="q">“O fornecedor agora só entrega às segundas e quartas.”</span></div>;
  return <div className="lv-mini"><span className="q">Compras de emergência</span><b className="big">3 → 1</b></div>;
}

export default function Landing() {
  const byArea = AREAS.map((a) => ({ a, ms: MISSIONS.filter((m) => m.area === a) }));
  return (
    <div className="landing">
      {/* Abertura */}
      <section className="lband lhero">
        <div className="lwrap lhero-grid">
          <div className="lhero-txt">
            <h1>Ninguém contrata a sua Pokédex. Contratam o problema que você resolveu.</h1>
            <p>Missões com um cliente, dados de verdade e um problema de negócio. Você analisa, constrói, se adapta quando o cliente muda de ideia e sai com o projeto publicado e a história pronta para a entrevista.</p>
            <div className="cta">
              <Link className="btn gold" href="/entrar">Começar do nível zero</Link>
              <a className="btn line" href="#como-funciona">Ver como funciona</a>
            </div>
            <p className="lsmall">Grátis nesta fase de testes · 12 missões em Dados, Front-end, Back-end e Produto</p>
          </div>

          <div className="lshot" aria-label="Tela de uma missão no Level Zero">
            <div className="lshot-bar"><Logo size={18} color="#F4F2EC" /><span>Estoque que avisa antes de acabar</span><span className="xpmini"><i /></span></div>
            <div className="lshot-body">
              <div className="lshot-mail"><b>Lúcia, dona da cantina</b><p>Duas ou três vezes por semana descubro, na hora de cozinhar, que acabou um ingrediente…</p></div>
              <div className="lshot-check done"><span>1. Consumo médio diário de tomate</span><b>✓ Correto</b></div>
              <div className="lshot-check done"><span>2. Qual ingrediente acaba primeiro?</span><b>✓ Correto</b></div>
              <div className="lshot-check"><span>3. Em quantos dias ele acaba?</span><em>Conferir</em></div>
            </div>
            <p className="lshot-cap">Exemplo de missão · cliente e dados fictícios</p>
          </div>
        </div>
      </section>

      {/* Como funciona */}
      <section className="lband lsoft" id="como-funciona">
        <div className="lwrap">
          <h2>Como funciona uma missão</h2>
          <p className="llead">Do e-mail do cliente ao post no LinkedIn, sem atalho: cada etapa tem algo para entregar e algo que o app confere.</p>
          <ol className="lsteps">
            {STEPS.map((s) => (
              <li key={s.t}>
                <h3>{s.t}</h3>
                <p>{s.d}</p>
                <StepVisual v={s.v} />
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Missões */}
      <section className="lband">
        <div className="lwrap">
          <h2>12 missões, três por área</h2>
          <p className="llead">Problemas de restaurantes, academias, clínicas, lojas e ONGs. Cada um com o seu kit de dados.</p>
          <div className="lareas">
            {byArea.map(({ a, ms }) => (
              <div key={a} className="larea">
                <h3>{a}</h3>
                <ul>{ms.map((m) => <li key={m.id}><span>{m.t}</span><small>{m.h}</small></li>)}</ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* O que você leva */}
      <section className="lband ldark">
        <div className="lwrap lgive">
          <div>
            <h2>O que você leva no final</h2>
            <p className="llead">Não é um certificado. É prova: uma página por projeto e um perfil que mostra o que você já fez, com números que você não digita.</p>
            <ul className="lchecks">
              <li>Página pública do projeto: problema, solução, impacto e links</li>
              <li>Post pronto para o LinkedIn, com o link da página</li>
              <li>README e resposta no formato STAR para a entrevista</li>
              <li>Perfil com horas de prática, competências e constância</li>
            </ul>
          </div>
          <div className="lprofile" aria-label="Exemplo de perfil no Meu Level">
            <div className="row"><span className="lvl">Nível 3</span><span className="lmut">Perfil de exemplo</span></div>
            <b className="lname">Ana Souza</b>
            <div className="lstats">
              <div><b>42h</b><span>de prática</span></div>
              <div><b>83%</b><span>acerto de primeira</span></div>
              <div><b>4</b><span>repositórios verificados</span></div>
            </div>
            <div className="lproj"><span>Dados · Estoque que avisa antes de acabar</span><b>Compras de emergência: 3 → 1</b></div>
          </div>
        </div>
      </section>

      {/* História */}
      <section className="lband">
        <div className="lwrap lstory">
          <img src="/igor.jpg" alt="Igor, criador do Level Zero, sorrindo, de óculos e camisa polo, em preto e branco" width="240" height="428" />
          <div>
            <p className="eyebrow-l">Por que o Level Zero existe</p>
            <h2>Eu só consegui o primeiro emprego em produto no penúltimo mês da faculdade.</h2>
            <p>E não foi pelo diploma: foi por um trabalho voluntário de produto, que me deu um problema real para contar na entrevista. Hoje, com mais de 5 anos em produto digital, estou do outro lado da mesa e vejo a mesma coisa: quem mostra o problema que resolveu sai na frente.</p>
            <p>O Level Zero é para que isso não dependa de sorte.</p>
            <p className="lsign">Igor</p>
          </div>
        </div>
      </section>

      {/* Perguntas */}
      <section className="lband lsoft">
        <div className="lwrap lfaq">
          <h2>Perguntas frequentes</h2>
          <div>
            {FAQ.map(([q, a]) => (
              <details key={q}><summary>{q}</summary><p>{a}</p></details>
            ))}
          </div>
        </div>
      </section>

      {/* Empresas */}
      {contactEmail && (
        <section className="lband">
          <div className="lwrap lcompany">
            <div>
              <h2>Sua empresa tem um problema que poderia virar missão?</h2>
              <p className="llead">Proponha um desafio com dados reais e conheça quem resolveu melhor.</p>
            </div>
            <a className="btn line" href={`mailto:${contactEmail}?subject=Missão%20patrocinada%20no%20Level%20Zero`}>Falar com o Level Zero</a>
            <span className="lsmall">{contactEmail}</span>
          </div>
        </section>
      )}

      {/* Chamada final */}
      <section className="lband lgold">
        <div className="lwrap lfinal">
          <h2>Seu próximo projeto de portfólio começa com um problema.</h2>
          <Link className="btn" href="/entrar">Escolher minha primeira missão</Link>
        </div>
      </section>

      <footer className="lfoot">
        <div className="lwrap lfoot-in">
          <span className="logo-l"><Logo size={22} /><b>levelzero</b></span>
          <nav aria-label="Rodapé"><Link href="/entrar">Entrar</Link><a href="#como-funciona">Como funciona</a><a href="https://github.com/igor080101/level-zero" target="_blank" rel="noopener">GitHub</a></nav>
          <span>Clientes e dados das missões são fictícios.</span>
        </div>
      </footer>
    </div>
  );
}
