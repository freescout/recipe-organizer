import Link from "next/link";
import RecipeGrid from "../components/RecipeGrid";
import SearchBox from "../components/SearchBox";

type RecipesPageProps = {
  searchParams: Promise<{ ingredient?: string | string[] }>;
};

export default async function RecipesPage({ searchParams }: RecipesPageProps) {
  const { ingredient } = await searchParams;

  const search = typeof ingredient === "string" ? ingredient.trim() : "";

  return (
    <main className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-serif text-gray-900 mb-6">
        {search ? `Recipes with “${search}”` : "All Recipes"}
      </h1>

      <div className="mb-8">
        <SearchBox key={search} action="/recipes" defaultValue={search} />

        {search && (
          <p className="mt-2 text-center text-sm">
            <Link href="/recipes" className="text-gray-600 underline">
              Clear search
            </Link>
          </p>
        )}
      </div>

      <RecipeGrid
        ingredient={search}
        emptyMessage={
          search ? `No recipes with “${search}”.` : "No recipes found"
        }
      />
    </main>
  );
}
