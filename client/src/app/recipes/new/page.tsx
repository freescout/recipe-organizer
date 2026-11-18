"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axios from "axios";
import { useAuth } from "@/context/AuthContext";
import { createRecipe, uploadRecipeImage } from "@/lib/api";
import { RecipeInput } from "@/types";
import RecipeForm from "../../components/RecipeForm";

// Turn an API error into a message we can show to the user
function getErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data;
    if (Array.isArray(data?.errors) && data.errors.length > 0) {
      return data.errors.join(". ");
    }
    if (typeof data?.message === "string") return data.message;
  }
  return "Could not save the recipe. Please try again.";
}

export default function NewRecipePage() {
  const { user, ready } = useAuth();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  // Set when the recipe was saved but its photo upload failed
  const [imageWarning, setImageWarning] = useState<string | null>(null);

  // Same guard as My recipes: logged-out visitors go to the login page
  useEffect(() => {
    if (ready && !user) {
      router.replace("/login");
    }
  }, [ready, user, router]);

  if (!ready || !user) return null;

  const handleSubmit = async (data: RecipeInput, image?: File) => {
    setError(null);

    // 1. Create the recipe. If this fails, nothing was saved.
    let recipeId: string;
    try {
      const recipe = await createRecipe(data);
      recipeId = recipe._id;
    } catch (err) {
      setError(getErrorMessage(err));
      return;
    }

    // 2. Upload the photo, if there is one. The recipe already exists,
    //    so a failure here must not look like the whole save failed.
    if (image) {
      try {
        await uploadRecipeImage(recipeId, image);
      } catch (err) {
        setImageWarning(getErrorMessage(err));
        return;
      }
    }

    router.push("/my-recipes");
  };

  // Recipe saved without its photo: hide the form so it can't be submitted twice
  if (imageWarning) {
    return (
      <main className="max-w-3xl mx-auto px-4 py-10">
        <h1 className="text-3xl font-serif text-gray-900 mb-8">New Recipe</h1>
        <div
          role="alert"
          className="rounded border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 space-y-3"
        >
          <p>
            Your recipe was saved, but the photo couldn&apos;t be uploaded (
            {imageWarning}). You can add a photo later by editing the recipe.
          </p>
          <Link href="/my-recipes" className="font-medium underline">
            Go to My recipes
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-serif text-gray-900 mb-8">New Recipe</h1>

      {error && (
        <p
          role="alert"
          className="mb-6 rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      <RecipeForm onSubmit={handleSubmit} />
    </main>
  );
}
