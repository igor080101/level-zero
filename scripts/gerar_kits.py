"""Gerador original dos kits fixos em public/kits/<missao>/.

Hoje cada pessoa recebe dados próprios (lib/kits.js). Estes kits continuam servindo
às missões começadas antes disso; os fatos deles ficam em lib/kits-legado.js
(rode node scripts/testar_kits.mjs se mudar algum CSV).


Uso: python3 scripts/gerar_kits.py
Os dados são fictícios e reprodutíveis (semente fixa). Se mudar algo aqui,
atualize as respostas em lib/missions.js com o que este script imprimir.
"""
import csv
import json
import os
import random
from collections import Counter, defaultdict
from datetime import date, datetime, timedelta

ROOT = os.path.join(os.path.dirname(__file__), "..", "public", "kits")


def write_csv(path, header, rows):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(header)
        w.writerows(rows)


answers = {}

# ---------------------------------------------------------------- estoque (Dados)
rnd = random.Random(42)
pratos = {
    "Feijoada": {"feijao": 120, "carne": 110, "arroz": 100, "cebola": 25},
    "Frango grelhado": {"frango": 180, "arroz": 100, "tomate": 60, "alface": 40},
    "Strogonoff": {"carne": 150, "creme de leite": 60, "arroz": 100, "cebola": 30, "tomate": 40},
    "Lasanha": {"massa": 110, "queijo": 80, "carne": 90, "tomate": 90},
    "Salada caesar": {"alface": 120, "frango": 90, "queijo": 30},
}
mix = {"Feijoada": 0.22, "Frango grelhado": 0.26, "Strogonoff": 0.2, "Lasanha": 0.18, "Salada caesar": 0.14}
start = date(2026, 8, 3)
days = [start + timedelta(d) for d in range(90)]
vendas = []
for d in days:
    total = {0: 55, 1: 58, 2: 60, 3: 62, 4: 70, 5: 48, 6: 0}[d.weekday()]
    if total == 0:
        continue
    total = int(total * rnd.uniform(0.9, 1.1))
    for p, share in mix.items():
        q = max(0, round(total * share * rnd.uniform(0.8, 1.2)))
        if d.weekday() == 2 and p == "Feijoada":
            q = round(q * 1.8)  # quarta é dia de feijoada
        vendas.append([d.isoformat(), p, q])
write_csv(f"{ROOT}/estoque/vendas.csv", ["data", "prato", "quantidade"], vendas)
write_csv(
    f"{ROOT}/estoque/ficha_tecnica.csv",
    ["prato", "ingrediente", "gramas_por_porcao"],
    [[p, i, g] for p, ing in pratos.items() for i, g in ing.items()],
)
estoque = {"arroz": 18.0, "feijao": 9.5, "carne": 14.0, "frango": 16.0, "tomate": 6.5,
           "cebola": 4.0, "alface": 5.5, "queijo": 7.0, "creme de leite": 4.5, "massa": 6.0}
write_csv(f"{ROOT}/estoque/estoque_atual.csv", ["ingrediente", "estoque_kg"],
          [[k, v] for k, v in estoque.items()])
last30 = set(d.isoformat() for d in days[-30:])
cons = defaultdict(float)
for d, p, q in vendas:
    if d in last30:
        for i, g in pratos[p].items():
            cons[i] += q * g / 1000
daily = {i: cons[i] / 30 for i in cons}  # média por dia corrido, inclusive domingos fechados
dias_restantes = {i: estoque[i] / daily[i] for i in daily}
first = min(dias_restantes, key=dias_restantes.get)
answers["estoque"] = {
    "tomate_kg_dia": round(daily["tomate"], 2),
    "acaba_primeiro": first,
    "dias": round(dias_restantes[first], 1),
    "ranking": sorted(((i, round(v, 1)) for i, v in dias_restantes.items()), key=lambda x: x[1])[:4],
}

# ---------------------------------------------------------------- agenda (Front-end)
rnd = random.Random(7)
servicos = {"Corte": 30, "Barba": 20, "Corte + barba": 45}
write_csv(f"{ROOT}/agenda/servicos.csv", ["servico", "duracao_min", "preco_reais"],
          [["Corte", 30, 45], ["Barba", 20, 30], ["Corte + barba", 45, 65]])
barbeiros = ["Rafa", "Diego", "Léo"]
semana = [date(2026, 11, 16) + timedelta(i) for i in range(6)]
nomes = ["Ana", "Bruno", "Caio", "Davi", "Edu", "Fábio", "Gui", "Hugo", "Igor", "João", "Kaio", "Lucas", "Matheus", "Nico", "Otávio", "Paulo", "Rui", "Saulo", "Téo", "Vitor"]
diasnome = ["segunda", "terça", "quarta", "quinta", "sexta", "sábado"]
agenda = []
for di, d in enumerate(semana):
    fim = 17 * 60 if di == 5 else 19 * 60
    for b in barbeiros:
        t = 9 * 60
        while True:
            t += rnd.choice([0, 0, 0, 15, 30, 45])
            s = rnd.choices(list(servicos), weights=[5, 2, 3])[0]
            if t + servicos[s] > fim:
                break
            agenda.append([d.isoformat(), diasnome[di], b, f"{t//60:02d}:{t%60:02d}", s, rnd.choice(nomes)])
            t += servicos[s]
# conflitos plantados: marcações por mensagem que caíram em cima de outra
plant = rnd.sample(range(len(agenda)), 7)
for k in plant:
    d, dn, b, ini, s, c = agenda[k]
    h, m = map(int, ini.split(":"))
    novo = h * 60 + m + rnd.choice([0, 10, 15])
    agenda.append([d, dn, b, f"{novo//60:02d}:{novo%60:02d}", rnd.choice(["Corte", "Barba"]), rnd.choice(nomes)])
agenda.sort(key=lambda r: (r[0], r[2], r[3]))
write_csv(f"{ROOT}/agenda/agenda_semana.csv", ["data", "dia_semana", "barbeiro", "inicio", "servico", "cliente"], agenda)
conf = 0
mins = Counter()
by = defaultdict(list)
for d, dn, b, ini, s, c in agenda:
    h, m = map(int, ini.split(":"))
    by[(d, b)].append((h * 60 + m, h * 60 + m + servicos[s]))
    mins[b] += servicos[s]
for k, lst in by.items():
    lst.sort()
    for i in range(len(lst)):
        for j in range(i + 1, len(lst)):
            if lst[j][0] < lst[i][1]:
                conf += 1
answers["agenda"] = {"total": len(agenda), "conflitos": conf, "mais_ocupado": mins.most_common(1)[0][0], "minutos": dict(mins)}

# ---------------------------------------------------------------- fila (Back-end)
rnd = random.Random(11)
itens_cardapio = ["X-burger", "X-salada", "X-bacon", "Misto quente", "Batata frita", "Suco", "Refrigerante"]
pedidos = []
base = datetime(2026, 11, 20, 10, 30)
for i in range(200):
    # pico no almoço
    minuto = int(rnd.triangular(0, 300, 105))
    rec = base + timedelta(minutes=minuto, seconds=rnd.randint(0, 59))
    pico = 75 <= minuto <= 150
    prep = rnd.uniform(14, 32) if pico else rnd.uniform(8, 16)
    pronto = rec + timedelta(minutes=prep)
    canal = rnd.choices(["balcao", "app"], weights=[45, 55])[0]
    erro = "sim" if rnd.random() < (0.16 if pico else 0.05) else "nao"
    itens = " + ".join(rnd.sample(itens_cardapio, rnd.randint(1, 3)))
    pedidos.append([canal, rec, pronto, itens, erro])
pedidos.sort(key=lambda r: r[1])
rows = []
for n, (canal, rec, pronto, itens, erro) in enumerate(pedidos, 1):
    rows.append([n, canal, rec.strftime("%H:%M:%S"), pronto.strftime("%H:%M:%S"), itens, erro])
write_csv(f"{ROOT}/fila/pedidos_sexta.csv", ["id", "canal", "recebido_em", "pronto_em", "itens", "erro"], rows)
erros = sum(1 for p in pedidos if p[4] == "sim")
media = sum((p[2] - p[1]).total_seconds() for p in pedidos) / len(pedidos) / 60
faixas = Counter()
for p in pedidos:
    m = p[1].hour * 60 + p[1].minute
    ini = (m // 30) * 30
    faixas[f"{ini//60:02d}:{ini%60:02d}–{(ini+30)//60:02d}:{(ini+30)%60:02d}"] += 1
answers["fila"] = {"erros": erros, "media_min": round(media, 1), "pico": faixas.most_common(1)[0][0], "faixas": dict(sorted(faixas.items()))}

# ---------------------------------------------------------------- roadmap (Produto)
req = [
    ["P01", "Lembrete de devolução por WhatsApp", "Coordenação", 600, 3, 80, 12],
    ["P02", "Renovação de empréstimo pelo celular", "Leitores", 450, 2, 80, 10],
    ["P03", "Catálogo online com busca", "Leitores", 900, 2, 50, 40],
    ["P04", "Relatório mensal para doadores", "Diretoria", 15, 3, 100, 6],
    ["P05", "Lista de espera para livros emprestados", "Leitores", 200, 1, 80, 8],
    ["P06", "App próprio para Android e iOS", "Diretoria", 900, 2, 20, 120],
    ["P07", "Cadastro de leitor com foto", "Voluntários", 300, 1, 50, 10],
    ["P08", "Painel de livros mais emprestados", "Coordenação", 30, 1, 100, 4],
    ["P09", "Multa automática por atraso", "Coordenação", 250, 1, 50, 16],
    ["P10", "Integração com a escola do bairro", "Diretoria", 400, 3, 30, 60],
]
write_csv(f"{ROOT}/roadmap/pedidos_funcionalidades.csv",
          ["id", "pedido", "quem_pediu", "alcance_leitores_mes", "impacto_1a3", "confianca_pct", "esforco_horas"], req)
rnd = random.Random(5)
meses = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"]
emp = []
for m in meses:
    e = rnd.randint(380, 520)
    a = round(e * rnd.uniform(0.17, 0.27))
    emp.append([f"{m}/2025", e, a])
write_csv(f"{ROOT}/roadmap/emprestimos_2025.csv", ["mes", "emprestimos", "devolvidos_com_atraso"], emp)
taxa = sum(r[2] for r in emp) / sum(r[1] for r in emp) * 100
rice = {r[0]: r[3] * r[4] * (r[5] / 100) / r[6] for r in req}
top = max(rice, key=rice.get)
answers["roadmap"] = {"taxa_atraso_pct": round(taxa, 1), "horas_trimestre": 6 * 13, "maior_rice": top,
                      "rice": {k: round(v, 1) for k, v in sorted(rice.items(), key=lambda x: -x[1])}}


# ---------------------------------------------------------------- churn (Dados)
rnd = random.Random(21)
planos = {"Mensal": 0.42, "Trimestral": 0.25, "Anual": 0.10}
alunos, freq = [], []
for aid in range(1, 301):
    plano = rnd.choices(list(planos), weights=[50, 30, 20])[0]
    inicio = date(2026, 3, 2) + timedelta(weeks=rnd.randint(0, 8))
    cancela = rnd.random() < planos[plano]
    sem_cancel = rnd.randint(9, 13) if cancela else None
    base_ci = rnd.uniform(2.5, 4.5)
    for w in range(1, 17):
        if sem_cancel and w >= sem_cancel:
            break
        ci = base_ci
        if sem_cancel and w >= 5:
            ci *= max(0.15, 1 - (w - 4) / (sem_cancel - 4))  # vai sumindo antes de cancelar
        freq.append([aid, w, max(0, min(7, round(rnd.gauss(ci, 0.7))))])
    cancel_em = (inicio + timedelta(weeks=sem_cancel)).isoformat() if cancela else ""
    alunos.append([aid, plano, inicio.isoformat(), cancel_em])
write_csv(f"{ROOT}/churn/alunos.csv", ["aluno_id", "plano", "inicio", "cancelou_em"], alunos)
write_csv(f"{ROOT}/churn/checkins_semanais.csv", ["aluno_id", "semana_desde_inicio", "checkins"], freq)
canc = {a[0] for a in alunos if a[3]}
taxa_c = len(canc) / len(alunos) * 100
por_plano = {pl: sum(1 for a in alunos if a[1] == pl and a[3]) / sum(1 for a in alunos if a[1] == pl) * 100 for pl in planos}
sem8 = [f[2] for f in freq if f[1] == 8 and f[0] in canc]
sem8_fica = [f[2] for f in freq if f[1] == 8 and f[0] not in canc]
answers["churn"] = {"taxa_cancel": round(taxa_c, 1), "plano_pior": max(por_plano, key=por_plano.get),
                    "por_plano": {k: round(v, 1) for k, v in por_plano.items()},
                    "media_sem8_cancelou": round(sum(sem8) / len(sem8), 1), "media_sem8_ficou": round(sum(sem8_fica) / len(sem8_fica), 1)}

# ---------------------------------------------------------------- entregas (Dados)
rnd = random.Random(33)
bairros = {"Centro": 2.0, "Vila Nova": 3.5, "Jardim América": 5.0, "Parque das Flores": 6.5, "Alto da Serra": 8.0}
ent = []
for i in range(1, 401):
    dia = date(2026, 10, 1) + timedelta(rnd.randint(0, 30))
    chuva = "sim" if dia.day in (3, 4, 9, 15, 16, 22, 27, 28) else "nao"
    b = rnd.choices(list(bairros), weights=[30, 25, 20, 15, 10])[0]
    km = round(bairros[b] * rnd.uniform(0.8, 1.2), 1)
    t = 15 + km * 4.2 + rnd.gauss(0, 5) + (9 if chuva == "sim" else 0)
    ent.append([i, dia.isoformat(), b, km, chuva, round(max(12, t)), 40])
write_csv(f"{ROOT}/entregas/entregas_outubro.csv", ["pedido_id", "data", "bairro", "distancia_km", "chovia", "tempo_entrega_min", "tempo_prometido_min"], ent)
atr = [e for e in ent if e[5] > e[6]]
pct_atr = len(atr) / len(ent) * 100
pb = {b: sum(1 for e in ent if e[2] == b and e[5] > e[6]) / sum(1 for e in ent if e[2] == b) * 100 for b in bairros}
chuv = [e[5] for e in ent if e[4] == "sim"]; seco = [e[5] for e in ent if e[4] == "nao"]
answers["entregas"] = {"pct_atraso": round(pct_atr, 1), "bairro_pior": max(pb, key=pb.get), "por_bairro": {k: round(v, 1) for k, v in pb.items()},
                       "min_a_mais_chuva": round(sum(chuv) / len(chuv) - sum(seco) / len(seco), 1)}

# ---------------------------------------------------------------- cardapio (Front-end)
prods = [
    ["Pão francês", "Pães", 0.9, "sim", "glúten"], ["Pão de queijo", "Pães", 3.5, "sim", "lactose"],
    ["Pão integral", "Pães", 12.0, "sim", "glúten"], ["Baguete", "Pães", 9.0, "nao", "glúten"],
    ["Croissant", "Doces", 8.5, "sim", "glúten; lactose"], ["Sonho", "Doces", 7.0, "sim", "glúten; lactose; ovo"],
    ["Bolo de cenoura (fatia)", "Doces", 9.0, "sim", "glúten; ovo"], ["Brigadeiro", "Doces", 3.0, "sim", "lactose"],
    ["Torta de limão (fatia)", "Doces", 12.0, "nao", "glúten; lactose; ovo"], ["Coxinha", "Salgados", 7.5, "sim", "glúten"],
    ["Esfiha de carne", "Salgados", 6.5, "sim", "glúten"], ["Empada de palmito", "Salgados", 8.0, "nao", "glúten; lactose"],
    ["Quiche de alho-poró", "Salgados", 14.0, "sim", "glúten; lactose; ovo"], ["Café expresso", "Bebidas", 6.0, "sim", ""],
    ["Café com leite", "Bebidas", 7.5, "sim", "lactose"], ["Suco de laranja", "Bebidas", 9.0, "sim", ""],
    ["Chocolate quente", "Bebidas", 11.0, "sim", "lactose"], ["Água com gás", "Bebidas", 5.0, "sim", ""],
    ["Misto quente", "Lanches", 13.0, "sim", "glúten; lactose"], ["Tapioca de queijo", "Lanches", 15.0, "sim", "lactose"],
    ["Sanduíche natural", "Lanches", 16.0, "nao", "glúten; ovo"], ["Omelete", "Lanches", 18.0, "sim", "ovo"],
]
write_csv(f"{ROOT}/cardapio/produtos.csv", ["produto", "categoria", "preco_reais", "disponivel_hoje", "alergenos"], prods)
answers["cardapio"] = {"disponiveis": sum(1 for p in prods if p[3] == "sim"), "categorias": len({p[1] for p in prods}),
                       "gluten": sum(1 for p in prods if "glúten" in p[4]), "sem_alergenos": sum(1 for p in prods if not p[4])}

# ---------------------------------------------------------------- inscricoes (Front-end)
rnd = random.Random(44)
areas = ["Reforço escolar", "Cozinha comunitária", "Eventos", "Comunicação"]
pn = ["Ana", "Beatriz", "Carlos", "Daniela", "Eduardo", "Fernanda", "Gabriel", "Helena", "Isabela", "Júlia", "Karen", "Lucas", "Marina", "Natália", "Pedro", "Rafaela", "Sofia", "Thiago", "Vanessa", "Yuri"]
sn = ["Silva", "Souza", "Costa", "Oliveira", "Pereira", "Lima", "Gomes", "Ribeiro"]
ins = []
for i in range(80):
    n = f"{rnd.choice(pn)} {rnd.choice(sn)}"
    tel = f"11 9{rnd.randint(1000,9999)}-{rnd.randint(1000,9999)}"
    user = n.lower().replace(" ", ".").replace("é", "e").replace("á", "a").replace("ú", "u").replace("í", "i")
    email = f"{user}@{rnd.choice(['gmail.com','hotmail.com','yahoo.com.br'])}"
    ins.append([n, tel, email, rnd.choices(areas, weights=[40, 25, 20, 15])[0], rnd.choice(["manhã", "tarde", "noite", "fim de semana"])])
bad = rnd.sample(range(80), 9)
for k in bad:
    e = ins[k][2]
    ins[k][2] = rnd.choice([e.replace("@", ""), e.replace(".com", ""), e.split("@")[0] + "@", e.replace("@", " @ ")])
dups = rnd.sample(range(80), 6)
for k in dups:
    r = list(ins[k]); r[3] = rnd.choice(areas); ins.append(r)
rnd.shuffle(ins)
write_csv(f"{ROOT}/inscricoes/inscricoes_papel.csv", ["nome", "telefone", "email", "area", "disponibilidade"], ins)
import re as _re
inval = sum(1 for r in ins if not _re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", r[2]))
tel_count = Counter(r[1] for r in ins)
dupl = sum(c - 1 for c in tel_count.values() if c > 1)
area_top = Counter(r[3] for r in ins).most_common(1)[0][0]
answers["inscricoes"] = {"emails_invalidos": inval, "duplicadas": dupl, "area_top": area_top, "total_linhas": len(ins)}

# ---------------------------------------------------------------- clinica (Back-end)
rnd = random.Random(55)
esp = {"Clínica geral": 0.12, "Pediatria": 0.10, "Dermatologia": 0.22, "Ortopedia": 0.16}
cons = []
for i in range(1, 501):
    d = date(2026, 9, 1) + timedelta(rnd.randint(0, 59))
    if d.weekday() == 6:
        d += timedelta(1)
    e = rnd.choices(list(esp), weights=[35, 25, 20, 20])[0]
    conf = rnd.random() < 0.6
    p_falta = esp[e] * (0.45 if conf else 1.9)
    falta = rnd.random() < p_falta
    cons.append([i, f"P{rnd.randint(1000, 1400)}", d.isoformat(), f"{rnd.randint(8, 17):02d}:{rnd.choice(['00', '30'])}", e, "sim" if conf else "nao", "nao" if falta else "sim"])
write_csv(f"{ROOT}/clinica/consultas.csv", ["consulta_id", "paciente_id", "data", "hora", "especialidade", "confirmou", "compareceu"], cons)
faltas = [c for c in cons if c[6] == "nao"]
nconf = [c for c in cons if c[5] == "nao"]
pe = {e: sum(1 for c in cons if c[4] == e and c[6] == "nao") / sum(1 for c in cons if c[4] == e) * 100 for e in esp}
answers["clinica"] = {"taxa_falta": round(len(faltas) / len(cons) * 100, 1),
                      "falta_nao_confirmou": round(sum(1 for c in nconf if c[6] == "nao") / len(nconf) * 100, 1),
                      "esp_pior": max(pe, key=pe.get), "por_esp": {k: round(v, 1) for k, v in pe.items()}}

# ---------------------------------------------------------------- conciliacao (Back-end)
rnd = random.Random(66)
loja, gw = [], []
tid = 9000
for i in range(1, 151):
    v = round(rnd.uniform(29, 480), 2)
    loja.append([f"L{i:04d}", v, "pago"])
    if i in (17, 42, 63, 88, 121):
        continue  # pago na loja, sem transação no gateway
    tid += 1
    gw.append([f"T{tid}", f"L{i:04d}", v, "aprovada"])
    if i in (30, 75, 110, 140):
        tid += 1
        gw.append([f"T{tid}", f"L{i:04d}", v, "aprovada"])  # webhook duplicado
rnd.shuffle(gw)
write_csv(f"{ROOT}/conciliacao/pedidos_loja.csv", ["pedido_id", "valor_reais", "status_loja"], loja)
write_csv(f"{ROOT}/conciliacao/extrato_gateway.csv", ["transacao_id", "pedido_id", "valor_reais", "status"], gw)
gw_ped = Counter(g[1] for g in gw)
sem = [l for l in loja if l[0] not in gw_ped]
answers["conciliacao"] = {"pagos_sem_gateway": len(sem), "valor_sem_gateway": round(sum(l[1] for l in sem), 2),
                          "duplicadas": sum(c - 1 for c in gw_ped.values() if c > 1)}

# ---------------------------------------------------------------- onboarding (Produto)
funil = [["1. Baixou o app", 10000], ["2. Criou conta", 6200], ["3. Escolheu a matéria", 5100],
         ["4. Fez o teste de nivelamento", 2300], ["5. Assistiu à 1ª aula", 1950], ["6. Voltou na semana 2", 1100], ["7. Ativo na semana 4", 640]]
write_csv(f"{ROOT}/onboarding/funil_outubro.csv", ["etapa", "usuarios"], funil)
write_csv(f"{ROOT}/onboarding/comentarios_loja.csv", ["nota", "comentario"], [
    [2, "O teste de nivelamento é enorme, desisti na metade"], [4, "Gostei das aulas, mas o teste inicial cansa"],
    [1, "Pede 40 perguntas antes de deixar eu estudar"], [5, "Aulas curtas e boas"], [3, "Não sei por que preciso fazer prova antes"],
    [2, "Travou no teste e perdi tudo"], [4, "Bom app, notificação demais"], [5, "Me ajudou no vestibular"],
    [3, "O teste podia ser opcional"], [2, "Muito longo para começar"]])
quedas = {funil[i + 1][0]: 1 - funil[i + 1][1] / funil[i][1] for i in range(len(funil) - 1)}
answers["onboarding"] = {"conv_cadastro_aula_pct": round(funil[4][1] / funil[1][1] * 100, 1),
                         "maior_queda": max(quedas, key=quedas.get), "quedas": {k: round(v * 100, 1) for k, v in quedas.items()},
                         "ativos_sem4_pct_baixou": round(640 / 10000 * 100, 1)}

# ---------------------------------------------------------------- nps (Produto)
rnd = random.Random(77)
temas = ["Fila no caixa", "Preço", "Falta de produto", "Atendimento", "Horário de funcionamento", "Limpeza"]
resp = []
for i in range(1, 121):
    nota = rnd.choices(range(11), weights=[2, 1, 2, 3, 3, 5, 8, 12, 16, 14, 12])[0]
    if nota <= 6:
        tema = rnd.choices(temas, weights=[38, 18, 22, 10, 7, 5])[0]
    elif nota <= 8:
        tema = rnd.choices(temas, weights=[20, 25, 20, 15, 12, 8])[0]
    else:
        tema = rnd.choices(temas, weights=[5, 10, 5, 50, 20, 10])[0]
    resp.append([i, nota, tema])
write_csv(f"{ROOT}/nps/pesquisa_clientes.csv", ["resposta_id", "nota_0a10", "tema_do_comentario"], resp)
prom = sum(1 for r in resp if r[1] >= 9); det = sum(1 for r in resp if r[1] <= 6)
tema_det = Counter(r[2] for r in resp if r[1] <= 6).most_common(1)[0][0]
answers["nps"] = {"nps": round((prom - det) / len(resp) * 100), "pct_promotores": round(prom / len(resp) * 100, 1),
                  "tema_detratores": tema_det, "detratores": det, "promotores": prom}

print(json.dumps(answers, ensure_ascii=False, indent=2))
