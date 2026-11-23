import PrivateRecipeLoader from "@/app/components/PrivateRecipeLoader";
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
  // Not visible to the server (no token here): it may be the user's own
  // private recipe, so let the browser try with the token
  if (!recipe) {
    return <PrivateRecipeLoader id={parsed.id} slug={parsed.slug} />;
  }

  // Wrong or outdated slug (e.g. the title was edited): send the browser
  // to the correct URL, so every recipe has exactly one address
  if (parsed.slug !== recipe.slug) {
    permanentRedirect(recipePath(recipe));
  }

  return <RecipeView recipe={recipe} />;
}
