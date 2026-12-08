import { test, expect } from "@playwright/test";
import { createRecipeViaApi, registerUserViaApi } from "./helpers";

test("clicking a tag shows the public recipes with that tag", async ({
  page,
  request,
}) => {
  const user = await registerUserViaApi(request, "Tag Tester");

  // Unique tag and titles: the database also holds other runs' recipes
  const id = crypto.randomUUID().slice(0, 8);
  const tag = `e2e${id}`;
  const tagged = `Tagged leek soup ${id}`;
  const untagged = `Untagged leek pie ${id}`;

  await createRecipeViaApi(request, user.token, {
    title: tagged,
    tags: [tag],
    ingredients: [{ item: "leek" }],
  });
  await createRecipeViaApi(request, user.token, {
    title: untagged,
    ingredients: [{ item: "leek" }],
  });

  // Click the tag on the recipe's card
  await page.goto("/recipes");
  await page.getByRole("link", { name: `Recipes tagged ${tag}` }).click();

  await expect(page).toHaveURL(`/recipes?tag=${tag}`);
  await expect(
    page.getByRole("heading", { name: `Recipes tagged #${tag}` }),
  ).toBeVisible();
  // Wait for the tagged recipe first, so the grid has loaded
  // before checking that the other one is absent
  await expect(page.getByRole("link", { name: tagged })).toBeVisible();
  await expect(page.getByRole("link", { name: untagged })).toHaveCount(0);

  // Searching an ingredient keeps the tag
  const search = page.getByRole("search");
  await search.getByRole("searchbox").fill("carrot");
  await search.getByRole("button", { name: "Search" }).click();

  await expect(page).toHaveURL(`/recipes?ingredient=carrot&tag=${tag}`);
  await expect(
    page.getByText(`No recipes with “carrot” tagged #${tag}.`),
  ).toBeVisible();
});
