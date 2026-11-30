import { Request, Response } from "express";
import mongoose from "mongoose";
import Recipe from "../models/Recipe";
import cloudinary from "../config/cloudinary";
import { assertAuthenticated } from "../utils/assertAuthenticated";
import {
  getOwnedRecipeOrError,
  getUserOrError,
  isOwner,
} from "../utils/ownership";
import { handleError } from "../utils/handleError";
import User from "../models/User";
import { patchUserFromToken } from "../utils/patchUserFromToken";
import { assertNotNull } from "../utils/assert";
import { pickEditableFields } from "../utils/recipeFields";
import { isObjectId } from "../utils/isObjectId";

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Create a new recipe
export const createRecipe = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    assertAuthenticated(req);

    const { instructions } = req.body;

    if (
      !Array.isArray(instructions) ||
      instructions.length === 0 ||
      instructions.some(
        (step: unknown) => typeof step !== "string" || step.trim().length === 0,
      )
    ) {
      res.status(400).json({
        message:
          "Instructions must contain at least one non-empty instruction step",
      });
      return;
    }

    const recipeData = {
      ...pickEditableFields(req.body),
      user: req.user.id,
    };

    const newRecipe = new Recipe(recipeData);
    const savedRecipe = await newRecipe.save();

    res.status(201).json(savedRecipe);
  } catch (error) {
    handleError(res, error, "creating recipe");
  }
};

// Get all recipes created by the authenticated user
export const getMyRecipes = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const userId = req.user?.id;
    const { ingredient } = req.query;
    const query: any = { user: userId };

    assertAuthenticated(req);

    if (
      ingredient &&
      typeof ingredient === "string" &&
      ingredient.trim() !== ""
    ) {
      const escaped = escapeRegex(ingredient.trim());
      query["ingredients.item"] = {
        $regex: new RegExp(`^${escaped}$`, "i"),
      };
    }

    const recipes = await Recipe.find(query);
    res.status(200).json(recipes);
  } catch (error) {
    handleError(res, error, "fetching user recipes");
  }
};

// Get all public recipes
export const getPublicRecipes = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { ingredient, tag } = req.query;

    const query: any = { isPublic: true };

    if (ingredient) {
      query.ingredients = { $regex: ingredient, $options: "i" };
    }
    if (tag) {
      query.tags = tag;
    }
    const recipes = await Recipe.find(query);
    if (!recipes || recipes.length === 0) {
      res.status(404).json({ message: "No public recipes found" });
      return;
    }
    res.status(200).json(recipes);
  } catch (error) {
    handleError(res, error, "fetching public recipes");
  }
};

// Get a single recipe by slug
export const getRecipeBySlug = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const recipe = await Recipe.findOne({ slug: req.params.slug });

    if (!recipe) {
      res.status(404).json({ message: "Recipe not found" });
      return;
    }

    // Public recipe → always accessible
    if (recipe.isPublic) {
      res.status(200).json(recipe);
      return;
    }

    // Private recipe → requires auth
    if (!req.user) {
      patchUserFromToken(req);
    }

    if (!req.user || !isOwner(recipe, req)) {
      res.status(403).json({ message: "Access denied" });
      return;
    }

    res.status(200).json(recipe);
  } catch (error) {
    handleError(res, error, "fetching recipe by slug");
  }
};

// Get one recipe by its id.
// Public recipes are visible to anyone, private ones only to their owner.
// Anyone else gets 404, so the existence of a private recipe is never revealed.
export const getRecipeById = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { id } = req.params;

    // A malformed id can't match any recipe: answer 404 instead of letting
    // Mongoose throw a CastError (which would end up as a 500)
    if (!isObjectId(id)) {
      res.status(404).json({ message: "Recipe not found" });
      return;
    }

    const recipe = await Recipe.findById(id);
    if (!recipe) {
      res.status(404).json({ message: "Recipe not found" });
      return;
    }

    if (recipe.isPublic) {
      res.status(200).json(recipe);
      return;
    }

    // Private recipe: this route is public, so read the token ourselves
    patchUserFromToken(req);
    if (!req.user || !isOwner(recipe, req)) {
      res.status(404).json({ message: "Recipe not found" });
      return;
    }

    res.status(200).json(recipe);
  } catch (error) {
    handleError(res, error, "fetching recipe by id");
  }
};

// Update an existing recipe
export const updateRecipe = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const [recipe, error] = await getOwnedRecipeOrError(req, req.params.id);
    if (error) {
      res.status(error.status).json({ message: error.message });
      return;
    }

    const { servings } = req.body;
    if (servings !== undefined && servings <= 0) {
      res.status(400).json({ message: "Servings must be greater than zero" });
      return;
    }

    recipe.set(pickEditableFields(req.body));
    await recipe.save();

    res.status(200).json(recipe);
  } catch (error) {
    handleError(res, error, "updating recipe");
  }
};

// Delete a recipe
export const deleteRecipe = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const [recipe, error] = await getOwnedRecipeOrError(req, req.params.id);
    if (error) {
      res.status(error.status).json({ message: error.message });
      return;
    }
    await recipe.deleteOne();
    res.status(200).json({ message: "Recipe deleted successfully" });
  } catch (error) {
    handleError(res, error, "deleting recipe");
  }
};

// Add a recipe to the user's favorites.
// Only recipes the user is allowed to see can be favorited: public ones,
// or their own private ones. Anything else gets 404 (same rule as GET /:id),
// so the existence of someone else's private recipe is never revealed.
export const favoriteRecipe = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    assertAuthenticated(req);
    const { id } = req.params;

    // Malformed id: 404 instead of a CastError / ObjectId error (500)
    if (!isObjectId(id)) {
      res.status(404).json({ message: "Recipe not found" });
      return;
    }

    const recipe = await Recipe.findById(id);
    if (!recipe || (!recipe.isPublic && !isOwner(recipe, req))) {
      res.status(404).json({ message: "Recipe not found" });
      return;
    }

    const [user, error] = await getUserOrError(req.user.id);
    if (error) {
      res.status(error.status).json({ message: error.message });
      return;
    }
    assertNotNull(user, "User");

    const recipeId = recipe._id as mongoose.Types.ObjectId;
    if (!user.favoriteRecipes.some((r) => r.equals(recipeId))) {
      user.favoriteRecipes.push(recipeId);
      await user.save();
    }
    res.status(200).json({ message: "Recipe added to favorites" });
  } catch (error) {
    handleError(res, error, "favoriting recipe");
  }
};

export const unfavoriteRecipe = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    assertAuthenticated(req);

    const [user, error] = await getUserOrError(req.user?.id);
    const { id } = req.params;

    if (error) {
      res.status(error.status).json({ message: error.message });
      return;
    }

    assertNotNull(user, "User");

    user.favoriteRecipes = user.favoriteRecipes.filter(
      (recipeId) => recipeId.toString() != id,
    );
    await user.save();
    res.status(200).json({ message: "Recipe removed from favorites" });
  } catch (error) {
    handleError(res, error, "unfavoring recipe");
  }
};

// Get the authenticated user's favorite recipes.
// The check in favoriteRecipe only runs when a favorite is added, so we
// filter again here: a recipe made private since then (or deleted) is
// dropped from the response. Its id stays in the user's list, so it
// reappears if the recipe becomes public again.
export const getFavoriteRecipes = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    assertAuthenticated(req);
    const userId = req.user.id;

    const user = await User.findById(userId).populate({
      path: "favoriteRecipes",
      match: { $or: [{ isPublic: true }, { user: userId }] },
    });
    if (!user) {
      res.status(404).json({ message: "User not found" });
      return;
    }
    res.status(200).json(user.favoriteRecipes);
  } catch (error) {
    handleError(res, error, "fetching favorite recipes");
  }
};

export const uploadRecipeImage = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    // requireAuth already ran, so req.user exists
    const recipe = await Recipe.findById(req.params.id);

    if (!recipe) {
      res.status(404).json({ message: "Recipe not found" });
      return;
    }

    // Ownership check
    if (!recipe.user.equals(req.user!.id)) {
      res.status(403).json({ message: "Forbidden" });
      return;
    }

    if (!req.file) {
      res.status(400).json({ message: "No image provided" });
      return;
    }

    const file = req.file;

    const result = await new Promise<any>((resolve, reject) => {
      cloudinary.uploader
        .upload_stream(
          {
            folder: "recipes",
            resource_type: "image",
          },
          (error, uploadResult) => {
            if (error) reject(error);
            else resolve(uploadResult);
          },
        )
        .end(file.buffer);
    });

    recipe.imageUrl = result.secure_url;
    await recipe.save();

    res.status(200).json({
      imageUrl: recipe.imageUrl,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Image upload failed" });
  }
};
