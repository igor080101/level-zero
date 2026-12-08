"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "./AppProvider";

// Só mostra o conteúdo para quem está logado.
export default function Guard({ children, admin = false }) {
  const { session, profile, profileState, ready, configured } = useApp();
  const router = useRouter();
  useEffect(() => { if (ready && configured && !session) router.replace("/entrar"); }, [ready, session, configured, router]);
  if (!configured) return <Setup />;
  if (!ready || !session) return <p className="loading">Carregando…</p>;
  if (admin && profile && !profile.is_admin) return <p className="loading">Esta área é só para administradores.</p>;
  if (admin && profileState === "loading") return <p className="loading">Carregando…</p>;
  if (admin && !profile) return <p className="loading">Não foi possível carregar seu perfil. Recarregue a página.</p>;
  return children;
}

export function Setup() {
  return (
    <div className="empty">
      <h2>Falta configurar o Supabase</h2>
      <p>Defina NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY (veja o README).</p>
    </div>
  );
}
