// Confere os kits gerados por pessoa e grava os fatos dos kits fixos (missões antigas).
// Uso: node scripts/testar_kits.mjs
// 1. Lê public/kits/*, analisa com lib/kits.js e grava lib/kits-legado.js.
// 2. Confere que a análise dos kits fixos dá as mesmas respostas de antes.
// 3. Gera 300 variações de cada missão e confere que as perguntas e a análise da IA fazem sentido.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const { analyze, generate, KIT_IDS } = await import(path.join(root, "lib/kits.js"));

function parseCsv(text) {
  const rows = [];
  let row = [], cur = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"' && text[i + 1] === '"') { cur += '"'; i++; } else if (c === '"') q = false; else cur += c; }
    else if (c === '"') q = true;
    else if (c === ",") { row.push(cur); cur = ""; }
    else if (c === "\n") { row.push(cur.replace(/\r$/, "")); rows.push(row); row = []; cur = ""; }
    else cur += c;
  }
  if (cur || row.length) { row.push(cur); rows.push(row); }
  return { header: rows[0], rows: rows.slice(1) };
}

const LEGACY_META = { estoque: { ing: "tomate", ingB: "cebola" } };
const legado = {};
for (const id of KIT_IDS) {
  const dir = path.join(root, "public/kits", id);
  if (!fs.existsSync(dir)) continue; // missão nova: só tem dados gerados por pessoa
  const files = Object.fromEntries(fs.readdirSync(dir).map((f) => [f, parseCsv(fs.readFileSync(path.join(dir, f), "utf8"))]));
  legado[id] = analyze(id, files, LEGACY_META[id] || {});
}
fs.writeFileSync(path.join(root, "lib/kits-legado.js"), `// Gerado por scripts/testar_kits.mjs a partir de public/kits. Não edite à mão.\nexport const LEGADO = ${JSON.stringify(legado, null, 2)};\n`);
const { MISSIONS, variantOf } = await import(path.join(root, "lib/missions.js"));

// Respostas que as missões antigas sempre tiveram (saídas de scripts/gerar_kits.py).
const ANTIGAS = {
  estoque: [2.03, "tomate", 3.2], churn: [28.7, "Mensal", 1.5], entregas: [29.5, "Alto da Serra", 6.3],
  agenda: [211, 7, "Diego"], cardapio: [18, 13, 5], inscricoes: [8, 6, "Reforço escolar"],
  fila: [22, 17.0, "12:30–13:00"], clinica: [14.4, 25.2, "Dermatologia"], conciliacao: [5, 723.94, 4],
  roadmap: [21.5, 78, "P01"], onboarding: [31.5, "4. Fez o teste de nivelamento", 6.4], nps: [9, "Fila no caixa", 38.3],
};

let erros = 0;
const falha = (msg) => { erros++; if (erros < 40) console.log("✗", msg); };

for (const m of MISSIONS) {
  if (!ANTIGAS[m.id]) continue;
  const v = variantOf(m, undefined);
  v.checks.forEach((c, i) => { if (c.ans !== ANTIGAS[m.id][i]) falha(`${m.id} legado q${i}: ${c.ans} ≠ ${ANTIGAS[m.id][i]}`); });
}

const check = (m, v, tag) => {
  v.checks.forEach((c, i) => {
    if (c.type === "choice" && !c.opts.includes(c.ans)) falha(`${tag} q${i}: resposta fora das opções`);
    if (c.type === "num" && !Number.isFinite(c.ans)) falha(`${tag} q${i}: resposta não numérica`);
  });
  const ai = v.ai;
  if (!ai || ai.claims.length !== 3 || ai.wrong < 0 || ai.wrong > 2) falha(`${tag}: análise da IA malformada`);
  if (ai.claims.some((c) => /NaN|undefined|Infinity/.test(c)) || /NaN|undefined|Infinity/.test(ai.why)) falha(`${tag}: texto da IA com valor inválido: ${ai.claims.join(" | ")} / ${ai.why}`);
  if (!ai.valid) falha(`${tag}: a frase errada da IA coincide com o valor certo`);
  const texts = [v.reaction, ...Object.values(v.model)];
  if (texts.some((s) => typeof s !== "string" || /NaN|undefined|Infinity/.test(s))) falha(`${tag}: texto com valor inválido`);
};

for (const m of MISSIONS) {
  if (legado[m.id]) check(m, variantOf(m, undefined), `${m.id} legado`);
  const vistos = new Set();
  for (let s = 1; s <= 300; s++) {
    const v = variantOf(m, s * 7919);
    check(m, v, `${m.id} semente ${s * 7919}`);
    vistos.add(JSON.stringify(v.checks.map((c) => c.ans)));
  }
  console.log(`${m.id.padEnd(12)} ${vistos.size} combinações de respostas em 300 sementes · ex.: ${JSON.stringify(variantOf(m, 7919).checks.map((c) => c.ans))}`);
}

// Os arquivos gerados para download precisam ter o tamanho certo.
for (const id of KIT_IDS) {
  const g = generate(id, 12345);
  for (const [f, tb] of Object.entries(g.files)) if (!tb.rows.length) falha(`${id}/${f} vazio`);
}

console.log(erros ? `\n${erros} problema(s).` : "\nTudo certo.");
process.exit(erros ? 1 : 0);
