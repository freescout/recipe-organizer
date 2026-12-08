import axios from "axios";
import { API_INTERNAL_URL } from "./apiUrl";
import { Recipe, RecipeInput } from "@/types";

// Browser: our own domain (/api is forwarded by the rewrite in next.config.ts).
// Next.js server: straight to the API (a relative URL doesn't work there).
const getApiUrl = () =>
  typeof window === "undefined" ? API_INTERNAL_URL : "/api";

// Create axios instance
export const api = axios.create({
  baseURL: getApiUrl(),
  headers: {
    "Content-Type": "application/json",
  },
});

// If the server rejects our token (expired or invalid), log out and go to
// login with a reason, so the login page can explain what happened
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Only in the browser (this interceptor also runs on the Next server).
    // The cookie is invisible to JavaScript: "logged in" means we have a saved user
    const isBrowser = typeof window !== "undefined";
    const loggedIn = isBrowser && Boolean(localStorage.getItem("user"));
    // A 401 from /auth/login means wrong email or password,
    // not an expired session: let the login page show the server's message
    const isAuthRequest = error.config?.url?.startsWith("/auth/");

    if (error.response?.status === 401 && loggedIn && !isAuthRequest) {
      localStorage.removeItem("user");
      window.location.assign("/login?reason=expired");
    }

    return Promise.reject(error);
  },
);

// Get all public recipes
export const getAllRecipes = async (ingredient?: string, tag?: string) => {
  try {
    const res = await api.get("/recipes/public", {
      // axios leaves out undefined params: an empty filter isn't sent
      params: { ingredient: ingredient || undefined, tag: tag || undefined },
    });
    return Array.isArray(res.data) ? res.data : [];
  } catch (err) {
    console.error("Failed to fetch recipes:", err);
    return [];
  }
};

// Get the logged-in user's recipes (public and private)
export const getMyRecipes = async (ingredient?: string) => {
  const res = await api.get("/recipes", {
    params: ingredient ? { ingredient } : undefined,
  });
  return Array.isArray(res.data) ? res.data : [];
};

// Create a recipe for the logged-in user
export const createRecipe = async (data: RecipeInput): Promise<Recipe> => {
  const res = await api.post("/recipes", data);
  return res.data;
};

// Upload an image for a recipe the user owns. Returns the new image URL.
export const uploadRecipeImage = async (
  id: string,
  file: File,
): Promise<string> => {
  const formData = new FormData();
  formData.append("image", file);

  const res = await api.post(`/recipes/${id}/image`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data.imageUrl;
};

// Update a recipe the user owns. Returns the updated recipe
// (its slug may have changed if the title changed).
export const updateRecipe = async (
  id: string,
  data: RecipeInput,
): Promise<Recipe> => {
  const res = await api.put(`/recipes/${id}`, data);
  return res.data;
};

// Delete a recipe the user owns
export const deleteRecipe = async (id: string): Promise<void> => {
  await api.delete(`/recipes/${id}`);
};

// Get the logged-in user's favorite recipes.
// The server only returns the ones the user can still see
// (public, or their own), so this list is safe to display as is.
export const getFavoriteRecipes = async (): Promise<Recipe[]> => {
  const res = await api.get("/recipes/favorites");
  return Array.isArray(res.data) ? res.data : [];
};

// Add a recipe to the logged-in user's favorites.
// Throws on failure (e.g. 404 if the recipe isn't visible to them),
// so the caller can undo an optimistic update.
export const addFavorite = async (id: string): Promise<void> => {
  await api.post(`/recipes/${id}/favorite`);
};

// Remove a recipe from the logged-in user's favorites.
// Throws on failure, like addFavorite.
export const removeFavorite = async (id: string): Promise<void> => {
  await api.delete(`/recipes/${id}/favorite`);
};

// Get one recipe by id. Returns null if it doesn't exist or isn't visible
// to the current user (the server answers 404 in both cases).
export const getRecipeById = async (id: string): Promise<Recipe | null> => {
  try {
    const res = await api.get(`/recipes/${id}`);
    return res.data;
  } catch (err) {
    if (axios.isAxiosError(err) && err.response?.status === 404) return null;
    throw err;
  }
};

// Log in and get back { token, user }
export const loginRequest = async (email: string, password: string) => {
  const res = await api.post("/auth/login", { email, password });
  return res.data;
};

// Register a user
export const registerRequest = async (
  name: string,
  email: string,
  password: string,
) => {
  const res = await api.post("/auth/register", { name, email, password });
  return res.data;
};

// Log out: the server deletes the httpOnly cookie (JavaScript can't)
export const logoutRequest = async () => {
  await api.post("/auth/logout");
};
