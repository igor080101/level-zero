// Missões do Level Zero. Clientes e dados são fictícios, criados para o exercício.
// Cada pessoa recebe dados próprios (lib/kits.js): as perguntas, as reações do cliente, a análise
// da IA e a resposta modelo são funções dos fatos desses dados (x). Missões começadas antes disso
// usam os kits fixos de public/kits e os fatos de lib/kits-legado.js.
import { generate, rng } from "./kits.js";
import { LEGADO } from "./kits-legado.js";

const n1 = (v) => String(v).replace(".", ",");
const brl = (v) => Number(v).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const CORES = { "#FFFFFF": "branco", "#FFD400": "amarelo", "#8A8A8A": "cinza", "#00B3FF": "azul-claro", "#000000": "preto" };
const corNome = (hex) => (CORES[String(hex).toUpperCase()] ? `${CORES[String(hex).toUpperCase()]} (${hex})` : hex);
const themeOpts = (tema) => { const base = ["Fila no caixa", "Preço", "Falta de produto", "Atendimento"]; return base.includes(tema) ? base : [...base.slice(0, 3), tema]; };

export const LEVELS = [
  { t: "Entender o problema", s: "Kit, perguntas e o problema" },
  { t: "Construir a solução", s: "Entrega com link verificado" },
  { t: "Medir e se adaptar", s: "Reviravolta e métrica" },
  { t: "Avaliar e publicar", s: "Rubrica, modelo e LinkedIn" },
];

export const XP_PER_LEVEL = 250;
export const AREAS = ["Todas", "Dados", "Front-end", "Back-end", "Produto", "Design"];

export const RUBRIC = [
  { k: "problema", t: "Clareza do problema", d: "Alguém de fora entende a dor, quem sofre e quanto custa, sem ouvir falar de tecnologia." },
  { k: "escopo", t: "Escopo enxuto", d: "A solução é o menor produto que resolve a dor, e você sabe dizer o que ficou de fora e por quê." },
  { k: "impacto", t: "Evidência de impacto", d: "Existe um número de antes e depois, e dá para entender como ele foi medido ou simulado." },
  { k: "comunicacao", t: "Comunicação", d: "A apresentação do projeto (README ou arquivo de design) e o post contam a história em menos de um minuto de leitura." },
];

// deliver: "code" = repositório obrigatório; "web" = repositório + site publicado; "product" = dois links de documentos;
// "design" = link do arquivo de design (Figma, Canva, Behance, Drive ou PDF) + link das peças exportadas.
export const MISSIONS = [
  // ------------------------------------------------------------------ DADOS
  {
    id: "estoque", area: "Dados", t: "Estoque que avisa antes de acabar", h: "6 a 8h", time: ["1h", "4 a 6h", "1h", "30min"],
    cli: "Cantina da Dona Lúcia, restaurante de bairro com cerca de 60 refeições por dia",
    email: { de: "Lúcia, dona da cantina", assunto: "Toda semana falta alguma coisa", corpo: "Oi! Faço as compras de cabeça. Duas ou três vezes por semana descubro, na hora de cozinhar, que acabou um ingrediente, e mando alguém ao mercado da esquina, que é bem mais caro. Já tirei prato do cardápio no meio do almoço. Te mandei as vendas dos últimos 90 dias, a ficha de cada prato e o que tenho hoje no estoque. Não mexo com computador, só celular." },
    rest: "A dona só usa celular. Orçamento zero para ferramentas pagas.",
    kit: [
      { f: "vendas.csv", d: "Porções vendidas por prato e por dia, de agosto a outubro (domingo fecha)" },
      { f: "ficha_tecnica.csv", d: "Gramas de cada ingrediente por porção" },
      { f: "estoque_atual.csv", d: "Estoque de cada ingrediente hoje, em kg" },
    ],
    checks: (x) => [
      { q: `Qual o consumo médio diário de ${x.ing}, em kg, nos últimos 30 dias do arquivo? Divida pelo número de dias corridos (30), contando os domingos.`, type: "num", ans: x.daily, tol: 0.05, unit: "kg/dia" },
      { q: "Mantendo esse ritmo médio, qual ingrediente acaba primeiro com o estoque atual?", type: "choice", opts: x.opts, ans: x.first },
      { q: "Em quantos dias esse ingrediente acaba?", type: "num", ans: x.dias, tol: 0.15, unit: "dias" },
    ],
    deliver: "code",
    feats: ["Calcular o consumo diário de cada ingrediente a partir das vendas", "Prever em quantos dias cada ingrediente acaba", "Lista no celular com os ingredientes em risco", "Dashboard completo com 15 gráficos", "Login com vários perfis de usuário", "Pedido automático ao fornecedor"],
    crit: ["Dado o estoque e as vendas, mostra quantos dias de cada ingrediente restam", "Ingredientes com menos de 2 dias aparecem em destaque", "A lista abre bem na tela de um celular"],
    mets: ["Compras de emergência por semana", "Dias com prato fora do cardápio por falta de ingrediente", "Horas da equipe indo ao mercado por semana"],
    twist: { t: "O fornecedor mudou", d: "O fornecedor de tomate agora só entrega às segundas e quartas. Avisar \"faltam 2 dias\" não basta: o alerta precisa considerar se dá tempo de pedir antes da próxima entrega." },
    model: {
      prob: "A cantina descobre a falta de ingredientes só na hora de cozinhar, faz 2 a 3 compras de emergência por semana, mais caras, e às vezes tira pratos do cardápio no almoço.",
      escopo: "Consumo diário por ingrediente (vendas × ficha técnica), dias restantes e uma lista para celular com os itens em risco. Dashboard, login e pedido automático ficaram de fora: a dona não pediu e não usaria.",
      metrica: "Compras de emergência por semana. Para medir, simule as últimas 4 semanas: em quantos dias o alerta teria avisado antes de o ingrediente zerar.",
      twist: "O alerta passou a calcular a data da próxima entrega e a avisar quando o estoque não chega até ela, não só quando faltam 2 dias.",
    },
    react: (x) => `${cap(x.first)} em ${n1(x.dias)} dias?! Faz sentido, é sempre o que falta na hora de cozinhar.`,
    ai: (x) => ({
      ok: [`Nos últimos 30 dias, a cantina vendeu ${x.porcoes30} porções.`, "Quarta é dia de feijoada: nas quartas, sai quase o dobro do normal."],
      bad: `O consumo de ${x.ingB} é de ${n1(x.wrongDailyB)} kg por dia.`,
      why: `A IA dividiu pelos ${x.openDays} dias com venda, não pelos 30 dias corridos. Como a cantina fecha no domingo, o consumo diário fica inflado: o certo é ${n1(x.dailyB)} kg por dia.`,
      valid: x.wrongDailyB !== x.dailyB,
    }),
    twist2: { t: "Prato novo no cardápio", d: "A Dona Lúcia vai trocar a salada caesar por um prato vegetariano na semana que vem, e ainda não existe nenhuma venda dele para calcular o consumo.", model: "Para um prato sem histórico, o alerta usa nas primeiras semanas a venda de um prato parecido, marca os números como estimativa e passa a usar as vendas reais quando houver duas semanas de dados." },
    qs: ["Por que média dos últimos 30 dias e não dos 90?", "Como o alerta se comporta num feriado com o dobro de vendas?", "Por que você não fez um app completo?"],
  },
  {
    id: "churn", area: "Dados", t: "Por que os alunos cancelam?", h: "6 a 8h", time: ["1h", "4 a 6h", "1h", "30min"],
    cli: "Academia Movimento, 300 alunos matriculados desde março",
    email: { de: "Marcos, dono da academia", assunto: "Perco gente no terceiro mês", corpo: "Os alunos entram animados e somem lá pelo terceiro mês. Quando percebo, já cancelaram. Queria saber quem está prestes a desistir para a equipe conversar antes. Mando a lista de alunos com o plano e a data de cancelamento, e os check-ins por semana." },
    rest: "A equipe tem 15 minutos por dia para contatar alunos. Nada de sistema caro.",
    kit: [
      { f: "alunos.csv", d: "Plano, data de início e data de cancelamento (vazia se continua)" },
      { f: "checkins_semanais.csv", d: "Check-ins por aluno em cada semana desde o início" },
    ],
    checks: (x) => [
      { q: "Qual a taxa de cancelamento geral, em %, considerando os 300 alunos?", type: "num", ans: x.taxa, tol: 0.2, unit: "%" },
      { q: "Qual plano tem a maior taxa de cancelamento?", type: "choice", opts: ["Mensal", "Trimestral", "Anual"], ans: x.pior },
      { q: "Na semana 8, qual a média de check-ins de quem depois cancelou?", type: "num", ans: x.sem8c, tol: 0.1, unit: "check-ins" },
    ],
    deliver: "code",
    feats: ["Identificar alunos com queda de frequência", "Lista semanal priorizada de quem contatar", "Comparar frequência de quem cancela com quem fica", "Modelo de machine learning com 30 variáveis", "App para os alunos", "Integração com catraca"],
    crit: ["A lista indica quem contatar e por quê (ex.: caiu de 4 para 1 check-in)", "A lista cabe nos 15 minutos diários da equipe", "Dá para rodar de novo toda semana com dados novos"],
    mets: ["Taxa de cancelamento até o 3º mês", "Alunos contatados antes de cancelar", "Cancelamentos evitados por mês"],
    twist: { t: "Uma ideia nova do dono", d: "A academia vai abrir aulas em grupo e o dono quer usar a sua lista para convidar primeiro quem está em risco. O critério de risco precisa ser simples de explicar para a equipe." },
    model: {
      prob: "Quase 3 em cada 10 alunos cancelam, a maioria do plano mensal, e a equipe só descobre depois. A frequência cai semanas antes: na semana 8, quem cancela faz 1,5 check-in contra 3,6 de quem fica.",
      escopo: "Uma regra simples de risco (queda de frequência nas últimas semanas) e uma lista semanal priorizada. Machine learning e integração com catraca ficaram para depois: a regra simples já separa bem os grupos.",
      metrica: "Taxa de cancelamento até o 3º mês. Para validar a regra, conte quantos dos que cancelaram ela teria apontado com pelo menos 2 semanas de antecedência, e quantos falsos alarmes daria.",
      twist: "O critério virou uma frase que a equipe repete: \"caiu pela metade em 3 semanas\". A lista ganhou uma coluna com o motivo do risco.",
    },
    react: (x) => `${n1(x.sem8c)} treino por semana antes de sair… a gente nunca tinha reparado nisso.`,
    ai: (x) => ({
      ok: [`${n1(x.taxa)}% dos alunos cancelaram.`, `Na semana 8, quem depois cancelou fez em média ${n1(x.sem8c)} check-in.`],
      bad: `No plano ${x.pior}, só ${n1(x.wrongRate)}% dos alunos cancelaram.`,
      why: `A IA dividiu os cancelamentos do plano ${x.pior} pelos 300 alunos da academia, não pelos alunos desse plano. A taxa certa é ${n1(x.porPior)}%, a maior entre os planos.`,
      valid: x.wrongRate !== x.porPior,
    }),
    modelX: (x) => ({ prob: `${n1(x.taxa)}% dos alunos cancelam, mais no plano ${x.pior.toLowerCase()}, e a equipe só descobre depois. A frequência cai semanas antes: na semana 8, quem cancela faz ${n1(x.sem8c)} check-in contra ${n1(x.sem8f)} de quem fica.` }),
    twist2: { t: "Feriadão no meio", d: "Teve um feriadão com a academia fechada por 4 dias. A frequência de todo mundo caiu, e a lista mandou contatar quase metade dos alunos.", model: "A regra passou a comparar cada aluno com a média da academia na mesma semana: uma queda que atinge todo mundo não dispara alerta." },
    qs: ["Por que uma regra simples e não um modelo?", "Quantos alunos a lista indicaria por semana?", "Como saber se o contato da equipe funcionou?"],
  },
  {
    id: "entregas", area: "Dados", t: "A pizza que sempre atrasa", h: "5 a 7h", time: ["1h", "3 a 5h", "1h", "30min"],
    cli: "Pizzaria Forno de Pedra, 400 entregas em outubro",
    email: { de: "Carla, gerente da pizzaria", assunto: "Reclamação de atraso todo dia", corpo: "Prometemos 40 minutos para todo mundo e vivemos pedindo desculpa. Não sei se o problema é a cozinha, a distância ou a chuva. Te mando todas as entregas de outubro com bairro, distância, se chovia e quanto tempo levou." },
    rest: "Não dá para contratar mais motoboys agora.",
    kit: [{ f: "entregas_outubro.csv", d: "Bairro, distância, chuva, tempo real e tempo prometido de cada entrega" }],
    checks: (x) => [
      { q: "Qual a porcentagem de entregas que passaram do tempo prometido?", type: "num", ans: x.pct, tol: 0.2, unit: "%" },
      { q: "Qual bairro tem a maior porcentagem de atrasos?", type: "choice", opts: ["Centro", "Vila Nova", "Jardim América", "Parque das Flores", "Alto da Serra"], ans: x.pior },
      { q: "Em média, quantos minutos a mais as entregas levam nos dias de chuva?", type: "num", ans: x.chuva, tol: 0.2, unit: "min" },
    ],
    deliver: "code",
    feats: ["Atraso por bairro e por condição de chuva", "Sugestão de tempo prometido por bairro", "Relatório de uma página para a gerente", "Rastreamento do motoboy em tempo real", "App próprio de pedidos", "Roteirização com mapas pagos"],
    crit: ["Mostra a taxa de atraso por bairro", "Sugere um tempo prometido por bairro com base nos dados", "A gerente entende o relatório sem ajuda"],
    mets: ["% de entregas atrasadas", "Reclamações de atraso por semana", "Diferença entre tempo prometido e real"],
    twist: { t: "Promessa por bairro", d: "A gerente aprovou prometer tempos diferentes por bairro, mas o app de delivery só aceita 3 faixas de tempo. Agrupe os bairros em 3 faixas." },
    model: {
      prob: "Quase 30% das entregas passam dos 40 minutos prometidos, mas o atraso se concentra nos bairros distantes: quase todas do Alto da Serra atrasam, e quase nenhuma do Centro.",
      escopo: "Análise de atraso por bairro e chuva e uma tabela de tempo prometido por bairro. Rastreamento e app ficaram de fora: o problema é a promessa, não a operação.",
      metrica: "% de entregas atrasadas. Recalcule outubro com a promessa de cada bairro e compare com os 29,5% de hoje.",
      twist: "Os bairros foram agrupados em 3 faixas pela distância média, e a chuva virou um acréscimo fixo comunicado no app.",
    },
    react: (x) => `${n1(x.piorRate)}% de atraso no bairro ${x.pior}? Agora entendi de onde vêm as reclamações.`,
    ai: (x) => ({
      ok: [`${n1(x.pct)}% das entregas passaram dos 40 minutos prometidos.`, `${x.best} é o bairro com menos atrasos.`],
      bad: `No bairro ${x.pior}, só ${n1(x.piorShare)}% das entregas atrasam.`,
      why: `A IA calculou quanto o bairro ${x.pior} representa do total de atrasos, não a taxa de atraso do bairro. Das entregas para lá, ${n1(x.piorRate)}% atrasam.`,
      valid: x.piorShare !== x.piorRate,
    }),
    modelX: (x) => ({
      prob: `${n1(x.pct)}% das entregas passam dos 40 minutos prometidos, mas o atraso se concentra nos bairros distantes: no bairro ${x.pior}, ${n1(x.piorRate)}% atrasam; no bairro ${x.best}, ${n1(x.bestRate)}%.`,
      metrica: `% de entregas atrasadas. Recalcule outubro com a promessa de cada bairro e compare com os ${n1(x.pct)}% de hoje.`,
    }),
    twist2: { t: "Bairro novo", d: "A pizzaria vai começar a entregar no Morro Azul, a uns 10 km, e não existe nenhuma entrega de lá para calcular o tempo.", model: "Para um bairro sem histórico, o tempo prometido sai da relação entre distância e tempo dos outros bairros, com uma margem, e é revisto depois das primeiras 30 entregas." },
    qs: ["Como você definiu o tempo prometido de cada faixa?", "O que muda num mês com muita chuva?", "Por que não resolver com mais motoboys?"],
  },

  {
    id: "audiencia", area: "Dados", t: "Por que o canal parou de crescer?", h: "6 a 8h", time: ["1h", "4 a 6h", "1h", "30min"],
    cli: "Canal Panela de Pressão, receitas no YouTube, cerca de 85 mil inscritos",
    email: { de: "Bia, criadora do canal Panela de Pressão", assunto: "Posto mais e cresço menos", corpo: "Tenho um canal de receitas com uns 85 mil inscritos. Neste ano passei a postar três vídeos por semana, mas as views por vídeo só caem. Não sei se o problema é o tamanho dos vídeos, o tipo de conteúdo ou se é o algoritmo. Te mandei a lista dos vídeos do último semestre e as métricas da primeira semana de cada um, que tirei do YouTube Studio." },
    rest: "A Bia grava e edita sozinha: não dá para postar mais vídeos por semana do que hoje.",
    kit: [
      { f: "videos.csv", d: "Vídeos do semestre com data, título, formato e duração em minutos" },
      { f: "metricas_7dias.csv", d: "Views, CTR, retenção média e inscritos ganhos na primeira semana de cada vídeo" },
    ],
    checks: (x) => [
      { q: "Em média, quantas views um vídeo do canal faz na primeira semana? Considere todos os vídeos e arredonde para um número inteiro.", type: "num", ans: x.media, tol: 1, unit: "views" },
      { q: "Qual formato tem a maior retenção média?", type: "choice", opts: x.opts, ans: x.formatoRet },
      { q: "Entre as receitas completas, qual a retenção média dos vídeos com mais de 15 minutos?", type: "num", ans: x.retLongas, tol: 0.2, unit: "%" },
    ],
    deliver: "code",
    feats: ["Comparar views, retenção e CTR por formato, por vídeo", "Medir a partir de quantos minutos a retenção cai", "Recomendação de calendário para o próximo mês", "Prever views com machine learning", "Analisar as thumbnails com IA", "Painel ao vivo conectado à API do YouTube"],
    crit: ["Compara os formatos pela média por vídeo, não pelo total", "Mostra a diferença de retenção entre receitas completas curtas e longas", "A recomendação cabe em uma página e a Bia entende sem saber estatística"],
    mets: ["Views na primeira semana por vídeo", "Retenção média", "Inscritos ganhos por vídeo"],
    twist: { t: "Parceria com marca", d: "A Bia fechou uma parceria com uma marca de panelas que exige dois vídeos longos patrocinados por mês, de pelo menos 20 minutos." },
    model: {
      prob: "O canal publica mais e cresce menos: as receitas completas longas seguram bem menos a audiência, e o formato mais publicado não é o que mais rende por vídeo.",
      escopo: "Comparação por formato e por duração, usando médias por vídeo, e um calendário para o próximo mês com menos receitas longas e mais receitas rápidas. Previsão com machine learning, análise de thumbnail e painel ao vivo ficaram de fora: com 78 vídeos, uma boa comparação responde à pergunta.",
      metrica: "Views na primeira semana por vídeo, em média móvel de 4 semanas.",
      twist: "Os dois vídeos longos patrocinados ficaram com os temas de melhor retenção, abrindo com a receita pronta nos primeiros 30 segundos. As outras receitas completas passaram a ter no máximo 15 minutos.",
    },
    react: (x) => `${n1(x.retLongas)}% de retenção nos vídeos longos, contra ${n1(x.retCurtas)}% nos curtos… então é ali que a galera desiste.`,
    ai: (x) => ({
      ok: [`O canal publicou ${x.n} vídeos no semestre.`, `"${x.formatoRet}" é o formato com a maior retenção média.`],
      bad: `"${x.topTotal}" é o formato que mais traz views por vídeo: somou ${x.totalTop.toLocaleString("pt-BR")} views na primeira semana.`,
      why: `A IA somou as views de todos os vídeos do formato. Como o canal posta muito mais "${x.topTotal}", o total fica maior, mas por vídeo quem rende mais é "${x.topAvg}": ${x.avgTopAvg.toLocaleString("pt-BR")} views, contra ${x.avgTopTotal.toLocaleString("pt-BR")}.`,
      valid: x.topTotal !== x.topAvg,
    }),
    modelX: (x) => ({
      prob: `O canal publica mais e cresce menos. As receitas completas com mais de 15 minutos seguram ${n1(x.retLongas)}% da audiência, contra ${n1(x.retCurtas)}% das mais curtas, e o formato mais publicado ("${x.topTotal}") rende menos por vídeo que "${x.topAvg}".`,
      metrica: `Views na primeira semana por vídeo, em média móvel de 4 semanas. Hoje a média do semestre é ${x.media.toLocaleString("pt-BR")}.`,
    }),
    twist2: { t: "Shorts em alta", d: "O YouTube começou a mostrar muito mais Shorts na página inicial, e a Bia quer saber se deve trocar tudo por vídeos de 1 minuto.", model: "A recomendação foi testar Shorts por 4 semanas como porta de entrada, com cortes das receitas rápidas, medindo inscritos ganhos por vídeo, sem abandonar o formato que mais segura a audiência." },
    qs: ["Por que comparar os formatos por vídeo e não pelo total?", "Uma retenção menor nos vídeos longos prova que encurtar vai funcionar?", "Como você testaria a recomendação no próximo mês?"],
  },
  // ------------------------------------------------------------------ FRONT-END
  {
    id: "agenda", area: "Front-end", t: "Agendamento sem WhatsApp", h: "8 a 10h", time: ["1h", "6 a 8h", "1h", "30min"],
    cli: "Barbearia Corte Certo, 3 barbeiros",
    email: { de: "Rafa, dono da barbearia", assunto: "Marquei dois clientes no mesmo horário de novo", corpo: "Tudo é marcado por mensagem. Respondo entre um corte e outro, esqueço de confirmar e às vezes coloco dois clientes no mesmo horário. Mando a agenda da semana passada, que passei do caderno para uma planilha, e a lista de serviços." },
    rest: "Os clientes não vão baixar app. Precisa funcionar por um link no celular.",
    kit: [
      { f: "agenda_semana.csv", d: "Agendamentos da semana com barbeiro, horário, serviço e cliente" },
      { f: "servicos.csv", d: "Duração e preço de cada serviço" },
    ],
    checks: (x) => [
      { q: "Quantos agendamentos houve na semana?", type: "num", ans: x.total, tol: 0, unit: "agendamentos" },
      { q: "Quantos conflitos houve? Conte cada par de agendamentos do mesmo barbeiro, no mesmo dia, com horários sobrepostos (use a duração do serviço).", type: "num", ans: x.conf, tol: 0, unit: "conflitos" },
      { q: "Qual barbeiro teve mais minutos ocupados?", type: "choice", opts: ["Rafa", "Diego", "Léo"], ans: x.top },
    ],
    deliver: "web",
    feats: ["Mostrar só os horários livres de cada barbeiro", "Cliente escolhe serviço, horário e informa o nome", "Tela do dono com a agenda do dia", "Programa de fidelidade", "Pagamento online", "Chat entre barbeiros"],
    crit: ["Um horário ocupado nunca aparece como livre, considerando a duração do serviço", "O agendamento leva menos de 1 minuto no celular", "O dono vê a agenda do dia em uma tela"],
    mets: ["Conflitos de agenda por semana", "Mensagens que o dono responde por dia", "Horários vagos por semana"],
    twist: { t: "Mudou a duração", d: "Corte + barba agora leva 50 minutos, não 45. Se a duração estiver fixa no código, a agenda volta a ter conflitos." },
    model: {
      prob: "O dono agenda por mensagem enquanto trabalha, esquece confirmações e marcou 7 clientes em horários já ocupados numa única semana.",
      escopo: "Página por link com horários livres por barbeiro, considerando a duração do serviço, e uma tela de agenda do dia. Fidelidade e pagamento ficaram para depois.",
      metrica: "Conflitos de agenda por semana: de 7 para 0, porque um horário ocupado nunca aparece como livre.",
      twist: "As durações saíram do código e foram para uma configuração de serviços. Mudar para 50 minutos virou uma edição de uma linha.",
    },
    react: (x) => `${x.conf} conflitos numa semana só… era pior do que eu imaginava.`,
    ai: (x) => ({
      ok: [`Foram ${x.total} agendamentos na semana.`, `${x.top} foi o barbeiro com mais minutos ocupados.`],
      bad: x.same === 0 ? "Não houve nenhum conflito: nenhum barbeiro tem dois clientes no mesmo horário." : `Só houve ${x.same} ${x.same === 1 ? "conflito" : "conflitos"}: os horários repetidos do mesmo barbeiro.`,
      why: `A IA só procurou horários de início iguais. Um corte das 10:00 vai até 10:30, então quem foi marcado às 10:15 também está em conflito. Considerando a duração do serviço, são ${x.conf}.`,
      valid: x.same !== x.conf,
    }),
    modelX: (x) => ({
      prob: `O dono agenda por mensagem enquanto trabalha, esquece confirmações e marcou ${x.conf} clientes em horários já ocupados numa única semana.`,
      metrica: `Conflitos de agenda por semana: de ${x.conf} para 0, porque um horário ocupado nunca aparece como livre.`,
    }),
    twist2: { t: "Folga nova", d: "O Léo vai folgar às terças a partir do mês que vem, e alguns clientes já marcaram com ele nesse dia.", model: "As folgas viraram parte da configuração de cada barbeiro, e os agendamentos que caem numa folga aparecem numa lista para o dono remarcar." },
    qs: ["Como você evitou dois agendamentos no mesmo horário?", "O que acontece se dois clientes clicam no mesmo horário ao mesmo tempo?", "Que decisão de interface você testou com alguém?"],
  },
  {
    id: "cardapio", area: "Front-end", t: "Cardápio que mostra o que tem hoje", h: "6 a 8h", time: ["45min", "4 a 6h", "1h", "30min"],
    cli: "Padaria Trigo Bom, balcão e pedidos para retirar",
    email: { de: "Sônia, dona da padaria", assunto: "Cliente pede o que não tem", corpo: "O cardápio é uma foto antiga no Instagram. Toda hora alguém chega pedindo algo que acabou ou perguntando se tem glúten. Queria um cardápio no celular que mostrasse o que tem hoje e os alérgenos. Mando a lista de produtos." },
    rest: "Quem atualiza é a atendente, pelo celular, no meio do movimento.",
    kit: [{ f: "produtos.csv", d: "Produto, categoria, preço, se está disponível hoje e alérgenos" }],
    checks: (x) => [
      { q: "Quantos produtos estão disponíveis hoje?", type: "num", ans: x.disp, tol: 0, unit: "produtos" },
      { q: "Quantos produtos contêm glúten?", type: "num", ans: x.gluten, tol: 0, unit: "produtos" },
      { q: "Quantas categorias o cardápio tem?", type: "num", ans: x.cats, tol: 0, unit: "categorias" },
    ],
    deliver: "web",
    feats: ["Cardápio por categoria, legível no celular", "Indicação clara de alérgenos", "Filtro \"sem glúten\" e \"sem lactose\"", "Carrinho e pagamento online", "Programa de pontos", "Versão em três idiomas"],
    crit: ["Um produto indisponível aparece como esgotado", "Dá para filtrar por alérgeno em um toque", "Carrega rápido numa conexão 3G"],
    mets: ["Pedidos de produtos esgotados por dia", "Perguntas sobre alérgenos no balcão", "Tempo médio de atendimento"],
    twist: { t: "Esgotado sem sumir", d: "A dona não quer que o produto suma quando acabar: quer que apareça \"esgotado, volta às 16h\". A atendente precisa mudar isso em dois toques." },
    model: {
      prob: "O cardápio é uma foto desatualizada: clientes pedem o que acabou e perguntam sobre glúten no balcão, travando a fila.",
      escopo: "Cardápio por categoria com estado de disponibilidade e filtros de alérgenos. Carrinho e pagamento ficaram de fora: os clientes retiram e pagam no balcão.",
      metrica: "Pedidos de produtos esgotados por dia, contados pela atendente numa semana antes e numa depois.",
      twist: "Disponibilidade virou três estados (disponível, esgotado com horário de volta, fora do cardápio), alterados por um botão grande na tela da atendente.",
    },
    react: (x) => `${x.gluten} produtos com glúten? Preciso deixar isso bem claro para os clientes.`,
    ai: (x) => ({
      ok: [`Hoje ${x.disp} produtos estão disponíveis.`, `${x.semAlerg} produtos não têm nenhum alérgeno.`],
      bad: `Só ${x.lactExact} produtos têm lactose.`,
      why: `A IA contou só os produtos em que o alérgeno é exatamente "lactose" e deixou de fora os que têm lactose junto com outro alérgeno, como "glúten; lactose". São ${x.lact}.`,
      valid: x.lactExact !== x.lact,
    }),
    twist2: { t: "Preço que muda toda semana", d: "Com a alta do trigo, a dona vai mudar os preços toda segunda-feira. Hoje isso significaria mexer no código toda semana.", model: "Os preços saíram do código para uma planilha que a dona edita no celular, e o cardápio lê os valores dela ao abrir." },
    qs: ["Como a atendente atualiza o cardápio no meio do movimento?", "Que cuidado de acessibilidade você teve?", "Por que não fazer carrinho e pagamento?"],
  },
  {
    id: "inscricoes", area: "Front-end", t: "Inscrição de voluntários sem papel", h: "6 a 8h", time: ["45min", "4 a 6h", "1h", "30min"],
    cli: "ONG Mãos Dadas, projetos sociais no bairro",
    email: { de: "Patrícia, coordenadora da ONG", assunto: "Ficha de papel não dá mais", corpo: "As inscrições de voluntários são em ficha de papel, e alguém digita depois. Vem e-mail errado, gente inscrita duas vezes, e perco tempo ligando para corrigir. Mando as inscrições do último mutirão, do jeito que foram digitadas." },
    rest: "Muitos voluntários se inscrevem pelo celular, com internet fraca.",
    kit: [{ f: "inscricoes_papel.csv", d: "Inscrições digitadas das fichas: nome, telefone, e-mail, área e disponibilidade" }],
    checks: (x) => [
      { q: "Quantas linhas têm e-mail inválido? Considere inválido o e-mail sem @, com espaço ou sem um ponto depois do @.", type: "num", ans: x.inval, tol: 0, unit: "e-mails" },
      { q: "Quantas inscrições são repetidas? Conte as linhas a mais com o mesmo telefone.", type: "num", ans: x.dup, tol: 0, unit: "repetidas" },
      { q: "Qual área recebeu mais inscrições?", type: "choice", opts: ["Reforço escolar", "Cozinha comunitária", "Eventos", "Comunicação"], ans: x.top },
    ],
    deliver: "web",
    feats: ["Formulário com validação de e-mail e telefone na hora", "Aviso de inscrição já existente pelo telefone", "Lista de inscritos por área para a coordenação", "Login com redes sociais", "Certificado automático de horas", "Chat entre voluntários"],
    crit: ["E-mail e telefone inválidos são apontados antes de enviar, com mensagem clara", "Uma segunda inscrição com o mesmo telefone é identificada", "O formulário funciona bem no celular e com leitor de tela"],
    mets: ["Inscrições com dados errados", "Inscrições duplicadas", "Tempo gasto pela coordenação corrigindo dados"],
    twist: { t: "Internet que cai", d: "No último mutirão, metade das pessoas perdeu o que tinha preenchido porque a internet caiu. O formulário precisa guardar o rascunho e avisar se o envio falhar." },
    model: {
      prob: "A ficha de papel gera 8 e-mails inválidos e 6 inscrições repetidas em 86 linhas, e a coordenação perde horas ligando para corrigir.",
      escopo: "Formulário acessível com validação na hora e detecção de telefone repetido, e uma lista por área. Login e certificados ficaram de fora.",
      metrica: "Inscrições com dados errados: de 8 em 86 para zero nos campos validados.",
      twist: "O rascunho passou a ser salvo no navegador a cada campo, com uma mensagem clara e um botão para tentar de novo quando o envio falha.",
    },
    react: (x) => `${x.inval} e-mails errados! É por isso que eu passo a tarde ligando para corrigir.`,
    ai: (x) => ({
      ok: [`${x.top} foi a área com mais inscrições.`, `A planilha tem ${x.total} linhas.`],
      bad: x.dupName !== x.dup
        ? (x.dupName ? `Há ${x.dupName} inscrições repetidas: são os nomes que aparecem mais de uma vez.` : "Não há inscrições repetidas: nenhum nome aparece duas vezes.")
        : `Só ${x.noAt} e-mails estão errados: os que não têm @.`,
      why: x.dupName !== x.dup
        ? `Nome não identifica a pessoa: há voluntários diferentes com o mesmo nome, e a mesma pessoa pode escrever o nome de outro jeito. Pelo telefone, as inscrições repetidas são ${x.dup}.`
        : `A IA só procurou e-mails sem @. Também estão errados os que têm espaço ou não têm ponto depois do @. São ${x.inval}.`,
      valid: x.dupName !== x.dup || x.noAt !== x.inval,
    }),
    modelX: (x) => ({
      prob: `A ficha de papel gera ${x.inval} e-mails inválidos e ${x.dup} inscrições repetidas em ${x.total} linhas, e a coordenação perde horas ligando para corrigir.`,
      metrica: `Inscrições com dados errados: de ${x.inval} em ${x.total} para zero nos campos validados.`,
    }),
    twist2: { t: "Voluntários menores de idade", d: "Adolescentes de 16 e 17 anos querem ajudar no reforço escolar, mas precisam da autorização de um responsável.", model: "O formulário pergunta a data de nascimento e, abaixo de 18 anos, pede o contato do responsável e marca a inscrição como pendente até a autorização chegar." },
    qs: ["Como você validou o e-mail sem irritar quem preenche?", "Que cuidados de acessibilidade o formulário tem?", "Onde o rascunho fica salvo e por quanto tempo?"],
  },

  {
    id: "cineclube", area: "Front-end", t: "Programação do cinema no celular", h: "6 a 8h", time: ["45min", "4 a 6h", "1h", "30min"],
    cli: "Cineclube Sessão da Vila, sala de 80 lugares mantida por voluntários",
    email: { de: "Marta, coordenadora do cineclube", assunto: "Ninguém acha a programação", corpo: "A programação do mês só existe como imagem no Instagram. As pessoas perguntam o horário por mensagem o dia inteiro, chegam na sessão errada (queriam a legendada e pegaram a dublada) e quem precisa de acessibilidade não sabe que temos sessões com legenda descritiva e audiodescrição. Te mandei a planilha de novembro, com os ingressos vendidos." },
    rest: "Quem atualiza a programação são voluntários sem conhecimento técnico. Sem custo mensal de hospedagem.",
    kit: [{ f: "programacao_novembro.csv", d: "Sessões de novembro com filme, horário, versão, classificação, acessibilidade e ingressos vendidos" }],
    checks: (x) => [
      { q: "Quantas sessões a programação de novembro teve?", type: "num", ans: x.n, tol: 0, unit: "sessões" },
      { q: "Quantas sessões tiveram algum recurso de acessibilidade (legenda descritiva ou audiodescrição)?", type: "num", ans: x.acess, tol: 0, unit: "sessões" },
      { q: "Qual filme teve a maior ocupação média por sessão?", type: "choice", opts: x.opts, ans: x.top },
    ],
    deliver: "web",
    feats: ["Programação por dia, com horário, versão e classificação", "Filtro por acessibilidade (legenda descritiva e audiodescrição)", "Aviso de sessão quase lotada", "Venda de ingressos online", "Área de login para sócios", "Resenhas e notas dos filmes"],
    crit: ["No celular, dá para saber o que passa hoje e a que horas em menos de 10 segundos", "As sessões com acessibilidade são fáceis de achar, e a página funciona com leitor de tela", "Atualizar a programação não exige mexer no código"],
    mets: ["Mensagens perguntando horário por semana", "Pessoas que chegam a uma sessão lotada", "Público das sessões com acessibilidade"],
    twist: { t: "Mostra especial", d: "O cineclube vai receber uma mostra de cinema latino-americano de 5 dias, com sessões extras de manhã e debate depois de alguns filmes." },
    model: {
      prob: "A programação só existe como imagem no Instagram: não dá para buscar, o leitor de tela não lê, e a equipe responde dezenas de mensagens perguntando horário. As sessões com acessibilidade quase não são encontradas.",
      escopo: "Página com a programação por dia, filtros de acessibilidade e de versão e aviso de sessão quase lotada, lida de uma planilha que os voluntários já usam. Venda online, login e resenhas ficaram de fora.",
      metrica: "Mensagens perguntando horário por semana. Conte no Instagram nas 4 semanas antes e nas 4 depois do lançamento.",
      twist: "Cada linha da planilha ganhou um tipo (sessão, debate ou mostra), e a mostra virou um filtro da mesma página, sem mudar a estrutura.",
    },
    react: (x) => `Só ${x.acess} das ${x.n} sessões tiveram acessibilidade, e quase ninguém ficou sabendo. É o que mais perguntam.`,
    ai: (x) => ({
      ok: [`Novembro teve ${x.n} sessões.`, `"${x.top}" foi o filme com a maior ocupação média.`],
      bad: `Em média, o cineclube ocupou ${n1(x.wrong)}% dos lugares em novembro.`,
      why: `A IA tirou a média da ocupação de cada filme, como se todos tivessem o mesmo número de sessões. O certo é somar os ingressos vendidos e dividir pelos lugares de todas as sessões: ${n1(x.ocup)}%.`,
      valid: x.wrong !== x.ocup,
    }),
    modelX: (x) => ({ prob: `A programação só existe como imagem no Instagram: não dá para buscar, o leitor de tela não lê, e a equipe responde dezenas de mensagens perguntando horário. Das ${x.n} sessões de novembro, ${x.acess} tiveram acessibilidade e quase ninguém soube.` }),
    twist2: { t: "Sessão cancelada", d: "Às vezes o projetor quebra e uma sessão é cancelada em cima da hora. Hoje quem já saiu de casa só descobre na porta.", model: "Cada sessão ganhou um status (confirmada ou cancelada), mostrado em destaque, e a planilha virou a única fonte: mudou lá, mudou na página." },
    qs: ["Como os voluntários atualizam a programação sem mexer no código?", "Como você testou a acessibilidade da página?", "Por que você não fez venda de ingressos?"],
  },
  // ------------------------------------------------------------------ BACK-END
  {
    id: "fila", area: "Back-end", t: "Fila de pedidos que não se perde", h: "10 a 14h", time: ["1h", "8 a 12h", "1h", "30min"],
    cli: "Lanchonete Ponto X, pedidos no balcão e por app de entrega",
    email: { de: "Jorge, dono da lanchonete", assunto: "A cozinha se perde no almoço", corpo: "Os pedidos chegam pelo balcão e pelo app de entrega e são anotados em papel. No almoço a cozinha perde a ordem, lanche sai trocado e o app me dá nota baixa. Mando todos os pedidos da última sexta." },
    rest: "A cozinha tem um tablet antigo. A internet cai às vezes.",
    kit: [{ f: "pedidos_sexta.csv", d: "200 pedidos com canal, hora de chegada, hora de pronto, itens e se teve erro" }],
    checks: (x) => [
      { q: "Quantos pedidos tiveram erro?", type: "num", ans: x.erros, tol: 0, unit: "pedidos" },
      { q: "Qual o tempo médio entre o pedido chegar e ficar pronto, em minutos?", type: "num", ans: x.media, tol: 0.2, unit: "min" },
      { q: "Em qual faixa de 30 minutos chegaram mais pedidos?", type: "choice", opts: x.opts, ans: x.pico },
    ],
    deliver: "code",
    feats: ["API que recebe pedidos dos dois canais numa fila única", "Status do pedido: recebido, preparando, pronto", "Tela da cozinha com a fila em ordem de chegada", "Previsão de demanda com machine learning", "Cardápio com fotos", "Cupons de desconto"],
    crit: ["Pedidos de canais diferentes entram na mesma fila, em ordem de chegada", "Mudar o status atualiza a tela da cozinha", "Um pedido recebido não se perde se a internet cair"],
    mets: ["Pedidos com erro por dia", "Tempo médio de preparo no pico", "Reclamações por semana no app"],
    twist: { t: "Pedidos duplicados", d: "Quando a internet oscila, o app de entrega reenvia o mesmo pedido, com o mesmo id externo. A API precisa ignorar duplicados sem perder pedidos novos." },
    model: {
      prob: "Pedidos de dois canais anotados em papel: 22 de 200 saíram errados numa sexta, concentrados no pico das 12:30.",
      escopo: "API de fila única com status e uma tela de cozinha. Previsão de demanda e cupons ficaram de fora: o problema é ordem e registro.",
      metrica: "Pedidos com erro por dia, comparando a sexta do arquivo com uma sexta usando a fila.",
      twist: "A API passou a ser idempotente: o id externo do app é único no banco, e um reenvio devolve o pedido já existente em vez de criar outro.",
    },
    react: (x) => `O pico é mesmo entre ${x.pico.split("–")[0]} e ${x.pico.split("–")[1]}. É quando tudo desanda na cozinha.`,
    ai: (x) => ({
      ok: [`${x.erros} pedidos saíram com erro.`, `Em média, um pedido leva ${n1(x.media)} minutos para ficar pronto.`],
      bad: `No almoço (das 11:45 às 13:00), a taxa de erro é de ${n1(x.wrongPeakRate)}%.`,
      why: `A IA dividiu os ${x.errPeak} erros do almoço pelos 200 pedidos do dia, não pelos ${x.nPeak} pedidos que chegaram nesse horário. A taxa no almoço é ${n1(x.peakRate)}%.`,
      valid: x.wrongPeakRate !== x.peakRate,
    }),
    modelX: (x) => ({ prob: `Pedidos de dois canais anotados em papel: ${x.erros} de 200 saíram errados numa sexta, concentrados no almoço, com pico entre ${x.pico.split("–")[0]} e ${x.pico.split("–")[1]}.` }),
    twist2: { t: "Pedido cancelado", d: "O app de entrega agora deixa o cliente cancelar até 5 minutos depois de pedir. A cozinha não pode preparar um pedido cancelado.", model: "A API ganhou o status \"cancelado\", aceito só antes de \"preparando\", e a tela da cozinha tira o pedido da fila na hora." },
    qs: ["Como você garantiu a ordem dos pedidos?", "O que acontece se dois pedidos chegam no mesmo segundo?", "Como você testou a queda de internet?"],
  },
  {
    id: "clinica", area: "Back-end", t: "Lembrete que reduz faltas", h: "8 a 12h", time: ["1h", "6 a 10h", "1h", "30min"],
    cli: "Clínica Bem Viver, quatro especialidades",
    email: { de: "Dra. Renata, diretora da clínica", assunto: "Consulta vazia é prejuízo", corpo: "Muitos pacientes faltam sem avisar, e a vaga fica vazia enquanto outros esperam semanas. Hoje a recepção liga para confirmar quando dá tempo. Mando as consultas de setembro e outubro." },
    rest: "Sem dados de saúde nas mensagens: só nome, data, hora e especialidade.",
    kit: [{ f: "consultas.csv", d: "500 consultas com especialidade, se o paciente confirmou e se compareceu" }],
    checks: (x) => [
      { q: "Qual a taxa de faltas geral, em %?", type: "num", ans: x.taxa, tol: 0.2, unit: "%" },
      { q: "Entre quem não confirmou, qual a taxa de faltas, em %?", type: "num", ans: x.naoConf, tol: 0.2, unit: "%" },
      { q: "Qual especialidade tem a maior taxa de faltas?", type: "choice", opts: ["Clínica geral", "Pediatria", "Dermatologia", "Ortopedia"], ans: x.pior },
    ],
    deliver: "code",
    feats: ["Agendar lembretes 48h e 24h antes da consulta", "Resposta de confirmação ou cancelamento", "Liberar a vaga cancelada para a lista de espera", "Prontuário eletrônico", "Teleconsulta", "Pagamento online"],
    crit: ["Cada consulta gera os lembretes no horário certo", "Um cancelamento libera a vaga automaticamente", "Nenhuma mensagem leva dados de saúde"],
    mets: ["Taxa de faltas", "Vagas reaproveitadas por semana", "Horas da recepção ligando para confirmar"],
    twist: { t: "Limite de mensagens", d: "O número de WhatsApp da clínica só pode enviar 250 mensagens por dia. Os lembretes precisam ser priorizados: quem tem mais chance de faltar recebe primeiro." },
    model: {
      prob: "1 em cada 7 consultas fica vazia por falta sem aviso. Entre quem não confirma, as faltas passam de 25%, e a recepção não dá conta de ligar para todos.",
      escopo: "Serviço que agenda lembretes, recebe a confirmação ou o cancelamento e libera a vaga para a lista de espera. Prontuário e teleconsulta ficaram de fora.",
      metrica: "Taxa de faltas: a meta é aproximar quem não confirmava de quem confirmava.",
      twist: "Os lembretes entraram numa fila com prioridade (sem confirmação e especialidade com mais faltas primeiro), respeitando o limite diário.",
    },
    react: (x) => `${n1(x.naoConf)}% de quem não confirma acaba faltando… isso explica a agenda vazia.`,
    ai: (x) => ({
      ok: [`A taxa de faltas geral é de ${n1(x.taxa)}%.`, `${x.pior} é a especialidade com mais faltas.`],
      bad: `Quem confirma a consulta falta só ${n1(x.wrongConf)}% das vezes.`,
      why: `A IA dividiu as faltas de quem confirmou pelas 500 consultas, não pelas ${x.nConf} consultas confirmadas. Quem confirma falta ${n1(x.confRate)}% das vezes.`,
      valid: x.wrongConf !== x.confRate,
    }),
    modelX: (x) => ({ prob: `1 em cada ${Math.round(100 / x.taxa)} consultas fica vazia por falta sem aviso. Entre quem não confirma, as faltas chegam a ${n1(x.naoConf)}%, e a recepção não dá conta de ligar para todos.` }),
    twist2: { t: "Paciente sem WhatsApp", d: "Parte dos pacientes, principalmente os mais velhos, não usa WhatsApp e só atende ligação.", model: "Cada paciente tem um canal preferido. Quem não usa WhatsApp entra numa lista diária de ligações para a recepção, ordenada pelo risco de falta." },
    qs: ["Como você garante que o lembrete sai no horário mesmo se o servidor reiniciar?", "Como funciona a prioridade com o limite de 250?", "Que cuidados você teve com dados pessoais?"],
  },
  {
    id: "conciliacao", area: "Back-end", t: "Pagamento que não bate", h: "8 a 12h", time: ["1h", "6 a 10h", "1h", "30min"],
    cli: "Loja Casa Viva, e-commerce de decoração",
    email: { de: "Bruno, sócio da loja", assunto: "O caixa não fecha", corpo: "No fim do mês, o que a loja diz que vendeu não bate com o que o gateway de pagamento mostra. Tem pedido marcado como pago que não aparece no extrato, e acho que tem cobrança em dobro. Mando os pedidos e o extrato de novembro." },
    rest: "O gateway avisa os pagamentos por webhook, e às vezes avisa mais de uma vez.",
    kit: [
      { f: "pedidos_loja.csv", d: "150 pedidos com valor e status na loja" },
      { f: "extrato_gateway.csv", d: "Transações aprovadas no gateway, com o pedido de origem" },
    ],
    checks: (x) => [
      { q: "Quantos pedidos estão como pagos na loja mas não aparecem no gateway?", type: "num", ans: x.sem, tol: 0, unit: "pedidos" },
      { q: "Qual o valor total desses pedidos, em reais?", type: "num", ans: x.valor, tol: 0.01, unit: "R$" },
      { q: "Quantas transações a mais existem para pedidos já registrados no gateway (duplicadas)?", type: "num", ans: x.dup, tol: 0, unit: "transações" },
    ],
    deliver: "code",
    feats: ["Rotina que cruza pedidos e transações e aponta divergências", "Endpoint de webhook que ignora avisos repetidos", "Relatório diário de divergências", "Painel financeiro completo", "Emissão de nota fiscal", "Previsão de faturamento"],
    crit: ["Pedidos pagos sem transação aparecem no relatório", "Um webhook repetido não gera um segundo pagamento", "O relatório roda todo dia sem intervenção"],
    mets: ["Divergências por mês", "Valor em reais não conciliado", "Horas gastas fechando o caixa"],
    twist: { t: "Avisos fora de ordem", d: "O gateway passou a mandar os avisos fora de ordem: às vezes \"estornado\" chega antes de \"aprovado\". O status final não pode depender da ordem de chegada." },
    model: {
      prob: "O caixa não fecha: 5 pedidos pagos na loja (R$ 723,94) não existem no gateway, e há 4 transações duplicadas por avisos repetidos.",
      escopo: "Rotina diária de conciliação com relatório de divergências e um webhook idempotente. Nota fiscal e painel financeiro ficaram de fora.",
      metrica: "Valor não conciliado por mês: de R$ 723,94 em novembro para zero divergências sem explicação.",
      twist: "Cada aviso passou a ser gravado como evento com data do gateway, e o status final é calculado pela ordem real dos eventos, não pela ordem de chegada.",
    },
    react: (x) => `R$ ${brl(x.valor)} sem registro? Era exatamente isso que não fechava!`,
    ai: (x) => ({
      ok: [`${x.sem} pedidos pagos na loja não aparecem no gateway.`, `Há ${x.dup} transações duplicadas no gateway.`],
      bad: `As cobranças em dobro somam R$ ${brl(x.wrongDupValor)} a mais.`,
      why: `A IA somou as duas transações de cada pedido duplicado. O valor cobrado a mais é só o das cópias: R$ ${brl(x.dupValor)}.`,
      valid: x.wrongDupValor !== x.dupValor,
    }),
    modelX: (x) => ({
      prob: `O caixa não fecha: ${x.sem} pedidos pagos na loja (R$ ${brl(x.valor)}) não existem no gateway, e há ${x.dup} transações duplicadas por avisos repetidos.`,
      metrica: `Valor não conciliado por mês: de R$ ${brl(x.valor)} em novembro para zero divergências sem explicação.`,
    }),
    twist2: { t: "Pagamento com dois cartões", d: "A loja passou a aceitar pagamento dividido em dois cartões. Agora um pedido pode ter duas transações legítimas.", model: "A conciliação passou a somar as transações de cada pedido e comparar com o valor do pedido. Duplicada é só a transação repetida com o mesmo id do gateway." },
    qs: ["Como você tornou o webhook idempotente?", "O que acontece se a rotina falhar no meio?", "Como você testou os eventos fora de ordem?"],
  },

  {
    id: "produtora", area: "Back-end", t: "Vídeo aprovado sem se perder no WhatsApp", h: "8 a 12h", time: ["1h", "6 a 10h", "1h", "30min"],
    cli: "Quadro a Quadro, produtora de vídeos para pequenas marcas, 4 editores",
    email: { de: "Camila, sócia da produtora", assunto: "Ninguém sabe em que pé está cada vídeo", corpo: "Os clientes pedem ajuste por WhatsApp, e-mail e até áudio. Os pedidos se perdem entre uma versão e outra, já editamos em cima do corte errado, e muito projeto passa do prazo sem ninguém saber se está parado aqui ou esperando o cliente. Te mandei os projetos de setembro a novembro e o histórico de versões de cada um." },
    rest: "Os vídeos ficam no Google Drive. O sistema não guarda arquivo de vídeo, só links.",
    kit: [
      { f: "projetos.csv", d: "40 projetos com cliente, tipo de vídeo, editor, início e prazo de entrega" },
      { f: "versoes.csv", d: "Cada versão enviada, quando o cliente respondeu, a resposta e quantos ajustes pediu" },
    ],
    checks: (x) => [
      { q: "Quantos projetos foram aprovados depois do prazo de entrega?", type: "num", ans: x.atrasados, tol: 0, unit: "projetos" },
      { q: "Em média, quantas versões cada projeto precisou até a aprovação?", type: "num", ans: x.rodadas, tol: 0.05, unit: "versões" },
      { q: "Qual tipo de vídeo precisa de mais versões, em média?", type: "choice", opts: x.opts, ans: x.tipoTop },
    ],
    deliver: "code",
    feats: ["Cadastro de projetos com prazo e editor responsável", "Envio de versões com link e registro da resposta do cliente", "Status que mostra se o projeto espera a produtora ou o cliente", "Alerta de projeto com prazo em risco", "Player com comentários no tempo exato do vídeo", "Faturamento e notas fiscais"],
    crit: ["Cada projeto mostra a versão atual e quem está com a vez: produtora ou cliente", "A resposta do cliente fica registrada na versão certa", "Projetos com prazo em risco aparecem numa lista diária"],
    mets: ["Projetos aprovados depois do prazo", "Versões por projeto até a aprovação", "Dias esperando resposta do cliente"],
    twist: { t: "Limite de rodadas no contrato", d: "A produtora vai limitar o contrato a 2 rodadas de ajuste. A partir da terceira, a rodada é cobrada à parte, e o sistema precisa saber disso." },
    model: {
      prob: "Muitos projetos passam do prazo. Os pedidos de ajuste chegam por vários canais, se perdem entre versões, e ninguém sabe se o projeto está parado na produtora ou esperando o cliente.",
      escopo: "API de projetos, versões e respostas do cliente, com o status de quem está com a vez e um alerta de prazo. Player com comentários, upload de vídeo e faturamento ficaram de fora: o vídeo continua no Drive e a API guarda o link.",
      metrica: "Projetos aprovados depois do prazo, por mês.",
      twist: "Cada projeto ganhou o limite de rodadas do contrato. Da terceira versão em diante, a rodada é marcada como extra e entra num relatório de cobrança.",
    },
    react: (x) => `${x.atrasados} projetos atrasados em três meses… e cada um foi um cliente irritado no WhatsApp.`,
    ai: (x) => ({
      ok: [`A produtora tocou ${x.P} projetos no período.`, `Os vídeos do tipo ${x.tipoTop} são os que mais voltam para ajuste.`],
      bad: `Só ${n1(x.wrongPrimeira)}% dos projetos foram aprovados na primeira versão.`,
      why: `A IA dividiu os projetos aprovados de primeira pelo total de versões (${x.nV}), não pelo total de projetos (${x.P}). Foram ${x.primeiraN} projetos aprovados de primeira: ${n1(x.primeira)}%.`,
      valid: x.wrongPrimeira !== x.primeira,
    }),
    modelX: (x) => ({
      prob: `${x.atrasados} de ${x.P} projetos foram aprovados depois do prazo, com ${n1(x.rodadas)} versões por projeto em média. Os pedidos de ajuste chegam por vários canais, se perdem entre versões, e ninguém sabe se o projeto está parado na produtora ou esperando o cliente.`,
      metrica: `Projetos aprovados depois do prazo: hoje ${x.atrasados} de ${x.P} em três meses.`,
    }),
    twist2: { t: "Prazo que espera o cliente", d: "Muitos atrasos acontecem porque o cliente leva dias para responder. A Camila quer que o prazo pare de contar enquanto o projeto espera o cliente.", model: "O prazo passou a contar só o tempo em que o projeto esteve com a produtora: a API soma os intervalos de cada status, a partir das datas de envio e de resposta de cada versão." },
    qs: ["Como você define em que status o projeto está?", "O que acontece se o cliente responder duas vezes à mesma versão?", "Por que a API não guarda os vídeos?"],
  },
  // ------------------------------------------------------------------ PRODUTO
  {
    id: "roadmap", area: "Produto", t: "O que construir primeiro?", h: "4 a 6h", time: ["1h", "2 a 3h", "1h", "30min"],
    cli: "ONG Livro Aberto, biblioteca comunitária com um voluntário dev",
    email: { de: "Teresa, coordenadora da biblioteca", assunto: "Dez pedidos, um voluntário", corpo: "Recebemos dez pedidos de melhoria para o sistema de empréstimos e só temos o Caio, voluntário, 6 horas por semana. Ele começa várias coisas e não termina nenhuma. Mando a lista de pedidos e os números de empréstimos de 2025." },
    rest: "Sem orçamento. Tudo precisa caber nas horas do voluntário.",
    kit: [
      { f: "pedidos_funcionalidades.csv", d: "Dez pedidos com quem pediu, alcance, impacto, confiança e esforço" },
      { f: "emprestimos_2025.csv", d: "Empréstimos e devoluções com atraso por mês" },
    ],
    checks: (x) => [
      { q: "Qual foi a taxa de devoluções com atraso em 2025, em %? (total com atraso ÷ total de empréstimos)", type: "num", ans: x.taxa, tol: 0.1, unit: "%" },
      { q: "Quantas horas de voluntário existem num trimestre de 13 semanas?", type: "num", ans: 78, tol: 0, unit: "horas" },
      { q: "Qual pedido tem a maior nota RICE? (alcance × impacto × confiança ÷ esforço)", type: "choice", opts: ["P01", "P02", "P03", "P04", "P08"], ans: x.top },
    ],
    deliver: "product", links: ["Planilha com a nota RICE dos 10 pedidos", "Roadmap do trimestre (uma página)"],
    feats: ["Pontuar os 10 pedidos com RICE", "Escolher o que cabe no trimestre e justificar", "Roadmap de uma página", "Reescrever o sistema inteiro", "Pesquisa com todos os leitores", "Contratar uma agência"],
    crit: ["Cada pedido tem nota e justificativa", "O que foi escolhido cabe nas horas disponíveis", "Alguém de fora entende o roadmap em 2 minutos"],
    mets: ["Devoluções com atraso por mês", "Pedidos entregues por trimestre", "Horas de voluntário em trabalho abandonado"],
    twist: { t: "Menos horas", d: "O Caio avisou que, a partir do mês que vem, só terá 3 horas por semana. Refaça o roadmap e escreva a mensagem para quem teve o pedido adiado." },
    model: {
      prob: "Um voluntário com 78 horas no trimestre recebe 10 pedidos e não termina nenhum, enquanto 21,5% dos livros voltam com atraso.",
      escopo: "RICE dos 10 pedidos e um roadmap com P01 (lembrete por WhatsApp, 12h) e P02 (renovação pelo celular, 10h). O app próprio (P06, 120h) e o catálogo (P03, 40h) não cabem.",
      metrica: "Taxa de devolução com atraso: o lembrete ataca direto esse número.",
      twist: "Com 39 horas, ficaram P01, P02 e P04 (6h, relatório para doadores, que mantém a ONG de pé). A mensagem para a diretoria explica o adiamento do app com os números.",
    },
    ai: (x) => ({
      ...(x.media !== x.taxa ? {
        ok: [`${x.top} tem a maior nota RICE.`, "O Caio tem 78 horas de trabalho no trimestre."],
        bad: `A taxa de devoluções com atraso em 2025 foi de ${n1(x.media)}%.`,
        why: `A IA tirou a média das taxas de cada mês, como se todos os meses tivessem o mesmo número de empréstimos. O certo é dividir o total de atrasos pelo total de empréstimos: ${n1(x.taxa)}%.`,
      } : {
        ok: [`${x.top} tem a maior nota RICE.`, `${n1(x.taxa)}% dos livros voltaram com atraso em 2025.`],
        bad: "Com 6 horas por semana, o Caio tem 72 horas de trabalho no trimestre.",
        why: "A IA contou 12 semanas, mas o trimestre tem 13: são 78 horas. Parece pouco, mas 6 horas a mais cabem um pedido inteiro, como o P02.",
      }),
      valid: true,
    }),
    modelX: (x) => ({ prob: `Um voluntário com 78 horas no trimestre recebe 10 pedidos e não termina nenhum, enquanto ${n1(x.taxa)}% dos livros voltam com atraso.` }),
    twist2: { t: "Doação com condição", d: "Um doador ofereceu R$ 5 mil, mas só se o catálogo online (P03) sair neste trimestre. E o Caio vai ficar 4 semanas fora.", model: "Com 9 semanas, sobram 54 horas: entram P01 (12h) e P03 (40h), e P02 fica para o próximo trimestre. A troca foi explicada à diretoria comparando a doação com o que se perde adiando a renovação." },
    qs: ["Por que RICE e não outro método?", "Como você explicou o \"não\" para a diretoria?", "Como saberia que errou a prioridade?"],
  },
  {
    id: "onboarding", area: "Produto", t: "Onde o aluno desiste?", h: "4 a 6h", time: ["1h", "2 a 3h", "1h", "30min"],
    cli: "App Estuda+, preparação para o vestibular",
    email: { de: "Felipe, CEO do Estuda+", assunto: "Muita gente baixa, pouca gente fica", corpo: "Dez mil pessoas baixaram o app em outubro, mas só umas centenas continuam estudando um mês depois. O time quer fazer gamificação, ranking e mais conteúdo. Antes, quero entender onde estamos perdendo as pessoas. Mando o funil de outubro e alguns comentários da loja." },
    rest: "O time tem um designer e dois devs. Cabe uma mudança grande por mês.",
    kit: [
      { f: "funil_outubro.csv", d: "Usuários em cada etapa, do download à semana 4" },
      { f: "comentarios_loja.csv", d: "Notas e comentários da loja de apps" },
    ],
    checks: (x) => [
      { q: "Dos que criaram conta, quantos % assistiram à 1ª aula?", type: "num", ans: x.conv, tol: 0.1, unit: "%" },
      { q: "Em qual etapa está a maior queda proporcional em relação à etapa anterior?", type: "choice", opts: ["2. Criou conta", "4. Fez o teste de nivelamento", "6. Voltou na semana 2", "7. Ativo na semana 4"], ans: x.maior },
      { q: "Quantos % dos que baixaram o app estão ativos na semana 4?", type: "num", ans: x.ativos, tol: 0.1, unit: "%" },
    ],
    deliver: "product", links: ["Análise do funil com o diagnóstico", "Proposta de experimento (uma página)"],
    feats: ["Diagnóstico do funil com a maior queda", "Hipótese ligada aos comentários dos usuários", "Experimento com métrica de sucesso e duração", "Gamificação completa", "Ranking entre alunos", "Dobrar o conteúdo"],
    crit: ["O diagnóstico aponta uma etapa com números", "A hipótese usa evidência dos comentários", "O experimento diz o que mede, por quanto tempo e o que conta como sucesso"],
    mets: ["Conversão de conta criada para 1ª aula", "Retenção na semana 4", "Tempo até a 1ª aula"],
    twist: { t: "Mais tráfego chegando", d: "O marketing vai dobrar o investimento em anúncios no mês que vem. Seu experimento precisa estar no ar antes disso, ou o dinheiro vai encher um funil furado." },
    model: {
      prob: "Só 6,4% de quem baixa o app está ativo na semana 4, e a maior queda está no teste de nivelamento: 55% desistem ali, e os comentários reclamam do tamanho do teste.",
      escopo: "Um experimento: teste de nivelamento opcional ou com 10 perguntas, contra o atual. Gamificação e ranking ficaram para depois, porque atacam etapas com queda menor.",
      metrica: "Conversão de conta criada para 1ª aula, hoje em 31,5%.",
      twist: "O experimento foi cortado para caber em 2 semanas (só encurtar o teste) e entrar no ar antes da campanha, com a meta de chegar a 45%.",
    },
    react: (x) => `${x.maiorQueda}% desistem na etapa "${x.maior.replace(/^\d+\. /, "")}"? Nunca imaginei.`,
    ai: (x) => ({
      ok: [`Só ${n1(x.ativos)}% de quem baixou o app está ativo na semana 4.`, `A maior queda é na etapa "${x.maior.replace(/^\d+\. /, "")}": ${x.maiorQueda}% desistem ali.`],
      bad: `${n1(x.conv)}% de quem baixa o app chega à 1ª aula.`,
      why: `A IA usou quem criou conta como base, não quem baixou. De quem baixou o app, só ${n1(x.aulaBaixou)}% chegam à 1ª aula.`,
      valid: x.conv !== x.aulaBaixou,
    }),
    modelX: (x) => ({
      prob: `Só ${n1(x.ativos)}% de quem baixa o app está ativo na semana 4, e a maior queda está no teste de nivelamento: ${x.maiorQueda}% desistem ali, e os comentários reclamam do tamanho do teste.`,
      metrica: `Conversão de conta criada para 1ª aula, hoje em ${n1(x.conv)}%.`,
    }),
    twist2: { t: "A escola parceira exige o teste", d: "Uma escola parceira, que traz 20% dos alunos, exige que os alunos dela façam o teste de nivelamento completo.", model: "O experimento ficou só para quem não vem da escola parceira. Para os alunos da escola, o teste completo continua, mas pode ser feito depois da 1ª aula." },
    qs: ["Por que atacar o teste e não a semana 2?", "Como você mediria se o teste curto piora o nivelamento?", "O que diria ao time que queria gamificação?"],
  },
  {
    id: "nps", area: "Produto", t: "Um problema, R$ 2 mil", h: "4 a 6h", time: ["1h", "2 a 3h", "1h", "30min"],
    cli: "Mercadinho Bom Preço, bairro residencial",
    email: { de: "Seu Antônio, dono do mercadinho", assunto: "Fiz uma pesquisa e não sei o que fazer", corpo: "Pedi para os clientes darem uma nota de 0 a 10 e falarem o que melhorar. Vieram 120 respostas. Tenho R$ 2 mil para investir este mês e quero resolver o que mais incomoda. Mando as respostas já com o tema de cada comentário." },
    rest: "Orçamento de R$ 2 mil e uma única ação neste mês.",
    kit: [{ f: "pesquisa_clientes.csv", d: "120 respostas com nota de 0 a 10 e o tema do comentário" }],
    checks: (x) => [
      { q: "Qual o NPS do mercadinho? (% de notas 9–10 menos % de notas 0–6, arredondado)", type: "num", ans: x.nps, tol: 0, unit: "pontos" },
      { q: "Qual tema é o mais citado pelos detratores (notas 0 a 6)?", type: "choice", opts: themeOpts(x.tema), ans: x.tema },
      { q: "Quantos % das respostas são de promotores?", type: "num", ans: x.prom, tol: 0.1, unit: "%" },
    ],
    deliver: "product", links: ["Análise da pesquisa (planilha ou documento)", "Recomendação de uma página para o dono"],
    feats: ["NPS e temas por grupo (promotores, neutros, detratores)", "Uma recomendação com custo dentro de R$ 2 mil", "Como medir se funcionou", "Reforma completa da loja", "App de fidelidade", "Nova pesquisa com 1.000 pessoas"],
    crit: ["O NPS e o tema principal dos detratores estão corretos", "A recomendação cabe em R$ 2 mil e em uma ação", "Existe um jeito simples de medir o resultado no mês seguinte"],
    mets: ["NPS", "Tempo médio na fila do caixa", "% de detratores que citam fila"],
    twist: { t: "O sócio discorda", d: "O sócio acha que o problema é preço e quer usar os R$ 2 mil em promoções. Escreva a resposta para ele usando os dados." },
    model: {
      prob: "O NPS é 9, baixo para um mercado de bairro, e a fila no caixa é o tema mais citado por quem dá nota baixa.",
      escopo: "Uma ação: caixa rápido para até 10 itens nos horários de pico, dentro de R$ 2 mil. Reforma e app ficaram de fora.",
      metrica: "Tempo médio na fila nos horários de pico, cronometrado uma semana antes e uma depois, e o NPS repetido em 60 dias.",
      twist: "A resposta ao sócio mostra que preço aparece mais entre os neutros do que entre os detratores, e propõe testar promoção no mês seguinte.",
    },
    react: (x) => `${x.tema}… então é isso que mais incomoda quem dá nota baixa. Meu sócio vai querer ver esses números.`,
    ai: (x) => ({
      ok: [`${n1(x.prom)}% das respostas são de promotores.`, `${x.tema} é o tema mais citado por quem deu nota baixa.`],
      bad: `O NPS do mercadinho é ${x.wrongNps}.`,
      why: `A IA contou as notas 7 e 8 como promotoras. No NPS, só 9 e 10 são promotores; 7 e 8 são neutros e ficam fora da conta. O NPS certo é ${x.nps}.`,
      valid: x.wrongNps !== x.nps,
    }),
    modelX: (x) => ({ prob: `O NPS é ${x.nps}, baixo para um mercado de bairro, e "${x.tema.toLowerCase()}" é o tema mais citado por quem dá nota baixa.` }),
    twist2: { t: "Orçamento cortado", d: "O mês apertou e o orçamento caiu de R$ 2 mil para R$ 800.", model: "A ação foi reduzida ao que não exige equipamento: um caixa rápido só no horário de pico, com um funcionário remanejado, e o restante do orçamento em sinalização." },
    qs: ["Por que fila e não preço?", "Como você mediria o efeito em um mês?", "O que faria com mais R$ 2 mil?"],
  },
  // ------------------------------------------------------------------ DESIGN
  {
    id: "thumbnail", area: "Design", t: "Thumbnail que faz clicar", h: "6 a 8h", time: ["45min", "4 a 6h", "1h", "30min"],
    cli: "Mochila Leve, canal de viagem econômica no YouTube, cerca de 40 mil inscritos",
    email: { de: "Davi, criador do canal Mochila Leve", assunto: "Ninguém reconhece meus vídeos", corpo: "Faço cada thumbnail de um jeito, na correria, e sinto que as pessoas nem reconhecem que o vídeo é meu. Tem vídeo bom que quase não recebe clique. Te mandei os dados das últimas 60 thumbnails, com o estilo de cada uma, quantas palavras tinha na imagem e as impressões e os cliques que tirei do YouTube Studio." },
    rest: "O Davi faz as thumbnails sozinho, no Canva do celular, em até 20 minutos por vídeo.",
    kit: [{ f: "thumbnails.csv", d: "60 thumbnails com estilo, cor dominante, palavras na imagem, impressões e cliques" }],
    checks: (x) => [
      { q: "Qual estilo de thumbnail tem o maior CTR? Calcule o CTR do estilo como cliques ÷ impressões das thumbnails daquele estilo.", type: "choice", opts: x.opts, ans: x.estTop },
      { q: "Quantas thumbnails têm mais de 4 palavras na imagem?", type: "num", ans: x.mais4, tol: 0, unit: "thumbnails" },
      { q: "Qual o CTR das thumbnails com mais de 4 palavras, em %? (cliques ÷ impressões)", type: "num", ans: x.ctrMais4, tol: 0.1, unit: "%" },
    ],
    deliver: "design", links: ["Arquivo do template (Figma, Canva ou PDF)", "As 3 thumbnails aplicadas, exportadas em imagem"],
    feats: ["Template de thumbnail com área para o rosto e para o título", "Regra de no máximo 3 palavras e duas cores", "Aplicar o template em 3 vídeos do canal", "Identidade visual completa do canal", "Logo animado para a abertura", "Banner e foto de perfil do canal"],
    crit: ["As 3 thumbnails continuam legíveis em 168 × 94 px, o tamanho da lista de vídeos no celular", "As 3 seguem o mesmo template, mesmo com temas diferentes", "O texto tem contraste suficiente com o fundo"],
    mets: ["CTR do canal (cliques ÷ impressões)", "Tempo para fazer cada thumbnail", "Vídeos com thumbnail fora do padrão"],
    twist: { t: "Teste A/B no YouTube", d: "O YouTube agora deixa testar até três thumbnails por vídeo. O Davi quer variações para testar, sem perder a cara do canal." },
    model: {
      prob: "Cada vídeo tem uma thumbnail num estilo diferente, o canal não é reconhecido na lista de vídeos e as capas com muito texto recebem menos cliques.",
      escopo: "Um sistema de thumbnail: template com rosto e no máximo 3 palavras, duas cores e uma fonte grossa, aplicado a 3 vídeos e conferido no tamanho do celular. Identidade completa, logo animado e banner ficaram para depois.",
      metrica: "CTR do canal (cliques ÷ impressões) nos 10 vídeos seguintes.",
      twist: "O template ganhou variações controladas: cada teste muda só um elemento (expressão do rosto, palavra ou cor do fundo), e o resto fica fixo para o resultado ser comparável.",
    },
    react: (x) => `${n1(x.ctrMais4)}% de CTR nas thumbnails com mais de 4 palavras… então eu escrevo demais na capa.`,
    ai: (x) => ({
      ok: [`O estilo "${x.estTop}" é o que mais faz as pessoas clicarem.`, `${x.mais4} thumbnails têm mais de 4 palavras na imagem.`],
      bad: `O CTR médio do canal é de ${n1(x.wrongCtr)}%.`,
      why: `A IA tirou a média do CTR de cada vídeo, como se todos tivessem o mesmo número de impressões. O CTR do canal é o total de cliques ÷ o total de impressões: ${n1(x.ctrCanal)}%.`,
      valid: x.wrongCtr !== x.ctrCanal,
    }),
    modelX: (x) => ({
      prob: `Cada vídeo tem uma thumbnail num estilo diferente e o canal não é reconhecido na lista. O estilo "${x.estTop}" chega a ${n1(x.ctrTop)}% de CTR, e as capas com mais de 4 palavras ficam em ${n1(x.ctrMais4)}%.`,
      metrica: `CTR do canal (cliques ÷ impressões) nos 10 vídeos seguintes. Hoje é ${n1(x.ctrCanal)}%.`,
    }),
    twist2: { t: "Série em inglês", d: "O canal vai lançar uma série com versão em inglês, e as thumbnails precisam funcionar nos dois idiomas.", model: "O título virou uma camada de texto trocável, com um limite de caracteres que cabe nas duas línguas. O restante do template continua igual." },
    qs: ["Por que no máximo 3 palavras na capa?", "Como você testou a legibilidade no celular?", "Como o Davi usa o template sozinho em 20 minutos?"],
  },
  {
    id: "podcast", area: "Design", t: "Um podcast, muitos formatos", h: "6 a 8h", time: ["45min", "4 a 6h", "1h", "30min"],
    cli: "Conversa de Portão, podcast com histórias do bairro, em áudio e vídeo",
    email: { de: "Júlia, apresentadora do Conversa de Portão", assunto: "Passo mais tempo fazendo arte do que gravando", corpo: "O podcast sai no Spotify, inteiro no YouTube e em cortes no Instagram e no TikTok. Toda semana eu faço cada peça do zero, cada uma num tamanho, e nada parece do mesmo programa. Te mandei a lista de formatos que a gente publica por episódio e a audiência dos últimos 12 episódios por plataforma e dispositivo." },
    rest: "A Júlia faz as artes sozinha, no Canva. O resultado precisa ser fácil de repetir toda semana.",
    kit: [
      { f: "formatos.csv", d: "Cada peça publicada, com plataforma, tamanho em pixels, proporção e quantidade por episódio" },
      { f: "audiencia.csv", d: "Pessoas por episódio, plataforma e dispositivo nos últimos 12 episódios" },
    ],
    checks: (x) => [
      { q: "Quantas peças cada episódio exige, somando todos os formatos?", type: "num", ans: x.pecas, tol: 0, unit: "peças" },
      { q: "Qual porcentagem da audiência assiste ou ouve pelo celular?", type: "num", ans: x.celular, tol: 0.2, unit: "%" },
      { q: "Qual plataforma tem a maior audiência somando os 12 episódios?", type: "choice", opts: x.opts, ans: x.platTop },
    ],
    deliver: "design", links: ["Identidade e templates do podcast (Figma, Canva ou PDF)", "As peças de um episódio aplicadas, exportadas em imagem"],
    feats: ["Capa do podcast legível em tamanho pequeno", "Um template por proporção (1:1, 4:5, 9:16 e 16:9)", "Área segura marcada em cada template", "Vinheta animada de abertura", "Site do podcast", "Mascote ilustrado"],
    crit: ["A capa continua legível em 100 × 100 px", "Cada template tem o tamanho certo e a área segura marcada", "As peças de um episódio saem só trocando texto e foto"],
    mets: ["Tempo para produzir as peças de um episódio", "Peças publicadas fora do padrão", "Seguidores novos por episódio"],
    twist: { t: "Patrocinador", d: "Uma padaria do bairro vai patrocinar a próxima temporada e quer o logo em todas as peças." },
    model: {
      prob: "Cada episódio exige várias peças em formatos diferentes, todas feitas do zero, e quase toda a audiência vê pelo celular, onde a capa aparece pequena.",
      escopo: "Identidade do podcast, com uma capa que funciona pequena, e um template por proporção, com a área segura marcada. Vinheta, site e mascote ficaram de fora.",
      metrica: "Tempo para produzir as peças de um episódio, hoje cerca de 6 horas.",
      twist: "O patrocínio ganhou um espaço fixo e pequeno em cada template, longe do título, para o logo não competir com o nome do episódio.",
    },
    react: (x) => `${n1(x.celular)}% pelo celular! Então a capa precisa funcionar bem pequenininha.`,
    ai: (x) => ({
      ok: [`Cada episódio exige ${x.pecas} peças.`, `${x.platTop} é a plataforma com a maior audiência.`],
      bad: "Dá para usar o mesmo corte de 1080 × 1350 (4:5) no feed, no Reels e no TikTok sem perder nada.",
      why: "Reels e TikTok usam 9:16 (1080 × 1920). Um vídeo em 4:5 nesses formatos ganha faixas ou é cortado, e a interface do app cobre o topo e a parte de baixo. Cada proporção precisa da sua versão, com o texto dentro da área segura.",
      valid: true,
    }),
    modelX: (x) => ({ prob: `Cada episódio exige ${x.pecas} peças em ${x.nForm} proporções diferentes, todas feitas do zero, e ${n1(x.celular)}% da audiência vê pelo celular, onde a capa aparece pequena.` }),
    twist2: { t: "O podcast mudou de nome", d: "Descobriram que já existe outro podcast chamado Conversa de Portão. O nome muda na semana que vem.", model: "Como o nome era um elemento separado do sistema, a troca exigiu uma capa e um logo novos; cores, tipografia e templates continuaram iguais." },
    qs: ["Como você decidiu as proporções dos templates?", "Por que a área segura importa em 9:16?", "Como a Júlia faz um episódio novo em menos tempo?"],
  },
  {
    id: "legendas", area: "Design", t: "Legenda que todo mundo consegue ler", h: "5 a 7h", time: ["45min", "3 a 5h", "1h", "30min"],
    cli: "Coletivo Curta na Rua, grupo que divulga curtas independentes em vídeos curtos",
    email: { de: "Tiago, editor do Curta na Rua", assunto: "Reclamações sobre as legendas", corpo: "A gente posta cortes de curtas com legenda, mas recebo mensagem de pessoas surdas e de quem assiste sem som dizendo que não dá para ler: some rápido, é comprida demais ou fica atrás dos botões do app. Te mandei as legendas dos nossos cortes, com tempo e cores, e a retenção de cada corte, com e sem legenda." },
    rest: "O coletivo edita no celular (CapCut) e não tem verba para ferramentas pagas.",
    kit: [
      { f: "legendas.csv", d: "Cada legenda dos cortes, com texto, início e fim em segundos e cores do texto e do fundo" },
      { f: "cortes.csv", d: "24 cortes com views, retenção e se tinham legenda" },
    ],
    checks: (x) => [
      { q: "Quantas legendas passam de 42 caracteres (contando espaços)?", type: "num", ans: x.n42, tol: 0, unit: "legendas" },
      { q: "Quantas legendas ficam menos de 1 segundo na tela? (fim − início)", type: "num", ans: x.curtas, tol: 0, unit: "legendas" },
      { q: "Em média, quantos pontos percentuais de retenção os cortes com legenda têm a mais que os sem legenda?", type: "num", ans: x.diff, tol: 0.2, unit: "p.p." },
    ],
    deliver: "design", links: ["Guia de legendas (Figma, Canva ou PDF)", "3 cortes com a legenda aplicada (vídeo ou quadros exportados)"],
    feats: ["Guia de legendas com fonte, tamanho e contraste", "Limite de caracteres e de tempo na tela", "Posição dentro da área segura dos apps", "Legendas geradas automaticamente por IA", "Tradução para outros idiomas", "Animação palavra por palavra"],
    crit: ["Todo texto tem contraste de pelo menos 4,5:1 com o fundo", "Nenhuma linha passa de 42 caracteres e nenhuma legenda fica menos de 1 segundo", "A legenda não fica embaixo dos botões nem da descrição do app"],
    mets: ["Retenção média dos cortes", "Legendas fora do guia por corte", "Mensagens reclamando da leitura"],
    twist: { t: "A interface mudou", d: "O app de vídeo curto mudou a interface: os botões agora cobrem mais a parte de baixo e a lateral direita da tela." },
    model: {
      prob: "As legendas são longas, rápidas demais e com pouco contraste, e quem depende delas não consegue ler. Mesmo assim, os cortes com legenda retêm mais.",
      escopo: "Um guia de legendas (fonte sem serifa, tamanho mínimo, até 42 caracteres por linha e 2 linhas, no mínimo 1 segundo, contraste de 4,5:1 com caixa de fundo e posição dentro da área segura), aplicado a 3 cortes. Legenda automática, tradução e animação ficaram de fora.",
      metrica: "Retenção média dos cortes nas 4 semanas seguintes e mensagens reclamando da leitura.",
      twist: "A posição deixou de ser uma regra fixa e virou uma área segura com margens por plataforma: a legenda subiu e ficou à esquerda dos botões.",
    },
    react: (x) => `${x.curtas} legendas somem em menos de 1 segundo? Nem eu consigo ler isso.`,
    ai: (x) => ({
      ok: [`${x.n42} legendas passam de 42 caracteres.`, `Os cortes com legenda retêm, em média, ${n1(x.diff)} pontos a mais que os sem legenda.`],
      bad: `A combinação mais usada nos cortes, texto ${corNome(x.texto)} sobre fundo ${corNome(x.fundo)}, tem contraste suficiente para leitura.`,
      why: `O contraste dessa combinação é de ${n1(x.ratio)}:1, abaixo do mínimo de 4,5:1 das diretrizes de acessibilidade (WCAG). A cor parece forte, mas a diferença de luminosidade entre texto e fundo é pequena.`,
      valid: x.ratio < 4.5,
    }),
    modelX: (x) => ({ prob: `As legendas são longas (${x.n42} passam de 42 caracteres), rápidas demais (${x.curtas} ficam menos de 1 segundo) e a combinação de cores mais usada tem contraste de ${n1(x.ratio)}:1. Mesmo assim, os cortes com legenda retêm ${n1(x.diff)} pontos a mais.` }),
    twist2: { t: "Dois idiomas", d: "Um festival estrangeiro vai repostar os cortes e pediu legenda em português e em espanhol ao mesmo tempo.", model: "Cada idioma ganhou sua linha, com o original em cima e a tradução embaixo em outra cor de texto, mantendo o contraste e o limite de caracteres por linha." },
    qs: ["Por que 42 caracteres e 1 segundo?", "Como você calculou o contraste?", "Como o guia funciona no CapCut, no celular?"],
  },
  {
    id: "festival", area: "Design", t: "Identidade de um festival de curtas", h: "8 a 10h", time: ["45min", "6 a 8h", "1h", "30min"],
    cli: "Festival Primeiro Plano, mostra de curtas universitários",
    email: { de: "Paulo, coordenador do festival", assunto: "Cada peça parece de um festival diferente", corpo: "Este ano são 40 curtas em várias sessões, e a gente precisa de cartaz, de um card de cada filme para as redes, das peças das sessões e da sinalização no prédio. No ano passado, cada voluntário fez uma peça do seu jeito, e o modelo do cartaz quebrava com títulos longos. Te mandei a planilha dos filmes." },
    rest: "A equipe é de voluntários e usa Canva ou Figma gratuitos. Os cards precisam sair da planilha de filmes, sem digitar um por um.",
    kit: [{ f: "filmes.csv", d: "40 curtas com título, direção, duração, categoria e sessão" }],
    checks: (x) => [
      { q: "Quantos filmes tem a maior sessão?", type: "num", ans: x.maiorSessao, tol: 0, unit: "filmes" },
      { q: "Quantos caracteres tem o título mais longo, contando espaços?", type: "num", ans: x.maxLen, tol: 0, unit: "caracteres" },
      { q: "Qual categoria tem mais filmes?", type: "choice", opts: x.opts, ans: x.catTop },
    ],
    deliver: "design", links: ["Sistema visual do festival (Figma, Canva ou PDF)", "Cartaz e 5 cards de filmes do kit, exportados em imagem"],
    feats: ["Cartaz principal do festival", "Template de card por filme, alimentado pela planilha", "Peças das sessões e sinalização do prédio", "Vinheta animada de abertura", "Site do festival", "Camisetas e brindes"],
    crit: ["O card funciona com o título mais curto e com o mais longo do kit", "Cartaz, cards e sinalização parecem do mesmo festival", "Dia, hora e local das sessões são legíveis de longe"],
    mets: ["Horas da equipe produzindo peças", "Cards de filme publicados antes da sessão", "Público por sessão"],
    twist: { t: "A sessão mudou de lugar", d: "O auditório de uma das sessões entrou em reforma, e ela vai para a biblioteca, no outro prédio, três dias antes do festival." },
    model: {
      prob: "O festival precisa divulgar cada curta, mas cada peça era feita à mão por uma pessoa diferente, e o modelo do ano passado quebrava com títulos longos.",
      escopo: "Sistema visual com cartaz, template de card por filme alimentado pela planilha, peças das sessões e sinalização. Vinheta, site e brindes ficaram de fora.",
      metrica: "Horas da equipe produzindo peças e cards publicados antes de cada sessão.",
      twist: "Local, dia e hora viraram campos do template, puxados da planilha. Mudar a sessão atualizou cards, cartaz da sessão e placas de uma vez, e a sinalização ganhou uma seta para o novo prédio.",
    },
    react: (x) => `${x.maxLen} caracteres?! Esse título não caberia no cartaz do ano passado de jeito nenhum.`,
    ai: (x) => ({
      ok: [`O festival tem ${x.n} filmes em ${x.nSess} sessões.`, `${x.catTop} é a categoria com mais filmes.`],
      bad: `Dá para resolver a divulgação com ${x.nSess} cards, um por sessão.`,
      why: `O Paulo pediu um card por filme, para divulgar cada curta. São ${x.n} cards, e o template precisa funcionar do título mais curto (${x.minLen} caracteres) ao mais longo (${x.maxLen}).`,
      valid: true,
    }),
    modelX: (x) => ({ prob: `O festival tem ${x.n} curtas em ${x.nSess} sessões e precisa divulgar cada um, mas as peças eram feitas à mão por pessoas diferentes. Os títulos vão de ${x.minLen} a ${x.maxLen} caracteres, e o modelo do ano passado quebrava com os longos.` }),
    twist2: { t: "Cota de patrocínio", d: "Uma livraria entrou como patrocinadora e exige o logo no cartaz e nos cards, com um tamanho mínimo.", model: "O sistema ganhou uma faixa de apoio no rodapé de cada peça, com o tamanho mínimo pedido, sem tirar espaço do título do filme." },
    qs: ["Como o card lida com um título muito longo?", "Como os cards saem da planilha sem digitar um por um?", "Como você testou a sinalização de longe?"],
  },
];

export const TECH = /\b(react|python|node|java|sql|api|app|site|sistema|dashboard|banco de dados|javascript|c#|\.net|power ?bi|excel|planilha)\b/i;

export const kitUrl = (m, f) => `/kits/${m.id}/${f}`;

const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
const noDot = (s) => String(s || "").trim().replace(/\.$/, "");

export function checkAnswer(c, v) {
  if (v === undefined || v === null || v === "") return false;
  if (c.type === "choice") return v === c.ans;
  let t = String(v).trim();
  if (t.includes(",") && t.includes(".")) t = t.replace(/\./g, "");
  else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, "");
  const n = Number(t.replace(",", ".").replace(/[^\d.-]/g, ""));
  return Number.isFinite(n) && Math.abs(n - c.ans) <= c.tol + 1e-9;
}

export function stories(m, f, publicUrl, v = variantOf(m, f.seed)) {
  const feats = (f.feats || []).map((i) => m.feats[i]).filter(Boolean);
  const d = {
    who: m.cli.split(",")[0],
    pain: noDot(f.prob || m.email.corpo),
    quem: f.quem || "o cliente",
    what: feats.length ? feats.join("; ").toLowerCase() : "uma solução simples",
    stack: f.stack || "",
    met: f.met || "uma métrica de impacto",
    a: f.antes || "?",
    b: f.depois || "?",
    twist: noDot(f.twistResp),
  };
  const links = [f.repo, f.demo, f.link1, f.link2].filter(Boolean);
  return {
    readme: `# ${m.t}\n\n> Projeto feito num cenário simulado do Level Zero: cliente e dados são fictícios; o problema e as decisões são reais.\n\n## O problema\n${cap(d.pain)}.\nQuem sofre: ${d.quem}.\n\n## O que decidi construir\n${cap(d.what)}.\n\n## Como eu mediria o impacto\n${cap(d.met)}: de ${d.a} para ${d.b} (estimado na simulação).\n${f.como ? cap(noDot(f.como)) + ".\n" : ""}\n## Quando o cliente mudou de ideia\n${v.twist.d}\n${d.twist ? cap(d.twist) + "." : ""}\n${d.stack ? `\n## ${m.deliver === "design" ? "Ferramentas" : "Tecnologias"}\n` + d.stack + "\n" : ""}`,
    linkedin: `Num projeto recente, comecei pelo problema, não pela tecnologia.\n\nO cenário (simulado, no Level Zero): ${d.who} ${d.pain.charAt(0).toLowerCase() + d.pain.slice(1)}.\n\nAntes de construir, analisei os dados e entendi quem sofria com isso: ${d.quem}. Depois, escolhi só o essencial: ${d.what}.\n\nNo meio do caminho, o requisito mudou: ${v.twist.d.charAt(0).toLowerCase() + v.twist.d.slice(1)} ${d.twist ? "Como eu adaptei: " + d.twist.charAt(0).toLowerCase() + d.twist.slice(1) + "." : ""}\n\nPara saber se funcionou, eu acompanharia ${d.met.toLowerCase()}. Na simulação, o número iria de ${d.a} para ${d.b}.${publicUrl ? "\n\nO raciocínio completo e os links: " + publicUrl : ""}\n\n#portfolio #primeiroemprego #levelzero`,
    star: `Situação (cenário simulado): ${d.who} tinha um problema: ${d.pain.charAt(0).toLowerCase() + d.pain.slice(1)}.\n\nTarefa: resolver isso para ${d.quem}, respeitando a restrição: ${noDot(m.rest).toLowerCase()}.\n\nAção: comecei pelos dados, defini o escopo mínimo (${d.what})${d.stack ? " e implementei com " + d.stack : ""}. Quando o requisito mudou, ${d.twist ? d.twist.charAt(0).toLowerCase() + d.twist.slice(1) : "adaptei a solução"}.\n\nResultado esperado: ${d.met.toLowerCase()} iria de ${d.a} para ${d.b}, segundo a simulação. Na entrevista, deixe claro que o cenário é simulado e foque nas decisões.`,
  };
}

// Competências que cada missão demonstra. Só aparecem na ficha de quem concluiu a missão.
export const SKILLS = {
  estoque: ["Análise exploratória de dados", "Python ou planilhas para cálculo", "Previsão simples a partir de histórico"],
  churn: ["Análise exploratória de dados", "Segmentação e regra de risco", "Comunicação com cliente não técnico"],
  entregas: ["Análise exploratória de dados", "SQL ou agregação de dados", "Recomendação baseada em dados"],
  agenda: ["Interface responsiva", "Regras de negócio no front-end", "Deploy de site"],
  cardapio: ["Interface responsiva", "Acessibilidade", "Deploy de site"],
  inscricoes: ["Formulários e validação", "Acessibilidade", "Experiência offline"],
  fila: ["Desenho de API", "Idempotência", "Tolerância a falhas"],
  clinica: ["Desenho de API", "Agendamento de tarefas", "Cuidado com dados pessoais"],
  conciliacao: ["Conciliação de dados", "Idempotência", "Processamento de eventos"],
  roadmap: ["Priorização com RICE", "Roadmap", "Comunicação com stakeholders"],
  onboarding: ["Análise de funil", "Desenho de experimento", "Comunicação com stakeholders"],
  nps: ["Análise de pesquisa (NPS)", "Recomendação baseada em dados", "Comunicação com stakeholders"],
  audiencia: ["Análise exploratória de dados", "Métricas de conteúdo (retenção e CTR)", "Recomendação baseada em dados"],
  cineclube: ["Interface responsiva", "Acessibilidade", "Conteúdo editável sem código"],
  produtora: ["Desenho de API", "Modelagem de status", "Regras de prazo"],
  thumbnail: ["Design de thumbnail", "Hierarquia visual e legibilidade", "Decisão de design baseada em dados"],
  podcast: ["Identidade visual", "Design para múltiplos formatos", "Sistema de templates"],
  legendas: ["Acessibilidade (contraste e legibilidade)", "Tipografia para vídeo", "Guia de estilo"],
  festival: ["Identidade visual para eventos", "Templates alimentados por dados", "Sinalização e legibilidade"],
};

// Horas de prática que uma missão concluída vale: o menor valor da estimativa, para não inflar.
export const missionHours = (m) => Number(String(m.h).match(/\d+/)?.[0] || 0);

// Uma missão conta como verificada quando foi concluída e, se é de código, o repositório passou na verificação.
export const isVerified = (m, p) => Array.isArray(p.done) && p.done.every(Boolean) && (m.deliver === "product" || m.deliver === "design" || p.repoOk === true);

// Reação do cliente quando a pessoa acerta as três perguntas de verificação.
export const CHECK_REACTIONS = {
  estoque: "Tomate em 3 dias?! Faz todo sentido, foi justamente o que faltou semana passada.",
  churn: "1,5 treino por semana antes de sair… a gente nunca tinha reparado nisso.",
  entregas: "Quase tudo do Alto da Serra atrasa? Agora entendi de onde vêm as reclamações.",
  agenda: "7 conflitos numa semana só… era pior do que eu imaginava.",
  cardapio: "13 produtos com glúten? Preciso deixar isso bem claro para os clientes.",
  inscricoes: "8 e-mails errados! É por isso que eu passo a tarde ligando para corrigir.",
  fila: "O pico é mesmo às 12:30. É quando tudo desanda na cozinha.",
  clinica: "Um quarto de quem não confirma acaba faltando… isso explica a agenda vazia.",
  conciliacao: "R$ 723,94 sem registro? Era exatamente isso que não fechava!",
  roadmap: "O lembrete por WhatsApp na frente de tudo? Faz sentido, com tanto livro atrasado.",
  onboarding: "Mais da metade desiste no teste de nivelamento? Nunca imaginei.",
  nps: "Fila no caixa de novo… meu sócio vai dizer que é preço, mas os números falam.",
};

export const clientName = (m) => m.email.de.split(",")[0].trim();


// Perguntas que a pessoa pode fazer ao cliente a qualquer momento, com a resposta dele.
export const CLIENT_FAQ = {
  estoque: [["O fornecedor entrega todo dia?", "Hoje entrega todo dia de manhã. Por isso a falta pega a gente de surpresa."], ["Vocês abrem no domingo?", "Não, domingo a cantina fica fechada."]],
  churn: [["A equipe já liga para quem some?", "Só quando alguém lembra. Não tem rotina nenhuma."], ["Qual plano é o mais caro?", "O mensal é o mais caro por mês. O anual sai bem mais barato, mas exige compromisso."]],
  entregas: [["Quantos motoboys vocês têm?", "Três, e não dá para contratar mais agora."], ["O tempo começa a contar quando?", "Quando o pedido entra no sistema, até a entrega na porta."]],
  agenda: [["Os clientes pagam adiantado?", "Não, pagam na hora, no balcão."], ["Dá para ter encaixe sem horário?", "Às vezes acontece, mas eu queria parar com isso."]],
  cardapio: [["Quem atualiza o que acabou?", "A atendente, pelo celular, no meio do movimento."], ["Vocês fazem entrega?", "Não, só retirada no balcão."]],
  inscricoes: [["Quantas pessoas se inscrevem por mutirão?", "Umas 80, quase todas pelo celular."], ["Precisa de login?", "Não. Quanto mais simples, melhor."]],
  fila: [["Quantos pedidos chegam no pico?", "Na sexta, mais de 30 em meia hora."], ["A cozinha tem impressora?", "Não, só o tablet. Tudo tem que aparecer nele."]],
  clinica: [["Pode mandar mensagem por WhatsApp?", "Pode, os pacientes autorizam no cadastro. Só não pode ir nenhum dado de saúde."], ["Existe lista de espera?", "Existe, mas é num caderno da recepção."]],
  conciliacao: [["O gateway avisa os pagamentos?", "Avisa por webhook. Às vezes manda o mesmo aviso duas vezes."], ["Quem fecha o caixa hoje?", "Eu, no fim do mês, numa planilha. Leva dois dias."]],
  roadmap: [["Quem decide as prioridades hoje?", "Ninguém. Por isso tudo vira urgente."], ["O Caio pode trocar de tecnologia?", "Prefere não. Ele quer continuar no que o sistema já usa."]],
  onboarding: [["O teste de nivelamento é obrigatório?", "Hoje é. A equipe acha que ele ajuda a montar o plano de estudo."], ["Quantas pessoas tem o time?", "Dois devs e um designer."]],
  audiencia: [["Você já usa Shorts?", "Ainda não. Só vídeos normais."], ["Quanto tempo leva para editar um vídeo?", "Uma receita completa leva umas 6 horas. A rápida, umas 2."]],
  cineclube: [["Vocês vendem ingresso antecipado?", "Não, só na bilheteria, uma hora antes da sessão."], ["Quem monta a programação?", "Eu, numa planilha, todo mês. Depois um voluntário transforma em imagem para o Instagram."]],
  produtora: [["Os clientes usam algum sistema hoje?", "Não. Mandam ajuste por WhatsApp, e-mail e às vezes por áudio."], ["Quantos projetos rodam ao mesmo tempo?", "Uns 10 a 15, divididos entre os 4 editores."]],
  thumbnail: [["Você aparece nas capas?", "Às vezes. Depende do dia, não tenho regra."], ["Que programa você usa?", "O Canva, no celular."]],
  podcast: [["Quanto tempo você leva nas artes?", "Umas 6 horas por episódio, só nas artes."], ["Vocês gravam em vídeo?", "Sim, com duas câmeras. Vai inteiro para o YouTube e em cortes para as redes."]],
  legendas: [["Quem coloca as legendas?", "Eu mesmo, no CapCut, depois de editar o corte."], ["Vocês já mudaram algo depois das reclamações?", "Aumentei a fonte uma vez, mas aí a legenda ficou atrás dos botões."]],
  festival: [["Vocês têm a identidade do ano passado?", "Temos um cartaz, mas cada peça foi feita por uma pessoa diferente."], ["Onde as peças vão aparecer?", "No Instagram, no telão antes de cada sessão e impressas pelos corredores."]],
  nps: [["Quantos caixas o mercado tem?", "Dois, mas no pico um fica fechado por falta de gente."], ["Quando a pesquisa foi feita?", "No mês passado, na saída do caixa."]],
};

// Etapas de construção do nível 1: o que fazer, em ordem, e uma dica para quem travar.
export const BUILD = {
  estoque: [
    ["Carregar os três arquivos e juntar vendas com a ficha técnica", "Para cada venda, multiplique a quantidade pelos gramas de cada ingrediente do prato. Isso vira o consumo por ingrediente e por dia."],
    ["Calcular quantos dias de cada ingrediente restam", "Dias restantes = estoque atual em kg ÷ consumo médio diário em kg. Use os últimos 30 dias, contando os domingos."],
    ["Mostrar a lista no celular, com os itens em risco em destaque", "Não precisa de app: uma página simples, uma planilha compartilhada ou um Streamlit já resolvem. Ordene do que acaba primeiro."],
  ],
  churn: [
    ["Juntar alunos e check-ins e marcar quem cancelou", "Para cada aluno, monte a série de check-ins por semana desde o início. A coluna cancelou_em diz quem saiu."],
    ["Comparar a frequência de quem cancela com a de quem fica", "Olhe as semanas antes do cancelamento. Uma queda pela metade em poucas semanas costuma separar bem os dois grupos."],
    ["Gerar a lista semanal de quem contatar, com o motivo", "Uma linha por aluno: nome, plano, frequência atual, frequência de antes e por que ele está em risco."],
  ],
  entregas: [
    ["Calcular o atraso de cada entrega", "Atraso = tempo de entrega − tempo prometido. Uma entrega atrasou quando o resultado é maior que zero."],
    ["Analisar atraso por bairro e por chuva", "Agrupe por bairro e calcule a porcentagem de atrasos. Depois compare a média de tempo com e sem chuva."],
    ["Propor o tempo prometido por bairro e montar o relatório", "Uma regra simples: prometa um tempo que cubra a maior parte das entregas daquele bairro, com folga para a chuva."],
  ],
  agenda: [
    ["Montar a estrutura com serviços, barbeiros e horários", "Comece com os dados fixos (os CSVs do kit) e uma tela que lista os horários do dia."],
    ["Mostrar só os horários livres, considerando a duração", "Um horário está livre se nenhum agendamento do mesmo barbeiro começa antes de ele terminar e termina depois de ele começar."],
    ["Publicar o site e testar no celular", "Vercel, Netlify e GitHub Pages publicam de graça direto do repositório."],
  ],
  cardapio: [
    ["Montar o cardápio por categoria a partir do CSV", "Agrupe os produtos por categoria e mostre preço e alérgenos em cada item."],
    ["Mostrar disponibilidade e filtros de alérgenos", "Um produto indisponível continua na lista, marcado como esgotado. Os filtros escondem o que tem o alérgeno escolhido."],
    ["Publicar o site e testar numa conexão lenta", "No navegador, as ferramentas de desenvolvedor simulam 3G. Imagens grandes são o vilão mais comum."],
  ],
  inscricoes: [
    ["Montar o formulário acessível com os campos da ficha", "Cada campo com um rótulo visível, tipos certos (email, tel) e mensagens de erro ao lado do campo."],
    ["Validar e-mail e telefone e detectar inscrição repetida", "Valide ao sair do campo, não a cada tecla. Para repetidas, compare o telefone só com números."],
    ["Publicar o site e testar no celular", "Vercel, Netlify e GitHub Pages publicam de graça direto do repositório."],
  ],
  fila: [
    ["Modelar o pedido e a fila no banco", "Um pedido tem canal, horário de chegada, itens e status. A ordem da fila é o horário de chegada."],
    ["Criar os endpoints de receber pedido e mudar status", "Comece com dois: POST para criar pedido e PATCH para mudar o status. Teste com os pedidos do CSV."],
    ["Testar o caso difícil: dois pedidos ao mesmo tempo e queda de internet", "Envie vários pedidos em paralelo num script e confira se a ordem e a contagem batem."],
  ],
  clinica: [
    ["Modelar consultas e lembretes", "Cada consulta gera dois lembretes com data de envio: 48h e 24h antes."],
    ["Criar a rotina que envia os lembretes no horário", "Uma tarefa agendada (cron) que busca os lembretes vencidos e marca os enviados resolve sem perder nenhum se reiniciar."],
    ["Tratar confirmação e cancelamento liberando a vaga", "Ao cancelar, a vaga vai para o primeiro da lista de espera da mesma especialidade."],
  ],
  conciliacao: [
    ["Cruzar pedidos da loja com as transações do gateway", "Junte pelo pedido_id. Pedido pago sem transação e pedido com mais de uma transação são as divergências."],
    ["Criar o endpoint de webhook que ignora avisos repetidos", "Guarde o id da transação com uma restrição de único no banco. Um aviso repetido não cria nada novo."],
    ["Gerar o relatório diário de divergências", "Uma tarefa agendada que roda a conciliação e salva o resultado com a data."],
  ],
  roadmap: [
    ["Organizar os 10 pedidos numa planilha", "Uma linha por pedido, com alcance, impacto, confiança e esforço em colunas."],
    ["Calcular o RICE e escolher o que cabe no trimestre", "RICE = alcance × impacto × confiança ÷ esforço. Some o esforço dos primeiros até chegar nas horas disponíveis."],
    ["Escrever o roadmap de uma página", "Três blocos: o que entra (e por quê), o que fica para depois e como vamos saber se funcionou."],
  ],
  onboarding: [
    ["Calcular a conversão e a queda de cada etapa do funil", "Queda da etapa = 1 − usuários da etapa ÷ usuários da etapa anterior."],
    ["Ligar a maior queda aos comentários dos usuários", "Procure nos comentários palavras sobre a etapa com maior queda. Eles viram a evidência da sua hipótese."],
    ["Escrever o experimento", "Hipótese, o que muda, quem vê, por quanto tempo, qual métrica e qual resultado conta como sucesso."],
  ],
  audiencia: [
    ["Juntar a lista de vídeos com as métricas", "Junte os dois arquivos pelo video_id. Cada linha passa a ter formato, duração, views, retenção, CTR e inscritos."],
    ["Comparar os formatos por vídeo e olhar o efeito da duração", "Use a média por vídeo de cada formato, não o total. Para a duração, separe as receitas completas em até 15 minutos e mais de 15 e compare a retenção."],
    ["Escrever a recomendação de calendário", "Uma página: o que publicar, em que proporção, com que duração máxima e como medir nas próximas 4 semanas."],
  ],
  cineclube: [
    ["Montar a página da programação a partir do CSV", "Agrupe as sessões por dia e mostre horário, filme, versão e classificação. Comece pela semana atual."],
    ["Adicionar os filtros de acessibilidade e o aviso de lotação", "Um filtro esconde as sessões sem o recurso escolhido. \"Quase lotada\" pode ser acima de 85% dos lugares."],
    ["Publicar e testar com leitor de tela", "Ative o leitor de tela do celular (TalkBack ou VoiceOver) e tente descobrir o que passa hoje sem olhar para a tela."],
  ],
  produtora: [
    ["Modelar projetos, versões e respostas do cliente", "Um projeto tem prazo e editor. Cada versão tem número, link, data de envio e a resposta: aprovado ou ajustes, com os comentários."],
    ["Criar os endpoints e a regra de status", "O status sai da última versão: sem resposta = esperando o cliente; ajustes = com a produtora; aprovado = entregue."],
    ["Criar o alerta de prazo e testar com os dados do kit", "Uma rota ou tarefa diária que lista os projetos não aprovados com prazo em menos de 2 dias. Rode com os CSVs e confira os atrasados."],
  ],
  thumbnail: [
    ["Descobrir nos dados o que faz clicar", "Agrupe por estilo e por número de palavras e calcule o CTR de cada grupo como cliques ÷ impressões."],
    ["Montar o template com as regras", "Defina a área do rosto, a do título (até 3 palavras), duas cores e uma fonte grossa. Teste com fotos de lugares diferentes."],
    ["Aplicar em 3 vídeos e testar no tamanho do celular", "Exporte e veja em 168 × 94 px, que é como a thumbnail aparece na lista. Se não dá para ler, corte palavras."],
  ],
  podcast: [
    ["Levantar as peças e os formatos a partir dos dados", "Liste cada peça com tamanho, proporção e quantidade por episódio. Peças com a mesma proporção podem dividir um template."],
    ["Criar a capa e a identidade", "Comece pela capa: nome grande, uma imagem simples e alto contraste. Teste em 100 × 100 px antes de seguir."],
    ["Montar um template por proporção, com área segura", "Em 9:16, deixe livres o topo e a parte de baixo, onde fica a interface do app. Marque a área segura em cada template."],
  ],
  legendas: [
    ["Medir os problemas das legendas atuais", "Conte os caracteres de cada legenda, calcule o tempo na tela (fim − início) e o contraste das cores usadas."],
    ["Escrever o guia com as regras", "Até 42 caracteres por linha e 2 linhas, no mínimo 1 segundo, contraste de 4,5:1 (use uma caixa de fundo se precisar) e fonte sem serifa."],
    ["Aplicar em 3 cortes e testar no celular", "Confira com a interface do app por cima: a legenda não pode ficar atrás dos botões nem da descrição."],
  ],
  festival: [
    ["Analisar a planilha de filmes", "Conte os filmes por sessão e por categoria e meça o título mais curto e o mais longo: eles definem o tamanho do card."],
    ["Criar o cartaz e as regras da identidade", "Defina tipografia, uma cor por categoria e um grid. Teste o cartaz de longe: dia, hora e local precisam ser lidos a 3 metros."],
    ["Montar o template de card e aplicar em 5 filmes", "Escolha títulos curtos e longos. Se o título longo não couber, ajuste o template, não o título."],
  ],
  nps: [
    ["Classificar as respostas em promotores, neutros e detratores", "Promotores: 9 e 10. Neutros: 7 e 8. Detratores: 0 a 6. NPS = % de promotores − % de detratores."],
    ["Encontrar o tema que mais pesa entre os detratores", "Conte os temas só entre os detratores. O que aparece mais é o candidato a problema principal."],
    ["Escrever a recomendação de uma página", "Uma ação, quanto custa dentro dos R$ 2 mil e como medir no mês seguinte."],
  ],
};


// A versão da missão de cada pessoa: dados, perguntas, análise da IA, reações, resposta modelo e reviravolta.
// Sem semente (missões antigas), usa os kits fixos e a primeira reviravolta.
export function variantOf(m, seed) {
  // Missões que nunca tiveram kit fixo usam uma semente qualquer até a pessoa começar (o sorteio de verdade vem no início).
  if ((seed === undefined || seed === null) && !LEGADO[m.id]) seed = 1;
  const legacy = seed === undefined || seed === null;
  const g = legacy ? null : generate(m.id, seed);
  const x = legacy ? LEGADO[m.id] : g.facts;
  const a = m.ai(x);
  const order = legacy ? [0, 2, 1] : rng(seed + 1).shuffle([0, 1, 2]);
  const pool = [...a.ok, a.bad];
  const tw = !legacy && seed % 2 === 1 && m.twist2 ? m.twist2 : { t: m.twist.t, d: m.twist.d, model: m.model.twist };
  return {
    seed, legacy, files: g ? g.files : null, facts: x, checks: m.checks(x),
    ai: { claims: order.map((i) => pool[i]), wrong: order.indexOf(2), why: a.why, valid: a.valid },
    reaction: m.react ? m.react(x) : CHECK_REACTIONS[m.id] || "Faz todo sentido.",
    model: { ...m.model, ...(m.modelX ? m.modelX(x) : {}), twist: tw.model },
    twist: tw, twistIdx: tw === m.twist2 ? 1 : 0,
  };
}
