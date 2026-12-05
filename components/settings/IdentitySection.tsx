"use client";

import { useEffect, useState } from "react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { getSessionInfo, updateHandle } from "@/lib/atproto/account";
import { getStoredSession } from "@/services/auth.service";

async function getPdsHandleDomain(): Promise<string> {
  try {
    const pdsUrl = getStoredSession()?.pdsUrl;
    if (!pdsUrl) return "";
    const response = await fetch(`${pdsUrl.replace(/\/$/, "")}/xrpc/com.atproto.server.describeServer`, { cache: "no-store" });
    if (response.ok) {
      const data = await response.json();
      const domains = Array.isArray(data?.availableUserDomains) ? data.availableUserDomains : [];
      const advertised = domains.find((value: unknown) => typeof value === "string" && value.trim());
      if (typeof advertised === "string") return advertised.replace(/^\./, "").toLowerCase();
    }
    return new URL(pdsUrl).hostname;
  } catch {
    return "";
  }
}

export default function IdentitySection() {
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<any>(null);
  const [nickname, setNickname] = useState("");
  const [suffix, setSuffix] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([getSessionInfo(), getPdsHandleDomain()])
      .then(([info, domain]) => { setSession(info); setSuffix(domain); })
      .catch(() => setMessage("Impossible de charger votre compte."))
      .finally(() => setLoading(false));
  }, []);

  const generatedHandle = nickname.trim().replace(/[^a-zA-Z0-9-]/g, "").toLowerCase() && suffix
    ? `${nickname.trim().replace(/[^a-zA-Z0-9-]/g, "").toLowerCase()}.${suffix}`
    : "";

  const apply = async () => {
    if (!generatedHandle) return;
    setSaving(true);
    setMessage(null);
    try {
      await updateHandle(generatedHandle);
      setSession(await getSessionInfo());
      setNickname("");
      setMessage(`Votre nom d’utilisateur est maintenant @${generatedHandle}.`);
    } catch (error) {
      console.error(error);
      setMessage("Ce nom d’utilisateur n’a pas pu être appliqué. Vérifiez qu’il est disponible.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="p-6 text-sm text-kelo-muted">Chargement...</p>;

  return (
    <div className="flex flex-col gap-5 p-4 sm:p-6">
      <section>
        <h3 className="text-lg font-extrabold text-kelo-text">Nom d’utilisateur</h3>
        <p className="mt-1 text-sm text-kelo-muted">Actuellement <strong className="text-kelo-text">@{session?.handle || "—"}</strong></p>
      </section>
      <section className="rounded-2xl border border-kelo-border bg-white p-4 sm:p-5">
        <h4 className="font-extrabold text-kelo-text">Changer mon pseudo</h4>
        <p className="mt-1 text-sm text-kelo-muted">Choisissez un nouveau pseudo sur le domaine proposé par votre PDS.</p>
        {suffix && <p className="mt-3 text-xs font-bold text-kelo-primary">exemple.{suffix}</p>}
        <div className="mt-4"><Input value={nickname} onChange={(event) => setNickname(event.target.value.replace(/[^a-zA-Z0-9-]/g, ""))} placeholder="votrepseudo" /></div>
        {generatedHandle && <p className="mt-3 rounded-xl bg-kelo-background p-3 text-sm text-kelo-text">Votre nom sera <strong>@{generatedHandle}</strong></p>}
        <Button className="mt-4 w-full sm:w-auto" onClick={apply} disabled={!generatedHandle || saving} loading={saving}>Enregistrer le pseudo</Button>
      </section>
      {message && <p className="rounded-xl bg-kelo-background p-3 text-sm text-kelo-muted">{message}</p>}
      <details className="border-t border-kelo-border pt-5 text-sm text-kelo-muted">
        <summary className="cursor-pointer font-bold text-kelo-text">Informations techniques</summary>
        <p className="mt-3">DID permanent : <code className="break-all">{session?.did || "—"}</code></p>
      </details>
    </div>
  );
}
