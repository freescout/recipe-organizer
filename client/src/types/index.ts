export interface Ingredient {
  item: string;
  quantity?: number;
  unit?: string;
  notes?: string;
}

export interface Recipe {
  _id: string;
  title: string;
  ingredients: Ingredient[];
  instructions: string[];
  prepTime: number;
  cookTime: number;
  servings: number;
  isPublic: boolean;
  tags?: string[];
  imageUrl?: string;
  slug: string;
  user: string; // id of the owner
  createdAt?: string;
  updatedAt?: string;
}

// What the client sends when creating or updating a recipe
export type RecipeInput = Omit<
  Recipe,
  "_id" | "slug" | "user" | "createdAt" | "updatedAt"
>;
