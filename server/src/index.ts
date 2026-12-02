import dotenv from "dotenv";
dotenv.config();

import app from "./app";
import { connectDB } from "./db";
import { missingEnvVars } from "./config/env";

const missing = missingEnvVars();
if (missing.length > 0) {
  console.error(
    `Missing required environment variables: ${missing.join(", ")}`,
  );
  console.error("See server/.env.example");
  process.exit(1);
}

const PORT = parseInt(process.env.PORT || "7000", 10);
const MONGO_URI = process.env.MONGO_URI!; // checked above

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server is running on port ${PORT}`);
});

if (process.env.NODE_ENV !== "test") {
  connectDB(MONGO_URI);
}
