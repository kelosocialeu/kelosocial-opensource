"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuthContext } from "@/components/providers/AuthProvider";

type AccessState = { status: "checking" | "auth" | "allowed" | "denied" | "error"; handle?: string; did?: string; message?: string };

export default function AdminPage() {
  const { session, checked } = useAuthContext();
  const [access, setAccess] = useState<AccessState>({ status: "checking" });
  const [step, setStep] = useState<"password" | "totp">("password");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    if (!checked) return () => { active = false; };
    if (!session) { setAccess({ status: "denied" }); return () => { active = false; }; }
    setAccess({ status: "checking" });
    fetch("/api/admin/access", { method: "POST", headers: { "Content-Type": "application/json" }, cache: "no-store", body: JSON.stringify({ session }) })
      .then(async (response) => {
        const data = await response.json().catch(() => ({}));
        if (!active) return;
        if (response.ok && data.authorized) setAccess({ status: "allowed", handle: data.handle, did: data.did });
        else if (response.status === 401 && data.needsTwoFactor) setAccess({ status: "auth" });
        else if (response.status === 404 || response.status === 401) setAccess({ status: "denied" });
        else setAccess({ status: "error", message: data.error || "Vérification indisponible." });
      })
      .catch(() => { if (active) setAccess({ status: "error", message: "Impossible de vérifier les droits administrateur." }); });
    return () => { active = false; };
  }, [checked, session]);

  async function submitAdminAuth(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!session || busy) return;
    setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/admin/auth/verify", { method: "POST", headers: { "Content-Type": "application/json" }, cache: "no-store", body: JSON.stringify({ step, session, ...(step === "password" ? { password } : { code }) }) });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Authentification refusée.");
      if (step === "password") { setStep("totp"); setPassword(""); setMessage("Mot de passe accepté. Saisissez maintenant le code à 6 chiffres de votre application d’authentification."); }
      else { setAccess({ status: "allowed", handle: data.handle, did: data.did }); setCode(""); }
    } catch (error) { setMessage(error instanceof Error ? error.message : "Authentification impossible."); }
    finally { setBusy(false); }
  }

  if (access.status === "checking" || !checked) return <main className="mx-auto max-w-3xl p-8"><p>Vérification des droits administrateur…</p></main>;
  if (access.status === "denied") return <main className="mx-auto max-w-3xl p-8"><h1 className="text-2xl font-bold">Page introuvable</h1><p className="mt-3 text-kelo-muted">Cette page est réservée aux administrateurs de cette installation.</p><Link className="mt-6 inline-block font-semibold text-kelo-primary" href="/">Retour à l’accueil</Link></main>;
  if (access.status === "error") return <main className="mx-auto max-w-3xl p-8"><h1 className="text-2xl font-bold">Administration indisponible</h1><p className="mt-3 text-kelo-muted">{access.message}</p><p className="mt-4"><Link className="font-semibold text-kelo-primary" href="/">Retour à l’accueil</Link></p></main>;
  if (access.status === "auth") return (
    <main className="mx-auto max-w-xl p-6 md:p-10">
      <Link href="/" className="text-sm font-semibold text-kelo-primary">← Retour au réseau</Link>
      <section className="mt-6 rounded-3xl border border-kelo-border bg-white p-7">
        <p className="text-xs font-bold uppercase tracking-wider text-kelo-primary">Accès protégé</p>
        <h1 className="mt-2 text-2xl font-extrabold text-kelo-text">Authentification administrateur</h1>
        <p className="mt-2 text-sm text-kelo-muted">Votre DID est autorisé. Confirmez votre accès avec les deux facteurs configurés par l’exploitant.</p>
        <form className="mt-6 grid gap-4" onSubmit={submitAdminAuth}>
          {step === "password" ? <label className="grid gap-2 text-sm font-semibold">Mot de passe administrateur<input className="rounded-xl border border-kelo-border p-3" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} /></label> : <label className="grid gap-2 text-sm font-semibold">Code Google Authenticator<input className="rounded-xl border border-kelo-border p-3 text-center tracking-[0.4em]" inputMode="numeric" autoComplete="one-time-code" maxLength={6} pattern="[0-9]{6}" required value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0,6))} /></label>}
          {message ? <p role="status" className="text-sm text-kelo-muted">{message}</p> : null}
          <button disabled={busy} className="rounded-full bg-kelo-primary px-5 py-3 font-bold text-white disabled:opacity-50">{busy ? "Vérification…" : step === "password" ? "Continuer" : "Valider le code"}</button>
        </form>
      </section>
    </main>
  );

  return (
    <main className="mx-auto max-w-3xl p-6 md:p-10">
      <Link href="/" className="text-sm font-semibold text-kelo-primary">← Retour au réseau</Link>
      <header className="mt-6 rounded-3xl border border-kelo-border bg-white p-7">
        <p className="text-xs font-bold uppercase tracking-wider text-kelo-primary">Administration de l’instance</p>
        <h1 className="mt-2 text-3xl font-extrabold text-kelo-text">Panneau administrateur</h1>
        <p className="mt-3 text-kelo-muted">Accès confirmé auprès du PDS AT Protocol et protégé par mot de passe et authentification à deux facteurs.</p>
        <div className="mt-5 rounded-2xl bg-kelo-background p-4 text-sm"><p><strong>Compte :</strong> @{access.handle}</p><p className="mt-1 break-all"><strong>DID :</strong> {access.did}</p></div>
      </header>
      <section className="mt-5 rounded-3xl border border-kelo-border bg-white p-7">
        <h2 className="text-xl font-bold text-kelo-text">Configuration requise</h2>
        <p className="mt-2 text-sm leading-6 text-kelo-muted">Configurez les DID autorisés et les trois secrets d’administration exclusivement côté serveur. Les codes et les mots de passe ne sont jamais stockés dans le navigateur.</p>
        <div className="mt-4 grid gap-2 rounded-xl bg-kelo-background p-4 font-mono text-sm"><p>ADMIN_DIDS=did:plc:…</p><p>ADMIN_PASSWORD=…</p><p>ADMIN_TOTP_SECRET=…</p><p>ADMIN_SESSION_SECRET=…</p></div>
        <p className="mt-4 text-sm text-kelo-muted">Le panneau fournit l’authentification et le contrôle d’accès de base. Les actions de modération, de gestion des comptes et les opérations sensibles doivent être ajoutées avec leurs propres vérifications serveur avant activation.</p>
      </section>
    </main>
  );
}