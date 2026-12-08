/// <reference types="jest" />
import request from "supertest";
import mongoose from "mongoose";
import app from "../../src/app";
import Recipe from "../../src/models/Recipe";
import { generateToken } from "../../src/utils/jwt";
import User from "../../src/models/User";

jest.setTimeout(20000);

const owner = {
  id: new mongoose.Types.ObjectId().toHexString(),
  name: "owner",
  email: "owner@example.com",
};
const stranger = {
  id: new mongoose.Types.ObjectId().toHexString(),
  name: "stranger",
  email: "viewer@example.com",
};
const ownerToken = generateToken(owner);
const strangerToken = generateToken(stranger);

let publicRecipeId: string;
let privateRecipeId: string;

const authGet = (url: string, token: string) =>
  request(app).get(url).set("Authorization", `Bearer ${token}`);
const authPost = (url: string, token: string, body: any) =>
  request(app).post(url).set("Authorization", `Bearer ${token}`).send(body);
const authPut = (url: string, token: string, body: any) =>
  request(app).put(url).set("Authorization", `Bearer ${token}`).send(body);
const authDelete = (url: string, token: string) =>
  request(app).delete(url).set("Authorization", `Bearer ${token}`);

beforeAll(async () => {
  await Recipe.deleteMany({});
  await User.deleteMany({});

  // Insert the user matching the token
  await User.create({
    _id: owner.id,
    name: owner.name,
    email: owner.email,
    password: "dummy-password",
  });

  const publicRecipe = await Recipe.create({
    title: "Grilled Chicken",
    ingredients: [{ item: "chicken" }, { item: "garlic" }, { item: "lemon" }],
    instructions: ["Grill it."],
    prepTime: 10,
    cookTime: 20,
    servings: 2,
    user: owner.id,
    isPublic: true,
    tags: ["dinner", "Quick"],
    slug: "grilled-chicken",
  });
  publicRecipeId = (publicRecipe._id as mongoose.Types.ObjectId).toString();

  const privateRecipe = await Recipe.create({
    title: "Secret Lamb Curry",
    ingredients: [{ item: "lamb" }, { item: "spices" }],
    instructions: ["Cook slowly"],
    prepTime: 20,
    cookTime: 60,
    servings: 4,
    user: owner.id,
    isPublic: false,
    tags: ["dinner"],
    slug: "secret-lamb-curry",
  });
  privateRecipeId = (privateRecipe._id as mongoose.Types.ObjectId).toString();

  await User.create({
    _id: stranger.id,
    name: stranger.name,
    email: stranger.email,
    password: "dummy-password",
  });

  await Recipe.create({
    title: "Stranger's Soup",
    ingredients: [{ item: "carrot" }, { item: "onion" }],
    instructions: ["Simmer it."],
    prepTime: 5,
    cookTime: 30,
    servings: 2,
    user: stranger.id,
    isPublic: false,
    slug: "strangers-soup",
  });
});

describe("GET /api/recipes/public", () => {
  it("should return only public recipes", async () => {
    const res = await request(app).get("/api/recipes/public");
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
    res.body.forEach((recipe: any) => {
      expect(recipe.isPublic).toBe(true);
    });
  });

  it("should work with token as well", async () => {
    const res = await authGet("/api/recipes/public", strangerToken);
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
    res.body.forEach((recipe: any) => {
      expect(recipe.isPublic).toBe(true);
    });
  });

  it("should exclude private recipes", async () => {
    const res = await request(app).get("/api/recipes/public");
    const found = res.body.find((r: any) => r.title === "Secret Lamb Curry");
    expect(found).toBeUndefined();
  });

  it("should filter by ingredient, case-insensitively and partially", async () => {
    const res = await request(app).get("/api/recipes/public?ingredient=GARL");
    expect(res.statusCode).toBe(200);
    expect(res.body.some((r: any) => r.title === "Grilled Chicken")).toBe(true);
    res.body.forEach((r: any) => {
      expect(r.isPublic).toBe(true);
      expect(r.ingredients.some((i: any) => /garl/i.test(i.item))).toBe(true);
    });
  });

  it("should not return private recipes matching the ingredient", async () => {
    const res = await request(app).get("/api/recipes/public?ingredient=lamb");
    expect(res.statusCode).toBe(200);
    expect(
      res.body.find((r: any) => r.title === "Secret Lamb Curry"),
    ).toBeUndefined();
  });

  it("should return 200 and an empty array when nothing matches", async () => {
    const res = await request(app).get(
      "/api/recipes/public?ingredient=nonexistent",
    );
    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual([]);
  });

  it("should match regex characters literally", async () => {
    // As a regex, ".*" would match every recipe
    const dotStar = await request(app).get("/api/recipes/public?ingredient=.*");
    expect(dotStar.statusCode).toBe(200);
    expect(dotStar.body).toEqual([]);

    // As a regex, "(" is invalid and used to cause a 500
    const paren = await request(app).get("/api/recipes/public?ingredient=(");
    expect(paren.statusCode).toBe(200);
  });

  it("should not crash on a repeated ingredient parameter", async () => {
    const res = await request(app).get(
      "/api/recipes/public?ingredient=a&ingredient=b",
    );
    expect(res.statusCode).toBe(200);
  });

  it("should filter by tag, case-insensitively", async () => {
    const res = await request(app).get("/api/recipes/public?tag=QUICK");
    expect(res.statusCode).toBe(200);
    expect(res.body.map((r: any) => r.title)).toEqual(["Grilled Chicken"]);
  });

  it("should not return private recipes with the tag", async () => {
    const res = await request(app).get("/api/recipes/public?tag=dinner");
    expect(res.statusCode).toBe(200);
    expect(
      res.body.find((r: any) => r.title === "Secret Lamb Curry"),
    ).toBeUndefined();
  });

  it("should match the whole tag, not part of it", async () => {
    const res = await request(app).get("/api/recipes/public?tag=din");
    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual([]);
  });

  it("should combine tag and ingredient", async () => {
    const match = await request(app).get(
      "/api/recipes/public?tag=dinner&ingredient=garlic",
    );
    expect(match.body.map((r: any) => r.title)).toEqual(["Grilled Chicken"]);

    const noMatch = await request(app).get(
      "/api/recipes/public?tag=dinner&ingredient=carrot",
    );
    expect(noMatch.body).toEqual([]);
  });
});

describe("POST /api/recipes", () => {
  it("should create a recipe", async () => {
    const res = await authPost("/api/recipes", ownerToken, {
      title: "Lemon Fish Curry",
      ingredients: [{ item: "fish" }, { item: "lemon" }],
      instructions: ["Cook it."],
      prepTime: 10,
      cookTime: 15,
      servings: 2,
      isPublic: true,
    });
    expect(res.statusCode).toBe(201);
    expect(res.body.title).toBe("Lemon Fish Curry");
    expect(res.body.ingredients.some((i: any) => i.item === "fish")).toBe(true);
    expect(res.body.user).toBe(owner.id);
  });

  it("should auto-generate slug from title", async () => {
    const res = await authPost("/api/recipes", ownerToken, {
      title: "Grilled Chicken",
      ingredients: [{ item: "x" }],
      instructions: ["test"],
      prepTime: 1,
      cookTime: 1,
      servings: 1,
    });

    expect(res.statusCode).toBe(201);
    expect(res.body.slug).toMatch(/^grilled-chicken(-\d+)?$/);
  });

  it("should reject instructions with empty steps", async () => {
    const res = await authPost("/api/recipes", ownerToken, {
      title: "Bad Instructions",
      ingredients: [{ item: "x" }],
      instructions: [""],
      prepTime: 1,
      cookTime: 1,
      servings: 1,
    });

    expect(res.statusCode).toBe(400);
  });

  it("should reject empty ingredients array", async () => {
    const res = await authPost("/api/recipes", ownerToken, {
      title: "Bad recipe",
      ingredients: [],
      instructions: ["test"],
      prepTime: 1,
      cookTime: 1,
      servings: 1,
    });
    expect(res.statusCode).toBe(400);
  });

  it("should fail if required field is missing", async () => {
    const res = await authPost("/api/recipes", ownerToken, {
      // title missing
      ingredients: [{ item: "x" }],
      instructions: ["test"],
      prepTime: 1,
      cookTime: 1,
      servings: 1,
    });

    expect(res.statusCode).toBe(400);
    expect(res.body.errors).toEqual(["Title is required"]);
  });

  it("should reject ingredient with unit but no quantity", async () => {
    const res = await authPost("/api/recipes", ownerToken, {
      title: "Bad Ingredient",
      ingredients: [{ item: "salt", unit: "tsp" }],
      instructions: ["test"],
      prepTime: 1,
      cookTime: 1,
      servings: 1,
    });

    expect(res.statusCode).toBe(400);
  });

  it("should return 401 without token", async () => {
    const res = await request(app)
      .post("/api/recipes")
      .send({ title: "No Auth" });
    expect(res.statusCode).toBe(401);
  });
});

describe("GET /api/recipes", () => {
  it("should return owner's recipes", async () => {
    const res = await authGet("/api/recipes", ownerToken);
    expect(res.statusCode).toBe(200);
    res.body.forEach((r: any) => expect(r.user).toBe(owner.id));
  });

  it("should return stranger's recipes", async () => {
    const res = await authGet("/api/recipes", strangerToken);
    expect(res.statusCode).toBe(200);
    expect(res.body.length).toBeGreaterThan(0);
    expect(res.body.some((r: any) => r.title === "Stranger's Soup")).toBe(true);
    res.body.forEach((r: any) => expect(r.user).toBe(stranger.id));
  });

  it("should support query filter", async () => {
    const res = await authGet("/api/recipes?ingredient=chicken", ownerToken);
    expect(res.statusCode).toBe(200);
    expect(res.body.length).toBeGreaterThan(0);

    res.body.forEach((r: any) => {
      expect(r.ingredients.some((i: any) => i.item === "chicken")).toBe(true);
    });
  });

  it("should match part of an ingredient name, case-insensitively", async () => {
    const res = await authGet("/api/recipes?ingredient=CHICK", ownerToken);
    expect(res.statusCode).toBe(200);
    expect(res.body.some((r: any) => r.title === "Grilled Chicken")).toBe(true);
  });

  it("should return empty array when ingredient not found", async () => {
    const res = await authGet(
      "/api/recipes?ingredient=nonexistent",
      ownerToken,
    );
    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual([]);
  });

  it("should filter by ingredient correctly when multiple exist", async () => {
    // Create recipe with multiple ingredients
    await authPost("/api/recipes", ownerToken, {
      title: "Complex Dish",
      ingredients: [{ item: "chicken" }, { item: "beef" }, { item: "pork" }],
      instructions: ["Cook all meats"],
      prepTime: 30,
      cookTime: 60,
      servings: 4,
    });

    const res = await authGet("/api/recipes?ingredient=beef", ownerToken);
    expect(res.statusCode).toBe(200);

    const complexDish = res.body.find((r: any) => r.title === "Complex Dish");
    expect(complexDish).toBeDefined();
    expect(complexDish.ingredients.some((i: any) => i.item === "beef")).toBe(
      true,
    );
  });

  it("should fail without token", async () => {
    const res = await request(app).get("/api/recipes");
    expect(res.statusCode).toBe(401);
  });
});

describe("GET /api/recipes/:id", () => {
  it("should return a public recipe without token", async () => {
    const res = await request(app).get(`/api/recipes/${publicRecipeId}`);
    expect(res.status).toBe(200);
    expect(res.body.title).toBe("Grilled Chicken");
  });

  it("should return a private recipe to its owner", async () => {
    const res = await authGet(`/api/recipes/${privateRecipeId}`, ownerToken);
    expect(res.status).toBe(200);
    expect(res.body.title).toBe("Secret Lamb Curry");
  });

  it("should return 404 for a private recipe without token", async () => {
    const res = await request(app).get(`/api/recipes/${privateRecipeId}`);
    expect(res.status).toBe(404);
  });

  it("should return 404 (not 403) for another user's private recipe", async () => {
    const res = await authGet(`/api/recipes/${privateRecipeId}`, strangerToken);
    expect(res.status).toBe(404);
    expect(res.body.message).toBe("Recipe not found");
  });

  it("should return 404 for a valid but unknown id", async () => {
    const unknownId = new mongoose.Types.ObjectId().toHexString();
    const res = await request(app).get(`/api/recipes/${unknownId}`);
    expect(res.status).toBe(404);
  });

  it("should return 404 (not 500) for a malformed id", async () => {
    const res = await request(app).get("/api/recipes/not-a-real-id");
    expect(res.status).toBe(404);
  });

  it("should still route /favorites to the favorites handler", async () => {
    const res = await authGet("/api/recipes/favorites", ownerToken);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });
});

describe("PUT /api/recipes/:id", () => {
  it("should update recipe", async () => {
    const res = await authPut(`/api/recipes/${privateRecipeId}`, ownerToken, {
      title: "Updated",
    });
    expect(res.statusCode).toBe(200);
    expect(res.body.title).toBe("Updated");
  });

  it("should deny stranger update", async () => {
    const res = await authPut(
      `/api/recipes/${privateRecipeId}`,
      strangerToken,
      { title: "Hack" },
    );
    expect(res.statusCode).toBe(403);
  });

  it("should return 400 on invalid data", async () => {
    const res = await authPut(`/api/recipes/${privateRecipeId}`, ownerToken, {
      servings: -2,
    });
    expect(res.statusCode).toBe(400);
  });

  it("should ignore fields the user is not allowed to change", async () => {
    const recipe = await Recipe.create({
      title: "Mass Assignment Target",
      ingredients: [{ item: "rice" }],
      instructions: ["Cook it."],
      prepTime: 5,
      cookTime: 10,
      servings: 1,
      user: owner.id,
    });
    const recipeId = (recipe._id as mongoose.Types.ObjectId).toString();

    const res = await authPut(`/api/recipes/${recipeId}`, ownerToken, {
      title: "Renamed Recipe",
      user: stranger.id,
      slug: "hacked-slug",
      imageUrl: "https://evil.example.com/image.jpg",
    });

    expect(res.statusCode).toBe(200);
    expect(res.body.title).toBe("Renamed Recipe");

    const saved = await Recipe.findById(recipeId);
    expect(saved!.user.toString()).toBe(owner.id);
    expect(saved!.slug).toBe("renamed-recipe");
    expect(saved!.imageUrl).toBeUndefined();
  });

  it("should return 404 (not 500) for a malformed id", async () => {
    const res = await authPut("/api/recipes/not-a-real-id", ownerToken, {
      title: "Nope",
    });
    expect(res.statusCode).toBe(404);
  });

  it("should return 401 if no token is provided", async () => {
    const res = await request(app)
      .put(`/api/recipes/${privateRecipeId}`)
      .send({ title: "Unauthorized Update" });

    expect(res.statusCode).toBe(401);
  });
});

describe("DELETE /api/recipes/:id", () => {
  let deletableId: string;
  beforeAll(async () => {
    const recipe = await Recipe.create({
      title: "Temp Delete",
      ingredients: [{ item: "salt" }],
      instructions: ["Just do it."],
      prepTime: 1,
      cookTime: 1,
      servings: 1,
      isPublic: true,
      slug: "temp-delete",
      user: owner.id,
    });
    deletableId = (recipe._id as mongoose.Types.ObjectId).toString();
  });

  it("should delete recipe by owner", async () => {
    const res = await authDelete(`/api/recipes/${deletableId}`, ownerToken);
    expect(res.statusCode).toBe(200);
    const check = await Recipe.findById(deletableId);
    expect(check).toBeNull();
  });

  it("should deny delete without token", async () => {
    const res = await request(app).delete(`/api/recipes/${publicRecipeId}`);
    expect(res.statusCode).toBe(401);
  });

  it("should return 404 (not 500) for a malformed id", async () => {
    const res = await authDelete("/api/recipes/not-a-real-id", ownerToken);
    expect(res.statusCode).toBe(404);
  });

  it("should deny delete by stranger", async () => {
    const res = await authDelete(
      `/api/recipes/${publicRecipeId}`,
      strangerToken,
    );
    expect(res.statusCode).toBe(403);
  });
});

describe("Favorite Recipes", () => {
  // Public recipe owned by `owner`: the stranger favorites it,
  // then the owner makes it private
  let laterPrivateId: string;

  beforeAll(async () => {
    const recipe = await Recipe.create({
      title: "Soon Secret Salad",
      ingredients: [{ item: "lettuce" }],
      instructions: ["Toss it."],
      prepTime: 5,
      cookTime: 5,
      servings: 1,
      user: owner.id,
      isPublic: true,
      slug: "soon-secret-salad",
    });
    laterPrivateId = (recipe._id as mongoose.Types.ObjectId).toString();
  });

  // Ids returned by GET /favorites for the given user
  const favoriteIdsOf = async (token: string): Promise<string[]> => {
    const res = await authGet("/api/recipes/favorites", token);
    expect(res.statusCode).toBe(200);
    return res.body.map((r: any) => r._id);
  };

  it("should add a public recipe to favorites", async () => {
    const res = await authPost(
      `/api/recipes/${publicRecipeId}/favorite`,
      ownerToken,
      {},
    );
    expect(res.statusCode).toBe(200);
    expect(await favoriteIdsOf(ownerToken)).toContain(publicRecipeId);
  });

  it("should let the owner favorite their own private recipe", async () => {
    const res = await authPost(
      `/api/recipes/${privateRecipeId}/favorite`,
      ownerToken,
      {},
    );
    expect(res.statusCode).toBe(200);
    expect(await favoriteIdsOf(ownerToken)).toContain(privateRecipeId);
  });

  it("should return 404 for someone else's private recipe, and not save it", async () => {
    const res = await authPost(
      `/api/recipes/${privateRecipeId}/favorite`,
      strangerToken,
      {},
    );
    expect(res.statusCode).toBe(404);

    const strangerUser = await User.findById(stranger.id);
    expect(strangerUser!.favoriteRecipes.map(String)).not.toContain(
      privateRecipeId,
    );
    expect(await favoriteIdsOf(strangerToken)).not.toContain(privateRecipeId);
  });

  it("should return 404 for an unknown id", async () => {
    const unknownId = new mongoose.Types.ObjectId().toHexString();
    const res = await authPost(
      `/api/recipes/${unknownId}/favorite`,
      ownerToken,
      {},
    );
    expect(res.statusCode).toBe(404);
  });

  it("should return 404 (not 500) for a malformed id", async () => {
    const res = await authPost(
      "/api/recipes/not-a-real-id/favorite",
      ownerToken,
      {},
    );
    expect(res.statusCode).toBe(404);
  });

  it("should hide a favorite whose recipe was made private later", async () => {
    const res = await authPost(
      `/api/recipes/${laterPrivateId}/favorite`,
      strangerToken,
      {},
    );
    expect(res.statusCode).toBe(200);
    expect(await favoriteIdsOf(strangerToken)).toContain(laterPrivateId);

    await Recipe.updateOne({ _id: laterPrivateId }, { isPublic: false });

    expect(await favoriteIdsOf(strangerToken)).not.toContain(laterPrivateId);
    // The owner still sees it in their own favorites (if they had it)
  });

  it("should remove a recipe from favorites", async () => {
    const res = await authDelete(
      `/api/recipes/${publicRecipeId}/favorite`,
      ownerToken,
    );
    expect(res.statusCode).toBe(200);
    expect(await favoriteIdsOf(ownerToken)).not.toContain(publicRecipeId);
  });
});
