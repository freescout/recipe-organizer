import RecipeView from "@/app/components/RecipeView";
import { getRecipeById } from "@/lib/api";
import { parseRecipeParam, recipePath } from "@/lib/recipePath";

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

  return <RecipeView recipe={recipe} />;
}
