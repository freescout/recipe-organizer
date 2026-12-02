"use client";

import { use } from "react";
import Link from "next/link";
import RecipeGrid from "../components/RecipeGrid";
import SearchBox from "../components/SearchBox";
import { useRequireAuth } from "@/hooks/useRequireAuth";

type MyRecipesPageProps = {
  searchParams: Promise<{ ingredient?: string | string[] }>;
};

export default function MyRecipesPage({ searchParams }: MyRecipesPageProps) {
  const { ingredient } = use(searchParams);

  const search = typeof ingredient === "string" ? ingredient.trim() : "";

  const user = useRequireAuth();
  if (!user) return null;

  return (
    <main className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-serif text-gray-900 mb-6">
        {search ? `My recipes with “${search}”` : "My Recipes"}
      </h1>

      <div className="mb-8">
        <SearchBox key={search} action="/my-recipes" defaultValue={search} />

        {search && (
          <p className="mt-2 text-center text-sm">
            <Link href="/my-recipes" className="text-gray-600 underline">
              Clear search
            </Link>
          </p>
        )}
      </div>

      <RecipeGrid
        source="mine"
        ingredient={search}
        emptyMessage={
          search
            ? `None of your recipes contain “${search}”.`
            : "You haven't created any recipes yet."
        }
      />
    </main>
  );
}
