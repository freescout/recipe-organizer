import { getRecipeById } from "@/lib/api";
import { parseRecipeParam, recipePath } from "@/lib/recipePath";

import Image from "next/image";
import { notFound, permanentRedirect } from "next/navigation";

export default async function RecipeDetailPage({
  params,
}: {
  params: Promise<{ slugId: string }>;
}) {
  const { slugId } = await params;

  // The URL must end with a recipe id: /recipes/margherita-pizza-6aeb59a8...
  const parsed = parseRecipeParam(slugId);
  if (!parsed) return notFound();

  const recipe = await getRecipeById(parsed.id);
  if (!recipe) return notFound();

  // Wrong or outdated slug (e.g. the title was edited): send the browser
  // to the correct URL, so every recipe has exactly one address
  if (parsed.slug !== recipe.slug) {
    permanentRedirect(recipePath(recipe));
  }

  return (
    <div className="max-w-3xl mx-auto py-10 px-4">
      <h1 className="text-4xl font-bold text-center uppercase mb-2">
        {recipe.title}
      </h1>

      {/* Info grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 text-center border-y py-4 mb-6">
        <div>
          <div className="text-sm text-gray-500 uppercase">Serves</div>
          <div className="font-semibold">{recipe.servings} servings</div>
        </div>
        <div>
          <div className="text-sm text-gray-500 uppercase">Prep Time</div>
          <div className="font-semibold">{recipe.prepTime} mins</div>
        </div>
        <div>
          <div className="text-sm text-gray-500 uppercase">Cook Time</div>
          <div className="font-semibold">{recipe.cookTime} mins</div>
        </div>
        <div>
          <div className="text-sm text-gray-500 uppercase">Total Time</div>
          <div className="font-semibold">
            {recipe.prepTime + recipe.cookTime} mins
          </div>
        </div>
      </div>

      {/* Image */}
      <div className="relative w-full aspect-video mb-6 rounded-xl overflow-hidden">
        <Image
          src={recipe.imageUrl || "/images/placeholder.jpg"}
          alt={recipe.title}
          fill
          className="object-cover"
          priority
        />
      </div>

      {/* Ingredients */}
      <h2 className="text-2xl font-bold mb-3">Ingredients</h2>
      <ul className="list-disc list-inside mb-6 text-gray-800 leading-relaxed space-y-1">
        {recipe.ingredients.map((ing, index) => (
          <li key={`${index}-${ing.item}`}>
            {ing.quantity != null && `${ing.quantity} `}
            {ing.unit && `${ing.unit} `}
            {ing.item}
          </li>
        ))}
      </ul>
      {/* Instructions */}
      <h2 className="text-2xl font-bold mb-3">Instructions</h2>
      <ol className="list-decimal list-inside space-y-2 text-gray-800 leading-relaxed">
        {recipe.instructions.map((step, index) => (
          <li key={`${index}-${step}`}>{step}</li>
        ))}
      </ol>
    </div>
  );
}
