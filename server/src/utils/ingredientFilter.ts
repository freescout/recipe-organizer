import { FilterQuery } from "mongoose";
import { IRecipe } from "../models/Recipe";

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function ingredientFilter(value: unknown): FilterQuery<IRecipe> {
  if (typeof value !== "string" || value.trim() === "") {
    return {};
  }
  return {
    "ingredients.item": {
      $regex: escapeRegex(value.trim()),
      $options: "i",
    },
  };
}
