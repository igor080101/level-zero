"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Logo from "./Logo";
import { useApp } from "./AppProvider";

export default function Header() {
  const { session, profile, xp, signOut } = useApp();
  const path = usePathname();
  const on = (p) => (path === p || path.startsWith(p + "/") ? "page" : undefined);
  return (
    <header className="top">
      <div className="in">
        <Link className="logo" href={session ? "/missoes" : "/"} aria-label="Level Zero">
          <Logo size={30} color="#F4F2EC" />
          <span>levelzero</span>
        </Link>
        {session && (
          <nav aria-label="Principal">
            <Link href="/missoes" aria-current={on("/missoes")}>Missões</Link>
            <Link href="/portfolio" aria-current={on("/portfolio")}>Meu portfólio</Link>
            <Link href="/perfil" aria-current={on("/perfil")}>Minha ficha</Link>
            {profile?.is_admin && <Link href="/admin" aria-current={on("/admin")}>Admin</Link>}
          </nav>
        )}
        {session ? (
          <div className="xp" aria-live="polite">
            <span>Nível {Math.floor(xp / 1000)}</span>
            <div className="bar" aria-hidden="true"><i style={{ width: `${(xp % 1000) / 10}%` }} /></div>
            <b>{xp} XP</b>
            <button className="linkbtn" type="button" onClick={signOut}>Sair</button>
          </div>
        ) : (
          path !== "/entrar" && <Link className="btn gold sm" href="/entrar" style={{ marginLeft: "auto" }}>Entrar</Link>
        )}
      </div>
    </header>
  );
}
