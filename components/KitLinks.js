"use client";
import { kitUrl } from "@/lib/missions";
import { toCsv } from "@/lib/kits";

// Arquivos da missão. Missões antigas baixam os kits fixos; as novas geram o CSV desta pessoa na hora.
export default function KitLinks({ m, v, list = false }) {
  const download = (f) => {
    const blob = new Blob(["﻿" + toCsv(v.files[f])], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = Object.assign(document.createElement("a"), { href: url, download: f });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const link = (k, cls) => (v?.files
    ? <button key={k.f} type="button" className={`${cls} as-link`} onClick={() => download(k.f)} title={k.d}>⬇ {k.f}</button>
    : <a key={k.f} className={cls} href={kitUrl(m, k.f)} download title={k.d}>⬇ {k.f}</a>);
  if (list) return <ul className="kit">{m.kit.map((k) => <li key={k.f}>{link(k, "")}<span>{k.d}</span></li>)}</ul>;
  return <div className="files">{m.kit.map((k) => link(k, "file"))}</div>;
}
