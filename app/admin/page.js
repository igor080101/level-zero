"use client";
import { useEffect, useState } from "react";
import Guard from "@/components/Guard";
import { supabase } from "@/lib/supabase";
import { MISSIONS } from "@/lib/missions";

export default function Admin() {
  return <Guard admin><Dashboard /></Guard>;
}

// Métricas de validação: quem se cadastrou, quem começou, quem concluiu e as notas.
function Dashboard() {
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    Promise.all([
      supabase.from("profiles").select("id,email,name,created_at"),
      supabase.from("progress").select("user_id,mission_id,done,fields,updated_at"),
      supabase.from("showcases").select("user_id,mission_id,slug"),
      supabase.from("feedback").select("user_id,mission_id,rating,comment,updated_at").order("updated_at", { ascending: false }),
    ]).then(([p, g, sc, f]) => {
      if (p.error || g.error || f.error || sc.error) { setErr("Não foi possível carregar os dados."); return; }
      setData({ users: p.data, prog: g.data, fb: f.data, shows: sc.data });
    });
  }, []);

  if (err) return <p className="warn">{err}</p>;
  if (!data) return <p className="loading">Carregando métricas…</p>;

  const { users, prog, fb, shows } = data;
  const started = new Set(prog.map((r) => r.user_id));
  const completedRows = prog.filter((r) => r.done.every(Boolean));
  const completers = new Set(completedRows.map((r) => r.user_id));
  const rated = fb.filter((r) => r.rating);
  const avg = rated.length ? (rated.reduce((t, r) => t + r.rating, 0) / rated.length).toFixed(1) : "–";
  const pct = (a, b) => (b ? Math.round((a / b) * 100) + "%" : "–");
  const mail = Object.fromEntries(users.map((u) => [u.id, u.email]));

  return (
    <>
      <h1>Validação do MVP</h1>
      <div className="kpis">
        <div className="kpi"><b>{users.length}</b><span>pessoas cadastradas</span></div>
        <div className="kpi"><b>{started.size}</b><span>começaram uma missão ({pct(started.size, users.length)})</span></div>
        <div className="kpi"><b>{completers.size}</b><span>concluíram os 4 níveis ({pct(completers.size, started.size)} de quem começou)</span></div>
        <div className="kpi"><b>{shows.length}</b><span>projetos publicados ({prog.filter((r) => r.fields?.sharedAt).length} levados ao LinkedIn)</span></div>
        <div className="kpi"><b>{avg}</b><span>nota média ({rated.length} avaliações)</span></div>
      </div>

      <h2>Por missão</h2>
      <div className="scroll" style={{ margin: "12px 0 28px" }}>
        <table>
          <thead><tr><th>Missão</th><th>Começaram</th><th>Tentativas por pergunta</th><th>Nível 0</th><th>Nível 1</th><th>Nível 2</th><th>Concluíram</th><th>Publicaram</th></tr></thead>
          <tbody>
            {MISSIONS.map((m) => {
              const rows = prog.filter((r) => r.mission_id === m.id);
              const lv = (i) => rows.filter((r) => r.done[i]).length;
              const tries = rows.flatMap((r) => Object.values(r.fields?.tries || {}));
              const tpq = tries.length ? (tries.reduce((a, b) => a + b, 0) / tries.length).toFixed(1) : "–";
              return (
                <tr key={m.id}><td>{m.t}</td><td className="n">{rows.length}</td><td className="n">{tpq}</td><td className="n">{lv(0)}</td><td className="n">{lv(1)}</td><td className="n">{lv(2)}</td><td className="n">{lv(3)}</td><td className="n">{shows.filter((x) => x.mission_id === m.id).length}</td></tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <h2>Comentários</h2>
      <div className="scroll" style={{ marginTop: 12 }}>
        <table>
          <thead><tr><th>Quando</th><th>Pessoa</th><th>Missão</th><th>Nota</th><th>Comentário</th></tr></thead>
          <tbody>
            {fb.length ? fb.map((r) => (
              <tr key={r.user_id + r.mission_id}>
                <td style={{ whiteSpace: "nowrap" }}>{new Date(r.updated_at).toLocaleDateString("pt-BR")}</td>
                <td>{mail[r.user_id] || "–"}</td>
                <td>{MISSIONS.find((m) => m.id === r.mission_id)?.t || r.mission_id}</td>
                <td className="n">{r.rating || "–"}</td>
                <td>{r.comment || ""}</td>
              </tr>
            )) : <tr><td colSpan={5}>Nenhum comentário ainda.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
