import express from "express";
import cors from "cors";

import authRoutes from "./routes/auth";
import recipeRoutes from "./routes/recipe";
import { setupSwagger } from "./swagger";
import { isDbConnected } from "./db";
import cookieParser from "cookie-parser";

const app = express();

app.use(
  cors({
    origin: [
      "http://localhost:3001", // frontend dev server
      "https://recipe-organizer-client.vercel.app",
      "https://recipe-organizer-client-git-main-freescouts-projects.vercel.app",
      "https://recipe-organizer.onrender.com",
    ],
    credentials: true,
  }),
);

app.use(express.json());

app.use(express.json());
// Fills req.cookies, so requireAuth can read the JWT cookie
app.use(cookieParser());

app.get("/api/health", (_req, res) => {
  const ok = isDbConnected();
  res.status(ok ? 200 : 503).json({
    status: ok ? "ok" : "degraded",
    db: ok ? "connected" : "disconnected",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/recipes", recipeRoutes);

app.get("/", (req, res) => {
  res.send("Welcome to the Recipe Organizer!");
});

setupSwagger(app);

export default app;
