import { FilterQuery } from "mongoose";
import { IRecipe } from "../models/Recipe";

// Tags are saved trimmed and lowercase (see the Recipe model), so the
// search is normalized the same way: ?tag=Dessert finds "dessert".
// Exact match, unlike ingredients: a tag is a label, not free text.
export function tagFilter(value: unknown): FilterQuery<IRecipe> {
  if (typeof value !== "string" || value.trim() === "") {
    return {};
  }
  return { tags: value.trim().toLowerCase() };
}
