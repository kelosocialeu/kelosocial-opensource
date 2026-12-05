import { getStoredSession } from "@/services/auth.service";

/**
 * Les contrôles d'identité externes ne sont pas inclus dans cette édition.
 * Les actions qui utilisent ce garde-fou exigent uniquement une session active.
 */
export async function requireIdentityVerification() {
  const session = getStoredSession();
  if (!session) throw new Error("Vous devez être connecté.");
  return { session, verification: null as null };
}
