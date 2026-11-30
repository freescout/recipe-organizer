"use client";

import { useEffect, useState } from "react";
import { Recipe } from "@/types";
import RecipeSkeleton from "./RecipeSkeleton";
import RecipeCard from "./RecipeCard";
import { getAllRecipes, getMyRecipes, getFavoriteRecipes } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

type RecipeGridProps = {
  source?: "public" | "mine";
  emptyMessage?: string;
};

export default function RecipeGrid({
  source = "public",
  emptyMessage = "No recipes found",
}: RecipeGridProps) {
  // --- Hooks: always all of them, always in this order, before any return ---

  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { user, ready } = useAuth();
  const userId = user?.id;

  // Ids of the user's favorites. null = unknown (logged out, loading,
  // or the request failed): the cards then show no heart at all.
  const [favoriteIds, setFavoriteIds] = useState<Set<string> | null>(null);

  useEffect(() => {
    const fetchRecipes = async () => {
      try {
        const data =
          source === "mine" ? await getMyRecipes() : await getAllRecipes();
        setRecipes(data);
      } catch (err) {
        console.error("Failed to fetch recipes", err);
        setError("Could not load recipes. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchRecipes();
  }, [source]);

  useEffect(() => {
    // Wait until AuthContext has read localStorage
    if (!ready) return;

    if (!userId) {
      setFavoriteIds(null);
      return;
    }

    // If the user changes (logout) before the request ends,
    // ignore its result instead of showing stale hearts
    let cancelled = false;

    getFavoriteRecipes()
      .then((favorites) => {
        if (!cancelled) {
          setFavoriteIds(new Set(favorites.map((r) => r._id)));
        }
      })
      .catch((err) => {
        console.error("Failed to fetch favorites", err);
        if (!cancelled) setFavoriteIds(null);
      });

    return () => {
      cancelled = true;
    };
  }, [ready, userId]);

  // --- Early returns ---

  if (loading) {
    return (
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[...Array(6)].map((_, i) => (
          <RecipeSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <p role="alert" className="text-red-600 text-center">
        {error}
      </p>
    );
  }

  if (recipes.length === 0) {
    return <p className="text-gray-500 text-center">{emptyMessage}</p>;
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {recipes.map((recipe) => (
        <RecipeCard
          key={recipe._id}
          recipe={recipe}
          isFavorited={favoriteIds?.has(recipe._id)}
        />
      ))}
    </div>
  );
}
