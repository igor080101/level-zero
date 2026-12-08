// Verificação do repositório entregue, pela API pública do GitHub (sem token).
// Confere se existe, se é público, se tem README e se recebeu commits depois que a missão começou.
export async function verifyRepo(url, startedAt) {
  const m = String(url || "").trim().match(/^https:\/\/github\.com\/([\w.-]+)\/([\w.-]+?)(?:\.git)?\/?$/);
  if (!m) return { ok: false, msg: "Use o link do repositório no formato https://github.com/usuario/repositorio." };
  const [, owner, repo] = m;
  try {
    const r = await fetch(`https://api.github.com/repos/${owner}/${repo}`, { headers: { Accept: "application/vnd.github+json" } });
    if (r.status === 404) return { ok: false, msg: "Repositório não encontrado. Confira o link e se ele está público." };
    if (r.status === 403 || r.status === 429) return { ok: false, msg: "O GitHub limitou as consultas por agora. Tente de novo em alguns minutos." };
    if (!r.ok) return { ok: false, msg: "Não foi possível consultar o GitHub agora. Tente de novo." };
    const info = await r.json();
    if (info.private) return { ok: false, msg: "O repositório está privado. Deixe-o público para entregar." };
    const readme = await fetch(`https://api.github.com/repos/${owner}/${repo}/readme`, { headers: { Accept: "application/vnd.github+json" } });
    if (readme.status === 404) return { ok: false, msg: "Encontramos o repositório, mas ele não tem README. Adicione um README e verifique de novo." };
    const pushed = new Date(info.pushed_at).getTime();
    const start = startedAt ? new Date(startedAt).getTime() : 0;
    if (start && pushed < start) return { ok: false, msg: "O último commit é de antes de você começar a missão. Envie o trabalho desta missão e verifique de novo." };
    return { ok: true, msg: `Repositório verificado: ${info.full_name}, público, com README e commits recentes.`, repo: info.full_name, at: new Date().toISOString() };
  } catch {
    return { ok: false, msg: "Sem conexão com o GitHub agora. Tente de novo." };
  }
}
