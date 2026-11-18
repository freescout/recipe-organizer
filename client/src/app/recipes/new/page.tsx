"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { useAuth } from "@/context/AuthContext";
import { createRecipe } from "@/lib/api";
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

  // Same guard as My recipes: logged-out visitors go to the login page
  useEffect(() => {
    if (ready && !user) {
      router.replace("/login");
    }
  }, [ready, user, router]);

  if (!ready || !user) return null;

  const handleSubmit = async (data: RecipeInput) => {
    setError(null);
    try {
      await createRecipe(data);
      router.push("/my-recipes");
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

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
