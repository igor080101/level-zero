"use client";
import Link from "next/link";
import { useApp } from "@/components/AppProvider";
import { LEVELS } from "@/lib/missions";

export default function Home() {
  const { session } = useApp();
  const go = session ? "/missoes" : "/entrar";
  return (
    <>
      <section className="hero">
        <div>
          <h1>Ninguém contrata a sua Pokédex. Contratam o problema que você resolveu.</h1>
          <p>Escolha uma missão com um cliente e uma dor de verdade, construa a solução e saia com a história pronta para o README, o LinkedIn e a entrevista.</p>
          <div className="cta">
            <Link className="btn gold" href={go}>{session ? "Ir para as missões" : "Começar do nível zero"}</Link>
          </div>
        </div>
        <div className="mock" aria-label="Exemplo de antes e depois de um projeto">
          <div className="old"><s>Pokédex em React consumindo a PokeAPI</s></div>
          <div className="new">
            <p><b>Problema</b> · Um restaurante fazia compras de emergência toda semana porque não sabia quando os ingredientes iam acabar.</p>
            <p><b>Solução</b> · Previsão de falta a partir das vendas do dia, com alerta 2 dias antes.</p>
            <p><b>Impacto</b> · Compras de emergência caíram de 3 para 1 por semana na simulação.</p>
          </div>
          <p className="sample" style={{ color: "#B5AFBF", margin: 0 }}>Exemplo ilustrativo de missão.</p>
        </div>
      </section>
      <section className="steps4" aria-label="Os quatro níveis">
        {LEVELS.map((l, i) => (
          <div key={i}><span>{i}</span><h3>{l.t}</h3><p>{l.s}</p></div>
        ))}
      </section>
    </>
  );
}
