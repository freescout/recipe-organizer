import { expect, type APIRequestContext } from "@playwright/test";

const API_URL = "http://localhost:7000/api";

export function uniqueEmail() {
  return `e2e-${crypto.randomUUID()}@test.local`;
}

export async function registerUserViaApi(
  request: APIRequestContext,
  name = "E2E Tester",
) {
  const user = { name, email: uniqueEmail(), password: "Password123!" };

  const res = await request.post(`${API_URL}/auth/register`, { data: user });
  expect(res.ok()).toBeTruthy();

  // The token lets other helpers call protected routes for this user
  const { token } = (await res.json()) as { token: string };
  return { ...user, token };
}

type NewRecipe = {
  title: string;
  ingredients?: { item: string }[];
  tags?: string[];
  isPublic?: boolean;
};

// Create a recipe directly through the API (faster than filling the form),
// with defaults for the required fields the test doesn't care about
export async function createRecipeViaApi(
  request: APIRequestContext,
  token: string,
  recipe: NewRecipe,
) {
  const res = await request.post(`${API_URL}/recipes`, {
    headers: { Authorization: `Bearer ${token}` },
    data: {
      ingredients: [{ item: "water" }],
      instructions: ["Mix everything."],
      prepTime: 5,
      cookTime: 5,
      servings: 1,
      isPublic: true,
      ...recipe,
    },
  });
  expect(res.ok()).toBeTruthy();

  return res.json();
}
