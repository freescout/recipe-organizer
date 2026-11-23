import { Recipe } from "@/types";

// Build the URL of a recipe page: /recipes/margherita-pizza-6aeb59a8521311cd273501c1
// The id is what the server uses; the slug is only there to make the link readable.
export function recipePath(recipe: Pick<Recipe, "_id" | "slug">): string {
  return recipe.slug
    ? `/recipes/${recipe.slug}-${recipe._id}`
    : `/recipes/${recipe._id}`;
}

// Read the id back from the last part of the URL.
// A MongoDB id is 24 hex characters, with no hyphens, so it is always the
// last block. Returns null if the URL doesn't end with a valid id.
export function parseRecipeParam(
  param: string,
): { id: string; slug: string } | null {
  const match = param.match(/^(?:(.*)-)?([a-f\d]{24})$/i);
  if (!match) return null;
  return { slug: match[1] ?? "", id: match[2] };
}
