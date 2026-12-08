// Missões de exemplo. Clientes e dados são fictícios, criados para o exercício.
export const LEVELS = [
  { t: "Entender o problema", s: "Dor, cliente e contexto" },
  { t: "Construir a solução", s: "Escopo mínimo e critérios" },
  { t: "Medir o impacto", s: "Métrica e antes/depois" },
  { t: "Contar a história", s: "README, LinkedIn e STAR" },
];

export const XP_PER_LEVEL = 250;
export const AREAS = ["Todas", "Dados", "Front-end", "Back-end", "Produto"];

export const MISSIONS = [
  {
    id: "estoque", area: "Dados", t: "Estoque que avisa antes de acabar", h: "8h",
    cli: "Cantina da Dona Lúcia, restaurante de bairro com 60 refeições por dia",
    ctx: "A dona faz as compras de cabeça. Duas ou três vezes por semana descobre na hora do preparo que falta um ingrediente e manda alguém ao mercado da esquina, pagando mais caro.",
    dor: "Compras de emergência, desperdício de tempo da equipe e pratos que saem do cardápio no meio do dia.",
    dados: "Planilha de vendas por prato dos últimos 90 dias e a ficha técnica de cada prato (quanto de cada ingrediente vai).",
    rest: "A dona não usa computador, só celular. Orçamento zero para ferramentas pagas.",
    feats: ["Calcular o consumo diário de cada ingrediente a partir das vendas", "Prever em quantos dias cada ingrediente acaba", "Alerta no celular quando faltar 2 dias", "Dashboard completo com 15 gráficos", "Login com vários perfis de usuário", "Integração com fornecedores para pedido automático"],
    crit: ["Dado um estoque e as vendas médias, mostra quantos dias de cada ingrediente restam", "Ingredientes com menos de 2 dias aparecem em destaque", "A lista abre bem na tela de um celular"],
    mets: ["Compras de emergência por semana", "Dias com prato fora do cardápio por falta de ingrediente", "Tempo gasto pela equipe indo ao mercado"],
    qs: ["Como você chegou na regra de 2 dias de antecedência?", "O que acontece se as vendas mudarem muito num feriado?", "Por que você não fez um app completo?"],
  },
  {
    id: "agenda", area: "Front-end", t: "Agendamento sem WhatsApp", h: "10h",
    cli: "Barbearia Corte Certo, 3 barbeiros",
    ctx: "Todos os horários são marcados por mensagem. O dono responde entre um corte e outro, esquece de confirmar e às vezes marca dois clientes no mesmo horário.",
    dor: "Horários perdidos, clientes que desistem por falta de resposta e o dono interrompendo o trabalho para responder mensagens.",
    dados: "Horário de funcionamento, duração de cada serviço e a agenda da semana passada anotada num caderno.",
    rest: "Os clientes não vão baixar app. Precisa funcionar por um link.",
    feats: ["Mostrar só os horários livres de cada barbeiro", "Cliente escolhe serviço, horário e informa o nome", "Tela do dono com a agenda do dia", "Programa de pontos e fidelidade", "Pagamento online", "Chat interno entre barbeiros"],
    crit: ["Um horário já marcado não aparece como livre", "O agendamento leva menos de 1 minuto no celular", "O dono vê a agenda do dia em uma tela"],
    mets: ["Mensagens que o dono responde por dia", "Horários vagos por semana", "Conflitos de agenda por semana"],
    qs: ["Como você evitou dois agendamentos no mesmo horário?", "Que decisão de design você testou com alguém?", "O que ficou de fora e por quê?"],
  },
  {
    id: "fila", area: "Back-end", t: "Fila de pedidos que não se perde", h: "14h",
    cli: "Lanchonete Ponto X, pedidos no balcão e por app de entrega",
    ctx: "Os pedidos chegam por dois canais e são anotados em papel. Na hora do almoço, a cozinha perde a ordem e lanches saem trocados.",
    dor: "Pedidos atrasados, lanches errados e reclamações nos apps de entrega.",
    dados: "Exemplo de 200 pedidos de um dia com canal, itens e horário.",
    rest: "A cozinha tem um tablet velho. A internet cai às vezes.",
    feats: ["API que recebe pedidos dos dois canais numa fila única", "Status do pedido: recebido, preparando, pronto", "Tela da cozinha com a fila em ordem de chegada", "Previsão de demanda com machine learning", "Cardápio com fotos editável", "Cupons de desconto"],
    crit: ["Pedidos de canais diferentes entram na mesma fila em ordem", "Mudar o status atualiza a tela da cozinha", "Se a internet cair, nenhum pedido recebido se perde"],
    mets: ["Pedidos com erro por dia", "Tempo médio entre pedido e entrega", "Reclamações por semana nos apps"],
    qs: ["Como você garantiu a ordem dos pedidos?", "O que acontece se dois pedidos chegam no mesmo segundo?", "Como você testou a queda de internet?"],
  },
  {
    id: "roadmap", area: "Produto", t: "O que construir primeiro?", h: "6h",
    cli: "ONG Livro Aberto, biblioteca comunitária com um voluntário dev",
    ctx: "A ONG recebeu 10 pedidos de funcionalidade para o sistema de empréstimos e só tem um desenvolvedor voluntário, 6 horas por semana.",
    dor: "Tudo parece urgente, o dev começa várias coisas e não termina nenhuma.",
    dados: "Lista dos 10 pedidos, quem pediu, e os números de empréstimos e atrasos do último ano.",
    rest: "Não há orçamento. Qualquer coisa precisa caber em 6 horas por semana.",
    feats: ["Pontuar os 10 pedidos com um critério (ex.: RICE)", "Escolher os 3 primeiros e justificar", "Roadmap do trimestre em uma página", "Reescrever o sistema inteiro", "Pesquisa com todos os 2 mil leitores", "Contratar uma agência"],
    crit: ["Cada pedido tem nota e justificativa", "Os 3 escolhidos cabem em 6h/semana no trimestre", "Alguém de fora entende o roadmap em 2 minutos"],
    mets: ["Livros devolvidos com atraso por mês", "Pedidos entregues por trimestre", "Horas de voluntário desperdiçadas em retrabalho"],
    qs: ["Por que você escolheu esse critério de priorização?", "O que você disse para quem teve o pedido recusado?", "Como saberia que errou a prioridade?"],
  },
];

export const TECH = /\b(react|python|node|java|sql|api|app|site|sistema|dashboard|banco de dados|javascript|c#|\.net|power ?bi)\b/i;

const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
const noDot = (s) => String(s).replace(/\.$/, "");

export function stories(m, f) {
  const feats = (f.feats || []).map((i) => m.feats[i]).filter(Boolean);
  const d = {
    who: m.cli.split(",")[0],
    pain: f.prob || m.dor,
    quem: f.quem || "o cliente",
    what: feats.length ? feats.join("; ").toLowerCase() : "uma solução simples",
    stack: f.stack || "a stack que escolhi",
    met: f.met || "uma métrica de impacto",
    a: f.antes || "?",
    b: f.depois || "?",
    how: f.como || "",
  };
  return {
    readme: `# ${m.t}\n\n## O problema\n${cap(d.pain)}\nQuem sofre: ${d.quem}.\n\n## A solução\nConstruí o menor produto que resolve a dor: ${d.what}.\n\n## O impacto\n${cap(d.met)}: de ${d.a} para ${d.b}.${d.how ? "\n" + cap(d.how) : ""}\n\n## Tecnologias\n${d.stack}${f.repo ? "\n\nRepositório: " + f.repo : ""}`,
    linkedin: `${cap(d.met.toLowerCase())}: de ${d.a} para ${d.b}.\n\nEsse foi o resultado do projeto que fiz para ${d.who}. O problema: ${noDot(d.pain)}.\n\nEm vez de sair codando, comecei entendendo quem sofria com isso (${d.quem}) e construí só o essencial: ${d.what}.\n\nUsei ${d.stack}. O maior aprendizado foi começar pelo problema, não pela tecnologia.`,
    star: `Situação: ${d.who} tinha um problema: ${noDot(d.pain)}.\n\nTarefa: resolver isso para ${d.quem}, respeitando a restrição de que ${noDot(m.rest.charAt(0).toLowerCase() + m.rest.slice(1))}.\n\nAção: defini o escopo mínimo (${d.what}) e implementei com ${d.stack}.\n\nResultado: ${d.met.toLowerCase()} foi de ${d.a} para ${d.b}.`,
  };
}

export function checkLevel(L, m, f) {
  if (L === 0) {
    if ((f.prob || "").length < 30) return "Escreva o problema com pelo menos uma frase completa.";
    if (TECH.test(f.prob)) return "Tire a tecnologia da frase do problema.";
    if (!f.quem) return "Diga quem sofre com o problema.";
  }
  if (L === 1) {
    const n = (f.feats || []).length;
    if (!n) return "Escolha pelo menos um item para o MVP.";
    if (n > 4) return "Escopo grande demais para um MVP. Fique com até 4 itens.";
    if ((f.crit || []).length < m.crit.length) return "Marque todos os critérios de aceite quando estiverem funcionando.";
    if (!f.stack) return "Informe as tecnologias que você usou.";
    if (f.repo && !/^https:\/\//.test(f.repo)) return "O link do repositório precisa começar com https://";
  }
  if (L === 2) {
    if (!f.met) return "Escolha a métrica.";
    if (!f.antes || !f.depois) return "Preencha o antes e o depois.";
    if ((f.como || "").length < 15) return "Explique como mediu ou mediria.";
  }
  return "";
}
