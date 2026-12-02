"use client";

import RecipeGrid from "../components/RecipeGrid";
import { useRequireAuth } from "@/hooks/useRequireAuth";

export default function FavoritesPage() {
  const user = useRequireAuth();
  if (!user) return null;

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
