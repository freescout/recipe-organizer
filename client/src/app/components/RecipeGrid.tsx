"use client";

import { useEffect, useState } from "react";
import { Recipe } from "@/types";
import RecipeSkeleton from "./RecipeSkeleton";
import RecipeCard from "./RecipeCard";
import { getAllRecipes, getMyRecipes, getFavoriteRecipes } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

type RecipeGridProps = {
  source?: "public" | "mine" | "favorites";
  emptyMessage?: string;
  ingredient?: string;
  tag?: string;
};

export default function RecipeGrid({
  source = "public",
  emptyMessage = "No recipes found",
  ingredient = "",
  tag = "",
}: RecipeGridProps) {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { user, ready } = useAuth();
  const userId = user?.id;

  const [favoriteIds, setFavoriteIds] = useState<Set<string> | null>(null);

  useEffect(() => {
    let cancelled = false;

    setLoading(true);
    setError(null);

    const fetchRecipes = async () => {
      try {
        const data =
          source === "mine"
            ? await getMyRecipes(ingredient)
            : source === "favorites"
              ? await getFavoriteRecipes()
              : await getAllRecipes(ingredient, tag);
        if (!cancelled) setRecipes(data);
      } catch (err) {
        console.error("Failed to fetch recipes", err);
        if (!cancelled) {
          setError("Could not load recipes. Please try again later.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchRecipes();

    return () => {
      cancelled = true;
    };
  }, [source, ingredient, tag]);

  // loads the favorites
  useEffect(() => {
    if (!ready) return;

    if (source === "favorites") return;

    if (!userId) {
      setFavoriteIds(null);
      return;
    }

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
  }, [ready, userId, source]);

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

  const handleFavoriteChange = (recipeId: string, isFavorited: boolean) => {
    if (source === "favorites" && !isFavorited) {
      setRecipes((prev) => prev.filter((r) => r._id !== recipeId));
    }
  };

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {recipes.map((recipe) => (
        <RecipeCard
          key={recipe._id}
          recipe={recipe}
          isFavorited={
            source === "favorites" ? true : favoriteIds?.has(recipe._id)
          }
          onFavoriteChange={(isFavorited) =>
            handleFavoriteChange(recipe._id, isFavorited)
          }
        />
      ))}
    </div>
  );
}
