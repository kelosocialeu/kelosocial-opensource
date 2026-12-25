"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuthContext } from "@/components/providers/AuthProvider";

type AccessState = { status: "checking" | "allowed" | "denied" | "error"; handle?: string; did?: string; message?: string };

export default function AdminPage() {
  const { session, checked } = useAuthContext();
  const [access, setAccess] = useState<AccessState>({ status: "checking" });

  useEffect(() => {
    let active = true;
    if (!checked) return () => { active = false; };
    if (!session) { setAccess({ status: "denied" }); return () => { active = false; }; }
    setAccess({ status: "checking" });
    fetch("/api/admin/access", {
      method: "POST", headers: { "Content-Type": "application/json" }, cache: "no-store",
      body: JSON.stringify({ session }),
    }).then(async (response) => {
      const data = await response.json().catch(() => ({}));
      if (!active) return;
      if (response.ok && data.authorized) setAccess({ status: "allowed", handle: data.handle, did: data.did });
      else if (response.status === 404 || response.status === 401) setAccess({ status: "denied" });
      else setAccess({ status: "error", message: data.error || "Vérification indisponible." });
    }).catch(() => { if (active) setAccess({ status: "error", message: "Impossible de vérifier les droits administrateur." }); });
    return () => { active = false; };
  }, [checked, session]);

  if (access.status === "checking" || !checked) return <main className="mx-auto max-w-3xl p-8"><p>Vérification des droits administrateur…</p></main>;
  if (access.status === "denied") return <main className="mx-auto max-w-3xl p-8"><h1 className="text-2xl font-bold">Page introuvable</h1><p className="mt-3 text-kelo-muted">Cette page est réservée aux administrateurs de cette installation.</p><Link className="mt-6 inline-block font-semibold text-kelo-primary" href="/">Retour à l’accueil</Link></main>;
  if (access.status === "error") return <main className="mx-auto max-w-3xl p-8"><h1 className="text-2xl font-bold">Administration indisponible</h1><p className="mt-3 text-kelo-muted">{access.message}</p><p className="mt-4"><Link className="font-semibold text-kelo-primary" href="/">Retour à l’accueil</Link></p></main>;

  return (
    <main className="mx-auto max-w-3xl p-6 md:p-10">
      <Link href="/" className="text-sm font-semibold text-kelo-primary">← Retour au réseau</Link>
      <header className="mt-6 rounded-3xl border border-kelo-border bg-white p-7">
        <p className="text-xs font-bold uppercase tracking-wider text-kelo-primary">Administration de l’instance</p>
        <h1 className="mt-2 text-3xl font-extrabold text-kelo-text">Panneau administrateur</h1>
        <p className="mt-3 text-kelo-muted">Accès confirmé auprès du PDS AT Protocol et autorisé par la configuration serveur.</p>
        <div className="mt-5 rounded-2xl bg-kelo-background p-4 text-sm">
          <p><strong>Compte :</strong> @{access.handle}</p>
          <p className="mt-1 break-all"><strong>DID :</strong> {access.did}</p>
        </div>
      </header>
      <section className="mt-5 rounded-3xl border border-kelo-border bg-white p-7">
        <h2 className="text-xl font-bold text-kelo-text">Configuration requise</h2>
        <p className="mt-2 text-sm leading-6 text-kelo-muted">La liste des administrateurs est définie exclusivement côté serveur avec ADMIN_DIDS. Ajoutez les DID autorisés, séparés par des virgules. Aucun rôle administrateur n’est accordé depuis le navigateur.</p>
        <p className="mt-4 rounded-xl bg-kelo-background p-4 font-mono text-sm">ADMIN_DIDS=did:plc:…</p>
        <p className="mt-4 text-sm text-kelo-muted">Ce panneau constitue le contrôle d’accès initial. Les outils de modération, de gestion des comptes et les actions sensibles doivent être ajoutés avec leurs propres vérifications serveur avant activation.</p>
      </section>
    </main>
  );
}