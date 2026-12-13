import { BUILD, RUBRIC, TECH, checkAnswer, variantOf } from "./missions";

// Roteiro da missão em forma de conversa. Cada passo tem:
// - level: o nível a que pertence;
// - ask: o que o cliente (ou o sistema) diz ao chegar nesse passo;
// - input: o tipo de resposta que a pessoa dá;
// - done(f): se o passo já foi cumprido, a partir dos campos salvos;
// - answer(v, f): valida a resposta e devolve o que salvar e o que o cliente responde.
const url = (s) => /^https:\/\/\S+$/.test(String(s || "").trim());
// Arquivo de design: Figma, Canva, Behance, Google Drive/Docs, Dropbox ou um PDF publicado.
const designUrl = (s) => /^https:\/\/([\w-]+\.)*(figma\.com|canva\.com|canva\.link|behance\.net|drive\.google\.com|docs\.google\.com|dropbox\.com)\/\S*$/i.test(String(s || "").trim()) || /^https:\/\/\S+\.pdf(\?\S*)?$/i.test(String(s || "").trim());

export function buildSteps(m, vr = variantOf(m)) {
  const steps = [];
  const L0 = [
    ...vr.checks.map((c, i) => ({
      id: `q${i}`, level: 0,
      ask: [i === 0 ? `Me ajuda a entender os números? ${c.q}` : c.q],
      input: c.type === "choice" ? { kind: "choice", opts: c.opts } : { kind: "num", unit: c.unit },
      hint: `Abra ${m.kit.map((k) => k.f).join(" e ")}, filtre só o que a pergunta pede e confira a unidade e o período antes de calcular.`,
      done: (f) => checkAnswer(c, (f.answers || {})[i]),
      answer: (v, f) => {
        const tries = ((f.tries || {})[i] || 0) + 1;
        const ok = checkAnswer(c, v);
        const firstTry = { ...(f.firstTry || {}) };
        if (ok && firstTry[i] === undefined) firstTry[i] = tries === 1;
        const patch = { tries: { ...(f.tries || {}), [i]: tries }, firstTry };
        if (!ok) {
          return { ok, patch, me: `${v}${c.unit && c.type === "num" ? " " + c.unit : ""}`,
            replies: [tries >= 2 ? "Ainda não bate. Confira a unidade, o período e se você usou o arquivo certo." : "Hmm, não bate com o que eu vejo aqui. Dá uma conferida nos dados?"] };
        }
        return { ok, patch: { ...patch, answers: { ...(f.answers || {}), [i]: v } }, me: `${v}${c.unit && c.type === "num" ? " " + c.unit : ""}`,
          replies: [i < vr.checks.length - 1 ? "Isso, bate com o que eu vejo aqui." : vr.reaction] };
      },
    })),
    // Uma análise feita por IA, convincente e com um erro. A pessoa precisa achar qual frase não bate e explicar por quê.
    {
      id: "aiPick", level: 0,
      ask: ["Antes de seguir: meu sobrinho jogou os arquivos numa IA, e ela me mandou esta análise.", { kind: "ai", from: "client" }, "Posso confiar em tudo? Uma dessas frases não bate com os dados. Qual?"],
      input: { kind: "pick", opts: vr.ai.claims },
      hint: "Refaça cada conta da IA com os arquivos. Repare no que ela usou como base: o total certo é o do grupo de que a frase fala, no período que a pergunta pede.",
      done: (f) => f.aiPick === vr.ai.wrong,
      answer: (idx, f) => {
        const tries = (f.aiTries || 0) + 1;
        const me = vr.ai.claims[idx];
        if (idx !== vr.ai.wrong) return { ok: false, me, patch: { aiTries: tries }, replies: [tries >= 2 ? "Também conferi essa e bate. Refaz as contas da IA com os arquivos, uma por uma." : "Essa eu conferi aqui e bate. Olha as outras."] };
        return { ok: true, me, patch: { aiTries: tries, aiPick: idx, aiFirst: tries === 1 }, replies: ["Sério? Parecia tão certinho. Por que essa está errada?"] };
      },
    },
    {
      id: "aiWhy", level: 0,
      ask: [],
      input: { kind: "textarea", ph: "Ex.: a IA dividiu pelo total geral, mas a frase fala só de um grupo. O certo é…" },
      hint: "Explique o que a IA fez de diferente (a base da conta, o período, o que ela deixou de fora) e qual é o número certo.",
      done: (f) => (f.aiWhy || "").length >= 40,
      answer: (val) => (val.length < 40
        ? { ok: false, me: val, replies: ["Me explica melhor: o que ela calculou de errado e qual seria o número certo?"] }
        : { ok: true, me: val, patch: { aiWhy: val }, replies: [`Mostrei para o meu sobrinho e ele confirmou: ${vr.ai.why.charAt(0).toLowerCase() + vr.ai.why.slice(1)} Ainda bem que você conferiu.`] }),
    },
    {
      id: "prob", level: 0,
      ask: ["Agora me diz, com as suas palavras: qual é o meu problema? Uma frase, sem falar de tecnologia."],
      input: { kind: "textarea", ph: "Ex.: a cantina faz 3 compras de emergência por semana porque só descobre a falta na hora de cozinhar." },
      done: (f) => (f.prob || "").length >= 40 && !TECH.test(f.prob || ""),
      answer: (v) => {
        if (v.length < 40) return { ok: false, me: v, replies: ["Pode detalhar um pouco mais? Quantas vezes acontece, quanto me custa…"] };
        if (TECH.test(v)) return { ok: false, me: v, replies: ["Isso já parece a solução. Me fala do problema, do jeito que eu sinto aqui."] };
        return { ok: true, me: v, patch: { prob: v }, replies: ["É exatamente isso que acontece aqui."] };
      },
    },
    {
      id: "quem", level: 0,
      ask: ["E quem sofre mais com isso?"],
      input: { kind: "text", ph: "Ex.: a dona, que faz as compras de cabeça" },
      done: (f) => Boolean(f.quem),
      answer: (v) => (v.length < 3 ? { ok: false, me: v, replies: ["Quem, exatamente?"] } : { ok: true, me: v, patch: { quem: v }, replies: ["Faz sentido. Então vamos resolver?"] }),
    },
  ];

  const L1 = [
    {
      id: "scope", level: 1,
      ask: ["O que você colocaria na primeira versão? Escolha só o essencial."],
      input: { kind: "multi", opts: m.feats },
      done: (f) => (f.feats || []).length > 0 && (f.feats || []).length <= 4,
      answer: (v) => {
        const n = v.length;
        const me = v.map((i) => m.feats[i]).join(" · ");
        if (!n) return { ok: false, me: "(nada)", replies: ["Escolhe pelo menos uma coisa?"] };
        if (n > 4) return { ok: false, me, replies: ["Calma, isso tudo? Eu só preciso resolver o problema que te contei. Fica com o essencial."] };
        return { ok: true, me, patch: { feats: v }, replies: [n === 4 ? "Hum, é bastante coisa, mas vamos lá." : "Perfeito, é disso que eu preciso."] };
      },
    },
  ];
  (BUILD[m.id] || []).forEach(([t, hint], i, all) => {
    L1.push({
      id: `build${i}`, level: 1,
      ask: [i === 0
        ? `Vamos por partes, sem pressa. Primeira etapa: ${t.charAt(0).toLowerCase() + t.slice(1)}. Me conta quando terminar.`
        : i === all.length - 1 ? `Última etapa: ${t.charAt(0).toLowerCase() + t.slice(1)}.` : `Próxima etapa: ${t.charAt(0).toLowerCase() + t.slice(1)}.`],
      input: { kind: "milestone", ph: "O que você fez nesta etapa? Ex.: juntei vendas e ficha técnica num DataFrame e calculei o consumo por dia.", title: t },
      hint,
      done: (f) => ((f.build || {})[i] || "").length >= 20,
      answer: (v, f) => (v.length < 20
        ? { ok: false, me: v, replies: ["Me conta um pouco mais do que você fez, para eu acompanhar."] }
        : { ok: true, me: v, patch: { build: { ...(f.build || {}), [i]: v } }, replies: [i === all.length - 1 ? "Ótimo, parece pronto para eu ver." : "Boa! Seguimos."] }),
    });
  });
  if (m.deliver === "product" || m.deliver === "design") {
    const design = m.deliver === "design";
    m.links.forEach((label, i) => {
      const k = `link${i + 1}`;
      const valid = (v) => url(v) && (!design || i > 0 || designUrl(v));
      L1.push({
        id: k, level: 1,
        ask: [`Me manda ${label.charAt(0).toLowerCase() + label.slice(1)}. Deixa aberto para quem tiver o link.`],
        input: { kind: "url", ph: design && i === 0 ? "https://www.figma.com/…" : "https://" },
        done: (f) => url(f[k]),
        answer: (v) => (valid(v)
          ? { ok: true, me: v, patch: { [k]: v.trim() }, replies: [i === 0 ? "Recebi, vou abrir." : "Recebi os dois, valeu!"] }
          : { ok: false, me: v, replies: [url(v) ? "Não consegui abrir como arquivo de design. Pode ser um link do Figma, do Canva, do Behance, do Google Drive ou um PDF, com acesso para quem tiver o link." : "Esse link não abre aqui. Ele começa com https://?"] }),
      });
    });
    if (design) {
      L1.push({
        id: "stack", level: 1,
        ask: ["Que ferramentas você usou?"],
        input: { kind: "text", ph: "Ex.: Figma e Canva" },
        done: (f) => Boolean(f.stack),
        answer: (v) => (v.length < 2 ? { ok: false, me: v, replies: ["Quais?"] } : { ok: true, me: v, patch: { stack: v }, replies: ["Anotado."] }),
      });
    }
  } else {
    L1.push({
      id: "repo", level: 1,
      ask: ["Quando estiver pronto, me manda o link do repositório no GitHub. Ele precisa ser público e ter um README."],
      input: { kind: "repo", ph: "https://github.com/usuario/repositorio" },
      done: (f) => Boolean(f.repoCheck?.ok),
      answer: null, // verificado de forma assíncrona na tela
    });
    if (m.deliver === "web") {
      L1.push({
        id: "demo", level: 1,
        ask: ["E o link do site no ar? Quero abrir no meu celular."],
        input: { kind: "url", ph: "https://" },
        done: (f) => url(f.demo),
        answer: (v) => (url(v) ? { ok: true, me: v, patch: { demo: v.trim() }, replies: ["Abri aqui no celular!"] } : { ok: false, me: v, replies: ["Esse link não abre aqui. Ele começa com https://?"] }),
      });
    }
    L1.push({
      id: "stack", level: 1,
      ask: ["Que tecnologias você usou?"],
      input: { kind: "text", ph: "Ex.: Python, pandas e Streamlit" },
      done: (f) => Boolean(f.stack),
      answer: (v) => (v.length < 2 ? { ok: false, me: v, replies: ["Quais?"] } : { ok: true, me: v, patch: { stack: v }, replies: ["Anotado."] }),
    });
  }
  L1.push(
    {
      id: "crit", level: 1,
      ask: ["Antes de eu testar: me confirma que isso tudo funciona?"],
      input: { kind: "checklist", opts: m.crit },
      done: (f) => (f.crit || []).length >= m.crit.length,
      answer: (v) => (v.length < m.crit.length
        ? { ok: false, me: `${v.length} de ${m.crit.length} funcionando`, replies: ["Então termina o que falta e me avisa. Sem pressa."] }
        : { ok: true, me: "Tudo funcionando.", patch: { crit: v }, replies: ["Ótimo!"] }),
    },
    {
      id: "testes", level: 1,
      ask: ["E como você testou?"],
      input: { kind: "textarea", ph: m.deliver === "design" ? "Ex.: exportei as peças, vi no tamanho real do celular e pedi para duas pessoas lerem o título em 2 segundos." : "Ex.: rodei com os dados de outubro, conferi três ingredientes à mão e abri a lista num celular antigo." },
      done: (f) => (f.testes || "").length >= 60,
      answer: (v) => (v.length < 60 ? { ok: false, me: v, replies: ["Me conta um pouco mais: o que você testou e como conferiu?"] } : { ok: true, me: v, patch: { testes: v }, replies: ["Que bom. Vou mostrar para todo mundo aqui."] }),
    },
  );

  const L2 = [
    {
      id: "twistResp", level: 2,
      ask: ["Dá para ajustar? O que você mudaria na solução?"],
      input: { kind: "textarea", ph: "Ex.: troquei a regra fixa de 2 dias pela data da próxima entrega…" },
      done: (f) => (f.twistResp || "").length >= 80,
      answer: (v) => (v.length < 80 ? { ok: false, me: v, replies: ["Me explica melhor o que muda, para eu entender."] } : { ok: true, me: v, patch: { twistResp: v }, replies: ["Perfeito, assim funciona para mim."] }),
    },
    {
      id: "met", level: 2,
      ask: ["E como a gente vai saber que funcionou? Qual número você acompanharia?"],
      input: { kind: "choice", opts: m.mets },
      done: (f) => Boolean(f.met),
      answer: (v) => ({ ok: true, me: v, patch: { met: v }, replies: ["Boa. Esse número eu entendo."] }),
    },
    {
      id: "antes", level: 2,
      ask: ["Quanto era antes? Pode usar os dados que te mandei."],
      input: { kind: "text", ph: "Ex.: 3 por semana" },
      done: (f) => Boolean(f.antes),
      answer: (v) => ({ ok: true, me: v, patch: { antes: v }, replies: [] }),
    },
    {
      id: "depois", level: 2,
      ask: ["E quanto fica depois, medido ou simulado?"],
      input: { kind: "text", ph: "Ex.: 1 por semana" },
      done: (f) => Boolean(f.depois),
      answer: (v) => ({ ok: true, me: v, patch: { depois: v }, replies: [] }),
    },
    {
      id: "como", level: 2,
      ask: ["Como você mediu ou simulou isso?"],
      input: { kind: "textarea", ph: "Ex.: rodei o alerta nas últimas 4 semanas do arquivo e contei em quantos dias ele teria avisado antes de zerar." },
      done: (f) => (f.como || "").length >= 30,
      answer: (v) => (v.length < 30 ? { ok: false, me: v, replies: ["Como você chegou nesse número?"] } : { ok: true, me: v, patch: { como: v }, replies: ["Adorei ver isso em número."] }),
    },
  ];

  const L3 = [
    {
      id: "rubric", level: 3, sys: true,
      ask: ["Antes de ver a resposta modelo, avalie o seu trabalho de 1 a 5 em cada critério."],
      input: { kind: "rubric" },
      done: (f) => RUBRIC.every((r) => (f.rubric || {})[r.k]),
      answer: null,
    },
    {
      id: "model", level: 3, sys: true,
      ask: [{ kind: "model" }],
      input: { kind: "ack", label: "Concluir missão" },
      done: (f) => Boolean(f.modelSeen),
      answer: () => ({ ok: true, me: "Concluir missão", patch: { modelSeen: true }, replies: [] }),
    },
  ];

  steps.push(...L0, ...L1, ...L2, ...L3);
  return steps;
}

export const LEVEL_TITLES = ["Entender o problema", "Construir a solução", "Medir e se adaptar", "Avaliar e publicar"];
