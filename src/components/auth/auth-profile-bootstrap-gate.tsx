"use client";

import { useEffect, useRef } from "react";

import { ensureAuthProfileAction } from "@modules/auth/auth.actions";
import { useAuth } from "@modules/auth/hooks/use-auth";

export function AuthProfileBootstrapGate() {
  const { user, loading } = useAuth();
  const ran = useRef(false);

  useEffect(() => {
    if (loading || !user || ran.current) return;
    ran.current = true;
    void ensureAuthProfileAction();
  }, [user, loading]);

  return null;
}
