"use client";

import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { sessionStorage } from "@/lib/session/session-storage";

type Challenge = { id: string; clientState: string; qrPayload: string; expiresAt?: string };

export default function KeloIdLogin() {
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [qr, setQr] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const completed = useRef(false);

  async function start() {
    if (busy) return;
    setBusy(true); setMessage(""); setChallenge(null); setQr(""); completed.current = false;
    try {
      const response = await fetch("/api/auth/kelo-id/challenge", { method: "POST", cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Impossible de créer le QR Kelo ID.");
      const image = await QRCode.toDataURL(data.qrPayload, { width: 280, margin: 2, errorCorrectionLevel: "M" });
      setChallenge(data); setQr(image);
      setMessage("Scannez ce QR avec l’application Kelo ID et confirmez la connexion.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Connexion Kelo ID indisponible."); }
    finally { setBusy(false); }
  }

  useEffect(() => {
    if (!challenge || completed.current) return;
    let active = true;
    let inFlight = false;
    const poll = async () => {
      if (!active || inFlight || completed.current) return;
      inFlight = true;
      try {
        const url = `/api/auth/kelo-id/status?id=${encodeURIComponent(challenge.id)}&state=${encodeURIComponent(challenge.clientState)}`;
        const response = await fetch(url, { cache: "no-store" });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "La vérification du QR a échoué.");
        if (data.status === "approved" && data.atSession) {
          completed.current = true;
          sessionStorage.set(data.atSession);
          setMessage("Connexion Kelo ID réussie. Redirection…");
          window.location.replace("/feed");
        } else if (data.status === "expired" || data.status === "rejected" || data.status === "cancelled") {
          setMessage("Ce QR a expiré ou a été refusé. Créez-en un nouveau.");
          setChallenge(null); setQr("");
        }
      } catch (error) { if (active) setMessage(error instanceof Error ? error.message : "Erreur pendant la vérification."); }
      finally { inFlight = false; }
    };
    const timer = window.setInterval(poll, 2000);
    void poll();
    return () => { active = false; window.clearInterval(timer); };
  }, [challenge]);

  return (
    <section className="mt-6 rounded-2xl border border-kelo-border bg-white p-5">
      <div className="text-center">
        <p className="font-bold text-kelo-text">Connexion avec Kelo ID</p>
        <p className="mt-1 text-sm text-kelo-muted">Connectez-vous en scannant un QR depuis votre application Kelo ID.</p>
        {qr ? <img src={qr} alt="QR de connexion Kelo ID" className="mx-auto mt-4 h-64 w-64 rounded-xl" /> : null}
        <button type="button" onClick={start} disabled={busy} className="mt-4 w-full rounded-full border border-kelo-primary px-5 py-3 font-bold text-kelo-primary disabled:opacity-50">
          {busy ? "Préparation…" : challenge ? "Créer un nouveau QR" : "Se connecter avec Kelo ID"}
        </button>
        {message ? <p role="status" aria-live="polite" className="mt-3 text-sm text-kelo-muted">{message}</p> : null}
      </div>
    </section>
  );
}