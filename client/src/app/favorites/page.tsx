"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import RecipeGrid from "../components/RecipeGrid";

export default function FavoritesPage() {
  const { user, ready } = useAuth();
  const router = useRouter();

  // Once we know the auth state, send logged-out visitors to the login page
  useEffect(() => {
    if (ready && !user) {
      router.replace("/login");
    }
  }, [ready, user, router]);

  // Render nothing while checking, or while the redirect happens
  if (!ready || !user) return null;

  return (
    <main className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-serif text-gray-900 mb-8">My Favorites</h1>

      <RecipeGrid
        source="favorites"
        emptyMessage="You haven't favorited any recipes yet. Tap the heart on a recipe to save it here."
      />
    </main>
  );
}
