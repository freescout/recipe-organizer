import RecipeGrid from "../components/RecipeGrid";

type RecipesPageProps = {
  searchParams: Promise<{ ingredient?: string | string[] }>;
};

export default async function RecipesPage({ searchParams }: RecipesPageProps) {
  const { ingredient } = await searchParams;

  const search = typeof ingredient === "string" ? ingredient.trim() : "";

  return (
    <main className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-serif text-gray-900 mb-8">
        {search ? `Recipes with “${search}”` : "All Recipes"}
      </h1>

      <RecipeGrid
        ingredient={search}
        emptyMessage={
          search ? `No recipes with “${search}”.` : "No recipes found"
        }
      />
    </main>
  );
}
