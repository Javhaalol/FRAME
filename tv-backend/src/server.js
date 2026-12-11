import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { clerkMiddleware } from "@clerk/express";
import sql from "./config/database.js";
import movieRoutes from "./routes/movieRoutes.js";
import tvmazeRoutes from "./routes/tvmazeRoutes.js";

dotenv.config();

// Keep the TVmaze match with each series so episode data stays linked to the right show.
try {
  await sql`ALTER TABLE movies ADD COLUMN IF NOT EXISTS tvmaze_id INTEGER`;
} catch (error) {
  console.error("TVmaze column migration:", error);
}

const app = express();

app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:3000", credentials: true }));
app.use(express.json({ limit: "2mb" }));
app.use("/uploads", express.static(path.resolve(process.cwd(), "uploads")));

app.use(clerkMiddleware({
  publishableKey: process.env.CLERK_PUBLISHABLE_KEY,
  secretKey: process.env.CLERK_SECRET_KEY,
}));

app.get("/", (_req, res) => res.json({ message: "FRAME API is running!", status: "success" }));

app.get("/api/health", async (_req, res) => {
  try {
    const result = await sql`SELECT NOW() AS time`;
    res.json({ status: "healthy", database: "connected", time: result[0].time });
  } catch (error) {
    console.error("Database health check:", error);
    res.status(500).json({ status: "error", database: "disconnected" });
  }
});

app.use("/api/movies", movieRoutes);
app.use("/api/tvshows", tvmazeRoutes);

app.use((error, _req, res, _next) => {
  console.error("API error:", error);
  const status = error instanceof Error && error.message.includes("Only JPG") ? 400 : error.code === "LIMIT_FILE_SIZE" ? 413 : 500;
  res.status(status).json({ success: false, message: error.message || "Internal server error." });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log("--------------------------------");
  console.log("FRAME BACKEND");
  console.log(`Server: http://localhost:${PORT}`);
  console.log(`Health: http://localhost:${PORT}/api/health`);
  console.log("--------------------------------");
});
