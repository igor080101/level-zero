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

  audiencia: {
    gen(R) {
      for (;;) {
        const fm = { "Receita completa": [0.55, R.uniform(0.85, 1.1)], "Receita rápida": [0.27, 1.35 * R.uniform(0.9, 1.2)], "Vlog de feira": [0.18, 0.55 * R.uniform(0.85, 1.2)] };
        const names = Object.keys(fm);
        const pratos = ["Lasanha de berinjela", "Frango xadrez", "Bolo de cenoura", "Feijoada vegana", "Pão de queijo", "Strogonoff de cogumelos", "Risoto de limão", "Torta de frango", "Panqueca de banana", "Moqueca de peixe", "Escondidinho", "Brigadeirão"];
        const queda = R.uniform(0.006, 0.014);
        const videos = [], met = [];
        let id = 0;
        for (let w = 0; w < 26; w++) for (const d of [0, 2, 4]) {
          const f = R.choices(names, names.map((n) => fm[n][0]));
          const dur = f === "Receita completa" ? R.int(11, 24) : f === "Receita rápida" ? R.int(4, 8) : R.int(9, 17);
          const prato = R.choice(pratos);
          const titulo = f === "Receita completa" ? `${prato} passo a passo` : f === "Receita rápida" ? `${prato} em poucos minutos` : `Feira de ${R.choice(["sábado", "domingo", "quarta"])} e ${prato.toLowerCase()}`;
          const vid = `V${String(++id).padStart(3, "0")}`;
          const longa = f === "Receita completa" && dur > 15;
          const views = Math.max(800, Math.round(16000 * (1 - queda * w) * fm[f][1] * (longa ? 0.8 : 1) * R.uniform(0.75, 1.25)));
          const ret = f === "Receita rápida" ? R.gauss(54, 5) : f === "Receita completa" ? R.gauss(longa ? 36 : 47, 4) : R.gauss(33, 4);
          const ctr = f === "Receita rápida" ? R.gauss(6.4, 0.8) : f === "Receita completa" ? R.gauss(5.4, 0.8) : R.gauss(3.6, 0.6);
          videos.push([vid, iso(day("2026-05-04", w * 7 + d)), titulo, f, dur]);
          met.push([vid, views, r1(Math.max(1, ctr)), r1(Math.min(90, Math.max(10, ret))), Math.round(views * R.uniform(0.004, 0.009))]);
        }
        const files = {
          "videos.csv": t(["video_id", "publicado_em", "titulo", "formato", "duracao_min"], videos),
          "metricas_7dias.csv": t(["video_id", "views_7d", "ctr_pct", "retencao_media_pct", "inscritos_ganhos"], met),
        };
        const f = KITS.audiencia.analyze(files);
        if (f.topTotal !== f.topAvg && f.nLongas > 0 && f.nCurtas > 0) return { files, meta: {} };
      }
    },
    analyze(F) {
      const ms = Object.fromEntries(F["metricas_7dias.csv"].rows.map((m) => [m[0], m]));
      const rows = F["videos.csv"].rows.map((v) => ({ f: v[3], dur: num(v[4]), views: num(ms[v[0]][1]), ret: num(ms[v[0]][3]) }));
      const tot = {}, cnt = {}, retS = {};
      rows.forEach((r) => { tot[r.f] = (tot[r.f] || 0) + r.views; cnt[r.f] = (cnt[r.f] || 0) + 1; retS[r.f] = (retS[r.f] || 0) + r.ret; });
      const fmts = Object.keys(cnt);
      const avg = Object.fromEntries(fmts.map((k) => [k, tot[k] / cnt[k]]));
      const retAvg = Object.fromEntries(fmts.map((k) => [k, retS[k] / cnt[k]]));
      const longas = rows.filter((r) => r.f === "Receita completa" && r.dur > 15), curtas = rows.filter((r) => r.f === "Receita completa" && r.dur <= 15);
      const mean = (xs) => (xs.length ? sum(xs) / xs.length : 0);
      const topTotal = maxBy(tot), topAvg = maxBy(avg);
      return {
        n: rows.length, media: Math.round(mean(rows.map((r) => r.views))), formatoRet: maxBy(retAvg), opts: fmts.sort(),
        nLongas: longas.length, nCurtas: curtas.length, retLongas: r1(mean(longas.map((r) => r.ret))), retCurtas: r1(mean(curtas.map((r) => r.ret))),
        topTotal, totalTop: tot[topTotal], avgTopTotal: Math.round(avg[topTotal]), topAvg, avgTopAvg: Math.round(avg[topAvg]),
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

  cineclube: {
    gen(R) {
      const dias = ["segunda", "terça", "quarta", "quinta", "sexta", "sábado", "domingo"];
      for (;;) {
        const pop = FILMES.map(() => R.uniform(0.3, 0.92));
        const w = FILMES.map(() => R.uniform(0.4, 2.2));
        const rows = [];
        let sid = 0;
        for (let i = 0; i < 30; i++) {
          const d = day("2026-11-01", i), wd = pyWeekday(d);
          if (wd < 3) continue;
          for (const h of wd === 5 ? ["15:00", "17:30", "20:00"] : ["17:30", "20:00"]) {
            if (R.random() < 0.08) continue; // sala cedida para um evento
            const k = R.choices([...FILMES.keys()], w);
            const fl = FILMES.at(k);
            const ac = R.random() < 0.22 ? R.choice(["legenda descritiva", "audiodescrição"]) : "";
            const occ = Math.min(1, Math.max(0.05, pop.at(k) + (wd === 5 ? 0.08 : 0) + (h === "20:00" ? 0.05 : 0) + R.gauss(0, 0.08)));
            rows.push([`S${String(++sid).padStart(2, "0")}`, iso(d), dias.at(wd), h, fl[0], fl[1], fl[2], fl[3], ac, Math.round(occ * 80), 80]);
          }
        }
        const files = { "programacao_novembro.csv": t(["sessao_id", "data", "dia_semana", "horario", "filme", "duracao_min", "classificacao", "versao", "acessibilidade", "ingressos_vendidos", "lugares"], rows) };
        const f = KITS.cineclube.analyze(files);
        if (f.acess > 0 && Math.abs(f.wrong - f.ocup) >= 1 && f.unique) return { files, meta: {} };
      }
    },
    analyze(F) {
      const s = F["programacao_novembro.csv"].rows;
      const films = [...new Set(s.map((r) => r[4]))];
      const occ = Object.fromEntries(films.map((fl) => { const xs = s.filter((r) => r[4] === fl); return [fl, sum(xs.map((r) => num(r[9]) / num(r[10]))) / xs.length]; }));
      const vals = Object.values(occ).sort((a, b) => b - a);
      return {
        n: s.length, acess: count(s, (r) => r[8]), top: maxBy(occ), unique: vals.length < 2 || vals[0] - vals[1] > 0.01, opts: [...films].sort(),
        ocup: r1((sum(s.map((r) => num(r[9]))) / sum(s.map((r) => num(r[10])))) * 100), wrong: r1((sum(Object.values(occ)) / films.length) * 100),
      };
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

  produtora: {
    gen(R) {
      const tipos = { Institucional: R.uniform(0.33, 0.48), Reels: R.uniform(0.6, 0.8), Evento: R.uniform(0.45, 0.6) };
      const eds = ["Nina", "Theo", "Lara", "Gui"];
      const clientes = ["Café Grão Fino", "Ótica Visão Clara", "Academia Movimento", "Floricultura Bela Flor", "Pet Shop Amigo Fiel", "Escola Pequeno Saber", "Pizzaria Forno a Lenha", "Estúdio de Yoga Prana"];
      const at = (n) => iso(day("2026-09-01", n));
      for (;;) {
        const proj = [], vers = [];
        for (let i = 1; i <= 40; i++) {
          const pid = `P${String(i).padStart(2, "0")}`;
          const tipo = R.choices(Object.keys(tipos), [35, 40, 25]);
          const ini = R.int(0, 70), prazo = ini + R.int(7, 16);
          let dt = ini, v = 0, ok = false;
          while (!ok) {
            v++;
            dt += R.int(1, 4);
            const env = dt;
            dt += R.int(0, 5);
            ok = R.random() < tipos[tipo] || v >= 6;
            vers.push([pid, v, at(env), at(dt), ok ? "aprovado" : "ajustes", ok ? 0 : R.int(1, 9)]);
          }
          proj.push([pid, R.choice(clientes), tipo, R.choice(eds), at(ini), at(prazo)]);
        }
        const files = {
          "projetos.csv": t(["projeto_id", "cliente", "tipo", "editor", "inicio", "prazo_entrega"], proj),
          "versoes.csv": t(["projeto_id", "versao", "enviada_em", "respondida_em", "resposta", "pedidos_de_ajuste"], vers),
        };
        const f = KITS.produtora.analyze(files);
        if (f.unique && f.atrasados > 0 && f.primeiraN > 0) return { files, meta: {} };
      }
    },
    analyze(F) {
      const ps = F["projetos.csv"].rows, vs = F["versoes.csv"].rows;
      const nv = {}, aprov = {};
      vs.forEach((v) => { nv[v[0]] = (nv[v[0]] || 0) + 1; if (v[4] === "aprovado") aprov[v[0]] = v[3]; });
      const tipos = [...new Set(ps.map((p) => p[2]))];
      const rt = Object.fromEntries(tipos.map((tp) => { const xs = ps.filter((p) => p[2] === tp); return [tp, sum(xs.map((p) => nv[p[0]])) / xs.length]; }));
      const vals = Object.values(rt).sort((a, b) => b - a);
      const primeiraN = count(ps, (p) => nv[p[0]] === 1);
      return {
        P: ps.length, nV: vs.length, atrasados: count(ps, (p) => aprov[p[0]] > p[5]), rodadas: r2(vs.length / ps.length),
        tipoTop: maxBy(rt), unique: vals.length < 2 || vals[0] - vals[1] > 0.05, opts: [...tipos].sort(),
        primeiraN, primeira: r1((primeiraN / ps.length) * 100), wrongPrimeira: r1((primeiraN / vs.length) * 100),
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

  // ------------------------------------------------------------------ DESIGN
  thumbnail: {
    gen(R) {
      const estilos = { "Rosto + texto": R.uniform(5.4, 6.6), "Só texto grande": R.uniform(4.0, 5.0), Paisagem: R.uniform(2.8, 3.6) };
      const cores = ["amarelo", "azul", "verde", "laranja", "branco"];
      const lugares = ["Chapada", "Ouro Preto", "Jericoacoara", "Bonito", "Ilhabela", "Paraty", "Lençóis", "Florianópolis", "Salvador", "Gramado", "Pipa", "Tiradentes"];
      for (;;) {
        const rows = [];
        for (let i = 1; i <= 60; i++) {
          const est = R.choices(Object.keys(estilos), [40, 30, 30]);
          const pal = est === "Paisagem" ? R.int(0, 3) : R.int(1, 8);
          const imp = Math.round(Math.exp(R.uniform(Math.log(6000), Math.log(180000))));
          const ctr = Math.max(0.6, estilos[est] - (pal > 4 ? R.uniform(0.8, 1.6) : 0) - (imp > 60000 ? R.uniform(0.6, 1.4) : 0) + R.gauss(0, 0.5));
          rows.push([`V${String(i).padStart(2, "0")}`, `${R.choice(lugares)} com ${R.choice(["R$ 300", "R$ 500", "pouco dinheiro", "mochila", "ônibus"])}`, est, R.choice(cores), pal, imp, Math.round((imp * ctr) / 100)]);
        }
        const files = { "thumbnails.csv": t(["video_id", "titulo", "estilo", "cor_dominante", "palavras_na_thumb", "impressoes", "cliques"], rows) };
        const f = KITS.thumbnail.analyze(files);
        if (f.unique && f.mais4 > 0 && Math.abs(f.wrongCtr - f.ctrCanal) >= 0.3) return { files, meta: {} };
      }
    },
    analyze(F) {
      const rs = F["thumbnails.csv"].rows.map((r) => ({ est: r[2], pal: num(r[4]), imp: num(r[5]), cli: num(r[6]) }));
      const ctr = (xs) => (sum(xs.map((r) => r.cli)) / sum(xs.map((r) => r.imp))) * 100;
      const ests = [...new Set(rs.map((r) => r.est))];
      const pe = Object.fromEntries(ests.map((e) => [e, ctr(rs.filter((r) => r.est === e))]));
      const vals = Object.values(pe).sort((a, b) => b - a);
      const m4 = rs.filter((r) => r.pal > 4);
      const top = maxBy(pe);
      return {
        estTop: top, ctrTop: r1(pe[top]), unique: vals.length < 2 || vals[0] - vals[1] > 0.1, opts: [...ests].sort(),
        mais4: m4.length, ctrMais4: r1(ctr(m4)), ctrCanal: r1(ctr(rs)), wrongCtr: r1((sum(rs.map((r) => r.cli / r.imp)) / rs.length) * 100),
      };
    },
  },

  podcast: {
    gen(R) {
      const forms = [
        ["Spotify", "Capa do podcast", 3000, 3000, "1:1", 0], ["Spotify", "Capa do episódio", 3000, 3000, "1:1", 1],
        ["YouTube", "Thumbnail", 1280, 720, "16:9", 1], ["YouTube", "Abertura do vídeo completo", 1920, 1080, "16:9", 1],
        ["Instagram", "Post no feed", 1080, 1350, "4:5", R.int(1, 2)], ["Instagram", "Reels", 1080, 1920, "9:16", R.int(2, 4)],
        ["Instagram", "Stories", 1080, 1920, "9:16", R.int(2, 5)], ["TikTok", "Vídeo curto", 1080, 1920, "9:16", R.int(1, 3)],
      ];
      const plat = { Spotify: R.uniform(0.25, 0.4), YouTube: R.uniform(0.2, 0.35), Instagram: R.uniform(0.15, 0.3), TikTok: R.uniform(0.08, 0.2) };
      const mob = { Spotify: [0.8, 0.17, 0.03], YouTube: [0.58, 0.27, 0.15], Instagram: [0.97, 0.03, 0], TikTok: [0.99, 0.01, 0] };
      const disp = ["celular", "computador", "TV"];
      for (;;) {
        const aud = [];
        for (let e = 1; e <= 12; e++) {
          const total = Math.round(R.uniform(1800, 3200) * (1 + e * 0.03));
          for (const [p, w] of Object.entries(plat)) {
            const n = total * w * R.uniform(0.85, 1.15);
            disp.forEach((d, k) => { const v = Math.round(n * mob[p][k] * R.uniform(0.9, 1.1)); if (v > 0) aud.push([`E${String(e).padStart(2, "0")}`, p, d, v]); });
          }
        }
        const files = {
          "formatos.csv": t(["plataforma", "peca", "largura_px", "altura_px", "proporcao", "quantidade_por_episodio"], forms),
          "audiencia.csv": t(["episodio", "plataforma", "dispositivo", "pessoas"], aud),
        };
        const f = KITS.podcast.analyze(files);
        if (f.unique) return { files, meta: {} };
      }
    },
    analyze(F) {
      const fs = F["formatos.csv"].rows, au = F["audiencia.csv"].rows;
      const pl = {};
      au.forEach((r) => { pl[r[1]] = (pl[r[1]] || 0) + num(r[3]); });
      const vals = Object.values(pl).sort((a, b) => b - a);
      const tot = sum(au.map((r) => num(r[3])));
      return {
        pecas: sum(fs.map((r) => num(r[5]))), nForm: new Set(fs.filter((r) => num(r[5]) > 0).map((r) => r[4])).size,
        celular: r1((sum(au.filter((r) => r[2] === "celular").map((r) => num(r[3]))) / tot) * 100),
        platTop: maxBy(pl), unique: vals[0] - vals[1] > tot * 0.01, opts: Object.keys(pl).sort(),
      };
    },
  },

  legendas: {
    gen(R) {
      const pares = [["#FFFFFF", "#FFD400"], ["#FFFFFF", "#8A8A8A"], ["#00B3FF", "#FFFFFF"], ["#FFFFFF", "#000000"], ["#FFD400", "#000000"]];
      const ruim = R.int(0, 2); // a combinação mais usada é uma das três de pouco contraste
      const pw = pares.map((_, i) => (i === ruim ? 5 : 1));
      const ganho = R.uniform(6, 12);
      for (;;) {
        const cortes = [], legs = [];
        for (let c = 1; c <= 24; c++) {
          const id = `C${String(c).padStart(2, "0")}`;
          const tem = R.random() < 0.6;
          cortes.push([id, tem ? "sim" : "nao", Math.round(Math.exp(R.uniform(Math.log(900), Math.log(25000)))), r1(Math.min(85, Math.max(10, R.gauss(38, 6) + (tem ? ganho : 0))))]);
          if (!tem) continue;
          const [ct, cf] = R.choices(pares, pw);
          let tm = R.uniform(0.5, 2);
          for (let k = 1; k <= R.int(8, 14); k++) {
            const tx = R.choice(FALAS);
            const dur = Math.max(0.5, tx.length / R.uniform(10, 18));
            legs.push([id, k, tx, tm.toFixed(1), (tm + dur).toFixed(1), ct, cf]);
            tm += dur + R.uniform(0.2, 1.5);
          }
        }
        const files = {
          "legendas.csv": t(["corte_id", "legenda_n", "texto", "inicio_s", "fim_s", "cor_texto", "cor_fundo"], legs),
          "cortes.csv": t(["corte_id", "tem_legenda", "views", "retencao_pct"], cortes),
        };
        const f = KITS.legendas.analyze(files);
        if (f.n42 > 0 && f.curtas > 0 && f.ratio < 4.5 && f.diff > 0) return { files, meta: {} };
      }
    },
    analyze(F) {
      const ls = F["legendas.csv"].rows, cs = F["cortes.csv"].rows;
      const lum = (hex) => { const c = [1, 3, 5].map((i) => parseInt(String(hex).slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
      const pairs = {};
      ls.forEach((l) => { const k = `${l[5]}|${l[6]}`; pairs[k] = (pairs[k] || 0) + 1; });
      const top = maxBy(pairs).split("|");
      const [la, lb] = [lum(top[0]), lum(top[1])].sort((a, b) => b - a);
      const mean = (xs) => sum(xs) / xs.length;
      const comL = cs.filter((c) => c[1] === "sim").map((c) => num(c[3])), semL = cs.filter((c) => c[1] === "nao").map((c) => num(c[3]));
      return {
        n42: count(ls, (l) => String(l[2]).length > 42), curtas: count(ls, (l) => num(l[4]) - num(l[3]) < 1), total: ls.length,
        diff: r1(mean(comL) - mean(semL)), texto: top[0], fundo: top[1], ratio: Math.round(((la + 0.05) / (lb + 0.05)) * 10) / 10,
      };
    },
  },

  festival: {
    gen(R) {
      const cats = ["Ficção", "Documentário", "Animação", "Experimental"];
      const cw = [R.uniform(30, 45), R.uniform(20, 35), R.uniform(10, 25), R.uniform(5, 15)];
      const nomes = ["Ana", "Bruno", "Carla", "Diego", "Elisa", "Fábio", "Gabi", "Heitor", "Iara", "João", "Kátia", "Luan", "Mel", "Nando", "Olga", "Pedro"];
      const sobren = ["Alves", "Barros", "Campos", "Dias", "Esteves", "Farias", "Góis", "Holanda", "Lins", "Moura", "Nunes", "Prado", "Rocha", "Siqueira"];
      for (;;) {
        const nSess = R.int(5, 7);
        const sw = Array.from({ length: nSess }, () => R.uniform(0.6, 1.6));
        const titles = R.sample(TITULOS, 40);
        const rows = titles.map((ti, i) => [`F${String(i + 1).padStart(2, "0")}`, ti, `${R.choice(nomes)} ${R.choice(sobren)}`, R.int(3, 25), R.choices(cats, cw), `Sessão ${R.choices([...Array(nSess).keys()], sw) + 1}`]);
        const files = { "filmes.csv": t(["filme_id", "titulo", "direcao", "duracao_min", "categoria", "sessao"], rows) };
        const f = KITS.festival.analyze(files);
        if (f.uniqueCat && f.nSess === nSess) return { files, meta: {} };
      }
    },
    analyze(F) {
      const fs = F["filmes.csv"].rows;
      const ses = {}, cat = {};
      fs.forEach((r) => { ses[r[5]] = (ses[r[5]] || 0) + 1; cat[r[4]] = (cat[r[4]] || 0) + 1; });
      const cv = Object.values(cat).sort((a, b) => b - a);
      const lens = fs.map((r) => String(r[1]).length);
      return {
        n: fs.length, nSess: Object.keys(ses).length, maiorSessao: Math.max(...Object.values(ses)), maxLen: Math.max(...lens), minLen: Math.min(...lens),
        catTop: maxBy(cat), uniqueCat: cv.length < 2 || cv[0] > cv[1], opts: Object.keys(cat).sort(),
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
// Falas de curtas fictícios, de tamanhos variados, para as legendas.
const FALAS = [
  "Eu não vou embora.", "Você ouviu isso?", "A gente combinou de se ver na praça depois do jogo.", "Fecha a porta, está entrando chuva.",
  "Faz tempo que ninguém aparece por aqui.", "Se o ônibus atrasar de novo, eu perco a entrevista e não tenho outra chance.",
  "Minha avó dizia que o rio lembra de tudo.", "Calma.", "Me espera no portão.", "Ninguém acreditou quando eu falei que a fábrica ia fechar.",
  "Ela guardou as cartas numa caixa de sapato.", "Amanhã a gente tenta de novo.", "Por que você não me contou antes que ia mudar de cidade?",
  "Olha o céu.", "Eu trouxe pão.", "Esse bairro já foi cheio de cinema, sabia? Hoje só sobrou o prédio vazio.", "Corre!",
  "A luz acabou no prédio inteiro.", "Você ainda tem aquela fita?", "Não é sobre o dinheiro, é sobre a gente conseguir ficar aqui.",
];
// Títulos de curtas fictícios, de 4 a mais de 50 caracteres.
const TITULOS = [
  "Raiz", "Eco", "Sal", "Vigília", "Maré Baixa", "Quintal", "Ferrugem", "Linha 8", "Antes do Apito", "O Peso da Chuva", "Domingo Sem Mar",
  "Cine Aurora", "Fio de Prumo", "As Mãos de Dona Cida", "Um Lugar Para Ficar", "Notas Sobre o Silêncio", "Quando o Rio Secou",
  "O Último Ônibus da Noite", "Varal", "Poeira", "Asfalto Quente", "Entre Muros", "Meio-Fio", "A Casa Amarela da Rua de Baixo",
  "Tudo o Que Coube na Mala", "Sereno", "Laje", "Os Dias em Que Ninguém Ligou a Televisão", "Fumaça", "Bairro Alto", "Janela Para o Viaduto",
  "Retrato de Família Com Um Lugar Vazio", "Chão de Terra", "Pipa", "Feira de Sábado", "Depois da Enchente, o Que Ficou Foi a Lama",
  "Moinho", "Sinal Fechado", "Cartografia de Uma Infância Que Eu Inventei", "Brasa", "Nó", "A Menina Que Contava os Trens", "Último Andar",
  "Canteiro", "Esquina", "Ventania", "O Que a Água Levou do Meu Avô",
];
// Filmes fictícios do cineclube: título, duração (min), classificação, versão.
const FILMES = [
  ["Maré Alta", 98, "12", "nacional"], ["O Último Bonde", 112, "14", "nacional"], ["Cartas para Valparaíso", 105, "Livre", "legendado"],
  ["A Ilha dos Pássaros", 84, "Livre", "dublado"], ["Noite em Lisboa", 121, "16", "legendado"], ["Os Meninos do Morro", 93, "10", "nacional"],
  ["Vento Norte", 101, "12", "legendado"],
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
