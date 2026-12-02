import express from "express";
import {
  createRecipe,
  deleteRecipe,
  getMyRecipes,
  getPublicRecipes,
  updateRecipe,
  favoriteRecipe,
  unfavoriteRecipe,
  getFavoriteRecipes,
  uploadRecipeImage,
  getRecipeById,
} from "../controllers/recipe";
import { requireAuth } from "../middlewares/requireAuth";
import { upload } from "../middlewares/upload";

const router = express.Router();

// Protected, but must be declared before "/:id",
// otherwise "/favorites" would be read as a recipe id
router.get("/public", getPublicRecipes);

// Protected routes
router.get("/favorites", requireAuth, getFavoriteRecipes);

// Public route with optional auth (owner can see private recipes)
router.get("/:id", getRecipeById);

// Protected routes (require JWT)
router.use(requireAuth);

// Image upload
router.post("/:id/image", upload.single("image"), uploadRecipeImage);

router.post("/:id/favorite", favoriteRecipe);
router.delete("/:id/favorite", unfavoriteRecipe);

router.put("/:id", updateRecipe);
router.delete("/:id", deleteRecipe);

router.get("/", getMyRecipes);
router.post("/", createRecipe);

export default router;
