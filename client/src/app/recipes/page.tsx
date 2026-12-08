import Link from "next/link";
import RecipeGrid from "../components/RecipeGrid";
import SearchBox from "../components/SearchBox";

type RecipesPageProps = {
  searchParams: Promise<{
    ingredient?: string | string[];
    tag?: string | string[];
  }>;
};

export default async function RecipesPage({ searchParams }: RecipesPageProps) {
  const { ingredient, tag } = await searchParams;

  const search = typeof ingredient === "string" ? ingredient.trim() : "";
  // Tags are stored in lowercase: show the tag the way it's saved
  const tagFilter = typeof tag === "string" ? tag.trim().toLowerCase() : "";

  // "with “garlic”", "tagged #dinner", or both
  const filters = [
    search && `with “${search}”`,
    tagFilter && `tagged #${tagFilter}`,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <main className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-serif text-gray-900 mb-6">
        {filters ? `Recipes ${filters}` : "All Recipes"}
      </h1>

      <div className="mb-8">
        <SearchBox
          key={search}
          action="/recipes"
          defaultValue={search}
          tag={tagFilter}
        />

        {filters && (
          <p className="mt-2 text-center text-sm">
            <Link href="/recipes" className="text-gray-600 underline">
              Clear search
            </Link>
          </p>
        )}
      </div>

      <RecipeGrid
        ingredient={search}
        tag={tagFilter}
        emptyMessage={filters ? `No recipes ${filters}.` : "No recipes found"}
      />
    </main>
  );
}
