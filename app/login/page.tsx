"use client";

import { useState } from "react";
import Link from "next/link";
import AuthLayout from "@/components/layout/AuthLayout";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import AuthSuccessAnimation from "@/components/auth/AuthSuccessAnimation";
import { useAuth } from "@/hooks/useAuth";
import { useTranslation } from "@/components/providers/TranslationProvider";

export default function LoginPage() {
  const { t } = useTranslation();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [authFactorToken, setAuthFactorToken] = useState("");
  const [success, setSuccess] = useState(false);
  const { login, loading, error } = useAuth();
  const needsCode = !!error && /code de connexion.*e-mail|login code|email code/i.test(error);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const ok = await login({
      identifier,
      password,
      ...(authFactorToken.trim() ? { authFactorToken: authFactorToken.trim() } : {}),
    }, { redirect: false });
    if (ok) setSuccess(true);
  };

  if (success) {
    return (
      <AuthSuccessAnimation
        title={t("auth.login.successTitle", "Connexion réussie !")}
        message={t("auth.login.successMessage", "Bienvenue ! Préparation de votre fil...")}
        onDone={() => window.location.replace("/feed")}
      />
    );
  }

  return (
    <AuthLayout
      title={t("auth.login.title", "Connexion")}
      tagline={t("auth.login.tagline", "Connectez-vous à votre compte AT Protocol.")}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <Input label="Adresse e-mail ou handle" type="text" inputMode="email" required autoComplete="username" value={identifier} onChange={(event) => setIdentifier(event.target.value)} />
        <Input label="Mot de passe" type="password" required autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} />
        {needsCode && <Input label="Code reçu par e-mail" type="text" required value={authFactorToken} onChange={(event) => setAuthFactorToken(event.target.value)} />}
        <div className="-mt-3 flex justify-end">
          <Link href="/forgot-password" className="text-sm font-semibold text-kelo-primary">Mot de passe oublié ?</Link>
        </div>
        {error && <p role="alert" className="text-sm font-medium text-kelo-danger">{error}</p>}
        <Button type="submit" loading={loading}>{needsCode ? "Valider le code" : "Se connecter"}</Button>
      </form>
      <div className="mt-5">
        <Link href="/signup" className="block w-full rounded-full bg-kelo-background py-3.5 text-center font-bold">Créer un nouveau compte</Link>
      </div>
      <div className="mt-4 text-center">
        <Link href="/" className="inline-flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold text-kelo-primary transition hover:bg-kelo-background">
          ← Retour à l’accueil
        </Link>
      </div>
    </AuthLayout>
  );
}
