// Fields a user is allowed to set when creating or updating a recipe.
// Everything else (user, slug, imageUrl, _id, timestamps...) is controlled
// by the server and silently ignored if a client sends it.
const EDITABLE_FIELDS = [
  "title",
  "ingredients",
  "instructions",
  "prepTime",
  "cookTime",
  "servings",
  "isPublic",
  "tags",
] as const;

export function pickEditableFields(
  body: Record<string, unknown>,
): Record<string, unknown> {
  const picked: Record<string, unknown> = {};
  for (const field of EDITABLE_FIELDS) {
    if (body[field] !== undefined) {
      picked[field] = body[field];
    }
  }
  return picked;
}
