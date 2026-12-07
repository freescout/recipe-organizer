/// <reference types="jest" />
import request from "supertest";
import app from "../../src/app";

describe("POST /api/auth/login", () => {
  it("returns a token that works on protected routes", async () => {
    // A unique email, so the test never clashes with existing users
    const email = `login-${Date.now()}@example.com`;
    const password = "password123";

    // 1. Register a user
    await request(app)
      .post("/api/auth/register")
      .send({ name: "Test", email, password })
      .expect(201);

    // 2. Log in with that user
    const loginRes = await request(app)
      .post("/api/auth/login")
      .send({ email, password })
      .expect(200);

    // 3. Use the login token on a protected route
    await request(app)
      .get("/api/recipes")
      .set("Authorization", `Bearer ${loginRes.body.token}`)
      .expect(200);
  });
});
describe("auth cookie", () => {
  it("login sets an httpOnly cookie that works on protected routes", async () => {
    const email = `cookie-${Date.now()}@example.com`;
    const password = "password123";

    await request(app)
      .post("/api/auth/register")
      .send({ name: "Test", email, password })
      .expect(201);

    const loginRes = await request(app)
      .post("/api/auth/login")
      .send({ email, password })
      .expect(200);

    // The JWT cookie, with the attributes that protect it
    const setCookie = ([] as string[]).concat(
      loginRes.headers["set-cookie"] ?? [],
    );
    const authCookie = setCookie.find((c) => c.startsWith("token="));
    expect(authCookie).toBeDefined();
    expect(authCookie).toMatch(/HttpOnly/i);
    expect(authCookie).toMatch(/SameSite=Lax/i);
    expect(authCookie).toMatch(/Expires=/i);

    // Send only the cookie (no Authorization header), like the browser app
    await request(app)
      .get("/api/recipes")
      .set("Cookie", authCookie!.split(";")[0])
      .expect(200);
  });

  it("logout clears the cookie", async () => {
    const res = await request(app).post("/api/auth/logout").expect(204);

    const setCookie = ([] as string[]).concat(res.headers["set-cookie"] ?? []);
    const cleared = setCookie.find((c) => c.startsWith("token="));
    // Empty value and an expiry date in the past: the browser deletes it
    expect(cleared).toMatch(/^token=;/);
    expect(cleared).toMatch(/Expires=Thu, 01 Jan 1970/i);
    expect(cleared).toMatch(/HttpOnly/i);
    expect(cleared).toMatch(/SameSite=Lax/i);
  });
});
