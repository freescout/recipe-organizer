"use client";

import { useEffect, useState } from "react";
import { Recipe } from "@/types";
import { getAllRecipes, getMyRecipes } from "@/lib/api";
import RecipeSkeleton from "./RecipeSkeleton";
import RecipeCard from "./RecipeCard";

type RecipeGridProps = {
  source?: "public" | "mine";
  emptyMessage?: string;
};

export default function RecipeGrid({
  source = "public",
  emptyMessage = "No recipes found",
}: RecipeGridProps) {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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
        <RecipeCard key={recipe._id} recipe={recipe} />
      ))}
    </div>
  );
}
