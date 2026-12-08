// Missões do Level Zero. Clientes e dados são fictícios, criados para o exercício.
// Os arquivos de cada kit ficam em public/kits/<id>/ e são gerados por scripts/gerar_kits.py.
// As respostas dos checkpoints saem desse script: se mudar os dados, rode-o e atualize aqui.

export const LEVELS = [
  { t: "Entender o problema", s: "Kit, perguntas e o problema" },
  { t: "Construir a solução", s: "Entrega com link verificado" },
  { t: "Medir e se adaptar", s: "Reviravolta e métrica" },
  { t: "Avaliar e publicar", s: "Rubrica, modelo e LinkedIn" },
];

export const XP_PER_LEVEL = 250;
export const AREAS = ["Todas", "Dados", "Front-end", "Back-end", "Produto"];

export const RUBRIC = [
  { k: "problema", t: "Clareza do problema", d: "Alguém de fora entende a dor, quem sofre e quanto custa, sem ouvir falar de tecnologia." },
  { k: "escopo", t: "Escopo enxuto", d: "A solução é o menor produto que resolve a dor, e você sabe dizer o que ficou de fora e por quê." },
  { k: "impacto", t: "Evidência de impacto", d: "Existe um número de antes e depois, e dá para entender como ele foi medido ou simulado." },
  { k: "comunicacao", t: "Comunicação", d: "README e post contam a história em menos de um minuto de leitura." },
];

// deliver: "code" = repositório obrigatório; "web" = repositório + site publicado; "product" = dois links de documentos.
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
    checks: [
      { q: "Qual o consumo médio diário de tomate, em kg, nos últimos 30 dias do arquivo? Divida pelo número de dias corridos (30), contando os domingos.", type: "num", ans: 2.03, tol: 0.05, unit: "kg/dia" },
      { q: "Mantendo esse ritmo médio, qual ingrediente acaba primeiro com o estoque atual?", type: "choice", opts: ["arroz", "carne", "tomate", "alface", "feijao", "queijo"], ans: "tomate" },
      { q: "Em quantos dias esse ingrediente acaba?", type: "num", ans: 3.2, tol: 0.15, unit: "dias" },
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
    checks: [
      { q: "Qual a taxa de cancelamento geral, em %, considerando os 300 alunos?", type: "num", ans: 28.7, tol: 0.2, unit: "%" },
      { q: "Qual plano tem a maior taxa de cancelamento?", type: "choice", opts: ["Mensal", "Trimestral", "Anual"], ans: "Mensal" },
      { q: "Na semana 8, qual a média de check-ins de quem depois cancelou?", type: "num", ans: 1.5, tol: 0.1, unit: "check-ins" },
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
    qs: ["Por que uma regra simples e não um modelo?", "Quantos alunos a lista indicaria por semana?", "Como saber se o contato da equipe funcionou?"],
  },
  {
    id: "entregas", area: "Dados", t: "A pizza que sempre atrasa", h: "5 a 7h", time: ["1h", "3 a 5h", "1h", "30min"],
    cli: "Pizzaria Forno de Pedra, 400 entregas em outubro",
    email: { de: "Carla, gerente da pizzaria", assunto: "Reclamação de atraso todo dia", corpo: "Prometemos 40 minutos para todo mundo e vivemos pedindo desculpa. Não sei se o problema é a cozinha, a distância ou a chuva. Te mando todas as entregas de outubro com bairro, distância, se chovia e quanto tempo levou." },
    rest: "Não dá para contratar mais motoboys agora.",
    kit: [{ f: "entregas_outubro.csv", d: "Bairro, distância, chuva, tempo real e tempo prometido de cada entrega" }],
    checks: [
      { q: "Qual a porcentagem de entregas que passaram do tempo prometido?", type: "num", ans: 29.5, tol: 0.2, unit: "%" },
      { q: "Qual bairro tem a maior porcentagem de atrasos?", type: "choice", opts: ["Centro", "Vila Nova", "Jardim América", "Parque das Flores", "Alto da Serra"], ans: "Alto da Serra" },
      { q: "Em média, quantos minutos a mais as entregas levam nos dias de chuva?", type: "num", ans: 6.3, tol: 0.2, unit: "min" },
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
    qs: ["Como você definiu o tempo prometido de cada faixa?", "O que muda num mês com muita chuva?", "Por que não resolver com mais motoboys?"],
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
    checks: [
      { q: "Quantos agendamentos houve na semana?", type: "num", ans: 211, tol: 0, unit: "agendamentos" },
      { q: "Quantos conflitos houve? Conte cada par de agendamentos do mesmo barbeiro, no mesmo dia, com horários sobrepostos (use a duração do serviço).", type: "num", ans: 7, tol: 0, unit: "conflitos" },
      { q: "Qual barbeiro teve mais minutos ocupados?", type: "choice", opts: ["Rafa", "Diego", "Léo"], ans: "Diego" },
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
    qs: ["Como você evitou dois agendamentos no mesmo horário?", "O que acontece se dois clientes clicam no mesmo horário ao mesmo tempo?", "Que decisão de interface você testou com alguém?"],
  },
  {
    id: "cardapio", area: "Front-end", t: "Cardápio que mostra o que tem hoje", h: "6 a 8h", time: ["45min", "4 a 6h", "1h", "30min"],
    cli: "Padaria Trigo Bom, balcão e pedidos para retirar",
    email: { de: "Sônia, dona da padaria", assunto: "Cliente pede o que não tem", corpo: "O cardápio é uma foto antiga no Instagram. Toda hora alguém chega pedindo algo que acabou ou perguntando se tem glúten. Queria um cardápio no celular que mostrasse o que tem hoje e os alérgenos. Mando a lista de produtos." },
    rest: "Quem atualiza é a atendente, pelo celular, no meio do movimento.",
    kit: [{ f: "produtos.csv", d: "Produto, categoria, preço, se está disponível hoje e alérgenos" }],
    checks: [
      { q: "Quantos produtos estão disponíveis hoje?", type: "num", ans: 18, tol: 0, unit: "produtos" },
      { q: "Quantos produtos contêm glúten?", type: "num", ans: 13, tol: 0, unit: "produtos" },
      { q: "Quantas categorias o cardápio tem?", type: "num", ans: 5, tol: 0, unit: "categorias" },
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
    qs: ["Como a atendente atualiza o cardápio no meio do movimento?", "Que cuidado de acessibilidade você teve?", "Por que não fazer carrinho e pagamento?"],
  },
  {
    id: "inscricoes", area: "Front-end", t: "Inscrição de voluntários sem papel", h: "6 a 8h", time: ["45min", "4 a 6h", "1h", "30min"],
    cli: "ONG Mãos Dadas, projetos sociais no bairro",
    email: { de: "Patrícia, coordenadora da ONG", assunto: "Ficha de papel não dá mais", corpo: "As inscrições de voluntários são em ficha de papel, e alguém digita depois. Vem e-mail errado, gente inscrita duas vezes, e perco tempo ligando para corrigir. Mando as inscrições do último mutirão, do jeito que foram digitadas." },
    rest: "Muitos voluntários se inscrevem pelo celular, com internet fraca.",
    kit: [{ f: "inscricoes_papel.csv", d: "Inscrições digitadas das fichas: nome, telefone, e-mail, área e disponibilidade" }],
    checks: [
      { q: "Quantas linhas têm e-mail inválido? Considere inválido o e-mail sem @, com espaço ou sem um ponto depois do @.", type: "num", ans: 8, tol: 0, unit: "e-mails" },
      { q: "Quantas inscrições são repetidas? Conte as linhas a mais com o mesmo telefone.", type: "num", ans: 6, tol: 0, unit: "repetidas" },
      { q: "Qual área recebeu mais inscrições?", type: "choice", opts: ["Reforço escolar", "Cozinha comunitária", "Eventos", "Comunicação"], ans: "Reforço escolar" },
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
    qs: ["Como você validou o e-mail sem irritar quem preenche?", "Que cuidados de acessibilidade o formulário tem?", "Onde o rascunho fica salvo e por quanto tempo?"],
  },

  // ------------------------------------------------------------------ BACK-END
  {
    id: "fila", area: "Back-end", t: "Fila de pedidos que não se perde", h: "10 a 14h", time: ["1h", "8 a 12h", "1h", "30min"],
    cli: "Lanchonete Ponto X, pedidos no balcão e por app de entrega",
    email: { de: "Jorge, dono da lanchonete", assunto: "A cozinha se perde no almoço", corpo: "Os pedidos chegam pelo balcão e pelo app de entrega e são anotados em papel. No almoço a cozinha perde a ordem, lanche sai trocado e o app me dá nota baixa. Mando todos os pedidos da última sexta." },
    rest: "A cozinha tem um tablet antigo. A internet cai às vezes.",
    kit: [{ f: "pedidos_sexta.csv", d: "200 pedidos com canal, hora de chegada, hora de pronto, itens e se teve erro" }],
    checks: [
      { q: "Quantos pedidos tiveram erro?", type: "num", ans: 22, tol: 0, unit: "pedidos" },
      { q: "Qual o tempo médio entre o pedido chegar e ficar pronto, em minutos?", type: "num", ans: 17.0, tol: 0.2, unit: "min" },
      { q: "Em qual faixa de 30 minutos chegaram mais pedidos?", type: "choice", opts: ["11:30–12:00", "12:00–12:30", "12:30–13:00", "13:00–13:30"], ans: "12:30–13:00" },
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
    qs: ["Como você garantiu a ordem dos pedidos?", "O que acontece se dois pedidos chegam no mesmo segundo?", "Como você testou a queda de internet?"],
  },
  {
    id: "clinica", area: "Back-end", t: "Lembrete que reduz faltas", h: "8 a 12h", time: ["1h", "6 a 10h", "1h", "30min"],
    cli: "Clínica Bem Viver, quatro especialidades",
    email: { de: "Dra. Renata, diretora da clínica", assunto: "Consulta vazia é prejuízo", corpo: "Muitos pacientes faltam sem avisar, e a vaga fica vazia enquanto outros esperam semanas. Hoje a recepção liga para confirmar quando dá tempo. Mando as consultas de setembro e outubro." },
    rest: "Sem dados de saúde nas mensagens: só nome, data, hora e especialidade.",
    kit: [{ f: "consultas.csv", d: "500 consultas com especialidade, se o paciente confirmou e se compareceu" }],
    checks: [
      { q: "Qual a taxa de faltas geral, em %?", type: "num", ans: 14.4, tol: 0.2, unit: "%" },
      { q: "Entre quem não confirmou, qual a taxa de faltas, em %?", type: "num", ans: 25.2, tol: 0.2, unit: "%" },
      { q: "Qual especialidade tem a maior taxa de faltas?", type: "choice", opts: ["Clínica geral", "Pediatria", "Dermatologia", "Ortopedia"], ans: "Dermatologia" },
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
    checks: [
      { q: "Quantos pedidos estão como pagos na loja mas não aparecem no gateway?", type: "num", ans: 5, tol: 0, unit: "pedidos" },
      { q: "Qual o valor total desses pedidos, em reais?", type: "num", ans: 723.94, tol: 0.01, unit: "R$" },
      { q: "Quantas transações a mais existem para pedidos já registrados no gateway (duplicadas)?", type: "num", ans: 4, tol: 0, unit: "transações" },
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
    qs: ["Como você tornou o webhook idempotente?", "O que acontece se a rotina falhar no meio?", "Como você testou os eventos fora de ordem?"],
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
    checks: [
      { q: "Qual foi a taxa de devoluções com atraso em 2025, em %? (total com atraso ÷ total de empréstimos)", type: "num", ans: 21.5, tol: 0.1, unit: "%" },
      { q: "Quantas horas de voluntário existem num trimestre de 13 semanas?", type: "num", ans: 78, tol: 0, unit: "horas" },
      { q: "Qual pedido tem a maior nota RICE? (alcance × impacto × confiança ÷ esforço)", type: "choice", opts: ["P01", "P02", "P03", "P04", "P08"], ans: "P01" },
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
    checks: [
      { q: "Dos que criaram conta, quantos % assistiram à 1ª aula?", type: "num", ans: 31.5, tol: 0.1, unit: "%" },
      { q: "Em qual etapa está a maior queda proporcional em relação à etapa anterior?", type: "choice", opts: ["2. Criou conta", "4. Fez o teste de nivelamento", "6. Voltou na semana 2", "7. Ativo na semana 4"], ans: "4. Fez o teste de nivelamento" },
      { q: "Quantos % dos que baixaram o app estão ativos na semana 4?", type: "num", ans: 6.4, tol: 0.1, unit: "%" },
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
    qs: ["Por que atacar o teste e não a semana 2?", "Como você mediria se o teste curto piora o nivelamento?", "O que diria ao time que queria gamificação?"],
  },
  {
    id: "nps", area: "Produto", t: "Um problema, R$ 2 mil", h: "4 a 6h", time: ["1h", "2 a 3h", "1h", "30min"],
    cli: "Mercadinho Bom Preço, bairro residencial",
    email: { de: "Seu Antônio, dono do mercadinho", assunto: "Fiz uma pesquisa e não sei o que fazer", corpo: "Pedi para os clientes darem uma nota de 0 a 10 e falarem o que melhorar. Vieram 120 respostas. Tenho R$ 2 mil para investir este mês e quero resolver o que mais incomoda. Mando as respostas já com o tema de cada comentário." },
    rest: "Orçamento de R$ 2 mil e uma única ação neste mês.",
    kit: [{ f: "pesquisa_clientes.csv", d: "120 respostas com nota de 0 a 10 e o tema do comentário" }],
    checks: [
      { q: "Qual o NPS do mercadinho? (% de notas 9–10 menos % de notas 0–6, arredondado)", type: "num", ans: 9, tol: 0, unit: "pontos" },
      { q: "Qual tema é o mais citado pelos detratores (notas 0 a 6)?", type: "choice", opts: ["Fila no caixa", "Preço", "Falta de produto", "Atendimento"], ans: "Fila no caixa" },
      { q: "Quantos % das respostas são de promotores?", type: "num", ans: 38.3, tol: 0.1, unit: "%" },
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
    qs: ["Por que fila e não preço?", "Como você mediria o efeito em um mês?", "O que faria com mais R$ 2 mil?"],
  },
];

export const TECH = /\b(react|python|node|java|sql|api|app|site|sistema|dashboard|banco de dados|javascript|c#|\.net|power ?bi|excel|planilha)\b/i;

export const kitUrl = (m, f) => `/kits/${m.id}/${f}`;

const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
const noDot = (s) => String(s || "").trim().replace(/\.$/, "");

export function checkAnswer(c, v) {
  if (v === undefined || v === null || v === "") return false;
  if (c.type === "choice") return v === c.ans;
  const n = Number(String(v).replace(",", ".").replace(/[^\d.-]/g, ""));
  return Number.isFinite(n) && Math.abs(n - c.ans) <= c.tol + 1e-9;
}

export function stories(m, f, publicUrl) {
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
    readme: `# ${m.t}\n\n> Projeto feito num cenário simulado do Level Zero: cliente e dados são fictícios; o problema e as decisões são reais.\n\n## O problema\n${cap(d.pain)}.\nQuem sofre: ${d.quem}.\n\n## O que decidi construir\n${cap(d.what)}.\n\n## Como eu mediria o impacto\n${cap(d.met)}: de ${d.a} para ${d.b} (estimado na simulação).\n${f.como ? cap(noDot(f.como)) + ".\n" : ""}\n## Quando o cliente mudou de ideia\n${m.twist.d}\n${d.twist ? cap(d.twist) + "." : ""}\n${d.stack ? "\n## Tecnologias\n" + d.stack + "\n" : ""}`,
    linkedin: `Num projeto recente, comecei pelo problema, não pela tecnologia.\n\nO cenário (simulado, no Level Zero): ${d.who} ${d.pain.charAt(0).toLowerCase() + d.pain.slice(1)}.\n\nAntes de construir, analisei os dados e entendi quem sofria com isso: ${d.quem}. Depois, escolhi só o essencial: ${d.what}.\n\nNo meio do caminho, o requisito mudou: ${m.twist.d.charAt(0).toLowerCase() + m.twist.d.slice(1)} ${d.twist ? "Como eu adaptei: " + d.twist.charAt(0).toLowerCase() + d.twist.slice(1) + "." : ""}\n\nPara saber se funcionou, eu acompanharia ${d.met.toLowerCase()}. Na simulação, o número iria de ${d.a} para ${d.b}.${publicUrl ? "\n\nO raciocínio completo e os links: " + publicUrl : ""}\n\n#portfolio #primeiroemprego #levelzero`,
    star: `Situação (cenário simulado): ${d.who} tinha um problema: ${d.pain.charAt(0).toLowerCase() + d.pain.slice(1)}.\n\nTarefa: resolver isso para ${d.quem}, respeitando a restrição: ${noDot(m.rest).toLowerCase()}.\n\nAção: comecei pelos dados, defini o escopo mínimo (${d.what})${d.stack ? " e implementei com " + d.stack : ""}. Quando o requisito mudou, ${d.twist ? d.twist.charAt(0).toLowerCase() + d.twist.slice(1) : "adaptei a solução"}.\n\nResultado esperado: ${d.met.toLowerCase()} iria de ${d.a} para ${d.b}, segundo a simulação. Na entrevista, deixe claro que o cenário é simulado e foque nas decisões.`,
  };
}

export function checkLevel(L, m, f) {
  if (L === 0) {
    const ok = m.checks.every((c, i) => checkAnswer(c, (f.answers || {})[i]));
    if (!ok) return "Acerte as três perguntas de verificação. Elas só saem analisando o kit.";
    if ((f.prob || "").length < 40) return "Escreva o problema com pelo menos uma frase completa.";
    if (TECH.test(f.prob)) return "Tire a tecnologia da frase do problema.";
    if (!f.quem) return "Diga quem sofre com o problema.";
  }
  if (L === 1) {
    const n = (f.feats || []).length;
    if (!n) return "Escolha pelo menos um item para o MVP.";
    if (n > 4) return "Escopo grande demais para um MVP. Fique com até 4 itens.";
    if (m.deliver === "product") {
      if (!/^https:\/\/\S+$/.test(f.link1 || "") || !/^https:\/\/\S+$/.test(f.link2 || "")) return "Envie os dois links (começando com https://) e deixe-os abertos para quem tiver o link.";
    } else {
      if (!f.repoCheck?.ok) return "Verifique o repositório no GitHub antes de continuar.";
      if (m.deliver === "web" && !/^https:\/\/\S+$/.test(f.demo || "")) return "Envie o link do site publicado (começando com https://).";
      if (f.demo && !/^https:\/\/\S+$/.test(f.demo)) return "O link do site precisa começar com https://";
      if (!f.stack) return "Informe as tecnologias que você usou.";
    }
    if ((f.crit || []).length < m.crit.length) return "Marque todos os critérios de aceite quando estiverem atendidos.";
    if ((f.testes || "").length < 60) return "Conte como você testou os critérios de aceite (pelo menos duas frases).";
  }
  if (L === 2) {
    if ((f.twistResp || "").length < 80) return "Explique o que você mudou por causa da reviravolta (pelo menos 80 caracteres).";
    if (!f.met) return "Escolha a métrica.";
    if (!f.antes || !f.depois) return "Preencha o antes e o depois.";
    if ((f.como || "").length < 30) return "Explique como mediu ou simulou o resultado.";
  }
  if (L === 3) {
    if (RUBRIC.some((r) => !(f.rubric || {})[r.k])) return "Faça a autoavaliação nos quatro critérios.";
  }
  return "";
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
};

// Horas de prática que uma missão concluída vale: o menor valor da estimativa, para não inflar.
export const missionHours = (m) => Number(String(m.h).match(/\d+/)?.[0] || 0);

// Uma missão conta como verificada quando foi concluída e, se é de código, o repositório passou na verificação.
export const isVerified = (m, p) => Array.isArray(p.done) && p.done.every(Boolean) && (m.deliver === "product" || p.repoOk === true);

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
  nps: [
    ["Classificar as respostas em promotores, neutros e detratores", "Promotores: 9 e 10. Neutros: 7 e 8. Detratores: 0 a 6. NPS = % de promotores − % de detratores."],
    ["Encontrar o tema que mais pesa entre os detratores", "Conte os temas só entre os detratores. O que aparece mais é o candidato a problema principal."],
    ["Escrever a recomendação de uma página", "Uma ação, quanto custa dentro dos R$ 2 mil e como medir no mês seguinte."],
  ],
};
