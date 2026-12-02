/// <reference types="jest" />

import { missingEnvVars, getJwtSecret } from "../../src/config/env";

const complete = {
  MONGO_URI: "mongodb://localhost:27017/test",
  JWT_SECRET: "secret",
  CLOUDINARY_CLOUD_NAME: "cloud",
  CLOUDINARY_API_KEY: "key",
  CLOUDINARY_API_SECRET: "api-secret",
};

describe("missingEnvVars", () => {
  it("returns an empty list when everything is set", () => {
    expect(missingEnvVars(complete)).toEqual([]);
  });

  it("lists the missing variables", () => {
    const env = { ...complete, MONGO_URI: undefined, JWT_SECRET: undefined };
    expect(missingEnvVars(env)).toEqual(["MONGO_URI", "JWT_SECRET"]);
  });

  it("treats empty or blank values as missing", () => {
    const env = { ...complete, JWT_SECRET: "   ", CLOUDINARY_API_KEY: "" };
    expect(missingEnvVars(env)).toEqual(["JWT_SECRET", "CLOUDINARY_API_KEY"]);
  });
});

describe("getJwtSecret", () => {
  const original = process.env.JWT_SECRET;

  afterEach(() => {
    // Assigning undefined would store the string "undefined"
    if (original === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = original;
  });

  it("returns the secret when it is set", () => {
    process.env.JWT_SECRET = "my-secret";
    expect(getJwtSecret()).toBe("my-secret");
  });

  it("throws when the secret is missing", () => {
    delete process.env.JWT_SECRET;
    expect(() => getJwtSecret()).toThrow("JWT_SECRET is not set");
  });
});
