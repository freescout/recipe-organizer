"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { getRecipeById, updateRecipe, uploadRecipeImage } from "@/lib/api";

import { parseRecipeParam, recipePath } from "@/lib/recipePath";
import { Recipe, RecipeInput } from "@/types";
import RecipeForm from "@/app/components/RecipeForm";
import RecipeDetailSkeleton from "@/app/components/RecipeDetailSkeleton";
import { getErrorMessage } from "@/src/lib/errors";

type Status = "loading" | "found" | "not-found" | "error";

export default function EditRecipePage() {
  const { slugId } = useParams<{ slugId: string }>();
  const parsed = parseRecipeParam(slugId);
  const id = parsed?.id;

  const { user, ready } = useAuth();
  const router = useRouter();

  const [status, setStatus] = useState<Status>("loading");
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [imageWarning, setImageWarning] = useState<string | null>(null);

  // Logged-out visitors go to the login page
  useEffect(() => {
    if (ready && !user) router.replace("/login");
  }, [ready, user, router]);

  // Load the recipe to edit. Only its owner may edit it.
  useEffect(() => {
    if (!ready || !user) return;
    if (!id) {
      setStatus("not-found");
      return;
    }

    getRecipeById(id)
      .then((found) => {
        if (!found || found.user !== user.id) {
          setStatus("not-found");
          return;
        }
        setRecipe(found);
        setStatus("found");
      })
      .catch(() => setStatus("error"));
  }, [ready, user, id]);

  if (!ready || !user) return null;

  if (status === "loading") {
    return (
      <div className="py-10 px-4">
        <RecipeDetailSkeleton />
      </div>
    );
  }

  if (status !== "found" || !recipe) {
    return (
      <div className="max-w-3xl mx-auto py-20 px-4 text-center">
        <h1 className="text-2xl font-semibold mb-2">
          {status === "error" ? "Something went wrong" : "Recipe not found"}
        </h1>
        <Link href="/my-recipes" className="underline">
          Back to My recipes
        </Link>
      </div>
    );
  }

  const handleSubmit = async (data: RecipeInput, image?: File) => {
    setError(null);

    // 1. Save the changes. If this fails, nothing changed.
    let updated: Recipe;
    try {
      updated = await updateRecipe(recipe._id, data);
    } catch (err) {
      setError(
        getErrorMessage(err, "Could not save your changes. Please try again."),
      );
      return;
    }

    // 2. Upload the new photo, if one was chosen
    if (image) {
      try {
        await uploadRecipeImage(updated._id, image);
      } catch (err) {
        setRecipe(updated);
        setImageWarning(getErrorMessage(err));
        return;
      }
    }

    // The slug may have changed with the title: use the fresh one
    router.push(recipePath(updated));
  };

  // Changes saved without the new photo: hide the form, like on New Recipe
  if (imageWarning) {
    return (
      <main className="max-w-3xl mx-auto px-4 py-10">
        <h1 className="text-3xl font-serif text-gray-900 mb-8">Edit Recipe</h1>
        <div
          role="alert"
          className="rounded border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 space-y-3"
        >
          <p>
            Your changes were saved, but the new photo couldn&apos;t be uploaded
            ({imageWarning}).
          </p>
          <Link href={recipePath(recipe)} className="font-medium underline">
            View the recipe
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-3xl mx-auto px-4 py-10">
      <div className="flex items-baseline justify-between mb-8">
        <h1 className="text-3xl font-serif text-gray-900">Edit Recipe</h1>
        <Link href={recipePath(recipe)} className="text-sm underline">
          Cancel
        </Link>
      </div>

      {error && (
        <p
          role="alert"
          className="mb-6 rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      <RecipeForm
        onSubmit={handleSubmit}
        initialData={{
          title: recipe.title,
          ingredients: recipe.ingredients,
          instructions: recipe.instructions,
          prepTime: recipe.prepTime,
          cookTime: recipe.cookTime,
          servings: recipe.servings,
          isPublic: recipe.isPublic,
          tags: recipe.tags,
          imageUrl: recipe.imageUrl,
        }}
      />
    </main>
  );
}
