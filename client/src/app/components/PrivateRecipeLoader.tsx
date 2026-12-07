"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { getRecipeById } from "@/lib/api";
import { recipePath } from "@/lib/recipePath";
import { Recipe } from "@/types";
import RecipeView from "./RecipeView";
import RecipeDetailSkeleton from "./RecipeDetailSkeleton";

type Status = "loading" | "found" | "not-found" | "error";

// Used when the server couldn't show a recipe. The recipe may be private and
// belong to the current user: the server page calls the API from the Next
// server, without the user's cookie, but the browser sends it, so we try
// again from here.
export default function PrivateRecipeLoader({
  id,
  slug,
}: {
  id: string;
  slug: string;
}) {
  const { user, ready } = useAuth();
  const router = useRouter();
  const [status, setStatus] = useState<Status>("loading");
  const [recipe, setRecipe] = useState<Recipe | null>(null);

  useEffect(() => {
    if (!ready) return;

    // Not logged in: a private recipe can't be ours, so it's simply not found
    if (!user) {
      setStatus("not-found");
      return;
    }

    getRecipeById(id)
      .then((found) => {
        if (!found) {
          setStatus("not-found");
          return;
        }
        // Same rule as the server page: one correct URL per recipe
        if (found.slug !== slug) {
          router.replace(recipePath(found));
        }
        setRecipe(found);
        setStatus("found");
      })
      .catch(() => setStatus("error"));
  }, [ready, user, id, slug, router]);

  if (status === "loading") {
    return (
      <div className="py-10 px-4">
        <RecipeDetailSkeleton />
      </div>
    );
  }

  if (status === "found" && recipe) {
    return <RecipeView recipe={recipe} />;
  }

  return (
    <div className="max-w-3xl mx-auto py-20 px-4 text-center">
      <h1 className="text-2xl font-semibold mb-2">
        {status === "error" ? "Something went wrong" : "Recipe not found"}
      </h1>
      <p className="text-gray-600 mb-6">
        {status === "error"
          ? "We couldn't load this recipe. Please try again later."
          : "This recipe doesn't exist, or you don't have access to it."}
      </p>
      <Link href="/recipes" className="underline">
        Browse recipes
      </Link>
    </div>
  );
}
