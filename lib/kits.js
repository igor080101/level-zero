// Dados de cada missão, gerados por pessoa.
// Quem começa uma missão recebe uma semente (fields.seed). A semente gera arquivos com a
// mesma história e números diferentes, e as respostas das perguntas saem dos próprios dados.
// Missões começadas antes disso (sem semente) usam os arquivos fixos de public/kits e os
// fatos de lib/kits-legado.js, gerado por scripts/testar_kits.mjs.

// ------------------------------------------------------------------ sorteio reprodutível
export function rng(seed) {
  let a = seed >>> 0;
  const random = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const R = {
    random,
    uniform: (lo, hi) => lo + (hi - lo) * random(),
    int: (lo, hi) => lo + Math.floor(random() * (hi - lo + 1)),
    choice: (xs) => xs[Math.floor(random() * xs.length)],
    choices: (xs, w) => {
      let r = random() * w.reduce((s, x) => s + x, 0);
      for (let i = 0; i < xs.length; i++) { r -= w[i]; if (r < 0) return xs[i]; }
      return xs[xs.length - 1];
    },
    shuffle: (xs) => {
      const a2 = [...xs];
      for (let i = a2.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [a2[i], a2[j]] = [a2[j], a2[i]]; }
      return a2;
    },
    sample: (xs, k) => R.shuffle(xs).slice(0, k),
    gauss: (mu, sd) => mu + sd * Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random()),
    triangular: (lo, hi, mode) => {
      const u = random(), c = (mode - lo) / (hi - lo);
      return u < c ? lo + Math.sqrt(u * (hi - lo) * (mode - lo)) : hi - Math.sqrt((1 - u) * (hi - lo) * (hi - mode));
    },
  };
  return R;
}

export const newSeed = () => Math.floor(Math.random() * 2 ** 31);

// ------------------------------------------------------------------ utilidades
const r1 = (x) => Math.round(x * 10) / 10;
const r2 = (x) => Math.round(x * 100) / 100;
const num = (x) => Number(x);
const sum = (xs) => xs.reduce((a, b) => a + b, 0);
const count = (xs, fn) => xs.filter(fn).length;
const maxBy = (obj) => Object.keys(obj).reduce((a, b) => (obj[b] > obj[a] ? b : a));
const minBy = (obj) => Object.keys(obj).reduce((a, b) => (obj[b] < obj[a] ? b : a));
const iso = (d) => d.toISOString().slice(0, 10);
const day = (s, n = 0) => { const d = new Date(`${s}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d; };
const pyWeekday = (d) => (d.getUTCDay() + 6) % 7; // segunda = 0, como no Python
const hhmm = (m) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
const mins = (s) => { const [h, m, sec] = String(s).split(":").map(Number); return h * 60 + m + (sec || 0) / 60; };
const t = (header, rows) => ({ header, rows });

// ------------------------------------------------------------------ geradores e análises
// gen(rnd) devolve { files: { nome: { header, rows } }, meta }.
// analyze(files, meta) devolve os fatos usados nas perguntas, nas reações e na análise da IA.
const KITS = {
  estoque: {
    gen(R) {
      const pratos = PRATOS;
      const mix = Object.fromEntries(Object.entries({ Feijoada: 0.22, "Frango grelhado": 0.26, Strogonoff: 0.2, Lasanha: 0.18, "Salada caesar": 0.14 }).map(([k, v]) => [k, v * R.uniform(0.8, 1.2)]));
      const vendas = [];
      for (let i = 0; i < 90; i++) {
        const d = day("2026-08-03", i);
        let total = [55, 58, 60, 62, 70, 48, 0][pyWeekday(d)];
        if (!total) continue;
        total = Math.floor(total * R.uniform(0.9, 1.1));
        for (const [p, share] of Object.entries(mix)) {
          let q = Math.max(0, Math.round(total * share * R.uniform(0.8, 1.2)));
          if (pyWeekday(d) === 2 && p === "Feijoada") q = Math.round(q * 1.8);
          vendas.push([iso(d), p, q]);
        }
      }
      const base = { arroz: 18, feijao: 9.5, carne: 14, frango: 16, tomate: 6.5, cebola: 4, alface: 5.5, queijo: 7, "creme de leite": 4.5, massa: 6 };
      const estoque = Object.entries(base).map(([k, v]) => [k, Math.round(v * R.uniform(0.75, 1.3) * 2) / 2]);
      const pool = ["tomate", "cebola", "alface", "queijo", "frango", "carne"];
      const [ing, ingB] = R.sample(pool, 2);
      return {
        files: {
          "vendas.csv": t(["data", "prato", "quantidade"], vendas),
          "ficha_tecnica.csv": t(["prato", "ingrediente", "gramas_por_porcao"], Object.entries(pratos).flatMap(([p, ig]) => Object.entries(ig).map(([i, g]) => [p, i, g]))),
          "estoque_atual.csv": t(["ingrediente", "estoque_kg"], estoque),
        },
        meta: { ing, ingB },
      };
    },
    analyze(F, meta) {
      const vendas = F["vendas.csv"].rows, ficha = F["ficha_tecnica.csv"].rows, est = F["estoque_atual.csv"].rows;
      const rec = {};
      for (const [p, i, g] of ficha) (rec[p] ||= {})[i] = num(g);
      const last = vendas.reduce((m, r) => (r[0] > m ? r[0] : m), "");
      const from = iso(day(last, -29));
      const win = vendas.filter((r) => r[0] >= from);
      const cons = {};
      for (const [, p, q] of win) for (const [i, g] of Object.entries(rec[p])) cons[i] = (cons[i] || 0) + (num(q) * g) / 1000;
      const daily = Object.fromEntries(Object.entries(cons).map(([i, c]) => [i, c / 30]));
      const stock = Object.fromEntries(est.map(([i, k]) => [i, num(k)]));
      const dias = Object.fromEntries(Object.keys(daily).map((i) => [i, stock[i] / daily[i]]));
      const first = minBy(dias);
      const openDays = new Set(win.map((r) => r[0])).size;
      const ranking = Object.keys(dias).sort((a, b) => dias[a] - dias[b]);
      return {
        ...meta, first, dias: r1(dias[first]), daily: r2(daily[meta.ing]), dailyB: r2(daily[meta.ingB]),
        wrongDailyB: r2(cons[meta.ingB] / openDays), openDays, porcoes30: sum(win.map((r) => num(r[2]))),
        opts: ranking.slice(0, 6).sort(),
      };
    },
  },

  churn: {
    gen(R) {
      const planos = { Mensal: R.uniform(0.35, 0.48), Trimestral: R.uniform(0.18, 0.3), Anual: R.uniform(0.06, 0.14) };
      const alunos = [], freq = [];
      for (let aid = 1; aid <= 300; aid++) {
        const plano = R.choices(Object.keys(planos), [50, 30, 20]);
        const inicio = day("2026-03-02", 7 * R.int(0, 8));
        const cancela = R.random() < planos[plano];
        const semC = cancela ? R.int(9, 13) : null;
        const base = R.uniform(2.5, 4.5);
        for (let w = 1; w <= 16; w++) {
          if (semC && w >= semC) break;
          let ci = base;
          if (semC && w >= 5) ci *= Math.max(0.15, 1 - (w - 4) / (semC - 4));
          freq.push([aid, w, Math.max(0, Math.min(7, Math.round(R.gauss(ci, 0.7))))]);
        }
        alunos.push([aid, plano, iso(inicio), cancela ? iso(day(iso(inicio), 7 * semC)) : ""]);
      }
      return { files: { "alunos.csv": t(["aluno_id", "plano", "inicio", "cancelou_em"], alunos), "checkins_semanais.csv": t(["aluno_id", "semana_desde_inicio", "checkins"], freq) }, meta: {} };
    },
    analyze(F) {
      const alunos = F["alunos.csv"].rows, freq = F["checkins_semanais.csv"].rows;
      const canc = new Set(alunos.filter((a) => a[3]).map((a) => String(a[0])));
      const planos = ["Mensal", "Trimestral", "Anual"];
      const por = Object.fromEntries(planos.map((pl) => [pl, (count(alunos, (a) => a[1] === pl && a[3]) / count(alunos, (a) => a[1] === pl)) * 100]));
      const pior = maxBy(por);
      const s8 = (c) => freq.filter((f) => num(f[1]) === 8 && canc.has(String(f[0])) === c).map((f) => num(f[2]));
      return {
        taxa: r1((canc.size / alunos.length) * 100), pior, porPior: r1(por[pior]),
        wrongRate: r1((count(alunos, (a) => a[1] === pior && a[3]) / alunos.length) * 100),
        sem8c: r1(sum(s8(true)) / s8(true).length), sem8f: r1(sum(s8(false)) / s8(false).length),
      };
    },
  },

  entregas: {
    gen(R) {
      const bairros = { Centro: 2.0, "Vila Nova": 3.5, "Jardim América": 5.0, "Parque das Flores": 6.5, "Alto da Serra": 8.0 };
      const w = [30, 25, 20, 15, 10].map((x) => x * R.uniform(0.75, 1.25));
      const chuva = new Set(R.sample(Array.from({ length: 31 }, (_, i) => i + 1), R.int(6, 10)));
      const extra = R.uniform(6, 12);
      const ent = [];
      for (let i = 1; i <= 400; i++) {
        const d = day("2026-10-01", R.int(0, 30));
        const ch = chuva.has(d.getUTCDate()) ? "sim" : "nao";
        const b = R.choices(Object.keys(bairros), w);
        const km = r1(bairros[b] * R.uniform(0.8, 1.2));
        const tm = 15 + km * 4.2 + R.gauss(0, 5) + (ch === "sim" ? extra : 0);
        ent.push([i, iso(d), b, km, ch, Math.round(Math.max(12, tm)), 40]);
      }
      return { files: { "entregas_outubro.csv": t(["pedido_id", "data", "bairro", "distancia_km", "chovia", "tempo_entrega_min", "tempo_prometido_min"], ent) }, meta: {} };
    },
    analyze(F) {
      const ent = F["entregas_outubro.csv"].rows;
      const late = (e) => num(e[5]) > num(e[6]);
      const bairros = [...new Set(ent.map((e) => e[2]))];
      const pb = Object.fromEntries(bairros.map((b) => [b, (count(ent, (e) => e[2] === b && late(e)) / count(ent, (e) => e[2] === b)) * 100]));
      const pior = maxBy(pb), best = minBy(pb);
      const atr = count(ent, late);
      const mean = (xs) => sum(xs) / xs.length;
      return {
        pct: r1((atr / ent.length) * 100), pior, piorRate: r1(pb[pior]), best, bestRate: r1(pb[best]),
        chuva: r1(mean(ent.filter((e) => e[4] === "sim").map((e) => num(e[5]))) - mean(ent.filter((e) => e[4] === "nao").map((e) => num(e[5])))),
        piorShare: r1((count(ent, (e) => e[2] === pior && late(e)) / atr) * 100),
      };
    },
  },

  agenda: {
    gen(R) {
      const dur = { Corte: 30, Barba: 20, "Corte + barba": 45 };
      const sw = [5, 2, 3].map((x) => x * R.uniform(0.7, 1.3));
      const barbeiros = ["Rafa", "Diego", "Léo"];
      const nomes = ["Ana", "Bruno", "Caio", "Davi", "Edu", "Fábio", "Gui", "Hugo", "Igor", "João", "Kaio", "Lucas", "Matheus", "Nico", "Otávio", "Paulo", "Rui", "Saulo", "Téo", "Vitor"];
      const dn = ["segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
      const ag = [];
      for (let di = 0; di < 6; di++) {
        const d = iso(day("2026-11-16", di));
        const fim = di === 5 ? 17 * 60 : 19 * 60;
        for (const b of barbeiros) {
          let tm = 9 * 60;
          for (;;) {
            tm += R.choice([0, 0, 0, 15, 30, 45]);
            const s = R.choices(Object.keys(dur), sw);
            if (tm + dur[s] > fim) break;
            ag.push([d, dn[di], b, hhmm(tm), s, R.choice(nomes)]);
            tm += dur[s];
          }
        }
      }
      // conflitos plantados: marcações por mensagem que caíram em cima de outra
      for (const k of R.sample([...ag.keys()], R.int(5, 9))) {
        const [d, dnm, b, ini] = ag[k];
        ag.push([d, dnm, b, hhmm(mins(ini) + R.choice([0, 10, 15, 20])), R.choice(["Corte", "Barba"]), R.choice(nomes)]);
      }
      ag.sort((x, y) => (x[0] + x[2] + x[3]).localeCompare(y[0] + y[2] + y[3]));
      return { files: { "agenda_semana.csv": t(["data", "dia_semana", "barbeiro", "inicio", "servico", "cliente"], ag), "servicos.csv": t(["servico", "duracao_min", "preco_reais"], [["Corte", 30, 45], ["Barba", 20, 30], ["Corte + barba", 45, 65]]) }, meta: {} };
    },
    analyze(F) {
      const ag = F["agenda_semana.csv"].rows;
      const dur = Object.fromEntries(F["servicos.csv"].rows.map((s) => [s[0], num(s[1])]));
      const by = {}, occ = {};
      for (const [d, , b, ini, s] of ag) {
        const a = mins(ini);
        (by[d + b] ||= []).push([a, a + dur[s]]);
        occ[b] = (occ[b] || 0) + dur[s];
      }
      let conf = 0, same = 0;
      for (const l of Object.values(by)) {
        l.sort((x, y) => x[0] - y[0]);
        for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) {
          if (l[j][0] < l[i][1]) conf++;
          if (l[j][0] === l[i][0]) same++;
        }
      }
      return { total: ag.length, conf, same, top: maxBy(occ) };
    },
  },

  cardapio: {
    gen(R) {
      const byCat = {};
      for (const p of PRODUTOS) (byCat[p[1]] ||= []).push(p);
      const keep = Object.values(byCat).flatMap((ps) => R.shuffle(ps).slice(0, Math.max(3, ps.length - R.int(0, 1))));
      const rows = PRODUTOS.filter((p) => keep.includes(p)).map(([n, c, pr, , al]) => [n, c, (Math.round(pr * R.uniform(0.9, 1.15) * 2) / 2).toFixed(2), R.random() < 0.8 ? "sim" : "nao", al]);
      return { files: { "produtos.csv": t(["produto", "categoria", "preco_reais", "disponivel_hoje", "alergenos"], rows) }, meta: {} };
    },
    analyze(F) {
      const ps = F["produtos.csv"].rows;
      return {
        disp: count(ps, (p) => p[3] === "sim"), cats: new Set(ps.map((p) => p[1])).size,
        gluten: count(ps, (p) => String(p[4]).includes("glúten")), semAlerg: count(ps, (p) => !p[4]),
        lact: count(ps, (p) => String(p[4]).includes("lactose")), lactExact: count(ps, (p) => p[4] === "lactose"),
      };
    },
  },

  inscricoes: {
    gen(R) {
      const areas = ["Reforço escolar", "Cozinha comunitária", "Eventos", "Comunicação"];
      const aw = [40, 25, 20, 15].map((x) => x * R.uniform(0.8, 1.2));
      const pn = ["Ana", "Beatriz", "Carlos", "Daniela", "Eduardo", "Fernanda", "Gabriel", "Helena", "Isabela", "Júlia", "Karen", "Lucas", "Marina", "Natália", "Pedro", "Rafaela", "Sofia", "Thiago", "Vanessa", "Yuri"];
      const sn = ["Silva", "Souza", "Costa", "Oliveira", "Pereira", "Lima", "Gomes", "Ribeiro"];
      const plain = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "");
      const ins = [];
      for (let i = 0; i < 80; i++) {
        const n = `${R.choice(pn)} ${R.choice(sn)}`;
        const tel = `11 9${R.int(1000, 9999)}-${R.int(1000, 9999)}`;
        const email = `${plain(n.toLowerCase().replace(" ", "."))}@${R.choice(["gmail.com", "hotmail.com", "yahoo.com.br"])}`;
        ins.push([n, tel, email, R.choices(areas, aw), R.choice(["manhã", "tarde", "noite", "fim de semana"])]);
      }
      for (const k of R.sample([...ins.keys()], R.int(6, 11))) {
        const e = ins[k][2];
        ins[k][2] = R.choice([e.replace("@", ""), e.replace(".com", ""), e.split("@")[0] + "@", e.replace("@", " @ ")]);
      }
      for (const k of R.sample([...ins.keys()], R.int(4, 8))) { const r = [...ins[k]]; r[3] = R.choice(areas); ins.push(r); }
      return { files: { "inscricoes_papel.csv": t(["nome", "telefone", "email", "area", "disponibilidade"], R.shuffle(ins)) }, meta: {} };
    },
    analyze(F) {
      const ins = F["inscricoes_papel.csv"].rows;
      const extra = (key) => { const c = {}; ins.forEach((r) => { c[key(r)] = (c[key(r)] || 0) + 1; }); return sum(Object.values(c).filter((n) => n > 1).map((n) => n - 1)); };
      const areas = {};
      ins.forEach((r) => { areas[r[3]] = (areas[r[3]] || 0) + 1; });
      const inval = count(ins, (r) => !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(r[2]));
      const dup = extra((r) => r[1]);
      const dupName = extra((r) => r[0]);
      const noAt = count(ins, (r) => !String(r[2]).includes("@"));
      return { inval, dup, dupName, noAt, top: maxBy(areas), total: ins.length };
    },
  },

  fila: {
    gen(R) {
      const itens = ["X-burger", "X-salada", "X-bacon", "Misto quente", "Batata frita", "Suco", "Refrigerante"];
      const mode = R.uniform(80, 125), errPico = R.uniform(0.12, 0.2);
      const base = Date.UTC(2026, 10, 20, 10, 30);
      const ps = [];
      for (let i = 0; i < 200; i++) {
        const minuto = Math.floor(R.triangular(0, 300, mode));
        const rec = base + (minuto * 60 + R.int(0, 59)) * 1000;
        const pico = minuto >= 75 && minuto <= 150;
        const prep = pico ? R.uniform(14, 32) : R.uniform(8, 16);
        ps.push([R.choices(["balcao", "app"], [45, 55]), rec, rec + prep * 60000, R.sample(itens, R.int(1, 3)).join(" + "), R.random() < (pico ? errPico : 0.05) ? "sim" : "nao"]);
      }
      ps.sort((a, b) => a[1] - b[1]);
      const clock = (ms) => new Date(ms).toISOString().slice(11, 19);
      return { files: { "pedidos_sexta.csv": t(["id", "canal", "recebido_em", "pronto_em", "itens", "erro"], ps.map((p, i) => [i + 1, p[0], clock(p[1]), clock(p[2]), p[3], p[4]])) }, meta: {} };
    },
    analyze(F) {
      const ps = F["pedidos_sexta.csv"].rows;
      const fx = {};
      ps.forEach((p) => { const m = Math.floor(mins(p[2])); const a = Math.floor(m / 30) * 30; const k = `${hhmm(a)}–${hhmm(a + 30)}`; fx[k] = (fx[k] || 0) + 1; });
      const pico = maxBy(fx);
      const inPeak = ps.filter((p) => mins(p[2]) >= 11 * 60 + 45 && mins(p[2]) < 13 * 60);
      const errPeak = count(inPeak, (p) => p[5] === "sim");
      return {
        erros: count(ps, (p) => p[5] === "sim"), media: r1(sum(ps.map((p) => mins(p[3]) - mins(p[2]))) / ps.length), pico,
        opts: Object.keys(fx).sort((a, b) => fx[b] - fx[a]).slice(0, 4).sort(),
        nPeak: inPeak.length, errPeak, peakRate: r1((errPeak / inPeak.length) * 100), wrongPeakRate: r1((errPeak / ps.length) * 100),
      };
    },
  },

  clinica: {
    gen(R) {
      const esp = { "Clínica geral": 0.12, Pediatria: 0.1, Dermatologia: 0.22, Ortopedia: 0.16 };
      Object.keys(esp).forEach((k) => { esp[k] *= R.uniform(0.7, 1.3); });
      const pc = R.uniform(0.5, 0.7);
      const cs = [];
      for (let i = 1; i <= 500; i++) {
        let d = day("2026-09-01", R.int(0, 59));
        if (pyWeekday(d) === 6) d = day(iso(d), 1);
        const e = R.choices(Object.keys(esp), [35, 25, 20, 20]);
        const conf = R.random() < pc;
        const falta = R.random() < esp[e] * (conf ? 0.45 : 1.9);
        cs.push([i, `P${R.int(1000, 1400)}`, iso(d), `${String(R.int(8, 17)).padStart(2, "0")}:${R.choice(["00", "30"])}`, e, conf ? "sim" : "nao", falta ? "nao" : "sim"]);
      }
      return { files: { "consultas.csv": t(["consulta_id", "paciente_id", "data", "hora", "especialidade", "confirmou", "compareceu"], cs) }, meta: {} };
    },
    analyze(F) {
      const cs = F["consultas.csv"].rows;
      const falta = (c) => c[6] === "nao";
      const conf = cs.filter((c) => c[5] === "sim"), nconf = cs.filter((c) => c[5] === "nao");
      const esps = [...new Set(cs.map((c) => c[4]))];
      const pe = Object.fromEntries(esps.map((e) => [e, count(cs, (c) => c[4] === e && falta(c)) / count(cs, (c) => c[4] === e)]));
      return {
        taxa: r1((count(cs, falta) / cs.length) * 100), naoConf: r1((count(nconf, falta) / nconf.length) * 100), pior: maxBy(pe),
        nConf: conf.length, confRate: r1((count(conf, falta) / conf.length) * 100), wrongConf: r1((count(conf, falta) / cs.length) * 100),
      };
    },
  },

  conciliacao: {
    gen(R) {
      const ids = R.shuffle(Array.from({ length: 150 }, (_, i) => i + 1));
      const miss = new Set(ids.slice(0, R.int(3, 7))), dupl = new Set(ids.slice(10, 10 + R.int(2, 6)));
      const loja = [], gw = [];
      let tid = 9000;
      for (let i = 1; i <= 150; i++) {
        const v = R.uniform(29, 480).toFixed(2);
        const pid = `L${String(i).padStart(4, "0")}`;
        loja.push([pid, v, "pago"]);
        if (miss.has(i)) continue;
        gw.push([`T${++tid}`, pid, v, "aprovada"]);
        if (dupl.has(i)) gw.push([`T${++tid}`, pid, v, "aprovada"]);
      }
      return { files: { "pedidos_loja.csv": t(["pedido_id", "valor_reais", "status_loja"], loja), "extrato_gateway.csv": t(["transacao_id", "pedido_id", "valor_reais", "status"], R.shuffle(gw)) }, meta: {} };
    },
    analyze(F) {
      const loja = F["pedidos_loja.csv"].rows, gw = F["extrato_gateway.csv"].rows;
      const c = {};
      gw.forEach((g) => { c[g[1]] = (c[g[1]] || 0) + 1; });
      const sem = loja.filter((l) => !c[l[0]]);
      const dupIds = Object.keys(c).filter((k) => c[k] > 1);
      const val = Object.fromEntries(loja.map((l) => [l[0], num(l[1])]));
      return {
        sem: sem.length, valor: r2(sum(sem.map((l) => num(l[1])))), dup: sum(dupIds.map((k) => c[k] - 1)),
        dupValor: r2(sum(dupIds.map((k) => val[k] * (c[k] - 1)))), wrongDupValor: r2(sum(dupIds.map((k) => val[k] * c[k]))),
      };
    },
  },

  roadmap: {
    gen(R) {
      const meses = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
      for (;;) {
        const emp = meses.map((m) => { const e = R.int(300, 560); return [`${m}/2025`, e, Math.round(e * R.uniform(0.14, 0.3))]; });
        const f = KITS.roadmap.analyze({ "emprestimos_2025.csv": t([], emp), "pedidos_funcionalidades.csv": t([], PEDIDOS) });
        if (f.media !== f.taxa) return { files: { "pedidos_funcionalidades.csv": t(["id", "pedido", "quem_pediu", "alcance_leitores_mes", "impacto_1a3", "confianca_pct", "esforco_horas"], PEDIDOS), "emprestimos_2025.csv": t(["mes", "emprestimos", "devolvidos_com_atraso"], emp) }, meta: {} };
      }
    },
    analyze(F) {
      const emp = F["emprestimos_2025.csv"].rows, req = F["pedidos_funcionalidades.csv"].rows;
      const rice = Object.fromEntries(req.map((r) => [r[0], (num(r[3]) * num(r[4]) * (num(r[5]) / 100)) / num(r[6])]));
      return {
        taxa: r1((sum(emp.map((e) => num(e[2]))) / sum(emp.map((e) => num(e[1])))) * 100),
        media: r1((sum(emp.map((e) => num(e[2]) / num(e[1]))) / emp.length) * 100), top: maxBy(rice),
      };
    },
  },

  onboarding: {
    gen(R) {
      const conv = [R.uniform(0.55, 0.68), R.uniform(0.78, 0.88), R.uniform(0.38, 0.48), R.uniform(0.8, 0.9), R.uniform(0.52, 0.62), R.uniform(0.55, 0.65)];
      const nomes = ["1. Baixou o app", "2. Criou conta", "3. Escolheu a matéria", "4. Fez o teste de nivelamento", "5. Assistiu à 1ª aula", "6. Voltou na semana 2", "7. Ativo na semana 4"];
      let n = 10000;
      const funil = [[nomes[0], n]];
      conv.forEach((c, i) => { n = Math.round((n * c) / 10) * 10; funil.push([nomes[i + 1], n]); });
      return { files: { "funil_outubro.csv": t(["etapa", "usuarios"], funil), "comentarios_loja.csv": t(["nota", "comentario"], COMENTARIOS) }, meta: {} };
    },
    analyze(F) {
      const fu = F["funil_outubro.csv"].rows.map((r) => [r[0], num(r[1])]);
      const quedas = Object.fromEntries(fu.slice(1).map((r, i) => [r[0], 1 - r[1] / fu[i][1]]));
      const maior = maxBy(quedas);
      return {
        conv: r1((fu[4][1] / fu[1][1]) * 100), aulaBaixou: r1((fu[4][1] / fu[0][1]) * 100), maior, maiorQueda: Math.round(quedas[maior] * 100),
        ativos: r1((fu[6][1] / fu[0][1]) * 100),
      };
    },
  },

  nps: {
    gen(R) {
      const temas = ["Fila no caixa", "Preço", "Falta de produto", "Atendimento", "Horário de funcionamento", "Limpeza"];
      const jit = (ws) => ws.map((x) => x * R.uniform(0.85, 1.15));
      const notaW = jit([2, 1, 2, 3, 3, 5, 8, 12, 16, 14, 12]);
      const det = jit([38, 18, 22, 10, 7, 5]), neu = jit([20, 25, 20, 15, 12, 8]), pro = jit([5, 10, 5, 50, 20, 10]);
      const resp = [];
      for (let i = 1; i <= 120; i++) {
        const nota = R.choices([...Array(11).keys()], notaW);
        resp.push([i, nota, R.choices(temas, nota <= 6 ? det : nota <= 8 ? neu : pro)]);
      }
      return { files: { "pesquisa_clientes.csv": t(["resposta_id", "nota_0a10", "tema_do_comentario"], resp) }, meta: {} };
    },
    analyze(F) {
      const rs = F["pesquisa_clientes.csv"].rows.map((r) => [r[0], num(r[1]), r[2]]);
      const prom = count(rs, (r) => r[1] >= 9), det = count(rs, (r) => r[1] <= 6), quase = count(rs, (r) => r[1] >= 7);
      const tm = {};
      rs.filter((r) => r[1] <= 6).forEach((r) => { tm[r[2]] = (tm[r[2]] || 0) + 1; });
      return {
        nps: Math.round(((prom - det) / rs.length) * 100), wrongNps: Math.round(((quase - det) / rs.length) * 100),
        prom: r1((prom / rs.length) * 100), tema: maxBy(tm),
      };
    },
  },
};

// Dados fixos usados por mais de um gerador.
const PRATOS = {
  Feijoada: { feijao: 120, carne: 110, arroz: 100, cebola: 25 },
  "Frango grelhado": { frango: 180, arroz: 100, tomate: 60, alface: 40 },
  Strogonoff: { carne: 150, "creme de leite": 60, arroz: 100, cebola: 30, tomate: 40 },
  Lasanha: { massa: 110, queijo: 80, carne: 90, tomate: 90 },
  "Salada caesar": { alface: 120, frango: 90, queijo: 30 },
};
const PRODUTOS = [
  ["Pão francês", "Pães", 0.9, "", "glúten"], ["Pão de queijo", "Pães", 3.5, "", "lactose"], ["Pão integral", "Pães", 12.0, "", "glúten"], ["Baguete", "Pães", 9.0, "", "glúten"],
  ["Croissant", "Doces", 8.5, "", "glúten; lactose"], ["Sonho", "Doces", 7.0, "", "glúten; lactose; ovo"], ["Bolo de cenoura (fatia)", "Doces", 9.0, "", "glúten; ovo"],
  ["Brigadeiro", "Doces", 3.0, "", "lactose"], ["Torta de limão (fatia)", "Doces", 12.0, "", "glúten; lactose; ovo"], ["Coxinha", "Salgados", 7.5, "", "glúten"],
  ["Esfiha de carne", "Salgados", 6.5, "", "glúten"], ["Empada de palmito", "Salgados", 8.0, "", "glúten; lactose"], ["Quiche de alho-poró", "Salgados", 14.0, "", "glúten; lactose; ovo"],
  ["Café expresso", "Bebidas", 6.0, "", ""], ["Café com leite", "Bebidas", 7.5, "", "lactose"], ["Suco de laranja", "Bebidas", 9.0, "", ""],
  ["Chocolate quente", "Bebidas", 11.0, "", "lactose"], ["Água com gás", "Bebidas", 5.0, "", ""], ["Misto quente", "Lanches", 13.0, "", "glúten; lactose"],
  ["Tapioca de queijo", "Lanches", 15.0, "", "lactose"], ["Sanduíche natural", "Lanches", 16.0, "", "glúten; ovo"], ["Omelete", "Lanches", 18.0, "", "ovo"],
];
const PEDIDOS = [
  ["P01", "Lembrete de devolução por WhatsApp", "Coordenação", 600, 3, 80, 12], ["P02", "Renovação de empréstimo pelo celular", "Leitores", 450, 2, 80, 10],
  ["P03", "Catálogo online com busca", "Leitores", 900, 2, 50, 40], ["P04", "Relatório mensal para doadores", "Diretoria", 15, 3, 100, 6],
  ["P05", "Lista de espera para livros emprestados", "Leitores", 200, 1, 80, 8], ["P06", "App próprio para Android e iOS", "Diretoria", 900, 2, 20, 120],
  ["P07", "Cadastro de leitor com foto", "Voluntários", 300, 1, 50, 10], ["P08", "Painel de livros mais emprestados", "Coordenação", 30, 1, 100, 4],
  ["P09", "Multa automática por atraso", "Coordenação", 250, 1, 50, 16], ["P10", "Integração com a escola do bairro", "Diretoria", 400, 3, 30, 60],
];
const COMENTARIOS = [
  [2, "O teste de nivelamento é enorme, desisti na metade"], [4, "Gostei das aulas, mas o teste inicial cansa"], [1, "Pede 40 perguntas antes de deixar eu estudar"],
  [5, "Aulas curtas e boas"], [3, "Não sei por que preciso fazer prova antes"], [2, "Travou no teste e perdi tudo"], [4, "Bom app, notificação demais"],
  [5, "Me ajudou no vestibular"], [3, "O teste podia ser opcional"], [2, "Muito longo para começar"],
];

// ------------------------------------------------------------------ API
export function generate(id, seed) {
  const k = KITS[id];
  const { files, meta } = k.gen(rng(seed));
  return { files, facts: k.analyze(files, meta) };
}

export const analyze = (id, files, meta = {}) => KITS[id].analyze(files, meta);
export const KIT_IDS = Object.keys(KITS);

const cell = (v) => { const s = String(v ?? ""); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
export const toCsv = ({ header, rows }) => [header, ...rows].map((r) => r.map(cell).join(",")).join("\n") + "\n";
