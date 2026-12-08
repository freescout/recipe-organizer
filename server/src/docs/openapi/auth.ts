/**
 * @openapi
 * /api/auth/register:
 *   post:
 *     summary: Register a new user
 *     description: >
 *       Creates the user and logs them in: also sets the JWT in an httpOnly
 *       `token` cookie (used by the web app). Use the `token` from the
 *       response body with **Authorize** in Swagger UI.
 *     tags:
 *       - Auth
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - password
 *             properties:
 *               name:
 *                 type: string
 *                 example: Alice
 *               email:
 *                 type: string
 *                 format: email
 *                 example: alice@example.com
 *               password:
 *                 type: string
 *                 format: password
 *     responses:
 *       201:
 *         description: User registered successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: User registered successfully
 *                 user:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       example: 64f27ea9e72abc1234567890
 *                     name:
 *                       type: string
 *                       example: Alice
 *                     email:
 *                       type: string
 *                       format: email
 *                       example: alice@example.com
 *                 token:
 *                   type: string
 *                   example: eyJhbGciOiJIUzI1NiIsInR5cCI6...
 *       409:
 *         description: A user with this email already exists
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: User already exists
 *       500:
 *         description: Server error (also returned for a missing field, as the body isn't validated yet)
 */

/**
 * @openapi
 * /api/auth/login:
 *   post:
 *     summary: Log in a user and return a JWT token
 *     description: >
 *       Also sets the JWT in an httpOnly `token` cookie (used by the web app).
 *       Use the `token` from the response body with **Authorize** in Swagger UI.
 *     tags:
 *       - Auth
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: alice@example.com
 *               password:
 *                 type: string
 *                 format: password
 *     responses:
 *       200:
 *         description: Authenticated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Login successful
 *                 token:
 *                   type: string
 *                   example: eyJhbGciOiJIUzI1NiIsInR5cCI6...
 *                 user:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       example: 64f27ea9e72abc1234567890
 *                     email:
 *                       type: string
 *                       format: email
 *                       example: alice@example.com
 *                     name:
 *                       type: string
 *                       example: Alice
 *       401:
 *         description: Invalid email or password (same message for both, so the API doesn't reveal which emails exist)
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Invalid email or password
 *       500:
 *         description: Server error (also returned for a missing field, as the body isn't validated yet)
 */

/**
 * @openapi
 * /api/auth/logout:
 *   post:
 *     summary: Log out (clear the auth cookie)
 *     description: >
 *       Deletes the httpOnly `token` cookie. Doesn't need a valid token,
 *       so an expired session can still log out.
 *     tags:
 *       - Auth
 *     security: []
 *     responses:
 *       204:
 *         description: Cookie cleared
 */
