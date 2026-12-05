"use client";

import { useCallback, useState } from "react";

export interface IdentityVerificationRecord {
  subjectDid: string;
  subjectHandle: string;
  verificationType: string;
  source: string;
  assignmentMode: string;
  issuedAt: string;
  schemaVersion: number;
}

export function useIdentityVerification() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const refresh = useCallback(async () => {}, []);
  const requireVerification = useCallback(() => {
    setDialogOpen(true);
    return false;
  }, []);
  const closeDialog = useCallback(() => setDialogOpen(false), []);

  return {
    checked: true,
    loading: false,
    verified: false,
    identityVerified: false,
    trialActive: false,
    trialExpiresAt: null as string | null,
    verification: null as IdentityVerificationRecord | null,
    dialogOpen,
    refresh,
    requireVerification,
    closeDialog,
  };
}
