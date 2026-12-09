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
  const [wait, setWait] = useState(0);
  useEffect(() => { if (!wait) return; const t = setTimeout(() => setWait((w) => w - 1), 1000); return () => clearTimeout(t); }, [wait]);

  useEffect(() => { if (session) router.replace("/missoes"); }, [session, router]);
  if (!configured) return <Setup />;

  const redirectTo = typeof window !== "undefined" ? window.location.origin + "/missoes" : undefined;

  const google = async () => {
    setErr("");
    const { error } = await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo } });
    if (error) { console.error("Level Zero: erro no login com Google", error); setErr(/provider/i.test(error.message || "") ? "O login com Google ainda não está disponível. Entre pelo e-mail." : "Não deu para entrar com Google. Tente pelo e-mail."); }
  };

  const magic = async (e) => {
    e.preventDefault();
    setErr(""); setMsg("");
    if (!/^\S+@\S+\.\S+$/.test(email)) { setErr("Digite um e-mail válido."); return; }
    setBusy(true);
    const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: redirectTo } });
    setBusy(false);
    if (error) {
      console.error("Level Zero: erro ao enviar link", error);
      setErr(loginError(error));
      if (error.status === 429) setWait(60);
    } else {
      setWait(60);
      setMsg("Pronto! Abra o link que enviamos para o seu e-mail. Ele funciona uma vez só.");
    }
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
        <button className="btn gold" type="submit" disabled={busy || wait > 0}>{busy ? "Enviando…" : wait > 0 ? `Pedir outro link em ${wait}s` : "Receber link de acesso"}</button>
      </form>
      <p className="warn" role="alert">{err}</p>
      {msg && <p className="ok" role="status">{msg}</p>}
    </div>
  );
}

// Traduz os erros do Supabase Auth para algo que a pessoa consegue resolver.
function loginError(error) {
  const code = error.code || "";
  const msg = error.message || "";
  if (code === "over_email_send_rate_limit" || /email rate limit/i.test(msg)) {
    return "Muitos links de acesso foram pedidos na última hora. Tente de novo em até uma hora, ou entre com Google.";
  }
  if (code === "over_request_rate_limit" || /only request this after|seconds/i.test(msg)) {
    return "Você acabou de pedir um link. Espere um minuto e confira seu e-mail, inclusive o spam.";
  }
  if (error.status === 429) return "Muitas tentativas seguidas. Espere alguns minutos e tente de novo.";
  if (/invalid.*email|email.*invalid/i.test(msg)) return "Esse e-mail não parece válido. Confira e tente de novo.";
  return "Não conseguimos enviar o link agora. Tente de novo em instantes.";
}
