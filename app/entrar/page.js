"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useApp } from "@/components/AppProvider";
import { Setup } from "@/components/Guard";
import Logo from "@/components/Logo";

export default function Entrar() {
  const { session, configured } = useApp();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => { if (session) router.replace("/missoes"); }, [session, router]);
  if (!configured) return <Setup />;

  const redirectTo = typeof window !== "undefined" ? window.location.origin + "/missoes" : undefined;

  const google = async () => {
    setErr("");
    const { error } = await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo } });
    if (error) setErr("Não deu para entrar com Google. Tente pelo e-mail.");
  };

  const magic = async (e) => {
    e.preventDefault();
    setErr(""); setMsg("");
    if (!/^\S+@\S+\.\S+$/.test(email)) { setErr("Digite um e-mail válido."); return; }
    setBusy(true);
    const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: redirectTo } });
    setBusy(false);
    if (error) setErr("Não conseguimos enviar o link agora. Tente de novo em instantes.");
    else setMsg("Pronto! Abra o link que enviamos para o seu e-mail.");
  };

  return (
    <div className="auth">
      <Logo size={48} />
      <h1>Entre para começar sua primeira missão</h1>
      <p>Seu progresso fica salvo e você continua de qualquer dispositivo.</p>
      <button className="btn" type="button" onClick={google}>Continuar com Google</button>
      <div className="or">ou</div>
      <form onSubmit={magic} style={{ display: "grid", gap: 12 }}>
        <label>E-mail<input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="voce@email.com" /></label>
        <button className="btn gold" type="submit" disabled={busy}>{busy ? "Enviando…" : "Receber link de acesso"}</button>
      </form>
      <p className="warn" role="alert">{err}</p>
      {msg && <p className="ok" role="status">{msg}</p>}
    </div>
  );
}
