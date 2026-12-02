import { Recipe, RecipeInput } from "@/types";
import axios from "axios";
// Single source of truth for API URL
const getApiUrl = () => {
  // Server-side (Next.js server components, API routes)
  if (typeof window === "undefined") {
    return (
      process.env.API_INTERNAL_URL ||
      process.env.NEXT_PUBLIC_API_URL ||
      "https://recipe-organizer.onrender.com/api"
    );
  }
  // Client-side (browser)
  return (
    process.env.NEXT_PUBLIC_API_URL ||
    "https://recipe-organizer.onrender.com/api"
  );
};

// Create axios instance
export const api = axios.create({
  baseURL: getApiUrl(),
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach the JWT to every request made from the browser
api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Get all public recipes
export const getAllRecipes = async (ingredient?: string) => {
  try {
    const res = await api.get("/recipes/public", {
      params: ingredient ? { ingredient } : undefined,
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

// If the server rejects our token (expired or invalid), log out and go to login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const sentToken = Boolean(error.config?.headers?.Authorization);

    if (
      typeof window !== "undefined" &&
      error.response?.status === 401 &&
      sentToken
    ) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.assign("/login");
    }

    return Promise.reject(error);
  },
);

// If the server rejects our token (expired or invalid), log out and go to
// login with a reason, so the login page can explain what happened
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const sentToken = Boolean(error.config?.headers?.Authorization);
    // A 401 from /auth/login means wrong email or password,
    // not an expired session: let the login page show the server's message
    const isAuthRequest = error.config?.url?.startsWith("/auth/");

    if (
      typeof window !== "undefined" &&
      error.response?.status === 401 &&
      sentToken &&
      !isAuthRequest
    ) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.assign("/login?reason=expired");
    }

    return Promise.reject(error);
  },
);
