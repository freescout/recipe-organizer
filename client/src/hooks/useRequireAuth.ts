"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

// For pages only logged-in users may see.
// Sends logged-out visitors to /login, and returns the user once known.
// Returns null while the auth state is loading or the redirect happens:
// the page should render nothing in that case.
export function useRequireAuth() {
  const { user, ready } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (ready && !user) {
      router.replace("/login");
    }
  }, [ready, user, router]);

  return ready ? user : null;
}
