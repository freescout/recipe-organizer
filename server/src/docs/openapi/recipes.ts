/**
 * @openapi
 * /api/recipes/public:
 *   get:
 *     summary: Get all public recipes
 *     tags:
 *       - Recipes
 *     parameters:
 *       - in: query
 *         name: ingredient
 *         schema:
 *           type: string
 *         required: false
 *         description: Only recipes with an ingredient containing this text (case-insensitive)
 *       - in: query
 *         name: tag
 *         schema:
 *           type: string
 *         required: false
 *         description: Only recipes with exactly this tag (case-insensitive)
 *     responses:
 *       200:
 *         description: A list of public recipes (empty if none match)
 */

/**
 * @openapi
 * /api/recipes:
 *   post:
 *     summary: Create a new recipe
 *     tags:
 *       - Recipes
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RecipeInput'
 *     responses:
 *       201:
 *         description: Recipe created
 */

/**
 * @openapi
 * /api/recipes:
 *   get:
 *     summary: Get all recipes created by the user
 *     tags:
 *       - Recipes
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: A list of the user's recipes
 */

/**
 * @openapi
 * /api/recipes/{id}:
 *   get:
 *     summary: Get a recipe by ID
 *     description: >
 *       Public recipes are returned to anyone. Private recipes are returned
 *       only to their owner. In every other case the API answers 404, so the
 *       existence of a private recipe is never revealed.
 *     tags:
 *       - Recipes
 *     security:
 *       - {}
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *           pattern: '^[a-fA-F0-9]{24}$'
 *         required: true
 *         description: Recipe ID (24-character MongoDB ObjectId)
 *     responses:
 *       200:
 *         description: Recipe found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Recipe'
 *       404:
 *         description: Recipe not found, private and not yours, or malformed ID
 */

/**
 * @openapi
 * /api/recipes/{id}:
 *   put:
 *     summary: Update a recipe
 *     tags:
 *       - Recipes
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: Recipe ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RecipeInput'
 *     responses:
 *       200:
 *         description: Recipe updated
 */

/**
 * @openapi
 * /api/recipes/{id}:
 *   delete:
 *     summary: Delete a recipe
 *     tags:
 *       - Recipes
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: Recipe ID
 *     responses:
 *       204:
 *         description: Recipe deleted
 */

/**
 * @openapi
 * /api/recipes/favorites:
 *   get:
 *     summary: Get favorite recipes of the authenticated user
 *     tags:
 *       - Recipes
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Favorite recipes the user can still see (public, or their own)
 */

/**
 * @openapi
 * /api/recipes/{id}/favorite:
 *   post:
 *     summary: Add a recipe to the user's favorites
 *     tags:
 *       - Recipes
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the recipe to favorite
 *     responses:
 *       200:
 *         description: Recipe favorited
 *       404:
 *         description: Recipe not found, or private and not yours
 */

/**
 * @openapi
 * /api/recipes/{id}/favorite:
 *   delete:
 *     summary: Remove a recipe from the user's favorites
 *     tags:
 *       - Recipes
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the recipe to unfavorite
 *     responses:
 *       200:
 *         description: Recipe unfavorited
 */

/**
 * @openapi
 * /api/recipes/{id}/image:
 *   post:
 *     summary: Upload or replace the image of a recipe you own
 *     tags:
 *       - Recipes
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the recipe
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               image:
 *                 type: string
 *                 format: binary
 *                 description: Image file (image/*, max 5 MB)
 *     responses:
 *       200:
 *         description: Image uploaded, returns { imageUrl }
 *       400:
 *         description: No image provided
 *       401:
 *         description: Not authenticated
 *       403:
 *         description: Not the owner of the recipe
 *       404:
 *         description: Recipe not found (or malformed id)
 */
