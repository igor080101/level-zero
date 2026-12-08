import { MISSIONS, SKILLS, isVerified, missionHours, XP_PER_LEVEL } from "./missions";

const DAY = 86400000;
const avg = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);

// Monta os números da ficha a partir do que public_profile devolve.
// Tudo sai do progresso registrado nas missões; nada é digitado pela pessoa.
export function buildFicha(raw, now = new Date()) {
  const byId = Object.fromEntries(MISSIONS.map((m) => [m.id, m]));
  const progress = (raw.progress || []).filter((p) => byId[p.mission_id]);
  const levels = progress.reduce((t, p) => t + (p.done || []).filter(Boolean).length, 0);
  const xp = levels * XP_PER_LEVEL;

  const completed = progress.filter((p) => (p.done || []).every(Boolean));
  const verified = completed.filter((p) => isVerified(byId[p.mission_id], p));
  const hours = verified.reduce((t, p) => t + missionHours(byId[p.mission_id]), 0);

  const areas = {};
  for (const p of completed) { const a = byId[p.mission_id].area; areas[a] = (areas[a] || 0) + 1; }

  const firstTries = progress.flatMap((p) => Object.values(p.firstTry || {}));
  const firstTryPct = firstTries.length ? Math.round((firstTries.filter(Boolean).length / firstTries.length) * 100) : null;

  const repos = completed.filter((p) => p.repoOk).length;
  const twists = progress.filter((p) => p.done?.[2] && p.twistResp);
  const aiFound = progress.filter((p) => p.aiFound).length;

  const skills = {};
  for (const p of verified) for (const s of SKILLS[p.mission_id] || []) (skills[s] ||= []).push(byId[p.mission_id].t);
  const skillList = Object.entries(skills).map(([t, ms]) => ({ t, ms })).sort((a, b) => b.ms.length - a.ms.length);

  // Atividade: níveis concluídos por dia nas últimas 12 semanas (84 dias até hoje).
  const end = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const start = end - 83 * DAY;
  const counts = new Array(84).fill(0);
  for (const p of progress) {
    const dates = Object.values(p.doneAt || {});
    if (!dates.length && (p.done || []).some(Boolean) && p.updated_at) dates.push(p.updated_at);
    for (const d of dates) {
      const t = new Date(d); const day = Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate());
      const i = Math.round((day - start) / DAY);
      if (i >= 0 && i < 84) counts[i] += 1;
    }
  }
  const activeDays = counts.filter(Boolean).length;
  const heat = Array.from({ length: 12 }, (_, w) => counts.slice(w * 7, w * 7 + 7).map((c) => Math.min(3, c)));

  // Evolução: primeira x última missão concluída, por data de conclusão.
  const firstDone = (p) => Math.min(...Object.values(p.doneAt || {}).map((d) => new Date(d).getTime()).concat(new Date(p.updated_at || 0).getTime()));
  const ordered = [...completed].sort((a, b) => firstDone(a) - firstDone(b));
  const metric = (p) => ({
    tries: avg(Object.values(p.tries || {}).map(Number).filter(Number.isFinite)),
    rubric: avg(Object.values(p.rubric || {}).map(Number).filter(Number.isFinite)),
    feats: p.nfeats ?? null,
  });
  const evolution = ordered.length >= 2 ? { first: metric(ordered[0]), last: metric(ordered[ordered.length - 1]), n: ordered.length } : null;

  // Projetos: os escolhidos pela pessoa; sem escolha, os publicados mais recentes.
  const shows = raw.showcases || [];
  const featured = (raw.profile?.featured || []).map((id) => shows.find((s) => s.mission_id === id)).filter(Boolean);
  const projects = (featured.length ? featured : [...shows].sort((a, b) => String(b.updated_at).localeCompare(String(a.updated_at)))).slice(0, 3)
    .map((s) => ({ ...s, verifiedRepo: Boolean(progress.find((p) => p.mission_id === s.mission_id)?.repoOk) }));

  const twistItems = twists.slice(-2).reverse().map((p) => ({ mission: byId[p.mission_id].t, twist: (p.twistIdx === 1 && byId[p.mission_id].twist2 ? byId[p.mission_id].twist2 : byId[p.mission_id].twist).t, resp: p.twistResp }));

  return {
    xp, level: Math.floor(xp / 1000), toNext: 1000 - (xp % 1000), pct: (xp % 1000) / 10,
    hours, completed: completed.length, verified: verified.length, areas, firstTryPct, firstTries: firstTries.length,
    repos, twists: twists.length, aiFound, skills: skillList, heat, activeDays, evolution, projects, twistItems,
    lastActive: progress.reduce((t, p) => (p.updated_at > t ? p.updated_at : t), ""),
  };
}
